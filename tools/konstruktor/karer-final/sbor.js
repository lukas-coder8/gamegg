const { make } = require('./karta.js'); const { plan } = require('../bonus-plan.js'); const { st } = require('./put.js'); const B = require('../bonus2.js');
const l = make(), base = plan(l, st), N = { U: 'up', D: 'down', L: 'left', R: 'right' };
const s = Game.createState(l); Game.resolve(s); let out = '';
const step = (c) => { let m = true; if (N[c]) m = Game.tryMove(s, N[c]).moved; else if (c === 'c') m = Game.place(s); else if (c === '*') m = Game.remote(s); else if (c === 'r') m = Game.lever(s); else if (c === '!') m = Game.use(s); out += c + (c === 'r' ? '~60' : c === '*' ? '~80' : ''); B.settle(s); if (!m || s.lost) throw Error('ход ' + c + ' ' + s.lostBy + ' ' + out); };
const path = (r, k) => { let p = ''; while (r.get(k)) { const [a, d] = r.get(k); p = d + p; k = a; } return p; };
for (const c of base.plan) {
  for (;;) { if (s.tiles[s.hero.y][s.hero.x] === 'sand') break; const r = B.reach(s); let b = null; for (const i of s.items) { const k = i.y * s.w + i.x; if (i.type === 'stick' || !r.has(k)) continue; const p = path(r, k); if (b === null || p.length < b.length) b = p; } if (b === null) break; const h = s.hero.y * s.w + s.hero.x; for (const q of b) step(q); for (const q of path(B.reach(s), h)) step(q); }
  step(c);
}
l.solution = out; const rr = Replay.run(l, out);
console.log('победа', rr.won, 'монетки', s.coins + '/' + s.coinsTotal, 'кристаллы', s.gems + '/' + s.gemsTotal, 'ходов', out.length);
require('fs').writeFileSync(require('path').join(require('os').tmpdir(), 'final.json'), JSON.stringify([l]));
module.exports = { l };
