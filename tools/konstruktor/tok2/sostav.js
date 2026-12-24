const T = require('./obshee.js'); const r = (c, n) => c.repeat(n);
const h = T.holst(21, 15), { put, box, col } = h;
box(1, 2, 7, 13); put(2, 1, 'ы'); put(0, 7, '@');
put(8, 10, '>'); col(9, 6, '>^^^^'); put(10, 6, r('>', 7) + 'pf'); col(8, 5, 'fffff_f'); put(9, 5, r('f', 10)); put(16, 5, 'A'); put(10, 7, 'fAffAffff'); col(10, 8, 'fff'); put(9, 11, 'f');
box(8, 12, 19, 13); box(13, 9, 19, 13); put(12, 12, 'C'); put(12, 13, 'C'); put(11, 12, '['); put(11, 13, '['); put(18, 9, 'T');
put(3, 8, 'b'); put(5, 8, 'c'); put(4, 6, 'b'); put(6, 6, 'c'); put(2, 5, 'd'); put(5, 4, 'b');
put(1, 2, 'Y'); put(7, 2, 'Y'); put(1, 12, 'Y'); put(4, 13, 'Y'); put(7, 13, 'Y'); put(9, 13, 'Y'); put(14, 9, 'Y'); put(16, 11, 'Y'); put(19, 13, 'Y'); put(7, 5, 'Y'); put(14, 13, 'Y');
put(3, 3, '$'); put(1, 9, '$'); put(6, 12, 'o'); put(19, 10, '$'); put(13, 10, 'o'); put(17, 13, '$');
const l = T.mk('tok-23', 'Грузовой состав', h.map(), { hint: 'Лента ставит груз друг за другом. Где должна оказаться каждая бочка, чтобы одной шашки хватило на всех?' });
const go = (x, y) => [[x, y - 1, r('D', 10 - y)], [x - 1, 10, r('R', 8 - x)]];
const st = [[2, 2, 'r'], ...go(5, 8), ...go(6, 6), ...go(3, 8), ...go(2, 5), ...go(4, 6), ...go(5, 4), [2, 2, 'r'], [18, 10, '!']];
if (require.main === module) { console.log(l.map.join('\n')); if (T.done(l, st)) require('fs').writeFileSync('/tmp/sostav.json', JSON.stringify([l]));
  const poryadok = (n, q) => { try { const z = T.walk(l, [[2, 2, 'r'], ...q.flatMap((p) => go(...p)), [2, 2, 'r'], [18, 10, '!']]); console.log(n, z.s.friendsFreed + '/' + z.s.friendsTotal); } catch (e) { console.log(n, e.message.split('\n')[0]); } };
  const c1 = [5, 8], c2 = [6, 6], b1 = [3, 8], d = [2, 5], b2 = [4, 6], b3 = [5, 4]; poryadok('один ящик впереди', [c1, b1, d, b2, b3, c2]); poryadok('шашка последней', [c1, c2, b1, b2, b3, d]); poryadok('шашка первой', [c1, c2, d, b1, b2, b3]); poryadok('шашка третьей', [c1, c2, b1, b2, d, b3]); }
module.exports = { l };
