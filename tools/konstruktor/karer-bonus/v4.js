const {solve,edit}=require('./cpp.js');
const W=28,H=17;let g=Array.from({length:H},()=>Array(W).fill('/'));
const box=(x0,y0,x1,y1,c='.')=>{for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)g[y][x]=c};
const put=(x,y,s)=>[...s].forEach((c,i)=>{if(c!=='_')g[y][x+i]=c});
box(1,1,8,15);put(5,0,'a');put(5,1,'@');
put(1,5,'/');put(1,4,'→mRRRRRR#RRRRRRRR');put(1,6,'→mRRRRRR%RcRRRRRR');
put(1,7,'./');put(1,8,'.V');put(1,9,'//');
box(14,1,16,2);put(15,1,'x');put(15,3,'%');put(16,5,'O');put(17,7,'%');box(16,8,18,9);put(17,9,'Ю');
box(19,2,26,6);put(18,4,'.');put(21,4,'b');put(23,3,'c');put(24,7,'v');put(24,8,'v');put(24,9,'.');
box(10,11,26,15);put(24,10,'.');put(9,12,'U');put(8,10,'P');put(4,10,'c');put(12,13,'Q');
put(2,2,'S');put(7,2,'S');put(4,9,'S');put(6,9,'S');put(4,11,'S');put(6,11,'S');put(8,8,'S');put(3,13,'S');put(6,14,'S');put(8,14,'S');put(1,12,'S');
put(19,2,'S');put(21,5,'S');put(25,5,'S');put(21,2,'S');put(22,6,'S');put(26,3,'S');
put(22,11,'S');put(19,12,'S');put(16,14,'S');put(21,14,'S');put(14,12,'S');put(25,14,'S');put(12,15,'S');put(18,15,'S');put(11,11,'S');put(17,11,'S');put(14,14,'S');
const l={name:'Сердце горы',chapter:'Карьер',section:'bonus',goals:['exit'],map:g.map(r=>r.join(''))};
module.exports={l};
if(require.main===module){console.log(l.map.join('\n'));const T=(n,m,o)=>{const t=Date.now(),r=solve(m,o);console.log(n,r.head,(Date.now()-t)/1000|0,'c',r.plan)};T('гора',l,{cap:3000000})}
