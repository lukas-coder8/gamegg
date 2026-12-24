const { finish, save } = require('./otdelka.js'), { embed } = require('./holst.js'), { plan } = require('./ruka.js'), { lvl } = require('./obshee.js');
const J = () => ',', by = (m, st) => plan(lvl('ost-99', 'x', m), st), F = require('./fin.js');
const only = process.argv.slice(2);
const pered = embed([
'//////////////////',
'///...W....W..//ф/',
'//..x.W..x.W.c.../',
'/.....W...ЦW...../',
'/..d..W/...W./..P/',
'/....пW.../WUffff/',
'/.@...W.../W.///./',
'/../..W////W.././/',
'/..T..W////WA/////',
'//////////////////'], 20, 13, 1, 2, { ponds: 8, seed: 6 });
pered[4] = pered[4].replace('W..x.W', 'W....W');
const L = {
 33: () => finish({ id: 'ost-33', name: 'Передай дальше', hint: 'Шашка, упавшая на тот берег, может перегородить дорогу. Что подготовить заранее?', gr: (x) => (x < 7 ? '.' : ','), dens: 2, check: false, map: pered, plan: by(pered, [[5,4,''],[5,7,'c'],[3,8,'*'],['ф','DDLLLLUURDLDRRRURD'],[4,5,'D'],[3,7,'RRRRR'],[9,8,'UU'],[8,5,'RR'],[10,5,'f'],['ф','ULLLLDDDD'],[3,10,'!']]) }),
 34: () => finish({ id: 'ost-34', name: 'Чужое плечо', hint: 'За второй пальмой тебе не встать. А кому можно?', gr: (x, y) => (x > 10 && y > 5 && y < 11 ? ',' : '.'), tests: { 'попугая': 'ф', 'сука': [[15, 4, 'W']], 'северного стика': [[8, 2, '.']] }, map: [
'WWWWWWWWWWWWWWWWWWWWW',
'W///////////////////W',
'WW//....x.........//W',
'W//................/W',
'WWWWWWWWWWWWWWWKWWWWW',
'WWWWWWWWWWWWWWWKWWWWW',
'W////////Wп////.////W',
'W/.......W.п....../WW',
'W/A......W./...x../WW',
'W/.......W./.....ф/WW',
'W/////...W.fffffff//W',
'WWWWW////W........//W',
'WWWWWWWWWW.x.@....//W',
'WWWWWWWWWW//////////W',
'WWWWWWWWWWWWWWWWWWWWW'] }),
 37: () => finish({ id: 'ost-37', name: 'Голос с того берега', hint: 'Бочка упадёт у самой воды, и вправо её толкать неоткуда. А если сначала вниз? Кто там рядом?', gr: (x) => (x < 9 ? '.' : ','), check: false, map: F.map, plan: by(F.map, F.steps) }),
};
if (require.main === module) save(only.map((k) => L[k]()));
module.exports = L;
