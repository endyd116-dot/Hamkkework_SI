/**
 * 구축 비용 페이지의 첫 미팅 신청 폼. 내용은 scripts/cost-pages.mjs 가 만든다.
 * 실제로 전달됐을 때만 «받았습니다»라고 말한다 (deliver.js 참고).
 */
import { deliver } from './deliver.js';

/* 챗봇 — 단추는 바로 보이고, 본체는 화면이 다 뜬 뒤나 단추에 손이 닿을 때 불러온다 (첫 화면을 느리게 하지 않게) */
const fab = document.getElementById('chatbotFab');
if (fab) {
  let bot = null, ready = false;
  // 레퍼런스와 FAQ가 있어야 제대로 답하므로 기본 자료까지 받고 연다. 다만 1.2초 넘게 기다리게 하지는 않는다
  const seed = () => import('./store.js').then((m) => m.ensureSeed()).catch(() => {});
  const load = () => (bot ||= Promise.all([import('./chatbot.js'), Promise.race([seed(), new Promise((r) => setTimeout(r, 1200))])]).then(() => { ready = true; }, () => { bot = null; }));
  fab.addEventListener('click', async () => {
    if (ready) return; // 챗봇이 스스로 연다
    await load();
    if (ready) fab.click(); else document.getElementById('ask').scrollIntoView({ behavior: 'smooth' }); // 못 불러오면 신청 폼으로
  });
  for (const ev of ['pointerenter', 'focus']) fab.addEventListener(ev, load, { once: true });
  const later = () => (window.requestIdleCallback || ((f) => setTimeout(f, 1500)))(load, { timeout: 5000 });
  if (document.readyState === 'complete') later(); else window.addEventListener('load', later, { once: true });

  // 챗봇의 «자세히» → 폼의 개인정보 안내. 신청을 마쳐 폼이 없으면 처리방침 페이지로
  document.querySelector('.chat-privacy a')?.addEventListener('click', (e) => {
    const box = document.querySelector('#privacy details');
    if (!box) { e.preventDefault(); location.href = '/privacy'; return; }
    document.getElementById('chatbotClose')?.click(); box.open = true;
  });
}
window.showToast ||= (text, type = '') => { // 챗봇의 «복사했습니다» 같은 짧은 알림
  const t = Object.assign(document.createElement('div'), { className: `toast ${type}`, textContent: text });
  document.getElementById('toastContainer')?.append(t); setTimeout(() => t.remove(), 3400);
};

const form = document.getElementById('costForm'), msg = document.getElementById('cfMsg'), btn = form.querySelector('button[type=submit]');
const say = (text, bad = false) => { msg.textContent = text; msg.classList.toggle('bad', bad); };

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const d = Object.fromEntries(new FormData(form)), contact = d.contact.trim();
  const mail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact);
  if (!mail && contact.replace(/\D/g, '').length < 9) { say('전화번호나 메일 주소를 다시 확인해 주세요.', true); form.contact.focus(); return; }

  btn.disabled = true; btn.textContent = '보내는 중'; say('');
  const ok = await deliver({
    id: `l${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`,
    name: d.name, company: d.company, email: mail ? contact : '', phone: mail ? '' : contact,
    type: form.dataset.topic, message: d.message, source: form.dataset.source || 'cost-page', agreed: true,
  });
  if (ok) {
    form.innerHTML = '<div class="done" role="status" tabindex="-1"><h3>첫 미팅 신청을 받았습니다.</h3><p>24시간 안에 연락드려 미팅 시간을 잡겠습니다. 급하시면 010-2807-5242로 전화 주세요.</p></div>';
    form.firstElementChild.focus();
  } else {
    btn.disabled = false; btn.textContent = '첫 미팅 신청하기';
    say('지금 전송되지 않았습니다. 010-2807-5242로 전화 주시면 바로 도와드리겠습니다.', true);
  }
});
