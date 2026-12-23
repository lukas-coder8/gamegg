(function () {
  const LS = { chernoviki: 'gamegg.chernoviki', levels: 'gamegg.levels' };
  const bridge = window.GameFiles || null;

  let drafts = [];
  let pending = [];

  const SECTIONS = ['tutorial', 'main', 'bonus'];
  const DEFAULT_PREFIX = { 'Сборник': 'sb', 'Луг': 'lug', 'Карьер': 'kar', 'Ночная тюрьма': 'tur' };

  const chapterIndex = (name) => Math.max(0, CHAPTERS.findIndex((c) => c.name === name));
  const sectionOf = (lv) => (SECTIONS.includes(lv.section) ? lv.section : 'main');
  const firstRealChapter = () => (CHAPTERS.find((c) => !c.dev) || CHAPTERS[0]).name;

  function prefixOf(chapterName) {
    const c = CHAPTERS.find((x) => x.name === chapterName);
    return (c && c.prefix) || DEFAULT_PREFIX[chapterName] || 'lv';
  }

  function setLevels(list) {
    const all = clean(list);
    LEVELS.length = 0;
    CHAPTERS.forEach((c, k) => {
      c.from = LEVELS.length;
      const mine = all.filter((lv) => chapterIndex(lv.chapter) === k);
      if (!c.dev) mine.sort((a, b) => SECTIONS.indexOf(sectionOf(a)) - SECTIONS.indexOf(sectionOf(b)));
      LEVELS.push(...mine);
    });
  }

  function clean(list) {
    if (!Array.isArray(list)) return [];
    return list
      .filter((lv) => lv && typeof lv.name === 'string' && Array.isArray(lv.map) && lv.map.length)
      .map((lv) => entry({ ...lv, chapter: lv.chapter || firstRealChapter() }));
  }

  // Следующий свободный id главы: «lug-04». Номера не переиспользуются, пока есть уровень с большим.
  function nextId(chapterName, extra) {
    const prefix = prefixOf(chapterName);
    const re = new RegExp('^' + prefix + '-(\\d+)$');
    let max = 0;
    for (const lv of [...LEVELS, ...drafts, ...(extra || [])]) {
      const m = lv.id && re.exec(lv.id);
      if (m) max = Math.max(max, Number(m[1]));
    }
    return prefix + '-' + String(max + 1).padStart(2, '0');
  }

  function ensureIds() {
    for (const lv of [...LEVELS, ...drafts]) if (!lv.id) lv.id = nextId(lv.chapter);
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
    if (window.GameApp && !bridge) {
      drafts = [];
      pending = [];
      setLevels(LEVELS);
      ensureIds();
      return;
    }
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
    ensureIds();
  }

  function entry(lv) {
    const o = {};
    if (lv.id) o.id = String(lv.id);
    o.name = lv.name;
    o.chapter = lv.chapter;
    if (lv.section === 'tutorial' || lv.section === 'bonus') o.section = lv.section;
    if (lv.sandbox) o.sandbox = true;
    if (lv.trash) o.trash = true;
    if (Array.isArray(lv.goals) && lv.goals.length && !(lv.goals.length === 1 && lv.goals[0] === 'rescue')) o.goals = lv.goals.map(String);
    if (typeof lv.need === 'number' && lv.need >= 0) o.need = lv.need;
    if (Array.isArray(lv.quests)) o.quests = lv.quests.slice();
    if (lv.look) o.look = String(lv.look);
    if (lv.fog) o.fog = true;
    if (typeof lv.hint === 'string' && lv.hint.trim()) o.hint = lv.hint.trim();
    if (lv.status === 'verified' && typeof lv.solution === 'string' && lv.solution) o.status = 'verified';
    if (typeof lv.solution === 'string' && lv.solution) o.solution = lv.solution;
    if (Array.isArray(lv.ground) && lv.ground.length) o.ground = lv.ground.map(String);
    if (Array.isArray(lv.top) && lv.top.length) o.top = lv.top.map(String);
    o.map = lv.map.map(String);
    return o;
  }

  async function change(op) {
    if (bridge) {
      const res = await bridge.change(op);
      if (res && res.list) {
        if (op.file === 'chernoviki') drafts = clean(res.list);
        else setLevels(res.list);
        ensureIds();
      }
      if (res && res.pending) pending = res.pending;
      return res || { ok: false, error: 'нет ответа' };
    }
    const list = op.file === 'chernoviki' ? drafts : LEVELS.map(entry);
    apply(list, op);
    if (op.file === 'levels') {
      setLevels(list);
      const label = op.level ? op.level.name : 'порядок уровней';
      if (!pending.includes(label)) pending.push(label);
      ensureIds();
      localStorage.setItem('gamegg.pending', JSON.stringify(pending));
      localStorage.setItem(LS.levels, JSON.stringify(list));
      return { ok: true, local: true, browser: true };
    }
    localStorage.setItem(LS[op.file], JSON.stringify(list));
    return { ok: true, pushed: false, browser: true };
  }

  function apply(list, op) {
    if (op.action === 'order') {
      const rank = new Map(op.ids.map((id, k) => [id, k]));
      const mine = list.filter((lv) => rank.has(lv.id)).sort((a, b) => rank.get(a.id) - rank.get(b.id));
      const rest = list.filter((lv) => !rank.has(lv.id));
      list.splice(0, list.length, ...mine, ...rest);
      return;
    }
    const i = list.findIndex((lv) => lv.id === (op.id || (op.level && op.level.id)));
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
    if (res && res.list) {
      setLevels(res.list);
      ensureIds();
    }
    if (res && res.pending) pending = res.pending;
    return res || { ok: false, error: 'нет ответа' };
  }

  const TR = { а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', е: 'e', ё: 'e', ж: 'zh', з: 'z', и: 'i', й: 'i', к: 'k', л: 'l', м: 'm', н: 'n', о: 'o', п: 'p', р: 'r', с: 's', т: 't', у: 'u', ф: 'f', х: 'h', ц: 'c', ч: 'ch', ш: 'sh', щ: 'sh', ы: 'y', э: 'e', ю: 'u', я: 'ya', і: 'i', ї: 'i', є: 'e', ґ: 'g' };
  function makePrefix(name) {
    const base = name.toLowerCase().split('').map((ch) => (TR[ch] !== undefined ? TR[ch] : /[a-z]/.test(ch) ? ch : '')).join('') || 'gl';
    const used = new Set(CHAPTERS.map((c) => c.prefix));
    for (let len = 3; len <= 6; len++) {
      const p = (base + 'xxxxxx').slice(0, len);
      if (p.length >= 2 && !used.has(p)) return p;
    }
    for (let k = 2; k < 99; k++) if (!used.has(base.slice(0, 3) + 'abcdefghij'[k % 10])) return base.slice(0, 3) + 'abcdefghij'[k % 10];
    return 'gl';
  }

  async function addChapter(op) {
    const name = String(op.name || '').trim();
    if (!name) return { ok: false, error: 'нет названия' };
    if (CHAPTERS.some((c) => c.name === name)) return { ok: false, error: 'такая глава уже есть' };
    const full = { ...op, name, prefix: makePrefix(name) };
    if (bridge && bridge.chapter) {
      const res = await bridge.chapter(full);
      if (res && res.ok && res.chapters) {
        CHAPTERS.length = 0;
        for (const c of res.chapters) CHAPTERS.push(c);
        if (res.list) setLevels(res.list);
      }
      if (res && res.pending) pending = res.pending;
      return res || { ok: false, error: 'нет ответа' };
    }
    CHAPTERS.push(Number.isInteger(op.menu) ? { name, prefix: full.prefix, menu: op.menu } : { name, prefix: full.prefix });
    const label = 'глава ' + name;
    if (!pending.includes(label)) pending.push(label);
    localStorage.setItem('gamegg.pending', JSON.stringify(pending));
    return { ok: true, local: true, browser: true };
  }

  async function editChapters(list) {
    if (!(bridge && bridge.chapters)) return { ok: false, error: 'только в приложении' };
    const res = await bridge.chapters(list);
    if (res && res.ok && res.chapters) {
      CHAPTERS.length = 0;
      for (const c of res.chapters) CHAPTERS.push(c);
      if (res.list) setLevels(res.list);
      if (res.drafts) drafts = clean(res.drafts);
    }
    if (res && res.pending) pending = res.pending;
    return res || { ok: false, error: 'нет ответа' };
  }

  window.LevelStore = {
    editChapters,
    addChapter,
    nextId,
    prefixOf,
    pending: () => pending,
    send,
    init,
    isElectron: !!bridge,
    drafts: () => drafts,
    levels: () => LEVELS,
    saveDraft: (level) => {
      const was = drafts.find((d) => d.id === level.id);
      const trash = level.trash === undefined ? !!(was && was.trash) : level.trash;
      return change({ file: 'chernoviki', action: 'put', level: entry({ ...level, trash }) });
    },
    deleteDraft: (id, name) => change({ file: 'chernoviki', action: 'delete', id, name }),
    record: (level) => change({ file: 'levels', action: 'put', level: entry({ ...level, trash: false }) }),
    saveOrder: (ids) => change({ file: 'levels', action: 'order', ids }),
  };
})();
