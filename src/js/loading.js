window.Loading = (function () {
  const W = 960, H = 720;
  const FX = 150, FX2 = 770, FY = 470;
  let cv, g, bg, sign, tip, p = 0, doneAt = 0, onDone, raf, note = '', noteDots = true, last = 0, press = 0, fin = 0;
  const RUN = 2, PRESS = 0.36, SLOW = 0.7;

  function fusePath(q) {
    return { x: FX + (FX2 - FX) * q, y: FY + Math.sin(q * 18) * 6 };
  }

  function outlined(text, x, y, size, lw, fill) {
    g.font = `bold ${size}px ${UI.FONT}`;
    g.textAlign = 'center';
    g.lineWidth = lw;
    g.strokeStyle = '#2a1608';
    g.strokeText(text, x, y);
    g.fillStyle = fill;
    g.fillText(text, x, y);
  }

  function drawTNT(x, y, shake, down) {
    g.save();
    g.translate(x + (Math.random() - 0.5) * shake, y + (Math.random() - 0.5) * shake);
    const top = -128 + down * 30, bar = (a, b, w, h, r, c1, c2) => {
      g.beginPath(); g.roundRect(a, b, w, h, r); g.lineWidth = 6; g.strokeStyle = '#2a1608'; g.stroke();
      const q = g.createLinearGradient(0, b, 0, b + h); q.addColorStop(0, c1); q.addColorStop(1, c2); g.fillStyle = q; g.fill();
    };
    bar(-5, top + 6, 10, -84 - top, 2, '#b8bcc6', '#6a6e78');
    bar(-34, top - 6, 68, 14, 6, '#e8503a', '#9a1c10');
    bar(-14, -92, 28, 10, 3, '#8a8e98', '#4a4e58');
    g.drawImage(UI.plank(110, 84, 9), -55, -84);
    g.lineWidth = 3;
    g.strokeStyle = '#2a1608';
    g.strokeRect(-55, -84, 110, 84);
    g.fillStyle = '#c8281c';
    g.fillRect(-46, -60, 92, 34);
    g.strokeRect(-46, -60, 92, 34);
    g.restore();
    g.save();
    g.translate(x, y);
    g.font = `bold 28px ${UI.FONT}`;
    g.textAlign = 'center';
    g.lineWidth = 5;
    g.strokeStyle = '#3a0a04';
    g.strokeText('ТНТ', 0, -32);
    g.fillStyle = '#fff2c0';
    g.fillText('ТНТ', 0, -32);
    g.restore();
  }

  function frame(now) {
    const time = now / 1000;
    const dt = Math.min(1 / 30, Math.max(0, (now - last) / 1000));
    last = now;
    const v = dt / RUN;
    p = Math.min(1, p + (doneAt || p < SLOW ? v : v * Math.max(0, 0.97 - p) / (0.97 - SLOW)));
    if (doneAt && p >= 1 && !doneAt.bang) {
      press = Math.min(1, press + dt / PRESS);
      if (press >= 1) { doneAt = { bang: true }; fin = 0; }
    }
    if (doneAt && doneAt.bang) fin += dt;

    g.drawImage(bg, 0, 0);
    const vg = g.createRadialGradient(W / 2, H / 2, 200, W / 2, H / 2, 640);
    vg.addColorStop(0, 'rgba(0,0,0,0)');
    vg.addColorStop(1, 'rgba(0,0,0,0.6)');
    g.fillStyle = vg;
    g.fillRect(0, 0, W, H);

    const lx = (W - UI.logo.canvas.width) / 2;
    const ly = 70 + Math.sin(time * 2) * 4;
    g.drawImage(UI.logo.canvas, lx, ly);
    UI.drawSpark(g, lx + UI.logo.spark.x, ly + UI.logo.spark.y, 7, time);

    g.drawImage(UI.plank(810, 40, 12), 105, FY + 30);
    g.lineCap = 'round';
    g.strokeStyle = '#3a2a18';
    g.lineWidth = 6;
    g.beginPath();
    for (let i = 0; i <= 60; i++) {
      const s = fusePath(p + ((1 - p) * i) / 60);
      if (i) g.lineTo(s.x, s.y);
      else g.moveTo(s.x, s.y);
    }
    g.lineTo(FX2 + 20, FY - 10);
    g.stroke();
    g.strokeStyle = '#8a6a40';
    g.lineWidth = 2;
    g.setLineDash([3, 4]);
    g.stroke();
    g.setLineDash([]);
    g.strokeStyle = 'rgba(30,20,10,0.7)';
    g.lineWidth = 3;
    g.beginPath();
    for (let i = 0; i <= 40; i++) {
      const s = fusePath((p * i) / 40);
      if (i) g.lineTo(s.x, s.y);
      else g.moveTo(s.x, s.y);
    }
    g.stroke();

    const bang = doneAt && doneAt.bang;
    drawTNT(FX2 + 70, FY + 30, bang ? 4 : 0, Math.max(0, press - 0.5) * 2);
    const sp = fusePath(p);
    if (!bang) UI.drawSpark(g, sp.x, sp.y, 9, time);
    g.save();
    g.translate(Math.max(FX - 60, sp.x - 70) + press * 52, FY + 30 - Math.sin(Math.min(1, press * 1.05) * Math.PI) * 58);
    g.scale(2.4, 2.4);
    Sprites.drawFurball(g, 0, 0, Sprites.HERO, {
      look: { x: 1, y: 0 },
      walk: press ? 0 : p * RUN * 12,
      armsUp: !bang && press > 0 && press < 0.55,
      cheer: !!bang,
    });
    g.restore();

    g.drawImage(sign, (W - 420) / 2, 580);
    const dots = '.'.repeat(1 + (Math.floor(time * 3) % 3));
    const txt = bang && !note ? 'Готово!' : note ? note + (noteDots && !bang ? dots : '') : 'Поджигаем фитиль' + dots;
    outlined(txt, W / 2, 622, 26, 6, '#fff0c8');
    outlined('Совет: ' + tip, W / 2, 685, 18, 4, '#f3d890');

    if (bang) {
      const k = fin;
      if (k < 0.25) {
        g.fillStyle = `rgba(255,240,190,${1 - k * 4})`;
        g.fillRect(0, 0, W, H);
      }
      if (k > 0.45 && onDone) {
        const cb = onDone;
        onDone = null;
        cb();
        cv.style.opacity = '0';
        setTimeout(() => {
          cancelAnimationFrame(raf);
          cv.remove();
        }, 650);
      }
    }
    raf = requestAnimationFrame(frame);
  }

  function start() {
    cv = document.createElement('canvas');
    cv.id = 'loadCanvas';
    cv.width = W;
    cv.height = H;
    document.getElementById('stage').appendChild(cv);
    g = cv.getContext('2d');
    bg = UI.darkWood(W, H, 7);
    sign = UI.plank(420, 64, 3);
    const list = window.SOVETY || [''];
    tip = list[Math.floor(Math.random() * list.length)];
    last = performance.now();
    raf = requestAnimationFrame(frame);
  }

  function finish(cb) {
    onDone = cb;
    doneAt = { bang: false };
  }

  function status(text) {
    note = String(text || '');
    noteDots = !/нужна/.test(note);
  }

  return { start, finish, status };
})();
