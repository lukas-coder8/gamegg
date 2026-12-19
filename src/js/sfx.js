// Звуки генерируются кодом через Web Audio — никаких чужих файлов.
// Простые «синтезаторные» звуки как раз в духе игр тех лет.
(function () {
  let ctx = null;
  let master = null;
  let noise = null;
  let muted = localStorage.getItem('gamegg.muted') === '1';

  // Браузер разрешает звук только после действия игрока,
  // поэтому включаем его при первом нажатии клавиши или клике.
  function ensure() {
    if (ctx) return ctx;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = muted ? 0 : 0.5;
    master.connect(ctx.destination);
    // Две секунды белого шума — основа для взрывов и шипения.
    noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const d = noise.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    return ctx;
  }
  window.addEventListener('keydown', ensure, { once: false });
  window.addEventListener('mousedown', ensure, { once: false });

  function noiseBurst({ dur, from, to, type = 'lowpass', vol = 1, q = 1 }) {
    if (!ensure()) return;
    const t = ctx.currentTime;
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
    toggleMute() {
      muted = !muted;
      localStorage.setItem('gamegg.muted', muted ? '1' : '0');
      if (master) master.gain.value = muted ? 0 : 0.5;
      return muted;
    },
    isMuted() {
      return muted;
    },
  };

  window.Sfx = Sfx;
})();
