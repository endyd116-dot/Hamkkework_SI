/**
 * 레퍼런스 상세페이지. 신청 폼과 챗봇은 비용 페이지와 같은 것을 쓴다(cost.js).
 * 여기서 하는 일은 두 가지뿐이다: 상단 바 색 맞추기, 보일 때만 영상 틀기.
 */
import './cost.js';

/* 상단 바 — 바로 아래에 있는 바탕이 어두우면 밝은 글자로 */
const nav = document.querySelector('.nav'), dark = new Set();
const io = new IntersectionObserver((es) => {
  for (const e of es) e.isIntersecting ? dark.add(e.target) : dark.delete(e.target);
  nav.dataset.tone = dark.size ? 'dark' : 'light';
}, { rootMargin: '-40px 0px -92% 0px' });
document.querySelectorAll('.wk-hero, .wk-stage, .wk-night').forEach((s) => io.observe(s));

/* 영상 — 움직임 줄이기나 데이터 절약을 켠 분께는 그림만 보인다 */
if (!matchMedia('(prefers-reduced-motion: reduce)').matches && !navigator.connection?.saveData) {
  const art = document.querySelector('.wk-art');
  if (art?.dataset.video) addEventListener('load', () => setTimeout(() => {
    const v = Object.assign(document.createElement('video'), { src: art.dataset.video, muted: true, loop: true, playsInline: true, autoplay: true });
    v.setAttribute('aria-hidden', 'true');
    v.addEventListener('playing', () => v.classList.add('on'), { once: true });
    v.addEventListener('error', () => v.remove());
    art.append(v); play.observe(v);
  }, 300), { once: true });
  const play = new IntersectionObserver((es) => es.forEach(({ target: v, isIntersecting }) => {
    if (!isIntersecting) return v.pause();
    if (v.dataset.src) { v.src = v.dataset.src; delete v.dataset.src; }
    v.play().catch(() => {});
  }), { rootMargin: '120px 0px' });
  document.querySelectorAll('.wk video').forEach((v) => play.observe(v));
} else document.querySelectorAll('.wk video').forEach((v) => { v.controls = true; if (v.dataset.src) { v.src = v.dataset.src; delete v.dataset.src; } });
