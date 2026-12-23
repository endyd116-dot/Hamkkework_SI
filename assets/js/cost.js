/**
 * 구축 비용 페이지의 첫 미팅 신청 폼. 내용은 scripts/cost-pages.mjs 가 만든다.
 * 실제로 전달됐을 때만 «받았습니다»라고 말한다 (deliver.js 참고).
 */
import { deliver } from './deliver.js';

const form = document.getElementById('costForm'), msg = document.getElementById('cfMsg'), btn = form.querySelector('button[type=submit]');
const say = (text, bad = false) => { msg.textContent = text; msg.classList.toggle('bad', bad); };

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const d = Object.fromEntries(new FormData(form)), contact = d.contact.trim();
  const mail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact);
  if (!mail && contact.replace(/\D/g, '').length < 9) { say('전화번호나 메일 주소를 다시 확인해 주세요.', true); form.contact.focus(); return; }

  btn.disabled = true; btn.textContent = '보내는 중'; say('');
  const ok = await deliver({
    id: `l${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`,
    name: d.name, company: d.company, email: mail ? contact : '', phone: mail ? '' : contact,
    type: form.dataset.topic, message: d.message, source: 'cost-page', agreed: true,
  });
  if (ok) {
    form.innerHTML = '<div class="done" role="status" tabindex="-1"><h3>첫 미팅 신청을 받았습니다.</h3><p>24시간 안에 연락드려 미팅 시간을 잡겠습니다. 급하시면 010-2807-5242로 전화 주세요.</p></div>';
    form.firstElementChild.focus();
  } else {
    btn.disabled = false; btn.textContent = '첫 미팅 신청하기';
    say('지금 전송되지 않았습니다. 010-2807-5242로 전화 주시면 바로 도와드리겠습니다.', true);
  }
});
