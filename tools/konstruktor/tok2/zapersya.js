const T = require('./obshee.js'); const r = (c, n) => c.repeat(n);
const h = T.holst(21, 16), { put, box, col } = h;
box(1, 2, 7, 14); put(2, 1, 'щ'); put(10, 1, 'щ'); put(0, 8, '@'); box(9, 2, 11, 6); col(8, 2, 'CCCCC'); put(11, 4, '→mRRЖRЩpf'); col(18, 3, 'f_f'); col(8, 7, 'fffЩffff');
box(9, 8, 19, 14); col(14, 8, 'CCCCCCC'); put(18, 9, 'A'); put(18, 13, 'A'); put(17, 11, 'T'); put(11, 9, 'd'); put(11, 13, 'd'); put(10, 10, '//'); put(10, 11, '//'); put(4, 8, 'Y'); put(5, 11, 'Y'); put(3, 13, 'Y');
put(1, 2, 'Y'); put(7, 2, 'Y'); put(3, 5, 'Y'); put(6, 7, 'Y'); put(1, 11, 'Y'); put(7, 14, 'Y'); put(2, 14, 'Y'); put(9, 2, 'Y'); put(9, 14, 'Y'); put(13, 11, 'Y'); put(13, 8, 'Y'); put(15, 8, 'Y'); put(19, 11, 'Y'); put(16, 14, 'Y'); put(5, 4, '//'); put(5, 5, '//');
put(4, 2, '$'); put(9, 6, 'o'); put(1, 13, '$'); put(11, 14, '$'); put(16, 9, 'o'); put(19, 14, '$');
const l = T.mk('tok-24', 'Заперся сам', h.map(), { hint: 'Там, где рычаг, есть и свой рубильник. Включить его страшно, но что тогда сделает вагонетка?' });
const st = [[10, 2, 'r'], [10, 4, 'rrrrr'], [10, 9, r('R', 6)], [10, 13, r('R', 6)], [16, 11, '!']];
if (require.main === module) { console.log(l.map.join('\n')); if (T.done(l, st)) require('fs').writeFileSync('/tmp/zapersya.json', JSON.stringify([l]));
  T.report(l, [['целиком', []], ['без внутреннего рубильника', [[10, 1, '/']]], ['без вагонетки', [[12, 4, 'R']]], ['без железного ящика', [[15, 4, 'R']]]], { sec: 100 }); }
module.exports = { l };
