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

  return { codeOf };
})();
