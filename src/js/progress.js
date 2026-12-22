// Прогресс игрока. Хранится в localStorage окна игры. Ключ — id уровня.
// Обучение и основная часть открываются по порядку, бонусы — по ключу главы и кристаллам.
(function () {
  const KEY = 'gamegg.progress.v2';
  // Режим разработчика: все уровни открыты. В Electron — по файлу-ключу (main.js), в браузере (npm run serve) — всегда.
  const DEV_ALL_OPEN = window.GameApp ? !!window.GameApp.dev : true;
  const SECTIONS = ['tutorial', 'main', 'bonus'];

  function fresh() {
    return { best: {}, medals: {}, gems: {}, done: {}, keys: {}, quests: {} };
  }

  function load() {
    try {
      const d = JSON.parse(localStorage.getItem(KEY));
      if (d && typeof d.best === 'object') return { ...fresh(), ...d };
    } catch (e) {
      // испорченное сохранение — начинаем заново
    }
    return fresh();
  }

  let data = load();

  function save() {
    localStorage.setItem(KEY, JSON.stringify(data));
  }

  const lvl = (i) => LEVELS[i];
  const keyOf = (i) => (lvl(i) ? lvl(i).id || lvl(i).name : null);
  const sectionOf = (i) => (lvl(i) && lvl(i).section) || 'main';
  const isSandbox = (i) => !!(lvl(i) && lvl(i).sandbox);

  function chapterIndexByName(name) {
    return CHAPTERS.findIndex((c) => c.name === name);
  }

  function chapterOf(i) {
    return Math.max(0, chapterIndexByName(lvl(i).chapter));
  }

  const isDevChapter = (ch) => !!(CHAPTERS[ch] && CHAPTERS[ch].dev);
  const visibleChapter = (ch) => !isDevChapter(ch) || DEV_ALL_OPEN;

  function levelsOfChapter(ch) {
    const list = [];
    LEVELS.forEach((lv, i) => {
      if (chapterOf(i) === ch) list.push(i);
    });
    if (isDevChapter(ch)) return list;
    return list.sort((a, b) => SECTIONS.indexOf(sectionOf(a)) - SECTIONS.indexOf(sectionOf(b)) || a - b);
  }

  function places(ch, section) {
    return levelsOfChapter(ch).filter((i) => sectionOf(i) === section);
  }

  // Номер внутри раздела (в Сборнике — внутри главы); считается, не хранится.
  function number(i) {
    const ch = chapterOf(i);
    const list = isDevChapter(ch) ? levelsOfChapter(ch) : places(ch, sectionOf(i));
    return list.indexOf(i) + 1;
  }

  // Обучение и основная часть всех настоящих глав — одна цепочка, открывается по порядку.
  function campaign() {
    const list = [];
    CHAPTERS.forEach((c, ch) => {
      if (c.dev) return;
      list.push(...places(ch, 'tutorial'), ...places(ch, 'main'));
    });
    return list;
  }

  function isDone(i) {
    const k = keyOf(i);
    return k != null && (data.best[k] != null || !!data.done[k]);
  }

  function chapterGems(ch) {
    let sum = 0;
    for (const i of levelsOfChapter(ch)) {
      if (isSandbox(i) || sectionOf(i) !== 'main') continue;
      sum += data.gems[keyOf(i)] || 0;
    }
    return sum;
  }

  function hasKey(ch) {
    const c = CHAPTERS[ch];
    return !!(c && (data.keys[c.prefix || c.name] || data.keys[c.name]));
  }

  function isFinal(i) {
    if (isDevChapter(chapterOf(i)) || sectionOf(i) !== 'main' || isSandbox(i)) return false;
    const list = places(chapterOf(i), 'main');
    return list[list.length - 1] === i;
  }

  const gemsCache = new Map();
  function gemsIn(i) {
    const lv = lvl(i);
    if (!gemsCache.has(lv)) {
      let n = 0;
      try { n = Game.createState(lv).gemsTotal || 0; } catch (e) {}
      gemsCache.set(lv, n);
    }
    return gemsCache.get(lv);
  }

  function bonusNeed(i) {
    let sum = 0;
    for (const j of places(chapterOf(i), 'main')) if (!isSandbox(j)) sum += gemsIn(j);
    return sum;
  }

  // Что нужно бонусу и что уже есть: для экрана выбора.
  function bonusState(i) {
    const ch = chapterOf(i);
    const need = bonusNeed(i);
    const gems = chapterGems(ch);
    return { key: hasKey(ch), gems, need, open: hasKey(ch) && gems >= need };
  }

  function isUnlocked(i) {
    if (!lvl(i)) return false;
    if (DEV_ALL_OPEN) return true;
    const ch = chapterOf(i);
    if (isDevChapter(ch)) return false;
    if (sectionOf(i) === 'bonus') {
      if (!bonusState(i).open) return false;
      const list = places(ch, 'bonus');
      const at = list.indexOf(i);
      return at <= 0 || isDone(i) || isDone(list[at - 1]);
    }
    const seq = campaign();
    const at = seq.indexOf(i);
    return at === 0 || isDone(i) || (at > 0 && isDone(seq[at - 1]));
  }

  // Что открывать после уровня: следующее место цепочки; у бонусов и Сборника — ничего.
  function nextAfter(i) {
    const ch = chapterOf(i);
    if (isDevChapter(ch)) {
      const list = levelsOfChapter(ch);
      const at = list.indexOf(i);
      return at >= 0 && at + 1 < list.length ? list[at + 1] : null;
    }
    if (sectionOf(i) === 'bonus') {
      const list = places(ch, 'bonus');
      const at = list.indexOf(i);
      return at >= 0 && at + 1 < list.length ? list[at + 1] : null;
    }
    const seq = campaign();
    const at = seq.indexOf(i);
    return at >= 0 && at + 1 < seq.length ? seq[at + 1] : null;
  }

  // Последний уровень игры — последний основной уровень последней главы.
  function isLastOfGame(i) {
    const seq = campaign();
    return seq.length > 0 && seq[seq.length - 1] === i;
  }

  // Результат прохождения. Возвращает { key: true }, если выдан ключ главы.
  function markDone(i, moves, medal, gems) {
    const k = keyOf(i);
    const out = { key: false };
    if (k == null) return out;
    if (isSandbox(i)) {
      data.done[k] = true;
      save();
      return out;
    }
    if (data.best[k] == null || moves < data.best[k]) data.best[k] = moves;
    if (medal && (data.medals[k] || 0) < medal) data.medals[k] = medal;
    if ((gems || 0) > (data.gems[k] || 0)) data.gems[k] = gems;
    const chi = chapterOf(i);
    if (isFinal(i) && !hasKey(chi)) {
      data.keys[CHAPTERS[chi].prefix || CHAPTERS[chi].name] = true;
      out.key = true;
    }
    save();
    return out;
  }

  function medalFor(s) {
    if (s.sandbox) return 0;
    const kinds = [];
    if (s.goals && s.goals.includes('exit')) for (const t of ['nugget', 'fossil']) if (s.lootTotal[t]) kinds.push(s.loot[t] >= s.lootTotal[t]);
    if (s.coinsTotal) kinds.push(s.coins >= s.coinsTotal);
    if (s.gemsTotal) kinds.push(s.gems >= s.gemsTotal);
    if (kinds.every(Boolean)) return 3;
    return kinds.some(Boolean) ? 2 : 1;
  }

  // С какого уровня продолжать: первое открытое и ещё не пройденное место цепочки.
  // null — настоящих уровней ещё нет.
  function current() {
    const seq = campaign();
    if (!seq.length) return null;
    for (const i of seq) if (isUnlocked(i) && !isDone(i)) return i;
    return seq[seq.length - 1];
  }

  function campaignChapters() {
    return CHAPTERS.map((c, i) => i).filter((i) => !isDevChapter(i));
  }

  // Глава, до которой дошёл игрок, — по ней выбирается вид меню (0 — первая настоящая).
  function reachedChapter() {
    const seq = campaign();
    let last = -1;
    for (let k = 0; k < seq.length; k++) if (isDone(seq[k])) last = k;
    const chs = campaignChapters();
    if (last < 0) return 0;
    const i = seq[last];
    const at = chs.indexOf(chapterOf(i));
    const rest = seq.slice(last + 1).filter((j) => chapterOf(j) === chapterOf(i));
    if (!rest.length && at + 1 < chs.length) return at + 1;
    return Math.max(0, at);
  }

  function reset() {
    data = fresh();
    save();
  }

  function setQuest(i, quest, value) {
    const k = keyOf(i);
    if (k == null) return;
    data.quests[k] = data.quests[k] || {};
    data.quests[k][quest] = value;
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
    medal: (i) => data.medals[keyOf(i)] || 0,
    gemsOf: (i) => data.gems[keyOf(i)] || 0,
    levelsOfChapter,
    places,
    number,
    campaign,
    nextAfter,
    isLastOfGame,
    isFinal,
    isSandbox,
    sectionOf,
    isDevChapter,
    visibleChapter,
    chapterGems,
    hasKey,
    bonusState,
    quests: (i) => data.quests[keyOf(i)] || {},
    setQuest,
    best: (i) => data.best[keyOf(i)],
    reset,
    dev: DEV_ALL_OPEN,
  };
})();
