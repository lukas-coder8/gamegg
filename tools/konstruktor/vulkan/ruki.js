const fs = require('fs'), { execFileSync } = require('child_process'); require('./glava.js');
const L = {
  dve: ["Две глыбы, два дела", "&", [".YYY.T.l...YA", "..Y....l...Y.", "..Y..Y.l.....", "...Y.YYl.....", "YY....dl..Y..", "..&.&Y@lY..YA", "gggB..dl.....", "g......l.....", "ggggggggggggF"]],
  odna: ["Одна глыба на всё", "&", ["A.B.Y..l..Y...", "..g....l....A.", "..g.d..l......", "..g..&.l..Y...", ".Yg....l......", "..g.@Y.l.Y....", "..g....l......", "..gggg.l..d...", "T....gFl..Y..."]],
  zabor: ["Мимо забора", "&cp", ["YYA..YYYYY...", ".Y......A.YY.", ".....YYYY.Y.Y", "HHHCHHHHHHHHH", "......@.lYY.Y", ".YYdY.Y.lYY..", ".c..Y..YlY...", "T.d..Y..l....", ".Y.&....l...p"]],
  bochka: ["Бочка через лаву", "bd", ["Y.....l.....Y.", "..b..el......A", ".....Yl..Y....", ".d.Y..l.e..Y..", "......l.......", "..d..el.......", "@..Y..llllll.l", "Y.....lllllllA", "Y.T.Y.llllllll"]],
  perebit: ["Огонь наперегонки", "xz", ["@...T..lY....", "YYz..ddl.AYY.", "...YY..l.Y...", ".....YxlY.Y..", ".Y.....l....A", ".Y..Y..l...Y.", "Bggg...l.....", "...g...l.....", "...gggggggggF"]],
  obed: ["Двойной обед", "z&cP", ["Y...Y..l.....", ".Y.&Y.dlYY.Y.", "....d.zl.....", "YP@.Y.Yl.c..Y", "..Y..T.lYA...", "HHHUHHHHHHHHH", "Y...Y......Y.", ".............", "Y.Y.A.Y.....Y"]],
  polet: ["С острова на остров", "e", ["....ell.A.Y..", "....ell....Y.", ".YdY.ll..Y..Y", "Y..d.lle.YTYY", "...Y@llllllll", ".Y..Yllllllll", ".....ll.A.Y..", "...Y.ll..YY.Y", ".Y.YYll...YYY"]],
 pozharnyj: ['Пожарный Зубастик', 'z', [
  'A..Y....lllllll','........lllllll','.Y..d...lllllll','........l.Allll','..Y.....lllllll','.@..Yd..lllllll','....z...lllllll','T.Y.....lllllll','Bgggggggggggggg','..............g','.Y....Y....Y..F']],
  ostrovki: ["Островки в лаве", "zb", ["HHHHHHHY....YHH", "HT..H...z...YHH", "H.d.H.Y...b..YH", "H.b.HY.....Y..H", "H.@...........H", "HH..Y...Y...YHH", "llllllllll.llll", "llllllllA.lAlll", "lllllllllllllll"]],
  ochered: ["Очередь на взлёт", "cP", ["YY.Y..HHHllllHHH", "......HHllllllHH", "..d...AHllllllHH", "......ellPllllHH", "..c..dHHllllllHH", "@.....HHHllllHHH", "HHHUHHHHHHHHHHHH", "......Y.........", ".............A..", "T......Y..Y...Y."]],
  glyba: ["Глыба впереди", "&", ["Y...Y...HHHHHHHH", ".....Y..HHHHHHHH", "..&.....HHAHHHHH", "....Y...HH.HHHHH", ".d........e..lll", "...@....HH.HHHHH", ".Y..d.Y.HH.HHHHH", "....Y....S..YHHH", "T.......HH.....H", "Y..A..Y.HH.Y..HH"]],
  desant: ["Пожарный десант", "z", ["Y....Yl........", "......l..gggggg", "......l..g....g", "Y....el..g..A.F", "......l..ggg...", ".Y.z..l....g...", "..d...l.gggg...", "Y....el.g......", "...d..l.g......", "@.....l.B...A..", "Y.....l.e....T."]],
  provod: ["Провод над огнём", "cpe", ["A.........Y.A..", "...............", "..Y........Y...", "HHHHCHHHHHHHHHH", ".Y......l...Y..", "...c....l......", ".d...Y.el...p..", "......Y.l......", "...d...el......", "T....@..l.e.Y.."]],
  pepel: ["Вязкий пепел", "&", ["HA.H..Y.HH", "H.....HHAH", "..........", "SS.lSS.SSS", "SSSS.SlSSS", "SSSS.S.SSS", "Y...&.&..Y", ".d......d.", "..Y@......", "Y.......TY", "Bggggggggg", ".........g", "...Fgggggg"]],
  toki: ["Два тока над лавой", "&cp)", ["HA.......A.", "...Y...Y...", "HHHHH(HHHHH", "..&....l..)", ".......l.Y.", "Y..Y...l..Y", "HHCHHHHHHHH", "....Y..Y...", ".d.c.d..c..", "p....@.Y.T.", "...Y......."]],
};
const T = { 'z': 'ц', 'e': 'Ь', 'g': 'ґ', 'F': 'Ґ', 'B': 'Ї', '1': '.' };
const solve = (m, cap = 4000000) => { const w = m[0].length + 2; fs.writeFileSync('/tmp/q.txt', ['map', 'H'.repeat(w), ...m.map((r) => 'H' + r + 'H'), 'H'.repeat(w)].join('\n') + '\n'); const [ok, st, pu, pl] = execFileSync('/tmp/v', ['/tmp/q.txt', '1', String(cap), '1'], { encoding: 'utf8' }).trim().split(' '); return { ok: +ok, st: +st, pu: +pu, pl: pl || '' }; };
const game = (m) => { const map = ['H'.repeat(m[0].length + 2), ...m.map((r) => 'H' + r + 'H'), 'H'.repeat(m[0].length + 2)].map((r) => [...r].map((c) => T[c] || c).join('')); return { id: 'vul-x', chapter: 'Вулкан', map, ground: map.map((r) => '-'.repeat(r.length)) }; };
const check = (k, [name, need, m]) => { const w = m[0].length; m.forEach((r, y) => { if (r.length !== w) console.log('СТРОКА', k, y, r.length, w); }); const t = Date.now(), r = solve(m); const won = r.ok ? Replay.run(game(m), r.pl).won : ''; const no = [...need].map((c) => { const q = solve(m.map((x) => x.split(c).join(c === '%' ? 'H' : '.'))); return c + ':' + (q.ok ? 'РЕШАЕТСЯ ' + q.pu : q.st < 0 ? '?' : 'нет'); }).join(' '); console.log(k, r.ok ? 'да' : r.st < 0 ? 'долго' : 'НЕТ', r.st, 'толчков', r.pu, won, no, Math.round((Date.now() - t) / 1000) + 'с', r.pl); return r; };
module.exports = { L, solve, game, check };
if (require.main === module) for (const k of process.argv.slice(2)) check(k, L[k]);
