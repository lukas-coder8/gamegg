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
  let won = false;

  // ---------- Уровни ----------

  function clampLevel(i) {
    return Math.max(0, Math.min(LEVELS.length - 1, i));
  }

  function loadLevel(i) {
    levelIndex = clampLevel(i);
    localStorage.setItem(SAVE_KEY, String(levelIndex));
    state = Game.createState(LEVELS[levelIndex]);
    won = false;
    queued = null;
    renderer.snap(state);
    hideOverlay();
    updateHud();
  }

  function updateHud() {
    $('levelTitle').textContent = `Уровень ${levelIndex + 1}. ${state.name}`;
    $('moves').textContent = state.moves;
    $('friends').textContent = `${state.friendsFreed} / ${state.friendsTotal}`;
  }

  // ---------- Сообщения ----------

  function showOverlay(title, text, buttonText, onClick) {
    $('overlayTitle').textContent = title;
    $('overlayText').textContent = text;
    $('overlayBtn').textContent = buttonText;
    $('overlayBtn').onclick = onClick;
    $('overlay').hidden = false;
  }

  function hideOverlay() {
    $('overlay').hidden = true;
  }

  function checkWin() {
    if (won || !Game.isWon(state)) return;
    won = true;
    const last = levelIndex === LEVELS.length - 1;
    showOverlay(
      'Ура!',
      `Все друзья на свободе! Ходов: ${state.moves}.`,
      last ? 'Сначала' : 'Дальше',
      () => loadLevel(last ? 0 : levelIndex + 1)
    );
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
      case 'KeyZ':
      case 'Backspace':
        doUndo();
        break;
      case 'KeyR':
        loadLevel(levelIndex);
        break;
      case 'PageUp':
        loadLevel(levelIndex - 1);
        break;
      case 'PageDown':
        loadLevel(levelIndex + 1);
        break;
      case 'Enter':
      case 'Space':
        if (!$('overlay').hidden) $('overlayBtn').click();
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
      won = false;
      hideOverlay();
      renderer.snap(state);
      updateHud();
    }
  }

  $('btnUndo').onclick = doUndo;
  $('btnRestart').onclick = () => loadLevel(levelIndex);
  $('btnPrev').onclick = () => loadLevel(levelIndex - 1);
  $('btnNext').onclick = () => loadLevel(levelIndex + 1);
  // Кнопки не должны забирать фокус клавиатуры (пробел нажимал бы их снова).
  for (const b of document.querySelectorAll('button')) {
    b.addEventListener('mousedown', (e) => e.preventDefault());
  }

  // ---------- Масштаб под окно ----------

  function fit() {
    const k = Math.min(window.innerWidth / STAGE_W, window.innerHeight / STAGE_H);
    stage.style.transform = `translate(-50%, -50%) scale(${k})`;
    renderer.setScale(k);
  }
  window.addEventListener('resize', fit);

  // ---------- Игровой цикл ----------

  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;

    if (!won && renderer.isIdle(state)) {
      const dir = queued || held[held.length - 1];
      queued = null;
      if (dir) {
        const res = Game.tryMove(state, dir);
        if (res.moved) updateHud();
      }
    }

    renderer.update(state, dt);
    renderer.draw(state);
    if (renderer.isIdle(state)) checkWin();
    requestAnimationFrame(frame);
  }

  loadLevel(levelIndex);
  fit();
  requestAnimationFrame(frame);
})();
