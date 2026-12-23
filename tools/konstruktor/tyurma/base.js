const R=__dirname+'/../../../src/js/';global.window=globalThis;['game','replay'].forEach(f=>require(R+f+'.js'));
const conv=m=>m.map(r=>r.replace(/C/g,'Ч').replace(/W/g,'Z').replace(/g/g,'Ш').replace(/n/g,'C').replace(/N/g,'p').replace(/\//g,'\u0001').replace(/w/g,'(').replace(/\u0001/g,'w').replace(/[><v^]/g,'П').replace(/&/g,'Э').replace(/D/g,'Д').replace(/I/g,'И').replace(/J/g,'Л').replace(/,/g,'.').replace(/@/g,'@'));
const lv=m=>({id:'t',name:'t',chapter:'Ночная тюрьма',map:conv(m)});
module.exports={conv,lv,pad:p=>p.replace(/([r*])(?=.)/g,'$1~60')};
