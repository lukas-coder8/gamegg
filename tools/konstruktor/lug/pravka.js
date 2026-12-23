const {pad}=require('./try.js');const F=require('../tyurma/fin3.js');const X=require('./fin.js');
const M={U:'up',D:'down',L:'left',R:'right'};
const tm=(s,n=60)=>{for(let i=0;i<n;i++){Game.tick(s,.05);Game.resolve(s)}};
function plan(L,steps){let s=Game.createState(L),out='';for(const [x,y,p='']of steps){let x0=x,y0=y;const go=k=>{const r=F.walk(s,(a,q)=>{if(a.hero.x!==x0||a.hero.y!==y0)return null;if(!k)return[a,q];const b=F.cl(a);if(k==='c'){if(!Game.place(b))return null}else if(k==='*'){Game.remote(b);tm(b);if(b.lost)return null}else if(k==='!'){if(!Game.act(b).detonated)return null;tm(b);if(b.lost)return null}else{if(!Game.tryMove(b,M[k]).moved)return null;Game.resolve(b);if(b.lost)return null}return[b,q+k]},true);
  if(!r)throw Error(L.name+': нет '+x0+','+y0+' '+k+' от '+s.hero.x+','+s.hero.y+' '+s.objects.map(o=>o.type[0]+o.x+','+o.y).join(' ')+'\n'+out);s=r[0];out+=r[1]};
  if(!p)go('');for(const c of p){go(c);x0=s.hero.x;y0=s.hero.y}}return out}
function gold(L,steps){const p=plan(L,steps);const w0=Replay.run({...L},pad(p));const r=X.exec(L,X.keys(L,p),true);const sol=pad(r.out);const O={...L,status:'verified',solution:sol};const w=Replay.run(O,sol);
 console.log(L.id,L.name,'коротко',w0.won,p.length,'| золото',w.won,w.lostBy||'',r.out.length,'осталось',r.left.map(i=>i.type+i.x+','+i.y).join(' ')||'-');return O}
module.exports={plan,gold};
