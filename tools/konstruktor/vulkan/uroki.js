const fs = require('fs'), P = require('path').join(__dirname, '../../../');
global.window = globalThis;
['game', 'replay'].forEach((f) => require(P + 'src/js/' + f + '.js'));
const Solver = require(P + 'src/js/solver.js');
const U = [
  ['Горячая тропа', { '&': 'глыбы' }, [
    '......ll......',
    '......ll......',
    '......ll......',
    '@.&.&.ll...A..',
    '......ll......',
    '...d..ll......',
    '......ll......',
    'T.....ll......']],
  ['Зубастый помощник', { 'ц': 'Зубастик' }, [
    '.@...........T',
    '..............',
    '..............',
    '...d..ц.......',
    'llllllllllllll',
    '..............',
    '.....fGf......',
    '.....f1f......',
    '.....fff......']],
  ['Меткий плевок', { 'ц': 'Зубастик', c: 'ящик' }, [
    'T.........HHHH',
    '..........H...',
    '..d.......U.A.',
    '.c.ц......H...',
    'llllllllllHHHH',
    '.........P....',
    '..............']],
  ['С лёгким паром', { 'Ь': 'гейзеры' }, [
    '......ll......',
    '...d.Ьll......',
    '......ll......',
    '@....Ьll......',
    '......ll......',
    '......ll......',
    '......lfGf....',
    '......lf1f....',
    '......lfff..T.']],
  ['Не дай догореть', { '&': 'глыба' }, [
    '@.........fff.',
    '......&...f1f.',
    '..........fGf.',
    '..d...........',
    'T.............',
    '.ґґґґґґґґґґґґЇ',
    '.ґ............',
    '.ґґґґґґґґґґґҐ.']],
  ['Перебить шнур', { x: 'динамит' }, [
    '@.x.........A.',
    '........lll...',
    '..d.....lll...',
    '........lll...',
    'T.............',
    '.ґґґґґґґґґґґґЇ',
    '.ґ............',
    '.ґґґґґґґґґґґҐ.']],
  ['Перед извержением', { '&': 'глыба', 'ц': 'Зубастик', 'Ь': 'гейзеры' }, [
    '.......ll.......',
    '...d..Ьll.....A.',
    '.......ll.......',
    '@..d..Ьll...T...',
    '.......llЬ......',
    '.......lґґґґґґґЇ',
    '...&..цlґ.......',
    '.......lґ..fff..',
    '.......lґ..G1f..',
    '.......lґ..fff..',
    '.......lґґґґґґҐ.']],
];
const rng = (a) => () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
function frame(m, seed) {
  const r = rng(seed), w = m[0].length + 6, h = m.length + 6, g = Array.from({ length: h }, () => Array(w).fill('H'));
  m.forEach((q, y) => [...q].forEach((c, x) => { g[y + 3][x + 3] = c; }));
  for (let k = 0; k < 16; k++) { let x = Math.floor(r() * w), y = Math.floor(r() * h); for (let i = 0; i < 4; i++) { let ok = x > 0 && y > 0 && x < w - 1 && y < h - 1; for (let b = -1; b <= 1 && ok; b++) for (let a = -1; a <= 1; a++) if (!'Hl'.includes(g[y + b][x + a]) || (y + b >= 3 && y + b < h - 3 && x + a >= 3 && x + a < w - 3)) ok = false; if (ok) g[y][x] = 'l'; if (r() < 0.5) x += r() < 0.5 ? 1 : -1; else y += r() < 0.5 ? 1 : -1; } }
  return g.map((q) => q.join(''));
}
const levels = U.map(([name, need, m], i) => { const map = frame(m, 40 + i); return { need, l: { id: 'vul-' + (21 + i), name, chapter: 'Вулкан', section: 'tutorial', ...(i < 6 ? { sandbox: true } : {}), map, ground: map.map((q) => '-'.repeat(q.length)) } }; });
module.exports = { levels, Solver, rng };
if (require.main === module) for (const { l, need } of levels.filter((q) => !process.argv[2] || process.argv.includes(q.l.id))) {
  const t = Date.now(), r = Solver.solve(l, { limit: 400000 }), s = r.solution || r.plan || r.path; console.log(l.id, l.name, r.ok, r.reason || '', (Date.now() - t) / 1000 + 'с', s || JSON.stringify(r).slice(0, 200), s ? Replay.run(l, s).won : '');
  for (const c in need) { const q = Solver.solve({ ...l, map: l.map.map((z) => z.split(c).join('.')) }, { limit: 500000 }); console.log('   без «' + need[c] + '»:', q.ok ? 'РЕШАЕТСЯ' : q.reason); }
}
