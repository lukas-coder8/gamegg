const fs = require('fs'), { L, solve, game } = require('./ruki.js'), { walk } = require('./shagi.js'), o = {};
for (const k of Object.keys(L)) { const r = k === 'ostrovki' || k === 'pepel' ? null : solve(L[k][2]); if (r) o[k] = r.pl; }
o.ostrovki = 'RRRRURUURURDDDDUUURDDDDULLLLLLLLLUURURDDULLDDRRRRRRRRURDLLLLLLLUULDLDRRRRRRRURDfLLLLLLUUUL!';
o.pepel = 'UUURDDDDUURRUUDDDRRRULLDLUUUUULURRDLDDDDDDLLLLLULURRRRRDRUUUUURULLLLULLDDRUUDRRDDDDDDRRRR!';
for (const k in o) if (!Replay.run(game(L[k][2]), o[k]).won) console.log('!!', k); fs.writeFileSync(__dirname + '/hody.json', JSON.stringify(o, null, 1));
