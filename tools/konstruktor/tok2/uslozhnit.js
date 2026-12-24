const T = require('./obshee.js'), { rnd } = require('./labirint.js'), fs = require('fs'); const [src, idx, seed, sec, out] = process.argv.slice(2); const R = rnd(+seed), t0 = Date.now();
let z = JSON.parse(fs.readFileSync(src))[+idx], g = z.map.map((r) => [...r]), W1 = z.map[1].indexOf('C') - 1; const wire2 = process.argv[7] === '2';
if (wire2) { for (let y = 1; y < g.length - 1; y++) if (g[y][W1 + 3] !== undefined && g[y][W1 + 2] === '.') g[y][W1 + 2] = '('; let put = false; while (!put) { const y = 1 + Math.floor(R() * (g.length - 3)), x = 1 + Math.floor(R() * W1); if (g[y][x] === '.') { g[y][x] = ')'; put = true; } } }
const ev = (q) => { const r = T.cpp({ map: q.map((r) => r.join('')) }, { cap: 350000, sec: 15 }); return /^OK/.test(r.head) ? { ln: +r.head.match(/lines=(\d+)/)[1], pu: +r.head.match(/pushes=(\d+)/)[1], plan: r.plan } : null; };
let cur = ev(g) || { ln: 0, pu: 0 }, n = 0, best = null; const T0 = 0.6;
while (Date.now() - t0 < sec * 1000) { n++; const q = g.map((r) => r.slice()); for (let k = 0; k < 1 + (R() < 0.4); k++) { const a = 1 + Math.floor(R() * W1), b = 1 + Math.floor(R() * (g.length - 2)), c = 1 + Math.floor(R() * W1), d = 1 + Math.floor(R() * (g.length - 2)); [q[b][a], q[d][c]] = [q[d][c], q[b][a]]; }
  const v = ev(q); if (!v) continue; const dl = v.ln - cur.ln; if (dl >= 0 || R() < Math.exp(dl / T0)) { g = q; cur = v; if (!best || v.ln > best.ln || (v.ln === best.ln && v.pu > best.pu)) { best = { ...v, map: g.map((r) => r.join('')) }; fs.writeFileSync(out, JSON.stringify([best])); } } }
console.log(n, best && best.ln, best && best.pu);
