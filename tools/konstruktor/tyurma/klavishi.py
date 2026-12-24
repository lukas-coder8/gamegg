import subprocess,time,atexit,re,sys
from playwright.sync_api import sync_playwright
sv=subprocess.Popen(['node','tools/serve.js',''+__import__('os').environ['PT']+''],stdout=subprocess.DEVNULL);atexit.register(sv.kill);time.sleep(1)
K={'U':'ArrowUp','D':'ArrowDown','L':'ArrowLeft','R':'ArrowRight','r':'Space','*':'Space','!':'Space','c':'KeyC','f':'KeyF','q':'KeyF','^':'ArrowUp','v':'ArrowDown','<':'ArrowLeft','>':'ArrowRight'}
with sync_playwright() as p:
    b=p.chromium.launch();c=b.new_context(viewport={'width':1280,'height':800});errs=[]
    pg=c.new_page();pg.on('pageerror',lambda e:errs.append(str(e)));pg.goto('http://localhost:'+__import__('os').environ['PT']+'/src/');pg.wait_for_timeout(4500)
    pg.evaluate("()=>Progress.slot()||Progress.create(0,'Проба',null)");pg.reload();pg.wait_for_timeout(4500)
    pg.evaluate('''()=>{const f=Renderer.prototype.draw;Renderer.prototype.draw=function(s){window.__r=this;window.__cur=s;return f.call(this,s)}}''')
    for n in sys.argv[1:]:
        pg.evaluate("n=>{window.__o=window.__o||Progress.current;Progress.current=()=>LEVELS.findIndex(l=>l.name===n&&l.solution&&l.chapter!=='Сборник')}",n)
        if pg.locator('#menuScreen').is_hidden(): pg.evaluate("()=>document.getElementById('overlay').hidden||0");
        pg.keyboard.press("Enter");pg.wait_for_timeout(1000)
        if not pg.evaluate("()=>!!window.__cur"): pg.keyboard.press('Escape');pg.wait_for_timeout(2000)
        sol=pg.evaluate("n=>LEVELS.find(l=>l.name===n&&l.solution&&l.chapter!=='Сборник').solution",n);door=False
        toks=re.findall(r'~\d+|.',sol)
        for i,a in enumerate(toks):
            if a[0]=='~': pg.wait_for_timeout(int(a[1:])*50);continue
            T='^v<>'
            if a in T and toks[i-1] not in T: pg.keyboard.press('Space');pg.wait_for_timeout(300)
            if i and a not in T and toks[i-1] in T: pg.keyboard.press('Escape');pg.wait_for_timeout(300)
            if a in T: pg.wait_for_function("()=>__r.isIdle(__cur)")
            h=pg.evaluate("()=>__cur.moves");pg.keyboard.press(K[a])
            if a=='q': pg.wait_for_timeout(700);continue
            try: pg.wait_for_function("h=>__cur.moves>h&&__r.isIdle(__cur)",arg=h,timeout=25000)
            except Exception: print('застряла',a,pg.evaluate("()=>[__cur.hero,__cur.moves,__cur.turn,__cur.glow,__cur.lost,Game.isStuck(__cur),__cur.tiles[__cur.hero.y].slice(__cur.hero.x-2,__cur.hero.x+4),document.activeElement.id,document.getElementById('overlay').hidden]"));pg.screenshot(path='/tmp/stuck.png');break
            if a=='*' and not toks[i+1:i+2]==[] and toks[i+1][0]!='~': pg.wait_for_function("()=>!Game.hasLitDynamite(__cur)&&__r.isIdle(__cur)",timeout=9000)
            if not door: door=True;pg.wait_for_timeout(250);pg.screenshot(path=f'/tmp/l_{n}.png')
        pg.wait_for_timeout(3500);print(n,pg.evaluate("()=>[__cur.name,Game.isWon(__cur),__cur.lostBy,__cur.coins+'/'+__cur.coinsTotal,__cur.gems+'/'+__cur.gemsTotal]"),pg.inner_text('#overlayTitle'),flush=True)
        pg.reload();pg.wait_for_timeout(4500);pg.evaluate('''()=>{const f=Renderer.prototype.draw;Renderer.prototype.draw=function(s){window.__r=this;window.__cur=s;return f.call(this,s)}}''')
    print(errs);b.close()
