const { T } = require('./zamysly.js');
module.exports = (k) => {
  const river = k === 'bilet' ? 8 : 13, my = 6, near = [river - 1, my], fishy = k === 'taynik';
  return (s) => {
    const D = (a, b, x, y) => Math.abs(a - x) + Math.abs(b - y), P = s.plateCells[0], box = s.objects.find((o) => o.type === 'crate'), pl = s.objects.filter((o) => o.type === 'plank'), over = pl.filter((o) => o.x > river).length, relic = !s.items.length, bridge = s.tiles.some((r) => r.includes('gangway')), hero = s.hero.x > river;
    if (!box || (!relic && !pl.length && !bridge)) return 190;
    let h = 0;
    if (relic) { h = hero ? (bridge ? 2 : Math.min(...pl.filter((o) => o.x > river).map((o) => o.x - river), 60)) : 0; return h; }
    h += 40;
    h += box.x > river ? D(box.x, box.y, P.x, P.y) : 24 + D(box.x, box.y, ...near) + (fishy && box.x < 7 ? 8 : 0);
    if (over) h += 0; else h += 14 + Math.min(...pl.map((o) => D(o.x, o.y, ...near)), 14) * 0.7;
    if (!hero) h += 8; if (hero && !over) h += 40; if (hero && box.x < river) h += 40;
    if (pl.length + (bridge ? 1 : 0) < (hero ? 1 : 2)) h += 40;
    if (fishy) { const c = s.objects.find((o) => o.type === 'cat'); if (c && c.x === 7) h += 14; }
    return h;
  };
};
