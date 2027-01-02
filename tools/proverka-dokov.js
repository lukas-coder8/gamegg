const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const LIMIT = { 'CLAUDE.md': 6500, 'AUFGABEN.md': 5000, 'GOTOVO.md': 7000 };
const files = ['CLAUDE.md', 'AUFGABEN.md', 'GOTOVO.md', 'design/OTZYVY.md', 'design/SYUZHET.md'];
for (const d of ['design/pravila', 'design/glavy']) for (const f of fs.readdirSync(path.join(root, d))) files.push(`${d}/${f}`);
const bad = [];
for (const f of files) {
  const text = fs.readFileSync(path.join(root, f), 'utf8');
  const max = LIMIT[f] || (f.endsWith('SYUZHET.md') ? 30000 : 18000);
  if (text.length > max) bad.push(`${f}: ${text.length} знаков, предел ${max}. Сократить или разделить.`);
  for (const m of text.matchAll(/`((?:design|tools)\/[\w./-]+\.(?:md|js|py|html|png|cpp))`/g)) if (!fs.existsSync(path.join(root, m[1]))) bad.push(`${f}: нет файла ${m[1]}`);
}
if (require.main === module || bad.length) console.log(bad.length ? `Документы:\n- ${bad.join('\n- ')}` : 'Документы в порядке.');
module.exports = bad;
