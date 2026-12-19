// Прогресс игрока: какие уровни пройдены и с каким числом ходов.
// Хранится в localStorage окна игры.
(function () {
  const KEY = 'gamegg.progress';

  function load() {
    try {
      const data = JSON.parse(localStorage.getItem(KEY));
      if (data && typeof data.best === 'object') return data;
    } catch (e) {
      // испорченное сохранение — начинаем заново
    }
    return { best: {} }; // best[номер уровня] = лучший результат по ходам
  }

  let data = load();

  function save() {
    localStorage.setItem(KEY, JSON.stringify(data));
  }

  function isDone(i) {
    return data.best[i] != null;
  }

  // Уровень открыт, если пройден предыдущий (первый открыт всегда).
  function isUnlocked(i) {
    return i === 0 || isDone(i) || isDone(i - 1);
  }

  function markDone(i, moves) {
    if (data.best[i] == null || moves < data.best[i]) data.best[i] = moves;
    save();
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
    return chapterOf(current());
  }

  function levelsOfChapter(ch) {
    const from = CHAPTERS[ch].from;
    const to = ch + 1 < CHAPTERS.length ? CHAPTERS[ch + 1].from : Infinity;
    const list = [];
    for (let i = from; i < Math.min(to, LEVELS.length); i++) list.push(i);
    return list;
  }

  function reset() {
    data = { best: {} };
    save();
  }

  window.Progress = {
    isDone,
    isUnlocked,
    markDone,
    current,
    chapterOf,
    reachedChapter,
    levelsOfChapter,
    best: (i) => data.best[i],
    reset,
  };
})();
