// Точка входа: экраны (меню, выбор уровня, игра), игровой цикл и управление.
(function () {
  const STAGE_W = 960;
  const STAGE_H = 720;

  const $ = (id) => document.getElementById(id);
  const stage = $('stage');

  UI.installTextures();

  const renderer = new Renderer($('board'));
  const menu = new Menu($('menuCanvas'), $('menuButtons'), onMenuAction);
  const levelSelect = new LevelSelect((i) => startLevel(i));

  let screen = null;
  let levelIndex = 0;
  let state = Game.createState(LEVELS[0]);
  let finished = false; // уровень пройден или проигран — ходить нельзя
  let endTimer = 0; // пауза перед сообщением, чтобы досмотреть взрыв
  let menuChapterOverride = null; // для просмотра меню других глав

  // Маленький логотип на игровой панели.
  $('panelLogo').getContext('2d').drawImage(UI.logo.canvas, 0, 0, 320, 115);

  // ---------- Экраны ----------

  function showScreen(name) {
    screen = name;
    for (const s of ['menu', 'levels', 'game']) $(`${s}Screen`).hidden = s !== name;
    hideOverlay();
    held.length = 0;
    queued = null;
    if (name === 'menu') {
      const ch = menuChapterOverride ?? Progress.reachedChapter();
      menu.show(ch);
    } else {
      menu.hide();
    }
  }

  function onMenuAction(id) {
    if (id === 'play') startLevel(Progress.current());
    else if (id === 'levels') openLevels();
    else if (id === 'help') showHelp();
    else if (id === 'sound') toggleSound();
    else if (id === 'exit') window.close();
  }

  function openLevels() {
    showScreen('levels');
    levelSelect.show(Progress.chapterOf(Progress.current()));
  }

  function showHelp() {
    showOverlay(
      'Как играть',
      'Друзья заперты в клетках — освободи их всех!\n\n' +
        'Стрелки или WASD — ходить и толкать ящики и динамит.\n' +
        'Расставь динамит у клеток, потом подойди к ящику «ТНТ»\n' +
        'и толкни его ручку (или нажми пробел) — взорвутся ВСЕ шашки разом.\n' +
        'Взрыв ломает кирпич, ящики и клетки вокруг шашки. Каменные стены не ломаются.\n' +
        'Не стой рядом с динамитом — взрыв опасен и для тебя!\n\n' +
        'Z — отменить ход, R — заново, M — звук, F11 — во весь экран.',
      [['Понятно', hideOverlay]]
    );
  }

  // ---------- Уровень ----------

  function startLevel(i) {
    levelIndex = Math.max(0, Math.min(LEVELS.length - 1, i));
    state = Game.createState(LEVELS[levelIndex]);
    finished = false;
    endTimer = 0;
    renderer.snap(state);
    showScreen('game');
    updateHud();
  }

  function updateHud() {
    $('levelTitle').textContent = state.name;
    $('levelNumber').textContent = levelIndex + 1;
    $('friends').textContent = `${state.friendsFreed}/${state.friendsTotal}`;
    $('btnSound').textContent = soundLabel();
    menu.refreshSound();
  }

  function soundLabel() {
    return Sfx.isMuted() ? 'Звук: выкл' : 'Звук: вкл';
  }

  // ---------- Сообщения ----------

  // buttons: [[текст, действие], ...] — одна или две кнопки.
  function showOverlay(title, text, buttons) {
    $('overlayTitle').textContent = title;
    $('overlayText').textContent = text;
    const [b1, b2] = buttons;
    $('overlayBtn').textContent = b1[0];
    $('overlayBtn').onclick = b1[1];
    $('overlayBtn2').hidden = !b2;
    if (b2) {
      $('overlayBtn2').textContent = b2[0];
      $('overlayBtn2').onclick = b2[1];
    }
    $('overlay').hidden = false;
  }

  function hideOverlay() {
    $('overlay').hidden = true;
  }

  // Проверка конца уровня: все друзья свободны или герой попал под взрыв.
  function checkEnd(dt) {
    if (finished) return;
    const won = Game.isWon(state);
    const stuck = Game.isStuck(state);
    if (!won && !state.lost && !stuck) return;
    // Ждём, пока закончатся взрывы и прыжки, и ещё чуть-чуть.
    if (renderer.isBusy() || Game.hasLitDynamite(state)) return;
    endTimer += dt;
    if (endTimer < 0.4) return;

    finished = true;
    if (state.lost) {
      Sfx.lose();
      showOverlay('Бабах!', 'Фитиль попал под взрыв. Не стой рядом с динамитом!', [
        ['Отменить ход', doUndo],
        ['Заново', () => startLevel(levelIndex)],
      ]);
    } else if (stuck) {
      Sfx.lose();
      showOverlay('Ой!', 'Динамит кончился, а друзья ещё сидят в клетках.\nРасставь шашки по-другому.', [
        ['Отменить ход', doUndo],
        ['Заново', () => startLevel(levelIndex)],
      ]);
    } else {
      Sfx.win();
      Progress.markDone(levelIndex, state.moves);
      const last = levelIndex === LEVELS.length - 1;
      showOverlay(
        'Ура!',
        last
          ? `Все друзья на свободе!\nЭто последний уровень — новые скоро будут!`
          : `Все друзья на свободе!`,
        [last ? ['В меню', () => showScreen('menu')] : ['Дальше', () => startLevel(levelIndex + 1)]]
      );
    }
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
  let queued = null;

  window.addEventListener('keydown', (e) => {
    // Сообщение на экране: Enter/пробел — главная кнопка, Esc — закрыть справку.
    if (!$('overlay').hidden) {
      if (e.code === 'Enter' || e.code === 'Space') {
        e.preventDefault();
        if (!e.repeat) $('overlayBtn').click();
      }
      if (e.code === 'KeyZ' && screen === 'game') doUndo();
      return;
    }

    if (e.code === 'KeyM' && !e.repeat) {
      toggleSound();
      return;
    }

    if (screen === 'menu') {
      // Ctrl+1/2/3 — посмотреть меню другой главы (для проверки).
      if (e.ctrlKey && ['Digit1', 'Digit2', 'Digit3'].includes(e.code)) {
        menuChapterOverride = Number(e.code.slice(-1)) - 1;
        menu.show(menuChapterOverride);
      } else if (e.code === 'Enter' || e.code === 'Space') {
        onMenuAction('play');
      }
      return;
    }

    if (screen === 'levels') {
      if (e.code === 'Escape') showScreen('menu');
      return;
    }

    // экран игры
    const dir = KEY_DIRS[e.code];
    if (dir) {
      e.preventDefault();
      if (!held.includes(dir)) held.push(dir);
      if (!e.repeat) queued = dir;
      return;
    }
    if (e.repeat && e.code !== 'KeyZ') return;
    switch (e.code) {
      case 'Space':
      case 'KeyE':
        e.preventDefault();
        queued = 'use';
        break;
      case 'KeyZ':
      case 'Backspace':
        doUndo();
        break;
      case 'KeyR':
        startLevel(levelIndex);
        break;
      case 'Escape':
        showScreen('menu');
        break;
      case 'PageUp':
        if (Progress.isUnlocked(levelIndex - 1)) startLevel(levelIndex - 1);
        break;
      case 'PageDown':
        if (Progress.isUnlocked(levelIndex + 1)) startLevel(levelIndex + 1);
        break;
    }
  });

  window.addEventListener('keyup', (e) => {
    const dir = KEY_DIRS[e.code];
    if (!dir) return;
    const i = held.indexOf(dir);
    if (i >= 0) held.splice(i, 1);
  });

  // Если окно потеряло фокус, отпускаем все клавиши, иначе герой «залипнет».
  window.addEventListener('blur', () => {
    held.length = 0;
    queued = null;
  });

  function doUndo() {
    if (screen !== 'game') return;
    if (Game.undo(state)) {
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
    const res = action === 'use' ? { detonated: Game.use(state) } : Game.tryMove(state, action);
    if (res.detonated) {
      Sfx.detonate();
      renderer.detonated(state);
      updateHud();
      return;
    }
    if (res.moved) {
      if (res.pushed) Sfx.push();
      else Sfx.step();
      updateHud();
    }
  }

  $('btnUndo').onclick = doUndo;
  $('btnRestart').onclick = () => startLevel(levelIndex);
  $('btnLevels').onclick = openLevels;
  $('btnMenu').onclick = () => showScreen('menu');
  $('btnSound').onclick = toggleSound;
  $('btnBackToMenu').onclick = () => showScreen('menu');
  // Кнопки не должны забирать фокус клавиатуры (пробел нажимал бы их снова).
  document.addEventListener('mousedown', (e) => {
    if (e.target.closest('button')) e.preventDefault();
  });

  // ---------- Масштаб под окно ----------

  function fit() {
    const k = Math.min(window.innerWidth / STAGE_W, window.innerHeight / STAGE_H);
    stage.style.transform = `translate(-50%, -50%) scale(${k})`;
  }
  window.addEventListener('resize', fit);

  // ---------- Игровой цикл ----------

  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;

    if (screen === 'game') {
      if (!finished && !state.lost && renderer.isIdle(state)) {
        const action = queued || held[held.length - 1];
        queued = null;
        if (action) act(action);
      }

      const ev = Game.tick(state, dt);
      if (ev.explosions.length) {
        Sfx.explosion();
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
  showScreen('menu');
  requestAnimationFrame(frame);
})();
