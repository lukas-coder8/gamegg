const fs = require('fs'), path = require('path'), { L, game } = require('./ruki.js'), { walk } = require('./shagi.js'), { rng } = require('./glava.js'), P = path.join(__dirname, '../../../'), F = require(P + 'tools/levels-file.js');
const plans = fs.existsSync(__dirname + '/hody.json') ? JSON.parse(fs.readFileSync(__dirname + '/hody.json')) : {};
const ORDER = [
  ['vul-04', 'ostrovki'], ['vul-31', 'ochered'], ['vul-32', 'glyba', 'Гейзер подбрасывает только лёгкое. А если лететь некуда, шашка останется на месте.'],
  ['vul-33', 'odna'], ['vul-34', 'pozharnyj'], ['vul-35', 'bochka', 'Бочка бьёт и наискосок, даже через лаву.'], ['vul-36', 'desant', 'Глыба летать не умеет. Кто ещё не боится огня?'],
  ['vul-37', 'zabor', 'Одного предмета хватит, чтобы ток выключился насовсем. Подумай, как он туда попадёт.'], ['vul-07', 'pepel', 'На песке можно сделать только один шаг. Глыб две, и дела у них разные.'], ['vul-38', 'perebit'], ['vul-39', 'polet', 'Гейзер бросает всегда на одну и ту же клетку. Проверь, свободна ли она.'],
  ['vul-06', 'provod', 'Обратный гейзер тоже есть. Сначала ящик, потом всё остальное.'], ['vul-40', 'obed', 'Зубастик может перебросить и то, без чего на той стороне делать нечего.'], ['vul-12', 'toki', 'Один ящик поедет наверх, второй останется внизу. Реши сразу, какой где.'], ['vul-41', 'dve'],
];
module.exports = { ORDER };
const N = { U: 'up', D: 'down', L: 'left', R: 'right' };
const track = (l, plan) => { const s = Game.createState(l), used = new Set(), way = []; const note = () => { used.add(s.hero.x + ',' + s.hero.y); way.push(s.hero.x + ',' + s.hero.y); s.objects.forEach((o) => used.add(o.x + ',' + o.y)); }; note(); for (const c of plan.match(/~\d+|./g)) { if (c[0] === '~') { for (let i = 0; i < +c.slice(1); i++) { Game.tick(s, 0.05); Game.resolve(s); } continue; } if (N[c]) Game.tryMove(s, N[c]); else if (c === 'c') Game.place(s); else if (c === '*') Game.remote(s); else if (c === 'f') Game.gift(s); else if (c === '!') Game.use(s); for (let i = 0; i < 6; i++) Game.resolve(s); note(); } return { s, used, way }; };
const pad = (m, seed) => { const w = m[0].length, h = m.length, W = Math.max(20, w + 4), H = Math.max(15, h + 4), dx = (W - w) >> 1, dy = (H - h) >> 1, r = rng(seed), g = Array.from({ length: H }, () => Array(W).fill('H')); m.forEach((q, y) => [...q].forEach((c, x) => { g[y + dy][x + dx] = c; })); const ins = (x, y) => x >= dx - 1 && x <= dx + w && y >= dy - 1 && y <= dy + h; for (let k = 0; k < 14; k++) { let x = Math.floor(r() * W), y = Math.floor(r() * H); for (let i = 0; i < 3 + r() * 3; i++) { if (x >= 0 && y >= 0 && x < W && y < H && !ins(x, y)) g[y][x] = 'l'; if (r() < 0.6) (y < dy || y >= dy + h) ? x++ : y++; else (y < dy || y >= dy + h) ? y++ : x++; } } return g.map((q) => q.join('')); };
const NEAR = [[1, 0], [-1, 0], [0, 1], [0, -1]];
function dress(l, plan, seed, gems, coins) {
  for (let t = 0; t < 300; t++) {
    const r = rng(seed * 977 + t), g = l.map.map((q) => [...q]), { used, way } = track(l, plan), start = way[0];
    g.forEach((q, y) => q.forEach((c, x) => { if (c === 'Y' && r() < 0.4) q[x] = '*'; if (c !== '.' || used.has(x + ',' + y)) return; const n = NEAR.map(([a, b]) => (g[y + b] || [])[x + a]); if (n.some((k) => 'GUTPЬцdc&ґҐЇ@AxCp(ΩΨ)'.includes(k))) return; if (r() < (n.includes('H') ? 0.3 : 0.06)) q[x] = r() < 0.6 ? 'Y' : '*'; }));
    const seen = new Set([start]), st = [start]; while (st.length) { const [x, y] = st.pop().split(',').map(Number); for (const [a, b] of NEAR) { const k = (x + a) + ',' + (y + b); if (!seen.has(k) && !'HY*f/TЇ'.includes((g[y + b] || [])[x + a] || 'H')) { seen.add(k); st.push(k); } } }
    let bad = false; g.forEach((q, y) => q.forEach((c, x) => { if (c === '.' && !seen.has(x + ',' + y)) { if (used.has(x + ',' + y)) bad = true; else q[x] = 'Y'; } })); if (bad) continue;
    const ch = [], cells = [...new Set(way)].map((k) => [r(), k]).sort((a, b) => a[0] - b[0]).map((k) => k[1]);
    for (const k of cells) { const [x, y] = k.split(',').map(Number); if (ch.length < gems + coins && k !== start && g[y][x] === '.' && ch.every(([a, b]) => Math.abs(a - x) + Math.abs(b - y) > 3)) ch.push([x, y]); }
    if (ch.length < 5) continue; ch.forEach(([x, y], i) => { g[y][x] = i < gems ? 'o' : '$'; });
    const m = { ...l, map: g.map((q) => q.join('')), solution: plan }; if (!Replay.run(m, plan).won) continue; if (track(m, plan).s.items.length) continue; return m;
  }
  return null;
}
if (require.main === module) {
  const out = [];
  ORDER.forEach(([id, k, hint], i) => { const [name, , m] = L[k], base = game(m), map = pad(m, i * 31 + 7), l = { id, name, chapter: 'Вулкан', section: 'main', ...(hint ? { hint } : {}), status: 'verified', map, ground: map.map((q) => '-'.repeat(q.length)).slice() }; l.map = map.map((q) => [...q].map((c) => ({ z: 'ц', e: 'Ь', g: 'ґ', F: 'Ґ', B: 'Ї' }[c] || c)).join('')); if (!plans[k]) return console.log(k, 'НЕТ ХОДОВ'); if (!Replay.run(l, plans[k]).won) return console.log(k, 'ходы не сходятся'); const d = dress(l, plans[k], i + 3, 3, 4); console.log(id, name, d ? 'готов' : 'НЕ ВЫШЛО', map[0].length + '×' + map.length); if (d) out.push(d); });
  const fin = JSON.parse(fs.readFileSync(__dirname + '/final.json')), f = dress(fin, fin.solution, 5, 6, 8); console.log('финал', !!f); if (f) out.push(f);
  fs.writeFileSync('/tmp/glava.json', JSON.stringify(out));
  if (process.argv[2] === 'v-igru') { const p = P + 'src/levels/levels.js', b = F.read(p), all = new Map(out.map((l) => [l.id, l])), luch = b.levels.find((l) => l.id === 'vul-05'); b.levels = b.levels.filter((l) => !all.has(l.id) && l !== luch); let at = 0; b.levels.forEach((l, i) => { if (/^vul-/.test(l.id)) at = i + 1; }); b.levels.splice(at, 0, { ...luch, section: 'main' }, ...out); F.write(p, b.levels, b.chapters); console.log('в игре'); }
}
