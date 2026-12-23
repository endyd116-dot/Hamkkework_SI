/**
 * 개인정보 처리방침 (/privacy). prerender.mjs 가 privacy.html 로 만든다.
 *
 * 보관 기간 5년과 보호책임자는 PM 결정(2026-12-22). 실제 동작이 바뀌면 이 글도 함께 고칠 것:
 *  - 상담 접수: assets/js/deliver.js, netlify/functions/send-lead.js (Netlify Forms · Blobs)
 *  - 챗봇: netlify/functions/chat.js (Google Gemini)
 *  - 방문 측정: assets/js/visit.js (AM 데이터베이스)
 */
/* 바뀌는 내용 공지. 처리방침에 «시행 7일 전부터 알린다»고 적었으므로 공지 다음 날부터 7일을 채운 날을 시행일로 한다.
   시행일이 지난 뒤 prerender를 돌리면 항목이 빠지고 공지는 «바뀔 때» 아래 기록으로 넘어간다.
   그 전에 다시 만들지 않아도 글이 틀리지 않게 항목 옆에 «12월 30일까지»를 적어 둔다 (12/23 PM 승인) */
const CHANGE = { notice: '2026-12-23', from: '2026-12-31' };
const done = new Date(Date.now() + 9 * 36e5).toISOString().slice(0, 10) >= CHANGE.from;
export const PRIVACY = { effective: '2026-12-22', updated: done ? CHANGE.from : CHANGE.notice };

const cs = (title, body) => `<section class="cs"><h2>${title}</h2><div class="cs-b">\n${body}\n</div></section>`;
const table = (heads, rows) => `<table class="tb tb-flow tb-even"><thead><tr>${heads.map((h) => `<th>${h}</th>`).join('')}</tr></thead><tbody>
${rows.map(([h, ...c]) => `<tr><th>${h}</th>${c.map((x, i) => `<td data-l="${heads[i + 1]}">${x}</td>`).join('')}</tr>`).join('\n')}
</tbody></table>`;

export const privacyMain = (f) => `<article class="cost policy">
  <header>
    <p class="crumb"><a href="/">함께워크 AX</a><span>개인정보 처리방침</span></p>
    <h1>개인정보 처리방침</h1>
    <p class="lead">함께워크 AX(대표 ${f.biz.ceo}, 사업자등록번호 ${f.biz.no})는 「개인정보 보호법」에 따라 홈페이지(siax.tbfa.co.kr)에서 받는 정보를 아래와 같이 다룹니다. 2026년 12월 22일부터 시행${done ? '하고, 2026년 12월 31일에 고쳤습니다' : '합니다'}.</p>
  </header>
${done ? '' : cs('공지: 12월 31일부터 바뀌는 내용', `<p><b>2026년 12월 31일부터 수집 항목에서 «계산한 견적»을 뺍니다.</b> 홈페이지에서 견적 계산기를 없애 지금은 이 정보를 받지 않습니다. 그 밖의 내용은 바뀌지 않습니다.</p>
<p class="fine">2026년 12월 23일 공지</p>`)}
${cs('받는 정보와 보관 기간', `${table(['구분', '항목', '쓰는 곳', '보관 기간'], [
  ['상담·견적 요청', `이름, 이메일 또는 전화번호. 선택: 회사·단체명, 상담 내용${done ? '' : ', 계산한 견적(2026년 12월 30일까지)'}`, '상담 회신, 견적과 제안서 작성', '접수일부터 5년'],
  ['챗봇 상담', '대화 내용, 남기신 이름과 연락처', '답변 작성, 상담 연결', '연락처를 남기시면 접수일부터 5년. 그 밖의 대화는 쓰시는 브라우저에만 남습니다'],
  ['방문 기록', '방문 번호(쿠키), 방문한 주소, 유입 경로, 브라우저 정보, 접속 IP', '방문 통계, 서비스 보호', '수집일부터 5년. 쿠키는 1년 뒤 만료됩니다'],
])}
<p>다른 법률이 더 긴 보관을 정한 정보는 그 기간을 따릅니다.</p>`)}
${cs('파기', '<p>보관 기간이 지나거나 목적을 이룬 정보는 지체 없이 파기합니다. 전자 파일은 되살릴 수 없게 지우고, 출력한 문서는 분쇄합니다.</p>')}
${cs('제3자 제공', '<p>받은 정보를 다른 곳에 제공하거나 팔지 않습니다. 법률에 따라 제출을 요구받은 경우는 예외입니다.</p>')}
${cs('처리를 맡긴 곳과 국외 이전', `<p>홈페이지 운영에 필요한 일을 아래 회사에 맡기고 있으며, 이 과정에서 정보가 국외 서버에 보관됩니다.</p>
${table(['맡긴 곳', '나라', '맡긴 일', '옮기는 항목'], [
  ['Netlify, Inc.<br><small>privacy@netlify.com</small>', '미국', '홈페이지 운영, 상담 내용 보관, 알림 메일 발송', '상담·견적 요청 항목, 챗봇에 남기신 이름과 연락처, 접속 IP'],
  ['Google LLC<br><small>policies.google.com/privacy</small>', '미국 등', '챗봇 답변 작성(Gemini)', '챗봇 대화 내용'],
  ['Neon, LLC (Databricks 계열)<br><small>privacy@databricks.com</small>', '미국', '방문 기록 보관', '방문 기록 항목'],
])}
<p>폼을 보내거나 챗봇을 쓰거나 홈페이지를 방문하실 때 암호화된 통신으로 전송하며, 보관 기간은 위 표와 같습니다. Google은 부정 사용을 막기 위해 자체 기준에 따라 일정 기간 기록을 보관합니다.</p>
<p>국외 이전을 원하지 않으시면 폼과 챗봇 대신 전화로 상담하실 수 있습니다. 방문 기록을 거부하는 방법은 아래 «쿠키»에 적었습니다.</p>`)}
${cs('이용자의 권리', `<p>언제든지 본인의 정보를 보여 달라고 하거나, 고치거나, 지우거나, 처리를 멈추거나, 동의를 거두실 수 있습니다. 전화나 메일로 말씀해 주시면 본인 확인을 거쳐 10일 안에 조치하고 결과를 알려 드립니다. 위임장을 받은 대리인도 요청하실 수 있습니다.</p>`)}
${cs('안전을 위한 조치', `<ul class="ticks"><li>홈페이지의 모든 통신을 암호화합니다(HTTPS)</li><li>상담 내용은 운영자 계정으로만 볼 수 있습니다</li><li>서버 작업 기록에 이름과 연락처를 남기지 않습니다</li></ul>`)}
${cs('쿠키', `<p>같은 분의 재방문을 구분하려고 임의로 만든 방문 번호를 쿠키(am_anon)에 저장합니다. 이 번호는 이름이나 연락처와 연결하지 않습니다.</p>
<p>브라우저에서 쿠키를 막거나 «추적 안 함» 기능을 켜시면 방문 기록을 보내지 않습니다. 이 경우에도 홈페이지는 그대로 쓰실 수 있습니다. 크롬은 설정의 «개인 정보 보호 및 보안», 사파리는 설정의 «개인정보 보호»에서 바꾸실 수 있습니다.</p>`)}
${cs('개인정보 보호책임자', `<dl class="bill"><div><dt>이름</dt><dd>박두용 (함께워크 AX 대표)</dd></div><div><dt>전화</dt><dd><a href="tel:${f.tel}">${f.tel}</a></dd></div><div><dt>메일</dt><dd><a href="mailto:${f.email}">${f.email}</a></dd></div></dl>`)}
${cs('도움을 받을 수 있는 곳', `<p>저희의 처리로 해결되지 않는 피해는 아래 기관에 상담이나 조정을 신청하실 수 있습니다.</p>
<dl class="bill"><div><dt>개인정보 분쟁조정위원회</dt><dd>1833-6972 (kopico.go.kr)</dd></div><div><dt>개인정보침해 신고센터</dt><dd>국번 없이 118 (privacy.kisa.or.kr)</dd></div><div><dt>대검찰청</dt><dd>국번 없이 1301 (spo.go.kr)</dd></div><div><dt>경찰청</dt><dd>국번 없이 182 (ecrm.police.go.kr)</dd></div></dl>`)}
${cs('바뀔 때', `<p>내용이 바뀌면 시행하기 7일 전부터 이 페이지에 알려 드립니다.</p>${done ? '\n<p class="fine">2026년 12월 31일: 수집 항목에서 «계산한 견적»을 뺐습니다(2026년 12월 23일 공지).</p>' : ''}`)}
</article>`;
