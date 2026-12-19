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
  //   '1'..'9'  клетка с другом (номер = какой друг)
  const TILE_BY_CHAR = { ' ': 'void', '.': 'floor', '#': 'stone', '%': 'brick' };

  // Что герой может двигать.
  const PUSHABLE = { crate: true, dynamite: true };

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

  function isWon(s) {
    return s.friendsTotal > 0 && s.friendsFreed >= s.friendsTotal;
  }

  window.Game = { DIRS, createState, tileAt, objectAt, tryMove, undo, isWon };
})();
