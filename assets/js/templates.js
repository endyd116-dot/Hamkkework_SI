/**
 * 레퍼런스 카드·FAQ 마크업.
 * 브라우저(main.js)와 정적 생성기(scripts/prerender.mjs)가 같은 함수를 써서
 * 검색·AI 크롤러가 보는 HTML과 화면에 보이는 HTML이 항상 같다.
 */

export const esc = (s) =>
  String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** 대표 이미지: 키비주얼(cover)이 있으면 그것, 없으면 어드민이 올린 이미지(image) */
export const coverOf = (c) => c.cover || c.image || '';
export const smallOf = (c) => (c.cover ? c.cover.replace(/\.webp$/, '-sm.webp') : coverOf(c));

export const toneStyle = (c) =>
  Array.isArray(c.tone) && c.tone.length === 2 ? ` style="--c1:${esc(c.tone[0])};--c2:${esc(c.tone[1])}"` : '';

const ARROW = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17 17 7M9 7h8v8"/></svg>';

export function caseCard(c, i = 0) {
  const src = coverOf(c), sm = smallOf(c);
  const img = src
    ? `<img src="${esc(sm)}"${c.cover ? ` srcset="${esc(sm)} 720w, ${esc(src)} 1600w" sizes="(max-width: 760px) 92vw, 46vw"` : ''} alt="${esc(`${c.client} ${c.title}`)}" width="1600" height="1200" loading="lazy" decoding="async">`
    : `<span class="work-label" aria-hidden="true">${esc(c.label || c.client)}</span>`;
  return `<article class="work" data-case="${esc(c.id)}"${toneStyle(c)}>
  <div class="work-media"${c.video ? ` data-video="${esc(c.video)}"` : ''}>${img}</div>
  <div class="work-body">
    <p class="work-client">${esc(c.client)}</p>
    <h3 class="work-title">${esc(c.title)}</h3>
    <p class="work-desc">${esc(c.description)}</p>
    <p class="work-tags">${(c.tags || []).map((t) => `<span>${esc(t)}</span>`).join('')}</p>
  </div>
  ${c.metric ? `<p class="work-metric">${esc(c.metric)}</p>` : ''}
  <span class="work-go${c.page ? ' has-page' : ''}">${c.page ? '<b>상세 페이지</b>' : ''}${ARROW}</span>
  ${c.page ? `<a class="work-hit" href="${esc(c.page)}"><span class="sr">${esc(c.title)} 상세 페이지 보기</span></a>` : `<button class="work-hit" type="button" aria-haspopup="dialog"><span class="sr">${esc(c.title)} 자세히 보기</span></button>`}
</article>`;
}

export function faqItem(x) {
  return `<details class="faq-item">
  <summary><h3>${esc(x.q)}</h3><i aria-hidden="true"></i></summary>
  <div class="faq-a"><p>${esc(x.a)}</p></div>
</details>`;
}

/** 개인정보 수집·이용 동의 — 연락처를 받는 모든 폼에 넣는다. 보관 기간 5년은 PM 결정(2026-12-22) */
export const privacyConsent = () => `<div class="agree" id="privacy">
  <label><input type="checkbox" name="agree" required><span>개인정보 수집·이용에 동의합니다 (필수)</span></label>
  <details>
    <summary>내용 보기</summary>
    <dl>
      <div><dt>모으는 정보</dt><dd>이름, 이메일, 연락처, 회사·단체명, 상담 내용(편한 미팅 시간 포함)</dd></div>
      <div><dt>쓰는 곳</dt><dd>상담 회신, 견적과 제안서 작성</dd></div>
      <div><dt>보관 기간</dt><dd>접수일부터 5년. 기간이 지나면 파기합니다.</dd></div>
      <div><dt>보관 장소</dt><dd>미국에 있는 Netlify 서버. 저장과 알림 메일 발송을 맡깁니다.</dd></div>
      <div><dt>거부할 권리</dt><dd>동의하지 않으셔도 됩니다. 다만 이 폼으로는 상담을 접수할 수 없습니다.</dd></div>
      <div><dt>열람·삭제</dt><dd>전화 010-2807-5242나 메일 endy0718@naver.com으로 요청하시면 처리합니다.</dd></div>
    </dl>
    <p>챗봇에 연락처를 남기셔도 같은 기준으로 보관합니다. 챗봇 대화는 답변을 만들기 위해 Google Gemini로 전달됩니다. <a href="/privacy" target="_blank">개인정보 처리방침 전체 보기</a></p>
  </details>
</div>`;

/** 두 목록이 화면에 이미 그려진 것과 같은지 비교하는 서명 */
export const signature = (list, keys) => list.map((x) => keys.map((k) => String(x[k] ?? '')).join('|')).join('\n');
