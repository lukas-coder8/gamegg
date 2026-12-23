const F=require('./fin3.js');const fs=require('fs');const P=__dirname+'/../../../';const LF=require(P+'tools/levels-file.js');const f=P+'src/levels/levels.js';
const b=F.best('o_nt_1');const it=F.finish({id:'tur-51',name:'Первый побег',seed:4,nc:4,ng:2,lan:1,hint:'Куда должен светить луч, чтобы открылись ворота? И чей сон лучше не тревожить?',set:[[17,8,'Б']]},b.map,b.plan);it.section='tutorial';
const T=JSON.parse(fs.readFileSync('tut.json'));const d=LF.parse(fs.readFileSync(f,'utf8'));
const pult=d.levels.find(l=>l.id==='sb-12');const hall=d.levels.find(l=>l.id==='sb-14');
{const m=pult.map.map((r,y)=>y===1?'g.'+r.slice(2):r);const sol='R'+pult.solution;const w=Replay.run({...pult,map:m},sol);console.log('пульт',w.won);if(w.won){pult.map=m;pult.solution=sol}}
hall.chapter='Сборник';hall.section='main';
const rest=d.levels.filter(l=>![pult,hall].includes(l)&&!/^tur-(4[6-9]|5[01])$/.test(l.id));
const by=n=>T.find(l=>l.name===n);const tut=[by('Ночная смена'),pult,by('Косой свет'),by('Карусель'),by('Тёмный склад'),by('Тише, спит'),it];
const i=rest.findIndex(l=>l.chapter==='Ночная тюрьма');const j=rest.map(l=>l.chapter).lastIndexOf('Сборник');
rest.splice(i,0,...tut);rest.splice(j+1,0,hall);LF.write(f,rest,d.chapters);fs.writeFileSync('t2.json',JSON.stringify([it]));
