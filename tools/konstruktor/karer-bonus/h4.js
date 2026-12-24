const {l}=require('./v4.js');const {plan,show}=require('../bonus-plan.js');
const r=(c,n)=>c.repeat(n);
module.exports.st=[[1,3,'rr'],[3,10,r('R',4)],[22,4,r('L',7)],[22,3,'R'],[24,2,'DDDD'],[24,6,'D'],[24,9,'DDD'],[25,13,r('L',12)],[1,3,'r'],[15,1,''],[1,7,'rrrr'],[2,5,'c'],[1,7,'r'],[3,8,'*'],[17,9,''],[5,1,'U']];
if(require.main===module)try{const q=plan(l,module.exports.st);console.log(show(q.s),q.plan,q.s.sticks,q.s.loot)}catch(e){console.log(e.message)}
