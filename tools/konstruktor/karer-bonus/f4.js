const {l}=require('./v4.js');const {st}=require('./h4.js');const {plan,show}=require('../bonus-plan.js');const B=require('../bonus2.js');const {edit}=require('./cpp.js');
let m=edit(l,[]);const set=(y,x,str)=>[...str].forEach((c,i)=>{if(c!=='_')m=edit(m,[[x+i,y,c]])});
set(1,1,'#');set(1,8,'Y');set(2,4,'Г');set(5,8,'Г');set(8,4,'Y');set(8,6,'Г');set(12,3,'Г');set(12,6,'#');set(15,1,'*');set(15,5,'Ф');set(15,8,'Г');set(14,1,'Y');
set(1,14,'Ф');set(1,16,'Г');set(9,18,'Г');set(8,16,'Г');
set(2,26,'Г');set(6,20,'Г');set(6,26,'Y');set(2,22,'Г');set(5,23,'#');
set(11,10,'Г');set(11,14,'Г');set(12,21,'#');set(15,16,'Ф');set(15,26,'Г');set(11,26,'*');set(15,10,'Y');set(14,17,'Y');set(12,16,'O');set(15,23,'Г');set(12,17,'Г');set(15,20,'*');
set(1,10,'/#/');set(2,10,'*/Y');set(3,11,'Y');
set(8,10,'*O/#');set(9,10,'/Y//%');set(8,21,'#O');set(9,20,'Y/*');set(8,26,'%');set(9,26,'Y');set(1,20,'O/Y#/*');
set(5,11,'//Y');
const L={id:'kar-74',name:'Сердце горы',chapter:'Карьер',section:'bonus',goals:['exit'],hint:'Динамит один. Что здесь сломается и без него? И посмотри, что висит над нижним туннелем.',status:'verified',ground:m.map.map(r=>'.'.repeat(r.length)),map:m.map};
try{const q=plan(L,st);const g=B.gold(L,q.plan);console.log(g.won,g.loot,g.total,g.plan.length);L.solution=g.plan}catch(e){console.log(e.message)}
console.log(L.map.map(r=>r.length).join(),'\n'+L.map.join('\n'));require('fs').writeFileSync(__dirname+'/p4.json',JSON.stringify([L]));
