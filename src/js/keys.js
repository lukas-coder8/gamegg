const Keys = (() => {
  const CHARS = {
    ц: 'KeyW', ф: 'KeyA', ы: 'KeyS', і: 'KeyS', ї: 'BracketRight', в: 'KeyD',
    у: 'KeyE', к: 'KeyR', е: 'KeyT', н: 'KeyY', я: 'KeyZ', ч: 'KeyX', с: 'KeyC',
    м: 'KeyV', и: 'KeyB', т: 'KeyN', ь: 'KeyM', д: 'KeyL', а: 'KeyF', п: 'KeyG',
    w: 'KeyW', a: 'KeyA', s: 'KeyS', d: 'KeyD', e: 'KeyE', r: 'KeyR', z: 'KeyZ',
    c: 'KeyC', m: 'KeyM', l: 'KeyL', b: 'KeyB', f: 'KeyF', g: 'KeyG', y: 'KeyY',
    р: 'KeyH', h: 'KeyH', x: 'KeyX', t: 'KeyT', v: 'KeyV', n: 'KeyN',
    '1': 'Digit1', '2': 'Digit2', '3': 'Digit3', ' ': 'Space',
  };

  function codeOf(e) {
    if (e.code && e.code !== 'Unidentified') return e.code;
    const k = typeof e.key === 'string' ? e.key.toLowerCase() : '';
    return CHARS[k] || e.key || '';
  }

  const ACTIONS = [
    ['up', 'Вверх', 'KeyW'],
    ['down', 'Вниз', 'KeyS'],
    ['left', 'Влево', 'KeyA'],
    ['right', 'Вправо', 'KeyD'],
    ['use', 'Взорвать, дёрнуть', 'Space'],
    ['place', 'Динамит: положить, забрать', 'KeyC'],
    ['gift', 'Труба, дудка, цветок', 'KeyF'],
    ['undo', 'Отмена хода', 'KeyZ'],
    ['restart', 'Заново', 'KeyR'],
    ['hint', 'Подсказка', 'KeyH'],
    ['mute', 'Звук вкл/выкл', 'KeyM'],
  ];
  const DEF = Object.fromEntries(ACTIONS.map((a) => [a[0], a[2]]));
  const NAMES = {
    Space: 'Пробел', Backspace: 'Backspace', Tab: 'Tab', ShiftLeft: 'Shift', ShiftRight: 'Shift справа', ControlLeft: 'Ctrl', ControlRight: 'Ctrl справа',
    Comma: 'Б', Period: 'Ю', Slash: '/', Semicolon: 'Ж', Quote: 'Э', BracketLeft: 'Х', BracketRight: 'Ъ', Minus: '−', Equal: '=', Backquote: 'Ё', Backslash: '\\',
    NumpadAdd: 'Num +', NumpadSubtract: 'Num −', NumpadMultiply: 'Num *', NumpadDivide: 'Num /', NumpadDecimal: 'Num ,',
  };
  let own = {};

  const keyFor = (id) => own[id] || DEF[id];
  const nameOf = (code) => NAMES[code] || code.replace(/^(Key|Digit)/, '').replace(/^Numpad/, 'Num ');
  const allowed = (code) => !!NAMES[code] || /^(Key[A-Z]|Digit\d|Numpad\d)$/.test(code);

  function set(map) {
    own = {};
    for (const [id] of ACTIONS) if (map && allowed(map[id] || '') && map[id] !== DEF[id]) own[id] = map[id];
  }

  function assign(id, code) {
    const was = keyFor(id);
    const next = Object.fromEntries(ACTIONS.map(([a]) => [a, keyFor(a)]));
    for (const [a] of ACTIONS) if (next[a] === code) next[a] = was;
    next[id] = code;
    set(next);
  }

  function gameCode(code) {
    const hit = ACTIONS.find(([id]) => keyFor(id) === code);
    if (hit) return hit[2];
    return ACTIONS.some((a) => a[2] === code) ? 'None' : code;
  }

  return { codeOf, ACTIONS, label: (id) => nameOf(keyFor(id)), allowed, set, assign, get: () => ({ ...own }), gameCode };
})();
