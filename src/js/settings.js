class Settings {
  constructor({ show, back, changed, overlay, hide }) {
    Object.assign(this, { show, back, changed, overlay, hide });
    this.$ = (id) => document.getElementById(id);
    this.tab = 'sound';
    this.waiting = null;
    const $ = this.$;
    for (const b of document.querySelectorAll('#setTabs button')) b.onclick = () => this.open(b.dataset.tab);
    $('setBack').onclick = () => this.back();
    $('volRange').oninput = () => { Sfx.setVolume(Number($('volRange').value)); this.drawSound(); };
    $('volRange').onchange = () => Sfx.collect();
    $('volDown').onclick = () => this.volume(-10);
    $('volUp').onclick = () => this.volume(10);
    $('volMute').onclick = () => { Sfx.toggleMute(); this.drawSound(); };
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
    if (tab === 'help') UI.buildHelp(this.$('setHelp'));
  }

  volume(d) {
    Sfx.setVolume(Sfx.getVolume() + d);
    this.drawSound();
    Sfx.collect();
  }

  drawSound() {
    const on = !Sfx.isMuted() && Sfx.getVolume() > 0;
    this.$('volRange').value = on ? Sfx.getVolume() : 0;
    this.$('volValue').textContent = on ? `${Sfx.getVolume()}%` : 'выкл';
    this.$('volMute').textContent = on ? 'Выключить звук' : 'Включить звук';
    this.changed();
  }

  drawKeys() {
    const box = this.$('setKeys');
    box.innerHTML = '';
    const ARROW = { up: '↑', down: '↓', left: '←', right: '→' };
    for (const [id, name] of Keys.ACTIONS) {
      const row = document.createElement('div');
      row.className = 'keyRow';
      const t = document.createElement('span');
      t.textContent = name;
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
    if (code === 'Escape') this.back();
  }
}
