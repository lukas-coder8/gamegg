const F=require('./fin3.js');const fs=require('fs');
module.exports=(a,b,c,opt)=>{const W=24,H=29;const g=Array.from({length:H},()=>Array(W).fill('/'));
 const st=(m,ox,oy,f)=>m.forEach((r,y)=>[...r].forEach((ch,x)=>{const q=f(ch,x,y);if(q!=null&&g[y+oy])g[y+oy][x+ox]=q}));
 st(a.map,0,0,(ch,x,y)=>x>12?null:ch==='V'?'K':ch==='T'?null:ch);
 st(c.map,0,14,(ch,x,y)=>ch==='@'?null:ch==='1'?'3':ch==='n'?'(':ch==='N'?')':x===6&&y===7?'V':x===5&&y===7?'D':ch);
 st(b.map,12,0,(ch,x,y)=>ch==='@'?null:ch==='T'?'K':ch==='1'?'2':y===14&&ch==='/'?null:ch==='D'?'.':x===0&&y===6?null:ch);
 const sh=(K,ox,oy)=>K.filter(k=>k[2]!=='!').map(([x,y,d])=>[x+ox,y+oy,d]);
 const kc=F.keys(c.map,c.plan);const e=kc[kc.length-1];
 const K=[...sh(F.keys(a.map,a.plan),0,0),...sh(F.keys(b.map,b.plan),12,0),...sh(kc,0,14),[e[0],e[1]+14,'!']];
 if(g[3][0]==='@'){g[3][0]='/';g[4][0]='@';if(g[4][1]!=='.')throw Error('люк')}
 return {map:g.map(r=>r.join('')),K}};
if(require.main===module){const WA=process.argv[2];const r=module.exports(F.best('o_fA_1',WA),F.best(process.argv[3]),F.best('o_fC_1'));console.log(r.map.map((q,y)=>String(y).padStart(2)+' '+q).join('\n'));
 const l=F.finish({id:'tur-45',name:'Большой побег',seed:9,safe:0,nc:9,ng:7,lan:0,hint:'Назад дороги нет, а то, что осталось позади, продолжает работать. Что должно остаться нажатым?',set:[[4,21,'Б'],[3,5,'Б'],[2,12,'Б'],[14,3,'Б'],[13,10,'Б'],[13,16,'Б'],[10,23,'Б']],K:r.K},r.map,'');fs.writeFileSync('s3.json',JSON.stringify([l]))}
