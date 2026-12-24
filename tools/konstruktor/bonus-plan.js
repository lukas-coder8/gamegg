const B = require('./bonus2.js');
const N = { U: 'up', D: 'down', L: 'left', R: 'right' }, V = { U: [0, -1], D: [0, 1], L: [-1, 0], R: [1, 0] };
function plan(l, steps) {
  const s = Game.createState(l); Game.resolve(s); let out = '';
  const mv = (c) => {
    const ok = c === 'c' ? Game.place(s) : c === '*' ? Game.remote(s) : c === 'r' ? Game.lever(s) : c === '!' ? Game.use(s) : Game.tryMove(s, N[c]).moved;
    out += c; B.settle(s);
    if (!ok || s.lost) throw Error(`${s.lost ? 'гибель ' + s.lostBy : 'не вышло'} «${c}» у ${s.hero.x},${s.hero.y} после ${out}`);
  };
  const go = (x, y) => {
    const r = B.reach(s), k = y * s.w + x; if (!r.has(k)) throw Error(`не дойти ${x},${y} от ${s.hero.x},${s.hero.y}; ${out}\n` + show(s));
    let p = '', c = k; while (r.get(c)) { const [a, d] = r.get(c); p = d + p; c = a; } for (const q of p) mv(q);
  };
  for (const [x, y, a] of steps) { go(x, y); for (const q of a) mv(q); }
  return { s, plan: out };
}
const show = (s) => s.tiles.map((r, y) => r.map((t, x) => { const o = s.objects.find((q) => q.x === x && q.y === y); return s.hero.x === x && s.hero.y === y ? '@' : o ? o.type[0] : ({ floor: '.', sand: 'S', brick: '%', stone: '#', boulder: '0', rubble: '_', rails: '=', plate: 'P', plateB: 'Q', doorR: 'U', doorB: 'V', scree: 'O', stoneRubble: '_' })[t] || '/'; }).join('')).join('\n');
module.exports = { plan, show };
