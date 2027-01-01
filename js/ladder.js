/* The RISC-V ladder. A line of code goes down it and turns into work for a five-stage processor. */
{
/* ---------- My five-stage simulator, moved from Python to JavaScript.
   The stages run back to front, like the original, so each one sees what the next one held a moment ago. ---------- */
const MATH = {add: (a, b) => a + b, sub: (a, b) => a - b, xor: (a, b) => a ^ b, or: (a, b) => a | b, and: (a, b) => a & b};
const TWO = {'0000000000': 'add', '0100000000': 'sub', '0000000100': 'xor', '0000000110': 'or', '0000000111': 'and'}, ONE = {'000': 'add', '100': 'xor', '110': 'or', '111': 'and'};
const num = b => parseInt(b, 2), signed = b => num(b) - (b[0] === '1' ? 2 ** b.length : 0), bits = (n, w = 32) => (n >>> 0).toString(2).padStart(32, '0').slice(32 - w);
/* code: one string of 32 ones and zeros per job. shelf: a DataView over the memory. Gives back what every worker did on every tick. */
const simulate = (code, shelf, limit = 6000) => {
  const pocket = new Int32Array(32), IF = {nop: false, pc: 0}, ID = {nop: true, wait: false}, EX = {nop: true}, MEM = {nop: true}, WB = {nop: true}, ticks = [];
  /* Where does a number come from? Newest first: the math just done, then what just came off the shelf, then the pocket. null means it isn't here yet. */
  let path = {};
  const find = r => {
    if (!r) return 0;
    if (!MEM.nop && MEM.on && MEM.to === r) { if (MEM.load) return null; path[r] = 'EX'; return MEM.value; }
    if (WB.on && WB.to === r) { path[r] = 'MEM'; return WB.value; }
    return pocket[r];
  };
  const decode = () => {
    const b = ID.code, kind = b.slice(25), f3 = b.slice(17, 20), to = num(b.slice(20, 25)); ID.wait = false;
    Object.assign(EX, {pc: ID.pc, job: '', a: 0, b: 0, put: 0, to: -1, on: false, load: false, store: false});
    if (kind === '1101111') { Object.assign(EX, {job: 'add', a: IF.pc - 4, b: 4, to, on: true}); IF.pc += signed(b[0] + b.slice(12, 20) + b[11] + b.slice(1, 11) + '0') - 4; ID.nop = true; return; }
    const a = find(num(b.slice(12, 17))), c = /^(0110011|0100011|1100011)$/.test(kind) ? find(num(b.slice(7, 12))) : 0;
    if (a === null || c === null) { EX.nop = ID.wait = true; return; }
    if (kind === '0110011') Object.assign(EX, {job: TWO[b.slice(0, 7) + f3], a, b: c, to, on: true});
    if (kind === '0010011') Object.assign(EX, {job: ONE[f3], a, b: signed(b.slice(0, 12)), to, on: true});
    if (kind === '0000011') Object.assign(EX, {job: 'add', a, b: signed(b.slice(0, 12)), to, on: true, load: true});
    if (kind === '0100011') Object.assign(EX, {job: 'add', a, b: signed(b.slice(0, 7) + b.slice(20, 25)), put: c, store: true});
    if (kind === '1100011') { EX.nop = true; if ((a === c) === (f3 === '000')) { IF.pc += signed(b[0] + b[24] + b.slice(1, 7) + b.slice(20, 24) + '0') - 4; ID.nop = true; } }
  };
  for (let done = false; !done && ticks.length < limit;) {
    done = IF.nop && ID.nop && EX.nop && MEM.nop && WB.nop; const did = {}; path = {};
    if (!WB.nop) { did.WB = {pc: WB.pc, to: WB.on ? WB.to : 0, value: WB.value}; if (WB.on && WB.to) pocket[WB.to] = WB.value; if (MEM.nop) WB.nop = true; } else if (!MEM.nop) WB.nop = false;
    if (!MEM.nop) {
      Object.assign(WB, {pc: MEM.pc, to: MEM.to, on: MEM.on}); if (MEM.store) shelf.setInt32(MEM.value, MEM.put); else WB.value = MEM.load ? shelf.getInt32(MEM.value) : MEM.value;
      did.MEM = {pc: MEM.pc, load: MEM.load, store: MEM.store, at: MEM.value, value: MEM.store ? MEM.put : WB.value}; if (EX.nop) MEM.nop = true;
    } else if (!EX.nop) MEM.nop = false;
    if (!EX.nop) { Object.assign(MEM, {pc: EX.pc, to: EX.to, on: EX.on, load: EX.load, store: EX.store, put: EX.put, value: MATH[EX.job](EX.a, EX.b) | 0, nop: false}); did.EX = {pc: EX.pc, job: EX.job, a: EX.a, b: EX.b, value: MEM.value}; if (ID.nop) EX.nop = true; } else if (!ID.nop) EX.nop = false;
    if (!ID.nop) { did.ID = {pc: ID.pc}; EX.nop = false; decode(); Object.assign(did.ID, {wait: ID.wait, path}); if (IF.nop) ID.nop = true; } else if (!IF.nop) ID.nop = false;
    if (!IF.nop && !ID.nop && !(EX.nop && ID.wait)) { const next = code[IF.pc / 4]; if (/^1+$/.test(next)) IF.nop = ID.nop = true; else { did.IF = {pc: IF.pc}; ID.code = next; ID.pc = IF.pc; IF.pc += 4; } }
    ticks.push({...did, pocket: [...pocket], shelf: [0, 4, 8].map(i => shelf.getInt32(i)), flags: [IF.nop, IF.pc, ID.nop, ID.wait, EX.nop, MEM.nop, WB.nop]});
  }
  return ticks;
};
/* ---------- The bottom floor. A NAND is four switches, and the whole sum is made of 416 of them. ---------- */
let gates = 0;
const nand = (a, b) => (gates++, a && b ? 0 : 1), xor = (a, b) => { const n = nand(a, b); return nand(nand(a, n), nand(b, n)); };
const column = (a, b, carry) => { const n = nand(a, b), h = nand(nand(a, n), nand(b, n)), m = nand(h, carry); return [nand(nand(h, m), nand(carry, m)), nand(n, m)]; };
const subtract = (a, b) => { gates = 0; const cols = []; let carry = 1; for (let i = 0; i < 32; i++) { const x = a >> i & 1, y = b >> i & 1, f = xor(y, 1), [s, next] = column(x, f, carry); cols.push({x, y, f, carry, s}); carry = next; } return cols; };

/* ---------- The board ---------- */
const root = document.getElementById('risc-v'), $ = (q, r = root) => r.querySelector(q), $$ = (q, r = root) => [...r.querySelectorAll(q)];
const WIDE = matchMedia('(min-aspect-ratio:7/5)'), SIDE = matchMedia('(min-aspect-ratio:7/5) and (max-height:520px)'), PHONE = matchMedia('(max-width:559px)');
const front = $('.front'), man = $('#l-man'), belt = $('#l-belt'), buyer = $('#l-buyer'), stall = $('#l-stall'), say = $('#l-say');
const CODE = ['00052583', '00452603', '40c585b3', '00b52423', 'ffffffff'].map(h => bits(parseInt(h, 16)));
const JOBS = [{c: 'cash', op: 'lw', word: 'cash', old: 'cash', text: 'lw a1, 0(a0)'}, {c: 'price', op: 'lw', word: 'price', old: 'price', text: 'lw a2, 4(a0)'}, {c: 'take', op: 'sub', word: 'take', old: '−', text: 'sub a1, a1, a2'}, {c: 'put', op: 'sw', word: 'put', old: 'change', text: 'sw a1, 8(a0)'}];
let cash = 5, price = 4, ticks = [], t = 0, rem = 10, seen = false, token = 0, playing = !calm, here = 'top';
const money = n => n < 0 ? `−$${-n}` : `$${n}`, minus = n => String(n).replace('-', '−');

/* the same buyer and the same stall as in the market upstairs */
buyer.innerHTML = Town.puppet(Town.LOOKS[1], Town.CARD.bill(cash)); stall.innerHTML = Town.stall(1, Town.LOOKS[8], '$' + price); man.innerHTML = Town.climber;

/* the pieces that are drawn from data */
$('#l-leds').innerHTML = JOBS.map((j, i) => `<p class="led ${j.c}">${[...CODE[i]].map(b => `<i${b === '1' ? ' class="on"' : ''}></i>`).join('')}</p>`).join('');
const WORKERS = [0, 2, 9, 4, 6].map(i => Town.LOOKS[i]);
const person = ([skin, shirt, hair, kind]) => { const [back, top] = Town.HAIR[kind](hair); return `<svg viewBox="-3 -20 130 280" preserveAspectRatio="xMidYMin slice" aria-hidden="true"><g ${Town.LINES}>${back}<path d="M14 270V78C14 36 34 10 62 10S110 36 110 78V270Z" fill="${Town.SKIN[skin]}"/><path d="M14 270V122C34 110 90 110 110 122V270Z" fill="${shirt}"/>${top}</g>${Town.FACE}</svg>`; };
const SPOTS = ['IF', 'ID', 'EX', 'MEM', 'WB'], folk = $$('.folk'), spots = $$('.spots li'); folk.forEach((e, i) => { e.innerHTML = person(WORKERS[i]); });
$('#l-trays').innerHTML = JOBS.map(j => `<i class="tray off above ${j.c}" style="--at:0"><b>${j.op}</b>${j.word}</i>`).join('') + '<i class="tray none off" style="--at:1">empty</i>';
$('#l-chart').insertAdjacentHTML('beforeend', `<thead><tr><th scope="col">Tick</th>${Array.from({length: 10}, (_, i) => `<th scope="col">${i + 1}</th>`).join('')}</tr></thead><tbody>${JOBS.map(j => `<tr class="${j.c}"><th scope="row">${j.word}</th>${'<td><i></i></td>'.repeat(10)}</tr>`).join('')}</tbody>`);
const trays = $$('.tray'), cells = $$('#l-chart tbody tr').map(r => $$('td i', r)), heads = $$('#l-chart thead th').slice(1), toks = JOBS.map(j => $(`.tok.${j.c}`)), cards = $$('.cards li'), leds = $$('.led');

/* ---------- Where things are, in pixels from the corner of the board ---------- */
const box = q => { const r = (typeof q === 'string' ? $(q) : q).getBoundingClientRect(), f = front.getBoundingClientRect(), x = f.left + front.clientLeft, y = f.top + front.clientTop; return {l: r.left - x, r: r.right - x, t: r.top - y, b: r.bottom - y, x: (r.left + r.right) / 2 - x, y: (r.top + r.bottom) / 2 - y}; };
const fit = () => { const [w, h] = SIDE.matches ? [84.4, 34] : WIDE.matches ? [128, 72] : [39, 72]; rem = PHONE.matches && !WIDE.matches ? root.clientWidth / w : Math.min(root.clientWidth / w, root.clientHeight / h); root.style.setProperty('--u', `${rem}px`); };

/* ---------- The pipes. Each one leaves the old form of an idea and ends on the new one. ---------- */
const net = $('#l-pipes'), NS = 'http://www.w3.org/2000/svg'; let pipes = {};
const curve = (p, r) => { let d = `M${p[0]}`; for (let i = 1; i < p.length - 1; i++) { const [a, b, c] = [p[i - 1], p[i], p[i + 1]], m = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.hypot(c[0] - b[0], c[1] - b[1]), k = Math.min(r, m / 2, n / 2); if (k < .5) continue; d += `L${b[0] - (b[0] - a[0]) / m * k} ${b[1] - (b[1] - a[1]) / m * k}Q${b} ${b[0] + (c[0] - b[0]) / n * k} ${b[1] + (c[1] - b[1]) / n * k}`; } return `${d}L${p[p.length - 1]}`; };
const draw = () => {
  const wide = WIDE.matches, side = SIDE.matches, w = rem * (side ? .32 : wide ? .55 : .46), gap = w + rem * (side ? .16 : .3), ink = rem * (side ? .28 : .44); pipes = {}; net.replaceChildren();
  const collar = ([x, y], [u, v]) => { const flat = Math.abs(u - x) > Math.abs(v - y), a = w * 2, b = w * 1.05; return `<rect x="${x - (flat ? b : a) / 2}" y="${y - (flat ? a : b) / 2}" width="${flat ? b : a}" height="${flat ? a : b}" rx="${w * .25}"/>`; };
  const add = (id, c, pts, fat = 1) => { const g = document.createElementNS(NS, 'g'), d = curve(pts, w * 1.9); g.innerHTML = `<path d="${d}" stroke="#1b1b3a" stroke-width="${w * fat + ink}"/><path d="${d}" stroke="${c === 'all' ? '#dfe5f3' : `var(--${c})`}" stroke-width="${w * fat}"/><g fill="#dfe5f3" stroke="#1b1b3a" stroke-width="${ink * .45}">${collar(pts[0], pts[1])}${collar(pts[pts.length - 1], pts[pts.length - 2])}</g>`; net.append(g); (pipes[id] = pipes[id] || []).push({el: $('path', g), c, w}); };
  const K = toks.map(box), C = cards.map(box), L = leds.map(box), term = box('.term'), panel = box('#l-leds'), code = box('#l-code'), cut = box('#l-cut'), line = box('#l-line'), metal = box('#l-metal'), fun = box('#l-funnel'), sum = box('.adder'), gate = box('#l-gate'), shaft = box('.hole'), math = box(spots[2]), desk = box(belt).b, ground = box('.soil.one').t;
  [0, 1].forEach(i => add('code', JOBS[i].c, [[K[i].x, ground + w * .55], [K[i].x, term.t]]));
  const order = [0, 1, 2, 3].sort((a, b) => (C[b].x - K[b].x) - (C[a].x - K[a].x));
  JOBS.forEach((j, i) => { const y = wide ? C[0].t - gap * (i + 1.15) : code.b + (cut.t - code.b) * (order.indexOf(i) + 1) / 5; add('cut', j.c, wide ? [[term.r, y], [C[i].x, y], [C[i].x, C[i].t]] : [[K[i].x, term.b], [K[i].x, y], [C[i].x, y], [C[i].x, C[i].t]]); });
  JOBS.forEach((j, i) => { const y = cut.b + (line.t - cut.b) * (i + 1) / 5, x = shaft.x + (i % 3 ? 0 : gap * 1.2); add('bits', j.c, wide ? [[C[i].x, C[i].b], [C[i].x, y], [x, y], [x, L[i].y], [panel.r, L[i].y]] : [[C[i].x, C[i].b], [C[i].x, panel.t]]); });
  { const x = wide ? panel.r - rem * (side ? 3 : 5) : panel.x, y = (box('#l-bits').b + box(wide ? '#l-sum' : '#l-line').t) / 2; add('line', 'all', [[x, panel.b], [x, y], [fun.x, y], [fun.x, fun.t]], 1.2); }
  [0, 1].forEach(i => { const x = (wide ? math.x : Math.min(math.x, sum.r - gap * 1.7)) + (i - .5) * gap * 1.2, y = line.b + (metal.t - line.b) * (i + 1) / 3; add('sum', JOBS[i].c, wide ? [[x, desk], [x, y], [sum.r, y]] : [[x, desk], [x, sum.t]]); });
  [0, 1].forEach(i => { const x = sum.r - rem * (side ? 1.4 : 2.4) - (1 - i) * gap * 1.2, y = Math.max(sum.b, gate.t) + gap * (2.3 - i * 1.2), r = box($$('.bit')[i ? 8 : 0]).y; add('metal', JOBS[i].c, wide ? [[x, sum.b], [x, y], [gate.l, y]] : [[sum.r, r], [gate.l, r]]); });
};
/* a lump travels down each pipe */
const send = id => { const list = pipes[id] || [], lumps = id === 'line' ? JOBS.map(j => ({...list[0], c: j.c})) : list; return Promise.all(lumps.map((p, i) => new Promise(done => {
  if (calm || !p.el) { land(id, i); return done(); }
  const len = p.el.getTotalLength(), dot = document.createElementNS(NS, 'circle'); dot.setAttribute('r', p.w * 1.02); dot.setAttribute('stroke', '#1b1b3a'); dot.setAttribute('stroke-width', p.w * .5); dot.style.fill = `var(--${p.c})`; dot.setAttribute('opacity', 0); p.el.nextSibling.after(dot);
  const t0 = performance.now() + i * (id === 'line' ? 260 : 150), ms = 420 + len / rem * 9, go = now => { const q = (now - t0) / ms; if (q >= 1 || !dot.isConnected) { dot.remove(); land(id, i); return done(); } if (q > 0) { const s = p.el.getPointAtLength(len * q); dot.setAttribute('cx', s.x); dot.setAttribute('cy', s.y); dot.setAttribute('opacity', 1); } requestAnimationFrame(go); }; requestAnimationFrame(go);
}))); };
/* and whatever is at the end shows the form it had one floor up, then turns into the new one */
const flash = (el, text) => { $$('.old', el).forEach(o => o.remove()); if (calm) return; const o = document.createElement('em'); o.className = 'old'; o.textContent = text; el.append(o); setTimeout(() => { o.classList.add('gone'); setTimeout(() => o.remove(), 320); }, 430); };
const land = (id, i) => {
  if (id === 'code') flash(toks[i], money(i ? price : cash));
  if (id === 'cut') flash(cards[i], JOBS[i].old);
  if (id === 'bits' && !calm) { flash(leds[i], JOBS[i].text); const li = $$('i', leds[i]), on = [...CODE[i]], t0 = performance.now() + 430, go = now => { const q = (now - t0) / 620; li.forEach((e, k) => e.classList.toggle('on', q > .25 + k / 44 ? on[k] === '1' : Math.random() > .5)); if (q < 1) requestAnimationFrame(go); else li.forEach((e, k) => e.classList.toggle('on', on[k] === '1')); }; requestAnimationFrame(go); }
  if (id === 'line') again($('#l-funnel'), 'pop');
};

/* ---------- 4: five workers and a clock ---------- */
/* which worker has job j on tick n? -1 is not yet, 5 is gone */
const spot = (j, n) => { const on = u => u > 0 ? SPOTS.findIndex(s => ticks[u - 1][s] && ticks[u - 1][s].pc === j * 4) : -1, k = on(n); if (k >= 0) return k; for (let u = n - 1; u > 0; u--) if (on(u) >= 0) return 5; return -1; };
const SAY = [
  () => 'Here come the four jobs.',
  () => 'The first job gets on the line.',
  () => 'One worker reads it. The next job is already here.',
  () => 'Three jobs at once. Nobody waits for the one in front.',
  () => 'Stuck! “Take” needs the price, so it waits one tick.',
  () => `The ${price} skips the pocket and goes straight to “take”.`,
  () => `${cash} − ${price} = ${minus(cash - price)}. The next job needs it, so it’s handed over.`,
  () => `Where does the ${minus(cash - price)} go? 8 places along the shelf.`,
  () => `The ${minus(cash - price)} goes on the shelf. ${cash > price ? 'That’s your change.' : cash < price ? `You’re $${price - cash} short.` : 'You’re even.'}`,
  () => 'The last job walks off the line.',
  () => 'Done. Ten ticks for four jobs.'
];
/* an answer handed straight from one worker to another */
let throwing = 0;
const toss = (from, to, value, c, still) => {
  const B = belt.getBoundingClientRect(), a = $('.up > :not([hidden])', spots[from]).getBoundingClientRect(), z = folk[to].getBoundingClientRect(), up = $('.up', spots[to]).getBoundingClientRect(), r = Math.min(up.height * .42, rem * 1.35), y = up.top - B.top + up.height * .44, x1 = a.left - B.left - r * .4, x2 = z.left + z.width / 2 - B.left, d = `M${x1} ${y}H${x2}`;
  $('#l-toss').innerHTML = `<path d="${d}" stroke="#1b1b3a" stroke-width="${r * .62}" stroke-linecap="round"/><path d="${d}" stroke="var(--${c})" stroke-width="${r * .24}" stroke-linecap="round" stroke-dasharray="${r * .05} ${r * .5}"/><g><circle r="${r}" fill="var(--${c})" stroke="#1b1b3a" stroke-width="${r * .2}"/><text text-anchor="middle" y="${r * .38}" fill="#1b1b3a" style="font:400 ${r * 1.12}px var(--big)">${minus(value)}</text></g>`;
  const ball = $('#l-toss g'), t0 = performance.now(); cancelAnimationFrame(throwing); const go = now => { const q = calm || still ? 1 : Math.min(1, Math.max(0, now - t0 - 240) / 520); ball.setAttribute('transform', `translate(${x1 + (x2 - x1) * (1 - (1 - q) ** 2)} ${y})`); if (q < 1) throwing = requestAnimationFrame(go); }; go(t0);
};
const show = (n, still) => {
  t = n; const now = n ? ticks[n - 1] : {}; belt.classList.toggle('still', !!still);
  JOBS.forEach((_, j) => { const k = spot(j, n), e = trays[j]; e.style.setProperty('--at', Math.max(0, k)); e.classList.toggle('off', k < 0 || k > 4); e.classList.toggle('above', k < 0); e.classList.toggle('stuck', !!(now.ID && now.ID.wait && now.ID.pc === j * 4)); });
  /* the hole that a wait leaves behind travels down the line like a job would */
  let hole = -1; for (let u = 1; u < n; u++) if (ticks[u - 1].ID && ticks[u - 1].ID.wait) hole = 1 + n - u; trays[4].style.setProperty('--at', hole < 0 ? 1 : hole); trays[4].classList.toggle('off', hole < 2 || hole > 4);
  folk.forEach((e, k) => { const job = now[SPOTS[k]]; e.classList.toggle('nap', !job); e.classList.toggle('sad', !!(job && job.wait)); });
  $('#l-ask').hidden = !(now.ID && now.ID.wait); const m = now.EX, f = $('#l-math'); f.hidden = !m; if (m) f.textContent = m.job === 'sub' ? `${m.a}−${m.b}=${minus(m.value)}` : `${WIDE.matches && !SIDE.matches ? 'place' : 'at'} ${m.value}`;
  const s = n ? now.shelf : [cash, price, 0], p = n ? now.pocket : [], done = n >= 8;
  $$('#l-shelf i').forEach((e, i) => { const full = i < 2 || done; e.textContent = full ? minus(s[i]) : ''; e.classList.toggle('full', full); e.classList.toggle('hot', !!(now.MEM && (now.MEM.load || now.MEM.store) && now.MEM.at === i * 4)); });
  $$('#l-pockets i').forEach((e, i) => { const full = n >= (i ? 6 : 5), hot = now.WB && now.WB.to === 11 + i; e.textContent = full ? minus(p[11 + i]) : ''; e.className = `${full ? 'full' : ''} ${i ? 'price' : n >= 8 ? 'put' : 'cash'} ${hot ? 'hot' : ''}`; });
  cells.forEach((row, j) => row.forEach((e, u) => { const k = u < n ? spot(j, u + 1) : -1, on = k >= 0 && k < 5, stuck = on && k === 1 && ticks[u].ID && ticks[u].ID.wait; e.className = on ? `on${stuck ? ' wait' : ''}` : ''; e.textContent = on ? 'FDXMW'[k] : ''; e.parentNode.classList.toggle('at', u === n - 1); })); heads.forEach((e, u) => e.classList.toggle('at', u === n - 1));
  const over = now.ID && !now.ID.wait && Object.entries(now.ID.path)[0]; if (over) toss(SPOTS.indexOf(over[1]), 1, over[1] === 'MEM' ? now.MEM.value : now.EX.value, over[1] === 'MEM' ? 'price' : 'put', still); else { cancelAnimationFrame(throwing); $('#l-toss').replaceChildren(); }
  say.textContent = SAY[n](); $('#l-tick').style.transform = `rotate(${n * 36}deg)`; $('#l-clock').setAttribute('aria-label', n < 10 ? `Tick the clock. Tick ${n} of 10.` : 'Start the line again');
  if (still) return;
  if (n === 1) note(cash); if (n === 6) down(); if (n === 7) climb('line'); if (n === 8) pay();
};

/* ---------- 5 and 6: the sum, digit by digit, and one gate out of the 416 ---------- */
const sum = () => { const cols = subtract(cash, price).slice(0, 8).reverse(), line = (long, short, key, c, extra = '') => `<span><span class="w">${long}</span><span class="s">${short}</span></span>${cols.map(k => `<i class="bit ${c} ${extra} ${k[key] ? 'on' : ''}" data-r="${key}">${k[key]}</i>`).join('')}`; $('#l-bitsum').innerHTML = `${line(money(cash), money(cash), 'x', 'cash')}${line(`${money(price)} flipped`, 'flip', 'f', 'price')}${line('carry', 'carry', 'carry', '', 'c')}<u></u>${line('answer', money(cash - price), 's', 'put')}`; };
let ripples = [];
const ripple = () => { ripples.forEach(clearTimeout); sum(); if (calm) return; const cols = subtract(cash, price).slice(0, 8).reverse(), f = $$('[data-r=f]'), slow = $$('[data-r=carry],[data-r=s]');
  f.forEach((e, i) => { e.textContent = cols[i].y; e.classList.toggle('on', !!cols[i].y); }); slow.forEach(e => e.classList.add('dim'));
  f.forEach((e, i) => ripples.push(setTimeout(() => { e.textContent = cols[i].f; e.classList.toggle('on', !!cols[i].f); again(e, 'pop'); }, 260))); slow.forEach((e, i) => ripples.push(setTimeout(() => { e.classList.remove('dim'); again(e, 'pop'); }, 520 + (7 - i % 8) * 105 + (i > 7 ? 60 : 0)))); };
let A = 1, B = 1;
const metal = () => {
  const g = box('#l-gate'), W = SIDE.matches ? 300 : Math.round(Math.max(300, Math.min(372, 186 * (g.r - g.l) / (g.b - g.t) || 0))), k = (W - 300) / 72, size = WIDE.matches ? 25 : 27 + 7 * k; $('#l-nand').setAttribute('viewBox', `0 0 ${W} 186`);
  const out = A && B ? 0 : 1, HOT = '#ffd93b', COLD = '#8f9bbf', o = out ? HOT : COLD, mid = A ? o : B ? COLD : '#fff';
  const wire = (d, c) => `<path class="wire" d="${d}" stroke="#1b1b3a" stroke-width="16"/><path class="wire" d="${d}" stroke="${c}" stroke-width="6.5"/>`;
  const lever = (x, y, on, who, flat) => { const [u, v] = flat ? [x + 44, y] : [x, y - 44]; return `<g class="lever"><g style="transform-origin:${x}px ${y}px;transform:rotate(${on ? 0 : flat ? -36 : 36}deg)"><path class="wire" d="M${x} ${y}L${u} ${v}" stroke="#1b1b3a" stroke-width="22"/><path class="wire" d="M${x} ${y}L${u} ${v}" stroke="var(--${who === 'A' ? 'cash' : 'price'})" stroke-width="12"/></g><circle cx="${u}" cy="${v}" r="6" fill="#1b1b3a"/><circle cx="${x}" cy="${y}" r="8" fill="#fff" stroke="#1b1b3a" stroke-width="5"/></g>`; };
  $('#l-nand').innerHTML = `${wire('M26 14H194M62 14V26M160 14V26', HOT)}${wire('M62 78V96H160V78M160 96H214M62 96H22V146H48', o)}${wire('M96 146H112', mid)}${wire('M160 146H190M190 132V160', COLD)}${lever(62, 72, !A, 'A')}${lever(160, 72, !B, 'B')}${lever(50, 146, A, 'A', 1)}${lever(114, 146, B, 'B', 1)}
    <text x="42" y="62" text-anchor="end">A</text><text x="140" y="62" text-anchor="end">B</text><text x="72" y="184" text-anchor="middle">A</text><text x="136" y="184" text-anchor="middle">B</text><text class="tag" x="208" y="${22 + 3 * k}" style="font-size:${size}px">power</text><text class="tag" x="${250 + 15 * k}" y="${157 + 4 * k}" text-anchor="middle" style="font-size:${size}px">gives ${out}</text>
    ${out ? '<circle cx="248" cy="88" r="48" fill="#ffd93b" opacity=".45"/>' : ''}<path d="M233 112H263V128H233Z" fill="#8f9bbf" stroke="#1b1b3a" stroke-width="5" stroke-linejoin="round"/><circle cx="248" cy="88" r="31" fill="${out ? '#ffe36b' : '#fff'}" stroke="#1b1b3a" stroke-width="6"/><path d="M235 93l8.500 -12l5 11l5 -11l8.500 12" fill="none" stroke="#1b1b3a" stroke-width="4.500" stroke-linecap="round" stroke-linejoin="round"/><rect data-f="A" width="105" height="186" fill="#0000"/><rect data-f="B" x="105" width="100" height="186" fill="#0000"/>`;
  $('#l-nand').setAttribute('aria-label', `Power, four switches and a lamp. A is ${+!!A} and B is ${+!!B}, so it gives ${out}.`);
  $$('.flips button').forEach(e => { const on = e.dataset.f === 'A' ? A : B; e.setAttribute('aria-pressed', !!on); $('span', e).textContent = `${e.dataset.f} is ${on ? 1 : 0}`; });
};
$('#l-metal').addEventListener('click', e => { const f = e.target.closest('[data-f]'); if (!f) return; if (f.dataset.f === 'A') A = +!A; else B = +!B; metal(); });

/* ---------- The story: down the ladder, through the line, and your change comes back up ---------- */
let flight = null;
const note = n => { if (flight) { flight.cancel(); flight = null; } $('.card text', buyer).textContent = money(n); };
let walking = 0;
const climb = (id, quick) => { here = id; const y = id === 'top' ? box('.hole').t - rem * (SIDE.matches ? .5 : 1) : box(`#l-${id}`).y; if (quick) man.style.transition = 'none'; man.style.top = `${y}px`; man.classList.toggle('hi', id === 'top'); $$('.room').forEach(r => r.classList.toggle('here', r.id === `l-${id}`)); if (quick) { void man.offsetWidth; man.style.transition = ''; return; } clearInterval(walking); if (!calm) { let k = 0; walking = setInterval(() => { man.classList.toggle('two'); if (++k > 6) clearInterval(walking); }, 135); } };
const down = () => { const me = token, off = () => me !== token || t !== 6; climb('sum'); send('sum').then(() => { if (off()) return; ripple(); setTimeout(() => { if (off()) return; if (WIDE.matches) climb('metal'); send('metal').then(() => { if (off()) return; first(); again($('#l-nand'), 'pop'); }); }, calm ? 0 : 1250); }); };
const pay = () => { const v = cash - price; if (calm) return note(v); const a = box('#l-shelf .put'), z = box(buyer), el = document.createElement('i'), at = (x, y, s) => ({transform: `translate(${x}px,${y}px) translate(-50%,-50%) scale(${s})`}); el.className = `fly${v < 0 ? ' owe' : ''}`; el.style.fontStyle = 'normal'; el.textContent = money(v); front.append(el);
  flight = el.animate([at(a.x, a.y, .4), {...at(a.x * .6 + z.x * .4, a.y * .55 + z.y * .45, 1.7), offset: .45}, at(z.x, z.y + (z.b - z.t) * .2, .75)], {duration: 1200, easing: 'ease-in-out'}); flight.finished.then(() => { flight = null; el.remove(); note(v); again(buyer, 'joy'); }, () => el.remove()); };
const HOLD = {4: 2300, 5: 1700, 6: 3600, 7: 1300, 8: 2200};
const label = () => { const b = $('#l-pause'); b.hidden = calm; b.setAttribute('aria-label', playing ? 'Pause' : 'Play'); b.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${playing ? 'M5 3h5v18H5ZM14 3h5v18h-5Z' : 'M5 2.500L21 12L5 21.500Z'}" fill="#1b1b3a"/></svg>`; say.setAttribute('aria-live', playing ? 'off' : 'polite'); };
const stop = () => { token++; playing = false; label(); };
const play = async () => {
  const me = ++token, off = () => me !== token; playing = true; label();
  for (;;) {
    note(cash); climb('top'); await wait(900); if (off()) return;
    for (const id of ['code', 'cut', 'bits']) { climb(id); await send(id); if (off()) return; await wait(900); if (off()) return; }
    climb('line'); show(0, true); await send('line'); if (off()) return;
    for (let n = 1; n <= 10; n++) { show(n); await wait(HOLD[n] || 1000); if (off()) return; }
    await wait(3200); if (off()) return;
  }
};
$('#l-clock').addEventListener('click', () => { stop(); climb('line'); show(t < 10 ? t + 1 : 1); });
$('#l-pause').addEventListener('click', () => { playing ? stop() : play(); });
document.addEventListener('visibilitychange', () => { if (!playing || !seen) return; if (document.hidden) token++; else play(); });
/* it only runs while somebody can see it */
const look = on => { if (on === seen) return; seen = on; if (!playing) return; if (seen) play(); else token++; };

/* the first digit of each number sets the switches */
const first = () => { const c0 = subtract(cash, price)[0]; A = c0.x; B = c0.f; metal(); };

/* everything that depends on the two numbers */
const set = () => {
  const v = cash - price, view = new DataView(new ArrayBuffer(12)); view.setInt32(0, cash); view.setInt32(4, price); ticks = simulate(CODE, view);
  $('#l-title').textContent = v > 0 ? `What it takes to give you $${v} back` : v ? `Why you’re $${-v} short` : 'Why we’re even'; note(cash); $('.price text', stall).textContent = money(price);
  buyer.setAttribute('aria-label', `You pay ${money(cash)}. Change it.`); stall.setAttribute('aria-label', `The lemonade costs ${money(price)}. Change it.`);
  first(); sum();
};
buyer.addEventListener('click', () => { cash = cash % 9 + 1; set(); show(t, true); if (playing && seen) play(); });
stall.addEventListener('click', () => { price = price % 9 + 1; set(); show(t, true); if (playing && seen) play(); });

const layout = () => { fit(); buyer.style.left = `${box(toks[0]).x}px`; stall.style.left = `${box(toks[1]).x}px`; draw(); metal(); climb(here, true); show(t, true); };
set(); t = 6; label(); layout();
let size = ''; new ResizeObserver(() => { const now = `${root.clientWidth}x${root.clientHeight}`; if (now !== size) { size = now; layout(); } }).observe(root);
document.fonts.ready.then(layout);
let inView = false, covered = false; watch(root, on => { inView = on; look(inView && !covered); });
addEventListener('sheet', e => { covered = e.detail; look(inView && !covered); });
}
