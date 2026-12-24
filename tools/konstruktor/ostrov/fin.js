const {plan}=require('./ruka.js'),{lvl}=require('./obshee.js');
const map=[
'WWWWWWWWWWWWWWWWWWWWWWWWWWWW',
'W//////WW////////W/////////W',
'W/.....WWf.ф.....W......../W',
'W/..x..WWf...b...W......../W',
'W/.....WWf.c..Pf.W......../W',
'W/.....WWffffff.ЦW....fff./W',
'W/.d...WW........Wф...GΛf./W',
'W/.....WW.......пW....fff./W',
'W/....пWW.....d..W......../W',
'W/.....WW........W......../W',
'W/@....WWfffUfff.W..../////W',
'W/..T..WWf.....f.W...//////W',
'W//....WWf.x...fAW../////WWW',
'W//////WW////////W/////WWWWW',
'WWWWWWWWWWWWWWWWWWWWWWWWWWWW'];
const steps=[[4,3,''],[5,8,'c'],[3,8,'*'],
[10,8,''],['ф','LDDRRR'],[11,12,''],['ф','LURRRURDD'],[15,5,'f'],[15,7,'c'],[12,7,'*'],
[10,7,''],['ф','LLUUUULDD'],[17,7,'RRR'],[13,8,'RR'],[16,7,'DDD'],[3,5,'DD'],[2,8,'R'.repeat(11)],[14,9,'U'],[13,7,'R'.repeat(6)],[4,10,'!'],
];
module.exports={map,steps};
if(require.main===module){map.forEach((r,y)=>r.length!==28&&console.log(y,r.length));const l=lvl('ost-99','x',map);const p=plan(l,steps);console.log(p);require('./otl.js')(map,p);}
