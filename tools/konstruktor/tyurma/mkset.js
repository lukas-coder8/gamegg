const F=require('./fin3.js');const fs=require('fs');const {execFileSync}=require('child_process');const C=require(process.argv[2]);const out=[];
const sv=(m,cap=600000)=>execFileSync('../s',[String(cap)],{input:m.join('\n').replace(/,/g,'.')+'\n'}).toString().split('\n')[0];
for(const c of C){const b=F.best(c.f);const L=F.finish(c,b.map,b.plan);out.push(L);
 const nv=Replay.run(L,F.pad(b.plan));console.log('  прямой путь без оглядки:',nv.won?'победа':nv.lostBy||'не дошёл');
 if(!process.argv[4])continue;
 b.map.forEach((r,y)=>[...r].forEach((ch,x)=>{if(!'cdIJxgWDUVnPQN'.includes(ch))return;const to='gW'.includes(ch)?'/':'DUVn'.includes(ch)?'.':'.';const m=b.map.map((q,j)=>j===y?q.slice(0,x)+to+q.slice(x+1):q);console.log('  без',ch,x,y,sv(m).slice(0,60))}))}
fs.writeFileSync(process.argv[3],JSON.stringify(out));
