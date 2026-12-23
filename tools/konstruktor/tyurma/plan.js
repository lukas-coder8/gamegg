const {lv,pad}=require('./base.js');const fs=require('fs');const D={U:[0,-1,'up'],D:[0,1,'down'],L:[-1,0,'left'],R:[1,0,'right']};
const cl=s=>({...JSON.parse(JSON.stringify({...s,history:[]})),history:[]});
const V={
n9:[[2,8,'RRRRR'],[8,9,'U'],[8,8,'U'],[7,5,'U'],[6,3,'R'.repeat(11)],[9,6,'LL'],[6,5,'DDDDDD'],[7,12,'LLLL'],[7,8,'D'],[6,10,'R'.repeat(11)],[18,9,'D'],[9,13]],
n10:[[7,9,'L'],[8,2,'L'],[6,1,'DD'],[7,4,'LLL'],[4,9,'RRR'],[8,8,'DDD'],[6,5,'D'],[5,7,'R'.repeat(11)],[17,8,'UUUU'],[9,1]],
n11:[[3,1,'DDD'],[2,4,'DDD'],[1,8,'RRRRR'],[7,7,'DDD'],[6,11,'UU'],[5,8,'R'.repeat(14)],[20,9,'UUUUU'],[8,2,'DDDDD'],[7,8,'R'.repeat(12)],[20,7,'DDD'],[1,1]],
n12:[[4,2,'DDD'],[6,2,'D'.repeat(9)],[7,12,'LLL'],[8,2,'D'.repeat(7)],[12,8],[14,10],'c',[12,9],'*',[7,10,'R'.repeat(9)],[17,11,'U'.repeat(7)],[19,12]],
n13:[[6,2,'LLL'],[2,1,'DD'],[3,5,'U'],[2,3,'RRRRR'],[8,2,'DDDDDD'],[6,12,'UUUU'],[5,7,'R'.repeat(11)],[17,6,'DDDD'],[9,1]],
n14c:[[3,11],[4,9,'UU'],[9,7],'c',[7,7],'*',[6,3,'LLL'],[2,2,'DDD'],[3,6,'RRRR'],[8,5,'DDDD'],[6,10,'UUU'],[5,6,'R'.repeat(7)],[13,7,'UU'],[12,4,'RRRR'],[17,3,'D'.repeat(7)],[14,3]],
n14b:[[3,11],[4,9,'UU'],[9,6],'c',[7,7],'*',[6,3,'LLL'],[2,2,'DDD'],[3,6,'RRRR'],[8,5,'DDDD'],[6,10,'UUU'],[5,6,'R'.repeat(7)],[13,7,'UU'],[12,4,'RRRR'],[17,3,'D'.repeat(7)],[14,3]],
n14:[[3,11],[4,9,'UU'],[9,6],'c',[7,7],'*',[6,3,'LLL'],[2,2,'DDD'],[3,6,'RRRR'],[8,5,'DDDD'],[6,10,'UUU'],[5,6,'R'.repeat(7)],[13,7,'UU'],[12,4,'RRRR'],[17,3,'D'.repeat(7)],[14,1]],
n15:[[8,2,'DDDD'],[7,6,'DDDDD'],[6,8,'DD'],[5,11,'R'.repeat(7)],[13,12,'U'.repeat(7)],[12,4,'RRRR'],[17,5,'U'],[16,9]],
n16:[[6,2,'LLL'],[2,1,'DD'],[3,5,'U'],[2,3,'RRRRR'],[8,2,'DDDDDD'],[7,14,'UUUUUU'],[15,2,'DDDDD'],[16,7,'DDDDD'],[6,7,'R'.repeat(6)],[13,6,'DDDD'],[12,11,'R'.repeat(8)],[21,12,'U'.repeat(8)],[23,14]]};
const run=(f,steps,quiet)=>{const m=fs.readFileSync(f,'utf8').trim().split('\n');let s=Game.createState(lv(m));let plan='';
 const st8=()=>JSON.stringify(s.objects.filter(o=>/mir|cr|dy/.test(o.type)).map(o=>[o.type,o.x,o.y]));
 const set=()=>{for(let i=0;i<60;i++){Game.tick(s,.05);Game.resolve(s)}};
 const step=(a,c)=>{const r=Game.tryMove(a,D[c][2]);if(!r.moved||a.lost)return false;Game.resolve(a);return !a.lost};
 const go=(tx,ty,push)=>{const q=[[s,'']],k0=a=>a.hero.x+','+a.hero.y+','+a.turn%4+','+a.glow;const seen=new Set([k0(s)]);while(q.length){const[a,p]=q.shift();if(a.hero.x===tx&&a.hero.y===ty){if(!push){s=a;plan+=p;return}const b=cl(a);if(step(b,push)){s=b;plan+=p+push;return}}
   for(const c in D){const nx=a.hero.x+D[c][0],ny=a.hero.y+D[c][1];if(Game.objectAt(a,nx,ny))continue;const b=cl(a);if(!step(b,c))continue;const k=k0(b);if(seen.has(k))continue;seen.add(k);q.push([b,p+c])}}
  throw Error('нет пути '+s.hero.x+','+s.hero.y+'→'+tx+','+ty+' '+push+' '+st8())};
 for(const t of steps){if(typeof t==='string'){for(const c of t){if(c==='c'){if(!Game.place(s))throw Error('c')}else if(c==='*'){Game.remote(s);set();if(s.lost)throw Error('* '+s.lostBy)}plan+=c}continue}
  let[x,y,p]=t;if(!p){go(x,y);continue}for(const c of p){go(x,y,c);x+=D[c][0];y+=D[c][1]}}
 plan+='!';const r=Replay.run(lv(m),pad(plan));if(!quiet)console.log(f,r.won,r.freed+'/'+r.total,r.lostBy,plan.length);return plan};
module.exports={run,D,cl};
if(require.main===module)for(const f in V)try{fs.writeFileSync(f+'.plan',run(f,V[f]))}catch(e){console.log(f,'ОШ',e.message)}
