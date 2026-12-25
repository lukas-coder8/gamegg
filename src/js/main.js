// Точка входа: экраны (меню, выбор уровня, игра, редактор), игровой цикл и управление.
(function () {
  const STAGE_W = 960;
  const STAGE_H = 720;

  const $ = (id) => document.getElementById(id);
  const stage = $('stage');

  UI.installTextures();

  const renderer = new Renderer($('board'));
  renderer.noisy = true;
  const menu = new Menu($('menuCanvas'), $('menuButtons'), onMenuAction, $('tntSecret'));
  let fromLevels = false;
  const levelSelect = new LevelSelect((i) => { fromLevels = true; startLevel(i); }, (name) => openInEditor(name), (ch) => askCode(ch), (ch) => showComic(Progress.chapterKey(ch), () => openLevels(ch)));
  const comic = new Komiks.ComicView($('comicCanvas'), $('btnComicPrev'), $('btnComicNext'));
  $('btnComicSkip').addEventListener('click', () => comic.close());
  function showComic(key, after) {
    showScreen('comic');
    $('btnComicSkip').style.display = Komiks.shots(key) > 2 ? '' : 'none';
    comic.open(key, after);
  }

  let screen = null;
  let levelIndex = 0;
  let state = Game.createState(LEVELS[0]);
  let finished = false; // уровень пройден или проигран — ходить нельзя
  let endTimer = 0; // пауза перед сообщением, чтобы досмотреть взрыв
  let menuChapterOverride = null; // для просмотра меню других глав
  let editor = null;
  const openEditor = () => editor || (editor = new Editor({ ask, play: startTest, exit: () => showScreen('menu') }));
  let testLevel = null; // «Сыграть» из редактора: уровень-проба, прогресс не пишется
  let askOpen = false; // открыт вопрос редактора (Esc — «нет»)
  const rec = new Replay.Recorder();
  const DIR_LETTER = { up: 'U', down: 'D', left: 'L', right: 'R' };

  // Значки монетки и кристалла для панели — те же рисунки, что на поле.
  for (const [name, draw] of [['--iconCoin', Terrain.drawCoin], ['--iconGem', Terrain.drawGem], ['--iconRelic', Terrain.drawRelic], ['--iconFossil', Terrain.drawFossil], ['--iconNugget', Terrain.drawNugget], ['--iconStick', (g, x, y) => Terrain.drawStick(g, x, y, false, 0)]]) {
    const c = Terrain.canvas(Terrain.S, Terrain.S);
    draw(c.getContext('2d'), 0, 0);
    document.documentElement.style.setProperty(name, `url(${c.toDataURL()})`);
  }

  for (let m = 1; m <= 3; m++) {
    const c = Terrain.canvas(60, 80);
    UI.drawMedal(c.getContext('2d'), 30, 52, 24, m);
    document.documentElement.style.setProperty('--medal' + m, `url(${c.toDataURL()})`);
  }
  function showMedal(m) {
    const c = $('overlayMedal');
    c.hidden = !m;
    if (!m) return;
    const g = c.getContext('2d');
    g.clearRect(0, 0, c.width, c.height);
    UI.drawMedal(g, 45, 70, 32, m);
  }

  // Маленький логотип на игровой панели.
  $('panelLogo').getContext('2d').drawImage(UI.logo.canvas, 0, 0, 320, 115);

  // ---------- Экраны ----------

  function showScreen(name) {
    if (screen === 'game' && name !== 'game') flushTime(levelIndex);
    screen = name;
    for (const s of ['menu', 'levels', 'game', 'editor', 'players', 'hero', 'hall', 'settings', 'comic']) $(`${s}Screen`).hidden = s !== name;
    fit();
    hideOverlay();
    held.length = 0;
    queued = follow = null;
    if (name === 'menu') {
      menu.show(menuChapterOverride ?? menuScene(Progress.reachedChapter()));
    } else {
      menu.hide();
    }
    players.hold(name === 'comic');
    if (name === 'menu') updater.offer();
    if (name === 'editor') openEditor();
    if (editor) {
      if (name === 'editor') editor.show();
      else editor.hide();
    }
  }

  const players = new Players({
    show: showScreen,
    overlay: showOverlay,
    hide: hideOverlay,
    back: () => showScreen('menu'),
    changed: () => {
      menu.cache.length = 0;
      levelSelect.seen = false;
      refreshKeys();
    },
  });

  const settings = new Settings({
    show: showScreen,
    overlay: showOverlay,
    hide: hideOverlay,
    back: () => showScreen('menu'),
    changed: () => {
      refreshKeys();
      drawSnd();
    },
    brought: () => {
      menu.cache.length = 0;
      levelSelect.seen = false;
    },
  });

  const updater = new Updater({
    overlay: showOverlay,
    hide: hideOverlay,
    free: () => (screen === 'menu' || screen === 'players') && $('overlay').hidden,
  });

  function refreshKeys() {
    for (const [id, act] of [['tipPlace', 'place'], ['tipGift', 'gift'], ['tipScope', 'gift'], ['tipUse', 'use'], ['btnUndo', 'undo'], ['btnRestart', 'restart'], ['btnHint', 'hint']]) $(id).querySelector('kbd').textContent = Keys.label(act);
  }
  refreshKeys();

  function play() {
    const cur = Progress.current();
    if (cur == null) return openLevels();
    fromLevels = false;
    startLevel(cur);
  }

  function menuScene(k) {
    const real = CHAPTERS.filter((c) => !c.dev);
    for (let i = Math.min(k, real.length - 1); i >= 0; i--) {
      if (Number.isInteger(real[i].menu)) return real[i].menu;
      if (i <= 2) return i;
    }
    return 0;
  }

  function onMenuAction(id) {
    if (id === 'play') play();
    else if (id === 'levels') openLevels();
    else if (id === 'players') players.openPlayers();
    else if (id === 'hall') players.openHall();
    else if (id === 'settings') settings.open();
    else if (id === 'exit') window.close();
    else if (id === 'editor' && Progress.dev) {
      openEditor();
      if (!editor.hasChanges()) editor.newLevel();
      editor.closeLists();
      showScreen('editor');
    }
  }

  // Вопрос с двумя кнопками для редактора: «Выйти» / «Остаться» и т. п.
  function ask(title, text, yes, no) {
    return new Promise((resolve) => {
      const done = (v) => () => {
        askOpen = false;
        hideOverlay();
        resolve(v);
      };
      askOpen = true;
      showOverlay(title, text, [[yes, done(true)], [no, done(false)]]);
    });
  }

  function openLevels(chapter) {
    showScreen('levels');
    levelSelect.show(chapter != null ? chapter : levelSelect.seen ? levelSelect.chapter : Progress.lastChapter());
    levelSelect.seen = true;
  }

  // ---------- Уровень ----------

  function startLevel(i) {
    testLevel = null;
    const ch = Progress.chapterOf(i), key = Progress.chapterKey(ch);
    if (Komiks.has(key) && !Progress.comicSeen(key) && Progress.levelsOfChapter(ch)[0] === i) {
      showComic(key, () => {
        Progress.seeComic(key);
        startLevel(i);
      });
      return;
    }
    const prev = levelIndex;
    levelIndex = Math.max(0, Math.min(LEVELS.length - 1, i));
    flushTime(prev);
    if (prev !== levelIndex || (finished && Game.isWon(state))) dirty = false;
    else if (state.moves) dirty = true;
    lastKey = performance.now();
    Progress.visit(levelIndex);
    begin(Game.createState(LEVELS[levelIndex]));
  }

  let dirty = false;
  let actTime = 0;
  let lastAct = -1e9;
  function flushTime(i) {
    if (playTime > 0 && Progress.slot()) {
      Progress.addTime(i, playTime);
      if (counted()) {
        Ach.time(playTime);
        if (!Progress.isDone(i)) Ach.active(LEVELS[i].id, actTime);
      }
    }
    actTime = 0;
    playTime = 0;
  }

  const counted = () => !testLevel && !Progress.isDevChapter(Progress.chapterOf(levelIndex));
  const award = (id) => { if (counted()) Ach.give(id); };

  const IDLE = 180;
  let paused = false;
  function pause() {
    paused = true;
    held.length = 0;
    queued = follow = null;
    holdHint(false);
    showOverlay('Пауза', 'Фитиль присел отдохнуть.\nЧтобы вернуться в игру, нажми кнопку.', [['Продолжить', resume]]);
  }
  function resume() {
    paused = false;
    lastKey = performance.now();
    hideOverlay();
  }

  // «Сыграть» в редакторе: карта с поля сразу, без сохранения, по обычным правилам.
  function startTest(def) {
    let s;
    try {
      s = Game.createState(def);
    } catch (e) {
      showOverlay('Не получается', 'На поле нет ни одной свободной клетки для героя.', [['Понятно', hideOverlay]]);
      return;
    }
    testLevel = def;
    begin(s);
  }

  function begin(s) {
    state = s;
    steer(false);
    scope(false);
    undoLeft = UNDO_MAX;
    platesKey = null;
    wiresKey = null;
    eyesKey = null;
    finished = false;
    endTimer = 0;
    rec.reset();
    scoped = false;
    renderer.snap(state);
    showScreen('game');
    renderer.draw(state);
    // в пробе вместо «Уровни» и «Меню» — одна кнопка «В редактор»
    $('btnLevels').hidden = !!testLevel;
    $('btnMenu').textContent = testLevel ? 'В редактор' : 'Меню';
    $('levelLabel').textContent = testLevel ? 'Проба' : state.section === 'tutorial' ? 'Урок' : 'Уровень';
    updateHud();
  }

  function restart() {
    if (testLevel) return startTest(testLevel);
    if (!finished && state.moves >= 5) Progress.addTry(levelIndex);
    startLevel(levelIndex);
  }

  async function openInEditor(id) {
    if (!Progress.dev) return;
    openEditor();
    if (!(await editor.leaveOk())) return;
    showScreen('editor');
    await editor.editLevel(id);
  }

  function backToEditor() {
    testLevel = null;
    showScreen('editor');
  }

  function updateHud() {
    $('levelTitle').textContent = testLevel ? `Проба: ${state.name}` : state.name;
    $('levelNumber').textContent = testLevel ? '✎' : Progress.number(levelIndex);
    $('friends').textContent = `${state.friendsFreed}/${state.friendsTotal}`;
    $('friendRow').hidden = !state.friendsTotal;
    $('coinRow').hidden = !state.coinsTotal;
    $('gemRow').hidden = !state.gemsTotal;
    $('coins').textContent = `${state.coins}/${state.coinsTotal}`;
    $('gems').textContent = `${state.gems}/${state.gemsTotal}`;
    for (const t of Game.LOOT) {
      $(t + 'Row').hidden = !state.lootTotal[t];
      $(t + 's').textContent = `${state.loot[t]}/${state.lootTotal[t]}`;
    }
    const sticks = state.sticks + state.items.filter((i) => i.type === 'stick').length + state.objects.filter((o) => o.type === 'single').length;
    $('stickRow').hidden = !sticks;
    $('sticks').textContent = `${state.sticks}`;
    drawSnd();
    refreshHint();
    refreshUndo();
    refreshLight();
  }

  let tipsKey = '';
  function beltBusy() {
    if (renderer.isIdle(state)) return false;
    const { history, ...rest } = state;
    return Game.act(Object.assign(JSON.parse(JSON.stringify(rest)), { history: [] })).power === 'tri';
  }

  function refreshTips() {
    const h = state.hero;
    const lit = Game.hasLitDynamite(state);
    const key = [state.id, scoped, steering, renderer.isIdle(state), scoping, state.objects.some((o) => o.awake === true), h.x, h.y, h.dir, state.moves, state.sticks, state.lost, state.left, finished, lit].join();
    if (key === tipsKey) return;
    tipsKey = key;
    const off = state.lost || state.left || finished;
    const copy = () => {
      const { history, ...rest } = state;
      return Object.assign(JSON.parse(JSON.stringify(rest)), { history: [] });
    };
    const trial = copy();
    const put = off ? false : Game.place(trial);
    const inCart = put === true && trial.objects[trial.objects.length - 1].ride != null;
    const wheel = off ? null : steering || Game.wheelFirst(state);
    const use = off || lit || wheel ? {} : Game.act(copy());
    $('tipPlace').hidden = !put;
    $('tipPlace').lastChild.textContent = put === 'taken' ? 'забрать' : inCart ? 'в вагонетку' : 'положить';
    const spits = !off && !!Game.gift(copy()).spat;
    const bird = !off && state.objects.find((o) => o.type === 'parrot');
    const food = spits && Game.gift(copy()).flower;
    const sign = (o, icon) => ({ x: o.x, y: o.y, icon, key: Keys.label('gift') });
    renderer.cue = off || lit || !state.sandbox ? null : food ? sign(food, 'ost') : bird && !bird.awake ? sign(bird, 'por') : !scoped && !scoping && Game.hasScope(state) ? sign(h, 'tok') : null;
    $('tipGift').hidden = !spits && !bird;
    $('tipGift').lastChild.textContent = spits ? 'выплюнуть' : bird && bird.awake ? 'усадить' : 'дудка';
    $('tipScope').hidden = off || !$('tipGift').hidden || !Game.hasScope(state);
    $('tipScope').lastChild.textContent = scoping ? 'убрать трубу' : 'труба';
    $('tipUse').hidden = scoping || !wheel && !use.detonated && !use.remote && !use.lever || use.power === 'tri' && !renderer.isIdle(state);
    $('tipUse').lastChild.textContent = wheel ? (steering ? 'отпустить' : 'штурвал') : use.power ? (use.on ? 'включить' : 'выключить') : use.lever ? 'рычаг' : 'взорвать';
  }

  function hintText() {
    const def = testLevel || LEVELS[levelIndex];
    return (def && def.hint) || '';
  }

  const HOLD_TIME = 1.2;
  const RING = 2 * Math.PI * 27;
  let hintHeld = false;
  let hintK = 0;
  let playTime = 0;
  let lastKey = 0;

  const hintLit = () => !!hintText() && (testLevel ? true : Progress.hintReady(levelIndex));

  function refreshHint() {
    $('btnHint').hidden = !hintLit() && !hintK;
  }

  function holdHint(on) {
    hintHeld = on && screen === 'game' && $('overlay').hidden && !!hintText() && (hintLit() || Progress.dev);
  }

  function hintFrame(dt) {
    if (!testLevel && !finished && $('overlay').hidden) {
      if (performance.now() - lastKey > IDLE * 1000) {
        pause();
        return;
      }
      playTime += dt;
      if (performance.now() - lastAct < 30000) actTime += dt;
      if (playTime >= 10) {
        flushTime(levelIndex);
        refreshHint();
      }
    }
    const was = hintK;
    hintK = hintHeld ? hintK + dt / HOLD_TIME : Math.max(0, hintK - dt * 3);
    if (hintK >= 1) {
      hintK = 0;
      hintHeld = false;
      Sfx.lampClick();
      showOverlay('Подсказка', hintText(), [['Понятно', hideOverlay]]);
    }
    if (hintK !== was) {
      $('hintRing').style.strokeDashoffset = RING * (1 - hintK);
      refreshHint();
    }
  }

  function askCode(ch) {
    const input = $('overlayCode');
    const check = () => {
      if (Progress.trySkip(ch, input.value)) {
        hideOverlay();
        Sfx.gate();
        const real = CHAPTERS.map((c, i) => i).filter((i) => !Progress.isDevChapter(i));
        levelSelect.go(real[real.indexOf(ch) + 1]);
        return;
      }
      Sfx.bump();
      input.classList.remove('wrong');
      void input.offsetWidth;
      input.classList.add('wrong');
      input.select();
    };
    showOverlay('Кодовое слово', 'Откроет следующую главу. Сюда можно вернуться когда угодно.', [['Ввести', check], ['Назад', hideOverlay]]);
    input.value = '';
    input.classList.remove('wrong');
    input.hidden = false;
    input.focus();
  }

  const veil = () => (state.fog ? 'fogOff' : 'lightsOff');
  function refreshLight() {
    $('btnLight').hidden = !(Progress.dev && state && (state.dark || state.fog));
    if ($('btnLight').hidden) return;
    const clear = !!Renderer[veil()];
    $('btnLight').lastChild.textContent = state.fog ? `Туман: ${clear ? 'выкл' : 'вкл'}` : 'Свет';
    $('btnLight').style.filter = clear !== !!state.fog ? '' : 'brightness(0.65)';
  }
  function toggleLight() {
    if (!Progress.dev || !(state.dark || state.fog)) return;
    Renderer[veil()] = !Renderer[veil()];
    refreshLight();
  }

  function drawSnd() {
    const v = Sfx.getVolume(), on = !Sfx.isMuted() && v > 0;
    $('btnSound').classList.toggle('off', !on);
    $('btnSound').innerHTML = `<svg viewBox="0 0 28 24" width="25" height="22"><path class="b" d="M2 8.5h5.5L14 3v18l-6.5-5.5H2z"/>${on ? '<path d="M18 8.5q3 3.5 0 7M21.5 5.5q5.5 6.5 0 13"/>' : '<path class="x" d="M18.5 8l7 8M25.5 8l-7 8"/>'}</svg>${v}%`;
  }
  function volume(d) {
    Sfx.setVolume(Sfx.getVolume() + d);
    drawSnd();
    Sfx.collect();
  }

  // ---------- Сообщения ----------

  // buttons: [[текст, действие], ...] — одна или две кнопки.
  function showOverlay(title, text, buttons, medal) {
    showMedal(medal || 0);
    Podyom.stop($('overlayHero'));
    $('overlayText').hidden = false;
    $('overlayTitle').textContent = title;
    $('overlayText').textContent = text;
    const [b1, b2, b3] = buttons.filter((b) => b[1] !== doUndo || canUndo());
    $('overlayBtn3').hidden = !b3;
    if (b3) {
      $('overlayBtn3').textContent = b3[0];
      $('overlayBtn3').onclick = b3[1];
    }
    $('overlayBtn').textContent = b1[0];
    $('overlayBtn').onclick = b1[1];
    $('overlayBtn2').hidden = !b2;
    if (b2) {
      $('overlayBtn2').textContent = b2[0];
      $('overlayBtn2').onclick = b2[1];
    }
    $('overlay').hidden = false;
    const t = $('overlayTitle');
    let size = 44;
    t.style.fontSize = '44px';
    while (t.scrollWidth > t.clientWidth && size > 26) t.style.fontSize = --size + 'px';
  }

  function hideOverlay() {
    paused = false;
    $('overlay').hidden = true;
    if (!$('overlayCode').hidden) $('overlayCode').blur();
    $('overlayCode').hidden = true;
  }

  // Проверка конца уровня: все друзья свободны или герой попал под взрыв.
  function checkEnd(dt) {
    watchCords();
    if (finished) return;
    const won = Game.isWon(state);
    const stuck = Game.isStuck(state);
    const early = !won && !state.lost && state.left;
    const blocked = !won && !early && !state.lost && !stuck && Game.noMoves(state);
    if (!won && !state.lost && !stuck && !blocked && !early) return;
    // Ждём, пока закончатся взрывы и прыжки, и ещё чуть-чуть.
    if (renderer.isBusy() || Game.hasLitDynamite(state)) return;
    endTimer += dt;
    if (endTimer < 0.4) return;

    finished = true;
    if (!won && !testLevel) {
      Progress.addTry(levelIndex);
      if (counted()) Ach.failed(LEVELS[levelIndex].id);
      refreshHint();
    }
    if (state.lost) {
      if (counted()) Ach.died(state.lostBy);
      Sfx.die(state.lostBy);
      Sfx.lose();
      const why = {
        blast: 'Фитиль попал под взрыв. Не стой рядом с динамитом!',
        drown: 'Фитиль упал в омут. Плавать он не умеет!',
        shock: 'Фитиля ударило током. Волосы дыбом!',
        sand: 'Зыбучий песок затянул Фитиля. На песке нельзя стоять два хода подряд.',
        cart: 'Фитиля переехала вагонетка. Не стой на рельсах!',
        bomb: 'Шнур догорел, и бочка взорвалась! Потуши его раньше.',
        rock: 'На Фитиля упал камень с осыпи.',
        caught: 'Фитиля поймал прожектор! Прячься за стенами и ящиками.',
        guard: state.objects.some((o) => o.awake === 'touch') ? 'Фитиль налетел на сторожа и разбудил его!' : state.objects.some((o) => o.awake === 'glow') ? 'Ты светишься, и сторож проснулся!' : 'Свет попал на сторожа, и он проснулся!',
      }[state.lostBy] || 'Фитиль попал в беду.';
      showOverlay('Ещё раз!', why + `\n${Keys.label('restart')} — начать заново.`, [
        ['Отменить ход', doUndo],
        ['Заново', restart],
      ]);
    } else if (early) {
      Sfx.lose();
      showOverlay('Реликвия осталась!', 'Фитиль ушёл без реликвии.\nБез неё уровень не засчитан.', [
        ['Вернуться', doUndo],
        ['Заново', restart],
        testLevel ? ['В редактор', backToEditor] : ['Меню', () => openLevels(Progress.chapterOf(levelIndex))],
      ]);
    } else if (blocked) {
      Sfx.lose();
      showOverlay('Тупик!', 'Фитилю некуда шагнуть.\nОтмени ход или начни заново.', [
        ['Отменить ход', doUndo],
        ['Заново', restart],
      ]);
    } else if (stuck) {
      Sfx.lose();
      showOverlay('Ой!', 'Динамит кончился, а друзья ещё сидят в клетках.\nРасставь шашки по-другому.', [
        ['Отменить ход', doUndo],
        ['Заново', restart],
      ]);
    } else if (testLevel) {
      const medal = Progress.medalFor(state);
      Sfx.win();
      if (medal && Sfx.medal) Sfx.medal(medal);
      autoVerify().then((line) => {
        showWin(medal, [line], [
          ['В редактор', backToEditor],
          ['Заново', restart],
        ]);
      });
    } else {
      const medal = Progress.medalFor(state);
      Sfx.win();
      if (medal && Sfx.medal) Sfx.medal(medal);
      flushTime(levelIndex);
      const res = Progress.markDone(levelIndex, state.moves, medal, state.dream != null ? 0 : state.gems);
      if (counted()) {
        if (state.loot && state.loot.relic) Ach.give('relic');
        Ach.won(LEVELS[levelIndex].id, !dirty, state.moves);
      }
      const next = Progress.nextAfter(levelIndex);
      const last = Progress.isLastOfGame(levelIndex);
      const prize = res.key ? Progress.chapterKey(Progress.chapterOf(levelIndex)) : '';
      const toLevels = ['Уровни', () => openLevels(Progress.chapterOf(levelIndex))];
      const toMenu = ['Меню', () => showScreen('menu')];
      const again = ['Переиграть', restart];
      const gold = medal === 3;
      const buttons = next != null ? [['Дальше', () => startLevel(next)], ...(gold ? [toLevels, toMenu] : [again, toLevels])]
        : last ? [['Дальше', () => { const book = Komiks.NEXT[Progress.chapterKey(Progress.chapterOf(levelIndex))]; if (book) showComic(book, () => showScreen('menu')); else showScreen('menu'); }], ...(gold ? [toLevels] : [again, toLevels])]
        : [toLevels, ...(gold ? [toMenu] : [again, toMenu])];
      showWin(medal, [], buttons, prize);
    }
  }

  async function autoVerify() {
    const n = rec.count();
    if (!n) return '';
    const plan = rec.toString();
    const r = Replay.run(testLevel, plan);
    if (!r.won) return '\nЗапись не воспроизвелась без экрана — отметка «проходим» не поставлена. Пройди ещё раз.';
    if (editor.verifiedNow()) return '\nУже отмечен проходимым.';
    const res = await editor.markVerified(plan);
    return res.ok ? '\nОтмечен проходимым.' : '\nОтметку сохранить не удалось.';
  }

  function winText() {
    const rescue = state.goals.includes('rescue');
    const collect = state.goals.includes('collect');
    if (state.sandbox) return '⭐ Задание выполнено!';
    if (state.goals.includes('exit')) return 'Реликвия поднята наверх!';
    return rescue ? 'Все друзья на свободе!' : collect ? 'Задание выполнено!' : 'Цель выполнена!';
  }

  function treasures() {
    return [
      ['coin', 'Монетки', state.coins, state.coinsTotal],
      ['gem', 'Кристаллы', state.gems, state.gemsTotal],
      ['fossil', 'Окаменелости', state.loot.fossil, state.lootTotal.fossil],
      ['nugget', 'Самородки', state.loot.nugget, state.lootTotal.nugget],
    ].filter((t) => t[3]);
  }

  let lastGold = '';
  function goldLine() {
    const lines = [
      'Все сокровища теперь твои!',
      'И ни одно сокровище не забыто!',
      'Фитиль обшарил каждый уголок!',
      'Вот это добыча!',
      'От Фитиля ничего не спрячешь!',
      'Карманы полны сокровищ!',
      state.coinsTotal ? 'Чистая работа, ни монетки не пропало!' : 'Чистая работа, ничего не пропало!',
    ].filter((l) => l !== lastGold);
    return (lastGold = lines[Math.floor(Math.random() * lines.length)]);
  }

  const winIcons = {};
  function winIcon(kind) {
    if (winIcons[kind]) return winIcons[kind];
    const S = Terrain.S;
    const c = Terrain.canvas(S, S);
    const g = c.getContext('2d');
    ({ coin: Terrain.drawCoin, gem: Terrain.drawGem, fossil: Terrain.drawFossil, nugget: Terrain.drawNugget })[kind](g, 0, 0);
    const d = g.getImageData(0, 0, c.width, c.height).data;
    let x0 = c.width, y0 = c.height, x1 = 0, y1 = 0;
    for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) {
      if (d[(y * c.width + x) * 4 + 3] < 200) continue;
      x0 = Math.min(x0, x); x1 = Math.max(x1, x + 1);
      y0 = Math.min(y0, y); y1 = Math.max(y1, y + 1);
    }
    const w = x1 - x0, h = y1 - y0, k = 68 / Math.max(w, h);
    const o = Terrain.canvas(72, 72);
    o.getContext('2d').drawImage(c, x0, y0, w, h, 36 - (w * k) / 2, 36 - (h * k) / 2, w * k, h * k);
    return (winIcons[kind] = o.toDataURL());
  }

  function showWin(medal, notes, buttons, prize) {
    showOverlay(state.sandbox ? 'Пройдено!' : 'Победа!', '', buttons, medal);
    const box = $('overlayText');
    if (state.dream != null) {
      const n = LEVELS.filter((l) => l.chapter === LEVELS[levelIndex].chapter).length || 1, was = Math.round(state.dream * 20), level = Math.max(was + 1, Math.min(20, Math.round((state.dream + 1 / n) * 20)));
      $('overlayTitle').textContent = Podyom.HAIR[level] || 'Проснулся!';
      box.textContent = Podyom.HAIR[level] ? (level < 20 ? 'Новая причёска готова!' : 'Вся шерсть на месте!') : Podyom.text(level);
      for (const n of notes) if (n) box.textContent += '\n' + n.trim();
      Podyom.play($('overlayHero'), level, was);
      return;
    }
    const add = (parent, cls, text) => {
      const el = document.createElement('div');
      el.className = cls;
      if (text) el.textContent = text;
      parent.appendChild(el);
      return el;
    };
    const list = treasures();
    const all = list.every((t) => t[2] >= t[3]);
    add(box, 'winHead', winText());
    if (list.length && all) {
      add(box, 'winAll', goldLine());
    } else if (list.length) {
      const grid = add(box, 'winList');
      for (const [kind, name, got, total] of list) {
        add(grid, 'winIcon').style.backgroundImage = `url(${winIcon(kind)})`;
        add(grid, 'name', name);
        add(grid, 'num', `${got} из ${total}`);
        add(grid, 'mark ' + (got >= total ? 'yes' : 'no'), got >= total ? '✔' : '✘');
      }
    }
    const gift = prize && Podarki.get(prize);
    if (gift) {
      const row = add(box, 'winGift');
      add(row, 'pic').style.backgroundImage = Podarki.icon(prize, true);
      const t = add(row, 'tx');
      add(t, 'nm', `${gift.name}!`);
      add(t, 'from', gift.from);
    }
    for (const n of notes) if (n) add(box, 'winNote', n.trim());
  }

  // ---------- Управление ----------

  const KEY_DIRS = {
    ArrowUp: 'up', KeyW: 'up',
    ArrowDown: 'down', KeyS: 'down',
    ArrowLeft: 'left', KeyA: 'left',
    ArrowRight: 'right', KeyD: 'right',
  };
  // Зажатые направления: последнее нажатое — главное.
  const held = [];
  // Последнее нажатие запоминается, чтобы короткий тап или нажатие
  // во время анимации шага не потерялись.
  let queued = null, follow = null;
  const queue = (a) => { if (queued === 'gift' && a !== 'gift') follow = a; else { queued = a; follow = null; } };

  window.addEventListener('keydown', (e) => {
    const code = Keys.codeOf(e);
    const key = Keys.gameCode(code);
    if (paused) {
      e.preventDefault();
      if (code === 'Enter' && !e.repeat) resume();
      return;
    }
    lastKey = performance.now();
    // Сообщение на экране: Enter/пробел — главная кнопка, Esc — закрыть справку.
    if (updater.busy) {
      e.preventDefault();
      return;
    }
    if (!$('overlay').hidden) {
      if (!$('overlayCode').hidden && code !== 'Enter' && code !== 'Escape') return;
      if (code === 'Escape' && !$('overlayCode').hidden) hideOverlay();
      if (code === 'Enter' || code === 'Space') {
        e.preventDefault();
        if (!e.repeat) $('overlayBtn').click();
      }
      if (code === 'Escape' && askOpen) $('overlayBtn2').click();
      if (key === 'KeyZ' && screen === 'game') doUndo();
      if (key === 'KeyR' && !e.repeat && screen === 'game' && finished && !Game.isWon(state)) restart();
      return;
    }

    if (screen === 'comic') {
      comic.onKey(e, code);
      return;
    }
    if (screen === 'settings') {
      settings.onKey(e, code);
      return;
    }
    if (['players', 'hero', 'hall'].includes(screen)) {
      players.onKey(e, code, screen);
      return;
    }

    // в полях ввода (название уровня, размер) клавиши — для текста
    if (e.target && ['INPUT', 'SELECT', 'TEXTAREA'].includes(e.target.tagName)) return;

    if (screen === 'editor') {
      editor.onKey(e, code);
      return;
    }

    if (key === 'KeyM' && !e.repeat) {
      toggleSound();
      return;
    }

    if (screen === 'menu') {
      if (e.ctrlKey && /^Digit[1-9]$/.test(code) && Number(code.slice(-1)) <= Menu.SCENES.length) {
        menuChapterOverride = Math.min(Menu.SCENES.length - 1, Number(code.slice(-1)) - 1 + (e.shiftKey ? 9 : 0));
        menu.show(menuChapterOverride);
      } else if (code === 'Enter' || code === 'Space') {
        onMenuAction('play');
      }
      return;
    }

    if (screen === 'levels') {
      if (code === 'Escape') showScreen('menu');
      return;
    }

    // экран игры
    const dir = KEY_DIRS[key];
    if (dir) {
      e.preventDefault();
      if (!held.includes(dir)) held.push(dir);
      if (!e.repeat) queue(dir);
      return;
    }
    if (e.repeat && key !== 'KeyZ') return;
    if (key !== code || key === 'Tab') e.preventDefault();
    switch (key) {
      case 'Space':
      case 'KeyE':
        e.preventDefault();
        queue('use');
        break;
      case 'KeyH':
        holdHint(true);
        break;
      case 'KeyL':
        toggleLight();
        break;
      case 'Digit1':
      case 'Digit2':
      case 'Digit3':
        if (Progress.dev) Renderer.torchMode = Number(code.slice(-1)) - 1;
        break;
      case 'KeyC':
        queue('place');
        break;
      case 'KeyF':
        queue('gift');
        break;
      case 'KeyZ':
      case 'Backspace':
        doUndo();
        break;
      case 'KeyR':
        restart();
        break;
      case 'Escape':
        if (scoping) scope(false);
        else if (steering) { if (!renderer.tiltBusy(state)) steer(false); }
        else if (testLevel) backToEditor();
        else openLevels(Progress.chapterOf(levelIndex));
        break;
      case 'PageUp':
        if (!testLevel && Progress.isUnlocked(levelIndex - 1)) startLevel(levelIndex - 1);
        break;
      case 'PageDown':
        if (!testLevel && Progress.isUnlocked(levelIndex + 1)) startLevel(levelIndex + 1);
        break;
    }
  });

  for (const t of ['mousemove', 'mousedown', 'wheel']) window.addEventListener(t, () => { if (!paused) lastKey = performance.now(); }, { passive: true });

  window.addEventListener('keyup', (e) => {
    const code = Keys.gameCode(Keys.codeOf(e));
    if (code === 'KeyH') holdHint(false);
    const dir = KEY_DIRS[code];
    if (!dir) return;
    const i = held.indexOf(dir);
    if (i >= 0) held.splice(i, 1);
  });

  // Если окно потеряло фокус, отпускаем все клавиши, иначе герой «залипнет».
  window.addEventListener('blur', () => {
    held.length = 0;
    queued = follow = null;
    holdHint(false);
  });

  const UNDO_MAX = 20;
  let undoLeft = UNDO_MAX;

  const canUndo = () => state.history.length > 0 && (Progress.dev || undoLeft > 0);

  function refreshUndo() {
    $('btnUndo').classList.toggle('off', !canUndo());
  }

  function doUndo() {
    if (screen !== 'game') return;
    if (!canUndo()) {
      Sfx.bump();
      return;
    }
    const steps = Game.undo(state);
    renderer.view = null;
    if (steering && !Game.wheelNear(state)) steer(false);
    if (steps) {
      held.length = 0;
      queued = follow = null;
      dirty = true;
      undoLeft = Math.max(0, undoLeft - 1);
      for (let i = 0; i < steps; i++) rec.undo(Game.hasLitDynamite(state));
      platesKey = null;
      wiresKey = null;
      eyesKey = null;
      finished = false;
      endTimer = 0;
      hideOverlay();
      renderer.snap(state);
      updateHud();
    }
  }

  function toggleSound() {
    Sfx.toggleMute();
    updateHud();
  }

  // Одно действие героя: шаг или нажатие на подрывной ящик.
  function act(action) {
    lastAct = performance.now();
    const litBefore = state.lamps.filter((l) => !l.big && l.left > 0).length;
    const glowBefore = state.glow;
    const saved = state.history[state.history.length - 1];
    doAct(action);
    if (state.history.length && state.history[state.history.length - 1] !== saved && undoLeft < UNDO_MAX) {
      undoLeft++;
      refreshUndo();
    }
    if (glowBefore === 1 && !state.glow && !state.lost) Sfx.lampOut();
    if (state.lamps.filter((l) => !l.big && l.left > 0).length < litBefore) Sfx.lampOut();
  }

  function onLever(res, letter) {
    if (res.jammed) {
      renderer.leverPulled(res.jammed);
      if (res.busy) renderer.craneBusy(res.busy);
      Sfx.bump();
      return true;
    }
    if (res.lever) {
      rec.add(letter, Game.hasLitDynamite(state));
      if (res.power && letter === 'r') award('switch');
      if (res.power) Sfx.knife(res.on);
      else Sfx.lampClick();
      if (res.power && state.tiles.some((r) => r.some((t) => Game.DOOR_COLOR[t] === res.power))) Sfx.gate();
      if (res.crane) {
        Sfx.crane();
        renderer.craned(res.crane);
        if (res.crane.load) award('crane');
      } else if (!res.lamp && !res.power) { Sfx.cart(); award('cart'); }
      renderer.leverPulled(res.lever);
      ramSound(res.ev);
      renderer.spawn(res.ev);
      updateHud();
      return true;
    }
    return false;
  }

  const LOOK_LETTER = { up: 'n', down: 's', left: 'w', right: 'e' };
  let scoping = false;
  let scoped = false;
  function scope(on) {
    scoping = on;
    if (on) scoped = true;
    renderer.scoping = on;
    renderer.view = null;
    tipsKey = '';
  }

  function doLook(dir) {
    const seen = Object.keys(state.seen || {}).length;
    const res = Game.look(state, dir);
    if (!res) return;
    if (state.fog && Object.keys(state.seen).length > seen) award('fog');
    if (res.mate) award('mate');
    renderer.looked(dir, res);
    Sfx.look();
    onLever(res, LOOK_LETTER[dir]);
  }

  const TILT_LETTER = { up: '^', down: 'v', left: '<', right: '>' };
  let steering = false;
  function steer(on) {
    steering = on;
    renderer.steering = on;
    tipsKey = '';
  }

  function doTilt(dir) {
    const res = Game.tilt(state, dir);
    if (!res || res.idle) {
      if (res) renderer.tilted(dir, []);
      Sfx.bump();
      return;
    }
    rec.add(TILT_LETTER[dir], Game.hasLitDynamite(state));
    Sfx.wheel();
    renderer.tilted(dir, res.slid);
    award('tilt');
    moveEvents(res);
    updateHud();
  }

  function doAct(action) {
    if (scoping) {
      if (Game.DIRS[action]) return doLook(action);
      scope(false);
      Sfx.scope();
      if (action === 'gift' || action === 'use') return;
    }
    if (steering) {
      if (Game.DIRS[action]) return doTilt(action);
      if (action === 'use') {
        steer(false);
        Sfx.click();
        return;
      }
      steer(false);
    } else if (action === 'use') {
      const at = Game.wheelFirst(state);
      if (at) {
        state.hero.dir = at.dir;
        steer(true);
        Sfx.click();
        return;
      }
    }
    if (action === 'place') {
      const done = Game.place(state);
      if (done) {
        rec.add('c', Game.hasLitDynamite(state));
        if (done === 'taken') Sfx.collect();
        else Sfx.place();
        updateHud();
      }
      return;
    }
    if (action === 'gift') {
      const got = Game.gift(state);
      if (got.spat) {
        rec.add('f', Game.hasLitDynamite(state));
        Sfx.spit();
        renderer.spat(got);
        award('spit');
        moveEvents(got);
        updateHud();
      } else if (got.full) {
        renderer.refused(got.full);
        Sfx.bump();
      } else if (state.objects.some((o) => o.type === 'parrot')) {
        const w = Game.whistle(state);
        if (!w) return;
        rec.add('q', Game.hasLitDynamite(state));
        Sfx.pipe(w.awake);
        if (w.awake) award('parrot');
        renderer.whistled(w);
        updateHud();
      } else if (Game.hasScope(state)) {
        steer(false);
        scope(true);
        Sfx.scope();
      }
      return;
    }
    const res = action === 'use' ? Game.act(state) : Game.tryMove(state, action);
    if (res.remote) {
      rec.add('*', Game.hasLitDynamite(state));
      renderer.remotePressed();
      award('stick');
      Sfx.beep();
      updateHud();
      return;
    }
    if (onLever(res, 'r')) return;
    if (res.detonated) {
      rec.add('!', Game.hasLitDynamite(state));
      Sfx.detonate();
      renderer.detonated(state);
      updateHud();
      return;
    }
    if (res.woke) {
      rec.add(DIR_LETTER[action], Game.hasLitDynamite(state));
      updateHud();
    }
    if (res.hot) {
      held.length = 0;
      renderer.hopped(Game.DIRS[state.hero.dir]);
      Sfx.hot();
      award('hot');
      return;
    }
    if (res.bump && !res.moved) {
      const d = Game.DIRS[state.hero.dir];
      if (Game.tileAt(state, state.hero.x + d.x, state.hero.y + d.y) === 'reed') Sfx.reeds();
    }
    if (res.moved) {
      rec.add(DIR_LETTER[action], Game.hasLitDynamite(state));
      if (res.pushed || res.nudged) Sfx.push();
      else Sfx.step();
      if (state.spots && state.spots.length) Sfx.spot();
      const under = Game.tileAt(state, state.hero.x, state.hero.y);
      if (under === 'lily') Sfx.lily();
      if (under === 'sand') Sfx.sand();
      if (res.lostBy === 'caught') Sfx.caught();
      moveEvents(res);
      if (res.ev) {
        if (res.ev.rolled.some((c) => c.x !== c.from.x || c.y !== c.from.y)) award('cart');
        if (res.ev.rolled.length) Sfx.cart();
        ramSound(res.ev);
        renderer.spawn(res.ev);
        if (res.ev.explosions.length) res.ev.explosions.some((x) => x.type === 'barrel') ? Sfx.barrel() : Sfx.explosion();
        if (res.ev.freed.length) Sfx.freed();
      }
      updateHud();
    }
  }

  function ramSound(ev) {
    const cart = ev.rolled && ev.rolled[0];
    const hit = (ev.rammed || [])[0];
    if (!cart || !hit) return;
    if (ev.bricks.length) award('ram');
    const far = Math.abs(hit.x - cart.from.x) + Math.abs(hit.y - cart.from.y);
    setTimeout(() => (ev.bricks.length || (ev.wrecked || []).length ? Sfx.rock() : Sfx.crack()), (far / Game.CART_SPEED) * 1000);
  }

  // Что случилось при переходе героя (сам или на стрелке): сук сломался, что-то подобрал.
  let cordsWas = null;
  function watchCords() {
    if (!state.cords.length) return;
    const was = cordsWas && cordsWas.s === state ? cordsWas.list : null;
    cordsWas = { s: state, list: state.cords };
    if (!was || was === state.cords) return;
    state.cords.forEach((c, i) => {
      if (c.boom && !was[i].boom) {
        renderer.bombed(c);
      } else if (c.out && !was[i].out) {
        award('snuff');
        renderer.snuffed(c);
        Sfx.snuff();
      } else if (c.at > was[i].at) Sfx.cord(c.path.length - c.at);
    });
  }

  function moveEvents(res) {
    if (res.flew) {
      Sfx.steam();
      award('steam');
      renderer.flew(res.flew);
    }
    for (const a of res.ate || []) renderer.eaten(a, () => Sfx.chomp());
    if ((res.ate || []).length) award('feed');
    for (const it of res.collected || []) {
      if (it.type === 'potion') {
        Sfx.gulp();
        award('potion');
      } else Sfx.collect();
      if (renderer.buried.has(it.id)) award('treasure');
      renderer.collected(it);
    }
    for (const p of res.shut || []) {
      renderer.shutT = renderer.time;
      if (Sfx.hatch) Sfx.hatch();
    }
    for (const p of res.crumbled || []) {
      Sfx.crack();
      renderer.crumbled(p);
      award('plank');
    }
    for (const p of res.snapped || []) {
      Sfx.crack();
      award('branch');
      renderer.branchSnapped(p);
    }
  }

  // Стрелки: всех, кто на них стоит, везёт на клетку дальше. Герой ходит, пока едут предметы.
  function runConveyor() {
    const res = Game.conveyor(state);
    if (res.dizzy) renderer.effects.push({ kind: 'cry', text: 'Укачало…', x: state.hero.x, y: state.hero.y, t: -0.1, life: 1.4 });
    if (!res.moved.length) return false;
    if (res.moved.includes('hero')) award('arrow');
    if (res.moved.some((o) => o !== 'hero' && o.floating)) Sfx.current();
    else Sfx.tick();
    moveEvents(res);
    updateHud();
    return true;
  }

  function runCats() {
    const list = Game.runCats(state);
    if (!list.length) return false;
    Sfx.purr();
    award('cat');
    return true;
  }

  function finishConveyor() {
    renderer.waypoint(state);
    for (let i = 0; i < 200; i++) {
      settleWater();
      if (!runConveyor() && !runCats()) break;
      renderer.waypoint(state);
    }
    settleWater();
    checkPlates();
  }

  // Плита щёлкнула (ящик встал или ушёл).
  let platesKey = null; // null — уровень только начался, щелчка не нужно
  let wiresKey = null;
  let eyesKey = null;
  function checkPlates() {
    const key = Game.plates(state).map((p) => (p.pressed ? 1 : 0)).join('');
    const wires = ['bolt', 'diamond', 'tri'].map((k) => (Game.wireOn(state, k) ? 1 : 0)).join('');
    if (wiresKey !== null && wires !== wiresKey && state.tiles.some((r) => r.some((t) => /^wire/.test(t)))) {
      if ([...wires].some((c, i) => c === '1' && wiresKey[i] === '0')) Sfx.zapOn();
      else {
        Sfx.zapOff();
        award('wire');
        if (state.objects.some((o) => ['bolt', 'diamond', 'tri'].includes(Game.DOOR_COLOR[Game.tileAt(state, o.x, o.y)]) && !Game.wireOn(state, Game.DOOR_COLOR[Game.tileAt(state, o.x, o.y)]))) award('doorstop');
      }
    }
    wiresKey = wires;
    const eyes = Game.litEyes(state).length;
    if (eyesKey !== null && eyes !== eyesKey) {
      if (eyes > eyesKey && state.objects.some((o) => o.type === 'mirror')) award('mirror');
      Sfx.lampClick();
      if (state.tiles.some((r) => r.includes('doorL'))) Sfx.gate();
    }
    eyesKey = eyes;
    if (platesKey !== null && key !== platesKey) {
      Sfx.plate();
      if (state.tiles.some((r) => r.some((t) => Game.DOOR_COLOR[t]))) {
        Sfx.gate();
        if (key.split('1').length > platesKey.split('1').length) award('plate');
      }
      if (state.lamps.some((l) => l.big)) Sfx.lampClick();
    }
    platesKey = key;
  }

  // Шашка или бревно докатились до воды: бревно — мостик, шашка — тонет.
  function settleWater() {
    const afloat = state.objects.filter((o) => renderer.travels(o.id)).map((o) => ({ ...o }));
    const ev = Game.settle(state);
    if (ev.bridges.some((p) => !p.lava && !p.plank)) award('log');
    if (ev.bridges.some((p) => p.lava)) award('ford');
    for (const p of [...ev.bridges, ...ev.sank]) {
      const o = afloat.find((q) => q.x === p.x && q.y === p.y && !state.objects.some((z) => z.id === q.id));
      if (o) renderer.ghost(o, () => landed(p));
      else landed(p);
    }
    if (ev.sank.length) updateHud();
  }

  function landed(p) {
    {
      if (p.lava) {
        renderer.debris(p.x, p.y, 8, ['#2e2422', '#ff7a2a', '#5a4740']);
        Sfx.sizzle();
        return;
      }
      if (p.sand) renderer.debris(p.x, p.y, 6, ['#ddae66', '#a87436', '#c9934a']);
      else if (p.pool) renderer.whirl(p.x, p.y, p.type);
      else renderer.splash(p.x, p.y);
      const under = Game.tileAt(state, p.x, p.y);
      if (under === 'lava') Sfx.sizzle();
      else if (p.sand) Sfx.sand();
      else Sfx.splash();
    }
  }

  $('btnUndo').onclick = doUndo;
  $('btnRestart').onclick = restart;
  $('btnLevels').onclick = () => openLevels(Progress.chapterOf(levelIndex));
  $('btnMenu').onclick = () => (testLevel ? backToEditor() : showScreen('menu'));
  $('btnExit').onclick = async () => {
    if (askOpen || Game.hasLitDynamite(state)) return;
    held.length = 0;
    queued = follow = null;
    const begun = state.moves > 0 && !finished;
    if (await ask('Выйти из игры?', begun ? 'Этот уровень начнётся заново,\nвсё остальное сохранено.' : 'Всё сохранено.', 'Выйти', 'Остаться')) {
      if (!testLevel) flushTime(levelIndex);
      window.close();
    }
  };
  $('btnSound').onclick = toggleSound;
  $('sndDown').onclick = () => volume(-10);
  $('sndUp').onclick = () => volume(10);
  $('hintRing').style.strokeDasharray = RING;
  $('hintRing').style.strokeDashoffset = RING;
  $('btnHint').onpointerdown = () => holdHint(true);
  for (const e of ['pointerup', 'pointerleave', 'pointercancel']) $('btnHint').addEventListener(e, () => holdHint(false));
  $('btnLight').onclick = toggleLight;
  $('btnBackToMenu').onclick = () => showScreen('menu');
  // Кнопки не должны забирать фокус клавиатуры (пробел нажимал бы их снова).
  document.addEventListener('mousedown', (e) => {
    if (e.target.closest('button')) e.preventDefault();
  });

  // ---------- Масштаб под окно ----------

  function fit() {
    const w = screen === 'game' ? Math.round(Math.max(STAGE_W, Math.min(1290, window.innerWidth / window.innerHeight * STAGE_H)) / 2) * 2 : STAGE_W;
    const k = Math.min(window.innerWidth / w, window.innerHeight / STAGE_H);
    stage.style.width = w + 'px';
    stage.style.setProperty('--wide', w - STAGE_W + 'px');
    renderer.resize(720 + w - STAGE_W);
    stage.style.transform = `translate(-50%, -50%) scale(${k})`;
  }
  window.addEventListener('resize', fit);
  let backAt = -1e9;
  function backdrop(now) {
    const c = $('backdrop'), src = screen === 'menu' ? $('menuCanvas') : screen === 'comic' ? $('comicCanvas') : null;
    c.hidden = !src;
    if (!src || now - backAt < 250) return;
    backAt = now;
    c.getContext('2d').drawImage(src, 0, 0, c.width, c.height);
  }

  // ---------- Игровой цикл ----------

  let last = performance.now();
  let kegRun = 0, kegAt = -1e9;
  function frame(now) {
    backdrop(now);
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;

    if (screen === 'game') {
      hintFrame(dt);
      refreshTips();
      if (renderer.isIdle(state)) {
        settleWater();
        if (!runConveyor()) runCats();
        checkPlates();
      }
      if (renderer.tiltBusy(state)) {
        queued = follow = null;
        held.length = 0;
      } else if (!finished && !state.lost && renderer.heroIdle(state) && (!Game.beltAt(state, state.hero.x, state.hero.y) || Game.heroStuck(state) || renderer.isIdle(state))) {
        const action = queued || (scoping ? null : held[held.length - 1]);
        queued = follow;
        follow = null;
        if (action) {
          if (action !== 'use' || !beltBusy()) {
            if (!renderer.isIdle(state)) finishConveyor();
            act(action);
          }
        }
      }

      const ev = Game.tick(state, dt);
      rec.advance(dt);
      if (ev.drained.length) { Sfx.drain(); award('dam'); }
      if (ev.scared) { Sfx.hiss(); award('meow'); }
      if (ev.felled) {
        Sfx.palm();
        renderer.felled(ev.felled);
        if (ev.felled.some((f) => f.len)) award('palm');
      }
      if (ev.rocks.length) { Sfx.rock(); award('rock'); }
      if (ev.clang) Sfx.clang();
      if (ev.rolled.length) { Sfx.cart(); award('cart'); }
      if (ev.explosions.length) {
        award('boom');
        const kegs = ev.explosions.filter((x) => x.type === 'barrel').length;
        if (kegs) {
          kegRun = now - kegAt < 1500 ? kegRun + kegs : kegs;
          kegAt = now;
          if (kegRun >= 2) award('barrels');
        }
        if (counted()) Ach.freed(ev.freed.length);
        if (ev.explosions.some((x) => x.type === 'barrel')) Sfx.barrel();
        else Sfx.explosion();
        renderer.spawn(ev);
        if (ev.freed.length) Sfx.freed();
        updateHud();
      }

      renderer.update(state, dt);
      renderer.draw(state);
      checkEnd(dt);
    }
    requestAnimationFrame(frame);
  }

  fit();
  // Сначала подгружаем записанные уровни и черновики, потом показываем меню.
  Loading.start();
  const boot = window.GameApp ? window.GameApp.boot().catch(() => null) : Promise.resolve(null);
  boot.then((b) => {
    if (b && b.levels && b.chapters) {
      CHAPTERS.splice(0, CHAPTERS.length, ...b.chapters);
      LEVELS.splice(0, LEVELS.length, ...b.levels);
    }
    if (!Progress.dev) {
      const later = CHAPTERS.filter((c) => c.soon).map((c) => c.name);
      CHAPTERS.splice(0, CHAPTERS.length, ...CHAPTERS.filter((c) => !c.soon));
      LEVELS.splice(0, LEVELS.length, ...LEVELS.filter((l) => !later.includes(l.chapter)));
    }
    return LevelStore.init();
  }).then(() => {
    Loading.finish(() => {
      Ach.sync();
      if (Progress.dev && Progress.slot()) showScreen('menu');
      else players.openPlayers(true);
      updater.start();
      requestAnimationFrame(frame);
    });
  });
})();
