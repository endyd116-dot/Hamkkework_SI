/**
 * 고객이 남긴 신청을 PM에게 전달한다. 상담 폼·챗봇·통화 요청이 모두 이 함수를 쓴다.
 *
 *  1) /api/send-lead : 서버 보관함에 한 건씩 영구 저장 (Resend·Slack 키가 있으면 그쪽 알림도)
 *  2) /forms.html    : Netlify Forms 접수 → PM에게 메일 알림
 *
 * 둘 중 하나라도 받았으면 true. 둘 다 실패했을 때는 절대 "접수됐다"고 말하지 말 것.
 */

const KIND = { website: '첫 미팅 신청(홈페이지)', 'chatbot-ai': '챗봇 상담 신청', 'chatbot-callback': '챗봇 통화 요청', 'cost-page': '첫 미팅 신청(비용 페이지)', 'work-page': '첫 미팅 신청(레퍼런스 페이지)' };

function quoteLine(q) {
  if (!q) return '-';
  const ai = Object.entries(q.ai || {}).filter(([, v]) => v).map(([k]) => k).join(', ');
  return `${Number(q.total || 0).toLocaleString('ko-KR')}만 원 (단순 ${q.pages_simple ?? 0}, 복잡 ${q.pages_complex ?? 0}, 기본모듈 ${q.mod_basic ?? 0}, 고급모듈 ${q.mod_advanced ?? 0}, 연동 ${q.integrations ?? 0}, 수준 ${q.tier || '-'}${ai ? `, AI ${ai}` : ''})`;
}

export async function deliver(lead) {
  const page = location.href.split('#')[0];
  /* 대화 원문은 서버 보관함에만 남긴다. 알림에 넣어 보낸 챗봇 접수 2건은 접수함에 안 떴고(스팸 분류로 추정), 빼고 보내니 떴다 (2026-12-22 시험) */
  const brief = String(lead.message || '').split('\n').filter((l) => !/^(대화|챗봇 세션|\[챗봇)/.test(l.trim())).join('\n').trim();
  const kind = KIND[lead.source] || '상담 폼';
  const store = fetch('/api/send-lead', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...lead, page }), keepalive: true })
    .then((r) => r.ok);
  const mail = fetch('/forms.html', {
    method: 'POST', keepalive: true,
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      'form-name': 'lead', subject: `[함께워크 AX] ${kind} - ${lead.name}${lead.type ? ` / ${lead.type}` : ''}`,
      kind, name: lead.name || '-', phone: lead.phone || '-', email: lead.email || '', company: lead.company || '-', need: lead.type || '-', budget: lead.budget || '-',
      message: brief || '-', quote: quoteLine(lead.quote), page,
    }).toString(),
  }).then((r) => r.ok);
  const done = await Promise.allSettled([store, mail]);
  return done.some((d) => d.status === 'fulfilled' && d.value);
}
