// Простой сервер для просмотра в браузере без Electron:
//   npm run serve            → http://localhost:8080/src/            (игра)
//                              http://localhost:8080/design/mockup.html (макет)
//   npm run serve -- 9000    → то же на порту 9000
// Нужен потому, что из file:// браузер не загружает скрипты.
const http = require('http');
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const port = Number(process.argv[2]) || 8080;
const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.md': 'text/plain; charset=utf-8',
  '.json': 'application/json',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ogg': 'audio/ogg',
  '.mp3': 'audio/mpeg',
};

http
  .createServer((req, res) => {
    let rel = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    if (rel === '/') {
      res.writeHead(302, { Location: '/src/' }).end(); // корень — сразу игра
      return;
    }
    if (rel.endsWith('/')) rel += 'index.html';
    const file = path.join(root, rel);
    // только файлы проекта, кроме node_modules и .git
    if (!file.startsWith(root) || /[\\/](node_modules|\.git)[\\/]/.test(file)) {
      res.writeHead(403).end();
      return;
    }
    fs.readFile(file, (err, data) => {
      if (err) {
        res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }).end('Нет такого файла: ' + rel);
        return;
      }
      res.writeHead(200, {
        'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream',
        'Cache-Control': 'no-store',
      });
      res.end(data);
    });
  })
  .listen(port, '127.0.0.1', () => {
    console.log(`Игра:  http://localhost:${port}/src/`);
    console.log(`Макет: http://localhost:${port}/design/mockup.html`);
  });
