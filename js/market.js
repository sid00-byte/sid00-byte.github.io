/* The market game. A buyer has money, three people sell the same lemonade, and you find the cheapest.
   These are the engine's own rules: best price first, then whoever came first, and if nobody fits, wait. */
{
const {LINES, LOOKS, SID, CARD, SKIN, text, body, puppet, ticketNo, limb} = Town;
const M = document.getElementById('market'), $ = (s, r = M) => r.querySelector(s);
const rule = $('#m-rule'), say = $('#m-say'), more = $('#m-more'), java = $('#m-java'), how = $('#m-how'), line = $('#m-queue'), bench = $('#m-bench'), last = $('#m-last'), stalls = [...M.querySelectorAll('.stall')];

/* ---------- The scenery ---------- */
$('.heaven').innerHTML = `${Town.stars()}<div class="sunx"><div class="suny"><i class="sun"></i></div></div>${Town.skyline()}`;
/* the bench, for anybody nobody could serve yet */
const seat = (look, k) => look ? `<g class="sat" transform="translate(${k ? 124 : 24} 24) scale(.7)">${body(look, '', false)}</g>` : '';
bench.innerHTML = `<svg viewBox="0 0 230 200" aria-hidden="true"><g ${LINES}><path d="M34 96V194M196 96V194" stroke-width="9"/><rect x="8" y="74" width="214" height="52" rx="8" fill="#ffcf9e"/></g>${text('Wait here', 115, 111, 35)}<g class="seats"></g><g ${LINES}><rect x="4" y="144" width="222" height="19" rx="7" fill="#ffcf9e"/></g></svg>`;
{ const p = x => 8 + 34 * (1 - (((x % 240) - 120) / 120) ** 2); let s = '', d = 'M0 8'; for (let x = 0; x <= 720; x += 20) d += `L${x} ${p(x === 720 ? 0 : x).toFixed(1)}`; for (let x = 20; x < 720; x += 40) s += `<circle class="halo" cx="${x}" cy="${(p(x) + 8).toFixed(1)}" r="19"/><circle class="lamp" cx="${x}" cy="${(p(x) + 8).toFixed(1)}" r="7"/>`; $('.bulbs').innerHTML = `<path d="${d}" fill="none" stroke="${Town.INK}" stroke-width="3"/>${s}`; }
/* the crowd that runs past while the real engine works */
{ const all = [4, 1, 7, 3, 9, 5, 2, 8], art = `<svg xmlns="http://www.w3.org/2000/svg" width="1056" height="206" viewBox="0 0 1056 206"><style>.nah,.zz{display:none}.face path{fill:none;stroke:#1b1b3a;stroke-width:5;stroke-linecap:round}.face circle{fill:#1b1b3a}</style>${all.map((l, i) => `<g transform="translate(${4 + 132 * i} ${i % 2 ? 18 : 32})">${body(LOOKS[l], '', false)}</g>`).join('')}</svg>`;
  const crowd = $('.crowd'); crowd.style.setProperty('--tile', '1056px'); crowd.querySelectorAll('i').forEach(e => { e.style.backgroundImage = `url("data:image/svg+xml,${encodeURIComponent(art)}")`; }); }
/* one ticket, torn in two */
const LEFT = `<path d="M-14 0H150L162 16L142 32L162 48L142 64L162 80L142 96L162 112L150 128H-14Q-26 128 -26 116V78a14 14 0 0 0 0 -28V12Q-26 0 -14 0Z" fill="#ffd93b"/>${text('Sid &amp;', 68, 81, 49)}`;
const RIGHT = `<path d="M150 0H380Q392 0 392 12V50a14 14 0 0 0 0 28V116Q392 128 380 128H150L162 112L142 96L162 80L142 64L162 48L142 32L162 16L150 0Z" fill="#ffd93b"/>${text('your team', 268, 77, 37)}`;
last.innerHTML = `<svg viewBox="0 0 850 372" aria-hidden="true"><g class="home"><path class="beam" d="M92 62L-70 372H380Z"/><g ${LINES}><path d="M58 368V52Q58 34 76 34H92" fill="none" stroke-width="11"/><path d="M66 58L82 28H102L118 58Z" fill="#f0503c"/><path class="bulb" d="M76 58a16 14 0 0 0 32 0Z"/><path d="M122 226V368M316 226V368" stroke-width="10"/><rect x="100" y="200" width="238" height="56" rx="9" fill="#ffcf9e"/></g><g transform="translate(136 82) scale(1.22)"><g class="sidsit">${body(SID, '', false)}</g></g><g ${LINES}><rect x="94" y="298" width="250" height="22" rx="8" fill="#ffcf9e"/></g></g>
<g class="hold"><g class="pair"><g transform="translate(296 184)"><g ${LINES}>${LEFT}<circle cx="-22" cy="101" r="14" fill="${SKIN[2]}"/></g></g><g class="yours"><g transform="translate(296 184)"><g ${LINES}>${limb('M462 214L394 128', '#2d6bff', 64)}<path d="M364 74C394 62 430 84 434 116C438 146 414 164 388 160C364 156 348 134 348 112Z" fill="#fff"/>${RIGHT}<path d="M394 88C374 76 350 84 346 98C344 110 354 117 364 115L392 121Z" fill="#fff"/></g></g></g></g></g></svg>`;

/* ---------- The game ---------- */
const DAY = 20000, FAST = 5;
/* Orders after each second of a real 20-second run of the engine that is on GitHub (commit f775441, 31 December 2026):
   the middle of five runs on a 2-core cloud computer with Java 21, without the network, the window or the saving. */
const RUN = [0, 1717699, 3805481, 5769690, 7664261, 9327844, 11061711, 13049125, 15006664, 16945525, 18724915, 19706201, 21802182, 23442203, 25231598, 26674616, 28451296, 30142833, 31771661, 33177352, 35090170];
const roll = n => Math.floor(Math.random() * n), orders = n => `${n.toLocaleString('en-US')} order${n === 1 ? '' : 's'}`;
let mode = 'learn', step = 0, n = 0, top = 0, no = 3, turn = 0, was = -2, lock = 0, face = 0, timers = [], raf = 0, keys = false, nudge = 0, seen = false;
let shop = [{price: 7, no: 2, at: 0, look: LOOKS[3]}, {price: 4, no: 1, at: 0, look: LOOKS[8]}, {price: 6, no: 3, at: 0, look: LOOKS[6]}], people = [], sat = [];
addEventListener('keydown', () => { keys = true; }, true); addEventListener('pointerdown', () => { keys = false; }, true);
const later = (f, ms) => { const t = setTimeout(f, ms); timers.push(t); return t; }, stop = () => { timers.forEach(clearTimeout); timers = []; cancelAnimationFrame(raf); clearTimeout(nudge); };
const tell = (a, b) => { if (a !== null) rule.textContent = a; if (b !== null) say.textContent = b; };
/* what the visitor just did, by its name in Java */
const inJava = (words, code) => { java.hidden = !code; if (!code) return; java.innerHTML = `<span>${words}</span> <code>${code}</code>`; again(java, 'java'); };
/* nobody meets their own twin */
const newFace = () => { const here = [...shop, ...people, ...sat].filter(Boolean).map(x => x.look); do face = (face + 3) % LOOKS.length; while (here.includes(LOOKS[face])); return LOOKS[face]; };

/* the answer the engine would give: the stall to buy from, or -1 for the bench */
const best = () => { let b = -1; shop.forEach((s, i) => { if (s && s.price <= people[0].cash && (b < 0 || s.price < shop[b].price || (s.price === shop[b].price && s.no < shop[b].no))) b = i; }); return b; };

/* drawing */
const name = i => { const s = shop[i]; stalls[i].setAttribute('aria-label', s ? `Stall ${i + 1}: $${s.price}, ticket #${s.no}` : `Stall ${i + 1}: empty`); };
const paint = i => { const s = shop[i], svg = $('svg', stalls[i]); $('.who', svg).innerHTML = s ? `<g transform="translate(52 101) scale(.935)">${body(s.look, '', false)}</g>` : ''; $('.price', svg).innerHTML = s ? text('$' + s.price, 110, 306, 88) : ''; $('.num', svg).innerHTML = s ? ticketNo(s.no) : ''; name(i); };
const restock = (i, price) => { shop[i] = price ? {price, no: ++no, at: turn, look: newFace()} : null; name(i); stalls[i].classList.add('duck'); later(() => { paint(i); stalls[i].classList.remove('duck'); }, calm ? 0 : 140); };
const arrive = (cash, look = newFace()) => { const el = document.createElement('div'); el.className = 'buyer'; el.dataset.at = 3; el.innerHTML = puppet(look, CARD.bill(cash)); line.prepend(el); people.push({cash, look, el}); };
const place = () => { void line.getBoundingClientRect(); people.forEach((b, i) => { b.el.dataset.at = i; }); if (people[0]) bench.setAttribute('aria-label', `Wait here, on the bench. The next buyer has $${people[0].cash}.`); };
const cashFor = () => roll(100) < 18 ? 1 + roll(2) : 5 + roll(5);
const move = to => { const b = people.shift(), from = b.el.getBoundingClientRect(), t = to.getBoundingClientRect(); $('.card', b.el).innerHTML = CARD.cup(); b.el.style.setProperty('--dx', `${t.left + t.width / 2 - from.left - from.width / 2}px`); b.el.style.setProperty('--dy', `${t.top + t.height * .45 - from.top - from.height / 2}px`); b.el.classList.add('bye'); setTimeout(() => b.el.remove(), 420); return b; };
const seats = () => { $('.seats', bench).innerHTML = seat(sat[0] && sat[0].look, 0) + seat(sat[1] && sat[1].look, 1); };
const sit = () => { const b = move(bench); sat.push({cash: b.cash, look: b.look, at: turn}); if (sat.length > 2) sat.shift(); setTimeout(seats, calm ? 0 : 230); };

/* new prices during the day: never cheap enough for somebody already on the bench, and not always at the same stall */
const cheapest = () => Math.max(2, ...sat.map(b => b.cash + 1));
const price = i => { const lo = Math.min(...shop.filter((s, k) => s && k !== i).map(s => s.price)), r = roll(100); return Math.max(cheapest(), Math.min(9, r < 27 ? lo : r < (i === was ? 97 : 86) ? lo + 1 + roll(3) : lo - 1)); };
const refresh = i => { sat = sat.filter(b => turn - b.at < 4); const rest = [0, 1, 2].filter(k => k !== i).sort((a, b) => shop[a].at - shop[b].at || roll(2) - .5), old = rest[0]; if (Math.min(...rest.map(k => shop[k].price)) > 5 || turn - shop[old].at > 3) restock(old, Math.max(cheapest(), 3 + roll(3))); restock(i, price(i)); };

/* if somebody looks at it for a while without tapping, the right answer wiggles */
const hint = () => { clearTimeout(nudge); if (!seen || mode === 'run' || mode === 'wait') return; nudge = setTimeout(() => { if (mode !== 'learn' && mode !== 'ready') return; const b = best(); (b < 0 ? bench : stalls[b]).classList.add('hint'); }, step ? 6000 : 3200); };
const calmDown = () => { clearTimeout(nudge); [bench, ...stalls].forEach(e => e.classList.remove('hint')); };

/* three lessons, no clock */
const LESSONS = [
  () => { restock(1, 6); arrive(4 + roll(5)); place(); mode = 'wait'; inJava('Cheapest first? In my engine that’s a', 'PriorityQueue'); later(() => { tell('Same price? Whoever came first.', 'Two of them cost $6. The yellow tickets show who was here first.'); mode = 'learn'; hint(); }, 700); },
  () => { restock(2, 0); arrive(4 + roll(5)); place(); mode = 'wait'; inJava('First come, first served? That’s', 'thenComparing'); later(() => { tell('Nobody is cheap enough.', 'They only have $2. Let them wait on the bench.'); mode = 'learn'; hint(); }, 700); },
  () => { arrive(4 + roll(5)); place(); mode = 'wait'; inJava('The bench? A second', 'PriorityQueue'); later(() => { restock(2, 2); tell('Somebody cheaper came!', 'So the one who was waiting goes straight there. That’s the whole job.'); }, 800); later(() => { sat = []; seats(); stalls[2].classList.add('duck'); later(() => { restock(2, 4); }, 420); }, 2100); later(ready, 3500); }
];
const ready = () => { mode = 'ready'; tell('How many before sunset?', matchMedia('(hover:hover)').matches ? 'The day starts with your next tap. Keys 1 to 4 work too.' : 'The day starts with your next tap.'); hint(); refocus(); };

/* the day: 20 seconds of sun */
const sunrise = () => { n = 0; mode = 'run'; inJava(); M.classList.add('day'); later(() => M.classList.add('dim'), DAY * .775); later(sunset, DAY); say.textContent = 'Cheapest first. Same price? Lowest ticket. Nobody fits? The bench.'; };
const sunset = () => {
  mode = 'over'; const better = top && n > top; top = Math.max(top, n); M.classList.add('over', 'dim'); calmDown();
  tell(n ? `${orders(n)} before sunset` : 'The sun was quick today', n ? `${better ? 'That’s your best day yet. ' : ''}Now my engine gets the same 20 seconds.` : 'Have another go, or watch my engine do the same 20 seconds.'); buttons('<button class="btn" data-do="engine" type="button">Watch my engine</button><button class="btn line" data-do="again" type="button">Another go</button>');
};

const WHY = (k, b) => { const c = people[0].cash, s = shop[k]; if (k < 0) return 'Somebody is cheap enough. Look again.'; if (!s) return 'Nobody is there right now.'; if (s.price > c) return b < 0 ? `They only have $${c}. Nobody is cheap enough, so let them wait on the bench.` : `They only have $${c}.`; if (s.price > shop[b].price) return 'There’s a cheaper one.'; return `Same price, but #${shop[b].no} was here first.`; };
const tap = k => {
  const now = performance.now(); if (!/learn|ready|run/.test(mode) || now < lock) return; if (!M.classList.contains('on')) { M.classList.add('on'); tell('Cheapest first.', null); }
  const b = best(), el = k < 0 ? bench : stalls[k]; calmDown();
  if (k !== b) { again(el, 'oops'); say.textContent = WHY(k, b); hint(); return; }
  lock = now + 130; if (mode === 'ready') sunrise(); turn++; again(el, 'yay');
  if (k < 0) sit(); else move(stalls[k]);
  if (mode === 'learn') { say.textContent = k < 0 ? 'Yes, the bench.' : 'Yes, that one.'; LESSONS[step++](); refocus(); return; }
  n++; rule.textContent = orders(n); again(rule, 'pop'); if (k >= 0) refresh(k); was = k; arrive(cashFor()); place(); if (keys && document.activeElement === document.body) refocus();
};
stalls.forEach((e, i) => { const s = shop[i]; e.innerHTML = Town.stall(i, s.look, '$' + s.price, s.no); name(i); e.addEventListener('click', ev => { if (!ev.detail) keys = true; tap(i); }); });
bench.addEventListener('click', ev => { if (!ev.detail) keys = true; tap(-1); });
addEventListener('keydown', e => { if (seen && !e.repeat && !e.metaKey && !e.ctrlKey && !e.altKey && /^[1-4]$/.test(e.key)) tap(e.key === '4' ? -1 : e.key - 1); });

/* the engine's day: a replay of a real run, five times faster than it happened */
const engine = () => {
  stop(); mode = 'engine'; buttons(''); M.classList.remove('day', 'dim', 'over'); void M.offsetWidth; M.classList.add('fast'); say.textContent = 'This is a replay of a real run, shown 5 times faster.';
  const t0 = performance.now(), ms = calm ? 1 : DAY / FAST; later(() => M.classList.add('dim'), ms * .775); let flick = 0;
  const run = now => { const q = Math.min(1, Math.max(0, now - t0) / ms), s = q * 20, i = Math.min(19, Math.floor(s)); rule.textContent = orders(Math.round(RUN[i] + (RUN[i + 1] - RUN[i]) * (s - i)));
    if (!calm && now - flick > 130) { flick = now; stalls.forEach(e => { $('.price', e).innerHTML = text('$' + (1 + roll(9)), 110, 306, 88); }); }
    if (q < 1) { raf = requestAnimationFrame(run); return; } tell('35 million orders', `The same 20 seconds, on one small computer.${n ? ` You did ${n}.` : ''}`); M.classList.add('over'); later(explain, 3000); };
  raf = requestAnimationFrame(run);
};
/* night: the stalls close, and four signs say how it did that */
const explain = () => { mode = 'how'; M.classList.add('night'); how.hidden = false; say.textContent = 'How? One line, one worker, and four small ideas in Java.'; buttons('<button class="btn" data-do="last" type="button">One more thing</button><a class="btn line" href="#java">See all the Java</a><a class="btn line on-phones" href="#case-order-engine">Case study</a>'); };
/* one ticket is left */
const finale = () => { mode = 'last'; how.hidden = true; buttons(''); last.hidden = false; tell('Everyone found a match, except me.', 'I’m looking for a team, and you’re holding the other half of my ticket. Tap it.'); if (keys) last.focus({preventScroll: true}); };
last.addEventListener('click', () => { if (mode !== 'last') return; mode = 'done'; last.classList.add('snapped'); tell('Snap!', 'That fits. Now follow your change down the ladder, one screen below.'); later(() => buttons('<a class="btn" href="mailto:contactsameersiddharth@gmail.com">Email me</a><button class="btn line" data-do="again" type="button">Another go</button>'), calm ? 0 : 700); });

const buttons = html => { more.innerHTML = html; more.hidden = !html; if (html) inJava(); if (html && keys) $('.btn', more).focus({preventScroll: true}); };
const refocus = () => { const a = document.activeElement, b = people[0] && best(); if (keys && (!a || a === document.body || a === last || more.contains(a))) (b < 0 ? bench : stalls[Math.max(0, b)]).focus({preventScroll: true}); };
const restart = () => { stop(); calmDown(); M.classList.remove('day', 'fast', 'dim', 'over', 'night'); how.hidden = last.hidden = true; last.classList.remove('snapped'); buttons(''); line.replaceChildren(); people = []; sat = []; seats(); no = 0; turn = 0; was = -2; step = 3; [7, 4, 5].forEach((p, i) => { shop[i] = {price: p, no: ++no, at: 0, look: newFace()}; paint(i); stalls[i].classList.remove('duck'); }); [6, cashFor(), cashFor()].forEach(c => arrive(c)); place(); M.classList.add('on'); ready(); };
more.addEventListener('click', e => { const d = e.target.dataset.do; if (d === 'engine') engine(); if (d === 'last') finale(); if (d === 'again') restart(); });

/* the first morning */
[[5, 1], [8, 7], [2, 0]].forEach(([c, l]) => arrive(c, LOOKS[l])); line.classList.add('still'); place(); void line.offsetWidth; line.classList.remove('still');
let inView = false, covered = false; const look = () => { seen = inView && !covered; if (seen) hint(); else calmDown(); };
watch(M, on => { inView = on; look(); }, .6); addEventListener('sheet', e => { covered = e.detail; look(); });
}
