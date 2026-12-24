/**
 * 레퍼런스 상세페이지 — 지금 돌아가고 있어 직접 열어 보거나 화면을 보여 줄 수 있는 시스템 네 가지.
 *   /work/siren · /work/houserent · /work/on · /work/am   (prerender.mjs가 blog.html 껍데기로 만든다)
 *
 * 지키는 것
 *   - 숫자는 저장소에서 센 값이나 운영 기록에 남은 값만 쓰고, 센 때를 같이 적는다.
 *   - 지어낸 자료를 넣어 찍은 화면은 캡션에 «예시 자료»라고 밝힌다. 실제 회원·손님 정보는 쓰지 않는다.
 *   - 글자는 움직이지 않는다. 움직이는 것은 첫 화면의 그림과 영상뿐이다.
 *   - 그림과 카드 색은 seed.json 의 같은 id 레퍼런스(cover, video, tone)를 그대로 쓴다.
 * 화면을 다시 찍는 도구: ../_siax-checks 의 hracap·oncap·webcap·workimg
 */
import { esc, privacyConsent } from '../assets/js/templates.js';
import { ARROW } from './cost-kit.mjs';

/* ---------- 조각 ---------- */
const img = (src, alt, w, h, x = '') => `<img src="/assets/images/${src}.webp" alt="${esc(alt)}" width="${w}" height="${h}" loading="lazy" decoding="async"${x}>`;
/** 브라우저 창에 담은 화면 */
const frame = (inner, bar, cap = '') => `<figure class="wk-shot"><div class="wk-frame"><div class="frame-bar" aria-hidden="true"><i></i><i></i><i></i><span>${bar}</span></div>${inner}</div>${cap ? `<figcaption>${cap}</figcaption>` : ''}</figure>`;
const phone = (inner) => `<div class="wk-phone">${inner}</div>`;
/** 색 바탕 띠 */
const stage = (inner, cls = '') => `<section class="wk-stage ${cls}" data-tone="dark"><div class="wk-in">${inner}</div></section>`;
const say = (h, p = '', more = '') => `<div class="wk-say"><h2>${h}</h2>${p ? `<p>${p}</p>` : ''}${more}</div>`;
const split = (text, pic, flip = false) => `<section class="wk-split${flip ? ' flip' : ''}">${text}${pic}</section>`;
const rows = (list) => `<dl class="wk-rows">${list.map(([t, d]) => `<div><dt>${t}</dt><dd>${d}</dd></div>`).join('')}</dl>`;
const log = (list) => `<ol class="wk-log">${list.map(([when, what]) => `<li><time>${when}</time><p>${what}</p></li>`).join('')}</ol>`;
const DEMO = '실제 프로그램에 예시 자료를 넣은 화면입니다.';

/* ============================================================
   페이지 네 장
   ============================================================ */
export const works = [
  /* ------------------------------------------------------------ */
  {
    slug: 'siren', nav: 'SIREN', kind: '비영리 단체 통합 운영', updated: '2026-12-25', mid: '#5A2D1B',
    title: '비영리 단체 통합 운영 시스템, SIREN',
    desc: '(사)교사유가족협의회가 매일 쓰는 통합 운영 시스템입니다. 홈페이지, 회원, 후원, 신고 접수, 전자결재, 근태와 급여를 하나로 잇고 AI가 반복되는 일을 준비합니다. 실제 화면과 규모를 공개합니다.',
    h1: '단체 하나가<br>매일 쓰는 운영 시스템',
    lead: '(사)교사유가족협의회는 홈페이지와 회원, 후원, 결재, 근태를 SIREN 하나로 처리합니다. 저희가 만들었고, 지금도 매일 쓰면서 고치고 있습니다.',
    live: ['https://tbfa.co.kr', '운영 중인 사이트 보기'], cost: ['npo', '협회·단체 시스템 비용'],
    facts: [['분야', '비영리 단체, 협회'], ['개발 시작', '2026년 5월 1일'], ['규모', 'API 662개, 데이터 표 196개'], ['지금', '매일 운영 중']],
    front: `<div class="wk-duo">${frame(img('platform/siren-home', '교사유가족협의회 홈페이지 첫 화면', 1600, 1000), 'tbfa.co.kr')}${phone(img('platform/siren-home-mobile', '휴대폰에서 본 교사유가족협의회 홈페이지', 720, 1558))}</div>`,
    frontCap: '교사유가족협의회 홈페이지 실제 화면',
    body: [
      split(say('일곱 가지 일이<br>한 시스템으로 이어집니다'), rows([
        ['회원', '홈페이지에서 가입하면 회원 장부에 바로 올라갑니다.'],
        ['후원', '카드 정기결제, 효성 CMS, 계좌이체를 한 표에서 봅니다.'],
        ['신고 접수', '신고가 들어오면 AI가 먼저 분석하고 운영진 검토로 넘깁니다.'],
        ['전자결재', '기안하면 결재선을 따라 흐르고, 끝나면 지출로 이어집니다.'],
        ['근태와 급여', '출퇴근과 휴가, 급여를 같은 곳에서 처리합니다.'],
        ['전자 근로계약', '계약서를 화면에서 쓰고 서명합니다.'],
        ['통장 대조', '통장 내역을 올리면 지출과 맞춰 봅니다.'],
      ])),
      stage(`${say('결재는 시스템 안에서 끝납니다', '기안을 올리면 결재할 사람에게 차례로 갑니다. 승인이 끝난 지출은 장부까지 이어집니다.')}
${frame('<video data-src="/assets/video/siren-docs.mp4" poster="/assets/images/platform/siren-docs.webp" muted loop playsinline preload="none" width="1280" height="800" style="--fa:1.27" aria-label="전자결재 품의서를 승인하는 화면"></video>', 'SIREN 전자결재', '실제 프로그램에 예시 자료를 넣어 녹화했습니다.')}`),
      split(say('AI가 준비하고<br>사람이 승인합니다', '보내고, 바꾸고, 돈이 나가는 일은 사람이 승인해야 실행됩니다. 누가 언제 승인했는지도 모두 남습니다.'), rows([
        ['매일 새벽', '정기 후원자가 떠날 조짐이 있는지 살핍니다.'],
        ['매일 아침', '오늘 할 일과 늦어지는 작업을 정리해 둡니다.'],
        ['일하는 동안', '통장 출금 내역을 계정과목으로 나누고 전표 초안을 만듭니다. 사진과 PDF에서 명단 초안도 만듭니다.'],
        ['매주 월요일', '현황 보고서 초안을 씁니다.'],
      ])),
      `<section class="wk-pair">${say('그 단체에만 필요한 일도<br>같은 시스템 안에 있습니다', '교권 침해 신고 접수와 온라인 추모관은 이 단체에 맞춰 처음부터 만들었습니다.')}
<div>${frame(img('platform/siren-report', '악성 민원과 교권 침해 신고 접수 화면', 1400, 875), '신고 접수', '실제 화면')}${frame(img('platform/siren-memorial', '온라인 추모관 화면', 1400, 875), '온라인 추모관', '실제 화면')}</div></section>`,
      `<section class="wk-count"><h2>지금 이만큼 돌아가고 있습니다</h2><dl>${[['API', '662'], ['데이터 표', '196'], ['AI가 쓰는 업무 기능', '132'], ['정기 자동 작업', '45']].map(([k, v]) => `<div><dt>${k}</dt><dd class="num">${v}</dd></div>`).join('')}</dl>
<p class="fine">2026년 11월 저장소 집계. SIREN은 (사)교사유가족협의회가 쓰는 시스템이며, 함께워크 AX의 박두용 대표가 이 단체의 대표를 함께 맡고 있습니다. 만드는 사람이 매일 쓰는 시스템입니다.</p></section>`,
      split(say('문을 연 뒤에도<br>계속 만들고 있습니다', '저장소 기록에서 큰 것만 추렸습니다.'), log([
        ['2026년 5월 1일', '개발 시작'],
        ['5월 13일', 'AI가 쓰는 업무 기능 5개로 첫 에이전트'],
        ['5월 14일', '통장 내역을 올리면 지출과 맞춰 보는 화면'],
        ['5월 19일', '근태 관리'],
        ['5월 24일', '온라인 추모관'],
        ['7월 27일', '전자 근로계약'],
        ['11월', 'AI가 쓰는 업무 기능 132개'],
      ])),
    ],
    ask: ['단체 운영을<br>한곳으로 모으고 싶으신가요?', '회원 명단, 후원 내역, 결재 방식 가운데 지금 가장 번거로운 것부터 말씀해 주세요. 30분 첫 미팅에서 먼저 옮길 일을 같이 정합니다.', '예: 회원 800명, 회비는 CMS, 명단은 엑셀로 관리합니다.'],
    summary: '(사)교사유가족협의회가 매일 쓰는 비영리 통합 운영 시스템. 홈페이지, 회원, 후원, 신고 접수, 전자결재, 근태, 급여, 전자 근로계약, 통장 대조를 하나로 연결했고 AI가 초안을 준비하면 사람이 승인합니다. 2026년 11월 저장소 집계로 API 662개, 데이터 표 196개, AI 업무 기능 132개, 정기 자동 작업 45개입니다.',
  },

  /* ------------------------------------------------------------ */
  {
    slug: 'houserent', nav: 'HouseRentAms', kind: '단기임대 통합 관리', updated: '2026-12-25', mid: '#0A4A63',
    title: '단기임대 통합 관리 프로그램, HouseRentAms',
    desc: '여러 숙소의 예약, 매출, 지출, 청소와 직원 일정을 한 화면에 모은 단기임대 관리 프로그램입니다. 예약 달력, 숙소별 손익, 가격 제안을 실제 프로그램 화면으로 보여 드립니다.',
    h1: '숙소 여러 곳을<br>한 화면에서 봅니다',
    lead: '단기임대를 운영하는 고객사를 위해 만든 관리 프로그램입니다. 예약과 청소, 매출과 지출이 한곳에 모이고, 쌓인 예약 기록으로 숙소마다 적정 가격을 제안합니다.',
    cost: ['rental', '임대·숙소 관리 비용'],
    facts: [['분야', '단기임대, 숙박'], ['맡은 일', '기획, 개발, 개선'], ['규모', '관리자 메뉴 19개'], ['최근 개선', '2026년 9월, 고객 요청 두 차례']],
    front: frame(img('work/hr-home', '오늘 들어오고 나가는 손님과 숙소 상태가 보이는 첫 화면', 1600, 1067, ' style="--fa:1.2"'), 'HouseRentAms'),
    frontCap: `${DEMO} 숙소와 손님은 지어낸 이름입니다.`,
    body: [
      stage(`${say('예약 달력 하나로<br>모든 숙소를 봅니다', '입실과 퇴실, 청소와 직원 일정이 같은 달력에 놓입니다. 에어비앤비나 부킹닷컴처럼 예약이 들어온 곳마다 색이 달라 한눈에 구분됩니다.')}
${frame(img('work/hr-calendar', '모든 숙소의 입실, 퇴실, 청소 일정이 모인 월간 달력', 1600, 1067), '예약 관리', DEMO)}`),
      split(say('숙소 하나만<br>골라 볼 수도 있습니다', '숙소를 고르면 그 방의 한 달이 막대로 펼쳐집니다. 비어 있는 날이 바로 보여 예약 문의에 그 자리에서 답할 수 있습니다.'),
        `<figure class="wk-shot plain">${img('work/hr-stay', '숙소 한 곳의 한 달 예약을 막대로 보여 주는 달력', 1400, 907)}<figcaption>${DEMO}</figcaption></figure>`),
      split(say('숙소마다 얼마가 남는지<br>바로 보입니다', '매출에서 운영 지출을 뺀 순이익과 수익률을 숙소별로 계산합니다. 처음 들어간 투자비는 따로 떼어 볼 수 있습니다. 표는 엑셀로 내려받고, 고친 파일을 다시 올려도 됩니다.'),
        frame(img('work/hr-pnl', '숙소별 매출, 지출, 순이익과 수익률 표', 1600, 1067), '통계와 보고서', DEMO), true),
      split(say('가격은 쌓인 기록을 보고<br>제안합니다', '최근 90일 예약과 평일·주말 차이, 수요 흐름을 계산해 숙소마다 적정 가격을 냅니다. 사람이 적용을 눌러야 가격이 바뀝니다.'),
        frame(img('work/hr-price', '지금 가격과 제안 가격을 나란히 보여 주는 화면', 1600, 1067), '가격 제안', DEMO)),
      stage(`${say('현장에서는<br>휴대폰으로 봅니다', '오늘 들어오는 손님과 나가는 손님, 청소할 곳이 첫 화면에 나옵니다. 매니저는 맡은 숙소만 고칠 수 있고, 현장 직원은 보기만 합니다. 특이사항은 사진과 함께 남깁니다.')}
<div class="wk-phones">${phone(img('work/hr-m-home', '휴대폰 첫 화면', 720, 1558))}${phone(img('work/hr-m-stay', '휴대폰에서 본 숙소별 예약 달력', 720, 1558))}${phone(img('work/hr-m-price', '휴대폰에서 본 가격 제안', 720, 1558))}</div><p class="wk-cap">${DEMO}</p>`, 'side'),
      split(say('쓰던 구글 시트를<br>그대로 가져옵니다'), rows([
        ['읽기', '시트 주소를 넣으면 AI가 칸을 알아보고 매물, 예약, 지출로 나눕니다.'],
        ['확인', '새로 넣을 것과 바뀔 것을 먼저 보여 줍니다. 잘못 읽은 줄은 고치거나 뺍니다.'],
        ['적용', '확인을 마치고 적용을 눌러야 들어갑니다.'],
      ])),
      split(say('쓰면서 나온 요청을<br>계속 반영합니다', '저장소 기록에서 큰 것만 추렸습니다.'), log([
        ['2026년 4월 28일', '지금 버전 개발 시작'],
        ['4월 30일', '구글 시트를 AI가 읽어 넣기'],
        ['9월 9일', '고객 1차 요청 반영. 매물, 예약, 지출, 달력, 통계'],
        ['9월 28일', '고객 2차 요청 반영. 달력, 예약, 일정, 지출, 정기 지출'],
      ])),
    ],
    ask: ['숙소나 건물 관리를<br>엑셀로 하고 계신가요?', '지금 쓰는 엑셀이나 구글 시트만 보여 주셔도 됩니다. 30분 첫 미팅에서 먼저 옮길 일과 나중에 붙일 일을 같이 나눕니다.', '예: 단기임대 12실, 예약은 여러 곳에서 받고 정산은 엑셀로 합니다.'],
    summary: '여러 숙소의 예약, 매출, 지출, 청소, 직원 일정을 한 화면에 모은 단기임대 관리 프로그램. 예약 경로별 색 구분 달력, 숙소별 손익, 최근 90일 예약을 본 가격 제안, 구글 시트 자동 분류 입력을 갖췄고 관리자 메뉴는 19개입니다. 2026년 9월 고객 요청을 두 차례 반영했습니다.',
  },

  /* ------------------------------------------------------------ */
  {
    slug: 'on', nav: '함께워크 ON', kind: '24시간 무인 공유오피스', updated: '2026-12-25', mid: '#0E5434',
    title: '24시간 무인 공유오피스 시스템, 함께워크 ON',
    desc: '가입, 전자계약, 결제, 현관문 열기, 좌석 현황, 회의실 예약까지 휴대폰 하나로 끝나는 24시간 무인 공유오피스 시스템입니다. 실제 프로그램 화면과 문을 연 뒤 고쳐 온 기록을 공개합니다.',
    h1: '직원이 없어도<br>24시간 여는 공유오피스',
    lead: '회원이 휴대폰으로 가입하고, 계약하고, 결제하고, 문을 엽니다. 저희가 만들어 2026년 5월부터 직접 운영하고 있는 서비스입니다.',
    live: ['https://withon.tbfa.co.kr/welcome.html', '운영 중인 사이트 보기'], cost: ['app', '앱 개발 비용'],
    facts: [['분야', '공유오피스, 무인 매장'], ['서비스 시작', '2026년 5월 28일'], ['규모', '데이터 표 93개, 자동 작업 50개'], ['지금', '실제 회원이 이용 중']],
    front: `<div class="wk-phones lift">${phone(img('work/on-m-seat', '빈자리와 내 자리가 보이는 좌석 도면', 720, 1558))}${phone(img('work/on-m-home', '문 열기, 외출, 퇴실 단추가 있는 회원 첫 화면', 720, 1558))}${phone(img('work/on-m-book', '회의실 예약 내역', 720, 1558))}</div>`,
    frontCap: '회원이 휴대폰에서 보는 화면입니다. 실제 프로그램에 예시 자료를 넣었습니다.',
    body: [
      split(say('가입부터 문 여는 일까지<br>휴대폰 하나로'), `<ol class="wk-steps">${[
        ['가입', '문자로 받은 인증번호만 넣으면 됩니다.'],
        ['계약', '화면에서 계약서를 읽고 서명합니다. 서명한 계약서는 파일로 남습니다.'],
        ['결제', '카드로 한 번에 내거나 매달 자동으로 냅니다.'],
        ['입실', '앱에서 «문 열기»를 누르면 현관문이 열립니다. 자리에 앉으면 좌석 현황이 바로 바뀝니다.'],
      ].map(([h, p]) => `<li><h3>${h}</h3><p>${p}</p></li>`).join('')}</ol>`),
      stage(`${say('운영자는<br>이 화면부터 봅니다', '오늘 결제와 입실, 빈자리, 처리할 일이 한 화면에 모입니다. 회원에게는 자기 자리와 빈자리만 보이고, 누가 앉아 있는지는 운영자에게만 보입니다.')}
${frame(img('work/on-dash', '오늘 결제, 입실, 좌석 가동률이 모인 운영자 화면', 1600, 1067), '함께워크 ON 백오피스', DEMO)}`),
      split(say('사람이 챙기던 일을<br>시스템이 합니다', '정해진 때마다 도는 자동 작업이 50개입니다. 그중 몇 가지입니다.'), rows([
        ['퇴실', '이용 시간이 끝나면 자동으로 퇴실 처리합니다.'],
        ['재계약', '계약이 끝나기 15일, 7일, 1일 전에 안내합니다.'],
        ['마지막 한 사람', '저녁에 한 분만 남으면 나갈 때 전등과 냉난방을 꺼 달라고 알립니다.'],
        ['우편물', '도착하면 받는 분에게 알리고, 보관 기간이 지나면 정리합니다.'],
        ['밤중의 질문', 'AI 비서가 먼저 답하고, 답할 수 없는 것은 운영자에게 넘깁니다.'],
      ])),
      `<section class="wk-night"><div><h2>문이 안 열린 날,<br>23분 만에 고쳤습니다</h2>
<p>2026년 12월 19일 오전, 문을 제어하는 외부 서비스가 옛 연결 방식을 막으면서 현관문이 열리지 않았습니다. 원인을 찾아 새 방식으로 바꾸자 다시 열렸습니다. 그날 오후부터는 시스템이 30분마다 문을 점검하고, 이상하면 운영자에게 문자를 보냅니다.</p>
<p>만든 사람이 운영까지 맡기 때문에 할 수 있는 일입니다.</p></div>
<ol><li><span class="num">10:27</span><p>현관문이 열리지 않음</p></li><li><span class="num">10:50</span><p>새 방식으로 바꾸고 다시 열림</p></li><li><span class="num">13:00</span><p>30분 자동 점검 시작</p></li></ol></section>`,
      split(say('시간대와 자리마다<br>얼마나 쓰는지 봅니다', '어느 시간에 붐비고 어느 자리가 비는지 기간을 정해 볼 수 있습니다. 누가 썼는지는 나오지 않는 집계입니다.'),
        frame(img('work/on-stats', '시간대별, 구역별 이용 통계 화면', 1600, 1067), '이용 통계', DEMO), true),
      split(say('문을 연 뒤에도<br>계속 고치고 있습니다', '운영 기록에서 큰 것만 추렸습니다.'), log([
        ['2026년 5월 26일', '개발 시작'],
        ['5월 28일', '서비스 주소를 열고 운영 시작'],
        ['6월 9일', '현관문 원격 열기 연결'],
        ['7월 23일', '네이버로 예약한 손님이 문자 링크에서 시간을 고르고 결제까지'],
        ['9월 22일', '매달 들어온 돈과 나간 돈을 한 화면에'],
        ['12월 19일', '현관문 30분 자동 점검'],
      ])),
    ],
    ask: ['무인 매장이나 회원제 공간을<br>준비하고 계신가요?', '가입, 결제, 출입 가운데 지금 가장 손이 많이 가는 일부터 말씀해 주세요. 30분 첫 미팅에서 어디까지 자동으로 할 수 있는지 같이 정합니다.', '예: 스터디카페 두 곳, 문은 비밀번호, 결제는 키오스크를 씁니다.'],
    note: '표와 자동 작업 수는 2026년 12월 25일 저장소에서 센 값입니다. 함께워크 ON은 박두용 대표가 함께 운영하는 별도 사업자입니다.',
    summary: '가입, 전자계약, 카드 결제, 현관문 원격 열기, 실시간 좌석 현황, 회의실 예약을 휴대폰 웹앱 하나로 처리하는 24시간 무인 공유오피스 시스템. 2026년 5월 28일부터 직접 운영 중이며 2026년 12월 저장소 집계로 데이터 표 93개, 정기 자동 작업 50개입니다.',
  },

  /* ------------------------------------------------------------ */
  {
    slug: 'am', nav: 'AM', kind: 'AI 마케팅 자동화', updated: '2026-12-25', mid: '#342BB0',
    title: 'AI 마케팅 자동화 시스템, AM',
    desc: '전략과 랜딩페이지, 광고 영상 제작부터 네이버·구글·메타 광고 운영과 문의 응대까지 AI가 이어서 진행하는 마케팅 시스템입니다. 업종별 화면 48개와 AI로 만든 광고 영상을 보여 드립니다.',
    h1: '마케팅 담당자가 없는<br>회사를 위한 AI',
    lead: 'AM은 전략을 세우고, 랜딩페이지와 광고 영상을 만들고, 광고를 운영하고, 들어온 문의까지 챙깁니다. 저희 사업에 먼저 쓰면서 만들었고, 지금은 누구나 가입해 쓸 수 있습니다.',
    live: ['https://withwork.tbfa.co.kr/?utm_source=siax_site&amp;utm_medium=organic&amp;utm_campaign=work_am', '운영 중인 사이트 보기'], cost: ['ai', 'AI 개발 비용'],
    facts: [['분야', '마케팅 자동화'], ['개발 시작', '2026년 6월 8일'], ['규모', '업종별 화면 48개, 데이터 표 217개'], ['지금', '서비스 중']],
    front: frame(img('work/am-home', '하고 싶은 일을 적으면 AI가 이어받는 AM 첫 화면', 1600, 1000, ' style="--fa:1.04;--fx:50%"'), 'withwork.tbfa.co.kr'),
    frontCap: 'AM 첫 화면. 2026년 12월 25일 실제 화면입니다.',
    body: [
      `<section class="wk-wall">${say('업종 48개,<br>그림도 말도 다르게', '카페는 빵 나오는 시간에, 치과는 미뤄 둔 검진이 떠오를 때 손님이 움직입니다. 그래서 업종마다 그림과 문구를 따로 만들었습니다.')}
<div>${[['stay', '펜션과 호텔'], ['cafe', '카페와 베이커리'], ['dental', '치과'], ['office', '공유오피스'], ['manufacture', '제조와 설비'], ['pet', '반려동물 용품']].map(([k, t]) => `<figure>${img(`work/am-${k}`, `${t} 업종 화면`, 1200, 750)}<figcaption>${t}</figcaption></figure>`).join('')}</div>
<p class="wk-cap">AM 공개 사이트의 실제 화면 (2026년 12월 25일)</p></section>`,
      stage(`${say('촬영 없이 만든<br>광고 영상입니다', '왼쪽은 AM 광고, 오른쪽은 함께워크 ON 홍보 영상입니다. 장면과 자막까지 AM이 만들었습니다.')}
<div class="wk-phones two">${phone('<video data-src="/assets/video/reel-am.mp4" poster="/assets/images/platform/reel-am.webp" muted loop playsinline preload="none" width="480" height="854" aria-label="AI로 만든 AM 광고 영상"></video>')}${phone('<video data-src="/assets/video/reel-on.mp4" poster="/assets/images/platform/reel-on.webp" muted loop playsinline preload="none" width="480" height="854" aria-label="AI로 만든 함께워크 ON 홍보 영상"></video>')}</div>`, 'side'),
      split(say('돈과 발송은<br>사람이 승인해야 나갑니다', '광고 문자는 받겠다고 하신 분께만 보내고, 밤 9시부터 아침 8시까지는 보내지 않습니다.'), rows([
        ['목표', '업체 정보와 한 달 광고 예산을 적습니다.'],
        ['전략', 'AI가 누구에게 무엇을 말할지 정리합니다.'],
        ['제작', '랜딩페이지와 광고 이미지, 영상을 만듭니다.'],
        ['승인', '광고비를 쓰거나 고객에게 보내기 전에 사람이 확인합니다.'],
        ['운영', '네이버, 구글, 메타 광고를 돌리고 들어온 문의를 챙깁니다.'],
      ])),
      split(say('반년 동안<br>이렇게 자랐습니다', '저장소 기록에서 큰 것만 추렸습니다.'), log([
        ['2026년 6월 8일', '개발 시작'],
        ['6월 9일', '구글 광고 연결'],
        ['6월 13일', '카카오 알림톡과 카톡 상담 단추'],
        ['6월 22일', '사진으로 짧은 광고 영상 만들기'],
        ['7월 13일', '검색 키워드를 매일 진단하고 승인함에 올리기'],
        ['12월', '업종별 화면 48개'],
      ])),
    ],
    ask: ['사내에 붙일 AI나<br>자동화가 필요하신가요?', '매주 반복하는 일 하나만 말씀해 주세요. 30분 첫 미팅에서 AI가 할 일과 사람이 승인할 일을 같이 나눕니다.', '예: 문의가 하루 30건 오는데 분류와 첫 답장을 사람이 합니다.'],
    note: '화면과 표 수는 2026년 12월 25일에 센 값입니다. AM은 박두용 대표가 함께 운영하는 함께워크 ON의 서비스입니다.',
    summary: '전략, 랜딩페이지, 광고 이미지와 영상 제작, 네이버·구글·메타 광고 운영, 문의 응대까지 AI가 이어서 진행하는 마케팅 자동화 서비스. 광고비 집행과 고객 발송은 사람이 승인한 뒤 실행됩니다. 2026년 12월 기준 업종별 화면 48개, 데이터 표 217개입니다.',
  },
];

/* ============================================================
   페이지 본문 (blog.html 껍데기의 <main> 안에 들어간다)
   ============================================================ */
export function workMain(w, c, all, cases) {
  const by = new Map(cases.map((x) => [x.id, x]));
  const others = all.filter((x) => x.slug !== w.slug);
  return `<article class="wk" style="--c1:${esc(c.tone[0])};--c2:${esc(c.tone[1])};--cm:${esc(w.mid)}">
  <header class="wk-hero" data-tone="dark">
    <div class="wk-art" data-video="/${esc(c.video)}"><img src="/${esc(c.cover)}" srcset="/${esc(c.cover.replace(/\.webp$/, '-sm.webp'))} 720w, /${esc(c.cover)} 1600w" sizes="(max-width: 860px) 110vw, 78vw" alt="" width="1600" height="1200" fetchpriority="high"></div>
    <div class="wk-in wk-top">
      <p class="crumb"><a href="/">함께워크 AX</a><span><a href="/#cases">레퍼런스</a></span></p>
      <p class="wk-kind">${w.nav} <span>${w.kind}</span></p>
      <h1>${w.h1}</h1>
      <p class="lead">${w.lead}</p>
      <p class="acts"><a class="btn" href="#ask">30분 무료 첫 미팅</a>${w.live ? `<a class="tlink" href="${w.live[0]}" target="_blank" rel="noopener">${w.live[1]} ${ARROW}</a>` : ''}</p>
    </div>
  </header>
  <div class="wk-in wk-front">${w.front}<p class="wk-cap">${w.frontCap}</p></div>
  <dl class="wk-in wk-facts">${w.facts.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>
${w.body.join('\n')}
${w.note ? `  <p class="wk-in wk-note">${w.note}</p>` : ''}
  <div class="wk-in">
  <section class="ask" id="ask">
    <div><h2>${w.ask[0]}</h2><p class="lead">${w.ask[1]}</p>
      <dl><div><dt>전화</dt><dd><a href="tel:010-2807-5242">010-2807-5242</a> (박두용 PM)</dd></div><div><dt>회신</dt><dd>24시간 안에</dd></div></dl></div>
    <form class="form" id="costForm" data-topic="${esc(w.title)}" data-source="work-page">
      <div class="row2">
        <div class="field"><label for="cf_name">이름</label><input id="cf_name" name="name" required autocomplete="name"></div>
        <div class="field"><label for="cf_company">회사·단체 (선택)</label><input id="cf_company" name="company" autocomplete="organization"></div>
      </div>
      <div class="field"><label for="cf_contact">전화번호 또는 메일</label><input id="cf_contact" name="contact" required placeholder="010-0000-0000"></div>
      <div class="field"><label for="cf_msg">지금 상황 (선택)</label><textarea id="cf_msg" name="message" placeholder="${esc(w.ask[2])}"></textarea></div>
      ${privacyConsent()}
      <button class="btn" type="submit">첫 미팅 신청하기</button>
      <p class="form-note" id="cfMsg" role="status"></p>
    </form>
  </section>
  <nav class="more" aria-label="다른 레퍼런스"><h2>다른 레퍼런스</h2>
${others.map((x) => { const o = by.get(x.slug); return `    <a href="/work/${x.slug}"><img src="/${esc(o.cover.replace(/\.webp$/, '-sm.webp'))}" alt="" width="720" height="540" loading="lazy" decoding="async"><b>${x.nav}</b><span>${x.kind}</span></a>`; }).join('\n')}
  </nav>
  <p class="wk-links"><a class="tlink" href="/#cases">레퍼런스 ${cases.length}건 모두 보기 ${ARROW}</a><a class="tlink" href="/cost/${w.cost[0]}">${w.cost[1]} ${ARROW}</a></p>
  </div>
</article>`;
}
