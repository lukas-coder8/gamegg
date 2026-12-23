const fs=require('fs');
const src=fs.readFileSync(__dirname+'/zoloto.js','utf8').split('for(const id of')[0];eval(src.replace(/const (clone|D|obj|loot|detour)=/g,'var $1='));
const all=[];for(const k of 'ABC'){const L=JSON.parse(fs.readFileSync('/tmp/D'+k+'.json'));const plan=L.solution;
let s=Game.createState(L);Game.resolve(s);let out='';for(const c of plan){for(;;){if(Game.hasLitDynamite(s))break;const d=detour(s);if(!d)break;s=d[0];out+=d[1]}step(s,c);out+=c}
L.solution=out.replace(/([r*])(?=.)/g,'$1~80');const r=Replay.run(L,L.solution);console.log(L.name,r.won,r.lostBy,'кр',s.gems+'/'+s.gemsTotal,'мон',s.coins+'/'+s.coinsTotal,'осталось',s.items.map(i=>[i.type,i.x,i.y].join()).join(' '));all.push(L)}
fs.writeFileSync('/tmp/gotovo.json',JSON.stringify(all));
