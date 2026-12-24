/**
 * 메인 페이지 — 데이터와 폼
 * - 레퍼런스·FAQ: HTML에 미리 들어 있는 내용을 쓰고, 어드민에서 바뀐 게 있으면 다시 그린다
 * - 레퍼런스 상세 창
 * - 테마, 토스트, 상담 폼 → store.leads.add()
 * 움직임은 animations.js, 배경은 ocean.js 가 맡는다.
 */

import { store, ensureSeed, fireAutomation } from './store.js';
import { caseCard, faqItem, esc, coverOf, signature, toneStyle } from './templates.js';
import { goTo, pauseScroll } from './animations.js';
import { deliver } from './deliver.js';

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ============================================================
   토스트 (챗봇·계산기도 함께 쓴다)
   ============================================================ */
const toastContainer = $('#toastContainer');
window.showToast = function (msg, type = '') {
  if (!toastContainer) return;
  const t = document.createElement('div');
  t.className = `toast ${type}`;
  t.textContent = msg;
  toastContainer.appendChild(t);
  setTimeout(() => {
    t.style.cssText = 'opacity:0;transform:translateY(-8px);transition:all 280ms ease';
    setTimeout(() => t.remove(), 300);
  }, 3400);
};

/* ============================================================
   밝은 화면 · 어두운 화면
   ============================================================ */
const SUN = '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/>';
const MOON = '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>';
function applyTheme(t) {
  if (t === 'dark') document.documentElement.setAttribute('data-theme', 'dark');
  else document.documentElement.removeAttribute('data-theme');
  $('#themeIcon').innerHTML = t === 'dark' ? MOON : SUN;
  dispatchEvent(new Event('theme:change'));
}
applyTheme(store.theme.get());
$('#themeToggle')?.addEventListener('click', () => {
  const next = store.theme.get() === 'dark' ? 'light' : 'dark';
  store.theme.set(next);
  applyTheme(next);
});

/* ============================================================
   레퍼런스
   ============================================================ */
const track = $('#casesTrack'), more = $('#casesMore');
const visibleCases = () => store.cases.all().filter((c) => c.published !== false);
const CASE_KEYS = ['id', 'client', 'title', 'description', 'metric', 'cover', 'image'];

function syncMore(n) {
  const limit = innerWidth <= 760 ? 6 : 10;
  more.parentElement.style.display = n > limit && !track.classList.contains('all') ? '' : 'none';
  more.textContent = `레퍼런스 ${n}건 모두 보기`;
}
let drawnCases = null;
function renderCases() {
  const list = visibleCases();
  if (!list.length) { syncMore($$('.work', track).length); return; }
  const sig = signature(list, CASE_KEYS);
  if (sig !== drawnCases) {
    /* 정적 HTML과 순서·제목·설명이 같으면 그대로 둔다 (깜빡임 방지) */
    const now = $$('.work', track).map((w) => [w.dataset.case, $('.work-title', w).textContent, $('.work-desc', w).textContent].join('|')).join('\n');
    const want = list.map((c) => [c.id, c.title, c.description].join('|')).join('\n');
    if (now !== want) {
      track.innerHTML = list.map(caseCard).join('\n');
      dispatchEvent(new Event('works:rendered'));
    }
    drawnCases = sig;
  }
  syncMore(list.length);
}
more?.addEventListener('click', () => {
  track.classList.add('all');
  more.parentElement.style.display = 'none';
  $$('.work', track)[innerWidth <= 760 ? 6 : 10]?.querySelector('.work-hit')?.focus({ preventScroll: true });
});
addEventListener('resize', () => syncMore($$('.work', track).length));

/* ---------- 상세 창 ---------- */
const dlg = $('#caseDlg');
let openAt = -1, opener = null;
const I = { x: '<path d="M18 6 6 18M6 6l12 12"/>', prev: '<path d="m15 18-6-6 6-6"/>', next: '<path d="m9 18 6-6-6-6"/>' };
const btn = (k, label) => `<button type="button" data-do="${k}" aria-label="${label}"><svg viewBox="0 0 24 24" aria-hidden="true">${I[k]}</svg></button>`;

function fillCase(c) {
  const src = coverOf(c), tone = toneStyle(c).match(/style="([^"]*)"/)?.[1] || '';
  dlg.style.cssText = tone;
  /* 실제 화면 캡처가 있는 사례만 보여 준다 (screen:false 는 재현 이미지라 제외) */
  const screen = c.cover && c.image && c.screen !== false ? c.image : '';
  const rows = [
    ['고객', c.client], ['성과', c.amount], ['구분', c.status], ['시기', c.year ? `${c.year}년` : ''],
  ].filter(([, v]) => v);
  dlg.innerHTML = `
    <div class="cd-bar"><div>${btn('prev', '이전 레퍼런스')}${btn('next', '다음 레퍼런스')}${btn('x', '닫기')}</div></div>
    <div class="cd-hero">${src ? `<img src="${esc(src)}" alt="">` : ''}<div class="wrap cd-top"><p>${esc(c.client)}</p><h2 id="cdTitle">${esc(c.title)}</h2></div></div>
    <div class="wrap cd-body">
      <div>
        <p class="cd-desc">${esc(c.description)}</p>
        ${screen ? `<figure class="cd-screen"><img src="${esc(screen)}" alt="${esc(`${c.client} 화면`)}" loading="lazy"><figcaption>프로젝트 화면</figcaption></figure>` : ''}
      </div>
      <div>
        <dl class="cd-list">
          ${rows.map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('')}
          ${(c.tags || []).length ? `<div><dt>기술</dt><dd class="cd-tags">${c.tags.map((t) => `<span>${esc(t)}</span>`).join('')}</dd></div>` : ''}
        </dl>
        <p style="display:grid;gap:10px;justify-items:start;margin-top:30px">
          <button type="button" class="btn" data-do="ask">비슷한 프로젝트 상담하기</button>
          ${c.page ? `<a class="tlink" href="${esc(c.page)}">상세 페이지 보기</a>` : ''}
          ${c.link ? `<a class="tlink" href="${esc(c.link)}" target="_blank" rel="noopener">운영 중인 사이트 보기</a>` : ''}
        </p>
      </div>
    </div>`;
  dlg.scrollTop = 0;
  if (c.video && !reduced && !navigator.connection?.saveData) {
    const v = document.createElement('video');
    Object.assign(v, { src: c.video, muted: true, loop: true, playsInline: true, autoplay: true });
    v.style.opacity = 0; v.style.transition = 'opacity .6s';
    v.addEventListener('playing', () => { v.style.opacity = 1; });
    v.addEventListener('error', () => v.remove());
    $('.cd-hero img', dlg)?.after(v);
  }
}
function openCase(id, from) {
  const list = visibleCases();
  openAt = list.findIndex((c) => c.id === id);
  if (openAt < 0) return;
  opener = from;
  fillCase(list[openAt]);
  const r = from?.getBoundingClientRect();
  if (r) for (const [k, v] of [['--t', r.top], ['--l', r.left], ['--ri', innerWidth - r.right], ['--b', innerHeight - r.bottom]]) dlg.style.setProperty(k, `${Math.max(0, v)}px`);
  dlg.showModal();
  pauseScroll(true);
  $('[data-do="x"]', dlg).focus({ preventScroll: true });
}
function stepCase(d) {
  const list = visibleCases();
  openAt = (openAt + d + list.length) % list.length;
  fillCase(list[openAt]);
  $(`[data-do="${d > 0 ? 'next' : 'prev'}"]`, dlg).focus({ preventScroll: true });
}
track?.addEventListener('click', (e) => {
  const w = e.target.closest('.work');
  if (w && !e.target.closest('a')) openCase(w.dataset.case, w); // 상세페이지가 있는 카드는 그 페이지로 간다
});
dlg?.addEventListener('click', (e) => {
  const k = e.target.closest('[data-do]')?.dataset.do;
  if (k === 'x') dlg.close();
  else if (k === 'prev') stepCase(-1);
  else if (k === 'next') stepCase(1);
  else if (k === 'ask') {
    const c = visibleCases()[openAt], msg = $('#lf_msg');
    if (msg && !msg.value.trim()) msg.value = `${c.client} ${c.title.replace(/\.$/, '')} 같은 프로젝트를 상담하고 싶습니다.\n`;
    opener = null;
    dlg.close();
    goTo('contact');
  }
});
dlg?.addEventListener('keydown', (e) => { if (e.key === 'ArrowLeft') stepCase(-1); if (e.key === 'ArrowRight') stepCase(1); });
dlg?.addEventListener('close', () => {
  pauseScroll(false);
  dlg.innerHTML = '';
  $('.work-hit', opener || undefined)?.focus({ preventScroll: true });
});

/* ============================================================
   FAQ
   ============================================================ */
const faqGrid = $('#faqGrid'), faqSearch = $('#faqSearch');
function renderFaq(filter = '') {
  if (!faqGrid) return;
  const all = store.faqs.all(), f = filter.trim().toLowerCase();
  if (!all.length) return;
  const list = f ? all.filter((x) => x.q.toLowerCase().includes(f) || x.a.toLowerCase().includes(f) || (x.tags || []).some((t) => t.toLowerCase().includes(f))) : all;
  if (!list.length) {
    faqGrid.innerHTML = `<p class="faq-none">“${esc(filter)}”에 맞는 질문이 없습니다. 오른쪽 아래 AI 상담에 바로 물어보셔도 됩니다.</p>`;
    return;
  }
  const now = $$('.faq-item', faqGrid).map((d) => `${$('h3', d).textContent}|${$('p', d).textContent}`).join('\n');
  if (now === list.map((x) => `${x.q}|${x.a}`).join('\n')) return;
  faqGrid.innerHTML = list.map(faqItem).join('\n');
}
faqSearch?.addEventListener('input', (e) => renderFaq(e.target.value));

/* 부드럽게 여닫기 */
faqGrid?.addEventListener('click', (e) => {
  const sum = e.target.closest('summary');
  if (!sum || reduced) return;
  e.preventDefault();
  const d = sum.parentElement, a = $('.faq-a', d), opening = !d.open || d._closing;
  d._anim?.cancel();
  if (opening) { d._closing = false; d.open = true; } else d._closing = true;
  const h = a.scrollHeight;
  d._anim = a.animate(
    opening ? [{ height: '0px', opacity: 0 }, { height: `${h}px`, opacity: 1 }] : [{ height: `${h}px`, opacity: 1 }, { height: '0px', opacity: 0 }],
    { duration: opening ? 620 : 420, easing: 'cubic-bezier(.16,1,.3,1)' }
  );
  d._anim.onfinish = () => { if (!opening) { d.open = false; d._closing = false; } };
});

/* ============================================================
   상담 폼
   ============================================================ */
const leadForm = $('#leadForm'), lfSubmit = $('#lfSubmit');
// 챗봇의 «자세히» → 챗봇을 닫고 폼 옆 개인정보 안내를 펼친다
$('.chat-privacy a')?.addEventListener('click', () => { $('#chatbotClose')?.click(); $('#privacy details').open = true; });
leadForm?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const data = Object.fromEntries(new FormData(leadForm).entries());
  // 첫 연락의 문턱을 낮춘다 — 이메일이나 연락처 중 하나만 있으면 받는다 (서버 send-lead 도 같은 기준)
  if (!data.email?.trim() && !data.phone?.trim()) {
    window.showToast('이메일이나 연락처 중 하나를 적어 주세요.', 'warning');
    $('#lf_phone')?.focus();
    return;
  }
  lfSubmit.disabled = true;
  lfSubmit.textContent = '보내는 중…';
  // 편한 미팅 시간은 따로 칸을 만들지 않고 설명 끝에 붙인다 (서버·메일·관리자 화면을 그대로 쓴다)
  const meet = data.meet?.trim();
  const message = [data.message?.trim(), meet && `편한 미팅 시간: ${meet}`].filter(Boolean).join('\n\n');

  // 1. 어드민 저장소에 먼저 남긴다
  const lead = store.leads.add({
    name: data.name,
    company: data.company,
    email: data.email,
    phone: data.phone,
    type: data.type,
    budget: data.budget,
    message,
    status: 'new',
    source: 'website',
    agreed: true, // 필수 동의를 눌러야 제출된다
  });

  // 1-1. 🤖 자동화 — lead.new 룰 발화 → emailDrafts에 draft 생성
  try { fireAutomation('lead.new', { name: lead.name, email: lead.email, phone: lead.phone, leadId: lead.id }); } catch {}

  // 2. 서버 보관 + 메일 알림. 둘 다 실패하면 메일 앱으로
  const serverOk = await deliver(lead);

  lfSubmit.disabled = false;
  lfSubmit.textContent = '첫 미팅 신청하기';

  if (serverOk) {
    window.showToast('첫 미팅 신청을 받았습니다. 24시간 안에 연락드려 시간을 잡겠습니다.', 'success');
    leadForm.reset();
  } else {
    window.showToast('지금 바로 전송되지 않아 메일로 이어서 보내 드릴게요.', 'warning');
    const subj = `[함께워크 AX 첫 미팅 신청] ${data.name} / ${data.type}`;
    const body = `이름: ${data.name}\n회사: ${data.company}\n이메일: ${data.email}\n연락처: ${data.phone}\n\n필요한 일: ${data.type}\n예상 예산: ${data.budget}\n\n설명:\n${message}\n\n— 함께워크 AX 메인페이지`;
    setTimeout(() => {
      window.location.href = `mailto:endy0718@naver.com?subject=${encodeURIComponent(subj)}&body=${encodeURIComponent(body)}`;
    }, 800);
  }
});

/* ============================================================
   시작 — 정적 HTML이 이미 보이고 있으므로 데이터는 뒤에서 맞춘다
   ============================================================ */
syncMore($$('.work', track).length);
await ensureSeed();
renderCases();
renderFaq();

// 어드민에서 바꾼 내용이 다른 탭에 있으면 반영
window.addEventListener('storage', (e) => {
  if (e.key?.includes('cases')) renderCases();
  if (e.key?.includes('faqs')) renderFaq(faqSearch?.value || '');
});
window.addEventListener('store:change', (e) => {
  if (e.detail?.source !== 'sync') return;
  if (e.detail.key?.includes('cases')) renderCases();
  if (e.detail.key?.includes('faqs')) renderFaq(faqSearch?.value || '');
});
