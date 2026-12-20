// Экран выбора уровня: вкладки глав, внутри главы — «Обучение», «Основная», «Бонус».
// Закрытые уровни — с замком, пройденные — со звёздочкой. Вёрстка пока простая.
(function () {
  const SECTION_TITLES = { tutorial: 'Обучение', main: 'Основная', bonus: 'Бонус' };

  class LevelSelect {
    constructor(onPick, onEdit) {
      this.onPick = onPick;
      this.onEdit = onEdit;
      this.chapter = 0;
      const title = document.getElementById('levelsTitle').getContext('2d');
      UI.fuzzyText(title, 'ВЫБЕРИ УРОВЕНЬ', 320, 78, 52, '#f0a020', '#9a5a08', '#fff2a8');
    }

    show(chapter) {
      this.chapter = Progress.visibleChapter(chapter) ? chapter : CHAPTERS.findIndex((c, i) => Progress.visibleChapter(i));
      this.render();
    }

    render() {
      const tabs = document.getElementById('chapterTabs');
      tabs.innerHTML = '';
      let n = 0;
      CHAPTERS.forEach((c, i) => {
        const real = !Progress.isDevChapter(i);
        if (real) n++;
        if (!Progress.visibleChapter(i)) return;
        const b = document.createElement('button');
        b.className = 'plankBtn tab' + (i === this.chapter ? ' active' : '');
        b.textContent = real ? `Глава ${n}. ${c.name}` : c.name;
        b.onclick = () => {
          this.chapter = i;
          this.render();
        };
        if (!real) b.title = 'Только для разработчика';
        tabs.appendChild(b);
      });

      const grid = document.getElementById('levelGrid');
      grid.innerHTML = '';
      const list = Progress.levelsOfChapter(this.chapter);
      if (!list.length) {
        const soon = document.createElement('div');
        soon.className = 'soon';
        soon.textContent = 'Эта глава ещё строится…';
        grid.appendChild(soon);
        return;
      }
      if (Progress.isDevChapter(this.chapter)) {
        for (const i of list) grid.appendChild(this.tile(i));
        return;
      }
      for (const section of ['tutorial', 'main', 'bonus']) {
        const items = Progress.places(this.chapter, section);
        if (!items.length) continue;
        const head = document.createElement('div');
        head.className = 'secTitle';
        head.textContent = SECTION_TITLES[section] + (section === 'bonus' ? this.bonusLine(items[0]) : '');
        grid.appendChild(head);
        for (const i of items) grid.appendChild(this.tile(i));
      }
    }

    bonusLine(first) {
      const need = Math.max(...Progress.places(this.chapter, 'bonus').map((j) => LEVELS[j].need || 0));
      const st = Progress.bonusState(first);
      return ` — ключ главы: ${st.key ? 'есть' : 'нет'}, кристаллы: ${st.gems}/${need}`;
    }

    tile(i) {
      const b = document.createElement('button');
      const open = Progress.isUnlocked(i);
      const medal = Progress.medal(i);
      const sandbox = Progress.isSandbox(i);
      b.className =
        'lvl' + (open ? '' : ' locked') + (Progress.isDone(i) ? ' done' : '') + (sandbox ? ' sandbox' : '') + (medal ? ' medal' + medal : '');
      b.innerHTML = open ? `<span>${Progress.number(i)}</span>` : '';
      if (open) b.title = LEVELS[i].name;
      else if (Progress.sectionOf(i) === 'bonus') {
        const st = Progress.bonusState(i);
        b.title = `Нужны ключ главы и кристаллы: ${st.gems} из ${st.need}`;
      } else b.title = 'Сначала пройди предыдущий уровень';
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
