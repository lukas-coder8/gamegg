global.window=global;const P=__dirname+'/../../../';require(P+'tools/konstruktor/ostrov/obshee.js');
const N={U:'up',D:'down',L:'left',R:'right'},V={U:[0,-1],D:[0,1],L:[-1,0],R:[1,0]};
const show=s=>s.tiles.map((r,y)=>r.map((t,x)=>{const o=s.objects.find(q=>q.x===x&&q.y===y);return x===s.hero.x&&y===s.hero.y?'@':o?(o.fish?'ю':o.type==='single'?'x':o.type[0]==='c'&&o.type!=='cat'?o.type[1]:o.type==='cat'?'Я':o.type[0]):t==='dry'?'_':/^water|cur/.test(t)?'~':t==='pool'?'h':t==='dam'?'D':/floor|grass|bridge|lily/.test(t)?'.':'#'}).join('')).join('\n');
const settle=s=>{for(let i=0;i<8;i++)Game.resolve(s)};
const lvl=(map,x={})=>({id:'gla-23',name:'Потоп',chapter:'Больница',look:'Луг',ground:map.map(r=>','.repeat(27)),map,...x});
function make(l){const s=Game.createState(l);settle(s);const o={s,out:'',mv(c){let ok;if(N[c])ok=Game.tryMove(s,N[c]).moved;else if(c==='c')ok=Game.place(s);else if(c==='*'||c==='!'){ok=c==='*'?Game.remote(s):Game.use(s);for(let i=0;i<120;i++){Game.tick(s,.05);Game.resolve(s)}}settle(s);s.history.length=0;o.out+=c+(c==='*'?'~80':c==='!'?'~60':'');if(!ok||s.lost)throw Error((s.lost?s.lostBy:'упор')+' '+c+' '+JSON.stringify(s.hero)+'\n'+show(s))},
 go(x,y,then=''){const q=[[s.hero.x,s.hero.y,'']],z=new Set([s.hero.x+','+s.hero.y]);for(const [a,b,p] of q){if(a===x&&b===y){for(const c of p+then)o.mv(c);return}for(const c in V){const i=a+V[c][0],j=b+V[c][1],k=i+','+j;if(z.has(k)||!Game.heroCanStand(s,i,j)||Game.objectAt(s,i,j)||Game.tileAt(s,i,j)==='pool')continue;z.add(k);q.push([i,j,p+c])}}throw Error('не дойти '+x+','+y+'\n'+show(s))},
 push(tx,ty,box){const ds=s.objects.filter(q=>q.type==='dynamite'&&q.x>=box[0]&&q.x<=box[1]&&q.y>=box[2]&&q.y<=box[3]);const d=ds[0];const free=(x,y,dx,dy)=>Game.heroCanStand(s,x,y)&&!(s.objects.some(q=>q!==d&&q.x===x&&q.y===y))&&!(x===dx&&y===dy)&&/dry|floor|grass|dam|bridge/.test(Game.tileAt(s,x,y))&&x>=box[0]-1&&x<=box[1]+1;const q=[[s.hero.x,s.hero.y,d.x,d.y,'']],z=new Set();for(const [a,b,dx,dy,p] of q){if(dx===tx&&dy===ty){for(const c of p)o.mv(c);return p}for(const c in V){const i=a+V[c][0],j=b+V[c][1];let ex=dx,ey=dy;if(i===dx&&j===dy){ex+=V[c][0];ey+=V[c][1];if(!free(ex,ey,-1,-1)||ex<box[0]||ex>box[1])continue}else if(!free(i,j,dx,dy))continue;const k=[i,j,ex,ey]+'';if(z.has(k))continue;z.add(k);q.push([i,j,ex,ey,p+c])}}throw Error('шашка не доходит '+tx+','+ty+'\n'+show(s))}};return o}
function full(l,hub,log){const o=make(l),s=o.s,seen={};let i=0;const note=t=>{if(log)console.log('\n'+t+'\n'+show(s))};
 for(const c of hub){o.mv(c);const h=s.hero,at=h.x+','+h.y;if(c==='*')note('взрыв');
 if(at==='9,3'&&!seen.a){seen.a=1;const p=o.push(3,3,[1,8,1,8]);if(log)console.log('А',p);o.go(6,6);o.go(9,3)}
 if(at==='17,3'&&!seen.b){seen.b=1;const p=o.push(23,3,[18,25,1,8]);if(log)console.log('Б',p);o.go(17,3)}
 if(at==='9,13'&&!seen.c){seen.c=1;const p=o.push(3,13,[1,8,10,17]);if(log)console.log('В',p);o.go(9,13)}
 if((at==='16,17')&&!seen.d){seen.d=1;o.go(23,16);o.go(24,13,'U');o.go(25,11,'LLL');o.go(22,13,'D');o.go(23,11,'DD');o.go(24,14,'L');o.go(22,13,'D');o.go(23,15,'L');note('брёвна');o.go(16,17)}
 if(at==='16,14'&&s.objects.some(q=>q.type==='dynamite'&&q.x===17&&q.y===14)&&!seen.e){seen.e=1;for(const c of 'RRR')o.mv(c);o.go(20,13,'D');o.go(19,15,'RRR');o.go(16,14);note('шашка у Г')}
 }o.mv('!');note('конец');return o}
module.exports={make,full,lvl,show};
const HUB='ULURRRRDDDRLUUURUUUDDLLLLLLcRRRUUUUUUUULULUL*cRRU*LDLLRRURRRDRRcLUL*RDRRLLULLDDDDDDDDDDDDLLULLRRDDDRR';
const map=[
'HHHHHHHHHHHHHHHHHHHHHHHHHHH',
'HY..WWWWWH*HHYHHYHWWWW.WWYH',
'Hff.WWWWWHHo....HHWW.oWWffH',
'H1GЯWWWWWD.......DWWWWWЯG2H',
'Hff.WY.WWHH.ю...HHWW.YWYffH',
'HY..W$.dWHHH...HHHW.d.W.$YH',
'HY..W.x$WHYHH.HH*HW.WYWW.YH',
'H*$WWWWWWHHHY.H*HHWWWWWW**H',
'HHHYWWWHHHH*H.HHYH*HWWW*YHH',
'HYHHHHHH*HHHH.YHHHYHHHHHHHH',
'HYHWWWW*HHHYH.HHHHHWWW.*Я*H',
'H*.WWd.WWYHHH.HHxDMNNN....H',
'HY.WW.YWWHHHH.HH.HM..hNLL.H',
'H3GЯWWWWWD.......HM..Y...oH',
'Hff.WY.WWHH.......W..YL$.fH',
'HY..WW..WHH.d..$HHW..WW.G4H',
'H**.W.WWW*H.@.T.HHWWWWWxffH',
'HYY.WWWWHH*Y$.....uuuuu.YYH',
'HHHHHHHHHHHHHHHHHHHHHHHHHHH',
];
const top=[
'...........................',
'...........................',
'...........................',
'...........................',
'...........................',
'....................o......',
'...........................',
'...........................',
'...........................',
'...........................',
'...........................',
'...........................',
'...........................',
'...........................',
'...........................',
'...........................',
'...........................',
'....................$......',
'...........................',
];
if(require.main===module){const l=lvl(map,{top,hint:'Кот у решётки никуда не уйдёт, пока вокруг вода. А когда вода уйдёт, где он ляжет?'});const o=full(l,HUB,false);l.solution=o.out;l.status='verified';const r=Replay.run(l,o.out);console.log(r.won,r.freed,r.total,o.out.length,'монет',o.s.coins,'кристаллов',o.s.gems);if(!r.won)process.exit(1);
if(process.argv[2]==='v-igru'){const F=require(P+'tools/levels-file.js'),f=P+'src/levels/levels.js',A=F.read(f);const i=A.levels.findIndex(q=>q.id===l.id);if(i>=0)A.levels[i]=l;else A.levels.splice(A.levels.findIndex(q=>q.id==='gla-20'),0,l);F.write(f,A.levels,A.chapters)}}
