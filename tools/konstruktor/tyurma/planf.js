const {run}=require('./plan.js');const fs=require('fs');
const V={fA:[[2,6,'R'],[4,5,'D'],[3,6,'L']],
fA:[[3,5,'DDDD'],[4,10,'LL'],[5,9,'U'],[4,7,'R'.repeat(4)],[1,10,'RRR'],[6,9,'D']],
};
V.fA=[[3,5,'DDDD'],[4,10,'L'],[5,9,'U'],[4,7,'RRRR'],[3,4,'RRR'],[7,5,'U'],[1,10,'RRRR'],[6,9,'D'],[8,7,'RR'],[12,6]];
V.fB=[[6,2,'LLL'],[2,1,'DD'],[3,5,'U'],[2,3,'RRRR'],[7,2,'DDDDDD'],[4,10,'RRRR'],[9,11,'UUUUUUU'],[8,13]];
V.fC=[[15,2,'RRRR'],[20,1,'DDD'],[21,4,'DDDDD'],[22,10,'LLLLL'],[19,10,'UU'],[9,11],[8,7],'c',[10,8],'*',[20,7,'L'.repeat(17)],[2,8,'UUUU'],[3,9]];
module.exports=V;
if(require.main===module)for(const f in V)try{fs.writeFileSync(f+'.plan',run(f,V[f]))}catch(e){console.log(f,'ОШ',e.message)}
