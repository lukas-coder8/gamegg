const { solve } = require('./reshatel.js'), { T, build } = require('./zamysly.js'), fs = require('fs');
const [, , k, sec, cap] = process.argv, end = Date.now() + sec * 1000; let best = null, n = 0, ok = 0, over = 0;
for (let seed = +(process.argv[5] || 1); Date.now() < end; seed++) {
  const l = build(k, seed), r = solve(l, { cap: +cap }); n++; if (r.over) over++; if (!r.ok || !r.won) continue; ok++;
  if (r.acts < T[k].min || (best && r.acts <= best.acts) || r.acts > 60) continue;
  const bad = Object.keys(T[k].need).filter((c) => { const q = solve({ ...l, map: l.map.map((x) => x.split(c).join(c === 'Й' ? 'W' : '.')) }, { cap: +cap }); return q.ok || q.over; }); if (bad.length) continue;
  best = { ...r, seed, l }; fs.writeFileSync('/tmp/pb-' + k + (process.argv[5] || "") + ".json", JSON.stringify(best)); console.log(k, 'зерно', seed, 'действий', r.acts, 'состояний', r.states);
}
console.log(k, 'карт', n, 'решаемых', ok, 'не досчитал', over); if (best) console.log(best.l.map.join('\n'), best.plan);
