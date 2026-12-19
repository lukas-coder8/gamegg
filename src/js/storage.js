// Уровни из редактора: черновики и записанные в игру.
//   src/levels/chernoviki.json  — черновики, видны только в редакторе;
//   src/levels/zapisannye.json  — записанные уровни, встают в конец своей главы.
// Формат записи: { "name": "…", "chapter": "Луг", "map": ["HHHH…", …] }.
// В Electron файлы читает и пишет главный процесс (main.js, через preload.js) и сам
// отправляет их на GitHub. В браузере (npm run serve) — запасной вариант: localStorage.
(function () {
  const LS = { chernoviki: 'gamegg.chernoviki', zapisannye: 'gamegg.zapisannye' };
  const bridge = window.GameFiles || null; // есть только в Electron

  // Уровни из levels.js и их главы — запоминаем до того, как добавим записанные.
  const builtin = LEVELS.map((lv, i) => {
    let ch = 0;
    CHAPTERS.forEach((c, k) => {
      if (i >= c.from) ch = k;
    });
    return { ...lv, chapter: CHAPTERS[ch].name, builtin: true };
  });

  let drafts = [];
  let recorded = [];

  const chapterIndex = (name) => Math.max(0, CHAPTERS.findIndex((c) => c.name === name));

  // Собрать общий список уровней игры: по главам, в каждой — сначала уровни из levels.js,
  // потом записанные из редактора. Номера глав (CHAPTERS[].from) пересчитываются.
  function rebuild() {
    const all = [...builtin, ...recorded.map((lv) => ({ ...lv, recorded: true }))];
    LEVELS.length = 0;
    CHAPTERS.forEach((c, k) => {
      c.from = LEVELS.length;
      for (const lv of all) if (chapterIndex(lv.chapter) === k) LEVELS.push(lv);
    });
  }

  async function readList(which) {
    try {
      if (bridge) return clean(await bridge.read(which));
      const local = localStorage.getItem(LS[which]);
      if (local != null) return clean(JSON.parse(local));
      const res = await fetch(`levels/${which}.json`, { cache: 'no-store' });
      return res.ok ? clean(await res.json()) : [];
    } catch (e) {
      console.warn(`Не прочитался список ${which}:`, e);
      return [];
    }
  }

  // Оставляем только правильные записи.
  function clean(list) {
    if (!Array.isArray(list)) return [];
    return list
      .filter((lv) => lv && typeof lv.name === 'string' && Array.isArray(lv.map) && lv.map.length)
      .map((lv) => ({ name: lv.name, chapter: lv.chapter || CHAPTERS[0].name, map: lv.map.map(String) }));
  }

  async function init() {
    [drafts, recorded] = await Promise.all([readList('chernoviki'), readList('zapisannye')]);
    rebuild();
  }

  const entry = (lv) => ({ name: lv.name, chapter: lv.chapter, map: lv.map.slice() });

  // Изменение списка: op = { file, action: 'put' | 'delete', level?, name? }.
  // В Electron главный процесс сам делает git pull, пишет файл, коммитит и отправляет —
  // и возвращает свежий список (вдруг на GitHub его меняли с другого устройства).
  // Ответ: { ok, pushed, list, error }.
  async function change(op) {
    if (bridge) {
      const res = await bridge.change(op);
      if (res && res.list) {
        if (op.file === 'chernoviki') drafts = clean(res.list);
        else recorded = clean(res.list);
      }
      if (op.file === 'zapisannye') rebuild();
      return res || { ok: false, error: 'нет ответа' };
    }
    const list = op.file === 'chernoviki' ? drafts : recorded;
    apply(list, op);
    localStorage.setItem(LS[op.file], JSON.stringify(list));
    if (op.file === 'zapisannye') rebuild();
    return { ok: true, pushed: false, browser: true };
  }

  // То же правило, что в main.js: тот же номер — заменить на месте, новое — в конец (черновики — в начало).
  function apply(list, op) {
    // oldName — правка записанного уровня с новым названием: заменить старый на месте
    const i = list.findIndex((lv) => lv.name === (op.name || op.oldName || (op.level && op.level.name)));
    if (op.action === 'delete') {
      if (i >= 0) list.splice(i, 1);
    } else if (i >= 0) {
      list[i] = entry(op.level);
    } else if (op.file === 'chernoviki') {
      list.unshift(entry(op.level));
    } else {
      list.push(entry(op.level));
    }
  }

  window.LevelStore = {
    init,
    isElectron: !!bridge,
    drafts: () => drafts,
    recorded: () => recorded,
    builtinNames: () => builtin.map((lv) => lv.name),
    saveDraft: (level) => change({ file: 'chernoviki', action: 'put', level: entry(level) }),
    deleteDraft: (name) => change({ file: 'chernoviki', action: 'delete', name }),
    record: (level, oldName) => change({ file: 'zapisannye', action: 'put', level: entry(level), oldName }),
  };
})();
