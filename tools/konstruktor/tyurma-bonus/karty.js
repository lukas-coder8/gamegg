const mk = (W, H) => { const g = Array.from({ length: H }, () => Array(W).fill('w')); return { g, box(x0, y0, x1, y1, c = '.') { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) g[y][x] = c; }, put(x, y, s) { [...s].forEach((c, i) => { if (c !== '_') g[y][x + i] = c; }); }, col(x, y, s) { [...s].forEach((c, i) => { if (c !== '_') g[y + i][x] = c; }); }, map: () => g.map((r) => r.join('')) }; };
const L = [];
{ const m = mk(22, 15); m.box(1, 1, 8, 13); m.put(3, 0, 'a'); m.put(3, 1, '@');
  m.put(5, 5, 'И'); m.put(4, 9, 'c'); m.put(2, 12, 'P'); m.put(7, 11, 'Q'); m.put(9, 5, 'UV');
  m.box(11, 1, 20, 8); m.put(21, 6, 'П'); m.put(17, 9, 'Э'); m.put(17, 5, 'w'); m.put(17, 4, 'w'); m.put(13, 9, 'Д');
  m.box(12, 10, 20, 13); m.put(9, 12, '<<<'); m.put(19, 11, 'Ю'); L.push(['tur-81', 'Зеркало в дверях', m.map()]); }
{ const m = mk(22, 15); m.box(1, 4, 11, 11); m.put(0, 7, 'П'); m.put(7, 7, 'c'); m.put(12, 7, 'Ш'); m.put(4, 3, 'Э'); m.put(3, 3, 'Ш');
  m.put(5, 10, 'И'); m.put(4, 9, 'w'); m.box(5, 1, 11, 2); m.put(9, 3, 'Д'); m.put(9, 1, 'P');
  m.put(12, 9, '.'); m.box(13, 1, 20, 13); m.put(16, 0, 'a'); m.put(16, 1, '@'); m.box(1, 12, 11, 12, 'w'); m.put(6, 12, 'U'); m.box(2, 13, 10, 13); m.put(3, 13, 'Ю'); L.push(['tur-82', 'Подмена', m.map()]); }
{ const m = mk(22, 15); m.box(1, 1, 20, 5); m.put(0, 3, 'П'); m.put(7, 3, 'w'); m.put(4, 2, 'Л'); m.put(6, 6, 'W'); m.put(9, 6, 'Д'); m.box(1, 7, 20, 13); m.put(6, 14, 'Э'); m.put(2, 6, '^'); m.put(2, 4, 'w'); m.put(1, 5, 'w'); m.put(2, 12, 'Ю'); m.put(17, 4, 'x'); m.put(12, 0, 'a'); m.put(12, 1, '@');
  m.col(14, 1, 'ww_ww'); m.col(13, 7, 'wwww_ww'); L.push(['tur-83', 'Пульт через дверь', m.map()]); }
{ const m = mk(26, 16); m.box(1, 1, 11, 14); m.put(0, 7, 'П'); m.put(12, 7, 'Э'); m.put(5, 7, 'p');
  m.put(1, 6, 'www'); m.put(7, 6, 'ww__w'); m.put(7, 5, 'w'); m.put(1, 5, 'w'); m.put(1, 3, 'ww'); m.put(6, 3, 'www'); m.put(6, 2, 'w'); m.put(10, 2, 'ww');
  m.put(5, 4, 'c'); m.put(8, 4, 'b'); m.put(12, 4, 'Д'); m.box(13, 2, 16, 6); m.put(13, 2, 'ww__'); m.put(13, 6, 'ww__'); m.put(17, 4, 'C'); m.box(18, 1, 24, 14); m.box(14, 9, 17, 14); m.put(22, 12, 'Ю'); m.put(9, 11, 'x'); m.put(3, 9, 'www'); m.put(8, 12, 'ww'); m.put(20, 8, 'www'); m.put(18, 11, 'ww'); m.put(2, 0, 'a'); m.put(2, 1, '@'); L.push(['tur-84', 'Сейф начальника', m.map()]); }
module.exports = L.map(([id, name, map]) => ({ id, name, chapter: 'Ночная тюрьма', section: 'bonus', goals: ['exit'], map }));
