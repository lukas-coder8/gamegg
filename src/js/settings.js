class Settings {
  constructor({ show, back, changed, brought, overlay, hide }) {
    Object.assign(this, { show, back, changed, brought, overlay, hide });
    this.$ = (id) => document.getElementById(id);
    this.tab = 'sound';
    this.waiting = null;
    const $ = this.$;
    for (const b of document.querySelectorAll('#setTabs button')) b.onclick = () => this.open(b.dataset.tab);
    $('setBack').onclick = () => this.back();
    const app = window.GameApp;
    if (app && app.switchMode) {
      document.querySelector('#setTabs [data-tab="mode"]').hidden = false;
      $('setTabs').classList.add('many');
      $('modeText').textContent = app.trial ? 'Сейчас ты обычный игрок' : 'Сейчас ты разработчик';
      $('modeBtn').textContent = app.trial ? 'Стать разработчиком' : 'Стать игроком';
      $('modeNote').textContent = app.trial ? 'Сохранения разработчика на месте, здесь их не видно' : 'Уровни закрыты, всё с нуля, свои отдельные сохранения';
      $('modeBtn').onclick = () => { $('modeBtn').disabled = true; app.switchMode(); };
    }
    $('volRange').oninput = () => { Sfx.setVolume(Number($('volRange').value)); this.drawSound(); };
    $('volRange').onchange = () => Sfx.collect();
    $('volDown').onclick = () => this.volume(-10);
    $('volUp').onclick = () => this.volume(10);
    $('volCheck').onchange = () => { Sfx.toggleMute(); this.drawSound(); Sfx.collect(); };
    $('carryOut').onclick = () => this.carryOut();
    $('carryIn').onclick = () => this.carryIn();
    $('btnBring').onclick = () => this.carryIn();
    $('carryFile').onchange = async () => {
      const f = $('carryFile').files[0];
      if (f) this.accept(await f.text());
      $('carryFile').value = '';
    };
    $('keysReset').onclick = () => {
      Keys.set({});
      Progress.setKeys({});
      this.waiting = null;
      this.changed();
      this.drawKeys();
    };
  }

  open(tab = this.tab) {
    this.tab = tab;
    this.waiting = null;
    this.show('settings');
    for (const b of document.querySelectorAll('#setTabs button')) b.classList.toggle('on', b.dataset.tab === tab);
    for (const p of document.querySelectorAll('.setPage')) p.hidden = p.dataset.page !== tab;
    if (tab === 'sound') this.drawSound();
    if (tab === 'keys') this.drawKeys();
    if (tab === 'carry') this.drawCarry();
    if (tab === 'help') Pomosch.draw(this.$('setHelp'));
  }

  say(text) {
    this.$('carrySay').textContent = text;
  }

  async carryOut() {
    const s = Progress.slot(), text = Progress.pack(), saves = window.GameApp && window.GameApp.saves;
    if (!text) return this.say('Сначала выбери игрока: нажми на Фитиля в меню');
    let title = `Лохматый подрыв - ${s.name}.podryv`;
    if (saves) title = await saves.carry(s.name, text);
    else {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([text]));
      a.download = title;
      a.click();
    }
    if (!title) return this.say('Не получилось. Попробуй ещё раз');
    Sfx.win();
    this.say(`Готово! На рабочем столе лежит файл\n«${title}»`);
  }

  async carryIn() {
    const saves = window.GameApp && window.GameApp.saves;
    if (!saves) return this.$('carryFile').click();
    const text = await saves.bring();
    if (text != null) this.accept(text);
  }

  accept(text) {
    const r = Progress.unpack(text);
    if (!this.$('playersScreen').hidden) {
      if (r.error) {
        Sfx.bump();
        return this.overlay('Не тот файл', 'Нужен файл «Лохматый подрыв»\nс другого компьютера.', [['Понятно', this.hide]]);
      }
      Ach.sync();
      this.changed();
      this.brought();
      Sfx.win();
      this.back();
      return this.overlay('Готово!', `${r.name} теперь здесь.\nМожно играть дальше.`, [['Ура!', this.hide]]);
    }
    if (r.error) {
      Sfx.bump();
      return this.say(r.error === 'full' ? 'Все три места заняты. Сначала удали одного игрока' : 'Это не тот файл');
    }
    Ach.sync();
    this.changed();
    this.brought();
    this.drawCarry();
    Sfx.win();
    this.say(`Готово! ${r.name} теперь здесь, можно играть дальше`);
  }

  drawCarry() {
    this.say('');
    const g = this.$('carryArt').getContext('2d'), A = Komiks.art, s = Progress.slot();
    g.setTransform(2, 0, 0, 2, 0, 0);
    g.clearRect(0, 0, 720, 165);
    const box = (x, y, w, h, r, c, l = 3.5) => { g.beginPath(); g.roundRect(x, y, w, h, r); A.sh(g, c, l); };
    const face = (x, y, k) => { g.save(); g.translate(x, y); g.scale(k, k); Sprites.drawFurball(g, 0, 0, Sprites.HERO, { helmet: true, cheer: true, armsUp: true }); g.restore(); };
    const shine = (x, y, w, h) => { const q = g.createLinearGradient(0, y, 0, y + h); q.addColorStop(0, '#8fd4f8'); q.addColorStop(1, '#6cc060'); box(x, y, w, h, 4, q, 3); };
    box(62, 8, 156, 108, 9, '#d8d2c4'); shine(74, 19, 132, 84); face(140, 97, 1.7);
    box(126, 116, 28, 16, 2, '#b8b0a0'); box(96, 130, 88, 11, 5, '#d8d2c4');
    box(232, 34, 42, 106, 6, '#c8c0b0'); box(240, 46, 26, 7, 2, '#5a5248', 2.4); box(240, 59, 26, 7, 2, '#5a5248', 2.4); A.E(g, 253, 118, 6); A.sh(g, '#6ae05a', 2.6);
    box(502, 14, 156, 104, 9, '#5a6478'); shine(513, 24, 134, 82); face(580, 100, 1.7);
    g.beginPath(); g.moveTo(502, 120); g.lineTo(658, 120); g.lineTo(686, 146); g.lineTo(474, 146); g.closePath(); A.sh(g, '#8a94a8', 3.5); for (let i = 0; i < 9; i++) box(504 + i * 17, 127, 12, 5, 1.5, '#4a5264', 1.6);
    const arrow = (x) => { g.beginPath(); g.moveTo(x, 66); g.lineTo(x + 26, 66); g.lineTo(x + 26, 52); g.lineTo(x + 52, 77); g.lineTo(x + 26, 102); g.lineTo(x + 26, 88); g.lineTo(x, 88); g.closePath(); A.sh(g, '#ffd040', 3.6); };
    arrow(288); arrow(434);
    g.beginPath(); g.moveTo(352, 30); g.lineTo(402, 30); g.lineTo(424, 52); g.lineTo(424, 124); g.lineTo(352, 124); g.closePath(); A.sh(g, '#fff6e0', 3.5); g.beginPath(); g.moveTo(402, 30); g.lineTo(402, 52); g.lineTo(424, 52); g.closePath(); A.sh(g, '#e0cfa0', 3);
    face(388, 98, 1.25);
    if (s) { g.fillStyle = '#2a1404'; g.font = '900 13px "Arial Black", Arial, sans-serif'; g.textAlign = 'center'; g.fillText(s.name, 388, 118, 64); }
  }

  volume(d) {
    Sfx.setVolume(Sfx.getVolume() + d);
    this.drawSound();
    Sfx.collect();
  }

  drawSound() {
    const on = !Sfx.isMuted();
    this.$('volRange').value = Sfx.getVolume();
    this.$('volValue').textContent = `${Sfx.getVolume()}%`;
    this.$('volCheck').checked = on;
    this.$('volRow').classList.toggle('off', !on);
    this.$('volValue').classList.toggle('off', !on);
    this.changed();
  }

  drawKeys() {
    const box = this.$('setKeys');
    box.innerHTML = '';
    const ARROW = { up: '↑', down: '↓', left: '←', right: '→' };
    for (const [id, name] of Keys.ACTIONS) {
      if (id === 'hint') continue;
      const gifts = id === 'gift' && [['труба', 'fog'], ['дудка', 'ф'], ['цветок', 'Цц']].filter((x) => Pomosch.met(x[1])).map((x) => x[0]).join(', ');
      if (gifts === '') continue;
      const row = document.createElement('div');
      row.className = 'keyRow';
      const t = document.createElement('span');
      t.textContent = gifts ? gifts[0].toUpperCase() + gifts.slice(1) : name;
      row.append(t);
      if (ARROW[id]) {
        const k = document.createElement('kbd');
        k.textContent = ARROW[id];
        row.append(k);
      }
      const b = document.createElement('button');
      b.className = 'keyBtn' + (this.waiting === id ? ' wait' : '');
      b.textContent = this.waiting === id ? 'Нажми…' : Keys.label(id);
      b.onclick = () => { this.waiting = this.waiting === id ? null : id; this.drawKeys(); };
      row.append(b);
      box.append(row);
    }
  }

  onKey(e, code) {
    if (this.waiting) {
      e.preventDefault();
      if (e.repeat) return;
      if (code !== 'Escape') {
        if (!Keys.allowed(code)) {
          Sfx.bump();
          return;
        }
        Keys.assign(this.waiting, code);
        Progress.setKeys(Keys.get());
        this.changed();
        Sfx.click();
      }
      this.waiting = null;
      this.drawKeys();
      return;
    }
    if (this.tab === 'help' && (code === 'ArrowLeft' || code === 'ArrowRight')) Pomosch.step(code === 'ArrowLeft' ? -1 : 1, this.$('setHelp'));
    if (code === 'Escape') this.back();
  }
}
