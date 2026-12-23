// Мост между окном игры и главным процессом. Режим (игрок/разработчик) и обновление уровней при запуске;
// чтение и изменение файлов уровней (черновики и levels.js) — только в режиме разработчика.
const { contextBridge, ipcRenderer } = require('electron');

const mode = ipcRenderer.sendSync('app:mode') || { dev: false };

contextBridge.exposeInMainWorld('GameApp', {
  dev: !!mode.dev,
  who: mode.who || '',
  saves: {
    load: () => ipcRenderer.sendSync('saves:load'),
    save: (text) => ipcRenderer.send('saves:save', text),
    saveNow: (text) => ipcRenderer.sendSync('saves:save', text),
    keep: (name, text) => ipcRenderer.send('saves:keep', name, text),
  },
  // → { mode, updated?, offline?, needApp?, chapters?, levels? }
  boot: (onStatus) => {
    const h = (_e, text) => onStatus && onStatus(text);
    ipcRenderer.on('app:status', h);
    return ipcRenderer.invoke('app:boot').finally(() => ipcRenderer.removeListener('app:status', h));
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
