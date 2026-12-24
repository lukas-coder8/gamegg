const { levels } = require('./uroki.js'), D = { U: 'up', D: 'down', L: 'left', R: 'right' }, V = { U: [0, -1], D: [0, 1], L: [-1, 0], R: [1, 0] };
function plan(l, steps) {
  const s = Game.createState(l); let out = ''; const res = () => { for (let i = 0; i < 6; i++) Game.resolve(s); }; res();
  const show = () => s.tiles.map((r, y) => r.map((t, x) => { const o = s.objects.find((q) => q.x === x && q.y === y); return s.hero.x === x && s.hero.y === y ? '@' : o ? o.type[0] : { floor: '.', water: 'W', edge: '/', trunk: '=', trunkW: '=', stump: '=' }[t] || t[0].toUpperCase(); }).join('')).join('\n');
  const boom = () => { for (let i = 0; i < 120; i++) { Game.tick(s, 0.05); Game.resolve(s); } };
  const mv = (c) => { let ok = true; if (D[c]) ok = Game.tryMove(s, D[c]).moved; else if (c === 'c') ok = Game.place(s); else if (c === 'q') ok = Game.whistle(s); else if (c === 'f') { ok = Game.gift(s); ok = ok && !ok.full; } else if (c === '*') { ok = Game.remote(s); boom(); } else if (c === '!') ok = Game.use(s); out += c + (c === '*' ? '~80' : ''); res(); if (!ok || s.lost) throw Error((s.lost ? s.lostBy : 'упор') + ' ' + c + '\n' + show()); };
  for (const [tx, ty, a] of steps) {
    if (tx != null) {
      const q = [[s.hero.x, s.hero.y, '']], z = new Set([q[0].slice(0, 2).join()]); let p = null;
      for (const [x, y, w] of q) { if (x === tx && y === ty) { p = w; break; } for (const c in V) { const a2 = x + V[c][0], b = y + V[c][1], k = a2 + ',' + b; if (z.has(k) || Game.objectAt(s, a2, b) || !Game.heroCanStand(s, a2, b)) continue; z.add(k); q.push([a2, b, w + c]); } }
      if (p === null) throw Error('не дойти ' + tx + ',' + ty + '\n' + show()); for (const c of p) mv(c);
    }
    for (const c of a) mv(c);
  }
  return out;
}
const R = (n) => 'R'.repeat(n);
const STEPS = [[7, 8, 'DDD'], [3, 3, ''], [5, 9, 'c'], [2, 7, '*'], [6, 8, 'qLLURULLq'], [14, 6, 'f'], [4, 12, 'UU'], [3, 9, R(10)], [14, 8, 'D'], [3, 13, '!']];
module.exports = { plan, STEPS };
if (require.main === module) { const p = plan(levels[6].l, STEPS), r = Replay.run(levels[6].l, p); console.log(p, r.won, r.lostBy); }
