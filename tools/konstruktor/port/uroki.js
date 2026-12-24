const P = require('path').join(__dirname, '../../../');
global.window = globalThis;
['game', 'replay'].forEach((f) => require(P + 'src/js/' + f + '.js'));
const Solver = require(P + 'src/js/solver.js');
const U = [
  ['Рыбный день', 99, { 'ю': 'рыба' }, [
    '@..../........',
    '..ю../........',
    '...d./....fff.',
    '.....Я....G1f.',
    '...../....fff.',
    '...../........',
    '...../.T......']],
  ['Майна, вира!', 8, { 'Й': 'кран' }, [
    '......WW......',
    '......WW......',
    '..d...WW......',
    '@....йЙWйA....',
    '......WW......',
    '....Ч.WW......',
    '......WW......',
    'T.....WW......']],
  ['Мостик на раз', 7, { 'ё': 'доска' }, [
    '......W.......',
    '@.ё...W.......',
    '......W...fff.',
    '...d..W...G1f.',
    '......W...fff.',
    '......W.......',
    '......W.......',
    '......W..T....']],
  ['Качка', 0, { 'ш': 'штурвал' }, [
    '......////////',
    '@.....ffffffff',
    '...ш..fd.....f',
    '......ffffff.f',
    '......////fA.f',
    '......////ffff',
    '.T....////////']],
  ['Держи крен', 0, { 'ш': 'штурвал', c: 'ящик' }, [
    '@....T////////',
    '...ш..////////',
    '......////////',
    '/...c.////////',
    '.............d',
    '/A////////////']],
  ['Глаз да глаз', 0, { 'э': 'Мигалыч' }, [
    '@.........fэ.f',
    '..........f.щf',
    '..........ffff',
    '..d...////////',
    '......Щ....A..',
    '......////////',
    'T.....////////'], 1],
  ['Отдать швартовы!', 12, { 'ю': 'рыба', 'ё': 'доска', 'Й': 'кран', 'э': 'Мигалыч' }, [
    '@..../////WW.fff',
    '...dd/////WW.G1f',
    '.ю.../..//WW.fff',
    '.....Я..//WW....',
    '...../..ё.W...A.',
    '/////...йЙWWй...',
    '/////../..WW...T',
    '/////../..WWffff',
    '/////.....WWfЧэf',
    '//////////WWffff'], 1],
];
const levels = U.map(([name, deck, need, m, fog], i) => {
  const w = m[0].length, e = '/'.repeat(w + 6), map = [e, e, e, ...m.map((r) => '///' + r + '///'), e, e, e];
  if (m.some((r) => r.length !== w)) throw Error(name + m.map((r) => r.length));
  const H = map.length, sea = map.map((r, y) => [...r].map((c, x) => ((y < 2 || y >= H - 2 || x >= w + 4 || (!deck && x < 2)) && (!deck || x - 3 >= deck + 1) && deck < 90 ? 'W' : c)).join(''));
  return { need, l: { id: 'por-' + (11 + i), name, chapter: 'Порт', section: 'tutorial', ...(i < 6 ? { sandbox: true } : {}), ...(fog ? { fog: true } : {}), map: sea, ground: map.map((r) => [...r].map((c, x) => (x - 3 >= deck || deck === 0 ? ',' : '.')).join('')) } };
});
module.exports = { levels, Solver };
if (require.main === module) for (const { l, need } of levels.filter((q) => !process.argv[2] || process.argv.includes(q.l.id))) {
  const t = Date.now(), r = Solver.solve(l, { limit: 500000 }), s = r.solution || r.plan || r.path;
  console.log(l.id, l.name, r.ok, r.reason || '', (Date.now() - t) / 1000 + 'с', s || r.states, s ? Replay.run(l, s).won : '');
  for (const c in need) { const q = Solver.solve({ ...l, map: l.map.map((z) => z.split(c).join(c === 'Й' ? 'W' : '.')) }, { limit: 500000 }); console.log('   без «' + need[c] + '»:', q.ok ? 'РЕШАЕТСЯ ' + (q.solution || q.plan || q.path) : q.reason); }
}
