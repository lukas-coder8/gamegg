let sd=+process.argv[2]||1;const rnd=()=>{sd=(sd*1664525+1013904223)%4294967296;return sd/4294967296};
const C=4,R=3,id=(c,r)=>r*C+c;const pairs=[];for(let r=0;r<R;r++)for(let c=0;c<C;c++){if(c<C-1)pairs.push([id(c,r),id(c+1,r),'h',c,r]);if(r<R-1)pairs.push([id(c,r),id(c,r+1),'v',c,r])}
const home=id(0,2);let best=null,bs=-1;
for(let t=0;t<+process.argv[3];t++){const E=[];for(const p of pairs){const u=rnd();const k=u<.14?'':u<.66?'K':u<.8?'KK':u<.89?'>':u<.98?'<':'u';if(!k)continue;for(const ch of k)E.push([p[0],p[1],ch,p])}
 const adj=Array.from({length:12},()=>[]);let ki=0;for(const e of E){const b=e[2]==='K'?1<<ki++:0;if(e[2]!=='<')adj[e[0]].push([e[1],b]);if(e[2]!=='>')adj[e[1]].push([e[0],b])}
 if(adj.some(a=>!a.length)||ki<11||ki>16)continue;
 const relic=[2,3,7,6].map(n=>n)[(rnd()*4)|0];
 const memo=new Set();const st=[[home,0,1<<home]];memo.add(home+','+0+','+(1<<home));let gold=false,good=new Set();let n=0;
 while(st.length&&n<60000){const[v,u,m]=st.pop();n++;if(v===home&&m===4095)gold=true;for(const[w,b]of adj[v]){if(b&&(u&b))continue;const k=[w,u|b,m|(1<<w)];const s=k.join();if(memo.has(s))continue;memo.add(s);st.push(k)}}
 if(!gold||n>=60000)continue;
 let g=0,rl=0;const S=3000;for(let i=0;i<S;i++){let v=home,u=0,m=1<<home,r2=0,gg=0;for(let j=0;j<60;j++){const o=adj[v].filter(([w,b])=>!(b&&(u&b)));if(!o.length)break;const[w,b]=o[(rnd()*o.length)|0];u|=b;m|=1<<w;v=w;if(v===home){if(m&(1<<relic))r2=1;if(m===4095)gg=1}}g+=gg;rl+=r2}
 const pg=g/S,pr=rl/S;if(pr<.05||pr>.3)continue;const arrows=E.filter(e=>e[2]==='>'||e[2]==='<').length;if(arrows>5||arrows<2)continue;
 const sc=-Math.log(pg+1/S)+Math.min(n,20000)/20000;if(sc>bs){bs=sc;best={E:E.map(e=>[e[2],...e[3]]),relic,pg,pr,ki,n};console.error(sc.toFixed(2),pg,pr,ki,n)}}
console.log(JSON.stringify(best));
