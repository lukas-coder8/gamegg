// Главный процесс Electron: создаёт окно игры, выбирает режим (игрок или разработчик),
// обновляет уровни с GitHub при запуске, а в режиме разработчика читает и пишет уровни и отправляет их на GitHub.
const { app, BrowserWindow, Menu, ipcMain, net, screen, dialog } = require('electron');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const { execFile } = require('child_process');
const LevelsFile = require('./tools/levels-file.js');

const REPO = 'lukas-coder8/gamegg';
const LEVELS_REL = 'src/levels/levels.js';
const FUTURE_REL = 'Future.md';
const DRAFTS_REL = 'src/levels/chernoviki.json';
const AS_PLAYER = process.argv.includes('--igrok');
if (AS_PLAYER) app.setPath('userData', path.join(app.getPath('appData'), 'gamegg-igrok'));

const KEY_FILE = 'dev-key.json';
const KEY_HASH = '2743ca913f9fe429f91374d011b70284a947993fffe0cbb748113b06a125a5a2';

const isRepo = (dir) => !!dir && fs.existsSync(path.join(dir, '.git')) && fs.existsSync(path.join(dir, LEVELS_REL));

function findDevKey() {
  if (AS_PLAYER) return null;
  const dirs = [];
  if (app.isPackaged) dirs.push(path.dirname(process.execPath));
  dirs.push(__dirname, app.getPath('userData'), require('os').homedir());
  const files = [];
  for (const dir of dirs) files.push(path.join(dir, KEY_FILE), path.join(dir, 'gamegg-' + KEY_FILE));
  for (const file of files) {
    const dir = path.dirname(file);
    let k;
    try {
      k = JSON.parse(fs.readFileSync(file, 'utf8'));
    } catch (e) {
      continue;
    }
    const hash = crypto.createHash('sha256').update(String((k && k.key) || '')).digest('hex');
    if (hash !== KEY_HASH) {
      console.warn('Ключ разработчика не подходит:', file);
      continue;
    }
    const repo = k.repo ? path.resolve(dir, String(k.repo)) : __dirname;
    if (!isRepo(repo)) {
      console.warn('В ключе разработчика путь не к рабочей копии gamegg:', repo);
      continue;
    }
    const author = k.author && k.author.name && k.author.email ? { name: String(k.author.name), email: String(k.author.email) } : null;
    return { file, repo, author, who: String(k.name || (author && author.name) || '') };
  }
  return null;
}

let DEV = null;
let ROOT = __dirname;
let FILES = {};

function setupMode() {
  DEV = findDevKey();
  ROOT = DEV ? DEV.repo : __dirname;
  // Редактору разрешено трогать только эти два файла.
  FILES = {
    chernoviki: path.join(ROOT, 'src', 'levels', 'chernoviki.json'),
    levels: path.join(ROOT, 'src', 'levels', 'levels.js'),
  };
}

function createWindow() {
  const area = screen.getPrimaryDisplay().workAreaSize;
  const win = new BrowserWindow({
    width: Math.min(1600, area.width - 40),
    height: Math.min(1200, area.height - 60),
    useContentSize: true,
    minWidth: 640,
    minHeight: 480,
    backgroundColor: '#3d8fd6',
    title: 'Лохматый подрыв',
    icon: path.join(__dirname, 'src', 'icon.png'),
    autoHideMenuBar: true,
    fullscreen: true,
    webPreferences: {
      contextIsolation: true,
      sandbox: true,
      preload: path.join(__dirname, 'preload.js'),
    },
  });

  // Меню окна не нужно — всё управление внутри игры.
  Menu.setApplicationMenu(null);
  win.loadFile(path.join(ROOT, 'src', 'index.html'));

  // F11 — полный экран, F12 — инструменты разработчика.
  win.webContents.on('before-input-event', (event, input) => {
    if (input.type !== 'keyDown') return;
    if (input.key === 'F11') {
      win.setFullScreen(!win.isFullScreen());
      event.preventDefault();
    } else if (input.key === 'F9' && (DEV || AS_PLAYER)) {
      switchMode();
      event.preventDefault();
    } else if (input.key === 'F12' && DEV) {
      win.webContents.toggleDevTools();
      event.preventDefault();
    }
  });
}

// ---------- Файлы уровней ----------

function readList(which) {
  try {
    if (which === 'levels') return LevelsFile.read(FILES.levels).levels;
    const list = JSON.parse(fs.readFileSync(FILES[which], 'utf8'));
    if (!Array.isArray(list)) return [];
    const file = LevelsFile.read(FILES.levels);
    if (LevelsFile.fillIds(list, file.levels, file.chapters)) writeList(which, list);
    return list;
  } catch (e) {
    return []; // файла ещё нет или он испорчен
  }
}

// Пишем так, чтобы каждая строка карты была на своей строке — удобно смотреть изменения в git.
function writeList(which, list) {
  if (which === 'levels') return LevelsFile.write(FILES.levels, list, LevelsFile.read(FILES.levels).chapters);
  fs.writeFileSync(FILES[which], LevelsFile.formatDrafts(list), 'utf8');
}

function isLevel(lv) {
  return (
    lv && typeof lv.id === 'string' && lv.id.trim() && typeof lv.name === 'string' && lv.name.trim() && typeof lv.chapter === 'string' &&
    Array.isArray(lv.map) && lv.map.length && lv.map.every((r) => typeof r === 'string')
  );
}

// Тот же порядок, что в src/js/storage.js: тот же id — заменить на месте,
// новый черновик — в начало, новый записанный уровень — в конец.
function applyChange(list, op) {
  if (op.action === 'order') {
    const rank = new Map(op.ids.map((id, k) => [id, k]));
    const mine = list.filter((lv) => rank.has(lv.id)).sort((a, b) => rank.get(a.id) - rank.get(b.id));
    const rest = list.filter((lv) => !rank.has(lv.id));
    list.splice(0, list.length, ...mine, ...rest);
    return;
  }
  const id = op.action === 'delete' ? op.id : op.level.id;
  const i = list.findIndex((lv) => lv.id === id);
  if (op.action === 'delete') {
    if (i >= 0) list.splice(i, 1);
    return;
  }
  const lv = LevelsFile.normalize(op.level);
  if (i >= 0) list[i] = lv;
  else if (op.file === 'chernoviki') list.unshift(lv);
  else list.push(lv);
}

// ---------- git ----------

function git(args, timeout = 30000) {
  const who = DEV && DEV.author ? ['-c', 'user.name=' + DEV.author.name, '-c', 'user.email=' + DEV.author.email] : [];
  return new Promise((resolve) => {
    execFile(
      'git',
      [...who, ...args],
      {
        cwd: ROOT,
        timeout,
        windowsHide: true,
        // никаких окон с паролем: нет доступа — просто «не отправлено»
        env: { ...process.env, GIT_TERMINAL_PROMPT: '0' },
      },
      (err, stdout, stderr) => resolve({ ok: !err, out: String(stdout), err: String(stderr || (err && err.message) || '') })
    );
  });
}

async function pushOrigin() {
  const first = await git(['push', '--quiet'], 45000);
  if (first.ok || !/Username|Authentication|credential|403|401/i.test(first.err)) return first;
  return git(['-c', 'credential.helper=', '-c', 'credential.https://github.com.helper=', '-c', 'credential.helper=manager', 'push', '--quiet'], 180000);
}

// Порядок по ТЗ: git pull → запись файла → git add только этого файла → коммит → git push.
// Историю не переписываем: pull — слиянием, без rebase и --force.
async function changeLevels(op) {
  if (!FILES[op.file] || !['put', 'delete', 'order'].includes(op.action)) return { ok: false, error: 'неверный запрос' };
  if (op.action === 'order' && (op.file !== 'levels' || !Array.isArray(op.ids) || !op.ids.every((id) => typeof id === 'string'))) return { ok: false, error: 'неверный запрос' };
  if (op.action === 'put' && !isLevel(op.level)) return { ok: false, error: 'неверный уровень' };
  if (op.action === 'delete' && typeof op.id !== 'string') return { ok: false, error: 'неверный запрос' };

  const list = readList(op.file);
  if (op.action === 'delete' && !list.some((lv) => lv.id === op.id)) return { ok: false, error: 'в файле нет такого уровня, список обновлён', list, pending: await pendingLevels() };
  applyChange(list, op);
  try {
    writeList(op.file, list);
  } catch (e) {
    return { ok: false, error: 'не удалось записать файл: ' + e.message, list: readList(op.file) };
  }
  return { ok: true, local: true, list, pending: await pendingLevels() };
}

function futureNote(ch) {
  const file = path.join(ROOT, FUTURE_REL);
  let text = '';
  try { text = fs.readFileSync(file, 'utf8'); } catch (e) {}
  if (!text) text = '# Future\n\nЧто нужно сделать для новых глав (пишет редактор).\n';
  const lines = [];
  if (ch.newMenu) lines.push('- [ ] нужен новый экран: свой вид меню и поля (пока — как у предыдущей главы)');
  if (ch.mechanics) lines.push('- [ ] нужны новые механики: ' + ch.mechanics);
  if (!lines.length) return;
  text = text.replace(/\s*$/, '\n') + `\n## Глава «${ch.name}»\n` + lines.join('\n') + '\n';
  fs.writeFileSync(file, text, 'utf8');
}

async function addChapter(op) {
  const name = String((op && op.name) || '').trim();
  const prefix = String((op && op.prefix) || '').trim();
  if (!name || name.length > 40 || !/^[a-z]{2,6}$/.test(prefix)) return { ok: false, error: 'неверная глава' };
  const file = LevelsFile.read(FILES.levels);
  if (file.chapters.some((c) => c.name === name)) return { ok: false, error: 'такая глава уже есть' };
  if (file.chapters.some((c) => c.prefix === prefix)) return { ok: false, error: 'такая приставка id уже есть' };
  const menu = Number.isInteger(op.menu) && op.menu >= 0 && op.menu < 50 ? op.menu : null;
  file.chapters.push(menu == null ? { name, prefix } : { name, prefix, menu });
  try {
    LevelsFile.write(FILES.levels, file.levels, file.chapters);
    futureNote({ name, newMenu: !!op.newMenu, mechanics: op.mechanics ? String(op.mechanics).trim().slice(0, 300) || 'да' : '' });
  } catch (e) {
    return { ok: false, error: 'не удалось записать файл: ' + e.message };
  }
  return { ok: true, local: true, chapters: file.chapters, list: readList('levels'), pending: await pendingLevels() };
}

const BIOMES = ['Луг', 'Карьер', 'Ночная тюрьма', 'Вулкан', 'Электростанция'];

async function editChapters(list) {
  if (!Array.isArray(list)) return { ok: false, error: 'неверный запрос' };
  const file = LevelsFile.read(FILES.levels);
  const byPrefix = new Map(file.chapters.map((c) => [c.prefix || c.name, c]));
  if (list.length !== file.chapters.length) return { ok: false, error: 'список глав не совпадает' };
  const names = new Set();
  const out = [];
  const renames = new Map();
  for (const it of list) {
    const c = byPrefix.get(it && it.key);
    if (!c) return { ok: false, error: 'неизвестная глава' };
    const name = String(it.name || '').trim();
    if (!name || name.length > 40) return { ok: false, error: 'пустое или длинное название' };
    if (names.has(name)) return { ok: false, error: 'два одинаковых названия: ' + name };
    names.add(name);
    if (name !== c.name) renames.set(c.name, name);
    const n = { ...c, name };
    if (!c.dev && BIOMES.includes(it.look)) n.look = it.look; else delete n.look;
    out.push(n);
  }
  const dev = out.filter((c) => c.dev);
  const rest = out.filter((c) => !c.dev);
  const chapters = [...dev, ...rest];
  const fix = (lv) => (renames.has(lv.chapter) ? { ...lv, chapter: renames.get(lv.chapter) } : lv);
  const levels = file.levels.map(fix);
  const drafts = readList('chernoviki').map(fix);
  try {
    LevelsFile.write(FILES.levels, levels, chapters);
    if (renames.size) writeList('chernoviki', drafts);
  } catch (e) {
    return { ok: false, error: 'не удалось записать файл: ' + e.message };
  }
  return { ok: true, local: true, chapters, list: readList('levels'), drafts: readList('chernoviki'), pending: await pendingLevels() };
}

async function pendingLevels() {
  const cur = LevelsFile.read(FILES.levels);
  let old = { levels: [], chapters: [] };
  let oldDrafts = [];
  const head = await git(['show', 'HEAD:' + LEVELS_REL], 10000);
  try { if (head.ok) old = LevelsFile.parse(head.out); } catch (e) {}
  const dh = await git(['show', 'HEAD:' + DRAFTS_REL], 10000);
  try { if (dh.ok) oldDrafts = JSON.parse(dh.out); } catch (e) {}
  return LevelsFile.changes(
    { levels: old.levels, chapters: old.chapters, drafts: oldDrafts },
    { levels: cur.levels, chapters: cur.chapters, drafts: readList('chernoviki') }
  );
}

async function sendLevels() {
  if (!(await git(['rev-parse', '--is-inside-work-tree'], 10000)).ok) return { ok: false, error: 'папка игры — не git-репозиторий' };
  const names = await pendingLevels();
  const files = [LEVELS_REL];
  if (fs.existsSync(path.join(ROOT, DRAFTS_REL))) files.push(DRAFTS_REL);
  if (fs.existsSync(path.join(ROOT, FUTURE_REL))) files.push(FUTURE_REL);
  await git(['add', '--', ...files], 10000);
  if (!(await git(['diff', '--cached', '--quiet', '--', ...files], 10000)).ok) {
    const other = names.some((n) => /^(удалён|черновик|порядок|глав)/.test(n));
    const list = names.map((n) => '„' + n + '“').join(', ');
    const msg = !names.length ? 'Редактор: черновики'
      : other ? `Редактор: изменения (${names.length}): ${list}`
      : names.length === 1 ? `Редактор: записан уровень ${list}`
      : `Редактор: записаны уровни (${names.length}): ${list}`;
    const commit = await git(['commit', '-m', msg, '--', ...files], 15000);
    if (!commit.ok) return { ok: false, error: 'не удалось сделать коммит: ' + commit.err.trim(), pending: names };
  }
  const pull = await git(['pull', '--no-rebase', '--no-edit', '--quiet'], 30000);
  if (!pull.ok && (await git(['rev-parse', '-q', '--verify', 'MERGE_HEAD'], 5000)).ok) await git(['merge', '--abort'], 10000);
  const push = await pushOrigin();
  return { ok: true, pushed: push.ok, list: readList('levels'), pending: [], error: push.ok ? null : push.err.trim() };
}

function queued(fn) {
  const run = queue.then(fn).catch((e) => ({ ok: false, error: e.message }));
  queue = run;
  return run;
}

// ---------- Обновление уровней у игрока ----------

const cacheFile = () => path.join(app.getPath('userData'), 'levels-cache.json');

function bundledVersion() {
  if (!app.isPackaged) return null;
  try {
    const info = JSON.parse(fs.readFileSync(path.join(__dirname, 'build-info.json'), 'utf8'));
    if (info && info.levelsDate) return { date: info.levelsDate, sha: info.levelsSha || '' };
  } catch (e) {}
  return null;
}

async function bundledFromGit() {
  const r = await git(['log', '-1', '--format=%H %cI', '--', LEVELS_REL], 8000);
  if (!r.ok || !r.out.trim()) return null;
  const [sha, date] = r.out.trim().split(' ');
  const dirty = !(await git(['diff', '--quiet', 'HEAD', '--', LEVELS_REL], 8000)).ok;
  return { sha, date: dirty ? new Date().toISOString() : date };
}

function readCache() {
  try {
    const c = JSON.parse(fs.readFileSync(cacheFile(), 'utf8'));
    if (c && typeof c.text === 'string' && c.date) return c;
  } catch (e) {}
  return null;
}

async function getJson(url, ms) {
  const res = await net.fetch(url, { signal: AbortSignal.timeout(ms), headers: { Accept: 'application/vnd.github+json', 'User-Agent': 'gamegg' } });
  if (!res.ok) throw new Error('HTTP ' + res.status);
  return res.json();
}

async function getText(url, ms) {
  const res = await net.fetch(url, { signal: AbortSignal.timeout(ms), headers: { 'User-Agent': 'gamegg' } });
  if (!res.ok) throw new Error('HTTP ' + res.status);
  return res.text();
}

function usable(text) {
  try {
    const f = LevelsFile.parse(text);
    if (!Array.isArray(f.levels) || !f.levels.length || !f.chapters.length) return null;
    return f;
  } catch (e) {
    return null;
  }
}

const later = (a, b) => (a && (!b || Date.parse(a.date) > Date.parse(b.date)) ? a : null);

let updater = null;
let updateReady = null;

function getUpdater() {
  if (updater || DEV || !app.isPackaged) return updater;
  try {
    ({ autoUpdater: updater } = require('electron-updater'));
    updater.autoDownload = false;
    updater.autoInstallOnAppQuit = true;
    updater.on('error', (e) => console.warn('Обновление игры:', e && e.message));
  } catch (e) {
    updater = null;
  }
  return updater;
}

async function checkUpdate() {
  const u = getUpdater();
  if (!u) return { can: false, found: false };
  try {
    const r = await Promise.race([u.checkForUpdates(), new Promise((_, no) => setTimeout(() => no(new Error('долго нет ответа')), 15000))]);
    const info = r && r.updateInfo;
    const found = !!info && (r.isUpdateAvailable != null ? r.isUpdateAvailable : info.version !== app.getVersion());
    return { can: true, found, online: true };
  } catch (e) {
    console.warn('Обновление игры не проверилось:', e && e.message);
    return { can: true, found: false, online: false };
  }
}

function runUpdate(onPercent) {
  const u = getUpdater();
  if (!u) return Promise.resolve({ ok: false });
  if (updateReady) return updateReady;
  updateReady = new Promise((resolve) => {
    let timer = null;
    const finish = (ok) => {
      clearTimeout(timer);
      u.removeListener('download-progress', step);
      if (!ok) updateReady = null;
      resolve({ ok });
    };
    const wait = () => {
      clearTimeout(timer);
      timer = setTimeout(() => finish(false), 60000);
    };
    const step = (p) => {
      wait();
      onPercent(Math.max(0, Math.min(100, Math.round(p.percent))));
    };
    u.on('download-progress', step);
    wait();
    u.downloadUpdate().then(() => finish(true), () => finish(false));
  });
  return updateReady;
}

async function bootPlayer() {
  const bundled = bundledVersion() || (await bundledFromGit()) || { sha: '', date: '1970-01-01T00:00:00Z' };
  let cache = readCache();
  const result = { mode: 'player', updated: false, offline: false, needApp: false };
  try {
    const list = await getJson(`https://api.github.com/repos/${REPO}/commits?sha=main&path=${LEVELS_REL}&per_page=1`, 3000);
    const top = Array.isArray(list) && list[0];
    if (!top) throw new Error('нет коммитов');
    const remote = { sha: top.sha, date: top.commit.committer.date };
    const have = later(cache, bundled) || bundled;
    if (remote.sha !== have.sha && Date.parse(remote.date) > Date.parse(have.date)) {
      const text = await getText(`https://raw.githubusercontent.com/${REPO}/${remote.sha}/${LEVELS_REL}`, 10000);
      const f = usable(text);
      if (!f) throw new Error('скачанный файл уровней не читается');
      if (f.format > LevelsFile.FORMAT) {
        result.needApp = true;
      } else {
        cache = { ...remote, text };
        fs.mkdirSync(path.dirname(cacheFile()), { recursive: true });
        fs.writeFileSync(cacheFile(), JSON.stringify(cache), 'utf8');
        result.updated = true;
      }
    }
  } catch (e) {
    result.offline = true;
    console.warn('Обновление уровней пропущено:', e.message);
  }
  const use = later(cache, bundled);
  if (use) {
    const f = usable(use.text);
    if (f && f.format <= LevelsFile.FORMAT) {
      result.chapters = f.chapters;
      result.levels = f.levels.map(LevelsFile.normalize);
    }
  }
  return result;
}

// Запросы выполняем по одному, чтобы два git не мешали друг другу.
let queue = Promise.resolve();

ipcMain.on('app:mode', (e) => {
  e.returnValue = { dev: !!DEV, who: DEV ? DEV.who : '', trial: AS_PLAYER };
});
function switchMode() {
  if (!DEV && !AS_PLAYER) return;
  const args = process.argv.slice(1).filter((x) => x !== '--igrok');
  app.relaunch({ args: AS_PLAYER ? args : [...args, '--igrok'] });
  app.quit();
}
ipcMain.on('app:switch', switchMode);
ipcMain.handle('app:boot', () => {
  if (DEV) return { mode: 'dev', who: DEV.who };
  return bootPlayer();
});
ipcMain.handle('update:check', () => checkUpdate());
ipcMain.handle('update:run', (e) => runUpdate((p) => {
  if (!e.sender.isDestroyed()) e.sender.send('update:percent', p);
}));
ipcMain.handle('update:restart', () => {
  const u = getUpdater();
  if (u) setTimeout(() => u.quitAndInstall(true, true), 300);
});

function devOnly(fn) {
  return (...args) => (DEV ? fn(...args) : { ok: false, error: 'только в режиме разработчика' });
}

const SAVES_KEPT = 60;
const savesDir = () => path.join(app.getPath('userData'), 'igroki');
const stamp = (d = new Date()) => new Date(d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 19).replace(/:/g, '-');
function readText(file) {
  try {
    return fs.readFileSync(file, 'utf8');
  } catch (e) {
    return null;
  }
}
function writeSafe(file, text) {
  try {
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file + '.tmp', text);
    fs.renameSync(file + '.tmp', file);
  } catch (e) {
    console.error('Копия прогресса не записалась:', e.message);
  }
}
ipcMain.on('saves:load', (e) => {
  const back = path.join(savesDir(), 'vernut.json');
  const force = readText(back);
  if (force) {
    try {
      fs.renameSync(back, path.join(savesDir(), `vernuli-${stamp()}.json`));
    } catch (err) {}
    e.returnValue = { text: force, force: true };
    return;
  }
  e.returnValue = { text: readText(path.join(savesDir(), 'igroki.json')), force: false };
});
ipcMain.on('saves:save', (e, text) => {
  e.returnValue = true;
  if (typeof text !== 'string' || text.length > 5e6) return;
  writeSafe(path.join(savesDir(), 'igroki.json'), text);
  writeSafe(path.join(savesDir(), `den-${stamp().slice(0, 10)}.json`), text);
  try {
    const days = fs.readdirSync(savesDir()).filter((f) => /^den-.*\.json$/.test(f)).sort();
    for (const f of days.slice(0, -SAVES_KEPT)) fs.unlinkSync(path.join(savesDir(), f));
  } catch (e) {}
});
ipcMain.handle('saves:carry', (_e, name, text) => {
  if (typeof text !== 'string' || text.length > 5e6) return null;
  const safe = String(name).replace(/[^\p{L}\p{N} _-]/gu, '').trim().slice(0, 20) || 'Игрок';
  const title = `Лохматый подрыв - ${safe}.podryv`;
  try {
    fs.writeFileSync(path.join(app.getPath('desktop'), title), text);
    return title;
  } catch (e) {
    return null;
  }
});
ipcMain.handle('saves:bring', async (e) => {
  const r = await dialog.showOpenDialog(BrowserWindow.fromWebContents(e.sender), {
    title: 'Где файл с игрой?',
    buttonLabel: 'Открыть',
    defaultPath: app.getPath('desktop'),
    filters: [{ name: 'Лохматый подрыв', extensions: ['podryv'] }, { name: 'Все файлы', extensions: ['*'] }],
    properties: ['openFile'],
  });
  if (r.canceled || !r.filePaths[0]) return null;
  try {
    return fs.statSync(r.filePaths[0]).size > 5e6 ? '' : fs.readFileSync(r.filePaths[0], 'utf8');
  } catch (err) {
    return '';
  }
});
ipcMain.on('saves:keep', (_e, name, text) => {
  if (typeof text !== 'string' || text.length > 5e6) return;
  const safe = String(name).replace(/[^\p{L}\p{N} _-]/gu, '').trim().slice(0, 20) || 'igrok';
  writeSafe(path.join(savesDir(), `udalen-${safe}-${stamp()}.json`), text);
});

ipcMain.handle('levels:read', devOnly((_e, which) => (FILES[which] ? readList(which) : [])));
ipcMain.handle('levels:change', devOnly((_e, op) => queued(() => changeLevels(op))));
ipcMain.handle('levels:pending', devOnly(() => queued(pendingLevels)));
ipcMain.handle('levels:send', devOnly(() => queued(sendLevels)));
ipcMain.handle('levels:chapter', devOnly((_e, op) => queued(() => addChapter(op))));
ipcMain.handle('levels:chapters', devOnly((_e, list) => queued(() => editChapters(list))));

app.whenReady().then(() => {
  setupMode();
  createWindow();
});
app.on('window-all-closed', () => app.quit());
