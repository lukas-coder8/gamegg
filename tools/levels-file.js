const fs = require('fs');
const vm = require('vm');

const SECTIONS = ['tutorial', 'main', 'bonus'];
const FORMAT = 6;
const sectionOf = (lv) => (SECTIONS.includes(lv.section) ? lv.section : 'main');

function normalize(lv) {
  const o = {};
  if (lv.id) o.id = String(lv.id);
  o.name = lv.name;
  o.chapter = lv.chapter;
  if (lv.section === 'tutorial' || lv.section === 'bonus') o.section = lv.section;
  if (lv.sandbox) o.sandbox = true;
  if (lv.trash) o.trash = true;
  if (Array.isArray(lv.goals) && lv.goals.length && !(lv.goals.length === 1 && lv.goals[0] === 'rescue')) o.goals = lv.goals.map(String);
  if (typeof lv.need === 'number' && lv.need >= 0) o.need = lv.need;
  if (Array.isArray(lv.quests)) o.quests = lv.quests;
  if (lv.look) o.look = String(lv.look);
  if (lv.fog) o.fog = true;
  if (typeof lv.hint === 'string' && lv.hint.trim()) o.hint = lv.hint.trim();
  if (lv.status === 'verified' && typeof lv.solution === 'string' && lv.solution) o.status = 'verified';
  if (typeof lv.solution === 'string' && lv.solution) o.solution = lv.solution;
  if (Array.isArray(lv.ground) && lv.ground.length) o.ground = lv.ground.map(String);
  if (Array.isArray(lv.top) && lv.top.length) o.top = lv.top.map(String);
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
    if (typeof c.skip === 'string' && c.skip) o.skip = c.skip;
    if (c.soon) o.soon = true;
    if (Array.isArray(c.waves) && c.waves.length) o.waves = c.waves.map(Number);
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
    if (k === 'map' || k === 'ground' || k === 'top') continue;
    lines.push(`${pad}${join ? q(k) : k}: ${q(o[k])}`);
  }
  if (o.ground) lines.push(grid('ground'));
  if (o.top) lines.push(grid('top'));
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
    if (c.skip) line += `, skip: ${q(c.skip)}`;
    if (c.soon) line += `, soon: true`;
    if (c.waves) line += `, waves: ${q(c.waves)}`;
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

function fillIds(drafts, levels, chapters) {
  const prefixOf = (name) => (chapters.find((c) => c.name === name) || {}).prefix || 'lv';
  let filled = 0;
  for (const lv of drafts) {
    if (!lv || lv.id) continue;
    const start = prefixOf(lv.chapter) + '-';
    let max = 0;
    for (const x of [...levels, ...drafts]) {
      if (!x || !x.id || !String(x.id).startsWith(start)) continue;
      const n = Number(String(x.id).slice(start.length));
      if (Number.isInteger(n)) max = Math.max(max, n);
    }
    lv.id = start + String(max + 1).padStart(2, '0');
    filled++;
  }
  return filled;
}

function changes(old, cur) {
  const chKey = (c) => c.prefix || c.name;
  const renamed = new Map();
  for (const c of old.chapters) {
    const now = cur.chapters.find((x) => chKey(x) === chKey(c));
    if (now && now.name !== c.name) renamed.set(c.name, now.name);
  }
  const moved = (list) => list.map((lv) => (renamed.has(lv.chapter) ? { ...lv, chapter: renamed.get(lv.chapter) } : lv));
  const key = (lv) => JSON.stringify(normalize({ ...lv, id: '' }));
  const diff = (a, b) => {
    const left = a.slice();
    const changed = [];
    for (const lv of b) {
      let i = left.findIndex((x) => x.id && x.id === lv.id);
      if (i < 0) i = left.findIndex((x) => !x.id && x.name === lv.name && x.chapter === lv.chapter);
      const was = i < 0 ? null : left.splice(i, 1)[0];
      if (!was || key(was) !== key(lv)) changed.push(lv);
    }
    return { changed, gone: left };
  };
  const oldLevels = moved(old.levels);
  const lv = diff(oldLevels, cur.levels);
  const dr = diff(moved(old.drafts), cur.drafts);
  const names = lv.changed.map((x) => x.name);
  for (const x of lv.gone) names.push('удалён ' + x.name);
  const same = (x) => (y) => (x.id && x.id === y.id) || x.name === y.name;
  for (const x of dr.changed) if (![...lv.changed, ...lv.gone].some((y) => x.id && x.id === y.id)) names.push('черновик ' + x.name);
  for (const x of dr.gone) if (!lv.changed.some(same(x))) names.push('удалён черновик ' + x.name);

  const touched = new Set(lv.changed.map((x) => x.id));
  const stay = new Set(cur.levels.map((x) => x.id).filter((id) => !touched.has(id)));
  const order = (list) => cur.chapters.map((c) => list.filter((x) => x.chapter === c.name && stay.has(x.id)).map((x) => x.id).join()).join('|');
  if (order(oldLevels) !== order(cur.levels)) names.push('порядок уровней');

  const added = cur.chapters.filter((c) => !old.chapters.some((x) => chKey(x) === chKey(c)));
  for (const c of added) names.push('глава ' + c.name);
  if (JSON.stringify(old.chapters) !== JSON.stringify(cur.chapters.filter((c) => !added.includes(c)))) names.push('главы');
  return names;
}

function write(file, levels, chapters) {
  fs.writeFileSync(file, format(levels, chapters), 'utf8');
}

module.exports = { FORMAT, fillIds, changes, parse, read, format, formatDrafts, write, normalize, sortLevels, sectionOf, SECTIONS };
