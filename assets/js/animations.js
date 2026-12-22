/**
 * 움직임 엔진 — rAF 루프 하나가 스크롤, 바다, 장면을 함께 움직인다.
 *
 * 원칙 (2026-12-21 PM 피드백): 움직이는 것은 고래와 이미지뿐이다.
 * 글자는 제자리에서 나타나고 사라지기만 한다. 밀거나, 돌리거나, 키우거나, 일그러뜨리지 않는다.
 *
 * - 장면(scene)은 "이 요소가 화면을 지나는 동안 0→1"을 받아 자기 모습을 바꾼다.
 * - 배경색(palette)과 고래 자세(whale)는 스크롤 위치에 찍어 둔 키프레임 사이를 보간한다.
 * - prefers-reduced-motion 이면 고정 장면을 풀고(landing.css) 첫 모습만 그린다.
 */

import Lenis from '../vendor/lenis-1.3.32.min.mjs';
import { createOcean, PALETTES, mixPalette } from './ocean.js';

const root = document.documentElement;
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const byId = (id) => document.getElementById(id);
const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
const lerp = (a, b, t) => a + (b - a) * t;
const span = (a, b, x) => clamp((x - a) / (b - a));
const smooth = (t) => t * t * (3 - 2 * t);
const outCubic = (t) => 1 - Math.pow(1 - t, 3);

const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const canHover = matchMedia('(hover: hover) and (pointer: fine)').matches;
const saveData = !!navigator.connection?.saveData;

const view = { w: innerWidth, h: innerHeight, y: scrollY, v: 0, max: 1 };
const box = (el) => { const r = el.getBoundingClientRect(); return { top: r.top + scrollY, h: el.offsetHeight }; };

/* ============================================================
   등장 — 화면에 들어오면 한 번, 서서히 밝아진다
   ============================================================ */
const seen = new IntersectionObserver((es) => {
  for (const e of es) if (e.isIntersecting) { e.target.classList.add('in'); seen.unobserve(e.target); }
}, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });

/* ============================================================
   영상 — 보일 때만 받고, 안 보이면 멈춘다
   ============================================================ */
const player = new IntersectionObserver((es) => {
  for (const { target: v, isIntersecting } of es) {
    if (isIntersecting && !reduced) v.play().catch(() => {});
    else v.pause();
  }
}, { threshold: 0.25 });

function loopVideo(host) {
  let v = $('video', host);
  if (!v) {
    v = document.createElement('video');
    Object.assign(v, { muted: true, loop: true, playsInline: true, preload: 'auto', src: host.dataset.video });
    v.setAttribute('aria-hidden', 'true');
    v.addEventListener('playing', () => { if (host._want) v.classList.add('on'); });
    v.addEventListener('error', () => { v.remove(); host.removeAttribute('data-video'); });
    $('img', host)?.after(v);
  }
  return v;
}
function wake(host) {
  if (!host.dataset.video || reduced || saveData) return;
  host._want = true;
  const v = loopVideo(host);
  v.play().then(() => host._want && v.classList.add('on')).catch(() => {});
}
function rest(host) {
  host._want = false;
  const v = $('video', host);
  if (v) { v.classList.remove('on'); setTimeout(() => { if (!host._want) v.pause(); }, 520); }
}
/** 터치 기기에서는 화면 가운데 온 카드 하나가 움직인다 */
const centered = new IntersectionObserver((es) => { for (const e of es) (e.isIntersecting ? wake : rest)(e.target); }, { rootMargin: '-38% 0px -38% 0px' });

/** 이미지 카드: 마우스를 올리면(터치는 가운데 오면) 그 이미지가 영상으로 움직인다 */
function bindCards() {
  const pairs = [...$$('#casesTrack .work').map((c) => [c, $('.work-media', c)]), ...$$('.who-card').map((c) => [c, c])];
  for (const [card, media] of pairs) {
    if (card._bound || !media.dataset.video) continue;
    card._bound = true;
    if (canHover) { card.addEventListener('pointerenter', () => wake(media)); card.addEventListener('pointerleave', () => rest(media)); }
    else centered.observe(media);
  }
}
addEventListener('works:rendered', bindCards);

/* ============================================================
   바다와 고래
   ============================================================ */
const ocean = createOcean($('#ocean'), { reduced });
root.classList.add(ocean ? 'gl' : 'no-gl');
const isNight = () => root.dataset.theme === 'dark';

let stops = [], track = [];

/** 구간별 물빛. 위치는 화면 가운데가 닿는 문서 좌표 */
function layoutStops() {
  const { h } = view, dive = box(byId('dive')), cases = box(byId('cases')), pain = box(byId('pain')), rise = box(byId('rise')), contact = box(byId('contact'));
  const n = isNight(), s = n ? 'night' : 'surface', d = n ? 'night' : 'day', e = n ? 'night' : 'dawn', sh = n ? 'night' : 'shallow', rs = n ? 'night' : 'rise';
  stops = [
    [0, s], [dive.top - h * .12, s], [dive.top + h * .5, sh], [dive.top + dive.h * .56, sh], [dive.top + dive.h * .92, 'deep'],
    [cases.top + h, 'deep'], [pain.top - h * .1, 'deep'], [pain.top + h * .55, 'abyss'], [pain.top + pain.h - h * .5, 'abyss'],
    [rise.top + h * .55, 'abyss'], [rise.top + rise.h * .55, rs], [rise.top + rise.h - h * .55, rs], [rise.top + rise.h - h * .08, d],
    [contact.top - h * .3, d], [contact.top + h * .5, e],
  ];
}
const pal = mixPalette(PALETTES.surface, PALETTES.surface, 0);
function paletteAt(y) {
  let i = 0;
  while (i < stops.length - 2 && y > stops[i + 1][0]) i++;
  const [a, pa] = stops[i], [b, pb] = stops[i + 1];
  mixPalette(PALETTES[pa], PALETTES[pb], smooth(span(a, b, y)), pal);
}

/** 첫 화면에서 고래가 쉬는 자리 — 헤드라인과 아래 글 사이 */
function restPose() {
  const { w, h } = view, wide = w > 860;
  const pin = $('.hero-pin').getBoundingClientRect(), t = $('#heroTitle').getBoundingClientRect(), f = $('.hero-foot').getBoundingClientRect();
  const top = t.bottom - pin.top, bottom = wide ? h - 22 : f.top - pin.top + 6, room = Math.max(120, bottom - top);
  return { x: wide ? w * .012 : 0, y: h / 2 - (top + room * (wide ? .47 : .50)), size: wide ? Math.min(w * .60, room * 1.72, 1140) : Math.min(w * 1.0, room * 1.72) };
}
function layoutTrack() {
  const { w, h } = view, m = w <= 860, dive = box(byId('dive')), pain = box(byId('pain')), rise = box(byId('rise')), fin = box(byId('finale')), con = box(byId('contact'));
  const base = m ? w * 1.02 : Math.min(w * .62, h * 1.05), hero = restPose(), L = dive.h - h, R = rise.h - h;
  const A = { x: 0, y: 0, size: base, yaw: .06, pitch: .02, roll: .015, explode: 0, alpha: 1, ember: 0, glow: .75, spread: 1, react: 1 };
  if (reduced) {
    /* 첫 화면과 마지막 화면에만 가만히 떠 있는다 */
    const last = { ...A, y: h * .115, size: base * .98 };
    track = [[0, { ...A, ...hero, alpha: 0 }], [h * .25, { ...A, ...hero, alpha: 0 }], [h * .7, { ...A, ...hero, alpha: 0 }], [fin.top - h * .5, { ...last, alpha: 0 }], [fin.top + fin.h - h, last], [fin.top + fin.h - h * .3, { ...last, y: h, alpha: 0 }]];
    return;
  }
  /* 첫 화면은 실제로 만든 화면을 보여 주고, 고래는 다음 구역부터 나온다 (2026-12-22 미리보기) */
  track = [
    [0, { ...A, ...hero, alpha: 0 }],
    [h * .30, { ...A, x: hero.x + w * .02, y: hero.y + h * .05, size: hero.size * 1.05, yaw: -.14, roll: -.11, pitch: .07, alpha: 0 }],
    [dive.top, { ...A, x: w * .20, y: -h * .06, size: base * 1.2, yaw: -.44, roll: -.32, pitch: .18, alpha: .55, glow: 1 }],
    [dive.top + L * .30, { ...A, x: w * .36, y: -h * .34, size: base * 1.34, yaw: -.60, roll: -.44, pitch: .26, alpha: .30, glow: 1.1 }],
    [dive.top + L * .58, { ...A, x: w * .52, y: -h * .85, size: base * 1.5, yaw: -.72, roll: -.58, pitch: .32, alpha: 0 }],
    [pain.top - h * .75, { ...A, explode: 1, alpha: 0, ember: .4, size: base * 1.3, spread: 1.25, glow: .2 }],
    [pain.top + h * .1, { ...A, explode: 1, alpha: .92, ember: 1, size: base * 1.3, spread: 1.08, glow: .2 }],
    [pain.top + pain.h - h, { ...A, explode: 1, alpha: .92, ember: 1, size: base * 1.3, spread: 1.06, glow: .2 }],
    [rise.top + R * .06, { ...A, explode: 1, alpha: 1, ember: .7, size: base * 1.2, spread: .95 }],
    [rise.top + R * .60, { ...A, explode: 0, alpha: 1, y: h * (m ? .13 : .16), size: base * (m ? 1.02 : 1.08), yaw: .10, roll: .05, glow: 1.3 }],
    [rise.top + R * .85, { ...A, explode: 0, alpha: 1, y: h * .20, size: base * 1.06, yaw: .14, roll: .12, glow: 1.2 }],
    [rise.top + R + h * .42, { ...A, explode: 0, alpha: 0, y: h * 1.05, x: w * .12, size: base, yaw: .3, roll: .44 }],
    [con.top - h * 1.1, { ...A, alpha: 0, y: -h * .95, x: -w * .1, size: base * .9, roll: .40, yaw: .2 }],
    [fin.top + fin.h - h, { ...A, y: h * (m ? .13 : .115), size: base * .98, yaw: -.05, roll: .03 }],
    [fin.top + fin.h - h * .42, { ...A, y: h * .66, size: base * .92, yaw: .12, roll: .16 }],
    [fin.top + fin.h + h * .1, { ...A, y: h * 1.2, size: base * .9, alpha: 0, roll: .3 }],
  ];
}
const pose = {};
function poseAt(y) {
  let i = 0;
  while (i < track.length - 2 && y > track[i + 1][0]) i++;
  const [a, A] = track[i], [b, B] = track[i + 1], t = smooth(span(a, b, y));
  for (const k in A) pose[k] = lerp(A[k], B[k], t);
  return pose;
}

/* ============================================================
   첫 화면 — 글이 서서히 밝아지고, 조각이 모여 고래가 된다
   ============================================================ */
const intro = { t: reduced ? 9 : 0, on: false };
const fades = [$('#heroTitle'), $('.hero-foot')];
async function startHero() {
  /* 글꼴이 바뀌며 글자가 튀지 않도록 잠깐(최대 1.4초) 기다렸다가 보인다 */
  const css = $('#fontCss');
  const sheet = !css || css.media === 'all' ? Promise.resolve() : new Promise((r) => { css.addEventListener('load', r); css.addEventListener('error', r); });
  try {
    await Promise.race([
      sheet.then(() => document.fonts.load('700 100px "Pretendard Variable"', $('#heroTitle').textContent)),
      new Promise((r) => setTimeout(r, 1400)),
    ]);
  } catch { /* 폰트를 못 받아도 시스템 글꼴로 보인다 */ }
  measure();
  intro.on = true;
  root.classList.add('intro-done');
}
function updateHero(dt) {
  if (intro.on && intro.t < 9) intro.t += dt;
  const o = Math.round((1 - span(.12, .46, view.y / view.h)) * 100) / 100;
  for (const el of fades) if (el._o !== o) { el._o = o; el.style.opacity = o === 1 ? '' : o; el.style.pointerEvents = o < .3 ? 'none' : ''; }
}

/* ============================================================
   장면들
   ============================================================ */
const scenes = [];
/** 화면에 붙어 있는 동안 0→1 */
const pin = (el, update) => el && scenes.push({ el, kind: 'pin', update });
/** 아래에서 들어와 위로 나갈 때까지 0→1 */
const pass = (el, update) => el && scenes.push({ el, kind: 'pass', update });
const fade = (el, o) => { el.style.opacity = o; el.style.visibility = o < .01 ? 'hidden' : 'visible'; };

function setupDive() {
  const text = $('#diveText'), facts = $('#facts'), names = $('#names');
  pin(byId('dive'), (p) => {
    fade(text, span(0, .10, p) * (1 - span(.44, .56, p)));
    const o = span(.54, .68, p);
    fade(facts, o); fade(names, o);
  });
}

const wall = { rows: [], t: 0 };
function setupWall() {
  const plane = $('#wallPlane'), shade = $('#wallShade'), head = $('#wallHead');
  if (!plane) return;
  const paint = () => {
    const src = $$('#casesTrack .work').map((w) => { const i = $('img', w); return { s: i?.getAttribute('src'), c: w.style.getPropertyValue('--c1') }; });
    if (!src.length) return;
    const tag = ({ s, c }) => (s ? `<img src="${s}" alt="" width="720" height="540" decoding="async" style="background:${c}" onerror="this.style.visibility='hidden'">` : `<span class="wall-blank" style="background:${c}"></span>`);
    const n = src.length, rot = (k) => src.map((_, i) => src[(i * 5 + k) % n]);
    plane.innerHTML = [rot(0), rot(4), rot(9), rot(2)].map((r) => `<div class="wall-row">${[...r, ...r.slice(0, 6)].map(tag).join('')}</div>`).join('');
    wall.rows = $$('.wall-row', plane);
    wall.w = 0;
  };
  /* 첫 화면이 다 뜬 뒤에 이미지를 받는다. 그 전에 내려오면 바로 */
  let ready = false;
  const fill = () => { if (ready) return; ready = true; paint(); };
  if (document.readyState === 'complete') setTimeout(fill, 1300); else addEventListener('load', () => setTimeout(fill, 1300));
  addEventListener('scroll', fill, { once: true, passive: true });
  addEventListener('works:rendered', () => { if (ready) { paint(); measure(); } });
  pin(byId('wall'), (p) => {
    wall.p = p;
    const a = smooth(span(0, .60, p));
    plane.style.transform = `rotateX(${lerp(26, 0, a)}deg) rotateZ(${lerp(-8, 0, a)}deg) translate3d(0, ${lerp(6, 0, a)}%, ${lerp(-180, 0, a)}px) scale(${lerp(1.1, 1.02, a)})`;
    shade.style.opacity = smooth(span(.48, .72, p));
    fade(head, span(.58, .76, p));
  });
}
function moveRows(dt) {
  if (!wall.rows.length || wall.p == null || wall.off) return;
  wall.t += dt;
  if (!wall.w) wall.w = wall.rows[0].scrollWidth;
  const range = Math.max(200, wall.w - view.w * 1.28);
  wall.rows.forEach((r, i) => {
    const s = (wall.p * .40 + wall.t * .006 + i * .17) % 2, k = s > 1 ? 2 - s : s;
    r.style.transform = `translate3d(${-(i % 2 ? 1 - k : k) * range}px, 0, 0)`;
  });
}

function setupStage() {
  const el = byId('stage'), steps = $$('.step', el), shots = $$('.shot', el), phone = $('#phone');
  const video = $('video[data-src]', el);
  const play = () => { if (!video.src) video.src = video.dataset.src; video.play().catch(() => {}); };
  /* 좁은 화면에서는 단계 목록 대신 카드마다 설명을 붙인다 */
  shots.forEach((s, i) => { const d = document.createElement('div'); d.className = 'shot-text'; d.setAttribute('aria-hidden', 'true'); d.innerHTML = steps[i].innerHTML; s.append(d); });
  let cur = 0;
  const go = (i) => {
    if (i === cur) return;
    cur = i;
    steps.forEach((s, k) => s.classList.toggle('on', k === i));
    shots.forEach((s, k) => s.classList.toggle('on', k === i));
    phone.classList.toggle('on', i === 0);
    if (i === 1) { video.currentTime = 0; play(); } else video.pause();
  };
  steps.forEach((s, i) => s.addEventListener('click', () => {
    const b = box(el);
    scrollToY(b.top + (b.h - view.h) * ((i + .35) / steps.length), 1);
  }));
  pin(el, (p) => {
    if (view.w <= 900) return;
    const x = p * steps.length;
    go(Math.min(steps.length - 1, Math.floor(x)));
    steps.forEach((s, k) => s.style.setProperty('--p', clamp(x - k)));
  });
  new IntersectionObserver((es) => { if (view.w <= 900 && es[0].isIntersecting) play(); }, { threshold: .5 }).observe(video);
}

function setupPain() {
  const items = [...$('#painPin').children], n = items.length;
  pin(byId('pain'), (p) => {
    items.forEach((el, i) => {
      const a = i / n, b = (i + 1) / n, w = b - a;
      fade(el, (i ? span(a, a + w * .22, p) : 1) * (i < n - 1 ? 1 - span(b - w * .16, b, p) : 1));
    });
  });
}

function setupRise() {
  const text = $('#riseText');
  pin(byId('rise'), (p) => fade(text, span(.34, .58, p)));
}

/** 물결 선을 따라 헤엄치는 작은 고래 */
function setupProcess() {
  const run = $('#waveRun'), front = $('#waveFront'), whale = $('#waveWhale'), host = $('#wave'), items = $$('#processRow li');
  if (!run) return;
  if (reduced) { whale.hidden = true; return; }
  const L = run.getTotalLength();
  pass(byId('process'), (p) => {
    const t = span(.24, .66, p);
    items.forEach((el, i) => el.classList.toggle('on', t > (i + .35) / items.length - .12));
    if (view.w <= 860) return;
    const a = run.getPointAtLength(L * t), b = run.getPointAtLength(Math.min(L, L * t + 6)), w = host.clientWidth, h = host.clientHeight;
    const ang = Math.atan2((b.y - a.y) * (h / 120), (b.x - a.x) * (w / 1000)) * 57.3;
    /* 물결은 왼쪽에서 오른쪽으로만 가므로 고래가 있는 x까지 잘라 보여 준다 */
    front.style.clipPath = `inset(-20px ${100 - a.x / 10}% -20px 0)`;
    whale.style.transform = `translate3d(${(a.x / 1000) * w}px, ${(a.y / 120) * h}px, 0) translate(-50%, -78%) rotate(${clamp(ang, -26, 26) * .7}deg)`;
  });
}

/* ============================================================
   커서 — 고래가 고개를 돌리고, 물에 옅은 결이 인다
   ============================================================ */
addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') ocean?.pointer(e.clientX, e.clientY); }, { passive: true });
document.addEventListener('pointerleave', () => ocean?.pointerLeave());
addEventListener('touchmove', (e) => { const t = e.touches[0]; ocean?.pointer(t.clientX, t.clientY); }, { passive: true });
addEventListener('touchend', () => ocean?.pointerLeave(), { passive: true });

/* ============================================================
   상단 바 · 메뉴 · 구간 이동 · 자동 감상
   ============================================================ */
const nav = $('#nav'), menu = $('#menu'), menuBtn = $('#menuBtn'), gauge = $('#dotNav');
const PLACES = [['hero', '처음'], ['who', '시작 가격'], ['cases', '레퍼런스'], ['platform', '운영 중인 AI'], ['pain', '막막할 때'], ['promise', '우리의 약속'], ['why', '왜 우리'], ['pricing', '견적'], ['process', '프로세스'], ['team', '팀'], ['faq', '질문'], ['contact', '상담']];
let marks = [], tone = '', lastDir = 0, active = '';
function buildGauge() {
  gauge.innerHTML = PLACES.map(([id, label], i) => `<button type="button" data-target="${id}" style="--at:${i / (PLACES.length - 1)}"><span>${label}</span></button>`).join('') + '<i class="gauge-now" aria-hidden="true"></i>';
  $$('button', gauge).forEach((b) => b.addEventListener('click', () => goTo(b.dataset.target)));
}
function updateChrome() {
  const t = pal.dark > .42 ? 'dark' : 'light';
  if (t !== tone) { tone = t; gauge.dataset.tone = tour.btn.dataset.tone = t; if (!root.classList.contains('menu-open')) nav.dataset.tone = t; }
  nav.classList.toggle('is-stuck', view.y > 40);
  tour.btn.classList.toggle('away', !tour.on && view.y > view.h * .7);
  if (Math.abs(view.v) > .6) { const d = Math.sign(view.v); if (d !== lastDir) { lastDir = d; nav.classList.toggle('is-down', d > 0 && view.y > view.h * .5); } }
  if (view.y < 40) nav.classList.remove('is-down');

  const at = view.y + view.h * .4;
  let i = 0;
  while (i < marks.length - 1 && at >= marks[i + 1]) i++;
  const f = i + (i < marks.length - 1 ? span(marks[i], marks[i + 1], at) : 0);
  gauge.lastChild.style.transform = `translate3d(0, ${(f / (PLACES.length - 1)) * gauge.clientHeight - 4.5}px, 0)`;
  const id = PLACES[i][0];
  if (id !== active) {
    active = id;
    $$('button', gauge).forEach((b) => b.classList.toggle('active', b.dataset.target === id));
    $$('.nav-links a').forEach((a) => (a.getAttribute('href') === `#${id}` ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')));
  }
}

let lenis = null;
if (!reduced) lenis = new Lenis({ autoRaf: false, lerp: .14, smoothWheel: true });

function setMenu(open) {
  root.classList.toggle('menu-open', open);
  menu.inert = !open;
  menuBtn.setAttribute('aria-expanded', String(open));
  menuBtn.setAttribute('aria-label', open ? '전체 메뉴 닫기' : '전체 메뉴 열기');
  nav.dataset.tone = open ? 'dark' : tone;
  if (open) lenis?.stop(); else lenis?.start();
}
menuBtn.addEventListener('click', () => setMenu(!root.classList.contains('menu-open')));
addEventListener('keydown', (e) => { if (e.key === 'Escape' && root.classList.contains('menu-open')) { setMenu(false); menuBtn.focus(); } });

function scrollToY(y, dur) {
  const to = clamp(y, 0, view.max);
  if (!lenis) { scrollTo(0, to); return; }
  const far = Math.abs(to - view.y) / view.h;
  lenis.scrollTo(to, { duration: dur ?? clamp(.7 + far * .09, .9, 1.9), easing: (t) => (t < .5 ? 4 * t ** 3 : 1 - Math.pow(-2 * t + 2, 3) / 2), force: true });
}
function goTo(id) {
  const el = byId(id);
  if (!el) return;
  const r = box(el), full = ['hero', 'cases', 'platform', 'pain', 'promise', 'contact'].includes(id), fin = box(byId('finale'));
  const into = { cases: view.h * .02, pain: view.h * .08, contact: fin.top + fin.h - view.h - r.top }[id] || 0;
  scrollToY(r.top + into - (full ? 0 : 84));
}
document.addEventListener('click', (e) => {
  const a = e.target.closest?.('a[href^="#"]');
  if (!a || e.metaKey || e.ctrlKey) return;
  const id = a.getAttribute('href').slice(1);
  if (!byId(id)) return;
  e.preventDefault();
  if (root.classList.contains('menu-open')) setMenu(false);
  goTo(id);
  history.replaceState(null, '', id === 'hero' ? location.pathname + location.search : `#${id}`);
});

const tour = { on: false, btn: $('#autoTour'), label: $('#autoTourLabel') };
function stopTour() { if (!tour.on) return; tour.on = false; tour.btn.classList.remove('playing'); tour.label.textContent = '자동 감상'; lenis?.scrollTo(view.y, { immediate: true }); }
function startTour() {
  if (!lenis) return;
  const from = view.y > view.max - 60 ? 0 : view.y;
  if (from !== view.y) lenis.scrollTo(0, { immediate: true });
  tour.on = true; tour.btn.classList.add('playing'); tour.label.textContent = '감상 멈추기';
  /* 한 화면을 약 3초에 지나는 일정한 속도 */
  lenis.scrollTo(view.max, { duration: ((view.max - from) / view.h) * 3, easing: (t) => t, force: true, onComplete: stopTour });
}
$$('[data-tour]').forEach((b) => b.addEventListener('click', () => { if (root.classList.contains('menu-open')) { setMenu(false); lenis?.scrollTo(0, { immediate: true }); view.y = 0; } if (tour.on) stopTour(); else startTour(); }));
for (const ev of ['wheel', 'touchstart']) addEventListener(ev, () => tour.on && stopTour(), { passive: true });
addEventListener('keydown', (e) => { if (tour.on && ['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', ' ', 'Home', 'End', 'Escape'].includes(e.key)) stopTour(); });

/* ============================================================
   측정과 루프
   ============================================================ */
let dirty = false;
function measure() {
  view.w = innerWidth; view.h = innerHeight;
  view.max = Math.max(1, root.scrollHeight - innerHeight);
  view.y = scrollY;
  for (const s of scenes) { const b = box(s.el); s.top = b.top; s.h = b.h; s.last = -9; }
  wall.w = 0;
  marks = PLACES.map(([id]) => box(byId(id)).top); marks[0] = 0;
  layoutStops(); layoutTrack();
  dirty = false;
}
const remeasure = () => { if (!dirty) { dirty = true; requestAnimationFrame(measure); } };

let last = performance.now(), slow = 0, frames = 0, lastDark = -1;
function loop(now) {
  const dt = Math.min(.05, Math.max(.001, (now - last) / 1000));
  last = now;
  lenis?.raf(now);
  const y = scrollY;
  view.v += ((lenis ? lenis.velocity : y - view.y) - view.v) * .25;
  view.y = y;

  for (const s of scenes) {
    const near = y + view.h * 1.3 > s.top && y < s.top + s.h + view.h * .3;
    if (s.el.id === 'wall') wall.off = !near;
    if (!near && s.last !== -9) continue;
    const p = s.kind === 'pin' ? span(s.top, s.top + s.h - view.h, y) : span(s.top - view.h, s.top + s.h, y);
    if (p !== s.last) { s.last = p; s.update(p); }
  }
  moveRows(dt);
  updateHero(dt);

  paletteAt(y + view.h * .5);
  updateChrome();
  const d = Math.round(pal.dark * 20) / 20;
  if (d !== lastDark) { lastDark = d; root.style.backgroundColor = `rgb(${pal.bg.map((v) => Math.round(clamp(v) * 255)).join(' ')})`; }

  if (ocean && !document.hidden) {
    const st = ocean.state, w = st.whale;
    Object.assign(st.pal, pal);
    st.scroll = y / view.h;
    Object.assign(w, poseAt(y));
    /* 커서를 따라 고개를 살짝 돌린다 */
    const px = (st.ptr.x / view.w - .5) * st.ptr.i, py = (st.ptr.y / view.h - .5) * st.ptr.i;
    w.yaw += px * .26; w.pitch += py * .14; w.x += px * 14; w.y -= py * 8;
    if (intro.t < 3) {
      const e = 1 - outCubic(span(.1, 2.1, intro.t));
      w.explode = Math.max(w.explode, e); w.alpha *= smooth(span(0, .8, intro.t)); w.yaw += e * .7; w.spread = lerp(w.spread, 1.2, e);
    }
    if (pal.dark < .3 && w.explode > .2) w.ember = 0;
    ocean.frame(dt);

    /* 느린 기기에서는 해상도를 낮춘다 (첫 로딩의 튐은 제외) */
    if (++frames > 90 && dt < .05) { slow = lerp(slow, dt, .02); if (slow > 1 / 38 && st.scale > .55) { st.scale -= .15; slow = 1 / 60; frames = 0; ocean.resize(); } }
  }
  requestAnimationFrame(loop);
}

/* ============================================================
   미리 데우기 — 처음 보는 그리기 효과는 GPU가 셰이더를 만드느라 0.1~0.3초 멈춘다.
   첫 화면을 보는 동안 뒤 구간의 대표 조각을 아주 작고 투명하게 한 번씩 그려 미리 만들어 둔다.
   ============================================================ */
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
async function warmUp() {
  if (reduced || saveData || view.y > view.h * .4) return;
  const host = document.createElement('div');
  host.className = 'warm'; host.inert = true; host.setAttribute('aria-hidden', 'true');
  document.body.append(host);
  nav.classList.add('hot');
  const picks = ['.wall-plane', '.names', '.work', '.stage-pin', '.scale', '.own-card', '.pain-pin', '.pledge', '.pledge:nth-child(2)', '.pledge:nth-child(3)', '.why-row', '.who-card', '.calc-panel', '.calc-result', '.wave', '.flow', '.duo', '.faq-side', '.faq-item', '.finale', '.form', '#footWord'];
  for (const s of picks) {
    if (view.y > view.h * .4) break;
    const src = $(s);
    if (!src) continue;
    const n = src.cloneNode(true);
    for (const e of [n, ...$$('[id]', n)]) e.removeAttribute('id');
    if (s === '.stage-pin' || s === '.own-card') $$('img, video', n).forEach((e) => e.remove());
    for (const e of [n, ...$$('.rv', n)]) e.classList.add('in');
    $$('input, select, textarea, button', n).forEach((e) => { e.removeAttribute('name'); e.disabled = true; });
    host.dataset.tone = src.closest('[data-tone]')?.dataset.tone || 'light';
    host.replaceChildren(n);
    await wait(170);
  }
  nav.classList.remove('hot');
  host.remove();
}

/* ============================================================
   시작
   ============================================================ */
$$('.rv').forEach((el) => seen.observe(el));
$$('video[data-play]').forEach((v) => player.observe(v));
buildGauge();
if (!reduced) { setupDive(); setupPain(); setupRise(); setupStage(); }
setupWall(); setupProcess(); bindCards();
measure();
startHero();

addEventListener('resize', () => { ocean?.resize(); remeasure(); });
new ResizeObserver(remeasure).observe(document.body);
document.fonts?.addEventListener('loadingdone', remeasure);
addEventListener('load', () => { remeasure(); setTimeout(warmUp, 2300); });
addEventListener('theme:change', () => { layoutStops(); tone = ''; lastDark = -1; });
if (location.hash && byId(location.hash.slice(1))) addEventListener('load', () => setTimeout(() => { measure(); goTo(location.hash.slice(1)); }, 60));

requestAnimationFrame((t) => { last = t; loop(t); });

export { goTo, scrollToY };
export const pauseScroll = (on) => (on ? lenis?.stop() : lenis?.start());
