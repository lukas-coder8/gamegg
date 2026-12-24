global.window = globalThis;
const P = require('path').join(__dirname, '../../'), F = require(P + 'tools/levels-file.js'), file = P + 'src/levels/levels.js', b = F.read(file);
['game', 'replay'].forEach((f) => require(P + 'src/js/' + f + '.js')); window.LEVELS = b.levels; window.CHAPTERS = b.chapters;
const D = { U: 'up', D: 'down', L: 'left', R: 'right' }, LOOK = { n: 'up', s: 'down', w: 'left', e: 'right' }, TILT = { '^': 'up', v: 'down', '<': 'left', '>': 'right' };
for (const l of b.levels) {
  if (!/^(por|ost|vul)-/.test(l.id) || !l.sandbox) continue;
  const clean = l.map.map((r) => r.replace(/\$/g, '.')), s = Game.createState({ ...l, map: clean }), start = s.hero.x + ',' + s.hero.y, way = [], key = []; let push = 0;
  for (const c of l.solution.match(/~\d+|./g)) {
    if (c[0] === '~') { for (let i = 0; i < +c.slice(1); i++) { Game.tick(s, 0.05); Game.resolve(s); } continue; }
    const k = s.hero.x + ',' + s.hero.y;
    if (D[c]) { const n = s.objects.find((o) => o.x === s.hero.x + Game.DIRS[D[c]].x && o.y === s.hero.y + Game.DIRS[D[c]].y); if (n && push !== n.id + c) { key.push(k); push = n.id + c; } if (!n) push = 0; Game.tryMove(s, D[c]); }
    else { key.push(k); if (c === 'c') Game.place(s); else if (c === '*') Game.remote(s); else if (c === 'f') Game.gift(s); else if (c === 'q') Game.whistle(s); else if (c === 'r') Game.lever(s); else if (c === '!') Game.use(s); else if (LOOK[c]) Game.look(s, LOOK[c]); else if (TILT[c]) Game.tilt(s, TILT[c]); }
    for (let i = 0; i < 6; i++) Game.resolve(s); way.push(s.hero.x + ',' + s.hero.y);
  }
  const g = clean.map((r) => [...r]), put = [], ok = (k, d) => { const [x, y] = k.split(',').map(Number); return k !== start && g[y][x] === '.' && put.every(([a, c]) => Math.abs(a - x) + Math.abs(c - y) >= d); };
  const add = (k, d) => { if (put.length < 8 && ok(k, d)) { const [x, y] = k.split(',').map(Number); g[y][x] = '$'; put.push([x, y]); } };
  key.forEach((k) => add(k, 2)); way.forEach((k) => add(k, 3));
  const n = { ...l, map: g.map((r) => r.join('')) };
  if (!Replay.run(n, l.solution).won) { console.log(l.id, 'ломается'); continue; }
  b.levels[b.levels.indexOf(l)] = n; console.log(l.id, l.name, 'монеток', put.length);
}
F.write(file, b.levels, b.chapters);
