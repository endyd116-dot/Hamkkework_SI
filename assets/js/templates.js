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
  <span class="work-go">${ARROW}</span>
  <button class="work-hit" type="button" aria-haspopup="dialog"><span class="sr">${esc(c.title)} 자세히 보기</span></button>
</article>`;
}

export function faqItem(x) {
  return `<details class="faq-item">
  <summary><h3>${esc(x.q)}</h3><i aria-hidden="true"></i></summary>
  <div class="faq-a"><p>${esc(x.a)}</p></div>
</details>`;
}

/** 두 목록이 화면에 이미 그려진 것과 같은지 비교하는 서명 */
export const signature = (list, keys) => list.map((x) => keys.map((k) => String(x[k] ?? '')).join('|')).join('\n');
