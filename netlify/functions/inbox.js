/**
 * GET /api/inbox — 손님이 남긴 문의(서버 보관함 inbox/*)를 관리자 화면에 보여 준다.
 *
 * 허브 로그인으로 받은 SI 세션(httpOnly 쿠키)이 있어야만 열린다. 문의 화면과 같은 등급(operator 이상).
 * 읽기만 한다. 단계 변경이나 삭제는 관리자 브라우저에만 남고 보관함 원본은 그대로다.
 *
 * 전체 동기화(/api/sync)와 따로 둔 이유: 동기화를 켜면 서버에 있는 2026년 5월 자료가
 * 관리자 브라우저의 최신 자료(메일 주소, 결제 조건, 레퍼런스)를 덮어쓸 수 있다.
 */
import { getStore } from '@netlify/blobs';
import { verifyJwtHs256, sessionSecret, readSessionToken, SESSION_ISS, ROLES } from './_lib/sso.js';

const LIMIT = 200;

/* 손님이 쓴 글은 누구나 보낼 수 있는 값이다. 관리자 화면 어디에 넣어도 코드로 읽히지 않게 꺾쇠와 따옴표를 비슷한 글자로 바꾼다 */
const LOOK = { '<': '‹', '>': '›', '"': '”', "'": '’', '`': '’' };
const plain = (v, depth = 0) => {
  if (typeof v === 'string') return v.replace(/[<>"'`]/g, (c) => LOOK[c]);
  if (v && typeof v === 'object') return depth > 3 ? null : Array.isArray(v) ? v.slice(0, 50).map((x) => plain(x, depth + 1)) : Object.fromEntries(Object.entries(v).slice(0, 50).map(([k, x]) => [plain(k), plain(x, depth + 1)]));
  return v;
};

export default async (req) => {
  if (req.method !== 'GET') return json(405, { ok: false });
  const who = verifyJwtHs256(readSessionToken(req), sessionSecret(), { iss: SESSION_ISS });
  if (!who.valid || !ROLES.includes(who.payload.role)) return json(401, { ok: false });

  try {
    const store = getStore({ name: 'hamkkework', consistency: 'strong' });
    const { blobs = [] } = await store.list({ prefix: 'inbox/' });
    const keys = blobs.map((b) => b.key).sort().reverse(); // 열쇠가 접수 시각으로 시작하므로 최신순
    const items = (await Promise.all(keys.slice(0, LIMIT).map((k) => store.get(k, { type: 'json' }).catch(() => null))))
      .filter((x) => x && x.id)
      .map((x) => ({ ...plain(x), id: String(x.id).replace(/[^\w-]/g, ''), status: 'new' }));
    return json(200, { ok: true, total: keys.length, items });
  } catch (e) {
    console.error('[inbox]', String(e?.message || e).slice(0, 200));
    return json(500, { ok: false });
  }
};

function json(status, body) {
  return new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'private, no-store' } });
}
