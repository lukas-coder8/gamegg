// Проверка уровней на проходимость: npm run check (или node tools/check-levels.js 3 — только уровень 3).
// Проверяет уровни из levels.js, с ключом --drafts — черновики (src/levels/chernoviki.json).
// Большие уровни нового вида перебор может не осилить — тогда пишет «не досчитал».
// Старые уровни (с '#'): перебор толчков шашек и ящиков.
// Уровни нового вида: перебор шагов настоящим движком игры (вода, брёвна, сук, ящики,
// плиты, стрелки) с подсказкой «далеко ли шашки от решёток».
// Ищем, как пройти уровень одним нажатием на ТНТ; решение потом проигрывается движком (game.js).
const path = require('path');
const fs = require('fs');
global.window = global;
const root = path.join(__dirname, '..');
require(path.join(root, 'src/js/game.js'));
require(path.join(root, 'src/js/replay.js'));
const rawArgs = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const fileArg = rawArgs.find((a) => !/^\d+$/.test(a));
const args = [rawArgs.find((a) => /^\d+$/.test(a)), fileArg];
const onlySolutions = process.argv.includes('--solutions');
const withDrafts = process.argv.includes('--drafts') || onlySolutions;
// Можно указать свой файл уровней: node tools/check-levels.js 3 мой-файл.js
require(path.resolve(args[1] || path.join(root, 'src/levels/levels.js')));
if (!args[1]) {
  const load = (f) => {
    try {
      return JSON.parse(fs.readFileSync(path.join(root, 'src/levels', f), 'utf8'));
    } catch (e) {
      return [];
    }
  };
  if (withDrafts) for (const lv of load('chernoviki.json')) LEVELS.push({ ...lv, from: 'черновик' });
}
const only = args[0] ? Number(args[0]) - 1 : null;
const LIMIT = 4_000_000;
const LIMIT_NEW = 300_000;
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
  if (!Game.isClassic(def.map)) return solveNew(def);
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
      // цель: все клетки задеты, и герой может нажать ТНТ (пробел вплотную), стоя не у шашки
      const dyn = st.ps.filter((_, i) => types[i] === 'd');
      if (cages.every((c) => dyn.some((d) => near(c, d)))) {
        const dx = det % w, dy = (det / w) | 0;
        for (const [ddx, ddy] of DIR) {
          const s = (dy - ddy) * w + dx - ddx; // клетка вплотную к ТНТ
          if (r.has(s) && !dyn.some((d) => near(d, s))) {
            let plan = walk(r, s) + '!', cur = k;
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

// ---------- Уровни нового вида: перебор шагов движком игры ----------

const MOVES = [['up', 'U'], ['down', 'D'], ['left', 'L'], ['right', 'R']];

function clone(s) {
  return {
    ...s,
    tiles: s.tiles.map((r) => r.slice()),
    objects: s.objects.map((o) => ({ ...o })),
    items: s.items.slice(),
    lamps: s.lamps.map((l) => ({ ...l })),
    placed: s.placed.slice(),
    hero: { ...s.hero },
    history: [],
  };
}

function solveNew(def) {
  const errors = [];
  let s0;
  try {
    s0 = Game.createState(def);
  } catch (e) {
    return { ok: false, reason: e.message, errors };
  }
  const all = def.map.join('');
  if (!/[@Egaq]/.test(all)) errors.push('нет героя');
  const nT = (all.match(/T/g) || []).length;
  const hasX = /x/.test(all);
  if (nT > 1 || (!nT && !hasX)) errors.push(nT ? 'ТНТ не один' : 'нет ТНТ');
  if (s0.friendsTotal !== 3) errors.push('друзей ' + s0.friendsTotal);
  const nX = (all.match(/x/g) || []).length;
  if (!nT && !nX) return { ok: false, reason: 'нет ящика ТНТ', errors };
  if (!s0.friendsTotal) return { ok: false, reason: 'нет друзей', errors };
  Game.resolve(s0);

  // Для каждого друга — клетки, где шашка заденет его клетку или решётку его загона (взрыв крестом).
  const cages = s0.objects.filter((o) => o.type === 'cage');
  const spots = new Map();
  for (const c of cages) {
    const hits = [[c.x, c.y], ...(c.gates || []).map((k) => k.split(',').map(Number))];
    const set = [];
    for (const [x, y] of hits) {
      for (const [dx, dy] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) {
        if (Game.tileAt(s0, x + dx, y + dy) !== 'water') set.push([x + dx, y + dy]);
      }
    }
    spots.set(c.id, set);
  }
  // Оценка: сколько шагов шашкам ещё ехать до своих друзей (по прямой).
  const h = (s) => {
    const dyn = s.objects.filter((o) => (o.type === 'dynamite' || o.type === 'single') && !o.sinking)
      .concat(s.items.filter((i) => i.type === 'stick'));
    if (s.sticks) dyn.push(s.hero);
    let sum = 0;
    for (const o of s.objects) {
      if (o.type !== 'cage') continue;
      let best = 99;
      for (const d of dyn) for (const [x, y] of spots.get(o.id)) best = Math.min(best, Math.abs(d.x - x) + Math.abs(d.y - y));
      sum += best;
    }
    return sum;
  };
  // «Простые» клетки: по ним герой ходит без последствий (не сук, не стрелка, без предмета).
  const PLAIN = { floor: 1, grass: 1, bridge: 1, broken: 1, plate: 1, rubble: 1 };
  const W = s0.w;
  function reach(s) {
    const occ = new Set(s.objects.map((o) => o.y * W + o.x));
    for (const i of s.items) if (i.type === 'stick') occ.add(i.y * W + i.x);
    const start = s.hero.y * W + s.hero.x;
    const seen = new Map([[start, null]]);
    // стоит на суке или на стрелке — любой шаг с последствиями, перебираем его отдельно
    if (!PLAIN[s.tiles[s.hero.y][s.hero.x]] || s.spots.length) return seen;
    const q = [start];
    for (let i = 0; i < q.length; i++) {
      const c = q[i];
      const x = c % W, y = (c / W) | 0;
      for (const [dx, dy, m] of DIR) {
        const nx = x + dx, ny = y + dy, n = ny * W + nx;
        if (seen.has(n) || occ.has(n) || !PLAIN[Game.tileAt(s, nx, ny)]) continue;
        seen.set(n, [c, m]);
        q.push(n);
      }
    }
    return seen;
  }
  const walk = (seen, to) => {
    let path = '';
    while (seen.get(to)) { const [p, m] = seen.get(to); path = m + path; to = p; }
    return path;
  };
  const key = (s, r) => {
    const objs = s.objects.filter((o) => o.type !== 'cage' && o.type !== 'detonator')
      .map((o) => o.type[0] + o.x + ',' + o.y).sort().join(';');
    const tiles = [];
    for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) {
      const t = s.tiles[y][x];
      if (t !== s0.tiles[y][x]) tiles.push(t[0] + x + ',' + y);
    }
    return Math.min(...r.keys()) + '|' + s.sticks + '|' + s.placed.join(',') + '|' + s.items.length + '|' + objs + '|' + tiles.join(';') + (s.spots.length ? '|' + (s.turn % 4) : '') + (s.sandSteps ? '|s' : '');
  };
  const det = s0.objects.find((o) => o.type === 'detonator') || { x: -9, y: -9 };
  // Встать вплотную к ТНТ, нажать пробел и досмотреть все взрывы.
  const boom = (s, cell) => {
    const c = clone(s);
    c.hero.x = cell % W;
    c.hero.y = (cell / W) | 0;
    if (!Game.use(c)) return false;
    for (let i = 0; i < 200 && Game.hasLitDynamite(c); i++) Game.tick(c, 0.05);
    return Game.isWon(c);
  };

  const r0 = reach(s0);
  const k0 = key(s0, r0);
  const seen = new Map([[k0, null]]);
  const heap = new Heap();
  heap.push(5 * h(s0), { s: s0, g: 0, k: k0 });
  while (heap.size) {
    const { s, g, k } = heap.pop();
    const r = reach(s);
    if (h(s) === 0) {
      for (const [dx, dy] of DIR) {
        const cell = (det.y + dy) * W + det.x + dx;
        if (!r.has(cell) || !boom(s, cell)) continue;
        let plan = walk(r, cell) + '!';
        let cur = k;
        while (seen.get(cur)) {
          const v = seen.get(cur);
          plan = v.m + plan;
          cur = v.prev;
        }
        return { ok: true, pushes: g, moves: plan.length, plan, states: seen.size, errors };
      }
    }
    // из каждой доступной клетки — каждый шаг «с последствиями»: толчок, на стрелку, на сук…
    for (const cell of r.keys()) {
      const x = cell % W, y = (cell / W) | 0;
      for (const [dx, dy, m] of DIR) {
        const tx = x + dx, ty = y + dy;
        if (r.has(ty * W + tx)) continue; // обычный шаг внутри области — уже учтён
        const c = clone(s);
        c.hero.x = x;
        c.hero.y = y;
        const dir = MOVES.find((mv) => mv[1] === m)[0];
        if (!Game.tryMove(c, dir).moved) continue;
        if (!Game.resolve(c)) continue; // кружит по стрелкам
        // все шашки утонули, а друзья ещё сидят — дальше смысла нет
        if (c.lost || !Game.boomsLeft(c)) continue;
        const nk = key(c, reach(c));
        if (seen.has(nk)) continue;
        seen.set(nk, { prev: k, m: walk(r, cell) + m });
        heap.push(g + 1 + 5 * h(c), { s: c, g: g + 1, k: nk });
      }
      const extra = [];
      if (s.sticks) extra.push(['c', (c) => Game.place(c)]);
      if (Math.abs(x - det.x) + Math.abs(y - det.y) === 1 && Game.dynamiteLeft(s)) extra.push(['!', (c) => {
        if (!Game.use(c)) return false;
        for (let i = 0; i < 200 && Game.hasLitDynamite(c); i++) Game.tick(c, 0.05);
        Game.resolve(c);
        return true;
      }]);
      if (Game.lastPlaced(s)) extra.push(['*', (c) => {
        if (!Game.remote(c)) return false;
        for (let i = 0; i < 200 && Game.hasLitDynamite(c); i++) Game.tick(c, 0.05);
        Game.resolve(c);
        return true;
      }]);
      for (const [m, doIt] of extra) {
        const c = clone(s);
        c.hero.x = x;
        c.hero.y = y;
        if (!doIt(c) || c.lost) continue;
        if (Game.isWon(c)) {
          let plan = walk(r, cell) + m;
          let cur = k;
          while (seen.get(cur)) {
            const v = seen.get(cur);
            plan = v.m + plan;
            cur = v.prev;
          }
          return { ok: true, pushes: g + 1, moves: plan.length, plan, states: seen.size, errors };
        }
        if (!Game.boomsLeft(c)) continue;
        const nk = key(c, reach(c));
        if (seen.has(nk)) continue;
        seen.set(nk, { prev: k, m: walk(r, cell) + m });
        heap.push(g + 1 + 5 * h(c), { s: c, g: g + 1, k: nk });
      }
    }
    if (seen.size > LIMIT_NEW) return { ok: false, reason: 'слишком много вариантов, не досчитал', errors };
  }
  return { ok: false, reason: 'решения нет', states: seen.size, errors };
}

const replay = (def, plan) => Replay.run(def, plan);

// Короткий вывод: проходится или нет, за сколько толчков, и само решение
// (U/D/L/R — шаги вверх/вниз/влево/вправо, ! — пробел у ящика ТНТ).
let failed = 0;
if (onlySolutions) {
  let ok = 0;
  let none = 0;
  LEVELS.forEach((def) => {
    const tag = `${def.name}${def.id ? ' [' + def.id + ']' : ''}${def.from ? ' (' + def.from + ')' : ''}`;
    if (!def.solution) {
      none++;
      console.log(`- ${tag}: нет записи`);
      return;
    }
    const r = Replay.run(def, def.solution);
    if (r.won) {
      ok++;
      console.log(`✓ ${tag}`);
    } else {
      failed++;
      const why = r.error || (r.lost ? 'герой проиграл' + (r.lostBy ? ' (' + r.lostBy + ')' : '') : 'победы нет');
      console.log(`✗ ${tag}: запись не ведёт к победе — ${why}`);
    }
  });
  console.log(`\nПроходимы: ${ok}, сломались: ${failed}, без записи: ${none}`);
  process.exit(failed ? 1 : 0);
}
LEVELS.forEach((def, i) => {
  if (only != null && i !== only) return;
  const goals = Array.isArray(def.goals) && def.goals.length ? def.goals : ['rescue'];
  if (def.sandbox || !goals.includes('rescue') || goals.some((g) => g !== 'rescue')) {
    console.log(`- ${i + 1}. ${def.name}: пропущен (${def.sandbox ? 'песочница, ' : ''}цели: ${goals.join(', ')})`);
    return;
  }
  const t0 = Date.now();
  const r = solve(def);
  const sec = ((Date.now() - t0) / 1000).toFixed(1);
  const warn = (r.errors.length ? `  [!] ${r.errors.join(', ')}` : '') + (def.from ? `  (${def.from})` : '');
  if (!r.ok) {
    failed++;
    console.log(`✗ ${i + 1}. ${def.name}: ${r.reason} (${sec} с)${warn}`);
    return;
  }
  const rp = replay(def, r.plan);
  if (!rp.won) failed++;
  console.log(
    `${rp.won ? '✓' : '✗'} ${i + 1}. ${def.name}: ${r.pushes} ${Game.isClassic(def.map) ? 'толчков' : 'ходов'}, ${r.moves} шагов (${sec} с)` +
      (rp.won ? '' : ' — движок не засчитал победу!') + warn
  );
  console.log(`     решение: ${r.plan}`);
});
process.exit(failed ? 1 : 0);
