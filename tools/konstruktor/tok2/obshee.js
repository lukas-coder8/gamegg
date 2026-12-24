const fs = require('fs'), path = require('path'), { spawnSync } = require('child_process');
const B = require('../bonus2.js'); const root = path.join(__dirname, '../../..');
(0, eval)(fs.readFileSync(path.join(root, 'src/levels/levels.js'), 'utf8'));
const N = { U: 'up', D: 'down', L: 'left', R: 'right' };
const KIND = Game.WIRE_KIND;
function reach(s) {
  const W = s.w, seen = new Map([[s.hero.y * W + s.hero.x, null]]), q = [s.hero.y * W + s.hero.x], occ = new Set(s.objects.map((o) => o.y * W + o.x));
  const V = { U: [0, -1], D: [0, 1], L: [-1, 0], R: [1, 0] };
  for (const c of q) { const x = c % W, y = (c / W) | 0; if (Game.beltAt(s, x, y)) continue;
    for (const d in V) { const a = x + V[d][0], b = y + V[d][1], n = b * W + a, t = Game.tileAt(s, a, b); if (seen.has(n) || occ.has(n) || t === 'pool' || t === 'lava' || t === 'sand' || t === 'branch' || Game.beltAt(s, a, b) || !Game.heroCanStand(s, a, b) || (KIND[t] && Game.wireOn(s, KIND[t]))) continue; seen.set(n, [c, d]); q.push(n); } }
  return seen;
}
const path2 = (r, k) => { let p = ''; while (r.get(k)) { const [a, d] = r.get(k); p = d + p; k = a; } return p; };
const settle = (s) => { for (let k = 0; k < 6; k++) { Game.resolve(s); let i = 0; while (Game.hasLitDynamite(s) && i++ < 160) { Game.tick(s, 0.05); Game.resolve(s); } } };
const show = (s) => s.tiles.map((r, y) => r.map((t, x) => { const o = s.objects.find((q) => q.x === x && q.y === y); return s.hero.x === x && s.hero.y === y ? '@' : o ? o.type[0] : Game.heroCanStand(s, x, y) ? '.' : /arrow/.test(t) ? '~' : '/'; }).join('')).join('\n');
function walk(l, steps, collect) {
  const s = Game.createState(l); settle(s); let out = '';
  const mv = (c) => {
    const lit = false; const ok = c === 'c' ? Game.place(s) : c === '*' ? Game.remote(s) : c === 'r' ? Game.lever(s) : c === '!' ? Game.use(s) : Game.tryMove(s, N[c]).moved;
    out += c + (c === '*' ? '~80' : c === 'r' ? '~80' : ''); settle(s);
    if (!ok || s.lost) throw Error(`${s.lost ? 'гибель ' + s.lostBy : 'не вышло'} «${c}» у ${s.hero.x},${s.hero.y}\n${show(s)}`);
  };
  const grab = () => { if (!collect || s.left) return; for (;;) { if (Game.beltAt(s, s.hero.x, s.hero.y)) return; const r = reach(s); let b = null; for (const i of s.items) { if (i.type === 'stick') continue; const k = i.y * s.w + i.x; if (!r.has(k)) continue; const p = path2(r, k); if (b === null || p.length < b.length) b = p; } if (b === null) return; const h = s.hero.y * s.w + s.hero.x; for (const q of b) mv(q); for (const q of path2(reach(s), h)) mv(q); } };
  for (const [x, y, a] of steps) {
    grab();
    if (x != null) { const r = reach(s), k = y * s.w + x; if (!r.has(k)) throw Error(`не дойти ${x},${y} от ${s.hero.x},${s.hero.y} перед «${a}»\n${show(s)}`); for (const q of path2(r, k)) mv(q); }
    for (const q of a) { mv(q); }
  }
  return { s, plan: out };
}
const MAP = { 'щ': 'h', 'ж': 'a', 'ъ': 'i', 'з': 'p', 'ы': 'z', 'и': ';', 'Щ': 'B', 'Ъ': 'F', 'Ы': '+', 'C': 'n', '(': 'k', '[': '=', 'p': 'N', ')': 'K', ']': '~', '>': 'r', '<': 'l', '^': 'u', 'v': 't', 'Ж': 'Z', 'Ч': 'C', '←': '{', '→': '}', '↑': '[', '↓': ']', '$': '.', 'o': '.', 'Г': '.', 'Ф': '.', 'Ю': 'T', 'a': '/', 'Δ': '1' };
const cpp = (l, { cap = 3000000, ban = '', ed = [], sec = 200, bonus } = {}) => {
  const m = l.map.map((r) => [...r].map((c) => MAP[c] || c)); for (const [x, y, c] of ed) m[y][x] = MAP[c] || c;
  let rows = m.map((r) => r.join('')); if (bonus || l.section === 'bonus') { const w = rows[0].length; rows.push('/dA'.padEnd(w, '/'), '/'.repeat(w)); }
  const t = Date.now(), r = spawnSync(path.join(__dirname, '../s'), [String(cap), ban], { input: rows.join('\n') + '\n', env: { ...process.env, NOLIVE: '1', ALLPOS: '1' }, maxBuffer: 1e8, timeout: sec * 1000 });
  const o = (r.stdout || '').toString().trim().split('\n'); return { head: o[0] || 'ВРЕМЯ', plan: o[1] || '', sec: Math.round((Date.now() - t) / 1000) };
};
const report = (l, tests, opt) => { for (const [n, ed, o] of tests) { const q = cpp(l, { ...opt, ...o, ed }); console.log('  ', n + ':', q.head, q.sec + 'с', /^OK/.test(q.head) ? q.plan : ''); } };
const mk = (id, name, map, extra = {}) => { const W = Math.max(...map.map((r) => r.length)); for (const [i, r] of map.entries()) if (r.length !== W) console.log('СТРОКА', i, r.length, 'из', W, r); return { id, name, chapter: 'Электростанция', status: 'verified', ground: map.map((r) => '.'.repeat(r.length)), map, ...extra }; };
const done = (l, steps) => { try { walk(l, steps, false); const g = walk(l, steps, true); l.solution = g.plan; const w = Replay.run(l, g.plan); console.log(l.name, 'победа', w.won, w.lostBy || '', 'монетки', g.s.coins + '/' + g.s.coinsTotal, 'кристаллы', g.s.gems + '/' + g.s.gemsTotal, l.section === 'bonus' ? JSON.stringify(g.s.loot) + '/' + JSON.stringify(g.s.lootTotal) : ''); return w.won; } catch (e) { console.log(l.name, e.message); return false; } };
const holst = (W, H) => { const g = Array.from({ length: H }, () => Array(W).fill('/')); return { g, box: (a, b, c, d, ch = '.') => { for (let y = b; y <= d; y++) for (let x = a; x <= c; x++) g[y][x] = ch; }, put: (x, y, t) => [...t].forEach((c, i) => { if (c !== '_') g[y][x + i] = c; }), col: (x, y, t) => [...t].forEach((c, i) => { if (c !== '_') g[y + i][x] = c; }), map: () => g.map((q) => q.join('')) }; };
module.exports = { holst, walk, cpp, report, mk, done, show, reach };
