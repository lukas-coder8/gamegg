const P = require('path').join(__dirname, '../../../'), { spawnSync, spawn } = require('child_process');
global.window = globalThis;
['game', 'replay'].forEach((f) => require(P + 'src/js/' + f + '.js'));
const C = { 'п': 'p', 'ф': 'q', 'Ц': 'F', 'Ю': 'R', a: 'E', 'Λ': '9', $: '.', o: '.', 'Г': '.', 'Ф': '.', B: '/' };
const text = (map) => { const vip = map.join('').includes('Λ'); let rows = map.map((r) => [...r].map((c) => C[c] || c)); if (vip) { const y = map.findIndex((r) => r.includes('Λ')), x = map[y].indexOf('Λ'); let best = null; rows.forEach((r, b) => r.forEach((c, a) => { if (c === 'G') { const q = Math.abs(a - x) + Math.abs(b - y); if (!best || q < best[0]) best = [q, a, b]; } })); rows[best[2]][best[1]] = 'M'; } return rows.map((r) => r.join('')).join('\n') + '\n'; };
const sub = (map, ed) => { if (typeof ed === 'string') return map.map((r) => r.replaceAll(ed, 'пЦ'.includes(ed) ? '/' : '.')); const g = map.map((r) => [...r]); for (const [x, y, c] of ed) g[y][x] = c; return g.map((r) => r.join('')); };
const run = (map, cap = 6000000) => { const r = spawnSync(__dirname + '/o', [String(cap)], { input: text(map), maxBuffer: 1e8 }); const o = r.stdout.toString().trim().split('\n'); return { ok: /^OK/.test(o[0]), head: o[0] || 'СБОЙ', plan: o[1] || '' }; };
const batch = (maps, cap = 60000) => { const r = spawnSync(__dirname + '/o', [String(cap), 'b'], { input: maps.map((m) => text(m) + '--\n').join(''), maxBuffer: 1e9 }); const o = r.stdout.toString().split('\n'); return maps.map((_, i) => ({ ok: /^OK/.test(o[i * 2]), over: /^OVER/.test(o[i * 2]), head: o[i * 2] || '', plan: o[i * 2 + 1] || '' })); };
const lvl = (id, name, map, x = {}) => ({ id, name, chapter: 'Остров', ground: map.map((r) => ','.repeat(r.length)), map, ...x });
const look = (name, map, tests = {}, cap) => {
  const w = map[0].length; map.forEach((r, y) => r.length !== w && console.log('СТРОКА', y, r.length, 'надо', w, r));
  const t = Date.now(), r = run(map, cap); let v = ''; if (r.ok) { const q = Replay.run(lvl('ost-99', name, map, /Ю/.test(map.join('')) ? { goals: ['exit'], section: 'bonus' } : {}), r.plan); v = q.won ? 'игра: победа' : 'ИГРА НЕ СОГЛАСНА ' + (q.lostBy || ''); }
  console.log(name, r.head, v, Math.round((Date.now() - t) / 1000) + 'с\n  ' + r.plan);
  if (r.ok) for (const k in tests) { const q = run(sub(map, tests[k]), cap); console.log('   без ' + k + ':', q.head, q.plan); }
  return r;
};
module.exports = { P, run, batch, look, lvl, sub, text };
