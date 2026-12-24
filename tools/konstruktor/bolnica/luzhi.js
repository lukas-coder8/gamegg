const { P } = require('../ostrov/obshee.js'), { plan } = require('../ostrov/ruka.js'), fs = require('fs'), { execFileSync } = require('child_process');
const W = 28, H = 19, g = Array.from({ length: H }, () => Array(W).fill('/')), D = 'UDLR';
const way = [[0, 24, 31], [1, 24, 47], [2, 40, 60], [5, 4, 32], [4, 39, 48], [3, 55, 33]], steps = []; let fr = 1, seed = 7; const rnd = (n) => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return Math.floor(seed / 65536) % n; };
[[9, 4], [18, 6], [23, 9], [18, 14], [9, 16]].forEach(([x, y]) => { g[y][x] = '.'; });
for (const [i, a, b] of way) {
  const f = __dirname + '/luzhi-karty/' + i + '.txt', r = fs.readFileSync(f, 'utf8').trim().split('\n'), ox = 1 + (i % 3) * 9, oy = 1 + Math.floor(i / 3) * 9;
  for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { const c = r[y + 1][x]; g[oy + y][ox + x] = c === 'A' ? String(fr++) : c === '/' && x && y && x < 7 && y < 7 ? 'Y*'[rnd(2)] : c; }
  for (const s of r.slice(9)) { const [p, d] = s.split(' ').map(Number); if (d === 1) g[oy - 1][ox + p % 8] = 'П'; else g[oy + (p >> 3)][ox - 1] = 'П'; }
  const o = execFileSync(process.env.LUZHI || '/tmp/luzhi', [f, a, b, 'x']).toString().trim().split(' ').map(Number); if (o[0] < 0) throw Error('нет решения ' + i);
  for (const t of o.slice(1)) steps.push([ox + ((t >> 2) & 7), oy + (t >> 5), D[t & 3]]);
  steps.push([ox + b % 8, oy + (b >> 3), '']);
}
g[4][1] = '@'; steps.push([...steps.pop().slice(0, 2), '!']);
const map0 = g.map((r) => r.join(''));
const l = { id: 'gla-15', name: 'Лужа на луже', chapter: 'Больница', look: 'Остров', ground: map0.map((r) => ','.repeat(W)), map: map0 };
l.solution = plan(l, steps);
const s = Game.createState(l), walked = new Set(); 
for (let i = 0; i < 400 && walked.size < 16; i++) { const x = 1 + rnd(26), y = 1 + rnd(17); if (g[y][x] === '.' && ![[9, 4], [18, 6], [23, 9], [18, 14], [9, 16]].some(([a, b]) => a === x && b === y)) { g[y][x] = walked.size % 4 === 3 ? 'o' : '$'; walked.add(x + ',' + y); } }
l.map = g.map((r) => r.join('')); l.status = 'verified';
const R = Replay.run(l, l.solution); console.log(l.map.join('\n')); console.log(R.won, l.solution.length, 'луж', map0.join('').split('W').length - 1, 'брёвен', map0.join('').split('L').length - 1);
if (!R.won) process.exit(1);
const F = require(P + 'tools/levels-file.js'), file = P + 'src/levels/levels.js', A = F.read(file), at = A.levels.findIndex((q) => q.id === l.id);
if (at < 0) A.levels.push(l); else A.levels[at] = l; F.write(file, A.levels, A.chapters);
