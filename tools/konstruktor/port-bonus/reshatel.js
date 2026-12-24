global.window = globalThis;
const R = require('path').join(__dirname, '../../../src/js/');
['game', 'replay'].forEach((f) => require(R + f + '.js'));
const N = { U: 'up', D: 'down', L: 'left', R: 'right' }, V = { U: [0, -1], D: [0, 1], L: [-1, 0], R: [1, 0] };
const LOOK = { n: 'up', s: 'down', w: 'left', e: 'right' }, TILT = { '^': 'up', v: 'down', '<': 'left', '>': 'right' };
const clone = (s) => ({ ...s, tiles: s.tiles.map((r) => r.slice()), objects: s.objects.map((o) => ({ ...o })), items: s.items.slice(), placed: s.placed.slice(), hero: { ...s.hero }, loot: { ...s.loot }, seen: { ...s.seen }, under: { ...s.under }, history: [], _noMovesKey: null });
const settle = (s) => { for (let i = 0; i < 4; i++) Game.resolve(s); s.history = []; };
const once = (t) => t === 'gangway';
function reach(s) {
  const W = s.w, occ = new Set(s.objects.map((o) => o.y * W + o.x)), st = s.hero.y * W + s.hero.x, seen = new Map([[st, null]]), q = [st];
  if (once(s.tiles[s.hero.y][s.hero.x])) return seen;
  for (let i = 0; i < q.length; i++) {
    const c = q[i], x = c % W, y = (c / W) | 0;
    for (const d in V) { const a = x + V[d][0], b = y + V[d][1], n = b * W + a, t = Game.tileAt(s, a, b); if (seen.has(n) || occ.has(n) || once(t) || t === 'rope' || t === 'entrance' || t === 'pool' || !Game.heroCanStand(s, a, b)) continue; seen.set(n, [c, d]); q.push(n); }
  }
  return seen;
}
const walk = (r, c) => { let p = ''; while (r.get(c)) { const [a, d] = r.get(c); p = d + p; c = a; } return p; };
function take(s) { const got = s.items.filter((i) => i.x === s.hero.x && i.y === s.hero.y); if (got.length) { s.items = s.items.filter((i) => !got.includes(i)); for (const i of got) if (i.type === 'stick') s.sticks++; else s.loot[i.type]++; } }
const at = (s, c, p) => { const n = clone(s); n.hero.x = c % s.w; n.hero.y = (c / s.w) | 0; const l = p.slice(-1); if (N[l]) n.hero.dir = N[l]; settle(n); return n; };
const act = (s, c) => { if (N[c]) return Game.tryMove(s, N[c]).moved; if (c === 'r') return !!Game.lever(s).lever; if (LOOK[c]) return !!(Game.look(s, LOOK[c]) || {}).lever; if (TILT[c]) { const r = Game.tilt(s, TILT[c]); return !!r && !r.idle; } return false; };
function solve(l, { cap = 20000, est = null } = {}) {
  const s0 = Game.createState(l); settle(s0); s0.items = s0.items.filter((i) => i.type === 'relic' || i.type === 'stick');
  const B = [], next = (i) => { if (!est) return i; for (const b of B) if (b && b.length) return b.shift(); return Q.length; };
  const base = s0.tiles.map((r) => r.slice()), Q = [], seen = new Set(), wheel = l.map.join('').includes('ш'), mate = l.map.join('').includes('э');
  const levers = []; base.forEach((r, y) => r.forEach((t, x) => { if (t === 'lever' || /^switchY/.test(t)) levers.push([x, y]); }));
  const key = (s, r) => { let m = 1e9; for (const k of r.keys()) if (k < m) m = k; let t = ''; for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) if (s.tiles[y][x] !== base[y][x]) t += s.tiles[y][x] + x + ',' + y + ';'; return m + '|' + [...r.keys()].filter((c) => /^door/.test(s.tiles[(c / s.w) | 0][c % s.w])).join() + '|' + s.items.length + '|' + s.cranes.map((c) => c.side).join('') + JSON.stringify(s.power) + '|' + s.objects.map((o) => o.type.slice(0, 3) + (o.fish ? 'f' : '') + (o.fear ? '!' : '') + o.x + ',' + o.y).sort().join(';') + '|' + t; };
  const add = (s, p, a) => { if (s.lost || s.left) return; take(s); const r = reach(s); const k = key(s, r); if (seen.has(k)) return; seen.add(k); const n = { s, r, p, a, i: Q.length, d: p < 0 ? 0 : Q[p].d + 1 }; Q.push(n); if (est) { const v = Math.max(0, Math.min(399, Math.round((est(s, r) + n.d * 0.35) * 2))); (B[v] = B[v] || []).push(n.i); } };
  add(s0, -1, ''); let win = -1, tail = '';
  for (let k = 0; k < Q.length && win < 0; k++) {
    const i = next(k); if (i >= Q.length) break;
    if (Q.length > cap) return { ok: 0, over: 1, states: Q.length };
    const { s, r } = Q[i];
    for (const it of s.items) { const c = it.y * s.w + it.x; if (r.has(c)) { const w = walk(r, c); add(at(s, c, w), i, w); } }
    for (const c of r.keys()) {
      const x = c % s.w, y = (c / s.w) | 0, here = once(s.tiles[y][x]);
      for (const d in V) {
        const a = x + V[d][0], b = y + V[d][1], t = Game.tileAt(s, a, b);
        if (t === 'rope') { if (!s.items.length) { win = i; tail = walk(r, c) + d; break; } continue; }
        if (r.has(b * s.w + a) || t === 'pool' || !Game.objectAt(s, a, b) && !once(t) && !here) continue;
        const w = walk(r, c), n = at(s, c, w); if (!act(n, d)) continue; settle(n); add(n, i, w + d);
      }
      if (win >= 0) break;
      const near = Object.values(V).map(([a, b]) => Game.tileAt(s, x + a, y + b));
      if (near.some((t) => t === 'lever' || /^switchY/.test(t))) { const w = walk(r, c), n = at(s, c, w); if (act(n, 'r')) { settle(n); add(n, i, w + 'r'); } }
      if (wheel && near.includes('wheel')) for (const d in TILT) { const w = walk(r, c), n = at(s, c, w); if (act(n, d)) { settle(n); add(n, i, w + d); } }
      if (mate) for (const d in LOOK) { const [vx, vy] = V[{ n: 'U', s: 'D', w: 'L', e: 'R' }[d]]; if (!levers.some(([a, b]) => (vx ? b === y && (a - x) * vx > 0 : a === x && (b - y) * vy > 0))) continue; const w = walk(r, c), n = at(s, c, w); if (act(n, d)) { settle(n); add(n, i, w + d); } }
    }
  }
  if (win < 0) return { ok: 0, states: Q.length };
  let plan = tail, c = win, acts = 0; while (Q[c].p >= 0) { plan = Q[c].a + plan; c = Q[c].p; acts++; }
  return { ok: 1, states: Q.length, acts, plan, won: Replay.run(l, plan).won };
}
function gold(l, plan) {
  const s = Game.createState(l); let out = ''; const step = (c) => { if (!act(s, c)) throw Error('ход ' + c); out += c; settle(s); if (s.lost) throw Error(s.lostBy); }; settle(s);
  const sweep = () => { for (;;) { if (s.left) return; const r = reach(s); let b = null; for (const i of s.items) { const k = i.y * s.w + i.x; if (r.has(k)) { const p = walk(r, k); if (p && (b === null || p.length < b.length)) b = p; } } if (!b) return; const h = s.hero.y * s.w + s.hero.x; for (const q of b) step(q); const r2 = reach(s); if (!r2.has(h)) throw Error('возврат'); for (const q of walk(r2, h)) step(q); } };
  for (const c of plan) { sweep(); step(c); }
  return { plan: out, won: Replay.run(l, out).won, left: s.items.length };
}
module.exports = { solve, gold, reach, walk, act, settle, clone };
