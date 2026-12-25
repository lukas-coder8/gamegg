window.Podyom = (() => {
  const W = 300, H = 210, INK = '#1e140c';
  const HAIR = { 5: 'Ирокез!', 10: 'Шапка волос!', 15: 'Львиная грива!', 20: 'Снова лохматый!' };
  const LINES = ['Ой! Что-то выросло!', 'Ещё один клок на месте!', 'Чешется — значит, растёт!', 'Опа! Уже теплее!', 'Так-так, а это откуда?', 'Растёт как на дрожжах!', 'Скоро понадобится расчёска!'];
  const ease = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : 1 + 2.7 * (t - 1) ** 3 + 1.7 * (t - 1) ** 2);
  let run = 0;

  const text = (level) => HAIR[level] || LINES[(level * 3) % LINES.length];

  function draw(g, level, t, from = level - 1) {
    const hero = Sprites.HERO, awake = t > 0.9, pop = t - 1.5, big = !!HAIR[level], cx = W / 2, foot = 186;
    g.clearRect(0, 0, W, H);
    const q = g.createRadialGradient(cx, 110, 10, cx, 110, 130);
    q.addColorStop(0, awake ? '#fff3b8' : '#5a6ab0'); q.addColorStop(1, awake ? '#ffc65a' : '#2c3668');
    g.fillStyle = q; g.beginPath(); g.roundRect(2, 2, W - 4, H - 4, 14); g.fill();
    g.save(); g.clip();
    if (awake) {
      g.translate(cx, 118); g.rotate(t * 0.18); g.fillStyle = 'rgba(255,255,255,0.32)';
      for (let i = 0; i < 12; i++) { g.rotate(Math.PI / 6); g.beginPath(); g.moveTo(0, 0); g.lineTo(-22, -220); g.lineTo(22, -220); g.fill(); }
    }
    g.restore();
    g.lineWidth = 4; g.strokeStyle = INK; g.beginPath(); g.roundRect(2, 2, W - 4, H - 4, 14); g.stroke();
    g.fillStyle = 'rgba(30,20,12,0.28)'; g.beginPath(); g.ellipse(cx, foot, 46, 8, 0, 0, 7); g.fill();
    const jump = awake && t < 1.25 ? Math.sin((t - 0.9) / 0.35 * Math.PI) * 16 : pop > 0 && pop < 0.3 ? -4 : pop > 0.8 ? Math.abs(Math.sin(pop * 4)) * (big ? 9 : 5) : 0;
    const squash = pop > 0 && pop < 0.35 ? 1 - Math.sin(pop / 0.35 * Math.PI) * 0.1 : 1;
    g.save(); g.beginPath(); g.roundRect(4, 4, W - 8, H - 8, 12); g.clip(); g.translate(cx, foot - jump); g.scale(3.1 / squash, 3.1 * squash);
    const was = Sprites.asleep; Sprites.asleep = null;
    const stage = pop > 0 ? level : from;
    Sprites.drawFurball(g, 0, 0, awake && pop < 0.75 ? { ...hero, mood: 'wow' } : hero, { look: pop < 0.75 && awake ? { x: 0, y: 0 } : { x: 0, y: 1 }, grow: stage, from, pop: pop > 0 && pop < 2.2 ? ease(pop / 0.45) : null, shine: Math.max(0, Math.min(0.62, (2.1 - pop) * 0.5)), asleep: !awake, cheer: pop >= 0.75, armsUp: pop >= 0.75, wave: t * 6 });
    Sprites.asleep = was;
    g.restore();
    if (pop > 0 && pop < 1.1) {
      const k = pop / 1.1, y = level <= 10 ? 78 : level <= 15 ? 112 : 140;
      for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283 + level, r = 26 + ease(Math.min(1, k * 1.8)) * 48; g.globalAlpha = 1 - k; g.fillStyle = i % 2 ? '#fff' : '#ffe27a'; g.beginPath(); g.arc(cx + Math.cos(a) * r, y + Math.sin(a) * r * 0.75, 9 * (1 - k * 0.6), 0, 7); g.fill(); }
      g.globalAlpha = 1;
      g.save(); g.translate(cx + 82, 48); g.rotate(0.14); const z = ease(Math.min(1, pop * 5)); g.scale(z, z);
      g.font = '900 34px "Arial Black", Arial, sans-serif'; g.textAlign = 'center'; g.lineJoin = 'round'; g.lineWidth = 8; g.strokeStyle = INK; g.strokeText('ПЫХ!', 0, 0); g.fillStyle = '#ffd23a'; g.fillText('ПЫХ!', 0, 0); g.restore();
    }
  }

  function play(cv, level, from = level - 1) {
    const id = ++run, k = 2, t0 = performance.now(); let snd = 0;
    cv.width = W * k; cv.height = H * k; cv.hidden = false;
    const g = cv.getContext('2d'); g.scale(k, k);
    const step = () => {
      if (id !== run || cv.hidden || cv.closest('[hidden]')) return;
      const t = (performance.now() - t0) / 1000;
      if (t > 1.5 && !snd) { snd = 1; if (window.Sfx && Sfx.puff) Sfx.puff(!!HAIR[level]); }
      draw(g, level, t, from);
      requestAnimationFrame(step);
    };
    draw(g, level, 0, from);
    requestAnimationFrame(step);
  }

  function stop(cv) { run++; cv.hidden = true; }

  return { play, stop, draw, text, W, H, HAIR };
})();
