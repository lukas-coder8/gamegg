const F=require('../tyurma/fin3.js');const {keys,exec}=require('../lug/fin.js');const fs=require('fs');
const M={U:'up',D:'down',L:'left',R:'right'},V={U:[0,-1],D:[0,1],L:[-1,0],R:[1,0]};const DD=Object.values(V);
const h=(x,y,s)=>{let v=(x*374761393+y*668265263+s*982451653)|0;v=Math.imul(v^(v>>>13),1274126177);return (v^(v>>>16))>>>0};
const TB={',':'.',n:'C',N:'p',k:'(',K:')',C:'Ч',Z:'Ж',h:'щ',i:'ъ',B:'Щ',F:'Ъ'};const pad=F.pad;const CH='Электростанция';
function decor(map,seed){const H=map.length,W=map[0].length,g=map.map(r=>[...r]);
 let q=[];g.forEach((r,y)=>r.forEach((c,x)=>c==='@'&&q.push([x,y])));const seen=new Set(q.map(String));
 while(q.length){const[x,y]=q.pop();for(const[a,b]of DD){const X=x+a,Y=y+b,c=(g[Y]||[])[X];if(!c||'/YfG123T'.includes(c)||seen.has(X+','+Y))continue;seen.add(X+','+Y);q.push([X,Y])}}
 const gr=g.map((r,y)=>r.map((c,x)=>h(x>>2,y>>2,seed+9)%7<2||c==='f'&&h(x>>1,y>>1,seed+3)%3===0?',':'.'));
 g.forEach((r,y)=>r.forEach((c,x)=>{if('.,'.includes(c)&&!seen.has(x+','+y))g[y][x]='Y'}));
 const o=g.map(r=>r.map(c=>TB[c]||c));const id=new Set();
 for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(g[y][x]==='Y'&&!id.has(x+','+y)){const c=[],st=[[x,y]];id.add(x+','+y);while(st.length){const[a,b]=st.pop();c.push([a,b]);for(const[p,r]of DD){const k=(a+p)+','+(b+r);if((g[b+r]||[])[a+p]==='Y'&&!id.has(k)){id.add(k);st.push([a+p,b+r])}}}
  const touch=c.some(([a,b])=>DD.some(([p,r])=>g[b+r][a+p]==='/'));const v=h(x,y,seed);const set=f=>c.forEach(([a,b])=>o[b][a]=f(a,b));
  if(c.length>=2&&touch&&v%10<5)set(()=>'/');
  else if(c.length>=3)set((a,b)=>'Y*YY*'[h(a>>1,b>>1,seed)%5]);
  else if(c.length===2)set((a,b)=>['*','*','Y'][v%3]);
  else set(()=>'YYY*Y'[v%5])}
 for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++)if(g[y][x]==='/'&&[-1,0,1].every(a=>[-1,0,1].every(b=>g[y+b][x+a]==='/'))&&h(x>>1,y,seed+5)%10<0)o[y][x]='Y*'[h(x>>1,y>>1,seed)%2];
 return{g:o,gr}}
function fin(c){const b=c.map?{map:c.map,plan:c.plan}:F.best(c.f,c.want);const{g,gr}=decor(b.map,c.seed);for(const[x,y,t]of c.set||[])g[y][x]=t;
 const l={id:c.id,name:c.name,chapter:CH,...(c.extra||{}),hint:c.hint,ground:gr.map(r=>r.join('')),map:g.map(r=>r.join(''))};
 const K=keys(l,b.plan);const short=exec(l,K).out;const cand=(()=>{let s=Game.createState(l);s.hopK=true;const S=new Set();const st=s.hero.x+','+s.hero.y;for(const k of K){F.walk(s,a=>{if(/^(floor|grass|dry)$/.test(Game.tileAt(a,a.hero.x,a.hero.y)))S.add(a.hero.x+','+a.hero.y);return null},true);s=F.act(s,k)[0]}S.delete(st);return[...S].map(p=>p.split(',').map(Number))})().filter(([x,y])=>g[y][x]==='.');
 const used=new Set();{let s=Game.createState(l);for(const ch of short){if(V[ch]){Game.tryMove(s,M[ch]);Game.resolve(s);used.add(s.hero.x+','+s.hero.y)}else if(ch==='c')Game.place(s);else if(ch==='r'){Game.act(s);Game.resolve(s)}else if(ch==='*'){Game.remote(s);for(let i=0;i<60;i++){Game.tick(s,.05);Game.resolve(s)}}}}
 const pick=[];while(pick.length<c.nc+c.ng){let be=null,bs=-1;for(const[x,y]of cand){if(pick.some(p=>p[0]===x&&p[1]===y))continue;const v=Math.min(9,...pick.map(p=>Math.abs(p[0]-x)+Math.abs(p[1]-y)))*1.3+(used.has(x+','+y)?0:3)+DD.filter(([a,d])=>g[y+d][x+a]!=='.').length+h(x,y,c.seed)%3;if(v>bs){bs=v;be=[x,y]}}if(!be)break;pick.push(be)}
 let gg=c.ng;const it=pick.map((p,i)=>[p[0],p[1],i%2&&gg>0?(gg--,'o'):'$']);for(const q of c.hide||[])it.push(q);
 for(;;){const t=g.map(r=>r.map(()=>'.'));for(const[x,y,q]of it)t[y][x]=q;const L={...l,top:t.map(r=>r.join(''))};const r=exec(L,K,true);if(r.left.length){for(const i of r.left)it.splice(it.findIndex(q=>q[0]===i.x&&q[1]===i.y),1);console.log(' убрала',r.left.map(i=>i.x+','+i.y).join(' '));continue}
  const js=Game.joinTop(L.map,L.top);const O={...L,map:js.map,status:'verified',solution:pad(r.out)};if(!O.hint)delete O.hint;if(js.top)O.top=js.top;else delete O.top;const w=Replay.run(O,O.solution),ws=Replay.run(O,pad(short));const st=Game.createState(O);console.log(c.id,c.name,w.won,ws.won,w.lostBy||'',w.freed+'/'+w.total,'мон',st.coinsTotal,'кр',st.gemsTotal,'ходов',r.out.length,short.length);return O}}
module.exports={fin,decor,CH};
if(require.main===module){const out=JSON.parse(fs.readFileSync(process.argv[2])).map(fin);fs.writeFileSync(process.argv[3],JSON.stringify(out))}
