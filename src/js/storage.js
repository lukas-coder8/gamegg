(function () {
  const LS = { chernoviki: 'gamegg.chernoviki', levels: 'gamegg.levels' };
  const bridge = window.GameFiles || null;

  let drafts = [];
  let pending = [];

  const chapterIndex = (name) => Math.max(0, CHAPTERS.findIndex((c) => c.name === name));

  function setLevels(list) {
    const all = clean(list);
    LEVELS.length = 0;
    CHAPTERS.forEach((c, k) => {
      c.from = LEVELS.length;
      for (const lv of all) if (chapterIndex(lv.chapter) === k) LEVELS.push(lv);
    });
  }

  function clean(list) {
    if (!Array.isArray(list)) return [];
    return list
      .filter((lv) => lv && typeof lv.name === 'string' && Array.isArray(lv.map) && lv.map.length)
      .map((lv) => ({ name: lv.name, chapter: lv.chapter || CHAPTERS[0].name, map: lv.map.map(String) }));
  }

  async function readDrafts() {
    try {
      if (bridge) return clean(await bridge.read('chernoviki'));
      const local = localStorage.getItem(LS.chernoviki);
      if (local != null) return clean(JSON.parse(local));
      const res = await fetch('levels/chernoviki.json', { cache: 'no-store' });
      return res.ok ? clean(await res.json()) : [];
    } catch (e) {
      console.warn('Не прочитались черновики:', e);
      return [];
    }
  }

  async function init() {
    drafts = await readDrafts();
    try {
      pending = bridge ? await bridge.pending() : JSON.parse(localStorage.getItem('gamegg.pending') || '[]');
    } catch (e) {
      pending = [];
    }
    if (!bridge) {
      try {
        const local = localStorage.getItem(LS.levels);
        if (local != null) setLevels(JSON.parse(local));
      } catch (e) {}
    }
    setLevels(LEVELS);
  }

  const entry = (lv) => ({ name: lv.name, chapter: lv.chapter, map: lv.map.slice() });

  async function change(op) {
    if (bridge) {
      const res = await bridge.change(op);
      if (res && res.list) {
        if (op.file === 'chernoviki') drafts = clean(res.list);
        else setLevels(res.list);
      }
      if (res && res.pending) pending = res.pending;
      return res || { ok: false, error: 'нет ответа' };
    }
    const list = op.file === 'chernoviki' ? drafts : LEVELS.map(entry);
    apply(list, op);
    if (op.file === 'levels') {
      setLevels(list);
      if (!pending.includes(op.level.name)) pending.push(op.level.name);
      localStorage.setItem('gamegg.pending', JSON.stringify(pending));
      localStorage.setItem(LS.levels, JSON.stringify(list));
      return { ok: true, local: true, browser: true };
    }
    localStorage.setItem(LS[op.file], JSON.stringify(list));
    return { ok: true, pushed: false, browser: true };
  }

  function apply(list, op) {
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

  async function send() {
    if (!bridge) {
      pending = [];
      localStorage.setItem('gamegg.pending', '[]');
      return { ok: true, browser: true };
    }
    const res = await bridge.send();
    if (res && res.list) setLevels(res.list);
    if (res && res.pending) pending = res.pending;
    return res || { ok: false, error: 'нет ответа' };
  }

  window.LevelStore = {
    pending: () => pending,
    send,
    init,
    isElectron: !!bridge,
    drafts: () => drafts,
    levels: () => LEVELS,
    saveDraft: (level) => change({ file: 'chernoviki', action: 'put', level: entry(level) }),
    deleteDraft: (name) => change({ file: 'chernoviki', action: 'delete', name }),
    record: (level, oldName) => change({ file: 'levels', action: 'put', level: entry(level), oldName }),
  };
})();
