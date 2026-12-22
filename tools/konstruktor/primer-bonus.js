const fs=require('fs');const B=require('./bonus.js');
const base=[
"HHHHHHHHHHHHHHHHHHHHHHHH",
"H.P..Г..HHHФHHH*..Ю...HH",
"H.......YHH.HH#Г.....YHH",
"HHWWrWWWHHH.HHHHHUHHHHHH",
"HWWWWWWWWHH.HHWWWWWWWrWH",
"HW.ГWWWWuK..HHWWrWWWWWWH",
"HW.ФrWWuuHH.HWWWWWW.ФYWH",
"HrWWWWWuWHH.HWWWWWW.ГWWH",
"HWWWWWWuWWD.DWWrWWWWWWWH",
"H,,,,,,,,,,H,,,,,,,,,,,H",
"H......................H",
"H......................H",
"H................HHH.HHH",
"H................V,,,,xH",
"H..@.............HH,Г,,H",
"HHHEHHHHHHHHHHHHHHHHHHHH"];
base[12]="H................HHHHHHH";
const mk=m=>({id:'new-4',name:'Сухое дно',chapter:'Луг',section:'bonus',goals:['exit'],map:m.map(r=>r.replace(/,/g,'.'))});
const cells=[];for(let y=9;y<15;y++)for(let x=1;x<17;x++)if(base[y][x]==='.')cells.push([x,y]);for(let x=17;x<23;x++)for(const y of[10,11])cells.push([x,y]);
for(const[x,y]of[[2,2],[3,2],[4,2],[5,2],[3,1],[4,1],[6,1],[2,4],[3,4],[4,4],[5,4],[2,7],[3,7],[4,7],[5,7],[3,8],[5,8],[2,8],[6,5],[5,6],[5,5],[4,8]])if('.W'.includes(base[y][x]))cells.push([x,y]);
let sd=+process.argv[2]||1;const rnd=n=>{sd=(sd*1664525+1013904223)%4294967296;return Math.floor(sd/4294967296*n)};
const put=(m,x,y,c)=>{const a=m.slice();a[y]=a[y].slice(0,x)+c+a[y].slice(x+1);return a};
let st={m:base,c:[8,11],q:[12,13]};
const build=s=>mk(put(put(s.m,...s.c,'c'),...s.q,'Q'));
const ev=s=>{const l=build(s);const r=B.solve(l,{goal:'gold',cap:12000});let w=0;for(const[x,y]of cells)if('Yr'.includes(s.m[y][x]))w++;return[r.ok?r.acts-Math.max(0,w-34)*.7:-1,r]};
let[bs,br]=ev(st);console.log('старт',bs,br);
if(process.argv[3]){const t0=Date.now();const T=+process.argv[3]*1000;let cur=st,cs=bs,n=0,best=st;while(Date.now()-t0<T){n++;let s={...cur};const k=1+rnd(3);for(let i=0;i<k;i++){const[x,y]=cells[rnd(cells.length)];const free='.W'.includes(s.m[y][x])&&!(s.c[0]===x&&s.c[1]===y)&&!(s.q[0]===x&&s.q[1]===y);const u=rnd(12);if(u===0&&y>8&&s.m[y][x]==='.')s.c=[x,y];else if(u===1&&y>8&&s.m[y][x]==='.')s.q=[x,y];else if(free)s.m=put(s.m,x,y,y>8||y<3?'Y':'r');else if('Yr'.includes(s.m[y][x]))s.m=put(s.m,x,y,y>8||y<3?'.':'W')}
 if(s.c.join()===s.q.join())continue;const[v,r]=ev(s);if(v<0)continue;const temp=2*(1-(Date.now()-t0)/T)+.1;if(v>=cs||Math.exp((v-cs)/temp)>rnd(1000)/1000){cur=s;cs=v;if(v>bs){bs=v;best=s;br=r;console.log(n,v.toFixed(1),r.acts,r.states);fs.writeFileSync('C'+(process.argv[2])+'.json',JSON.stringify({l:build(s),r}))}}}console.log('проб',n);st=best}
console.log(build(st).map.join('\n'));fs.writeFileSync('new.json',JSON.stringify([build(st)]));
