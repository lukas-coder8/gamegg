const fs=require('fs');const {run}=require('./plan.js');const r=(c,n)=>c.repeat(n);const D=process.argv[2];
const S={
m1:[[5,3,r('D',7)],[6,11,'L'],[3,8],'r',[8,9,'LLLL'],[3,8,'DDD'],[6,6,r('R',10)],[17,5,'DDDD'],[8,13]],
m2:[[4,6,'RRR'],[8,5,'D'],[7,7,r('R',5)],[13,6,'DDDD'],[4,4],'r',[4,7,r('R',7)],[12,8,'U'],[11,6,r('R',7)],[19,7,'UU'],[7,10,'L'],[5,9,'DD'],[1,13]],
m3:[[4,4,'R'],[6,3,r('D',7)],[4,9],'r',[4,7,r('R',5)],[4,9],'r',[9,7,r('R',8)],[18,8,'UU'],[19,8]],
m4:[[4,10,'RR'],[7,9,'DD'],[6,4,'L'],[4,3,r('D',8)],[3,12,'R'],[4,6],'r',[4,8],'r',[4,7,'RRRR'],[4,6],'r',[8,7,r('R',14)],[23,8,'UU'],[23,9]]};
for(const k in S)if(S[k].length)try{const m=fs.readFileSync(D+'/'+k,'utf8').trim().split('\n');const o=run(m,S[k]);console.log(k,o);fs.writeFileSync(D+'/'+k+'.pl',o.plan)}catch(e){console.log(k,e.message)}
