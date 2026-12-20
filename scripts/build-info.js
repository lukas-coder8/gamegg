const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const root = path.join(__dirname, '..');
const git = (args) => execFileSync('git', args, { cwd: root, encoding: 'utf8' }).trim();
const [sha, date] = git(['log', '-1', '--format=%H %cI', '--', 'src/levels/levels.js']).split(' ');
const info = { version: require('../package.json').version, levelsSha: sha, levelsDate: date, builtAt: new Date().toISOString() };
fs.writeFileSync(path.join(root, 'build-info.json'), JSON.stringify(info, null, 2) + '\n');
console.log('build-info.json:', info);
