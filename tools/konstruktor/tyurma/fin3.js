const R=__dirname+'/../../../src/js/';global.window=globalThis;['game','replay'].forEach(f=>require(R+f+'.js'));const fs=require('fs');
const lines=require('../lines.js');
const V={U:[0,-1,'up'],D:[0,1,'down'],L:[-1,0,'left'],R:[1,0,'right']};
const pad=p=>p.replace(/([r*])(?=.)/g,'$1~60');
const h=(x,y,s)=>{let v=(x*374761393+y*668265263+s*982451653)|0;v=Math.imul(v^(v>>>13),1274126177);return (v^(v>>>16))>>>0};
const DD=[[1,0],[-1,0],[0,1],[0,-1]];
const TB={'/':'w','.':'.',',':'.','@':'g',W:'Z',g:'Ш',w:'(',n:'C',N:'p',C:'Ч','>':'П','&':'Э',D:'Д',I:'И',J:'Л'};
const best=(f,want)=>{const L=fs.readFileSync(f,'utf8').split('\n');let i=-1;L.forEach((l,k)=>{if(l.startsWith('==')&&(!want||l.includes('lines='+want+' ')))i=k});const n=L[i+1].length;const m=[];let k=i+1;for(;L[k].length===n&&!/^[UDLRrc*!]+$/.test(L[k]);k++)m.push(L[k]);return {info:L[i],map:m,plan:L[k]}};
function dress(map,seed,safe){const g=map.map(r=>[...r]),H=g.length,W=g[0].length,o={};
 let q=[];g.forEach((r,y)=>r.forEach((c,x)=>c==='@'&&q.push([x,y])));const seen=new Set(q.map(String));
 while(q.length){const[x,y]=q.pop();for(const[a,b]of DD){const X=x+a,Y=y+b,c=(g[Y]||[])[X];if(!c||'/YfG123T><&^vWgw'.includes(c)||seen.has(X+','+Y))continue;seen.add(X+','+Y);q.push([X,Y])}}
 g.forEach((r,y)=>r.forEach((c,x)=>{if('.,'.includes(c)&&!seen.has(x+','+y))g[y][x]='Y'}));
 const id=new Set();for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(g[y][x]==='Y'&&!id.has(x+','+y)){const c=[],st=[[x,y]];id.add(x+','+y);while(st.length){const[a,b]=st.pop();c.push([a,b]);for(const[p,r]of DD){const k=(a+p)+','+(b+r);if((g[b+r]||[])[a+p]==='Y'&&!id.has(k)){id.add(k);st.push([a+p,b+r])}}}
  const touch=c.some(([a,b])=>DD.some(([p,r])=>g[b+r][a+p]==='/'));const v=h(x,y,seed);const set=f=>c.forEach(([a,b])=>o[a+','+b]=f(a,b));
  if(c.length>=2&&touch&&v%10<6)set(()=>'w');
  else if(c.length>=3){const w=safe?'0s*w'[v%4]:v%2?'%':'';set((a,b)=>w||'#%#s0%'[h(a>>1,b,seed)%6])}
  else if(c.length===2)set(()=>safe?'0sw*'[v%4]:'%#w*#'[v%5]);
  else set(()=>safe?'00s*0s0'[v%7]:'#%0#s*#%0*'[v%10])}
 for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++)if(g[y][x]==='/'&&[-1,0,1].every(a=>[-1,0,1].every(b=>g[y+b][x+a]==='/'))&&h(x>>1,y>>1,seed+5)%10<5)o[x+','+y]=safe?'0s0*'[h(x>>1,y>>1,seed)%4]:'%#0s%'[h(x>>1,y>>1,seed)%5];
 return g.map((r,y)=>r.map((c,x)=>o[x+','+y]||TB[c]||c))}
const cl=s=>({...JSON.parse(JSON.stringify({...s,history:[],tiles:0})),tiles:s.tiles.map(r=>r.slice()),history:[]});
const settle=s=>{for(let i=0;i<60;i++){Game.tick(s,.05);Game.resolve(s)}};
const step=(a,c)=>{const r=Game.tryMove(a,V[c][2]);if(!r.moved||a.lost)return false;Game.resolve(a);return !a.lost};
const key=a=>a.hero.x+','+a.hero.y+','+(a.spots.some(p=>!p.dir)?a.turn%4:0)+','+a.glow;
function walk(s,ok,skipK){const q=[[s,'']],seen=new Set([key(s)]);for(let i=0;i<q.length;i++){const[a,p]=q[i];const r=ok(a,p);if(r)return r;
  for(const c in V){const nx=a.hero.x+V[c][0],ny=a.hero.y+V[c][1];if(Game.objectAt(a,nx,ny)||(skipK&&Game.tileAt(a,nx,ny)==='branch'))continue;if(!Game.heroCanStand(a,nx,ny))continue;const b=cl(a);if(!step(b,c))continue;const k=key(b);if(seen.has(k))continue;seen.add(k);q.push([b,p+c])}}return null}
const keys=(map,plan)=>{const o=new Set(),st=new Set();let x,y;map.forEach((r,j)=>[...r].forEach((c,i)=>{if(c==='@'||c==='g'&&0)x=i,y=j;if('cdbIJ'.includes(c))o.add(i+','+j);if(c==='x')st.add(i+','+j)}));const K=[];for(const c of plan.replace(/~\d+/g,'')){if(V[c]){const a=x+V[c][0],b=y+V[c][1];if(o.has(a+','+b)){K.push([x,y,c]);o.delete(a+','+b);o.add((a+V[c][0])+','+(b+V[c][1]))}x=a;y=b;if(st.delete(x+','+y))K.push([x,y,'.'])}else K.push([x,y,c])}return K};
function act(s,[x,y,c]){return walk(s,(a,p)=>{if(a.hero.x!==x||a.hero.y!==y)return null;const b=cl(a);if(V[c]){if(!step(b,c))return null}else if(c==='.'){return [b,p]}else if(c==='c'){if(!Game.place(b)||b.lost)return null}else if(c==='*'){Game.remote(b);settle(b);if(b.lost)return null}else if(c==='r'){const q=Game.act(b);if(!q.power||b.lost)return null}else if(c==='!'){if(!b.objects.some(o=>o.type==='detonator'&&Math.abs(o.x-x)+Math.abs(o.y-y)===1))return null;}return [b,p+c]},!0&&s.hopK)}
function exec(l,K,det){let s=Game.createState(l),out='';const n=()=>s.items.filter(i=>i.type==='coin'||i.type==='gem');
 for(const k of K){if(det&&n().length&&!/^door/.test(Game.tileAt(s,s.hero.x,s.hero.y)))for(const it of n()){if(!s.items.some(i=>i.x===it.x&&i.y===it.y))continue;const r=walk(s,(a,p)=>a.hero.x===it.x&&a.hero.y===it.y?[a,p]:null,true);if(!r)continue;const b=cl(r[0]);if(b.glow>0&&0)continue;if(!act(b,k))continue;s=r[0];out+=r[1]}
  const r=act(s,k);if(!r)throw Error('ход '+k+' от '+s.hero.x+','+s.hero.y+' ходов '+out.length+' '+JSON.stringify(s.objects.filter(o=>/cr|dy|mir/.test(o.type)).map(o=>[o.type,o.x,o.y])));s=r[0];out+=r[1]}
 return {out,left:n().map(i=>[i.x,i.y])}}
function reachAll(l,K){let s=Game.createState(l);const S=new Set();for(const k of K){const m=cl(s);m.glow=0;walk(m,a=>{const t=Game.tileAt(a,a.hero.x,a.hero.y);if(t==='floor')S.add(a.hero.x+','+a.hero.y);return null},true);s=act(s,k)[0]}return [...S].map(p=>p.split(',').map(Number))}
function finish(c,map,plan){const g=dress(map,c.seed,c.safe);const has=(x,y)=>g[y]&&g[y][x];
 const used=[];const far=(x,y,m)=>used.every(([a,b])=>Math.abs(a-x)+Math.abs(b-y)>=m);
 for(const[x,y,t]of c.set||[]){if(t==='Б'||t==='i'?g[y][x]!=='.':false)console.log(c.name,'не та клетка',x,y,t,g[y][x]);g[y][x]=t;used.push([x,y])}
 const guards=[];g.forEach((r,y)=>r.forEach((ch,x)=>ch==='Ш'&&guards.push([x,y])));
 const cells=[];g.forEach((r,y)=>r.forEach((ch,x)=>{if(ch==='.'&&map[y][x]==='.')cells.push([x,y])}));
 for(let k=0;k<(c.lan||0);k++){let bs=-1e9,b=null;for(const[x,y]of cells){if(g[y][x]!=='.'||guards.some(([a,d])=>Math.max(Math.abs(a-x),Math.abs(d-y))<=1)||!far(x,y,5))continue;for(const[a,d]of [[2,0],[-2,0],[0,2],[0,-2],[1,2],[2,1],[-1,2],[-2,1],[1,-2],[-1,-2],[3,1],[-3,1]]){const X=x+a,Y=y+d;if(X<1||Y<1||Y>=g.length-1||X>=g[0].length-1||!'w0s*%#'.includes(has(X,Y)||'?')||!'/Y'.includes(map[Y][X])||!far(X,Y,4))continue;if(!DD.some(([p,q])=>has(X+p,Y+q)==='.'))continue;const v=h(x*7+X,y*5+Y,c.seed)%100+Math.min(12,...used.map(([p,q])=>Math.abs(p-x)+Math.abs(q-y)))*25;if(v>bs){bs=v;b=[x,y,X,Y]}}}
  if(b){g[b[1]][b[0]]='i';g[b[3]][b[2]]='Ч';used.push([b[0],b[1]],[b[2],b[3]])}}
 const l={id:c.id,name:c.name,chapter:'Ночная тюрьма',hint:c.hint,map:g.map(r=>r.join(''))};
 const K=[...c.K||keys(map,plan)];if(K[K.length-1][2]!=='!')throw Error('нет !');
 const short=exec(l,K).out;
 const cand=reachAll(l,K).filter(([x,y])=>g[y][x]==='.'&&map[y][x]!=='@');const pick=[];const wall=(x,y)=>!'.'.includes(has(x,y)||'w');const sset=new Set();{let s=Game.createState(l);for(const ch of short){if(V[ch])Game.tryMove(s,V[ch][2]);sset.add(s.hero.x+','+s.hero.y)}}
 while(pick.length<c.nc+c.ng){let b=null,bs=-1;for(const[x,y]of cand){if(pick.some(p=>p[0]===x&&p[1]===y))continue;const v=Math.min(9,...pick.map(p=>Math.abs(p[0]-x)+Math.abs(p[1]-y)))*1.3+(sset.has(x+','+y)?0:3)+DD.filter(([a,d])=>wall(x+a,y+d)).length+h(x,y,c.seed)%3;if(v>bs){bs=v;b=[x,y]}}if(!b)break;pick.push(b)}
 let gg=c.ng;const it=pick.map((p,i)=>[p[0],p[1],i%2===1&&gg>0?(gg--,'o'):'$']);
 for(;;){const t=g.map(r=>r.map(()=>'.'));for(const[x,y,ch]of it)t[y][x]=ch;const L={...l,top:t.map(r=>r.join(''))};const r=exec(L,K,true);if(r.left.length){for(const[x,y]of r.left)it.splice(it.findIndex(q=>q[0]===x&&q[1]===y),1);console.log('  убрала недоступные',r.left.length);continue}
  const js=Game.joinTop(L.map,L.top);const sol=pad(r.out);const F={...L,map:js.map,solution:sol,status:'verified'};if(js.top)F.top=js.top;else delete F.top;const w=Replay.run(F,sol);const ws=Replay.run(F,pad(short));const st=Game.createState(F);let li;try{li=JSON.stringify(lines(l,short))}catch(e){li=e.message}
  console.log(c.id,c.name,'победа',w.won,ws.won,w.lostBy||'','друзей',w.freed+'/'+w.total,'монет',st.coinsTotal,'крист',st.gemsTotal,'ходов',r.out.length,'короткое',short.length,li);return F}}
module.exports={finish,best,keys,exec,dress,cl,walk,act,pad};
