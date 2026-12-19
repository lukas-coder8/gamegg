const fs = require('fs');
const vm = require('vm');

function parse(text) {
  const box = { window: {} };
  vm.runInNewContext(text, box);
  return { levels: box.window.LEVELS || [], chapters: (box.window.CHAPTERS || []).map((c) => ({ name: c.name })) };
}

function read(file) {
  return parse(fs.readFileSync(file, 'utf8'));
}

function format(levels, chapters) {
  const q = JSON.stringify;
  const names = chapters.map((c) => c.name);
  const sorted = [];
  const ch = chapters.map((c) => {
    const from = sorted.length;
    for (const lv of levels) if (lv.chapter === c.name) sorted.push(lv);
    return `  { name: ${q(c.name)}, from: ${from} },`;
  });
  for (const lv of levels) if (!names.includes(lv.chapter)) sorted.push(lv);
  const lvs = sorted.map(
    (lv) =>
      `  {\n    name: ${q(lv.name)},\n    chapter: ${q(lv.chapter)},\n    map: [\n` +
      lv.map.map((r) => `      ${q(r)},`).join('\n') +
      `\n    ],\n  },`
  );
  return `window.CHAPTERS = [\n${ch.join('\n')}\n];\n\nwindow.LEVELS = [\n${lvs.join('\n')}\n];\n`;
}

function write(file, levels, chapters) {
  fs.writeFileSync(file, format(levels, chapters), 'utf8');
}

module.exports = { parse, read, format, write };
