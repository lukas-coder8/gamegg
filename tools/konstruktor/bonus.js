global.window=globalThis;const R=require('path').join(__dirname,'../../src/js/');['game','replay'].forEach(f=>require(R+f+'.js'));
const N={U:'up',D:'down',L:'left',R:'right'},V={U:[0,-1],D:[0,1],L:[-1,0],R:[1,0]};
const OK={floor:1,grass:1,bridge:1,broken:1,wbroken:1,plate:1,plateB:1,rubble:1,stoneRubble:1,dry:1,lily:1,rails:1,basalt:1};
const clone=s=>({...s,tiles:s.tiles.map(r=>r.slice()),objects:s.objects.map(o=>({...o})),items:s.items.slice(),lamps:[],placed:s.placed.slice(),hero:{...s.hero},loot:{...s.loot},cracks:{...s.cracks},history:[]});
const settle=s=>{Game.resolve(s);let i=0;while(Game.hasLitDynamite(s)&&i++<80)Game.tick(s,.05);Game.resolve(s)};
function reach(s){const W=s.w,occ=new Set(s.objects.map(o=>o.y*W+o.x));const pr={};for(const p of Game.plates(s))if(p.pressed)pr[p.color]=1;const st=s.hero.y*W+s.hero.x;const seen=new Map([[st,null]]);const q=[st];const good=t=>OK[t]||(t==='doorR'&&pr.red)||(t==='doorB'&&pr.blue);
 for(let i=0;i<q.length;i++){const c=q[i],x=c%W,y=(c/W)|0;if(!good(s.tiles[y][x]))continue;for(const d in V){const a=x+V[d][0],b=y+V[d][1],n=b*W+a;if(seen.has(n)||occ.has(n)||!good(Game.tileAt(s,a,b)))continue;seen.set(n,[c,d]);q.push(n)}}return seen}
const walk=(r,c)=>{let p='';while(r.get(c)){const[a,d]=r.get(c);p=d+p;c=a}return p};
function take(s,r){const got=s.items.filter(i=>r.has(i.y*s.w+i.x));if(got.length){s.items=s.items.filter(i=>!got.includes(i));for(const i of got){if(i.type==='stick')s.sticks++;else s.loot[i.type]=(s.loot[i.type]||0)+1}}}
function solve(l,{cap=60000,goal='gold',canon=null}={}){const s0=Game.createState(l);Game.resolve(s0);const base=s0.tiles.map(r=>r.slice());const N0=[];const seen=new Set();
 const key=(s,r)=>{let m=1e9;for(const k of r.keys())if(k<m)m=k;let t='';for(let y=0;y<s.h;y++)for(let x=0;x<s.w;x++)if(s.tiles[y][x]!==base[y][x])t+=s.tiles[y][x][0]+x+','+y+';';return m+'|'+s.sticks+'|'+s.items.map(i=>i.id).join()+'|'+s.placed.filter(i=>s.objects.some(o=>o.id===i)).length+'|'+s.objects.map(o=>o.type[0]+o.x+','+o.y).sort().join(';')+'|'+t};
 const done=s=>goal==='gold'?s.items.every(i=>i.type==='stick'):s.loot.relic>=s.lootTotal.relic;
 const add=(s,p,a)=>{const r=reach(s);take(s,r);const k=key(s,r);if(seen.has(k))return;seen.add(k);N0.push({s,r,p,a})};
 add(s0,-1,'');let win=-1,tail='';const wins=[];
 for(let i=0;i<N0.length&&win<0;i++){if(N0.length>cap)return{over:1,states:N0.length};const {s,r}=N0[i];
  for(const c of r.keys()){const x=c%s.w,y=(c/s.w)|0;
   for(const d in V){const a=x+V[d][0],b=y+V[d][1],t=Game.tileAt(s,a,b);if(t==='rope'||t==='entrance'){if(done(s)){win=i;tail=walk(r,c)+d;break}continue}
    if(r.has(b*s.w+a)||t==='pool'||t==='lava')continue;const o=Game.objectAt(s,a,b);if(!o&&OK[s.tiles[y][x]]&&!['branch','arrowU','arrowD','arrowL','arrowR'].includes(t))continue;
    const n=clone(s);n.hero.x=x;n.hero.y=y;if(!Game.tryMove(n,N[d]).moved)continue;settle(n);if(n.lost||n.left)continue;add(n,i,walk(r,c)+d)}
   if(win>=0)break;
   if(s.sticks&&Object.values(V).some(([a,b])=>['dam','brick','stone','scree'].includes(Game.tileAt(s,x+a,y+b))||(Game.objectAt(s,x+a,y+b)||{}).type==='barrel')){const n=clone(s);n.hero.x=x;n.hero.y=y;n.hero.dir=(walk(r,c).slice(-1)&&N[walk(r,c).slice(-1)])||n.hero.dir;if(Game.place(n)===true)add(n,i,walk(r,c)+'c')}
  }
  if(win<0&&Game.lastPlaced(s)){const o=Game.lastPlaced(s);for(const c of r.keys()){const x=c%s.w,y=(c/s.w)|0;if(Math.hypot(x-o.x,y-o.y)<2)continue;const n=clone(s);n.hero.x=x;n.hero.y=y;if(!Game.remote(n))continue;settle(n);if(n.lost)continue;add(n,i,walk(r,c)+'*');break}}
 }
 if(win<0)return{ok:0,states:N0.length};let plan=tail,c=win,acts=0;while(N0[c].p>=0){plan=N0[c].a+plan;c=N0[c].p;acts++}return{ok:1,states:N0.length,acts,plan}}
function gold(l,plan,all=true){const s=Game.createState(l);let out='';const w=t=>0;
 const step=c=>{let m=true;if(N[c])m=Game.tryMove(s,N[c]).moved;else if(c==='c')m=Game.place(s);else if(c==='*')m=Game.remote(s);out+=c;if(c==='*')out+='~60';settle(s);if(s.lost)throw Error('гибель '+s.lostBy+' '+out);if(!m)throw Error('ход '+c+' '+out)};
 for(const c of plan){for(;;){const r=reach(s);let b=null;for(const i of s.items){const k=i.y*s.w+i.x;if((all||i.type!=='nugget')&&r.has(k)){const p=walk(r,k);if(b===null||p.length<b.length)b=p}}if(!b)break;const h=[s.hero.x,s.hero.y];for(const q of b)step(q);const r2=reach(s);const k=h[1]*s.w+h[0];if(!r2.has(k))throw Error('нет возврата');for(const q of walk(r2,k))step(q)}step(c)}
 const rr=Replay.run(l,out);return{plan:out,won:rr.won,loot:s.loot,total:s.lootTotal}}
module.exports={solve,gold,reach,clone,settle,take};
