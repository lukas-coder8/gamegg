// Звуки генерируются кодом через Web Audio — никаких чужих файлов.
// Простые «синтезаторные» звуки как раз в духе игр тех лет.
(function () {
  let ctx = null;
  let master = null;
  let noise = null;
  let muted = localStorage.getItem('gamegg.muted') === '1';
  let volume = Number(localStorage.getItem('gamegg.volume') ?? 60);
  if (!(volume >= 0 && volume <= 100)) volume = 60;
  const level = () => (muted ? 0 : 0.5 * volume / 100);

  // Браузер разрешает звук только после действия игрока,
  // поэтому включаем его при первом нажатии клавиши или клике.
  function ensure() {
    if (ctx) return ctx;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = level();
    master.connect(ctx.destination);
    // Две секунды белого шума — основа для взрывов и шипения.
    noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const d = noise.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    return ctx;
  }
  window.addEventListener('keydown', ensure, { once: false });
  window.addEventListener('mousedown', ensure, { once: false });
  document.addEventListener('click', (e) => {
    const el = e.target.closest && e.target.closest('button, .dot');
    if (!el || el.closest('#editorScreen') || el.classList.contains('off') || el.disabled) return;
    if (el.matches('.chapArrow, .dot, .lsPager button')) Sfx.flip();
    else Sfx.click();
  });

  function noiseBurst({ dur, from, to, type = 'lowpass', vol = 1, q = 1, delay = 0 }) {
    if (!ensure()) return;
    const t = ctx.currentTime + delay;
    const src = ctx.createBufferSource();
    src.buffer = noise;
    const f = ctx.createBiquadFilter();
    f.type = type;
    f.Q.value = q;
    f.frequency.setValueAtTime(from, t);
    f.frequency.exponentialRampToValueAtTime(to, t + dur);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(vol, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
    src.connect(f).connect(gain).connect(master);
    src.start(t);
    src.stop(t + dur);
  }

  function tone({ freq, to = freq, dur, type = 'square', vol = 0.3, delay = 0 }) {
    if (!ensure()) return;
    const t = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    osc.frequency.exponentialRampToValueAtTime(to, t + dur);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(vol, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
    osc.connect(gain).connect(master);
    osc.start(t);
    osc.stop(t + dur);
  }

  const Sfx = {
    step() {
      tone({ freq: 220, to: 180, dur: 0.05, type: 'triangle', vol: 0.12 });
    },
    push() {
      noiseBurst({ dur: 0.12, from: 600, to: 200, vol: 0.5 });
    },
    clang() {
      [523, 1318, 2093, 2794].forEach((f, i) => tone({ freq: f, to: f * 0.99, dur: 0.9 - i * 0.15, type: 'triangle', vol: 0.22 - i * 0.04, delay: 0.12 }));
    },
    bump() {
      tone({ freq: 110, to: 80, dur: 0.08, type: 'triangle', vol: 0.2 });
    },
    detonate() {
      // ручка с лязгом уходит вниз, по проводам трещит искра
      tone({ freq: 160, to: 70, dur: 0.12, type: 'square', vol: 0.25 });
      noiseBurst({ dur: 0.06, from: 2500, to: 900, type: 'bandpass', vol: 0.7, q: 3 });
      noiseBurst({ dur: 0.4, from: 7000, to: 5000, type: 'highpass', vol: 0.2 });
    },
    explosion() {
      noiseBurst({ dur: 1.2, from: 1800, to: 60, vol: 1.6 });
      tone({ freq: 90, to: 30, dur: 0.6, type: 'sine', vol: 0.9 });
    },
    collect() {
      // звонкое «дзынь» монетки
      tone({ freq: 988, dur: 0.07, type: 'square', vol: 0.12 });
      tone({ freq: 1319, dur: 0.16, type: 'square', vol: 0.12, delay: 0.06 });
    },
    splash() {
      noiseBurst({ dur: 0.35, from: 1200, to: 250, type: 'bandpass', vol: 0.8, q: 1.5 });
      tone({ freq: 420, to: 180, dur: 0.15, type: 'sine', vol: 0.2 });
    },
    crack() {
      // сук трещит и щёлкает, обломки падают в воду
      noiseBurst({ dur: 0.08, from: 3000, to: 1200, type: 'bandpass', vol: 0.9, q: 4 });
      noiseBurst({ dur: 0.05, from: 4000, to: 2000, type: 'bandpass', vol: 0.7, q: 6 });
      noiseBurst({ dur: 0.35, from: 1100, to: 250, type: 'bandpass', vol: 0.5, q: 1.5 });
    },
    plate() {
      // каменная плита глухо щёлкает
      tone({ freq: 140, to: 90, dur: 0.1, type: 'square', vol: 0.2 });
      noiseBurst({ dur: 0.05, from: 900, to: 400, vol: 0.4 });
    },
    freed() {
      // весёлое «ура» — короткая восходящая мелодия
      [523, 659, 784].forEach((f, i) =>
        tone({ freq: f, dur: 0.12, type: 'square', vol: 0.15, delay: 0.25 + i * 0.08 })
      );
    },
    win() {
      [523, 659, 784, 1047, 784, 1047].forEach((f, i) =>
        tone({ freq: f, dur: 0.18, type: 'square', vol: 0.15, delay: i * 0.11 })
      );
    },
    lose() {
      [392, 330, 262, 196].forEach((f, i) =>
        tone({ freq: f, to: f * 0.97, dur: 0.25, type: 'triangle', vol: 0.3, delay: 0.3 + i * 0.2 })
      );
    },
    lily() {
      tone({ freq: 300, to: 520, dur: 0.09, type: 'sine', vol: 0.25 });
      noiseBurst({ dur: 0.12, from: 900, to: 400, type: 'bandpass', vol: 0.25, q: 2 });
    },
    reeds() {
      noiseBurst({ dur: 0.3, from: 5000, to: 2500, type: 'highpass', vol: 0.35 });
    },
    current() {
      for (let i = 0; i < 3; i++) tone({ freq: 260 + i * 60, to: 180, dur: 0.08, type: 'sine', vol: 0.12, delay: i * 0.07 });
    },
    drain() {
      noiseBurst({ dur: 1.4, from: 900, to: 120, vol: 0.9 });
      noiseBurst({ dur: 1.0, from: 3000, to: 600, type: 'bandpass', vol: 0.4, q: 1 });
    },
    sand() {
      noiseBurst({ dur: 0.25, from: 2500, to: 700, type: 'bandpass', vol: 0.4, q: 1.2 });
    },
    cart() {
      tone({ freq: 70, to: 55, dur: 0.6, type: 'sawtooth', vol: 0.18 });
      for (let i = 0; i < 4; i++) noiseBurst({ dur: 0.04, from: 3000, to: 1500, type: 'bandpass', vol: 0.4, q: 5 });
      tone({ freq: 1400, to: 1300, dur: 0.25, type: 'square', vol: 0.05, delay: 0.3 });
    },
    rock() {
      tone({ freq: 120, to: 40, dur: 0.35, type: 'sine', vol: 0.8 });
      noiseBurst({ dur: 0.4, from: 700, to: 80, vol: 0.9 });
    },
    lampClick() {
      noiseBurst({ dur: 0.03, from: 5000, to: 3000, type: 'bandpass', vol: 0.5, q: 6 });
    },
    lampOut() {
      noiseBurst({ dur: 0.05, from: 6000, to: 4000, type: 'bandpass', vol: 0.5, q: 6 });
      tone({ freq: 900, to: 200, dur: 0.2, type: 'sine', vol: 0.12, delay: 0.04 });
    },
    gate() {
      for (let i = 0; i < 5; i++) tone({ freq: 340 - i * 20, dur: 0.05, type: 'square', vol: 0.1, delay: i * 0.06 });
      noiseBurst({ dur: 0.1, from: 2000, to: 800, type: 'bandpass', vol: 0.4, q: 3 });
    },
    puff(big) {
      noiseBurst({ dur: 0.18, from: 700, to: 2600, vol: 0.4 });
      tone({ freq: 300, to: 900, dur: 0.16, type: 'triangle', vol: 0.3 });
      if (big) [659, 784, 1047, 1319].forEach((f, i) => tone({ freq: f, dur: 0.14, type: 'square', vol: 0.12, delay: 0.2 + i * 0.09 }));
    },
    place() {
      tone({ freq: 200, to: 120, dur: 0.08, type: 'triangle', vol: 0.3 });
    },
    beep() {
      tone({ freq: 1200, dur: 0.07, type: 'square', vol: 0.12 });
      tone({ freq: 1600, dur: 0.12, type: 'square', vol: 0.12, delay: 0.1 });
      noiseBurst({ dur: 0.2, from: 6000, to: 3000, type: 'highpass', vol: 0.12, delay: 0 });
    },
    caught() {
      for (let i = 0; i < 3; i++) {
        tone({ freq: 700, to: 950, dur: 0.18, type: 'sawtooth', vol: 0.12, delay: i * 0.36 });
        tone({ freq: 950, to: 700, dur: 0.18, type: 'sawtooth', vol: 0.12, delay: i * 0.36 + 0.18 });
      }
    },
    hatch() {
      tone({ freq: 180, to: 90, dur: 0.15, type: 'square', vol: 0.25 });
      noiseBurst({ dur: 0.08, from: 2500, to: 1000, type: 'bandpass', vol: 0.6, q: 4 });
    },
    gulp() {
      for (let i = 0; i < 3; i++) tone({ freq: 180 + i * 40, to: 420 + i * 60, dur: 0.09, type: 'sine', vol: 0.4, delay: i * 0.12 });
      tone({ freq: 700, to: 1500, dur: 0.35, type: 'triangle', vol: 0.12, delay: 0.38 });
    },
    dieGuard() {
      noiseBurst({ dur: 0.25, from: 500, to: 1400, type: 'bandpass', vol: 0.7, q: 2 });
      tone({ freq: 330, to: 660, dur: 0.16, type: 'sawtooth', vol: 0.16, delay: 0.2 });
      for (let i = 0; i < 3; i++) tone({ freq: 2100, to: 2250, dur: 0.12, type: 'square', vol: 0.08, delay: 0.42 + i * 0.16 });
    },
    dieBlast() {
      tone({ freq: 600, to: 120, dur: 0.5, type: 'sawtooth', vol: 0.12 });
      tone({ freq: 1800, to: 1700, dur: 0.6, type: 'sine', vol: 0.05, delay: 0.1 });
    },
    dieDrown() {
      for (let i = 0; i < 5; i++) tone({ freq: 500 + i * 90, to: 900 + i * 90, dur: 0.06, type: 'sine', vol: 0.15, delay: 0.1 + i * 0.11 });
      noiseBurst({ dur: 0.5, from: 1200, to: 200, type: 'bandpass', vol: 0.6, q: 1.2 });
    },
    dieLava() {
      noiseBurst({ dur: 1.1, from: 6000, to: 1500, type: 'highpass', vol: 0.5 });
      tone({ freq: 500, to: 140, dur: 0.6, type: 'triangle', vol: 0.18, delay: 0.05 });
      for (let i = 0; i < 4; i++) tone({ freq: 160 + i * 30, to: 90, dur: 0.07, type: 'sine', vol: 0.18, delay: 0.3 + i * 0.13 });
    },
    dieShock() {
      for (let i = 0; i < 7; i++) {
        tone({ freq: 120, to: 118, dur: 0.06, type: 'sawtooth', vol: 0.22, delay: i * 0.08 });
        noiseBurst({ dur: 0.04, from: 7000, to: 4000, type: 'highpass', vol: 0.5, delay: i * 0.08 + 0.02 });
      }
      tone({ freq: 900, to: 200, dur: 0.35, type: 'square', vol: 0.08, delay: 0.6 });
    },
    dieSand() {
      noiseBurst({ dur: 0.9, from: 1800, to: 300, type: 'bandpass', vol: 0.6, q: 1 });
      tone({ freq: 400, to: 150, dur: 0.6, type: 'triangle', vol: 0.15 });
    },
    dieCrush() {
      tone({ freq: 90, to: 40, dur: 0.3, type: 'sine', vol: 0.9 });
      noiseBurst({ dur: 0.25, from: 900, to: 120, vol: 0.9 });
      tone({ freq: 1400, to: 300, dur: 0.25, type: 'square', vol: 0.08, delay: 0.15 });
    },
    hot() {
      noiseBurst({ dur: 0.35, from: 7000, to: 3000, type: 'highpass', vol: 0.4 });
      tone({ freq: 520, to: 1150, dur: 0.11, type: 'square', vol: 0.16 });
      tone({ freq: 1150, to: 700, dur: 0.16, type: 'square', vol: 0.14, delay: 0.11 });
    },
    steam() {
      noiseBurst({ dur: 0.55, from: 5200, to: 2200, type: 'highpass', vol: 0.55, delay: 0.18 });
      tone({ freq: 220, to: 900, dur: 0.35, type: 'triangle', vol: 0.25, delay: 0.2 });
    },
    cord(left) {
      noiseBurst({ dur: 0.09, from: 6000, to: 4200, type: 'highpass', vol: 0.18 });
      if (left <= 5) tone({ freq: 880, dur: 0.07, type: 'square', vol: 0.1 });
    },
    snuff() {
      noiseBurst({ dur: 0.6, from: 3600, to: 500, type: 'bandpass', vol: 0.5 });
      [660, 880, 1320].forEach((f, i) => tone({ freq: f, dur: 0.16, type: 'triangle', vol: 0.28, delay: 0.15 + i * 0.1 }));
    },
    pipe(awake) {
      const n = awake ? [1500, 2100, 1700, 2500] : [2300, 1600, 1100];
      n.forEach((f, i) => tone({ freq: f, to: f * 1.12, dur: 0.12, type: 'sine', vol: 0.3, delay: i * 0.11 }));
      if (awake) for (let i = 0; i < 3; i++) tone({ freq: 900, to: 500, dur: 0.09, type: 'sawtooth', vol: 0.16, delay: 0.55 + i * 0.12 });
    },
    palm() {
      noiseBurst({ dur: 0.35, from: 1400, to: 500, type: 'bandpass', vol: 0.5 });
      noiseBurst({ dur: 0.3, from: 600, to: 160, vol: 0.9, delay: 0.5 });
      tone({ freq: 120, to: 55, dur: 0.25, type: 'triangle', vol: 0.5, delay: 0.5 });
    },
    scope() {
      for (let i = 0; i < 3; i++) noiseBurst({ dur: 0.03, from: 3200, to: 2000, type: 'bandpass', vol: 0.4, delay: i * 0.07 });
    },
    look() {
      noiseBurst({ dur: 0.5, from: 700, to: 2600, type: 'bandpass', vol: 0.3 });
    },
    wheel() {
      for (let i = 0; i < 4; i++) noiseBurst({ dur: 0.03, from: 1800, to: 900, type: 'bandpass', vol: 0.4, delay: i * 0.05 });
      tone({ freq: 95, to: 60, dur: 0.6, type: 'sawtooth', vol: 0.12, delay: 0.1 });
      noiseBurst({ dur: 0.5, from: 500, to: 220, vol: 0.5, delay: 0.12 });
    },
    crane() {
      tone({ freq: 70, to: 120, dur: 0.5, type: 'sawtooth', vol: 0.16 });
      for (let i = 0; i < 5; i++) noiseBurst({ dur: 0.04, from: 2600, to: 1400, type: 'bandpass', vol: 0.35, delay: 0.08 + i * 0.1 });
      tone({ freq: 160, to: 60, dur: 0.16, type: 'triangle', vol: 0.4, delay: 0.6 });
    },
    purr() {
      tone({ freq: 620, to: 980, dur: 0.14, type: 'triangle', vol: 0.3 });
      tone({ freq: 980, to: 560, dur: 0.24, type: 'triangle', vol: 0.3, delay: 0.14 });
    },
    hiss() {
      noiseBurst({ dur: 0.35, from: 5200, to: 3000, type: 'bandpass', vol: 0.6 });
      tone({ freq: 1300, to: 700, dur: 0.3, type: 'sawtooth', vol: 0.12, delay: 0.05 });
    },
    chomp() {
      noiseBurst({ dur: 0.07, from: 2600, to: 500, vol: 0.8 });
      noiseBurst({ dur: 0.08, from: 2000, to: 400, vol: 0.6, delay: 0.13 });
      tone({ freq: 170, to: 85, dur: 0.14, type: 'triangle', vol: 0.45 });
    },
    spit() {
      noiseBurst({ dur: 0.13, from: 900, to: 4200, type: 'bandpass', vol: 0.8 });
      tone({ freq: 160, to: 620, dur: 0.15, type: 'triangle', vol: 0.35 });
    },
    sizzle() {
      noiseBurst({ dur: 0.7, from: 7000, to: 2500, type: 'highpass', vol: 0.45 });
      tone({ freq: 220, to: 120, dur: 0.12, type: 'sine', vol: 0.2, delay: 0.1 });
    },
    knife(on) {
      noiseBurst({ dur: 0.05, from: 3200, to: 1400, type: 'bandpass', vol: 0.7, q: 3 });
      tone({ freq: on ? 190 : 260, to: on ? 320 : 130, dur: 0.09, type: 'square', vol: 0.12 });
      noiseBurst({ dur: 0.04, from: 1800, to: 700, type: 'bandpass', vol: 0.6, q: 4, delay: 0.07 });
    },
    zapOn() {
      tone({ freq: 60, to: 120, dur: 0.25, type: 'sawtooth', vol: 0.18 });
      noiseBurst({ dur: 0.15, from: 8000, to: 4000, type: 'highpass', vol: 0.4, delay: 0.05 });
    },
    zapOff() {
      tone({ freq: 120, to: 40, dur: 0.35, type: 'sawtooth', vol: 0.18 });
      noiseBurst({ dur: 0.04, from: 4000, to: 2500, type: 'bandpass', vol: 0.5, q: 5 });
    },
    tick() {
      tone({ freq: 700, to: 600, dur: 0.03, type: 'square', vol: 0.05 });
    },
    spot() {
      tone({ freq: 180, to: 220, dur: 0.12, type: 'triangle', vol: 0.06 });
    },
    barrel() {
      noiseBurst({ dur: 1.4, from: 1400, to: 40, vol: 1.8 });
      tone({ freq: 70, to: 25, dur: 0.8, type: 'sine', vol: 1 });
      noiseBurst({ dur: 0.5, from: 5000, to: 1500, type: 'bandpass', vol: 0.4, q: 1, delay: 0.15 });
    },
    click() {
      tone({ freq: 320, to: 260, dur: 0.05, type: 'triangle', vol: 0.18 });
      noiseBurst({ dur: 0.03, from: 2500, to: 1200, type: 'bandpass', vol: 0.3, q: 3 });
    },
    flip() {
      noiseBurst({ dur: 0.14, from: 3000, to: 900, type: 'bandpass', vol: 0.35, q: 1.5 });
      tone({ freq: 260, to: 340, dur: 0.08, type: 'triangle', vol: 0.12 });
    },
    die(by) {
      const f = { guard: 'dieGuard', blast: 'dieBlast', drown: 'dieDrown', lava: 'dieLava', shock: 'dieShock', sand: 'dieSand', cart: 'dieCrush', rock: 'dieCrush', bomb: 'barrel' }[by];
      if (f) this[f]();
    },
    ach() {
      [[392, 0, 0.12], [523, 0.13, 0.12], [784, 0.26, 0.5]].forEach(([f, at, dur]) => {
        tone({ freq: f, dur, type: 'square', vol: 0.09, delay: 0.1 + at });
        tone({ freq: f * 2, dur, type: 'triangle', vol: 0.12, delay: 0.1 + at });
      });
    },
    medal(kind) {
      const notes = [[], [523, 659], [523, 659, 784], [523, 659, 784, 1047]][kind] || [];
      notes.forEach((f, i) => tone({ freq: f * 2, dur: 0.22, type: 'triangle', vol: 0.12, delay: 0.9 + i * 0.12 }));
    },
    toggleMute() {
      muted = !muted;
      localStorage.setItem('gamegg.muted', muted ? '1' : '0');
      if (master) master.gain.value = level();
      return muted;
    },
    setVolume(v) {
      volume = Math.max(0, Math.min(100, Math.round(v)));
      localStorage.setItem('gamegg.volume', String(volume));
      if (volume > 0 && muted) {
        muted = false;
        localStorage.setItem('gamegg.muted', '0');
      }
      if (master) master.gain.value = level();
    },
    getVolume() {
      return volume;
    },
    isMuted() {
      return muted;
    },
  };

  window.Sfx = Sfx;
})();
