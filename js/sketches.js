/* The whiteboard sketches in the case studies: a hand draws a normal day in black, then what happens when it breaks, in red. */
{
/* ---------- One architecture for each case study. Every part has a place on a wide board and on a tall one, for phones. ----------
   part: [kind, label, wide [x, y, w, h], tall [x, y, w, h], tint]    arrow: [from, to, {c: ink, over, shift}]
   words: {s, c: ink, at: [wide [x, y, anchor], tall [x, y, anchor]], size}    cross: {x: part or [wide [x, y], tall [x, y]]} */
const BOARDS = {
  ai: {size: [[960, 500], [520, 640]],
    parts: {orders: ['box', 'Orders', [14, 186, 144, 92], [112, 12, 236, 70]], check: ['box', 'First|check', [206, 170, 146, 124], [112, 124, 236, 70]], ai: ['box', 'AI|suggests', [400, 170, 176, 124], [112, 236, 236, 70], 'blue'], rules: ['wall', 'Rules|decide', [624, 170, 150, 124], [112, 348, 236, 70], 'red'], ship: ['box', 'Order|ships', [818, 170, 132, 124], [112, 460, 236, 70], 'green'], person: ['person', 'A person', [655, 372, 230, 112], [390, 318, 122, 146], 'sun']},
    steps: ['orders', ['orders', 'check'], 'check', ['check', 'ship', {c: 'green', over: [62, 74]}], {s: 'easy ones', c: 'green', at: [[582, 52], 0], size: 32}, {s: 'easy|ones', c: 'green', at: [0, [36, 300]], size: 25}, 'ship', ['check', 'ai'], 'ai', ['ai', 'rules'], 'rules', ['rules', 'ship', {c: 'green'}], {s: 'yes', c: 'green', at: [[798, 152], [248, 448, 'start']], size: 30}, 'person', ['rules', 'person', {c: 'red', shift: [-35, 0]}], {s: 'no', c: 'red', at: [[718, 344, 'start'], [373, 360]], size: 28}],
    flow: [['orders', 'check'], ['check', 'ai'], ['ai', 'rules'], ['rules', 'ship']],
    brk: {steps: [{x: 'ai'}, ['check', 'person', {c: 'red', hook: 1}], {s: '3 failures in a row?|The AI sits down.', c: 'red', at: [[22, 440, 'start'], [260, 588]], size: 30}], flow: [['orders', 'check'], ['check', 'person']]}},
  data: {size: [[960, 446], [520, 724]],
    parts: {src: ['db', 'Busy|database', [18, 146, 200, 190], [152, 14, 210, 146]], look: ['box', 'What|changed?', [276, 180, 196, 126], [116, 212, 282, 74], 'blue'], j1: ['box', 'job', [540, 76, 124, 72], [14, 350, 134, 68], 'ink'], j2: ['box', 'job', [540, 207, 124, 72], [190, 350, 134, 68], 'ink'], j3: ['box', 'job', [540, 338, 124, 72], [366, 350, 134, 68], 'ink'], dst: ['db', 'Fresh|copy', [742, 146, 200, 190], [152, 484, 210, 146], 'green']},
    steps: ['src', ['src', 'look'], 'look', ['look', 'j1'], 'j1', ['look', 'j2'], 'j2', ['look', 'j3'], 'j3', {s: 'side by side', c: 'ink', at: [[602, 52], 0], size: 30}, ['j1', 'dst'], ['j2', 'dst'], ['j3', 'dst'], 'dst', {s: '80% fewer|writes', c: 'green', at: [[842, 66], 0], size: 30}, {s: '80% fewer writes', c: 'green', at: [0, [257, 682]], size: 30}],
    flow: [['src', 'look'], ['look', 'j2'], ['j2', 'dst']],
    brk: {steps: [{x: 'look'}, ['src', 'dst', {c: 'red', over: [500, 568], under: 1}], {s: 'all of it, every time', c: 'red', at: [[480, 522], 0], size: 32}, {s: 'all of it,|every time', c: 'red', at: [0, [440, 44]], size: 26}, {strike: [[766, 74, 152], [122, 672, 270]]}], flow: [['src', 'dst']], many: 1}},
  guests: {size: [[960, 520], [520, 786]],
    parts: {files: ['page', 'City|files', [14, 150, 132, 128], [165, 12, 190, 92]], todo: ['queue', '', [194, 176, 140, 76], [150, 152, 220, 62]], w1: ['box', 'Worker', [404, 68, 140, 72], [52, 284, 126, 64], 'blue'], w2: ['box', 'Worker', [404, 178, 140, 72], [190, 284, 126, 64], 'blue'], w3: ['box', 'Worker', [404, 288, 140, 72], [328, 284, 126, 64], 'blue'], fit: ['wall', 'Does it|all fit?', [610, 150, 140, 128], [96, 462, 328, 74]], out: ['page', '20|answers', [820, 150, 128, 128], [170, 598, 180, 104], 'green']},
    steps: ['files', ['files', 'todo'], 'todo', {s: 'biggest first', c: 'ink', at: [[264, 154], 0], size: 28}, {s: 'biggest|first', c: 'ink', at: [0, [136, 178, 'end']], size: 26}, ['todo', 'w1'], 'w1', ['todo', 'w2'], 'w2', ['todo', 'w3'], 'w3', {s: 'old reviews only|get counted', c: 'blue', at: [[580, 62, 'start'], 0], size: 29}, {s: 'old reviews|only get|counted', c: 'blue', at: [0, [150, 378, 'end']], size: 23}, ['w1', 'fit'], ['w2', 'fit'], ['w3', 'fit'], 'fit', ['fit', 'out', {c: 'green'}], 'out'],
    flow: [['files', 'todo'], ['todo', 'w2'], ['w2', 'fit'], ['fit', 'out']],
    brk: {steps: [{x: [[785, 214], [260, 567]]}, ['fit', 'todo', {c: 'red', over: [476, 545], under: 1}], {s: 'A review for an unknown home?|Do that city again.', c: 'red', at: [[480, 464], 0], size: 30}, {s: 'A review for an unknown home?|Do that city again.', c: 'red', at: [0, [260, 738]], size: 27}], flow: [['files', 'todo'], ['todo', 'w2'], ['w2', 'fit'], ['fit', 'todo']]}},
  live: {size: [[960, 530], [520, 650]],
    parts: {city: ['box', 'City|complaints', [12, 146, 220, 124], [14, 12, 240, 86]], count: ['box', 'Count', [286, 146, 154, 124], [14, 142, 240, 86], 'blue'], score: ['box', 'Score the|block', [494, 146, 200, 124], [14, 272, 240, 86]], list: ['box', 'Who needs|help first', [742, 146, 208, 124], [14, 402, 240, 86], 'green'], map: ['screen', 'Map', [774, 366, 148, 110], [64, 532, 140, 108]], save: ['page', 'Save|point', [294, 384, 138, 124], [388, 126, 122, 118], 'sun']},
    steps: ['city', ['city', 'count'], 'count', ['count', 'score'], 'score', ['score', 'list'], 'list', ['list', 'map'], 'map', {s: 'about 1 ms,|99 times in 100', c: 'blue', at: [[490, 62], [390, 372]], size: 30}, ['count', 'save', {shift: [-30, -20]}], {s: 'every 100', c: 'ink', at: [[312, 338, 'end'], [319, 132]], size: 25}, 'save'],
    flow: [['city', 'count'], ['count', 'score'], ['score', 'list'], ['list', 'map']],
    brk: {steps: [{x: 'count'}, ['save', 'count', {c: 'red', shift: [30, 20]}], {s: 'Start again|from here.', c: 'red', at: [[462, 436, 'start'], [414, 282]], size: 28}], flow: [['save', 'count'], ['count', 'score'], ['score', 'list'], ['list', 'map']]}},
  engine: {size: [[960, 480], [520, 716]],
    parts: {n1: ['box', 'Node', [12, 44, 132, 74], [14, 12, 150, 64]], n2: ['box', 'Node', [12, 146, 132, 74], [185, 12, 150, 64]], n3: ['box', 'Node', [12, 248, 132, 74], [356, 12, 150, 64]], line: ['queue', 'one line', [226, 146, 150, 76], [150, 146, 220, 62]], match: ['box', 'One|matcher', [462, 114, 180, 140], [20, 276, 240, 80], 'blue'], screen: ['screen', 'Window', [806, 34, 142, 112], [40, 440, 170, 116]], db: ['db', 'Trades', [806, 224, 142, 140], [320, 434, 160, 126], 'green'], old: ['page', 'Order', [494, 318, 116, 92], [18, 604, 116, 92]]},
    steps: ['n1', 'n2', 'n3', ['n1', 'line'], ['n2', 'line'], ['n3', 'line'], 'line', ['line', 'match'], 'match', {s: 'only one touches|the list', c: 'blue', at: [[552, 48], 0], size: 30}, {s: 'only one|touches the list', c: 'blue', at: [0, [394, 308]], size: 26}, ['match', 'screen'], 'screen', ['match', 'db'], 'db'],
    flow: [['n2', 'line'], ['line', 'match'], ['match', 'db']],
    brk: {steps: ['old', {x: 'old'}, {s: 'Canceled? Cross it out,|and skip it later.', c: 'red', at: [[474, 372, 'end'], [150, 640, 'start']], size: 29}], flow: [['n2', 'line'], ['line', 'match'], ['match', 'db']]}},
  device: {size: [[960, 420], [520, 700]],
    parts: {sensor: ['chip', 'Motion|sensor', [18, 146, 166, 124], [20, 30, 270, 74]], keep: ['box', 'Keep 3|seconds', [250, 146, 170, 124], [20, 162, 270, 74]], fft: ['box', 'How|fast?', [482, 146, 156, 124], [20, 294, 270, 74], 'blue'], kind: ['box', 'Which|kind?', [700, 146, 146, 124], [20, 426, 270, 74], 'green'], phone: ['phone', '', [884, 138, 66, 140], [117, 558, 76, 134]]},
    steps: ['sensor', ['sensor', 'keep'], {s: 'ding!', c: 'blue', at: [[217, 126], [176, 140, 'start']], size: 32}, 'keep', {s: '156 readings', c: 'ink', at: [[335, 312], [404, 208]], size: 28}, ['keep', 'fft'], 'fft', ['fft', 'kind'], 'kind', ['kind', 'phone'], 'phone', {s: 'Bluetooth', c: 'ink', at: [[868, 112], [212, 636, 'start']], size: 28}],
    flow: [['sensor', 'keep'], ['keep', 'fft'], ['fft', 'kind'], ['kind', 'phone']],
    brk: {steps: [{x: 'sensor'}, {s: '5 tries, no answer.|Blink, and stop.', c: 'red', at: [[20, 354, 'start'], 0], size: 32}, {s: '5 tries,|no answer.|Blink, stop.', c: 'red', at: [0, [404, 48]], size: 28}], flow: []}},
  papers: {size: [[960, 480], [520, 742]],
    parts: {doc: ['page', 'Your|papers', [12, 132, 132, 128], [20, 14, 160, 100]], find: ['box', 'Find the|right rules', [200, 136, 188, 120], [96, 168, 328, 76], 'blue'], law: ['db', 'The law', [214, 330, 160, 128], [330, 10, 170, 110]], ai: ['box', 'AI names|page and|line', [444, 130, 176, 132], [96, 292, 328, 76]], check: ['wall', 'Is it|there?', [676, 136, 126, 120], [96, 416, 328, 76]], report: ['page', 'Report', [848, 136, 104, 120], [186, 540, 148, 104], 'green']},
    steps: ['doc', ['doc', 'find'], 'find', 'law', ['law', 'find'], ['find', 'ai'], 'ai', ['ai', 'check'], 'check', ['check', 'report', {c: 'green'}], 'report', {s: 'a second program looks', c: 'red', at: [[739, 100], 0], size: 27}],
    flow: [['doc', 'find'], ['find', 'ai'], ['ai', 'check'], ['check', 'report']],
    brk: {steps: [{x: [[648, 196], [260, 392]]}, {s: 'No such line?|The report says so.', c: 'red', at: [[718, 344], [260, 690]], size: 30}], flow: [['doc', 'find'], ['find', 'ai'], ['ai', 'check'], ['check', 'report']]}},
  prices: {size: [[960, 470], [520, 760]],
    parts: {list: ['page', 'Russell|3000', [12, 142, 146, 128], [170, 12, 180, 92]], beat: ['box', 'Beat', [222, 56, 118, 70], [14, 158, 150, 64], 'green'], meet: ['box', 'Meet', [222, 172, 118, 70], [185, 158, 150, 64]], miss: ['box', 'Miss', [222, 288, 118, 70], [356, 158, 150, 64], 'red'], get: ['box', '64 downloads|at once', [416, 144, 226, 124], [70, 290, 380, 78], 'blue'], cmp: ['box', 'Take away|the market', [704, 144, 200, 124], [70, 424, 380, 74]], chart: ['screen', 'Chart', [746, 336, 116, 110], [186, 556, 148, 108]]},
    steps: ['list', ['list', 'beat'], 'beat', ['list', 'meet'], 'meet', ['list', 'miss'], 'miss', ['beat', 'get'], ['meet', 'get'], ['miss', 'get'], 'get', {s: 'my part', c: 'blue', at: [[529, 122], [286, 406, 'start']], size: 30}, ['get', 'cmp'], 'cmp', ['cmp', 'chart'], 'chart'],
    flow: [['list', 'meet'], ['meet', 'get'], ['get', 'cmp'], ['cmp', 'chart']],
    brk: {steps: [{x: [[378, 286], [392, 256]]}, {s: 'One fails? Write it down,|skip it, carry on.', c: 'red', at: [[540, 354], [260, 710]], size: 29}], flow: [['list', 'meet'], ['meet', 'get'], ['get', 'cmp'], ['cmp', 'chart']]}},
  tiles: {size: [[960, 470], [520, 660]],
    parts: {ai: ['box', 'AI guesses|a box size', [40, 160, 230, 124], [96, 40, 328, 80], 'blue'], check: ['box', 'Checker', [392, 160, 190, 124], [96, 226, 328, 76]], score: ['page', 'Score', [716, 160, 150, 124], [186, 414, 148, 104], 'sun']},
    steps: ['ai', ['ai', 'check'], 'check', {s: 'Does it fit?|Is the sum right?|What would it cost?', c: 'ink', at: [[602, 344, 'start'], 0], size: 26}, ['check', 'score'], 'score', ['score', 'ai', {over: [34, 24]}], {s: '8 tries', c: 'ink', at: [[470, 44], [158, 372]], size: 30}],
    flow: [['ai', 'check'], ['check', 'score'], ['score', 'ai']],
    brk: {steps: [['check', 'ai', {c: 'red', over: [420, 496], under: 1}], {s: 'Too big? Say why,|then try again.', c: 'red', at: [[318, 412], [260, 590]], size: 30}], flow: [['ai', 'check'], ['check', 'ai']]}},
  asking: {size: [[960, 430], [520, 748]],
    parts: {q: ['box', 'Plain|question', [12, 136, 150, 120], [96, 12, 328, 72]], ai: ['box', 'AI writes|a search', [214, 136, 164, 120], [96, 134, 328, 72], 'blue'], guard: ['wall', 'Read|only', [430, 136, 130, 120], [96, 256, 328, 72]], db: ['db', 'Numbers', [612, 126, 148, 140], [176, 378, 168, 116]], out: ['page', 'Plain|answer', [812, 134, 138, 124], [176, 544, 168, 100], 'green']},
    steps: ['q', ['q', 'ai'], 'ai', ['ai', 'guard'], 'guard', ['guard', 'db', {c: 'green'}], 'db', ['db', 'out'], 'out', {s: 'an AI explains it', c: 'ink', at: [[806, 100], 0], size: 27}],
    flow: [['q', 'ai'], ['ai', 'guard'], ['guard', 'db'], ['db', 'out']],
    brk: {steps: [{x: [[404, 196], [260, 230]]}, {s: '“Delete it”?|Turned away.', c: 'red', at: [[495, 326], [260, 692]], size: 32}], flow: [['q', 'ai']]}},
  notes: {size: [[960, 450], [520, 664]],
    parts: {ai: ['box', 'AI|helper', [12, 150, 136, 120], [96, 12, 328, 72], 'blue'], note: ['page', 'Signed|note', [214, 148, 146, 124], [180, 134, 160, 104], 'sun'], check: ['wall', 'Who|signed it?', [430, 150, 180, 120], [96, 292, 328, 74]], shop: ['box', 'The answer|it paid for', [708, 54, 220, 110], [20, 444, 270, 92], 'green'], bill: ['page', 'Shared|bill', [744, 254, 148, 118], [346, 440, 152, 106]]},
    steps: ['ai', ['ai', 'note'], 'note', ['note', 'check'], 'check', ['check', 'shop', {c: 'green'}], 'shop', ['check', 'bill'], 'bill'],
    flow: [['ai', 'note'], ['note', 'check'], ['check', 'shop']],
    brk: {steps: [{x: [[395, 210], [260, 266]]}, {s: 'Changed after signing?|Turned away.', c: 'red', at: [[500, 344], [260, 600]], size: 30}], flow: [['ai', 'note'], ['note', 'check']]}},
  races: {size: [[960, 440], [520, 766]],
    parts: {co: ['page', '150|companies', [12, 136, 176, 124], [160, 12, 200, 100]], wait: ['box', 'Wait|90 days', [240, 138, 142, 120], [96, 162, 328, 72]], race: ['box', 'Race in|its field', [434, 138, 160, 120], [96, 284, 328, 72], 'blue'], hold: ['box', 'Hold it|a year', [646, 138, 134, 120], [96, 406, 328, 72]], gap: ['page', 'Winners|or luck?', [812, 136, 140, 124], [170, 532, 180, 104], 'sun']},
    steps: ['co', ['co', 'wait'], 'wait', {s: 'so it can’t|see the future', c: 'ink', at: [[311, 80], 0], size: 27}, ['wait', 'race'], 'race', ['race', 'hold'], 'hold', ['hold', 'gap'], 'gap'],
    flow: [['co', 'wait'], ['wait', 'race'], ['race', 'hold'], ['hold', 'gap']],
    brk: {steps: [{x: 'race'}, {s: '435 of 770 races|had one runner', c: 'red', at: [[514, 330], [260, 700]], size: 32}], flow: [['co', 'wait'], ['wait', 'race'], ['race', 'hold'], ['hold', 'gap']]}},
  ghost: {size: [[960, 430], [520, 636]],
    parts: {feed: ['box', 'Live|train news', [12, 136, 190, 120], [96, 12, 328, 72]], cars: ['box', 'How full is|each car?', [262, 136, 210, 120], [96, 138, 328, 72]], cmp: ['box', 'Far emptier|than the rest?', [532, 136, 234, 120], [96, 264, 328, 88], 'blue'], out: ['phone', '', [846, 124, 74, 146], [222, 406, 76, 134]]},
    steps: ['feed', ['feed', 'cars'], 'cars', ['cars', 'cmp'], 'cmp', ['cmp', 'out'], 'out', {s: 'ghost car!', c: 'ink', at: [[882, 104], [316, 482, 'start']], size: 28}],
    flow: [['feed', 'cars'], ['cars', 'cmp'], ['cmp', 'out']],
    brk: {steps: [{x: [[806, 196], [260, 379]]}, {s: 'Midnight? They’re all empty,|so nobody is a ghost.', c: 'red', at: [[600, 332], [260, 580]], size: 29}], flow: [['feed', 'cars'], ['cars', 'cmp']]}},
  parcel: {size: [[960, 440], [520, 700]],
    parts: {phone: ['phone', '', [46, 118, 86, 164], [222, 12, 76, 134]], server: ['box', 'Server', [392, 140, 190, 120], [96, 262, 328, 84], 'blue'], self: ['wall', 'Check|myself first', [726, 140, 214, 120], [96, 468, 328, 74]]},
    steps: ['phone', ['phone', 'server', {shift: [-30, -44]}], {s: '“1 MB, please”', c: 'ink', at: [[262, 150], 0], size: 28}, {s: '“1 MB,|please”', c: 'ink', at: [0, [190, 196, 'end']], size: 28}, 'server', ['server', 'phone', {shift: [30, 44], c: 'blue'}], {s: 'exactly 1 MB', c: 'blue', at: [[262, 274], [324, 214, 'start']], size: 28}, 'self', ['self', 'server']],
    flow: [['phone', 'server'], ['server', 'phone']],
    brk: {steps: [{x: [[654, 200], [260, 410]]}, {s: 'One byte off?|It won’t even start.', c: 'red', at: [[833, 330], [260, 612]], size: 30}], flow: []}}
};

/* ---------- Marker strokes ---------- */
const PEN = {ink: '#22282e', blue: '#1c5bcb', red: '#d2322a', green: '#0a8246'}, TINT = {ink: '#eceff0', blue: '#d8e7ff', red: '#ffdcd6', green: '#d2f2de', sun: '#ffe98f'};
let seed = 7;
const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647, wob = a => (rnd() - .5) * 2 * a, f1 = n => +n.toFixed(1);
const P = (c, d, fill, w) => ({k: 'p', c, d, fill, w}), T = (c, s, x, y, size, a = 'middle') => ({k: 't', c, s, x, y, size, a});
const L = (x, y, X, Y, k = 2) => `M${f1(x + wob(k))} ${f1(y + wob(k))}Q${f1((x + X) / 2 + wob(k * 2))} ${f1((y + Y) / 2 + wob(k * 2))} ${f1(X + wob(k))} ${f1(Y + wob(k))}`;
const B = (x, y, w, h) => `M${f1(x + 12)} ${f1(y + wob(2))}L${f1(x + w - 12)} ${f1(y + wob(3))}Q${f1(x + w)} ${f1(y)} ${f1(x + w + wob(2))} ${f1(y + 12)}L${f1(x + w + wob(3))} ${f1(y + h - 12)}Q${f1(x + w)} ${f1(y + h)} ${f1(x + w - 12)} ${f1(y + h + wob(3))}L${f1(x + 12)} ${f1(y + h + wob(3))}Q${f1(x)} ${f1(y + h)} ${f1(x + wob(3))} ${f1(y + h - 12)}L${f1(x + wob(2))} ${f1(y + 12)}Q${f1(x)} ${f1(y)} ${f1(x + 12)} ${f1(y)}Z`;
let big = 34;
const words = (c, s, x, y, w, h, size = big) => { const l = s.split('|'), one = l.join(' '), fits = one.length * size * (h < 90 ? .44 : .55) < w - 16, ls = fits ? [one] : l; return ls.map((t, i) => T(c, t, x + w / 2, y + h / 2 + size * .34 + (i - (ls.length - 1) / 2) * size * 1.14, size)); };
/* Each kind of part, in the shapes people draw on real whiteboards. */
const PART = {
  box: (c, s, [x, y, w, h], t) => [P(c, B(x, y, w, h), TINT[t] || '#fff'), ...words(c, s, x, y, w, h)],
  wall: (c, s, [x, y, w, h], t) => [P('red', B(x, y, w, h), TINT[t], 9), ...words('red', s, x, y, w, h)],
  db: (c, s, [x, y, w, h], t) => { const e = Math.min(20, h * .13), m = x + w / 2; return [P(c, `M${x} ${y + e}C${x} ${y - e * .36} ${x + w} ${y - e * .36} ${x + w} ${y + e}V${y + h - e}C${x + w} ${y + h + e * .36} ${x} ${y + h + e * .36} ${x} ${y + h - e}Z`, TINT[t] || '#fff'), P(c, `M${x} ${y + e}C${x} ${y + e * 2.36} ${x + w} ${y + e * 2.36} ${x + w} ${y + e}`), ...words(c, s, x, y + e, w, h - e, w < 130 ? 28 : big)]; },
  queue: (c, s, [x, y, w, h]) => [P(c, B(x, y, w, h), '#fff'), P(c, [1, 2, 3].map(i => L(x + w * i / 4, y + 3, x + w * i / 4, y + h - 3, 1)).join('')), big > 32 ? T(c, s, x + w / 2, y + h + 34, 28) : T(c, s, x + w + 16, y + h / 2 + 10, 28, 'start')],
  page: (c, s, [x, y, w, h], t) => [P(c, `M${x} ${y}H${x + w - 28}L${x + w} ${y + 28}V${y + h}H${x}Z`, TINT[t] || '#fff'), P(c, `M${x + w - 28} ${y}V${y + 28}H${x + w}`), ...words(c, s, x, y + 6, w, h - 6)],
  screen: (c, s, [x, y, w, h]) => [P(c, B(x, y, w, h - 18), '#fff'), P(c, `M${x + w / 2 - 26} ${y + h}H${x + w / 2 + 26}M${x + w / 2} ${y + h - 16}V${y + h}`), ...words(c, s, x, y, w, h - 18, w < 130 ? 28 : big)],
  chip: (c, s, [x, y, w, h]) => [P(c, B(x, y, w, h), '#fff'), P(c, [.25, .5, .75].map(q => `M${f1(x + w * q)} ${y}v-13M${f1(x + w * q)} ${y + h}v13`).join('')), ...words(c, s, x, y, w, h)],
  phone: (c, s, [x, y, w, h]) => [P(c, B(x, y, w, h), '#fff'), P(c, `M${x + w * .36} ${y + 13}h${w * .28}`), P('green', `M${x + w * .28} ${y + h * .52}l${w * .16} ${w * .18}l${w * .3} -${w * .38}`, 0, 7)],
  person: (c, s, [x, y, w, h], t) => { const tall = h > w * .8, cx = tall ? x + w / 2 : x + 44, top = y + 4; return [P(c, `M${cx} ${top}a23 23 0 1 1 -.1 0Z`, '#fff'), P(c, `M${cx - 38} ${top + 100}C${cx - 38} ${top + 42} ${cx + 38} ${top + 42} ${cx + 38} ${top + 100}Z`, TINT[t]), P(c, `M${cx - 9} ${top + 28}q9 8 18 0`, 0, 4), tall ? T(c, s, cx, y + h - 3, 26) : T(c, s, x + 96, y + h / 2 + 18, 34, 'start')]; }
};
const arrowPath = (def, tall, a, b, o = {}) => {
  const A = def.parts[a][2 + tall], Z = def.parts[b][2 + tall], ca = [A[0] + A[2] / 2, A[1] + A[3] / 2], cz = [Z[0] + Z[2] / 2, Z[1] + Z[3] / 2], gap = 7, s = (o.shift || [0, 0])[tall];
  if (o.over) { const v = o.over[tall], r = o.under ? 1 : -1; if (tall) { const xa = ca[0] + r * (A[2] / 2 + gap), xz = cz[0] + r * (Z[2] / 2 + gap); return {d: `M${xa} ${ca[1]}C${v} ${ca[1]} ${v} ${cz[1]} ${xz} ${cz[1]}`, end: [xz, cz[1]], dir: [-r, 0]}; }
    const ya = ca[1] + r * (A[3] / 2 + gap), yz = cz[1] + r * (Z[3] / 2 + gap); return {d: `M${ca[0]} ${ya}C${ca[0]} ${v} ${cz[0]} ${v} ${cz[0]} ${yz}`, end: [cz[0], yz], dir: [0, -r]}; }
  if (o.hook) { if (tall) { const x = A[0] + A[2] + gap, y = Z[1] - gap; return {d: `M${x} ${ca[1]}Q${cz[0]} ${ca[1]} ${cz[0]} ${y}`, end: [cz[0], y], dir: [0, 1]}; } const y = A[1] + A[3] + gap, x = Z[0] - gap; return {d: `M${ca[0]} ${y}Q${ca[0]} ${cz[1]} ${x} ${cz[1]}`, end: [x, cz[1]], dir: [1, 0]}; }
  const dx = cz[0] - ca[0], dy = cz[1] - ca[1], side = Math.abs(dx) * (A[3] + Z[3]) > Math.abs(dy) * (A[2] + Z[2]); let p, q;
  if (side) { const r = Math.sign(dx), lo = Math.max(A[1], Z[1]) + 10, hi = Math.min(A[1] + A[3], Z[1] + Z[3]) - 10, lvl = lo <= hi; const y = lvl ? Math.max(lo, Math.min(hi, (ca[1] + cz[1]) / 2)) + s : 0; p = [ca[0] + r * (A[2] / 2 + gap), lvl ? y : ca[1]]; q = [cz[0] - r * (Z[2] / 2 + gap), lvl ? y : cz[1]]; }
  else { const r = Math.sign(dy), lo = Math.max(A[0], Z[0]) + 10, hi = Math.min(A[0] + A[2], Z[0] + Z[2]) - 10, lvl = lo <= hi; const x = lvl ? Math.max(lo, Math.min(hi, (ca[0] + cz[0]) / 2)) + s : 0; p = [lvl ? x : ca[0], ca[1] + r * (A[3] / 2 + gap)]; q = [lvl ? x : cz[0], cz[1] - r * (Z[3] / 2 + gap)]; }
  const m = [(p[0] + q[0]) / 2 + wob(3), (p[1] + q[1]) / 2 + wob(3)], n = Math.hypot(q[0] - m[0], q[1] - m[1]) || 1;
  return {d: `M${f1(p[0])} ${f1(p[1])}Q${f1(m[0])} ${f1(m[1])} ${f1(q[0])} ${f1(q[1])}`, end: q, dir: [(q[0] - m[0]) / n, (q[1] - m[1]) / n]};
};
const arrow = (c, {d, end: [X, Y], dir}) => { const a = Math.atan2(dir[1], dir[0]), h = s => `${f1(X - 17 * Math.cos(a + s))} ${f1(Y - 17 * Math.sin(a + s))}`; return [P(c, d, 0, 5.5), P(c, `M${h(-.55)}L${f1(X)} ${f1(Y)}L${h(.55)}`, 0, 5.5)]; };
const strokes = (def, tall, steps, paths) => steps.flatMap(s => {
  if (typeof s === 'string') { const [kind, label, w, t, tint] = def.parts[s], c = {green: 'green', blue: 'blue'}[tint] || 'ink'; const at = [w, t][tall]; return PART[kind](c, label, at, tint).map(k => ({...k, part: s, room: /queue|person/.test(kind) ? 0 : at[2] - 20})); }
  if (Array.isArray(s)) { const a = arrowPath(def, tall, ...s); paths[s[0] + s[1]] = a.d; return arrow((s[2] && s[2].c) || 'ink', a); }
  if (s.strike) { const [x, y, w] = s.strike[tall]; return [P('red', L(x, y + 8, x + w, y - 8), 0, 7)]; }
  if (s.x) { const q = typeof s.x === 'string' ? def.parts[s.x][2 + tall] : [s.x[tall][0] - 24, s.x[tall][1] - 24, 48, 48], [x, y, w, h] = q, m = typeof s.x === 'string' ? 10 : 0; return [P('red', L(x + m, y + m, x + w - m, y + h - m), 0, 9), P('red', L(x + w - m, y + m, x + m, y + h - m), 0, 9)]; }
  const at = s.at[tall]; return at ? s.s.split('|').map((t, i) => ({...T(s.c, t, at[0], at[1] + i * s.size * 1.2, s.size, at[2]), halo: 1})) : [];
});

/* ---------- The board: a hand draws the parts in the order the data moves, then small dots start to flow. ---------- */
const NS = 'http://www.w3.org/2000/svg';
const svgEl = (tag, attrs = {}, parent) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.append(e); return e; };
const HAND = `<path d="M118 34L196 -28L908 695L778 871Z" fill="#f04e2e" stroke="#22282e" stroke-width="5" stroke-linejoin="round"/><path d="M110 26L190 -40L214 -16L136 54Z" fill="#fff" stroke="#22282e" stroke-width="5" stroke-linejoin="round"/>
<g transform="rotate(31)"><path d="M0 0L-7 -17H7Z" class="tip"/><path d="M-11 -17H11V-40H-11Z" fill="#4a5056"/><rect x="-14" y="-205" width="28" height="168" rx="7" fill="#fff" stroke="#22282e" stroke-width="4.5"/><rect x="-14" y="-190" width="28" height="44" class="tip"/></g>
<path d="M34 -52C22 -74 34 -92 54 -92C60 -112 84 -118 98 -104C114 -116 136 -108 140 -92C160 -92 172 -74 166 -56C182 -38 176 -10 158 6L128 30C108 34 84 30 70 14C52 14 40 2 42 -14C30 -22 26 -40 34 -52Z" fill="#fff" stroke="#22282e" stroke-width="5" stroke-linejoin="round"/>
<path d="M42 -14C52 -20 66 -20 76 -12M34 -52C48 -58 68 -52 80 -40M54 -92C70 -92 90 -80 98 -64M98 -104C112 -98 122 -88 126 -76" fill="none" stroke="#22282e" stroke-width="4.5" stroke-linecap="round"/>`;
const sketch = (root, def, onState = () => {}) => {
  let tall = -1, items = [], paths = {}, state = 'blank', raf = 0, n = 0, t0 = 0, k = 1, broken = false;
  const dots = svgEl('g', {}, root), paper = svgEl('g', {}, root), pen = svgEl('g', {opacity: 0}, root); pen.innerHTML = HAND;
  const tips = [...pen.querySelectorAll('.tip')], pos = {x: 700, y: 560}, set = s => { state = s; onState(s, broken); };
  const css = it => `font:650 ${it.size}px var(--hand);fill:${PEN[it.c]};` + (it.halo ? 'paint-order:stroke;stroke:var(--board);stroke-width:7px;stroke-linejoin:round;' : '');
  /* words stay inside their box, and notes stay on the board */
  const fit = it => { const b = it.e.getBBox(), W = def.size[tall][0]; if (it.room > 40 && b.width > it.room) { it.size *= it.room / b.width; it.e.style.cssText = css(it); } const c = it.e.getBBox(), dx = Math.max(12 - c.x, 0) - Math.max(c.x + c.width - W + 12, 0); if (dx) { it.x += dx; it.e.setAttribute('x', it.x); } it.bb = it.e.getBBox(); };
  const shape = () => { tall = root.clientWidth < 500 ? 1 : 0; root.setAttribute('viewBox', `0 0 ${def.size[tall].join(' ')}`); };
  const add = (steps, from = 0) => {
    big = tall ? 32 : 34; let time = 0;
    items.push(...strokes(def, tall, steps, paths).map(s => { const it = {...s, at: time};
      if (s.k === 'p') { it.e = svgEl('path', {d: s.d, fill: s.fill || 'none', stroke: PEN[s.c], 'stroke-width': s.w || 5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round'}, paper); it.len = it.e.getTotalLength(); it.ms = Math.min(620, Math.max(90, it.len)); }
      else { it.e = svgEl('text', {x: s.x, y: s.y, 'text-anchor': s.a, style: css(s)}, paper); it.e.textContent = s.s; fit(it); it.ms = 42 * s.s.length + 50; }
      time += it.ms + 40; return it; }));
    k = Math.max(1, time / 6800); n = from;
  };
  const wipe = () => { cancelAnimationFrame(raf); items = []; paths = {}; seed = 7; broken = false; paper.replaceChildren(); dots.replaceChildren(); shape(); };
  const flow = () => {
    dots.replaceChildren(); const legs = broken ? def.brk.flow : def.flow; if (calm || !legs.length) return;
    const one = broken && def.brk.many ? 1.7 : .95, T0 = legs.length * one + .5, lots = broken && def.brk.many ? 9 : 2;
    legs.forEach((f, i) => { for (let j = 0; j < lots; j++) { const a = i * one / T0, b = (i * one + one * .66) / T0, c = svgEl('circle', {r: 8, fill: broken ? PEN.red : PEN.blue, opacity: 0}, dots), beg = (T0 * j / lots).toFixed(2) + 's'; svgEl('animateMotion', {path: paths[f[0] + f[1]], dur: T0 + 's', begin: beg, repeatCount: 9, calcMode: 'linear', keyPoints: '0;0;1;1', keyTimes: `0;${a.toFixed(3)};${b.toFixed(3)};1`}, c); svgEl('animate', {attributeName: 'opacity', dur: T0 + 's', begin: beg, repeatCount: 9, calcMode: 'discrete', values: a ? '0;1;0' : '1;0', keyTimes: a ? `0;${a.toFixed(3)};${b.toFixed(3)}` : `0;${b.toFixed(3)}`}, c); } });
    try { root.setCurrentTime(0); } catch {}
  };
  const finish = () => {
    cancelAnimationFrame(raf); items.forEach(it => { it.e.style.cssText = it.k === 't' ? css(it) : ''; }); n = items.length; pen.setAttribute('opacity', 0);
    if (broken) def.brk.steps.forEach(s => { if (typeof s.x === 'string') items.forEach(it => { if (it.part !== s.x) return; if (it.k === 't') { it.e.style.cssText = css({...it, halo: 1}); paper.append(it.e); } else it.e.style.opacity = .3; }); });
    set('done'); flow();
  };
  const frame = now => {
    const time = (now - t0) * k; let x = pos.x, y = pos.y;
    for (; n < items.length; n++) { const it = items[n], q = Math.min(1, (time - it.at) / it.ms); if (q < 0) break; it.e.style.visibility = '';
      if (it.k === 'p') { it.e.style.fillOpacity = q < 1 ? 0 : ''; it.e.style.strokeDasharray = q < 1 ? `${it.len * q} ${it.len + 20}` : ''; ({x, y} = it.e.getPointAtLength(it.len * q)); }
      else { it.e.style.clipPath = q < 1 ? `inset(-30% ${100 - q * 100}% -30% 0)` : ''; x = it.bb.x + it.bb.width * q; y = it.bb.y + it.bb.height * (.6 + .18 * Math.sin(time / 24)); }
      tips.forEach(e => { e.style.fill = PEN[it.c]; }); if (q < 1) break; }
    pos.x += (x - pos.x) * .62; pos.y += (y - pos.y) * .62; pen.setAttribute('transform', `translate(${f1(pos.x)} ${f1(pos.y)}) scale(${tall ? .78 : 1})`); pen.setAttribute('opacity', 1);
    if (n >= items.length) return finish(); raf = requestAnimationFrame(frame);
  };
  const go = from => { for (let i = from; i < items.length; i++) items[i].e.style.visibility = 'hidden'; dots.replaceChildren(); t0 = performance.now(); set('drawing'); raf = requestAnimationFrame(frame); };
  const api = {
    draw() { wipe(); add(def.steps); calm ? finish() : go(0); },
    show() { wipe(); add(def.steps); finish(); },
    skip() { finish(); },
    smash() { if (state === 'drawing') finish(); if (state === 'blank') api.show(); const from = items.length; broken = true; add(def.brk.steps, from); calm ? finish() : go(from); },
    get state() { return state; }, get broken() { return broken; }
  };
  shape();
  new ResizeObserver(() => { if (root.clientWidth && (root.clientWidth < 500 ? 1 : 0) !== tall) { const was = broken; if (state === 'blank') return shape(); api.show(); if (was) { api.smash(); finish(); } } }).observe(root);
  return api;
};

/* ---------- Every sketch draws itself the first time somebody opens its case study, once its handwriting has arrived ---------- */
const letters = () => Promise.race([document.fonts.load('650 34px "Shantell Sans"').catch(() => {}), new Promise(r => setTimeout(r, 1500))]);
document.querySelectorAll('.sketch').forEach(fig => {
  const svg = fig.querySelector('svg'), again = fig.querySelector('button'), red = 'red' in fig.dataset; let late = 0;
  const s = sketch(svg, BOARDS[fig.dataset.b], (state, broken) => { again.textContent = state === 'drawing' ? 'Skip the drawing' : 'Draw it again'; clearTimeout(late); if (state === 'done' && !broken && red) late = setTimeout(() => s.smash(), calm ? 0 : 1100); });
  const tap = () => { clearTimeout(late); if (s.state === 'drawing') { s.skip(); if (red && !s.broken) { clearTimeout(late); s.smash(); s.skip(); } } else s.draw(); };
  again.addEventListener('click', tap); svg.addEventListener('click', () => { if (s.state === 'drawing') tap(); });
  new IntersectionObserver(async ([e]) => { if (!e.isIntersecting || s.state !== 'blank') return; await letters(); if (s.state === 'blank' && svg.clientWidth) s.draw(); }, {threshold: .3}).observe(svg);
  new IntersectionObserver(([e]) => { e.isIntersecting ? svg.unpauseAnimations() : svg.pauseAnimations(); }).observe(svg);
});
}
