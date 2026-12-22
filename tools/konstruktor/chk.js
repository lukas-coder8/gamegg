global.window=globalThis;const R=require('path').join(__dirname,'../../src/js/');['game','replay'].forEach(f=>require(R+f+'.js'));
const {execFileSync}=require('child_process');
const toA=m=>m.map(r=>r.replace(/Ж/g,'Z').replace(/Ч/g,'C')),fromA=m=>m.map(r=>r.replace(/Z/g,'Ж').replace(/C/g,'Ч'));
const solve=(m,cap=3e6,ban='')=>{const o=execFileSync(require('path').join(__dirname,'s'),[String(cap),ban],{input:toA(m).join('\n')+'\n'}).toString().split('\n');return {info:o[0],plan:o[1]}};
const lvl=(m)=>({id:'t',name:'t',chapter:'Карьер',map:fromA(m)});
const pad=p=>p.replace(/([cr*!])/g,'$1').replace(/([UDLR])(?=\*|$)/g,'$1').replace(/([r*])(?=.)/g,'$1~60');
const check=(m,plan)=>Replay.run(lvl(m),pad(plan));
module.exports={solve,check,toA,fromA,pad,lvl};
if(require.main===module){require(require('path').resolve(R+'../levels/levels.js'));for(const id of ['kar-51','kar-52','kar-53','kar-54','kar-08']){const l=LEVELS.find(x=>x.id===id);const r=solve(l.map.map(s=>s.replace(/E/g,'/')));console.log(id,l.name,r.info,r.plan&&JSON.stringify(check(l.map,r.plan)).slice(0,130))}}
