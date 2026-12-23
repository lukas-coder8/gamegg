class Players {
  constructor({ show, overlay, hide, back, changed }) {
    Object.assign(this, { show, overlay, hide, back, changed });
    this.$ = (id) => document.getElementById(id);
    this.editing = null;
    this.look = null;
    this.page = 0;
    this.toasts = [];
    const $ = this.$;
    $('btnTrash').onclick = () => this.askRestore(0);
    $('heroBack').onclick = () => this.leaveHero();
    $('heroDone').onclick = () => this.done();
    $('heroDelete').onclick = () => this.askDelete();
    $('hallBack').onclick = () => this.back();
    $('hallPrev').onclick = () => this.flip(-1);
    $('hallNext').onclick = () => this.flip(1);
    $('toastClose').onclick = () => this.closeToast();
    $('menuPlayer').onclick = () => this.openPlayers();
    $('menuHall').onclick = () => this.openHall();
    Ach.listen((a) => this.toast(a));
  }

  portrait(look, px, opts = {}, bg = '#8fcc5a') {
    const c = Terrain.canvas(px, px);
    this.paint(c, look, opts, bg);
    return c;
  }

  paint(c, look, opts = {}, bg = '#8fcc5a') {
    const g = c.getContext('2d');
    const px = c.width;
    g.setTransform(1, 0, 0, 1, 0, 0);
    const sky = g.createLinearGradient(0, 0, 0, px);
    sky.addColorStop(0, '#9fdcf6');
    sky.addColorStop(0.72, '#dff3d8');
    sky.addColorStop(0.73, bg);
    sky.addColorStop(1, '#5f9c34');
    g.fillStyle = sky;
    g.fillRect(0, 0, px, px);
    const k = px / 48;
    g.scale(k, k);
    Sprites.drawFurball(g, 24, 43, Sprites.heroOf(look), { helmet: true, ...opts });
  }

  el(tag, cls, text) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }

  where(i) {
    const s = Progress.summary(i);
    if (!s.chapter) return ['', ''];
    if (s.all) return ['Всё пройдено!', ''];
    return [s.chapter, `${s.section === 'tutorial' ? 'обучение' : 'уровень'} ${s.number}`];
  }

  openPlayers() {
    this.show('players');
    const box = this.$('playersList');
    box.innerHTML = '';
    Progress.slots().forEach((s, i) => {
      const card = this.el('div', 'person');
      const main = this.el('button', 'personBtn');
      card.append(main);
      if (!s) {
        main.classList.add('empty');
        main.append(this.el('div', 'plus', '+'), this.el('div', 'nm', 'Новый'));
        main.onclick = () => this.openHero(i, true);
      } else {
        const [ch, lv] = this.where(i);
        const face = this.portrait(s.look, 264);
        face.className = 'face';
        const gold = this.el('div', 'gold');
        gold.append(this.el('i'), this.el('span', '', Progress.summary(i).golds));
        main.append(face, this.el('div', 'nm', s.name), ...(lv ? [this.el('div', 'go', 'Продолжить:')] : []), this.el('div', 'ch', ch), this.el('div', 'lv', lv), gold);
        main.onclick = () => { Progress.choose(i); this.changed(); Ach.sync(); this.back(); };
        const ed = this.el('button', 'plankBtn change', 'Изменить');
        ed.onclick = () => this.openHero(i, false);
        card.append(ed);
      }
      box.append(card);
    });
    this.$('btnTrash').hidden = !Progress.trash().length;
  }

  openHero(i, isNew) {
    const s = Progress.slots()[i];
    this.editing = { i, isNew };
    this.look = { ...Sprites.LOOK, ...(s && s.look) };
    if (isNew) {
      const used = Progress.slots().filter(Boolean).map((p) => p.look.fur);
      this.look.fur = Object.keys(Sprites.FURS).find((f) => !used.includes(f)) || 'blue';
    }
    this.$('heroTitle').textContent = isNew ? 'Новый игрок' : 'Изменить игрока';
    this.$('heroName').value = s ? s.name : '';
    this.$('heroName').placeholder = 'Фитиль';
    this.$('heroDelete').hidden = isNew;
    this.show('hero');
    this.drawHero();
    if (isNew) this.$('heroName').focus();
  }

  drawHero() {
    const look = this.look;
    this.paint(this.$('heroBig'), look);
    this.drawField();
    const sets = { fur: Sprites.FURS, eyes: Sprites.EYES, mood: Sprites.MOODS, coat: Sprites.COATS };
    for (const row of document.querySelectorAll('#heroForm [data-pick]')) {
      const kind = row.dataset.pick;
      const box = row.querySelector('div');
      box.innerHTML = '';
      for (const id of Object.keys(sets[kind])) {
        const b = this.el('button', 'pick' + (look[kind] === id ? ' on' : ''));
        const name = Array.isArray(sets[kind][id]) ? sets[kind][id][0] : sets[kind][id];
        b.setAttribute('aria-label', name);
        const c = Terrain.canvas(104, 104);
        const g = c.getContext('2d');
        g.fillStyle = '#e8d2a0';
        g.fillRect(0, 0, 104, 104);
        const hero = Sprites.heroOf({ ...look, [kind]: id });
        const [k, x, y] = kind === 'eyes' ? [5, 52, 164] : kind === 'mood' ? [3.7, 52, 124] : [2.45, 52, 102];
        g.translate(x, y);
        g.scale(k, k);
        Sprites.drawFurball(g, 0, 0, hero, { helmet: kind !== 'mood' && kind !== 'eyes' });
        b.append(c);
        b.onclick = () => { this.look = { ...this.look, [kind]: id }; this.drawHero(); };
        box.append(b);
      }
    }
  }

  drawField() {
    const c = this.$('heroField');
    const g = c.getContext('2d');
    const S = Terrain.S;
    if (!this.field) {
      const map = [',,,,,,,', '.......', ',,,,,,,'];
      this.field = Terrain.canvas(7 * S, 3 * S);
      Terrain.render(this.field, map.map((r) => r.replace(/,/g, '.')), { chapter: 0, ground: map });
    }
    g.setTransform(1, 0, 0, 1, 0, 0);
    const k = c.width / (5.5 * S);
    g.drawImage(this.field, 0.75 * S, 0.5 * S, 5.5 * S, c.height / k, 0, 0, c.width, c.height);
    const hero = Sprites.heroOf(this.look);
    const z = (k * S) / 48;
    [[0, 1, 0], [1.6, 0, 1], [3.2, -1, 0]].forEach(([, lx, ly], n) => {
      g.save();
      g.translate(c.width * (0.2 + n * 0.3), c.height * 0.5 + 21 * z);
      g.scale(z, z);
      Sprites.drawFurball(g, 0, 0, hero, { helmet: true, look: { x: lx, y: ly }, walk: ly ? 0 : 1 });
      g.restore();
    });
  }

  done() {
    const { i, isNew } = this.editing;
    const name = this.$('heroName').value.trim() || 'Фитиль';
    this.$('heroName').blur();
    if (isNew) {
      Progress.create(i, name, this.look);
      this.changed();
      this.back();
    } else {
      Progress.edit(i, name, this.look);
      this.changed();
      this.openPlayers();
    }
  }

  leaveHero() {
    this.$('heroName').blur();
    this.openPlayers();
  }

  askDelete() {
    const { i } = this.editing;
    const s = Progress.slots()[i];
    this.overlay('Точно удалить?', `Игрок «${s.name}» и все его уровни, медали и достижения пропадут из игры.`, [
      ['Оставить', this.hide],
      ['Удалить', () => {
        Progress.removeSlot(i);
        this.hide();
        this.changed();
        this.openPlayers();
      }],
    ]);
  }

  askRestore(n) {
    const list = [...Progress.trash()].reverse();
    const s = list[n % list.length];
    if (!s) return;
    if (Progress.slots().every(Boolean)) {
      this.overlay('Нет места', 'Все три места заняты.\nЧтобы вернуть удалённого, освободи одно.', [['Понятно', this.hide]]);
      return;
    }
    const gold = Object.values(s.progress.medals).filter((m) => m === 3).length;
    const buttons = [
      ['Вернуть', () => { Progress.restoreSlot(s.gone); this.hide(); this.openPlayers(); }],
      ['Назад', this.hide],
    ];
    if (list.length > 1) buttons.push(['Другой', () => this.askRestore(n + 1)]);
    this.overlay('Вернуть игрока?', `${s.name}\nПройдено уровней: ${new Set([...Object.keys(s.progress.best), ...Object.keys(s.progress.done)]).size}, золотых медалей: ${gold}.\nУдалён ${Ach.date(s.gone)}.`, buttons);
  }

  refreshMenu() {
    const at = Progress.slotAt();
    const p = this.$('menuPlayer'), h = this.$('menuHall');
    p.innerHTML = '';
    h.innerHTML = '';
    p.hidden = h.hidden = at == null;
    if (at == null) return;
    const s = Progress.slot();
    const w = Progress.summary(at);
    const line = !w.chapter ? '' : w.all ? 'Всё пройдено!' : w.section === 'tutorial' ? `${w.chapter}: обучение` : `${w.chapter}, ${w.number}`;
    const t = this.el('span');
    t.append(this.el('b', '', s.name), this.el('i', '', line));
    p.append(this.portrait(s.look, 96), t);
    const u = this.el('span');
    u.append(this.el('b', '', 'Зал славы'), this.el('i', '', `${Ach.count()} из ${Ach.LIST.length}`));
    const c = Terrain.canvas(96, 96);
    UI.drawMedal(c.getContext('2d'), 48, 62, 28, 3);
    c.className = 'bare';
    h.append(c, u);
  }

  openHall() {
    this.page = 0;
    this.show('hall');
    this.drawHall();
  }

  flip(d) {
    const n = Math.ceil(Ach.LIST.length / 12);
    const p = this.page + d;
    if (p < 0 || p >= n) return;
    this.page = p;
    this.drawHall();
  }

  drawHall() {
    const pages = Math.ceil(Ach.LIST.length / 12);
    this.$('hallInfo').textContent = `${Ach.count()} из ${Ach.LIST.length}`;
    this.$('hallPrev').style.visibility = this.page ? '' : 'hidden';
    this.$('hallNext').style.visibility = this.page < pages - 1 ? '' : 'hidden';
    const box = this.$('hallGrid');
    box.innerHTML = '';
    for (const a of Ach.LIST.slice(this.page * 12, this.page * 12 + 12)) {
      const got = Ach.got(a.id);
      const hide = a.secret && !got;
      const card = this.el('div', 'ach' + (got ? '' : ' no'));
      const t = this.el('span');
      t.append(this.el('b', '', hide ? '? ? ?' : a.name), this.el('i', '', hide ? 'Секрет' : a.how));
      if (got) t.append(this.el('small', '', Ach.date(got)));
      else if (a.goal) t.append(this.el('small', '', `${Math.min(a.goal, a.have())} из ${a.goal} ${a.unit}`.trim()));
      card.append(Ach.icon(a, 144, got ? null : hide ? 'secret' : 'off'), t);
      box.append(card);
    }
  }

  toast(a) {
    this.toasts.push(a);
    if (this.$('toast').hidden) this.nextToast();
  }

  nextToast() {
    const a = this.toasts.shift();
    const box = this.$('toast');
    box.hidden = !a;
    if (!a) return;
    box.classList.remove('in');
    void box.offsetWidth;
    box.classList.add('in');
    const c = box.querySelector('canvas');
    const g = c.getContext('2d');
    g.clearRect(0, 0, c.width, c.height);
    g.drawImage(Ach.icon(a, c.width), 0, 0);
    box.querySelector('b').textContent = a.name;
    box.querySelector('i').textContent = a.joke;
    Sfx.ach();
    clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => this.nextToast(), 7000);
  }

  closeToast() {
    clearTimeout(this.toastTimer);
    this.nextToast();
  }

  onKey(e, code, screen) {
    if (screen === 'hero') {
      if (code === 'Escape') this.leaveHero();
      else if (code === 'Enter') this.done();
    } else if (screen === 'players') {
      if (code === 'Escape' && Progress.slot()) this.back();
    } else if (screen === 'hall') {
      if (code === 'Escape') this.back();
      if (code === 'ArrowLeft' || code === 'PageUp') this.flip(-1);
      if (code === 'ArrowRight' || code === 'PageDown') this.flip(1);
    }
  }
}
