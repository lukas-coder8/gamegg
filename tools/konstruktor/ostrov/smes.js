const { search } = require('./poisk.js'); const [seed, sec, kind, TG] = process.argv.slice(2).map(Number);
const T = [[[
'/////////////////',
'/....W.....W..../',
'/....W.....W..../',
'/....W.....W..../',
'/....W.....WffU//',
'/....W.....W..../',
'/////////////////'],[
'.................',
'.aaaa.bbbbb.cccc.',
'.aaaa.bbbbb.cccc.',
'.aaaa.bbbbb.cccc.',
'.aaaa.bbbbb......',
'.aaaa.bbbbb.eeee.',
'.................'], [['@', 'a'], ['T', 'a'], ['x', 'a'], ['x', 'bc'], ['п', 'a'], ['п', 'b'], ['ф', 'bc'], ['Ц', 'abc'], ['c', 'abc'], ['d', 'abc'], ['P', 'bc'], ['A', 'e']], ['ф', 'Ц', 'c', 'п']],
[[
'/////////////////',
'/....W.....W..../',
'/....W.....W..../',
'/....W.....W..../',
'/....WWWWWWW..../',
'/....W.....W..../',
'/....W.....W..../',
'/////////////////'],[
'.................',
'.aaaa.bbbbb.cccc.',
'.aaaa.bbbbb.cccc.',
'.aaaa.bbbbb.cccc.',
'.aaaa.......cccc.',
'.aaaa.eeeee.cccc.',
'.aaaa.eeeee.cccc.',
'.................'], [['@', 'a'], ['T', 'a'], ['x', 'a'], ['п', 'ae'], ['ф', 'b'], ['Ц', 'abe'], ['Ц', 'ce'], ['d', 'b'], ['d', 'abe'], ['A', 'c'], ['A', 'bce']], ['ф', 'Ц', 'п']]][kind];
const [base, zones, its, need] = T, items = its.map(([ch, z]) => ({ ch, z })); items.wz = 'abce'.replace(kind ? '' : 'e', '');
const r = search({ base, zones, items, walls: 7, sec, seed, cap: 120000, width: 10, T: 1, keep: 60, need, score: (m, h) => { const p = h.plan.replace(/~\d+/g, ''), ln = +h.head.match(/lines=(\d+)/)[1], n = (c) => (p.split(c).length - 1); if (!n('f') || !n('q') || !n('*')) return m.len / 100; return m.len > 170 ? 1 : 10 + Math.min(n('f'), 3) * 4 + Math.min(n('*'), 2) * 3 + 20 - Math.abs(ln - TG) * 0.7 - Math.max(0, n('q') - 4) - m.len / 40; } });
console.log(r.tried); for (const b of r.found.slice(-2)) console.log(b.v.toFixed(1), b.head, '\n' + b.plan + '\n' + b.map.join('\n'));
