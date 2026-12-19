// Прогресс игрока: какие уровни пройдены и с каким числом ходов.
// Хранится в localStorage окна игры. Ключ — название уровня, а не номер:
// записанные из редактора уровни встают в конец своей главы и сдвигают номера.
(function () {
  const KEY = 'gamegg.progress';
  // Флаг разработки: все уровни открыты. ВЫКЛЮЧИТЬ (false) перед сборкой в exe.
  const DEV_ALL_OPEN = true;

  function load() {
    try {
      const data = JSON.parse(localStorage.getItem(KEY));
      if (data && typeof data.best === 'object') {
        // Старое сохранение — по номерам уровней. Номера тогда совпадали
        // с порядком в levels.js, по нему и переводим в названия.
        if (!data.byName) {
          const best = {};
          for (const [k, v] of Object.entries(data.best)) {
            const lv = LEVELS[Number(k)];
            if (lv) best[lv.name] = v;
          }
          return { byName: true, best };
        }
        return data;
      }
    } catch (e) {
      // испорченное сохранение — начинаем заново
    }
    return { byName: true, best: {} }; // best[название уровня] = лучший результат по ходам
  }

  let data = load();

  function save() {
    localStorage.setItem(KEY, JSON.stringify(data));
  }

  const nameOf = (i) => (LEVELS[i] ? LEVELS[i].name : null);

  function isDone(i) {
    const n = nameOf(i);
    return n != null && data.best[n] != null;
  }

  // Уровень открыт, если пройден предыдущий (первый открыт всегда).
  function isUnlocked(i) {
    return DEV_ALL_OPEN || i === 0 || isDone(i) || isDone(i - 1);
  }

  function markDone(i, moves, medal) {
    const n = nameOf(i);
    if (n == null) return;
    if (data.best[n] == null || moves < data.best[n]) data.best[n] = moves;
    data.medals = data.medals || {};
    if (medal && (data.medals[n] || 0) < medal) data.medals[n] = medal;
    save();
  }

  function medalFor(s) {
    if (!s.friendsTotal || s.friendsFreed < s.friendsTotal) return 0;
    const coins = s.coins >= s.coinsTotal;
    const gems = s.gems >= s.gemsTotal;
    return coins && gems ? 3 : coins || gems ? 2 : 1;
  }

  // С какого уровня продолжать: первый открытый и ещё не пройденный.
  function current() {
    for (let i = 0; i < LEVELS.length; i++) {
      if (isUnlocked(i) && !isDone(i)) return i;
    }
    return LEVELS.length - 1;
  }

  function chapterOf(levelIndex) {
    let ch = 0;
    CHAPTERS.forEach((c, i) => {
      if (levelIndex >= c.from) ch = i;
    });
    return ch;
  }

  // Глава, до которой дошёл игрок, — по ней выбирается вид меню.
  function reachedChapter() {
    let last = -1;
    for (let i = 0; i < LEVELS.length; i++) if (isDone(i)) last = i;
    if (last < 0) return 0;
    const ch = chapterOf(last);
    const list = levelsOfChapter(ch);
    if (list[list.length - 1] === last && ch + 1 < CHAPTERS.length) return ch + 1;
    return ch;
  }

  function levelsOfChapter(ch) {
    const from = CHAPTERS[ch].from;
    const to = ch + 1 < CHAPTERS.length ? CHAPTERS[ch + 1].from : Infinity;
    const list = [];
    for (let i = from; i < Math.min(to, LEVELS.length); i++) list.push(i);
    return list;
  }

  function reset() {
    data = { byName: true, best: {} };
    save();
  }

  window.Progress = {
    isDone,
    isUnlocked,
    markDone,
    current,
    chapterOf,
    reachedChapter,
    medalFor,
    medal: (i) => (data.medals && data.medals[nameOf(i)]) || 0,
    levelsOfChapter,
    best: (i) => data.best[nameOf(i)],
    reset,
    dev: DEV_ALL_OPEN,
  };
})();
