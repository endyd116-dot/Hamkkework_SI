/**
 * 분야별 «구축 비용» 페이지의 내용과 마크업. prerender.mjs 가 불러 cost/<slug>.html 로 만든다.
 *
 * 금액 규칙 (어기지 말 것)
 *  - 비영리: 2026-11-06 PM이 확정한 요금 (tbfa.co.kr/2 와 같은 금액). 임의로 바꾸지 않는다.
 *  - 그 밖: seed.json 의 공개 단가로 «계산한» 예시만 쓴다. 손으로 적은 금액을 넣지 않는다.
 *  - 실제 화면이 아닌 그림을 실제 화면이라고 쓰지 않는다. 성과 수치에는 누가 집계했는지 적는다.
 */

import { esc, faqItem, privacyConsent } from '../assets/js/templates.js';

const ARROW = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17 17 7M9 7h8v8"/></svg>';
const n = (v) => v.toLocaleString('ko-KR');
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
const list = (items) => `<ul class="ticks">${items.map((x) => `<li>${x}</li>`).join('')}</ul>`;
const sect = (title, body, id = '') => `<section class="cs"${id ? ` id="${id}"` : ''}><h2>${title}</h2><div class="cs-b">\n${body}\n</div></section>`;
const versus = (a, b) => `<div class="versus"><div><h3>${a[0]}</h3>${list(a[1])}</div><div><h3>${b[0]}</h3>${list(b[1])}</div></div>`;
const steps = (items) => `<ol class="csteps">${items.map(([t, h, p]) => `<li><b>${t}</b><h3>${h}</h3><p>${p}</p></li>`).join('')}</ol>`;

/** 공개 단가로 계산한 예시 견적 세 칸 */
const scopes = (rate, items) => `<div class="plans">
${items.map((s) => { const e = estimate(rate, s); return `<article class="plan">
  <h3>${s.name}</h3><p class="for">${s.who}</p>
  <p class="price"><span class="num">${e.total >= 10000 ? (e.total / 10000).toFixed(2).replace(/0$/, '') : n(e.total)}</span>${e.total >= 10000 ? '억 원' : '만 원'}</p>
  <p class="sub">${won(e.lo)} ~ ${won(e.hi)}</p>
  ${list(s.has)}
  <p class="mix">단순 화면 ${s.ps}, 복잡 화면 ${s.pc}, 기본 기능 ${s.mb}, 고급 기능 ${s.ma}${s.it ? `, 외부 연동 ${s.it}` : ''}${(s.ai || []).includes('agent') ? ', AI 에이전트' : ''}${s.tier === 'large' ? ' · 대규모 수준(2배)' : ''}</p>
  <a class="tlink" href="${calcLink(s)}">이 구성으로 계산해 보기 ${ARROW}</a>
</article>`; }).join('\n')}
</div>`;
const rateNote = (rate) => `<p class="fine">홈페이지에 공개한 단가로 계산한 예시입니다. 단순 화면 ${won(rate.pages_simple)}, 복잡 화면 ${won(rate.pages_complex)}, 기본 기능 ${won(rate.mod_basic)}, 고급 기능 ${won(rate.mod_advanced)}, 외부 연동 ${won(rate.integrations)}이며 QA·PM ${rate.overhead_ratio * 100}%를 더했습니다. 부가세 별도이고, 실제 견적은 요구사항을 확인한 뒤 ±${rate.range_ratio * 100}% 안에서 조정합니다.</p>`;

const afterCare = '인도한 뒤 6개월은 개발 결함을 무상으로 고칩니다. 그 뒤에는 통상 개발비의 연 10~15%로 유지보수를 맡으실 수 있고, 소스코드를 넘겨 드리므로 다른 업체에 맡기셔도 됩니다.';

/* ============================================================
   세 페이지
   ============================================================ */
export const costPages = (rate) => {
  const qms = [
    { name: '한 공장에서 시작', who: '종이 검사일지와 엑셀부터 없애고 싶은 공장', ps: 4, pc: 4, mb: 2, ma: 2, it: 0, has: ['검사 기준과 검사 입력', '부적합과 시정조치(CAPA)', '품질 대시보드', '알림, 이력 검색'] },
    { name: 'LOT 추적과 ERP 연동', who: '원료부터 출하까지 거꾸로 찾아야 하는 공장', ps: 8, pc: 10, mb: 3, ma: 4, it: 2, has: ['앞 구성 전체', 'LOT 단위 이력 추적', '수입·공정·출하 검사', '협력사 관리, 통계 보고서', 'ERP와 바코드 연동'] },
    { name: '여러 공장 통합', who: '공장마다 다른 기준을 본사가 함께 봐야 하는 회사', ps: 15, pc: 20, mb: 4, ma: 6, it: 5, tier: 'large', has: ['앞 구성 전체', '공장·라인별 권한과 비교', '이중화와 무중단 배포', '감사 기록, 보안 점검', '외부 시스템 연동 5건'] },
  ];
  const rental = [
    { name: '예약과 지출 정리부터', who: '숙소 몇 곳을 엑셀과 메신저로 관리하는 운영자', ps: 4, pc: 4, mb: 2, ma: 1, it: 1, has: ['예약 캘린더', '매물 관리', '매출과 지출 기록', '손님 정보와 알림', '구글 시트 자료 연동'] },
    { name: '여러 건물과 직원 운영', who: '건물과 직원이 늘어 권한과 손익을 나눠 봐야 하는 회사', ps: 8, pc: 8, mb: 3, ma: 3, it: 2, has: ['앞 구성 전체', '숙소별 손익, 플랫폼별 매출', '역할별 권한, 활동 기록', '정기 보고서 메일', '문자와 결제 연동'] },
    { name: 'AI 가격 추천까지', who: '쌓인 예약 기록으로 가격과 가동률을 판단하고 싶은 회사', ps: 8, pc: 8, mb: 3, ma: 3, it: 2, ai: ['agent'], has: ['앞 구성 전체', '예약률과 계절을 본 가격 추천', '사진·엑셀에서 매물 자동 입력', '운영 이상 신호 요약'] },
  ];
  const q = qms.map((s) => estimate(rate, s)), r = rental.map((s) => estimate(rate, s));

  return [
    /* ------------------------------------------------------------ */
    {
      slug: 'npo', cover: 'siren', nav: '비영리 후원관리', updated: '2026-12-22',
      title: '비영리 후원관리 시스템 구축 비용', titleTail: '3,900만 원부터',
      desc: '회원·후원 관리, 홈페이지, 문자 발송을 묶은 기본형은 구축비 3,900만 원, 월 39만 원입니다. 포함 항목과 3년 총비용, 월 구독형 프로그램이 나은 경우까지 정리했습니다.',
      h1: '비영리 후원관리 시스템,<br>구축 비용은 얼마일까요?',
      num: '3,900', unit: '만 원부터',
      lead: '회원, 후원, 발송, 홈페이지를 한 시스템으로 묶는 기본형의 구축비입니다. 월 운영비는 39만 원부터이고, 부가세 별도, 최소 약정은 12개월입니다.',
      ask: '우리 단체는 얼마가 들지<br>항목별로 뽑아 드립니다.',
      askLead: '지금 쓰는 엑셀과 업무 흐름을 함께 보는 진단은 무료입니다. 꼭 필요한 범위만 골라 금액과 일정을 정리해 드립니다.',
      placeholder: '예: 정기 후원자 300명, 엑셀과 효성 CMS로 관리 중입니다.',
      facts: '기본형 구축비 3,900만 원·월 39만 원, 표준형 7,900만 원·월 99만 원, 전문형 1억 9,000만 원부터·월 249만 원부터. 부가세 별도, 최소 약정 12개월',
      offers: [['기본형', 3900], ['표준형', 7900], ['전문형', 19000]],
      body: [
        sect('세 가지 구성과 금액', `<div class="plans">
<article class="plan"><h3>기본형</h3><p class="for">규모가 작거나 처음 도입하는 단체</p>
  <p class="price"><span class="num">3,900</span>만 원</p><p class="sub">월 운영비 39만 원</p>
  ${list(['회원과 후원 관리', '홈페이지와 응답폼', '문자·메일 발송', 'AI 하루 브리핑', '업무 공간(워크스페이스)'])}</article>
<article class="plan pick"><h3>표준형 <small>권장</small></h3><p class="for">사무국 업무까지 한곳에서 처리할 단체</p>
  <p class="price"><span class="num">7,900</span>만 원</p><p class="sub">월 운영비 99만 원</p>
  ${list(['기본형 전체', 'AI 비서', '후원자 여정과 자동 안부', '근태·급여·전자 근로계약', '전자결재와 지출결의'])}</article>
<article class="plan"><h3>전문형</h3><p class="for">대형 협회와 연합 단체</p>
  <p class="price"><span class="num">1.9</span>억 원부터</p><p class="sub">월 운영비 249만 원부터</p>
  ${list(['표준형 전체', '여러 조직 관리', '전용 서버와 도메인', '우선 응답', '맞춤 기능 개발 협의'])}</article>
</div>
<p class="fine">부가세 별도, 최소 약정 12개월. 약정 기간의 버그는 무상으로 고칩니다. 이미 실제 단체가 쓰고 있는 시스템을 단체에 맞게 옮겨 구축하기 때문에 처음부터 새로 만드는 것보다 적게 듭니다.</p>`, 'price'),
        sect('금액에 든 것, 따로 드는 것', `<dl class="bill">
<div><dt>구축비에 포함</dt><dd>단체에 맞춘 구축, 기존 자료 이전, 담당자 교육, 도메인 연결</dd></div>
<div><dt>월 운영비에 포함</dt><dd>서버·DB·파일 저장, 모니터링, 버그 무상 수정, 재교육, AI 기본 사용량</dd></div>
<div><dt>따로 드는 것</dt><dd>문자·알림톡 실비, 결제 대행(PG)과 CMS 수수료, 단체만의 추가 기능 개발</dd></div>
</dl>
<h3 class="mt">3년 동안 드는 돈</h3>
<table class="tb"><thead><tr><th>구성</th><th>구축비</th><th>운영비 36개월</th><th>합계</th></tr></thead><tbody>
<tr><th>기본형</th><td>${won(3900)}</td><td>${won(39 * 36)}</td><td><b>${won(3900 + 39 * 36)}</b></td></tr>
<tr><th>표준형</th><td>${won(7900)}</td><td>${won(99 * 36)}</td><td><b>${won(7900 + 99 * 36)}</b></td></tr>
</tbody></table>
<p class="fine">부가세와 문자 실비, 결제 수수료는 빠진 금액입니다.</p>`),
        sect('구독형 프로그램이 나은 단체도 있습니다', `${versus(
          ['월 구독형으로 충분한 경우', ['후원자 명단과 정기 출금만 관리하면 됩니다', '결재와 급여를 따로 처리해도 불편이 없습니다', '홈페이지를 바꿀 계획이 없습니다', '단체만의 업무 절차가 많지 않습니다']],
          ['맞춤 구축이 나은 경우', ['회원, 후원, 행사, 발송 기록이 서로 다른 파일에 있습니다', '후원 단계에 따라 감사 인사와 안내를 자동으로 보내고 싶습니다', '결재·근태·급여까지 한곳에서 처리하고 싶습니다', '신고 접수나 추모관처럼 우리 단체만의 기능이 필요합니다']],
        )}
<p>앞쪽에 더 가깝다면 구독형부터 써 보시길 권합니다. 상담에서도 그렇게 말씀드립니다.</p>`),
        sect('사무국의 일이 이렇게 바뀝니다', `<table class="tb tb-flow"><thead><tr><th></th><th>지금</th><th>시스템 도입 뒤</th><th>AI까지 더하면</th></tr></thead><tbody>
${[
  ['회원', '파일이 여러 개, 연락처가 제각각', '한 사람이 한 기록으로', '말로 물으면 바로 찾아 답변'],
  ['후원', '카드, CMS, 통장을 손으로 대조', '납부 현황이 한 표에', '떠날 것 같은 분을 매일 점수로 알림'],
  ['잠재 후원', '행사가 끝나면 명단이 서랍으로', '행사별 명단, 후원하면 자동 연결', '서명부 사진에서 명단 초안'],
  ['감사와 안부', '바쁜 날에는 인사가 밀림', '정해 둔 일정대로 발송', '문구 초안, 승인한 뒤 발송'],
  ['내부 운영', '메신저 결재, 엑셀 급여', '근태부터 통장 대조까지 연결', '전표 초안, 주간 보고'],
  ['담당자 교체', '사람이 떠나면 기록도 사라짐', '권한만 넘기면 이어서 업무', '새 담당자가 AI에게 물어보며 익힘'],
].map(([h, a, b, c]) => `<tr><th>${h}</th><td data-l="지금">${a}</td><td data-l="도입 뒤">${b}</td><td data-l="AI까지">${c}</td></tr>`).join('\n')}
</tbody></table>
<p class="fine">AI는 준비만 하고, 보내고 바꾸고 돈이 나가는 일은 사람이 승인해야 실행됩니다.</p>`),
        sect('지금 이 시스템으로 운영하는 단체', `<p class="big">(사)교사유가족협의회는 회원, 후원, 근태, 급여, 결재를 저희가 만든 SIREN으로 처리합니다.</p>
<div class="shots">
<figure><img src="/assets/images/platform/siren-home.webp" alt="교사유가족협의회 홈페이지 실제 화면" width="1600" height="1000" loading="lazy" decoding="async"><figcaption>협의회 홈페이지 실제 화면. <a href="https://tbfa.co.kr" target="_blank" rel="noopener">tbfa.co.kr</a></figcaption></figure>
<figure><img src="/assets/images/platform/siren-docs.webp" alt="SIREN 전자결재 화면" width="1280" height="800" loading="lazy" decoding="async"><figcaption>전자결재 실제 화면에 예시 자료를 넣은 모습</figcaption></figure>
</div>
<dl class="facts"><div><dt>기능 단위(API)</dt><dd class="num">662</dd></div><div><dt>데이터 표</dt><dd class="num">196</dd></div><div><dt>AI가 쓰는 업무 기능</dt><dd class="num">132</dd></div><div><dt>정기 자동 작업</dt><dd class="num">45</dd></div></dl>
<p class="fine">2026년 11월 저장소 집계. 함께워크 AX의 박두용 대표가 이 단체의 대표를 함께 맡고 있습니다. 만드는 사람이 매일 쓰는 시스템입니다.</p>`),
        sect('기본형은 보통 4~6주 걸립니다', `${steps([
          ['계약 전 · 무료', '업무 진단', '지금 쓰는 파일과 흐름을 보고 반복 업무 시간을 함께 잽니다.'],
          ['1~2주', '설계', '맞춤 기능, 권한, 결재 흐름, 화면과 문구를 정합니다.'],
          ['2~3주', '구축과 자료 이전', '도메인, 결제, 문자를 연결하고 엑셀 자료를 정리해 옮깁니다.'],
          ['1주', '교육과 전환', '교육과 병행 운영을 거쳐 전환합니다. 첫 달은 집중 지원합니다.'],
        ])}
<p>단체에서는 담당자 한 분, 지금 쓰는 파일, 결제 대행과 CMS 계약, 문자 발신번호와 알림톡 채널을 준비해 주시면 됩니다.</p>
<p class="fine">기본형 일정 예시입니다. 범위에 따라 달라지며 진단 뒤에 확정합니다.</p>`),
        sect('새 후원자를 찾는 일까지 필요하다면', `<p>이 시스템은 들어온 후원자를 오래 모시는 일을 맡습니다. 새 후원자를 만나는 광고와 활동 소식은 저희가 만든 마케팅 시스템 AM이 맡고, 캠페인에서 가입한 분의 기록은 회원 관리로 이어집니다.</p>
<p>자격을 갖춘 비영리 단체는 구글 검색광고를 월 최대 1만 달러까지 무료로 쓸 수 있습니다(<a href="https://www.google.com/grants/" target="_blank" rel="noopener">Google Ad Grants</a>). 우리 단체가 대상인지는 구글의 자격 확인을 거쳐야 합니다.</p>
<a class="tlink" href="https://withwork.tbfa.co.kr/product/?utm_source=siax_site&amp;utm_medium=organic&amp;utm_campaign=cost_npo" rel="noopener">AM 살펴보기 ${ARROW}</a>`),
      ],
      faqs: [
        { q: '엑셀로 관리하던 후원자 명단도 옮겨 주나요?', a: '네. 회원과 후원 이력을 정리해 저희가 옮겨 드립니다. 파일 상태는 무료 진단에서 함께 확인합니다.' },
        { q: '카드와 CMS 정기 출금이 모두 되나요?', a: '지금 운영 중인 시스템은 카드 정기결제, 효성 CMS, 계좌이체를 한 표에서 다룹니다. 결제 대행과 CMS 계약은 단체 명의로 맺고, 심사에 필요한 화면과 연동은 저희가 준비합니다.' },
        { q: '기부금 영수증도 발급되나요?', a: '운영 중인 시스템에는 납부 확인서 발급이 들어 있습니다. 기부금 영수증은 단체의 자격과 서식에 따라 달라지므로 진단 때 확인해 범위에 넣습니다.' },
        { q: 'AI가 후원자에게 마음대로 문자를 보내지는 않나요?', a: '보내지 않습니다. 대상과 건수, 문구를 먼저 보여 드리고 담당자가 승인한 것만 나갑니다. 누가 언제 승인했는지도 기록으로 남습니다.' },
        { q: '후원자 개인정보는 어떻게 보호하나요?', a: '회원과 관리자 로그인을 나누고 역할별로 권한을 켜고 끕니다. 주민등록번호는 암호화해 저장하고, 누가 무엇을 바꿨는지 기록합니다. AI 기능을 쓰면 필요한 범위의 데이터가 AI 서비스로 전달되며, 기능별로 끌 수 있습니다.' },
        { q: '계약을 끝내면 자료는 어떻게 되나요?', a: '단체의 자료를 내보내 드립니다. 최소 약정은 12개월이며 중도 해지 조건은 계약서에 적습니다.' },
      ],
    },

    /* ------------------------------------------------------------ */
    {
      slug: 'qms', cover: 'tqms', nav: '제조 품질관리', updated: '2026-12-22',
      title: '품질관리 시스템(QMS) 개발 비용', titleTail: '규모별 예시 견적',
      desc: `검사 기록과 부적합 관리부터 시작하면 약 ${won(q[0].total)}, LOT 추적과 ERP 연동까지는 약 ${won(q[1].total)}입니다. 금액을 가르는 항목과 정부 지원, 기성 제품이 나은 경우를 정리했습니다.`,
      h1: '품질관리 시스템(QMS),<br>개발 비용은 얼마일까요?',
      num: n(q[0].total), unit: '만 원에서 시작',
      lead: '한 공장에서 검사 기록과 부적합 관리부터 시작하는 예시 견적입니다. LOT 추적, ERP 연동, 여러 공장 통합으로 갈수록 금액이 커집니다. 부가세 별도입니다.',
      ask: '우리 공장은 얼마가 들지<br>항목별로 뽑아 드립니다.',
      askLead: '지금 쓰는 검사 양식만 보여 주셔도 됩니다. 꼭 필요한 화면과 기능을 나눠 금액과 일정을 정리해 드립니다.',
      placeholder: '예: 식품 공장 1곳, 종이 검사일지를 태블릿으로 바꾸고 싶습니다.',
      facts: `공개 단가로 계산한 예시 견적. 한 공장에서 시작 ${won(q[0].total)}, LOT 추적과 ERP 연동 ${won(q[1].total)}, 여러 공장 통합 ${won(q[2].total)}. 부가세 별도, ±${rate.range_ratio * 100}%`,
      offers: qms.map((s, i) => [s.name, q[i].total]),
      body: [
        sect('규모별 예시 견적', scopes(rate, qms) + rateNote(rate), 'price'),
        sect('금액을 가르는 다섯 가지', `<dl class="bill">
<div><dt>검사 양식의 수</dt><dd>제품과 공정마다 검사 항목이 다르면 화면이 늘어납니다. 양식을 직접 만들고 고치는 기능을 넣으면 처음에는 더 들지만 품목이 늘어도 추가 개발이 줄어듭니다.</dd></div>
<div><dt>LOT 추적의 깊이</dt><dd>완제품만 찾는지, 원료와 공정까지 거꾸로 찾는지에 따라 달라집니다. 회수 상황에 대비한다면 원료까지 이어야 합니다.</dd></div>
<div><dt>설비와 바코드</dt><dd>저울, 온도계, 바코드 장비에서 값을 자동으로 받으면 연동 건수만큼 늘어납니다. 1건에 ${won(rate.integrations)}입니다.</dd></div>
<div><dt>ERP·MES 연동</dt><dd>품목과 입고 정보를 어느 시스템에서 가져올지, 결과를 돌려보낼지 정해야 합니다. 상대 시스템의 연동 방식을 먼저 확인합니다.</dd></div>
<div><dt>현장 입력 방식</dt><dd>장갑을 끼고 태블릿으로 쓰는지, 통신이 끊기는 구역이 있는지에 따라 화면과 저장 방식이 달라집니다.</dd></div>
</dl>`),
        sect('기성 제품이 나은 공장도 있습니다', `${versus(
          ['기성 QMS로 충분한 경우', ['품목이 적고 검사 양식이 표준에 가깝습니다', 'ERP나 설비와 연결할 일이 없습니다', '제품이 정해 둔 절차에 업무를 맞출 수 있습니다', '심사에 필요한 문서 관리가 주된 목적입니다']],
          ['맞춤 개발이 나은 경우', ['공정과 품목마다 검사 기준이 다릅니다', '원료부터 출하까지 LOT를 이어서 봐야 합니다', '이미 쓰는 ERP, MES와 자료가 오가야 합니다', '고객사가 요구하는 보고 양식이 따로 있습니다']],
        )}
<p>기성 제품으로 해결되는 범위라면 그쪽을 먼저 권해 드립니다. 맞지 않는 부분만 따로 개발해 붙이는 방법도 있습니다.</p>`),
        sect('현장의 일이 이렇게 바뀝니다', `<table class="tb tb-flow"><thead><tr><th></th><th>종이와 엑셀일 때</th><th>시스템으로 하면</th></tr></thead><tbody>
${[
  ['검사 기준', '현장마다 다른 버전의 기준서를 씁니다', '품목별 검사 항목과 허용 범위를 한곳에서 관리합니다'],
  ['검사 기록', '몰아서 적고, 나중에 엑셀로 옮깁니다', '수입, 공정, 출하 검사를 현장에서 바로 입력합니다'],
  ['부적합과 시정조치', '조치가 끝났는지 메신저를 뒤져야 압니다', '원인, 조치, 재확인을 담당자와 기한으로 이어 갑니다'],
  ['LOT 추적', '회수 범위를 정하려면 일지를 하나씩 넘겨 봅니다', '문제가 된 원료가 어느 제품으로 갔는지 바로 찾습니다'],
  ['지표와 보고', '월말마다 자료를 모아 보고서를 만듭니다', '합격률과 불량 유형을 라인별, 기간별로 봅니다'],
].map(([h, a, b]) => `<tr><th>${h}</th><td data-l="지금">${a}</td><td data-l="시스템">${b}</td></tr>`).join('\n')}
</tbody></table>`),
        sect('수행한 사업: 아워홈 TQMS', `<p class="big">원료 입고부터 생산, 유통, 판매까지 전 공정의 품질 데이터를 한 플랫폼으로 묶은 10억 원 규모 사업입니다. 경쟁입찰 1위로 수주했습니다.</p>
${list(['LOT 단위 품질 지표와 이력 추적', '시정조치(CAPA) 절차 자동화', '생산 라인별 실시간 모니터링', 'React, Spring Boot, PostgreSQL, Kafka'])}
<p class="fine">구성원이 수행·수주한 사업이며 금액은 계약 규모입니다. 고객사 내부 화면은 공개하지 않습니다.</p>
<a class="tlink" href="/#cases">다른 레퍼런스 보기 ${ARROW}</a>`),
        sect('정부 지원을 받을 수 있나요?', `<p>중소벤처기업부의 스마트공장 구축지원사업이 대표적입니다. 2027년 사업은 <b>2026년 12월 7일부터 2027년 1월 6일까지</b> 신청을 받습니다. 총 2,696억 원으로 1,021개사를 지원하고, 사업에 따라 한도는 최대 2억 원에서 12억 원입니다.</p>
<p>신청 자격과 공급기업 조건, 품질관리 시스템이 지원 범위에 드는지는 신청하는 분야마다 다르므로 공고문에서 먼저 확인하셔야 합니다.</p>
<p class="fine">출처: <a href="https://eiec.kdi.re.kr/policy/materialView.do?num=289980" target="_blank" rel="noopener">중소벤처기업부 보도자료(2026년 11월 24일, KDI 경제정보센터)</a></p>`),
        sect('이렇게 진행합니다', `${steps([
          ['무료', '상담과 견적', '검사 양식과 업무 흐름을 보고 항목별 견적을 드립니다.'],
          ['1~2주', '계약과 기획', '검수 기준과 인도 기준을 계약에 적고 화면을 설계합니다.'],
          ['범위에 따라', '개발과 단계 검수', '매주 회의록으로 공유하고, 단계마다 검수에 합격해야 넘어갑니다.'],
          ['2주', '검수와 인도', '합격한 날이 잔금 정산일입니다. 소스코드와 운영 매뉴얼을 넘깁니다.'],
        ])}`),
      ],
      faqs: [
        { q: '엑셀로 쌓아 둔 검사 기록도 옮길 수 있나요?', a: '네. 지금 파일의 구조를 보고 시험 환경에 먼저 옮겨 확인한 뒤 실제 시스템으로 옮깁니다. 이관 결과는 확인서로 남깁니다.' },
        { q: '우리가 쓰는 ERP와 연결되나요?', a: `ERP가 자료를 주고받는 방법을 열어 두었는지에 따라 다릅니다. 계약 전에 확인하고, 연동은 1건에 ${won(rate.integrations)}으로 따로 견적합니다.` },
        { q: 'HACCP이나 ISO 심사에 쓸 수 있나요?', a: '심사에서 요구하는 기록을 남기고 찾는 기능은 만들 수 있고, 필요한 서식은 설계할 때 반영합니다. 다만 시스템이 인증을 보장하지는 않습니다.' },
        { q: 'AI가 사진으로 불량을 찾아낼 수 있나요?', a: `학습에 쓸 사진이 충분한지 먼저 확인해야 합니다. 처음에는 검사 기록 요약과 이상 신호 알림부터 붙이고, 사진 판정은 자료가 쌓인 뒤 시작하시길 권합니다. AI 에이전트는 ${won(rate.ai.agent)}, 자체 모델 학습은 ${won(rate.ai.finetune)}이 기준 단가입니다.` },
        { q: '일부만 먼저 만들 수 있나요?', a: '그렇게 시작하시길 권합니다. 한 라인의 검사 기록부터 바꾸고, 현장에서 자리 잡은 뒤 LOT 추적과 연동을 붙이면 위험이 작습니다.' },
        { q: '유지보수는 어떻게 하나요?', a: afterCare },
      ],
    },

    /* ------------------------------------------------------------ */
    {
      slug: 'rental', cover: 'houserent', nav: '임대·숙소 관리', updated: '2026-12-22',
      title: '임대·숙소 통합관리 프로그램 개발 비용', titleTail: '규모별 예시 견적',
      desc: `예약과 지출 정리부터 시작하면 약 ${won(r[0].total)}, 여러 건물과 직원 운영은 약 ${won(r[1].total)}입니다. 2개월 만에 구축한 사례와 월 구독형 프로그램이 나은 경우를 함께 정리했습니다.`,
      h1: '임대·숙소 통합관리 프로그램,<br>개발 비용은 얼마일까요?',
      num: n(r[0].total), unit: '만 원에서 시작',
      lead: '숙소 몇 곳의 예약과 지출을 한곳에 모으는 예시 견적입니다. 건물과 직원이 늘고 AI 가격 추천을 더할수록 금액이 커집니다. 부가세 별도입니다.',
      ask: '우리 숙소는 얼마가 들지<br>항목별로 뽑아 드립니다.',
      askLead: '지금 쓰는 엑셀이나 구글 시트만 보여 주셔도 됩니다. 꼭 필요한 화면과 기능을 나눠 금액과 일정을 정리해 드립니다.',
      placeholder: '예: 단기임대 12실, 예약은 여러 플랫폼, 정산은 엑셀로 합니다.',
      facts: `공개 단가로 계산한 예시 견적. 예약과 지출 정리부터 ${won(r[0].total)}, 여러 건물과 직원 운영 ${won(r[1].total)}, AI 가격 추천까지 ${won(r[2].total)}. 부가세 별도, ±${rate.range_ratio * 100}%`,
      offers: rental.map((s, i) => [s.name, r[i].total]),
      body: [
        sect('규모별 예시 견적', scopes(rate, rental) + rateNote(rate), 'price'),
        sect('금액을 가르는 네 가지', `<dl class="bill">
<div><dt>건물 수보다 업무 종류</dt><dd>같은 방식으로 운영한다면 객실이 늘어도 개발비는 크게 늘지 않습니다. 단기, 월 단위, 장기 임대를 함께 운영하면 요금과 정산 규칙이 갈라져 화면과 기능이 늘어납니다.</dd></div>
<div><dt>예약 플랫폼 연동</dt><dd>예약 플랫폼은 승인받은 업체에만 연동을 여는 경우가 많습니다. 열리지 않으면 달력(iCal) 동기화나 엑셀 올리기로 대신합니다.</dd></div>
<div><dt>정산 규칙</dt><dd>건물주마다 수수료와 비용 분담이 다르면 규칙을 설정하는 화면이 필요합니다.</dd></div>
<div><dt>현장 업무</dt><dd>청소, 점검, 비품 담당자가 따로 쓰는 화면과 알림이 있으면 역할별로 늘어납니다.</dd></div>
</dl>`),
        sect('구독형 프로그램이 나은 곳도 있습니다', `${versus(
          ['월 구독형으로 충분한 경우', ['숙소가 몇 곳이고 예약 달력만 모으면 됩니다', '수수료와 정산 규칙이 단순합니다', '프로그램이 정해 둔 방식에 맞출 수 있습니다', '직원 권한을 나눌 일이 없습니다']],
          ['맞춤 개발이 나은 경우', ['단기, 월 단위, 장기 임대를 함께 운영합니다', '건물주마다 정산 방식이 다릅니다', '직원과 청소 담당자의 권한을 나눠야 합니다', '엑셀에 쌓인 기록으로 가격을 정하고 싶습니다']],
        )}
<p>앞쪽에 더 가깝다면 구독형부터 써 보시길 권합니다. 상담에서도 그렇게 말씀드립니다.</p>`),
        sect('2개월 만에 구축한 HouseRentAms', `<p class="big">수기와 엑셀로 운영하던 여러 건물의 단기임대를 한 플랫폼으로 옮겼습니다.</p>
<div class="shots one"><figure><img src="/assets/images/cases/houserent.webp" alt="HouseRentAms 운영 화면" width="1400" height="672" loading="lazy" decoding="async"><figcaption>HouseRentAms 실제 화면. 손님 이름은 가렸습니다.</figcaption></figure></div>
${list(['예약 캘린더, 매물·매출·지출 관리', '숙소별 손익과 플랫폼별 매출 통계', '역할별 권한, 활동 기록, 백업과 복원', '예약률과 계절을 본 AI 가격 추천과 운영 요약', '구글 시트를 읽어 매물, 예약, 지출로 나눠 입력'])}
<dl class="facts two"><div><dt>6개월 매출</dt><dd class="num">+37%</dd></div><div><dt>인건비</dt><dd class="num">−40%</dd></div></dl>
<p class="fine">고객사가 6개월 동안 집계한 값입니다. 운영 방식에 따라 다르며 같은 결과를 보장하지 않습니다.</p>`),
        sect('이렇게 진행합니다', `${steps([
          ['무료', '상담과 견적', '지금 쓰는 파일과 업무 흐름을 보고 항목별 견적을 드립니다.'],
          ['1~2주', '계약과 기획', '검수 기준과 인도 기준을 계약에 적고 화면을 설계합니다.'],
          ['범위에 따라', '개발과 단계 검수', '매주 회의록으로 공유하고, 단계마다 검수에 합격해야 넘어갑니다.'],
          ['2주', '검수와 인도', '합격한 날이 잔금 정산일입니다. 소스코드와 운영 매뉴얼을 넘깁니다.'],
        ])}`),
      ],
      faqs: [
        { q: '엑셀이나 구글 시트 자료를 옮길 수 있나요?', a: '네. HouseRentAms에는 구글 시트를 읽어 매물, 예약, 지출로 나눠 넣는 기능을 만들었습니다. 파일마다 구조가 달라 옮기기 전에 함께 확인합니다.' },
        { q: '에어비앤비 예약이 자동으로 들어오나요?', a: '예약 플랫폼은 승인받은 업체에만 연동을 여는 경우가 많습니다. 열리지 않으면 달력(iCal) 동기화나 엑셀 올리기로 대신합니다. 어떤 방식이 되는지 계약 전에 확인해 드립니다.' },
        { q: '월세를 받는 장기 임대도 되나요?', a: '됩니다. 장기 임대는 계약 기간, 보증금, 월세 청구, 연체 안내가 중심이라 화면 구성이 달라집니다. 저희가 실제로 구축한 사례는 단기임대이므로 필요한 업무를 먼저 자세히 여쭙겠습니다.' },
        { q: '입금 확인도 자동으로 되나요?', a: `결제사나 은행 자료를 연결하면 입금과 청구를 맞춰 볼 수 있습니다. 연동은 1건에 ${won(rate.integrations)}으로 따로 견적합니다. 통장 내역을 맞추는 기능은 저희가 운영하는 SIREN에서 매일 쓰고 있습니다.` },
        { q: '휴대폰에서도 쓸 수 있나요?', a: '네. 웹으로 만들어 앱을 설치하지 않아도 휴대폰과 태블릿에서 열립니다. 앱 스토어에 올리는 앱이 필요하면 따로 견적합니다.' },
        { q: '유지보수는 어떻게 하나요?', a: afterCare },
      ],
    },
  ];
};

/* ============================================================
   페이지 본문 (blog.html 껍데기의 <main> 안에 들어간다)
   ============================================================ */
export function costMain(p, all) {
  return `<article class="cost">
  <header class="cost-hero">
    <div>
      <p class="crumb"><a href="/">함께워크 AX</a><span>구축 비용</span></p>
      <h1>${p.h1}</h1>
      <p class="from"><span class="num">${p.num}</span>${p.unit}</p>
      <p class="lead">${p.lead}</p>
      <p class="acts"><a class="btn" href="#ask">무료로 견적 받기</a><a class="tlink" href="#price">금액 자세히 보기</a></p>
    </div>
    <figure><img src="/assets/images/covers/${p.cover}.webp" srcset="/assets/images/covers/${p.cover}-sm.webp 720w, /assets/images/covers/${p.cover}.webp 1600w" sizes="(max-width: 860px) 100vw, 50vw" alt="" width="1600" height="1200" fetchpriority="high"></figure>
  </header>
${p.body.join('\n')}
${sect('자주 묻는 질문', p.faqs.map(faqItem).join('\n'), 'faq')}
  <section class="ask" id="ask">
    <div><h2>${p.ask}</h2><p class="lead">${p.askLead}</p>
      <dl><div><dt>전화</dt><dd><a href="tel:010-2807-5242">010-2807-5242</a> (박두용 PM)</dd></div><div><dt>회신</dt><dd>24시간 안에</dd></div></dl></div>
    <form class="form" id="costForm" data-topic="${esc(p.title)}">
      <div class="row2">
        <div class="field"><label for="cf_name">이름</label><input id="cf_name" name="name" required autocomplete="name"></div>
        <div class="field"><label for="cf_company">회사·단체 (선택)</label><input id="cf_company" name="company" autocomplete="organization"></div>
      </div>
      <div class="field"><label for="cf_contact">전화번호 또는 메일</label><input id="cf_contact" name="contact" required placeholder="010-0000-0000"></div>
      <div class="field"><label for="cf_msg">지금 상황 (선택)</label><textarea id="cf_msg" name="message" placeholder="${esc(p.placeholder)}"></textarea></div>
      ${privacyConsent()}
      <button class="btn" type="submit">견적 요청 보내기</button>
      <p class="form-note" id="cfMsg" role="status"></p>
    </form>
  </section>
  <nav class="more" aria-label="다른 분야 구축 비용"><h2>다른 분야의 비용</h2>
${all.filter((x) => x.slug !== p.slug).map((x) => `    <a href="/cost/${x.slug}"><img src="/assets/images/covers/${x.cover}-sm.webp" alt="" width="720" height="540" loading="lazy" decoding="async"><b>${x.nav}</b><span>${x.num}${x.unit}</span></a>`).join('\n')}
    <a class="calc" href="/#pricing"><b>견적 계산기</b><span>화면과 기능을 골라 바로 계산하기</span></a>
  </nav>
</article>`;
}

/** AI용 전체 텍스트에 넣을 순수 글 */
export const plain = (html) => html.replace(/<h2[^>]*>/g, '\n\n### ').replace(/<h3[^>]*>/g, '\n\n#### ').replace(/<\/(h2|h3|p|li|tr|dd|figcaption|summary)>/g, '\n').replace(/<\/(td|th|dt|b)>/g, ' ').replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/[ \t]+/g, ' ').replace(/ *\n */g, '\n').replace(/\n{3,}/g, '\n\n').trim();
