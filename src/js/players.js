const LOOK_EDIT = false;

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
    $('playersBack').onclick = () => this.back();
    $('toastClose').onclick = () => this.closeToast();
    let over = false;
    $('toast').addEventListener('mousemove', (e) => {
      if (over || (!e.movementX && !e.movementY)) return;
      over = true;
      clearTimeout(this.toastTimer);
      $('toast').classList.remove('bye');
    });
    const away = () => {
      if (!over) return;
      over = false;
      this.fadeToast(1500);
    };
    $('toast').addEventListener('mouseleave', away);
    window.addEventListener('keydown', away);
    this.forget = () => { over = false; };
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
    Sprites.drawFurball(g, 24, 43, Sprites.heroOf(look), opts);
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

  openPlayers(start = this.start) {
    this.start = start;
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
        main.onclick = () => { Progress.choose(i); this.changed(); Ach.sync(); this.start = false; this.back(); };
        const ed = this.el('button', 'plankBtn change', 'Изменить игрока');
        ed.onclick = () => this.openHero(i, false);
        card.append(ed);
      }
      box.append(card);
      const nm = main.querySelector('.nm');
      nm.style.whiteSpace = 'nowrap';
      let size = 25;
      while (nm.scrollWidth > 204 && size > 14) nm.style.fontSize = --size + 'px';
    });
    this.$('playersBack').hidden = start || !Progress.slot();
    this.$('btnBring').hidden = Progress.slots().every(Boolean);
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
    for (const row of document.querySelectorAll('#heroForm [data-pick]')) row.style.display = isNew || LOOK_EDIT ? '' : 'none';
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
        Sprites.drawFurball(g, 0, 0, hero, {});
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
      Sprites.drawFurball(g, 0, 0, hero, { look: { x: lx, y: ly }, walk: ly ? 0 : 1 });
      g.restore();
    });
  }

  done() {
    const { i, isNew } = this.editing;
    const name = this.$('heroName').value.trim() || 'Фитиль';
    this.$('heroName').blur();
    if (isNew) {
      Progress.create(i, name, this.look);
      this.start = false;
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
    this.overlay('Удалить игрока?', `Вы действительно хотите удалить «${s.name}»?\nПропадут его уровни, медали и достижения.`, [
      ['Оставить', this.hide],
      ['Удалить игрока', () => {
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
      const got = Ach.got(a);
      const hide = Ach.hidden(a);
      const card = this.el('div', 'ach' + (got ? '' : ' no'));
      const t = this.el('span');
      const goal = Ach.goalOf(a);
      const line = this.el('small');
      if (got) line.append(this.el('u', '', Ach.shortDate(got)));
      if (a.goals && !Ach.full(a)) line.append(this.el('em', '', `${Math.min(goal, a.have())} из ${goal} ${a.unit}`.trim()));
      t.append(this.el('b', '', hide ? '? ? ?' : a.name), this.el('i', '', hide ? 'Секрет' : Ach.howOf(a)), line);
      const pic = Ach.icon(a, 176, got ? null : hide ? 'secret' : 'off');
      if (a.ranks) pic.className = 'r' + Ach.rank(a);
      card.append(pic, t);
      box.append(card);
    }
  }

  toast(a) {
    this.toasts.push(a);
    if (this.$('toast').hidden) this.nextToast();
  }

  hold(on) {
    if (on === !!this.held) return;
    this.held = on;
    if (on && this.shown) {
      this.toasts.unshift(this.shown);
      this.closeToast();
    } else if (!on) this.nextToast();
  }

  nextToast() {
    const a = this.held ? null : this.toasts.shift();
    const box = this.$('toast');
    this.shown = a;
    this.forget();
    box.hidden = !a;
    if (!a) return;
    box.classList.remove('in', 'bye');
    void box.offsetWidth;
    box.classList.add('in');
    const c = box.querySelector('canvas');
    const g = c.getContext('2d');
    g.clearRect(0, 0, c.width, c.height);
    g.drawImage(Ach.icon(a, c.width), 0, 0);
    c.className = a.ranks ? 'r' + Ach.rank(a) : '';
    box.querySelector('b').textContent = a.name;
    box.querySelector('i').textContent = a.ranks ? Ach.howOf(a, Ach.rank(a) - 1) : a.joke;
    Sfx.ach();
    this.fadeToast(5000);
  }

  fadeToast(ms) {
    clearTimeout(this.toastTimer);
    if (this.$('toast').hidden) return;
    this.toastTimer = setTimeout(() => {
      this.$('toast').classList.add('bye');
      this.toastTimer = setTimeout(() => this.nextToast(), 1600);
    }, ms);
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
      if (code === 'Escape' && Progress.slot() && !this.start) this.back();
    } else if (screen === 'hall') {
      if (code === 'Escape') this.back();
      if (code === 'ArrowLeft' || code === 'PageUp') this.flip(-1);
      if (code === 'ArrowRight' || code === 'PageDown') this.flip(1);
    }
  }
}
