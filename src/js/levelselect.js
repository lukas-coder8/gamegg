// Экран выбора уровня: вкладки глав и сетка досок с номерами.
// Закрытые уровни — с замком, пройденные — со звёздочкой.
(function () {
  class LevelSelect {
    constructor(onPick, onEdit) {
      this.onPick = onPick;
      this.onEdit = onEdit;
      this.chapter = 0;
      const title = document.getElementById('levelsTitle').getContext('2d');
      UI.fuzzyText(title, 'ВЫБЕРИ УРОВЕНЬ', 320, 78, 52, '#f0a020', '#9a5a08', '#fff2a8');
    }

    show(chapter) {
      this.chapter = chapter;
      this.render();
    }

    render() {
      const tabs = document.getElementById('chapterTabs');
      tabs.innerHTML = '';
      CHAPTERS.forEach((c, i) => {
        const b = document.createElement('button');
        b.className = 'plankBtn tab' + (i === this.chapter ? ' active' : '');
        b.textContent = `Глава ${i + 1}. ${c.name}`;
        b.onclick = () => {
          this.chapter = i;
          this.render();
        };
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
      for (const i of list) {
        const b = document.createElement('button');
        const open = Progress.isUnlocked(i);
        const medal = Progress.medal(i);
        b.className = 'lvl' + (open ? '' : ' locked') + (Progress.isDone(i) ? ' done' : '') + (medal ? ' medal' + medal : '');
        b.innerHTML = open ? `<span>${i + 1}</span>` : '';
        b.title = open ? LEVELS[i].name : 'Сначала пройди предыдущий уровень';
        if (open) b.onclick = () => this.onPick(i);
        if (Progress.dev && this.onEdit) {
          const p = document.createElement('i');
          p.className = 'lvlEdit';
          p.title = 'Править в редакторе';
          p.textContent = '✎';
          p.onclick = (e) => {
            e.stopPropagation();
            this.onEdit(LEVELS[i].name);
          };
          b.appendChild(p);
        }
        grid.appendChild(b);
      }
    }
  }

  window.LevelSelect = LevelSelect;
})();
