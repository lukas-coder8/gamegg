// Проверка уровней на проходимость: npm run check (или node tools/check-levels.js 3 — только уровень 3).
// Проверяет уровни из levels.js, с ключом --drafts — черновики (src/levels/chernoviki.json).
// Большие уровни нового вида перебор может не осилить — тогда пишет «не досчитал».
// Старые уровни (с '#'): перебор толчков шашек и ящиков.
// Уровни нового вида: перебор шагов настоящим движком игры (вода, брёвна, сук, ящики,
// плиты, стрелки) с подсказкой «далеко ли шашки от решёток».
// Ищем, как пройти уровень одним нажатием на ТНТ; решение потом проигрывается движком (game.js).
const path = require('path');
process.on('exit', () => require('./proverka-dokov.js'));
const fs = require('fs');
global.window = global;
const root = path.join(__dirname, '..');
require(path.join(root, 'src/js/game.js'));
require(path.join(root, 'src/js/replay.js'));
const rawArgs = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const fileArg = rawArgs.find((a) => !/^\d+$/.test(a));
const args = [rawArgs.find((a) => /^\d+$/.test(a)), fileArg];
const onlySolutions = process.argv.includes('--solutions');
const withDrafts = process.argv.includes('--drafts') || onlySolutions;
// Можно указать свой файл уровней: node tools/check-levels.js 3 мой-файл.js
require(path.resolve(args[1] || path.join(root, 'src/levels/levels.js')));
if (!args[1]) {
  const load = (f) => {
    try {
      return JSON.parse(fs.readFileSync(path.join(root, 'src/levels', f), 'utf8'));
    } catch (e) {
      return [];
    }
  };
  if (withDrafts) for (const lv of load('chernoviki.json')) LEVELS.push({ ...lv, from: 'черновик' });
}
const only = args[0] ? Number(args[0]) - 1 : null;

const Solver = require(path.join(root, 'src/js/solver.js'));
const solve = (def) => Solver.solve(def);

const replay = (def, plan) => Replay.run(def, plan);

// Короткий вывод: проходится или нет, за сколько толчков, и само решение
// (U/D/L/R — шаги вверх/вниз/влево/вправо, ! — пробел у ящика ТНТ).
let failed = 0;
if (onlySolutions) {
  let ok = 0;
  let none = 0;
  LEVELS.forEach((def) => {
    const tag = `${def.name}${def.id ? ' [' + def.id + ']' : ''}${def.from ? ' (' + def.from + ')' : ''}`;
    if (!def.solution) {
      none++;
      console.log(`- ${tag}: нет записи`);
      return;
    }
    const r = Replay.run(def, def.solution);
    if (r.won) {
      ok++;
      console.log(`✓ ${tag}`);
    } else {
      failed++;
      const why = r.error || (r.lost ? 'герой проиграл' + (r.lostBy ? ' (' + r.lostBy + ')' : '') : 'победы нет');
      console.log(`✗ ${tag}: запись не ведёт к победе — ${why}`);
    }
  });
  console.log(`\nПроходимы: ${ok}, сломались: ${failed}, без записи: ${none}`);
  process.exit(failed ? 1 : 0);
}
LEVELS.forEach((def, i) => {
  if (only != null && i !== only) return;
  const goals = Array.isArray(def.goals) && def.goals.length ? def.goals : ['rescue'];
  if (def.sandbox || !goals.includes('rescue') || goals.some((g) => g !== 'rescue')) {
    console.log(`- ${i + 1}. ${def.name}: пропущен (${def.sandbox ? 'песочница, ' : ''}цели: ${goals.join(', ')})`);
    return;
  }
  const t0 = Date.now();
  const r = solve(def);
  const sec = ((Date.now() - t0) / 1000).toFixed(1);
  const warn = (r.errors.length ? `  [!] ${r.errors.join(', ')}` : '') + (def.from ? `  (${def.from})` : '');
  if (!r.ok) {
    failed++;
    console.log(`✗ ${i + 1}. ${def.name}: ${r.reason} (${sec} с)${warn}`);
    return;
  }
  const rp = replay(def, r.plan);
  if (!rp.won) failed++;
  console.log(
    `${rp.won ? '✓' : '✗'} ${i + 1}. ${def.name}: ${r.pushes} ${Game.isClassic(def.map, def.top) ? 'толчков' : 'ходов'}, ${r.moves} шагов (${sec} с)` +
      (rp.won ? '' : ' — движок не засчитал победу!') + warn
  );
  console.log(`     решение: ${r.plan}`);
});
process.exit(failed ? 1 : 0);
