window.Loading = (function () {
  const W = 960, H = 720;
  const FX = 150, FX2 = 770, FY = 470;
  let cv, g, bg, sign, tip, t0, p = 0, doneAt = 0, onDone, raf, note = '', noteDots = true;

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

  function drawTNT(x, y, shake) {
    g.save();
    g.translate(x + (Math.random() - 0.5) * shake, y + (Math.random() - 0.5) * shake);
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
    const el = (now - t0) / 1000;
    if (doneAt) p = Math.min(1, p + 0.05);
    else p = 0.9 * (1 - Math.exp(-el * 1.2));
    if (doneAt && p >= 1 && !doneAt.bang) doneAt = { at: now, bang: true };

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

    g.drawImage(UI.plank(700, 40, 12), 130, FY + 30);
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
    drawTNT(FX2 + 70, FY + 30, bang ? 4 : 0);
    const sp = fusePath(p);
    if (!bang) UI.drawSpark(g, sp.x, sp.y, 9, time);
    g.save();
    g.translate(Math.max(FX - 60, sp.x - 70), FY + 30);
    g.scale(2.4, 2.4);
    Sprites.drawFurball(g, 0, 0, Sprites.HERO, {
      helmet: true,
      look: { x: 1, y: 0 },
      walk: bang ? 0 : time * 12,
      cheer: !!bang,
    });
    g.restore();

    g.drawImage(sign, (W - 420) / 2, 580);
    const dots = '.'.repeat(1 + (Math.floor(time * 3) % 3));
    const txt = bang && !note ? 'Готово!' : note ? note + (noteDots && !bang ? dots : '') : 'Поджигаем фитиль' + dots;
    outlined(txt, W / 2, 622, 26, 6, '#fff0c8');
    outlined('Совет: ' + tip, W / 2, 685, 18, 4, '#f3d890');

    if (bang) {
      const k = (now - doneAt.at) / 1000;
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
    t0 = performance.now();
    raf = requestAnimationFrame(frame);
  }

  function finish(cb) {
    const wait = Math.max(0, 1200 - (performance.now() - t0));
    setTimeout(() => {
      onDone = cb;
      doneAt = {};
    }, wait);
  }

  function status(text) {
    note = String(text || '');
    noteDots = !/нужна/.test(note);
  }

  return { start, finish, status };
})();
