(function () {
  const PAGE = 27;
  const gemsIn = (i) => ((LEVELS[i].map || []).concat(LEVELS[i].top || []).join('').match(/[o}]/g) || []).length;

  const triangle = (dir, size) =>
    `<svg class="tri" width="${size}" height="${size}" viewBox="-12 -12 24 24"><path d="${dir < 0 ? 'M5 -9V9L-9 0Z' : 'M-5 -9V9L9 0Z'}" transform="translate(${dir < 0 ? 2 : -2} 0)"/></svg>`;

  class LevelSelect {
    constructor(onPick, onEdit, onSkip, onComic) {
      this.onSkip = onSkip;
      this.onComic = onComic;
      this.peek = false;
      this.onPick = onPick;
      this.onEdit = onEdit;
      this.chapter = 0;
      this.page = 0;
      const title = document.getElementById('levelsTitle').getContext('2d');
      UI.fuzzyText(title, 'ВЫБЕРИ УРОВЕНЬ', 320, 72, 50, '#f0a020', '#9a5a08', '#fff2a8');
      const dev = document.getElementById('btnDevChapter');
      const devCh = CHAPTERS.findIndex((c) => c.dev);
      dev.hidden = !(Progress.dev && devCh >= 0);
      dev.onclick = () => this.go(this.chapter === devCh ? this.real()[0] : devCh);
    }

    real() {
      return CHAPTERS.map((c, i) => i).filter((i) => !Progress.isDevChapter(i));
    }

    show(chapter) {
      const to = Progress.visibleChapter(chapter) ? chapter : this.real()[0];
      if (to !== this.chapter) this.page = 0;
      this.peek = false;
      this.chapter = to;
      this.render();
    }

    go(ch) {
      this.chapter = ch;
      this.peek = false;
      this.page = 0;
      this.render();
    }

    render() {
      this.renderNav();
      const panel = document.getElementById('levelPanel');
      panel.innerHTML = '';
      document.getElementById('btnDevChapter').classList.toggle('active', Progress.isDevChapter(this.chapter));
      const list = Progress.levelsOfChapter(this.chapter);
      if (!list.length) {
        panel.innerHTML = '<div class="soon">Эта глава ещё строится…</div>';
        return;
      }
      if (Progress.isDevChapter(this.chapter)) {
        panel.appendChild(this.mainShelf(list, 'Сборник'));
        return;
      }
      const tut = Progress.places(this.chapter, 'tutorial');
      const main = Progress.places(this.chapter, 'main');
      const bonus = Progress.places(this.chapter, 'bonus');
      if (tut.length) {
        const sh = this.shelf('lsTut', '--iconBook', 'Обучение');
        const row = document.createElement('div');
        row.className = 'lsTutRow';
        for (const i of tut) row.appendChild(this.tile(i, true));
        sh.appendChild(row);
        panel.appendChild(sh);
      }
      if (main.length) panel.appendChild(this.mainShelf(main, 'Уровни'));
      if (bonus.length) panel.appendChild(this.bonusShelf(bonus));
    }

    renderNav() {
      const nav = document.getElementById('chapNav');
      const real = this.real();
      const pos = real.indexOf(this.chapter);
      const dev = pos < 0;
      const c = CHAPTERS[this.chapter];
      nav.innerHTML = '';
      const arrow = (dir) => {
        const b = document.createElement('button');
        const to = real[pos + dir];
        b.className = 'chapArrow' + (dev || to == null ? ' off' : '');
        b.innerHTML = triangle(dir, 24);
        if (!dev && to != null) b.onclick = () => this.go(to);
        return b;
      };
      const name = document.createElement('div');
      name.className = 'chapName';
      name.innerHTML = `<span class="n">${dev ? 'ДЛЯ РАЗРАБОТЧИКА' : `ГЛАВА ${pos + 1} ИЗ ${real.length}`}</span><span class="t"></span>`;
      name.querySelector('.t').textContent = c.name;
      nav.append(arrow(-1), name, arrow(1));
      if (this.onSkip && Progress.canSkip(this.chapter)) {
        const k = document.createElement('button');
        k.id = 'btnSkip';
        k.setAttribute('aria-label', 'Кодовое слово');
        k.onclick = () => this.onSkip(this.chapter);
        nav.appendChild(k);
      }
      const key = Progress.chapterKey(this.chapter);
      if (Komiks.has(key) && (Progress.dev || Progress.comicSeen(key))) {
        const k = document.createElement('button');
        k.id = 'btnComic';
        k.setAttribute('aria-label', 'Комикс');
        k.onclick = () => this.onComic(this.chapter);
        nav.appendChild(k);
      }
      if (Podarki.get(key)) {
        const p = document.createElement('i');
        const got = Progress.hasKey(this.chapter);
        p.id = 'chapGift';
        p.className = got ? 'got' : '';
        p.style.backgroundImage = Podarki.icon(key, got);
        nav.appendChild(p);
      }
      const t = name.querySelector('.t');
      let s = 27;
      t.style.fontSize = s + 'px';
      while (t.scrollWidth > 380 && s > 14) t.style.fontSize = --s + 'px';
      const dots = document.getElementById('chapDots');
      dots.innerHTML = '';
      real.forEach((ch, k) => {
        const d = document.createElement('span');
        const first = Progress.levelsOfChapter(ch)[0];
        d.className = 'dot' + (ch === this.chapter ? ' cur' : '') + (first == null || !Progress.isUnlocked(first) ? ' locked' : '');
        d.title = `Глава ${k + 1}. ${CHAPTERS[ch].name}`;
        d.onclick = () => this.go(ch);
        dots.appendChild(d);
      });
    }

    shelf(cls, icon, title, sub) {
      const sh = document.createElement('div');
      sh.className = 'lsShelf ' + cls;
      const head = document.createElement('div');
      head.className = 'lsHead';
      head.innerHTML = `<i style="background-image:var(${icon})"></i><b></b>${sub != null ? '<small></small>' : ''}`;
      head.querySelector('b').textContent = title;
      if (sub != null) head.querySelector('small').textContent = sub;
      sh.appendChild(head);
      return sh;
    }

    mainShelf(list, title) {
      const pages = Math.max(1, Math.ceil(list.length / PAGE));
      this.page = Math.min(this.page, pages - 1);
      const done = list.filter((i) => Progress.isDone(i)).length;
      const sh = this.shelf('lsMain', '--iconFlag', title, `${done} из ${list.length}`);
      if (pages > 1) {
        const pg = document.createElement('div');
        pg.className = 'lsPager';
        const btn = (dir) => {
          const b = document.createElement('button');
          const to = this.page + dir;
          b.innerHTML = triangle(dir, 11);
          b.className = to < 0 || to >= pages ? 'off' : '';
          if (!b.className) b.onclick = () => { this.page = to; this.render(); };
          return b;
        };
        const n = document.createElement('span');
        n.textContent = `${this.page + 1}/${pages}`;
        pg.append(btn(-1), n, btn(1));
        sh.firstChild.appendChild(pg);
      }
      const grid = document.createElement('div');
      grid.className = 'lsGrid';
      for (const i of list.slice(this.page * PAGE, this.page * PAGE + PAGE)) {
        const cell = document.createElement('div');
        cell.className = 'lsCell';
        cell.appendChild(this.tile(i));
        const chip = this.chip(i);
        if (chip) cell.appendChild(chip);
        grid.appendChild(cell);
      }
      sh.appendChild(grid);
      return sh;
    }

    bonusShelf(list) {
      const sh = this.shelf('lsBonus', '--iconChest', 'Бонус');
      const st = Progress.bonusState(list[0]);
      const need = st.need;
      const open = (st.key && st.gems >= need) || this.peek;
      const gk = Progress.chapterKey(this.chapter);
      const gift = Podarki.get(gk);
      const wrap = document.createElement('div');
      wrap.className = 'lsBonusWrap ' + (open ? 'open' : 'shut');
      const row = document.createElement('div');
      row.className = 'lsBonusRow';
      if (open) for (const i of list) {
        const cell = document.createElement('div');
        cell.className = 'lsCell';
        cell.appendChild(this.tile(i));
        const chip = open && this.chip(i);
        if (chip) cell.appendChild(chip);
        row.appendChild(cell);
      }
      wrap.appendChild(row);
      if (this.peek) wrap.classList.add('peek');
      else if (open) wrap.insertAdjacentHTML('beforeend', '<span class="lsOpen">ОТКРЫТО!</span>');
      else {
        const pct = need ? Math.min(100, (st.gems / need) * 100) : 100;
        wrap.insertAdjacentHTML('beforeend', `<div class="lsPlaque"><span class="lock"></span><span class="lab">Закрыто</span>
          <div class="cond"><i class="gift" style="background-image:${gift ? Podarki.icon(gk, st.key) : 'var(--iconFlag)'}"></i><span class="tx">${st.key && gift ? gift.name : 'Пройди ФИНАЛ'}</span><span class="ok ${st.key ? 'y' : 'n'}">${st.key ? '✓' : '✕'}</span></div>
          ${need ? `<div class="cond"><i class="gem"></i><span class="tx">${Math.min(st.gems, need)} / ${need}</span><span class="bar"><span style="width:${pct}%"></span></span><span class="ok ${st.gems >= need ? 'y' : 'n'}">${st.gems >= need ? '✓' : '✕'}</span></div>` : ''}</div>`);
      }
      if (!open && Progress.dev) {
        const plaque = wrap.querySelector('.lsPlaque');
        plaque.classList.add('dev');
        plaque.onclick = () => { this.peek = true; this.render(); };
      }
      sh.appendChild(wrap);
      return sh;
    }

    chip(i) {
      const final = Progress.isFinal(i);
      const all = gemsIn(i);
      const open = Progress.isUnlocked(i);
      const el = document.createElement('span');
      if (final && !Progress.isDone(i)) {
        el.className = 'lsChip fin';
        el.innerHTML = '<i></i>ФИНАЛ';
        return el;
      }
      if (!open || !all || Progress.isSandbox(i) || Progress.isDream(i)) return null;
      const got = Math.min(all, Progress.gemsOf(i));
      el.className = 'lsChip' + (got === all ? ' full' : '');
      el.innerHTML = `<i></i>${got}/${all}`;
      return el;
    }

    tile(i, tut) {
      const b = document.createElement('button');
      const open = Progress.isUnlocked(i);
      const medal = tut ? 0 : Progress.medal(i);
      b.className =
        'lvl' + (open ? '' : ' locked') + (Progress.isDone(i) ? ' done' : '') + (medal ? ' medal' + medal : '') + (Progress.isFinal(i) ? ' final' : '') + (i === Progress.current() && !Progress.isDone(i) ? ' now' : '');
      if (open) b.innerHTML = `<span>${Progress.number(i)}</span>`;
      if (open) b.title = LEVELS[i].name;
      else if (Progress.sectionOf(i) === 'bonus') b.title = 'Нужно пройти финал и собрать кристаллы';
      else b.title = 'Сначала пройди предыдущий уровень';
      if (open) b.onclick = () => this.onPick(i);
      if (Progress.dev && this.onEdit) {
        const p = document.createElement('i');
        p.className = 'lvlEdit';
        p.title = 'Править в редакторе';
        p.textContent = '✎';
        p.onclick = (e) => {
          e.stopPropagation();
          this.onEdit(LEVELS[i].id || LEVELS[i].name);
        };
        b.appendChild(p);
      }
      return b;
    }
  }

  window.LevelSelect = LevelSelect;
})();
