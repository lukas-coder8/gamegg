const { spawn, execSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const exe = path.join(process.env.LOCALAPPDATA, 'Programs', 'gamegg', 'gamegg.exe');
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const ps = (c) => execSync(`powershell -NoProfile -Command "${c}"`).toString().trim();
const version = () => { try { return ps(`(Get-Item '${exe}').VersionInfo.ProductVersion`); } catch { return 'нет файла'; } };
const running = () => { try { return ps('(Get-Process gamegg -ErrorAction SilentlyContinue).Count') !== '0'; } catch { return false; } };
const kill = () => { try { execSync('taskkill /IM gamegg.exe /F', { stdio: 'ignore' }); } catch {} };

async function page() {
  spawn(exe, ['--remote-debugging-port=9222'], { detached: true, stdio: 'ignore' }).unref();
  for (let i = 0; i < 40; i++) {
    await wait(1000);
    try {
      const t = (await (await fetch('http://127.0.0.1:9222/json')).json()).find((x) => x.type === 'page');
      if (!t) continue;
      const ws = new WebSocket(t.webSocketDebuggerUrl);
      await new Promise((r, j) => { ws.onopen = r; ws.onerror = j; });
      let n = 0; const wt = {};
      ws.onmessage = (m) => { const d = JSON.parse(m.data); if (wt[d.id]) wt[d.id](d.result); };
      const send = (method, params = {}) => new Promise((r) => { wt[++n] = r; ws.send(JSON.stringify({ id: n, method, params })); });
      return {
        run: async (e) => { const r = await send('Runtime.evaluate', { expression: e, awaitPromise: true, returnByValue: true }); return r.exceptionDetails ? 'ОШИБКА ' + JSON.stringify(r.exceptionDetails).slice(0, 300) : r.result.value; },
        shot: async (f) => fs.writeFileSync(f, Buffer.from((await send('Page.captureScreenshot')).data, 'base64')),
      };
    } catch {}
  }
  throw new Error('окно не открылось');
}

(async () => {
  fs.mkdirSync('snimki', { recursive: true });
  kill(); await wait(2000);
  console.log('ИТОГ ДО:', version());
  let g = await page(); await wait(12000);
  await g.run("Progress.create(0, 'Мама', null); Progress.flush && Progress.flush(); setTimeout(() => location.reload(), 300)");
  await wait(16000);
  await g.shot('snimki/1.png');
  await g.run("document.querySelector('.personBtn:not(.empty)').click()");
  let seen = false;
  for (let i = 0; i < 30 && !seen; i++) { await wait(1000); seen = await g.run("!![...document.querySelectorAll('.overlayButtons button')].find((b) => b.offsetParent && b.textContent.trim() === 'Обновить')"); }
  await g.shot('snimki/2.png');
  console.log('ИТОГ ВИДНО:', await g.run("JSON.stringify([document.getElementById('updText').textContent, [...document.querySelectorAll('button')].filter((b) => b.offsetParent).map((b) => b.textContent.trim()).slice(0, 12), document.hasFocus()])"));
  console.log('ИТОГ ОТВЕТ:', await g.run('GameApp.update.check().then((r) => JSON.stringify(r))'));
  if (!seen) throw new Error('окна нет');
  console.log('ИТОГ ОКНО «ЕСТЬ ОБНОВЛЕНИЕ»:', seen);
  await g.run("[...document.querySelectorAll('.overlayButtons button')].find((b) => b.offsetParent && b.textContent.trim() === 'Обновить').click()");
  await wait(1500); await g.shot('snimki/3.png').catch(() => {});
  const t = Date.now(); let v = version();
  while (Date.now() - t < 240000 && !/^1\.0\.[1-9]/.test(v)) { await wait(3000); v = version(); }
  console.log('ИТОГ ПОСЛЕ:', v, 'через', Math.round((Date.now() - t) / 1000), 'с');
  let up = false;
  for (let i = 0; i < 60 && !up; i++) { await wait(1000); up = running(); }
  await wait(10000);
  console.log('ИТОГ ОТКРЫЛАСЬ САМА:', up && running());
  kill(); await wait(2000);
  g = await page(); await wait(14000);
  await g.shot('snimki/4.png');
  console.log('ИТОГ ИГРОК НА МЕСТЕ:', await g.run("document.querySelector('.personBtn:not(.empty)').textContent"));
  kill();
  process.exit(0);
})().catch((e) => { console.log('ИТОГ СБОЙ:', e.stack); kill(); process.exit(1); });
