const T = require('./obshee.js'); const r = (c, n) => c.repeat(n);
const h = T.holst(28, 17), { put, box, col } = h;
box(1, 2, 8, 12); box(10, 2, 17, 12); box(19, 2, 26, 9);
col(9, 2, 'ffffЩffffff'); col(13, 2, 'CCCCCCCCCCC'); col(18, 2, 'ffffЪffffff'); col(22, 2, '(((((((('.slice(0, 8));
put(6, 1, 'ы'); put(2, 13, 'щ'); put(1, 6, '@');
put(2, 4, 'p'); put(5, 4, 'c'); put(4, 8, 'b'); put(6, 10, 'd');
put(7, 13, 'v'); put(7, 14, r('>', 18)); put(25, 14, '^'); put(25, 13, '.');
put(24, 10, 'fff'); put(24, 11, 'fΔf'); put(24, 12, 'fGf'); put(24, 13, 'f_f'); put(6, 13, 'f_f'); put(6, 14, 'f'); put(26, 14, 'f'); put(8, 13, r('f', 16));
put(11, 2, 'A'); put(11, 9, 'd'); put(16, 5, 'd');
put(14, 10, 'fЫff'); put(17, 13, 'ъ'); put(20, 9, 'A'); put(26, 3, 'T');
put(1, 2, 'Y'); put(8, 2, 'Y'); put(1, 9, 'Y'); put(4, 6, 'Y'); put(8, 7, 'Y'); put(4, 12, 'Y'); put(10, 5, 'Y'); put(12, 11, 'Y'); put(10, 12, 'Y'); put(14, 3, 'Y'); put(17, 8, 'Y'); put(14, 12, 'Y'); put(19, 3, 'Y'); put(21, 8, 'Y'); put(24, 5, 'Y'); put(26, 7, 'Y'); put(23, 9, 'Y');
put(3, 2, '$'); put(1, 11, '$'); put(12, 3, '$'); put(12, 7, 'o'); put(17, 2, 'o'); put(14, 8, '$'); put(16, 12, '$'); put(20, 2, '$'); put(25, 9, 'o'); put(24, 2, '$');
const l = T.mk('tok-30', 'Главный рубильник', h.map(), { hint: 'До клетки Мигалыча не дойти, зато туда ведёт лента. Что должно приехать первым?' });
const st = [[6, 4, 'LLL'], [6, 2, 'r'], [3, 8, 'RRR'], [7, 7, r('D', 5)], [5, 10, 'R'], [7, 9, 'DDD'], [2, 12, 'r'], [11, 10, r('U', 6)], [16, 4, 'D'], [15, 6, 'RR'], [17, 12, ''], [16, 11, ''], [17, 12, 'r']];
const st2 = [[6, 4, 'LLL'], [6, 2, 'r'], [3, 8, 'RRR'], [7, 7, r('D', 5)], [5, 10, 'R'], [7, 9, 'DDD'], [2, 12, 'r'], [11, 10, r('U', 6)], [17, 12, 'r'], [16, 4, 'D'], [15, 6, 'RR'], [17, 12, 'r'], [17, 6, 'RR'], [20, 5, 'DD'], [26, 2, '!']];
if (require.main === module) { console.log(l.map.join('\n')); if (T.done(l, st2)) require('fs').writeFileSync('/tmp/final-tok.json', JSON.stringify([l])); }
module.exports = { l };
