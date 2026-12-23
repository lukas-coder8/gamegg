import base64, contextlib, os, subprocess, time
from playwright.sync_api import sync_playwright

KOREN = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
OUT = os.environ.get('OUT', '/tmp/snimki')
SHRIFT = os.environ.get('SHRIFT', '/tmp/fnt/node_modules/@fontsource/rubik/files')
R = {'cyrillic': 'U+0301,U+0400-045F,U+0490-0491,U+04B0-04B1,U+2116', 'latin': 'U+0000-00FF,U+2000-206F,U+2190-2193,U+2212'}
os.makedirs(OUT, exist_ok=True)


def css():
    if not os.path.isdir(SHRIFT):
        os.makedirs('/tmp/fnt', exist_ok=True)
        subprocess.run(['npm', 'i', '@fontsource/rubik', '--silent'], cwd='/tmp/fnt', check=True)
    f = lambda k: base64.b64encode(open(f'{SHRIFT}/rubik-{k}-900-normal.woff2', 'rb').read()).decode()
    return ''.join("@font-face{font-family:'Arial Black';font-weight:100 900;src:url(data:font/woff2;base64,%s) format('woff2');unicode-range:%s}" % (f(k), u) for k, u in R.items())


@contextlib.contextmanager
def stranica(put, port=8092, w=1280, h=1000, dsf=1, igrok=False):
    sv = subprocess.Popen(['node', 'tools/serve.js', str(port)], cwd=KOREN, stdout=subprocess.DEVNULL)
    time.sleep(1)
    try:
        with sync_playwright() as p:
            b = p.chromium.launch()
            pg = b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=dsf, bypass_csp=True).new_page()
            pg.on('pageerror', lambda e: print('ОШИБКА', e))
            if igrok:
                pg.add_init_script("window.GameApp={dev:false,who:'',boot:()=>Promise.resolve(null)}")
            pg.goto(f'http://localhost:{port}/{put}')
            pg.wait_for_timeout(1500)
            yield pg
            b.close()
    finally:
        sv.kill()
