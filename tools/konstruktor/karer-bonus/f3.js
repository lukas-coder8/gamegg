const {l}=require('./v3.js');const {plan,show}=require('../bonus-plan.js');const B=require('../bonus2.js');const {edit}=require('./cpp.js');
let m=edit(l,[]);
const set=(y,x,str)=>{[...str].forEach((c,i)=>{if(c!=='_')m=edit(m,[[x+i,y,c]])})};
set(1,1,'#');set(14,1,'Y/#//*/');set(0,12,'//');
set(1,9,'/Y*/#//O/');set(2,9,'/#//%O/Y/');set(3,9,'//Y///#//');set(5,9,'/O/Y');set(6,9,'/*/');set(5,14,'/#/');set(6,14,'Y/*');
set(4,14,'Г..');set(12,19,'/#*/');set(13,19,'Y*/O');set(14,19,'/%Y');set(15,0,'////////////////////////');
set(11,1,'Г');set(10,16,'Г');set(14,16,'Ф');set(14,10,'Г');
const id='kar-73';const L={id,name:'Пороховой погреб',chapter:'Карьер',section:'bonus',goals:['exit'],hint:'Динамит один, а дел у него два. Что стоит за плитой?',status:'verified',ground:m.map.map(r=>'.'.repeat(r.length)),map:m.map};
const r=(c,n)=>c.repeat(n);
const st=[[2,9,r('R',5)],[5,13,r('R',5)],[11,14,r('U',5)],[12,8,'L'],[3,13,r('R',7)],[11,14,r('U',6)],[1,13,r('R',9)],[11,14,r('U',2)],[10,11,'R'],[12,12,r('U',5)],[10,9,'c'],[11,13,'*'],[7,9,r('R',7)],[15,8,'DD'],[14,11,'R'],[22,3,''],[3,1,'U']];
let g;try{const q=plan(L,st);g=B.gold(L,q.plan);console.log(g.won,g.loot,g.total);L.solution=g.plan}catch(e){console.log(e.message)}
console.log(L.map.map(r=>r.length).join(),'\n'+L.map.join('\n'));
require('fs').writeFileSync(__dirname+'/p3.json',JSON.stringify([L]));
