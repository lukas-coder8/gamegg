const fs = require('fs'), { solve, gold, reach, act, settle } = require('./reshatel.js'), { build, rng, T } = require('./zamysly.js'), cel = require('./cel.js');
const F = require('../../levels-file.js'), p = require('path').join(__dirname, '../../../src/levels/levels.js');
const V = [['koty', 48, 'Рыбный ящик пахнет, но всё-таки он ящик. Что ещё он умеет?'], ['kren', 121, 'Ящики едут все сразу. Кто из них может придержать другого?'], ['bilet', 102, 'Туда перебраться легко. А обратно на чём?'], ['taynik', 10, 'Рыба нужна не только коту. И подумай про обратную дорогу заранее.']];
const out = [];
for (const [k, seed, hint] of V) {
  const l = build(k, seed), est = T[k].put.some((q) => q[0] === 'ё') ? cel(k) : null, r = solve(l, { cap: 20000, est });
  if (!r.ok || !r.won) throw Error(k);
  for (const c in T[k].need) { const m = { ...l, map: l.map.map((x) => x.split(c).join(c === 'Й' ? 'W' : '.')) }, q = solve(m, { cap: 45000 }); console.log('  ', k, 'без', T[k].need[c], q.ok ? 'РЕШАЕТСЯ' : q.over ? 'не досчитал' : 'нет'); }
  const s = Game.createState(l), seen = new Set(), used = new Set(), W = s.w; settle(s);
  const note = () => { for (const c of reach(s).keys()) if (s.tiles[(c / W) | 0][c % W] !== 'gangway') seen.add(c); s.objects.forEach((o) => used.add(o.y * W + o.x)); }; note(); for (const c of r.plan) { act(s, c); settle(s); note(); }
  let done = null;
  for (let z = 1; z < 400 && !done; z++) {
    const q = rng(z * 31 + seed), g = l.map.map((x) => [...x]), put = [], cells = [...seen].filter((c) => g[(c / W) | 0][c % W] === '.' && !used.has(c)).sort(() => q() - 0.5);
    for (const [ch, n, d] of [['Ф', 3, 5], ['Г', 5, 3]]) { let m = 0; for (const c of cells) { const x = c % W, y = (c / W) | 0; if (m < n && put.every(([a, b]) => Math.abs(a - x) + Math.abs(b - y) >= d)) { g[y][x] = ch; put.push([x, y]); m++; } } }
    if (put.length < 7) continue;
    const L = { ...l, map: g.map((x) => x.join('')) }; let G; try { G = gold(L, r.plan); } catch (e) { continue; } if (!G.won || G.left) continue;
    done = { ...L, hint, status: 'verified', solution: G.plan }; console.log(l.id, l.name, 'действий', r.acts, 'сокровищ', put.length);
  }
  if (!done) throw Error('сокровища ' + k); out.push(done);
}
fs.writeFileSync('/tmp/pbon.json', JSON.stringify(out));
if (process.argv[2] === 'v-igru') { const b = F.read(p), ids = new Set(out.map((l) => l.id)); F.write(p, b.levels.filter((l) => !ids.has(l.id)).concat(out), b.chapters); }
