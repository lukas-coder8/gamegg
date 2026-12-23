import subprocess,time,atexit,sys,json,os
from playwright.sync_api import sync_playwright
root=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../..')
sv=subprocess.Popen(['node','tools/serve.js','8147'],stdout=subprocess.DEVNULL,cwd=root);atexit.register(sv.kill);time.sleep(1)
out=sys.argv[1];ids=[a for a in sys.argv[2:] if not a.endswith('.json') and not a.startswith('--')]
extra=[l for a in sys.argv[2:] if a.endswith('.json') for l in json.load(open(a))]+json.load(open(os.path.join(root,'src/levels/chernoviki.json')))
on='--tok' in sys.argv
ids=ids or [l['id'] for a in sys.argv[2:] if a.endswith('.json') for l in json.load(open(a))]
dark='--dark' in sys.argv
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':1480,'height':1120})
    pg.on('pageerror',lambda e:print('ERR',e))
    pg.goto('http://localhost:8147/src/');pg.wait_for_timeout(1500)
    pg.evaluate('o=>{window.ON=o}',on)
    pg.evaluate('''([ids,extra,dark])=>{const all=[...extra,...LEVELS];const bg=document.createElement('div');bg.id='snimok';bg.style='position:absolute;left:0;top:0;width:1480px;background:#222;z-index:99999;display:flex;flex-wrap:wrap;gap:8px;align-items:flex-start';document.body.append(bg);document.body.style.overflow='visible';for(const id of ids){const l=all.find(x=>x.id===id);const s=Game.createState(l);if(window.ON)s.power={bolt:true,diamond:true,tri:true};const d=document.createElement('canvas');d.width=s.w*36;d.height=s.h*36;d.style=`width:${ids.length>1?736:1480}px;image-rendering:pixelated`;bg.append(d);if(!dark)s.dark=false;const r=new Renderer(d);r.snap(s);r.introT=null;r.draw(s)}}''',[ids,extra,dark])
    h=pg.evaluate("document.getElementById('snimok').getBoundingClientRect().height")
    pg.set_viewport_size({'width':1480,'height':int(h)+4});pg.wait_for_timeout(300)
    pg.locator('#snimok').screenshot(path=out);b.close()
