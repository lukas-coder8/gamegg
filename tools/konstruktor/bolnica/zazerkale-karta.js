const W = 27, H = 19;
const g = Array.from({ length: H }, () => Array(W).fill('w'));
const right = `
.wY.$.*wwY.*
...wF*ww*F..
.a..........
.........w..
.w..wwww....
....wY*w.w..
.wF.wwww.F..
............
..........c.
.....b......
............
wwUwwwww....
...w...Tw.w.
...w....w.F.
...Д.d..w...
..Шw....w.w.
.$*w...Aw..$`.trim().split('\n');
right.forEach((r, y) => [...r].forEach((c, x) => { g[y + 1][x + 14] = c; }));
for (let y = 1; y < 18; y++) for (let x = 14; x < 26; x++) { const c = g[y][x]; g[18 - y][26 - x] = 'wUДШF'.includes(c) ? c : '.YA*'.includes(c) ? c : '.'; }
const put = (s) => s.trim().split(/\s+/).forEach((q) => { const [c, x, y] = q.split(','); g[+y][+x] = c; });
put('И,15,3 Л,19,10 Л,24,9 Л,23,9 .,24,9 Ш,25,9 П,26,3 Э,23,18 @,14,15 Б,15,11 Б,22,5 Б,18,11');
put('И,11,15 Л,10,9 Л,6,8 Ш,1,9 П,0,15 Э,3,0 ф,12,3 c,11,4 P,12,5 d,7,2');
module.exports = { g, W, H, map: g.map((r) => r.join('')) };
if (require.main === module) console.log(module.exports.map.join('\n'));
