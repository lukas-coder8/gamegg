const fs=require('fs');const P=__dirname+'/../../';const F=require('./tyurma/fin3.js');const LF=require(P+'tools/levels-file.js');const f=P+'src/levels/levels.js';const d=LF.parse(fs.readFileSync(f,'utf8'));
const V={U:[0,-1,'up'],D:[0,1,'down'],L:[-1,0,'left'],R:[1,0,'right']};
const it=s=>s.items.filter(i=>i.type==='coin'||i.type==='gem');const objs=s=>s.objects.filter(o=>/^(crate|dynamite|log|mirror|barrel)$/.test(o.type));
const settle=s=>{for(let i=0;i<60;i++){Game.tick(s,.05);Game.resolve(s)}};
const hidden=l=>{const s=Game.createState(l);return it(s).filter(i=>s.objects.some(o=>o.x===i.x&&o.y===i.y)||Game.coversItem(Game.tileAt(s,i.x,i.y))).length};
if(process.argv[2]==='list'){for(const c of ['Луг','Карьер','Ночная тюрьма'])console.log(c,d.levels.filter(l=>l.chapter===c&&(l.section||'main')==='main').map(l=>l.name+':'+hidden(l)).join(', '));process.exit()}
function keys(l){let s=Game.createState(l);const K=[];const t=l.solution.replace(/~\d+/g,'');for(const c of t){const{x,y}=s.hero;if(!V[c]){if(c!=='!'&&c!=='*'&&c!=='c')throw Error('рычаг');K.push([x,y,c]);if(c==='c')Game.place(s);else if(c==='*'){Game.remote(s);settle(s)}continue}
 const a=x+V[c][0],b=y+V[c][1],q=Game.tileAt(s,a,b);if(Game.objectAt(s,a,b)||/^arrow|branch/.test(q)||Game.tileAt(s,x,y)==='branch')K.push([x,y,c]);const st=s.sticks;Game.tryMove(s,V[c][2]);Game.resolve(s);if(s.sticks>st)K.push([a,b,'.']);if(s.lost)throw Error('умер')}return K}
function run(l,K){let s=Game.createState(l);s.hopK=true;let out='';for(const k of K){if(Game.tileAt(s,s.hero.x,s.hero.y)!=='branch')for(const i of it(s)){if(s.objects.some(o=>o.x===i.x&&o.y===i.y)||!it(s).some(j=>j.x===i.x&&j.y===i.y))continue;const r=F.walk(s,(a,p)=>a.hero.x===i.x&&a.hero.y===i.y?[a,p]:null,true);if(!r||!F.act(F.cl(r[0]),k))continue;s=r[0];out+=r[1]}const r=F.act(s,k);if(!r)return null;s=r[0];out+=r[1]}return it(s).length?null:out}
const plan=JSON.parse(process.argv[3]);const h=(x,y)=>((x*73856093)^(y*19349663))>>>0;
for(const [id,type,want] of plan){const l=d.levels.find(x=>x.id===id);if(hidden(l)){console.log(id,l.name,'уже есть');continue}let K;try{K=keys(l)}catch(e){console.log(id,l.name,'пропуск:',e.message);continue}
 const g0=l.map.map(r=>[...r]);const t0=l.map.map((r,y)=>[...r].map((c,x)=>'$o'.includes(c)?c:l.top?l.top[y][x]:'.'));const s0=Game.createState(l);let ok=false;
 const src=[];t0.forEach((r,y)=>r.forEach((c,x)=>c===(type||'$')&&src.push([x,y])));
 const O=objs(s0).sort((a,b)=>(b.type===want)-(a.type===want)||h(a.x,a.y)-h(b.x,b.y));
 outer:for(const o of O)for(const[x,y]of src.sort((a,b)=>Math.abs(a[0]-o.x)+Math.abs(a[1]-o.y)-Math.abs(b[0]-o.x)-Math.abs(b[1]-o.y)).slice(0,3)){const t=t0.map(r=>r.slice());t[y][x]='.';t[o.y][o.x]=type||'$';const m=g0.map(r=>r.map(c=>'$o'.includes(c)?'.':c).join(''));const j=Game.joinTop(m,t.map(r=>r.join('')));const n={...l,map:j.map};if(j.top)n.top=j.top;else delete n.top;
  let out;try{out=run(n,K)}catch(e){continue}if(!out)continue;const sol=F.pad(out);const w=Replay.run(n,sol);const a=Game.createState(n);if(!w.won||a.coinsTotal!==s0.coinsTotal||a.gemsTotal!==s0.gemsTotal||hidden(n)!==1)continue;
  l.map=n.map;if(n.top)l.top=n.top;else delete l.top;l.solution=sol;console.log(id,l.name,'спрятан',type==='o'?'кристалл':'монетка','под',o.type,'ходов',out.length);ok=true;break outer}
 if(!ok)console.log(id,l.name,'не вышло')}
LF.write(f,d.levels,d.chapters);
