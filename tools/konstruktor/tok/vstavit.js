const fs=require('fs');const P=__dirname+'/../../../';const LF=require(P+'tools/levels-file.js');const f=P+'src/levels/levels.js';
const d=LF.parse(fs.readFileSync(f,'utf8'));const got=JSON.parse(fs.readFileSync(process.argv[2]));
const dr=JSON.parse(fs.readFileSync(P+'src/levels/chernoviki.json'));
for(const l of got){const w=l.map[0].length;while(l.map.length<Math.round(w*0.8)){const up=l.map.length%2===0,f=(a,c)=>a&&(up?a.unshift(c.repeat(w)):a.push(c.repeat(w)));f(l.map,'/');f(l.ground,',');f(l.top,'.')}
if(dr.some(x=>x.id===l.id))throw Error('номер занят в черновиках '+l.id);const i=d.levels.findIndex(x=>x.id===l.id);if(i>=0){console.log('заменила',l.id,d.levels[i].name,'→',l.name);d.levels[i]=l}else d.levels.push(l)}
const r=LF.write(f,d.levels,d.chapters);console.log(got.length,'уровней');
