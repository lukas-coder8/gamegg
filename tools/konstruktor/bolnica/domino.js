const path = require('path'), fs = require('fs'), R = path.join(__dirname, '../../../'); global.window = globalThis; ['game', 'replay'].forEach((f) => require(R + 'src/js/' + f + '.js'));
const rng = (a) => () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const BASE = [
  'HHHHHHHHHHHHHHHHHHHHHHHH',
  'HHHHHHHHHHHHHHHHHHHHHHHH',
  'Hfff...................H',
  'Hf1G...................H',
  'Hfff...................H',
  'HHHH...................H',
  'HHHHHHHHHHHHHHHHHHH....H',
  'HHHHHHHHHHHHHHHHHHH....H',
  'HHHHHHHHHHHHHHHHHHH....H',
  'HHHH...................H',
  'Hfff...................H',
  'Hf2G...................H',
  'Hfff...................H',
  'HHHHHHHHHHHHHHHHHHHHHHHH',
  'HHHHHHHHHHHHHHHHHHHHHHHH'];
const W = 24, H = BASE.length, DV = { U: -W, D: W, L: -1, R: 1 }, OP = { U: 'D', D: 'U', L: 'R', R: 'L' };
function gen(seed, dens) {
  const r = rng(seed), g = BASE.map((q) => [...q]);
  for (let y = 1; y < H - 1; y++) for (let x = 5; x < 23; x++) if (g[y][x] === '.' && r() < dens) g[y][x] = 'Y';
  const fl = (c) => g[(c / W) | 0][c % W] === '.', A = 3 * W + 4, B = 11 * W + 4; if (!fl(A) || !fl(B)) return null;
  const bfs = (s, bad) => { const d = new Map([[s, '']]), q = [s]; for (const c of q) for (const k in DV) { const n = c + DV[k]; if (!d.has(n) && fl(n) && !bad.has(n)) { d.set(n, d.get(c) + k); q.push(n); } } return d; };
  const all = bfs(A, new Set()); if (!all.has(B)) return null; const free = all.size; let line = [A]; { const db = bfs(B, new Set()); let c = A; while (c !== B) { const opt = Object.keys(DV).filter((k) => db.has(c + DV[k]) && db.get(c + DV[k]).length === db.get(c).length - 1); c += DV[opt[Math.floor(r() * opt.length)]]; line.push(c); } }
  const line0 = line, state0 = r;
  const gap = line[2 + Math.floor(r() * (line.length - 4))], on = new Set(line), box = new Set(line.filter((c) => c !== gap)); let hero = gap; const moves = [];
  const left = new Set(box);
  for (let round = 0; round < 400 && left.size; round++) {
    let best = null; const reach = bfs(hero, box), cand = [...left].sort(() => r() - 0.5);
    for (const b of cand) { if (!Object.values(DV).some((v) => reach.has(b + v))) continue;
      box.delete(b); const start = [];
      const seen = new Map(), q = []; const push = (p, h, prev, k) => { const key = p * 1000 + h; if (seen.has(key)) return; seen.set(key, [prev, k]); q.push([p, h, key]); };
      box.add(b); for (const k in DV) if (reach.has(b + DV[k])) push(b, b + DV[k], null, null); box.delete(b);
      const ends = [];
      for (let i = 0; i < q.length && i < 500; i++) { const [p, h, key] = q[i]; const v = h - p, k = Object.keys(DV).find((z) => DV[z] === v), h2 = h + v; if (fl(h2) && !box.has(h2)) push(h, h2, key, k); box.add(p); const rr = bfs(h, box); box.delete(p); for (const z in DV) if (rr.has(p + DV[z])) push(p, p + DV[z], key, null); if (!on.has(p)) ends.push(i); }
      if (ends.length) { const far = ends.filter((i) => { const p = q[i][0]; const walls = Object.values(DV).filter((v) => !fl(p + v)).length; return walls < 2; }); const pool = far.length ? far : ends, i = pool[Math.min(pool.length - 1, Math.floor(Math.sqrt(r()) * pool.length))], chain = []; let key = q[i][2]; while (key !== null) { const [prev, k] = seen.get(key); if (k) chain.push([Math.floor(key / 1000), key % 1000, k]); key = prev; } best = { b, p: q[i][0], h: q[i][1], chain: chain.reverse() }; }
      box.add(b); if (best) break; }
    if (!best) return null; box.delete(best.b); box.add(best.p); left.delete(best.b); hero = best.h; for (const c of best.chain) moves.push(c);
  }
  if (left.size) return null;
  for (let e = 0; e < (gen.extra || 0); e++) {
    const reach = bfs(hero, box), cand = [...box].filter((b) => Object.values(DV).some((v) => reach.has(b + v))); if (!cand.length) break;
    const near = (b, o) => [...o].filter((z) => z !== b && Math.abs(z % W - b % W) + Math.abs(((z / W) | 0) - ((b / W) | 0)) <= 1).length * 2 + (on.has(b) ? 3 : 0) - 0.12 * Math.min(8, Math.abs(b % W - ((gen.home || (gen.home = new Map())).get(b) || b) % W)); const b = cand[Math.floor(r() * cand.length)], seen = new Map(), q = []; const push = (p, h, prev, k) => { const key = p * 1000 + h; if (seen.has(key)) return; seen.set(key, [prev, k]); q.push([p, h, key]); };
    for (const k in DV) if (reach.has(b + DV[k])) push(b, b + DV[k], null, null); box.delete(b); let bi = -1, bv = near(b, box) + 0.6;
    for (let i = 0; i < q.length && i < 900; i++) { const [p, h, key] = q[i], v = h - p, k = Object.keys(DV).find((z) => DV[z] === v), h2 = h + v; if (fl(h2) && !box.has(h2)) push(h, h2, key, k); box.add(p); const rr = bfs(h, box); box.delete(p); if (rr.size < 20) continue; for (const z in DV) if (rr.has(p + DV[z])) push(p, p + DV[z], key, null); const v2 = near(p, box) + r(); if (v2 < bv) { bv = v2; bi = i; } }
    if (bi < 0) { box.add(b); continue; } const chain = []; let key = q[bi][2]; while (key !== null) { const [prev, k] = seen.get(key); if (k) chain.push([Math.floor(key / 1000), key % 1000, k]); key = prev; } for (const c of chain.reverse()) moves.push(c); box.add(q[bi][0]); hero = q[bi][1];
  }
  const rc = bfs(hero, box); const cells = [...rc.keys()].filter((c) => !on.has(c) || true); if (cells.length < 3) return null; const h0 = cells[Math.floor(r() * cells.length)], st = cells.filter((c) => c !== h0)[Math.floor(r() * (cells.length - 1))];
  for (const b of box) g[(b / W) | 0][b % W] = 'd'; g[(h0 / W) | 0][h0 % W] = '@'; g[(st / W) | 0][st % W] = 'x';
  return { map: g.map((q) => q.join('')), n: box.size, free, moves, gap, line, h0, st };
}
function plan(l, t) { const s = Game.createState(l), N = { U: 'up', D: 'down', L: 'left', R: 'right' }; let out = ''; const go = (c) => { const o = c === 'c' ? Game.place(s) : c === '*' ? Game.remote(s) : Game.tryMove(s, N[c]).moved; if (!o) throw Error('ход ' + c); out += c; Game.resolve(s); }; const to = (g) => { const occ = new Set(s.objects.map((o) => o.y * W + o.x)), a = s.hero.y * W + s.hero.x, d = new Map([[a, '']]), q = [a]; for (const c of q) for (const k in DV) { const n = c + DV[k]; if (!d.has(n) && !occ.has(n) && Game.heroCanStand(s, n % W, (n / W) | 0)) { d.set(n, d.get(c) + k); q.push(n); } } if (!d.has(g)) throw Error('путь ' + g); for (const c of d.get(g)) go(c); return d; };
  to(t.st); for (const [p, h, k] of [...t.moves].reverse()) { to(p - 0 + DV[k]); go(OP[k]); }
  to(t.gap); go('c'); const occ = new Set(s.objects.map((o) => o.y * W + o.x)), d = to(s.hero.y * W + s.hero.x); const safe = [...d.keys()].filter((c) => !t.line.some((q) => [0, 1, -1, W, -W].includes(c - q)) && Math.hypot(c % W - t.gap % W, ((c / W) | 0) - ((t.gap / W) | 0)) >= 2); if (!safe.length) throw Error('некуда отойти'); to(safe[0]); out += '*'; return out; }
module.exports = { gen, plan, W };
if (require.main === module) { let best = []; const end = Date.now() + +process.argv[2] * 1000; let ok = 0; for (let s = +(process.argv[3] || 1); Date.now() < end; s++) { const t = gen(s, 0.11 + (s % 6) * 0.015); if (!t) continue; ok++; const l = { id: 'gla-x', chapter: 'Больница', look: 'Вулкан', map: t.map, ground: t.map.map((q) => '-'.repeat(W)) }; let p; try { p = plan(l, t); } catch (e) { continue; } if (!Replay.run(l, p + '~400').won) continue; best.push({ s, n: t.n, free: t.free, tight: t.n / t.free, push: t.moves.length, p, t, l }); } best.sort((a, b) => (b.push / b.n + b.tight * 12) - (a.push / a.n + a.tight * 12)); console.log('получилось', ok, 'сходится', best.length); for (const b of best.slice(0, 3)) console.log(b.s, 'шашек', b.n, 'из клеток', b.free, 'толчков', b.push, 'ходов', b.p.length + '\n' + b.t.map.join('\n')); fs.writeFileSync('/tmp/domino' + (process.argv[3] || 1) + '.json', JSON.stringify(best.slice(0, 8))); }
