const { P } = require('../ostrov/obshee.js'), { walk } = require('../vulkan/shagi.js');
const map = [
 "HHHHHHHHHHHHHHHHHHHHHHHHHHH",
 "H*YHHYH*lH*YH*HYllYHH*llYHH",
 "HHY*HHHHlHHHYHHHlllllllllHH",
 "H*Y....YlY.*.Y.YlllYlll*lYH",
 "HH@.&.Ц.l.....$ЦlPHlllllllH",
 "HY.Y..*.lY..Y..Yllll*lllYlH",
 "H*.*....lY.Y..d.lYllllllllH",
 "HH$.dc..l*......*H..$*..YHH",
 "HYY....YlY*.d...ЦlЦ...Y.*lH",
 "HH.*.b..lYo....HH...*.fffHH",
 "HHY..$.YlY.*..YHH......G3fH",
 "H*lll.lllY.Y...U.*Y*.Yfff*H",
 "HYlll.lllHH*HЦHH...$..Y..YH",
 "HHHfGfHlfffllllHH.Y....T*HH",
 "H*Hf1fYHf2G..Ц......Y..Y*lH",
 "HYHfffH*fffllllHY*HY*HllllH",
 "HHllHY**HHHlHHY*HHYHH*HllHH",
 "H*lllHHYlHYHH*HHlllH*YHYHHH",
 "HHHHHHHHHHHHHHHHHHHHHHHHHHH"
];
const steps = [[3, 4, 'RR'], [5, 4, 'f'], [5, 8, 'DDD'], [5, 8, 'UUU'], [4, 4, 'R'], [5, 4, 'f'], [3, 7, 'R'], [5, 6, 'DDDD'], [7, 4, 'RRRRRRR'], [14, 4, 'f'], [11, 8, 'RRRR'], [15, 8, 'f'], [15, 6, 'L'], [13, 5, 'DDDDDD'], [13, 11, 'f'], [18, 7, 'f'], [17, 10, 'RRRR'], [14, 14, 'f'], [22, 13, '!']];
const l = { id: process.argv[3] || 'gla-26', name: 'Из уст в уста', chapter: 'Больница', look: 'Вулкан', hint: 'Лишнего здесь нет. А кто заберёт то, что ты выплюнешь на ту сторону?', ground: map.map((r) => '-'.repeat(r.length)), map };
l.solution = walk(l, steps, 0).plan;
module.exports = l;
if (require.main === module) {
  const r = Replay.run(l, l.solution);
  console.log(r.won, r.lostBy, l.solution);
  if (!r.won) process.exit(1);
  l.status = 'verified';
  if (process.argv[2] === 'v-igru') { const F = require(P + 'tools/levels-file.js'), f = P + 'src/levels/levels.js', A = F.read(f), i = A.levels.findIndex((q) => q.id === l.id); if (i >= 0) A.levels[i] = l; else A.levels.splice(A.levels.findIndex((q) => q.id === 'gla-14'), 0, l); F.write(f, A.levels, A.chapters); }
}
