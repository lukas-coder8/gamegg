global.window = globalThis;
const R = require('path').join(__dirname, '../../src/js/');
['game', 'replay'].forEach((f) => require(R + f + '.js'));
const N = { U: 'up', D: 'down', L: 'left', R: 'right' }, V = { U: [0, -1], D: [0, 1], L: [-1, 0], R: [1, 0] };
const OK = { floor: 1, grass: 1, bridge: 1, broken: 1, wbroken: 1, plate: 1, plateB: 1, rubble: 1, stoneRubble: 1, dry: 1, lily: 1, rails: 1, basalt: 1 };
const BELT = { arrowU: 1, arrowD: 1, arrowL: 1, arrowR: 1, branch: 1 };
const clone = (s) => ({ ...s, tiles: s.tiles.map((r) => r.slice()), objects: s.objects.map((o) => ({ ...o })), items: s.items.slice(), lamps: [], placed: s.placed.slice(), hero: { ...s.hero }, loot: { ...s.loot }, cracks: { ...s.cracks }, history: [], _noMovesKey: null });
const settle = (s) => { Game.resolve(s); let i = 0; while (Game.hasLitDynamite(s) && i++ < 120) { Game.tick(s, 0.05); Game.resolve(s); } Game.resolve(s); };
function reach(s) {
  const W = s.w, occ = new Set(s.objects.map((o) => o.y * W + o.x)), pr = {};
  for (const p of Game.plates(s)) if (p.pressed) pr[p.color] = 1;
  const st = s.hero.y * W + s.hero.x, seen = new Map([[st, null]]), q = [st];
  const good = (t) => OK[t] || t === 'sand' || (t === 'doorR' && pr.red) || (t === 'doorB' && pr.blue);
  for (let i = 0; i < q.length; i++) {
    const c = q[i], x = c % W, y = (c / W) | 0, sand = s.tiles[y][x] === 'sand';
    if (BELT[s.tiles[y][x]]) continue;
    for (const d in V) {
      const a = x + V[d][0], b = y + V[d][1], n = b * W + a, t = Game.tileAt(s, a, b);
      if (seen.has(n) || occ.has(n) || !good(t) || (sand && t === 'sand')) continue;
      seen.set(n, [c, d]); q.push(n);
    }
  }
  return seen;
}
const walk = (r, c) => { let p = ''; while (r.get(c)) { const [a, d] = r.get(c); p = d + p; c = a; } return p; };
function take(s, r) {
  const got = s.items.filter((i) => r.has(i.y * s.w + i.x));
  if (!got.length) return;
  s.items = s.items.filter((i) => !got.includes(i));
  for (const i of got) { if (i.type === 'stick') s.sticks++; else s.loot[i.type] = (s.loot[i.type] || 0) + 1; }
}
const at = (s, c, p) => { const n = clone(s); n.hero.x = c % s.w; n.hero.y = (c / s.w) | 0; n.sandSteps = 0; const l = p.slice(-1); if (N[l]) n.hero.dir = N[l]; return n; };
function solve(l, { cap = 60000, goal = 'relic', ban = null } = {}) {
  const s0 = Game.createState(l); Game.resolve(s0);
  if (goal === 'relic') s0.items = s0.items.filter((i) => i.type === 'stick' || i.type === 'relic');
  const base = s0.tiles.map((r) => r.slice()), Q = [], seen = new Set();
  const key = (s, r) => {
    let m = 1e9; for (const k of r.keys()) if (k < m) m = k;
    let t = ''; for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) if (s.tiles[y][x] !== base[y][x]) t += s.tiles[y][x].slice(0, 6) + x + ',' + y + ';';
    return m + '|' + s.sticks + '|' + s.items.map((i) => i.id).join() + '|' + s.objects.map((o) => o.type[0] + (o.ride != null ? '*' : '') + (o.hits || '') + (o.last ? o.last.x + '' + o.last.y : '') + o.x + ',' + o.y).sort().join(';') + '|' + t + JSON.stringify(s.cracks);
  };
  const done = (s) => goal === 'gold' ? s.items.every((i) => i.type === 'stick') : s.loot.relic >= s.lootTotal.relic;
  const add = (s, p, a) => { if (s.lost || s.left) return; const r = reach(s); take(s, r); const k = key(s, r); if (seen.has(k)) return; seen.add(k); if (ban && ban(s, r)) return; Q.push({ s, r, p, a }); };
  add(s0, -1, '');
  let win = -1, tail = '';
  for (let i = 0; i < Q.length && win < 0; i++) {
    if (Q.length > cap) return { ok: 0, over: 1, states: Q.length };
    const { s, r } = Q[i];
    for (const c of r.keys()) {
      const x = c % s.w, y = (c / s.w) | 0, sand = s.tiles[y][x] === 'sand', here = BELT[s.tiles[y][x]];
      for (const d in V) {
        const a = x + V[d][0], b = y + V[d][1], t = Game.tileAt(s, a, b);
        if (t === 'rope' || t === 'entrance') { if (done(s)) { win = i; tail = walk(r, c) + d; break; } continue; }
        if (r.has(b * s.w + a) || t === 'pool' || t === 'lava' || (sand && t === 'sand')) continue;
        const o = Game.objectAt(s, a, b);
        if (!o && !BELT[t] && !here) continue;
        const w = walk(r, c), n = at(s, c, w);
        if (!Game.tryMove(n, N[d]).moved) continue;
        settle(n); add(n, i, w + d);
      }
      if (win >= 0) break;
      if (sand) continue;
      const near = Object.values(V).map(([a, b]) => [x + a, y + b]);
      if (near.some(([a, b]) => Game.tileAt(s, a, b) === 'lever')) { const w = walk(r, c), n = at(s, c, w); if (Game.lever(n)) { settle(n); add(n, i, w + 'r'); } }
      if (s.sticks && near.some(([a, b]) => ['dam', 'brick', 'stone', 'scree'].includes(Game.tileAt(s, a, b)) || ['barrel', 'cart'].includes((Game.objectAt(s, a, b) || {}).type))) {
        const w = walk(r, c), n = at(s, c, w); if (Game.place(n) === true) { settle(n); add(n, i, w + 'c'); }
      }
    }
    if (win < 0 && Game.lastPlaced(s)) {
      const o = Game.lastPlaced(s), g = clone(s); g.hero.x = -9; g.hero.y = -9; Game.remote(g); settle(g);
      const left = new Set([...r.keys()].filter((c) => s.tiles[(c / s.w) | 0][c % s.w] !== 'sand' && Math.hypot(c % s.w - o.x, ((c / s.w) | 0) - o.y) >= 2));
      let tries = 0;
      while (left.size && tries < 60) {
        const c = left.values().next().value; left.delete(c);
        const w = walk(r, c), n = at(s, c, w); tries++;
        if (!Game.remote(n)) continue;
        settle(n); if (n.lost) continue;
        for (const k of reach(n).keys()) left.delete(k);
        add(n, i, w + '*');
      }
    }
  }
  if (win < 0) return { ok: 0, states: Q.length };
  let plan = tail, c = win, acts = 0; while (Q[c].p >= 0) { plan = Q[c].a + plan; c = Q[c].p; acts++; }
  return { ok: 1, states: Q.length, acts, plan };
}
function gold(l, plan, sorts = ['nugget', 'fossil', 'relic']) {
  const s = Game.createState(l); let out = '';
  const step = (c) => {
    let m = true;
    if (N[c]) m = Game.tryMove(s, N[c]).moved; else if (c === 'c') m = Game.place(s); else if (c === '*') m = Game.remote(s); else if (c === 'r') m = Game.lever(s);
    out += c; if (c === '*') out += '~80'; if (c === 'r') out += '~60';
    settle(s); if (s.lost) throw Error('гибель ' + s.lostBy + ' ' + out); if (!m) throw Error('ход ' + c + ' ' + out);
  };
  Game.resolve(s);
  for (const c of plan) {
    for (;;) {
      if (s.tiles[s.hero.y][s.hero.x] === 'sand' || s.left) break;
      const r = reach(s); let b = null;
      for (const i of s.items) { const k = i.y * s.w + i.x; if (sorts.includes(i.type) && r.has(k)) { const p = walk(r, k); if (b === null || p.length < b.length) b = p; } }
      if (!b) break;
      const h = s.hero.y * s.w + s.hero.x; for (const q of b) step(q);
      const r2 = reach(s); if (!r2.has(h)) throw Error('нет возврата'); for (const q of walk(r2, h)) step(q);
    }
    step(c);
  }
  const rr = Replay.run(l, out);
  return { plan: out, won: rr.won, loot: s.loot, total: s.lootTotal };
}
const lines = (p) => p.replace(/[^UDLR]/g, '').length;
module.exports = { solve, gold, reach, clone, settle, take, lines };
