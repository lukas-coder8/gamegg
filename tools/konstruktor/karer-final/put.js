const { make, nx } = require('./karta.js'); const { plan, show } = require('../bonus-plan.js');
const r = (c, n) => c.repeat(n);
const st = [[5, 1, ''], [5, 3, r('D', 7)], [2, 5, r('R', 5)], [6, 8, 'DD'], [2, 7, 'c'], [7, 2, 'RR'],
  [17, 1, 'rrr'], [18, 3, r('D', 7)], [19, 11, r('L', 4)], [19, 5, 'DR'],
  [27, 7, 'rr'], [24, 5, '*'], [26, 12, r('U', 7)], [27, 4, r('L', 3)], [23, 12, 'R'], [26, 13, r('U', 8)], [27, 4, 'LL'], [28, 2, '!']].map(([x, y, a]) => [nx(x), y, a]);
module.exports = { st };
if (require.main === module) { const l = make(); console.log(l.map.map((q) => q.length).join()); console.log(l.map.join('\n')); try { const q = plan(l, st); console.log(show(q.s)); console.log(q.plan, q.s.friendsFreed + '/' + q.s.friendsTotal, Game.isWon(q.s)); } catch (e) { console.log(e.message); } }
