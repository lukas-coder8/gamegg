// Проверка уровней на проходимость: npm run check (или node tools/check-levels.js 3 — только уровень 3).
// Перебирает толчки шашек и ящиков и ищет, как пройти уровень одним нажатием на ТНТ.
// Найденное решение потом проигрывается настоящим движком (game.js).
const path = require('path');
global.window = global;
const root = path.join(__dirname, '..');
require(path.join(root, 'src/js/game.js'));
// Можно указать свой файл уровней: node tools/check-levels.js 3 мой-файл.js
require(path.resolve(process.argv[3] || path.join(root, 'src/levels/levels.js')));
const only = process.argv[2] ? Number(process.argv[2]) - 1 : null;
const LIMIT = 4_000_000;
const DIR = [[0, -1, 'U'], [0, 1, 'D'], [-1, 0, 'L'], [1, 0, 'R']];

// Очередь с приоритетом (двоичная куча): достаёт состояние с наименьшей оценкой.
class Heap {
  constructor() { this.k = []; this.v = []; }
  get size() { return this.k.length; }
  push(key, val) {
    const { k, v } = this;
    let i = k.length;
    k.push(key); v.push(val);
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (k[p] <= k[i]) break;
      [k[p], k[i]] = [k[i], k[p]]; [v[p], v[i]] = [v[i], v[p]];
      i = p;
    }
  }
  pop() {
    const { k, v } = this;
    const top = v[0];
    const lk = k.pop(), lv = v.pop();
    if (k.length) {
      k[0] = lk; v[0] = lv;
      let i = 0;
      for (;;) {
        const a = 2 * i + 1, b = a + 1;
        let m = i;
        if (a < k.length && k[a] < k[m]) m = a;
        if (b < k.length && k[b] < k[m]) m = b;
        if (m === i) break;
        [k[m], k[i]] = [k[i], k[m]]; [v[m], v[i]] = [v[i], v[m]];
        i = m;
      }
    }
    return top;
  }
}

function solve(def) {
  const rows = def.map;
  const h = rows.length;
  const w = Math.max(...rows.map((r) => r.length));
  const at = (x, y) => (rows[y] || '')[x] || ' ';
  const wall = (x, y) => ' #%'.includes(at(x, y));
  let hero, cages = [], det = null;
  const movable = [];
  const errors = [];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const c = at(x, y);
    if (c === '@') hero = y * w + x;
    else if (c === 'd' || c === 'c') movable.push({ t: c, p: y * w + x });
    else if (c === 'T') { if (det != null) errors.push('два ТНТ'); det = y * w + x; }
    else if (c >= '1' && c <= '9') cages.push(y * w + x);
  }
  if (rows.length !== 12 || rows.some((r) => r.length !== 15)) errors.push('размер не 15×12');
  if (cages.length !== 3) errors.push('друзей ' + cages.length);
  if (det == null) errors.push('нет ТНТ');
  const blocked = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (wall(x, y)) blocked[y * w + x] = 1;
  for (const c of [...cages, det]) blocked[c] = 1;
  // шашки идут первыми, ящики за ними; внутри группы позиции отсортированы —
  // одинаковые предметы взаимозаменяемы, порядок не важен
  movable.sort((a, b) => (a.t === b.t ? 0 : a.t === "d" ? -1 : 1));
  const types = movable.map((m) => m.t);
  const nDyn = types.filter((t) => t === "d").length;
  const canon = (ps) => [...ps.slice(0, nDyn).sort((a, b) => a - b), ...ps.slice(nDyn).sort((a, b) => a - b)];
  const deadCorner = (p) => {
    const x = p % w, y = (p / w) | 0;
    const v = wall(x, y - 1) || wall(x, y + 1);
    const hz = wall(x - 1, y) || wall(x + 1, y);
    return v && hz && !cages.some((c) => near(c, p));
  };
  const near = (a, b) => Math.abs((a % w) - (b % w)) <= 1 && Math.abs(((a / w) | 0) - ((b / w) | 0)) <= 1;

  function reach(hp, ps) {
    const occ = new Set(ps);
    const seen = new Map([[hp, null]]);
    const q = [hp];
    for (let i = 0; i < q.length; i++) {
      const c = q[i];
      const x = c % w, y = (c / w) | 0;
      for (const [dx, dy, m] of DIR) {
        const n = (y + dy) * w + x + dx;
        if (blocked[n] || occ.has(n) || seen.has(n)) continue;
        seen.set(n, [c, m]);
        q.push(n);
      }
    }
    return seen;
  }
  function walk(seen, to) {
    let s = '';
    while (seen.get(to)) { const [p, m] = seen.get(to); s = m + s; to = p; }
    return s;
  }

  const key = (r, ps) => Math.min(...r.keys()) + '|' + ps.join(',');
  const start = canon(movable.map((m) => m.p));
  const r0 = reach(hero, start);
  const visited = new Map([[key(r0, start), null]]);
  // Сколько толчков минимум ещё нужно, чтобы у каждой клетки оказалась шашка.
  // Сначала пробуем ходы, после которых эта оценка меньше, — так решение
  // находится быстро даже на просторных уровнях. Перебор при этом полный:
  // если решения нет, скрипт честно это скажет (просто дольше).
  // Для каждой клетки-тюрьмы заранее считаем по стенам: сколько толчков
  // нужно, чтобы довезти шашку с любого места до соседства с этой клеткой.
  // Считаем от цели назад: шашку можно было толкнуть в t из t-d,
  // если герой стоял в t-2d.
  const pushDist = cages.map((c) => {
    const dist = new Int32Array(w * h).fill(-1);
    const q = [];
    for (let p = 0; p < w * h; p++) if (!blocked[p] && near(c, p)) { dist[p] = 0; q.push(p); }
    for (let i = 0; i < q.length; i++) {
      const t = q[i];
      const x = t % w, y = (t / w) | 0;
      for (const [dx, dy] of DIR) {
        const from = (y - dy) * w + x - dx;
        const heroAt = (y - 2 * dy) * w + x - 2 * dx;
        if (y - 2 * dy < 0 || y - 2 * dy >= h || x - 2 * dx < 0 || x - 2 * dx >= w) continue;
        if (blocked[from] || blocked[heroAt] || dist[from] >= 0) continue;
        dist[from] = dist[t] + 1;
        q.push(from);
      }
    }
    return dist;
  });
  // шашка там, откуда её не довезти ни до одной клетки, бесполезна
  const useless = (p) => pushDist.every((d) => d[p] < 0);
  const pushesLeft = (ps) => {
    let sum = 0;
    for (const dist of pushDist) {
      let best = 1e6;
      for (let i = 0; i < nDyn; i++) if (dist[ps[i]] >= 0) best = Math.min(best, dist[ps[i]]);
      sum += best;
    }
    return sum;
  };
  const heap = new Heap();
  heap.push(3 * pushesLeft(start), { hp: hero, ps: start, g: 0 });
  while (heap.size) {
    {
      const st = heap.pop();
      const depth = st.g;
      const r = reach(st.hp, st.ps);
      const k = key(r, st.ps);
      // цель: все клетки задеты, и герой может нажать ТНТ, стоя не у шашки
      const dyn = st.ps.filter((_, i) => types[i] === 'd');
      if (cages.every((c) => dyn.some((d) => near(c, d)))) {
        const dx = det % w, dy = (det / w) | 0;
        for (const [ddx, ddy] of DIR) {
          const s = (dy - ddy) * w + dx - ddx; // клетка, откуда герой шагает в ТНТ
          if (r.has(s) && !dyn.some((d) => near(d, s))) {
            const dirChar = DIR.find(([a, b]) => a === ddx && b === ddy)[2];
            let plan = walk(r, s) + dirChar, cur = k;
            while (visited.get(cur)) { const v = visited.get(cur); plan = v.moves + plan; cur = v.prev; }
            return { ok: true, pushes: depth, moves: plan.length, plan, states: visited.size, errors };
          }
        }
      }
      for (let i = 0; i < st.ps.length; i++) {
        const p = st.ps[i];
        const x = p % w, y = (p / w) | 0;
        for (const [dx, dy, m] of DIR) {
          const from = (y - dy) * w + x - dx;
          const to = (y + dy) * w + x + dx;
          if (!r.has(from) || blocked[to] || st.ps.includes(to)) continue;
          // шашка в углу у стен больше не сдвинется — если рядом нет клетки, она пропала зря
          if (types[i] === 'd' && (deadCorner(to) || useless(to))) continue;
          let ps = st.ps.slice();
          ps[i] = to;
          ps = canon(ps);
          const r2 = reach(p, ps);
          const nk = key(r2, ps);
          if (visited.has(nk)) continue;
          visited.set(nk, { prev: k, moves: walk(r, from) + m });
          heap.push(depth + 1 + 3 * pushesLeft(ps), { hp: p, ps, g: depth + 1 });
        }
      }
      if (visited.size > LIMIT) return { ok: false, reason: 'слишком много вариантов, не досчитал', errors };
    }
  }
  return { ok: false, reason: 'решения нет', states: visited.size, errors };
}

// Проигрываем решение настоящими правилами игры.
function replay(def, plan) {
  const s = Game.createState(def);
  const M = { U: 'up', D: 'down', L: 'left', R: 'right' };
  for (const ch of plan) {
    Game.tryMove(s, M[ch]);
    for (let t = 0; t < 0.3; t += 0.05) Game.tick(s, 0.05);
  }
  for (let t = 0; t < 2; t += 0.05) Game.tick(s, 0.05);
  return { won: Game.isWon(s), lost: s.lost, freed: s.friendsFreed };
}

// Короткий вывод: проходится или нет, за сколько толчков, и само решение
// (U/D/L/R — шаги вверх/вниз/влево/вправо, последний шаг — нажатие на ТНТ).
let failed = 0;
LEVELS.forEach((def, i) => {
  if (only != null && i !== only) return;
  const t0 = Date.now();
  const r = solve(def);
  const sec = ((Date.now() - t0) / 1000).toFixed(1);
  const warn = r.errors.length ? `  [!] ${r.errors.join(', ')}` : '';
  if (!r.ok) {
    failed++;
    console.log(`✗ ${i + 1}. ${def.name}: ${r.reason} (${sec} с)${warn}`);
    return;
  }
  const rp = replay(def, r.plan);
  if (!rp.won) failed++;
  console.log(
    `${rp.won ? '✓' : '✗'} ${i + 1}. ${def.name}: ${r.pushes} толчков, ${r.moves} шагов (${sec} с)` +
      (rp.won ? '' : ' — движок не засчитал победу!') + warn
  );
  console.log(`     решение: ${r.plan}`);
});
process.exit(failed ? 1 : 0);
