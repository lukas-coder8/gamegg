// Проверяет, что Electron скачан и распакован, и при необходимости доделывает это.
//
// Зачем: установщик Electron распаковывает архив библиотекой extract-zip,
// а на новых версиях Node.js (26+) она молча обрывается — процесс выходит
// «успешно», но в node_modules/electron/dist остаётся пусто и игра не стартует.
// Здесь архив распаковывается встроенной в Windows утилитой tar.
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const electronDir = path.dirname(require.resolve('electron/package.json'));
const { version } = require('electron/package.json');
const distDir = path.join(electronDir, 'dist');
const exeName = process.platform === 'win32' ? 'electron.exe' : 'electron';

function isInstalled() {
  try {
    const v = fs.readFileSync(path.join(distDir, 'version'), 'utf-8').replace(/^v/, '').trim();
    return (
      v === version &&
      fs.readFileSync(path.join(electronDir, 'path.txt'), 'utf-8') === exeName &&
      fs.existsSync(path.join(distDir, exeName))
    );
  } catch (e) {
    return false;
  }
}

async function main() {
  if (isInstalled()) return;

  console.log(`Распаковываю Electron ${version}...`);
  const { downloadArtifact } = require('@electron/get');
  // Берёт архив из кэша, если он уже скачан, иначе скачивает.
  const zip = await downloadArtifact({
    version,
    artifactName: 'electron',
    platform: process.platform,
    arch: process.arch,
    checksums: require('electron/checksums.json'),
  });

  fs.rmSync(distDir, { recursive: true, force: true });
  fs.mkdirSync(distDir, { recursive: true });
  execFileSync('tar', ['-xf', zip, '-C', distDir], { stdio: 'inherit' });

  const typeDefs = path.join(distDir, 'electron.d.ts');
  if (fs.existsSync(typeDefs)) fs.renameSync(typeDefs, path.join(electronDir, 'electron.d.ts'));
  fs.writeFileSync(path.join(electronDir, 'path.txt'), exeName);

  if (!isInstalled()) throw new Error('Electron так и не распаковался');
  console.log('Electron готов.');
}

// Держим процесс живым до конца работы: именно преждевременный выход
// и ломает стандартную установку.
const keepAlive = setInterval(() => {}, 1000);
main()
  .then(() => clearInterval(keepAlive))
  .catch((err) => {
    console.error('Не удалось подготовить Electron:', err.message);
    process.exit(1);
  });
