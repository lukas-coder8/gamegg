// Прогресс игрока. Хранится в localStorage окна игры. Ключ — id уровня.
// Обучение и основная часть открываются по порядку, бонусы — после финала главы и за кристаллы.
(function () {
  const KEY = 'gamegg.progress.v2';
  // Режим разработчика: все уровни открыты. В Electron — по файлу-ключу (main.js), в браузере (npm run serve) — всегда.
  const DEV_ALL_OPEN = window.GameApp ? !!window.GameApp.dev : true;
  const SECTIONS = ['tutorial', 'main', 'bonus'];

  function fresh() {
    return { best: {}, medals: {}, gems: {}, done: {}, keys: {}, quests: {}, skip: {}, tries: {}, time: {}, comics: {}, at: null };
  }

  const SLOTS = 3;
  const STORE = 'gamegg.slots.v1';
  const TRASH_MAX = 20;
  const files = window.GameApp && window.GameApp.saves;

  function readStore() {
    const parse = (t) => {
      try {
        const d = JSON.parse(t);
        if (d && Array.isArray(d.slots)) return d;
      } catch (e) {}
      return null;
    };
    const disk = files ? files.load() : null;
    const one = (t) => {
      try {
        const s = JSON.parse(t);
        return s && s.name && s.progress ? s : null;
      } catch (e) {
        return null;
      }
    };
    const force = disk && disk.force;
    const now = (force && parse(disk.text)) || parse(localStorage.getItem(STORE)) || (disk && parse(disk.text));
    const back = force && one(disk.text);
    if (!back) return now;
    const st = now || { v: 1, at: null, slots: [], trash: [] };
    const free = [0, 1, 2].find((i) => !st.slots[i]);
    if (free == null) (st.trash = st.trash || []).push({ ...back, gone: Date.now() });
    else st.slots[free] = back;
    return st;
  }

  function newSlot(name, look) {
    return { name, look: { ...Sprites.LOOK, ...look }, made: Date.now(), last: Date.now(), progress: fresh(), ach: {}, cnt: {} };
  }

  let store = readStore();
  if (!store) {
    store = { v: 1, at: null, slots: [], trash: [] };
    const old = load();
    if (Object.keys(old.best).length || Object.keys(old.done).length) {
      store.slots[0] = newSlot(DEV_ALL_OPEN ? 'Ася' : 'Игрок');
      store.slots[0].progress = old;
      store.at = 0;
    }
  }
  store.trash = store.trash || [];
  for (let i = 0; i < SLOTS; i++) {
    const s = store.slots[i] || null;
    if (s) Object.assign(s, { progress: { ...fresh(), ...s.progress }, ach: s.ach || {}, cnt: s.cnt || {}, look: { ...Sprites.LOOK, ...s.look } });
    store.slots[i] = s;
  }
  if (!store.slots[store.at]) store.at = null;

  function load() {
    try {
      const d = JSON.parse(localStorage.getItem(KEY));
      if (d && typeof d.best === 'object') return { ...fresh(), ...d };
    } catch (e) {
      // испорченное сохранение — начинаем заново
    }
    return fresh();
  }

  const active = () => (store.at == null ? null : store.slots[store.at]);
  let data = active() ? active().progress : fresh();

  let writeTimer = null;
  function toDisk(now) {
    clearTimeout(writeTimer);
    writeTimer = null;
    if (files) (now && files.saveNow ? files.saveNow : files.save)(JSON.stringify(store));
  }
  window.addEventListener('beforeunload', () => { if (writeTimer) toDisk(true); });

  function save() {
    const s = active();
    if (s) {
      s.progress = data;
      s.last = Date.now();
    }
    localStorage.setItem(STORE, JSON.stringify(store));
    if (files && !writeTimer) writeTimer = setTimeout(toDisk, 1500);
  }

  function choose(i) {
    store.at = store.slots[i] ? i : null;
    data = active() ? active().progress : fresh();
    Sprites.setHero(active() ? active().look : null);
    Keys.set(active() && active().keys);
    save();
  }

  function create(i, name, look) {
    if (i < 0 || i >= SLOTS || store.slots[i]) return false;
    store.slots[i] = newSlot(name, look);
    choose(i);
    return true;
  }

  function edit(i, name, look) {
    const s = store.slots[i];
    if (!s) return;
    s.name = name;
    s.look = { ...s.look, ...look };
    if (i === store.at) Sprites.setHero(s.look);
    save();
  }

  function removeSlot(i) {
    const s = store.slots[i];
    if (!s) return;
    store.trash.push({ ...s, gone: Date.now() });
    store.trash = store.trash.slice(-TRASH_MAX);
    store.slots[i] = null;
    if (files) files.keep(s.name, JSON.stringify(s));
    if (store.at === i) choose(-1);
    save();
    toDisk();
  }

  function restoreSlot(gone) {
    const i = store.slots.findIndex((s) => !s);
    const k = store.trash.findIndex((s) => s.gone === gone);
    if (i < 0 || k < 0) return -1;
    const { gone: _, ...s } = store.trash.splice(k, 1)[0];
    store.slots[i] = s;
    save();
    return i;
  }

  const CARRY = 'lohmaty-podryv';
  function pack() {
    const s = active();
    if (!s) return null;
    save();
    return JSON.stringify({ game: CARRY, v: 1, player: s });
  }

  const byKey = (a, b, pick) => {
    const out = { ...(a || {}) };
    for (const [k, v] of Object.entries(b || {})) out[k] = k in out ? pick(out[k], v) : v;
    return out;
  };
  const more = (x, y) => (typeof x === 'number' && typeof y === 'number' ? Math.max(x, y) : x && typeof x === 'object' && y && typeof y === 'object' && !Array.isArray(x) ? byKey(x, y, more) : x || y);
  const less = (x, y) => (typeof x === 'number' && typeof y === 'number' ? Math.min(x, y) : x || y);

  function join(mine, their) {
    const fresher = (their.last || 0) > (mine.last || 0) ? their : mine;
    const p = byKey(mine.progress, their.progress, more), cnt = byKey(mine.cnt, their.cnt, more);
    p.best = byKey(mine.progress.best, their.progress.best, less);
    p.at = fresher.progress.at;
    for (const k of ['clean', 'day', 'fails', 'act']) if (fresher.cnt[k] !== undefined) cnt[k] = fresher.cnt[k];
    return { ...mine, name: fresher.name, look: fresher.look, keys: fresher.keys, last: Math.max(mine.last || 0, their.last || 0), progress: p, ach: byKey(mine.ach, their.ach, less), cnt };
  }

  function unpack(text) {
    let s = null;
    try {
      const d = JSON.parse(text);
      if (d.game === CARRY && d.player && typeof d.player.name === 'string' && d.player.progress && typeof d.player.progress === 'object') s = d.player;
    } catch (e) {}
    if (!s) return { error: 'file' };
    s = { ...s, name: s.name.slice(0, 10), progress: { ...fresh(), ...s.progress }, ach: s.ach || {}, cnt: s.cnt || {}, look: { ...Sprites.LOOK, ...s.look } };
    let i = store.slots.findIndex((q) => q && s.made && q.made === s.made);
    const joined = i >= 0;
    if (!joined) i = store.slots.findIndex((q) => !q);
    if (i < 0) return { error: 'full' };
    if (joined && files) files.keep(store.slots[i].name, JSON.stringify(store.slots[i]));
    store.slots[i] = joined ? join(store.slots[i], s) : s;
    choose(i);
    toDisk();
    return { name: store.slots[i].name, joined };
  }

  function peek(i, fn) {
    const was = data;
    data = store.slots[i].progress;
    try { return fn(); } finally { data = was; }
  }

  const golds = (strict) => LEVELS.reduce((n, _, i) => n + (!isDevChapter(chapterOf(i)) && !(strict && sectionOf(i) === 'tutorial') && data.medals[keyOf(i)] === 3 ? 1 : 0), 0);

  function summary(i) {
    return peek(i, () => {
      const cur = current();
      const all = cur == null || isDone(cur);
      return { golds: golds(), chapter: cur == null ? '' : CHAPTERS[chapterOf(cur)].name, section: cur == null ? '' : sectionOf(cur), number: cur == null ? 0 : number(cur), all };
    });
  }

  Sprites.setHero(active() ? active().look : null);
  Keys.set(active() && active().keys);

  function setKeys(map) {
    if (!active()) return;
    active().keys = map;
    save();
  }

  const lvl = (i) => LEVELS[i];
  const keyOf = (i) => (lvl(i) ? lvl(i).id || lvl(i).name : null);
  const sectionOf = (i) => (lvl(i) && lvl(i).section) || 'main';
  const isDream = (i) => { const c = CHAPTERS[chapterOf(i)]; return !!c && c.prefix === 'gla'; };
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

  function campaign() {
    const list = [];
    CHAPTERS.forEach((c, ch) => {
      if (c.dev) return;
      const left = [places(ch, 'tutorial'), places(ch, 'main')];
      (c.waves || []).forEach((n, k) => list.push(...left[k % 2].splice(0, n)));
      list.push(...left[0], ...left[1]);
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
      if (isSandbox(i) || isDream(i) || sectionOf(i) !== 'main') continue;
      sum += data.gems[keyOf(i)] || 0;
    }
    return sum;
  }

  function honest() {
    const me = active();
    if (!me || me.honest) return;
    CHAPTERS.forEach((c, ch) => {
      const list = places(ch, 'main'), last = list[list.length - 1];
      if (c.dev || last == null || isDone(last)) return;
      delete me.progress.keys[c.prefix || c.name];
      delete me.progress.keys[c.name];
      delete me.ach['ch:' + c.prefix];
    });
    me.honest = 1;
    save();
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

  const chapterKey = (ch) => (CHAPTERS[ch] ? CHAPTERS[ch].prefix || CHAPTERS[ch].name : '');
  const isSkipped = (ch) => !!data.skip[chapterKey(ch)];

  const SKIP_ON = false;

  function canSkip(ch) {
    if (!SKIP_ON) return false;
    const c = CHAPTERS[ch];
    if (!c || !c.skip || isSkipped(ch)) return false;
    const chs = campaignChapters();
    if (chs.indexOf(ch) === chs.length - 1) return false;
    const first = campaign().find((i) => chapterOf(i) === ch);
    return first != null && isUnlocked(first);
  }

  function trySkip(ch, word) {
    const norm = (t) => String(t).trim().toLowerCase().replace(/ё/g, 'е');
    if (!canSkip(ch) || norm(word) !== norm(CHAPTERS[ch].skip)) return false;
    data.skip[chapterKey(ch)] = true;
    const chs = campaignChapters();
    data.at = chapterKey(chs[chs.indexOf(ch) + 1]);
    save();
    return true;
  }

  function visit(i) {
    if (!lvl(i) || isDevChapter(chapterOf(i)) || sectionOf(i) === 'bonus') return;
    data.at = chapterKey(chapterOf(i));
    save();
  }

  const comicSeen = (key) => !!data.comics[key];
  function seeComic(key) {
    data.comics[key] = true;
    save();
  }

  const HINT_TRIES = 5;
  const HINT_TIME = 15 * 60;
  function addTry(i) {
    const k = keyOf(i);
    data.tries[k] = (data.tries[k] || 0) + 1;
    save();
  }
  function addTime(i, sec) {
    const k = keyOf(i);
    data.time[k] = (data.time[k] || 0) + sec;
    save();
  }
  const hintReady = (i) => (data.tries[keyOf(i)] || 0) >= HINT_TRIES || (data.time[keyOf(i)] || 0) >= HINT_TIME;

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
    if (at === 0 || isDone(i) || (at > 0 && isDone(seq[at - 1]))) return true;
    return at > 0 && chapterOf(seq[at - 1]) !== ch && isSkipped(chapterOf(seq[at - 1]));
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
    if (at >= 0 && at + 1 < seq.length) return seq[at + 1];
    const left = seq.find((j) => j !== i && isSkipped(chapterOf(j)) && !isDone(j));
    return left == null ? null : left;
  }

  // Последний уровень игры — последний основной уровень последней главы.
  function isLastOfGame(i) {
    const seq = campaign();
    return seq.length > 0 && seq[seq.length - 1] === i && nextAfter(i) == null;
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
    if (s.sandbox || s.dream != null) return 0;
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
    const free = seq.filter((i) => isUnlocked(i) && !isDone(i));
    const same = DEV_ALL_OPEN || Object.keys(data.skip).length ? free.find((i) => chapterKey(chapterOf(i)) === data.at) : null;
    if (same != null) return same;
    if (free.length) return free[0];
    return seq[seq.length - 1];
  }

  function lastChapter() {
    const ch = CHAPTERS.findIndex((c, i) => !c.dev && chapterKey(i) === data.at);
    if (ch >= 0) return ch;
    const cur = current();
    return cur == null ? 0 : chapterOf(cur);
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
    SLOTS,
    slots: () => store.slots,
    slot: active,
    slotAt: () => store.at,
    trash: () => store.trash,
    choose,
    create,
    edit,
    removeSlot,
    restoreSlot,
    pack,
    unpack,
    summary,
    golds,
    setKeys,
    flush: () => toDisk(true),
    save,
    triesOf: (i) => data.tries[keyOf(i)] || 0,
    isDone,
    isUnlocked,
    canSkip,
    trySkip,
    isSkipped,
    visit,
    addTry,
    addTime,
    hintReady,
    markDone,
    comicSeen,
    seeComic,
    chapterKey,
    current,
    lastChapter,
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
    isDream,
    sectionOf,
    isDevChapter,
    visibleChapter,
    chapterGems,
    hasKey,
    honest,
    bonusState,
    quests: (i) => data.quests[keyOf(i)] || {},
    setQuest,
    best: (i) => data.best[keyOf(i)],
    reset,
    dev: DEV_ALL_OPEN,
  };
})();
