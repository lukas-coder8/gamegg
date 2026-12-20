self.window = self;
importScripts('game.js', 'replay.js', 'solver.js');

self.onmessage = (e) => {
  const { def, chapters } = e.data;
  self.CHAPTERS = chapters || [];
  const t0 = Date.now();
  let last = 0;
  let res;
  try {
    const it = Solver.run(def, Solver.APP_LIMITS(def));
    for (;;) {
      const r = it.next();
      if (r.done) { res = r.value; break; }
      const now = Date.now();
      if (now - last > 200) {
        last = now;
        self.postMessage({ type: 'progress', states: r.value, ms: now - t0 });
      }
    }
  } catch (err) {
    res = { ok: false, reason: 'ошибка: ' + err.message, errors: [] };
  }
  const ms = Date.now() - t0;
  if (res.ok) {
    const rp = Replay.run(def, res.plan);
    if (!rp.won) res = { ok: false, reason: 'решение нашлось, но движок не засчитал победу', states: res.states, errors: res.errors };
    else res.difficulty = Solver.difficulty(def, res);
  }
  self.postMessage({ type: 'done', ms, res });
};
