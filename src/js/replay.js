(function () {
  const root = typeof window !== 'undefined' ? window : globalThis;
  const STEP = 0.05;
  const SETTLE = 0.3;
  const MAX_FUSE_WAIT = 3;
  const DIRS = { U: 'up', D: 'down', L: 'left', R: 'right' };
  const PRESS = '!*r';
  const LOOK = { n: 'up', s: 'down', w: 'left', e: 'right' };
  const TILT = { '^': 'up', v: 'down', '<': 'left', '>': 'right' };

  function parse(plan) {
    const tokens = [];
    const text = String(plan || '');
    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      if (/\s/.test(ch)) continue;
      if (ch === '~') {
        const m = /^~(\d+)/.exec(text.slice(i));
        if (!m || !tokens.length) return { ok: false, error: `лишний «~» в позиции ${i + 1}` };
        const last = tokens[tokens.length - 1];
        last.wait = (last.wait || 0) + Number(m[1]);
        i += m[0].length - 1;
        continue;
      }
      if (!DIRS[ch] && !PRESS.includes(ch) && ch !== 'c' && ch !== 'f' && ch !== 'q' && !TILT[ch] && !LOOK[ch]) return { ok: false, error: `неизвестный символ «${ch}» в позиции ${i + 1}` };
      tokens.push({ c: ch, wait: null });
    }
    return { ok: true, tokens };
  }

  function format(tokens) {
    return tokens.map((t) => t.c + (t.wait != null ? '~' + t.wait : '')).join('');
  }

  function tickFor(G, s, units) {
    for (let k = 0; k < units; k++) {
      G.tick(s, STEP);
      G.resolve(s);
    }
  }

  function apply(G, s, t) {
    if (t.c === '!') {
      G.use(s);
    } else if (t.c === '*') {
      G.remote(s);
    } else if (t.c === 'r') {
      G.lever(s);
    } else if (t.c === 'q') {
      G.whistle(s);
    } else if (LOOK[t.c]) {
      G.look(s, LOOK[t.c]);
    } else if (TILT[t.c]) {
      G.tilt(s, TILT[t.c]);
    } else if (t.c === 'f') {
      G.gift(s);
    } else if (t.c === 'c') {
      G.place(s);
      return;
    } else {
      G.tryMove(s, DIRS[t.c]);
    }
  }

  function run(def, plan) {
    const G = root.Game;
    const parsed = typeof plan === 'string' ? parse(plan) : { ok: true, tokens: plan };
    if (!parsed.ok) return { won: false, lost: false, error: parsed.error };
    let s;
    try {
      s = G.createState(def);
    } catch (e) {
      return { won: false, lost: false, error: 'не удалось создать уровень: ' + e.message };
    }
    G.resolve(s);
    let used = 0;
    for (const t of parsed.tokens) {
      if (s.lost) break;
      if (s.objects.some((o) => o.type === 'cat')) G.resolve(s);
      apply(G, s, t);
      used++;
      if (PRESS.includes(t.c)) {
        if (t.wait == null) for (let w = 0; w < MAX_FUSE_WAIT && G.hasLitDynamite(s); w += STEP) G.tick(s, STEP);
      }
      G.resolve(s);
      if (t.wait != null) tickFor(G, s, t.wait);
      else for (let w = 0; w < SETTLE; w += STEP) G.tick(s, STEP);
    }
    for (let w = 0; w < 2; w += STEP) G.tick(s, STEP);
    return { won: G.isWon(s), lost: s.lost, lostBy: s.lostBy, freed: s.friendsFreed, total: s.friendsTotal, moves: parsed.tokens.length, used };
  }

  function Recorder() {
    this.reset();
  }

  Recorder.prototype.reset = function () {
    this.tokens = [];
    this.clock = 0;
    this.lastAt = 0;
    this.lit = false;
  };

  Recorder.prototype.advance = function (dt) {
    this.clock += dt;
  };

  Recorder.prototype.add = function (c, lit) {
    const last = this.tokens[this.tokens.length - 1];
    if (last && this.lit) last.wait = (last.wait || 0) + Math.max(0, Math.round((this.clock - this.lastAt) / STEP));
    this.tokens.push({ c, wait: null });
    this.lastAt = this.clock;
    this.lit = !!lit;
  };

  Recorder.prototype.undo = function (lit) {
    this.tokens.pop();
    this.lastAt = this.clock;
    this.lit = !!lit;
  };

  Recorder.prototype.toString = function () {
    return format(this.tokens);
  };

  Recorder.prototype.count = function () {
    return this.tokens.length;
  };

  root.Replay = { parse, format, run, Recorder, STEP };
})();
