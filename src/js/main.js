// Точка входа: игровой цикл, управление, панель и переход между уровнями.
(function () {
  const STAGE_W = 960;
  const STAGE_H = 720;
  const SAVE_KEY = 'gamegg.level';

  const $ = (id) => document.getElementById(id);
  const stage = $('stage');
  const renderer = new Renderer($('board'));

  let levelIndex = clampLevel(Number(localStorage.getItem(SAVE_KEY)) || 0);
  let state = null;
  let finished = false; // уровень пройден или проигран — ходить нельзя
  let endTimer = 0; // пауза перед сообщением, чтобы досмотреть взрыв

  // ---------- Уровни ----------

  function clampLevel(i) {
    return Math.max(0, Math.min(LEVELS.length - 1, i));
  }

  function loadLevel(i) {
    levelIndex = clampLevel(i);
    localStorage.setItem(SAVE_KEY, String(levelIndex));
    state = Game.createState(LEVELS[levelIndex]);
    finished = false;
    endTimer = 0;
    queued = null;
    renderer.snap(state);
    hideOverlay();
    updateHud();
  }

  function updateHud() {
    $('levelTitle').textContent = `Уровень ${levelIndex + 1}. ${state.name}`;
    $('moves').textContent = state.moves;
    $('friends').textContent = `${state.friendsFreed} / ${state.friendsTotal}`;
    $('btnSound').textContent = Sfx.isMuted() ? 'Звук: выкл' : 'Звук: вкл';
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
    if (!won && !state.lost) return;
    // Ждём, пока закончатся взрывы и прыжки, и ещё чуть-чуть.
    if (renderer.isBusy() || Game.hasLitDynamite(state)) return;
    endTimer += dt;
    if (endTimer < 0.4) return;

    finished = true;
    if (state.lost) {
      Sfx.lose();
      showOverlay('Бабах!', 'Фитиль попал под взрыв. Отбегай подальше от динамита!', [
        ['Отменить ход', doUndo],
        ['Заново', () => loadLevel(levelIndex)],
      ]);
    } else {
      Sfx.win();
      const last = levelIndex === LEVELS.length - 1;
      showOverlay('Ура!', `Все друзья на свободе! Ходов: ${state.moves}.`, [
        [last ? 'Сначала' : 'Дальше', () => loadLevel(last ? 0 : levelIndex + 1)],
      ]);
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
      case 'Enter':
        e.preventDefault();
        if (!$('overlay').hidden) $('overlayBtn').click();
        else if (e.code === 'Space') queued = 'light';
        break;
      case 'KeyE':
        queued = 'light';
        break;
      case 'KeyZ':
      case 'Backspace':
        doUndo();
        break;
      case 'KeyR':
        loadLevel(levelIndex);
        break;
      case 'KeyM':
        toggleSound();
        break;
      case 'PageUp':
        loadLevel(levelIndex - 1);
        break;
      case 'PageDown':
        loadLevel(levelIndex + 1);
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

  // Одно действие героя: шаг или поджог.
  function act(action) {
    if (action === 'light') {
      if (Game.light(state)) {
        Sfx.light();
        updateHud();
      }
      return;
    }
    const res = Game.tryMove(state, action);
    if (res.moved) {
      if (res.pushed) Sfx.push();
      else Sfx.step();
      updateHud();
    }
  }

  $('btnUndo').onclick = doUndo;
  $('btnRestart').onclick = () => loadLevel(levelIndex);
  $('btnPrev').onclick = () => loadLevel(levelIndex - 1);
  $('btnNext').onclick = () => loadLevel(levelIndex + 1);
  $('btnSound').onclick = toggleSound;
  // Кнопки не должны забирать фокус клавиатуры (пробел нажимал бы их снова).
  for (const b of document.querySelectorAll('button')) {
    b.addEventListener('mousedown', (e) => e.preventDefault());
  }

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
    requestAnimationFrame(frame);
  }

  loadLevel(levelIndex);
  fit();
  requestAnimationFrame(frame);
})();
