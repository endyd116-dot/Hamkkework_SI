/**
 * «대표님께 보낼 한 장 요약» (/summary) — 찾아온 직원이 그대로 보고할 수 있게.
 * 화면에서는 카드 한 장, 인쇄하면 A4 한 장. 금액은 비용 페이지와 같은 계산값을 쓴다(손으로 적지 말 것).
 */
import { won } from './cost-kit.mjs';

export function summaryMain({ facts, costs, cases }) {
  /* 비용 페이지의 예시 견적(ex)과 같은 값 */
  const at = (slug, i = 0) => costs.find((x) => x.slug === slug).ex[i];
  const man = (v) => won(v).replace(/ 원$/, '');
  const items = [
    ['작은 자동화 1건', '문의 분류, 엑셀 정리, 보고서 초안 같은 반복 업무 하나에 AI를 붙입니다', man(at('ai', 0))],
    ['사내 AI 챗봇', '규정, 매뉴얼, 지난 제안서를 근거로 답하고 근거 문서를 함께 보여 줍니다', man(at('ai', 1))],
    ['회사 홈페이지', '소개, 서비스, 실적, 문의와 소식 관리', man(at('web', 0))],
    ['앱', '핵심 기능부터 확인하는 앱, 아이폰과 안드로이드 함께', man(at('app', 0))],
    ['업무 프로그램·ERP', '엑셀로 하던 일을 여러 명이 함께 쓰는 시스템으로', man(at('erp', 0))],
  ];
  const refs = ['tqms', 'lcms', 'kma', 'maimai', 'kurly', 'siren'].map((id) => cases.find((c) => c.id === id)).filter(Boolean);
  return `<article class="sum" id="sum">
  <header class="sum-top">
    <div><p class="sum-k">함께워크 AX 소개 · ${facts.updated.replace(/^(\d+)-0?(\d+)-0?(\d+)$/, '$1년 $2월 $3일')} 기준</p>
      <h1>AI 도입과 시스템 개발,<br>작은 일 하나부터 직접 만들어 드립니다.</h1></div>
    <p class="sum-tools"><button type="button" class="btn btn-sm" id="sumPrint">인쇄·PDF로 저장</button><button type="button" class="btn btn-sm btn-line" id="sumShare">링크 보내기</button></p>
  </header>

  <section><h2>무엇을, 얼마에</h2>
    <table class="sum-t"><tbody>
${items.map(([h, d, p]) => `      <tr><th>${h}</th><td>${d}</td><td class="p">${p} 원부터</td></tr>`).join('\n')}
    </tbody></table>
    <p class="sum-f">공개 단가로 계산한 시작 가격입니다. 부가세 별도. 정확한 금액은 30분 무료 상담 뒤 줄마다 나눈 견적서로 드립니다.</p>
  </section>

  <section class="sum-two">
    <div><h2>누가 만드나요</h2>
      <ul class="sum-l">${facts.team.map((p) => `<li><b>${p.name}</b> ${p.role}. ${p.bio}</li>`).join('')}</ul>
      <p class="sum-f">외주와 재하청 없이 계약한 두 사람이 직접 만듭니다.</p></div>
    <div><h2>만들어 온 것</h2>
      <ul class="sum-l">${refs.map((c) => `<li><b>${c.client.split(' ·')[0].split(' (')[0]}</b> ${c.title.replace(/\.$/, '')}${c.amount && /억/.test(c.amount) ? ` · ${c.amount.split(' ·')[0]}` : ''}</li>`).join('')}</ul>
      <p class="sum-f">구성원이 수행·수주한 사업입니다. 대형 경쟁입찰 1위 수주 포함, 누적 38억 원 이상.</p></div>
  </section>

  <section class="sum-two">
    <div><h2>어떻게 진행하나요</h2>
      <ol class="sum-l">${facts.steps.map((s) => `<li><b>${s.title}</b> ${s.duration}</li>`).join('')}</ol></div>
    <div><h2>약속</h2>
      <ul class="sum-l"><li><b>항목별 견적</b> 합의한 범위만 청구합니다</li><li><b>결제</b> 계약 30% · 디자인 확정 30% · 검수 합격 40%</li><li><b>무상 하자보증</b> 인도 뒤 6개월</li><li><b>소스코드</b> 인도할 때 전부 넘겨 드립니다</li><li><b>AI</b> 보내고 바꾸는 일은 사람이 승인해야 실행됩니다</li></ul></div>
  </section>

  <footer class="sum-foot">
    <p><b>문의</b> ${facts.tel} (박두용) · ${facts.email} · siax.tbfa.co.kr</p>
    <p>${facts.name} · 대표 ${facts.biz.ceo} · 사업자등록번호 ${facts.biz.no} · ${facts.biz.region} ${facts.biz.city} ${facts.biz.street}</p>
  </footer>
</article>
<script>
document.getElementById('sumPrint').addEventListener('click', () => print());
document.getElementById('sumShare').addEventListener('click', async (e) => {
  const data = { title: '함께워크 AX 소개 한 장', text: 'AI 도입과 시스템 개발 업체 소개입니다.', url: location.origin + '/summary' };
  try { if (navigator.share) return await navigator.share(data); await navigator.clipboard.writeText(data.url); e.target.textContent = '주소를 복사했습니다'; }
  catch { /* 공유 창을 닫은 경우 */ }
});
</script>`;
}
