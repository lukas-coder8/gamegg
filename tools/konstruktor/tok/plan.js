const fs=require('fs');const R=__dirname+'/../../../src/js/';global.window=globalThis;['game','replay'].forEach(f=>require(R+f+'.js'));
const D={U:[0,-1,'up'],D:[0,1,'down'],L:[-1,0,'left'],R:[1,0,'right']};
const TB={',':'.',n:'C',N:'p',k:'(',K:')',C:'Ч',Z:'Ж',h:'щ',i:'ъ',a:'ж',p:'з',B:'Щ',F:'Ъ'};
const lv=m=>({id:'t',name:'t',chapter:'Электростанция',map:m.map(r=>[...r].map(c=>TB[c]||c).join(''))});
const cl=s=>({...JSON.parse(JSON.stringify({...s,history:[]})),history:[]});
const pad=p=>p.replace(/([r*])(?=.)/g,'$1~60');
function run(m,steps,raw){const lv0=lv;{const lv=raw?()=>raw:lv0;return run2(m,steps,lv)}}
function run2(m,steps,lv){let s=Game.createState(lv(m)),plan='';
 const set=()=>{for(let i=0;i<60;i++){Game.tick(s,.05);Game.resolve(s)}};
 const step=(a,c)=>{const r=Game.tryMove(a,D[c][2]);if(!r.moved||a.lost)return false;Game.resolve(a);return !a.lost};
 const go=(tx,ty,push)=>{const k=a=>a.hero.x+','+a.hero.y,q=[[s,'']],seen=new Set([k(s)]);while(q.length){const[a,p]=q.shift();if(a.hero.x===tx&&a.hero.y===ty){if(!push){s=a;plan+=p;return}const b=cl(a);if(step(b,push)){s=b;plan+=p+push;return}}
  for(const c in D){if(Game.objectAt(a,a.hero.x+D[c][0],a.hero.y+D[c][1]))continue;const b=cl(a);if(!step(b,c)||seen.has(k(b)))continue;seen.add(k(b));q.push([b,p+c])}}
  throw Error('нет пути '+k(s)+' → '+tx+','+ty+' '+push)};
 for(const t of steps){if(typeof t==='string'){for(const c of t){const r=c==='c'?Game.place(s):c==='r'?Game.lever(s):Game.act(s);if(!r)throw Error(c);set();if(s.lost)throw Error(c+' '+s.lostBy);plan+=c}continue}
  let[x,y,p]=t;if(!p){go(x,y);continue}for(const c of p){go(x,y,c);x+=D[c][0];y+=D[c][1]}}
 plan+='!';const r=Replay.run(lv(m),pad(plan));return{won:r.won,freed:r.freed+'/'+r.total,by:r.lostBy,plan}}
module.exports={run,lv,TB,pad,cl,D};
