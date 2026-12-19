// Мост между окном игры и главным процессом: наружу — только чтение и изменение
// двух файлов уровней из редактора (черновики и записанные уровни).
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('GameFiles', {
  // which: 'chernoviki' | 'zapisannye'
  read: (which) => ipcRenderer.invoke('levels:read', which),
  // op: { file, action: 'put' | 'delete', level?, name? } → { ok, pushed, list, error }
  change: (op) => ipcRenderer.invoke('levels:change', op),
});
