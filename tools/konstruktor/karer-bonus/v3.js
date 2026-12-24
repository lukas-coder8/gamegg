const {solve,edit}=require('./cpp.js');
const left=['///a/////','/#.@..Г//','/..S...Y/','/.....S./','/S..#.../','/....S.Ф/','/.S..S.//','/..x....​/'.replace('\u200b',''),'/S.%SS///','/..c....P','/.S//SS//','/......./','/S/S/S///','/.b.b.b..','/////////','/////////'];
const mid=['/////////','//Y/#///Y','/////%O//','/////////','////.....','////%////','///.%////','/.....S./','/....S../','%......S/','/S..S.../','/......Q/','/...#..S/','U......./','/...S.../','/////////'];
const right=['//////','/Г..Г/','/.SS./','/.S.Ю/','V..S./','/..#Г/','/S.../','//.Г//','/Ф.S./','/.#../','/.S.Г/','/Y..O/','//////','/#Y///','//////','//////'];
const l={name:'Пороховой погреб',chapter:'Карьер',section:'bonus',goals:['exit'],map:left.map((a,i)=>a+mid[i]+right[i])};
module.exports={l};
if(require.main===module){const bad=l.map.map(r=>r.length);if(bad.some(x=>x!==24))console.log(bad.join());console.log(l.map.join('\n'));
const T=(n,m,o)=>{const t=Date.now(),r=solve(m,o);console.log(n,r.head,(Date.now()-t)/1000|0,'c',r.plan)};
T('база',l,{cap:9000000});T('две бочки',edit(l,[[6,13,'.']]));T('без ящика',edit(l,[[3,9,'.']]));T('дыра за плитой не ломается',edit(l,[[9,9,'/']]));T('угол из одной клетки',edit(l,[[13,5,'.']]));}
