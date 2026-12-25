import subprocess,time,atexit,sys,os
from playwright.sync_api import sync_playwright
root=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../..')
sv=subprocess.Popen(['node','tools/serve.js','8149'],stdout=subprocess.DEVNULL,cwd=root);atexit.register(sv.kill);time.sleep(1)
R=[['Вода','Бревно в мостик','L','L'],['Вода','Течение','N','IJMN'],['Вода','Омут','h','h'],['Вода','Плотина','D','D'],['Вода','Кувшинки','u','u'],['Вода','Одноразовый сук','K','K'],
['Карьер','Стрелки, ленты','>','^v<>'],['Карьер','Вагонетка','m','m'],['Карьер','Бочка с порохом','b','b'],['Карьер','Зыбучий песок','S','S'],['Карьер','Осыпь','O','O'],['Карьер','Железный ящик','Ж','Ж'],['Карьер','Свой динамит (C)','x','x'],['Карьер','Ящик, плиты, ворота','P','PQ'],
['Тюрьма','Темнота','F','dark'],['Тюрьма','Светящееся зелье','Б','Б'],['Тюрьма','Спящий сторож','Ш','Ш'],['Тюрьма','Прожектор (стоит)','П','П'],['Тюрьма','Прожектор (крутится)','Z','Z'],['Тюрьма','Зеркала, глазок','И','ИЛЭ'],
['Станция','Забор под током','C','C(['],['Станция','Рубильник','щ','щъыжзи'],
['Порт','Кот и рыба','Я','Я'],['Порт','Кран','Й','Й'],['Порт','Доска на один раз','ё','ё'],['Порт','Штурвал','ш','ш'],['Порт','Туман','ю','fog'],['Порт','Мигалыч с трубой','э','э'],
['Остров','Попугай','ф','ф'],['Остров','Пальма-мост','п','п'],['Остров','Дикий зубастый цветок','Ц','Ц'],
['Вулкан','Глыба','&','&'],['Вулкан','Лава','l','l'],['Вулкан','Зубастик в горшке','ц','ц'],['Вулкан','Горящий шнур и бочка злодея','Ї','Ґ'],['Вулкан','Гейзер','Ь','Ь']]
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':1680,'height':1000})
    pg.on('pageerror',lambda e:print('ERR',e))
    pg.goto('http://localhost:8149/src/');pg.wait_for_timeout(1680)
    print(pg.evaluate('''R=>{
const L=LEVELS.filter(l=>l.chapter==='Больница'),rest=LEVELS.filter(l=>!['Больница','Сборник'].includes(l.chapter));
const has=(l,k)=>k==='fog'?!!l.fog:k==='dark'?(l.look||l.chapter)==='Ночная тюрьма':[...l.map.join('')].some(c=>k.includes(c));
const bio=l=>l.look;const W='#e9dcc0';
const el=(t,s,x)=>{const e=document.createElement(t);e.style=s;if(x!=null)e.textContent=x;return e};
const d=el('div','position:absolute;left:0;top:0;width:1680px;background:#2b1b10;z-index:99999;padding:24px;box-sizing:border-box;color:#fff3d0;font:700 18px Arial');d.id='st';document.body.append(d);document.body.style.overflow='visible';
const g=el('div','display:grid;grid-template-columns:100px 44px 290px repeat('+L.length+',84px) 1fr;gap:3px;align-items:center');d.append(g);
const c=(s,x)=>{const e=el('div',s,x);g.append(e);return e};
c('');c('');c('font-size:22px;color:#ffd040','Больница: '+L.length+' уровней');for(const l of L)c('font-size:11px;text-align:center;line-height:15px;height:48px;display:flex;align-items:center;justify-content:center',l.name);c('font-size:13px;text-align:center;line-height:15px','в остальной игре, уровней');
const col={'Луг':'#5fa03a','Карьер':'#c98a3a','Электростанция':'#8a8a40','Ночная тюрьма':'#5a62a8','Порт':'#3a7ac0','Остров':'#2fa08a','Вулкан':'#b8432a'};
c('');c('');c('','Чей биом');for(const l of L)c('font-size:'+(bio(l).length>9?10:14)+'px;text-align:center;padding:7px 0;border-radius:5px;background:'+col[bio(l)],bio(l));c('');
let was='';const out=[];for(const [gr,n,ic,k] of R){const u=L.filter(l=>has(l,k)).length,o=rest.filter(l=>has(l,k)).length;out.push(n+' '+u+' / '+o);
if(gr!==was)g.append(el('div','grid-column:1/-1;height:4px'));c('color:#ffd040;font-size:16px',gr===was?'':gr);was=gr;
const rows=ic==='Ї'?['/////','@..../','/.Їґ/','/..Ґ/','/////'].map(r=>r.slice(0,5)):['/////','/..@/','/.'+ic+'./','/.../','/////'];const s=Game.createState({id:'x-1',name:'x',chapter:gr==='Вода'?'Луг':'Карьер',look:gr==='Вода'?'Луг':'Карьер',map:rows});const cv=document.createElement('canvas');cv.width=180;cv.height=180;s.dark=false;const r=new Renderer(cv);r.snap(s);r.introT=null;r.draw(s);const T=cv.width/5,z=document.createElement('canvas');z.width=z.height=T*1.3;z.getContext('2d').drawImage(cv,T*1.85,T*1.75,T*1.3,T*1.3,0,0,T*1.3,T*1.3);if(k==='fog'){const q=z.getContext('2d');q.fillStyle='#5a6a80';q.fillRect(0,0,99,99);q.fillStyle='#c8d4e4';for(const [a,b,r] of [[14,26,9],[24,20,11],[34,27,9],[24,29,9]]){q.beginPath();q.arc(a,b,r,0,7);q.fill()}}z.style='width:40px;height:40px;border-radius:5px';g.append(z);
c('padding-left:6px;'+(u?'':'color:#ff9a7a'),n);for(const l of L){const y=has(l,k);c('height:36px;border-radius:5px;background:'+(y?'#7ac943':'#402a1a'))}
c('text-align:center;color:#c8b48a',o)}
return out.join('\\n')}''',R))
    h=pg.evaluate("document.getElementById('st').getBoundingClientRect().height");pg.set_viewport_size({'width':1680,'height':int(h)});pg.wait_for_timeout(300)
    pg.locator('#st').screenshot(path=sys.argv[1]);b.close()
