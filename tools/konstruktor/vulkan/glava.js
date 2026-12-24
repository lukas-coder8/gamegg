const P = require('path').join(__dirname, '../../../'); global.window = globalThis;
['game', 'replay'].forEach((f) => require(P + 'src/js/' + f + '.js'));
const Solver = require(P + 'src/js/solver.js');
const rng = (a) => () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const U = {
  ostrovki: { p: 0.12, put: '@1 T1 b1 b1 d1 d1 ц1', need: 'цb', map: [
    '1111111111111111', '111lll1111111111', '111lAl1111111111', '111ll.1111111111', '1111111111111111', '1111111111111111', 'llllllllllllllll', '22222..ll2222222', '222222lAl2222222', '2222222l22222222'] },
  gorka: { p: 0.16, put: '@1 T1 &1 &1 c1 d1 d1 P2 A2 A3', need: '&cP', map: [
    '1111111l22222222', '1111111l22222222', '1111111l22222222', '1111111l22222222', '1111111l22222222', '1111111l2222U222', '1111111lHHHHHHHH', '1111111lH3333333', '1111111lH3333333', '1111111lH3333333'].map((r, y) => (y === 5 ? '1111111l22222222' : y === 6 ? '1111111lHHHHUHHH' : r)) },
  porog: { p: 0.16, put: '@1 T1 &1 b1 d1 d1 A2 A3', need: '&b%', map: [
    '11111111H3333333', '11111111H3333333', '11111111H3333333', '11111111H3333333', '11111111HHH%HHHH', '11111111l2222222', '11111111l2222222', '11111111l2222222', '11111111l2222222', '11111111l2222222'] },
  plevok: { p: 0.17, put: '@1 T1 ц1 c1 d1 d1 P2 A2 A3', need: 'цcP', map: [
    '1111111l22222222', '1111111l22222222', '1111111l22222222', '1111111l22222222', '1111111HHHHHHHHH', '1111111U33333333', '1111111H33333333', '1111111H33333333', '1111111H33333333', '1111111H33333333'] },
  provod: { p: 0.15, put: '@1 T1 c1 d1 d1 Ь1 p2 A3 A3', need: 'Ьcp', map: [
    '3333333333333333', '3333333333333333', '3333333333333333', 'HHHHHCHHHHHHHHHH', '111111111ll22222', '111111111ll22222', '111111111ll22222', '111111111ll22222', '111111111ll22222', '111111111ll22222'] },
  dvazhdy: { p: 0.15, put: '@1 T1 ц1 &1 c1 d1 d1 P2 A2 A3', need: 'ц&c', map: [
    '1111111l22222222', '1111111l22222222', '1111111l22222222', '1111111l22222222', '1111111l22222222', '1111111HHHHHHUHH', '1111111ll3333333', '1111111ll3333333', '1111111ll3333333', '1111111ll3333333'] },
  estafeta: { p: 0.14, put: '@1 T1 ц1 ц2 d1 d1 b1 A3 A3', need: 'цb', map: [
    '11111l22222l3333', '11111l22222l3333', '11111l22222l3333', '11111l22222l3333', '11111l22222l3333', '11111l22222lHHH%', '11111l22222l3333', '11111l22222l3333', '11111l22222l3333', '11111l22222l3333'] },
  polet: { p: 0.17, put: '@1 T2 Ь1 Ь2 d1 d1 A2 A3', need: 'Ь', map: [
    '111111ll22222222', '111111ll22222222', '111111ll22222222', '111111ll22222222', '111111ll22222222', '111111llllllllll', '111111llllllllll', '111111ll33333333', '111111ll33333333', '111111ll33333333'] },
  pepel: { p: 0.1, put: '@1 T1 &1 &1 d1 d1 A2 A2', need: '&S', map: [
    '2222222222222222', '2222222222222222', '2222222222222222', 'SSSlSSSSHSSSlSSS', 'SSSSSSlSHSSSSSSS', 'SlSSSSSSHSlSSSSS', '1111111111111111', '1111111111111111', '1111111111111111', '1111111111111111'] },
  par: { p: 0.15, put: '@1 T1 Ь1 ц1 c1 d1 d1 P2 A2 A3', need: 'Ьцc', map: [
    '1111111ll2222222', '1111111ll2222222', '1111111ll2222222', '1111111ll2222222', '1111111ll2222222', '1111111HHHHHHHHH', '1111111lU3333333', '1111111lH3333333', '1111111lH3333333', '1111111lH3333333'] },
  toki: { p: 0.13, put: '@1 T1 &2 c1 c1 d1 d1 p1 )2 A3 A3', need: '&cp)', map: [
    '3333333333333333', '3333333333333333', '3333333333333333', 'llllllllll(lllll', '2222222222l22222', '2222222222222222', '2222222222222222', 'lllClllllllllll'+'l', '1111111111111111', '1111111111111111', '1111111111111111'] },
  shnur1: { p: 0.13, put: '@1 T1 &1 &1 d1 d1 A2 A2', need: '&', map: [
    '1111111l22222222', '1111111l22222222', '1111111l22222222', '1111111l22222222', '1111111l22222222', '1111111l22222222', '1111111l........', '.ґґґґґґl........', '.ґ..............', '.ґґґґґґґґґґґґґҐ.'].map((r, y) => (y === 7 ? '.ґґґґЇ.l........' : r)) },
  shnur2: { p: 0.12, put: '@1 T1 x1 ц1 d1 d1 A2 A2', need: 'xц', map: [
    '11111111l2222222', '11111111l2222222', '11111111l2222222', '11111111l2222222', '11111111l2222222', '11111111l2222222', '1111.....2222222'.replace('.....2', '....l2'), '1.ґґґґґґЇ.......', '..ґ.............', '..ґґґґґґґґґґґҐ..'] },
  shnur3: { p: 0.12, put: '@1 T2 Ь1 Ь1 Ь2 ц1 &1 d1 d1 A2 A2', need: 'Ьц&', map: [
    '1111111ll2222222', '1111111ll2222222', '1111111ll2222222', '1111111ll2222222', '1111111ll2222222', '1111111l........', '1111111l.ґґґґґЇ.', '1111111l.ґ......', '1111111l.ґ......', '1111111l.ґґґґґґҐ'] },
};
function frame(m, seed) {
  const r = rng(seed), w = m[0].length + 4, h = m.length + 4, g = Array.from({ length: h }, () => Array(w).fill('H'));
  m.forEach((q, y) => [...q].forEach((c, x) => { g[y + 2][x + 2] = c; }));
  for (let k = 0; k < 26; k++) { let x = Math.floor(r() * w), y = Math.floor(r() * h); for (let i = 0; i < 3; i++) { if ((x === 0 || y === 0 || x === w - 1 || y === h - 1) && g[y][x] === 'H') g[y][x] = 'l'; const d = r() < 0.5 ? 1 : -1; if (y === 0 || y === h - 1) x = Math.max(0, Math.min(w - 1, x + d)); else if (x === 0 || x === w - 1) y = Math.max(0, Math.min(h - 1, y + d)); } if (r() < 0.55) k++; }
  return g.map((q) => q.join(''));
}
function build(k, seed) {
  const u = U[k], r = rng(seed * 6151 + k.length * 17), g = u.map.map((q) => [...q]), W = g[0].length, cells = {};
  if (g.some((q) => q.length !== W)) throw Error(k + g.map((q) => q.length));
  g.forEach((q, y) => q.forEach((c, x) => { if (/[1-3]/.test(c)) (cells[c] = cells[c] || []).push([x, y]); }));
  const cage = [];
  for (const [o, z] of u.put.split(' ')) {
    let c, t = 0; const wet = (x, y) => [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => (g[y + b] || [])[x + a] === 'l');
    do { c = cells[z][Math.floor(r() * cells[z].length)]; t++; } while (t < 400 && (!/[1-3]/.test(g[c[1]][c[0]]) || (o === 'Ь' && !wet(...c)) || ('c&dbц'.includes(o) && (c[0] === 0 || c[1] === 0 || c[0] === W - 1 || c[1] === g.length - 1)) || (o === 'A' && cage.some(([a, b]) => Math.abs(a - c[0]) + Math.abs(b - c[1]) < 5))));
    if (t >= 400) return null; g[c[1]][c[0]] = o; if (o === 'A') cage.push(c);
  }
  for (let y = 0; y < g.length; y++) for (let x = 0; x < W; x++) if (/[1-3]/.test(g[y][x])) { const nb = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, b]) => (g[y + b] || [])[x + a]); g[y][x] = !nb.some((c) => c && 'ЬUTC(PpA@)%'.includes(c)) && r() < u.p ? (r() < 0.6 ? 'Y' : '*') : '.'; }
  const map = frame(g.map((q) => q.join('')), seed);
  return { id: 'vul-x', name: k, chapter: 'Вулкан', map, ground: map.map((q) => '-'.repeat(q.length)) };
}
const D = { U: 'up', D: 'down', L: 'left', R: 'right' };
function lines(l, plan) { const s = Game.createState(l); let last = '', n = 0, pu = 0; for (const c of plan.match(/~\d+|./g)) { if (D[c]) { const b = s.objects.map((o) => [o.id, o.x, o.y]); Game.tryMove(s, D[c]); const m = b.find(([i, x, y]) => { const o = s.objects.find((q) => q.id === i); return o && (o.x !== x || o.y !== y); }); if (m) { pu++; if (m[0] + c !== last) { n++; last = m[0] + c; } } } else if (c === 'c') Game.place(s); else if (c === '*') Game.remote(s); else if (c === 'f') { Game.gift(s); n++; last = ''; } for (let i = 0; i < 3; i++) Game.resolve(s); } return [n, pu]; }
const solve = (l, limit) => { const r = Solver.solve(l, { limit }); r.plan = r.solution || r.plan || r.path; if (r.ok && !Replay.run(l, r.plan).won) r.ok = false; return r; };
const without = (l, c) => ({ ...l, map: l.map.map((q) => q.split(c).join(c === '%' ? 'H' : '.')) });
module.exports = { U, build, solve, without, lines, rng, D };
if (require.main === module) {
  const fs = require('fs'), [, , k, sec, lim, from] = process.argv, end = Date.now() + sec * 1000; let n = 0, ok = 0, best = null; const list = [];
  for (let seed = +(from || 1); Date.now() < end; seed++) {
    const l = build(k, seed); if (!l) continue; n++; const r = solve(l, +lim); if (!r.ok) continue; ok++; const [a, b] = lines(l, r.plan); if (best && a <= best.a) continue;
    let soft = ''; let bad = false; for (const c of U[k].need) { const q = solve(without(l, c), +lim); if (q.ok) { bad = true; break; } if (/много/.test(q.reason || '')) soft += c; } if (bad) continue;
    best = { a, b, seed, plan: r.plan, soft, l }; fs.writeFileSync('/tmp/gl-' + k + '.json', JSON.stringify(best));
  }
  console.log(k, 'карт', n, 'решаемых', ok, best ? `лучшая: зерно ${best.seed}, линий ${best.a}, толчков ${best.b}${best.soft ? ', не доказано без ' + best.soft : ''}` : 'НЕТ');
}
