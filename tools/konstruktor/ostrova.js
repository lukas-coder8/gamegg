const fs=require('fs');const B=require('./bonus.js');const M=JSON.parse(fs.readFileSync(process.argv[3],'utf8'));
let sd=+process.argv[2]||4;const rnd=n=>{sd=(sd*1664525+1013904223)%4294967296;return Math.floor(sd/4294967296*n)};
const W=21,H=16;const X=c=>1+c*5,Y=r=>1+r*5;
let ED=[];function make(){ED=[];const g=Array.from({length:H},(_,y)=>Array.from({length:W},(_,x)=>x===0||y===0||x===W-1||y===H-1?'H':'W'));const keep=new Set();
 for(let r=0;r<3;r++)for(let c=0;c<4;c++)for(let y=0;y<4;y++)for(let x=0;x<4;x++)g[Y(r)+y][X(c)+x]='.';
 const by={};for(const[k,,,o,c,r]of M.E)(by[o+c+r]=by[o+c+r]||[]).push(k);
 for(const key in by){const o=key[0],c=+key[1],r=+key[2],ks=by[key];const pos=ks.length===2?(rnd(2)?[0,2]:[1,3]):[rnd(4)];ks.forEach((k,i)=>{const p=pos[i];const x=o==='h'?X(c)+4:X(c)+p,y=o==='h'?Y(r)+p:Y(r)+4;ED.push([k,r*4+c,o==='h'?r*4+c+1:r*4+c+4,x,y,o]);g[y][x]=k==='>'?(o==='h'?'>':'v'):k==='<'?(o==='h'?'<':'^'):k;for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]])keep.add((x+a)+','+(y+b))})}
 g[15][2]='E';g[14][2]='@';keep.add('2,14');
 const near=(x,y)=>[[1,0],[-1,0],[0,1],[0,-1]].some(([a,b])=>'K><^vu'.includes(g[y+b][x+a]));
 for(let r=0;r<3;r++)for(let c=0;c<4;c++){for(const[x,y]of[[0,0],[3,0],[0,3],[3,3]]){const a=X(c)+x,b=Y(r)+y;if(!keep.has(a+','+b)&&rnd(10)<6)g[b][a]=rnd(4)?'W':'r'}
  const n=2+rnd(3);for(let i=0;i<n;i++){const a=X(c)+rnd(4),b=Y(r)+rnd(4);if(g[b][a]==='.'&&!keep.has(a+','+b)){g[b][a]='Y*#Y*fO'[rnd(5)]}}}
 for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++)if(g[y][x]==='W'&&!near(x,y)&&rnd(9)===0)g[y][x]='r';
 const free=n=>{const c=n%4,r=(n/4)|0;const o=[];for(let y=0;y<4;y++)for(let x=0;x<4;x++){const a=X(c)+x,b=Y(r)+y;if(g[b][a]==='.')o.push([a,b,keep.has(a+','+b)?1:0])}o.sort((p,q)=>p[2]-q[2]);return o};
 for(let n=0;n<12;n++){const f=free(n);if(!f.length)return null;const S=new Set(f.map(p=>p[0]+','+p[1]));const q=[f[0]];S.delete(f[0][0]+','+f[0][1]);while(q.length){const[a,b]=q.pop();for(const[u,v]of[[1,0],[-1,0],[0,1],[0,-1]]){const k=(a+u)+','+(b+v);if(S.delete(k))q.push([a+u,b+v])}}if(S.size&&![...S].every(k=>k==='2,14'))return null}
 const T={[M.relic]:'Ю'};const others=[0,1,2,3,4,5,6,7,9,10,11].filter(n=>n!==M.relic);const F=[3,0,11].filter(n=>n!==M.relic);while(F.length<3)F.push(5);for(const f of F)T[f]='Ф';
 const isl=[0,1,2,3,4,5,6,7,9,10,11];for(const n of isl){const f=free(n);if(!f.length)return null;const c=f[rnd(Math.min(3,f.length))];g[c[1]][c[0]]=T[n]||'Г';if(T[n]&&f.length>2&&rnd(2)){const q=free(n)[0];if(q)g[q[1]][q[0]]='Г'}}
 return g.map(r=>r.join(''))}
let out;for(let t=0;t<200;t++){const map=make();if(!map)continue;const l={id:'new-3',name:'Хрупкие сучья',chapter:'Луг',section:'bonus',goals:['exit'],map};const adj=Array.from({length:12},()=>[]);let ki=0;for(const e of ED){const b=e[0]==='K'?1<<ki++:0;if(e[0]!=='<')adj[e[1]].push([e[2],b,e,1]);if(e[0]!=='>')adj[e[2]].push([e[1],b,e,-1])}
 const search=(goalf)=>{const N0=[[8,0,1<<8,-1,null]];const seen=new Set(['8,0,256']);for(let i=0;i<N0.length;i++){const[v,u,m]=N0[i];if(v===8&&goalf(m)){const P=[];let k=i;while(N0[k][3]>=0){P.push(N0[k][4]);k=N0[k][3]}return P.reverse()}for(const[w,b,e,d]of adj[v]){if(b&&(u&b))continue;const n=[w,u|b,m|1<<w];const k=n.join();if(seen.has(k))continue;seen.add(k);N0.push([...n,i,[e,d]])}}return null};
 const build=(P)=>{const s=Game.createState(l);let out='';const go=(x,y)=>{const r=B.reach(s);const k=y*s.w+x;if(!r.has(k))throw Error('остров');let p='',c=k;while(r.get(c)){const[a,d]=r.get(c);p=d+p;c=a}for(const q of p){Game.tryMove(s,{U:'up',D:'down',L:'left',R:'right'}[q]);B.settle(s)}out+=p};
  for(const[e,d]of P){const h=e[5]==='h';const dx=h?d:0,dy=h?0:d;go(e[3]-dx,e[4]-dy);const c=dx>0?'R':dx<0?'L':dy>0?'D':'U';const D={U:'up',D:'down',L:'left',R:'right'}[c];for(let i=0;i<2;i++){if(s.hero.x===e[3]+dx&&s.hero.y===e[4]+dy)break;Game.tryMove(s,D);B.settle(s);out+=c}if(s.lost||s.hero.x!==e[3]+dx||s.hero.y!==e[4]+dy)throw Error('переход')}
  go(2,14);return out+'D'};
 const P=search(m=>m===4095),P2=search(m=>m&(1<<M.relic));if(!P)throw Error('нет');let g;try{g=B.gold(l,build(P))}catch(e){console.log(e.message.slice(0,80));continue}
 console.log(t,'переходов на золото',P.length,'на реликвию',P2.length,g.won,JSON.stringify(g.loot),JSON.stringify(g.total),g.plan.length);if(!g.won)continue;l.solution=g.plan;out=l;break}
console.log(out.map.join('\n'));fs.writeFileSync('new.json',JSON.stringify([out]));
