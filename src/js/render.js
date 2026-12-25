// Отрисовка игрового поля, плавная анимация перемещений и эффекты:
// искры по проводам, взрывы, дым, осколки, тряска экрана, радость освобождённых.
(function () {
  const { T } = Sprites;
  const MOVE_SPEED = 4.5; // клеток в секунду — спокойный шаг, а не бег
  const GRAVITY = 14; // клеток в секунду² — для осколков
  // Большие карты уменьшаются целиком, но клетка не мельче 0,6 от обычной (около 29 px);
  // если и так не влезает — камера едет за героем.
  const MIN_SCALE = 0.53;
  const MAX_SCALE = 1.45;
  const PLAIN = { edge: 1, hedge: 1, water: 1, pwall: 1 };
  function cropOf(state) {
    if (state.classic) return { x: 0, y: 0, w: state.w, h: state.h };
    let x0 = state.w, y0 = state.h, x1 = -1, y1 = -1;
    state.tiles.forEach((row, y) => row.forEach((t, x) => {
      if (PLAIN[t]) return;
      x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
    }));
    if (x1 < 0) return { x: 0, y: 0, w: state.w, h: state.h };
    x0 = Math.max(0, x0 - 1); y0 = Math.max(0, y0 - 1); x1 = Math.min(state.w - 1, x1 + 1); y1 = Math.min(state.h - 1, y1 + 1);
    return { x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1 };
  }

  class Renderer {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.viewW = canvas.width; // 720×576 — родное разрешение поля
      this.viewH = canvas.height;
      this.sprites = Sprites.build();
      // Экранные позиции героя и объектов (в клетках, дробные во время движения).
      this.pos = new Map();
      this.effects = [];
      this.shake = 0;
      this.time = 0;
      this.walkPhase = 0;
      this.scale = 1;
      // Поле уровней нового вида рисуется целиком в отдельный холст и обновляется,
      // только когда меняются клетки (мостик, сломанная решётка).
      this.terrain = null;
      this.terrainKey = null;
      this.breaks = new Map(); // сломанные сучья: когда началась анимация
      this.doors = new Map();
      this.levers = new Map();
      this.buried = new Set();
    }

    // Мгновенно поставить всех на их места (после загрузки или отмены хода).
    resize(w) {
      if (this.canvas.width === w) return;
      this.canvas.width = w;
      this.viewW = w;
    }

    snap(state) {
      this.crop = null;
      this.around = null;
      this.pos.clear();
      this.path = new Map();
      this.adrift = [];
      this.pos.set('hero', { x: state.hero.x, y: state.hero.y });
      for (const o of state.objects) this.pos.set(o.id, { x: o.x, y: o.y });
      this.effects = [];
      this.shake = 0;
      this.terrainKey = null;
      this.breaks.clear();
      this.wireUp = null;
      this.flights = new Map();
      this.chewed = new Map();
      this.hop = null;
      this.view = null;
      this.fogK = null;
      this.falling = new Map();
      this.sinkStart = null;
      this.hold = new Map();
      this.doors = new Map();
      this.levers = new Map();
      this.buried = new Set((state.items || []).filter((i) => i.type !== 'stick' && (Game.coversItem(Game.tileAt(state, i.x, i.y)) || state.objects.some((o) => o.type !== 'cart' && o.x === i.x && o.y === i.y))).map((i) => i.id));
      this.torch = null;
      this.glowK = state.glow > 0 ? 1 : 0;
      this.introT = state.entrance && !state.moves ? this.time : null;
      this.intro = state.entrance;
      this.introHeard = 0;
    }

    introK() {
      if (this.introT == null) return 1;
      return Math.min(1, (this.time - this.introT) / 0.9);
    }

    // Герой сошёл с сука: трещит → щелчок → падает в воду.
    branchSnapped(p) {
      this.breaks.set(p.x + ',' + p.y, this.time);
    }

    // Поле нового уровня: земля, вода, изгородь, решётки — по текущим клеткам.
    terrainFor(state) {
      const hidden = (this.adrift || []).filter((h) => h.o.type === 'log' && Game.tileAt(state, h.o.x, h.o.y) === 'bridge');
      const key = state.tilesVersion + '|' + state.w + 'x' + state.h + '|' + hidden.map((h) => h.o.x + ',' + h.o.y).join(';');
      if (this.terrainKey === key && this.terrainState === state) return this.terrain;
      const S = Terrain.S;
      const c = this.terrain && this.terrain.width === state.w * S && this.terrain.height === state.h * S
        ? this.terrain
        : Terrain.canvas(state.w * S, state.h * S);
      c.getContext('2d').clearRect(0, 0, c.width, c.height);
      const skip = {};
      for (let i = 1; i <= 9; i++) skip[String(i)] = () => {}; // друзей рисуем отдельно
      const map = Game.terrainMap(state);
      for (const h of hidden) map[h.o.y] = map[h.o.y].slice(0, h.o.x) + 'W' + map[h.o.y].slice(h.o.x + 1);
      for (const p of this.pens) for (let y = p.y; y < p.y + p.h; y++) map[y] = map[y].slice(0, p.x) + '.'.repeat(p.w) + map[y].slice(p.x + p.w);
      let ground = state.ground;
      if (ground && this.pens.length) {
        ground = ground.slice();
        const at = Game.terrainMap(state);
        for (const p of this.pens) {
          const n = {};
          for (let y = p.y - 1; y <= p.y + p.h; y++) for (let x = p.x - 1; x <= p.x + p.w; x++) {
            const side = x < p.x || x >= p.x + p.w, end = y < p.y || y >= p.y + p.h;
            if (side !== end && at[y] && at[y][x] === '.') n[state.ground[y][x]] = (n[state.ground[y][x]] || 0) + 1;
          }
          const best = Object.keys(n).sort((a, b) => n[b] - n[a])[0];
          if (best) for (let y = p.y; y < p.y + p.h; y++) ground[y] = ground[y].slice(0, p.x) + best.repeat(p.w) + ground[y].slice(p.x + p.w);
        }
      }
      Terrain.render(c, map, { draw: skip, chapter: state.chapter, ground, doorsApart: true });
      this.terrain = c;
      this.terrainKey = key;
      this.terrainState = state;
      return c;
    }

    // ---------- Эффекты ----------

    // Реакция на события из Game.tick.
    spawn(ev) {
      const wait = this.rolling(ev);
      for (const b of ev.explosions) {
        this.effects.push({ kind: 'blast', x: b.x, y: b.y, shape: b.shape, t: 0, life: 0.7 });
        for (let i = 0; i < 7; i++) {
          this.effects.push({
            kind: 'smoke',
            x: b.x + (Math.random() - 0.5) * 1.6,
            y: b.y + (Math.random() - 0.5) * 1.6,
            vx: (Math.random() - 0.5) * 0.6,
            vy: -0.4 - Math.random() * 0.5,
            r: 8 + Math.random() * 10,
            t: -Math.random() * 0.15,
            life: 1.1 + Math.random() * 0.5,
          });
        }
        this.debris(b.x, b.y, 8, ['#3a2a18', '#ffcf33', '#ff7a1a']);
        this.shake = Math.max(this.shake, 0.4);
      }
      for (const d of ev.drained || []) if (Math.random() < 0.3) this.debris(d.x, d.y, 3, ['#b8e0ff', '#6ab0f0', '#ffffff']);
      for (const w of ev.walls || []) {
        this.debris(w.x, w.y, 10, ['#6e7486', '#8c93a8', '#4a4f60']);
        for (let i = 0; i < 4; i++) {
          this.effects.push({ kind: 'smoke', x: w.x + (Math.random() - 0.5), y: w.y + (Math.random() - 0.5), vx: (Math.random() - 0.5) * 0.4, vy: -0.3, r: 10 + Math.random() * 8, t: 0, life: 1.2 });
        }
        this.shake = Math.max(this.shake, 0.5);
      }
      for (const r of ev.rocks || []) {
        this.effects.push({ kind: 'rock', x: r.x, y: r.y, t: 0, life: 0.45 });
        this.debris(r.x, r.y, 8, ['#8a7a6a', '#5a4a3a', '#c8b8a0']);
        this.shake = Math.max(this.shake, 0.3);
      }
      for (const r of ev.rammed || []) {
        this.debris(r.x, r.y, 7, ['#ffe08a', '#c4a070', '#8a8e96'], wait(r.x, r.y));
      }
      for (const b of ev.bricks) this.debris(b.x, b.y, 6, b.stone ? ['#8a8e96', '#5c6068', '#b4b8c0'] : ['#c4572a', '#8e3a18', '#e08850'], wait(b.x, b.y));
      for (const b of ev.gates || []) this.debris(b.x, b.y, 8, ['#4a4c54', '#b8bcc6', '#e0b020']);
      for (const b of ev.clang || []) {
        this.debris(b.x, b.y, 12, ['#fff6c0', '#ffd23a', '#dfe8f2']);
        this.effects.push({ kind: 'cry', text: 'Дзынь!', x: b.x, y: b.y - 0.6, t: -0.15, life: 1.1 });
      }
      for (const c of ev.destroyed) this.debris(c.x, c.y, 8, c.type === 'mirror' ? ['#bfe6fa', '#ffffff', '#d8a52a'] : c.type === 'cart' ? ['#9aa0ac', '#4a4e58', '#6a6e78'] : ['#a86e34', '#6b3f15', '#7d7f84'], wait(c.x, c.y));
      for (const f of ev.freed) {
        this.debris(f.x, f.y, 6, ['#6c7079', '#b9bdc6', '#e0b020']);
        const far = Math.min(4, ...ev.explosions.map((b) => Math.abs(b.x - f.x) + Math.abs(b.y - f.y)));
        this.effects.push({ kind: 'freed', x: f.x, y: f.y, friend: f.friend, cage: { ...f }, t: -0.16 - 0.06 * far, life: 2.5 });
        for (let i = 0; i < 6; i++) {
          this.effects.push({
            kind: 'star',
            x: f.x + (Math.random() - 0.5),
            y: f.y - 0.3,
            vx: (Math.random() - 0.5) * 1.5,
            vy: -1 - Math.random(),
            t: -0.2 - Math.random() * 0.4,
            life: 1,
          });
        }
      }
    }

    rolling(ev) {
      const cart = ev.rolled && ev.rolled[0];
      if (!cart) return () => 0;
      const p = this.pos.get(cart.id) || cart.from;
      const from = { x: p.x, y: p.y };
      const wait = (x, y) => Math.max(0, Math.abs(x - from.x) + Math.abs(y - from.y) - 1) / Game.CART_SPEED;
      const ghost = (what, x, y, more) => { if (wait(x, y) > 0) this.effects.push({ kind: 'ghost', what, x, y, t: -wait(x, y), life: 0.01, ...more }); };
      for (const o of ev.destroyed) if (o.type === 'crate') ghost('crate', o.x, o.y);
      for (const b of ev.bricks) ghost(b.stone ? 'stone' : 'brick', b.x, b.y);
      for (const r of ev.rammed || []) if (!ev.bricks.some((b) => b.x === r.x && b.y === r.y)) ghost('wait', r.x, r.y);
      if (!this.hold) this.hold = new Map();
      for (const o of ev.shoved || []) this.hold.set(o.id, this.time + wait(cart.x, cart.y) + 1 / Game.CART_SPEED);
      if ((ev.wrecked || []).includes(cart)) {
        const long = (Math.abs(cart.x - from.x) + Math.abs(cart.y - from.y)) / Game.CART_SPEED;
        if (long) this.effects.push({ kind: 'ghost', what: 'cart', x: cart.x, y: cart.y, from, long, hits: cart.hits, t: -long, life: 0.01 });
      }
      return wait;
    }

    drawGhosts(g, state, ox, oy) {
      for (const e of this.effects) {
        if (e.kind !== 'ghost' || e.t >= 0) continue;
        const k = e.what === 'cart' ? 1 + e.t / e.long : 0;
        const x = e.what === 'cart' ? e.from.x + (e.x - e.from.x) * k : e.x;
        const y = e.what === 'cart' ? e.from.y + (e.y - e.from.y) * k : e.y;
        inCell36(g, ox + x * T, oy + y * T, (gg) => {
          if (e.what === 'crate') Terrain.drawCrate(gg, 0, 0);
          else if (e.what === 'cart') Terrain.drawCart(gg, 0, 0, Math.sin(this.time * 30) * 0.04, e.hits - 1);
          else if (e.what === 'brick' || e.what === 'stone') {
            if (e.what === 'brick') Terrain.drawBrick(gg, 0, 0, hash(e.x, e.y) % 9973 + 1, null, { x: e.x, y: e.y });
            else Terrain.drawStone(gg, 0, 0, hash(e.x, e.y) % 9973 + 1);
            if (Game.WALL_HP[e.what] > 1) Terrain.drawCracks(gg, 0, 0, Game.WALL_HP[e.what] - 1);
          }
        });
      }
    }

    arrived(o) {
      const p = this.pos.get(o.id);
      return !p || Math.abs(p.x - o.x) + Math.abs(p.y - o.y) < 0.04;
    }

    settled(state) {
      return { ...state, objects: state.objects.filter((o) => (o.type !== 'crate' && o.type !== 'metal') || !Game.PLATE_COLOR[Game.tileAt(state, o.x, o.y)] || this.arrived(o)) };
    }

    leverDir(state, x, y) {
      const key = x + ',' + y;
      const crane = state.cranes.find((c) => c.lever === key && c.ends.length === 2);
      if (crane) {
        const p = crane.ends[crane.side], q = crane.ends[1 - crane.side], dx = q.x - p.x, dy = q.y - p.y;
        return Math.abs(dx) >= Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up';
      }
      const plan = Game.leverPlan(state, { x, y });
      if (!plan) return this.levers.get(key) || state.leverDirs[key] || 'left';
      if (this.arrived(plan.cart) || !this.levers.has(key)) this.levers.set(key, plan.name);
      return this.levers.get(key);
    }

    leverPulled(p) {
      this.leverT = this.time;
      this.leverAt = p.x + ',' + p.y;
    }

    remotePressed() {
      this.remoteT = this.time;
    }

    // Предмет упал в воду: круги и брызги.
    whirl(x, y, type) {
      this.effects.push({ kind: 'whirl', x, y, type, t: 0, life: 1.1 });
    }

    splash(x, y) {
      this.effects.push({ kind: 'splash', x, y, t: 0, life: 0.7 });
      this.debris(x, y, 6, ['#b8e0ff', '#6ab0f0', '#ffffff']);
    }

    // Подобрал монетку или кристалл: звёздочки.
    uncovered(item) {
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        this.effects.push({ kind: 'star', x: item.x + Math.cos(a) * 0.25, y: item.y + Math.sin(a) * 0.2, vx: Math.cos(a) * 1.3, vy: Math.sin(a) * 1.1 - 0.7, t: 0, life: 0.9 });
      }
    }

    collected(item) {
      if (item.type !== 'stick' && item.type !== 'potion') this.effects.push({ kind: 'took', item, x: item.x, y: item.y, t: -0.18, life: 0.6 });
      for (let i = 0; i < 5; i++) {
        this.effects.push({
          kind: 'star',
          x: item.x + (Math.random() - 0.5) * 0.6,
          y: item.y,
          vx: (Math.random() - 0.5) * 1.5,
          vy: -1.2 - Math.random(),
          t: -0.18,
          life: 0.7,
        });
      }
    }

    drawItem(g, state, it, ox, oy) {
      const tile = Game.tileAt(state, it.x, it.y);
      const px = ox + it.x * T, py = oy + it.y * T;
      if (it.type === 'potion') return inCell36(g, px, py, (gg) => Terrain.drawPotion(gg, 0, 0, this.time));
      if (it.type === 'stick') {
        const bob = Math.sin(this.time * 3 + it.x + it.y) * 1.5;
        return inCell36(g, px, py + bob, (gg) => Terrain.drawStick(gg, 0, 0, false, 0));
      }
      if (tile === 'lily') return inCell36(g, px, py, (gg) => Terrain.drawItem(gg, it.type, 0, 0, { lily: Terrain.hash(it.x, it.y) }));
      const bob = Math.sin(this.time * 3 + it.x + it.y) * 1.5;
      const nudge = tile === 'bridge' ? Terrain.hedgeNudge((a, b) => (Game.tileAt(state, a, b) === 'hedge' ? 'H' : ''), it.x, it.y) : 0;
      inCell36(g, px, py + bob, (gg) => Terrain.drawItem(gg, it.type, nudge, 0));
    }

    // Нажали на ручку: от ящика к каждой шашке бежит искра по проводу.
    detonated(state) {
      const det = state.objects.find((o) => o.type === 'detonator' && o.pressed);
      if (!det) return;
      for (const o of state.objects) {
        if (o.type !== 'dynamite') continue;
        this.effects.push({ kind: 'zap', x: det.x, y: det.y, tx: o.x, ty: o.y, t: 0, life: 0.45 });
      }
    }

    debris(x, y, n, colors, wait = 0) {
      for (let i = 0; i < n; i++) {
        this.effects.push({
          kind: 'debris',
          x: x + (Math.random() - 0.5) * 0.6,
          y: y + (Math.random() - 0.5) * 0.6,
          vx: (Math.random() - 0.5) * 6,
          vy: -3 - Math.random() * 4,
          rot: Math.random() * 6,
          vr: (Math.random() - 0.5) * 20,
          size: 2 + Math.random() * 3,
          color: colors[i % colors.length],
          t: -wait,
          life: 0.7 + Math.random() * 0.4,
        });
      }
    }

    // Идут ли ещё эффекты — чтобы не показывать «Ура!» посреди взрыва.
    isBusy() {
      return this.effects.length > 0 || !!(this.adrift && this.adrift.length);
    }

    // ---------- Обновление ----------

    update(state, dt) {
      this.time += dt;
      const step = MOVE_SPEED * dt;
      const ghosts = this.adrift || (this.adrift = []);
      const targets = [['hero', state.hero], ...state.objects.map((o) => [o.id, o]), ...ghosts.map((h) => [h.o.id, h.o])];
      if (this.path) for (const id of [...this.path.keys()]) if (!state.objects.some((o) => o.id === id) && !ghosts.some((h) => h.o.id === id)) this.path.delete(id);
      let heroMoving = false;
      for (const [id, t] of targets) {
        let p = this.pos.get(id);
        if (!p) {
          p = { x: t.x, y: t.y };
          this.pos.set(id, p);
        }
        const q = this.path && this.path.get(id);
        if (this.hold && this.hold.has(id)) {
          if (this.time < this.hold.get(id)) continue;
          this.hold.delete(id);
        }
        let left = t.type === 'cart' || t.type === 'cat' || (this.flights.has(id) && this.flights.get(id).steam) || (this.sliding && this.sliding.has(id)) ? Game.CART_SPEED * dt : step;
        let go = t;
        while (q && q.length) {
          go = q[0];
          const d = Math.abs(go.x - p.x) + Math.abs(go.y - p.y);
          if (d > left) break;
          p.x = go.x;
          p.y = go.y;
          left -= d;
          q.shift();
          go = t;
        }
        if (q && !q.length) this.path.delete(id);
        p.x = approach(p.x, go.x, left);
        p.y = approach(p.y, go.y, left);
        if (id === 'hero' && (p.x !== t.x || p.y !== t.y)) heroMoving = true;
      }
      if (ghosts.length) {
        const done = ghosts.filter((h) => {
          const p = this.pos.get(h.o.id);
          return !(this.path && this.path.has(h.o.id)) && p.x === h.o.x && p.y === h.o.y || (state.hero.x === h.o.x && state.hero.y === h.o.y);
        });
        if (done.length) {
          this.adrift = ghosts.filter((h) => !done.includes(h));
          for (const h of done) {
            if (this.path) this.path.delete(h.o.id);
            h.arrive();
          }
        }
      }
      const face = Game.DIRS[state.hero.dir] || { x: 0, y: 1 };
      if (!this.torch) this.torch = { x: face.x, y: face.y };
      const turn = Math.min(1, dt * 14);
      this.glowK += ((state.glow > 0 ? 1 : 0) - this.glowK) * Math.min(1, dt * 7);
      this.torch.x += (face.x - this.torch.x) * turn;
      this.torch.y += (face.y - this.torch.y) * turn;
      this.walkPhase = heroMoving ? this.walkPhase + dt * 13 : 0;

      for (const e of this.effects) {
        e.t += dt;
        if (e.t < 0) continue;
        if (e.kind === 'debris') {
          e.vy += GRAVITY * dt;
          e.rot += e.vr * dt;
        }
        if (e.vx !== undefined) {
          e.x += e.vx * dt;
          e.y += e.vy * dt;
        }
      }
      this.effects = this.effects.filter((e) => e.t < e.life);
      this.shake = Math.max(0, this.shake - dt);
    }

    // Все ли стоят на своих клетках — тогда можно делать следующий ход.
    waypoint(state) {
      if (!this.path) this.path = new Map();
      for (const o of state.objects) {
        const p = this.pos.get(o.id);
        if (!p) continue;
        const q = this.path.get(o.id) || [];
        const last = q.length ? q[q.length - 1] : p;
        if (last.x === o.x && last.y === o.y) continue;
        q.push({ x: o.x, y: o.y });
        this.path.set(o.id, q);
      }
    }

    travels(id) {
      return !!(this.path && this.path.get(id) && this.path.get(id).length);
    }

    ghost(o, arrive) {
      this.adrift.push({ o: { ...o, sinking: false, floating: o.type === 'log' }, arrive });
    }

    hopped(d) {
      this.hop = { t: this.time, x: d.x, y: d.y };
      this.effects.push({ kind: 'cry', x: this.pos.get('hero').x + d.x * 0.5, y: this.pos.get('hero').y + d.y * 0.5, t: -0.2, life: 0.85 });
    }

    hopping() {
      if (this.hop && this.time - this.hop.t >= 0.6) this.hop = null;
      return this.hop;
    }

    eaten({ flower, food }, arrive) {
      this.adrift = this.adrift || [];
      this.adrift.push({ o: food, flower: flower.id, arrive: () => { this.chewed.set(flower.id, this.time); this.flights.delete(food.id); arrive(); } });
    }

    spat({ spat, flower, from, to }) {
      this.pos.set(spat.id, { x: from.x, y: from.y });
      this.flights.set(spat.id, { from, to });
      this.chewed.set(flower.id, this.time);
      this.debris(from.x + Math.sign(to.x - from.x) * 0.4, from.y + Math.sign(to.y - from.y) * 0.4, 4, ['#d8f8ff', '#a8e0f0', '#ffffff']);
    }

    craneBusy(at) {
      this.effects = this.effects.filter((e) => e.text !== 'Занято!');
      this.effects.push({ kind: 'busy', x: at.x, y: at.y, t: 0, life: 1.3 }, { kind: 'cry', text: 'Занято!', x: at.x, y: at.y - 0.6, t: 0, life: 1.3 });
    }

    refused(flower) {
      this.shaken = { id: flower.id, t: this.time };
    }

    tilted(dir, slid) {
      const d = Game.DIRS[dir];
      this.lean = { x: d.x, y: d.y, t: this.time, long: slid.length ? 0.75 : 0.3, k: slid.length ? 1 : 0.35 };
      this.spin = (this.spin || 0) + (d.x + d.y) * Math.PI / 4 * (slid.length ? 2 : 0.5);
      this.sliding = new Set(slid.map((q) => q.o.id));
      const lanes = {};
      for (const q of slid) {
        const lane = d.x ? q.o.y : q.o.x, n = lanes[lane] = (lanes[lane] || 0) + 1;
        if (n > 1) this.hold.set(q.o.id, this.time + (n - 1) * 0.11);
      }
    }

    tiltBusy(state) {
      if (!this.sliding || !this.sliding.size) return false;
      if ([...this.sliding].some((id) => { const o = state.objects.find((q) => q.id === id), p = this.pos.get(id); return this.travels(id) || (o && p && (p.x !== o.x || p.y !== o.y)); })) return true;
      this.sliding = null;
      return false;
    }

    leaning() {
      const q = this.lean;
      if (!q) return null;
      const k = (this.time - q.t) / q.long;
      if (k >= 1) { this.lean = null; return null; }
      const a = Math.sin(k * Math.PI) * q.k;
      return { x: q.x * a, y: q.y * a };
    }

    looked(dir, res) {
      this.view = { dir, t: this.time, long: res.cells.length };
      if (!res.mate || !res.lever) return;
      this.path = this.path || new Map();
      const steps = res.mate.path.slice(1);
      if (steps.length) this.path.set(res.mate.id, steps);
      this.pulls = { id: res.mate.id, t: this.time, x: res.mate.at.x };
    }

    drawView(g, px, py, state) {
      const v = this.view;
      const d = Game.DIRS[v ? v.dir : state.hero.dir];
      const age = v ? this.time - v.t : 0;
      const cx = px + T / 2, cy = py + T / 2;
      g.save();
      g.translate(cx, cy);
      g.rotate(Math.atan2(d.y, d.x));
      if (v && age < 2.4) {
        const far = Math.min(1, age / 0.35) * (v.long + 0.45) * T, a = Math.min(1, (2.4 - age) / 0.5);
        const grd = g.createLinearGradient(T * 0.6, 0, far + 1, 0);
        grd.addColorStop(0, `rgba(255,240,150,${0.6 * a})`);
        grd.addColorStop(1, `rgba(255,240,150,${0.18 * a})`);
        g.fillStyle = grd;
        g.beginPath();
        g.moveTo(T * 0.6, -5); g.lineTo(far, -T * 0.48); g.lineTo(far, T * 0.48); g.lineTo(T * 0.6, 5);
        g.closePath();
        g.fill();
        if (age > 0.35 && v.long) {
          g.save();
          g.globalAlpha = a;
          g.translate(v.long * T, 0);
          for (const [w, c] of [[7, '#1c1008'], [3.4, '#ffd23a']]) {
            g.lineWidth = w; g.strokeStyle = c; g.lineCap = 'round'; g.lineJoin = 'round';
            for (const [i, j] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { g.beginPath(); g.moveTo(i * 21, j * 10); g.lineTo(i * 21, j * 21); g.lineTo(i * 10, j * 21); g.stroke(); }
          }
          g.restore();
        }
      }
      for (const [x, w, h, c, hi] of [[8, 13, 9, '#8a5426', '#c88a4a'], [19, 12, 12, '#d8a02a', '#ffe08a'], [29, 9, 15, '#b87a1c', '#ffd23a']]) {
        g.fillStyle = '#1c1008';
        g.fillRect(x - 1.5, -h / 2 - 1.5, w + 3, h + 3);
        g.fillStyle = c;
        g.fillRect(x, -h / 2, w, h);
        g.fillStyle = hi;
        g.fillRect(x, -h / 2 + 1, w, 2.4);
      }
      g.restore();
    }

    drawFog(g, state, ox, oy, dt) {
      if (!Renderer.puff) {
        Renderer.puff = [0, 1, 2, 3].map((v) => {
          const c = document.createElement('canvas');
          c.width = c.height = T * 3.4;
          const q = c.getContext('2d'), m = T * 1.7;
          for (let i = 0; i < 7; i++) {
            const a = hash(i + 3, v * 11 + 5) % 628 / 100, d = i ? 14 + hash(i, v + 40) % 16 : 0, r = i ? 24 + hash(v + 9, i) % 16 : 44;
            const x = m + Math.cos(a) * d, y = m + Math.sin(a) * d * 0.8, col = ['190,206,219', '236,243,247', '202,216,227', '226,235,241'][(hash(i, v) >> 3) % 4];
            const grd = q.createRadialGradient(x, y, 0, x, y, r);
            grd.addColorStop(0, `rgba(${col},${i ? 0.6 : 0.95})`);
            grd.addColorStop(0.45, `rgba(${col},${i ? 0.4 : 0.8})`);
            grd.addColorStop(1, `rgba(${col},0)`);
            q.fillStyle = grd;
            q.fillRect(0, 0, c.width, c.height);
          }
          return c;
        });
      }
      const first = !this.fogK;
      const k = this.fogK || (this.fogK = {});
      const t = this.time;
      const unseen = (x, y) => x < 0 || y < 0 || x >= state.w || y >= state.h || !state.seen[x + ',' + y];
      const list = [];
      for (let y = 0; y < state.h; y++) for (let x = 0; x < state.w; x++) {
        const key = x + ',' + y, want = unseen(x, y) ? 1 : 0;
        k[key] = first ? want : want ? 1 : Math.max(0, (k[key] ?? 1) - 0.035);
        if (k[key] > 0) list.push([x, y, k[key]]);
      }
      const make = (key, w, h) => {
        const c = this[key] && this[key].width === w && this[key].height === h ? this[key] : document.createElement('canvas');
        if (c !== this[key]) { c.width = w; c.height = h; this[key] = c; }
        const q = c.getContext('2d');
        q.globalCompositeOperation = 'source-over';
        q.globalAlpha = 1;
        q.clearRect(0, 0, w, h);
        return q;
      };
      const W = state.w + 2, H = state.h + 2;
      const m = make('fogMask', W * 2, H * 2);
      m.fillStyle = '#d3dfe7';
      for (const [x, y, a] of list) { m.globalAlpha = a; m.fillRect((x + 1) * 2, (y + 1) * 2, 2, 2); }
      const q = make('fogFull', W * T, H * T);
      q.imageSmoothingEnabled = true;
      for (let i = 0; i < 2; i++) q.drawImage(this.fogMask, 0, 0, W * T, H * T);
      const spot = (x, y) => {
        const h = hash(x, y), size = T * (2.2 + (h % 9) / 8);
        return [Renderer.puff[h % 4], (x + 1.5) * T - size / 2 + ((h >> 4) % 21) - 10 + Math.sin(t * 0.45 + h % 50) * 6, (y + 1.5) * T - size / 2 + ((h >> 8) % 21) - 10 + Math.cos(t * 0.35 + h % 70) * 5, size, size, h];
      };
      for (const [x, y, a] of list) {
        const [c, px, py, sw, sh, h] = spot(x, y), edge = !unseen(x - 1, y) || !unseen(x + 1, y) || !unseen(x, y - 1) || !unseen(x, y + 1);
        q.globalCompositeOperation = edge ? 'source-over' : 'source-atop';
        q.globalAlpha = a * (edge ? 0.55 : 0.85);
        if (h % 3 || edge) q.drawImage(c, px, py, sw, sh);
      }
      g.drawImage(this.fogFull, ox - T, oy - T);
    }

    flew(list) {
      this.jets = this.jets || new Map();
      for (const f of list) {
        const was = this.flights.get(f.id);
        const more = was && was.steam && was.to.x === f.from.x && was.to.y === f.from.y;
        this.flights.set(f.id, { from: more ? was.from : f.from, to: f.to, steam: true });
        this.jets.set(f.from.x + ',' + f.from.y, this.time + 0.1);
      }
    }

    bombed(c) {
      const b = c.bomb;
      this.spawn({ ...Game.newEvents(), explosions: [{ x: b.x, y: b.y, shape: 'square' }, { x: b.x + 1, y: b.y }, { x: b.x - 1, y: b.y }, { x: b.x, y: b.y + 1 }, { x: b.x, y: b.y - 1 }] });
      this.shake = 1;
    }

    snuffed(c) {
      const p = c.path[c.at];
      for (let i = 0; i < 6; i++) this.effects.push({ kind: 'smoke', x: p.x + (Math.random() - 0.5) * 0.5, y: p.y + (Math.random() - 0.5) * 0.4, vx: (Math.random() - 0.5) * 0.4, vy: -0.6, r: 6 + Math.random() * 6, t: -i * 0.05, life: 1 });
      this.effects.push({ kind: 'cry', text: 'Пш-ш-ш…', x: p.x, y: p.y, t: -0.1, life: 1 });
    }

    drawVents(g, state, ox, oy) {
      for (let y = 0; y < state.h; y++) for (let x = 0; x < state.w; x++) {
        if (state.tiles[y][x] !== 'geyser') continue;
        const o = Game.objectAt ? Game.objectAt(state, x, y) : state.objects.find((q) => q.x === x && q.y === y);
        inCell36(g, ox + x * T, oy + y * T, (gg) => Terrain.drawVent(gg, 0, 0, this.time + x, !!o));
      }
    }

    drawJets(g, ox, oy) {
      if (this.jets) for (const [key, t] of this.jets) {
        const k = (this.time - t) / 0.9;
        if (k > 1) this.jets.delete(key);
        else if (k > 0) { const [x, y] = key.split(',').map(Number); inCell36(g, ox + x * T, oy + y * T, (gg) => Terrain.drawJet(gg, 0, 0, k)); }
      }
    }

    drawCords(g, state, ox, oy, top) {
      if (!this.sparks || this.sparks.s !== state) this.sparks = { s: state };
      state.cords.forEach((c, i) => {
        const v = this.sparks[i] == null || this.sparks[i] > c.at ? c.at : approach(this.sparks[i], c.at, MOVE_SPEED / 60);
        this.sparks[i] = v;
        inCell36(g, ox, oy, (gg) => {
          if (!top) return c.boom ? null : Terrain.drawCord(gg, c, v, state.cut);
          if (!c.boom) Terrain.drawBomb(gg, c.bomb.x * 36, c.bomb.y * 36, c.out ? 0 : c.path.length - c.at, this.time);
          if (!c.out && !c.boom) Terrain.drawSpark(gg, c, v, this.time);
        });
      });
    }

    whistled({ awake, parrots }) {
      this.piped = this.time;
      const h = this.pos.get('hero');
      ['♪', '♫'].forEach((text, i) => this.effects.push({ kind: 'cry', text, x: h.x + 0.5 + i * 0.45, y: h.y + 0.25 - i * 0.2, t: -i * 0.18, life: 0.8 }));
      if (awake) for (const p of parrots) this.effects.push({ kind: 'cry', text: 'Кар-рамба!', x: p.x, y: p.y, t: -0.5, life: 1 });
    }

    felled(list) {
      for (const f of list) {
        this.falling.set(f.x + ',' + f.y, { t: this.time, f });
        this.debris(f.x, f.y, 8, ['#5cb03a', '#3a8a2c', '#a87436']);
        if (f.len) for (let i = 1; i <= f.len; i++) this.effects.push({ kind: 'splash', x: f.x + f.dx * i, y: f.y + f.dy * i, t: -0.5, life: 0.6 });
      }
    }

    drawFallen(g, state, ox, oy) {
      for (const f of state.fallen) {
        const a = this.falling.get(f.x + ',' + f.y);
        const k = a && a.f.len ? Math.min(1, (this.time - a.t) / 0.55) : 1, e = k * k;
        const tx = f.dx * f.len * e, ty = f.dy * f.len * e - (1 - e) * 1.05 - Math.sin(e * Math.PI) * 0.25;
        inCell36(g, ox + f.x * T, oy + f.y * T, (gg) => Terrain.drawPalmDown(gg, 0, 0, tx * 36, ty * 36, k < 1));
      }
    }

    drawPalms(g, state, ox, oy) {
      for (let y = 0; y < state.h; y++) for (let x = 0; x < state.w; x++) {
        if (state.tiles[y][x] !== 'palm') continue;
        const a = this.falling.get(x + ',' + y), age = a ? this.time - a.t : 9;
        const sway = age < 0.8 ? Math.sin(age * 26) * (0.8 - age) * 0.25 : Math.sin(this.time * 1.1 + x * 2 + y) * 0.03;
        const near = [...this.pos.values()].some((p) => Math.abs(p.x - x) < 0.95 && p.y - y < -0.15 && p.y - y > -1.7);
        g.save();
        inCell36(g, ox + x * T, oy + y * T, (gg) => Terrain.drawPalm(gg, 0, 0, sway, near ? 0.55 : 1));
        g.restore();
      }
    }

    drawParrot(g, state, px, py, o, p) {
      const run = !this.arrived(o);
      if (!this.faces) this.faces = new Map();
      if (run && o.x !== p.x) this.faces.set(o.id, Math.sign(o.x - p.x));
      const hop = run ? Math.abs(Math.sin(this.time * 14)) * 4 : 0;
      inCell36(g, px, py - hop, (gg) => Terrain.drawParrot(gg, 0, 0, { d: this.faces.get(o.id) || -1, awake: o.awake, helmet: state.dark, step: run && Math.sin(this.time * 14) > 0, t: this.time }));
    }

    drawMate(g, px, py, o) {
      const run = !this.arrived(o) || this.travels(o.id);
      const p = this.pulls && this.pulls.id === o.id ? this.time - this.pulls.t : 9;
      drawShadow(g, px + T / 2, py + T - 5, 14);
      Sprites.drawFurball(g, px + T / 2, py + T - 4 - (run ? Math.abs(Math.sin(this.time * 14)) * 3 : 0), Sprites.friendOf(9), { helmet: false, armsUp: !run && p < 1.6, wave: this.time * (p < 1.6 ? 14 : 3), walk: run ? this.time * 14 : 0 });
    }

    drawCue(g, ox, oy) {
      const q = this.cue, x = ox + (q.x + 0.5) * T, y = oy + q.y * T - 20 + Math.sin(this.time * 4) * 2.5;
      g.save();
      g.translate(x, y);
      g.lineJoin = 'round';
      g.beginPath(); g.roundRect(-34, -19, 68, 36, 9); g.moveTo(-7, 16); g.lineTo(0, 25); g.lineTo(7, 16);
      g.lineWidth = 5; g.strokeStyle = '#1c1008'; g.stroke(); g.fillStyle = '#fff6dc'; g.fill();
      g.beginPath(); g.roundRect(-28, -13, 25, 25, 5); g.lineWidth = 3; g.stroke(); g.fillStyle = '#d8a45c'; g.fill();
      g.beginPath(); g.roundRect(-26, -13, 21, 20, 4); g.fillStyle = '#f6d9a4'; g.fill();
      g.fillStyle = '#1c1008'; g.font = '900 15px "Arial Black", Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(q.key, -15.5, -2);
      g.translate(1, -14); g.scale(0.22, 0.22); Podarki.draw(q.icon, g);
      g.restore();
    }

    drawSteer(g, px, py, wait) {
      const p = wait ? 0 : 3 + Math.sin(this.time * 6) * 2;
      for (const [a, dx, dy] of [[0, 1, 0], [Math.PI / 2, 0, 1], [Math.PI, -1, 0], [-Math.PI / 2, 0, -1]]) {
        g.save();
        g.translate(px + T / 2 + dx * (T * 0.86 + p), py + T / 2 + dy * (T * 0.86 + p));
        g.rotate(a);
        g.beginPath();
        [[-8, -5], [0, -5], [0, -11], [11, 0], [0, 11], [0, 5], [-8, 5]].forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
        g.closePath();
        g.lineJoin = 'round'; g.lineWidth = 4.5; g.strokeStyle = '#1c1008'; g.stroke();
        g.fillStyle = wait ? '#8a8478' : '#ffd23a'; g.fill();
        g.restore();
      }
    }

    craned({ x, y, from, to, load }) {
      if (load) this.flights.set(load.id, { from, to, crane: true });
      this.craneAt = x + ',' + y;
    }

    crumbled(p) {
      this.splash(p.x, p.y);
      this.debris(p.x, p.y, 9, ['#d8a86a', '#a87436', '#7a5024']);
    }

    drawCranes(g, state, ox, oy) {
      if (!this.hooks || this.hooks.s !== state) this.hooks = { s: state };
      for (const c of state.cranes) {
        if (c.ends.length < 2) continue;
        const to = c.ends[c.side], other = c.ends[1 - c.side], key = c.x + ',' + c.y;
        const o = state.objects.find((q) => this.flights.has(q.id) && this.flights.get(q.id).crane && q.x === to.x && q.y === to.y);
        let h = this.hooks[key] || (this.hooks[key] = { x: to.x, y: to.y });
        if (o) { const p = this.pos.get(o.id) || o; h.x = p.x; h.y = p.y; }
        else { const v = MOVE_SPEED / 60; h.x = approach(h.x, to.x, v); h.y = approach(h.y, to.y, v); }
        const all = Math.abs(to.x - other.x) + Math.abs(to.y - other.y);
        const k = 1 - (Math.abs(to.x - h.x) + Math.abs(to.y - h.y)) / all;
        const lift = craneLift(k);
        inCell36(g, ox + c.x * T, oy + c.y * T, (gg) => Terrain.drawCrane(gg, 0, 0, { x: (h.x - c.x) * 36, y: (h.y - c.y) * 36, lift: (o || k < 1 ? lift : 0) * 36, load: !!o || state.objects.some((q) => q.x === to.x && q.y === to.y), busy: k < 1 }));
      }
    }

    drawCat(g, state, px, py, o, p) {
      if (!this.faces) this.faces = new Map();
      const run = !this.arrived(o);
      const fish = state.objects.find((f) => f.fish && Math.abs(f.x - o.x) + Math.abs(f.y - o.y) === 1);
      if (run && o.x !== p.x) this.faces.set(o.id, Math.sign(o.x - p.x));
      else if (!run && fish && fish.x !== o.x) this.faces.set(o.id, fish.x - o.x);
      const jump = run ? Math.abs(Math.sin(this.time * 18)) * 5 : 0;
      inCell36(g, px, py - jump, (gg) => Terrain.drawCat(gg, 0, 0, { d: this.faces.get(o.id) || -1, run, scared: o.fear != null, happy: !run && !!fish && o.fear == null, t: this.time + o.id }));
    }

    drawFlower(g, px, py, o) {
      const waits = (this.adrift || []).some((h) => h.flower === o.id);
      const age = this.time - (this.chewed.has(o.id) ? this.chewed.get(o.id) : -9);
      const no = this.shaken && this.shaken.id === o.id ? this.time - this.shaken.t : 9;
      const fed = !!o.food && !waits;
      const gulp = age < 0.4 ? Math.sin((age / 0.4) * Math.PI) * 0.16 : 0;
      const lean = no < 0.45 ? Math.sin(no * 42) * 0.2 : Math.sin(this.time * 1.7 + o.id) * 0.05;
      inCell36(g, px, py, (gg) => Terrain.drawFlower(gg, 0, 0, { pot: o.type === 'zubastik', food: fed ? o.food : null, a: lean, squash: gulp }));
    }

    heroIdle(state) {
      if (this.hopping() || state.objects.some((o) => o.type === 'cat' && !this.arrived(o))) return false;
      if (this.introK() < 1) return false;
      const h = this.pos.get('hero');
      return !!h && h.x === state.hero.x && h.y === state.hero.y;
    }

    isIdle(state) {
      if (this.introK() < 1) return false;
      const h = this.pos.get('hero');
      if (!h || h.x !== state.hero.x || h.y !== state.hero.y) return false;
      if (this.path && this.path.size) return false;
      return state.objects.every((o) => {
        const p = this.pos.get(o.id);
        return !p || (p.x === o.x && p.y === o.y);
      });
    }

    // ---------- Отрисовка ----------

    draw(state) {
      Sprites.asleep = state.dream;
      try { this.paint(state); } finally { Sprites.asleep = null; }
    }

    paint(state) {
      Sprites.noHelmet = Terrain.chapterIndex(state.chapter) === 0;
      Terrain.setYard(Terrain.chapterIndex(state.chapter) === 4);
      this.pens = state.classic ? [] : (state.pens || []).filter((p) => p.vip || Sprites.noHelmet);
      const g = this.ctx;
      const sp = this.sprites;
      // Рисуем в родном разрешении, браузер растягивает поле под окно —
      // картинка мягкая, как у старых игр на большом экране.
      g.setTransform(1, 0, 0, 1, 0, 0);
      if (this.shake > 0) {
        const k = this.shake * 14;
        g.translate(Math.round((Math.random() - 0.5) * k), Math.round((Math.random() - 0.5) * k));
      }

      // Масштаб: уровень целиком в поле, если влезает; иначе — камера за героем.
      const crop = this.crop || (this.crop = cropOf(state));
      const lw = state.w * T;
      const lh = state.h * T;
      const k = Math.max(MIN_SCALE, Math.min(MAX_SCALE, this.viewW / (crop.w * T), this.viewH / (crop.h * T)));
      this.scale = k;
      const lean = this.leaning();
      if (lean) {
        g.translate(this.viewW / 2, this.viewH / 2);
        g.rotate(lean.x * 0.02);
        g.transform(1, 0, 0, 1 - Math.abs(lean.y) * 0.02, lean.x * 7, lean.y * 9);
        g.scale(1.03, 1.03);
        g.translate(-this.viewW / 2, -this.viewH / 2);
      }
      g.scale(k, k);
      const vw = this.viewW / k;
      const vh = this.viewH / k;
      const hp = this.pos.get('hero') || state.hero;
      const place = (view, size, at, from) =>
        (size <= view ? Math.floor((view - size) / 2) : Math.round(clamp(view / 2 - (at - from + 0.5) * T, view - size, 0))) - from * T;
      // Уровень по центру поля, вокруг — заросли (с запасом под тряску).
      const ox = place(vw, crop.w * T, hp.x, crop.x);
      const oy = place(vh, crop.h * T, hp.y, crop.y);
      this.ox = ox;
      this.oy = oy;

      const kind = Terrain.chapterIndex(state.chapter), meadow = !state.classic && kind < 5 && kind !== 2;
      if (meadow) {
        const PW = 24, PH = 16, land = state.ground ? state.ground[0][0] : '.', key = state.chapter + land, S = Terrain.S;
        if (this.around !== key) {
          this.around = key;
          this.patches = this.patches || {};
          if (!this.patches[key]) {
            const c = Terrain.canvas(PW * S, PH * S), big = Terrain.canvas((PW + 2) * S, (PH + 2) * S);
            Terrain.render(big, Array.from({ length: PH + 2 }, () => '/'.repeat(PW + 2)), { draw: {}, chapter: state.chapter, ground: Array.from({ length: PH + 2 }, () => land.repeat(PW + 2)) });
            c.getContext('2d').drawImage(big, -S, -S);
            this.patches[key] = c;
          }
        }
        const p = this.patches[key];
        for (let b = Math.floor(-oy / T / PH); b * PH * T + oy < vh; b++) for (let a = Math.floor(-ox / T / PW); a * PW * T + ox < vw; a++) {
          if (a >= 0 && b >= 0 && (a + 1) * PW <= state.w && (b + 1) * PH <= state.h) continue;
          g.drawImage(p, ox + a * PW * T, oy + b * PH * T, PW * T, PH * T);
        }
      }
      for (let y = -Math.ceil(oy / T) - 1; y * T + oy < vh + T; y++) {
        for (let x = -Math.ceil(ox / T) - 1; x * T + ox < vw + T; x++) {
          const tile = Game.tileAt(state, x, y);
          const px = ox + x * T;
          const py = oy + y * T;
          if (tile === 'void' && !state.classic && Terrain.chapterIndex(state.chapter) > 4) g.drawImage(Biomy.seaTile(hash(x, y) % 4), px, py, T, T);
          else if (tile === 'void' && meadow) continue;
          else if (tile === 'void') g.drawImage((state.classic ? sp.void : sp.voidBy[Math.min(3, Terrain.chapterIndex(state.chapter))])[hash(x, y) % 4], px, py);
          else if (!state.classic) continue; // поле нового вида рисуется целиком ниже
          else if (tile === 'stone') g.drawImage(sp.stone[hash(x, y) % 2], px, py);
          else if (tile === 'brick') g.drawImage(sp.brick, px, py);
          else g.drawImage(sp.grass[grassVariant(x, y)], px, py);
        }
      }
      if (!state.classic) {
        g.drawImage(this.terrainFor(state), ox, oy, lw, lh);
        this.drawMechanics(g, state, ox, oy);
        if (state.fallen.length) this.drawFallen(g, state, ox, oy);
        if (state.cords.length) this.drawCords(g, state, ox, oy);
        this.drawVents(g, state, ox, oy);
        const nearCell = (p, it) => Math.max(Math.abs(p.x - it.x), Math.abs(p.y - it.y)) < 0.3;
        const hidden = (it) => Game.coversItem(Game.tileAt(state, it.x, it.y)) || state.objects.some((o) => nearCell(this.pos.get(o.id) || o, it));
        for (const it of state.items) {
          if (hidden(it)) continue;
          if (this.buried.delete(it.id)) this.uncovered(it);
          this.drawItem(g, state, it, ox, oy);
        }
        for (const e of this.effects) if (e.kind === 'took' && e.t < 0) this.drawItem(g, state, e.item, ox, oy);
      }

      if (!state.classic) this.drawGhosts(g, state, ox, oy);
      const shut = (p) => Game.tileAt(state, p.gx, p.gy) === 'gate';
      for (const p of this.pens) inCell36(g, ox, oy, (gg) => {
        Terrain.bigCage(gg, p, 'back');
        if (!shut(p)) Terrain.bigCage(gg, p, 'front', true);
      });

      // Объекты и герой — сверху вниз, чтобы нижние перекрывали верхние.
      const items = [...state.objects, ...(this.adrift || []).map((h) => h.o)].map((o) => ({ o, p: this.pos.get(o.id) || o }));
      items.push({ o: { type: 'hero' }, p: this.pos.get('hero') || state.hero });
      for (const e of this.effects) {
        if (e.kind === 'freed') items.push({ o: e, p: e });
      }
      for (const p of this.pens) if (shut(p)) items.push({ o: { type: 'pen', pen: p }, p: { x: p.x, y: p.y + p.h - 0.99 } });
      const up = (i) => (this.flights && this.flights.has(i.o.type === 'hero' ? 'hero' : i.o.id) ? 1.5 : 0);
      items.sort((a, b) => (a.p.y + up(a) - b.p.y - up(b)) || ((b.o.type === 'raft') - (a.o.type === 'raft')));

      for (const { o, p } of items) {
        const cellX = Math.round(p.x), cellY = Math.round(p.y);
        const logShift = o.type !== 'hero' && o.type !== 'log' && Game.tileAt(state, cellX, cellY) === 'bridge'
          ? Terrain.hedgeNudge((a, b) => (Game.tileAt(state, a, b) === 'hedge' ? 'H' : ''), cellX, cellY) * Math.max(0, 1 - Math.abs(p.x - cellX) * 2) : 0;
        const px = Math.round(ox + p.x * T + (logShift * T) / 36);
        const rideBob = o.ride != null ? Math.round(T * 0.12 - Math.sin(this.time * 3 + o.ride) * 1.5) : 0;
        const fl = this.flights && this.flights.get(o.type === 'hero' ? 'hero' : o.id);
        let lift = 0;
        if (fl) {
          const all = Math.abs(fl.to.x - fl.from.x) + Math.abs(fl.to.y - fl.from.y);
          const k = ((p.x - fl.from.x) * Math.sign(fl.to.x - fl.from.x) + (p.y - fl.from.y) * Math.sign(fl.to.y - fl.from.y)) / all;
          if (k >= 1) this.flights.delete(o.type === 'hero' ? 'hero' : o.id);
          else if (fl.steam) lift = k > 0 ? Math.round(Math.sin(k * Math.PI) * 1.15 * T) : 0;
          else if (fl.crane) lift = Math.round(craneLift(k) * T);
          else lift = Math.round((0.35 * (1 - k) + Math.sin(k * Math.PI) * 0.8) * T);
        }
        const py = Math.round(oy + p.y * T) - rideBob - lift;
        if (o.type === 'parrot') {
          this.drawParrot(g, state, px, py, o, p);
          continue;
        }
        if (o.type === 'mate') {
          this.drawMate(g, px, py, o);
          continue;
        }
        if (o.type === 'cat') {
          this.drawCat(g, state, px, py, o, p);
          continue;
        }
        if (o.type === 'plank') {
          inCell36(g, px, py, (gg) => Terrain.drawPlank(gg, 0, 0));
          continue;
        }
        if (Game.FLOWERS[o.type]) {
          this.drawFlower(g, px, py, o);
          continue;
        }
        if (o.type === 'pen') {
          inCell36(g, ox, oy, (gg) => Terrain.bigCage(gg, o.pen, 'front'));
          continue;
        }
        if (o.kind === 'freed') {
          this.drawFreed(g, px, py, o);
          continue;
        }
        if (o.type === 'raft') {
          const wet = Game.tileAt(state, Math.round(p.x), Math.round(p.y)) !== 'floor' && !!Game.WATERY[Game.tileAt(state, Math.round(p.x), Math.round(p.y))];
          const bob = wet ? Math.sin(this.time * 3 + o.id) * 1.5 : 0;
          inCell36(g, px, py + bob, (gg) => Terrain.drawRaft(gg, 0, 0, wet));
          continue;
        }
        if (o.type === 'log') {
          const bob = o.floating ? Math.sin(this.time * 4 + o.id) * 1.5 : 0;
          const near = (x) => Terrain.hedgeNudge((a, b) => (Game.tileAt(state, a, b) === 'hedge' ? 'H' : ''), x, Math.round(p.y));
          const fx = p.x - Math.floor(p.x);
          const nudge = o.ride != null ? 0 : near(Math.floor(p.x)) * (1 - fx) + (fx ? near(Math.ceil(p.x)) * fx : 0);
          inCell36(g, px, py + bob, (gg) => Terrain.drawLog(gg, nudge, 0, !!o.floating, o.hollow));
          continue;
        }
        if (o.type === 'cage' && o.kind !== 'old') {
          this.drawFriend(g, px, py, o);
          continue;
        }
        if (o.type === 'cart') {
          const p0 = this.pos.get(o.id) || o;
          const load = state.objects.find((q) => q.ride === o.id);
          const moving = p0.x !== o.x || p0.y !== o.y;
          inCell36(g, px, py, (gg) => Terrain.drawCart(gg, 0, 0, moving ? Math.sin(this.time * 30) * 0.04 : 0, o.hits || 0, load && { fish: load.fish, lit: load.fuse != null || Math.sin(this.time * 6) > 0, t: this.time }));
          continue;
        }
        if (o.type === 'metal') {
          inCell36(g, px, py, (gg) => Terrain.drawMetal(gg, 0, 0));
          continue;
        }
        if (o.type === 'mirror') {
          inCell36(g, px, py, (gg) => Terrain.drawMirror(gg, 0, 0, o.face));
          continue;
        }
        if (o.type === 'guard') {
          inCell36(g, px, py, (gg) => Terrain.drawGuard(gg, 0, 0, !!o.awake, this.time));
          continue;
        }
        if (o.type === 'single') {
          if (o.ride != null) continue;
          const last = Game.lastPlaced(state);
          inCell36(g, px, py, (gg) => Terrain.drawStick(gg, 0, 0, o.fuse != null || (last && last.id === o.id && Math.sin(this.time * 6) > 0), this.time));
          continue;
        }
        if (o.type === 'chunk') {
          inCell36(g, px, py, (gg) => Terrain.drawChunk(gg, 0, 0, o.id * 7919));
          continue;
        }
        if (o.type === 'barrel') {
          const glow = o.fuse != null ? 0.5 + Math.random() * 0.5 : 0;
          const j = o.fuse != null ? Math.round((Math.random() - 0.5) * 3) : 0;
          inCell36(g, px + j, py, (gg) => Terrain.drawBarrel(gg, 0, 0, glow));
          continue;
        }
        if (o.type === 'hero' && state.lostBy === 'sand') {
          this.drawSinking(g, px, py, state);
          continue;
        }
        if (o.type === 'hero' && this.hopping() && !state.lost) {
          const k = (this.time - this.hop.t) / 0.6, way = Math.sin(Math.min(1, k) * Math.PI) * 0.62;
          const hx = px + this.hop.x * way * T, hy = py + this.hop.y * way * T, high = Math.abs(Math.sin(k * Math.PI * 2)) * T * (k < 0.5 ? 0.3 : 0.55);
          drawShadow(g, hx + T / 2, hy + T - 5, 13);
          Sprites.drawFurball(g, hx + T / 2, hy + T - 4 - high, k > 0.4 ? { ...Sprites.HERO, mood: 'wow' } : Sprites.HERO, { helmet: true, armsUp: k > 0.4, wave: this.time * 22 });
          if (k > 0.35) for (let i = 0; i < 3; i++) {
            const q = (k * 2 + i / 3) % 1;
            g.fillStyle = `rgba(80,74,72,${0.5 * (1 - q)})`;
            g.beginPath();
            g.arc(hx + T / 2 + (i - 1) * 7, hy + T - 2 - high * 0.5 - q * 14, 3 + q * 4, 0, Math.PI * 2);
            g.fill();
          }
          continue;
        }
        const onBridge = !state.classic && Game.tileAt(state, Math.round(p.x), Math.round(p.y)) === 'bridge';
        if (!onBridge) drawShadow(g, px + T / 2, py + T - 5, o.type === 'hero' ? 15 : 18);
        if (o.fish && state.objects.some((q) => q.type === 'cart' && q.id === o.ride)) continue;
        if (o.fish) inCell36(g, px, py, (gg) => Terrain.drawFishCrate(gg, 0, 0));
        else if (o.type === 'crate') g.drawImage(sp.crate, px, py);
        else if (o.type === 'dynamite') {
          const onLog = o.ride == null && Game.tileAt(state, Math.round(p.x), Math.round(p.y)) === 'bridge';
          if (onLog) {
            g.fillStyle = 'rgba(40,20,5,0.35)';
            g.beginPath();
            g.ellipse(px + T / 2, py + T * 0.66, T * 0.32, T * 0.07, 0, 0, Math.PI * 2);
            g.fill();
          }
          this.drawDynamite(g, px, onLog ? py - Math.round(T * 0.17) : py, o);
        }
        else if (o.type === 'detonator') this.drawDetonator(g, px, py, o);
        else if (o.type === 'cage') this.drawCage(g, px, py, o);
        else if (o.type === 'hero') {
          this.drawHero(g, px, py, state);
          if (this.remoteT != null && this.time - this.remoteT < 0.8) {
            const k = this.time - this.remoteT;
            inCell36(g, px + 22, py + 6 - Math.min(1, k * 6) * 4, (gg) => Terrain.drawRemote(gg, 12, 14, k > 0.25 && k < 0.45));
          }
        }
      }

      if (!state.classic) this.drawPalms(g, state, ox, oy);
      if (state.cords.length) this.drawCords(g, state, ox, oy, true);
      this.drawJets(g, ox, oy);
      if (!state.classic) this.drawCranes(g, state, ox, oy);
      if (state.fog && !Renderer.fogOff) this.drawFog(g, state, ox, oy);
      if (this.scoping && !state.lost) this.drawView(g, ox + hp.x * T, oy + hp.y * T, state);
      if ((this.steering || this.scoping) && !state.lost) this.drawSteer(g, ox + hp.x * T, oy + hp.y * T, this.steering && this.tiltBusy(state));
      if (this.cue && !state.lost && !this.steering && !this.scoping) this.drawCue(g, ox, oy);
      if (!state.classic) this.drawLight(g, state, ox, oy, vw, vh);
      this.drawEffects(g);
    }

    drawLight(g, state, ox, oy, vw, vh) {
      const t = this.time;
      for (const sp of state.spots) {
        const way = Game.ray(state, sp);
        const cells = way.cells;
        if (way.turns.length || way.eye || sp.dir) {
          this.drawRay(g, state, sp, way, ox, oy);
          continue;
        }
        if (!cells.length) continue;
        const [lx, ly] = cells[cells.length - 1];
        const ax = ox + sp.x * T + T / 2, ay = oy + sp.y * T + T / 2;
        const bx = ox + lx * T + T / 2, by = oy + ly * T + T / 2;
        const nx = -(by - ay), ny = bx - ax, nl = Math.hypot(nx, ny) || 1;
        const wv = T * 0.55;
        const grd = g.createLinearGradient(ax, ay, bx, by);
        grd.addColorStop(0, 'rgba(255,250,200,0.55)');
        grd.addColorStop(1, 'rgba(255,240,160,0.25)');
        g.fillStyle = grd;
        g.beginPath();
        g.moveTo(ax + (nx / nl) * 6, ay + (ny / nl) * 6);
        g.lineTo(bx + (nx / nl) * wv, by + (ny / nl) * wv);
        g.lineTo(bx - (nx / nl) * wv, by - (ny / nl) * wv);
        g.lineTo(ax - (nx / nl) * 6, ay - (ny / nl) * 6);
        g.closePath();
        g.fill();
        g.fillStyle = 'rgba(255,250,210,0.35)';
        g.beginPath();
        g.ellipse(bx, by, wv, wv * 0.8, 0, 0, Math.PI * 2);
        g.fill();
      }
      if (!state.dark || Renderer.lightsOff) return this.drawGlows(g, state, ox, oy);
      if (!this.dark || this.dark.width !== this.viewW || this.dark.height !== this.viewH) {
        this.dark = document.createElement('canvas');
        this.dark.width = this.viewW;
        this.dark.height = this.viewH;
      }
      const d = this.dark.getContext('2d');
      const k = this.scale;
      d.setTransform(1, 0, 0, 1, 0, 0);
      d.globalCompositeOperation = 'source-over';
      d.clearRect(0, 0, this.viewW, this.viewH);
      d.fillStyle = `rgba(4,5,18,${[0.96, 0.9, 0.93][Renderer.torchMode]})`;
      d.fillRect(0, 0, this.viewW, this.viewH);
      d.scale(k, k);
      d.globalCompositeOperation = 'destination-out';
      const hole = (x, y, r, a, core = 0.35) => {
        const gr = d.createRadialGradient(x, y, r * core, x, y, r);
        gr.addColorStop(0, `rgba(0,0,0,${a})`);
        gr.addColorStop(1, 'rgba(0,0,0,0)');
        d.fillStyle = gr;
        d.fillRect(x - r, y - r, r * 2, r * 2);
      };
      const hp = this.pos.get('hero') || state.hero;
      const hx = ox + hp.x * T + T / 2, hy = oy + hp.y * T + T / 2;
      const f = this.torch || Game.DIRS[state.hero.dir] || { x: 0, y: 1 };
      const fl = 1 + Math.sin(t * 11) * 0.015;
      if (Renderer.torchMode === 2) hole(hx, hy, T * 3.2 * fl, 1);
      else {
        const wide = Renderer.torchMode;
        hole(hx, hy, T * (wide ? 1.5 : 0.95) * fl, 0.9);
        hole(hx + f.x * T, hy + f.y * T, T * (wide ? 1.35 : 1) * fl, 1, 0.5);
        hole(hx + f.x * T * 1.5, hy + f.y * T * 1.5, T * (wide ? 2.7 : 2) * fl, wide ? 0.5 : 0.35, 0.2);
      }
      if (this.glowK > 0.02) {
        const weak = state.glow > 0 && state.glow <= 3 ? 0.6 + Math.random() * 0.3 : 1;
        hole(hx, hy, T * 3.3 * this.glowK, weak * this.glowK, 0.45);
      }
      for (const b of state.objects) if (b.type === 'parrot') {
        const bp = this.pos.get(b.id) || b;
        hole(ox + bp.x * T + T / 2, oy + bp.y * T + T / 2, T * 2.3 * fl, 0.95, 0.4);
      }
      for (const it of state.items) if (it.type === 'potion') hole(ox + it.x * T + T / 2, oy + it.y * T + T / 2, T * 0.75, 0.75);
      for (const l of Game.litLamps(this.settled(state))) {
        const flick = !l.big && l.left <= 3 ? 0.5 + Math.random() * 0.4 : 1;
        hole(ox + l.x * T + T / 2, oy + l.y * T + T / 2, T * 2.1, flick, 0.72);
        hole(ox + l.x * T + T / 2, oy + l.y * T + T / 2, T * 3.2, 0.25 * flick, 0.4);
      }
      for (let yy = 0; yy < state.h; yy++) for (let xx = 0; xx < state.w; xx++) {
        if (state.tiles[yy][xx] === 'lava') hole(ox + xx * T + T / 2, oy + yy * T + T / 2, T * 1.5, 0.75);
      }
      for (const sp of state.spots) {
        hole(ox + sp.x * T + T / 2, oy + sp.y * T + T / 2, T, 0.7);
        for (const [x, y] of Game.beam(state, sp)) hole(ox + x * T + T / 2, oy + y * T + T / 2, T * 0.9, 0.85);
      }
      for (const e of this.effects) {
        if (e.kind === 'blast' && e.t >= 0) hole(ox + e.x * T + T / 2, oy + e.y * T + T / 2, T * 3 * (1 - e.t / e.life), 1);
      }
      g.save();
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.drawImage(this.dark, 0, 0);
      g.restore();
      this.drawGlows(g, state, ox, oy);
    }

    drawRay(g, state, sp, way, ox, oy) {
      const mid = (x, y) => [ox + x * T + T / 2, oy + y * T + T / 2];
      const d0 = Game.DIRS[Game.spotDir(state, sp)];
      const d1 = Game.DIRS[way.dir];
      const last = way.cells[way.cells.length - 1] || [sp.x, sp.y];
      const end = way.eye ? way.eye.split(',').map(Number) : way.stop ? last : [last[0] + d1.x * 0.45, last[1] + d1.y * 0.45];
      const pts = [mid(sp.x + d0.x * 0.4, sp.y + d0.y * 0.4), ...way.turns.map(([x, y]) => mid(x, y)), mid(end[0], end[1])];
      g.save();
      g.lineCap = 'round';
      g.lineJoin = 'round';
      for (const [w, c] of [[0.62, 'rgba(255,244,170,0.3)'], [0.34, 'rgba(255,248,190,0.3)'], [0.14, 'rgba(255,253,230,0.6)']]) {
        g.strokeStyle = c;
        g.lineWidth = T * w;
        g.beginPath();
        pts.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](x, y));
        g.stroke();
      }
      g.restore();
      for (const [x, y] of way.turns) {
        const o = Game.objectAt(state, x, y);
        const p = o && (this.pos.get(o.id) || o);
        if (o) inCell36(g, ox + p.x * T, oy + p.y * T, (gg) => Terrain.drawMirror(gg, 0, 0, o.face));
      }
    }

    drawGlows(g, state, ox, oy) {
      const t = this.time;
      const text = (s, x, y, size, color) => {
        g.save();
        g.textAlign = 'center';
        g.lineJoin = 'round';
        g.font = `900 ${size}px "Arial Black", Arial, sans-serif`;
        g.lineWidth = size / 4;
        g.strokeStyle = '#120a06';
        g.strokeText(s, x, y);
        g.fillStyle = color;
        g.fillText(s, x, y);
        g.restore();
      };
      const lit = new Set(Game.litEyes(state).map((e) => e.x + ',' + e.y));
      if (state.dark && !Renderer.lightsOff) for (const e of state.eyes) {
        inCell36(g, ox + e.x * T, oy + e.y * T, (gg) => {
          gg.globalAlpha = lit.has(e.x + ',' + e.y) ? 1 : 0.55;
          Terrain.drawEye(gg, 0, 0, lit.has(e.x + ',' + e.y));
        });
      }
      if (state.glow > 0) {
        const p = this.pos.get('hero') || state.hero;
        const x = ox + p.x * T + T / 2, y = oy + p.y * T + T / 2;
        const gr = g.createRadialGradient(x, y, T * 0.2, x, y, T * 1.5);
        gr.addColorStop(0, `rgba(110,255,180,${0.3 + Math.sin(t * 5) * 0.05})`);
        gr.addColorStop(1, 'rgba(110,255,180,0)');
        g.fillStyle = gr;
        g.fillRect(x - T * 1.5, y - T * 1.5, T * 3, T * 3);
        text(String(state.glow), x, y - T * 0.55, T * 0.42, state.glow <= 3 ? '#ff6a3a' : '#7dffb8');
      }
      for (const l of state.lamps) {
        if (!l.big && l.left > 0) text(String(l.left), ox + l.x * T + T / 2, oy + l.y * T - T * 0.02, T * 0.42, l.left <= 3 ? '#ff6a3a' : '#ffd23a');
      }
      for (const o of state.objects) {
        if (o.type !== 'guard') continue;
        const x = ox + o.x * T + T / 2, y = oy + o.y * T;
        if (o.awake) {
          text('!', x + T * 0.05, y - T * 0.12, T * 0.7, '#ff4030');
          continue;
        }
        for (let i = 0; i < 3; i++) {
          const k = (t * 0.45 + i / 3) % 1;
          g.save();
          g.globalAlpha = 0.75 * Math.sin(k * Math.PI);
          text('z', x + T * (0.2 + k * 0.4), y + T * (0.15 - k * 0.6), T * (0.2 + k * 0.16), '#a8c8ff');
          g.restore();
        }
      }
    }

    drawDynamite(g, px, py, o) {
      if (o.fuse == null) {
        g.drawImage(this.sprites.dynamite, px, py);
        return;
      }
      // Перед взрывом шашки дрожат.
      const jitter = o.fuse < 1 ? Math.round((Math.random() - 0.5) * 3) : 0;
      g.drawImage(this.sprites.dynamite, px + jitter, py);

      // Искра на кончике фитиля.
      const sx = px + T / 2 + 8 + jitter;
      const sy = py + 4;
      const flick = 3 + Math.random() * 3;
      const grd = g.createRadialGradient(sx, sy, 0, sx, sy, flick * 2);
      grd.addColorStop(0, 'rgba(255,255,220,1)');
      grd.addColorStop(0.35, 'rgba(255,200,40,0.9)');
      grd.addColorStop(1, 'rgba(255,90,0,0)');
      g.fillStyle = grd;
      g.beginPath();
      g.arc(sx, sy, flick * 2, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = '#fff6a0';
      for (let i = 0; i < 3; i++) {
        g.fillRect(sx + (Math.random() - 0.5) * 12, sy + (Math.random() - 0.5) * 10, 1, 1);
      }

    }

    // Подрывной ящик «ТНТ»: ручка вверху, при нажатии уходит вниз.
    drawDetonator(g, px, py, o) {
      g.drawImage(this.sprites.detonator, px, py);
      const down = o.pressed ? 9 : 0;
      const cx = px + T / 2;
      const top = py + 6 + down;
      // шток
      g.fillStyle = '#3a3a40';
      g.fillRect(cx - 2, top, 4, 16 - down);
      g.fillStyle = '#8a8a94';
      g.fillRect(cx - 2, top, 1, 16 - down);
      // перекладина-ручка
      g.fillStyle = '#5a5a62';
      g.fillRect(cx - 12, top - 3, 24, 6);
      g.fillStyle = '#9a9aa4';
      g.fillRect(cx - 12, top - 3, 24, 2);
      g.strokeStyle = '#1e140c';
      g.lineWidth = 1.5;
      g.strokeRect(cx - 12, top - 3, 24, 6);
      g.strokeRect(cx - 2, top + 3, 4, 13 - down);
    }

    // Клетка: пол, друг внутри машет лапами, прутья поверх.
    drawCage(g, px, py, o) {
      const friend = Sprites.friendOf(o.friend);
      g.drawImage(this.sprites.cageBack, px, py);
      g.save();
      g.beginPath();
      g.rect(px + 3, py + 3, T - 6, T - 6);
      g.clip();
      // Немного уменьшаем, чтобы друг с поднятыми лапами влез в клетку.
      g.translate(px + T / 2, py + T - 5);
      g.scale(0.92, 0.92);
      Sprites.drawFurball(g, 0, 0, friend, { armsUp: true, wave: this.time * 6 + o.id });
      g.restore();
      g.drawImage(this.sprites.cageBars, px, py);
    }

    // Плиты, стрелки и сучья — с анимацией, поэтому рисуются каждый кадр поверх поля.
    drawMechanics(g, state, ox, oy) {
      const t = this.time;
      if (state.goals.includes('exit') && !state.left && state.loot.relic) {
        for (let y = 0; y < state.h; y++) for (let x = 0; x < state.w; x++) {
          const e = state.tiles[y][x];
          if (e !== 'rope' && e !== 'entrance') continue;
          inCell36(g, ox + x * T, oy + y * T, (gg) => {
            const turn = e === 'rope' ? 0 : y === state.h - 1 ? Math.PI : x === 0 ? -Math.PI / 2 : x === state.w - 1 ? Math.PI / 2 : 0;
            gg.translate(18, turn ? 18 : 27);
            gg.rotate(turn);
            gg.translate(0, Math.sin(t * 4) * 3);
            gg.beginPath();
            [[0, -14], [12, -1], [5, -1], [5, 9], [-5, 9], [-5, -1], [-12, -1]].forEach(([a, b], i) => gg[i ? 'lineTo' : 'moveTo'](a, b));
            gg.closePath();
            gg.lineJoin = 'round'; gg.lineWidth = 4; gg.strokeStyle = '#1c1008'; gg.stroke();
            gg.fillStyle = '#ffd23a'; gg.fill();
          });
        }
      }
      const seen = this.settled(state);
      const loads = new Map(Game.plates(seen).map((p) => [p.x + ',' + p.y, p.load]));
      const lit = new Set(Game.litLamps(seen).map((l) => l.x + ',' + l.y));
      const eyesOn = new Set(Game.litEyes(state).map((e) => e.x + ',' + e.y));
      const lampAt = new Map(state.lamps.map((l) => [l.x + ',' + l.y, l]));
      for (let y = 0; y < state.h; y++) {
        for (let x = 0; x < state.w; x++) {
          const tile = state.tiles[y][x];
          const px = ox + x * T;
          const py = oy + y * T;
          const cr = state.cracks && state.cracks[x + ',' + y];
          if (cr && Game.WALL_HP[tile]) {
            const n = cr - (this.effects.some((e) => e.kind === 'ghost' && e.what === 'wait' && e.t < 0 && e.x === x && e.y === y) ? 1 : 0);
            if (n > 0) inCell36(g, px, py, (gg) => Terrain.drawCracks(gg, 0, 0, n));
          }
          if (Game.PLATE_COLOR[tile]) {
            inCell36(g, px, py, (gg) => Terrain.drawPlate(gg, 0, 0, loads.get(x + ',' + y) || 0, t, Game.PLATE_COLOR[tile]));
          } else if (Game.WIRE_KIND[tile] || tile === 'lava') {
            const WC = { wire: 'C', wire2: '(', wire3: '[' };
            const ch = (xx, yy) => { const tt = Game.tileAt(state, xx, yy); return WC[tt] || (tt === 'lava' ? 'l' : '.'); };
            if (Game.WIRE_KIND[tile]) {
              const on = Game.wireOn(seen, Game.WIRE_KIND[tile]);
              const wk = this.wireUp || (this.wireUp = {}), kind = Game.WIRE_KIND[tile];
              if (!wk[kind]) wk[kind] = { v: on ? 1 : 0, t };
              else if (wk[kind].t !== t) { wk[kind].v = approach(wk[kind].v, on ? 1 : 0, Math.min(0.1, Math.max(0, t - wk[kind].t)) * 5); wk[kind].t = t; }
              inCell36(g, px, py, (gg) => Terrain.drawWireAny(gg, 0, 0, ch, x, y, on, t, wk[kind].v));
            } else inCell36(g, px, py, (gg) => Terrain.drawLavaAny(gg, 0, 0, t, ch, x, y));
          } else if (Game.DOOR_COLOR[tile]) {
            const key = x + ',' + y;
            const want = Game.doorOpen(seen, x, y) ? 1 : 0;
            const cur = this.doors.has(key) ? this.doors.get(key) : want;
            const nv = cur + Math.sign(want - cur) * Math.min(Math.abs(want - cur), 0.06);
            this.doors.set(key, nv);
            const at = (xx, yy) => (state.tiles[yy] && ['hedge', 'edge', 'stone', 'brick', 'fence', 'bush', 'pwall', 'pcrack', 'spot', 'lamppost', 'spotF', 'eye'].includes(state.tiles[yy][xx]) ? 'H' : '.');
            inCell36(g, px, py, (gg) => Terrain.drawDoor(gg, 0, 0, nv, Game.DOOR_COLOR[tile], at, x, y));
          } else if (Game.SWITCH_KIND[tile]) {
            const kind = Game.SWITCH_KIND[tile], want = state.power[kind] ? 1 : 0;
            this.knives = this.knives || {};
            if (this.knives.s !== state) this.knives = { s: state };
            const cur = this.knives[kind] ?? want;
            this.knives[kind] = cur + Math.sign(want - cur) * Math.min(Math.abs(want - cur), 0.12);
            inCell36(g, px, py, (gg) => Terrain.drawSwitch(gg, 0, 0, this.knives[kind], kind));
          } else if (tile === 'wheel') {
            const want = this.spin || 0;
            this.turned = (this.turned || 0) + (want - (this.turned || 0)) * 0.12;
            inCell36(g, px, py, (gg) => Terrain.drawWheel(gg, 0, 0, this.turned + (this.steering ? Math.sin(t * 5) * 0.05 : 0)));
          } else if (tile === 'lever') {
            const k = this.leverT != null ? Math.max(0, 1 - (t - this.leverT) * 2.5) : 0;
            inCell36(g, px, py, (gg) => Terrain.drawLever(gg, 0, 0, this.leverAt === x + ',' + y ? k : 0, this.leverDir(state, x, y), !!state.leverDirs[x + ',' + y]));
          } else if (Game.ARROWS[tile]) {
            inCell36(g, px, py, (gg) => Terrain.drawArrow(gg, 0, 0, Game.ARROWS[tile], t, state.switched.includes('tri') ? (Game.powered(state, 'tri') ? 'on' : 'off') : null));
          } else if (Game.CURRENTS[tile]) {
            const from = Terrain.currentFrom((a, b) => Game.CURRENTS[Game.tileAt(state, a, b)], x, y, Game.CURRENTS[tile]);
            inCell36(g, px, py, (gg) => Terrain.drawCurrent(gg, 0, 0, Game.CURRENTS[tile], t, from));
          } else if (tile === 'hatch' || tile === 'hatchShut') {
            const k = tile === 'hatch' ? 1 : Math.max(0, 1 - (t - (this.shutT || 0)) * 4);
            inCell36(g, px, py, (gg) => Terrain.drawHatch(gg, 0, 0, k));
          } else if (tile === 'rope') {
            inCell36(g, px, py, (gg) => Terrain.drawRope(gg, 0, 0, 1));
          } else if (tile === 'lantern') {
            const l = lampAt.get(x + ',' + y);
            let on = lit.has(x + ',' + y) ? 1 : 0;
            if (on && l.left <= 3) on = Math.random() < 0.25 ? 0.2 : 0.8;
            inCell36(g, px, py, (gg) => Terrain.drawLantern(gg, 0, 0, on, t));
          } else if (tile === 'lamppost') {
            const l = lampAt.get(x + ',' + y);
            inCell36(g, px, py, (gg) => Terrain.drawLamppost(gg, 0, 0, lit.has(x + ',' + y), l.color || null));
          } else if (tile === 'spot' || tile === 'spotF') {
            const sp = state.spots.find((q) => q.x === x && q.y === y);
            inCell36(g, px, py, (gg) => Terrain.drawSpot(gg, 0, 0, Game.spotDir(state, sp)));
          } else if (tile === 'eye') {
            inCell36(g, px, py, (gg) => Terrain.drawEye(gg, 0, 0, eyesOn.has(x + ',' + y)));
          } else if (tile === 'sand') {
            const hero = state.hero.x === x && state.hero.y === y;
            if (hero) inCell36(g, px, py, (gg) => Terrain.drawSand(gg, 0, 0, hash(x, y) % 9973 + 1, 0.5 + Math.sin(t * 6) * 0.2));
          } else if (tile === 'pool') {
            inCell36(g, px, py, (gg) => Terrain.drawPool(gg, 0, 0, t));
          } else if (tile === 'branch') {
            inCell36(g, px, py, (gg) => Terrain.drawBranch(gg, 0, 0, true, 0, t));
          } else if (tile === 'snapped') {
            const start = this.breaks.get(x + ',' + y);
            const br = start == null ? 1 : Math.min(1, 0.02 + (t - start) / 1.1);
            inCell36(g, px, py, (gg) => Terrain.drawBranch(gg, 0, 0, true, br, t));
          }
        }
      }
    }

    drawSinking(g, px, py, state) {
      if (this.sinkStart == null) this.sinkStart = this.time;
      const k = Math.min(1, (this.time - this.sinkStart) / 1.2);
      g.save();
      g.beginPath();
      g.rect(px - 10, py - 30, T + 20, T + 22 - 4);
      g.clip();
      Sprites.drawFurball(g, px + T / 2, py + T - 4 + k * 30, Sprites.HERO, { helmet: true, armsUp: true, wave: this.time * 12 });
      g.restore();
    }

    // Друг в железной клетке или в загоне за решёткой — машет лапами «спасите».
    drawFriend(g, px, py, o) {
      const friend = Sprites.friendOf(o.friend);
      const wave = this.time * 6 + o.id;
      const pen = o.kind === 'pen' && this.pens.find((p) => p.cells.some((c) => c[0] === o.x && c[1] === o.y));
      if (pen) {
        const foot = py + (pen.h > 2 ? (o.y === pen.y ? 1.2 : 0.73) : pen.y + pen.h - o.y - 0.27) * T;
        drawShadow(g, px + T / 2, foot, 15);
        g.save();
        g.translate(px + T / 2, foot);
        g.scale(1.12, 1.12);
        Sprites.drawFurball(g, 0, 0, friend, { armsUp: true, wave });
        g.restore();
        return;
      }
      if (o.kind === 'iron' || (o.kind === 'pen' && Sprites.noHelmet)) {
        inCell36(g, px, py, (gg) => Terrain.drawIronCage(gg, 0, 0, friend, wave));
        return;
      }
      drawShadow(g, px + T / 2, py + T - 5, 14);
      Sprites.drawFurball(g, px + T / 2, py + T - 4, friend, { armsUp: true, wave });
    }

    // Освобождённый друг радостно прыгает и исчезает.
    drawFreed(g, px, py, e) {
      if (e.t < 0) return e.cage.kind === 'old' ? this.drawCage(g, px, py, e.cage) : this.drawFriend(g, px, py, e.cage);
      const friend = Sprites.friendOf(e.friend);
      const soot = e.t < 0.85, shake = e.t > 0.62 && soot ? Math.sin(e.t * 70) * 2.5 : 0;
      const jump = soot ? 0 : Math.abs(Math.sin((e.t - 0.85) * 9)) * 8;
      const fade = Math.min(1, (e.life - e.t) / 0.5);
      g.save();
      g.globalAlpha = fade;
      if (e.t < 1.25) {
        drawShadow(g, px + T / 2, py + T - 5, 14);
        if (soot) Sprites.drawFurball(g, px + T / 2 + shake, py + T - 4, { fur: '#4a4644', dark: '#1c1a18', tuft: friend.tuft, coat: 'spiky', mood: 'wow', helm: friend.helm, beard: friend.beard && '#5c5854', bulbs: friend.bulbs });
        else Sprites.drawFurball(g, px + T / 2, py + T - 4 - jump, friend, { armsUp: true, cheer: true, wave: e.t * 10 });
        for (let i = 0; i < 9; i++) {
          const away = e.t > 0.62, k = away ? (e.t - 0.62) / 0.63 : (e.t * 0.9 + i * 0.37) % 1, a = i / 9 * Math.PI * 2;
          const x = away ? Math.cos(a) * (10 + k * 24) : (i % 3 - 1) * 9 + Math.sin(k * 5 + i) * 3, y = away ? -20 + Math.sin(a) * (8 + k * 18) : -38 - k * 20;
          if (!away && i > 4) continue;
          g.fillStyle = `rgba(60,56,54,${(1 - k) * 0.6})`;
          g.beginPath(); g.arc(px + T / 2 + x, py + T - 4 + y, 3 + k * 5, 0, Math.PI * 2); g.fill();
        }
        g.restore();
        return;
      }
      drawShadow(g, px + T / 2, py + T - 5, 14);
      Sprites.drawFurball(g, px + T / 2, py + T - 4 - jump, friend, {
        armsUp: true,
        cheer: true,
        wave: e.t * 10,
      });
      g.restore();
    }

    drawHero(g, px, py, state) {
      const ik = this.introK();
      if (this.introT != null && this.intro) {
        const kind = this.intro.kind, age = this.time - this.introT;
        if (this.noisy && Vhody.NOISE[kind]) Vhody.NOISE[kind].forEach(([at, snd], i) => { if (age >= at && this.introHeard <= i) { this.introHeard = i + 1; if (age < at + 0.3) Sfx[snd](); } });
        if (Vhody.has(kind) && age < Vhody.LONG[kind]) {
          const k = Terrain.S / T, ix = this.ox + this.intro.x * T, iy = this.oy + this.intro.y * T, away = !!state.moves || state.lost;
          inCell36(g, ix, iy, (gg) => Vhody.draw(gg, kind, age, { x: ix * k, y: iy * k, w: (this.ox * 2 + state.w * T) * k }, away));
          if (!away) return;
        }
      }
      if (this.introT != null && this.intro && this.intro.kind === 'rope') {
        const age = this.time - this.introT, rx = this.ox + this.intro.x * T, ry = this.oy + this.intro.y * T, gone = Math.max(0, (age - 1) / 0.5);
        if (gone < 1) {
          const len = (ry + T * 2) / T * 0.9;
          inCell36(g, rx, ry - gone * (ry + T * 2), (gg) => Terrain.drawRope(gg, 0, 0, len));
        }
      }
      if (ik < 1 && this.intro) {
        const e = this.intro;
        if (e.kind === 'hatch') {
          g.save();
          g.beginPath();
          g.rect(px - 10, py - 40, T + 20, T + 30);
          g.clip();
          Sprites.drawFurball(g, px + T / 2, py + T - 4 + (1 - ik) * 34, Sprites.HERO, { helmet: true, armsUp: ik < 0.7, wave: this.time * 8 });
          g.restore();
          return;
        }
        if (e.kind === 'rope') {
          Sprites.drawFurball(g, px + T / 2, py + T - 4 - (1 - ik) * (1 - ik) * (py + T), Sprites.HERO, { helmet: true, armsUp: true, wave: 0 });
          return;
        }
        if (e.kind === 'log') {
          const sx = this.ox + e.x * T, sy = this.oy + e.y * T;
          const hx = sx + (px - sx) * ik, hy = sy + (py - sy) * ik - Math.sin(ik * Math.PI) * T;
          Sprites.drawFurball(g, hx + T / 2, hy + T - 4, Sprites.HERO, { helmet: true, armsUp: true, wave: this.time * 10 });
          return;
        }
        if (e.kind === 'sign') {
          const sx = this.ox + e.x * T, sy = this.oy + e.y * T;
          Sprites.drawFurball(g, sx + (px - sx) * ik + T / 2, sy + (py - sy) * ik + T - 4 - Math.abs(Math.sin(ik * 12)) * 2, Sprites.HERO, { helmet: true, walk: ik * 12 });
          return;
        }
      }
      const look = Game.DIRS[state.hero.dir] || { x: 0, y: 1 };
      // Подпрыгивание при ходьбе.
      const bob = this.walkPhase ? Math.abs(Math.sin(this.walkPhase)) * 2 : 0;
      const by = state.lost ? state.lostBy : null;
      if (by && this.lostT == null) this.lostT = this.time;
      if (!by) this.lostT = null;
      const lt = by ? this.time - this.lostT : 0;
      if (by === 'lava' && Terrain.drawLavaDeath) return Terrain.drawLavaDeath(g, px, py, T, lt, this.time);
      if (by === 'shock' && Terrain.drawShockDeath) return Terrain.drawShockDeath(g, px, py, T, lt, this.time);
      if (by === 'drown') {
        const k = Math.min(1, lt / 1);
        g.save();
        g.beginPath();
        g.rect(px - 10, py - 30, T + 20, T + 18);
        g.clip();
        Sprites.drawFurball(g, px + T / 2, py + T - 4 + k * 30, Sprites.HERO, { helmet: true, armsUp: true, wave: this.time * 12 });
        g.restore();
        g.strokeStyle = `rgba(220,240,255,${1 - k * 0.5})`;
        g.lineWidth = 2;
        for (const r0 of [0, 0.4]) {
          const r = T * (0.2 + ((lt * 0.8 + r0) % 1) * 0.5);
          g.beginPath();
          g.ellipse(px + T / 2, py + T - 8, r, r * 0.45, 0, 0, Math.PI * 2);
          g.stroke();
        }
        return;
      }
      g.save();
      if ((by === 'blast' && lt > 0.2) || by === 'lava' || by === 'shock') g.filter = 'brightness(0.3)';
      if (by === 'cart' || by === 'rock') {
        g.translate(px + T / 2, py + T - 4);
        g.scale(1.35, 0.45);
        g.translate(-(px + T / 2), -(py + T - 4));
      }
      Sprites.drawFurball(g, px + T / 2, py + T - 4 - bob, Sprites.HERO, {
        look,
        helmet: true,
        walk: this.walkPhase,
        armsUp: by === 'caught' || by === 'guard',
        wave: this.time * 10,
      });
      g.restore();
      if (by === 'blast' && lt < 1.2) {
        const k = lt / 1.2;
        inCell36(g, px + 4 + k * 10, py - 4 - Math.sin(k * Math.PI) * 30, (gg) => {
          gg.save();
          gg.translate(14, 10);
          gg.rotate(k * 9);
          gg.fillStyle = '#1e140c';
          gg.beginPath(); gg.ellipse(0, 0, 11, 7, 0, Math.PI, 0); gg.fill();
          gg.fillStyle = '#ffd23a';
          gg.beginPath(); gg.ellipse(0, 0, 9.5, 5.8, 0, Math.PI, 0); gg.fill();
          gg.restore();
        });
      }
      if (by === 'caught') {
        const k = Math.min(1, lt / 0.4);
        const ny = py - 30 + k * 26;
        g.strokeStyle = '#1e140c';
        g.lineWidth = 3;
        g.beginPath();
        g.arc(px + T / 2, ny + 26, 22, Math.PI, 0);
        g.stroke();
        g.strokeStyle = '#d8c090';
        g.lineWidth = 1.5;
        for (let i = -3; i <= 3; i++) {
          g.beginPath();
          g.moveTo(px + T / 2 + i * 6, ny + 26);
          g.lineTo(px + T / 2 + i * 3, ny + 4);
          g.stroke();
        }
        for (const hh of [8, 16, 24]) {
          const ww = Math.sqrt(Math.max(0, 22 * 22 - (26 - hh) * (26 - hh)));
          g.beginPath();
          g.moveTo(px + T / 2 - ww, ny + hh);
          g.lineTo(px + T / 2 + ww, ny + hh);
          g.stroke();
        }
        outlinedText(g, '!', px + T / 2 + 18, py - 4, 22, '#ff4030');
        return;
      }
      if (state.lost) {
        // звёздочки кружатся над головой
        for (let i = 0; i < 3; i++) {
          const a = this.time * 4 + (i * Math.PI * 2) / 3;
          drawStar(g, px + T / 2 + Math.cos(a) * 12, py + 2 + Math.sin(a) * 4, 4, '#ffe040');
        }
      }
    }

    drawEffects(g) {
      const ox = this.ox;
      const oy = this.oy;
      for (const e of this.effects) {
        if (e.t < 0) continue;
        const cx = ox + e.x * T + T / 2;
        const cy = oy + e.y * T + T / 2;
        const p = e.t / e.life;

        if (e.kind === 'took') {
          g.save();
          g.globalAlpha = 1 - p * p;
          inCell36(g, ox + e.x * T, oy + e.y * T - (0.4 + p * 0.6) * T, (gg) => Terrain.drawItem(gg, e.item.type, 0, 0, null, true));
          g.restore();
        } else if (e.kind === 'zap') {
          // искра бежит по проводу от ящика к шашке
          const tx = ox + e.tx * T + T / 2;
          const ty = oy + e.ty * T + T / 2;
          g.strokeStyle = 'rgba(40,30,20,0.6)';
          g.lineWidth = 2;
          g.setLineDash([4, 3]);
          g.beginPath();
          g.moveTo(cx, cy);
          g.lineTo(tx, ty);
          g.stroke();
          g.setLineDash([]);
          const k = Math.min(1, p * 1.1);
          const sx = cx + (tx - cx) * k;
          const sy = cy + (ty - cy) * k;
          const grd = g.createRadialGradient(sx, sy, 0, sx, sy, 9);
          grd.addColorStop(0, 'rgba(255,255,220,1)');
          grd.addColorStop(0.4, 'rgba(255,210,50,0.9)');
          grd.addColorStop(1, 'rgba(255,90,0,0)');
          g.fillStyle = grd;
          g.beginPath();
          g.arc(sx, sy, 9, 0, Math.PI * 2);
          g.fill();
        } else if (e.kind === 'smoke') {
          g.fillStyle = `rgba(90,85,80,${0.55 * (1 - p)})`;
          g.beginPath();
          g.arc(cx, cy, e.r * (0.6 + p), 0, Math.PI * 2);
          g.fill();
          g.fillStyle = `rgba(160,155,145,${0.35 * (1 - p)})`;
          g.beginPath();
          g.arc(cx - 3, cy - 3, e.r * (0.4 + p * 0.7), 0, Math.PI * 2);
          g.fill();
        } else if (e.kind === 'blast') {
          // вспышка на всю зону 3×3
          if (p < 0.3) {
            g.fillStyle = `rgba(255,240,160,${0.5 * (1 - p / 0.3)})`;
            if (e.shape === 'cross') {
              g.fillRect(cx - T * 1.5, cy - T / 2, T * 3, T);
              g.fillRect(cx - T / 2, cy - T * 1.5, T, T * 3);
            } else {
              g.fillRect(cx - T * 1.5, cy - T * 1.5, T * 3, T * 3);
            }
          }
          const r = T * 2.1 * (1 - Math.pow(1 - p, 3));
          const grd = g.createRadialGradient(cx, cy, 0, cx, cy, r);
          grd.addColorStop(0, `rgba(255,255,230,${1 - p})`);
          grd.addColorStop(0.3, `rgba(255,210,60,${1 - p})`);
          grd.addColorStop(0.65, `rgba(255,110,20,${0.9 * (1 - p)})`);
          grd.addColorStop(1, 'rgba(160,30,10,0)');
          g.fillStyle = grd;
          g.beginPath();
          g.arc(cx, cy, r, 0, Math.PI * 2);
          g.fill();
        } else if (e.kind === 'rock') {
          const k = Math.min(1, p * 1.6);
          inCell36(g, cx - T / 2, cy - T / 2 - (1 - k) * T * 1.4, (gg) => Terrain.drawStone(gg, 0, 0, 7));
        } else if (e.kind === 'whirl') {
          g.save();
          g.translate(cx, cy + 3);
          for (let k = 0; k < 3; k++) {
            g.strokeStyle = `rgba(200,230,255,${0.7 * (1 - p)})`;
            g.lineWidth = 2;
            g.beginPath();
            for (let a = 0; a < Math.PI * 3; a += 0.2) {
              const r = T * 0.42 * (1 - a / (Math.PI * 3));
              const ang = a + k * (Math.PI * 2 / 3) + e.t * 9;
              const x = Math.cos(ang) * r, y = Math.sin(ang) * r * 0.5;
              if (a === 0) g.moveTo(x, y); else g.lineTo(x, y);
            }
            g.stroke();
          }
          const k = Math.max(0, 1 - p * 1.15);
          if (k > 0) {
            g.rotate(e.t * 8);
            g.scale(k, k);
            g.globalAlpha = Math.min(1, k * 1.5);
            const draw = e.type === 'raft' ? (gg) => Terrain.drawRaft(gg, 0, 0, true)
              : e.type === 'log' ? (gg) => Terrain.drawLog(gg, 0, 0, true)
              : e.type === 'crate' ? (gg) => Terrain.drawCrate(gg, 0, 0)
              : e.type === 'mirror' ? (gg) => Terrain.drawMirror(gg, 0, 0, '/')
              : e.type === 'barrel' ? (gg) => Terrain.drawBarrel(gg, 0, 0)
              : e.type === 'plank' ? (gg) => Terrain.drawPlank(gg, 0, 0)
              : Game.FLOWERS[e.type] ? (gg) => Terrain.drawFlower(gg, 0, 0, { pot: true })
              : e.type === 'chunk' ? (gg) => Terrain.drawChunk(gg, 0, 0, 1)
              : null;
            if (draw) inCell36(g, -T / 2, -T / 2, draw);
            else { g.fillStyle = '#c0392b'; g.fillRect(-3, -9, 6, 18); }
          }
          g.restore();
        } else if (e.kind === 'busy') {
          g.save();
          g.globalAlpha = Math.min(1, (1 - p) * 3) * (0.55 + 0.45 * Math.cos(e.t * 14));
          g.strokeStyle = '#2a0a04'; g.lineWidth = 7;
          g.beginPath(); g.roundRect(cx - T * 0.46, cy - T * 0.46, T * 0.92, T * 0.92, 6); g.stroke();
          g.strokeStyle = '#ff3b1f'; g.lineWidth = 4; g.stroke();
          g.restore();
        } else if (e.kind === 'cry') {
          g.save();
          g.textAlign = 'center';
          g.globalAlpha = Math.min(1, (1 - p) * 3);
          outlinedText(g, e.text || 'Ай!', cx, cy - T * 0.95 - Math.min(1, p * 4) * 8, 25, '#ffe24a');
          g.restore();
        } else if (e.kind === 'splash') {
          // расходящиеся круги на воде
          g.strokeStyle = `rgba(220,240,255,${1 - p})`;
          g.lineWidth = 2;
          for (const r0 of [0, 0.35]) {
            const r = T * (0.15 + (p + r0) * 0.5);
            g.beginPath();
            g.ellipse(cx, cy + 4, r, r * 0.5, 0, 0, Math.PI * 2);
            g.stroke();
          }
        } else if (e.kind === 'debris') {
          g.save();
          g.translate(cx, cy);
          g.rotate(e.rot);
          g.globalAlpha = Math.min(1, (1 - p) * 3);
          g.fillStyle = e.color;
          g.fillRect(-e.size / 2, -e.size / 2, e.size, e.size * 0.7);
          g.restore();
        } else if (e.kind === 'star') {
          g.globalAlpha = 1 - p;
          drawStar(g, cx, cy - T / 2, 5 - p * 2, '#ffe040');
          g.globalAlpha = 1;
        }
      }
    }
  }

  function clamp(v, a, b) {
    return Math.max(a, Math.min(b, v));
  }

  // Рисунки поля нового вида сделаны под клетку 36 px — растягиваем их под клетку игры.
  function inCell36(g, px, py, draw) {
    g.save();
    g.translate(px, py);
    g.scale(T / Terrain.S, T / Terrain.S);
    draw(g);
    g.restore();
  }

  function craneLift(k) {
    return 0.75 * Math.min(1, k * 5, (1 - k) * 5);
  }

  function approach(v, target, step) {
    if (Math.abs(target - v) <= step) return target;
    return v + Math.sign(target - v) * step;
  }

  function drawShadow(g, x, y, rx) {
    g.fillStyle = 'rgba(0,0,0,0.22)';
    g.beginPath();
    g.ellipse(x, y, rx, rx * 0.3, 0, 0, Math.PI * 2);
    g.fill();
  }

  function drawStar(g, x, y, r, color) {
    g.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      const rr = i % 2 ? r * 0.45 : r;
      g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
    }
    g.closePath();
    g.fillStyle = color;
    g.fill();
    g.strokeStyle = '#5a3a08';
    g.lineWidth = 1;
    g.stroke();
  }

  // Текст с тёмной обводкой, как в интерфейсе.
  function outlinedText(g, text, x, y, size, color) {
    g.font = `bold ${size}px "Comic Sans MS", "Trebuchet MS", sans-serif`;
    g.lineWidth = 3;
    g.strokeStyle = '#2a1604';
    g.strokeText(text, x, y);
    g.fillStyle = color;
    g.fillText(text, x, y);
  }

  // Детерминированный «случайный» номер для разнообразия тайлов.
  function hash(x, y) {
    let h = (x * 374761393 + y * 668265263) | 0;
    h = (h ^ (h >>> 13)) * 1274126177;
    return Math.abs(h ^ (h >>> 16));
  }

  // Обычная трава (варианты 0–2) и изредка с камешком (вариант 3).
  function grassVariant(x, y) {
    const v = hash(x, y) % 8;
    return v === 7 ? 3 : v % 3;
  }

  Renderer.torchMode = 0;
  window.Renderer = Renderer;
})();
