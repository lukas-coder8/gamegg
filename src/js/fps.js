(function () {
  const FPS = 60;
  const STEP = 1000 / FPS;
  const native = window.requestAnimationFrame.bind(window);
  let queue = new Map();
  let running = null;
  let ids = 0;
  let next = 0;
  let waiting = false;

  function tick(now) {
    waiting = false;
    if (now < next - 2) return ask();
    next = now - next > STEP ? now + STEP : next + STEP;
    running = queue;
    queue = new Map();
    for (const [id, fn] of running) {
      running.delete(id);
      try { fn(now); } catch (e) { setTimeout(() => { throw e; }); }
    }
    running = null;
    if (queue.size) ask();
  }
  function ask() {
    if (waiting) return;
    waiting = true;
    native(tick);
  }

  window.requestAnimationFrame = (fn) => {
    queue.set(++ids, fn);
    if (!running) ask();
    return ids;
  };
  window.cancelAnimationFrame = (id) => {
    queue.delete(id);
    if (running) running.delete(id);
  };
})();
