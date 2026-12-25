const Ach = (() => {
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
  const tall = (ch, c, k = 2) => (g, px) => {
    const s = S(), cv = Terrain.canvas(3 * s, 3 * s), map = ['...', `.${c}.`, '...'];
    Terrain.render(cv, map, { chapter: ch, ground: ground(map, ch) });
    g.drawImage(cv, (1.5 - k / 2) * s, (2.1 - k) * s, k * s, k * s, 0, 0, px, px);
  };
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
  const dreamer = (bg, grow) => (g, px) => {
    const was = Sprites.asleep;
    Sprites.asleep = grow;
    furball(bg, null, {})(g, px);
    Sprites.asleep = was;
  };
  const clock = (h, m, n) => (g, px) => {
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
    for (const [turn, len] of [[h / 12, 9], [m / 60, 15]]) {
      g.moveTo(0, 0);
      g.lineTo(Math.sin(turn * Math.PI * 2) * len, -Math.cos(turn * Math.PI * 2) * len);
    }
    g.stroke();
    g.restore();
    if (n) badge(g, px, n);
  };
  const sign = (map, ch, n) => (g, px) => { tile(map, ch)(g, px); if (n) badge(g, px, n); };

  const has = (chars) => () => Progress.campaign().some((i) => Progress.isDone(i) && [...(LEVELS[i].map || []).join('')].some((c) => chars.includes(c)));
  const both = (a, b) => () => Progress.campaign().some((i) => Progress.isDone(i) && [a, b].every((c) => LEVELS[i].map.join('').includes(c)));
  const beyondFirst = (i) => Progress.chapterOf(i) !== Progress.chapterOf(Progress.campaign()[0]);
  const LATER = {
    plate: has('PQ'),
    branch: has('K'),
    arrow: has('^>v<'),
    log: has('L'),
    dam: has('D'),
    stick: has('x'),
    cart: has('mЧ'),
    barrels: has('b'),
    ram: both('m', '%'),
    rock: has('O'),
    wire: has('C(['),
    switch: has('щъыжзи'),
    doorstop: has('ЩЪЫ'),
    cat: has('Я'),
    crane: has('Й'),
    plank: has('ё'),
    tilt: has('ш'),
    fog: () => Progress.campaign().some((i) => LEVELS[i].fog && Progress.isDone(i)),
    mate: has('э'),
    palm: has('п'),
    parrot: has('ф'),
    feed: has('Ц'),
    spit: has('ц'),
    ford: both('l', 'O'),
    steam: has('Ь'),
    snuff: has('Ґ'),
    clean: () => Progress.campaign().some((i) => beyondFirst(i) && Progress.isDone(i)),
  };
  const hidden = (a) => !rank(a) && (a.secret || (LATER[a.id] ? !LATER[a.id]() : false));

  const pl = (n, one, few, many) => {
    const a = n % 10, b = n % 100;
    return a === 1 && b !== 11 ? one : a > 1 && a < 5 && (b < 12 || b > 14) ? few : many;
  };

  const LIST = [
    ['boom', 'Первый бабах', 'Взорвать первую шашку', 'Дальше будет только громче', tile(['...', '.d.', '...'], 0)],
    ['levels', 'Дорога зовёт', (n) => `Пройти ${n} ${pl(n, 'уровень', 'уровня', 'уровней')}`, 'А впереди ещё интереснее', tile(['...', '.E.', '...'], 0), false, [5, 25, 50, 120], () => real().length],
    ['gold', 'Золотые руки', (n) => `Получить ${n} ${pl(n, 'золотую медаль', 'золотые медали', 'золотых медалей')}`, 'Собрано всё до крошки', medal(), false, [1, 15, 40, 110], () => Progress.golds(true)],
    ['friends', 'Свободу лохматым!', (n) => (n === 1 ? 'Освободить первого друга' : `Освободить ${n} ${pl(n, 'друга', 'друзей', 'друзей')}`), 'Чаю на всех не хватит', furball('#8fcc5a', 1, { armsUp: true, cheer: true }), false, [1, 50, 150, 350], () => friends()],
    ['gems', 'Полные карманы', (n) => `Собрать ${n} ${pl(n, 'кристалл', 'кристалла', 'кристаллов')}`, 'Штаны сползают', tile(['...', '.o.', '...'], 0), false, [20, 60, 120, 300], () => gems()],
    ['shine', 'Ни пылинки', 'Взять золото на всех уровнях главы', 'Можно ходить в белых носках', (g, px) => {
      tile(['...', '.Y.', '...'], 0)(g, px);
      for (const [x, y, r] of [[0.27, 0.68, 0.15], [0.73, 0.68, 0.15], [0.5, 0.5, 0.21]]) UI.drawMedal(g, px * x, px * y, px * r, 3);
    }],
    ['ch:lug', 'Хозяин луга', 'Пройти главу «Луг»', 'Травка больше не хрустит', sign(['...', '.Y.', '...'], 0)],
    ['ch:kar', 'Гроза карьера', 'Пройти главу «Карьер»', 'Камня на камне не осталось', sign(['...', '.#.', '...'], 1)],
    ['ch:tur', 'На свободу!', 'Пройти главу «Ночная тюрьма»', 'Ключи можно оставить себе', (g, px) => {
      tile(['www', 'www', 'www'], 2)(g, px);
      g.save();
      g.scale(px / 48, px / 48);
      Sprites.drawFurball(g, 24, 44, Sprites.HERO, { helmet: true, cheer: true });
      g.restore();
    }],
    ['salute', 'Салют!', 'Освободить пятерых одним взрывом', 'Ура-а-а! Кто следующий?', (g, px) => {
      g.fillStyle = '#26346e'; g.fillRect(0, 0, px, px);
      for (const [x, y, r, c] of [[0.27, 0.3, 0.24, '#ffd23a'], [0.74, 0.24, 0.2, '#ff7ac8'], [0.6, 0.55, 0.15, '#7ad8ff']]) for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; g.strokeStyle = c; g.lineCap = 'round'; g.lineWidth = px * 0.028; g.beginPath(); g.moveTo(px * (x + Math.cos(a) * r * 0.35), px * (y + Math.sin(a) * r * 0.35)); g.lineTo(px * (x + Math.cos(a) * r), px * (y + Math.sin(a) * r)); g.stroke(); }
      for (const [x, y, k, f] of [[0.2, 1.0, 0.42, 2], [0.8, 1.0, 0.42, 3], [0.5, 1.02, 0.52, 1]]) { g.save(); g.translate(px * x, px * y); g.scale(px / 46 * k, px / 46 * k); Sprites.drawFurball(g, 0, 0, Sprites.FRIENDS[f], { cheer: true, armsUp: true }); g.restore(); }
    }],
    ['relic', 'Кладоискатель', 'Вынести первую реликвию', 'Ей место в музее. Или дома', over(1, (g) => Terrain.drawRelic(g, 0, 0))],
    ['stubborn', 'Упрямство', 'Победить на уровне после 10 проигрышей', 'Уровень сдался первым', furball('#d8a050', null, { helmet: true, cheer: true })],
    ['deaths', 'Семь жизней', (n) => `Проиграть ${n} ${pl(n, 'разным способом', 'разными способами', 'разными способами')} за всю игру`, 'Любопытство — страшная сила', furball('#c06a50', null, { helmet: true, armsUp: true }), false, [2, 4, 6, 8], () => Object.keys(cnt().died || {}).length],
    ['home', 'Как дома', '20 минут биться над одним уровнем', 'Можно прописываться', clock(0, 20)],
    ['time', 'Почётный подрывник', (n) => (n < 60 ? `Провести в игре ${n} минут` : `Провести в игре ${n / 60} ${pl(n / 60, 'час', 'часа', 'часов')}`), 'Чай остыл, зато весело', clock(3, 0), false, [30, 60, 120, 180], () => Math.floor((cnt().time || 0) / 60), 'мин'],
    ['plate', 'Тяжёлый аргумент', 'Открыть ворота плитой', 'Ящик постоит, ему не трудно', tile(['...', '.P.', '...'], 0)],
    ['branch', 'Легче пёрышка', 'Пройти по суку', 'Хрустнуло, но уже за спиной', tile(['WWW', '.K.', 'WWW'], 0)],
    ['arrow', 'С ветерком', 'Прокатиться на стрелке', 'Ноги отдыхают', tile(['...', '.>.', '...'], 0)],
    ['log', 'Бобёр', 'Построить мостик из бревна', 'Мост готов, зубы целы', tile(['WWW', 'WBW', 'WWW'], 0)],
    ['dam', 'Сантехник', 'Взорвать плотину', 'Воду перекрыли. Навсегда', tile(['WWW', '.DW', 'WWW'], 0)],
    ['stick', 'На расстоянии', 'Взорвать динамит пультом', 'Главное — отойти подальше', over(1, (g) => Terrain.drawStick(g, 0, 0, true, 0))],
    ['cart', 'Машинист', 'Запустить вагонетку', 'Следующая остановка — стена', over(1, (g) => Terrain.drawCart(g, 0, 0, 0, 0))],
    ['barrels', 'Пороховая душа', 'Взорвать две бочки подряд', 'Одной было мало', tile(['...', '.b.', '...'], 1)],
    ['ram', 'Без тормозов', 'Пробить стену вагонеткой', 'А вот и остановка', tile(['...', '.%.', '...'], 1)],
    ['rock', 'Каска пригодилась', 'Уронить камень с осыпи', 'Чур, не на голову', tile(['...', '.0.', '...'], 1)],
    ['wire', 'Экономия света', 'Отключить ток', 'Счёт придёт поменьше', tile(['...', '.C.', '...'], 2)],
    ['clean', 'Без ошибок', (n) => `${n} ${pl(n, 'уровень', 'уровня', 'уровней')} подряд без отмены и «Заново»`, 'Всё шло по плану', furball('#f4d070', null, { helmet: true, cheer: true }), false, [3, 5, 10, 15], () => cleanRow().length],
    ['treasure', 'Тайник', 'Найти то, что было спрятано', 'Нюх на сокровища', (g, px) => {
      tile(['...', '.c.', '...'], 0)(g, px);
      g.save();
      g.scale(px / 48.6, px / 48.6);
      g.translate(18, 17);
      Terrain.drawCoin(g, 0, 0);
      g.restore();
    }, true],
    ['mirror', 'Солнечный зайчик', 'Открыть ворота лучом через зеркало', 'Поймали и пустили в дело', over(2, (g) => Terrain.drawMirror(g, 0, 0, 'И')), true],
    ['potion', 'Светлячок', 'Выпить светящееся зелье', 'На вкус как лампочка', over(2, (g) => Terrain.drawPotion(g, 0, 0, 1)), true],
    ['guard', 'Доброе утро!', 'Разбудить сторожа', 'Он не жаворонок', over(2, (g) => Terrain.drawGuard(g, 0, 0, false, 1)), true],
    ['caught', 'Звезда сцены', 'Попасть в луч прожектора', 'Все смотрят на тебя', furball('#fff0a0', null, { helmet: true, armsUp: true }), true],
    ['shock', 'Новая причёска', 'Попасть под ток', 'Объём держится весь день', furball('#4a6ad0', null, { helmet: true, armsUp: true }), true],
    ['sink', 'Водолаз', 'Упасть в омут', 'Каска не плавает', tile(['WWW', 'WhW', 'WWW'], 0), true],
    ['steps', 'Марафон', 'Сделать 1000 шагов на одном уровне и победить', 'Лапы гудят, зато победа', furball('#8fcc5a', null, { helmet: true, look: { x: 1, y: 0 }, walk: 1.6 }), true],
    ['owl', 'Сова', 'Играть после полуночи', 'Ночью подрывать веселее', furball('#1c2040', null, { helmet: true, look: { x: 0, y: 1 } }), true],
    ['ch:tok', 'Да будет свет!', 'Пройти главу «Электростанция»', 'Счёт пришлют злодею', sign(['...', '.ж.', '...'], 4)],
    ['switch', 'Электрик', 'Дёрнуть рубильник', 'Перчатки надел — и герой', over(4, (g) => { g.save(); g.scale(0.28, 0.28); Podarki.draw('tur', g); g.restore(); })],
    ['doorstop', 'Нога в двери', 'Не дать двери закрыться', 'Дверь обиделась', sign(['...', '.Щ.', '...'], 4)],
    ['ch:por', 'Морской волк', 'Пройти главу «Порт»', 'Укачало только кота', furball('#2f7fb8', Sprites.HEROES[10], { cheer: true, armsUp: true })],
    ['cat', 'Кис-кис-кис', 'Приманить кота рыбой', 'За рыбу он и родину продаст', over(5, (g) => Terrain.drawCat(g, 0, 0, { t: 0 }))],
    ['meow', 'Кошачий концерт', 'Напугать кота взрывом', 'Он это запомнит', over(5, (g) => Terrain.drawCat(g, 0, 0, { t: 0.4, scared: true })), true],
    ['crane', 'Крановщик', 'Перенести груз краном', 'Майна! Вира! Ой…', tall(5, 'Й')],
    ['plank', 'Одноразовый мост', 'Пройти по доске через воду', 'Туда можно, обратно — вплавь', sign(['...', '.ё.', '...'], 5)],
    ['tilt', 'Качка', 'Накренить палубу штурвалом', 'Кто не привязан, тот поехал', sign(['...', '.ш.', '...'], 5)],
    ['fog', 'Вижу землю!', 'Разогнать туман трубой', 'А земля видит тебя', over(5, (g) => { g.save(); g.scale(0.28, 0.28); Podarki.draw('tok', g); g.restore(); })],
    ['mate', 'Рука помощи', 'Попросить Мигалыча дёрнуть рычаг', 'Подмигнул и дёрнул', furball('#7a9ab0', Sprites.HEROES[9], {})],
    ['ch:ost', 'Дикарь', 'Пройти главу «Остров»', 'Кокосы больше не предлагать', furball('#e8c878', Sprites.HEROES[11], { cheer: true, armsUp: true })],
    ['palm', 'Лесоруб', 'Уронить пальму мостом', 'Топор так и не понадобился', tall(6, 'п')],
    ['parrot', 'Сам дурак!', 'Разбудить попугая дудкой', 'Он первый начал', tall(6, 'ф')],
    ['feed', 'Кушать подано', 'Накормить зубастый цветок', 'Спасибо он не скажет', tall(6, 'Ц')],
    ['ch:vul', 'Горячая голова', 'Пройти главу «Вулкан»', 'Местами даже подгорела', sign(['...', '.l.', '...'], 3)],
    ['spit', 'Плевок в вечность', 'Выплюнуть предмет Зубастиком', 'Дальше всех, чище всех', tall(3, 'ц')],
    ['hot', 'Горячий приём', 'Наступить в лаву', 'Ай! Ай! Ай!', furball('#ff7a2a', null, { helmet: true, armsUp: true }), true],
    ['ford', 'Каменный брод', 'Застудить лаву глыбой', 'Осторожно, ещё тёплый', sign(['...', '.O.', '...'], 3)],
    ['steam', 'С лёгким паром!', 'Подбросить что-нибудь гейзером', 'Полотенце не выдали', sign(['...', '.Ь.', '...'], 3)],
    ['snuff', 'Пожарный', 'Потушить горящий шнур', 'Бабах отменяется', sign(['...', 'ґґЇ', '...'], 3)],
    ['dream', 'Лунатик', 'Пройти уровень во сне', 'Только не будите', dreamer('#5a6ab0', 0)],
    ['ch:gla', 'Снова лохматый', 'Пройти главу «Больница»', 'Расчёска не справилась', furball('#8fd0e8', null, { cheer: true, armsUp: true })],
    ['all', 'Великий подрывник', 'Пройти всю игру', 'Злодей до сих пор чихает от дыма', (g, px) => {
      const q = g.createRadialGradient(px / 2, px * 0.5, 0, px / 2, px * 0.5, px * 0.75);
      q.addColorStop(0, '#fff6b8'); q.addColorStop(1, '#f0962a'); g.fillStyle = q; g.fillRect(0, 0, px, px);
      g.save(); g.translate(px / 2, px * 0.55); g.fillStyle = 'rgba(255,255,255,0.4)';
      for (let i = 0; i < 12; i++) { g.rotate(Math.PI / 6); g.beginPath(); g.moveTo(0, 0); g.lineTo(-px * 0.09, -px); g.lineTo(px * 0.09, -px); g.fill(); }
      g.restore();
      const put = (x, y, k, who, o) => { g.save(); g.translate(px * x, px * y); g.scale(px / 46 * k, px / 46 * k); Sprites.drawFurball(g, 0, 0, who, o); g.restore(); };
      for (const [x, y, f] of [[0.18, 0.62, 2], [0.82, 0.62, 3], [0.14, 0.99, 1], [0.86, 0.99, 4]]) put(x, y, 0.42, Sprites.FRIENDS[f], { cheer: true, armsUp: true });
      put(0.5, 0.99, 0.82, Sprites.HERO, { helmet: true, cheer: true, armsUp: true });
    }, true],
  ].map(([id, name, how, joke, draw, secret, goals, have, unit]) => ({ id, name, how, joke, draw, secret: !!secret, goals, have, unit: unit || '', ranks: !!goals && goals.length > 1 }));
  const OWNER = { switch: 'tok', doorstop: 'tok', cat: 'por', meow: 'por', crane: 'por', plank: 'por', tilt: 'por', fog: 'por', mate: 'por', palm: 'ost', parrot: 'ost', feed: 'ost', spit: 'vul', hot: 'vul', ford: 'vul', steam: 'vul', snuff: 'vul', dream: 'gla', all: 'gla' };
  const open = (a) => {
    const p = OWNER[a.id] || (a.id.startsWith('ch:') && a.id.slice(3));
    return !p || CHAPTERS.some((c) => c.prefix === p);
  };
  const BY = new Map(LIST.map((a) => [a.id, a]));

  const slot = () => Progress.slot();
  const cnt = () => (slot() ? slot().cnt : {});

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
  const cleanRow = () => (cnt().clean || []).filter((id) => LEVELS.some((l, i) => l.id === id && beyondFirst(i)));
  const real = () => Progress.campaign().filter((i) => Progress.sectionOf(i) !== 'tutorial' && Progress.isDone(i));
  const friends = () => Math.max(cnt().friends || 0, sum(pens));
  const gems = () => sum((i) => Progress.gemsOf(i));

  let onGet = () => {};
  const rank = (a) => {
    const s = slot();
    if (!s) return 0;
    if (!a.goals) return s.ach[a.id] ? 1 : 0;
    return (s.cnt.rank && s.cnt.rank[a.id]) || 0;
  };
  const goalOf = (a) => (a.goals ? a.goals[Math.min(rank(a), a.goals.length - 1)] : 0);
  const howOf = (a, r = rank(a)) => (typeof a.how === 'function' ? a.how(a.goals[Math.min(r, a.goals.length - 1)]) : a.how);
  const full = (a) => rank(a) >= (a.goals ? a.goals.length : 1);

  function give(id, quiet) {
    const s = slot();
    const a = BY.get(id);
    if (!s || !a || !open(a) || a.goals || s.ach[id]) return false;
    s.ach[id] = Date.now();
    Progress.save();
    if (!quiet) onGet(a);
    return true;
  }

  function check(quiet) {
    const s = slot();
    if (!s) return;
    for (const a of LIST) {
      if (!a.goals) continue;
      const have = a.have();
      const r = a.goals.filter((g) => have >= g).length;
      if (r <= rank(a)) continue;
      s.cnt.rank = { ...s.cnt.rank, [a.id]: r };
      s.ach[a.id] = Date.now();
      Progress.save();
      if (!quiet) onGet(a);
    }
    CHAPTERS.forEach((c, i) => {
      if (c.dev) return;
      if (Progress.hasKey(i)) give('ch:' + c.prefix, quiet);
      const main = c.prefix === 'gla' ? [] : Progress.levelsOfChapter(i).filter((n) => Progress.sectionOf(n) === 'main');
      if (main.length && main.every((n) => Progress.medal(n) === 3)) give('shine', quiet);
    });
    const way = Progress.campaign();
    if (way.length && way.every((i) => Progress.isDone(i))) give('all', quiet);
  }

  function sync() {
    const s = slot();
    if (!s) return;
    Progress.honest();
    if (s.cnt.friends == null) s.cnt.friends = sum(pens);
    check(true);
    if (s.cnt.friends) {
      give('boom', true);
    }
  }

  function freed(n) {
    if (!slot() || !n) return;
    cnt().friends = friends() + n;
    if (n >= 5) give('salute');
    check();
  }

  function time(sec) {
    if (!slot() || !(sec > 0)) return;
    cnt().time = (cnt().time || 0) + sec;
    if (new Date().getHours() < 4) give('owl');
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

  function active(id, sec) {
    if (!slot() || !(sec > 0)) return;
    const n = ((cnt().act && cnt().act[id]) || 0) + sec;
    cnt().act = { ...cnt().act, [id]: n };
    if (n >= 20 * 60) give('home');
    Progress.save();
  }

  function failed(id) {
    if (!slot()) return;
    cnt().fails = { ...cnt().fails, [id]: ((cnt().fails && cnt().fails[id]) || 0) + 1 };
    Progress.save();
  }

  function won(id, clean, moves) {
    if (!slot()) return;
    if (cnt().fails) {
      if (cnt().fails[id] >= 10) give('stubborn');
      delete cnt().fails[id];
    }
    if (cnt().act) delete cnt().act[id];
    if (moves >= 1000) give('steps');
    const at = LEVELS.findIndex((l) => l.id === id);
    const ch = at >= 0 && CHAPTERS.find((c) => c.name === LEVELS[at].chapter);
    if (ch && ch.prefix === 'gla') give('dream');
    if (at < 0 || (beyondFirst(at) && Progress.sectionOf(at) !== 'tutorial')) cnt().clean = clean ? [...new Set([...(cnt().clean || []), id])].slice(-20) : [];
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
  const shortDate = (t) => { const d = new Date(t); return [d.getDate(), d.getMonth() + 1, d.getFullYear()].map((n) => String(n).padStart(2, '0')).join('.'); };

  return {
    get LIST() { return LIST.filter(open); },
    icon, give, check, sync, freed, time, died, won, date,
    active, failed, hidden, rank, goalOf, howOf, full, shortDate,
    got: (a) => (rank(a) ? slot().ach[a.id] : 0),
    count: () => LIST.filter((a) => open(a) && rank(a)).length,
    listen: (fn) => { onGet = fn; },
  };
})();
