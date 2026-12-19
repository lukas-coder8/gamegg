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
  //   'L'  бревно — толкается
  //   '$'  монетка, 'o' кристалл — собираются для 100 %
  //   'E'  вход — табличка на краю карты
  //   взрыв — крестом: клетка шашки и четыре соседние
  // Общие для всех:
  //   '@'  герой
  //   'd'  динамит — можно толкать
  //   'T'  подрывной ящик «ТНТ» — нажал, и взрываются все шашки разом
  const TILE_BY_CHAR = {
    ' ': 'void',
    '.': 'floor',
    '#': 'stone',
    '%': 'brick',
    ',': 'grass',
    H: 'hedge',
    Y: 'bush',
    '*': 'bed',
    f: 'fence',
    W: 'water',
    B: 'bridge',
    G: 'gate',
    X: 'broken',
    E: 'entrance',
  };
  // Обратно: клетка → символ (для рисования поля новых уровней).
  const CHAR_BY_TILE = {};
  for (const [ch, t] of Object.entries(TILE_BY_CHAR)) CHAR_BY_TILE[t] = ch;

  // По каким клеткам можно ходить и катить предметы.
  const WALKABLE = { floor: true, grass: true, bridge: true, broken: true };

  // Что герой может двигать.
  const PUSHABLE = { crate: true, dynamite: true, log: true };

  const DETONATE_DELAY = 0.45; // секунд от нажатия до взрыва (по проводам бежит искра)
  const CHAIN_TIME = 0.25; // через сколько взрывается динамит, задетый соседним взрывом

  const isDigit = (ch) => ch >= '1' && ch <= '9';

  function createState(def) {
    const rows = def.map;
    const h = rows.length;
    const w = Math.max(...rows.map((r) => r.length));
    const all = rows.join('');
    // Старые уровни — с каменными стенами; всё остальное — новый вид.
    const classic = /[#%]/.test(all);
    const tiles = [];
    const objects = [];
    const items = [];
    const penCells = []; // где сидят друзья в загонах (для рисования травы под ними)
    let hero = null;
    let nextId = 1;
    let friendNo = 0;
    const at = (x, y) => (rows[y] || '')[x] || ' ';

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
          else if (ch === 'T') objects.push({ id: nextId++, type: 'detonator', x, y, pressed: false });
          else if (ch === '$' && !classic) items.push({ id: nextId++, type: 'coin', x, y });
          else if (ch === 'o' && !classic) items.push({ id: nextId++, type: 'gem', x, y });
          else if (ch === 'A' && !classic) {
            objects.push({ id: nextId++, type: 'cage', kind: 'iron', x, y, friend: friendNo++ });
          } else if (isDigit(ch)) {
            if (classic) {
              objects.push({ id: nextId++, type: 'cage', kind: 'old', x, y, friend: Number(ch) - 1 });
            } else {
              tile = 'grass';
              penCells.push({ x, y });
              objects.push({ id: nextId++, type: 'cage', kind: 'pen', x, y, friend: friendNo++ });
            }
          } else {
            console.warn(`Неизвестный символ '${ch}' в уровне "${def.name}" (${x}, ${y})`);
          }
        }
        row.push(tile);
      }
      tiles.push(row);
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
            if (c === 'G') gates.add(key);
            else if (o.kind === 'pen' && (isDigit(c) || c === ',') && !seen.has(key)) {
              seen.add(key);
              stack.push([nx, ny]);
            }
          }
        }
        o.gates = [...gates];
      }
    }

    // Нет героя — ставим его у входа или на первую свободную клетку
    // (так можно сыграть даже недоделанный уровень из редактора).
    if (!hero) {
      const free = (x, y) => WALKABLE[tiles[y] && tiles[y][x]] && !objects.some((o) => o.x === x && o.y === y);
      for (let y = 0; y < h && !hero; y++) {
        for (let x = 0; x < w && !hero; x++) {
          if (at(x, y) !== 'E') continue;
          for (const d of Object.values(DIRS)) {
            if (free(x + d.x, y + d.y)) {
              hero = { x: x + d.x, y: y + d.y, dir: 'down' };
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

    return {
      name: def.name,
      chapter: def.chapter,
      classic,
      blast: classic ? 'square' : 'cross',
      w,
      h,
      tiles,
      tilesVersion: 0, // растёт, когда меняются клетки (мостик, сломанная решётка)
      penCells,
      objects,
      items,
      hero,
      moves: 0,
      friendsTotal: objects.filter((o) => o.type === 'cage').length,
      friendsFreed: 0,
      coinsTotal: items.filter((i) => i.type === 'coin').length,
      gemsTotal: items.filter((i) => i.type === 'gem').length,
      coins: 0,
      gems: 0,
      lost: false, // герой попал под взрыв
      history: [],
    };
  }

  function tileAt(s, x, y) {
    if (x < 0 || y < 0 || x >= s.w || y >= s.h) return 'void';
    return s.tiles[y][x];
  }

  function isWalkableTile(s, x, y) {
    return !!WALKABLE[tileAt(s, x, y)];
  }

  function objectAt(s, x, y) {
    return s.objects.find((o) => o.x === x && o.y === y) || null;
  }

  // Карта символами по текущему состоянию клеток — для рисования поля новых уровней.
  // Предметы (герой, шашки, бревна, друзья) рисуются отдельно, здесь только земля и стены.
  function terrainMap(s) {
    const rows = s.tiles.map((row) => row.map((t) => CHAR_BY_TILE[t] || '.'));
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
        lost: s.lost,
      })
    );
    if (s.history.length > 500) s.history.shift();
  }

  function undo(s) {
    const saved = s.history.pop();
    if (!saved) return false;
    Object.assign(s, JSON.parse(saved));
    s.tilesVersion++;
    return true;
  }

  // Куда можно закатить предмет: на пол, а шашку и бревно — ещё и в воду.
  function canPushInto(s, obj, x, y) {
    if (objectAt(s, x, y)) return false;
    if (isWalkableTile(s, x, y)) return true;
    return tileAt(s, x, y) === 'water' && (obj.type === 'dynamite' || obj.type === 'log');
  }

  // Попытка шагнуть в направлении dir. Возвращает, что произошло,
  // чтобы отрисовка и звук могли на это отреагировать.
  function tryMove(s, dirName) {
    const d = DIRS[dirName];
    s.hero.dir = dirName;
    const nx = s.hero.x + d.x;
    const ny = s.hero.y + d.y;

    if (!isWalkableTile(s, nx, ny)) return { moved: false, bump: true };

    const obj = objectAt(s, nx, ny);
    let res = { moved: true };
    if (obj) {
      // Шагнул в подрывной ящик — нажал на ручку.
      if (obj.type === 'detonator') return { moved: false, detonated: detonate(s, obj) };
      if (!PUSHABLE[obj.type]) return { moved: false, bump: true };
      const bx = nx + d.x;
      const by = ny + d.y;
      if (!canPushInto(s, obj, bx, by)) return { moved: false, bump: true };
      saveHistory(s);
      obj.x = bx;
      obj.y = by;
      res = { moved: true, pushed: obj };
      if (tileAt(s, bx, by) === 'water') {
        // Бревно ложится мостиком, шашка тонет. Убираем предмет после анимации толчка.
        obj.sinking = true;
        if (obj.type === 'log') res.bridge = { x: bx, y: by, obj };
        else res.sank = { x: bx, y: by, obj };
      }
    } else {
      saveHistory(s);
    }
    s.hero.x = nx;
    s.hero.y = ny;
    s.moves++;
    // Монетки и кристаллы собираются, когда на них наступаешь.
    const item = s.items.find((i) => i.x === nx && i.y === ny);
    if (item) {
      s.items = s.items.filter((i) => i !== item);
      if (item.type === 'coin') s.coins++;
      else s.gems++;
      res.collected = item;
    }
    return res;
  }

  // Предмет докатился до воды: бревно стало мостиком, шашка утонула.
  function settle(s) {
    const ev = { bridges: [], sank: [] };
    for (const o of s.objects) {
      if (!o.sinking) continue;
      if (o.type === 'log') {
        s.tiles[o.y][o.x] = 'bridge';
        ev.bridges.push({ x: o.x, y: o.y });
      } else {
        ev.sank.push({ x: o.x, y: o.y });
      }
    }
    if (ev.bridges.length || ev.sank.length) {
      s.objects = s.objects.filter((o) => !o.sinking);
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
    return true;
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

  function dynamiteLeft(s) {
    return s.objects.filter((o) => o.type === 'dynamite' && !o.sinking).length;
  }

  function hasLitDynamite(s) {
    return s.objects.some((o) => o.type === 'dynamite' && o.fuse != null);
  }

  // Динамит кончился, а друзья ещё сидят — уровень уже не пройти.
  function isStuck(s) {
    return !s.lost && !isWon(s) && dynamiteLeft(s) === 0;
  }

  // Время идёт: после нажатия на ручку шашки взрываются.
  // Возвращает всё, что случилось за этот кадр, для эффектов и звуков.
  function tick(s, dt) {
    const ev = { explosions: [], bricks: [], gates: [], destroyed: [], freed: [], heroHit: false };
    if (s.lost) return ev;
    for (const o of s.objects) {
      if (o.type === 'dynamite' && o.fuse != null) o.fuse -= dt;
    }
    let boom;
    while ((boom = s.objects.find((o) => o.type === 'dynamite' && o.fuse != null && o.fuse <= 0))) {
      explode(s, boom, ev);
    }
    // Когда всё отгремело, ручка возвращается наверх.
    if (ev.explosions.length && !hasLitDynamite(s)) {
      for (const o of s.objects) if (o.type === 'detonator') o.pressed = false;
    }
    return ev;
  }

  // Клетки, которые задевает взрыв: квадрат 3×3 (старые уровни) или крест.
  function blastCells(s, x, y) {
    if (s.blast === 'cross') {
      return [[x, y], [x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]];
    }
    const cells = [];
    for (let yy = y - 1; yy <= y + 1; yy++) for (let xx = x - 1; xx <= x + 1; xx++) cells.push([xx, yy]);
    return cells;
  }

  function free(s, cage, ev) {
    s.objects = s.objects.filter((o) => o !== cage);
    s.friendsFreed++;
    ev.freed.push(cage);
  }

  function explode(s, dyn, ev) {
    s.objects = s.objects.filter((o) => o !== dyn);
    ev.explosions.push({ x: dyn.x, y: dyn.y, shape: s.blast });

    for (const [x, y] of blastCells(s, dyn.x, dyn.y)) {
      const tile = tileAt(s, x, y);
      if (tile === 'brick') {
        s.tiles[y][x] = 'floor';
        ev.bricks.push({ x, y });
      } else if (tile === 'gate') {
        s.tiles[y][x] = 'broken';
        s.tilesVersion++;
        ev.gates.push({ x, y });
        // друзья, чей загон закрывала эта решётка, свободны
        const key = `${x},${y}`;
        for (const o of s.objects.slice()) {
          if (o.type === 'cage' && o.gates && o.gates.includes(key)) free(s, o, ev);
        }
      }

      const obj = objectAt(s, x, y);
      if (obj) {
        if (obj.type === 'crate') {
          s.objects = s.objects.filter((o) => o !== obj);
          ev.destroyed.push(obj);
        } else if (obj.type === 'cage') {
          free(s, obj, ev);
        } else if (obj.type === 'dynamite' && (obj.fuse == null || obj.fuse > CHAIN_TIME)) {
          obj.fuse = CHAIN_TIME; // цепная реакция
        }
      }

      if (s.hero.x === x && s.hero.y === y) {
        s.lost = true;
        ev.heroHit = true;
      }
    }
  }

  function isWon(s) {
    return !s.lost && s.friendsTotal > 0 && s.friendsFreed >= s.friendsTotal;
  }

  window.Game = {
    DIRS,
    createState,
    tileAt,
    objectAt,
    terrainMap,
    tryMove,
    settle,
    use,
    tick,
    hasLitDynamite,
    dynamiteLeft,
    isStuck,
    undo,
    isWon,
  };
})();
