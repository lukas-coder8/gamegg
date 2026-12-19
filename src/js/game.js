// Логика игры: состояние уровня и правила ходов. Здесь нет отрисовки,
// только данные — так правила проще проверять и менять.
(function () {
  const DIRS = {
    up: { x: 0, y: -1 },
    down: { x: 0, y: 1 },
    left: { x: -1, y: 0 },
    right: { x: 1, y: 0 },
  };

  // Символы карты уровня:
  //   ' '  пустота за пределами уровня
  //   '.'  трава (пол)
  //   '#'  каменная стена — не ломается
  //   '%'  кирпичная стена — её можно взорвать
  //   '@'  герой
  //   'c'  ящик — можно толкать
  //   'd'  динамит — можно толкать
  //   'T'  подрывной ящик «ТНТ» — нажал, и взрываются все шашки разом
  //   '1'..'9'  клетка с другом (номер = какой друг)
  const TILE_BY_CHAR = { ' ': 'void', '.': 'floor', '#': 'stone', '%': 'brick' };

  // Что герой может двигать.
  const PUSHABLE = { crate: true, dynamite: true };

  const DETONATE_DELAY = 0.45; // секунд от нажатия до взрыва (по проводам бежит искра)
  const CHAIN_TIME = 0.25; // через сколько взрывается динамит, задетый соседним взрывом
  const BLAST_RADIUS = 1; // взрыв задевает квадрат 3×3 вокруг шашки

  function createState(def) {
    const rows = def.map;
    const h = rows.length;
    const w = Math.max(...rows.map((r) => r.length));
    const tiles = [];
    const objects = [];
    let hero = null;
    let nextId = 1;

    for (let y = 0; y < h; y++) {
      const row = [];
      for (let x = 0; x < w; x++) {
        const ch = rows[y][x] || ' ';
        let tile = TILE_BY_CHAR[ch];
        if (tile === undefined) {
          // Всё, что не стена и не пустота, стоит на траве.
          tile = 'floor';
          if (ch === '@') hero = { x, y, dir: 'down' };
          else if (ch === 'c') objects.push({ id: nextId++, type: 'crate', x, y });
          else if (ch === 'd') objects.push({ id: nextId++, type: 'dynamite', x, y });
          else if (ch === 'T') objects.push({ id: nextId++, type: 'detonator', x, y, pressed: false });
          else if (ch >= '1' && ch <= '9') {
            objects.push({ id: nextId++, type: 'cage', x, y, friend: Number(ch) - 1 });
          } else {
            console.warn(`Неизвестный символ '${ch}' в уровне "${def.name}" (${x}, ${y})`);
          }
        }
        row.push(tile);
      }
      tiles.push(row);
    }

    if (!hero) throw new Error(`В уровне "${def.name}" нет героя '@'`);

    return {
      name: def.name,
      w,
      h,
      tiles,
      objects,
      hero,
      moves: 0,
      friendsTotal: objects.filter((o) => o.type === 'cage').length,
      friendsFreed: 0,
      lost: false, // герой попал под взрыв
      history: [],
    };
  }

  function tileAt(s, x, y) {
    if (x < 0 || y < 0 || x >= s.w || y >= s.h) return 'void';
    return s.tiles[y][x];
  }

  function isWalkableTile(s, x, y) {
    return tileAt(s, x, y) === 'floor';
  }

  function objectAt(s, x, y) {
    return s.objects.find((o) => o.x === x && o.y === y) || null;
  }

  // Запоминаем состояние перед ходом, чтобы его можно было отменить.
  function saveHistory(s) {
    s.history.push(
      JSON.stringify({
        tiles: s.tiles,
        objects: s.objects,
        hero: s.hero,
        moves: s.moves,
        friendsFreed: s.friendsFreed,
        lost: s.lost,
      })
    );
    if (s.history.length > 500) s.history.shift();
  }

  function undo(s) {
    const saved = s.history.pop();
    if (!saved) return false;
    Object.assign(s, JSON.parse(saved));
    return true;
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
    if (obj) {
      // Шагнул в подрывной ящик — нажал на ручку.
      if (obj.type === 'detonator') return { moved: false, detonated: detonate(s, obj) };
      if (!PUSHABLE[obj.type]) return { moved: false, bump: true };
      const bx = nx + d.x;
      const by = ny + d.y;
      if (!isWalkableTile(s, bx, by) || objectAt(s, bx, by)) {
        return { moved: false, bump: true };
      }
      saveHistory(s);
      obj.x = bx;
      obj.y = by;
      s.hero.x = nx;
      s.hero.y = ny;
      s.moves++;
      return { moved: true, pushed: obj };
    }

    saveHistory(s);
    s.hero.x = nx;
    s.hero.y = ny;
    s.moves++;
    return { moved: true };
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
    return s.objects.filter((o) => o.type === 'dynamite').length;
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
    const ev = { explosions: [], bricks: [], destroyed: [], freed: [], heroHit: false };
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

  function explode(s, dyn, ev) {
    s.objects = s.objects.filter((o) => o !== dyn);
    ev.explosions.push({ x: dyn.x, y: dyn.y });

    for (let y = dyn.y - BLAST_RADIUS; y <= dyn.y + BLAST_RADIUS; y++) {
      for (let x = dyn.x - BLAST_RADIUS; x <= dyn.x + BLAST_RADIUS; x++) {
        if (tileAt(s, x, y) === 'brick') {
          s.tiles[y][x] = 'floor';
          ev.bricks.push({ x, y });
        }

        const obj = objectAt(s, x, y);
        if (obj) {
          if (obj.type === 'crate') {
            s.objects = s.objects.filter((o) => o !== obj);
            ev.destroyed.push(obj);
          } else if (obj.type === 'cage') {
            s.objects = s.objects.filter((o) => o !== obj);
            s.friendsFreed++;
            ev.freed.push(obj);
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
  }

  function isWon(s) {
    return !s.lost && s.friendsTotal > 0 && s.friendsFreed >= s.friendsTotal;
  }

  window.Game = {
    DIRS,
    createState,
    tileAt,
    objectAt,
    tryMove,
    use,
    tick,
    hasLitDynamite,
    dynamiteLeft,
    isStuck,
    undo,
    isWon,
  };
})();
