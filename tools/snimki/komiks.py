import sys
from obshee import OUT, css, stranica

kniga = sys.argv[1]
with stranica('design/komiks.html', w=1008, h=800, dsf=2) as pg:
    pg.add_style_tag(content=css())
    n = pg.evaluate("""async (k) => { await document.fonts.load('900 20px "Arial Black"', 'Яд!'); const p = Komiks[k];
      p.forEach((x, i) => { const c = document.createElement('canvas'); c.id = 'snimok' + i; document.body.append(c); Komiks.page(c, x); }); return p.length; }""", kniga)
    for i in range(n):
        pg.locator(f'#snimok{i}').screenshot(path=f'{OUT}/{kniga}-{i + 1}.png')
        print(f'{OUT}/{kniga}-{i + 1}.png')
