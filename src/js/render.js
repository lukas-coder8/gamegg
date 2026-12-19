// Отрисовка игрового поля, плавная анимация перемещений и эффекты:
// искры по проводам, взрывы, дым, осколки, тряска экрана, радость освобождённых.
(function () {
  const { T } = Sprites;
  const MOVE_SPEED = 4.5; // клеток в секунду — спокойный шаг, а не бег
  const GRAVITY = 14; // клеток в секунду² — для осколков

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
    }

    // Мгновенно поставить всех на их места (после загрузки или отмены хода).
    snap(state) {
      this.pos.clear();
      this.pos.set('hero', { x: state.hero.x, y: state.hero.y });
      for (const o of state.objects) this.pos.set(o.id, { x: o.x, y: o.y });
      this.effects = [];
      this.shake = 0;
    }

    // ---------- Эффекты ----------

    // Реакция на события из Game.tick.
    spawn(ev) {
      for (const b of ev.explosions) {
        this.effects.push({ kind: 'blast', x: b.x, y: b.y, t: 0, life: 0.7 });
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
      for (const b of ev.bricks) this.debris(b.x, b.y, 6, ['#c4572a', '#8e3a18', '#e08850']);
      for (const c of ev.destroyed) this.debris(c.x, c.y, 8, ['#a86e34', '#6b3f15', '#7d7f84']);
      for (const f of ev.freed) {
        this.debris(f.x, f.y, 6, ['#6c7079', '#b9bdc6', '#e0b020']);
        this.effects.push({ kind: 'freed', x: f.x, y: f.y, friend: f.friend, t: 0, life: 2 });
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

    // Нажали на ручку: от ящика к каждой шашке бежит искра по проводу.
    detonated(state) {
      const det = state.objects.find((o) => o.type === 'detonator' && o.pressed);
      if (!det) return;
      for (const o of state.objects) {
        if (o.type !== 'dynamite') continue;
        this.effects.push({ kind: 'zap', x: det.x, y: det.y, tx: o.x, ty: o.y, t: 0, life: 0.45 });
      }
    }

    debris(x, y, n, colors) {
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
          t: 0,
          life: 0.7 + Math.random() * 0.4,
        });
      }
    }

    // Идут ли ещё эффекты — чтобы не показывать «Ура!» посреди взрыва.
    isBusy() {
      return this.effects.length > 0;
    }

    // ---------- Обновление ----------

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
    isIdle(state) {
      const h = this.pos.get('hero');
      if (!h || h.x !== state.hero.x || h.y !== state.hero.y) return false;
      return state.objects.every((o) => {
        const p = this.pos.get(o.id);
        return !p || (p.x === o.x && p.y === o.y);
      });
    }

    // ---------- Отрисовка ----------

    draw(state) {
      const g = this.ctx;
      const sp = this.sprites;
      // Рисуем в родном разрешении, браузер растягивает поле под окно —
      // картинка мягкая, как у старых игр на большом экране.
      g.setTransform(1, 0, 0, 1, 0, 0);
      if (this.shake > 0) {
        const k = this.shake * 14;
        g.translate(Math.round((Math.random() - 0.5) * k), Math.round((Math.random() - 0.5) * k));
      }

      // Уровень по центру поля, вокруг — заросли (с запасом под тряску).
      const ox = Math.floor((this.viewW - state.w * T) / 2);
      const oy = Math.floor((this.viewH - state.h * T) / 2);
      this.ox = ox;
      this.oy = oy;

      for (let y = -Math.ceil(oy / T) - 1; y * T + oy < this.viewH + T; y++) {
        for (let x = -Math.ceil(ox / T) - 1; x * T + ox < this.viewW + T; x++) {
          const tile = Game.tileAt(state, x, y);
          const px = ox + x * T;
          const py = oy + y * T;
          if (tile === 'void') g.drawImage(sp.void[hash(x, y) % 4], px, py);
          else if (tile === 'stone') g.drawImage(sp.stone[hash(x, y) % 2], px, py);
          else if (tile === 'brick') g.drawImage(sp.brick, px, py);
          else g.drawImage(sp.grass[grassVariant(x, y)], px, py);
        }
      }

      // Объекты и герой — сверху вниз, чтобы нижние перекрывали верхние.
      const items = state.objects.map((o) => ({ o, p: this.pos.get(o.id) || o }));
      items.push({ o: { type: 'hero' }, p: this.pos.get('hero') || state.hero });
      for (const e of this.effects) {
        if (e.kind === 'freed') items.push({ o: e, p: e });
      }
      items.sort((a, b) => a.p.y - b.p.y);

      for (const { o, p } of items) {
        const px = Math.round(ox + p.x * T);
        const py = Math.round(oy + p.y * T);
        if (o.kind === 'freed') {
          this.drawFreed(g, px, py, o);
          continue;
        }
        drawShadow(g, px + T / 2, py + T - 5, o.type === 'hero' ? 15 : 18);
        if (o.type === 'crate') g.drawImage(sp.crate, px, py);
        else if (o.type === 'dynamite') this.drawDynamite(g, px, py, o);
        else if (o.type === 'detonator') this.drawDetonator(g, px, py, o);
        else if (o.type === 'cage') this.drawCage(g, px, py, o);
        else if (o.type === 'hero') this.drawHero(g, px, py, state);
      }

      this.drawEffects(g);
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
      const friend = Sprites.FRIENDS[o.friend % Sprites.FRIENDS.length];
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

    // Освобождённый друг радостно прыгает и исчезает.
    drawFreed(g, px, py, e) {
      const friend = Sprites.FRIENDS[e.friend % Sprites.FRIENDS.length];
      const jump = Math.abs(Math.sin(e.t * 9)) * 8;
      const fade = Math.min(1, (e.life - e.t) / 0.5);
      g.save();
      g.globalAlpha = fade;
      drawShadow(g, px + T / 2, py + T - 5, 14);
      Sprites.drawFurball(g, px + T / 2, py + T - 4 - jump, friend, {
        armsUp: true,
        cheer: true,
        wave: e.t * 10,
      });
      g.restore();
    }

    drawHero(g, px, py, state) {
      const look = Game.DIRS[state.hero.dir] || { x: 0, y: 1 };
      // Подпрыгивание при ходьбе.
      const bob = this.walkPhase ? Math.abs(Math.sin(this.walkPhase)) * 2 : 0;
      g.save();
      if (state.lost) g.filter = 'brightness(0.3)'; // закоптился после взрыва
      Sprites.drawFurball(g, px + T / 2, py + T - 4 - bob, Sprites.HERO, {
        look,
        helmet: true,
        walk: this.walkPhase,
      });
      g.restore();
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

        if (e.kind === 'zap') {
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
            g.fillRect(cx - T * 1.5, cy - T * 1.5, T * 3, T * 3);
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

  window.Renderer = Renderer;
})();
