const { levels } = require('./uroki.js'), D = { U: 'up', D: 'down', L: 'left', R: 'right' }, V = { U: [0, -1], D: [0, 1], L: [-1, 0], R: [1, 0] };
function plan(l, steps) {
  const s = Game.createState(l); let out = ''; const res = () => { for (let i = 0; i < 6; i++) Game.resolve(s); }; res();
  const show = () => s.tiles.map((r, y) => r.map((t, x) => { const o = s.objects.find((q) => q.x === x && q.y === y); return s.hero.x === x && s.hero.y === y ? '@' : o ? o.type.slice(0, 1) : { floor: '.', water: 'W', edge: '/', gangway: '=', mark: '+' }[t] || t[0].toUpperCase(); }).join('')).join('\n');
  const mv = (c) => { const x = s.hero.x, y = s.hero.y; if (D[c]) Game.tryMove(s, D[c]); else if (c === 'e') { if (!Game.look(s, 'right').lever) throw Error('рычага не видно\n' + show()); } else if (c === '!') Game.use(s); out += c; res(); if (D[c] && x === s.hero.x && y === s.hero.y) throw Error('упор ' + c + '\n' + show()); if (s.lost) throw Error(s.lostBy); };
  for (const [tx, ty, a] of steps) {
    const q = [[s.hero.x, s.hero.y, '']], z = new Set([q[0].slice(0, 2).join()]); let p = null;
    for (const [x, y, w] of q) { if (x === tx + 3 && y === ty + 3) { p = w; break; } for (const c in V) { const a2 = x + V[c][0], b = y + V[c][1], k = a2 + ',' + b; if (z.has(k) || Game.objectAt(s, a2, b) || !Game.heroCanStand(s, a2, b)) continue; z.add(k); q.push([a2, b, w + c]); } }
    if (p === null) throw Error('не дойти ' + tx + ',' + ty + '\n' + show()); for (const c of p + a) mv(c);
  }
  return out;
}
const l = levels[6].l;
const TAIL = 'DRRLLUURDLDDRRURLDLLURRRLLULLLLUURDLDRRRURDDLDRURRRRRDRssDLUUUUDDDRRR!';
module.exports = { exam: () => plan(l, [[2, 2, 'L'], [0, 1, 'D'], [4, 0, 'D'], [3, 0, 'DD'], [2, 3, 'RRRR']]) + TAIL };
if (require.main === module) { const p = module.exports.exam(), r = Replay.run(l, p); console.log(p, r.won, r.lostBy); }
