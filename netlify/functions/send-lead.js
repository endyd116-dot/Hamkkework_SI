/**
 * POST /api/send-lead — 상담 폼·챗봇 신청·통화 요청이 모두 지나는 한 길
 *
 *  1) 보관함 : Netlify Blobs `inbox/<시각>-<id>` 에 한 건씩 영구 보관 (+ 어드민 동기화용 `leads` 목록)
 *  2) 선택   : RESEND_API_KEY / SLACK_WEBHOOK_URL 이 있으면 알림도 보낸다
 *
 * 기본 메일 알림은 브라우저가 Netlify Forms로 직접 보낸다(assets/js/deliver.js). 모두 실패하면 502.
 */

import { getStore } from '@netlify/blobs';

const clip = (v, n = 300) => String(v ?? '').replace(/\u0000/g, '').trim().slice(0, n);

export default async (req) => {
  if (req.method !== 'POST') return json(405, { error: 'Method not allowed' });

  const raw = await req.text();
  if (raw.length > 30_000) return json(413, { error: 'Too large' });
  let p;
  try { p = JSON.parse(raw) || {}; } catch { return json(400, { error: 'Invalid JSON' }); }

  const lead = {
    id: clip(p.id, 60) || `l${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`,
    createdAt: new Date().toISOString(),
    name: clip(p.name, 80),
    email: clip(p.email, 160),
    phone: clip(p.phone, 60),
    company: clip(p.company, 120),
    type: clip(p.type, 120),
    budget: clip(p.budget, 80),
    message: clip(p.message, 5000),
    quote: p.quote && typeof p.quote === 'object' ? p.quote : null,
    status: 'new',
    source: clip(p.source, 40) || 'website',
    agreed: p.agreed === true,
    page: clip(p.page || req.headers.get('referer'), 300),
  };
  /* 전화번호만 남긴 고객도 받는다 */
  if (!lead.name || !(lead.email || lead.phone)) return json(400, { error: '이름과 이메일 또는 연락처가 필요합니다' });

  const channels = {};
  const errors = [];
  const run = async (name, on, fn) => {
    if (!on) { channels[name] = 'skipped'; return; }
    try { await fn(); channels[name] = 'sent'; } catch (e) { channels[name] = 'failed'; errors.push(`${name}: ${String(e?.message || e).slice(0, 200)}`); }
  };

  await Promise.all([
    run('inbox', true, () => save(lead)),
    run('resend', !!process.env.RESEND_API_KEY, () => viaResend(lead)),
    run('slack', !!process.env.SLACK_WEBHOOK_URL, () => viaSlack(lead)),
  ]);

  /* 로그에는 개인정보를 남기지 않는다 */
  console.log('[send-lead]', JSON.stringify({ id: lead.id, source: lead.source, channels, errors }));

  const ok = Object.values(channels).includes('sent');
  return json(ok ? 200 : 502, {
    ok,
    message: ok ? '상담 요청이 접수되었습니다. 24시간 이내 회신드릴게요.' : '지금 접수가 되지 않았습니다. 전화나 메일로 남겨 주세요.',
    channels,
  });
};

/* ---------- 보관함 ---------- */
async function save(lead) {
  const store = getStore({ name: 'hamkkework', consistency: 'strong' });
  await store.setJSON(`inbox/${lead.createdAt}-${lead.id}`, lead);
  /* 어드민 리드 목록에도 얹는다. 여기서 실패해도 위 보관은 남는다 */
  try {
    const list = (await store.get('leads', { type: 'json' })) || [];
    if (Array.isArray(list) && !list.some((x) => x.id === lead.id)) await store.setJSON('leads', [lead, ...list].slice(0, 1000));
  } catch (e) { console.warn('[send-lead] leads 목록 갱신 실패', e?.message); }
}

const KIND = { website: '첫 미팅 신청(홈페이지)', 'chatbot-ai': '챗봇 상담 신청', 'chatbot-callback': '챗봇 통화 요청', 'cost-page': '첫 미팅 신청(비용 페이지)' };
function quoteLine(q) {
  if (!q) return '-';
  const ai = Object.entries(q.ai || {}).filter(([, v]) => v).map(([k]) => k).join(', ');
  return `${Number(q.total || 0).toLocaleString('ko-KR')}만 원 (단순 ${q.pages_simple ?? 0}, 복잡 ${q.pages_complex ?? 0}, 기본모듈 ${q.mod_basic ?? 0}, 고급모듈 ${q.mod_advanced ?? 0}, 연동 ${q.integrations ?? 0}, 수준 ${q.tier || '-'}${ai ? `, AI ${ai}` : ''})`;
}

/* ---------- 선택 채널 ---------- */
const text = (l) => [`[함께워크 AX] ${KIND[l.source] || l.source}`, `이름: ${l.name}`, `연락처: ${l.phone || '-'}`, `이메일: ${l.email || '-'}`, `회사: ${l.company || '-'}`, `필요한 일: ${l.type || '-'}`, `예산: ${l.budget || '-'}`, `견적: ${quoteLine(l.quote)}`, '', l.message || '-'].join('\n');
async function viaResend(l) {
  const r = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ from: process.env.RESEND_FROM || 'onboarding@resend.dev', to: process.env.EMAIL_TO || 'endy0718@naver.com', ...(l.email ? { reply_to: l.email } : {}), subject: `[함께워크 AX] 신규 상담 - ${l.name}`, text: text(l) }),
  });
  if (!r.ok) throw new Error(`resend ${r.status}`);
}
async function viaSlack(l) {
  const r = await fetch(process.env.SLACK_WEBHOOK_URL, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ text: text(l) }) });
  if (!r.ok) throw new Error(`slack ${r.status}`);
}

function json(status, body) {
  return new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' } });
}
