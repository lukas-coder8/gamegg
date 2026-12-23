const F=require('./fin3.js');const fs=require('fs');
const T=(id,name,map,K,x={})=>({id,name,chapter:'Ночная тюрьма',section:'tutorial',sandbox:true,goals:['collect'],map,K,...x});
const L=[
T('tur-46','Ночная смена',[
'wwwwwwwwwwwwwwwwwww',
'w0.....ws....0w...w',
'w.Ч.0..w.F....w.$.w',
'w......w......w0..w',
'g..i...U...$..C...w',
'w......w......w.0.w',
'w0.c..Pw..c..pw.$.w',
'ws....*w0....*w..sw',
'wwwwwwwwwwwwwwwwwww'],[[2,6,'R'],[3,6,'R'],[4,6,'R'],[9,6,'R'],[10,6,'R'],[11,6,'R']]),
T('tur-47','Косой свет',[
'wwwwwwwwwwwwwwwwwwwww',
'g......ws...0....w.$w',
'w..c...w..Л......w..w',
'w.....0w0........w.0w',
'П......П.......w.w..w',
'w0.....w.........w..w',
'w..s...w..0......Д..w',
'w................w0.w',
'w.$..*.ws...0.*..w$.w',
'wwwwwwwwwwwwwЭwwwwwww'],[[3,1,'D'],[3,2,'D'],[9,2,'R'],[10,2,'R'],[11,2,'R'],[13,1,'D'],[13,2,'D'],[17,6,'.']]),
T('tur-48','Карусель',[
'wwwwwwwwwwwwwwwwwww',
'w..0....w.w....0..w',
'g.......w.w..$....w',
'w..$...........0..w',
'w0.....0w.w......0w',
'wwwwwwwww.www.wwwww',
'w........Z........w',
'wwwwwwwww.www.wwwww',
'w*.....0w.w.......w',
'w..$...........0..w',
'w...0...w.w....$..w',
'w$......w.w0.....*w',
'wwwwwwwwwwwwwwwwwww'],[]),
T('tur-50','Тише, спит',[
'wwwwwwwwwwwШwЭwwwwwww',
'w0.....ws........w0.w',
'g................w..w',
'w....s.w0........Д..w',
'w..Ч...w.0.....s.w$.w',
'w......П.......w.w..w',
'w0.....w.........w.0w',
'w.....iШ.И.......w$.w',
'w.$..*.ws...0..*.w..w',
'wwwwwwwwwwwwwwwwwwwww'],[[8,7,'R'],[9,7,'R'],[10,7,'R'],[11,7,'R'],[13,8,'U'],[13,7,'U'],[17,3,'.']]),
];
{const W=25,H=17;const g=Array.from({length:H},()=>Array(W).fill('w'));let sd=11;const rnd=()=>(sd=(sd*1103515245+12345)&0x7fffffff)/0x7fffffff;
 const st=[[1,1]];g[1][1]='.';while(st.length){const[x,y]=st[st.length-1];const o=[[2,0],[-2,0],[0,2],[0,-2]].filter(([a,b])=>g[y+b]&&g[y+b][x+a]==='w'&&x+a>0&&x+a<W-1&&y+b>0&&y+b<H-1);if(!o.length){st.pop();continue}const[a,b]=o[Math.floor(rnd()*o.length)];g[y+b/2][x+a/2]='.';g[y+b][x+a]='.';st.push([x+a,y+b])}
 for(let k=0,n=0;n<34&&k<4000;k++){const x=1+Math.floor(rnd()*(W-2)),y=1+Math.floor(rnd()*(H-2));if(g[y][x]==='w'&&(x+y)%2){g[y][x]='.';n++}}
 for(const[x0,y0]of[[3,3],[17,3],[9,9],[19,11]])for(let y=y0;y<y0+3;y++)for(let x=x0;x<x0+4;x++)g[y][x]='.';
 for(let y=2;y<H-1;y++)for(let x=2;x<W-1;x++)if(g[y][x]==='w'&&[[1,0],[-1,0],[0,1],[0,-1]].every(([a,b])=>g[y+b][x+a]==='.'))g[y][x]='0s%*0'[Math.floor(rnd()*5)];
 g[1][0]='g';const put=(x,y,c)=>{if(g[y][x]!=='.')console.log('занято',x,y,g[y][x]);g[y][x]=c};
 put(4,4,'Б');put(18,4,'Б');put(10,10,'Б');put(20,12,'Б');
 for(const[x,y,c]of[[5,1,'$'],[23,1,'$'],[1,9,'$'],[1,15,'o'],[13,7,'$'],[23,15,'$'],[11,15,'$'],[13,3,'o'],[23,9,'$'],[5,11,'$']])put(x,y,c);
 L.splice(3,0,T('tur-49','Тёмный склад',g.map(r=>r.join('')),[]))}
const out=[];
for(const l of L){const{K,...lv}=l;console.log(l.map.every(r=>r.length===l.map[0].length)?'':'ШИРИНА',l.name);
 let s=Game.createState(lv),sol='';const n=()=>s.items.filter(i=>i.type==='coin'||i.type==='gem').length;
 const grab=nx=>{for(;;){if(!n())return;const c=n();const r=F.walk(s,(a,p)=>a.items.filter(i=>i.type==='coin'||i.type==='gem').length<c?[a,p]:null);if(!r)return;if(nx&&!F.act(F.cl(r[0]),nx))return;s=r[0];sol+=r[1]}};
 for(const k of K){if(!Game.isWon(s))grab(k);const r=F.act(s,k);if(!r){console.log('  ОШ',k,s.hero);break}s=r[0];sol+=r[1]}
 if(!Game.isWon(s))grab();const w=Replay.run(lv,F.pad(sol));console.log('  победа',w.won,w.lostBy,'ходов',sol.length,'осталось',n());out.push({...lv,status:'verified',solution:F.pad(sol)})}
fs.writeFileSync('tut.json',JSON.stringify(out));
