#include <bits/stdc++.h>
using namespace std; typedef unsigned long long u64;
const int DX[4]={0,0,-1,1},DY[4]={-1,1,0,0};const char DC[5]="UDLR",TC[5]="^v<>",LC[5]="nswe";
struct Ob{char t;short p;bool operator<(const Ob&o)const{return tie(t,p)<tie(o.t,o.p);}};
struct St{Ob o[16];signed char n;unsigned char side,pw,freed,fear,sticks,items;short hero;short br[6];signed char nb;unsigned char broken;int par;string a;};
int W,H,N;vector<string>m;static char ob[900];static int oi[900];static bool pr[5];vector<int>bricks;vector<array<int,4>>cranes;vector<int>cages;vector<int>itemP;int tnt=-1;bool wheel=false,hasSw=false;int fixedHero;
char base(int p){return m[p/W][p%W];}
int nbr(int p,int d){int x=p%W+DX[d],y=p/W+DY[d];return x<0||y<0||x>=W||y>=H?-1:y*W+x;}
const St*S;
void load(const St&s){S=&s;memset(ob,0,N);memset(pr,0,5);for(int i=0;i<s.n;i++){ob[s.o[i].p]=s.o[i].t;oi[s.o[i].p]=i;char b=base(s.o[i].p);if(s.o[i].t=='c'||s.o[i].t=='y'||s.o[i].t=='Z'){if(b=='P')pr[0]=1;if(b=='Q')pr[1]=1;if(b=='p')pr[2]=1;}}}
char tile(int p){char b=base(p);if(b=='W'){for(int i=0;i<S->nb;i++)if(abs(S->br[i])==p)return S->br[i]<0?'G':'.';return 'W';}if(b=='%'){for(size_t i=0;i<bricks.size();i++)if(bricks[i]==p&&(S->broken>>i&1))return '.';return '#';}return b;}
bool walk(int p){char t=tile(p);switch(t){case'#':case'W':return false;case'U':return pr[0]||ob[p];case'V':return pr[1]||ob[p];case'C':return hasSw&&!(S->pw)?true:pr[2];case'D':return S->pw||ob[p];}return true;}
bool isCat(char c){return c=='K';}
bool pushable(char c){return c&&strchr("cdbyqL",c);}
bool lift(char c){return c&&strchr("cdbyqLZ",c);}
void del(St&s,int i){s.o[i]=s.o[--s.n];}
void sinkAt(St&s,int i,int p){char t=s.o[i].t;if((t=='q'||t=='L')&&s.nb<6){s.br[s.nb++]=t=='q'?-p:p;sort(s.br,s.br+s.nb);}del(s,i);}
int dist2(int a,int b){return abs(a%W-b%W)+abs(a/W-b/W);}
bool catFree(const St&s,int p){return p>=0&&walk(p)&&!ob[p]&&p!=s.hero;}
int fishKey(const St&s){int k=0;for(int i=0;i<s.n;i++)if(s.o[i].t=='y')k=k*31+s.o[i].p;return k;}
void cats(St&s){load(s);for(int g=0;g<8;g++){bool mv=false;for(int i=0;i<s.n;i++)if(s.o[i].t=='K'){int bn=999,bd=-1;for(int d=0;d<4;d++){int n=0,p=nbr(s.o[i].p,d);while(catFree(s,p)){n++;p=nbr(p,d);}if(p>=0&&ob[p]=='y'&&n<bn){bn=n;bd=d;}}if(bd<0||!bn)continue;int p=s.o[i].p;while(bn--)p=nbr(p,bd);s.o[i].p=p;load(s);mv=true;}if(!mv)break;}}
bool boom(St&s,vector<pair<int,char>>q,int hero){vector<char>dn(N,0);for(size_t i=0;i<q.size();i++){int p=q[i].first,px=p%W,py=p/W;bool sq=q[i].second=='b';for(int y=py-1;y<=py+1;y++)for(int x=px-1;x<=px+1;x++){if(!sq&&x!=px&&y!=py)continue;if(x<0||y<0||x>=W||y>=H)continue;int c=y*W+x;if(c==hero)return false;for(size_t g=0;g<cages.size();g++)if(cages[g]==c&&(base(c)=='A'||sq))s.freed|=1<<g;for(size_t g=0;g<bricks.size();g++)if(bricks[g]==c)s.broken|=1<<g;for(int j=0;j<s.n;j++)if(s.o[j].p==c){char t=s.o[j].t;if(t=='c'||t=='y'){del(s,j);j--;}else if((t=='d'||t=='b')&&!dn[c]){dn[c]=1;q.push_back({c,t});del(s,j);j--;}}}}load(s);return true;}
int main(int argc,char**argv){int cap=atoi(argv[1]);string r;int nc;cin>>W>>H>>nc;for(int i=0;i<nc;i++){array<int,4>a;cin>>a[0]>>a[1]>>a[2]>>a[3];cranes.push_back(a);}for(int i=0;i<H;i++){cin>>r;m.push_back(r);}N=W*H;St s;s.n=0;s.side=s.pw=s.freed=s.fear=s.sticks=s.items=s.broken=0;s.nb=0;s.par=-1;s.hero=0;
 for(int i=0;i<N;i++){char&c=m[i/W][i%W];if(c=='A'||c=='M'){cages.push_back(i);}if(c=='%')bricks.push_back(i);if(c=='T')tnt=i;if(c=='w')wheel=true;if(c=='s')hasSw=true;if(c=='@'){s.hero=i;c='.';}if(c=='x'){itemP.push_back(i);s.items|=1<<(itemP.size()-1);c='.';}if(strchr("cdbyqLZKmo",c)&&c){s.o[s.n++]={c=='m'?'m':c,(short)i};c='.';}}
 auto solid=[&](char b){return b=='A'||b=='M'||b=='T'||b=='w'||b=='s'||b=='l'||b=='f'||b=='h'||b=='/';};
 vector<string>orig=m;static vector<char>wl;wl.assign(N,0);for(int i=0;i<N;i++)if(solid(base(i)))wl[i]=1;
 vector<string>mm=m;for(int i=0;i<N;i++)if(wl[i])m[i/W][i%W]='#';auto ty=[&](int p){return orig[p/W][p%W];};
 int need=0;for(int i=0;i<s.n;i++)if(s.o[i].t=='d')need++;bool loose=false;for(auto&q:orig)for(char c:q)if(c=='b'||c=='x')loose=true;int ncg=cages.size();
 auto baseC=[&](int c){return ty(c);};
 vector<St>Q;unordered_set<u64>seen;vector<int>dist(N),from(N),q;
 auto region=[&](const St&s){fill(dist.begin(),dist.end(),-1);q.clear();q.push_back(s.hero);dist[s.hero]=0;int mn=s.hero;if(tile(s.hero)=='G')return mn;for(size_t i=0;i<q.size();i++){int p=q[i];for(int d=0;d<4;d++){int c=nbr(p,d);if(c<0||dist[c]>=0||ob[c]||!walk(c)||tile(c)=='G')continue;dist[c]=dist[p]+1;from[c]=d;q.push_back(c);mn=min(mn,c);}}return mn;};
 auto add=[&](St&n,int par,const string&a){cats(n);load(n);if(base(n.hero)=='C'&&!walk(n.hero))return;int dc=0;for(int i=0;i<n.n;i++)if(n.o[i].t=='d')dc++;int left=ncg-__builtin_popcount(n.freed);if(loose){if(left&&!dc&&!n.sticks&&!n.items)return;}else if(dc<min(need,left))return;sort(n.o,n.o+n.n);load(n);int rg=region(n);bool gate=strchr("UVD",base(n.hero));bool hc=false;for(int i=0;i<n.n;i++)if(n.o[i].t=='K')hc=true;if(hc){St t=n;t.hero=0;cats(t);sort(t.o,t.o+t.n);bool same=true;for(int i=0;i<n.n;i++)if(t.o[i].p!=n.o[i].p)same=false;if(!same)gate=true;load(n);}if(gate)rg=rg*2000+n.hero+7;u64 h=1469598103934665603ULL;auto mx=[&](u64 v){h^=v+0x9e3779b97f4a7c15ULL+(h<<6)+(h>>2);h*=1099511628211ULL;};for(int i=0;i<n.n;i++)mx(n.o[i].t*100000+n.o[i].p);mx(rg);mx(n.side*8+n.pw+n.freed*1000+n.sticks*100000+n.items*10000000);mx(n.broken+77);for(int i=0;i<n.nb;i++)mx(n.br[i]+5000);if(!seen.insert(h).second)return;n.par=par;n.a=a;Q.push_back(n);};
 vector<int>cg2=cages;
 add(s,-1,"");int win=-1;string tail;
 for(size_t i=0;i<Q.size()&&win<0;i++){if((int)Q.size()>cap){printf("0 -1 0\n");return 0;}St c=Q[i];load(c);region(c);vector<int>cells=q,ds=dist,fr=from;auto pt=[&](int p){string r;while(p!=c.hero){r+=DC[fr[p]];p=nbr(p,fr[p]^1);}reverse(r.begin(),r.end());return r;};
  bool blocked=false;{for(int k=0;k<c.n;k++)if(c.o[k].t=='K')blocked=true;if(blocked){St t=c;t.hero=0;cats(t);bool same=true;vector<int>A,B;for(int k=0;k<c.n;k++){A.push_back(c.o[k].p*128+c.o[k].t);B.push_back(t.o[k].p*128+t.o[k].t);}sort(A.begin(),A.end());sort(B.begin(),B.end());blocked=A!=B;load(c);}}
  if(blocked){cells={(int)c.hero};for(int d=0;d<4;d++){int o=nbr(c.hero,d);if(o>=0&&!ob[o]&&walk(o)&&tile(o)!='G'){St n=c;n.hero=o;add(n,i,string(1,DC[d]));load(c);}}}
  for(int p:cells){string w=pt(p);bool nearT=false,nearW=false,nearS=false;int lev=-1;for(int d=0;d<4;d++){int o=nbr(p,d);if(o<0)continue;char b=ty(o);if(b=='T')nearT=true;if(b=='w')nearW=true;if(b=='s')nearS=true;if(b=='l'&&lev<0)lev=o;}
   for(size_t j=0;j<itemP.size();j++)if((c.items>>j&1)&&itemP[j]==p){St n=c;n.items&=~(1<<j);n.sticks++;n.hero=p;add(n,i,w);load(c);}
   if(nearT){St n=c;vector<pair<int,char>>b;for(int j=0;j<n.n;j++)if(n.o[j].t=='d'){b.push_back({n.o[j].p,'d'});del(n,j);j--;}if(!b.empty()){load(n);m.swap(orig);bool okb=boom(n,b,p);m.swap(orig);if(okb&&n.freed==(1<<ncg)-1){win=i;tail=w+"!";break;}load(c);}}
   auto sw=[&](int lv,const string&a){for(size_t k=0;k<cranes.size();k++)if(cranes[k][0]==lv){St n=c;int A=(c.side>>k&1)?cranes[k][2]:cranes[k][1],B=(c.side>>k&1)?cranes[k][1]:cranes[k][2];n.hero=p;int oo=-1;for(int j=0;j<n.n;j++)if(n.o[j].p==A&&lift(n.o[j].t))oo=j;if(oo>=0){if(ob[B]||B==p)return;n.o[oo].p=B;}n.side^=1<<k;add(n,i,a);load(c);}};
   if(lev>=0)sw(lev,w+"r");else if(nearS){St n=c;n.pw^=1;n.hero=p;add(n,i,w+"r");load(c);}
   for(int k=0;k<c.n;k++)if(c.o[k].t=='m'){for(int d=0;d<4;d++){int o=nbr(p,d);while(o>=0){char b=ty(o);if(b=='l'||b=='s')break;if(ob[o])break;if(b=='f'||b=='W'||b=='A'||b=='M'){if(b=='A'||b=='M'){o=-1;break;}o=nbr(o,d);continue;}if(!walk(o)&&!(b=='C')){o=-1;break;}o=nbr(o,d);}if(o<0||ob[o])continue;char b=ty(o);if(b!='l'&&b!='s')continue;vector<char>vis(N,0);vector<int>f{c.o[k].p};vis[f[0]]=1;bool can=false;for(size_t z=0;z<f.size();z++)for(int e=0;e<4;e++){int u=nbr(f[z],e);if(u==o)can=true;if(u<0||vis[u]||u==p||ob[u]||!walk(u))continue;vis[u]=1;f.push_back(u);}if(!can)continue;if(b=='l')sw(o,w+LC[d]);else{St n=c;n.pw^=1;n.hero=p;add(n,i,w+LC[d]);load(c);}}}
   if(nearW)for(int d=0;d<4;d++){if(getenv("BAN")&&strchr(getenv("BAN"),TC[d]))continue;St n=c;n.hero=p;vector<int>id;for(int j=0;j<n.n;j++)if(lift(n.o[j].t))id.push_back(j);sort(id.begin(),id.end(),[&](int a,int b){int A=n.o[a].p,B=n.o[b].p;return (B%W-A%W)*DX[d]+(B/W-A/W)*DY[d]<0;});bool mv=false;vector<pair<int,int>>sk;for(int j:id){while(true){load(n);int o=nbr(n.o[j].p,d);if(o<0||o==p||ob[o])break;bool wat=tile(o)=='W';if(!walk(o)&&!wat)break;n.o[j].p=o;mv=true;if(wat)break;}}
     if(!mv)continue;load(n);for(int j=0;j<n.n;j++)if(tile(n.o[j].p)=='W'&&lift(n.o[j].t)){int pp=n.o[j].p;sinkAt(n,j,pp);j--;}load(n);add(n,i,w+TC[d]);load(c);}
   for(int d=0;d<4;d++){int o=nbr(p,d);if(o<0)continue;bool onG=tile(p)=='G';if(ob[o]){if(!pushable(ob[o])||!(walk(o)))continue;int r=nbr(o,d);if(r<0||ob[r])continue;bool wat=tile(r)=='W';if(!walk(r)&&!wat)continue;St n=c;int k=oi[o];n.o[k].p=r;n.hero=o;if(wat)sinkAt(n,k,r);if(onG){int z=0;for(int e=0;e<n.nb;e++)if(n.br[e]!=-p)n.br[z++]=n.br[e];n.nb=z;}add(n,i,w+DC[d]);load(c);}
    else if((tile(o)=='G'||onG)&&walk(o)){St n=c;n.hero=o;if(onG){int z=0;for(int e=0;e<n.nb;e++)if(n.br[e]!=-p)n.br[z++]=n.br[e];n.nb=z;}add(n,i,w+DC[d]);load(c);}}
  }}
 if(win<0){printf("0 %d 0\n",(int)Q.size());return 0;}int c=win,k=0;string pl=tail;while(Q[c].par>=0){pl=Q[c].a+pl;c=Q[c].par;k++;}printf("1 %d %d %s\n",(int)Q.size(),k,pl.c_str());}
