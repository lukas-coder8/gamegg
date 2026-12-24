const l=require('./p4.json')[0];const {solve,edit}=require('./cpp.js');
const m=edit(l,[[4,10,'.'],[9,12,'.']]);
const T=(n,m,o)=>{const t=Date.now(),r=solve(m,o);console.log(n,r.head,(Date.now()-t)/1000|0,'c',r.plan)};
T('без ящика из дальней комнаты',edit(m,[[23,3,'.']]));T('без бочки',edit(m,[[21,4,'.']]));T('без верхней вагонетки',edit(m,[[2,4,'R']]));T('без ящика в туннеле',edit(m,[[11,6,'R']]),{cap:3000000});
T('красные ворота закрыты',edit(l,[[4,10,'.']]),{cap:3000000});
T('вся гора, ворота открыты',m,{cap:4000000});
