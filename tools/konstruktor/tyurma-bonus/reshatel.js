const B = require('../bonus2.js');
const N = { U: 'up', D: 'down', L: 'left', R: 'right' }, V = { U: [0, -1], D: [0, 1], L: [-1, 0], R: [1, 0] };
const { clone, settle } = B, BELT = { arrowU: 1, arrowD: 1, arrowL: 1, arrowR: 1 };
function reach(s) {
  const W = s.w, occ = new Set(s.objects.map((o) => o.y * W + o.x)), lit = new Set(s.spots.flatMap((p) => Game.beam(s, p).map(([x, y]) => y * W + x)));
  const st = s.hero.y * W + s.hero.x, seen = new Map([[st, null]]), q = [st];
  const good = (x, y) => { const t = Game.tileAt(s, x, y); if (['sand', 'pool', 'rope', 'entrance', 'lava'].includes(t)) return false; if (Game.WIRE_KIND[t]) return !Game.wireOn(s, Game.WIRE_KIND[t]); return Game.heroCanStand(s, x, y); };
  for (let i = 0; i < q.length; i++) {
    const c = q[i], x = c % W, y = (c / W) | 0;
    if (BELT[s.tiles[y][x]]) continue;
    for (const d in V) { const a = x + V[d][0], b = y + V[d][1], n = b * W + a; if (seen.has(n) || occ.has(n) || lit.has(n) || !good(a, b)) continue; seen.set(n, [c, d]); q.push(n); }
  }
  return seen;
}
const walk = (r, c) => { let p = ''; while (r.get(c)) { const [a, d] = r.get(c); p = d + p; c = a; } return p; };
const ways = (s, r, k) => { const n = clone(s); n.hero.x = k % s.w; n.hero.y = (k / s.w) | 0; return reach(n).has(s.hero.y * s.w + s.hero.x); };
function take(s, r) { const got = s.items.filter((i) => r.has(i.y * s.w + i.x) && ways(s, r, i.y * s.w + i.x)); if (!got.length) return; s.items = s.items.filter((i) => !got.includes(i)); for (const i of got) { if (i.type === 'stick') s.sticks++; else s.loot[i.type] = (s.loot[i.type] || 0) + 1; } }
const at = (s, c, p) => { const n = clone(s); n.hero.x = c % s.w; n.hero.y = (c / s.w) | 0; const l = p.slice(-1); if (N[l]) n.hero.dir = N[l]; return n; };
function solve(l, { cap = 150000, all = false } = {}) {
  const s0 = Game.createState(l); Game.resolve(s0);
  s0.items = s0.items.filter((i) => i.type === 'stick' || i.type === 'relic' || (all && ['fossil', 'nugget'].includes(i.type)));
  const thick = s0.sticks + s0.items.filter((i) => i.type === 'stick').length > 1 ? ['pwall'] : [];
  const base = s0.tiles.map((r) => r.slice()), Q = [], seen = new Set();
  const key = (s, r) => { let m = 1e9; for (const k of r.keys()) if (k < m) m = k; let t = ''; for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) if (s.tiles[y][x] !== base[y][x]) t += s.tiles[y][x] + x + ',' + y + ';'; return m + '|' + [...r.keys()].filter((c) => /^door/.test(s.tiles[(c / s.w) | 0][c % s.w])).join() + '|' + s.sticks + '|' + s.items.map((i) => i.id).join() + '|' + s.placed.length + '|' + s.objects.map((o) => o.type[0] + (o.face || '') + o.x + ',' + o.y).sort().join(';') + '|' + t; };
  const done = (s) => s.items.every((i) => i.type === 'stick');
  const add = (s, p, a) => { if (s.lost || s.left) return; const r = reach(s); take(s, r); const k = key(s, r); if (seen.has(k)) return; seen.add(k); Q.push({ s, r, p, a }); };
  add(s0, -1, ''); let win = -1, tail = '';
  for (let i = 0; i < Q.length && win < 0; i++) {
    if (Q.length > cap) return { ok: 0, over: 1, states: Q.length };
    const { s, r } = Q[i];
    for (const it of s.items) { const c = it.y * s.w + it.x; if (r.has(c)) { const w = walk(r, c), n = at(s, c, w); add(n, i, w); } }
    for (const c of r.keys()) {
      const x = c % s.w, y = (c / s.w) | 0;
      for (const d in V) {
        const a = x + V[d][0], b = y + V[d][1], t = Game.tileAt(s, a, b);
        if (t === 'rope' || t === 'entrance') { if (done(s)) { win = i; tail = walk(r, c) + d; break; } continue; }
        if (r.has(b * s.w + a) && !BELT[t]) continue;
        if (!Game.objectAt(s, a, b) && !BELT[t]) continue;
        const o = Game.objectAt(s, a, b); if (o && o.type === 'guard') continue;
        const w = walk(r, c), n = at(s, c, w); if (!Game.tryMove(n, N[d]).moved) continue; settle(n); add(n, i, w + d);
      }
      if (win >= 0) break;
      if (s.sticks && Object.values(V).some(([a, b]) => [...thick, 'pcrack', 'brick', 'stone'].includes(Game.tileAt(s, x + a, y + b)) && y + b > 0 && x + a > 0 && y + b < s.h - 1 && x + a < s.w - 1 || ['barrel', 'crate', 'mirror'].includes((Game.objectAt(s, x + a, y + b) || {}).type))) { const w = walk(r, c), n = at(s, c, w); if (Game.place(n) === true) { settle(n); add(n, i, w + 'c'); } }
    }
    if (win < 0 && Game.lastPlaced(s)) {
      const o = Game.lastPlaced(s), left = new Set([...r.keys()].filter((c) => Math.hypot(c % s.w - o.x, ((c / s.w) | 0) - o.y) >= 2)); let k = 0;
      while (left.size && k++ < 60) { const c = left.values().next().value; left.delete(c); const w = walk(r, c), n = at(s, c, w); if (!Game.remote(n)) continue; settle(n); if (n.lost) continue; for (const q of reach(n).keys()) left.delete(q); add(n, i, w + '*'); }
    }
  }
  if (win < 0) return { ok: 0, states: Q.length };
  let plan = tail, c = win, acts = 0; while (Q[c].p >= 0) { plan = Q[c].a + plan; c = Q[c].p; acts++; }
  return { ok: 1, states: Q.length, acts, plan };
}
function gold(l, plan) {
  const s = Game.createState(l); let out = '';
  const step = (c) => { let m = true; if (N[c]) m = Game.tryMove(s, N[c]).moved; else if (c === 'c') m = Game.place(s); else if (c === '*') m = Game.remote(s); out += c; if (c === '*') out += '~80'; settle(s); if (s.lost) throw Error('гибель ' + s.lostBy + ' ' + out); if (!m) throw Error('ход ' + c + ' ' + out); };
  Game.resolve(s);
  for (const c of plan) {
    for (;;) {
      if (s.left) break; const r = reach(s); let b = null;
      for (const i of s.items) { const k = i.y * s.w + i.x; if (r.has(k) && ways(s, r, k)) { const p = walk(r, k); if (b === null || p.length < b.length) b = p; } }
      if (!b) break; const h = s.hero.y * s.w + s.hero.x, dir = s.hero.dir; for (const q of b) step(q); const r2 = reach(s); if (!r2.has(h)) throw Error('нет возврата'); for (const q of walk(r2, h)) step(q);
    }
    step(c);
  }
  const rr = Replay.run(l, out); return { plan: out, won: rr.won, loot: s.loot, total: s.lootTotal, left: s.items.length };
}
module.exports = { solve, gold, reach };
