global.window=global;const R=__dirname+'/../../../src/js/';require(R+'game.js');require(R+'replay.js');const fs=require('fs');
const l=JSON.parse(fs.readFileSync(process.argv[2]))[0];const D={U:'up',D:'down',L:'left',R:'right'};const V={U:[0,-1],D:[0,1],L:[-1,0],R:[1,0]};
let s=Game.createState(l),out='';const clone=s=>{const{history,...r}=s;return Object.assign(JSON.parse(JSON.stringify(r)),{history:[]})};
const step=(s,c)=>{if(D[c])Game.tryMove(s,D[c]);else if(c==='c')Game.place(s);else if(c==='*')Game.remote(s);else if(c==='r')Game.lever(s);else Game.use(s);if('*!r'.includes(c))for(let i=0;i<60;i++)Game.tick(s,.05);Game.resolve(s)};
const ob=s=>JSON.stringify([s.objects.map(o=>[o.id,o.x,o.y]),s.tiles]);
function go(x,y){if(s.hero.x===x&&s.hero.y===y)return true;const b=ob(s);let q=[[s,'']];const seen=new Set([s.hero.x+','+s.hero.y]);while(q.length){const n=[];for(const[a,p]of q)for(const c of'UDLR'){const z=clone(a);step(z,c);const k=z.hero.x+','+z.hero.y;if(z.lost||ob(z)!==b||seen.has(k))continue;seen.add(k);if(k===x+','+y){s=z;out+=p+c;return true}n.push([z,p+c])}q=n}return false}
const show=()=>{console.log('герой',s.hero.x,s.hero.y,'стики',s.sticks,'друзей',s.friendsFreed+'/'+s.friendsTotal,s.lost?s.lostBy:'',s.objects.map(o=>o.type+o.x+','+o.y).join(' '),JSON.stringify(s.power))};
for(const t of process.argv.slice(3)){const m=t.match(/^(\d+),(\d+)$/);if(m){if(!go(+m[1],+m[2])){console.log('НЕ ДОЙТИ',t);show();process.exit()}}else for(const c of t){step(s,c);out+=c}console.log(t);show()}
console.log(out,Replay.run(l,out.replace(/([r*!])/g,'$1~60')).won);
