const Pomosch = (() => {
  const OUT = '#2a1404';
  const key = (id) => `<b>${Keys.label(id)}</b>`;
  const BASE = () => [
    ['', ['..,,,,', '..fGf,', '..f1f,'], 'Освободи <b>всех друзей</b> из клеток'],
    ['', ['......', '.@d.G1', '......'], 'Толкай шашку <b>вплотную</b> к решётке'],
    ['', ['......', '.@T...', '......'], `${key('use')} у ящика ТНТ — взрываются все шашки`, 'use'],
    ['', ['......', '..d...', '......'], 'Взрыв бьёт <b>крестом</b> — не стой рядом', 'cross'],
    ['', ['......', '.%_#_.', '......'], 'Взрыв ломает <b>кирпич и камень</b>'],
    ['', ['......', '.$.o..', '......'], 'Монетки и кристаллы — для <b>медалей</b>'],
  ];
  const PAGES = [
    { name: 'Основы', base: true, cards: BASE },
    { p: 'lug', ch: 0, g: '.', cards: () => [
      ['PQ', ['......', '.@cP.U', '......'], 'Ящик на плите держит ворота <b>открытыми</b>'],
      ['L', ['...WW.', '.@LWW.', '...WW.'], 'Бревно в воде станет <b>мостиком</b>'],
      ['IJMN', ['......', 'JJJJJW', '......'], 'Течение <b>уносит</b> бревно до тихой воды'],
      ['D', ['......', 'WWWD..', 'WWW...'], 'Взорви плотину — вода <b>уйдёт</b>'],
      ['^>v<', ['......', '.>>>>.', '......'], 'Стрелки везут и Фитиля, и вещи'],
      ['K', ['WWWWWW', '..K.uu', 'WWWWWW'], 'По суку пройдёшь <b>один раз</b>. Вещи тонут и там, и на кувшинке'],
      ['h', ['WWWWWW', 'WWhhWW', 'WWWWWW'], 'Омут затягивает <b>всех</b>'],
      ['x', ['......', '..x...', '......'], `${key('place')} — положить динамит. Отойди и жми ${key('use')}`],
    ] },
    { p: 'kar', ch: 1, g: '=', cards: () => [
      ['S', ['......', '..SS..', '......'], 'Два шага подряд по песку — и <b>засосёт</b>'],
      ['m', ['......', 'RmRRR%', '......'], 'Вагонетка едет до упора, а с разгона <b>ломает стены</b>'],
      ['Ч←→↑↓', ['......', '→RRmRR', '......'], `${key('use')} у рычага — вагонетка поедет. Стрелка показывает куда`],
      ['Ж', ['......', 'RmRЖ..', '......'], 'Железный ящик сдвинет только <b>вагонетка</b>'],
      ['b', ['......', '..b...', '......'], 'Бочка взрывается от взрыва рядом и бьёт <b>во все стороны</b>', 'square'],
      ['O', ['..O...', '......', '......'], 'Взорви осыпь — вниз упадёт <b>камень</b>'],
      ['m', ['......', '.@mRRR', '......'], `${key('place')} у вагонетки — динамит <b>поедет</b> внутри`],
      ['8', ['.ffff.', '.G8.fb', '.ffff.'], 'Клетку с бочкой на замке берёт только <b>бочка</b>', null, true],
    ] },
    { p: 'tur', ch: 2, g: ':', cards: () => [
      ['i', ['wwwwww', '.Ч..i.', '......'], 'Рычаг зажигает фонарь <b>на 10 шагов</b>'],
      ['C', ['wwwwww', '.cp.C.', 'wwwwww'], 'Ящик на плите <b>выключает</b> ток'],
      ['П', ['wwwwww', 'П.....', 'wwwwww'], 'Попал в луч — <b>пойман</b>', 'beam'],
      ['Z', ['......', '..Z...', '......'], 'Этот прожектор <b>поворачивается</b> с каждым шагом'],
      ['Э', ['wwwwww', '..И.Д.', 'wwЭwww'], 'Зеркало <b>поворачивает</b> луч. Попал в глазок — ворота открыты'],
      ['Б', ['......', '..Б...', '......'], 'Выпил зелье — светишься <b>10 шагов</b>'],
      ['Ш', ['......', '..Ш...', '......'], 'Фонарь и луч <b>разбудят</b> сторожа. И наступать на него нельзя'],
    ].concat([['e', ['wwewww', '......', '......'], 'Треснутую стену берёт только <b>одиночный динамит</b>']]) },
    { p: 'tok', ch: 4, g: '.', cards: () => [
      ['щж', ['//////', '.щ..Щ.', '//////'], 'Рубильник включён — дверь с его значком <b>открыта</b>'],
      ['щж', ['//////', '.ж..C.', '//////'], 'Но и забор с этим значком <b>бьёт током</b>'],
      ['p)]', ['//////', '.cp.C.', '//////'], 'Ящик на плите выключает <b>только забор</b>'],
      ['ЩЪЫ', ['//////', '..Щc..', '//////'], 'Вещь в проёме <b>не даст</b> двери закрыться'],
      ['ыи', ['......', 'ы>>>>.', '......'], 'Ленты едут, пока включён рубильник <b>▲</b>'],
    ] },
    { p: 'por', ch: 5, g: '.', cards: () => [
      ['Я', ['......', '.Я..ю.', '......'], 'Кот видит рыбу <b>по прямой</b> — бежит к ней'],
      ['Я', ['......', '.d.Я..', '......'], 'Взрыв рядом кота <b>пугает</b>'],
      ['Й', ['......', '.йЙй.Ч', '......'], 'Рычаг — и кран <b>перенесёт</b> груз на другую метку'],
      ['ё', ['...W..', '.ё.W..', '...W..'], 'Доска в воде — мостик <b>на один раз</b>'],
      ['ш', ['......', '..ш.c.', '......'], `${key('use')} у штурвала, потом стрелка — всё <b>покатится</b>`],
      ['fog', ['......', '..@...', '......'], `${key('gift')} — подзорная труба, потом стрелка: <b>куда смотреть</b>`],
      ['э', ['......', '.эfЧf.', '......'], 'Посмотри в трубу на рычаг — Мигалыч его <b>дёрнет</b>'],
    ] },
    { p: 'ost', ch: 6, g: '.', cards: () => [
      ['п', ['...WW.', '.xпWW.', '...WW.'], 'Взрыв роняет пальму <b>от себя</b>. Это мост'],
      ['ф', ['......', '.@..ф.', '......'], `${key('gift')} — дудка. Попугай проснётся и пойдёт <b>наоборот</b>`],
      ['ф', ['......', '..фc..', '......'], 'Попугай тоже <b>толкает</b> вещи'],
      ['Ц', ['......', '.@cЦ..', '......'], `Цветок глотает вещи. ${key('gift')} — <b>выплюнет</b> от тебя`],
    ] },
    { p: 'vul', ch: 3, g: '-', cards: () => [
      ['l', ['......', '..lll.', '......'], 'В лаве вещи <b>сгорают</b>'],
      ['&', ['..lll.', '.&lll.', '..lll.'], 'Глыба в лаве застынет — можно <b>пройти</b>'],
      ['ц', ['......', '.@ц...', '......'], 'Зубастика в горшке можно <b>возить с собой</b>'],
      ['Ь', ['......', '..Ь...', '......'], 'Гейзер <b>кидает</b> вперёд на три клетки'],
      ['Ґ', ['......', 'ҐґґґґЇ', '......'], 'Шнур горит <b>по клетке за шаг</b>. Не дай дойти до бочки'],
      ['Ґ', ['......', 'Ґґґ&ґЇ', '......'], 'Глыба на шнуре <b>гасит</b> огонь'],
    ] },
  ];
  let at = 0;

  const met = (chars) => !chars || Progress.campaign().some((i) => Progress.isUnlocked(i) && (chars === 'fog' ? LEVELS[i].fog : LEVELS[i].map.some((r) => [...r].some((c) => chars.includes(c)))));

  function card(page, [, map, text, extra, steel]) {
    const T = Terrain, S = T.S, el = document.createElement('div');
    el.className = 'hCard';
    const cv = T.canvas(S * 6, S * 3);
    T.render(cv, map, { chapter: page.ch || 0, ground: map.map((r) => r.replace(/./g, (c) => (page.base && c === ',' ? ',' : page.g || '.'))), steel });
    const g = cv.getContext('2d');
    const glow = (list) => { g.fillStyle = 'rgba(255,120,20,0.5)'; for (const [x, y] of list) g.fillRect(x * S, y * S, S, S); };
    if (extra === 'cross') {
      glow([[2, 0], [1, 1], [2, 1], [3, 1], [2, 2]]);
      g.strokeStyle = 'rgba(30,20,10,0.85)';
      g.lineWidth = 3;
      for (const [x, y] of [[1, 0], [3, 0], [1, 2], [3, 2]]) {
        g.beginPath();
        g.moveTo(x * S + 10, y * S + 10); g.lineTo(x * S + S - 10, y * S + S - 10);
        g.moveTo(x * S + S - 10, y * S + 10); g.lineTo(x * S + 10, y * S + S - 10);
        g.stroke();
      }
    }
    if (extra === 'square') { g.globalCompositeOperation = 'multiply'; glow([0, 1, 2].flatMap((y) => [1, 2, 3].map((x) => [x, y]))); g.globalCompositeOperation = 'source-over'; }
    if (extra === 'beam') { const q = g.createLinearGradient(S, 0, S * 6, 0); q.addColorStop(0, 'rgba(255,240,150,0.85)'); q.addColorStop(1, 'rgba(255,240,150,0.25)'); g.fillStyle = q; g.fillRect(S * 0.9, S * 1.2, S * 5.1, S * 0.6); }
    if (extra === 'use') {
      const x = S * 3.3, y = S * 1.05, w = S * 2.3, h = S * 0.9;
      g.fillStyle = OUT; g.beginPath(); g.roundRect(x, y, w, h + 4, 6); g.fill();
      g.fillStyle = '#fff8e4'; g.beginPath(); g.roundRect(x + 2, y + 2, w - 4, h - 4, 5); g.fill();
      g.fillStyle = OUT; g.font = '900 15px "Arial Black", Arial'; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText(Keys.label('use').toUpperCase(), x + w / 2, y + h / 2, w - 10);
    }
    el.append(cv);
    el.insertAdjacentHTML('beforeend', `<p>${text}</p>`);
    return el;
  }

  function legend(box) {
    const k = (id, text) => `<span><kbd>${Keys.label(id)}</kbd> ${text}</span>`;
    box.insertAdjacentHTML('beforeend', '<div class="hRow"><div class="hBox hMedals"></div><div class="hBox keys">' +
      '<span><kbd>↑</kbd><kbd>↓</kbd><kbd>←</kbd><kbd>→</kbd> ходить</span>' + k('undo', 'отмена') + k('restart', 'заново') + k('hint', 'подсказка') + k('mute', 'звук') + '</div></div>');
    ['пройден', 'все монетки или кристаллы', 'собрано всё'].forEach((t, i) => {
      const c = document.createElement('canvas');
      c.width = 60;
      c.height = 80;
      UI.drawMedal(c.getContext('2d'), 30, 52, 24, i + 1);
      const m = document.createElement('span');
      m.className = 'hMedal';
      m.append(c, t);
      box.querySelector('.hMedals').append(m);
    });
  }

  function draw(box) {
    const pages = PAGES.map((p) => ({ ...p, ch: p.p === undefined ? 0 : CHAPTERS.filter((c) => !c.dev).findIndex((c) => c.prefix === p.p), look: p.ch, list: p.cards().filter((c) => met(c[0])) })).filter((p) => p.list.length && p.ch >= 0);
    at = Math.min(at, pages.length - 1);
    const page = pages[at], tabs = document.createElement('div'), grid = document.createElement('div');
    box.innerHTML = '';
    tabs.className = 'hTabs';
    pages.forEach((p, i) => {
      const b = document.createElement('button');
      b.textContent = p.name || CHAPTERS.find((c) => c.prefix === p.p).name;
      b.className = i === at ? 'on' : '';
      b.onclick = () => { at = i; Sfx.click(); draw(box); };
      tabs.append(b);
    });
    grid.className = 'helpGrid' + (page.base ? '' : ' wide') + (page.list.length > 6 ? ' many' : '');
    for (const c of page.list) grid.append(card({ ...page, ch: page.look || 0 }, c));
    if (pages.length > 1) box.append(tabs);
    box.append(grid);
    if (page.base) legend(box);
  }

  return { draw, met, step(d, box) { at = Math.max(0, at + d); draw(box); } };
})();
