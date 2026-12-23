const {lv,pad}=require('./try.js');const F=require('../tyurma/fin3.js');const fs=require('fs');const D={U:[0,-1],D:[0,1],L:[-1,0],R:[1,0]};
const run=(f,steps)=>{const m=fs.readFileSync(f,'utf8').trim().split('\n').map(r=>r.replace(/E/g,'H'));let s=Game.createState(lv(m)),out='';
 for(const [x,y,p='']of steps){const go=k=>{const r=F.walk(s,(a,q)=>{if(a.hero.x!==x0||a.hero.y!==y0)return null;if(!k)return[a,q];const b=F.cl(a);if(k==='c'){if(!Game.place(b))return null}else if(k==='*'){Game.remote(b);for(let i=0;i<60;i++){Game.tick(b,.05);Game.resolve(b)}if(b.lost)return null}else if(k==='!'){}else{const M={U:'up',D:'down',L:'left',R:'right'};if(!Game.tryMove(b,M[k]).moved)return null;Game.resolve(b);if(b.lost)return null}return[b,q+k]},true);if(!r)throw Error('нет '+x0+','+y0+' '+k+' от '+s.hero.x+','+s.hero.y+' '+JSON.stringify(s.objects.map(o=>o.type[0]+o.x+','+o.y))+' '+out);s=r[0];out+=r[1]};
  let x0=x,y0=y;if(!p)go('');for(const c of p){go(c);if(D[c]){x0=s.hero.x;y0=s.hero.y}}}
 const r=Replay.run(lv(m),pad(out));console.log(f,r.won,r.freed+'/'+r.total,r.lostBy,out.length);fs.writeFileSync(f+'.pl',out)};
module.exports={run};
