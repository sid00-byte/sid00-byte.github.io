/* The third screen shows Dispatch, the fulfillment simulator. It is a page of its own (dispatch.html), exactly as built.
   This file only gives it a window. On a wide screen it runs right here, inside the scroll.
   On a small one there is a picture first, and Play opens the simulator over the whole screen. */
{
const S = document.getElementById('inditex'), $ = s => S.querySelector(s), root = document.documentElement;
const stage = $('#d-stage'), box = $('#d-window'), game = $('#d-game'), play = $('#d-play'), wider = $('#d-full'), back = $('#d-back');
const HERE = matchMedia('(min-width:900px) and (min-height:560px) and (min-aspect-ratio:5/4)'), touch = matchMedia('(pointer:coarse)').matches, NAME = 'dispatch';
let near = false, open = false;

/* Always the same wide picture: the order on the left, the map in proportion, the timeline below, nothing to scroll.
   Phones and upright tablets get the simulator's own tall layout. These sums come from Dispatch's own page. */
const fit = () => {
  const w = box.clientWidth, h = box.clientHeight; if (!w || !h) return; const t = Math.min(1, (h - .615 * w) / 635);
  const phone = w < 640 && t > .75 && w / t <= 635, tablet = touch && w > 635 && w < 821 && h > 1094, short = w < 500 && !phone;
  const s = phone ? t : tablet ? 1 : short ? Math.min(1, Math.max(.83, h / 735)) : Math.min(1, w / 1280, h / (w > 1549 && h > 730 ? 740 : 640));
  const gw = Math.ceil(w / s), gh = Math.ceil(phone || tablet || short || h / s <= gw / 1.33 ? h / s : gw / 1.45);
  game.style.cssText = `width:${gw}px;height:${gh}px` + (gw > w || gh !== h ? `;transform:translateY(${Math.max(0, (h - gh * s) / 2)}px) scale(${s})` : '');
};
/* it weighs two megabytes, so it's fetched once, and only when somebody comes near it or presses Play */
const show = () => { const on = open || (HERE.matches && near); if (on && !game.getAttribute('src')) game.src = 'dispatch.html'; game.hidden = !(open || HERE.matches) || !game.getAttribute('src'); fit(); };
new IntersectionObserver(all => { near = near || all[all.length - 1].isIntersecting; show(); }, {rootMargin: '100% 0px'}).observe(S);
new ResizeObserver(fit).observe(box); HERE.addEventListener('change', show);

/* ---------- Over the whole screen. The address says so too, so the Back button closes it. ---------- */
const others = [...document.querySelectorAll('.top,main>:not(#inditex)')];
const set = on => {
  if (on === open) return; open = on; stage.classList.toggle('full', on); back.hidden = !on; others.forEach(e => { e.inert = on; }); root.style.overflow = on ? 'hidden' : '';
  dispatchEvent(new CustomEvent('sheet', {detail: on})); show();
  if (on) { game.focus(); return; }
  if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
  const r = S.getBoundingClientRect(); if (r.bottom < innerHeight / 2 || r.top > innerHeight / 2) S.scrollIntoView({behavior: 'instant'}); (HERE.matches ? wider : play).focus({preventScroll: true});
};
const leave = () => { if (!open) return; try { history.replaceState(null, '', '#inditex'); } catch { location.hash = 'inditex'; } set(false); };
const enter = () => { location.hash = NAME; set(true); if (stage.requestFullscreen) stage.requestFullscreen().catch(() => {}); };
[play, wider].forEach(b => b.addEventListener('click', enter)); back.addEventListener('click', leave);
const route = () => set(location.hash === `#${NAME}`); addEventListener('hashchange', route); route();
document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement) leave(); });

/* Escape closes it, also from inside the simulator, unless one of its own windows is open */
addEventListener('keydown', e => { if (e.key === 'Escape') leave(); });
game.addEventListener('load', () => { try { const d = game.contentDocument; d.addEventListener('keydown', e => { if (e.key === 'Escape' && !d.querySelector('dialog[open],[role=dialog]')) leave(); }, true); } catch {} if (open) game.focus(); });
}
