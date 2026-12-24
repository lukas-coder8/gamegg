const {search}=require('./poisk.js');const seed=+process.argv[2],sec=+process.argv[3];
const base=[
'WWWWWWWWWWWWWWWWWWWWW',
'W///////////////////W',
'W/.......WW......../W',
'W/.......WW......../W',
'W/.......WW......../W',
'W/.......WW......../W',
'W/WWWWWWWWWWWWWWWWW/W',
'W/WWWWWWWWWWWWWWWWW/W',
'W/.......WW......../W',
'W/.......WW......../W',
'W/.......WW......../W',
'W/.......WW......../W',
'W///////////////////W',
'WWWWWWWWWWWWWWWWWWWWW'];
const zones=base.map((r,y)=>[...r].map((c,x)=>c!=='.'?'.':(y<6?(x<9?'a':'b'):(x<9?'c':'d'))).join(''));
const I=(ch,z)=>({ch,z});
const items=[I('@','a'),I('x','a'),I('x','abcd'),I('x','abcd'),I('п','a'),I('п','abcd'),I('п','bcd'),I('п','bcd'),I('d','abcd'),I('A','bcd'),I('T','abcd'),I('c','abcd'),I('c','abcd')];
const r=search({base,zones,items,walls:16,sec,seed,cap:30000,need:['c'],score:(m,h)=>{const ln=+h.head.match(/lines=(\d+)/)[1];return m.len>190?-1:m.ev*3+Math.min(ln,26)-m.len/60;}});
console.log(r.tried,JSON.stringify({...r.best,st:0},null,1));
