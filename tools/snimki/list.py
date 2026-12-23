import base64, sys
from obshee import OUT, stranica

for imya in sys.argv[1:]:
    with stranica(f'design/{imya}.html') as pg:
        d = pg.evaluate("document.querySelector('canvas').toDataURL()").split(',')[1]
        open(f'{OUT}/{imya}.png', 'wb').write(base64.b64decode(d))
        print(f'{OUT}/{imya}.png')
