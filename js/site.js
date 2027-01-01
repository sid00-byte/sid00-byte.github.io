/* The buttons at the top, the case studies, and the little things in between.
   Everything that opens has a name in the address, so a link such as #skills or #case-heatahead goes straight to it. */
{
const root = document.documentElement, $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const main = $('main'), top = $('.top'), box = $('#cases'), pages = $('#case-pages'), cases = $$('.case'), sheets = $$('.sheet'), tabs = $$('.top nav a');

/* striped awnings, one in each project's color */
const awning = c => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="92" height="66" viewBox="0 0 92 66"><path d="M0 0H46V41a23 23 0 0 1-46 0Z" fill="${c}"/><path d="M46 0H92V41a23 23 0 0 1-46 0Z" fill="#fff"/><path d="M0 0V41a23 23 0 0 0 46 0a23 23 0 0 0 46 0V0M46 0V41M0 1.5H92" fill="none" stroke="#1b1b3a" stroke-width="4"/></svg>`)}")`;
$$('[style*="--aw"]').forEach(e => e.style.setProperty('--awn', awning(e.style.getPropertyValue('--aw').trim())));
const COLOURS = ['#f0503c', '#2d6bff', '#8b54f0', '#0f7f78', '#ff9a2e', '#d6408f', '#ffc72e', '#f0503c']; sheets.forEach((e, i) => e.style.setProperty('--awn', awning(COLOURS[i])));

/* every case study ends with the next one */
cases.forEach((e, i) => { const n = cases[(i + 1) % cases.length]; e.insertAdjacentHTML('beforeend', `<div class="next"><a href="#case-${n.dataset.case}">Next: ${$('h2', n).textContent}</a><button type="button" data-close>Back to the page</button></div>`); });

/* the games and the ladder rest while something covers them */
const cover = on => dispatchEvent(new CustomEvent('sheet', {detail: on}));
let shade = null, sheet = null, study = null, opener = null, from = null, before = null, turning = Promise.resolve();
const lock = on => { const gap = innerWidth - root.clientWidth; root.style.overflow = on ? 'hidden' : ''; document.body.style.paddingRight = on && gap ? `${gap}px` : ''; };

/* ---------- The seven buttons, and the list of Java. `from` is the link that opened it. ---------- */
const openSheet = name => {
  const next = sheets.find(e => e.dataset.sheet === name); if (!next || next === sheet) return; const fresh = !sheet;
  if (sheet) sheet.hidden = true; sheet = next; sheet.hidden = false; $('.fold', sheet).scrollTop = 0; sheet.classList.toggle('in', fresh);
  tabs.forEach(a => { const on = a.hash === `#${name}`; a.setAttribute('aria-expanded', on); if (on) { const n = a.parentNode; n.scrollTo({left: a.offsetLeft - n.offsetLeft - (n.clientWidth - a.offsetWidth) / 2, behavior: calm ? 'auto' : 'smooth'}); } });
  if (fresh) { shade = document.createElement('button'); shade.className = 'shade'; shade.type = 'button'; shade.setAttribute('aria-label', 'Close'); shade.addEventListener('click', close); document.body.append(shade); main.inert = true; lock(true); cover(true); }
  $('h2', sheet).focus({preventScroll: true});
};
const closeSheet = () => { if (!sheet) return; sheet.hidden = true; sheet = null; shade.remove(); main.inert = false; lock(false); cover(false); tabs.forEach(a => a.setAttribute('aria-expanded', false)); if (from && from.isConnected && !from.closest('[hidden]')) from.focus({preventScroll: true}); from = before = null; };

/* ---------- The case studies. The ladder's board turns over, and its case study is on the back. ---------- */
const spin = (el, a, z, easing, ms = 260) => { const far = innerWidth * 1.5 + 600, at = ([d, s]) => ({transform: `perspective(${far}px) rotateY(${d}deg) scale(${s})`}); return el.animate([at(a), at(z)], {duration: ms, easing, fill: 'forwards'}).finished.catch(() => {}); };
const front = () => opener && opener.closest('.board');
const openCase = name => {
  const next = cases.find(e => e.dataset.case === name); if (!next) return false;
  turning = turning.then(async () => {
    const fresh = !study, board = fresh && !calm && front(); if (study) study.hidden = true; study = next;
    if (board) await spin(board, [0, 1], [90, .94], 'cubic-bezier(.5,0,.95,.7)');
    study.hidden = false; box.hidden = false; box.setAttribute('aria-label', `Case study: ${$('h2', study).textContent}`); pages.scrollTop = 0;
    if (fresh) { main.inert = top.inert = true; lock(true); cover(true); }
    if (board) { await spin(box, [-90, .94], [0, 1], 'cubic-bezier(.1,.4,.35,1)', 300); board.getAnimations().forEach(a => a.cancel()); box.getAnimations().forEach(a => a.cancel()); }
    else if (fresh && !calm) box.animate([{transform: 'translateY(40px)', opacity: 0}, {transform: 'none', opacity: 1}], {duration: 220, easing: 'ease-out'});
    $('h2', study).focus({preventScroll: true});
  }); return true;
};
const closeCase = () => { turning = turning.then(async () => {
  if (!study) return; const board = !calm && front();
  if (board) await spin(box, [0, 1], [-90, .94], 'cubic-bezier(.5,0,.95,.7)');
  box.hidden = true; box.getAnimations().forEach(a => a.cancel()); study.hidden = true; study = null; main.inert = top.inert = false; lock(false);
  if (board) { await spin(board, [90, .94], [0, 1], 'cubic-bezier(.1,.4,.35,1)', 300); board.getAnimations().forEach(a => a.cancel()); }
  cover(false); if (opener && opener.isConnected && !opener.closest('[hidden]')) opener.focus({preventScroll: true}); opener = null;
}); };

/* ---------- One place decides what is open: the address ---------- */
const route = () => {
  const h = location.hash.slice(1);
  if (h.startsWith('case-')) { closeSheet(); if (openCase(h.slice(5))) return; }
  const list = sheets.some(e => e.dataset.sheet === h), next = () => list ? openSheet(h) : closeSheet(); if (!study) return next();
  closeCase(); turning = turning.then(next);
};
const address = name => { try { history.replaceState(null, '', `#${name}`); } catch { location.hash = name; } };
/* closing leaves the page where it was, and the address on the screen behind */
const close = () => {
  /* a panel opened from a case study goes back to it, to the same line */
  if (sheet && before) { const b = before; before = from = null; address(`case-${b.name}`); route(); turning = turning.then(() => { pages.scrollTop = b.top; }); return; }
  const y = scrollY, here = $$('main>section').find(s => { const r = s.getBoundingClientRect(); return r.top <= innerHeight / 2 && r.bottom > innerHeight / 2; }); address(here ? here.id : 'top'); route(); scrollTo({top: y, behavior: 'instant'});
};
addEventListener('hashchange', route);
document.addEventListener('click', e => {
  if (e.target.closest('[data-close],#case-back')) return close();
  const a = e.target.closest('a[href^="#"]'); if (!a) return;
  const name = a.hash.slice(1), isCase = name.startsWith('case-'), isSheet = sheets.some(s => s.dataset.sheet === name);
  if (isSheet && sheet && sheet.dataset.sheet === name) { e.preventDefault(); return close(); }
  if (isCase && !study) opener = a.closest('.sheet') ? null : a;
  if (isSheet) { from = a; before = study ? {name: study.dataset.case, top: pages.scrollTop} : null; }
  /* a link from a case study back to a screen: let go of the page first, then travel */
  if (!isCase && !isSheet && (study || sheet)) { e.preventDefault(); opener = null; address(name); route(); turning.then(() => { const t = document.getElementById(name); if (t) t.scrollIntoView({behavior: 'instant'}); }); }
});
addEventListener('keydown', e => { if (e.key === 'Escape' && (study || sheet)) close(); });
tabs.forEach(a => { a.setAttribute('role', 'button'); a.setAttribute('aria-expanded', false); a.addEventListener('keydown', e => { if (e.key === ' ') { e.preventDefault(); a.click(); } }); });
route();

/* ---------- The address. Some browsers have no mail app to open, so "Email me" copies it too. ---------- */
const ADDRESS = $('.mailto').textContent;
const copy = async b => { if (b.dataset.was) return; b.dataset.was = b.textContent; b.style.minWidth = `${b.offsetWidth}px`;
  try { await navigator.clipboard.writeText(ADDRESS); b.textContent = 'Address copied'; } catch { if (b.id === 'copy') { getSelection().selectAllChildren($('.mailto')); b.textContent = 'Selected, now copy it'; } }
  setTimeout(() => { b.textContent = b.dataset.was; delete b.dataset.was; }, 2400); };
document.addEventListener('click', e => { const b = e.target.closest('#copy,a.btn[href^="mailto:"]'); if (b) copy(b); });
}
