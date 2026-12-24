const { map } = require('./sushi.js');
const W = 28, H = 19, S = { '>': 1, '<': -1, v: W, '^': -W };
function poisk(m, max) {
  const g = m.join(''), belt = [...g].map((c) => S[c] || 0), pol = [...g].map((c) => '.@KPцU$oE'.includes(c) || !!S[c]);
  const K = g.indexOf('K'), ry = g.indexOf('ы') - 1, cveti = 12 * W + 12; for (let i = 0; i < g.length; i++) if (g[i] === 'U') pol[i] = false;
  const dd = [], cc = []; [...g].forEach((c, i) => { if (c === 'd') { dd.push(i); pol[i] = true; } if (c === 'c' || c === 'ю') { cc.push(i); pol[i] = true; } });
  const start = { it: [...dd.map((p) => [p, 1]), ...cc.map((p) => [p, 0])], on: 0, k: K >= 0 ? 1 : 0, syt: 0 };
  const edet = (s) => { if (!s.on) return s; for (let hod = 1; hod;) { hod = 0; for (let i = 0; i < s.it.length; i++) { const o = s.it[i]; if (!belt[o[0]]) continue; const n = o[0] + belt[o[0]]; if (n === cveti && !s.syt) { s.syt = 1; s.it.splice(i, 1); hod = 1; break; } if (pol[n] && !s.it.some((q) => q[0] === n)) { o[0] = n; hod = 1; } } } return s; };
  const seen = new Set(), q = [[start, g.indexOf('@'), null]]; let i = 0;
  for (; i < q.length && seen.size < max; i++) {
    const [s, h, ot] = q[i], est = new Map(s.it.map((o, j) => [o[0], j])), z = [h], vz = new Set(z), dal = []; let mn = h;
    for (const p of z) {
      if (p < mn) mn = p; if (p === ry) dal.push([edet({ ...s, it: s.it.map((o) => [...o]), on: 1 - s.on }), p]);
      for (const v of [1, -1, W, -W]) {
        const n = p + v; if (s.on && belt[p] === -v) continue; if (!pol[n]) continue;
        if (n === K) { if (!s.k) continue; const e = n + v; if (pol[e] && !est.has(e)) dal.push([{ ...s, k: 0 }, e]); continue; }
        if (est.has(n)) { const e = n + v; if (!pol[e] || e === K || est.has(e)) continue; const t = { ...s, it: s.it.map((o) => [...o]) }; t.it[est.get(n)][0] = e; dal.push([edet(t), n]); continue; }
        if (!vz.has(n)) { vz.add(n); z.push(n); }
      }
    }
    const key = s.it.map((o) => o.join()).sort().join(' ') + '|' + s.on + s.k + s.syt + '|' + mn; if (seen.has(key)) continue; seen.add(key);
    for (const [t, p] of dal) { const a = (y) => t.it.some((o) => o[1] && o[0] === y * W + 8); if (a(13) && a(15) && !t.on) return 'ОБХОД ЕСТЬ, состояний ' + seen.size; q.push([t, p, null]); }
  }
  return (i >= q.length ? 'обхода нет' : 'не досчитано') + ', состояний ' + seen.size;
}
const chist = (things) => { const m = map.map((r) => [...r.replace(/[cdюЯ]/g, '.')]); for (let y = 3; y < 18; y++) for (const x of [1, 5]) if (y < 3 || y > 12) m[y][x] = '/'; for (let y = 13; y < 18; y++) for (let x = 1; x < 6; x++) m[y][x] = '/'; for (const [x, y, c] of things) m[y][x] = c; return m; };
const st = (m) => m.map((r) => r.join('')), staraya = (g) => { g[8][7] = g[9][7] = g[10][7] = '.'; return g; }, max = +process.argv[2] || 3e6;
const dve = [[3, 7, 'd'], [3, 10, 'd']];
console.log('без сука и с открытым проходом:', poisk(st(staraya(chist(dve))), max));
console.log('две шашки:', poisk(st(chist(dve)), max));
console.log('две шашки и ящик:', poisk(st(chist([...dve, [4, 8, 'c']])), max));
