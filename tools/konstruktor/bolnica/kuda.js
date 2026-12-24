const { P } = require('../ostrov/obshee.js'), fs = require('fs');
const r = fs.readFileSync(__dirname + '/kuda-karta.txt', 'utf8').trim().split('\n'), sol = r[1], NAME = { U: 'up', D: 'down', L: 'left', R: 'right' };
let fr = 1, seed = 5; const rnd = (n) => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return Math.floor(seed / 65536) % n; };
const g = r.slice(2).map((s) => [...s].map((c) => (c === 'A' ? String(fr++) : c === 'g' ? 'Ь' : c))), W = 25, H = 20;
const l = { id: 'gla-16', name: 'Куда кинет', chapter: 'Больница', look: 'Карьер', ground: g.map(() => '='.repeat(W)), map: g.map((q) => q.join('')) };
const s = Game.createState(l), used = new Set([s.hero.x + ',' + s.hero.y]), mark = () => { used.add(s.hero.x + ',' + s.hero.y); for (const o of s.objects) used.add(o.x + ',' + o.y); };
let out = ''; for (const c of sol) { if (!Game.tryMove(s, NAME[c]).moved || s.lost) { console.log('сбой на', out.length, c, s.lostBy, s.hero); process.exit(1); } mark(); for (let i = 0; i < 40; i++) { Game.resolve(s); mark(); } if (s.lost) { console.log('погиб', out.length, c, s.lostBy); process.exit(1); } out += c; }
let n = 0; for (let i = 0; i < 900 && n < 22; i++) { const x = 1 + rnd(23), y = 1 + rnd(18); if (g[y][x] !== '.') continue; if (used.has(x + ',' + y) || n > 7) { if (n <= 7) continue; g[y][x] = n % 5 === 4 ? 'o' : '$'; } else g[y][x] = 'Y*'[rnd(2)]; n++; }
for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) if (g[y][x] === '/') g[y][x] = 'Y*#'[rnd(3)];
l.map = g.map((q) => q.join('')); l.solution = out + '!~80'; l.status = 'verified';
const R = Replay.run(l, l.solution); console.log(l.map.join('\n')); console.log(R.won, R.lostBy, R.freed, R.total, out.length); if (!R.won) process.exit(1);
const F = require(P + 'tools/levels-file.js'), file = P + 'src/levels/levels.js', A = F.read(file), at = A.levels.findIndex((q) => q.id === l.id);
if (at < 0) A.levels.push(l); else A.levels[at] = l; F.write(file, A.levels, A.chapters);
