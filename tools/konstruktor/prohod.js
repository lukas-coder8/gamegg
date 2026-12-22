global.window=globalThis;const R=require('path').join(__dirname,'../../src/js/');['game','replay','solver'].forEach(f=>require(R+f+'.js'));
const D={U:[0,-1,'up'],D:[0,1,'down'],L:[-1,0,'left'],R:[1,0,'right']};
module.exports=function(l,steps){const s=Game.createState(l);let plan='';let st;
 const settle=()=>{for(let i=0;i<6;i++){Game.tick(s,.05);Game.resolve(s)}};
 const mv=c=>{const x=s.hero.x,y=s.hero.y;const r=Game.tryMove(s,D[c][2]);plan+=c;settle();if(s.lost)throw Error('гибель '+s.lostBy+' @'+x+','+y+' '+plan);return s.hero.x!==x||s.hero.y!==y};
 const go=(tx,ty)=>{const k=(x,y,q)=>x+','+y+','+q;const sand=(x,y)=>Game.tileAt(s,x,y)==='sand';const q=[[s.hero.x,s.hero.y,'']];const seen=new Set([k(s.hero.x,s.hero.y,0)]);
  while(q.length){const[x,y,p]=q.shift();if(x===tx&&y===ty){for(const c of p)mv(c);return}
   for(const c in D){const a=x+D[c][0],b=y+D[c][1];const t=Game.tileAt(s,a,b);if(Game.objectAt(s,a,b)||!(Game.WALKABLE?Game.WALKABLE[t]:['floor','rails','sand','plate','rubble','stoneRubble','broken','bridge','grass','lily','branch','doorR','doorB','breach'].includes(t)))continue;if(sand(a,b)&&(p?sand(x,y):sand(x,y)))continue;const kk=k(a,b,0);if(seen.has(kk))continue;seen.add(kk);q.push([a,b,p+c])}}
  throw Error('шаг '+JSON.stringify(st)+' нет пути '+s.hero.x+','+s.hero.y+' → '+tx+','+ty+' '+plan)};
 for(st of steps){if(Array.isArray(st))go(st[0],st[1]);else for(const c of st){if(c==='c'){Game.place(s);plan+=c}else if(c==='r'){const q=Game.lever(s);if(!q)throw Error('рычаг '+s.hero.x+','+s.hero.y);plan+=c;for(let i=0;i<60;i++){Game.tick(s,.05);Game.resolve(s)}}else if(c==='*'){Game.remote(s);plan+=c;for(let i=0;i<60;i++){Game.tick(s,.05);Game.resolve(s)}}else if(c==='!'){plan+=c}else if(c==='~'){for(let i=0;i<60;i++){Game.tick(s,.05);Game.resolve(s)};plan+='~60'}else if(!mv(c))throw Error('не сдвинулся '+c+' @'+s.hero.x+','+s.hero.y+' '+JSON.stringify(s.objects.map(o=>[o.type,o.x,o.y]))+plan)}}
 return {plan,s,res:Replay.run(l,plan)}};
