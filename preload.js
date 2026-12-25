// Мост между окном игры и главным процессом. Режим (игрок/разработчик) и обновление уровней при запуске;
// чтение и изменение файлов уровней (черновики и levels.js) — только в режиме разработчика.
const { contextBridge, ipcRenderer } = require('electron');

const mode = ipcRenderer.sendSync('app:mode') || { dev: false };

contextBridge.exposeInMainWorld('GameApp', {
  dev: !!mode.dev,
  who: mode.who || '',
  trial: !!mode.trial,
  switchMode: mode.dev || mode.trial ? () => ipcRenderer.send('app:switch') : null,
  saves: {
    load: () => ipcRenderer.sendSync('saves:load'),
    save: (text) => ipcRenderer.send('saves:save', text),
    saveNow: (text) => ipcRenderer.sendSync('saves:save', text),
    keep: (name, text) => ipcRenderer.send('saves:keep', name, text),
    carry: (name, text) => ipcRenderer.invoke('saves:carry', name, text),
    bring: () => ipcRenderer.invoke('saves:bring'),
  },
  // → { mode, updated?, offline?, needApp?, chapters?, levels? }
  boot: () => ipcRenderer.invoke('app:boot'),
  update: {
    check: () => ipcRenderer.invoke('update:check'),
    run: (onPercent) => {
      const h = (_e, p) => onPercent(p);
      ipcRenderer.on('update:percent', h);
      return ipcRenderer.invoke('update:run').finally(() => ipcRenderer.removeListener('update:percent', h));
    },
    restart: () => ipcRenderer.invoke('update:restart'),
  },
});

if (mode.dev) {
  contextBridge.exposeInMainWorld('GameFiles', {
    // which: 'chernoviki' | 'levels'
    read: (which) => ipcRenderer.invoke('levels:read', which),
    // op: { file, action: 'put' | 'delete', level?, name? } → { ok, pushed, list, error }
    change: (op) => ipcRenderer.invoke('levels:change', op),
    pending: () => ipcRenderer.invoke('levels:pending'),
    send: () => ipcRenderer.invoke('levels:send'),
    chapter: (op) => ipcRenderer.invoke('levels:chapter', op),
    chapters: (list) => ipcRenderer.invoke('levels:chapters', list),
  });
}
