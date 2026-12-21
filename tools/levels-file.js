const fs = require('fs');
const vm = require('vm');

const SECTIONS = ['tutorial', 'main', 'bonus'];
const FORMAT = 3;
const sectionOf = (lv) => (SECTIONS.includes(lv.section) ? lv.section : 'main');

function normalize(lv) {
  const o = {};
  if (lv.id) o.id = String(lv.id);
  o.name = lv.name;
  o.chapter = lv.chapter;
  if (lv.section === 'tutorial' || lv.section === 'bonus') o.section = lv.section;
  if (lv.sandbox) o.sandbox = true;
  if (Array.isArray(lv.goals) && lv.goals.length && !(lv.goals.length === 1 && lv.goals[0] === 'rescue')) o.goals = lv.goals.map(String);
  if (typeof lv.need === 'number' && lv.need >= 0) o.need = lv.need;
  if (Array.isArray(lv.quests)) o.quests = lv.quests;
  if (lv.look) o.look = String(lv.look);
  if (lv.status === 'verified' && typeof lv.solution === 'string' && lv.solution) o.status = 'verified';
  if (typeof lv.solution === 'string' && lv.solution) o.solution = lv.solution;
  if (Array.isArray(lv.ground) && lv.ground.length) o.ground = lv.ground.map(String);
  o.map = lv.map.map(String);
  return o;
}

function parse(text) {
  const box = { window: {} };
  vm.runInNewContext(text, box);
  const chapters = (box.window.CHAPTERS || []).map((c) => {
    const o = { name: c.name };
    if (c.prefix) o.prefix = c.prefix;
    if (c.dev) o.dev = true;
    if (Number.isInteger(c.menu) && c.menu >= 0) o.menu = c.menu;
    if (typeof c.look === 'string' && c.look) o.look = c.look;
    return o;
  });
  const format = Number(box.window.LEVELS_FORMAT) || 1;
  return { levels: box.window.LEVELS || [], chapters, format };
}

function read(file) {
  return parse(fs.readFileSync(file, 'utf8'));
}

function sortLevels(levels, chapters) {
  const names = chapters.map((c) => c.name);
  const rank = (lv) => {
    const c = names.indexOf(lv.chapter);
    if (c < 0) return names.length * 10;
    return c * 10 + (chapters[c].dev ? 0 : SECTIONS.indexOf(sectionOf(lv)));
  };
  return levels
    .map((lv, i) => ({ lv, i, r: rank(lv) }))
    .sort((a, b) => a.r - b.r || a.i - b.i)
    .map((x) => x.lv);
}

function fields(lv, pad, mapIndent, mapEnd, join) {
  const q = JSON.stringify;
  const o = normalize(lv);
  const lines = [];
  const grid = (k) => `${pad}${join ? q(k) : k}: [\n` + o[k].map((r) => `${mapIndent}${q(r)}`).join(',\n') + (join ? '' : ',') + `\n${mapEnd}]`;
  for (const k of Object.keys(o)) {
    if (k === 'map' || k === 'ground') continue;
    lines.push(`${pad}${join ? q(k) : k}: ${q(o[k])}`);
  }
  if (o.ground) lines.push(grid('ground'));
  lines.push(grid('map'));
  return lines;
}

function format(levels, chapters) {
  const q = JSON.stringify;
  const sorted = sortLevels(levels, chapters);
  const names = chapters.map((c) => c.name);
  const ch = chapters.map((c, idx) => {
    const from = sorted.filter((lv) => {
      const k = names.indexOf(lv.chapter);
      return k >= 0 && k < idx;
    }).length;
    let line = `  { name: ${q(c.name)}, from: ${from}`;
    if (c.prefix) line += `, prefix: ${q(c.prefix)}`;
    if (c.dev) line += `, dev: true`;
    if (Number.isInteger(c.menu) && c.menu >= 0) line += `, menu: ${c.menu}`;
    if (c.look) line += `, look: ${q(c.look)}`;
    return line + ' },';
  });
  const lvs = sorted.map((lv) => `  {\n${fields(lv, '    ', '      ', '    ', false).join(',\n')},\n  },`);
  return `window.LEVELS_FORMAT = ${FORMAT};\n\nwindow.CHAPTERS = [\n${ch.join('\n')}\n];\n\nwindow.LEVELS = [\n${lvs.join('\n')}\n];\n`;
}

function formatDrafts(list) {
  if (!list.length) return '[]\n';
  const body = list.map((lv) => `  {\n${fields(lv, '    ', '      ', '    ', true).join(',\n')}\n  }`).join(',\n');
  return `[\n${body}\n]\n`;
}

function write(file, levels, chapters) {
  fs.writeFileSync(file, format(levels, chapters), 'utf8');
}

module.exports = { FORMAT, parse, read, format, formatDrafts, write, normalize, sortLevels, sectionOf, SECTIONS };
