const {plan}=require('./ruka.js'),{lvl}=require('./obshee.js');const m=require('fs').readFileSync('pt.js','utf8').match(/'\/[^']*'/g).map(x=>x.slice(1,-1));
const l=lvl('ost-99','x',m);
const p=plan(l,[[4,2,''],[4,5,'c'],[2,6,'*'],[3,3,'D'],[2,5,'RRRRR'],[8,6,'UU'],[7,3,''],['ф','DDLLLLUURDLDRRRURD'],[7,3,'RR'],[9,3,'f'],['ф','ULLLLDDDD'],[2,8,'!']]);
console.log(p);require('./otl.js')(m,p);
