global.window=global;const P=__dirname+'/../../../';require(P+'tools/konstruktor/ostrov/obshee.js');
const map=[
'HHHHHHHHHHHHHHHHHHHHHHHHHHH',
'H1G...WWWWWHHY.*HHWWWWW..GH',
'Hff..WWJJJWWH.ю.HWWMMMWW.2H',
'H*..WWWNWWIWW...WWWNWWIWWfH',
'HЯ..WWWNhWIWW...WWWMMhIWW.H',
'H...WWWMMMIWD.x.DWWWWWWWWЯH',
'HY...WWWWWWWH...HWWWWWWW..H',
'HH.Y..WWWWHH.L.d.HHWWWW.*HH',
'HHHHHHHHHH...L..L..HHHHHHHH',
'H*..WWWWWHHd..@..dHHWWWW.*H',
'H..WWuuuWWH.L.T.x.HWWWWWW.H',
'HЯ.WuuWuuWD...ю...DWWMMMNWH',
'H..WuWWWuWWH..Y..HWWIWhWNWH',
'Hf.WuuuuuWWHH...HHWWIJJJNWH',
'HG..WWWWWWHHHx.HHHHWWWWWWfH',
'H3f..WWWHHHHHHHHHHHHWWW.G4H',
'HHHHHHHHHHHHHHHHHHHHHHHHHHH'];
const l={id:'gla-99',name:'Потоп',chapter:'Больница',look:'Луг',ground:map.map(r=>','.repeat(27)),map};
map.forEach((r,i)=>r.length!==27&&console.log('ширина',i,r.length));
const N={U:'up',D:'down',L:'left',R:'right'};
const go=(s,q)=>{for(const c of q){let r=true;if(N[c])r=Game.tryMove(s,N[c]).moved;else if(c==='c')Game.place(s);else if(c==='*'){Game.remote(s);for(let i=0;i<120;i++){Game.tick(s,.05);Game.resolve(s)}}Game.resolve(s);if(!r)console.log('стоит',c,s.hero)}};
if(require.main===module){const s=Game.createState(l);const cats=()=>s.objects.filter(o=>o.type==='cat').map(o=>o.x+','+o.y).join(' ');
console.log('коты',cats(),'вода',s.tiles.flat().filter(t=>/water|cur|pool/.test(t)).length);
go(s,process.argv[2]||'');console.log(s.hero,s.sticks,s.lost,s.lostBy,'коты',cats(),'вода',s.tiles.flat().filter(t=>/water|cur|pool/.test(t)).length);console.log(s.tiles.map((r,y)=>r.map((t,x)=>{const o=s.objects.find(q=>q.x===x&&q.y===y);return o?o.type[0]:x===s.hero.x&&y===s.hero.y?'@':t==='dry'?'_':/water|cur|pool/.test(t)?'~':t==='dam'?'D':/floor|grass/.test(t)?'.':'#'}).join('')).join('\n'))}
module.exports={l,go};
