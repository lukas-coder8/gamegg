// Отрисовка игрового поля и плавная анимация перемещений.
(function () {
  const { T } = Sprites;
  const MOVE_SPEED = 8; // клеток в секунду

  class Renderer {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.viewW = canvas.width; // логический размер поля
      this.viewH = canvas.height;
      this.sprites = Sprites.build();
      // Экранные позиции героя и объектов (в клетках, дробные во время движения).
      this.pos = new Map();
      this.time = 0;
      this.walkPhase = 0;
    }

    // Мгновенно поставить всех на их места (после загрузки или отмены хода).
    snap(state) {
      this.pos.clear();
      this.pos.set('hero', { x: state.hero.x, y: state.hero.y });
      for (const o of state.objects) this.pos.set(o.id, { x: o.x, y: o.y });
    }

    // Двигаем экранные позиции к логическим.
    update(state, dt) {
      this.time += dt;
      const step = MOVE_SPEED * dt;
      const targets = [['hero', state.hero], ...state.objects.map((o) => [o.id, o])];
      let heroMoving = false;
      for (const [id, t] of targets) {
        let p = this.pos.get(id);
        if (!p) {
          p = { x: t.x, y: t.y };
          this.pos.set(id, p);
        }
        p.x = approach(p.x, t.x, step);
        p.y = approach(p.y, t.y, step);
        if (id === 'hero' && (p.x !== t.x || p.y !== t.y)) heroMoving = true;
      }
      this.walkPhase = heroMoving ? this.walkPhase + dt * 18 : 0;
    }

    // Все ли стоят на своих клетках — тогда можно делать следующий ход.
    isIdle(state) {
      const h = this.pos.get('hero');
      if (!h || h.x !== state.hero.x || h.y !== state.hero.y) return false;
      return state.objects.every((o) => {
        const p = this.pos.get(o.id);
        return !p || (p.x === o.x && p.y === o.y);
      });
    }

    draw(state) {
      const g = this.ctx;
      const sp = this.sprites;
      // Рисуем в родном разрешении 720×576, браузер растягивает поле
      // под окно — картинка мягкая, как у старых игр на большом экране.
      g.setTransform(1, 0, 0, 1, 0, 0);

      // Уровень по центру поля, вокруг — кусты.
      const ox = Math.floor((this.viewW - state.w * T) / 2);
      const oy = Math.floor((this.viewH - state.h * T) / 2);

      for (let y = -Math.ceil(oy / T); y * T + oy < this.viewH; y++) {
        for (let x = -Math.ceil(ox / T); x * T + ox < this.viewW; x++) {
          const tile = Game.tileAt(state, x, y);
          const px = ox + x * T;
          const py = oy + y * T;
          if (tile === 'void') g.drawImage(sp.void[hash(x, y) % 4], px, py, T, T);
          else if (tile === 'stone') g.drawImage(sp.stone[hash(x, y) % 2], px, py, T, T);
          else if (tile === 'brick') g.drawImage(sp.brick, px, py, T, T);
          else g.drawImage(sp.grass[grassVariant(x, y)], px, py, T, T);
        }
      }

      // Объекты и герой — сверху вниз, чтобы нижние перекрывали верхние.
      const items = state.objects.map((o) => ({ o, p: this.pos.get(o.id) || o }));
      items.push({ o: { type: 'hero' }, p: this.pos.get('hero') || state.hero });
      items.sort((a, b) => a.p.y - b.p.y);

      for (const { o, p } of items) {
        const px = ox + p.x * T;
        const py = oy + p.y * T;
        drawShadow(g, px + T / 2, py + T - 5, o.type === 'hero' ? 15 : 18);
        if (o.type === 'crate') g.drawImage(sp.crate, px, py, T, T);
        else if (o.type === 'dynamite') g.drawImage(sp.dynamite, px, py, T, T);
        else if (o.type === 'cage') this.drawCage(g, px, py, o);
        else if (o.type === 'hero') this.drawHero(g, px, py, state.hero.dir);
      }
    }

    // Клетка: пол, друг внутри машет лапами, прутья поверх.
    drawCage(g, px, py, o) {
      const friend = Sprites.FRIENDS[o.friend % Sprites.FRIENDS.length];
      g.drawImage(this.sprites.cageBack, px, py, T, T);
      g.save();
      g.beginPath();
      g.rect(px + 3, py + 3, T - 6, T - 6);
      g.clip();
      // Немного уменьшаем, чтобы друг с поднятыми лапами влез в клетку.
      g.translate(px + T / 2, py + T - 5);
      g.scale(0.92, 0.92);
      Sprites.drawFurball(g, 0, 0, friend, {
        armsUp: true,
        wave: this.time * 6 + o.id,
      });
      g.restore();
      g.drawImage(this.sprites.cageBars, px, py, T, T);
    }

    drawHero(g, px, py, dir) {
      const look = Game.DIRS[dir] || { x: 0, y: 1 };
      // Подпрыгивание при ходьбе.
      const bob = this.walkPhase ? Math.abs(Math.sin(this.walkPhase)) * 2 : 0;
      Sprites.drawFurball(g, px + T / 2, py + T - 4 - bob, Sprites.HERO, {
        look,
        helmet: true,
        walk: this.walkPhase,
      });
    }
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

  // Детерминированный «случайный» номер для разнообразия травы.
  function hash(x, y) {
    let h = (x * 374761393 + y * 668265263) | 0;
    h = (h ^ (h >>> 13)) * 1274126177;
    return Math.abs(h ^ (h >>> 16));
  }

  // Обычная трава (варианты 0–2) и изредка с цветочком (вариант 3).
  function grassVariant(x, y) {
    const v = hash(x, y) % 8;
    return v === 7 ? 3 : v % 3;
  }

  window.Renderer = Renderer;
})();
