const { nx } = require('./karta.js');
const { l } = require('./sbor.js'); const { spawnSync } = require('child_process'); const path = require('path');
const MAP = { 'Ж': 'Z', 'Ч': 'C', '←': '{', '→': '}', '↑': '[', '↓': ']', '^': 'j', };
const run = (name, ch, cap = 3000000) => {
  const m = l.map.map((r) => [...r].map((c) => MAP[c] || c)); m[3][nx(23)] = 'M'; for (const [x, y, c] of ch) m[y][nx(x)] = c;
  const t = Date.now(), r = spawnSync(path.join(__dirname, '../s'), [String(cap)], { input: m.map((r) => r.join('')).join('\n') + '\n', env: { ...process.env, NOLIVE: '1', ALLPOS: '1' }, maxBuffer: 1e8, timeout: 400000 });
  console.log(name, r.stdout.toString().trim().replace('\n', ' '), Math.round((Date.now() - t) / 1000) + ' с');
};
const no1 = [[6, 12, 'f'], [7, 12, 'f'], [7, 13, 'f'], [6, 9, '.'], [5, 4, '.']], no2 = [[13, 13, 'f'], [13, 12, 'f'], [18, 4, '.']], no3 = [[23, 2, 'f']];
run('друг 3 без динамита', [...no1, ...no2, [5, 1, '.']]);
run('друг 3 без нижней вагонетки', [...no1, ...no2, [2, 8, 'R']]);
run('друг 3 без верхней вагонетки', [...no1, ...no2, [16, 2, 'R']]);
run('друг 3 без ящика', [...no1, ...no2, [3, 5, '.']]);
run('друг 3 без второй бочки', [...no1, ...no2, [24, 12, '.']]);
