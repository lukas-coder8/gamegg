// Логика игры: состояние уровня и правила ходов. Здесь нет отрисовки,
// только данные — так правила проще проверять и менять.
(function () {
  const DIRS = {
    up: { x: 0, y: -1 },
    down: { x: 0, y: 1 },
    left: { x: -1, y: 0 },
    right: { x: 1, y: 0 },
  };

  // Символы карты уровня.
  // Старые уровни (с каменными стенами '#'):
  //   ' '  пустота за пределами уровня
  //   '.'  трава (пол)
  //   '#'  каменная стена — не ломается
  //   '%'  кирпичная стена — её можно взорвать
  //   'c'  ящик — можно толкать
  //   '1'..'9'  клетка с другом (номер = какой друг)
  //   взрыв задевает квадрат 3×3 вокруг шашки
  // Новые уровни (из редактора, вид «Луг»):
  //   '.'  тропинка (пол)            ','  трава (пол в загончике, на острове)
  //   'H'  изгородь (стена)          'Y'  куст (стена)
  //   '*'  клумба (стена)            'f'  ограда загончика (стена)
  //   'W'  вода: не пройти; шашка в ней тонет, бревно становится мостиком
  //   'B'  мостик (бревно в воде) — по нему ходят и возят шашки
  //   'G'  решётка тюрьмы — стена, взрыв её ломает
  //   'X'  сломанная решётка — проход
  //   'A'  железная клетка с другом (1 клетка поля)
  //   '1'..'9'  друг в нише или загончике; свободен, когда сломана решётка его загона
  //   '7'..'9', 'Δ', 'Σ', 'Λ'  важный друг, в золотой клетке
  //   'L'  бревно — толкается; в воде становится мостиком
  //   '|'  плот — толкается с берега, плывёт по течению, везёт один предмет
  //   'c'  ящик — толкается; в воде тонет; единственный, кто прожимает плиту
  //   'K'  сук в воде — по нему проходит только герой и только раз: сошёл — сук ломается
  //   'k'  обломки сука в воде — стена навсегда
  //   'P'  нажимная плита — пол; прожата, пока на ней стоит ящик
  //        (что она открывает — решим позже; сейчас есть только состояние «прожата / нет»)
  //   '^' '>' 'v' '<'  стрелки-конвейер — кто встал (герой или предмет), того везёт по стрелке
  //   '$'  монетка, 'o' кристалл — собираются для 100 %
  //   '{'  монетка на кувшинке, '}' кристалл на кувшинке
  //   'E'  вход — табличка на краю карты
  //   взрыв — крестом: клетка шашки и четыре соседние
  // Общие для всех:
  //   '@'  герой
  //   'd'  динамит — можно толкать (в новых уровнях в воде тонет)
  //   'T'  подрывной ящик «ТНТ» — стена; взрыв только пробелом, стоя вплотную к ящику
  const TILE_BY_CHAR = {
    ' ': 'void',
    '.': 'floor',
    '#': 'stone',
    '%': 'brick',
    _: 'rubble',
    '`': 'stoneRubble',
    ',': 'grass',
    H: 'hedge',
    '/': 'edge',
    Y: 'bush',
    '*': 'bed',
    f: 'fence',
    W: 'water',
    B: 'bridge',
    G: 'gate',
    X: 'broken',
    E: 'entrance',
    K: 'branch',
    k: 'snapped',
    P: 'plate',
    '^': 'arrowU',
    '>': 'arrowR',
    v: 'arrowD',
    '<': 'arrowL',
    u: 'lily',
    r: 'reed',
    I: 'curU',
    J: 'curR',
    M: 'curD',
    N: 'curL',
    D: 'dam',
    z: 'dry',
    h: 'pool',
    S: 'sand',
    R: 'rails',
    O: 'scree',
    0: 'boulder',
    i: 'lantern',
    F: 'lamppost',
    Z: 'spot',
    Q: 'plateB',
    U: 'doorR',
    V: 'doorB',
    w: 'pwall',
    e: 'pcrack',
    n: 'breach',
    g: 'hatch',
    a: 'rope',
    l: 'lava',
    y: 'twig',
    s: 'ruin',
    j: 'wgate',
    t: 'wbroken',
    C: 'wire',
    '(': 'wire2',
    '[': 'wire3',
    p: 'plateY',
    '+': 'basalt',
    ')': 'plateY2',
    ']': 'plateY3',
    '←': 'lever',
    '→': 'lever',
    '↑': 'lever',
    '↓': 'lever',
    'Ч': 'lever',
    'Э': 'eye',
    'П': 'spotF',
    'Д': 'doorL',
    'щ': 'switchY',
    'ъ': 'switchY2',
    'ы': 'switchY3',
    'ж': 'switchY',
    'з': 'switchY2',
    'и': 'switchY3',
    'Щ': 'doorY',
    'Ъ': 'doorY2',
    'Ы': 'doorY3',
    'Й': 'crane',
    'й': 'mark',
    'ш': 'wheel',
    'Ё': 'gangway',
    'п': 'palm',
    'б': 'stump',
    'д': 'trunk',
    'є': 'trunkW',
    'ґ': 'cord',
    'Ґ': 'cordX',
    'Ї': 'bomb',
    'Ь': 'geyser',
  };
  // Обратно: клетка → символ (для рисования поля новых уровней).
  const CHAR_BY_TILE = {};
  for (const [ch, t] of Object.entries(TILE_BY_CHAR)) CHAR_BY_TILE[t] = ch;

  // По каким клеткам можно ходить и катить предметы.
  const WALKABLE = {
    cord: true, cordX: true, geyser: true, stump: true, trunk: true, trunkW: true, mark: true, gangway: true, floor: true, grass: true, bridge: true, basalt: true, broken: true, wbroken: true, plate: true, rubble: true, stoneRubble: true, dry: true, rails: true, lantern: true, plateB: true, plateY: true, plateY2: true, plateY3: true, breach: true, hatch: true, rope: true,
    arrowU: true, arrowR: true, arrowD: true, arrowL: true,
  };
  // Стрелки: куда везут.
  const LEVER_DIR = { '←': 'left', '→': 'right', '↑': 'up', '↓': 'down' };
  const ARROWS = { arrowU: 'up', arrowR: 'right', arrowD: 'down', arrowL: 'left' };
  const CURRENTS = { curU: 'up', curR: 'right', curD: 'down', curL: 'left' };
  const WATERY = { water: true, lily: true, pool: true, curU: true, curR: true, curD: true, curL: true };
  const SINKS = { ...WATERY, sand: true, lava: true };
  const DRAINS = { ...WATERY, gangway: true, trunkW: true, bridge: true, branch: true, snapped: true };
  // Клетки, которые рисуются поверх воды или пола отдельно (с анимацией) — в карте поля их нет.
  const DRAWN_APART = {
    cord: '.', cordX: '.', bomb: '.', geyser: '.', palm: '.', stump: '.', trunk: '.', trunkW: 'W',
    wheel: '.',
    eye: 'w', spotF: 'w', doorL: 'Д', switchY: '.', switchY2: '.', switchY3: '.', doorY: 'U', doorY2: 'U', doorY3: 'U', lever: '.', branch: 'W', snapped: 'W', pool: 'W', plate: '.', lantern: '.', lamppost: '.', spot: '.', hatch: '.', hatchShut: '.', rope: '.', plateB: '.', plateY: '.', plateY2: '.', plateY3: '.', wire: '.', wire2: '.', wire3: '.', lava: '.', doorR: 'U', doorB: 'V', curU: 'W', curR: 'W', curD: 'W', curL: 'W', arrowU: '.', arrowR: '.', arrowD: '.', arrowL: '.',
  };

  // Что герой может двигать.
  const PUSHABLE = { crate: true, dynamite: true, log: true, cart: true, barrel: true, chunk: true, raft: true, mirror: true, zubastik: true, plank: true };
  const LIFTS = { crate: true, dynamite: true, log: true, barrel: true, chunk: true, mirror: true, zubastik: true, plank: true, metal: true };
  const FLOWERS = { flower: true, zubastik: true };
  const EATS = { crate: true, dynamite: true, log: true, barrel: true, chunk: true, mirror: true };
  const RIDES = { crate: true, dynamite: true, log: true, barrel: true, chunk: true };
  const FUSED = { dynamite: true, barrel: true, single: true };
  const REMOTE_DELAY = 0.55;
  const LANTERN_MOVES = 10;
  const POTION_MOVES = 10;
  const SPOT_TURN = ['down', 'left', 'up', 'right'];
  const PLATE_COLOR = { plate: 'red', plateB: 'blue', plateY: 'bolt', plateY2: 'diamond', plateY3: 'tri' };
  const WIRE_KIND = { wire: 'bolt', wire2: 'diamond', wire3: 'tri' };
  const isWireKind = (c) => c === 'bolt' || c === 'diamond' || c === 'tri';
  const DOOR_COLOR = { doorR: 'red', doorB: 'blue', doorL: 'light', doorY: 'bolt', doorY2: 'diamond', doorY3: 'tri' };
  const SWITCH_KIND = { switchY: 'bolt', switchY2: 'diamond', switchY3: 'tri' };
  const MIRROR_TURN = {
    '/': { right: 'up', up: 'right', left: 'down', down: 'left' },
    '\\': { right: 'down', down: 'right', left: 'up', up: 'left' },
  };
  const TOP_TYPES = { $: 'coin', o: 'gem', 'Г': 'nugget', 'Ф': 'fossil', 'Ю': 'relic' };
  const LOOT = ['nugget', 'fossil', 'relic'];
  const CART_HITS = 4;
  const CART_RUN = 2;
  const CART_SPEED = 8.5;
  const WALL_HP = { brick: 2, stone: 1 };
  const OPAQUE_OBJ = { metal: true, crate: true, barrel: true, cart: true, detonator: true, cage: true, log: true, chunk: true, guard: true, flower: true, zubastik: true, cat: true, parrot: true };

  const DETONATE_DELAY = 0.45; // секунд от нажатия до взрыва (по проводам бежит искра)
  const CHAIN_TIME = 0.25; // через сколько взрывается динамит, задетый соседним взрывом

  const VIP_CHARS = { 'Δ': 9, 'Σ': 10, 'Λ': 11, 'Ω': 12, 'Ψ': 13 };
  const friendIndex = (ch) => (ch >= '1' && ch <= '9' ? Number(ch) - 1 : ch in VIP_CHARS ? VIP_CHARS[ch] : -1);
  const isFriend = (ch) => friendIndex(ch) >= 0;
  const isVip = (ch) => friendIndex(ch) >= 6;
  const isClassic = (rows, top) => {
    if (top && /[$oГФЮ]/.test(top.join(''))) return false;
    const all = rows.join('');
    return /[#%]/.test(all) && !/[^ .#%cd@T1-9]/.test(all);
  };

  const GROUND_LEGACY = ',123456789ΔΣΛΩΨfGX';
  const GROUNDS = '.,:=-z+';
  function splitTop(map, top) {
    const t = map.map((r, y) => Array.from(String(r), (c, x) => {
      const k = ((top && top[y]) || '')[x];
      if (TOP_TYPES[k]) return k;
      if ('ГФЮ'.includes(c)) return c;
      return c === '$' || c === '{' ? '$' : c === 'o' || c === '}' ? 'o' : '.';
    }).join(''));
    return { map: map.map((r) => String(r).replace(/[$oГФЮ]/g, '.').replace(/[{}]/g, 'u')), top: t };
  }
  const COVER_CHARS = 'ЇпфэшЙёЯюЦцЖИЛШЭПcdLbm&|qAT123456789ΔΣΛΩΨ#%H/Y*OwesyrDFZ0';
  const COVER_TILES = new Set(Array.from(COVER_CHARS, (c) => TILE_BY_CHAR[c]).filter(Boolean));
  const coversItem = (tile) => COVER_TILES.has(tile);
  function joinTop(map, top) {
    const rest = top.map((r) => Array.from(r));
    const m = map.map((r, y) => Array.from(r, (c, x) => {
      const k = rest[y][x];
      if (k === '.' || c !== '.') return c;
      rest[y][x] = '.';
      return k;
    }).join(''));
    const t = rest.map((r) => r.join(''));
    return { map: m, top: /[$oГФЮ]/.test(t.join('')) ? t : null };
  }
  function splitGround(map, ground, top) {
    const rows = map.map(String);
    const w = Math.max(...rows.map((r) => r.length));
    if (isClassic(rows, top)) return { map: rows, ground: null };
    const g = rows.map((r, y) => Array.from({ length: w }, (_, x) => {
      if (ground && ground[y] && GROUNDS.includes(ground[y][x])) return ground[y][x];
      return !ground && GROUND_LEGACY.includes(r[x] || '') ? ',' : '.';
    }).join(''));
    const m = rows.map((r) => r.replace(/,/g, '.'));
    return { map: m, ground: g };
  }

  const BIOMES = ['Луг', 'Карьер', 'Ночная тюрьма', 'Вулкан', 'Электростанция', 'Порт', 'Остров'];
  const ENTRY = { kar: 'rope', tok: 'wire', por: 'cannon', ost: 'coconut', vul: 'vine', gla: 'bed' };
  const ENTRY_LOOK = { 'Карьер': 'rope', 'Электростанция': 'wire', 'Вулкан': 'vine', 'Порт': 'cannon', 'Остров': 'coconut' };

  function dreamOf(def) {
    const w = globalThis.window || globalThis, c = (w.CHAPTERS || []).find((x) => x.prefix === 'gla');
    if (!c || def.chapter !== c.name) return null;
    const all = (w.LEVELS || []).filter((l) => l.chapter === c.name);
    return all.length ? Math.max(0, all.findIndex((l) => l.id === def.id)) / all.length : 0;
  }

  function entryKind(def) {
    const c = ((globalThis.window && globalThis.window.CHAPTERS) || globalThis.CHAPTERS || []).find((x) => x.name === def.chapter);
    return ENTRY[(c && c.prefix) || String(def.id || '').split('-')[0]] || ENTRY_LOOK[def.look || def.chapter] || null;
  }

  function biomeIndex(look) {
    if (typeof look === 'number') return Math.max(0, Math.min(BIOMES.length - 1, look));
    const b = BIOMES.indexOf(look);
    if (b >= 0) return b;
    const list = ((globalThis.window && globalThis.window.CHAPTERS) || globalThis.CHAPTERS || []).filter((c) => !c.dev);
    const c = list.find((x) => x.name === look);
    if (c && BIOMES.includes(c.look)) return BIOMES.indexOf(c.look);
    const i = list.indexOf(c);
    return i < 0 ? 0 : Math.min(3, i);
  }

  function around(seen, x, y) {
    for (let b = y - 1; b <= y + 1; b++) for (let a = x - 1; a <= x + 1; a++) seen[a + ',' + b] = 1;
    return seen;
  }

  function createState(def) {
    const split = splitGround(def.map, def.ground, def.top);
    const rows = split.map;
    const ground = split.ground;
    const grassAt = (x, y) => !!ground && (ground[y] || '')[x] === ',';
    const h = rows.length;
    const w = Math.max(...rows.map((r) => r.length));
    const all = rows.join('');
    // Старые уровни — с каменными стенами; всё остальное — новый вид.
    const classic = isClassic(rows, def.top);
    const tiles = [];
    const objects = [];
    const items = [];
    const penCells = []; // где сидят друзья в загонах (для рисования травы под ними)
    let hero = null;
    let nextId = 1;
    let friendNo = 0;
    const at = (x, y) => (rows[y] || '')[x] || ' ';

    const railsUnder = (x, y) => {
      const on = classic ? '' : 'cюdLb&Ж%#Яф';
      if (!on.includes(at(x, y))) return false;
      const end = (dx, dy) => {
        let a = x + dx, b = y + dy;
        while (on.includes(at(a, b))) { a += dx; b += dy; }
        return 'Rm'.includes(at(a, b));
      };
      return (end(-1, 0) && end(1, 0)) || (end(0, -1) && end(0, 1));
    };

    for (let y = 0; y < h; y++) {
      const row = [];
      for (let x = 0; x < w; x++) {
        const ch = at(x, y);
        let tile = TILE_BY_CHAR[ch];
        if (classic && tile && !['void', 'floor', 'stone', 'brick'].includes(tile)) tile = undefined;
        if (tile === undefined) {
          // Всё, что не стена и не пустота, стоит на полу.
          tile = 'floor';
          if (ch === '@') hero = { x, y, dir: 'down' };
          else if (ch === 'c') objects.push({ id: nextId++, type: 'crate', x, y });
          else if (ch === 'd') objects.push({ id: nextId++, type: 'dynamite', x, y });
          else if (ch === 'L' && !classic) objects.push({ id: nextId++, type: 'log', x, y });
          else if (ch === '|' && !classic) objects.push({ id: nextId++, type: 'raft', x, y });
          else if (ch === 'b' && !classic) objects.push({ id: nextId++, type: 'barrel', x, y });
          else if (ch === '&' && !classic) objects.push({ id: nextId++, type: 'chunk', x, y });
          else if (ch === 'm' && !classic) {
            tile = 'rails';
            objects.push({ id: nextId++, type: 'cart', x, y });
          }
          else if (ch === 'Ж' && !classic) objects.push({ id: nextId++, type: 'metal', x, y });
          else if ((ch === 'И' || ch === 'Л') && !classic) objects.push({ id: nextId++, type: 'mirror', face: ch === 'И' ? '/' : '\\', x, y });
          else if (ch === 'ю' && !classic) objects.push({ id: nextId++, type: 'crate', fish: true, x, y });
          else if (ch === 'ё' && !classic) objects.push({ id: nextId++, type: 'plank', x, y });
          else if (ch === 'ф' && !classic) objects.push({ id: nextId++, type: 'parrot', awake: false, x, y });
          else if (ch === 'э' && !classic) objects.push({ id: nextId++, type: 'mate', x, y });
          else if (ch === 'Я' && !classic) objects.push({ id: nextId++, type: 'cat', x, y });
          else if ((ch === 'Ц' || ch === 'ц') && !classic) objects.push({ id: nextId++, type: ch === 'Ц' ? 'flower' : 'zubastik', x, y });
          else if (ch === 'Ш' && !classic) objects.push({ id: nextId++, type: 'guard', x, y });
          else if (TOP_TYPES[ch] && !classic) items.push({ id: nextId++, type: TOP_TYPES[ch], x, y });
          else if (ch === 'T') objects.push({ id: nextId++, type: 'detonator', x, y, pressed: false });
          else if (ch === '$' && !classic) items.push({ id: nextId++, type: 'coin', x, y });
          else if (ch === 'o' && !classic) items.push({ id: nextId++, type: 'gem', x, y });
          else if ((ch === '{' || ch === '}') && !classic) {
            tile = 'lily';
            items.push({ id: nextId++, type: ch === '{' ? 'coin' : 'gem', x, y });
          }
          else if (ch === 'x' && !classic) items.push({ id: nextId++, type: 'stick', x, y });
          else if (ch === 'Б' && !classic) items.push({ id: nextId++, type: 'potion', x, y });
          else if (ch === 'q' && !classic) {
            tile = 'water';
            for (const d of Object.values(DIRS)) {
              const t = TILE_BY_CHAR[at(x + d.x, y + d.y)];
              if (CURRENTS[t]) { tile = t; break; }
            }
            objects.push({ id: nextId++, type: 'log', x, y, floating: CURRENTS[tile] ? true : false, sinking: !CURRENTS[tile], hollow: true });
          }
          else if (ch === 'A' && !classic) {
            objects.push({ id: nextId++, type: 'cage', kind: 'iron', x, y, friend: friendNo++ % 6 });
          } else if (isFriend(ch)) {
            if (classic) {
              objects.push({ id: nextId++, type: 'cage', kind: 'old', x, y, friend: friendIndex(ch) });
            } else {
              penCells.push({ x, y });
              objects.push({ id: nextId++, type: 'cage', kind: 'pen', x, y, friend: isVip(ch) ? friendIndex(ch) : friendNo++ % 6 });
            }
          } else {
            console.warn(`Неизвестный символ '${ch}' в уровне "${def.name}" (${x}, ${y})`);
          }
        }
        if (tile === 'floor' && railsUnder(x, y)) tile = 'rails';
        if (tile === 'floor' && grassAt(x, y)) tile = 'grass';
        row.push(tile);
      }
      tiles.push(row);
    }

    if (def.top) for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const c = (def.top[y] || '')[x];
      if (TOP_TYPES[c] && !items.some((i) => i.x === x && i.y === y && i.type !== 'stick')) items.push({ id: nextId++, type: TOP_TYPES[c], x, y });
    }

    // Загон друга: клетки с друзьями и трава вокруг него, ограниченные стенами.
    // Решётки загона — решётки рядом с ним. Сломал любую — друг свободен.
    if (!classic) {
      for (const o of objects) {
        if (o.type !== 'cage' || o.kind === 'old') continue;
        const seen = new Set([`${o.x},${o.y}`]);
        const stack = [[o.x, o.y]];
        const gates = new Set();
        while (stack.length) {
          const [cx, cy] = stack.pop();
          for (const d of Object.values(DIRS)) {
            const nx = cx + d.x;
            const ny = cy + d.y;
            const key = `${nx},${ny}`;
            const c = at(nx, ny);
            if (c === 'G' || c === 'j') gates.add(key);
            else if (o.kind === 'pen' && (isFriend(c) || c === '.') && !seen.has(key)) {
              seen.add(key);
              stack.push([nx, ny]);
            }
          }
        }
        o.gates = [...gates];
        if (o.kind === 'pen') o.room = [...seen].map((k) => k.split(',').map(Number));
      }
    }
    const steel = {};
    const pens = [];
    for (const o of objects) {
      if (classic || o.kind !== 'pen' || o.gates.length !== 1 || pens.some((p) => p.key === o.gates[0])) continue;
      const key = o.gates[0], [gx, gy] = key.split(',').map(Number);
      const own = objects.filter((q) => q.kind === 'pen' && q.gates.length === 1 && q.gates[0] === key).map((q) => [q.x, q.y]);
      const core = [...o.room, [gx, gy]], xs = core.map((c) => c[0]), ys = core.map((c) => c[1]);
      const vip = objects.some((q) => q.kind === 'pen' && q.friend >= 6 && q.gates.length === 1 && q.gates[0] === key);
      if (vip && !SOFT[def.chapter]) steel[key] = true;
      if (core.length > 7) continue;
      let [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
      const all = (a, b, c, d, strict) => {
        for (let y = c; y <= d; y++) for (let x = a; x <= b; x++) if (at(x, y) !== 'f' && (strict || !core.some((q) => q[0] === x && q[1] === y))) return false;
        return true;
      };
      if (!all(x0, x1, y0, y1)) continue;
      if (all(x0 - 1, x0 - 1, y0, y1, true)) x0--;
      if (all(x1 + 1, x1 + 1, y0, y1, true)) x1++;
      if (y0 === y1 && all(x0, x1, y0 - 1, y0 - 1, true)) y0--;
      pens.push({ key, x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1, gx, gy, cells: own, core, vip, family: objects.some((q) => q.kind === 'pen' && q.friend >= 12 && q.gates[0] === key), steel: !!steel[key] });
    }

    const lamps = [];
    const spots = [];
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        if (tiles[y][x] === 'lantern') lamps.push({ x, y, big: false, left: 0 });
        else if (tiles[y][x] === 'lamppost') lamps.push({ x, y, big: true });
        else if (tiles[y][x] === 'spot') spots.push({ x, y });
        else if (tiles[y][x] === 'spotF') {
          const dir = ['right', 'left', 'down', 'up'].find((k) => {
            const t = (tiles[y + DIRS[k].y] || [])[x + DIRS[k].x];
            return WALKABLE[t] || WATERY[t] || DOOR_COLOR[t] || t === 'sand' || t === 'lava';
          });
          spots.push({ x, y, dir: dir || 'down' });
        }
      }
    }
    const railsNear = (x, y) => Object.values(DIRS).some((d) => (tiles[y + d.y] || [])[x + d.x] === 'rails');
    const eyes = [];
    const levers = [];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      if (tiles[y][x] === 'eye') eyes.push({ x, y });
      else if (tiles[y][x] === 'lever' && !railsNear(x, y)) levers.push({ x, y });
    }
    for (const l of lamps) {
      if (l.big) continue;
      let best = null;
      for (const v of levers) {
        const dd = Math.abs(v.x - l.x) + Math.abs(v.y - l.y);
        if (!best || dd < best.dd) best = { dd, key: v.x + ',' + v.y };
      }
      l.lever = best ? best.key : null;
    }
    const cranes = [];
    const marks = [];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      if (tiles[y][x] === 'crane') cranes.push({ x, y, side: 0 });
      else if (tiles[y][x] === 'mark') marks.push({ x, y });
    }
    const near = (list, c) => list.slice().sort((a, b) => Math.abs(a.x - c.x) + Math.abs(a.y - c.y) - Math.abs(b.x - c.x) - Math.abs(b.y - c.y));
    for (const c of cranes) {
      const v = near(levers, c)[0];
      c.lever = v ? v.x + ',' + v.y : null;
      c.ends = near(marks, c).slice(0, 2);
      if (v) c.ends = near(c.ends, v);
    }
    const cords = [];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      if (tiles[y][x] !== 'cordX') continue;
      const from = new Map([[x + ',' + y, null]]);
      const q = [{ x, y }];
      let end = null;
      for (const c of q) {
        if (end) break;
        for (const d of Object.values(DIRS)) {
          const n = { x: c.x + d.x, y: c.y + d.y }, t = (tiles[n.y] || [])[n.x], k = n.x + ',' + n.y;
          if (from.has(k) || (t !== 'cord' && t !== 'bomb')) continue;
          from.set(k, c);
          if (t === 'bomb') { end = n; break; }
          q.push(n);
        }
      }
      if (!end) continue;
      const path = [];
      for (let c = from.get(end.x + ',' + end.y); c; c = from.get(c.x + ',' + c.y)) path.unshift({ x: c.x, y: c.y });
      cords.push({ path, bomb: end, at: 0, out: false });
    }
    const plateCells = [];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (PLATE_COLOR[tiles[y][x]]) plateCells.push({ x, y, color: PLATE_COLOR[tiles[y][x]] });
    for (const l of lamps) {
      if (!l.big || !plateCells.some((p) => !isWireKind(p.color))) continue;
      let best = null;
      for (const p of plateCells) {
        if (isWireKind(p.color)) continue;
        const dd = Math.abs(p.x - l.x) + Math.abs(p.y - l.y);
        if (!best || dd < best.dd) best = { dd, color: p.color };
      }
      l.color = best.color;
    }
    const look = def.look || def.chapter;
    const chapterNo = biomeIndex(look);

    // Нет героя — ставим его у входа или на первую свободную клетку
    // (так можно сыграть даже недоделанный уровень из редактора).
    let entrance = null;
    for (let y = 0; y < h && !hero; y++) {
      for (let x = 0; x < w && !hero; x++) {
        if (tiles[y][x] === 'hatch' || tiles[y][x] === 'rope') {
          hero = { x, y, dir: 'down' };
          entrance = { kind: tiles[y][x], x, y };
        }
      }
    }
    if (!hero) {
      const log = objects.find((o) => o.hollow);
      if (log) {
        for (const d of Object.values(DIRS)) {
          const x = log.x + d.x, y = log.y + d.y;
          if (WALKABLE[tiles[y] && tiles[y][x]] && !objects.some((o) => o.x === x && o.y === y)) {
            hero = { x, y, dir: Object.keys(DIRS).find((k) => DIRS[k] === d) };
            entrance = { kind: 'log', x: log.x, y: log.y };
            break;
          }
        }
      }
    }
    if (!hero) {
      const free = (x, y) => WALKABLE[tiles[y] && tiles[y][x]] && !objects.some((o) => o.x === x && o.y === y);
      for (let y = 0; y < h && !hero; y++) {
        for (let x = 0; x < w && !hero; x++) {
          if (at(x, y) !== 'E') continue;
          for (const d of Object.values(DIRS)) {
            if (free(x + d.x, y + d.y)) {
              hero = { x: x + d.x, y: y + d.y, dir: 'down' };
              entrance = { kind: 'sign', x, y };
              break;
            }
          }
        }
      }
      for (let y = 0; y < h && !hero; y++) {
        for (let x = 0; x < w && !hero; x++) if (free(x, y)) hero = { x, y, dir: 'down' };
      }
    }
    if (!hero) throw new Error(`В уровне "${def.name}" нет героя '@' и некуда его поставить`);

    const kind = entryKind(def);
    if (kind && !(entrance && entrance.kind === 'hatch')) entrance = { kind, x: hero.x, y: hero.y };

    const leverDirs = {};
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (LEVER_DIR[at(x, y)]) leverDirs[x + ',' + y] = LEVER_DIR[at(x, y)];

    const railed = {};
    if (!classic) for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if ('%#'.includes(at(x, y)) && railsUnder(x, y)) railed[x + ',' + y] = 1;

    return {
      railed,
      leverDirs,
      cracks: {},
      loot: Object.fromEntries(LOOT.map((t) => [t, 0])),
      lootTotal: Object.fromEntries(LOOT.map((t) => [t, items.filter((i) => i.type === t).length])),
      left: false,
      id: def.id || null,
      name: def.name,
      chapter: look,
      section: def.section || 'main',
      sandbox: !!def.sandbox,
      goals: Array.isArray(def.goals) && def.goals.length ? def.goals.slice() : ['rescue'],
      classic,
      blast: classic ? 'square' : 'cross',
      w,
      h,
      ground,
      tiles,
      tilesVersion: 0, // растёт, когда меняются клетки (мостик, сломанная решётка)
      penCells,
      pens,
      objects,
      items,
      hero,
      moves: 0,
      friendsTotal: objects.filter((o) => o.type === 'cage').length,
      friendsFreed: 0,
      dream: dreamOf(def),
      coinsTotal: items.filter((i) => i.type === 'coin').length,
      gemsTotal: items.filter((i) => i.type === 'gem').length,
      coins: 0,
      gems: 0,
      entrance,
      dark: !classic && (def.dark != null ? !!def.dark : chapterNo === 2),
      lamps,
      cranes,
      fog: !classic && !!def.fog,
      seen: around({}, hero.x, hero.y),
      under: {},
      fallen: [],
      cords,
      cut: {},
      steel,
      spots,
      eyes,
      plateCells,
      lost: false,
      lostBy: null,
      sandSteps: 0,
      glow: 0,
      turn: 0,
      sticks: 0,
      placed: [],
      power: { bolt: all.includes('ж'), diamond: all.includes('з'), tri: all.includes('и') },
      switched: [...new Set(tiles.flat().map((t) => SWITCH_KIND[t]).filter(Boolean))],
      nextId,
      history: [],
    };
  }

  function tileAt(s, x, y) {
    if (x < 0 || y < 0 || x >= s.w || y >= s.h) return 'void';
    return s.tiles[y][x];
  }

  function isWalkableTile(s, x, y) {
    const t = tileAt(s, x, y);
    if (DOOR_COLOR[t]) return doorOpen(s, x, y);
    if (WIRE_KIND[t]) return !wireOn(s, WIRE_KIND[t]);
    return !!WALKABLE[t];
  }

  function colorPressed(s, color) {
    for (const p of s.plateCells) {
      if (p.color !== color) continue;
      const o = objectAt(s, p.x, p.y);
      if (o && (o.type === 'crate' || o.type === 'metal') && !o.sinking) return true;
    }
    return false;
  }

  function powered(s, kind) {
    return !s.switched.includes(kind) || s.power[kind];
  }

  function wireOn(s, kind = 'bolt') {
    if (!powered(s, kind)) return false;
    if (!s.plateCells.some((p) => p.color === kind)) return true;
    return !colorPressed(s, kind);
  }

  function checkShock(s, res) {
    if (!s.lost && WIRE_KIND[tileAt(s, s.hero.x, s.hero.y)] && wireOn(s, WIRE_KIND[tileAt(s, s.hero.x, s.hero.y)])) lose(s, 'shock', res);
  }

  function doorOpen(s, x, y) {
    if (s.tiles[y][x] === 'doorL') return occupied(s, x, y) || eyesLit(s);
    const color = DOOR_COLOR[s.tiles[y][x]];
    if (isWireKind(color)) return powered(s, color) || occupied(s, x, y);
    if (colorPressed(s, color)) return true;
    return occupied(s, x, y);
  }

  function occupied(s, x, y) {
    return !!objectAt(s, x, y) || (s.hero.x === x && s.hero.y === y);
  }

  function litEyes(s) {
    const hit = new Set(s.spots.map((sp) => ray(s, sp, true).eye).filter(Boolean));
    return s.eyes.filter((e) => hit.has(e.x + ',' + e.y));
  }

  function eyesLit(s) {
    return s.eyes.length > 0 && litEyes(s).length === s.eyes.length;
  }

  // Герой ходит ещё и по суку (предметы — нет).
  function heroCanStand(s, x, y) {
    const t = tileAt(s, x, y);
    if (t === 'entrance' && s.goals.includes('exit')) return true;
    return isWalkableTile(s, x, y) || t === 'branch' || t === 'lily' || t === 'pool' || t === 'sand' || !!WIRE_KIND[t];
  }

  function lose(s, by, res) {
    if (s.lost) return;
    s.lost = true;
    s.lostBy = by;
    if (res) res.lostBy = by;
  }

  function objectAt(s, x, y) {
    let raft = null;
    for (const o of s.objects) {
      if (o.x !== x || o.y !== y) continue;
      if (o.type === 'raft') raft = raft || o;
      else return o;
    }
    return raft;
  }

  function freeRaft(s, x, y) {
    const r = objectAt(s, x, y);
    return r && r.type === 'raft' && !r.sinking ? r : null;
  }

  function moveRiders(s, raft) {
    for (const o of s.objects) if (o.ride === raft.id) { o.x = raft.x; o.y = raft.y; }
  }

  // Карта символами по текущему состоянию клеток — для рисования поля новых уровней.
  // Предметы (герой, шашки, бревна, друзья) рисуются отдельно, здесь только земля и стены.
  function terrainMap(s) {
    const rows = s.tiles.map((row) => row.map((t) => DRAWN_APART[t] || CHAR_BY_TILE[t] || '.'));
    // под друзьями в загоне — трава; цифра нужна, чтобы решётка легла поперёк прохода
    for (const p of s.penCells) rows[p.y][p.x] = '1';
    return rows.map((r) => r.join(''));
  }

  // Запоминаем состояние перед ходом, чтобы его можно было отменить.
  function saveHistory(s) {
    s.history.push(
      JSON.stringify({
        tiles: s.tiles,
        objects: s.objects,
        items: s.items,
        hero: s.hero,
        moves: s.moves,
        friendsFreed: s.friendsFreed,
        coins: s.coins,
        gems: s.gems,
        loot: s.loot,
        cracks: s.cracks,
        left: s.left,
        lost: s.lost,
        lostBy: s.lostBy,
        sandSteps: s.sandSteps,
        glow: s.glow,
        turn: s.turn,
        lamps: s.lamps,
        cranes: s.cranes,
        under: s.under,
        fallen: s.fallen,
        cords: s.cords,
        cut: s.cut,
        sticks: s.sticks,
        placed: s.placed,
        power: s.power,
      })
    );
    if (s.history.length > 500) s.history.shift();
  }

  const sight = (s) => JSON.stringify([s.tiles, s.objects, s.items, s.hero.x, s.hero.y, s.lost, s.glow, s.lamps, s.cranes, s.power, s.cords, s.sandSteps, s.placed, s.tiles.some((r) => r.includes('spot')) && s.turn]);
  function undo(s) {
    let steps = 0;
    const before = sight(s);
    while (s.history.length) {
      Object.assign(s, JSON.parse(s.history.pop()));
      steps++;
      if (!hasLitDynamite(s) && !isStuck(s) && sight(s) !== before) break;
    }
    if (steps) s.tilesVersion++;
    return steps;
  }

  function hungry(f, obj) {
    return !f.food && !f.sinking && !!EATS[obj.type] && obj.fuse == null;
  }

  // Куда можно закатить предмет: на пол, а шашку и бревно — ещё и в воду.
  function canPushInto(s, obj, x, y) {
    const occ = objectAt(s, x, y);
    if (occ && FLOWERS[occ.type]) return hungry(occ, obj);
    if (occ && occ.type === 'cart') return !!obj.fish && !s.objects.some((o) => o.ride === occ.id);
    if (occ) return occ.type === 'raft' && !occ.sinking && RIDES[obj.type] && WATERY[tileAt(s, x, y)] === true && tileAt(s, x, y) !== 'pool';
    if (obj.type === 'cart') return tileAt(s, x, y) === 'rails';
    if (isWalkableTile(s, x, y)) return true;
    return !!SINKS[tileAt(s, x, y)];
  }

  // Герой перешёл на клетку (сам или его привезла стрелка): сук под ним ломается,
  // монетки и кристаллы собираются.
  function moveHero(s, nx, ny, res) {
    const { x, y } = s.hero;
    if (tileAt(s, x, y) === 'hatch') {
      s.tiles[y][x] = 'hatchShut';
      s.tilesVersion++;
      (res.shut = res.shut || []).push({ x, y });
    }
    if (tileAt(s, x, y) === 'branch') {
      s.tiles[y][x] = 'snapped';
      s.tilesVersion++;
      (res.snapped = res.snapped || []).push({ x, y });
    }
    if (tileAt(s, x, y) === 'gangway') {
      s.tiles[y][x] = s.under[x + ',' + y] || 'water';
      s.tilesVersion++;
      (res.crumbled = res.crumbled || []).push({ x, y });
    }
    s.hero.x = nx;
    s.hero.y = ny;
    if (s.fog) around(s.seen, nx, ny);
    if (WATERY[tileAt(s, nx, ny)] && tileAt(s, nx, ny) !== 'lily') lose(s, 'drown', res);
    checkShock(s, res);
    const fly = !s.lost && tileAt(s, nx, ny) === 'geyser' && HOPS[Math.abs(nx - x) + Math.abs(ny - y)] && leap(s, nx, ny, Math.sign(nx - x), Math.sign(ny - y));
    if (s.goals.includes('exit') && (tileAt(s, nx, ny) === 'rope' || tileAt(s, nx, ny) === 'entrance')) s.left = true;
    for (const item of s.items.filter((i) => i.x === nx && i.y === ny)) {
      s.items = s.items.filter((i) => i !== item);
      if (item.type === 'coin') s.coins++;
      else if (item.type === 'stick') s.sticks++;
      else if (item.type === 'potion') s.glow = POTION_MOVES + 1;
      else if (LOOT.includes(item.type)) s.loot = { ...s.loot, [item.type]: s.loot[item.type] + 1 };
      else s.gems++;
      (res.collected = res.collected || []).push(item);
    }
    if (fly) {
      (res.flew = res.flew || []).push({ id: 'hero', from: { x: nx, y: ny }, to: fly });
      moveHero(s, fly.x, fly.y, res);
    }
  }

  function leap(s, x, y, dx, dy, obj) {
    let far = 0;
    for (let i = 1; i <= 3; i++) {
      const cx = x + dx * i, cy = y + dy * i, t = tileAt(s, cx, cy);
      if (objectAt(s, cx, cy)) {
        if (obj && i === 3 && canPushInto(s, obj, cx, cy)) far = 3;
        break;
      }
      if (obj && s.hero.x === cx && s.hero.y === cy) break;
      const land = obj ? canPushInto(s, obj, cx, cy) : heroCanStand(s, cx, cy) && (!WIRE_KIND[t] || isWalkableTile(s, cx, cy)) || (WATERY[t] && t !== 'lily');
      if (!land && !isWalkableTile(s, cx, cy) && !SINKS[t] && t !== 'branch' && t !== 'snapped' && t !== 'reed') break;
      if (land) far = i;
    }
    return far ? { x: x + dx * far, y: y + dy * far } : null;
  }

  const SOFT = { 'Луг': true };
  const HOPS = { 1: true, 3: true };
  const HEAVY = { chunk: true, metal: true };
  const SNUFFS = { chunk: true, metal: true, zubastik: true };

  function burnCords(s, res) {
    if (s.lost || !s.cords.some((c) => !c.out)) return;
    const snuffed = (c, i) => {
      const p = c.path[i], o = objectAt(s, p.x, p.y);
      return s.cut[p.x + ',' + p.y] || (o && SNUFFS[o.type]);
    };
    s.cords = s.cords.map((c) => {
      if (c.out) return c;
      if (snuffed(c, c.at)) return { ...c, out: true };
      const at = c.at + 1;
      if (at >= c.path.length) {
        lose(s, 'bomb', res);
        return { ...c, at, boom: true };
      }
      if (snuffed(c, at)) return { ...c, out: true };
      const o = objectAt(s, c.path[at].x, c.path[at].y);
      if (o && FUSED[o.type] && o.fuse == null) o.fuse = CHAIN_TIME;
      return { ...c, at };
    });
  }

  function tearCords(s, x, y) {
    const t = tileAt(s, x, y);
    if (t === 'bomb') {
      const c = s.cords.find((q) => q.bomb.x === x && q.bomb.y === y);
      if (c) s.cords = s.cords.map((q) => (q === c ? { ...q, boom: true } : q));
      return lose(s, 'bomb');
    }
    if (t !== 'cord' && t !== 'cordX') return;
    s.cut = { ...s.cut, [x + ',' + y]: 1 };
    s.cords = s.cords.map((c) => (!c.out && c.path[c.at] && c.path[c.at].x === x && c.path[c.at].y === y ? { ...c, out: true } : c));
  }

  // Предмет закатился на клетку; в воде бревно станет мостиком, остальное утонет (в settle).
  function pushInto(s, obj, x, y, res) {
    const eater = s.objects.find((o) => FLOWERS[o.type] && o !== obj && o.x === x && o.y === y);
    if (eater) {
      const { ride, sinking, floating, ...food } = obj;
      s.objects = s.objects.filter((o) => o !== obj);
      eater.food = food;
      if (res) (res.ate = res.ate || []).push({ flower: eater, food: { ...food, x, y } });
      return;
    }
    const step = { x: x - obj.x, y: y - obj.y };
    const wagon = obj.fish && s.objects.find((o) => o.type === 'cart' && o.x === x && o.y === y);
    if (wagon) {
      s.objects = [...s.objects.filter((o) => o !== obj), obj];
      Object.assign(obj, { x, y, floating: false, ride: wagon.id });
      if (res) (res.aboard = res.aboard || []).push(obj);
      return;
    }
    const raft = obj.type !== 'raft' ? freeRaft(s, x, y) : null;
    if (obj.type === 'raft' || obj.type === 'cart') {
      const from = { x: obj.x, y: obj.y };
      obj.x = x;
      obj.y = y;
      for (const o of s.objects) if (o.ride === obj.id && o.x === from.x && o.y === from.y) { o.x = x; o.y = y; }
    } else {
      obj.x = x;
      obj.y = y;
    }
    obj.floating = false;
    delete obj.ride;
    if (raft) {
      obj.ride = raft.id;
      obj.sinking = false;
      return;
    }
    if (SINKS[tileAt(s, x, y)]) obj.sinking = true;
    if (tileAt(s, x, y) !== 'geyser' || HEAVY[obj.type] || !HOPS[Math.abs(step.x) + Math.abs(step.y)]) return;
    const to = leap(s, x, y, Math.sign(step.x), Math.sign(step.y), obj);
    if (!to) return;
    if (res) (res.flew = res.flew || []).push({ id: obj.id, from: { x, y }, to });
    pushInto(s, obj, to.x, to.y, res);
  }

  // Попытка шагнуть в направлении dir. Возвращает, что произошло,
  // чтобы отрисовка и звук могли на это отреагировать.
  function tryMove(s, dirName) {
    const d = DIRS[dirName];
    if (s.left) return { moved: false, bump: true };
    s.hero.dir = dirName;
    const nx = s.hero.x + d.x;
    const ny = s.hero.y + d.y;

    const sleeper = objectAt(s, nx, ny);
    if (sleeper && sleeper.type === 'guard' && !s.lost) {
      const res = { moved: false, bump: true, woke: true };
      saveHistory(s);
      sleeper.awake = 'touch';
      lose(s, 'guard', res);
      return res;
    }
    if (tileAt(s, nx, ny) === 'lava' && !s.lost && !objectAt(s, nx, ny)) return { moved: false, bump: true, hot: true };
    if (!heroCanStand(s, nx, ny)) return { moved: false, bump: true };

    const obj = objectAt(s, nx, ny);
    const res = { moved: true };
    if (obj) {
      // Ящик ТНТ — стена: шагнуть в него ничего не делает, взрыв только пробелом.
      if (!PUSHABLE[obj.type] || obj.sinking) return { moved: false, bump: true };
      const bx = nx + d.x;
      const by = ny + d.y;
      if (!canPushInto(s, obj, bx, by)) return { moved: false, bump: true };
      saveHistory(s);
      res.pushed = obj;
      pushInto(s, obj, bx, by, res);
    } else {
      saveHistory(s);
    }
    moveHero(s, nx, ny, res);
    if (obj && obj.type === 'cart') {
      res.ev = res.ev || newEvents();
      roll(s, obj, d, res.ev, 1);
      if (res.ev.heroHit) res.lostBy = s.lostBy;
    }
    parrots(s, d, res);
    s.moves++;
    afterTurn(s, res);
    return res;
  }

  function parrots(s, step, res) {
    if (s.lost || s.left) return;
    for (const p of s.objects.filter((o) => o.type === 'parrot' && o.awake)) {
      const nx = p.x - step.x, ny = p.y - step.y;
      if ((s.hero.x === nx && s.hero.y === ny) || !isWalkableTile(s, nx, ny)) continue;
      const o = objectAt(s, nx, ny);
      if (o) {
        const bx = nx - step.x, by = ny - step.y;
        if (!PUSHABLE[o.type] || o.type === 'cart' || o.sinking || (s.hero.x === bx && s.hero.y === by) || !canPushInto(s, o, bx, by)) continue;
        pushInto(s, o, bx, by, res);
        res.nudged = true;
      }
      p.x = nx;
      p.y = ny;
    }
  }

  function whistle(s) {
    const all = s.lost || s.left ? [] : s.objects.filter((o) => o.type === 'parrot');
    if (!all.length) return false;
    const awake = !all.some((o) => o.awake);
    saveHistory(s);
    for (const o of s.objects) if (o.type === 'parrot') o.awake = awake;
    return { awake, parrots: s.objects.filter((o) => o.type === 'parrot') };
  }

  function fell(s, x, y, dx, dy, ev) {
    let len = 0;
    for (let i = 1; i <= 2; i++) {
      const cx = x + dx * i, cy = y + dy * i, t = tileAt(s, cx, cy);
      const wet = WATERY[t] || t === 'branch' || t === 'snapped' || t === 'reed';
      if (occupied(s, cx, cy) || !(wet || ['floor', 'grass', 'dry', 'rubble', 'stoneRubble', 'basalt'].includes(t))) break;
      s.tiles[cy][cx] = wet ? 'trunkW' : 'trunk';
      len = i;
    }
    (ev.felled = ev.felled || []).push({ x, y, dx, dy, len });
    if (!len) return;
    s.tiles[y][x] = 'stump';
    s.fallen = [...s.fallen, { x, y, dx, dy, len }];
    s.tilesVersion++;
  }

  function moveCart(s, cart, x, y) {
    for (const o of s.objects) if (o.ride === cart.id) { o.x = x; o.y = y; }
    cart.last = { x: Math.sign(x - cart.x), y: Math.sign(y - cart.y) };
    cart.x = x;
    cart.y = y;
  }

  function wreck(s, cart, ev) {
    s.objects = s.objects.filter((o) => o !== cart);
    for (const o of s.objects) if (o.ride === cart.id) delete o.ride;
    ev.destroyed.push(cart);
    (ev.wrecked = ev.wrecked || []).push(cart);
  }

  function hitWall(s, cart, x, y, ev) {
    const key = x + ',' + y, tile = tileAt(s, x, y);
    const n = (s.cracks[key] || 0) + 1;
    s.cracks = { ...s.cracks, [key]: n };
    cart.hits = (cart.hits || 0) + 1;
    (ev.rammed = ev.rammed || []).push({ x, y, cart });
    if (n >= WALL_HP[tile]) {
      s.tiles[y][x] = s.railed[key] ? 'rails' : tile === 'stone' ? 'stoneRubble' : 'rubble';
      s.tilesVersion++;
      ev.bricks.push({ x, y, stone: tile === 'stone' });
    }
    if (cart.hits >= CART_HITS) wreck(s, cart, ev);
  }

  function roll(s, cart, d, ev, start = 0, stop = null) {
    cart.from = { x: cart.x, y: cart.y };
    let run = start;
    (ev.rolled = ev.rolled || []).push(cart);
    for (let i = 0; i < 100; i++) {
      if (stop && cart.x === stop.x && cart.y === stop.y) break;
      const nx = cart.x + d.x;
      const ny = cart.y + d.y;
      const t = tileAt(s, nx, ny);
      if (t === 'brick' || (t === 'stone' && s.railed[nx + ',' + ny])) {
        if (run >= CART_RUN) hitWall(s, cart, nx, ny, ev);
        break;
      }
      if (s.hero.x === nx && s.hero.y === ny && t === 'rails') {
        moveCart(s, cart, nx, ny);
        lose(s, 'cart');
        ev.heroHit = true;
        break;
      }
      const o = objectAt(s, nx, ny);
      if (o && run >= CART_RUN) {
        if (o.type === 'metal') {
          const mx = nx + d.x, my = ny + d.y;
          if (!(s.hero.x === mx && s.hero.y === my) && canPushInto(s, o, mx, my)) {
            pushInto(s, o, mx, my);
            (ev.shoved = ev.shoved || []).push(o);
          }
          (ev.rammed = ev.rammed || []).push({ x: nx, y: ny, cart });
          break;
        }
        if (o.type === 'barrel') {
          if (o.fuse == null) o.fuse = CHAIN_TIME + run / CART_SPEED;
          cart.rammed = true;
          (ev.rammed = ev.rammed || []).push({ x: nx, y: ny, cart });
          break;
        }
      }
      if (t !== 'rails') break;
      if (o && o.type === 'crate') {
        s.objects = s.objects.filter((q) => q !== o);
        ev.destroyed.push(o);
        run = -1;
      } else if (o) break;
      moveCart(s, cart, nx, ny);
      run++;
    }
  }

  function afterTurn(s, res) {
    s.turn++;
    burnCords(s, res);
    if (s.glow > 0) s.glow--;
    for (const l of s.lamps) if (!l.big && l.left > 0) l.left--;
    for (const sp of s.spots) {
      if (beam(s, sp).some(([x, y]) => x === s.hero.x && y === s.hero.y)) {
        lose(s, 'caught', res);
        res.caughtBy = sp;
      }
    }
    if (tileAt(s, s.hero.x, s.hero.y) === 'sand') {
      s.sandSteps++;
      if (s.sandSteps >= 2) lose(s, 'sand', res);
    } else s.sandSteps = 0;
    checkGuards(s, res);
  }

  function lampLights(l, x, y) {
    return Math.max(Math.abs(l.x - x), Math.abs(l.y - y)) <= 1;
  }

  function checkGuards(s, res) {
    if (s.lost) return;
    const guards = s.objects.filter((o) => o.type === 'guard');
    if (!guards.length) return;
    const lamps = litLamps(s);
    const cells = new Set(s.spots.flatMap((sp) => beam(s, sp).map(([x, y]) => x + ',' + y)));
    for (const o of guards) {
      const glow = s.glow > 0 && lampLights(s.hero, o.x, o.y);
      if (!glow && !cells.has(o.x + ',' + o.y) && !lamps.some((l) => lampLights(l, o.x, o.y))) continue;
      o.awake = glow ? 'glow' : 'lamp';
      lose(s, 'guard', res);
    }
  }

  // Один шаг конвейера: всех, кто стоит на стрелках (героя и предметы), сдвигает на клетку
  // по стрелке. Впереди стена или занято — остаётся. Вода — по правилам воды.
  // Возвращает { moved: [...], heroMoved, snapped, collected }.
  function beltAt(s, x, y) {
    return powered(s, 'tri') ? ARROWS[tileAt(s, x, y)] : undefined;
  }

  function heroStuck(s) {
    const dir = beltAt(s, s.hero.x, s.hero.y);
    if (!dir) return false;
    const d = DIRS[dir];
    const nx = s.hero.x + d.x, ny = s.hero.y + d.y;
    if (!heroCanStand(s, nx, ny)) return true;
    const ob = objectAt(s, nx, ny);
    if (!ob) return false;
    if (beltAt(s, ob.x, ob.y) || ob.floating) return false;
    return !PUSHABLE[ob.type] || ob.sinking || !canPushInto(s, ob, nx + d.x, ny + d.y);
  }

  const SPINS = 2;
  function conveyor(s) {
    const res = { moved: [], heroMoved: false };
    const riders = [];
    if (beltAt(s, s.hero.x, s.hero.y)) riders.push('hero');
    for (const o of s.objects) {
      if (o.sinking || o.ride != null || o.type === 'cat' || o.type === 'mate' || o.type === 'parrot') continue;
      if (beltAt(s, o.x, o.y) || (o.floating && CURRENTS[tileAt(s, o.x, o.y)])) riders.push(o);
    }
    if (!s.spin || s.spin.moves !== s.moves) s.spin = { moves: s.moves, seen: {} };
    const way = (at) => beltAt(s, at.x, at.y) || CURRENTS[tileAt(s, at.x, at.y)];
    // кто впереди на ленте, тот и освобождает место — повторяем, пока кто-то сдвигается
    let left = riders;
    let progress = true;
    while (left.length && progress) {
      progress = false;
      left = left.filter((r) => {
        const at = r === 'hero' ? s.hero : r;
        const d = DIRS[way(at)];
        const nx = at.x + d.x;
        const ny = at.y + d.y;
        const spot = `${r === 'hero' ? 'hero' : r.id} ${at.x},${at.y}`, laps = s.spin.seen[spot] || 0;
        if (laps >= SPINS) {
          if (laps === SPINS && r === 'hero') res.dizzy = true;
          s.spin.seen[spot] = SPINS + 1;
          return true;
        }
        if (r === 'hero') {
          if (!heroCanStand(s, nx, ny)) return true;
          const ob = objectAt(s, nx, ny);
          if (ob) {
            if (left.includes(ob)) return true;
            if (!PUSHABLE[ob.type] || ob.sinking || !canPushInto(s, ob, nx + d.x, ny + d.y)) return true;
            pushInto(s, ob, nx + d.x, ny + d.y, res);
            res.moved.push(ob);
          }
          moveHero(s, nx, ny, res);
          res.heroMoved = true;
        } else if (r.floating) {
          if (objectAt(s, nx, ny) || !WATERY[tileAt(s, nx, ny)]) return true;
          r.x = nx;
          r.y = ny;
          if (r.type === 'raft') moveRiders(s, r);
          if (!CURRENTS[tileAt(s, nx, ny)]) {
            r.floating = false;
            r.sinking = true;
          }
        } else {
          if ((s.hero.x === nx && s.hero.y === ny) || !canPushInto(s, r, nx, ny)) return true;
          pushInto(s, r, nx, ny, res);
        }
        s.spin.seen[spot] = laps + 1;
        res.moved.push(r);
        progress = true;
        return false;
      });
    }
    for (const r of left) {
      if (r !== 'hero' && r.floating) {
        r.floating = false;
        r.sinking = true;
      }
    }
    return res;
  }

  // Плиты: прожата та, на которой стоит ящик (бревно, шашка и герой — «мало веса»).
  function plates(s) {
    const list = [];
    for (let y = 0; y < s.h; y++) {
      for (let x = 0; x < s.w; x++) {
        if (!PLATE_COLOR[s.tiles[y][x]]) continue;
        const o = objectAt(s, x, y);
        const pressed = !!(o && (o.type === 'crate' || o.type === 'metal') && !o.sinking);
        const load = pressed ? 3 : o && o.type === 'log' ? 2 : o || (s.hero.x === x && s.hero.y === y) ? 1 : 0;
        list.push({ x, y, pressed, load, color: PLATE_COLOR[s.tiles[y][x]] });
      }
    }
    return list;
  }

  function catFree(s, x, y) {
    return isWalkableTile(s, x, y) && !objectAt(s, x, y) && !(s.hero.x === x && s.hero.y === y);
  }

  function smells(s, o) {
    return !!o && ((o.fish && !o.sinking) || (o.type === 'cart' && s.objects.some((f) => f.fish && f.ride === o.id)));
  }

  function fishKey(s) {
    return s.objects.filter((o) => o.fish && !o.sinking).map((o) => o.x + ',' + o.y).sort().join(';');
  }

  function runCats(s) {
    const moved = [];
    for (const c of s.objects) {
      if (c.type !== 'cat') continue;
      const key = fishKey(s);
      if (c.fear != null && c.fear === key) continue;
      delete c.fear;
      let best = null;
      for (const d of Object.values(DIRS)) {
        let n = 0;
        while (catFree(s, c.x + d.x * (n + 1), c.y + d.y * (n + 1))) n++;
        const o = objectAt(s, c.x + d.x * (n + 1), c.y + d.y * (n + 1));
        if (smells(s, o) && (!best || n < best.n)) best = { n, d };
      }
      if (!best || !best.n) continue;
      const from = { x: c.x, y: c.y };
      c.x += best.d.x * best.n;
      c.y += best.d.y * best.n;
      moved.push({ cat: c, from });
    }
    return moved;
  }

  function scareCats(s, dyn, cells, ev) {
    for (const c of s.objects) {
      if (c.type !== 'cat' || !cells.some(([x, y]) => x === c.x && y === c.y)) continue;
      const dx = Math.sign(c.x - dyn.x), dy = Math.sign(c.y - dyn.y);
      const from = { x: c.x, y: c.y };
      for (const [ax, ay] of [[dx, 0], [0, dy]]) {
        if (!ax && !ay) continue;
        while (catFree(s, c.x + ax, c.y + ay)) { c.x += ax; c.y += ay; }
        if (c.x !== from.x || c.y !== from.y) break;
      }
      c.fear = fishKey(s);
      (ev.scared = ev.scared || []).push({ cat: c, from });
    }
  }

  // Довести всё до покоя: вода и конвейер (для проверки уровней, без анимации).
  function resolve(s) {
    for (let i = 0; i < 200; i++) {
      settle(s);
      if (!conveyor(s).moved.length) {
        settle(s);
        if (runCats(s).length) continue;
        checkShock(s);
        checkGuards(s);
        return true;
      }
    }
    return false; // кружит по стрелкам бесконечно
  }

  // Предмет докатился до воды: бревно стало мостиком, шашка утонула.
  function settle(s) {
    const ev = { bridges: [], sank: [] };
    for (const o of s.objects) {
      if (o.ride != null && !s.objects.some((r) => r.id === o.ride && (r.type === 'raft' || r.type === 'cart'))) {
        delete o.ride;
        if (SINKS[tileAt(s, o.x, o.y)]) o.sinking = true;
      }
    }
    for (const o of s.objects) {
      if (!o.sinking || o.type !== 'raft') continue;
      if (WATERY[tileAt(s, o.x, o.y)] && tileAt(s, o.x, o.y) !== 'pool') {
        o.sinking = false;
        o.floating = !!CURRENTS[tileAt(s, o.x, o.y)];
      } else for (const r of s.objects) if (r.ride === o.id) { delete r.ride; r.sinking = true; }
    }
    for (const o of s.objects) {
      if (!o.sinking) continue;
      if (o.type === 'chunk' && tileAt(s, o.x, o.y) === 'lava') {
        s.tiles[o.y][o.x] = 'basalt';
        ev.bridges.push({ x: o.x, y: o.y, lava: true });
      } else if (o.type === 'plank' && WATERY[tileAt(s, o.x, o.y)] && tileAt(s, o.x, o.y) !== 'pool') {
        s.under = { ...s.under, [o.x + ',' + o.y]: tileAt(s, o.x, o.y) };
        s.tiles[o.y][o.x] = 'gangway';
        ev.bridges.push({ x: o.x, y: o.y, plank: true });
      } else if (o.type === 'log' && (tileAt(s, o.x, o.y) === 'sand' || tileAt(s, o.x, o.y) === 'lava')) {
        ev.sank.push({ x: o.x, y: o.y, type: o.type, sand: true });
      } else if (tileAt(s, o.x, o.y) === 'pool') {
        ev.sank.push({ x: o.x, y: o.y, type: o.type, pool: true });
      } else if (o.type === 'log' && CURRENTS[tileAt(s, o.x, o.y)]) {
        o.sinking = false;
        o.floating = true;
      } else if (o.type === 'log') {
        s.tiles[o.y][o.x] = 'bridge';
        ev.bridges.push({ x: o.x, y: o.y });
      } else {
        ev.sank.push({ x: o.x, y: o.y, type: o.type, sand: tileAt(s, o.x, o.y) === 'sand' });
      }
    }
    if (ev.bridges.length || ev.sank.length) {
      s.objects = s.objects.filter((o) => !o.sinking || (o.type === 'log' && o.floating));
      if (ev.bridges.length) s.tilesVersion++;
    }
    return ev;
  }

  // Нажать на ручку подрывного ящика: все шашки на карте взорвутся разом.
  function detonate(s, det) {
    if (det.pressed || hasLitDynamite(s) || !dynamiteLeft(s)) return false;
    saveHistory(s);
    det.pressed = true;
    for (const o of s.objects) {
      if (o.type === 'dynamite') o.fuse = DETONATE_DELAY;
    }
    s.moves++;
    afterTurn(s, {});
    return true;
  }

  function stickNear(s) {
    const take = (x, y) => s.objects.find((o) => o.type === 'single' && o.fuse == null && !o.sinking && o.x === x && o.y === y);
    const here = take(s.hero.x, s.hero.y);
    if (here) return here;
    for (const name of s.sticks ? [s.hero.dir] : [s.hero.dir, ...Object.keys(DIRS)]) {
      const o = take(s.hero.x + DIRS[name].x, s.hero.y + DIRS[name].y);
      if (o) return o;
    }
    return null;
  }

  function place(s) {
    if (s.lost || s.left) return false;
    const back = stickNear(s);
    if (back) {
      saveHistory(s);
      s.objects = s.objects.filter((o) => o !== back);
      s.placed = s.placed.filter((id) => id !== back.id);
      s.sticks++;
      s.moves++;
      afterTurn(s, {});
      return 'taken';
    }
    if (s.sticks <= 0) return false;
    const x = s.hero.x;
    const y = s.hero.y;
    const cart = cartNear(s);
    if (cart) {
      saveHistory(s);
      s.sticks--;
      const o = { id: s.nextId++, type: 'single', x: cart.x, y: cart.y, ride: cart.id };
      s.objects.push(o);
      s.placed = [...s.placed, o.id];
      s.moves++;
      afterTurn(s, {});
      return true;
    }
    if (!isWalkableTile(s, x, y) || ARROWS[tileAt(s, x, y)]) return false;
    if (objectAt(s, x, y) || s.items.some((i) => i.x === x && i.y === y)) return false;
    saveHistory(s);
    s.sticks--;
    const o = { id: s.nextId++, type: 'single', x, y };
    s.objects.push(o);
    s.placed = [...s.placed, o.id];
    s.moves++;
    afterTurn(s, {});
    return true;
  }

  function cartNear(s) {
    for (const name of [s.hero.dir, ...Object.keys(DIRS)]) {
      const d = DIRS[name];
      const o = s.objects.find((q) => q.type === 'cart' && q.x === s.hero.x + d.x && q.y === s.hero.y + d.y);
      if (o && !s.objects.some((q) => q.ride === o.id)) return o;
    }
    return null;
  }

  function leverNear(s, facing) {
    for (const name of facing ? [s.hero.dir] : Object.keys(DIRS)) {
      const d = DIRS[name];
      if (tileAt(s, s.hero.x + d.x, s.hero.y + d.y) === 'lever') return { x: s.hero.x + d.x, y: s.hero.y + d.y };
    }
    return null;
  }

  function onLine(s, x, y) {
    return tileAt(s, x, y) === 'rails' || !!s.railed[x + ',' + y];
  }

  function leverCart(s, lv, near = 1) {
    for (const a of Object.values(DIRS)) {
      const ex = lv.x + a.x, ey = lv.y + a.y;
      if (!onLine(s, ex, ey)) continue;
      for (const d of Object.values(DIRS)) {
        for (let i = near, x = ex + d.x * near, y = ey + d.y * near; i < 60 && onLine(s, x, y); i++, x += d.x, y += d.y) {
          const cart = s.objects.find((o) => o.type === 'cart' && o.x === x && o.y === y);
          if (cart) return { cart, ex, ey, home: i ? { x: -d.x, y: -d.y } : null };
        }
      }
    }
    return null;
  }

  function cartCanGo(s, cart, d) {
    if (tileAt(s, cart.x + d.x, cart.y + d.y) !== 'rails') return false;
    const o = objectAt(s, cart.x + d.x, cart.y + d.y);
    return !o || o.type === 'crate';
  }

  function leverPlan(s, lv) {
    const own = s.leverDirs[lv.x + ',' + lv.y];
    const c = leverCart(s, lv, own ? 0 : 1);
    if (!c) return null;
    const same = (p, q) => p.x === q.x && p.y === q.y;
    const back = (d) => ({ x: -d.x, y: -d.y });
    const list = [];
    if (own && !c.cart.last) list.push(DIRS[own]);
    if (!own) list.push(c.home);
    else if (c.home) list.push(c.home, back(c.home));
    else {
      if (c.cart.last) list.push(back(c.cart.last), c.cart.last);
      list.push(...Object.values(DIRS));
    }
    const go = list.find((d) => cartCanGo(s, c.cart, d));
    const dir = go || list[0];
    return { cart: c.cart, dir, can: !!go || !own, name: Object.keys(DIRS).find((k) => same(DIRS[k], dir)), stop: c.home && same(c.home, dir) ? { x: c.ex, y: c.ey } : null };
  }

  function switchNear(s, facing) {
    for (const name of facing ? [s.hero.dir] : Object.keys(DIRS)) {
      const x = s.hero.x + DIRS[name].x, y = s.hero.y + DIRS[name].y;
      if (SWITCH_KIND[tileAt(s, x, y)]) return { x, y };
    }
    return null;
  }

  function wheelNear(s, facing) {
    for (const name of facing ? [s.hero.dir] : [s.hero.dir, ...Object.keys(DIRS)]) {
      const x = s.hero.x + DIRS[name].x, y = s.hero.y + DIRS[name].y;
      if (tileAt(s, x, y) === 'wheel') return { x, y, dir: name };
    }
    return null;
  }

  function wheelFirst(s) {
    if (s.lost || s.left || useDetonatorNear(s)) return null;
    const at = wheelNear(s, true);
    if (at) return at;
    return leverNear(s) || switchNear(s) || lastPlaced(s) ? null : wheelNear(s);
  }

  function tilt(s, dirName) {
    if (s.lost || s.left || hasLitDynamite(s) || !wheelNear(s)) return false;
    const d = DIRS[dirName];
    const loose = s.objects.filter((o) => (LIFTS[o.type] || o.type === 'single') && !o.sinking && !o.floating && o.ride == null)
      .sort((a, b) => (b.x - a.x) * d.x + (b.y - a.y) * d.y);
    const before = JSON.stringify(s.objects);
    const plan = [];
    const res = { tilt: dirName, slid: plan };
    saveHistory(s);
    for (const o of loose) {
      const from = { x: o.x, y: o.y };
      for (let i = 0; i < 200; i++) {
        const x = o.x + d.x, y = o.y + d.y;
        if ((s.hero.x === x && s.hero.y === y) || !canPushInto(s, o, x, y)) break;
        pushInto(s, o, x, y, res);
        if (o.sinking || o.ride != null || !s.objects.includes(o)) break;
      }
      if (o.x !== from.x || o.y !== from.y || !s.objects.includes(o)) plan.push({ o, from });
    }
    if (JSON.stringify(s.objects) === before) {
      s.history.pop();
      return { tilt: dirName, slid: plan, idle: true };
    }
    s.moves++;
    afterTurn(s, res);
    return res;
  }

  function swing(s, crane, lv) {
    const a = crane.ends[crane.side], b = crane.ends[1 - crane.side];
    const o = objectAt(s, a.x, a.y);
    const load = o && LIFTS[o.type] && o.fuse == null ? o : null;
    if (load && occupied(s, b.x, b.y)) return { jammed: lv, busy: { x: b.x, y: b.y } };
    saveHistory(s);
    s.cranes = s.cranes.map((q) => (q === crane ? { ...q, side: 1 - q.side } : q));
    if (load) { load.x = b.x; load.y = b.y; }
    s.moves++;
    const res = { lever: lv, crane: { x: crane.x, y: crane.y, from: a, to: b, load }, ev: newEvents() };
    afterTurn(s, res);
    return res;
  }

  function lever(s) {
    if (s.lost || s.left) return false;
    const sw = switchNear(s, true) || (!leverNear(s) && switchNear(s));
    return pull(s, sw, sw ? null : leverNear(s, true) || leverNear(s));
  }

  function pull(s, sw, lv) {
    if (sw) {
      const kind = SWITCH_KIND[tileAt(s, sw.x, sw.y)];
      saveHistory(s);
      s.power = { ...s.power, [kind]: !s.power[kind] };
      s.moves++;
      const res = { lever: sw, power: kind, on: s.power[kind], ev: newEvents() };
      afterTurn(s, res);
      return res;
    }
    const crane = lv && s.cranes.find((q) => q.lever === lv.x + ',' + lv.y && q.ends.length === 2);
    if (crane) return swing(s, crane, lv);
    const c = lv && leverPlan(s, lv);
    if (!c || !c.can) {
      const lamps = lv ? s.lamps.filter((l) => l.lever === lv.x + ',' + lv.y) : [];
      if (!lamps.length) return false;
      saveHistory(s);
      for (const l of lamps) l.left = LANTERN_MOVES + 1;
      s.moves++;
      const res = { lever: lv, lamp: true, ev: newEvents() };
      afterTurn(s, res);
      return res;
    }
    saveHistory(s);
    const ev = newEvents();
    roll(s, c.cart, c.dir, ev, 0, c.stop);
    s.moves++;
    const res = { lever: lv, ev };
    afterTurn(s, res);
    if (ev.heroHit) res.lostBy = s.lostBy;
    return res;
  }

  function hasScope(s) {
    return !s.lost && !s.left && (s.fog || s.objects.some((o) => o.type === 'mate'));
  }

  function clearView(s, x, y) {
    const t = tileAt(s, x, y);
    if (DOOR_COLOR[t]) return doorOpen(s, x, y);
    return !!(WALKABLE[t] || SINKS[t] || WIRE_KIND[t]) || ['fence', 'gate', 'wgate', 'branch', 'snapped', 'reed'].includes(t);
  }

  function matePath(s, mate, at) {
    const from = { [mate.x + ',' + mate.y]: null };
    const q = [{ x: mate.x, y: mate.y }];
    for (const c of q) {
      if (Math.abs(c.x - at.x) + Math.abs(c.y - at.y) === 1) {
        const path = [];
        for (let p = c; p; p = from[p.x + ',' + p.y]) path.unshift(p);
        return path;
      }
      for (const d of Object.values(DIRS)) {
        const x = c.x + d.x, y = c.y + d.y, key = x + ',' + y;
        if (key in from || !catFree(s, x, y)) continue;
        from[key] = c;
        q.push({ x, y });
      }
    }
    return null;
  }

  function look(s, dirName) {
    if (!hasScope(s)) return false;
    const d = DIRS[dirName];
    s.hero.dir = dirName;
    const cells = [];
    let x = s.hero.x, y = s.hero.y;
    for (let i = 0; i < 200; i++) {
      x += d.x;
      y += d.y;
      if (tileAt(s, x, y) === 'void') break;
      cells.push({ x, y });
      if (s.fog) s.seen[x + ',' + y] = 1;
      const o = objectAt(s, x, y);
      if (!clearView(s, x, y) || (o && o.type !== 'raft')) break;
    }
    const res = { cells };
    const end = cells[cells.length - 1];
    const tile = end && tileAt(s, end.x, end.y);
    if (!end || (tile !== 'lever' && !SWITCH_KIND[tile])) return res;
    for (const mate of s.objects) {
      if (mate.type !== 'mate') continue;
      const path = matePath(s, mate, end);
      if (!path) continue;
      const done = pull(s, SWITCH_KIND[tile] ? end : null, SWITCH_KIND[tile] ? null : end);
      if (!done) return res;
      if (done.lever) {
        const to = path[path.length - 1], m = s.objects.find((o) => o.id === mate.id);
        m.x = to.x;
        m.y = to.y;
        if (s.fog) for (const p of path) around(s.seen, p.x, p.y);
      }
      return { ...res, ...done, cells, mate: { id: mate.id, path, at: end } };
    }
    return res;
  }

  function gift(s) {
    if (s.lost || s.left) return false;
    let full = null;
    for (const name of [s.hero.dir, ...Object.keys(DIRS).filter((k) => k !== s.hero.dir)]) {
      const d = DIRS[name];
      const f = objectAt(s, s.hero.x + d.x, s.hero.y + d.y);
      if (!f || !FLOWERS[f.type] || !f.food || f.sinking) continue;
      full = full || f;
      const mx = f.x + d.x, my = f.y + d.y, tx = mx + d.x, ty = my + d.y;
      const mid = tileAt(s, mx, my);
      if (objectAt(s, mx, my) || !(isWalkableTile(s, mx, my) || SINKS[mid] || mid === 'branch' || mid === 'snapped')) continue;
      if (!canPushInto(s, f.food, tx, ty)) continue;
      saveHistory(s);
      s.hero.dir = name;
      const o = { ...f.food, x: f.x, y: f.y };
      delete f.food;
      s.objects.push(o);
      const res = { spat: o, flower: f, from: { x: f.x, y: f.y }, to: { x: tx, y: ty } };
      pushInto(s, o, tx, ty, res);
      s.moves++;
      afterTurn(s, res);
      return res;
    }
    return full ? { full } : false;
  }

  function lastPlaced(s) {
    for (let i = s.placed.length - 1; i >= 0; i--) {
      const o = s.objects.find((q) => q.id === s.placed[i]);
      if (o && o.fuse == null) return o;
    }
    return null;
  }

  function remote(s) {
    const o = lastPlaced(s);
    if (!o || hasLitDynamite(s)) return false;
    saveHistory(s);
    o.fuse = REMOTE_DELAY;
    s.moves++;
    afterTurn(s, {});
    return o;
  }

  // Пробел: нажать на подрывной ящик, если он рядом (сначала тот, что перед лицом).
  function use(s) {
    const order = [s.hero.dir, ...Object.keys(DIRS).filter((k) => k !== s.hero.dir)];
    for (const name of order) {
      const d = DIRS[name];
      const obj = objectAt(s, s.hero.x + d.x, s.hero.y + d.y);
      if (obj && obj.type === 'detonator') {
        s.hero.dir = name; // поворачивается к ящику
        return detonate(s, obj);
      }
    }
    return false;
  }

  function act(s) {
    if (useDetonatorNear(s)) return { detonated: use(s) };
    const pulled = leverNear(s) || switchNear(s) ? lever(s) : null;
    if (pulled) return pulled;
    const o = remote(s);
    return o ? { remote: o } : lever(s) || {};
  }

  function useDetonatorNear(s) {
    return Object.values(DIRS).some((d) => {
      const o = objectAt(s, s.hero.x + d.x, s.hero.y + d.y);
      return o && o.type === 'detonator';
    });
  }

  function boomsLeft(s) {
    return dynamiteLeft(s) + s.objects.filter((o) => o.food && o.food.type === 'dynamite' && !o.sinking).length + s.sticks + s.items.filter((i) => i.type === 'stick').length +
      s.objects.filter((o) => o.type === 'single').length;
  }

  function dynamiteLeft(s) {
    return s.objects.filter((o) => o.type === 'dynamite' && !o.sinking).length;
  }

  function hasLitDynamite(s) {
    return s.objects.some((o) => FUSED[o.type] && o.fuse != null);
  }

  // Динамит кончился, а друзья ещё сидят — уровень уже не пройти.
  function noMoves(s) {
    if (s.lost || isWon(s) || hasLitDynamite(s)) return false;
    const key = s.moves + '|' + s.history.length + '|' + s.hero.x + ',' + s.hero.y;
    if (s._noMovesKey === key) return s._noMoves;
    s._noMovesKey = key;
    s._noMoves = calcNoMoves(s);
    return s._noMoves;
  }

  function calcNoMoves(s) {
    const copy = () => { const { history, ...rest } = s; return Object.assign(JSON.parse(JSON.stringify(rest)), { history: [] }); };
    const snap = (t) => JSON.stringify([t.hero.x, t.hero.y, t.objects.map((o) => [o.id, o.x, o.y, o.sinking, o.floating]), t.tiles, t.items.length]);
    const before = snap(s);
    for (const d of Object.keys(DIRS)) {
      const c = copy();
      if (!tryMove(c, d).moved) continue;
      if (c.lost) return false;
      resolve(c);
      if (c.lost || snap(c) !== before) return false;
    }
    if (gift(copy()).spat) return false;
    if (hasScope(s) && Object.keys(DIRS).some((d) => look(copy(), d).lever)) return false;
    if (wheelNear(s) && Object.keys(DIRS).some((d) => { const t = tilt(copy(), d); return t && !t.idle; })) return false;
    const r = act(copy());
    return !r.detonated && !r.remote && !r.lever;
  }

  function isStuck(s) {
    return !s.lost && !isWon(s) && s.goals.includes('rescue') && s.friendsFreed < s.friendsTotal && boomsLeft(s) === 0;
  }

  // Время идёт: после нажатия на ручку шашки взрываются.
  // Возвращает всё, что случилось за этот кадр, для эффектов и звуков.
  function tick(s, dt) {
    const ev = newEvents();
    if (!s.lost) {
      checkShock(s);
      checkGuards(s);
    }
    for (const o of s.objects) {
      if (FUSED[o.type] && o.fuse != null) o.fuse -= dt;
    }
    let boom;
    while ((boom = s.objects.find((o) => FUSED[o.type] && o.fuse != null && o.fuse <= 0))) {
      explode(s, boom, ev);
    }
    // Когда всё отгремело, ручка возвращается наверх.
    if (ev.explosions.length && !hasLitDynamite(s)) {
      for (const o of s.objects) if (o.type === 'detonator') o.pressed = false;
    }
    return ev;
  }

  // Клетки, которые задевает взрыв: квадрат 3×3 (старые уровни) или крест.
  function blastCells(s, x, y, shape) {
    if ((shape || s.blast) === 'cross') {
      return [[x, y], [x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]];
    }
    const cells = [];
    for (let yy = y - 1; yy <= y + 1; yy++) for (let xx = x - 1; xx <= x + 1; xx++) cells.push([xx, yy]);
    return cells;
  }

  function newEvents() {
    return { explosions: [], bricks: [], gates: [], destroyed: [], freed: [], drained: [], rocks: [], rolled: [], heroHit: false };
  }

  function drain(s, x, y, ev) {
    s.tiles[y][x] = 'dry';
    const stack = [[x, y]];
    while (stack.length) {
      const [cx, cy] = stack.pop();
      for (const d of Object.values(DIRS)) {
        const nx = cx + d.x;
        const ny = cy + d.y;
        if (!DRAINS[tileAt(s, nx, ny)]) continue;
        s.tiles[ny][nx] = 'dry';
        ev.drained.push({ x: nx, y: ny });
        stack.push([nx, ny]);
      }
    }
    for (const o of s.objects) {
      if (o.floating) o.floating = false;
      if ((o.type === 'log' || o.type === 'raft') && tileAt(s, o.x, o.y) === 'dry') o.sinking = false;
    }
    s.tilesVersion++;
  }

  function free(s, cage, ev) {
    s.objects = s.objects.filter((o) => o !== cage);
    s.friendsFreed++;
    ev.freed.push(cage);
  }

  function explode(s, dyn, ev) {
    s.objects = s.objects.filter((o) => o !== dyn);
    const shape = dyn.type === 'barrel' ? 'square' : s.blast;
    ev.explosions.push({ x: dyn.x, y: dyn.y, shape, type: dyn.type });
    const falls = [];
    const palms = [];

    const single = dyn.type === 'single';
    if (single && Math.hypot(s.hero.x - dyn.x, s.hero.y - dyn.y) < 2) {
      lose(s, 'blast');
      ev.heroHit = true;
    }
    for (const [x, y] of blastCells(s, dyn.x, dyn.y, shape)) {
      const tile = tileAt(s, x, y);
      if (s.cords.length) tearCords(s, x, y);
      if (single && (tile === 'pwall' || tile === 'pcrack')) {
        s.tiles[y][x] = tile === 'pwall' ? 'pcrack' : 'breach';
        s.tilesVersion++;
        (ev.walls = ev.walls || []).push({ x, y, stage: tile === 'pwall' ? 1 : 2 });
      } else if (tile === 'brick' || tile === 'stone') {
        s.tiles[y][x] = s.classic ? 'floor' : s.railed[x + ',' + y] ? 'rails' : tile === 'stone' ? 'stoneRubble' : 'rubble';
        s.tilesVersion++;
        ev.bricks.push({ x, y, stone: tile === 'stone' });
      } else if (tile === 'scree') {
        falls.push([x, y + 1]);
      } else if (tile === 'palm') {
        if ((x === dyn.x) !== (y === dyn.y)) palms.push([x, y, Math.sign(x - dyn.x), Math.sign(y - dyn.y)]);
      } else if (tile === 'dam') {
        ev.drained.push({ x, y });
        drain(s, x, y, ev);
      } else if (s.steel[x + ',' + y] && dyn.type !== 'barrel') {
        (ev.clang = ev.clang || []).push({ x, y });
      } else if (tile === 'gate' || tile === 'wgate') {
        s.tiles[y][x] = tile === 'gate' ? 'broken' : 'wbroken';
        s.tilesVersion++;
        ev.gates.push({ x, y });
        // друзья, чей загон закрывала эта решётка, свободны
        const key = `${x},${y}`;
        for (const o of s.objects.slice()) {
          if (o.type === 'cage' && o.gates && o.gates.includes(key)) free(s, o, ev);
        }
      }

      for (const r of s.objects.filter((o) => o.type === 'raft' && o.x === x && o.y === y)) {
        s.objects = s.objects.filter((o) => o !== r);
        ev.destroyed.push(r);
        for (const o of s.objects) if (o.ride === r.id) { delete o.ride; if (SINKS[tileAt(s, o.x, o.y)]) o.sinking = true; }
      }
      const obj = objectAt(s, x, y);
      if (obj) {
        if (obj.type === 'crate' || obj.type === 'mirror') {
          s.objects = s.objects.filter((o) => o !== obj);
          ev.destroyed.push(obj);
        } else if (obj.type === 'cage') {
          if (dyn.type === 'barrel' || !(obj.gates || []).some((k) => s.steel[k])) free(s, obj, ev);
        } else if (FUSED[obj.type] && (obj.fuse == null || obj.fuse > CHAIN_TIME)) {
          obj.fuse = CHAIN_TIME;
        } else if (obj.type === 'cart' && (obj.rammed || (x === dyn.x && y === dyn.y))) {
          wreck(s, obj, ev);
        } else if (obj.type === 'cart' && (x === dyn.x) !== (y === dyn.y)) {
          roll(s, obj, { x: Math.sign(x - dyn.x), y: Math.sign(y - dyn.y) }, ev);
        }
      }

      if (s.hero.x === x && s.hero.y === y) {
        lose(s, 'blast');
        ev.heroHit = true;
      }
    }
    for (const [x, y] of falls) rockfall(s, x, y, ev);
    for (const p of palms) fell(s, ...p, ev);
    scareCats(s, dyn, blastCells(s, dyn.x, dyn.y, shape), ev);
  }

  function spotDir(s, sp) {
    return (sp && sp.dir) || SPOT_TURN[s.turn % 4];
  }

  function ray(s, sp, shut) {
    let dir = spotDir(s, sp);
    const cells = [];
    const turns = [];
    let x = sp.x;
    let y = sp.y;
    for (let i = 0; i < 200; i++) {
      x += DIRS[dir].x;
      y += DIRS[dir].y;
      const t = tileAt(s, x, y);
      if (t === 'eye') return { cells, turns, dir, eye: x + ',' + y };
      if (t === 'void') break;
      if (shut && t === 'doorL') {
        if (!occupied(s, x, y)) break;
      } else if (!(heroCanStand(s, x, y) || WATERY[t] || t === 'lava' || t === 'snapped' || t === 'reed')) break;
      cells.push([x, y]);
      const o = objectAt(s, x, y);
      if (o && o.type === 'mirror') {
        dir = MIRROR_TURN[o.face][dir];
        turns.push([x, y]);
      } else if (o && OPAQUE_OBJ[o.type]) return { cells, turns, dir, eye: null, stop: true };
    }
    return { cells, turns, dir, eye: null };
  }

  function beam(s, sp) {
    return ray(s, sp).cells;
  }

  function litLamps(s) {
    const pl = plates(s).filter((p) => !isWireKind(p.color));
    const any = !pl.length || pl.some((p) => p.pressed);
    return s.lamps.filter((l) => (l.big ? lampOn(s, l, pl, any) : l.left > 0));
  }

  function lampOn(s, l, pl, any) {
    if (!l.color) return any;
    return pl.some((p) => p.pressed && p.color === l.color);
  }

  function rockfall(s, x, y, ev) {
    const t = tileAt(s, x, y);
    if (!isWalkableTile(s, x, y) && t !== 'sand') return;
    const o = objectAt(s, x, y);
    if (o && (o.type === 'cage' || o.type === 'detonator' || o.type === 'guard' || o.type === 'cat' || o.type === 'mate' || FLOWERS[o.type])) return;
    if (o) {
      s.objects = s.objects.filter((q) => q !== o);
      ev.destroyed.push(o);
    }
    s.tiles[y][x] = 'boulder';
    s.tilesVersion++;
    (ev.rocks = ev.rocks || []).push({ x, y });
    if (s.hero.x === x && s.hero.y === y) {
      lose(s, 'rock');
      ev.heroHit = true;
    }
  }

  const GOALS = {
    rescue: (s) => s.friendsTotal > 0 && s.friendsFreed >= s.friendsTotal,
    exit: (s) => s.left && s.loot.relic >= s.lootTotal.relic,
    collect: (s) => s.coinsTotal + s.gemsTotal > 0 && s.coins >= s.coinsTotal && s.gems >= s.gemsTotal,
  };

  function goalDone(s, g) {
    return GOALS[g] ? GOALS[g](s) : false;
  }

  function isWon(s) {
    return !s.lost && s.cords.every((c) => c.out) && s.goals.length > 0 && s.goals.every((g) => goalDone(s, g));
  }

  window.Game = {
    VIP_CHARS,
    friendIndex,
    isFriend,
    isVip,
    gift,
    whistle,
    hasScope,
    look,
    wheelNear,
    wheelFirst,
    tilt,
    FLOWERS,
    runCats,
    lever,
    leverNear,
    leverCart,
    leverPlan,
    TOP_TYPES,
    LOOT,
    CART_HITS,
    CART_SPEED,
    WALL_HP,
    DIRS,
    isClassic,
    newEvents,
    place,
    remote,
    act,
    boomsLeft,
    lastPlaced,
    beam,
    ray,
    litEyes,
    doorOpen,
    DOOR_COLOR,
    spotDir,
    litLamps,
    LANTERN_MOVES,
    createState,
    wireOn,
    powered,
    beltAt,
    SWITCH_KIND,
    WIRE_KIND,
    PLATE_COLOR,
    splitGround,
    splitTop,
    COVER_CHARS,
    coversItem,
    joinTop,
    GROUNDS,
    tileAt,
    objectAt,
    heroCanStand,
    conveyor,
    plates,
    resolve,
    ARROWS,
    heroStuck,
    CURRENTS,
    WATERY,
    terrainMap,
    tryMove,
    settle,
    use,
    tick,
    hasLitDynamite,
    dynamiteLeft,
    isStuck,
    BIOMES,
    biomeIndex,
    noMoves,
    undo,
    isWon,
    goalDone,
    GOALS,
  };
})();
