const {check,pad,fromA,toA}=require('./chk.js');const lines=require('./lines.js');
const N={U:'up',D:'down',L:'left',R:'right'},V={U:[0,-1],D:[0,1],L:[-1,0],R:[1,0]};
const TX={floor:1,rails:1,plate:1,plateB:1,rubble:1,stoneRubble:1,broken:1,grass:1,sand:1,doorR:1,doorB:1,lantern:1,doorL:1,entrance:0};
const step=(s,c)=>{let ok=true;if(N[c]){const r=Game.tryMove(s,N[c]);ok=r.moved}else if(c==='c')Game.place(s);else if(c==='r')Game.lever(s);else if(c==='*')Game.remote(s);else if(c==='!')Game.use(s);for(let i=0;i<60;i++){Game.tick(s,.05);Game.resolve(s)}return ok&&!s.lost};
const walkable=(s,x,y)=>{const t=Game.tileAt(s,x,y);if(s.spots.some(p=>!p.dir||Game.beam(s,p).some(([a,b])=>a===x&&b===y)))return 0;if(Game.objectAt(s,x,y))return 0;if(t==='sand')return 2;if(t==='doorR'||t==='doorB'||t==='doorL')return Game.isWalkableTile?Game.isWalkableTile(s,x,y):0;return TX[t]?1:0};
function bfs(s,goal){const st=[s.hero.x,s.hero.y,''];const q=[st];const seen=new Set([st[0]+','+st[1]]);while(q.length){const[x,y,p]=q.shift();if(goal(x,y))return p;for(const c in V){const a=x+V[c][0],b=y+V[c][1],k=a+','+b;if(seen.has(k))continue;const w=walkable(s,a,b);if(!w)continue;if(w===2&&Game.tileAt(s,x,y)==='sand')continue;seen.add(k);q.push([a,b,p+c])}}return null}
function gold(l,plan){const s=Game.createState(l);let out='';let i=0;const P=plan.replace(/~\d+/g,'');
 const detour=()=>{if(/^door/.test(Game.tileAt(s,s.hero.x,s.hero.y)))return;for(;;){let best=null;for(const it of s.items){const p=bfs(s,(x,y)=>x===it.x&&y===it.y);if(p&&p.length&&(!best||p.length<best.length))best=p}if(!best)return;const hx=s.hero.x,hy=s.hero.y;const back=[hx,hy];for(const c of best){if(!step(s,c))throw Error('детур');out+=c}const r=bfs(s,(x,y)=>x===hx&&y===hy);if(r===null)throw Error('нет возврата');for(const c of r){step(s,c);out+=c}}};
 for(const c of P){detour();if(!step(s,c)&&N[c])throw Error('ход '+c+' '+out.length+' '+s.lostBy);out+=c}
 return {out,left:s.items.map(i=>i.type+i.x+','+i.y),won:Game.isWon(s)}}
module.exports={gold,check,pad,fromA,toA,lines};
