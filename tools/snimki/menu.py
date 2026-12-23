import sys
from obshee import OUT, stranica

with stranica('src/', w=960, h=720, igrok=True) as pg:
    pg.wait_for_timeout(3000)
    pg.get_by_text('Новый').first.click()
    pg.wait_for_timeout(600)
    pg.keyboard.type('Ася')
    pg.keyboard.press('Enter')
    pg.wait_for_timeout(1200)
    pg.evaluate('Progress.dev=true')
    for n in map(int, sys.argv[1:]):
        pg.keyboard.press(f'Control+Digit{n}' if n < 10 else f'Control+Shift+Digit{n - 9}')
        pg.wait_for_timeout(1300)
        pg.screenshot(path=f'{OUT}/menu-{n}.png')
        print(f'{OUT}/menu-{n}.png')
