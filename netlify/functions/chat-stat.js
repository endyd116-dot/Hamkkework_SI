/**
 * 챗봇을 몇 명이 쓰는지 센다 (2026-12-24 PM 요청).
 *
 *  POST /api/chat-stat  { s: 'open'|'ask'|'lead', v: 'A'|'B', ad: 0|1, p: 'm'|'c'|'w' }   방문자 화면이 보낸다 (p: 메인 / 비용 페이지 / 레퍼런스 상세페이지)
 *  GET  /api/chat-stat  최근 30일 숫자. 허브로 로그인한 관리자만
 *
 * 누구인지 알 수 있는 것은 받지도 남기지도 않는다: 날짜, 단계, 말투(A/B), 광고로 왔는지, 어떤 종류의 페이지인지만 저장한다.
 * 이름, 연락처, 대화 내용, 방문 번호, IP는 저장하지 않는다. 하루 한 번만 세는 일은 방문자 브라우저가 스스로 한다.
 * 여기에 사람을 구분하는 값을 더하려면 처리방침(scripts/privacy-page.mjs)을 먼저 고치고 7일 전에 알려야 한다.
 */
import { getStore } from '@netlify/blobs';
import crypto from 'node:crypto';
import { verifyJwtHs256, sessionSecret, readSessionToken, SESSION_ISS, ROLES } from './_lib/sso.js';

const SITE = 'https://siax.tbfa.co.kr', DAYS = 30, STEPS = ['open', 'ask', 'lead'];
const kst = (ago = 0) => new Date(Date.now() + 9 * 36e5 - ago * 864e5).toISOString().slice(0, 10);

export default async (req) => {
  try {
    const store = () => getStore({ name: 'hamkkework', consistency: 'strong' });

    if (req.method === 'POST') {
      if (req.headers.get('origin') !== SITE) return json(403, { ok: false });
      const raw = await req.text();
      let p; try { p = raw.length <= 100 ? JSON.parse(raw) : null; } catch { p = null; }
      if (!p || !STEPS.includes(p.s) || !['A', 'B'].includes(p.v)) return json(400, { ok: false });
      // 한 건을 한 칸에 적는다. 숫자 하나를 읽고 더해 쓰면 동시에 들어온 것이 사라진다.
      // 끝에 붙이는 네 글자는 겹치지 않게 하려는 임의 값이고, 누가 마구 보내도 하루 저장량이 넘치지 않게 막는 뜻도 있다
      await store().set(`stat/chat/${kst()}/${p.s}-${p.v}-${p.ad ? 1 : 0}-${['c', 'w'].includes(p.p) ? p.p : 'm'}/${crypto.randomBytes(2).toString('hex')}`, '1');
      return json(200, { ok: true });
    }

    if (req.method !== 'GET') return json(405, { ok: false });
    const who = verifyJwtHs256(readSessionToken(req), sessionSecret(), { iss: SESSION_ISS });
    if (!who.valid || !ROLES.includes(who.payload.role)) return json(401, { ok: false });

    const days = Array.from({ length: DAYS }, (_, i) => kst(i)), months = [...new Set(days.map((d) => d.slice(0, 7)))];
    const keys = (await Promise.all(months.map((m) => store().list({ prefix: `stat/chat/${m}` })))).flatMap((r) => r.blobs.map((x) => x.key));
    const zero = () => ({ open: 0, ask: 0, lead: 0 }), out = new Map(days.map((d) => [d, { d, ...zero(), ad: zero(), cost: zero(), work: zero(), A: zero(), B: zero() }]));
    for (const k of keys) {
      const [, , d, tag] = k.split('/'), [s, v, ad, pg] = (tag || '').split('-'), row = out.get(d);
      if (!row || !STEPS.includes(s) || (v !== 'A' && v !== 'B')) continue;
      row[s]++; row[v][s]++; if (ad === '1') row.ad[s]++; if (pg === 'c') row.cost[s]++; if (pg === 'w') row.work[s]++;
    }
    return json(200, { ok: true, days: [...out.values()] });
  } catch (e) {
    console.error('[chat-stat]', String(e?.message || e).slice(0, 200));
    return json(500, { ok: false });
  }
};

function json(status, body) {
  return new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'private, no-store' } });
}
