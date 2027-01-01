/* Everybody and everything that lives on this page. Shapes only: every screen draws with these. */
const Town = (() => {
  const INK = '#1b1b3a', SKIN = ['#ffd7b3', '#f3bb8b', '#cd8f60', '#94603f', '#6d452d'];
  const LINES = `stroke="${INK}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"`;
  const text = (s, x, y, size, c = INK, a = 'middle') => `<text x="${x}" y="${y}" text-anchor="${a}" fill="${c}" stroke="none" style="font:400 ${size}px var(--big)">${s}</text>`;

  const HAIR = {
    crop: c => ['', `<path d="M14 78C14 36 34 10 62 10S110 36 110 78C104 56 90 44 62 44S20 56 14 78Z" fill="${c}"/>`],
    buns: c => [`<circle cx="22" cy="22" r="17" fill="${c}"/><circle cx="102" cy="22" r="17" fill="${c}"/>`, HAIR.crop(c)[1]],
    curls: c => ['', `<path d="M16 74C2 66 4 44 18 40C16 22 34 12 44 16C50 0 76 0 82 14C96 10 110 24 106 40C120 44 122 66 108 74C102 56 86 48 62 48S22 56 16 74Z" fill="${c}"/>`],
    long: c => [`<path d="M2 150V76C2 28 28 2 62 2S122 28 122 76V150Q108 160 96 150V80H28V150Q16 160 2 150Z" fill="${c}"/>`, `<path d="M14 80C14 36 34 10 62 10S110 36 110 80C96 70 84 54 80 40C66 58 36 66 14 80Z" fill="${c}"/>`],
    bob: c => [`<path d="M2 108V74C2 28 28 2 62 2S122 28 122 74V108Q108 116 98 106V80H26V106Q16 116 2 108Z" fill="${c}"/>`, `<path d="M14 66C18 32 36 10 62 10S106 32 110 66C92 58 78 56 62 56S32 58 14 66Z" fill="${c}"/>`],
    cap: c => ['', `<path d="M13 62C13 30 36 7 62 7S111 30 111 62Z" fill="${c}"/><path d="M58 62H126Q124 75 106 75H58Z" fill="${c}"/>`],
    beanie: c => ['<circle cx="62" cy="2" r="11" fill="#fff"/>', `<path d="M14 56C14 26 36 8 62 8S110 26 110 56Z" fill="${c}"/><rect x="9" y="50" width="106" height="17" rx="8" fill="#fff"/>`],
    scarf: c => ['', `<path d="M6 124V76C6 30 32 3 62 3S118 30 118 76V124C104 138 94 128 92 110C100 62 86 40 62 40S24 62 32 110C30 128 20 138 6 124Z" fill="${c}"/>`],
    spikes: c => ['', `<path d="M14 74L2 46L19 37L16 10L42 12L62 -9L82 12L108 10L105 37L122 46L110 74C100 56 84 47 62 47S24 56 14 74Z" fill="${c}"/>`],
    granny: c => [`<circle cx="62" cy="2" r="17" fill="${c}"/>`, `${HAIR.crop(c)[1]}<g fill="none"><circle cx="46" cy="82" r="13"/><circle cx="78" cy="82" r="13"/><path d="M59 82h6"/></g>`],
    sid: c => ['', `<path d="M14 78C10 34 34 6 66 7C98 8 114 38 110 78C104 66 98 58 93 45C74 60 46 65 27 58C21 64 17 70 14 78Z" fill="${c}"/>`]
  };
  /* skin, shirt, hair colour, hair kind */
  const LOOKS = [[0, '#f0503c', '#8a4a1f', 'crop'], [2, '#2d6bff', '#241d33', 'buns'], [4, '#ffb21a', '#241d33', 'curls'], [1, '#8b54f0', '#e09a2c', 'long'], [3, '#0fa968', '#f0503c', 'cap'], [1, '#ff6aa8', '#4a2a1a', 'bob'], [0, '#18a9bb', '#d9d4e6', 'granny'], [2, '#f2702c', '#5a3bd6', 'scarf'], [3, '#4b46d9', '#ff6aa8', 'beanie'], [1, '#6fae2e', '#c4491f', 'spikes']];
  const SID = [2, '#f0503c', '#17142b', 'sid'];
  const FACE = '<g class="face"><circle cx="46" cy="83" r="5"/><circle cx="78" cy="83" r="5"/><path class="yes" d="M50 98q12 12 24 0"/><path class="nah" d="M52 104q10 -9 20 0"/><path class="zz" d="M40 84q6 5 12 0M72 84q6 5 12 0M57 101h10"/></g>';

  /* what somebody holds up: a note, then a lemonade */
  const CARD = {
    bill: n => `<rect x="11" y="114" width="102" height="58" rx="7" fill="#8ee6ac"/><rect x="19.5" y="122.5" width="85" height="41" rx="3" fill="none" stroke="#1b1b3a59" stroke-width="3"/>${text('$' + n, 62, 157, 40)}`,
    cup: () => '<path d="M66 116L74 96" stroke-width="6"/><path d="M38 112H86L79 174H45Z" fill="#fff"/><path d="M41 130H83L79 174H45Z" fill="#ffd93b"/><circle cx="40" cy="110" r="14" fill="#ffe97a"/><path d="M40 97V123M27 110H53" stroke-width="3"/>'
  };
  const body = (look, card = '', hands = true) => {
    const [s, shirt, hc, kind] = look, [back, front] = HAIR[kind](hc);
    return `<g ${LINES}>${back}<path d="M14 194V78C14 36 34 10 62 10S110 36 110 78V194Z" fill="${SKIN[s]}"/><path d="M14 194V122C34 110 90 110 110 122V194Z" fill="${shirt}"/>${front}</g>${FACE}<g class="card" ${LINES}>${card}${hands ? `<circle cx="14" cy="144" r="10" fill="${SKIN[s]}"/><circle cx="110" cy="144" r="10" fill="${SKIN[s]}"/>` : ''}</g>`;
  };
  const puppet = (look, card, hands) => `<svg viewBox="0 -14 124 204" aria-hidden="true">${body(look, card, hands)}</svg>`;

  /* a stall: striped awning, somebody behind the counter, a price you can read from across the street */
  const AWNING = ['#f0503c', '#2d6bff', '#8b54f0'], PALE = ['#ffd9d3', '#d3e0ff', '#e6dbff'];
  const awning = c => [0, 1, 2, 3, 4, 5].map(i => `<path d="M${2 + i * 36} 14H${38 + i * 36}V66a18 18 0 0 1 -36 0Z" fill="${i % 2 ? '#fff' : c}"/>`).join('') + '<path d="M2 14H218" stroke-width="9"/>';
  const ticketNo = no => { const w = no > 9 ? 78 : 62; return `<path d="M${-w} 0H0V12a7 7 0 0 0 0 14V38H${-w}V26a7 7 0 0 0 0 -14Z" fill="#ffd93b" stroke-width="4"/>${text('#' + no, -w / 2, 30, 30)}`; };
  const stall = (i, look, price, no) => `<svg viewBox="0 0 220 330" aria-hidden="true"><g ${LINES}><path d="M22 60H198V210H22Z" fill="${PALE[i]}" stroke="none"/><path d="M22 60V324M198 60V324" stroke-width="10"/><svg x="0" y="60" width="220" height="146" viewBox="0 60 220 146"><g class="who">${look ? `<g transform="translate(52 101) scale(.935)">${body(look, '', false)}</g>` : ''}</g></svg><path d="M13 214H207V326H13Z" fill="#fff"/><g class="price">${text(price, 110, 306, 88)}</g><rect x="4" y="203" width="212" height="17" rx="6" fill="#ffcf9e"/><g transform="translate(212 186) rotate(-5)"><g class="num">${no ? ticketNo(no) : ''}</g></g>${awning(AWNING[i])}</g></svg>`;

  /* Sid from head to toe. He waves, and on the ladder he wears a lamp. */
  const limb = (d, c, w = 23) => `<path d="${d}" stroke-width="${w}"/><path d="${d}" stroke="${c}" stroke-width="${w - 10}"/>`;
  const torso = `<g ${LINES}><path d="M14 194V78C14 36 34 10 62 10S110 36 110 78V194Z" fill="${SKIN[2]}"/><path d="M14 194V122C34 110 90 110 110 122V194Z" fill="${SID[1]}"/>${HAIR.sid(SID[2])[1]}</g>${FACE}`;
  const waving = `<svg viewBox="-14 -16 176 272" aria-hidden="true"><g stroke="${INK}" stroke-linejoin="round" stroke-linecap="round" fill="none">${limb('M42 186V240', '#2d6bff', 27)}${limb('M82 186V240', '#2d6bff', 27)}</g><path d="M22 250h34M70 250h34" stroke="${INK}" stroke-width="12" stroke-linecap="round"/>${torso}<g stroke="${INK}" stroke-linecap="round" fill="none">${limb('M20 146L4 176', SID[1])}<circle cx="2" cy="181" r="10" fill="${SKIN[2]}" stroke-width="5"/><g class="wave">${limb('M104 146L134 92', SID[1])}<circle cx="137" cy="84" r="12" fill="${SKIN[2]}" stroke-width="5"/></g></g></svg>`;
  const climber = `<svg viewBox="-6 -14 136 262"><g stroke="${INK}" stroke-linejoin="round" stroke-linecap="round" fill="none"><g class="a">${limb('M42 186V236M82 186V212', '#2d6bff', 27)}</g><g class="b">${limb('M42 186V212M82 186V236', '#2d6bff', 27)}</g></g>${torso}
    <path d="M13 60Q62 42 111 60" fill="none" stroke="${INK}" stroke-width="17"/><path d="M13 60Q62 42 111 60" fill="none" stroke="#2f9e8f" stroke-width="7"/><circle cx="62" cy="48" r="13" fill="#fff3b0" stroke="${INK}" stroke-width="5"/>
    <g stroke="${INK}" stroke-linecap="round" fill="none"><g class="a">${limb('M20 146L6 92', SID[1])}<circle cx="4" cy="86" r="10" fill="${SKIN[2]}" stroke-width="5"/></g><g class="a up">${limb('M104 146L118 134', SID[1])}<circle cx="120" cy="130" r="10" fill="${SKIN[2]}" stroke-width="5"/></g>
    <g class="b">${limb('M20 146L6 134M104 146L118 92', SID[1])}<circle cx="4" cy="130" r="10" fill="${SKIN[2]}" stroke-width="5"/><circle cx="120" cy="86" r="10" fill="${SKIN[2]}" stroke-width="5"/></g>
    <g class="wave">${limb('M104 146L126 92', SID[1])}<circle cx="128" cy="84" r="11" fill="${SKIN[2]}" stroke-width="5"/></g></g></svg>`;
  const face = `<svg viewBox="8 4 108 108" aria-hidden="true">${body(SID, '', false)}</svg>`;

  /* the city behind it all. Its windows come on at night. */
  const skyline = () => { let r = 11, x = -10, out = '', win = ''; const next = () => (r = r * 48271 % 2147483647) / 2147483647; next(); while (x < 1610) { const w = 58 + next() * 74, h = 70 + next() * 190 * (.45 + .55 * Math.sin((x + 200) / 330) ** 2); out += `<path d="M${x | 0} 300V${300 - h | 0}h${w | 0}V300Z"/>`; if (next() > .7) out += `<path d="M${x + w / 2 - 2 | 0} ${300 - h | 0}v-26h4v26Z"/>`; for (let a = x + 12; a < x + w - 14; a += 17) for (let c = 300 - h + 14; c < 286; c += 22) if (next() > .62) win += `<path d="M${a | 0} ${c | 0}h7v10h-7Z"/>`; x += w + (next() > .6 ? 10 : 0); } return `<svg class="city" viewBox="0 0 1600 300" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><g class="blocks">${out}</g><g class="wins">${win}</g></svg>`; };
  const stars = () => { let r = 5, s = ''; const next = () => (r = r * 48271 % 2147483647) / 2147483647; for (let i = 0; i < 54; i++) s += `<circle cx="${(next() * 1600).toFixed(0)}" cy="${(next() * 520).toFixed(0)}" r="${(1.2 + next() * 1.8).toFixed(1)}"/>`; return `<svg class="stars" viewBox="0 0 1600 700" preserveAspectRatio="xMidYMin slice" aria-hidden="true">${s}</svg>`; };

  return {INK, SKIN, LINES, LOOKS, SID, CARD, HAIR, FACE, text, body, puppet, stall, ticketNo, waving, climber, face, skyline, stars, limb};
})();

/* small helpers that every screen uses */
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const wait = ms => new Promise(r => setTimeout(r, ms));
/* play a class's animation again from the start */
const again = (el, cls) => { el.classList.remove(cls); void el.getBoundingClientRect(); el.classList.add(cls); };
/* call back whenever a screen comes into view or leaves it */
/* tells f when enough of a screen can be seen: a share of the screen itself, or of the window if that is smaller */
const watch = (el, f, share = .35) => { let was; new IntersectionObserver(all => { const e = all[all.length - 1], on = e.isIntersecting && e.intersectionRect.height >= share * Math.min(e.boundingClientRect.height, innerHeight); if (on !== was) f(was = on); }, {threshold: Array.from({length: 21}, (_, i) => i / 20)}).observe(el); };

/* the skylines are the same city, seen from every screen */
document.querySelectorAll('[data-city]').forEach(e => { e.innerHTML = (e.dataset.city === 'night' ? Town.stars() : '') + Town.skyline(); });
document.querySelectorAll('[data-sid]').forEach(e => { e.innerHTML = Town[e.dataset.sid]; });
