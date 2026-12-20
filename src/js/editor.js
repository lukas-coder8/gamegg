// Редактор уровней «Генерация уровня». Вход — нажать на надпись «ТНТ» в главном меню.
// Слева палитра, в центре поле и инструменты, справа уровень, проверка, кнопки и черновики.
// Поле рисуется тем же кодом, что и уровень в игре (Terrain.render).
// Хранение черновиков и записанных уровней — в storage.js (LevelStore).
(function () {
  const S = 36; // клетка поля в холсте (как у Terrain); на экране — от 20 до 36 px
  const MIN_W = 8, MIN_H = 6, MAX_W = 40, MAX_H = 30;
  const NEW_W = 20, NEW_H = 15;
  const MIN_CELL = 20;

  // Палитра: [символ, название, что делает]. Окончательная легенда — в game.js.
  const GROUPS = [
    ['Земля и стены', [
      ['.', 'Тропинка', 'Тут ходит герой. Повторный щелчок любым элементом тоже ставит тропинку.'],
      [',', 'Трава', 'Нижний слой: на траву можно ставить любой элемент. Повторный щелчок или правая кнопка — убрать траву.'],
      ['H', 'Изгородь', 'Стена. Соседние клетки сливаются в один массив.'],
      ['W', 'Вода', 'Не пройти. Шашка в воде тонет, бревно становится мостиком.'],
      ['Y', 'Куст', 'Стена-украшение на одну клетку.'],
      ['*', 'Клумба', 'Стена-украшение, сливается из нескольких клеток.'],
      ['f', 'Ограда', 'Стенка загончика.'],
    ]],
    ['Тюрьмы и друзья', [
      ['A', 'Железная клетка', 'Тюрьма на 1 клетку, друг уже внутри. Ломается взрывом рядом.'],
      ['2', 'Друг', 'Ставь в нишу изгороди или в загончик — тюрьма на 2–3 клетки.'],
      ['G', 'Решётка', 'Её ломает взрыв. Шашка — вплотную, не по диагонали.'],
    ]],
    ['Предметы', [
      ['d', 'Шашка', 'Динамит. Толкается, взрывается крестом, в воде тонет.'],
      ['L', 'Бревно', 'Толкается; в воде становится мостиком.'],
      ['c', 'Ящик', 'Толкается, в воде тонет. Единственный, кто прожимает плиту.'],
      ['T', 'Ящик ТНТ', 'Один на уровень. Стена; пробел вплотную — взрываются все шашки.'],
      ['$', 'Монетка', 'Для прохождения на 100 %.'],
      ['o', 'Кристалл', 'Для прохождения на 100 %.'],
    ]],
    ['Механики', [
      ['K', 'Сук', 'Только в воде. Герой проходит по нему один раз, потом сук ломается — стена.'],
      ['P', 'Плита', 'Прожимает только ящик. Открывает красные ворота.'],
      ['^', 'Стрелка вверх', 'Конвейер: кто встал — того везёт по стрелке.'],
      ['>', 'Стрелка вправо', 'Конвейер: кто встал — того везёт по стрелке.'],
      ['v', 'Стрелка вниз', 'Конвейер: кто встал — того везёт по стрелке.'],
      ['<', 'Стрелка влево', 'Конвейер: кто встал — того везёт по стрелке.'],
    ]],
    ['Вода', [
      ['u', 'Кувшинка', 'По ней проходит герой. Шашка и ящик на ней тонут, бревно — мостик.'],
      ['r', 'Камыш', 'Препятствие в воде.'],
      ['I', 'Течение вверх', 'Вода; бревно в ней сносит по течению до тихой воды.'],
      ['J', 'Течение вправо', 'Вода; бревно в ней сносит по течению до тихой воды.'],
      ['M', 'Течение вниз', 'Вода; бревно в ней сносит по течению до тихой воды.'],
      ['N', 'Течение влево', 'Вода; бревно в ней сносит по течению до тихой воды.'],
      ['D', 'Плотина', 'Стена. Взрыв — вода из соседнего водоёма уходит, дно становится проходом.'],
      ['z', 'Сухое дно', 'Пол. Остаётся, когда ушла вода.'],
      ['h', 'Омут', 'Шагнул — утонул. Предметы в нём тонут.'],
    ]],
    ['Пустыня', [
      ['S', 'Зыбучий песок', 'Можно стоять один ход, на втором — затянет. Предметы тонут.'],
      ['R', 'Рельсы', 'Пол; по ним ездит вагонетка.'],
      ['m', 'Вагонетка', 'Толкнул — едет по рельсам до упора, сносит ящики, давит героя. Взрыв рядом её толкает.'],
      ['O', 'Осыпь', 'Стена. Взрыв рядом — камень падает на клетку под ней.'],
      ['0', 'Валун', 'Стена, не ломается (так выглядит упавший камень).'],
      ['b', 'Бочка с порохом', 'Толкается; от чужого взрыва взрывается сама квадратом 3×3.'],
    ]],
    ['Тюрьма', [
      ['i', 'Фонарик', 'Светит в темноте, через несколько ходов перегорает.'],
      ['F', 'Фонарь на столбе', 'Стена. Горит, пока прожата ближайшая плита (её цвета).'],
      ['Z', 'Прожектор', 'Стена. Луч поворачивается по часовой каждый ход; попал в луч — пойман.'],
      ['Q', 'Синяя плита', 'Как плита, открывает синие ворота.'],
      ['U', 'Красные ворота', 'Открыты, пока ящик стоит на красной плите.'],
      ['V', 'Синие ворота', 'Открыты, пока ящик стоит на синей плите.'],
      ['w', 'Тюремная стена', 'Ломает только одиночный динамит: два взрыва — пролом.'],
      ['e', 'Треснутая стена', 'Ещё один одиночный взрыв — пролом.'],
      ['x', 'Одиночный динамит', 'Подбирается. C — положить, пробел — взорвать пультом.'],
    ]],
    ['Старт', [
      ['@', 'Герой', 'Откуда начинает Фитиль. Один на уровень.'],
      ['E', 'Вход', 'Табличка-стрелка на краю карты: герой входит с неё.'],
      ['g', 'Люк', 'Герой вылезает из люка; потом люк захлопывается — стена.'],
      ['a', 'Верёвка', 'Герой спускается сверху на эту клетку.'],
      ['q', 'Полое бревно', 'В течении: герой выпрыгивает на берег, бревно уплывает и становится мостиком.'],
    ]],
    ['Старый вид', [
      ['#', 'Камень', 'Стена, взрыв не ломает.'],
      ['%', 'Кирпич', 'Стена, ломается взрывом — остаются обломки, по ним можно ходить.'],
    ]],
  ];
  // Горячие клавиши палитры. Без B, R, F, G — это инструменты и сетка, без Z — отмена.
  const KEYS = '1234567890qwetyuiopasdhjklxcvn';
  const INFO = {};
  const isFriend = (c) => c >= '1' && c <= '9';
  // «Тот же элемент»: любой друг считается одним элементом.
  const same = (a, b) => a === b || (isFriend(a) && isFriend(b));
  const IMPORTANT = (c) => c === '@' || c === 'T' || c === 'A' || isFriend(c);

  const $ = (id) => document.getElementById(id);

  const SECTION_NAMES = [['tutorial', 'Обучение'], ['main', 'Основная'], ['bonus', 'Бонус']];
  const GOAL_NAMES = { rescue: 'Освободить друзей', collect: 'Собрать всё' };

  class Editor {
    // hooks: { ask(title, text, yes, no) → Promise<bool>, play(level), exit() }
    constructor(hooks) {
      this.hooks = hooks;
      this.filter = { chapter: '', section: '', status: '' };
      this.solution = null;
      this.vstatus = null;
      this.verifiedSig = null;
      this.order = null;
      this.checksOpen = true;
      this.map = [];
      this.undoStack = [];
      this.redoStack = [];
      this.brush = '.';
      this.tool = 'brush';
      this.gridOn = true;
      this.hover = null;
      this.drag = null;
      this.dirty = true;
      this.cell = S;
      this.savedKey = null;
      this.board = $('edBoard');
      this.over = $('edOver');
      this.og = this.over.getContext('2d');
      this.buildPalette();
      this.bind();
      this.newLevel();
    }

    // ---------- Палитра ----------

    buildPalette() {
      const pal = $('edPalette');
      pal.innerHTML = '';
      let k = 0;
      for (const [gname, items] of GROUPS) {
        const gr = document.createElement('div');
        gr.className = 'edGroup';
        gr.innerHTML = `<h3>${gname}</h3>`;
        const tiles = document.createElement('div');
        tiles.className = 'edTiles';
        for (const [ch, title, sub] of items) {
          const key = KEYS[k++];
          INFO[ch] = { title, sub, key };
          const b = document.createElement('button');
          b.className = 'edTile';
          b.dataset.ch = ch;
          b.title = key ? `${title} (${key.toUpperCase()})` : title;
          b.appendChild(icon(ch));
          if (key) b.insertAdjacentHTML('beforeend', `<span class="key">${key.toUpperCase()}</span>`);
          b.onclick = () => this.pick(ch);
          tiles.appendChild(b);
        }
        gr.appendChild(tiles);
        pal.appendChild(gr);
      }
      const hint = document.createElement('div');
      hint.className = 'edHint';
      hint.id = 'edHint';
      pal.appendChild(hint);
    }

    pick(ch) {
      this.brush = ch;
      for (const t of document.querySelectorAll('#edPalette .edTile')) t.classList.toggle('sel', t.dataset.ch === ch);
      $('edHint').innerHTML = `<b>${INFO[ch].title}</b><br>${INFO[ch].sub}`;
      this.status();
    }

    // ---------- Карта ----------

    get w() {
      return this.map[0].length;
    }
    get h() {
      return this.map.length;
    }
    rows() {
      return this.map.map((r) => r.join(''));
    }
    groundRows() {
      return this.ground.map((r) => r.join(''));
    }
    snap() {
      return { m: this.rows(), g: this.groundRows() };
    }
    load(rows, ground) {
      if (rows && rows.m) {
        ground = rows.g;
        rows = rows.m;
      }
      const sp = Game.splitGround(rows, ground);
      const w = Math.max(...rows.map((r) => r.length));
      this.map = sp.map.map((r) => Array.from({ length: w }, (_, x) => r[x] || '.'));
      this.ground = this.map.map((r, y) => r.map((_, x) => (sp.ground && sp.ground[y][x] === ',' ? ',' : '.')));
      this.changed(true);
    }
    blank(w = NEW_W, h = NEW_H) {
      return Array.from({ length: h }, (_, y) =>
        Array.from({ length: w }, (_, x) => (x === 0 || y === 0 || x === w - 1 || y === h - 1 ? 'H' : '.')).join('')
      );
    }
    remember() {
      this.undoStack.push(this.snap());
      if (this.undoStack.length > 200) this.undoStack.shift();
      this.redoStack.length = 0;
    }
    undo() {
      if (!this.undoStack.length) return;
      this.redoStack.push(this.snap());
      this.load(this.undoStack.pop());
    }
    redo() {
      if (!this.redoStack.length) return;
      this.undoStack.push(this.snap());
      this.load(this.redoStack.pop());
    }

    // sized — поменялся размер карты: пересчитать масштаб поля.
    changed(sized) {
      this.dirty = true;
      if (sized) this.layout();
    }

    put(x, y, ch) {
      if (ch === ',' || ch === ';') {
        const v = ch === ',' ? ',' : '.';
        if (this.ground[y][x] === v) return;
        this.ground[y][x] = v;
        return this.changed();
      }
      if (this.map[y][x] === ch) return;
      // герой и ящик ТНТ — по одному на уровень
      if (ch === '@' || ch === 'T') {
        for (const row of this.map) for (let i = 0; i < row.length; i++) if (row[i] === ch) row[i] = '.';
      }
      this.map[y][x] = ch;
      this.changed();
    }

    fill(x, y, ch) {
      if (ch === ',' || ch === ';') {
        const v = ch === ',' ? ',' : '.';
        const gf = this.ground[y][x], mf = this.map[y][x];
        if (gf === v) return;
        const st = [[x, y]];
        while (st.length) {
          const [a, b] = st.pop();
          if (a < 0 || b < 0 || a >= this.w || b >= this.h || this.ground[b][a] !== gf || this.map[b][a] !== mf) continue;
          this.ground[b][a] = v;
          st.push([a + 1, b], [a - 1, b], [a, b + 1], [a, b - 1]);
        }
        return this.changed();
      }
      const from = this.map[y][x];
      if (from === ch) return;
      if (ch === '@' || ch === 'T') return this.put(x, y, ch);
      const st = [[x, y]];
      while (st.length) {
        const [a, b] = st.pop();
        if (a < 0 || b < 0 || a >= this.w || b >= this.h || this.map[b][a] !== from) continue;
        this.map[b][a] = ch;
        st.push([a + 1, b], [a - 1, b], [a, b + 1], [a, b - 1]);
      }
      this.changed();
    }

    // ---------- Размер карты ----------

    // side: 'top' | 'bottom' | 'left' | 'right'; delta: +1 или -1
    async resize(side, delta) {
      const horiz = side === 'left' || side === 'right';
      const size = horiz ? this.w : this.h;
      const next = size + delta;
      if (next < (horiz ? MIN_W : MIN_H) || next > (horiz ? MAX_W : MAX_H)) {
        this.toast(horiz ? `Ширина — от ${MIN_W} до ${MAX_W} клеток` : `Высота — от ${MIN_H} до ${MAX_H} клеток`);
        return;
      }
      if (delta < 0) {
        const lost = side === 'top' ? this.map[0]
          : side === 'bottom' ? this.map[this.h - 1]
          : this.map.map((r) => r[side === 'left' ? 0 : r.length - 1]);
        if (lost.some(IMPORTANT) && !(await this.hooks.ask('Удалить ряд с предметами?',
          'В этом ряду есть друзья, герой или ящик ТНТ — они пропадут.', 'Удалить', 'Отмена'))) return;
      }
      this.remember();
      const W = this.w;
      for (const m of [this.map, this.ground]) {
        if (side === 'top') delta > 0 ? m.unshift(Array(W).fill('.')) : m.shift();
        if (side === 'bottom') delta > 0 ? m.push(Array(W).fill('.')) : m.pop();
        if (side === 'left') for (const r of m) delta > 0 ? r.unshift('.') : r.shift();
        if (side === 'right') for (const r of m) delta > 0 ? r.push('.') : r.pop();
      }
      this.changed(true);
    }

    // Поля «Ширина» и «Высота»: карта растягивается или обрезается справа и снизу.
    async setSize(w, h) {
      w = Math.max(MIN_W, Math.min(MAX_W, Math.round(w) || this.w));
      h = Math.max(MIN_H, Math.min(MAX_H, Math.round(h) || this.h));
      if (w === this.w && h === this.h) return this.sizeFields();
      let lost = false;
      this.map.forEach((r, y) => r.forEach((c, x) => {
        if ((x >= w || y >= h) && IMPORTANT(c)) lost = true;
      }));
      if (lost && !(await this.hooks.ask('Удалить ряд с предметами?',
        'При таком размере пропадут друзья, герой или ящик ТНТ.', 'Удалить', 'Отмена'))) return this.sizeFields();
      this.remember();
      const cut = (m) => Array.from({ length: h }, (_, y) => Array.from({ length: w }, (_, x) => (m[y] && m[y][x]) || '.'));
      this.map = cut(this.map);
      this.ground = cut(this.ground);
      this.changed(true);
    }

    sizeFields() {
      $('edW').value = this.w;
      $('edH').value = this.h;
      for (const b of document.querySelectorAll('.edSide button')) {
        const horiz = b.dataset.side === 'left' || b.dataset.side === 'right';
        const n = horiz ? this.w : this.h;
        b.disabled = Number(b.dataset.d) > 0 ? n >= (horiz ? MAX_W : MAX_H) : n <= (horiz ? MIN_W : MIN_H);
      }
    }

    // Размер клетки на экране: всё поле в окне, но не меньше 20 px (тогда — прокрутка).
    layout() {
      const box = $('edScroll');
      const availW = box.clientWidth - 6;
      const availH = box.clientHeight - 6;
      const cell = Math.max(MIN_CELL, Math.min(S, Math.floor(Math.min(availW / this.w, availH / this.h))));
      this.cell = cell;
      for (const c of [this.board, this.over]) {
        c.width = this.w * S;
        c.height = this.h * S;
        c.style.width = `${this.w * cell}px`;
        c.style.height = `${this.h * cell}px`;
      }
      this.sizeFields();
      this.status();
    }

    // ---------- Рисование ----------

    draw() {
      this.showSaved();
      this.showVerify();
      if (this.dirty) {
        // друзья получают разные цвета по порядку — как в игре
        const colors = {};
        let n = 0;
        this.map.forEach((r, y) => r.forEach((c, x) => {
          if (c === 'A' || isFriend(c)) colors[`${x},${y}`] = n++;
        }));
        const friendAt = (x, y) => Sprites.FRIENDS[colors[`${x},${y}`] % Sprites.FRIENDS.length];
        const draw = {
          A: (g, px, py, x, y) => Terrain.drawIronCage(g, px, py, friendAt(x, y), x + y),
        };
        for (let i = 1; i <= 9; i++) {
          draw[String(i)] = (g, px, py, x, y) =>
            Terrain.drawCritter(g, px, py, friendAt(x, y), { armsUp: true, wave: x + y });
        }
        const g = this.board.getContext('2d');
        g.clearRect(0, 0, this.board.width, this.board.height);
        Terrain.render(this.board, this.rows(), { draw, chapter: this.lookName(), ground: this.groundRows() });
        this.dirty = false;
        this.check();
        this.status();
      }
      const og = this.og;
      og.clearRect(0, 0, this.over.width, this.over.height);
      if (this.gridOn) {
        og.strokeStyle = 'rgba(255,240,200,.22)';
        og.lineWidth = 1;
        og.beginPath();
        for (let x = 1; x < this.w; x++) { og.moveTo(x * S + 0.5, 0); og.lineTo(x * S + 0.5, this.over.height); }
        for (let y = 1; y < this.h; y++) { og.moveTo(0, y * S + 0.5); og.lineTo(this.over.width, y * S + 0.5); }
        og.stroke();
      }
      let box = null;
      const d = this.drag;
      if (d && d.tool === 'rect') {
        box = [Math.min(d.x0, d.x1), Math.min(d.y0, d.y1), Math.max(d.x0, d.x1), Math.max(d.y0, d.y1)];
      } else if (this.hover) box = [this.hover.x, this.hover.y, this.hover.x, this.hover.y];
      if (box) {
        const [a, b, c, e] = box;
        og.fillStyle = 'rgba(255,207,74,.18)';
        og.fillRect(a * S, b * S, (c - a + 1) * S, (e - b + 1) * S);
        og.strokeStyle = '#ffcf4a';
        og.lineWidth = 3;
        og.strokeRect(a * S + 1.5, b * S + 1.5, (c - a + 1) * S - 3, (e - b + 1) * S - 3);
      }
    }

    // ---------- Мышь и клавиши ----------

    cellAt(e) {
      const r = this.over.getBoundingClientRect();
      const x = Math.floor(((e.clientX - r.left) / r.width) * this.w);
      const y = Math.floor(((e.clientY - r.top) / r.height) * this.h);
      return x >= 0 && y >= 0 && x < this.w && y < this.h ? { x, y } : null;
    }

    bind() {
      const over = this.over;
      over.addEventListener('contextmenu', (e) => e.preventDefault());
      over.addEventListener('mousedown', (e) => {
        const c = this.cellAt(e);
        if (!c) return;
        e.preventDefault();
        // Правая кнопка — земля. Левая: если в клетке уже этот элемент — тоже земля,
        // и весь мазок тогда стирает.
        let ch = this.brush;
        if (ch === ',') {
          if (e.button === 2 || this.ground[c.y][c.x] === ',') ch = ';';
        } else if (e.button === 2 || same(this.map[c.y][c.x], this.brush)) ch = '.';
        this.remember();
        if (this.tool === 'fill') {
          this.fill(c.x, c.y, ch);
          return;
        }
        this.drag = { tool: this.tool, ch, x0: c.x, y0: c.y, x1: c.x, y1: c.y };
        if (this.tool === 'brush') this.put(c.x, c.y, ch);
      });
      window.addEventListener('mousemove', (e) => {
        if (!this.visible) return;
        const c = this.cellAt(e);
        this.hover = c;
        this.status();
        const d = this.drag;
        if (d && c) {
          d.x1 = c.x;
          d.y1 = c.y;
          if (d.tool === 'brush') this.put(c.x, c.y, d.ch);
        }
      });
      window.addEventListener('mouseup', () => {
        const d = this.drag;
        if (d && d.tool === 'rect') {
          for (let y = Math.min(d.y0, d.y1); y <= Math.max(d.y0, d.y1); y++)
            for (let x = Math.min(d.x0, d.x1); x <= Math.max(d.x0, d.x1); x++) this.put(x, y, d.ch);
        }
        this.drag = null;
      });

      for (const b of document.querySelectorAll('#edToolbar [data-tool]')) b.onclick = () => this.setTool(b.dataset.tool);
      $('edUndo').onclick = () => this.undo();
      $('edRedo').onclick = () => this.redo();
      $('edGrid').onclick = () => this.toggleGrid();
      $('edLight').hidden = !(window.Progress && Progress.dev);
      $('edLight').onclick = () => {
        Renderer.lightsOff = !Renderer.lightsOff;
        $('edLight').classList.toggle('on', !Renderer.lightsOff);
      };
      $('edClear').onclick = () => {
        this.remember();
        this.load(this.blank(this.w, this.h));
      };
      for (const b of document.querySelectorAll('.edSide button')) {
        b.onclick = () => this.resize(b.dataset.side, Number(b.dataset.d));
      }
      const sizeInput = () => this.setSize(Number($('edW').value), Number($('edH').value));
      $('edW').onchange = sizeInput;
      $('edH').onchange = sizeInput;
      $('edName').oninput = () => this.status();
      for (const c of CHAPTERS) $('edChapter').add(new Option(c.dev ? c.name + ' (разработчик)' : c.name, c.name));
      for (const c of CHAPTERS.filter((x) => !x.dev)) $('edLook').add(new Option(c.name, c.name));
      for (const [v, t] of SECTION_NAMES) $('edSection').add(new Option(t, v));
      $('edFilterSection').add(new Option('Все', ''));
      for (const [v, t] of SECTION_NAMES) $('edFilterSection').add(new Option(t, v));
      $('edFilterChapter').onchange = () => { this.filter.chapter = $('edFilterChapter').value; this.showDrafts(); };
      $('edFilterSection').onchange = () => { this.filter.section = $('edFilterSection').value; this.showDrafts(); };
      for (const [v, t] of [['', 'Все'], ['verified', 'Проходимые'], ['unchecked', 'Не проверены']]) $('edFilterStatus').add(new Option(t, v));
      $('edFilterStatus').onchange = () => { this.filter.status = $('edFilterStatus').value; this.showDrafts(); };
      $('edCheckRun').onclick = () => this.checkSolution();
      $('edUnmark').onclick = () => this.unmark();
      $('edCheckAll').onclick = () => this.checkAll();
      $('edSaveOrder').onclick = () => this.saveOrder();
      const fold = () => this.toggleChecks();
      $('edChecksHead').onclick = fold;
      $('edChecksHead').onkeydown = (e) => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fold(); }
      };
      $('edChapter').onchange = () => { this.metaChanged(); this.status(); };
      $('edSection').onchange = () => this.metaChanged();
      $('edLook').onchange = () => { this.dirty = true; };
      $('edGoalAdd').onclick = () => {
        const used = this.goals;
        const next = Object.keys(Game.GOALS).find((t) => !used.includes(t)) || 'rescue';
        this.goals.push(next);
        this.renderGoals();
      };
      $('edNew').onclick = () => this.askNew();
      $('edSave').onclick = () => this.saveDraft();
      $('edRecord').onclick = () => this.record();
      $('edSend').onclick = () => this.sendBatch();
      $('edPlay').onclick = () => this.hooks.play(this.level());
      $('edExit').onclick = () => this.exit();
      window.addEventListener('resize', () => this.visible && this.layout());
    }

    setTool(t) {
      this.tool = t;
      for (const b of document.querySelectorAll('#edToolbar [data-tool]')) b.classList.toggle('on', b.dataset.tool === t);
    }

    toggleGrid() {
      this.gridOn = !this.gridOn;
      $('edGrid').classList.toggle('on', this.gridOn);
    }

    // Клавиши, пока открыт редактор. Возвращает true, если нажатие обработано.
    onKey(e, code) {
      if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT')) return false;
      if (e.ctrlKey && code === 'KeyZ') { this.undo(); e.preventDefault(); return true; }
      if (e.ctrlKey && code === 'KeyY') { this.redo(); e.preventDefault(); return true; }
      if (e.ctrlKey || e.altKey) return false;
      if (code === 'KeyB') { this.setTool('brush'); return true; }
      if (code === 'KeyR') { this.setTool('rect'); return true; }
      if (code === 'KeyF') { this.setTool('fill'); return true; }
      if (code === 'KeyG') { this.toggleGrid(); return true; }
      if (code === 'Escape') { this.exit(); return true; }
      // буква клавиши по коду — чтобы работало и в русской раскладке
      const key = code.startsWith('Key') ? code.slice(3).toLowerCase() : code.startsWith('Digit') ? code.slice(5) : '';
      const ch = Object.keys(INFO).find((c) => INFO[c].key === key);
      if (ch) { this.pick(ch); return true; }
      return false;
    }

    // ---------- Уровень, проверка, кнопки ----------

    isDevChapter() {
      const c = CHAPTERS.find((x) => x.name === $('edChapter').value);
      return !!(c && c.dev);
    }

    lookName() {
      return this.isDevChapter() ? $('edLook').value : $('edChapter').value;
    }

    level() {
      const dev = this.isDevChapter();
      const section = dev ? 'main' : $('edSection').value;
      const lv = { name: $('edName').value.trim() || 'Без названия', chapter: $('edChapter').value, map: this.rows() };
      if (this.groundRows().some((r) => r.includes(','))) lv.ground = this.groundRows();
      if (this.levelId) lv.id = this.levelId;
      if (section !== 'main') lv.section = section;
      if (section === 'tutorial' && $('edSandbox').checked) lv.sandbox = true;
      if (this.goals.length && !(this.goals.length === 1 && this.goals[0] === 'rescue')) lv.goals = this.goals.slice();
      if (section === 'bonus') lv.need = Math.max(0, Number($('edNeed').value) || 0);
      if (this.quests) lv.quests = this.quests;
      if (dev && $('edLook').value) lv.look = $('edLook').value;
      if (this.solution) lv.solution = this.solution;
      if (this.verifiedNow()) lv.status = 'verified';
      return lv;
    }

    sigNow() {
      return JSON.stringify([this.rows(), this.groundRows(), this.goals.length ? this.goals : ['rescue'], this.isDevChapter() ? $('edLook').value : '']);
    }

    verifiedNow() {
      return this.vstatus === 'verified' && !!this.solution && this.verifiedSig === this.sigNow();
    }

    stampVerified() {
      this.verifiedSig = this.vstatus === 'verified' ? this.sigNow() : null;
    }

    showVerify() {
      const now = this.verifiedNow();
      const lost = this.vstatus === 'verified' && !now;
      const text = now ? '✓ Проходим'
        : lost ? 'Отметка снимется при сохранении: карта, цели или вид изменились'
        : this.solution ? 'Есть запись, не проверена' : 'Не проверен';
      if (this.verifyText !== text) {
        this.verifyText = text;
        const el = $('edVerify');
        el.textContent = text;
        el.className = 'edMeta ' + (now ? 'verOk' : lost ? 'verLost' : '');
      }
      $('edCheckRun').hidden = !this.solution;
      $('edUnmark').hidden = !now;
    }

    setMeta(lv) {
      this.levelId = lv.id || null;
      this.quests = Array.isArray(lv.quests) ? lv.quests.slice() : null;
      this.solution = typeof lv.solution === 'string' && lv.solution ? lv.solution : null;
      this.vstatus = lv.status === 'verified' && this.solution ? 'verified' : null;
      this.verifiedSig = null;
      this.goals = Array.isArray(lv.goals) && lv.goals.length ? lv.goals.slice() : ['rescue'];
      $('edSection').value = lv.section || 'main';
      $('edSandbox').checked = !!lv.sandbox;
      $('edNeed').value = typeof lv.need === 'number' ? lv.need : 0;
      $('edLook').value = lv.look || $('edLook').options[0].value;
      this.metaChanged();
    }

    metaChanged() {
      const dev = this.isDevChapter();
      const section = $('edSection').value;
      $('edSectionRow').hidden = dev;
      $('edSandboxRow').hidden = dev || section !== 'tutorial';
      if (dev || section !== 'tutorial') $('edSandbox').checked = false;
      $('edNeedRow').hidden = dev || section !== 'bonus';
      $('edLookRow').hidden = !dev;
      $('edId').textContent = this.levelId || 'выдастся при сохранении';
      this.renderGoals();
      this.dirty = true;
    }

    renderGoals() {
      const box = $('edGoals');
      box.innerHTML = '';
      this.goals.forEach((g, k) => {
        const row = document.createElement('div');
        row.className = 'edGoalRow';
        const sel = document.createElement('select');
        sel.className = 'edField';
        const types = Object.keys(GOAL_NAMES).concat(Object.keys(Game.GOALS).filter((t) => !GOAL_NAMES[t]));
        for (const t of types) sel.add(new Option(GOAL_NAMES[t] || t, t));
        sel.value = g;
        sel.onchange = () => { this.goals[k] = sel.value; };
        const del = document.createElement('button');
        del.className = 'edBtn';
        del.textContent = '×';
        del.title = 'Убрать цель';
        del.onclick = () => {
          this.goals.splice(k, 1);
          this.renderGoals();
        };
        row.append(sel, del);
        box.appendChild(row);
      });
    }

    ensureId() {
      if (!this.levelId) {
        this.levelId = LevelStore.nextId($('edChapter').value);
        $('edId').textContent = this.levelId;
      }
    }

    key() {
      return JSON.stringify(this.level());
    }

    hasChanges() {
      return this.key() !== this.savedKey;
    }

    markSaved() {
      this.savedKey = this.key();
    }

    // Режим: новый уровень, черновик или правка записанного уровня. Табличка над полем.
    setMode(kind, id) {
      this.mode = { kind, id };
      const name = $('edName').value.trim();
      const el = $('edMode');
      el.className = 'edMode ' + kind;
      el.textContent = kind === 'draft' ? `Черновик: ${name}` : kind === 'level' ? `Правка уровня: ${name}` : 'Новый уровень';
    }

    // «● Не сохранено» или «✓ Сохранено» рядом с названием.
    showSaved() {
      const changed = this.hasChanges();
      if (changed === this.lastChanged) return;
      this.lastChanged = changed;
      const el = $('edSaved');
      el.className = changed ? 'unsaved' : 'saved';
      el.textContent = changed ? '● Не сохранено' : '✓ Сохранено';
    }

    // Выход, «Новый» или открытие другого уровня, когда есть несохранённое.
    async leaveOk() {
      return !this.hasChanges() || this.hooks.ask('Есть несохранённые изменения',
        'Выйти без сохранения?', 'Выйти', 'Остаться');
    }

    // «Уровень N»: на один больше самого большого N среди черновиков и уровней игры;
    // если таких нет — число уровней в игре + 1.
    nextName() {
      let max = 0;
      for (const lv of [...LevelStore.drafts(), ...LEVELS]) {
        const m = /^Уровень\s+(\d+)$/.exec(lv.name.trim());
        if (m) max = Math.max(max, Number(m[1]));
      }
      return `Уровень ${max ? max + 1 : LEVELS.length + 1}`;
    }

    newLevel() {
      $('edName').value = this.nextName();
      $('edChapter').value = (CHAPTERS.find((c) => !c.dev) || CHAPTERS[0]).name;
      this.setMeta({});
      this.undoStack.length = 0;
      this.redoStack.length = 0;
      this.load(this.blank());
      this.markSaved();
      this.setMode('new');
      this.pick('.');
    }

    async askNew() {
      if (!(await this.leaveOk())) return;
      this.newLevel();
    }

    check() {
      const cnt = {};
      for (const row of this.map) for (const c of row) cnt[c] = (cnt[c] || 0) + 1;
      const n = (c) => cnt[c] || 0;
      let pens = 0;
      for (let i = 1; i <= 9; i++) pens += n(String(i));
      const friends = pens + n('A');
      // у каждой решётки и клетки должна быть хотя бы одна свободная соседняя клетка для шашки
      const free = '.,$o';
      let reach = 0, cages = 0;
      for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) {
        const c = this.map[y][x];
        if (c !== 'G' && c !== 'A') continue;
        cages++;
        if ([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => free.includes((this.map[y + dy] || [])[x + dx]))) reach++;
      }
      const rows = [
        [n('@') === 1 || (n('@') === 0 && n('E') + n('g') + n('a') + n('q') >= 1), 'Герой или вход', n('@') || (n('E') + n('g') + n('a') + n('q') ? 'вход' : 0)],
        [n('@') ? null : n('E') + n('g') + n('a') + n('q') >= 1, 'Вход', n('E') + n('g') + n('a') + n('q')],
        [n('T') === 1 || (n('T') === 0 && n('x') > 0), 'Ящик ТНТ — ровно один', n('T')],
        [friends === 3, 'Друзей — три', friends],
        [pens <= n('G'), 'Решётки у загонов', `${n('G')}/${pens}`],
        [n('d') + n('x') >= cages && cages > 0, 'Шашек на все решётки', `${n('d') + n('x')}/${cages}`],
        [reach === cages && cages > 0, 'Подход к решёткам', `${reach}/${cages}`],
        [null, 'Монетки', n('$')],
        [null, 'Кристаллы', n('o')],
      ];
      // Пока только подсказка: ни на что не влияет.
      $('edChecks').innerHTML = rows
        .map(([ok, t, v]) =>
          `<li class="${ok === null ? 'opt' : ok ? 'ok' : 'bad'}"><span class="m">${ok === null ? '★' : ok ? '✓' : '!'}</span>${t}<span class="v">${v}</span></li>`)
        .join('');
    }

    status() {
      const c = this.hover;
      $('edPos').textContent = c ? `Клетка: ${c.x + 1} × ${c.y + 1}` : 'Клетка: —';
      $('edCur').textContent = 'Элемент: ' + (INFO[this.brush] ? INFO[this.brush].title : '—');
      if (this.map.length) $('edSize').textContent = `Карта: ${this.w} × ${this.h}`;
    }

    // Списки «Мои черновики» и «Уровни игры» (записанные из редактора).
    toggleChecks() {
      this.checksOpen = !this.checksOpen;
      this.applyChecksOpen();
    }

    applyChecksOpen() {
      $('edChecks').hidden = !this.checksOpen;
      $('edChecksHead').setAttribute('aria-expanded', String(this.checksOpen));
      $('edChecksHead').firstChild.textContent = this.checksOpen ? '▾' : '▸';
    }

    fillFilterChapters() {
      const box = $('edFilterChapter');
      const dev = !!(window.Progress && Progress.dev);
      const names = CHAPTERS.filter((c) => dev || !c.dev).map((c) => c.name);
      if (this.filter.chapter && !names.includes(this.filter.chapter)) this.filter.chapter = '';
      box.innerHTML = '';
      box.add(new Option('Все', ''));
      for (const n of names) box.add(new Option(n, n));
      box.value = this.filter.chapter;
      $('edFilterSection').value = this.filter.section;
      $('edFilterStatus').value = this.filter.status;
    }

    draftPasses(lv) {
      const f = this.filter;
      if (f.chapter && lv.chapter !== f.chapter) return false;
      if (f.section && (lv.section || 'main') !== f.section) return false;
      if (f.status === 'verified' && lv.status !== 'verified') return false;
      if (f.status === 'unchecked' && lv.status === 'verified') return false;
      return true;
    }

    showDrafts() {
      this.fillList($('edDrafts'), LevelStore.drafts().filter((lv) => this.draftPasses(lv)), 'draft');
      this.fillList($('edLevels'), this.orderedLevels(), 'level');
      $('edSaveOrder').hidden = !this.order;
    }

    groupOf(lv) {
      const c = CHAPTERS.find((x) => x.name === lv.chapter);
      return lv.chapter + '|' + (c && c.dev ? '' : SECTION_NAMES.some(([v]) => v === lv.section) ? lv.section : 'main');
    }

    orderedLevels() {
      const all = LevelStore.levels();
      if (this.order) {
        const byId = new Map(all.map((lv) => [lv.id, lv]));
        const same = this.order.length === all.length && this.order.every((id) => byId.has(id));
        if (same) return this.order.map((id) => byId.get(id));
        this.order = null;
      }
      return all;
    }

    dropLevel(dragId, targetId) {
      const list = this.orderedLevels().slice();
      const from = list.findIndex((lv) => lv.id === dragId);
      const to = list.findIndex((lv) => lv.id === targetId);
      if (from < 0 || to < 0 || from === to || this.groupOf(list[from]) !== this.groupOf(list[to])) return;
      const [item] = list.splice(from, 1);
      list.splice(to, 0, item);
      const ids = list.map((lv) => lv.id);
      const same = LevelStore.levels().every((lv, k) => lv.id === ids[k]);
      this.order = same ? null : ids;
      this.showDrafts();
    }

    async saveOrder() {
      if (!this.order) return;
      const ok = await this.send(() => LevelStore.saveOrder(this.order), 'Порядок уровней сохранён', true);
      if (ok) this.order = null;
      this.showDrafts();
      this.showPending();
    }

    fillList(box, list, kind) {
      const filtered = kind === 'draft' && (this.filter.chapter || this.filter.section || this.filter.status);
      box.innerHTML = list.length ? '' : `<span class="empty">${filtered ? 'Нет подходящих' : 'Пока пусто'}</span>`;
      let group = null;
      for (const lv of list) {
        if (kind === 'level' && this.groupOf(lv) !== group) {
          group = this.groupOf(lv);
          const h = document.createElement('div');
          h.className = 'edGroup';
          const sec = group.split('|')[1];
          h.textContent = lv.chapter + (sec ? ' · ' + SECTION_NAMES.find(([v]) => v === sec)[1] : '');
          box.appendChild(h);
        }
        const d = document.createElement('div');
        const open = this.mode && this.mode.kind === kind && this.mode.id === lv.id;
        d.className = 'edDraft' + (open ? ' open' : '');
        d.title = 'Открыть на поле';
        d.innerHTML = '<b></b><span></span>' + (kind === 'draft' ? '<button title="Удалить черновик">×</button>' : '');
        d.querySelector('b').textContent = (lv.status === 'verified' ? '✓ ' : '') + lv.name;
        if (lv.status === 'verified') d.classList.add('verified');
        d.querySelector('span').textContent = lv.chapter + (lv.id ? ' · ' + lv.id : '');
        d.onclick = () => this.openLevel(lv, kind);
        if (kind === 'level') {
          d.draggable = true;
          d.title = 'Открыть на поле. Перетащи, чтобы изменить порядок внутри раздела';
          d.ondragstart = (e) => {
            this.dragId = lv.id;
            e.dataTransfer.effectAllowed = 'move';
            e.dataTransfer.setData('text/plain', lv.id);
          };
          d.ondragover = (e) => {
            const from = this.orderedLevels().find((x) => x.id === this.dragId);
            if (!from || this.groupOf(from) !== this.groupOf(lv)) return;
            e.preventDefault();
            d.classList.add('dropTo');
          };
          d.ondragleave = () => d.classList.remove('dropTo');
          d.ondrop = (e) => {
            e.preventDefault();
            d.classList.remove('dropTo');
            this.dropLevel(this.dragId, lv.id);
          };
          d.ondragend = () => { this.dragId = null; };
        }
        if (kind === 'draft') {
          d.querySelector('button').onclick = (e) => {
            e.stopPropagation();
            this.deleteDraft(lv.id, lv.name);
          };
        }
        box.appendChild(d);
      }
    }

    // Открыть черновик или записанный уровень на поле.
    async editLevel(id) {
      const lv = LEVELS.find((l) => l.id === id || l.name === id);
      if (!lv) return;
      this.mode = this.mode || { kind: 'new' };
      await this.openLevel(lv, 'level', true);
    }

    async openLevel(lv, kind, force) {
      if (!force && !(await this.leaveOk())) return;
      this.remember();
      $('edName').value = lv.name;
      $('edChapter').value = CHAPTERS.some((c) => c.name === lv.chapter) ? lv.chapter : CHAPTERS[0].name;
      this.setMeta(lv);
      this.load(lv.map, lv.ground);
      this.stampVerified();
      this.markSaved();
      this.setMode(kind, lv.id);
      this.showDrafts();
    }

    async deleteDraft(id, name) {
      if (!(await this.hooks.ask('Удалить черновик?', `«${name}» пропадёт из черновиков.`, 'Удалить', 'Отмена'))) return;
      const ok = await this.send(() => LevelStore.deleteDraft(id, name), `Черновик «${name}» удалён`);
      if (ok && this.mode.kind === 'draft' && this.mode.id === id) {
        this.levelId = null;
        this.setMode('new');
        this.savedKey = null;
        this.showDrafts();
      }
    }

    dropMarkNote(wasMarked) {
      if (!wasMarked) return;
      this.vstatus = null;
      this.verifiedSig = null;
      this.toast('Отметка «проходим» снята: карта, цели или вид поля изменились. Запись прохождения осталась как заготовка.', 7000);
    }

    async saveDraft() {
      this.ensureId();
      const wasMarked = this.vstatus === 'verified' && !this.verifiedNow();
      const lv = this.level();
      $('edName').value = lv.name;
      const ok = await this.send(() => LevelStore.saveDraft(lv), `Черновик «${lv.name}» сохранён`);
      if (ok) {
        this.dropMarkNote(wasMarked);
        this.markSaved();
        this.setMode('draft', lv.id);
        this.showDrafts();
      }
    }

    async persist(doneText) {
      this.ensureId();
      const lv = this.level();
      $('edName').value = lv.name;
      const asLevel = this.mode && this.mode.kind === 'level';
      const ok = asLevel
        ? await this.send(() => LevelStore.record(lv), doneText, true)
        : await this.send(() => LevelStore.saveDraft(lv), doneText);
      if (ok) {
        this.markSaved();
        this.setMode(asLevel ? 'level' : 'draft', lv.id);
        this.showDrafts();
      }
      return { ok, asLevel, lv };
    }

    async markVerified(plan) {
      const keepSolution = this.solution;
      const keepStatus = this.vstatus;
      const keepSig = this.verifiedSig;
      this.solution = plan;
      this.vstatus = 'verified';
      this.verifiedSig = this.sigNow();
      const res = await this.persist('Уровень помечен проходимым');
      if (res.ok) {
        return { ok: true, text: `Отмечен проходимым.\n${res.asLevel ? 'Записанный уровень обновлён в файле игры, не отправлено.' : 'Сохранён как черновик «' + res.lv.name + '».'}` };
      }
      this.solution = keepSolution;
      this.vstatus = keepStatus;
      this.verifiedSig = keepSig;
      return { ok: false, text: 'Не удалось сохранить уровень. Отметка не поставлена.' };
    }

    async unmark() {
      if (!this.verifiedNow()) return;
      this.vstatus = null;
      this.verifiedSig = null;
      await this.persist('Отметка «проходим» снята');
    }

    checkSolution() {
      if (!this.solution) return;
      const r = Replay.run(this.level(), this.solution);
      this.toast(r.won ? '✓ Запись воспроизводится и ведёт к победе'
        : `✗ Запись не ведёт к победе: ${r.error || (r.lost ? 'герой проиграл' : 'уровень не пройден')}`, 6000);
    }

    checkAll() {
      const box = $('edAllResults');
      $('edAllPanel').hidden = false;
      box.innerHTML = '';
      const rows = [
        ...LevelStore.levels().map((lv) => ({ lv, from: 'игра' })),
        ...LevelStore.drafts().map((lv) => ({ lv, from: 'черновик' })),
      ];
      let ok = 0, bad = 0, none = 0;
      for (const { lv, from } of rows) {
        const d = document.createElement('div');
        d.className = 'edDraft';
        let mark, note, cls;
        if (!lv.solution) {
          none++;
          mark = '–'; note = 'нет записи'; cls = 'none';
        } else {
          const r = Replay.run(lv, lv.solution);
          if (r.won) { ok++; mark = '✓'; note = 'проходим'; cls = 'ok'; }
          else { bad++; mark = '✗'; note = (lv.status === 'verified' ? 'отмечен проходимым, но запись сломалась' : 'запись не ведёт к победе'); cls = 'bad'; }
        }
        d.classList.add('chk', cls);
        d.innerHTML = '<b></b><span></span>';
        d.querySelector('b').textContent = `${mark} ${lv.name}`;
        d.querySelector('span').textContent = `${lv.id || ''} · ${note}`;
        d.title = from + ': ' + note;
        d.onclick = () => this.openLevel(lv, from === 'игра' ? 'level' : 'draft');
        box.appendChild(d);
      }
      const head = $('edAllPanel').querySelector('h3');
      head.textContent = `Проверка записей: ✓ ${ok}  ✗ ${bad}  без записи ${none}`;
      this.toast(bad ? `Сломались записи: ${bad}` : `Все записи (${ok}) воспроизводятся`, 4000);
    }

    showPending() {
      const n = LevelStore.pending().length;
      $('edSend').textContent = n ? `📤 Отправить на GitHub (${n})` : '📤 Отправлять нечего';
      $('edSend').disabled = !n;
      $('edSend').title = n ? 'Не отправлены: ' + LevelStore.pending().join(', ') : '';
    }

    async sendBatch() {
      const n = LevelStore.pending().length;
      if (!n) return;
      if (!(await this.hooks.ask('Отправить на GitHub?', `Записанных уровней: ${n}. Будет один коммит.`, 'Отправить', 'Отмена'))) return;
      await this.send(() => LevelStore.send(), 'Уровни отправлены');
    }

    async record() {
      this.ensureId();
      const wasMarked = this.vstatus === 'verified' && !this.verifiedNow();
      const lv = this.level();
      $('edName').value = lv.name;
      const replacing = LevelStore.levels().find((r) => r.id === lv.id);
      if (replacing &&
        !(await this.hooks.ask('Заменить?', `Уровень «${replacing.name}» уже записан в игру.`, 'Заменить', 'Отмена'))) return;
      // записал черновик — он переезжает в игру и из черновиков удаляется
      const draft = LevelStore.drafts().find((d) => d.id === lv.id);
      if (draft && !replacing && !(await this.hooks.ask('Записать в игру?', 'Черновик будет удалён.', 'Записать', 'Отмена'))) return;
      const ok = await this.send(() => LevelStore.record(lv), `Уровень «${lv.name}» записан в игру`, true);
      if (!ok) return;
      if (draft) await this.send(() => LevelStore.deleteDraft(draft.id, draft.name), `Уровень «${lv.name}» записан в игру`);
      this.dropMarkNote(wasMarked);
      this.markSaved();
      this.setMode('level', lv.id);
      this.showDrafts();
    }

    // Сохранение с табличкой: «Отправляю на GitHub…» → «Сохранено и отправлено!».
    async send(action, doneText, local) {
      if (this.busy) return false;
      this.busy = true;
      document.body.classList.add('edBusy');
      if (LevelStore.isElectron && !local) this.toast('Отправляю на GitHub…', true);
      let res;
      try {
        res = await action();
      } catch (e) {
        res = { ok: false, error: e.message };
      }
      this.busy = false;
      document.body.classList.remove('edBusy');
      this.showDrafts();
      this.showPending();
      if (!res.ok) {
        this.toast('Не сохранилось: ' + (res.error || 'ошибка'));
        return false;
      }
      if (res.local) this.toast(`${doneText} — не отправлено, жми «Отправить на GitHub»`);
      else if (res.browser) this.toast(`${doneText} (в браузере — только здесь)`);
      else if (res.pushed) this.toast('Сохранено и отправлено!');
      else this.toast('Не отправилось на GitHub: ' + String(res.error || 'неизвестно').split('\n').slice(-2).join(' ').slice(0, 160), 9000);
      if (res.error) console.warn('Отправка на GitHub:', res.error);
      return true;
    }

    toast(text, stay) {
      const el = $('edToast');
      el.textContent = text;
      el.classList.add('show');
      clearTimeout(this.toastTimer);
      if (stay !== true) this.toastTimer = setTimeout(() => el.classList.remove('show'), typeof stay === 'number' ? stay : 2600);
    }

    async exit() {
      if (this.busy) return;
      if (!(await this.leaveOk())) return;
      this.hooks.exit();
    }

    // ---------- Показ ----------

    show() {
      this.visible = true;
      this.fillFilterChapters();
      this.applyChecksOpen();
      this.showDrafts();
      this.showPending();
      this.layout();
      this.dirty = true;
      if (!this.running) {
        this.running = true;
        const loop = () => {
          if (!this.visible) {
            this.running = false;
            return;
          }
          this.draw();
          requestAnimationFrame(loop);
        };
        requestAnimationFrame(loop);
      }
    }

    hide() {
      this.visible = false;
      this.drag = null;
      this.hover = null;
    }
  }

  // Значок палитры: элемент в центре кусочка 3×3, вокруг — тропинка (как в макете).
  function icon(ch) {
    const big = Terrain.canvas(S * 3, S * 3);
    const wet = 'KurIJMNhDq'.includes(ch);
    const rows = ch === '2' ? ['HHH', 'H2H', '...'] : wet ? ['WWW', 'W' + ch + 'W', 'WWW'] : ['...', '.' + ch + '.', '...'];
    Terrain.render(big, rows, { chapter: 'wSmROi0FZUVex'.includes(ch) ? (('wexiFZUV'.includes(ch)) ? 2 : 1) : 0 });
    const ic = Terrain.canvas(S * 1.5, S * 1.5);
    ic.getContext('2d').drawImage(big, S * 0.75, S * 0.75, S * 1.5, S * 1.5, 0, 0, ic.width, ic.height);
    return ic;
  }

  window.Editor = Editor;
})();
