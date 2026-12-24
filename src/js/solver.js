(function () {
  const G = () => (typeof window !== 'undefined' && window.Game) || globalThis.Game;
  const DIR = [[0, -1, 'U'], [0, 1, 'D'], [-1, 0, 'L'], [1, 0, 'R']];
  const MECH = {
    'шашки и ТНТ': /[dT]/, 'одиночный динамит': /x/, 'ящики': /[cю]/, 'сук': /K/, 'стрелки': /[\^>v<]/, 'плиты и ворота': /[PQUV]/,
    'кувшинки': /u/, 'течение и брёвна': /[IJMNq]/, 'плотина': /D/, 'омут': /h/, 'зыбучий песок': /S/, 'вагонетка': /[Rm]/,
    'осыпь': /O/, 'бочка': /b/, 'фонари': /[iF]/, 'прожектор': /[ZП]/, 'зеркала и световой замок': /[ИЛЭ]/, 'сторож': /Ш/, 'зелье': /Б/, 'тюремная стена': /[wen]/, 'ток': /[C(\[p)\]]/, 'лава': /l/, 'глыбы': /&/, 'зубастые цветы': /[Цц]/, 'портовый кот': /Я/, 'кран': /Й/, 'штурвал': /ш/, 'Мигалыч': /э/, 'пальма': /п/, 'горящий шнур': /Ґ/, 'гейзер': /Ь/, 'попугай': /ф/, 'доска на один раз': /ё/,
  };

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

function* solveClassic(def, limit) {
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
  let tick = 0;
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
      if (++tick % 500 === 0) yield visited.size;
      if (visited.size > limit) return { ok: false, reason: 'слишком много вариантов, не досчитал', errors };
    }
  }
  return { ok: false, reason: 'решения нет', states: visited.size, errors };
}

// ---------- Уровни нового вида: перебор шагов движком игры ----------

const STAND = { floor: 1, grass: 1, bridge: 1, broken: 1, wbroken: 1, plate: 1, rubble: 1, stoneRubble: 1, dry: 1, rails: 1, lantern: 1, plateB: 1, plateY: 1, plateY2: 1, plateY3: 1, breach: 1, hatch: 1, rope: 1,
  arrowU: 1, arrowR: 1, arrowD: 1, arrowL: 1, water: 1, pool: 1, curU: 1, curR: 1, curD: 1, curL: 1, basalt: 1, lava: 1, geyser: 1, cord: 1, cordX: 1, mark: 1, gangway: 1, stump: 1, trunk: 1, trunkW: 1 };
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

function* solveNew(def, limit, opts) {
  const errors = [];
  let s0;
  try {
    s0 = G().createState(def);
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
  G().resolve(s0);

  // Для каждого друга — клетки, где шашка заденет его клетку или решётку его загона (взрыв крестом).
  const cages = s0.objects.filter((o) => o.type === 'cage');
  const spots = new Map();
  for (const c of cages) {
    const hits = [[c.x, c.y], ...(c.gates || []).map((k) => k.split(',').map(Number))];
    const set = [];
    for (const [x, y] of hits) {
      for (const [dx, dy] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) {
        if (STAND[G().tileAt(s0, x + dx, y + dy)] && !(x + dx === c.x && y + dy === c.y)) set.push([x + dx, y + dy]);
      }
    }
    if (!set.length) for (const [x, y] of hits) for (const [dx, dy] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) if (G().tileAt(s0, x + dx, y + dy) !== 'water') set.push([x + dx, y + dy]);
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
  const PLAIN = { cord: 1, cordX: 1, stump: 1, trunk: 1, trunkW: 1, mark: 1, floor: 1, grass: 1, bridge: 1, broken: 1, plate: 1, rubble: 1 };
  const W = s0.w;
  const shadesCat = (s) => s.objects.some((c) => c.type === 'cat' && s.objects.some((f) => f.fish &&
    ((c.x === f.x && s.hero.x === c.x && (s.hero.y - c.y) * (s.hero.y - f.y) < 0) || (c.y === f.y && s.hero.y === c.y && (s.hero.x - c.x) * (s.hero.x - f.x) < 0))));
  function reach(s) {
    const occ = new Set(s.objects.map((o) => o.y * W + o.x));
    for (const i of s.items) if (i.type === 'stick') occ.add(i.y * W + i.x);
    const start = s.hero.y * W + s.hero.x;
    const seen = new Map([[start, null]]);
    // стоит на суке или на стрелке — любой шаг с последствиями, перебираем его отдельно
    if (!PLAIN[s.tiles[s.hero.y][s.hero.x]] || s.spots.length || s.cords.some((q) => !q.out) || s.objects.some((o) => o.type === 'guard' || o.awake === true) || shadesCat(s)) return seen;
    const q = [start];
    for (let i = 0; i < q.length; i++) {
      const c = q[i];
      const x = c % W, y = (c / W) | 0;
      for (const [dx, dy, m] of DIR) {
        const nx = x + dx, ny = y + dy, n = ny * W + nx;
        if (seen.has(n) || occ.has(n) || !PLAIN[G().tileAt(s, nx, ny)]) continue;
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
  const hasParrot = /ф/.test(all);
  const hasMate = /э/.test(all);
  const hasWheel = /ш/.test(all);
  const hasLever = /[Ч←→↑↓щъыжзи]/.test(all);
  const key = (s, r) => {
    const objs = s.objects.filter((o) => o.type !== 'cage' && o.type !== 'detonator')
      .map((o) => (o.type === 'mirror' ? o.face : o.fish ? 'r' : o.type === 'cat' ? 'k' + (o.fear != null ? 1 : 0) : o.type === 'parrot' ? 'q' + (o.awake ? 1 : 0) : o.type[0]) + o.x + ',' + o.y + (o.food ? '(' + o.food.type + (o.food.fish ? 'r' : '') + (o.food.face || '') + ')' : '')).sort().join(';');
    const tiles = [];
    for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) {
      const t = s.tiles[y][x];
      if (t !== s0.tiles[y][x]) tiles.push(t[0] + x + ',' + y);
    }
    return Math.min(...r.keys()) + (/^door/.test(s.tiles[s.hero.y][s.hero.x]) ? 'h' + s.hero.x + ',' + s.hero.y : '') + '|' + s.sticks + '|' + s.placed.join(',') + '|' + s.items.length + (s.switched.length ? JSON.stringify(s.power) : '') + s.cranes.map((q) => q.side).join('') + s.cords.map((q) => (q.out ? 'o' : q.at)).join('.') + '|' + objs + '|' + tiles.join(';') + (s.spots.some((p) => !p.dir) ? '|' + (s.turn % 4) : '') + (s.objects.some((o) => o.type === 'guard') ? '|g' + s.glow + ',' + s.lamps.map((l) => l.left || 0).join(',') : '') + (s.sandSteps ? '|s' : '') + (hasLever ? '|v' + s.objects.map((o) => (o.last ? o.last.x + ',' + o.last.y : '')).join(';') : '') + (Object.keys(s.cracks).length ? '|k' + JSON.stringify(s.cracks) + s.objects.map((o) => o.hits || '').join('') : '');
  };
  const det = s0.objects.find((o) => o.type === 'detonator') || { x: -9, y: -9 };
  // Встать вплотную к ТНТ, нажать пробел и досмотреть все взрывы.
  const boom = (s, cell) => {
    const c = clone(s);
    c.hero.x = cell % W;
    c.hero.y = (cell / W) | 0;
    if (!G().use(c)) return false;
    for (let i = 0; i < 200 && G().hasLitDynamite(c); i++) G().tick(c, 0.05);
    return G().isWon(c);
  };

  const hash = (str) => {
    let h1 = 0xdeadbeef, h2 = 0x41c6ce57;
    for (let i = 0; i < str.length; i++) {
      const ch = str.charCodeAt(i);
      h1 = Math.imul(h1 ^ ch, 2654435761);
      h2 = Math.imul(h2 ^ ch, 1597334677);
    }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    return 4294967296 * (2097151 & h2) + (h1 >>> 0);
  };
  const share = (c, s) => {
    for (let y = 0; y < c.tiles.length; y++) {
      const a = c.tiles[y], b = s.tiles[y];
      let same = a.length === b.length;
      for (let x = 0; same && x < a.length; x++) if (a[x] !== b[x]) same = false;
      if (same) c.tiles[y] = b;
    }
    const byId = new Map(s.objects.map((o) => [o.id, o]));
    for (let i = 0; i < c.objects.length; i++) {
      const o = c.objects[i], p = byId.get(o.id);
      if (!p) continue;
      let same = true;
      for (const k in o) if (o[k] !== p[k]) { same = false; break; }
      if (same) for (const k in p) if (!(k in o)) { same = false; break; }
      if (same) c.objects[i] = p;
    }
    return c;
  };
  const alive = (s, id) => s.objects.some((o) => o.type === 'cage' && o.id === id);
  const dynOf = (s) => {
    const dyn = s.objects.filter((o) => (o.type === 'dynamite' || o.type === 'single') && !o.sinking)
      .concat(s.items.filter((i) => i.type === 'stick'), s.objects.filter((o) => o.food && o.food.type === 'dynamite'));
    if (s.sticks) dyn.push(s.hero);
    return dyn;
  };
  const WET = { water: 1, pool: 1, curU: 1, curR: 1, curD: 1, curL: 1 };
  const fields = new Map();
  const field = (x, y) => {
    const fk = y * W + x;
    let f = fields.get(fk);
    if (f) return f;
    f = new Int16Array(W * s0.h).fill(-1);
    f[fk] = 0;
    const q = [fk];
    for (let i = 0; i < q.length; i++) {
      const c = q[i];
      const cx = c % W, cy = (c / W) | 0;
      for (const [dx, dy] of DIR) {
        const nx = cx + dx, ny = cy + dy;
        if (nx < 0 || ny < 0 || nx >= W || ny >= s0.h) continue;
        const n = ny * W + nx;
        if (f[n] >= 0) continue;
        const t = G().tileAt(s0, nx, ny);
        const o = s0.objects.find((ob) => ob.x === nx && ob.y === ny);
        if (!STAND[t] && !(o && o.type !== 'cage')) continue;
        f[n] = f[c] + 1;
        q.push(n);
      }
    }
    fields.set(fk, f);
    return f;
  };
  const far = (a, x, y) => {
    const d = field(x, y)[a.y * W + a.x];
    return d >= 0 ? d : Math.abs(a.x - x) + Math.abs(a.y - y) + 20;
  };
  const distTo = (s, id, dyn) => {
    if (!alive(s, id)) return 0;
    let best = 999;
    let logs = null;
    for (const [x, y] of spots.get(id)) {
      let extra = 0;
      if (WET[G().tileAt(s, x, y)]) {
        logs = logs || s.objects.filter((o) => o.type === 'log');
        extra = 999;
        for (const l of logs) extra = Math.min(extra, far(l, x, y) + 2);
      }
      if (extra >= 999) continue;
      for (const d of dyn || dynOf(s)) best = Math.min(best, far(d, x, y) + extra);
    }
    return best;
  };
  const covered = (s, id) => {
    if (!alive(s, id)) return true;
    const real = s.objects.filter((o) => (o.type === 'dynamite' || o.type === 'single') && !o.sinking);
    return real.some((d) => spots.get(id).some(([x, y]) => d.x === x && d.y === y));
  };
  const hAll = (s) => {
    const dyn = dynOf(s);
    let sum = 0;
    for (const c of cages) sum += distTo(s, c.id, dyn);
    return sum;
  };
  const winGoal = (s, r) => {
    if (G().isWon(s)) return '';
    if (hAll(s) !== 0) return null;
    for (const [dx, dy] of DIR) {
      const cell = (det.y + dy) * W + det.x + dx;
      if (r.has(cell) && boom(s, cell)) return walk(r, cell) + '!';
    }
    return null;
  };

  let total = 0;
  let tick = 0;
  let over = false;

  function* search(start, goal, hf, cap, keep) {
    const r0 = reach(start);
    const k0 = hash(key(start, r0));
    const seen = new Map([[k0, null]]);
    const heap = new Heap();
    heap.push(5 * hf(start), { s: start, g: 0, k: k0 });
    const back = (k) => {
      let plan = '';
      let cur = k;
      while (seen.get(cur)) {
        const v = seen.get(cur);
        plan = v.m + plan;
        cur = v.prev;
      }
      return plan;
    };
    const add = (c, from, k, g, m) => {
      if (keep && !keep(c)) return;
      const nk = hash(key(c, reach(c)));
      if (seen.has(nk)) return;
      seen.set(nk, { prev: k, m });
      total++;
      heap.push(g + 1 + 5 * hf(c), { s: share(c, from), g: g + 1, k: nk });
    };
    while (heap.size) {
      const { s, g, k } = heap.pop();
      const r = reach(s);
      const suf = goal(s, r);
      if (suf !== null) return { plan: back(k) + suf, s, pushes: g, final: suf !== '' || G().isWon(s) };
      for (const cell of r.keys()) {
        const x = cell % W, y = (cell / W) | 0;
        for (const [dx, dy, m] of DIR) {
          const tx = x + dx, ty = y + dy;
          if (r.has(ty * W + tx)) continue;
          const c = clone(s);
          c.hero.x = x;
          c.hero.y = y;
          const dir = MOVES.find((mv) => mv[1] === m)[0];
          if (!G().tryMove(c, dir).moved) continue;
          if (!G().resolve(c)) continue;
          for (let i = 0; i < 200 && c.cords.length && G().hasLitDynamite(c); i++) G().tick(c, 0.05);
          if (c.lost || (!G().isWon(c) && !G().boomsLeft(c) && c.friendsFreed < c.friendsTotal)) continue;
          add(c, s, k, g, walk(r, cell) + m);
        }
        const extra = [];
        if (s.sticks) extra.push(['c', (c) => {
          const way = walk(r, cell);
          if (way) c.hero.dir = MOVES.find((mv) => mv[1] === way[way.length - 1])[0];
          return G().place(c) === true;
        }]);
        if (hasParrot) extra.push(['q', (c) => !!G().whistle(c)]);
        if (hasMate) for (const [m, dir] of [['n', 'up'], ['s', 'down'], ['w', 'left'], ['e', 'right']]) {
          const [dx, dy] = { n: [0, -1], s: [0, 1], w: [-1, 0], e: [1, 0] }[m];
          let a = x + dx, b = y + dy, sees = false;
          for (; a >= 0 && b >= 0 && a < s.w && b < s.h && !sees; a += dx, b += dy) sees = /^(lever|switch)/.test(s.tiles[b][a]);
          if (sees) extra.push([m, (c) => {
            if (!G().look(c, dir).lever) return false;
            for (let i = 0; i < 200 && G().hasLitDynamite(c); i++) G().tick(c, 0.05);
            return G().resolve(c);
          }]);
        }
        if (hasWheel && DIR.some(([dx, dy]) => G().tileAt(s, x + dx, y + dy) === 'wheel')) for (const [m, dir] of [['^', 'up'], ['v', 'down'], ['<', 'left'], ['>', 'right']]) extra.push([m, (c) => {
          const r2 = G().tilt(c, dir);
          return !!r2 && !r2.idle && G().resolve(c);
        }]);
        if (s.objects.some((o) => o.food && Math.abs(o.x - x) + Math.abs(o.y - y) === 1)) extra.push(['f', (c) => {
          const way = walk(r, cell);
          if (way) c.hero.dir = MOVES.find((mv) => mv[1] === way[way.length - 1])[0];
          if (!G().gift(c).spat) return false;
          return G().resolve(c);
        }]);
        if (Math.abs(x - det.x) + Math.abs(y - det.y) === 1 && G().dynamiteLeft(s)) extra.push(['!', (c) => {
          if (!G().use(c)) return false;
          for (let i = 0; i < 200 && G().hasLitDynamite(c); i++) G().tick(c, 0.05);
          G().resolve(c);
          return true;
        }]);
        if (hasLever) extra.push(['r', (c) => {
          const way = walk(r, cell);
          if (way) c.hero.dir = MOVES.find((mv) => mv[1] === way[way.length - 1])[0];
          if (!(G().lever(c) || {}).lever) return false;
          for (let i = 0; i < 200 && G().hasLitDynamite(c); i++) G().tick(c, 0.05);
          G().resolve(c);
          return true;
        }]);
        if (G().lastPlaced(s)) extra.push(['*', (c) => {
          if (!G().remote(c)) return false;
          for (let i = 0; i < 200 && G().hasLitDynamite(c); i++) G().tick(c, 0.05);
          G().resolve(c);
          return true;
        }]);
        for (const [m, doIt] of extra) {
          const c = clone(s);
          c.hero.x = x;
          c.hero.y = y;
          if (!doIt(c) || c.lost) continue;
          if (!G().isWon(c) && !G().boomsLeft(c) && c.friendsFreed < c.friendsTotal) continue;
          add(c, s, k, g, walk(r, cell) + m);
        }
      }
      if (++tick % 50 === 0) yield total;
      if (total > limit) { over = true; return null; }
      if (seen.size > cap) return null;
    }
    return null;
  }

  const ids = cages.map((c) => c.id);
  const verify = (plan) => !globalThis.Replay && !(typeof window !== 'undefined' && window.Replay) ? true : (globalThis.Replay || window.Replay).run(def, plan).won;
  if (!(opts && opts.whole) && ids.length > 1) {
    const perms = [];
    const permute = (rest, acc) => {
      if (!rest.length) return perms.push(acc);
      for (const id of rest) permute(rest.filter((x) => x !== id), acc.concat(id));
    };
    permute(ids, []);
    const d0 = dynOf(s0);
    perms.sort((a, b) => a.reduce((t, id, i) => t + distTo(s0, id, d0) * (ids.length - i), 0) - b.reduce((t, id, i) => t + distTo(s0, id, d0) * (ids.length - i), 0));
    const PHASE = 60000;
    for (const order of perms.slice(0, 6)) {
      let s = s0, plan = '', pushes = 0, ok = true;
      for (let i = 0; i < order.length && ok; i++) {
        const done = order.slice(0, i + 1);
        if (done.every((id) => covered(s, id))) continue;
        const res = yield* search(s, (x) => (done.every((id) => covered(x, id)) ? '' : null), (x) => distTo(x, order[i]), PHASE,
          (x) => order.slice(0, i).every((id) => covered(x, id)));
        if (over) return { ok: false, reason: 'слишком много вариантов, не досчитал', states: total, errors };
        if (!res) ok = false;
        else { s = res.s; plan += res.plan; pushes += res.pushes; }
      }
      if (!ok) continue;
      const fin = yield* search(s, winGoal, hAll, PHASE, null);
      if (over) return { ok: false, reason: 'слишком много вариантов, не досчитал', states: total, errors };
      if (fin && verify(plan + fin.plan)) {
        plan += fin.plan;
        return { ok: true, pushes: pushes + fin.pushes, moves: plan.length, plan, states: total, errors, by: 'по частям' };
      }
    }
  }
  const res = yield* search(s0, winGoal, hAll, Infinity, null);
  if (res) return { ok: true, pushes: res.pushes, moves: res.plan.length, plan: res.plan, states: total, errors, by: 'целиком' };
  if (over) return { ok: false, reason: 'слишком много вариантов, не досчитал', states: total, errors };
  return { ok: false, reason: 'решения нет', states: total, errors };
}


  function* run(def, opts = {}) {
    const g = G();
    const classic = g.isClassic(def.map, def.top);
    const limit = opts.limit ?? (classic ? 4000000 : 300000);
    const r = yield* classic ? solveClassic(def, limit) : solveNew(def, limit, opts);
    if (opts.memory && !r.ok && /не досчитал/.test(r.reason)) r.reason = 'перебрал слишком много вариантов — не досчитал';
    return r;
  }

  function solve(def, opts) {
    const it = run(def, opts);
    for (;;) {
      const r = it.next();
      if (r.done) return r.value;
    }
  }

  function difficulty(def, r) {
    const all = def.map.join('');
    const mechanics = Object.keys(MECH).filter((k) => MECH[k].test(all));
    const score = Math.max(1, Math.min(10, Math.round(Math.log10(Math.max(10, r.states || 10)) * 1.2 + r.pushes / 20 + mechanics.length * 0.3)));
    return { score, moves: r.moves, pushes: r.pushes, states: r.states, mechanics };
  }

  const APP_LIMITS = (def) => ({ limit: G().isClassic(def.map, def.top) ? 2000000 : 1500000, memory: true });

  const api = { run, solve, difficulty, APP_LIMITS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (typeof window !== 'undefined') window.Solver = api;
  else globalThis.Solver = api;
})();
