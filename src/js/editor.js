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
    ['Старт', [
      ['@', 'Герой', 'Откуда начинает Фитиль. Один на уровень.'],
      ['E', 'Вход', 'Табличка-стрелка на краю карты: герой входит с неё.'],
      ['g', 'Люк', 'Герой вылезает из люка; потом люк захлопывается — стена.'],
      ['a', 'Верёвка', 'Герой спускается сверху на эту клетку.'],
      ['q', 'Полое бревно', 'В течении: герой выпрыгивает на берег, бревно уплывает и становится мостиком.'],
    ]],
    ['Земля и стены', [
      ['.', 'Тропинка', 'Нижний слой: меняет землю под клеткой, что стоит в клетке — остаётся. Убрать предмет — ластик или правая кнопка с протяжкой.'],
      [',', 'Трава', 'В Порту это палуба корабля, на Острове джунгли; стена и украшения меняются вместе с землёй под ними. Нижний слой: что стоит в клетке, остаётся. Повторный щелчок — снова тропинка.'],
      [':', 'Пол тюрьмы', 'Нижний слой, тёмно-синий, как в Ночной тюрьме. В Порту — капитанский мостик. Что стоит в клетке, остаётся.'],
      ['=', 'Земля карьера', 'Нижний слой, оранжевая, как в Карьере. Что стоит в клетке, остаётся.'],
      ['-', 'Пепел', 'Нижний слой, тёмно-бурый, как у Вулкана. Что стоит в клетке, остаётся.'],
      ['z', 'Сухое дно', 'Нижний слой, как дно, откуда ушла вода. Что стоит в клетке, остаётся.'],
      ['+', 'Застывшая лава', 'Нижний слой, как лава, в которую столкнули глыбу. Что стоит в клетке, остаётся.'],
      ['H', 'Изгородь', 'Стена. Соседние клетки сливаются в один массив.'],
      ['/', 'Ровный край', 'Та же изгородь или обрыв, но без бугров: кирпич, ящик и вода встают вплотную. С обычной изгородью сливается.', true],
      ['W', 'Вода', 'Не пройти. Шашка в воде тонет, бревно становится мостиком.'],
      ['Y', 'Куст', 'Стена-украшение на одну клетку.'],
      ['*', 'Клумба', 'Стена-украшение, сливается из нескольких клеток.'],
      ['f', 'Ограда', 'Стенка загончика. Вид сам по главе: Луг — дерево, Карьер — доски, Тюрьма — сетка.'],
      ['s', 'Сломанная стена', 'Декор: развалившийся кусок кирпичной стены. Стена, взрыв не ломает.'],
      ['y', 'Сломанный сук', 'Декор на земле. Стена-украшение.'],
      ['l', 'Лава', 'Фитиль наступил — «Ай!» и отскочил обратно, ход не тратится. Предметы в ней сгорают, глыба застывает.'],
      ['#', 'Камень', 'Стена, взрыв не ломает.'],
      ['%', 'Кирпич', 'Стена, ломается взрывом — остаются обломки, по ним можно ходить.'],
    ]],
    ['Тюрьмы и друзья', [
      ['A', 'Железная клетка', 'Тюрьма на 1 клетку, друг уже внутри. Ломается взрывом рядом.'],
      ['2', 'Друг', 'Ставь в нишу изгороди или в загончик — тюрьма на 2–3 клетки.'],
      ['7', 'Дед Кайло', 'Важный друг, финал Луга. Поставь в закрытый загончик с одной решёткой — клетка станет золотой.', true],
      ['8', 'Искорка', 'Важный друг, финал Карьера. Поставь в закрытый загончик с одной решёткой — клетка станет бронированной, её берёт только бочка.', true],
      ['9', 'Тётя Розетка', 'Важный друг, финал Тюрьмы. Поставь в закрытый загончик с одной решёткой — клетка станет бронированной, её берёт только бочка.', true],
      ['Δ', 'Мигалыч', 'Важный друг, финал Электростанции. Поставь в закрытый загончик с одной решёткой — клетка станет бронированной, её берёт только бочка.', true],
      ['Σ', 'Боцман Свистун', 'Важный друг, финал Порта. Поставь в закрытый загончик с одной решёткой — клетка станет бронированной, её берёт только бочка.', true],
      ['Λ', 'Бабуля Лиана', 'Важный друг, финал Острова. Поставь в закрытый загончик с одной решёткой — клетка станет бронированной, её берёт только бочка.', true],
      ['Ω', 'Жена Фитиля', 'Финал Вулкана. Поставь рядом с сыном в один закрытый загончик с одной решёткой — получится клетка на двоих, её берёт только бочка.', true],
      ['Ψ', 'Сын Фитиля', 'Финал Вулкана. Поставь рядом с мамой в один закрытый загончик с одной решёткой — получится клетка на двоих, её берёт только бочка.', true],
      ['G', 'Решётка', 'Её ломает взрыв. Шашка — вплотную, не по диагонали. Бронированную клетку важного друга (везде, кроме Луга) берёт только бочка с порохом.'],
      ['j', 'Деревянная решётка', 'Как решётка, только деревянная (для Луга и Карьера). Ломается взрывом.'],
    ]],
    ['Предметы', [
      ['d', 'Шашка', 'Динамит. Толкается, взрывается крестом, в воде тонет.'],
      ['L', 'Бревно', 'Толкается; в воде становится мостиком.'],
      ['|', 'Плот', 'Толкни с берега в воду: по течению плывёт, в тихой воде стоит. На него можно столкнуть шашку, ящик, бревно, бочку или глыбу, они поедут вместе. Герою на плот нельзя. Взрыв ломает плот.'],
      ['c', 'Ящик', 'Толкается, в воде тонет. Единственный, кто прожимает плиту.'],
      ['T', 'Ящик ТНТ', 'Один на уровень. Стена; пробел вплотную — взрываются все шашки.'],
      ['$', 'Монетка', 'Отдельный слой: что стоит в клетке, остаётся. На воде и кувшинке видно сразу. Под ящиком, бревном, шашкой, камнем игрок её не видит, пока не сдвинет или не взорвёт; в редакторе — значок в углу.'],
      ['o', 'Кристалл', 'Отдельный слой: что стоит в клетке, остаётся. На воде и кувшинке видно сразу. Под ящиком, бревном, шашкой, камнем игрок его не видит, пока не сдвинет или не взорвёт; в редакторе — значок в углу.'],
      ['x', 'Одиночный динамит', 'Подбирается. C — положить или забрать обратно, пробел — взорвать пультом.'],
    ]],
    ['Механики', [
      ['K', 'Сук', 'Только в воде. Герой проходит по нему один раз, потом сук ломается — стена.'],
      ['P', 'Плита', 'Прожимает только ящик. Открывает красные ворота.'],
      ['p', 'Плита ⚡', 'Прожимает ящик. Прожата — ток с молнией выключен.'],
      [')', 'Плита ◆', 'Прожимает ящик. Прожата — ток с ромбом выключен.'],
      [']', 'Плита ▲', 'Прожимает ящик. Прожата — ток с треугольником выключен.'],
      ['Q', 'Синяя плита', 'Как плита, открывает синие ворота.'],
      ['^', 'Стрелка вверх', 'Конвейер: кто встал — того везёт по стрелке.'],
      ['>', 'Стрелка вправо', 'Конвейер: кто встал — того везёт по стрелке.'],
      ['v', 'Стрелка вниз', 'Конвейер: кто встал — того везёт по стрелке.'],
      ['<', 'Стрелка влево', 'Конвейер: кто встал — того везёт по стрелке.'],
      ['C', 'Ток ⚡', 'Пока включён, не пройти, зашёл — удар. Выключается плитой с молнией.'],
      ['(', 'Ток ◆', 'Вторая линия тока. Выключается плитой с ромбом.'],
      ['[', 'Ток ▲', 'Третья линия тока. Выключается плитой с треугольником.'],
    ]],
    ['Вода', [
      ['u', 'Кувшинка', 'По ней проходит герой. Шашка и ящик на ней тонут, бревно — мостик.'],
      null,
      null,
      ['r', 'Камыш', 'Препятствие в воде.'],
      ['I', 'Течение вверх', 'Вода; бревно в ней сносит по течению до тихой воды.'],
      ['J', 'Течение вправо', 'Вода; бревно в ней сносит по течению до тихой воды.'],
      ['M', 'Течение вниз', 'Вода; бревно в ней сносит по течению до тихой воды.'],
      ['N', 'Течение влево', 'Вода; бревно в ней сносит по течению до тихой воды.'],
      ['D', 'Плотина', 'Стена. Взрыв — вода из соседнего водоёма уходит, дно становится проходом.'],
      ['h', 'Омут', 'Ловушка: шагнул — утонул. Затягивает любой предмет, даже бревно (мостика не будет).'],
    ]],
    ['Пустыня', [
      ['S', 'Зыбучий песок', 'Можно стоять один ход, на втором — затянет. Предметы тонут.'],
      ['R', 'Рельсы', 'Пол; по ним ездит вагонетка.'],
      ['m', 'Вагонетка', 'Толкнул — едет по рельсам до упора, сносит ящики, давит героя. Взрыв рядом её толкает.'],
      ['←', 'Двусторонний рычаг влево', 'Стена, красная ручка. Первый раз отправляет вагонетку влево, дальше — туда и обратно. Если её раньше толкнули рукой, зовёт к себе.', true],
      ['→', 'Двусторонний рычаг вправо', 'Стена, красная ручка. Первый раз отправляет вагонетку вправо, дальше — туда и обратно. Если её раньше толкнули рукой, зовёт к себе.', true],
      ['↑', 'Двусторонний рычаг вверх', 'Стена, красная ручка. Первый раз отправляет вагонетку вверх, дальше — туда и обратно. Если её раньше толкнули рукой, зовёт к себе.', true],
      ['↓', 'Двусторонний рычаг вниз', 'Стена, красная ручка. Первый раз отправляет вагонетку вниз, дальше — туда и обратно. Если её раньше толкнули рукой, зовёт к себе.', true],
      ['O', 'Осыпь', 'Стена. Взрыв рядом — камень падает на клетку под ней.'],
      ['0', 'Валун', 'Стена, не ломается (так выглядит упавший камень).'],
      ['b', 'Бочка с порохом', 'Толкается; от чужого взрыва взрывается сама квадратом 3×3.'],
    ]],
    ['Вулкан', [
      ['&', 'Глыба', 'Толкается. Столкнул в лаву — застывает, по ней можно ходить. В воде и песке тонет, плиту не жмёт, взрыв её не берёт.'],
      ['ц', 'Зубастик в горшке', 'Как зубастый цветок, но толкается, и полный тоже. Плюёт от Фитиля через одну клетку: через лаву и воду можно, через стену и решётку нет. В лаве и воде пропадает.', true],
    ]],
    ['Порт', [
      ['Я', 'Портовый кот', 'Лежит в проходе, подвинуть нельзя. Увидел по прямой ящик с рыбой, а на пути никого — бежит и ложится рядом. Взрыв рядом его пугает: убегает от него по прямой и к рыбе не идёт, пока её не сдвинут.', true],
      ['ю', 'Ящик с рыбой', 'Обычный ящик: толкается, жмёт плиту, тонет, взрывается. Но на него бежит кот.', true],
      ['э', 'Мигалыч', 'Стоит на капитанском мостике, пройти через него нельзя. Посмотри в трубу (кнопка подарка, потом стрелка) на рычаг или рубильник — Мигалыч добежит до него и дёрнет. Рычаг должен быть там, куда Мигалыч может дойти. Ящик загораживает вид, забор нет.', true],
      ['ш', 'Штурвал', 'Стена. Пробел рядом — взяться, стрелка — накренить палубу: ящики, шашки, бочки, брёвна, глыбы, доски, горшок и железные ящики едут туда до упора, в воду падают. Фитиль, кот, дикий цветок, вагонетка и плот стоят на месте. Пробел ещё раз — отпустить.', true],
      ['Й', 'Кран', 'Стена, можно ставить в воду. Работает от ближайшего рычага (не у рельсов): берёт груз с одной метки и ставит на другую. Служат ему две ближайшие метки.', true],
      ['й', 'Метка крана', 'Пол, ходить можно. Крюк висит над меткой, которая ближе к рычагу. Дёрнул рычаг — крюк переехал на другую вместе с грузом.', true],
      ['ё', 'Доска на один раз', 'Толкается. В воде становится мостиком, но Фитиль прошёл — и мостик развалился, снова вода.', true],
    ]],
    ['Вулкан', [
      ['Ґ', 'Горящий конец шнура', 'Отсюда шнур уже горит. Каждый ход огонёк сгорает на клетку вперёд, над бочкой видно, сколько ходов осталось. Добежал до бочки — проигрыш. Уровень пройден, только когда шнур потушен.', true],
      ['ґ', 'Шнур', 'По нему ходят и возят предметы. Потушить: поставить на шнур впереди огонька глыбу, железный ящик или Зубастика либо перебить его взрывом. Шашка или бочка на шнуре загорится. Развилок не делать.', true],
      ['Ї', 'Бочка злодея', 'Конец шнура, стена. От взрыва рядом тоже взрывается, и это проигрыш.', true],
      ['Ь', 'Гейзер', 'Встал или закатил предмет — подбросит через две клетки в ту же сторону. Через лаву и воду можно, через стену, решётку и предметы нет: тогда просто останется стоять. Глыба и железный ящик тяжёлые, они гейзер затыкают.', true],
    ]],
    ['Остров', [
      ['п', 'Пальма', 'Стена. Взрыв вплотную роняет её в другую сторону на 2 клетки: через воду получается мост, и по нему можно возить предметы. Упёрлась в стену, предмет или Фитиля — ляжет короче, а если сразу — только качнётся.', true],
      ['ф', 'Попугай', 'Вначале спит. Кнопка подарка (дудка) будит его: на каждый шаг Фитиля он шагает в обратную сторону и толкает предметы. Дунул ещё раз — уснул там, где стоит. Воду не переходит, взрыв его не берёт.', true],
      ['Ц', 'Зубастый цветок', 'Стена. Толкнул на него ящик, шашку, бревно, бочку, глыбу или зеркало — проглотил (помещается одно). Встал вплотную, нажал «Подарок» — выплюнул от себя через одну клетку. Взрыв его не берёт.', true],
    ]],
    ['Бонус', [
      ['Ю', 'Реликвия', 'Одна на бонус. Забрал и поднялся по верёвке — уровень пройден. Кладётся поверх чего угодно, под предметом спрятана.', true],
      ['Ф', 'Окаменелость', 'Сокровище бонуса, обычно три штуки. Все окаменелости или все самородки — серебро, всё — золото.', true],
      ['Г', 'Самородок', 'Обычное сокровище бонуса.', true],
      ['Ж', 'Железный ящик', 'Герой его не сдвинет и взрыв не берёт. Вагонетка с разгона сдвигает на клетку. Прожимает плиту.', true],
    ]],
    ['Тюрьма', [
      ['i', 'Фонарь от рычага', 'Не горит, пока не дёрнуть ближайший рычаг. Горит 10 шагов, ярко 3 на 3.'],
      ['Ч', 'Рычаг', 'Стена. Пробел рядом: зажигает свои фонари (для каждого фонаря ближайший рычаг), а у рельсов зовёт вагонетку.', true],
      ['F', 'Фонарь на столбе', 'Стена. Горит, пока прожата ближайшая плита (её цвета).'],
      ['Z', 'Прожектор', 'Стена. Луч поворачивается по часовой каждый ход; попал в луч — пойман.'],
      ['П', 'Прожектор неподвижный', 'Стена. Всегда светит в одну сторону, от стены в комнату. Попал в луч — пойман.', true],
      ['И', 'Зеркало /', 'Толкается. Луч слева уходит вверх, луч снизу — вправо. Взрыв разбивает.', true],
      ['Л', 'Зеркало \\', 'Толкается. Луч слева уходит вниз, луч сверху — вправо. Взрыв разбивает.', true],
      ['Э', 'Световой глазок', 'Стена. Пока луч светит во все глазки, световые ворота открыты.', true],
      ['Д', 'Световые ворота', 'Зелёная метка. Открыты, пока луч светит в глазок.', true],
      ['Б', 'Светящееся зелье', 'Наступила — выпила. 10 шагов Фитиль светится: видно далеко, но вплотную он будит сторожа.', true],
      ['Ш', 'Спящий сторож', 'Стена. Попал свет фонаря, луч прожектора или светящийся Фитиль рядом — проснулся, проигрыш. Фонарик на каске его не будит.', true],
      ['U', 'Красные ворота', 'Открыты, пока ящик стоит на красной плите.'],
      ['V', 'Синие ворота', 'Открыты, пока ящик стоит на синей плите.'],
      ['w', 'Тюремная стена', 'Ломает только одиночный динамит: два взрыва — пролом.'],
      ['e', 'Треснутая стена', 'Ещё один одиночный взрыв — пролом.'],
    ]],
    ['Станция', [
      ['щ', 'Рубильник ⚡', 'Стена. Пробел рядом — включить или выключить свою линию: дверь ⚡ открыта под током, забор ⚡ под током бьёт. Вначале выключен.', true],
      ['ж', 'Рубильник ⚡ включён', 'То же, но вначале включён.', true],
      ['ъ', 'Рубильник ◆', 'Стена. Пробел рядом — включить или выключить свою линию: дверь ◆ открыта под током, забор ◆ под током бьёт. Вначале выключен.', true],
      ['з', 'Рубильник ◆ включён', 'То же, но вначале включён.', true],
      ['ы', 'Рубильник ▲', 'Стена. Пробел рядом — включить или выключить свою линию: дверь ▲ открыта под током, забор ▲ под током бьёт. Вначале выключен.', true],
      ['и', 'Рубильник ▲ включён', 'То же, но вначале включён.', true],
      ['Щ', 'Дверь ⚡', 'Открыта, пока включён рубильник ⚡. Предмет в проёме не даёт ей закрыться.', true],
      ['Ъ', 'Дверь ◆', 'Открыта, пока включён рубильник ◆. Предмет в проёме не даёт ей закрыться.', true],
      ['Ы', 'Дверь ▲', 'Открыта, пока включён рубильник ▲. Предмет в проёме не даёт ей закрыться.', true],
    ]],
  ];
  // Горячие клавиши палитры. Без B, R, F, G — это инструменты и сетка, без Z — отмена.
  const KEYS = '1234567890qwetyuiopasdhjklxcvn';
  const INFO = {};
  const { isFriend, isVip } = Game;
  // «Тот же элемент»: любой друг считается одним элементом.
  const GROUND_BRUSH = '.,:=-z+';
  const TOP_BRUSH = '$oГФЮ';
  const same = (a, b) => a === b || (isFriend(a) && isFriend(b) && !isVip(a) && !isVip(b));
  const IMPORTANT = (c) => c === '@' || c === 'T' || c === 'A' || isFriend(c);

  const $ = (id) => document.getElementById(id);

  const SECTION_NAMES = [['tutorial', 'Обучение'], ['main', 'Основная'], ['bonus', 'Бонус']];
  const GOAL_NAMES = { rescue: 'Освободить друзей', collect: 'Собрать всё', exit: 'Реликвия и наверх' };

  class Editor {
    // hooks: { ask(title, text, yes, no) → Promise<bool>, play(level), exit() }
    constructor(hooks) {
      this.hooks = hooks;
      this.lists = { level: { q: '', st: '', sort: 'file', closed: new Set(['ch:Сборник']) }, draft: { q: '', st: '', sort: 'file', closed: new Set() } };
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
        for (const it of items) {
          if (!it) { k++; continue; }
          const [ch, title, sub] = it;
          const key = gname === 'Старт' || it[3] ? undefined : KEYS[k++]; // у «Старта» клавиш нет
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
      return { m: this.rows(), g: this.groundRows(), t: this.top.map((r) => r.join('')) };
    }
    packed() {
      return Game.joinTop(this.rows(), this.top.map((r) => r.join('')));
    }
    load(rows, ground, top) {
      if (rows && rows.m) {
        ground = rows.g;
        top = rows.t;
        rows = rows.m;
      }
      const sp = Game.splitGround(rows, ground, top);
      const st = Game.splitTop(sp.map, top);
      sp.map = st.map;
      const w = Math.max(...rows.map((r) => r.length));
      this.map = sp.map.map((r) => Array.from({ length: w }, (_, x) => r[x] || '.'));
      this.ground = this.map.map((r, y) => r.map((_, x) => (sp.ground && GROUND_BRUSH.includes(sp.ground[y][x]) ? sp.ground[y][x] : '.')));
      this.top = this.map.map((r, y) => r.map((_, x) => st.top[y][x] || '.'));
      if (sp.ground) this.map.forEach((r, y) => r.forEach((c, x) => {
        if (c === 'z' || c === '+') {
          this.ground[y][x] = c;
          r[x] = '.';
        }
      }));
      this.changed(true);
    }
    blank(w = NEW_W, h = NEW_H) {
      return Array.from({ length: h }, (_, y) =>
        Array.from({ length: w }, (_, x) => (x === 0 || y === 0 || x === w - 1 || y === h - 1 ? 'H' : '.')).join('')
      );
    }
    remember() {
      this.wiped = new Set();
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
      if (ch === '~') {
        const cell = x + ',' + y;
        if (this.wiped.has(cell)) return;
        this.wiped.add(cell);
        if (this.top[y][x] !== '.') return this.put(x, y, '-top');
        if (this.map[y][x] !== '.') return this.put(x, y, '!');
        return this.put(x, y, ';');
      }
      if (ch === '-top' || TOP_BRUSH.includes(ch)) {
        const v = ch === '-top' ? '.' : ch;
        if (this.top[y][x] === v) return;
        this.top[y][x] = v;
        return this.changed();
      }
      if (ch === '!') ch = '.';
      else if (GROUND_BRUSH.includes(ch) || ch === ';') {
        const v = ch === ';' ? '.' : ch;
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
      if (ch === '~') ch = this.top[y][x] !== '.' ? '-top' : this.map[y][x] === '.' ? ';' : '!';
      if (ch === '-top' || TOP_BRUSH.includes(ch)) {
        const v = ch === '-top' ? '.' : ch;
        const from = this.map[y][x], tf = this.top[y][x];
        if (tf === v) return;
        const st = [[x, y]];
        while (st.length) {
          const [a, b] = st.pop();
          if (a < 0 || b < 0 || a >= this.w || b >= this.h || this.top[b][a] !== tf || (tf === '.' && this.map[b][a] !== from)) continue;
          this.top[b][a] = v;
          st.push([a + 1, b], [a - 1, b], [a, b + 1], [a, b - 1]);
        }
        return this.changed();
      }
      if (ch === '!') ch = '.';
      else if (GROUND_BRUSH.includes(ch) || ch === ';') {
        const v = ch === ';' ? '.' : ch;
        const gf = this.ground[y][x];
        if (gf === v) return;
        const st = [[x, y]];
        while (st.length) {
          const [a, b] = st.pop();
          if (a < 0 || b < 0 || a >= this.w || b >= this.h || this.ground[b][a] !== gf) continue;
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
      for (const m of [this.map, this.ground, this.top]) {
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
      this.top = cut(this.top);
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
      this.dirty = true;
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
        const friendAt = (x, y) => (this.map[y] && isVip(this.map[y][x]) ? Sprites.friendOf(Game.friendIndex(this.map[y][x])) : Sprites.FRIENDS[colors[`${x},${y}`] % Sprites.FRIENDS.length]);
        const draw = {
          A: (g, px, py, x, y) => Terrain.drawIronCage(g, px, py, friendAt(x, y), x + y),
        };
        for (const ch of ['1', '2', '3', '4', '5', '6', '7', '8', '9', ...Object.keys(Game.VIP_CHARS)]) {
          draw[ch] = (g, px, py, x, y) =>
            Terrain.drawCritter(g, px, py, friendAt(x, y), { armsUp: true, wave: x + y });
        }
        const g = this.board.getContext('2d');
        g.clearRect(0, 0, this.board.width, this.board.height);
        Terrain.render(this.board, this.rows(), { draw, chapter: this.lookName(), ground: this.groundRows() });
        this.top.forEach((r, y) => r.forEach((c, x) => {
          if (c === '.') return;
          const type = Game.TOP_TYPES[c], m = this.map[y][x];
          if (!Game.COVER_CHARS.includes(m)) return Terrain.drawItem(g, type, x * S, y * S, m === 'u' ? { lily: Terrain.hash(x, y) } : null);
          Terrain.blob(g, x * S + 27, y * S + 9, 9, 9, 'rgba(20,12,4,0.85)');
          g.save();
          g.translate(x * S + 27, y * S + 9);
          g.scale(0.7, 0.7);
          Terrain.drawItem(g, type, -S / 2, -S / 2, null, true);
          g.restore();
        }));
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
        this.closeCtx();
        if (e.button === 2) {
          this.rmb = { x: c.x, y: c.y, cx: e.clientX, cy: e.clientY, moved: false };
          return;
        }
        if (e.button !== 0) return;
        let ch = this.brush;
        if (this.tool === 'erase') ch = '~';
        else if (GROUND_BRUSH.includes(ch)) {
          if (ch !== '.' && this.ground[c.y][c.x] === ch) ch = ';';
        } else if (TOP_BRUSH.includes(ch)) {
          if (this.top[c.y][c.x] === ch) ch = '-top';
        } else if (same(this.map[c.y][c.x], this.brush)) ch = '!';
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
        const rb = this.rmb;
        if (rb && c && (c.x !== rb.x || c.y !== rb.y || rb.moved)) {
          if (!rb.moved) {
            rb.moved = true;
            this.remember();
            this.put(rb.x, rb.y, '~');
          }
          this.put(c.x, c.y, '~');
        }
        const d = this.drag;
        if (d && c) {
          d.x1 = c.x;
          d.y1 = c.y;
          if (d.tool === 'brush') this.put(c.x, c.y, d.ch);
        }
      });
      window.addEventListener('mouseup', (e) => {
        const rb = this.rmb;
        this.rmb = null;
        if (rb && e.button === 2 && !rb.moved) this.openCtx(rb.cx, rb.cy);
        const d = this.drag;
        if (d && d.tool === 'rect') {
          for (let y = Math.min(d.y0, d.y1); y <= Math.max(d.y0, d.y1); y++)
            for (let x = Math.min(d.x0, d.x1); x <= Math.max(d.x0, d.x1); x++) this.put(x, y, d.ch);
        }
        this.drag = null;
      });

      for (const b of document.querySelectorAll('#edCtx [data-tool]')) b.onclick = () => this.setTool(b.dataset.tool);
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
      this.fillChapters();
      $('edChAdd').onclick = () => this.openChapterDlg();
      $('edChEdit').onclick = () => this.openChaptersDlg();
      $('edCsCancel').onclick = () => { $('edCsDlg').hidden = true; };
      $('edCsOk').onclick = () => this.saveChapters();
      $('edChMech').onchange = () => { $('edChMechText').hidden = !$('edChMech').checked; };
      $('edChMenu').onchange = () => this.chMenuPreview();
      $('edChCancel').onclick = () => { $('edChDlg').hidden = true; };
      $('edChOk').onclick = () => this.createChapter();
      for (const [v, t] of SECTION_NAMES) $('edSection').add(new Option(t, v));
      for (const [panel, kind] of [['edLevelsPanel', 'level'], ['edDraftsPanel', 'draft']]) this.bindList($(panel), kind);
      $('edCtx').addEventListener('contextmenu', (e) => e.preventDefault());
      for (const b of document.querySelectorAll('#edCtx button')) b.addEventListener('click', () => { if (b.id !== 'edGrid' && b.id !== 'edLight') this.closeCtx(); });
      window.addEventListener('mousedown', (e) => { if (!$('edLists').contains(e.target)) this.closeLists(); }, true);
      window.addEventListener('mousedown', (e) => { if (!$('edCtx').hidden && !$('edCtx').contains(e.target)) this.closeCtx(); }, true);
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
      $('edHint').oninput = () => { this.dirty = true; };
      $('edGoalAdd').onclick = () => {
        const used = this.goals;
        const next = Object.keys(Game.GOALS).find((t) => !used.includes(t)) || 'rescue';
        this.goals.push(next);
        this.renderGoals();
      };
      $('edNew').onclick = () => this.askNew();
      $('edSave').onclick = () => this.saveDraft();
      $('edRecord').onclick = () => this.record();
      $('edSolve').onclick = () => this.solve();
      $('edSvStop').onclick = () => this.stopSolve();
      $('edSvClose').onclick = () => { $('edSolveDlg').hidden = true; };
      $('edSvUse').onclick = () => this.useSolved();
      $('edPlCancel').onclick = () => this.closePlace(null);
      $('edPlOk').onclick = () => this.closePlace({ chapter: $('edPlCh').value, section: $('edPlSec').value, after: $('edPlPos').value });
      $('edPlCh').onchange = () => this.fillPlace();
      $('edPlSec').onchange = () => this.fillPlace(true);
      $('edSend').onclick = () => this.sendBatch();
      $('edPlay').onclick = () => this.hooks.play(this.level());
      $('edExit').onclick = () => this.exit();
      window.addEventListener('resize', () => this.visible && this.layout());
    }

    setTool(t) {
      this.tool = t;
      for (const b of document.querySelectorAll('#edCtx [data-tool]')) b.classList.toggle('on', b.dataset.tool === t);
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
      if (code === 'Escape') {
        if (!$('edCtx').hidden) this.closeCtx();
        else this.exit();
        return true;
      }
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
      return $('edLook').value || $('edChapter').value;
    }

    level() {
      const dev = this.isDevChapter();
      const section = dev ? 'main' : $('edSection').value;
      const { map, top } = this.packed();
      const lv = { name: $('edName').value.trim() || 'Без названия', chapter: $('edChapter').value, map };
      if (!Game.isClassic(map, top)) lv.ground = this.groundRows();
      if (top) lv.top = top;
      if (this.levelId) lv.id = this.levelId;
      if (section !== 'main') lv.section = section;
      if (section === 'tutorial' && $('edSandbox').checked) lv.sandbox = true;
      if (this.goals.length && !(this.goals.length === 1 && this.goals[0] === 'rescue')) lv.goals = this.goals.slice();
      if (this.quests) lv.quests = this.quests;
      if ($('edLook').value) lv.look = $('edLook').value;
      if ($('edFog').checked) lv.fog = true;
      if ($('edHint').value.trim()) lv.hint = $('edHint').value.trim();
      if (this.solution) lv.solution = this.solution;
      if (this.verifiedNow()) lv.status = 'verified';
      return lv;
    }

    sigNow() {
      const p = this.packed();
      return JSON.stringify([p.map, p.top, this.groundRows(), this.goals.length ? this.goals : ['rescue'], $('edLook').value]);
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
        : lost ? '⚠ Отметка «проходим» снимется'
        : this.solution ? 'Есть запись, не проверена' : 'Не проверен';
      if (this.verifyText !== text) {
        this.verifyText = text;
        const el = $('edVerify');
        el.textContent = text;
        el.title = lost ? 'Карта, цели или вид поля изменились — при сохранении отметка «проходим» снимется, запись прохождения останется заготовкой' : '';
        el.className = now ? 'verOk' : lost ? 'verLost' : '';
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
      $('edFog').checked = !!lv.fog;
      $('edNeed').value = typeof lv.need === 'number' ? lv.need : 0;
      $('edHint').value = lv.hint || '';
      $('edLook').value = Game.BIOMES.includes(lv.look) ? lv.look : '';
      this.metaChanged();
    }

    lookDefault() {
      const o = $('edLook').options[0];
      if (o && o.value === '') o.textContent = `Как у главы (${Game.BIOMES[Game.biomeIndex($('edChapter').value)]})`;
    }

    metaChanged() {
      this.lookDefault();
      const dev = this.isDevChapter();
      const section = $('edSection').value;
      $('edSectionRow').hidden = dev;
      $('edSandboxRow').hidden = dev || section !== 'tutorial';
      if (dev || section !== 'tutorial') $('edSandbox').checked = false;
      $('edNeedRow').hidden = true;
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
        sel.onchange = () => { this.goals[k] = sel.value; this.check(); };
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
      if (this.map && this.map.length) this.check();
    }

    ensureId() {
      if (!this.levelId) {
        this.levelId = LevelStore.nextId($('edChapter').value);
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
      for (const row of this.top) for (const c of row) if (c !== '.') cnt[c] = (cnt[c] || 0) + 1;
      const n = (c) => cnt[c] || 0;
      let pens = 0;
      for (const c of Object.keys(cnt)) if (isFriend(c)) pens += cnt[c];
      const friends = pens + n('A');
      // у каждой решётки и клетки должна быть хотя бы одна свободная соседняя клетка для шашки
      const free = '.,$o';
      let reach = 0, cages = 0;
      for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) {
        const c = this.map[y][x];
        if (c !== 'G' && c !== 'j' && c !== 'A') continue;
        cages++;
        if ([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => free.includes((this.map[y + dy] || [])[x + dx]))) reach++;
      }
      const entries = n('E') + n('g') + n('a') + n('q');
      const goals = this.goals.length ? this.goals : ['rescue'];
      const rows = [
        [n('@') === 1 || (n('@') === 0 && entries >= 1), 'Герой или вход', n('@') || (entries ? 'вход' : 0)],
      ];
      const add = (cond, ok, t, v) => { if (cond) rows.push([ok, t, v]); };
      const rescue = goals.includes('rescue');
      add(!rescue && friends > 0, false, 'Друзья есть, а цели «освободить» нет', friends);
      add(n('d') > 0, n('T') === 1, 'Ящик ТНТ — ровно один', n('T'));
      add(n('d') === 0 && n('T') > 0, false, 'Ящик ТНТ есть, а шашек нет', n('T'));
      add(goals.includes('rescue') && friends === 0, false, 'Цель «освободить», а друзей нет', 0);
      add(rescue && friends > 0, friends === 3, 'Друзей — три', friends);
      add(pens > 0, pens <= n('G') + n('j'), 'Решётки у загонов', `${n('G') + n('j')}/${pens}`);
      add(cages > 0, n('d') + n('x') >= cages, 'Шашек на все решётки', `${n('d') + n('x')}/${cages}`);
      add(cages > 0, reach === cages, 'Подход к решёткам', `${reach}/${cages}`);
      add(goals.includes('collect'), n('$') + n('o') > 0, 'Есть что собирать', n('$') + n('o'));
      add(n('U') > 0, n('P') > 0, 'Красные ворота — есть красная плита', n('P'));
      add(n('V') > 0, n('Q') > 0, 'Синие ворота — есть синяя плита', n('Q'));
      add(n('Д') > 0, n('Э') > 0, 'Световые ворота — есть глазок', n('Э'));
      add(n('Э') > 0, n('Z') + n('П') > 0, 'Глазок — есть прожектор', n('Z') + n('П'));
      const nl = n('Ч') + n('←') + n('→') + n('↑') + n('↓');
      add(n('i') > 0, nl > 0, 'Фонари от рычага — есть рычаг', nl);
      for (const [w, pl, sign, sw, dr] of [['C', 'p', '⚡', 'щж', 'Щ'], ['(', ')', '◆', 'ъз', 'Ъ'], ['[', ']', '▲', 'ыи', 'Ы']]) {
        add(n(w) > 0, n(pl) + n(sw[0]) + n(sw[1]) > 0, `Ток ${sign} — есть плита или рубильник`, n(pl) + n(sw[0]) + n(sw[1]));
        add(n(dr) > 0, n(sw[0]) + n(sw[1]) > 0, `Дверь ${sign} — есть рубильник`, n(sw[0]) + n(sw[1]));
        add(n(w) === 0 && n(pl) > 0, false, `Плита ${sign} есть, а тока нет`, n(pl));
      }
      add(n('F') > 0, n('P') + n('Q') > 0, 'Фонари на столбах — есть плита', n('P') + n('Q'));
      if (n('m') > 0) {
        let onRails = 0;
        for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) {
          if (this.map[y][x] !== 'm') continue;
          if ([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => 'Rm'.includes((this.map[y + dy] || [])[x + dx] || ' '))) onRails++;
        }
        add(true, onRails === n('m'), 'Вагонетка на рельсах', `${onRails}/${n('m')}`);
      }
      let hid = 0, lost = 0;
      this.top.forEach((r, y) => r.forEach((c, x) => {
        if (c === '.') return;
        if ('H/Y*fsyrFZ0OThЭПШ'.includes(this.map[y][x])) lost++;
        else if (Game.COVER_CHARS.includes(this.map[y][x])) hid++;
      }));
      add(lost > 0, false, 'Монетка или кристалл там, где не взять', lost);
      if (goals.includes('exit')) {
        add(true, n('Ю') === 1, 'Реликвия — ровно одна', n('Ю'));
        add(true, n('a') + n('E') > 0, 'Верёвка или табличка — выход', n('a') + n('E'));
        add(n('Ф') > 0, null, 'Окаменелости', n('Ф'));
        add(n('Г') > 0, null, 'Самородки', n('Г'));
      }
      add(n('$') > 0, null, 'Монетки', n('$'));
      add(n('o') > 0, null, 'Кристаллы', n('o'));
      add(hid > 0, null, 'Из них спрятано', hid);
      // Пока только подсказка: ни на что не влияет.
      $('edChecks').innerHTML = rows
        .map(([ok, t, v, ico]) =>
          `<li class="${ok === null ? 'opt' : ok ? 'ok' : 'bad'}"><span class="m${ico ? ' ico ' + ico : ''}">${ico ? '' : ok === null ? '★' : ok ? '✓' : '!'}</span>${t}<span class="v">${v}</span></li>`)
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

    showDrafts() {
      this.fillTree($('edDrafts'), LevelStore.drafts(), 'draft');
      this.fillTree($('edLevels'), this.orderedLevels(), 'level');
      $('edLevelsCnt').textContent = `(${LevelStore.levels().length})`;
      $('edDraftsCnt').textContent = `(${LevelStore.drafts().length})`;
      $('edSaveOrder').hidden = !this.order;
    }

    bindList(panel, kind) {
      const st = this.lists[kind];
      panel.querySelector('[data-fold]').onclick = () => {
        const wasClosed = panel.classList.contains('closed');
        this.closeLists();
        panel.classList.toggle('closed', !wasClosed);
        panel.querySelector('[data-fold] i').textContent = panel.classList.contains('closed') ? '▸' : '▾';
      };
      const bar = panel.querySelector('[data-bar]');
      bar.innerHTML = `<input class="edField q" placeholder="Поиск по названию…" spellcheck="false">
        <select class="edField" data-st><option value="">Все</option><option value="verified">${kind === 'draft' ? '✓ Готовы к размещению' : '✓ Проходимые'}</option><option value="unchecked">Не проверены</option></select>
        <select class="edField" data-sort><option value="file">Порядок игры</option><option value="name">По названию</option><option value="size">По размеру</option></select>
        <button class="edBtn" data-all="1" type="button">Развернуть всё</button>
        <button class="edBtn" data-all="0" type="button">Свернуть всё</button>` + (kind === 'level' ? '<span class="hint">⠿ — перетащи: порядок или другой раздел (можно на заголовок раздела)</span>' : '');
      bar.querySelector('.q').oninput = (e) => { st.q = e.target.value; this.showDrafts(); };
      bar.querySelector('[data-st]').onchange = (e) => { st.st = e.target.value; this.showDrafts(); };
      bar.querySelector('[data-sort]').onchange = (e) => { st.sort = e.target.value; this.showDrafts(); };
      for (const b of bar.querySelectorAll('[data-all]')) b.onclick = () => {
        st.closed.clear();
        if (b.dataset.all === '0') for (const c of CHAPTERS) st.closed.add('ch:' + c.name);
        else st.closed.add('none');
        this.showDrafts();
      };
    }

    fillTree(box, all, kind) {
      const st = this.lists[kind];
      const dev = !!(window.Progress && Progress.dev);
      const q = st.q.trim().toLowerCase();
      let list = all.filter((lv) => (!q || lv.name.toLowerCase().includes(q)) &&
        (!st.st || (st.st === 'verified') === (lv.status === 'verified')));
      const size = (lv) => lv.map.length * Math.max(...lv.map.map((r) => r.length));
      if (st.sort === 'name') list = list.slice().sort((a, b) => a.name.localeCompare(b.name, 'ru'));
      if (st.sort === 'size') list = list.slice().sort((a, b) => size(a) - size(b));
      const canDrag = kind === 'level' && st.sort === 'file' && !q && !st.st;
      box.innerHTML = '';
      const fold = (key, cls, title, n, auto) => {
        const el = document.createElement('div');
        const closed = st.closed.has(key) || (!st.closed.has('none') && auto && !st.closed.has('open:' + key));
        el.className = cls + (closed ? ' closed' : '');
        el.innerHTML = `<div class="edFold"><i>${closed ? '▸' : '▾'}</i><span></span> <span class="cnt">(${n})</span></div><div class="edBody"></div>`;
        el.querySelector('span').textContent = title;
        el.firstChild.onclick = () => {
          if (el.classList.contains('closed')) { st.closed.delete(key); st.closed.add('open:' + key); }
          else { st.closed.add(key); st.closed.delete('open:' + key); }
          this.showDrafts();
        };
        return el;
      };
      const grid = (items) => {
        const g = document.createElement('div');
        g.className = 'edGrid2';
        for (const lv of items) g.appendChild(this.listItem(lv, kind, canDrag));
        return g;
      };
      const trash = kind === 'draft' ? list.filter((lv) => lv.trash) : [];
      if (trash.length) list = list.filter((lv) => !lv.trash);
      const known = new Set(CHAPTERS.map((c) => c.name));
      const chapters = CHAPTERS.filter((c) => dev || !c.dev).map((c) => c.name);
      if (list.some((lv) => !known.has(lv.chapter))) chapters.push('?');
      for (const name of chapters) {
        const c = CHAPTERS.find((x) => x.name === name);
        const inCh = list.filter((lv) => (name === '?' ? !known.has(lv.chapter) : lv.chapter === name));
        if (!inCh.length && (q || st.st)) continue;
        const chEl = fold('ch:' + name, 'edCh', name === '?' ? 'Без главы' : name, inCh.length, !inCh.length);
        const body = chEl.querySelector('.edBody');
        if (!c || c.dev) {
          if (inCh.length) body.appendChild(grid(inCh));
        } else {
          for (const [sv, sn] of SECTION_NAMES) {
            const inS = inCh.filter((lv) => (SECTION_NAMES.some(([v]) => v === lv.section) ? lv.section : 'main') === sv);
            if (!inS.length && (q || st.st)) continue;
            const sEl = fold('sec:' + name + '|' + sv, 'edSec', sn, inS.length, !inS.length);
            if (inS.length) sEl.querySelector('.edBody').appendChild(grid(inS));
            if (canDrag) {
              const h = sEl.firstChild;
              h.ondragover = (e) => { if (!this.canDropTo(name)) return; e.preventDefault(); h.classList.add('dropTo'); };
              h.ondragleave = () => h.classList.remove('dropTo');
              h.ondrop = (e) => { e.preventDefault(); h.classList.remove('dropTo'); this.dropLevel(this.dragId, null, sv); };
            }
            body.appendChild(sEl);
          }
        }
        box.appendChild(chEl);
      }
      if (trash.length) {
        const el = fold('trash', 'edCh edTrash', '🗑 На удаление', trash.length, !q);
        for (const name of [...new Set(trash.map((lv) => lv.chapter))]) {
          const inCh = trash.filter((lv) => lv.chapter === name);
          const sEl = fold('trash:' + name, 'edSec', name, inCh.length, false);
          sEl.querySelector('.edBody').appendChild(grid(inCh));
          el.querySelector('.edBody').appendChild(sEl);
        }
        box.appendChild(el);
      }
      if (!box.children.length) box.innerHTML = `<span class="empty">${q || st.st ? 'Нет подходящих' : 'Пока пусто'}</span>`;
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

    canDropTo(chapter) {
      const from = this.orderedLevels().find((x) => x.id === this.dragId);
      if (!from || from.chapter !== chapter) return false;
      return true;
    }

    async dropLevel(dragId, targetId, toSec) {
      let list = this.orderedLevels().slice();
      const item = list.find((lv) => lv.id === dragId);
      const target = targetId ? list.find((lv) => lv.id === targetId) : null;
      if (!item || item === target || (target && target.chapter !== item.chapter)) return;
      const c = CHAPTERS.find((x) => x.name === item.chapter);
      const sec = target ? (SECTION_NAMES.some(([v]) => v === target.section) ? target.section : 'main') : toSec;
      if (c && !c.dev && sec && this.groupOf(item) !== item.chapter + '|' + sec) {
        const moved = { ...item, section: sec };
        if (sec === 'main') delete moved.section;
        if (sec !== 'tutorial') delete moved.sandbox;
        if (sec !== 'bonus') delete moved.need;
        else if (typeof moved.need !== 'number') moved.need = 0;
        const name = SECTION_NAMES.find(([v]) => v === sec)[1];
        if (!(await this.send(() => LevelStore.record(moved), `«${item.name}» перенесён в раздел «${name}»`, true))) return;
        if (this.mode && this.mode.kind === 'level' && this.mode.id === item.id) {
          this.setMeta(moved);
          this.markSaved();
        }
        this.order = null;
        list = this.orderedLevels().slice();
      }
      if (!target) return this.showDrafts();
      const from = list.findIndex((lv) => lv.id === dragId);
      const [it] = list.splice(from, 1);
      list.splice(list.findIndex((lv) => lv.id === targetId), 0, it);
      const ids = list.map((lv) => lv.id);
      const same = LevelStore.levels().every((lv, k) => lv.id === ids[k]);
      this.order = same ? null : ids;
      this.showDrafts();
      if (this.order) await this.saveOrder();
    }

    async saveOrder() {
      if (!this.order) return;
      const ok = await this.send(() => LevelStore.saveOrder(this.order), 'Порядок уровней сохранён', true);
      if (ok) this.order = null;
      this.showDrafts();
      this.showPending();
    }

    listItem(lv, kind, canDrag) {
      const d = document.createElement('div');
      const open = this.mode && this.mode.kind === kind && this.mode.id === lv.id;
      d.className = 'edDraft' + (open ? ' open' : '') + (lv.status === 'verified' ? ' verified' : '');
      d.title = 'Открыть на поле';
      d.innerHTML = (kind === 'level' && canDrag ? '<i class="grip" title="Тащи, чтобы поменять порядок">⠿</i>' : '') + '<b></b><span></span>' + (kind === 'draft' ? `<button data-trash title="${lv.trash ? 'Вернуть в свою главу' : 'Отложить в «На удаление»'}">${lv.trash ? '↩' : '🗑'}</button><button data-del title="Удалить черновик">×</button>` : '');
      d.querySelector('b').textContent = (lv.status === 'verified' ? '✓ ' : '') + lv.name;
      d.querySelector('span').textContent = `${Math.max(...lv.map.map((r) => r.length))}×${lv.map.length}`;
      d.onclick = () => this.openLevel(lv, kind);
      if (kind === 'level' && canDrag) {
        d.draggable = true;
        d.title = 'Открыть на поле. Перетащи, чтобы изменить порядок внутри раздела';
        d.ondragstart = (e) => {
          this.dragId = lv.id;
          d.classList.add('dragging');
          e.dataTransfer.effectAllowed = 'move';
          e.dataTransfer.setData('text/plain', lv.id);
        };
        d.ondragover = (e) => {
          if (!this.canDropTo(lv.chapter)) return;
          e.preventDefault();
          d.classList.add('dropTo');
        };
        d.ondragleave = () => d.classList.remove('dropTo');
        d.ondrop = (e) => {
          e.preventDefault();
          d.classList.remove('dropTo');
          this.dropLevel(this.dragId, lv.id);
        };
        d.ondragend = () => { this.dragId = null; d.classList.remove('dragging'); };
      }
      if (kind === 'draft') {
        d.querySelector('[data-trash]').onclick = async (e) => {
          e.stopPropagation();
          const ok = await this.send(() => LevelStore.saveDraft({ ...lv, trash: !lv.trash }), lv.trash ? `«${lv.name}» возвращён в черновики` : `«${lv.name}» отложен в «На удаление»`, true);
          if (ok) this.showDrafts();
        };
        d.querySelector('[data-del]').onclick = (e) => {
          e.stopPropagation();
          this.deleteDraft(lv.id, lv.name);
        };
      }
      return d;
    }

    openCtx(cx, cy) {
      const box = $('edBoardBox'), m = $('edCtx');
      m.hidden = false;
      const r = box.getBoundingClientRect();
      const k = r.width / box.offsetWidth || 1;
      const x = (cx - r.left) / k, y = (cy - r.top) / k;
      m.style.left = Math.max(2, Math.min(x, box.offsetWidth - m.offsetWidth - 2)) + 'px';
      m.style.top = Math.max(2, Math.min(y, box.offsetHeight - m.offsetHeight - 2)) + 'px';
    }

    fillChapters() {
      const cur = $('edChapter').value, look = $('edLook').value;
      $('edChapter').innerHTML = '';
      $('edLook').innerHTML = '';
      for (const c of CHAPTERS) $('edChapter').add(new Option(c.dev ? c.name + ' (разработчик)' : c.name, c.name));
      $('edLook').add(new Option('Как у главы', ''));
      this.lookDefault();
      for (const b of Game.BIOMES) $('edLook').add(new Option(b, b));
      if (cur) $('edChapter').value = cur;
      if (look) $('edLook').value = look;
    }

    openChapterDlg() {
      $('edChName').value = '';
      const used = new Set(CHAPTERS.filter((c) => !c.dev).map((c, i) => (Number.isInteger(c.menu) ? c.menu : i <= 2 ? i : -1)));
      const sel = $('edChMenu');
      sel.innerHTML = '';
      Menu.SCENES.forEach((n, i) => sel.add(new Option(used.has(i) ? `${n} (уже есть)` : n, String(i))));
      sel.add(new Option('Нужна новая (пока как у прошлой главы)', 'new'));
      const free = Menu.SCENES.findIndex((_, i) => !used.has(i));
      sel.value = free >= 0 ? String(free) : 'new';
      this.chMenuPreview();
      $('edChMech').checked = false;
      $('edChMechText').value = '';
      $('edChMechText').hidden = true;
      $('edChDlg').hidden = false;
      $('edChName').focus();
    }

    openChaptersDlg() {
      this.chEdit = CHAPTERS.map((c, i) => ({ key: c.prefix || c.name, name: c.name, dev: !!c.dev, look: c.look }));
      this.renderChapters();
      $('edCsDlg').hidden = false;
    }

    renderChapters() {
      const box = $('edCsList');
      box.innerHTML = '<div class="edCsRow edCsHead"><span>Название главы</span><span>Порядок</span></div>';
      const real = this.chEdit.filter((c) => !c.dev);
      real.forEach((c, k) => {
        const row = document.createElement('div');
        row.className = 'edCsRow';
        const name = document.createElement('input');
        name.className = 'edField';
        name.maxLength = 40;
        name.spellcheck = false;
        name.value = c.name;
        name.oninput = () => { c.name = name.value; };
        const order = document.createElement('span');
        for (const [t, d] of [['↑', -1], ['↓', 1]]) {
          const b = document.createElement('button');
          b.type = 'button';
          b.className = 'edBtn';
          b.textContent = t;
          b.disabled = !real[k + d];
          b.onclick = () => {
            const other = real[k + d];
            const i = this.chEdit.indexOf(c), j = this.chEdit.indexOf(other);
            this.chEdit[i] = other;
            this.chEdit[j] = c;
            this.renderChapters();
          };
          order.appendChild(b);
        }
        row.append(name, order);
        box.appendChild(row);
      });
    }

    async saveChapters() {
      const list = this.chEdit.map((c) => ({ key: c.key, name: c.name.trim(), look: c.look }));
      if (list.some((c) => !c.name)) return this.toast('У главы пустое название');
      const curName = $('edChapter').value;
      const was = CHAPTERS.find((c) => c.name === curName);
      const wasKey = was && (was.prefix || was.name);
      const ok = await this.send(() => LevelStore.editChapters(list), 'Главы сохранены', true);
      if (!ok) return;
      $('edCsDlg').hidden = true;
      this.fillChapters();
      const now = CHAPTERS.find((c) => (c.prefix || c.name) === wasKey);
      if (now) $('edChapter').value = now.name;
      this.metaChanged();
      this.status();
      this.showDrafts();
    }

    chMenuPreview() {
      const v = $('edChMenu').value, c = $('edChMenuPrev');
      c.hidden = v === 'new';
      if (v !== 'new') Menu.preview(c, Number(v));
    }

    async createChapter() {
      const name = $('edChName').value.trim();
      if (!name) return this.toast('Напиши название главы');
      const mech = $('edChMech').checked ? $('edChMechText').value.trim() || 'да' : '';
      const ok = await this.send(() => LevelStore.addChapter({ name, newMenu: $('edChMenu').value === 'new', menu: $('edChMenu').value === 'new' ? undefined : Number($('edChMenu').value), mechanics: mech }), `Глава «${name}» добавлена`, true);
      if (!ok) return;
      $('edChDlg').hidden = true;
      this.fillChapters();
      $('edChapter').value = name;
      this.metaChanged();
      this.status();
      this.showDrafts();
    }

    closeLists() {
      for (const id of ['edLevelsPanel', 'edDraftsPanel']) {
        $(id).classList.add('closed');
        $(id).querySelector('[data-fold] i').textContent = '▸';
      }
    }

    closeCtx() {
      $('edCtx').hidden = true;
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
      this.load(lv.map, lv.ground, lv.top);
      this.closeLists();
      this.stampVerified();
      this.markSaved();
      this.setMode(kind, lv.id);
      this.showDrafts();
    }

    async deleteDraft(id, name) {
      if (!(await this.hooks.ask('Удалить черновик?', `«${name}» пропадёт из черновиков.`, 'Удалить', 'Отмена'))) return;
      const ok = await this.send(() => LevelStore.deleteDraft(id, name), `Черновик «${name}» удалён`, true);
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
      if (this.mode && this.mode.kind === 'level' && !wasMarked) {
        const done = await this.send(() => LevelStore.record(lv), `Уровень «${lv.name}» обновлён в игре`, true);
        if (done) {
          this.markSaved();
          this.setMode('level', lv.id);
          this.showDrafts();
        }
        return;
      }
      const ok = await this.send(() => LevelStore.saveDraft(lv), `Черновик «${lv.name}» сохранён`, true);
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
        : await this.send(() => LevelStore.saveDraft(lv), doneText, true);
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

    async checkSolution() {
      if (!this.solution) return;
      const r = Replay.run(this.level(), this.solution);
      if (!r.won) {
        this.toast(`✗ Запись не ведёт к победе: ${r.error || (r.lost ? 'герой проиграл' : 'уровень не пройден')}`, 6000);
        return;
      }
      if (this.verifiedNow()) {
        this.toast('✓ Запись воспроизводится и ведёт к победе', 6000);
        return;
      }
      const m = await this.markVerified(this.solution);
      this.toast('✓ Запись ведёт к победе. ' + m.text, 6000);
      this.showVerify();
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
      if (!(await this.hooks.ask('Отправить на GitHub?', `Изменений: ${n}. Будет один коммит.`, 'Отправить', 'Отмена'))) return;
      await this.send(() => LevelStore.send(), 'Уровни отправлены');
    }

    async record() {
      if (!this.verifiedNow()) {
        this.toast('Записывать в игру можно только проверенные уровни: пройди его (▶ Сыграть) или «🧠 Решить автоматически».', 7000);
        return;
      }
      const draft0 = LevelStore.drafts().find((d) => d.id === this.levelId);
      this.ensureId();
      const replacing = LevelStore.levels().find((r) => r.id === this.levelId);
      if (replacing) {
        if (!(await this.hooks.ask('Заменить?', `Уровень «${replacing.name}» уже записан в игру.`, 'Заменить', 'Отмена'))) return;
        const lv = this.level();
        $('edName').value = lv.name;
        if (!(await this.send(() => LevelStore.record(lv), `Уровень «${lv.name}» записан в игру`, true))) return;
        const d = draft0 || LevelStore.drafts().find((x) => x.id === lv.id);
        if (d) await this.send(() => LevelStore.deleteDraft(d.id, d.name), `Уровень «${lv.name}» записан в игру`, true);
        this.markSaved();
        this.setMode('level', lv.id);
        this.showDrafts();
        return;
      }
      const place = await this.openPlace();
      if (!place) return;
      const oldId = this.levelId;
      const draft = draft0 || LevelStore.drafts().find((d) => d.id === oldId);
      $('edChapter').value = place.chapter;
      const devCh = this.isDevChapter();
      if (!devCh) $('edSection').value = place.section;
      this.metaChanged();
      if (this.verifiedSig) this.stampVerified();
      const prefix = LevelStore.prefixOf(place.chapter);
      if (!oldId.startsWith(prefix + '-')) this.levelId = LevelStore.nextId(place.chapter);
      const lv = this.level();
      $('edName').value = lv.name;
      if (!(await this.send(() => LevelStore.record(lv), `Уровень «${lv.name}» размещён в игре`, true))) {
        this.levelId = oldId;
        return;
      }
      if (draft) await this.send(() => LevelStore.deleteDraft(draft.id, draft.name), `Уровень «${lv.name}» размещён в игре`, true);
      const ids = LevelStore.levels().map((x) => x.id).filter((id) => id !== lv.id);
      const group = this.groupOf(lv);
      const inGroup = LevelStore.levels().filter((x) => x.id !== lv.id && this.groupOf(x) === group).map((x) => x.id);
      let at = -1;
      if (place.after === '^' && inGroup.length) at = ids.indexOf(inGroup[0]);
      else if (place.after && place.after !== '$' && place.after !== '^') at = ids.indexOf(place.after) + 1;
      if (at >= 0) {
        ids.splice(at, 0, lv.id);
        const same = LevelStore.levels().every((x, k) => x.id === ids[k]);
        if (!same) await this.send(() => LevelStore.saveOrder(ids), `Уровень «${lv.name}» размещён в игре`, true);
      }
      this.toast(`Уровень «${lv.name}» размещён — на GitHub пока не отправлен, жми «Отправить на GitHub»`, 6000);
      this.markSaved();
      this.setMode('level', lv.id);
      this.showDrafts();
    }

    openPlace() {
      const cur = $('edChapter').value;
      const curDev = this.isDevChapter();
      const box = $('edPlCh');
      box.innerHTML = '';
      for (const c of CHAPTERS) if (!c.dev || (curDev && c.name === cur)) box.add(new Option(c.name, c.name));
      box.value = [...box.options].some((o) => o.value === cur) ? cur : box.options[0].value;
      const sec = $('edPlSec');
      if (!sec.options.length) for (const [v, t] of SECTION_NAMES) sec.add(new Option(t, v));
      sec.value = $('edSection').value || 'main';
      this.fillPlace();
      $('edPlaceDlg').hidden = false;
      return new Promise((resolve) => { this.placeDone = resolve; });
    }

    fillPlace() {
      const ch = CHAPTERS.find((c) => c.name === $('edPlCh').value);
      const dev = !!(ch && ch.dev);
      $('edPlSecRow').hidden = dev;
      const group = $('edPlCh').value + '|' + (dev ? '' : $('edPlSec').value);
      const list = LevelStore.levels().filter((x) => x.id !== this.levelId && this.groupOf(x) === group);
      const pos = $('edPlPos');
      pos.innerHTML = '';
      if (list.length) pos.add(new Option('В начало', '^'));
      list.forEach((x, k) => pos.add(new Option(`После: ${k + 1}. ${x.name}`, k === list.length - 1 ? '$' : x.id)));
      if (!list.length) pos.add(new Option('Первым (раздел пуст)', '$'));
      pos.value = '$';
      const prefix = LevelStore.prefixOf($('edPlCh').value);
      $('edPlNote').textContent = this.levelId && !this.levelId.startsWith(prefix + '-') ? `Другая глава — уровень получит новый id (${prefix}-…).` : '';
    }

    closePlace(v) {
      $('edPlaceDlg').hidden = true;
      const done = this.placeDone;
      this.placeDone = null;
      if (done) done(v);
    }

    solve() {
      if (this.solving) return;
      const def = this.level();
      const goals = def.goals || ['rescue'];
      if (def.sandbox || goals.some((g) => g !== 'rescue')) {
        this.toast('Решатель пока умеет только уровни с целью «спасти друзей» (не песочницы).', 6000);
        return;
      }
      this.solved = null;
      this.solving = { def, t0: performance.now(), states: 0 };
      $('edSvHead').textContent = `Решатель: «${def.name}»`;
      $('edSvText').textContent = 'Ищу решение… Можно остановить в любой момент.';
      $('edSvStop').hidden = false;
      $('edSvUse').hidden = true;
      $('edSvClose').hidden = true;
      $('edSolveDlg').hidden = false;
      const tickTime = () => {
        if (!this.solving) return;
        $('edSvTime').textContent = secs(performance.now() - this.solving.t0);
        $('edSvText').textContent = `Ищу решение… Перебрано состояний: ${this.solving.states.toLocaleString('ru')}`;
        this.solving.raf = requestAnimationFrame(tickTime);
      };
      tickTime();
      const onMsg = (m) => {
        if (!this.solving) return;
        if (m.type === 'progress') this.solving.states = m.states;
        else this.solveDone(m.res, m.ms);
      };
      try {
        const w = new Worker('js/solver-worker.js');
        this.solving.worker = w;
        w.onmessage = (e) => onMsg(e.data);
        w.onerror = (e) => {
          e.preventDefault();
          w.terminate();
          if (this.solving) this.solveHere(onMsg);
        };
        w.postMessage({ def, chapters: CHAPTERS.map((c) => ({ ...c })) });
      } catch (e) {
        this.solveHere(onMsg);
      }
    }

    solveHere(onMsg) {
      const st = this.solving;
      st.worker = null;
      const it = Solver.run(st.def, Solver.APP_LIMITS(st.def));
      const t0 = performance.now();
      const chunk = () => {
        if (this.solving !== st) return;
        const until = performance.now() + 30;
        while (performance.now() < until) {
          const r = it.next();
          if (r.done) {
            let res = r.value;
            if (res.ok) {
              const rp = Replay.run(st.def, res.plan);
              if (!rp.won) res = { ok: false, reason: 'решение нашлось, но движок не засчитал победу', states: res.states, errors: res.errors };
              else res.difficulty = Solver.difficulty(st.def, res);
            }
            onMsg({ type: 'done', res, ms: performance.now() - t0 });
            return;
          }
          st.states = r.value;
        }
        st.timer = setTimeout(chunk, 0);
      };
      chunk();
    }

    stopSolve() {
      const st = this.solving;
      if (!st) return;
      if (st.worker) st.worker.terminate();
      clearTimeout(st.timer);
      cancelAnimationFrame(st.raf);
      this.solving = null;
      const ms = performance.now() - st.t0;
      $('edSvTime').textContent = secs(ms);
      $('edSvText').textContent = `Остановлено. Считал ${secs(ms)}, перебрано состояний: ${st.states.toLocaleString('ru')}.\nРешение не найдено — это значит «не знаю», а не «непроходим». Пройди уровень сам (▶ Сыграть).`;
      $('edSvStop').hidden = true;
      $('edSvClose').hidden = false;
    }

    solveDone(res, ms) {
      const st = this.solving;
      if (st.worker) st.worker.terminate();
      cancelAnimationFrame(st.raf);
      this.solving = null;
      $('edSvTime').textContent = secs(ms);
      $('edSvStop').hidden = true;
      $('edSvClose').hidden = false;
      const warn = res.errors && res.errors.length ? `\nЗамечания: ${res.errors.join(', ')}` : '';
      if (!res.ok) {
        $('edSvText').textContent = `Не решён: ${res.reason}.\nСчитал ${secs(ms)}, перебрано состояний: ${(res.states || st.states).toLocaleString('ru')}.${warn}`;
        return;
      }
      const d = res.difficulty;
      this.solved = { plan: res.plan, sig: this.sigNow() };
      $('edSvText').textContent =
        `Решено! Считал ${secs(ms)}.\n` +
        `Решение: ${d.moves} шагов, из них ${d.pushes} ${Game.isClassic(st.def.map, st.def.top) ? 'толчков' : 'ходов с последствиями'}.\n` +
        `Перебрано состояний: ${d.states.toLocaleString('ru')}.\n` +
        `Сложность: ${d.score}/10 (механики: ${d.mechanics.join(', ') || '—'}).` + warn;
      $('edSvUse').hidden = false;
    }

    async useSolved() {
      const s = this.solved;
      if (!s) return;
      if (s.sig !== this.sigNow()) {
        this.toast('Уровень изменился после решения — запусти решатель ещё раз.', 6000);
        return;
      }
      if (this.solution && this.verifiedNow() &&
        !(await this.hooks.ask('Заменить запись?', 'У уровня уже есть проверенное прохождение. Заменить его найденным решателем?', 'Заменить', 'Отмена'))) return;
      $('edSolveDlg').hidden = true;
      const r = await this.markVerified(s.plan);
      this.toast(r.text, 6000);
      this.showVerify();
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
    if (GROUND_BRUSH.includes(ch)) {
      Terrain.render(big, ['...', '...', '...'], { chapter: 0, ground: [ch.repeat(3), ch.repeat(3), ch.repeat(3)] });
      const ic0 = Terrain.canvas(S * 1.5, S * 1.5);
      ic0.getContext('2d').drawImage(big, S * 0.75, S * 0.75, S * 1.5, S * 1.5, 0, 0, ic0.width, ic0.height);
      return ic0;
    }
    const rows = ch === '2' ? ['HHH', 'H2H', '...'] : wet ? ['WWW', 'W' + ch + 'W', 'WWW'] : ['...', '.' + ch + '.', '...'];
    Terrain.render(big, rows, { ground: ['...', '...', '...'], chapter: '&+'.includes(ch) ? 3 : 'wSmROi0FZUVeБИЛШЭПД'.includes(ch) ? (('weiFZUVБИЛШЭПД'.includes(ch)) ? 2 : 1) : 0 });
    const ic = Terrain.canvas(S * 1.5, S * 1.5);
    ic.getContext('2d').drawImage(big, S * 0.75, S * 0.75, S * 1.5, S * 1.5, 0, 0, ic.width, ic.height);
    return ic;
  }

  function secs(ms) {
    const t = ms / 1000;
    if (t < 60) return t.toFixed(1).replace('.', ',') + ' с';
    return Math.floor(t / 60) + ' мин ' + String(Math.floor(t % 60)).padStart(2, '0') + ' с';
  }

  window.Editor = Editor;
})();
