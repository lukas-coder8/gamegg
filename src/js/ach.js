const Ach = (() => {
  const HOUR = 3600;
  const S = () => Terrain.S;
  const ground = (map, ch) => map.map((r) => r.replace(/./g, ch === 2 ? ':' : '.'));

  function tile(map, ch, x = 1, y = 1) {
    return (g, px) => {
      const s = S();
      const cv = Terrain.canvas(map[0].length * s, map.length * s);
      Terrain.render(cv, map, { chapter: ch, ground: ground(map, ch) });
      const k = 1.35;
      g.drawImage(cv, (x + 0.5 - k / 2) * s, (y + 0.5 - k / 2) * s, k * s, k * s, 0, 0, px, px);
    };
  }
  const EMPTY = ['...', '...', '...'];
  const over = (ch, draw) => (g, px) => {
    tile(EMPTY, ch)(g, px);
    g.save();
    g.scale(px / 48.6, px / 48.6);
    g.translate(6.3, 6.3);
    draw(g);
    g.restore();
  };
  const medal = (n) => (g, px) => {
    tile(EMPTY, 0)(g, px);
    UI.drawMedal(g, px / 2, px * 0.62, px * 0.24, 3);
    if (n) badge(g, px, n);
  };
  const badge = (g, px, n) => {
    g.font = `900 ${Math.round(px * 0.3)}px "Arial Black", Arial, sans-serif`;
    g.textAlign = 'right';
    g.textBaseline = 'alphabetic';
    g.lineJoin = 'round';
    g.lineWidth = px * 0.1;
    g.strokeStyle = '#2a1404';
    g.strokeText(n, px * 0.95, px * 0.93);
    g.fillStyle = '#ffe070';
    g.fillText(n, px * 0.95, px * 0.93);
  };
  const furball = (bg, who, opts, n) => (g, px) => {
    g.fillStyle = bg;
    g.fillRect(0, 0, px, px);
    g.save();
    g.scale(px / 46, px / 46);
    Sprites.drawFurball(g, 23, 41, typeof who === 'number' ? Sprites.FRIENDS[who] : who || Sprites.HERO, opts);
    g.restore();
    if (n) badge(g, px, n);
  };
  const clock = (n) => (g, px) => {
    g.fillStyle = '#7a4a22';
    g.fillRect(0, 0, px, px);
    g.save();
    g.translate(px / 2, px / 2);
    g.scale(px / 60, px / 60);
    g.lineWidth = 4;
    g.strokeStyle = '#2a1404';
    g.fillStyle = '#fff2cc';
    g.beginPath();
    g.arc(0, 0, 22, 0, Math.PI * 2);
    g.fill();
    g.stroke();
    g.lineWidth = 2.5;
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      g.beginPath();
      g.moveTo(Math.cos(a) * 16, Math.sin(a) * 16);
      g.lineTo(Math.cos(a) * 18.5, Math.sin(a) * 18.5);
      g.stroke();
    }
    g.lineCap = 'round';
    g.lineWidth = 4;
    g.beginPath();
    g.moveTo(0, 0);
    g.lineTo(0, -13);
    g.moveTo(0, 0);
    g.lineTo(9, 4);
    g.stroke();
    g.restore();
    if (n) badge(g, px, n);
  };
  const sign = (map, ch, n) => (g, px) => { tile(map, ch)(g, px); if (n) badge(g, px, n); };

  const LIST = [
    ['boom', 'Первый бабах', 'Взорвать первую шашку', 'Дальше будет только громче', tile(['...', '.d.', '...'], 0)],
    ['friend', 'Свободу лохматым!', 'Освободить первого друга', 'Один есть, остальные ждут', furball('#8fcc5a', 1, { armsUp: true, cheer: true })],
    ['plate', 'Тяжёлый аргумент', 'Открыть ворота плитой', 'Ящик постоит, ему не трудно', tile(['...', '.P.', '...'], 0)],
    ['branch', 'Легче пёрышка', 'Пройти по суку', 'Хрустнуло, но уже за спиной', tile(['WWW', '.K.', 'WWW'], 0)],
    ['arrow', 'С ветерком', 'Прокатиться на стрелке', 'Ноги отдыхают', tile(['...', '.>.', '...'], 0)],
    ['log', 'Бобёр', 'Построить мостик из бревна', 'Мост готов, зубы целы', tile(['WWW', 'WBW', 'WWW'], 0)],
    ['dam', 'Сантехник', 'Взорвать плотину', 'Воду перекрыли. Навсегда', tile(['WWW', '.DW', 'WWW'], 0)],
    ['treasure', 'Тайник', 'Найти то, что было спрятано', 'Нюх на сокровища', (g, px) => {
      tile(['...', '.c.', '...'], 0)(g, px);
      g.save();
      g.scale(px / 48.6, px / 48.6);
      g.translate(18, 17);
      Terrain.drawCoin(g, 0, 0);
      g.restore();
    }],
    ['stick', 'На расстоянии', 'Взорвать динамит пультом', 'Главное — отойти подальше', over(1, (g) => Terrain.drawStick(g, 0, 0, true, 0))],
    ['cart', 'Машинист', 'Запустить вагонетку', 'Следующая остановка — стена', over(1, (g) => Terrain.drawCart(g, 0, 0, 0, 0))],
    ['ram', 'Без тормозов', 'Пробить стену вагонеткой', 'А вот и остановка', tile(['...', '.%.', '...'], 1)],
    ['barrels', 'Пороховая душа', 'Взорвать две бочки подряд', 'Одной было мало', tile(['...', '.b.', '...'], 1)],
    ['rock', 'Каска пригодилась', 'Уронить камень с осыпи', 'Чур, не на голову', tile(['...', '.0.', '...'], 1)],
    ['wire', 'Экономия света', 'Отключить ток', 'Счёт придёт поменьше', tile(['...', '.C.', '...'], 2)],
    ['mirror', 'Солнечный зайчик', 'Открыть ворота лучом через зеркало', 'Поймали и пустили в дело', over(2, (g) => Terrain.drawMirror(g, 0, 0, 'И')), true],
    ['potion', 'Светлячок', 'Выпить светящееся зелье', 'На вкус как лампочка', over(2, (g) => Terrain.drawPotion(g, 0, 0, 1)), true],
    ['guard', 'Доброе утро!', 'Разбудить сторожа', 'Он не жаворонок', over(2, (g) => Terrain.drawGuard(g, 0, 0, false, 1)), true],
    ['caught', 'Звезда сцены', 'Попасть в луч прожектора', 'Все смотрят на тебя', furball('#fff0a0', null, { helmet: true, armsUp: true }), true],
    ['shock', 'Новая причёска', 'Попасть под ток', 'Объём держится весь день', furball('#4a6ad0', null, { helmet: true, armsUp: true }), true],
    ['sink', 'Водолаз', 'Упасть в омут', 'Каска не плавает', tile(['WWW', 'WhW', 'WWW'], 0), true],
    ['deaths', 'Семь жизней', 'Попасть в семь разных бед', 'Любопытство — страшная сила', furball('#c06a50', null, { helmet: true, armsUp: true }, '7'), false, 7, () => Object.keys(cnt().died || {}).length],
    ['stubborn', 'Упрямство', 'Пройти уровень после 10 неудач', 'Уровень сдался первым', furball('#d8a050', null, { helmet: true, cheer: true })],
    ['clean', 'Без права на ошибку', '5 уровней подряд без отмены и «Заново»', 'Всё шло по плану', furball('#f4d070', null, { helmet: true, cheer: true }, '5'), false, 5, () => (cnt().clean || []).length],
    ['relic', 'Кладоискатель', 'Вынести первую реликвию', 'Ей место в музее. Или дома', over(1, (g) => Terrain.drawRelic(g, 0, 0))],
    ['gold1', 'Золотые руки', 'Получить первую золотую медаль', 'Собрано всё до крошки', medal()],
    ['gold10', 'Золотой запас', 'Получить 10 золотых медалей', 'Карман уже звенит', medal('10'), false, 10, () => Progress.golds()],
    ['gold30', 'Золотая лихорадка', 'Получить 30 золотых медалей', 'Остановиться невозможно', medal('30'), false, 30, () => Progress.golds()],
    ['gold50', 'Золотая гора', 'Получить 50 золотых медалей', 'Пора заводить сейф', medal('50'), false, 50, () => Progress.golds()],
    ['friends30', 'Целая компания', 'Освободить 30 друзей', 'Чаю на всех не хватит', furball('#8fcc5a', 3, { armsUp: true, cheer: true }, '30'), false, 30, () => friends()],
    ['gems50', 'Полные карманы', 'Собрать 50 кристаллов', 'Штаны сползают', sign(['...', '.o.', '...'], 0, '50'), false, 50, () => gems()],
    ['ch:lug', 'Хозяин луга', 'Пройти главу «Луг»', 'Травка больше не хрустит', sign(['...', '.Y.', '...'], 0)],
    ['ch:kar', 'Гроза карьера', 'Пройти главу «Карьер»', 'Камня на камне не осталось', sign(['...', '.#.', '...'], 1)],
    ['ch:tur', 'На свободу!', 'Пройти главу «Ночная тюрьма»', 'Ключи можно оставить себе', (g, px) => {
      tile(['www', 'www', 'www'], 2)(g, px);
      g.save();
      g.scale(px / 48, px / 48);
      Sprites.drawFurball(g, 24, 44, Sprites.HERO, { helmet: true, cheer: true });
      g.restore();
    }],
    ['day', 'Чай остыл', 'Играть час за один день', 'Ещё один уровень — и всё', clock('1'), false, 60, () => Math.floor(today().s / 60), 'мин'],
    ['time5', 'Как дома', 'Провести в игре 5 часов', 'Можно прописываться', clock('5'), false, 5, () => Math.floor((cnt().time || 0) / HOUR), 'ч'],
    ['time20', 'Почётный подрывник', 'Провести в игре 20 часов', 'Фитиль гордится знакомством', clock('20'), false, 20, () => Math.floor((cnt().time || 0) / HOUR), 'ч'],
  ].map(([id, name, how, joke, draw, secret, goal, have, unit]) => ({ id, name, how, joke, draw, secret: !!secret, goal, have, unit: unit || '' }));
  const BY = new Map(LIST.map((a) => [a.id, a]));

  const slot = () => Progress.slot();
  const cnt = () => (slot() ? slot().cnt : {});
  const dayKey = () => {
    const d = new Date();
    return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
  };
  const today = () => (cnt().day && cnt().day.d === dayKey() ? cnt().day : { d: dayKey(), s: 0 });

  function sum(fn) {
    return Progress.campaign().reduce((n, i) => n + (Progress.isDone(i) ? fn(i) : 0), 0);
  }
  const penCache = {};
  function pens(i) {
    if (penCache[i] == null) {
      try { penCache[i] = Game.createState(LEVELS[i]).friendsTotal || 0; } catch (e) { penCache[i] = 0; }
    }
    return penCache[i];
  }
  const friends = () => Math.max(cnt().friends || 0, sum(pens));
  const gems = () => sum((i) => Progress.gemsOf(i));

  let onGet = () => {};
  function give(id, quiet) {
    const s = slot();
    if (!s || !BY.has(id) || s.ach[id]) return false;
    s.ach[id] = Date.now();
    Progress.save();
    if (!quiet) onGet(BY.get(id));
    return true;
  }

  function check(quiet) {
    if (!slot()) return;
    for (const a of LIST) if (a.goal && !slot().ach[a.id] && a.have() >= a.goal) give(a.id, quiet);
    if (Progress.golds() > 0) give('gold1', quiet);
    CHAPTERS.forEach((c, i) => { if (!c.dev && Progress.hasKey(i)) give('ch:' + c.prefix, quiet); });
  }

  function sync() {
    const s = slot();
    if (!s) return;
    if (s.cnt.friends == null) s.cnt.friends = sum(pens);
    check(true);
    if (s.cnt.friends) {
      give('friend', true);
      give('boom', true);
    }
  }

  function freed(n) {
    if (!slot() || !n) return;
    cnt().friends = friends() + n;
    give('friend');
    check();
  }

  function time(sec) {
    if (!slot() || !(sec > 0)) return;
    const d = today();
    d.s += sec;
    cnt().day = d;
    cnt().time = (cnt().time || 0) + sec;
    check();
  }

  function died(by) {
    if (!slot()) return;
    cnt().died = { ...cnt().died, [by]: (cnt().died && cnt().died[by] || 0) + 1 };
    const id = { guard: 'guard', caught: 'caught', shock: 'shock', drown: 'sink' }[by];
    if (id) give(id);
    check();
    Progress.save();
  }

  function won(id, clean, stubborn) {
    if (!slot()) return;
    cnt().clean = clean ? [...new Set([...(cnt().clean || []), id])].slice(-5) : [];
    if (stubborn) give('stubborn');
    check();
    Progress.save();
  }

  function icon(a, px, off) {
    const c = Terrain.canvas(px, px);
    const g = c.getContext('2d');
    g.imageSmoothingQuality = 'high';
    if (off === 'secret') {
      g.fillStyle = '#4a2c12';
      g.fillRect(0, 0, px, px);
      g.fillStyle = '#8a5a2c';
      g.font = `900 ${Math.round(px * 0.62)}px "Arial Black", Arial, sans-serif`;
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText('?', px / 2, px * 0.54);
    } else {
      a.draw(g, px);
      if (off) {
        g.globalCompositeOperation = 'saturation';
        g.fillStyle = '#777';
        g.fillRect(0, 0, px, px);
        g.globalCompositeOperation = 'source-over';
        g.fillStyle = 'rgba(30,16,6,0.5)';
        g.fillRect(0, 0, px, px);
      }
    }
    return c;
  }

  const MONTHS = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
  const date = (t) => { const d = new Date(t); return `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`; };

  return {
    LIST, icon, give, check, sync, freed, time, died, won, date,
    got: (id) => (slot() ? slot().ach[id] : 0),
    count: () => LIST.filter((a) => slot() && slot().ach[a.id]).length,
    listen: (fn) => { onGet = fn; },
  };
})();
