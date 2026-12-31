global.window = globalThis;
const path = require('path'), root = path.join(__dirname, '../../..');
const F = require(root + '/tools/levels-file.js');
for (const f of ['game', 'replay']) require(root + '/src/js/' + f + '.js');
const p = root + '/src/levels/levels.js', d = F.read(p), l = d.levels.find((q) => q.id === 'kar-71');
const old = JSON.parse(JSON.stringify(l));
l.map[4] = '/*..→mRRcRRRRG2f./';
l.map[5] = l.map[5].slice(0, 5) + '.' + l.map[5].slice(6);
l.solution = 'URURRUcLr~60D*';
const S = { U: 'up', D: 'down', L: 'left', R: 'right' };
function search(lv, ban) {
  const calm = (s) => { for (let i = 0; i < 80; i++) { Game.resolve(s); Game.tick(s, 0.05); } s.history = []; return s; };
  const key = (s) => JSON.stringify([s.tiles, s.objects, s.items, s.hero.x, s.hero.y, s.hero.dir, s.hero.sticks, s.sticks, s.placed]);
  const a = calm(Game.createState(lv)), seen = new Set([key(a)]);
  let line = [[a, '']], n = 0;
  while (line.length) {
    const next = [];
    for (const [s, w] of line) for (const m of ['U', 'D', 'L', 'R', 'c', '!']) {
      const t = structuredClone(s);
      if (S[m]) Game.tryMove(t, S[m]); else if (m === 'c') Game.place(t); else Game.act(t);
      calm(t); n++;
      if (t.lost || ban(t)) continue;
      if (Game.isWon(t)) return w + m;
      const k = key(t); if (seen.has(k)) continue; seen.add(k); next.push([t, w + m]);
    }
    line = next;
  }
  return 'нет решения, состояний ' + seen.size;
}
const ride = (s) => s.objects.some((o) => o.ride);
if (process.argv[2] !== 'v-igru') console.log('было, без вагонетки:', search(old, ride));
if (process.argv[2] !== 'v-igru') console.log('стало, без вагонетки:', search(l, ride));
if (process.argv[2] !== 'v-igru') console.log('стало, с вагонеткой:', search(l, () => false));
const ok = Replay.run(l, l.solution).won; console.log('прохождение', ok);
if (process.argv[2] === 'v-igru' && ok) F.write(p, d.levels, d.chapters);
