const fs = require('fs'), O = require('../ostrov/obshee.js'), { toks, FH, FV, step, start, reach } = require('./skleit.js'), { finish: sea } = require('./port.js'), { finish } = require('../ostrov/otdelka.js'), { rng } = require('../port-main/podbor.js'), P = __dirname + '/../../../', F = require(P + 'tools/levels-file.js');
const K = JSON.parse(fs.readFileSync(__dirname + '/ostrov-bonusy.json', 'utf8')), N4 = [[1, 0], [-1, 0], [0, 1], [0, -1]], key = (x, y) => x + ',' + y;
const SPEC = { 'ost-42': ['pal-1', 'yaschik'], 'ost-44': ['cvety', 'pal-2', 'gnezdo'] };
const trim = (m) => { const e = (r) => /^\/+$/.test(r); while (e(m[1])) m = m.slice(1); while (e(m[m.length - 2])) m = m.slice(0, -1); while (m.every((r) => r[1] === '/')) m = m.map((r) => r.slice(1)); while (m.every((r) => r[r.length - 2] === '/')) m = m.map((r) => r.slice(0, -1)); return m; };
const flip = (q, f) => { let m = q.m, p = toks(q.plan); if (f.includes('h')) { m = m.map((r) => [...r].reverse().join('')); p = p.map((c) => FH[c] || c); } if (f.includes('v')) { m = [...m].reverse(); p = p.map((c) => FV[c] || c); } return { ...q, m, plan: p }; };
const lev = (m) => ({ ...O.lvl('ost-99', 'x', m), goals: ['exit'] }), find = (m, c) => { for (let y = 0; y < m.length; y++) { const x = m[y].indexOf(c); if (x >= 0) return [x, y]; } };
const split = (q) => { const s = start(lev(q.m)), [a, b] = find(q.m, 'Ю'); for (let i = 0; i < q.plan.length; i++) { step(s, q.plan[i]); if (s.hero.x === a && s.hero.y === b) return i + 1; } throw Error('нет реликвии'); };
function build(rooms, W, H, r, limit) {
  const pos = []; for (const q of rooms) { let ok = false; for (let j = 0; j < 40 && !ok; j++) { const w = q.m[0].length, h = q.m.length, x = Math.floor(r() * (W - w + 1)), y = Math.floor(r() * (H - h + 1)); if (pos.every((p) => x + w - 1 <= p.x || p.x + p.w - 1 <= x || y + h - 1 <= p.y || p.y + p.h - 1 <= y)) { pos.push({ x, y, w, h }); ok = true; } } if (!ok) return null; }
  const box = { a: Math.min(...pos.map((p) => p.x)), b: Math.max(...pos.map((p) => p.x + p.w)), c: Math.min(...pos.map((p) => p.y)), d: Math.max(...pos.map((p) => p.y + p.h)) }, bw = box.b - box.a, bh = box.d - box.c, area = bw * bh * (1 + 0.35 * Math.abs(bw / bh - 1.55)); if (area >= limit) return null;
  const last = rooms.length - 1, g = Array.from({ length: H }, () => Array(W).fill('/')); rooms.forEach((q, i) => q.m.forEach((row, y) => [...row].forEach((c, x) => { if (c !== '/') g[y + pos[i].y][x + pos[i].x] = (c === '@' || c === 'a') && i || c === 'Ю' && i < last ? '.' : c; })));
  const cell = (x, y) => (g[y] || [])[x], links = [], at = (i, c) => { const [x, y] = find(rooms[i].m, c); return [x + pos[i].x, y + pos[i].y]; };
  for (let i = 0; i < last; i++) {
    const zone = (i, c, bad) => { const s = [at(i, c)], z = new Set(s.map(String)); for (const [x, y] of s) for (const [a, b] of N4) { const n = key(x + a, y + b), d = cell(x + a, y + b); if (!z.has(n) && d === '.' ) { z.add(n); s.push([x + a, y + b]); } } return z; };
    const A = zone(i, 'Ю'), B = zone(i + 1, '@'), free = (x, y) => x > 0 && y > 0 && x < W - 1 && y < H - 1 && cell(x, y) === '/', nb = (x, y) => N4.map(([a, b]) => [x + a, y + b]).filter(([a, b]) => cell(a, b) && cell(a, b) !== '/');
    const q = [], from = new Map(); for (const k of A) { const [x, y] = k.split(',').map(Number); for (const [a, b] of N4) { const n = key(x + a, y + b); if (free(x + a, y + b) && nb(x + a, y + b).length === 1 && !from.has(n)) { from.set(n, null); q.push([x + a, y + b]); } } } q.sort(() => r() - 0.5); let end = null;
    for (const [x, y] of q) { const near = nb(x, y), pr = from.get(key(x, y)); if (pr !== null && near.length === 1 && B.has(String(near[0]))) { const p = [[x, y]]; let k = pr; while (k) { p.push(k.split(',').map(Number)); k = from.get(k); } if (p.length >= 3 && p.length <= 14) { end = p.reverse(); break; } } if (pr !== null && near.length) continue; for (const [a, b] of N4) { const n = key(x + a, y + b); if (from.has(n) || !free(x + a, y + b) || nb(x + a, y + b).length > 1) continue; from.set(n, key(x, y)); q.push([x + a, y + b]); } }
    if (!end) return null; for (const [x, y] of end) g[y][x] = '.'; links.push(end);
  }
  const map = g.map((q) => q.join('')), s = start(lev(map)), plan = [], put = (c) => { step(s, c); plan.push(c); return !s.lost; }, go = (t) => { const w = reach(s).get(String(t)); return w != null && [...w].every(put); }, cut = rooms.map(split);
  for (let i = 0; i <= last; i++) { if (!go(at(i, '@'))) return null; for (const c of i < last ? rooms[i].plan.slice(0, cut[i]) : rooms[i].plan) if (!put(c)) return null; }
  if (s.objects.some((o) => o.type === 'parrot' && o.awake)) put('q');
  for (let i = last - 1; i >= 0; i--) { if (!go(at(i, 'Ю'))) return null; for (const c of rooms[i].plan.slice(cut[i])) if (!put(c)) return null; }
  if (!Replay.run(lev(map), plan.join('')).won) return null; return { map, plan: plan.join(''), pos, box, area, links };
}
const ids = process.argv[2] ? process.argv[2].split(',') : Object.keys(SPEC), out = [], fl = ['', 'h', 'v', 'hv'], A = F.read(P + 'src/levels/levels.js'), SEC = +(process.env.SEC || 25) * 1000;
for (const id of ids) {
  const old = A.levels.find((q) => q.id === id), base = SPEC[id].map((k, i) => ({ ...K[k], m: trim(K[k].m), g: ',.'[(i + (id === 'ost-42')) % 2] })), r = rng(+id.slice(4) * 77), T = Date.now(); let best = null, n = 0;
  while (Date.now() - T < SEC) { const rooms = base.map((q) => flip(q, fl[Math.floor(r() * 4)])), z = build(rooms, 28, 21, r, best ? best.area : 1e9); if (z && !z.map.some((q, y) => [...q].some((c, x) => 'aЮ@'.includes(c) && (z.map[y + 1] || [])[x] === 'Ц'))) { best = { ...z, rooms }; n++; } }
  if (!best) { console.log(id, 'НЕ ВЫШЛО'); continue; }
  const b = best.box; for (const [x, y] of best.links.flat()) { b.a = Math.min(b.a, x - 1); b.b = Math.max(b.b, x + 2); b.c = Math.min(b.c, y - 1); b.d = Math.max(b.d, y + 2); }
  const W = b.b - b.a + 2, m0 = ['W'.repeat(W), ...best.map.slice(b.c, b.d).map((q) => 'W' + q.slice(b.a, b.b) + 'W'), 'W'.repeat(W)], gr = (x, y) => { let v = [1e9, '.']; best.rooms.forEach((q, i) => { const p = best.pos[i], dx = Math.max(p.x - b.a + 1 - x, 0, x - (p.x + p.w - b.a)), dy = Math.max(p.y - b.c + 1 - y, 0, y - (p.y + p.h - b.c)); if (dx + dy < v[0]) v = [dx + dy, q.g]; }); return v[1]; };
  let l = null; try { l = finish({ id, name: old.name, hint: old.hint, section: 'bonus', extra: { goals: ['exit'] }, gr, check: false, coins: id === 'ost-44' ? 10 : 8, gems: 3, dens: 1.2, map: sea({ map: m0 }, 7).map, plan: best.plan }); } catch (e) { console.log(e.message.slice(0, 200)); }
  console.log(id, old.name, W + 'x' + m0.length, 'вариантов', n, 'ходов', best.plan.length, l ? 'готов' : 'НЕ НАРЯЖЕН'); if (l) out.push(l);
}
fs.writeFileSync(process.env.OUT || '/tmp/p/bon.json', JSON.stringify(out.map((l) => ({ ...l, id: l.id + '-n' }))));
