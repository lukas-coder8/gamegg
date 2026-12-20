// Мост между окном игры и главным процессом: наружу — только чтение и изменение
// файлов уровней (черновики и levels.js).
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('GameFiles', {
  // which: 'chernoviki' | 'levels'
  read: (which) => ipcRenderer.invoke('levels:read', which),
  // op: { file, action: 'put' | 'delete', level?, name? } → { ok, pushed, list, error }
  change: (op) => ipcRenderer.invoke('levels:change', op),
  pending: () => ipcRenderer.invoke('levels:pending'),
  send: () => ipcRenderer.invoke('levels:send'),
  chapter: (op) => ipcRenderer.invoke('levels:chapter', op),
});
