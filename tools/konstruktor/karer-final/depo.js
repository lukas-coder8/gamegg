const { plan } = require('../bonus-plan.js');
const map = [
  '////////////////////',
  '/Y..fff.o...fff..*//',
  '/...f1f.....f2f..///',
  '/.$.fGf...S.fGf.$#//',
  '/.................O/',
  '/..S....#......S.*Y/',
  '//////////.///////O/',
  '/..RRRRRRRmRRRRRRG3/',
  '/.........S......///',
  '/.@.........d....Y*/',
  '/.....S.d.d...S...#/',
  '/#.T............$../',
  '/*Y...S....*#...oYO/',
  '////////////////////'];
map[8] = '/......S.........///';
const l = { id: 'kar-08', name: 'Депо', chapter: 'Карьер', status: 'verified', ground: map.map((r) => '.'.repeat(r.length)), map };
const r = (c, n) => c.repeat(n);
const st = [[11, 7, 'L'], [10, 11, r('U', 6)], [11, 4, r('L', 5)], [7, 10, 'RR'], [10, 11, r('U', 6)], [9, 4, 'RRR'], [12, 10, 'UU'], [11, 7, 'RRRR'], [3, 10, '!']];
module.exports = { l, st };
