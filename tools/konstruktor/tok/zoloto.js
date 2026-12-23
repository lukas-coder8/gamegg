global.window=global;require('../../../src/js/game.js');require('../../../src/js/replay.js');require('../../../src/levels/levels.js');
const clone=s=>{const{history,...r}=s;return Object.assign(JSON.parse(JSON.stringify(r)),{history:[]})};
const D={U:'up',D:'down',L:'left',R:'right'};
function step(s,c){ if(D[c])Game.tryMove(s,D[c]);else if(c==='c')Game.place(s);else if(c==='*')Game.remote(s);else if(c==='r')Game.lever(s);else Game.use(s);
 if('*!r'.includes(c))for(let i=0;i<60&&Game.hasLitDynamite(s);i++)Game.tick(s,.05);Game.resolve(s);for(let i=0;i<6;i++)Game.tick(s,.05)}
const obj=s=>JSON.stringify([s.objects.map(o=>[o.id,o.x,o.y]),s.tiles]);
const loot=s=>s.gems+s.coins;
function detour(s){ // ближайшая добыча пешком без сдвигов и с возвратом
 const base=obj(s),hx=s.hero.x,hy=s.hero.y,l0=loot(s);
 const bfs=(s0,goal)=>{const seen=new Set([s0.hero.x+','+s0.hero.y]);let q=[[s0,'']];while(q.length){const n=[];for(const[a,p]of q)for(const c of'UDLR'){const b=clone(a);step(b,c);if(b.lost||b.left||obj(b)!==base)continue;const k=b.hero.x+','+b.hero.y;if(goal(b))return[b,p+c];if(seen.has(k))continue;seen.add(k);n.push([b,p+c])}q=n}return null};
 const a=bfs(s,b=>loot(b)>l0);if(!a)return null;const r=(a[0].hero.x===hx&&a[0].hero.y===hy)?[a[0],'']:bfs(a[0],b=>b.hero.x===hx&&b.hero.y===hy);return r&&[r[0],a[1]+r[1]]}
