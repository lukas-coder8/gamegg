const fs = require('fs'), { P, run, sub, lvl } = require('./obshee.js'), { rng } = require('./poisk.js');
const D = { U: 'up', D: 'down', L: 'left', R: 'right' }, N4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const key = (x, y) => x + ',' + y;
const trace = (l, p) => { const s = Game.createState(l), used = new Set(), walk = []; const note = () => { used.add(key(s.hero.x, s.hero.y)); walk.push(key(s.hero.x, s.hero.y)); s.objects.forEach((o) => used.add(key(o.x, o.y))); s.tiles.forEach((r, y) => r.forEach((t, x) => { if (/trunk|stump/.test(t)) used.add(key(x, y)); })); }; const wait = (n) => { for (let i = 0; i < n; i++) { Game.tick(s, 0.05); Game.resolve(s); note(); } }; note();
  for (const c of p.match(/~\d+|./g)) { if (c[0] === '~') { wait(+c.slice(1)); continue; } if (D[c]) Game.tryMove(s, D[c]); else if (c === 'c') Game.place(s); else if (c === 'q') Game.whistle(s); else if (c === 'f') Game.gift(s); else if (c === '*') Game.remote(s); else if (c === '!') Game.use(s); for (let k = 0; k < 5; k++) Game.resolve(s); note(); } return { used, walk, s }; };
function finish({ id, name, map, plan, hint, gr = () => '.', tests = {}, coins = 4, gems = 3, hide = true, dens = 1, section, cap = 3000000, extra = {}, seeds = 600, check = true }) {
  const ground = map.map((r, y) => [...r].map((c, x) => gr(x, y)).join('')), base = { ...lvl(id, name, map), ground, ...extra };
  if (!plan) { const r = run(map, cap); if (!r.ok) throw Error(name + ': нет решения ' + r.head); plan = r.plan; }
  const { used, walk, s: end } = trace(base, plan); if (!Game.isWon(end)) throw Error(name + ': прохождение не ведёт к победе ' + end.lostBy);
  let fails = 0; const W = map[0].length, H = map.length, bonus = section === 'bonus', gold = coins + gems;
  for (let seed = 1; seed < seeds; seed++) {
    const q = rng(seed * 57 + id.length * 7), g = map.map((z) => [...z]), start = walk[0], own = (x, y) => map[y][x] === '.' && !used.has(key(x, y));
    const near = (x, y) => N4.some(([a, b]) => 'GUVTPQdcbxфЦпKEaЮΛ123456A'.includes(map[y + b][x + a]));
    for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) if (own(x, y) && !near(x, y) && N4.filter(([a, b]) => g[y + b][x + a] === '/').length >= 2 && q() < 0.6) g[y][x] = '/';
    for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) if (g[y][x] === '.' && own(x, y) && !near(x, y)) { const nb = N4.map(([a, b]) => g[y + b][x + a]); if (nb.includes('Y') || nb.includes('*')) continue; if (q() < dens * (nb.includes('/') || nb.includes('W') ? 0.34 : 0.1)) g[y][x] = q() < 0.55 ? 'Y' : '*'; }
    if (map.some((row, y) => [...row].some((c, x) => c === '.' && g[y][x] === '.' && N4.some(([a, b]) => map[y + b][x + a] === '.') && N4.every(([a, b]) => '/Y*fTЦWp'.includes(g[y + b][x + a]))))) continue;
    for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) if (g[y][x] === '/' && Math.min(x, W - 1 - x) + Math.min(y, H - 1 - y) <= 3) { let ok = true; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) if (!'/W~'.includes(g[y + b][x + a]) || (g[y + b][x + a] === 'W' && !(x + a <= 0 || y + b <= 0 || x + a >= W - 1 || y + b >= H - 1))) ok = false; if (ok) g[y][x] = '~'; }
    g.forEach((z, y) => z.forEach((c, x) => { if (c === '~') g[y][x] = 'W'; }));
    const top = map.map((r) => [...r].map(() => '.')), at = [], first = new Map(); walk.forEach((k, i) => first.has(k) || first.set(k, i));
    let hidden = 0;
    if (gold) {
      if (hide) { const c = []; map.forEach((r, y) => [...r].forEach((ch, x) => { if ('cdb'.includes(ch) && first.has(key(x, y))) c.push([x, y]); })); if (c.length) { const [x, y] = c[Math.floor(q() * c.length)]; top[y][x] = q() < 0.5 && coins ? '$' : gems ? 'o' : '$'; hidden = 1; at.push([x, y]); } }
      const cells = [...first.keys()].filter((k) => { const [x, y] = k.split(',').map(Number); return map[y][x] === '.' && k !== start && !'aЦ'.includes(map[y + 1][x]); }); let c = coins - (hidden && top.some((r) => r.includes('$')) ? 1 : 0), o = gems - (hidden && top.some((r) => r.includes('o')) ? 1 : 0), far = 5;
      const list = cells.map((k) => [q(), k]).sort((a, b) => a[0] - b[0]).map((z) => z[1]);
      for (; far > 1 && c + o > 0; far--) for (const k of list) { if (c + o <= 0) break; const [x, y] = k.split(',').map(Number); if (at.some(([a, b]) => Math.abs(a - x) + Math.abs(b - y) < far)) continue; at.push([x, y]); if (o > 0 && (c <= 0 || q() < 0.45)) { g[y][x] = 'o'; o--; } else { g[y][x] = '$'; c--; } }
      if (c + o > 0) continue;
    }
    const m = { id, name, chapter: 'Остров', ...(section ? { section } : {}), ...extra, ...(hint ? { hint } : {}), status: 'verified', solution: plan, ground, ...(hidden ? { top: top.map((r) => r.join('')) } : {}), map: g.map((z) => z.join('')) };
    if (bonus) { const t = (r) => r.replace(/\$/g, 'Г').replace(/o/g, 'Ф'); m.map = m.map.map(t); if (m.top) m.top = m.top.map(t); }
    if (!Replay.run(m, plan).won) continue; const e = trace(m, plan).s; if (bonus ? e.items.some((i) => i.type !== 'stick') || e.loot.nugget !== coins || e.loot.fossil !== gems : e.items.some((i) => i.type === 'coin' || i.type === 'gem') || e.coins !== coins || e.gems !== gems) continue;
    if (check) { let bad = ''; for (const k in tests) { const r = run(sub(m.map, tests[k]), cap); console.log('   ' + name + ', без ' + k + ':', r.head); if (r.ok) bad += k; } if (bad) { console.log('ОБХОД', bad); if (++fails > 4) throw Error(name + ': обход'); continue; } }
    console.log(id, name, 'готов, зерно', seed, bonus ? JSON.stringify(e.loot) : 'монетки ' + e.coins + ' кристаллы ' + e.gems); return m;
  }
  throw Error(name + ': не украсилось');
}
const F = require(P + 'tools/levels-file.js');
function save(list) { const p = P + 'src/levels/levels.js', b = F.read(p), ids = new Set(list.map((l) => l.id)); let rest = b.levels.filter((l) => !ids.has(l.id)); const ch = b.chapters.map((c) => c.name), k = ch.indexOf('Остров'); const S = { tutorial: 0, main: 1, bonus: 2 }; const mine = rest.filter((l) => l.chapter === 'Остров').concat(list); rest = rest.filter((l) => l.chapter !== 'Остров'); const pos = (l) => (S[l.section || 'main'] ? +l.id.split('-')[1] : 0); const srt = mine.map((l, i) => [l, i]).sort((a, z) => S[a[0].section || 'main'] - S[z[0].section || 'main'] || pos(a[0]) - pos(z[0]) || a[1] - z[1]).map((z) => z[0]); let at = rest.length; for (let i = 0; i < rest.length; i++) if (ch.indexOf(rest[i].chapter) > k) { at = i; break; } rest.splice(at, 0, ...srt); F.write(p, rest, b.chapters); console.log(srt.map((l) => l.id + ' ' + l.name).join(', ')); }
module.exports = { finish, save, trace };
