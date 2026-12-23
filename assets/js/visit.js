/**
 * 방문 측정 — AM(마케팅 시스템)의 «함께워크 SI» 사업장으로 «어느 페이지를 봤는지»만 보낸다.
 * 이름, 메일, 전화번호는 보내지 않는다. 처리방침(scripts/privacy-page.mjs)에 적은 범위를 넘기지 말 것.
 *
 * AM의 track.js를 그대로 붙이지 않은 이유: 그 코드는 쿠키를 함께 보내는 방식(sendBeacon)이라
 * 다른 주소의 사이트에서는 브라우저가 막는다(2026-12-22 라이브에서 확인). 같은 창구에 쿠키 없이 보낸다.
 * 칸 이름과 값의 모양은 AutoMarketing/public/track.js 와 맞춰야 한다.
 */
(() => {
  if (location.hostname !== 'siax.tbfa.co.kr') return; // 미리보기 주소와 개발 컴퓨터는 세지 않는다
  if (!navigator.cookieEnabled || navigator.globalPrivacyControl || navigator.doNotTrack === '1') return; // 거부 의사를 존중한다
  try { if (localStorage.getItem('hamkkework.auth')) return; } catch { return; } // 운영자로 로그인한 브라우저는 뺀다

  // 광고(utm_medium=cpc)로 들어왔다는 표시. 이 탭에만 남고, 챗봇을 쓴 사람 중 광고로 온 사람을 세는 데 쓴다 (chatbot.js countUse)
  try { if (/[?&]utm_medium=cpc(?:&|$)/.test(location.search)) sessionStorage.setItem('hamkkework.ad', '1'); } catch { /* 저장이 막힌 브라우저 */ }

  const rand = () => Math.random().toString(36).slice(2, 10);
  const id = document.cookie.match(/(?:^|;)\s*am_anon=([^;]+)/)?.[1] || `a${rand()}${rand()}`;
  document.cookie = `am_anon=${id};max-age=31536000;path=/;SameSite=Lax;Secure`;

  let session = '';
  try {
    const now = Date.now(), old = JSON.parse(sessionStorage.getItem('am_sess') || 'null');
    session = old?.k && now - old.t < 18e5 ? old.k : `s${now.toString(36)}${rand().slice(0, 6)}`;
    sessionStorage.setItem('am_sess', JSON.stringify({ k: session, t: now }));
  } catch { /* 저장이 막힌 브라우저 */ }

  let from = '';
  try { const host = new URL(document.referrer).host; if (host !== location.host) from = host; } catch { /* 직접 방문 */ }

  const page = location.pathname;
  fetch('https://withwork.tbfa.co.kr/api/track-event', {
    method: 'POST', credentials: 'omit', keepalive: true,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      tenantKey: 'siax', eventType: 'page_view', anonId: id, sessionKey: session,
      pageUrl: location.origin + page + location.search,
      ...(from ? { referrer: document.referrer.slice(0, 300) } : {}),
      idempotencyKey: `auto:siax:page_view:${page}:${id}:${new Date().toISOString().slice(0, 10)}`, // 같은 사람이 같은 페이지를 하루에 여러 번 봐도 한 번
      metadata: { site: 'siax', page, ...(from ? { ref: from } : {}) },
    }),
  }).catch(() => {});
})();
