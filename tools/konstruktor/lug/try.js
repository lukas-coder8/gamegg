global.window=globalThis;const {execFileSync}=require('child_process');['game','replay'].forEach(f=>require(__dirname+'/../../../src/js/'+f+'.js'));require(__dirname+'/../../../src/levels/levels.js');
const sv=(m,c=1500000)=>execFileSync(__dirname+'/ls',[String(c)],{input:m.join('\n')+'\n',maxBuffer:1e8}).toString().trim().split('\n');
const lv=(m)=>({id:'t',name:'t',chapter:'Луг',map:m.map(r=>r.replace(/,/g,'.'))});const pad=p=>p.replace(/([*!])(?=.)/g,'$1~60');
module.exports={sv,lv,pad};
if(require.main===module)for(const id of ['lug-54','lug-53','lug-01','lug-37','lug-48','lug-24','lug-43','lug-06']){const l=LEVELS.find(x=>x.id===id);let m=l.map.map(r=>r.replace(/[$o]/g,'.').replace(/E/g,'H'));if(!m.join('').includes('@')){const s=Game.createState(l);m=m.map((r,y)=>y===s.hero.y?r.slice(0,s.hero.x)+'@'+r.slice(s.hero.x+1):r)}const r=sv(m,400000);const w=r[1]?Replay.run({...l,map:m,top:undefined},pad(r[1])):{};console.log(id,l.name,r[0],w.won,w.lostBy||'')}
