/** 비용 페이지(cost-pages.mjs, cost-topics.mjs)가 함께 쓰는 계산식과 마크업 조각 */

export const ARROW = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17 17 7M9 7h8v8"/></svg>';
export const n = (v) => v.toLocaleString('ko-KR');
/** 18375 → «1억 8,375만 원» */
export const won = (man) => (man >= 10000 ? `${Math.floor(man / 10000)}억${man % 10000 ? ` ${n(man % 10000)}만` : ''} 원` : `${n(man)}만 원`);

/** 견적 계산기(assets/js/calculator.js)와 같은 식 */
const MULT = { mvp: 0.5, small: 0.75, medium: 1, large: 2 };
export function estimate(rate, s) {
  const base = (s.ps * rate.pages_simple + s.pc * rate.pages_complex + s.mb * rate.mod_basic + s.ma * rate.mod_advanced + s.it * rate.integrations) * MULT[s.tier || 'medium'];
  const total = (base + (s.ai || []).reduce((sum, k) => sum + rate.ai[k], 0)) * (1 + rate.overhead_ratio);
  return { total: Math.round(total), lo: Math.round(total * (1 - rate.range_ratio)), hi: Math.round(total * (1 + rate.range_ratio)) };
}
/** 이 구성을 채운 견적 계산기 주소 (calculator.js 가 읽는다) */
export const calcLink = (s) => `/?calc=${[s.ps, s.pc, s.mb, s.ma, s.it, s.tier || 'medium', ...(s.ai || [])].join('.')}#pricing`;

/* ---------- 조각 ---------- */
export const list = (items) => `<ul class="ticks">${items.map((x) => `<li>${x}</li>`).join('')}</ul>`;
export const sect = (title, body, id = '') => `<section class="cs"${id ? ` id="${id}"` : ''}><h2>${title}</h2><div class="cs-b">\n${body}\n</div></section>`;
export const versus = (a, b) => `<div class="versus"><div><h3>${a[0]}</h3>${list(a[1])}</div><div><h3>${b[0]}</h3>${list(b[1])}</div></div>`;
export const steps = (items) => `<ol class="csteps">${items.map(([t, h, p]) => `<li><b>${t}</b><h3>${h}</h3><p>${p}</p></li>`).join('')}</ol>`;

/** 세로 제목이 있는 비교표. 모바일에서는 줄마다 제목(data-l)이 붙어 쌓인다 */
export const flow = (heads, rows) => `<table class="tb tb-flow"><thead><tr>${heads.map((h) => `<th>${h}</th>`).join('')}</tr></thead><tbody>
${rows.map(([h, ...x]) => `<tr><th>${h}</th>${x.map((v, i) => `<td data-l="${heads[i + 1]}">${v}</td>`).join('')}</tr>`).join('\n')}
</tbody></table>`;

const TIER = { mvp: 'MVP 수준(0.5배)', small: '소규모 수준(0.75배)', large: '대규모 수준(2배)' };
const AI = { llm_simple: 'AI 분류·요약', rag: 'AI 문서 검색', agent: 'AI 에이전트', finetune: '자체 모델 학습' };
const mix = (s) => [['단순 화면', s.ps], ['복잡 화면', s.pc], ['기본 기능', s.mb], ['고급 기능', s.ma], ['외부 연동', s.it]].filter(([, v]) => v).map(([k, v]) => `${k} ${v}`).concat((s.ai || []).map((k) => AI[k])).join(', ') + (TIER[s.tier] ? ` · ${TIER[s.tier]}` : '');

/** 공개 단가로 계산한 예시 견적 세 칸 */
export const scopes = (rate, items) => `<div class="plans">
${items.map((s) => { const e = estimate(rate, s); return `<article class="plan">
  <h3>${s.name}</h3><p class="for">${s.who}</p>
  <p class="price"><span class="num">${e.total >= 10000 ? (e.total / 10000).toFixed(2).replace(/0$/, '') : n(e.total)}</span>${e.total >= 10000 ? '억 원' : '만 원'}</p>
  <p class="sub">${won(e.lo)} ~ ${won(e.hi)}</p>
  ${list(s.has)}
  <p class="mix">${mix(s)}</p>
  <a class="tlink" href="${calcLink(s)}">이 구성으로 계산해 보기 ${ARROW}</a>
</article>`; }).join('\n')}
</div>`;
export const rateNote = (rate) => `<p class="fine">홈페이지에 공개한 단가로 계산한 예시입니다. 단순 화면 ${won(rate.pages_simple)}, 복잡 화면 ${won(rate.pages_complex)}, 기본 기능 ${won(rate.mod_basic)}, 고급 기능 ${won(rate.mod_advanced)}, 외부 연동 ${won(rate.integrations)}이며 QA·PM ${rate.overhead_ratio * 100}%를 더했습니다. 부가세 별도이고, 실제 견적은 요구사항을 확인한 뒤 ±${rate.range_ratio * 100}% 안에서 조정합니다.</p>`;

export const afterCare = '인도한 뒤 6개월은 개발 결함을 무상으로 고칩니다. 그 뒤에는 통상 개발비의 연 10~15%로 유지보수를 맡으실 수 있고, 소스코드를 넘겨 드리므로 다른 업체에 맡기셔도 됩니다.';

/** 맞춤 개발 공통 진행 단계 */
export const buildSteps = (first) => steps([
  ['무료', '상담과 견적', first],
  ['1~2주', '계약과 기획', '검수 기준과 인도 기준을 계약에 적고 화면을 설계합니다.'],
  ['범위에 따라', '개발과 단계 검수', '매주 회의록으로 공유하고, 단계마다 검수에 합격해야 넘어갑니다.'],
  ['2주', '검수와 인도', '합격한 날이 잔금 정산일입니다. 소스코드와 운영 매뉴얼을 넘깁니다.'],
]);
