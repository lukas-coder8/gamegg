from obshee import OUT, stranica

with stranica('src/', w=1800, h=1520) as pg:
    pg.evaluate("""()=>{const bg=document.createElement('div');bg.id='sn';bg.style='position:absolute;left:0;top:0;width:1800px;background:#222;z-index:99999;display:flex;flex-wrap:wrap;gap:6px';document.body.append(bg);
    const C=LEVELS.filter(l=>l.chapter==='Луг')[14],B=LEVELS.find(l=>l.id==='kar-51');
    const mk=[[{...C,id:'tok-1',chapter:'Электростанция',look:'Луг'},[.3,.55,.85,1.1]],[{...C,id:'por-1',chapter:'Порт',look:'Луг'},[.18,.45,.7,1.02]],[{...C,id:'ost-1',chapter:'Остров',look:'Луг'},[.38,.58,.8,1.0]],[{...C,id:'vul-1',chapter:'Вулкан',look:'Луг'},[.25,.45,.8,1.2]],[{...B,chapter:'Больница',look:'Карьер'},[.45,.65,.9,1.15]]];
    for(const [l,ts] of mk)for(const t of ts){const s=Game.createState(l),d=document.createElement('canvas');d.width=s.w*36;d.height=s.h*36;const r=new Renderer(d);r.snap(s);r.time=r.introT+t;r.draw(s);const e=document.createElement('canvas');e.width=450;e.height=300;const x=Math.max(0,Math.min(d.width-300,s.hero.x*36-132)),y=Math.max(0,Math.min(d.height-200,s.hero.y*36-140));e.getContext('2d').drawImage(d,x,y,300,200,0,0,450,300);e.style='width:444px';bg.append(e)}}""")
    pg.locator('#sn').screenshot(path=f'{OUT}/vhody-kadry.png')
    print(f'{OUT}/vhody-kadry.png')
