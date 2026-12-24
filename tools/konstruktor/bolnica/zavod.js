const { P } = require('../ostrov/obshee.js'), fs = require('fs');
const W = 28, H = 19, g = Array.from({ length: H }, () => Array(W).fill('/')), V = { U: [0, -1], D: [0, 1], L: [-1, 0], R: [1, 0] }, NAME = { U: 'up', D: 'down', L: 'left', R: 'right' };
const way = [[0, 31], [1, 47], [2, 60], [5, 32], [4, 48], [3, 33]], steps = []; let fr = 1, seed = 3; const rnd = (n) => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return Math.floor(seed / 65536) % n; };
const door = [[9, 4], [18, 6], [23, 9], [18, 14], [9, 16]]; door.forEach(([x, y]) => { g[y][x] = '.'; });
for (const [i, out] of way) { const r = fs.readFileSync(__dirname + '/zavod-karty/' + i + '.txt', 'utf8').trim().split('\n'), ox = 1 + (i % 3) * 9, oy = 1 + Math.floor(i / 3) * 9;
  for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { const c = r[y + 2][x]; g[oy + y][ox + x] = c === 'A' ? String(fr++) : c === 'y' ? 'ы' : c; }
  for (const t of r[1].trim().split(' ')) { const [p, m] = t.split(':').map(Number); steps.push([ox + p % 10 - 1, oy + Math.floor(p / 10) - 1, 'UDLRr'[m]]); }
  steps.push([ox + out % 8, oy + (out >> 3), '']); }
g[4][1] = '@';
const l = { id: 'gla-17', name: 'Завод сошёл с ума', chapter: 'Больница', look: 'Электростанция', ground: g.map(() => '.'.repeat(W)), map: g.map((q) => q.join('')) };
const s = Game.createState(l), used = new Set(); let out = ''; const rest = () => { for (let i = 0; i < 80; i++) { used.add(s.hero.x + ',' + s.hero.y); for (const o of s.objects) used.add(o.x + ',' + o.y); const k = JSON.stringify([s.hero, s.objects]); Game.resolve(s); if (k === JSON.stringify([s.hero, s.objects])) break; } };
const show = () => s.tiles.map((r, y) => r.map((t, x) => { const o = s.objects.find((q) => q.x === x && q.y === y); return s.hero.x === x && s.hero.y === y ? '@' : o ? o.type[0] : g[y][x]; }).join('')).join('\n');
const undo = (n) => { while (n--) Game.undo(s); };
const mv = (c) => { const ok = c === 'r' ? Game.lever(s) : Game.tryMove(s, NAME[c]).moved; out += c; rest(); if (!ok || s.lost) throw Error('сбой ' + c + '\n' + show()); };
const go = (tx, ty) => { const on = s.power.tri, q = [[s.hero.x, s.hero.y, '']], z = new Set([q[0].slice(0, 2).join()]);
  for (const [x, y, w] of q) { if (x === tx && y === ty) { for (const c of w) mv(c); return; } for (const c in V) { let a = x + V[c][0], b = y + V[c][1]; if (Game.objectAt(s, a, b) || !Game.heroCanStand(s, a, b)) continue;
    if (on) { const h = s.history; s.history = []; const c2 = structuredClone(s); s.history = h; c2.hero.x = x; c2.hero.y = y; const o0 = JSON.stringify(c2.objects.map((o) => [o.x, o.y])); if (!Game.tryMove(c2, NAME[c]).moved) continue; for (let i = 0; i < 60; i++) { const v = c2.hero.x + c2.hero.y * 99; Game.resolve(c2); if (v === c2.hero.x + c2.hero.y * 99) break; } if (c2.lost || o0 !== JSON.stringify(c2.objects.map((o) => [o.x, o.y]))) continue; a = c2.hero.x; b = c2.hero.y; }
    const k = a + ',' + b; if (!z.has(k)) { z.add(k); q.push([a, b, w + c]); } } }
  throw Error('не дойти ' + tx + ',' + ty + '\n' + show()); };
try { for (const [x, y, c] of steps) { go(x, y); if (c) mv(c); } } catch (e) { console.log(e.message); process.exit(1); }
let n = 0; for (let i = 0; i < 900 && n < 20; i++) { const x = 1 + rnd(26), y = 1 + rnd(17); if (g[y][x] !== '.' || door.some(([a, b]) => a === x && b === y)) continue; if (used.has(x + ',' + y)) g[y][x] = rnd(4) ? '$' : 'o'; else if (n % 2) g[y][x] = 'Y'; else continue; n++; }
l.map = g.map((q) => q.join('')); l.solution = out + '!~80'; l.status = 'verified'; const R = Replay.run(l, l.solution); console.log(l.map.join('\n')); console.log(R.won, R.freed, R.total, out.length, 'рубильник', out.split('r').length - 1, 'лент', (l.map.join('').match(/[\^v<>]/g) || []).length); if (!R.won) process.exit(1);
const F = require(P + 'tools/levels-file.js'), file = P + 'src/levels/levels.js', A = F.read(file), at = A.levels.findIndex((q) => q.id === l.id);
if (at < 0) A.levels.push(l); else A.levels[at] = l; F.write(file, A.levels, A.chapters);
