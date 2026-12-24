const { search } = require('./poisk.js'); const [seed, sec, kind, TG, FT = 0] = process.argv.slice(2).map(Number);
const base = [[
'/////////////////',
'/.....W.....W.../',
'/.....W.....W.../',
'/.....U.....V.../',
'/.....W.....W.../',
'/.....W.....W.../',
'/////////////////'],[
'///////////////',
'/....W....W.../',
'/....W....W.../',
'/WWWWWWVWWWWWW/',
'/....W....W.../',
'/....U....W.../',
'/....W....W.../',
'///////////////']][kind];
const zones = [[
'.................',
'.aaaaawbbbbbwccc.',
'.aaaaawbbbbbwccc.',
'.aaaaa.bbbbb.ccc.',
'.aaaaawbbbbbwccc.',
'.aaaaawbbbbbwccc.',
'.................'],[
'...............',
'.ccccwddddweee.',
'.ccccwddddweee.',
'.wwwwwwwwwwwww.',
'.aaaawbbbbweee.',
'.aaaa.bbbbweee.',
'.aaaawbbbbweee.',
'...............']][kind].map((r) => r.replace(/w/g, '.'));
const I = (ch, z) => ({ ch, z }), items = kind ? [I('@', 'a'), I('T', 'ab'), I('Ц', 'abcd'), I('Ц', 'abcd'), I('Ц', 'bcde'), I('c', 'ab'), I('c', 'abcd'), I('d', 'abcd'), I('P', 'bcde'), I('Q', 'bcde'), I('A', 'cde')] : [I('@', 'a'), I('T', 'a'), I('Ц', 'a'), I('Ц', 'ab'), I('Ц', 'bc'), I('c', 'a'), I('c', 'ab'), I('d', 'ab'), I('P', 'bc'), I('Q', 'bc'), I('A', 'c'), ...(process.argv[7] ? [I('d', 'bc'), I('A', 'bc')] : [])];
if (process.argv.includes('bonus')) { for (const [a, b, z] of [['d', 'Ю', 'c'], ['A', '.', 'c'], ['T', 'a', 'a']]) { const i = items.findIndex((q) => q.ch === a); if (b === '.') items.splice(i, 1); else items[i] = I(b, z); } } items.wz = 'abc';
const r = search({ base, zones, items, walls: 7, sec, seed, cap: 80000, width: 12, T: 1, keep: 60, need: ['c', 'P', 'Q', 'Ц'], score: (m, h) => { const ln = +h.head.match(/lines=(\d+)/)[1], f = (h.plan.match(/f/g) || []).length; return m.len > 170 ? -1 : (FT ? 20 - Math.abs(f - FT) * 4 : f * 5) - Math.abs(ln - TG) * 0.7 + 20 - m.len / 40; } });
console.log(r.tried); for (const b of r.found.slice(-2)) console.log(b.v.toFixed(1), b.head, '\n' + b.plan + '\n' + b.map.join('\n'));
