const fs=require('fs');const {execFileSync}=require('child_process');
const best=f=>{const t=fs.readFileSync(f,'utf8').split('\n');let k=-1;t.forEach((l,i)=>{if(l.startsWith('=='))k=i});let e=k+1;while(/^H/.test(t[e])||t[e].length===t[k+1].length)e++;return{info:t[k],map:t.slice(k+1,e),plan:t[e]}};
module.exports={best};
if(require.main===module)for(const f of process.argv.slice(2)){const b=best(f);console.log(f,b.info);b.map.forEach((r,y)=>[...r].forEach((c,x)=>{if(!'cdLxPQUVKD>'.includes(c))return;const m=b.map.map((q,j)=>j===y?q.slice(0,x)+(c==='D'?'H':c==='K'?'W':'.')+q.slice(x+1):q);const o=execFileSync('./ls',['700000'],{input:m.join('\n')+'\n',env:{...process.env,DROWN:'1'}}).toString().split('\n')[0];console.log('  без',c,x,y,o)}))}
