const D=require('./dress.js');const fs=require('fs');
const hash=(x,y,s)=>{let h=(x*374761393+y*668265263+s*982451653)|0;h=Math.imul(h^(h>>>13),1274126177);return ((h^(h>>>16))>>>0)};
module.exports=function(name,rows,plan,opt){let g=rows.map(r=>r.split(''));const H=g.length,W=g[0].length;const s=opt.seed||1;
 const flo=(c)=>!'/YfG123C'.includes(c)&&c!=='T';
 const hero=[];g.forEach((r,y)=>r.forEach((c,x)=>{if(c==='@')hero.push(x,y)}));
 const seen=new Set([hero[0]+','+hero[1]]);const q=[[hero[0],hero[1]]];const DD=[[1,0],[-1,0],[0,1],[0,-1]];
 while(q.length){const[x,y]=q.pop();for(const[a,b]of DD){const nx=x+a,ny=y+b,c=(g[ny]||[])[nx];if(!c||!flo(c)||c==='/'||c==='Y'||seen.has(nx+','+ny))continue;if(c==='S'&&g[y][x]==='S')continue;seen.add(nx+','+ny);q.push([nx,ny])}}
 for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++)if((g[y][x]==='.'||g[y][x]==='S')&&!seen.has(x+','+y))g[y][x]='Y';
 const id=new Map();const cl=[];
 for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++)if(g[y][x]==='Y'&&!id.has(x+','+y)){const c=[];const st=[[x,y]];id.set(x+','+y,1);while(st.length){const[a,b]=st.pop();c.push([a,b]);for(const[p,q2]of DD){const k=(a+p)+','+(b+q2);if(g[b+q2][a+p]==='Y'&&!id.has(k)){id.set(k,1);st.push([a+p,b+q2])}}}cl.push(c)}
 const safe=opt.noBreak?'YO0yY*':'#Y%O#y0s*Y#';
 cl.forEach((c,i)=>{const touch=c.some(([x,y])=>DD.some(([a,b])=>g[y+b][x+a]==='/'));const h=hash(c[0][0],c[0][1],s);
  if(c.length>=2&&touch&&h%100<(opt.wall??60)){c.forEach(([x,y])=>g[y][x]='/');return}
  if(c.length>=7){c.forEach(([x,y])=>{g[y][x]='%Y#%*O%#*Y'[hash(x>>1,y>>1,s+7)%10]});return}
  if(c.length>=3){const kind=['%','*','#','%'][h%4];c.forEach(([x,y],j)=>g[y][x]=opt.noBreak&&kind!=='*'?'YO0*'[hash(x,y,s)%4]:kind==='%'?'%':kind==='*'?'*':'#YO#'[hash(x,y,s)%4]);return}
  if(c.length===2&&h%3===0){c.forEach(([x,y])=>g[y][x]='*');return}
  c.forEach(([x,y])=>g[y][x]=safe[hash(x,y,s)%safe.length])});
 for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){if(g[y][x]!=='/')continue;let ok=true;for(let b=-1;b<2;b++)for(let a=-1;a<2;a++)if(!'/%#OYs*'.includes((g[y+b]||[])[x+a]||'/')||((g[y+b]||[])[x+a]!=='/'&&(g[y+b][x+a]||'')&&!g[y+b][x+a+'k']))ok=false;const n=hash(x>>1,y>>1,s+3)%10;if(ok&&n<5&&hash(x,y,s+9)%5<3){g[y][x]='%#YO%'[n];g[y][x+'k']=1}}
 for(const [x,y,c] of opt.set||[])g[y][x]=c;
 const top=g.map(r=>r.map(()=>'.'));for(const [x,y,c] of opt.top||[])top[y][x]=c;
 const l={id:opt.id,name,chapter:'Карьер',top:D.fromA(top.map(r=>r.join(''))),map:D.fromA(g.map(r=>r.join('')))};
 let p=plan;const r=D.check(rows_(l),plan);let gd={};try{gd=D.gold({...l},plan)}catch(e){gd={err:e.message}}
 const chk=Replay.run(l,D.pad(plan));const cg=gd.out?Replay.run(l,D.pad(gd.out)):{};
 console.log(name,'победа',chk.won,'| золото',cg.won,'не собрано',JSON.stringify(gd.left||gd.err),'ходов',plan.length,(gd.out||'').length);
 l.solution=D.pad(gd.out&&!gd.left.length?gd.out:plan);return l};
function rows_(l){return l.map}
