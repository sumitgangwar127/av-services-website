const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const phone = matchMedia('(max-width:860px)');

// First screen: the error is found, then corrected. Plays once and stays corrected.
const fix = document.querySelector('.fix');
new IntersectionObserver((list, me) => {
  if (!list.some((e) => e.isIntersecting)) return;
  me.disconnect();
  if (calm) { fix.dataset.step = 3; return; }
  setTimeout(() => { fix.dataset.step = 2; }, 900);
  setTimeout(() => { fix.dataset.step = 3; }, 2900);
}, { threshold: 0.5 }).observe(fix);

// Customer invoice: the sheet follows whichever date is nearest the reading line. Phones show the reminder and a plain list.
const two = document.querySelector('.two'), marks = [...two.querySelectorAll('[data-at]')];
let waiting = false;
function follow() {
  waiting = false;
  let now = 1;
  if (phone.matches) now = 3;
  else for (const m of marks) { const r = m.getBoundingClientRect(); if (r.top + r.height / 2 < innerHeight * 0.66) now = Number(m.dataset.at); }
  two.dataset.step = now;
  for (const m of marks) m.classList.toggle('now', !phone.matches && Number(m.dataset.at) === now);
  two.querySelectorAll('.track li').forEach((li, i) => { li.classList.toggle('done', i < now); if (i === now - 1) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current'); });
}
const ask = () => { if (!waiting) { waiting = true; requestAnimationFrame(follow); } };
addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask); follow();

// Sections play once when they come into view.
const seen = new IntersectionObserver((list) => list.forEach((e) => {
  if (!e.isIntersecting) return;
  seen.unobserve(e.target); e.target.classList.add('in');
}), { rootMargin: '0px 0px -22% 0px' });
document.querySelectorAll('[data-in]').forEach((el) => seen.observe(el));

const form = document.querySelector('form');
const check = (i) => {
  const bad = !i.value.trim() || !i.checkValidity(), err = document.getElementById(i.getAttribute('aria-describedby'));
  i.setAttribute('aria-invalid', bad); err.textContent = bad ? err.dataset.bad : '';
  return bad;
};
// Netlify receives the form. On localhost and on the GitHub Pages preview, the page only says it is a draft.
form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const bad = [...form.querySelectorAll('[required]')].filter(check);
  const say = form.querySelector('.say'), send = form.querySelector('button');
  say.textContent = '';
  if (bad.length) { bad[0].focus(); return; }
  if (location.hostname === 'localhost' || location.hostname.endsWith('.github.io') || location.protocol === 'file:') { say.textContent = form.dataset.demo; return; }
  if (send.disabled) return;
  send.disabled = true; say.textContent = form.dataset.wait;
  try {
    const r = await fetch('/', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams(new FormData(form)).toString() });
    if (!r.ok) throw new Error(r.status);
    say.textContent = form.dataset.sent; form.reset();
  } catch { say.textContent = form.dataset.fail; }
  send.disabled = false;
});
form.addEventListener('input', (e) => { if (e.target.getAttribute('aria-invalid') === 'true') check(e.target); });
