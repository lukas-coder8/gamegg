const D=require('./dress.js');
module.exports=(l,plan,nc,ng,hide)=>{const m=l.map;const H=m.length,W=m[0].length;
 const cand=[];for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++)if(m[y][x]==='.'||m[y][x]==='_')cand.push([x,y]);
 const mk=(items)=>{const t=m.map(r=>Array.from(r,()=>'.'));for(const[x,y,c]of items)t[y][x]=c;return{...l,top:t.map(r=>r.join(''))}};
 const left=new Set(D.gold(mk(cand.map(([x,y])=>[x,y,'$'])),plan).left.map(s=>s.replace(/^\D+/,'')));
 const s=Game.createState(l);const used=new Set();const N={U:'up',D:'down',L:'left',R:'right'};for(const c of plan){if(N[c])Game.tryMove(s,N[c]);else if(c==='r')Game.lever(s);for(let i=0;i<20;i++){Game.tick(s,.05);Game.resolve(s)}used.add(s.hero.x+','+s.hero.y)}
 const wall=(x,y)=>!'.S_R'.includes(m[y][x]);
 const sc=([x,y])=>(used.has(x+','+y)?0:3)+[[1,0],[-1,0],[0,1],[0,-1]].filter(([a,b])=>wall(x+a,y+b)).length;
 const ok=cand.filter(([x,y])=>!left.has(x+','+y));const pick=[...hide.map(h=>h)];
 while(pick.length<nc+ng){let b=null,bs=-1;for(const c of ok){if(pick.some(p=>p[0]===c[0]&&p[1]===c[1]))continue;const d=Math.min(9,...pick.map(p=>Math.abs(p[0]-c[0])+Math.abs(p[1]-c[1])));const v=d*1.3+sc(c);if(v>bs){bs=v;b=c}}pick.push(b)}
 let g=ng-hide.filter(h=>h[2]==='o').length;
 const items=pick.map((p,i)=>p[2]?p:[p[0],p[1],null]);let k=0;for(const it of items)if(!it[2]){it[2]=(k%2===1&&g>0)?(g--,'o'):'$';k++}
 const L=mk(items);const r=D.gold(L,plan);const sol=D.pad(r.out);const c=Replay.run(L,sol);
 const js=Game.joinTop(L.map,L.top);const F={...L,map:js.map,solution:sol,status:'verified'};if(js.top)F.top=js.top;else delete F.top;
 const st=Game.createState(F);const c2=Replay.run(F,sol);
 console.log(l.name,'золото: победа',c.won,c2.won,'осталось',r.left.length,'монет',st.coinsTotal,'крист',st.gemsTotal,'ходов',sol.replace(/~\d+/g,'').length,'короткое',plan.length,JSON.stringify(D.lines(l,plan)));
 return F};
