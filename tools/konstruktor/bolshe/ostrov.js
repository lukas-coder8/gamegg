const fs = require('fs'), O = require('../ostrov/obshee.js'), { glue, toks, FH, FV } = require('./skleit.js'), { finish: sea } = require('./port.js'), { finish } = require('../ostrov/otdelka.js'), { rng } = require('../port-main/podbor.js'), P = __dirname + '/../../../', F = require(P + 'tools/levels-file.js');
const A = F.read(P + 'src/levels/levels.js'), OLD = JSON.parse(fs.readFileSync(__dirname + '/ostrov-yadra.json', 'utf8')), ROOMS = JSON.parse(fs.readFileSync(__dirname + '/ostrov-komnaty.json', 'utf8'));
const trim = (m) => { while (m.length > 3 && /^\/+$/.test(m[1])) m = m.slice(1); while (m.length > 3 && /^\/+$/.test(m[m.length - 2])) m = m.slice(0, -1); while (m.every((r) => r[1] === '/')) m = m.map((r) => r.slice(1)); while (m.every((r) => r[r.length - 2] === '/')) m = m.map((r) => r.slice(0, -1)); return m.map((r, y) => (y === 0 || y === m.length - 1 ? '/'.repeat(r.length) : r)); };
const flip = (q, f) => { let m = q.m, p = toks(q.plan); if (f.includes('h')) { m = m.map((r) => [...r].reverse().join('')); p = p.map((c) => FH[c] || c); } if (f.includes('v')) { m = [...m].reverse(); p = p.map((c) => FV[c] || c); } return { ...q, m, plan: p, ground: m.map((r) => q.g.repeat(r.length)) }; };
const get = (n) => { const q = OLD[n] || ROOMS[n], s = q.m.join(''); return { m: trim(q.m), plan: q.plan, need: n === 'ost-33' ? '' : n[0] === 'p' ? 'пx' : [...'xcЦ'].filter((c) => s.includes(c)).join('') }; };
const SPEC = { 'ost-26': ['ost-26', 'p1', 'c4'], 'ost-27': ['ost-27', 'p2', 'p3'], 'ost-28': ['c3', 'ost-28'], 'ost-30': ['p5', 'palm-1', 'ost-30'], 'ost-31': ['p4', 'f2', 'ost-31'], 'ost-32': ['f3', 'p6', 'ost-32'], 'ost-33': ['palm-1', 'ost-33'], 'ost-35': ['ost-35', 'palm-2', 'c1'] };
const hard = (m) => { const r = O.run(m, 200000); return r.ok || !/^NO|^НЕТ|NONE/.test(r.head); };
const ids = process.argv[2] ? process.argv[2].split(',') : Object.keys(SPEC), out = [], fl = ['', 'h', 'v', 'hv'], SEC = +(process.env.SEC || 25) * 1000;
for (const id of ids) {
  const old = A.levels.find((q) => q.id === id), base = SPEC[id].map(get), r = rng(+id.slice(4) * 131), T = Date.now(); let best = null, n = 0; const g0 = Math.floor(r() * 2);
  for (let seed = 1; Date.now() - T < SEC; seed++) { const z = glue(base.map((q, i) => flip({ ...q, g: '.,'[(i + g0) % 2] }, fl[Math.floor(r() * 4)])), 28, 19, seed, { tries: 40, limit: best ? best.area : 1e9, chapter: 'Остров', hard }); if (!z) continue; n++; best = { ...z, seed }; }
  if (!best) { console.log(id, old.name, 'НЕ ВЫШЛО'); continue; }
  for (const [x, y] of best.links.flat()) { best.box.a = Math.min(best.box.a, x - 1); best.box.b = Math.max(best.box.b, x + 2); best.box.c = Math.min(best.box.c, y - 1); best.box.d = Math.max(best.box.d, y + 2); }
  const cut = (m) => m.slice(best.box.c, best.box.d).map((q) => q.slice(best.box.a, best.box.b)), W = best.box.b - best.box.a + 2, pad = (m, c) => [c.repeat(W), ...m.map((q) => c + q + c), c.repeat(W)], gr = pad(cut(best.l.ground), '.'); const m0 = sea({ map: pad(cut(best.l.map), 'W') }, best.seed).map;
  let l = null; try { l = finish({ id, name: old.name, hint: old.hint, gr: (x, y) => gr[y][x], check: false, coins: 6, gems: 4, dens: 1, map: m0, plan: best.plan }); } catch (e) { console.log(id, e.message.slice(0, 200)); }
  console.log(id, old.name, W + 'x' + m0.length, 'вариантов', n, 'ходов', best.plan.length, l ? 'готов' : 'НЕ НАРЯЖЕН'); if (l) out.push(l);
}
fs.writeFileSync(process.env.OUT || '/tmp/p/ost-new.json', JSON.stringify(out.map((l) => ({ ...l, id: l.id + '-n' }))));
if (process.argv[3] === 'v-igru') { for (const l of out) A.levels[A.levels.findIndex((q) => q.id === l.id)] = l; F.write(P + 'src/levels/levels.js', A.levels, A.chapters); console.log('в игре', out.length); }
