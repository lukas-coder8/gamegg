const D = { U: 'up', D: 'down', L: 'left', R: 'right' }, V = { U: [0, -1], D: [0, 1], L: [-1, 0], R: [1, 0] };
function plan(l, steps) {
  const s = Game.createState(l); let out = ''; const res = () => { for (let i = 0; i < 6; i++) Game.resolve(s); }; res();
  const show = () => s.tiles.map((r, y) => r.map((t, x) => { const o = s.objects.find((q) => q.x === x && q.y === y); return s.hero.x === x && s.hero.y === y ? '@' : o ? o.type[0] : { floor: '.', water: 'W', edge: '/', trunk: '=', trunkW: '=', stump: '=' }[t] || t[0].toUpperCase(); }).join('')).join('\n');
  const boom = () => { for (let i = 0; i < 120; i++) { Game.tick(s, 0.05); Game.resolve(s); } };
  const mv = (c) => { let ok = true; if (D[c]) ok = Game.tryMove(s, D[c]).moved; else if (c === 'c') ok = Game.place(s); else if (c === 'q') ok = Game.whistle(s); else if (c === 'r') ok = Game.lever(s); else if (c === 'f') { ok = Game.gift(s); ok = ok && !ok.full; } else if (c === '*') { ok = Game.remote(s); boom(); } else if (c === '!') { ok = Game.use(s); boom(); } out += c + (c === '*' ? '~80' : c === '!' ? '~60' : ''); res(); if (!ok || s.lost) throw Error((s.lost ? s.lostBy : 'упор') + ' ' + c + '\n' + show()); };
  const INV = { U: 'D', D: 'U', L: 'R', R: 'L' }, lit = (x, y) => (s.spots || []).some((p) => Game.beam(s, p).some(([a, b]) => a === x && b === y)), free = (x, y) => Game.heroCanStand(s, x, y) && !Game.objectAt(s, x, y) && !lit(x, y) && Game.tileAt(s, x, y) !== 'geyser';
  const region = () => { const q = [[s.hero.x, s.hero.y, '']], z = new Set([s.hero.x + ',' + s.hero.y]); for (const [x, y, w] of q) for (const c in V) { const a = x + V[c][0], b = y + V[c][1], k = a + ',' + b; if (z.has(k) || !free(a, b) || Game.tileAt(s, a, b) === 'branch') continue; z.add(k); q.push([a, b, w + c]); } return q; };
  const bird = (p) => { let i = 0, awake = false; while (i < p.length) { const run = (x, y) => { let n = 0; while (i + n < p.length) { const v = V[INV[p[i + n]]]; x += v[0]; y += v[1]; if (!free(x, y)) break; n++; } return n; }; let n = run(s.hero.x, s.hero.y); if (!n) { if (awake) { mv('q'); awake = false; } let b = null; for (const [x, y, w] of region()) { const k = run(x, y); if (k && (!b || k - w.length / 6 > b[0])) b = [k - w.length / 6, w, k]; } if (!b) throw Error('негде шагать\n' + show()); for (const c of b[1]) mv(c); n = b[2]; } if (!awake) { mv('q'); awake = true; } for (let k = 0; k < n; k++) mv(INV[p[i++]]); } if (awake) mv('q'); };
  for (const [tx, ty, a] of steps) {
    if (tx === 'ф') { bird(ty); continue; }
    if (tx != null) {
      const q = [[s.hero.x, s.hero.y, '']], z = new Set([q[0].slice(0, 2).join()]); let p = null;
      for (const [x, y, w] of q) { if (x === tx && y === ty) { p = w; break; } for (const c in V) { const a2 = x + V[c][0], b = y + V[c][1], k = a2 + ',' + b; if (z.has(k) || !free(a2, b)) continue; z.add(k); q.push([a2, b, w + c]); } }
      if (p === null) throw Error('не дойти ' + tx + ',' + ty + '\n' + show()); for (const c of p) mv(c);
    }
    for (const c of a) mv(c);
  }
  return out;
}
module.exports = { plan };
