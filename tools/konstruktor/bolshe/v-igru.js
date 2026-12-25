const fs = require('fs'), F = require('../../levels-file.js'), p = __dirname + '/../../../src/levels/levels.js', A = F.read(p);
for (const l of JSON.parse(fs.readFileSync(process.argv[2], 'utf8'))) { const id = l.id.replace(/-n$/, ''), i = A.levels.findIndex((q) => q.id === id); A.levels[i] = { ...l, id }; }
F.write(p, A.levels, A.chapters);
