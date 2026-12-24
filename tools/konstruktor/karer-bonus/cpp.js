const {spawnSync}=require('child_process');
const conv=l=>{const w=l.map[0].length;const m=l.map.map((r,y)=>[...r].map((c,x)=>{const t=((l.top||[])[y]||'')[x];if(t==='Ю'||c==='Ю')return 'T';return 'ГФa*Y'.includes(c)?(c==='Г'||c==='Ф'?'.':'/'):({'Ж':'Z','Ч':'C','←':'{','→':'}','↑':'[','↓':']','>':'r','<':'l','^':'u','v':'t'})[c]||c}).join(''));m.push('/dA'.padEnd(w,'/'),'/'.repeat(w));return m.join('\n')+'\n'};
const solve=(l,{cap=3000000,ban='',env={}}={})=>{const r=spawnSync(require('path').join(__dirname,'../s'),[String(cap),ban],{input:conv(l),env:{...process.env,NOLIVE:'1',ALLPOS:'1',...env},maxBuffer:1e8});const o=r.stdout.toString().trim().split('\n');return{head:o[0]+(r.signal||''),plan:(o[1]||'').replace(/!$/,'')}};
const edit=(l,ch)=>{const m={...l,map:l.map.slice()};for(const [x,y,c] of ch)m.map[y]=m.map[y].slice(0,x)+c+m.map[y].slice(x+1);return m};
module.exports={solve,conv,edit};
