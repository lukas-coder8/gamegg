#include <bits/stdc++.h>
using namespace std; typedef unsigned long long u64; typedef vector<string> Map;
enum{WALL,FLOOR,LAVA,SAND,PR,PQ,PB,PD,GU,GV,WB,WD,GEY,BRICK};
const int DX[4]={0,0,-1,1},DY[4]={-1,1,0,0};const char DC[5]="UDLR";
struct Ob{char t;short p;char f;bool operator<(const Ob&o)const{return tie(t,p,f)<tie(o.t,o.p,o.f);}};
struct St{Ob o[20];signed char n;unsigned char sticks,items,freed,out;short at;short hero;short ch[8];signed char nc;short cut[6];signed char ncut;int par;short mv;u64 h;string a;};
int W,H,N;vector<int>T0;vector<int>itemP,cageP;vector<int>cord;int bomb,tnt,needD,ncage;vector<vector<int>>gateOf;bool cageGate;
vector<vector<int>>cageHit;
static int tl[600];static char ob[600];static int oi[600];static bool pr[5];
bool isObj(char c){return strchr("cdb&zw",c);}
int nb(int p,int d){int x=p%W+DX[d],y=p/W+DY[d];return x<0||y<0||x>=W||y>=H?-1:y*W+x;}
void load(const St&s){for(int i=0;i<N;i++){tl[i]=T0[i];ob[i]=0;}for(int i=0;i<s.nc;i++)tl[s.ch[i]]=FLOOR;for(int i=0;i<s.n;i++){ob[s.o[i].p]=s.o[i].t;oi[s.o[i].p]=i;}memset(pr,0,5);for(int i=0;i<s.n;i++)if(s.o[i].t=='c'){int t=T0[s.o[i].p];if(t==PR)pr[0]=1;if(t==PQ)pr[1]=1;if(t==PB)pr[2]=1;if(t==PD)pr[3]=1;}}
bool walk(int p){int t=tl[p];switch(t){case WALL:case BRICK:case LAVA:case SAND:return false;case GU:return pr[0]||ob[p];case GV:return pr[1]||ob[p];case WB:return pr[2];case WD:return pr[3];}return true;}
bool sink(int p){return tl[p]==LAVA||tl[p]==SAND;}
bool stand(int p){return walk(p)||tl[p]==SAND;}
int leap(int p,int d){int a=nb(p,d),b=a<0?-1:nb(a,d),c=b<0?-1:nb(b,d);if(c<0)return -1;for(int q:{a,b})if(ob[q]||!(walk(q)||sink(q)))return -1;return c;}
bool canPush(const St&s,char t,int p){if(p<0||p==tnt)return false;if(ob[p]){if(ob[p]=='z'||ob[p]=='w')return !s.o[oi[p]].f&&strchr("cdb&",t);return false;}return walk(p)||sink(p);}
void rem(St&s,int i){s.o[i]=s.o[--s.n];}
void setfl(St&s,int p){for(int i=0;i<s.nc;i++)if(s.ch[i]==p)return;if(s.nc<8)s.ch[s.nc++]=p;sort(s.ch,s.ch+s.nc);}
bool into(St&s,int i,int p,int d,int hero){char t=s.o[i].t;if((ob[p]=='z'||ob[p]=='w')&&oi[p]!=i){s.o[oi[p]].f=t;rem(s,i);load(s);return true;}
 s.o[i].p=p;load(s);if(tl[p]==LAVA){if(t=='&')setfl(s,p);rem(s,i);load(s);return true;}if(tl[p]==SAND){rem(s,i);load(s);return true;}
 if(tl[p]!=GEY||t=='&')return true;ob[p]=0;int c=leap(p,d);ob[p]=t;if(c<0||c==hero||!canPush(s,t,c))return true;return into(s,i,c,d,hero);}
bool heroTo(St&s,int p,int d){for(int g=0;g<6;g++){s.hero=p;if((tl[p]==WB&&!pr[2])||(tl[p]==WD&&!pr[3]))return false;if(tl[p]!=GEY)return true;int c=leap(p,d);if(c<0||ob[c]||!stand(c)||c==tnt)return true;p=c;}return true;}
bool snuffAt(const St&s,int c){for(int i=0;i<s.ncut;i++)if(s.cut[i]==c)return true;return ob[c]=='&'||ob[c]=='z';}
bool burn(St&s,int k){if(cord.empty()||s.out){s.mv+=k;return true;}while(k--){s.mv++;if(s.out)continue;if(snuffAt(s,cord[s.at])){s.out=1;continue;}int a=s.at+1;if(a>=(int)cord.size())return false;if(snuffAt(s,cord[a])){s.out=1;continue;}s.at=a;if(ob[cord[a]]=='d'||ob[cord[a]]=='b')return false;}return true;}
bool boom(St&s,vector<pair<int,char>>q,int hero){vector<char>done(N,0);for(size_t i=0;i<q.size();i++){int p=q[i].first;bool sq=q[i].second=='b';int px=p%W,py=p/W;for(int y=py-1;y<=py+1;y++)for(int x=px-1;x<=px+1;x++){if(!sq&&x!=px&&y!=py)continue;if(x<0||y<0||x>=W||y>=H)continue;int c=y*W+x;if(c==hero||c==bomb)return false;for(int cp:cord)if(cp==c&&!s.out&&s.ncut<6)s.cut[s.ncut++]=c;if(tl[c]==BRICK){setfl(s,c);tl[c]=FLOOR;}for(int g=0;g<ncage;g++)for(int h:cageHit[g])if(h==c)s.freed|=1<<g;for(int j=0;j<s.n;j++)if(s.o[j].p==c){char t=s.o[j].t;if(t=='c'){rem(s,j);j--;}else if((t=='d'||t=='b')&&!done[c]){done[c]=1;q.push_back({c,t});rem(s,j);j--;}}}}sort(s.cut,s.cut+s.ncut);load(s);return true;}
struct Res{int ok;int states;string plan;int pushes;};
u64 hs(const St&s,int region,bool ex){u64 h=1469598103934665603ULL;auto m=[&](u64 v){h^=v+0x9e3779b97f4a7c15ULL+(h<<6)+(h>>2);h*=1099511628211ULL;};for(int i=0;i<s.n;i++)m(s.o[i].t*100000+s.o[i].p*131+s.o[i].f);m(region);m(s.sticks*64+s.items);m(s.freed*4+s.out);for(int i=0;i<s.nc;i++)m(s.ch[i]+7000);for(int i=0;i<s.ncut;i++)m(s.cut[i]+9000);if(ex)m(s.at*7+3);return h;}
Res solve(const Map&m,int cap){H=m.size();W=m[0].size();N=W*H;T0.assign(N,FLOOR);itemP.clear();cageP.clear();cord.clear();bomb=tnt=-1;cageHit.clear();St s;memset(s.o,0,sizeof s.o);s.n=0;s.sticks=0;s.items=0;s.freed=0;s.out=1;s.at=0;s.nc=0;s.ncut=0;s.par=-1;s.mv=0;s.hero=0;int start=-1;string cg;
 for(int i=0;i<N;i++){char c=m[i/W][i%W];int&t=T0[i];switch(c){case'H':case'Y':case'*':case'f':t=WALL;break;case'l':t=LAVA;break;case'S':t=SAND;break;case'P':t=PR;break;case'Q':t=PQ;break;case'p':t=PB;break;case')':t=PD;break;case'U':t=GU;break;case'V':t=GV;break;case'C':t=WB;break;case'(':t=WD;break;case'e':t=GEY;break;case'%':t=BRICK;break;case'T':t=WALL;tnt=i;break;case'B':t=WALL;bomb=i;break;case'A':t=WALL;cageHit.push_back({i});break;case'@':s.hero=i;break;case'x':itemP.push_back(i);s.items|=1<<(itemP.size()-1);break;case'F':start=i;break;}if(isObj(c)){if(s.n>=18)return{0,0,"",0};s.o[s.n++]={c,(short)i,0};}}
 ncage=cageHit.size();needD=0;for(int i=0;i<s.n;i++)if(s.o[i].t=='d')needD++;needD=min(needD,ncage);
 bool loose=false,anyz=false;for(auto&r:m)for(char c:r){if(c=='b'||c=='x')loose=true;if(c=='z'||c=='w')anyz=true;}
 vector<char>alive(N,0);{vector<int>q;auto okc=[&](int c){return c>=0&&T0[c]!=WALL&&c!=tnt;};for(auto&h:cageHit)for(int x:h)for(int d=0;d<4;d++){int c=nb(x,d);if(okc(c)&&!alive[c]){alive[c]=1;q.push_back(c);}}for(size_t i=0;i<q.size();i++)for(int d=0;d<4;d++){int a=nb(q[i],d),b=a<0?-1:nb(a,d);if(okc(a)&&okc(b)&&!alive[a]){alive[a]=1;q.push_back(a);}if(b>=0){int e=nb(b,d);if(e>=0&&T0[b]!=WALL&&T0[a]!=WALL&&okc(e)&&T0[e]==GEY&&!alive[e]){alive[e]=1;q.push_back(e);}}}}
 if(start>=0){int c=start,prv=-1;cord.push_back(c);while(1){int nx=-1;for(int d=0;d<4;d++){int q=nb(c,d);if(q>=0&&q!=prv&&(m[q/W][q%W]=='g'||m[q/W][q%W]=='B')){nx=q;if(m[q/W][q%W]=='B')break;}}if(nx<0)break;prv=c;c=nx;cord.push_back(c);if(c==bomb)break;}s.out=0;}
 vector<St>Q;unordered_set<u64>seen;seen.reserve(cap);map<int,vector<int>>pq;bool timed=start>=0;vector<int>order;size_t qi=0;sort(s.o,s.o+s.n);
 vector<int>dist(N),from(N);vector<int>q;
 auto region=[&](const St&s){fill(dist.begin(),dist.end(),-1);q.clear();q.push_back(s.hero);dist[s.hero]=0;int mn=s.hero;for(size_t i=0;i<q.size();i++){int p=q[i];for(int d=0;d<4;d++){int c=nb(p,d);if(c<0||dist[c]>=0||ob[c]||tl[c]==GEY)continue;if(!walk(c)&&!(tl[c]==SAND&&tl[p]!=SAND))continue;dist[c]=dist[p]+1;from[c]=d;q.push_back(c);mn=min(mn,c);}}return mn;};
 auto path=[&](int h,int c){string r;while(c!=h){r+=DC[from[c]];c=nb(c,from[c]^1);}reverse(r.begin(),r.end());return r;};
 int win=-1;string tail;
 auto add=[&](St&n,int par,const string&a){int dc=0;for(int i=0;i<n.n;i++)if(n.o[i].t=='d'||n.o[i].f=='d')dc++;int left=ncage-__builtin_popcount(n.freed);if(loose){if(!dc&&!n.sticks&&!n.items)return;}else{if(dc<min(needD,left))return;if(!anyz){int al=0;for(int i=0;i<n.n;i++)if(n.o[i].t=='d'&&alive[n.o[i].p])al++;if(al<min(needD,left))return;}}sort(n.o,n.o+n.n);load(n);bool live=timed&&!n.out;int rg=live?n.hero:region(n);if(!live&&(tl[n.hero]==GU||tl[n.hero]==GV||tl[n.hero]==GEY))rg=rg*1000+n.hero;u64 h=hs(n,rg,false);if(live)h=h*3^0x5555;if(timed){if(seen.count(h))return;}else if(!seen.insert(h).second)return;n.par=par;n.h=h;n.a=a;Q.push_back(n);if(timed)pq[n.mv].push_back(Q.size()-1);};
 load(s);add(s,-1,"");
 for(;;){int i;if(timed){while(!pq.empty()&&pq.begin()->second.empty())pq.erase(pq.begin());if(pq.empty())break;i=pq.begin()->second.back();pq.begin()->second.pop_back();if(!seen.insert(Q[i].h).second)continue;}else{if(qi>=Q.size())break;i=qi++;}
  if((int)Q.size()>cap)return{0,-1,"",0};St c=Q[i];load(c);region(c);vector<int>cells=q;vector<int>ds=dist,fr=from;
  auto pt=[&](int p){string r;while(p!=c.hero){r+=DC[fr[p]];p=nb(p,fr[p]^1);}reverse(r.begin(),r.end());return r;};
  if(tnt>=0&&c.out)for(int d=0;d<4;d++){int p=nb(tnt,d);if(p<0||ds[p]<0||tl[p]==SAND)continue;St n=c;vector<pair<int,char>>b;for(int j=0;j<n.n;j++)if(n.o[j].t=='d'){b.push_back({n.o[j].p,'d'});rem(n,j);j--;}if(b.empty())continue;load(n);if(boom(n,b,p)&&n.freed==(1<<ncage)-1){win=i;tail=pt(p)+"!";break;}load(c);}
  if(win>=0)break;
  for(int p:cells){if(ds[p]==1<<20)continue;int k=ds[p];
   for(int j=0;j<(int)itemP.size();j++)if((c.items>>j&1)&&itemP[j]==p){St n=c;load(n);if(burn(n,k)){n.items&=~(1<<j);n.sticks++;n.hero=p;add(n,i,pt(p));}load(c);}
   for(int d=0;d<4;d++){int o=nb(p,d);if(o<0)continue;
    if(ob[o]){char t=ob[o];if(t=='A')continue;int r=nb(o,d);
     if((t=='z'||t=='w')&&c.o[oi[o]].f&&tl[p]!=SAND){int m1=r,t2=r<0?-1:nb(r,d);if(m1>=0&&t2>=0&&!ob[m1]&&(walk(m1)||sink(m1))&&canPush(c,c.o[oi[o]].f,t2)){St n=c;load(n);if(burn(n,k)){int zi=-1;for(int j=0;j<n.n;j++)if(n.o[j].p==o)zi=j;char f=n.o[zi].f;n.o[zi].f=0;n.o[n.n]={f,(short)o,0};n.n++;load(n);oi[o]=zi;St n2=n;bool okk=true;{int id=n2.n-1;if(ob[t2]=='z'||ob[t2]=='w'){n2.o[oi[t2]].f=f;rem(n2,id);}else{if(tl[t2]==LAVA){if(f=='&')setfl(n2,t2);rem(n2,id);}else if(tl[t2]==SAND)rem(n2,id);else n2.o[id].p=t2;}}load(n2);n2.hero=p;if(tl[t2]==GEY)okk=false;if(okk&&burn(n2,1))add(n2,i,pt(p)+"f");}load(c);}}
     if(t!='w'&&r>=0&&r!=p&&canPush(c,t,r)&&!(tl[p]==SAND&&tl[o]==SAND)){St n=c;load(n);if(burn(n,k)){int id=-1;for(int j=0;j<n.n;j++)if(n.o[j].p==o)id=j;into(n,id,r,d,p);load(n);if(heroTo(n,o,d)&&(load(n),burn(n,1)))add(n,i,pt(p)+DC[d]);}load(c);}
    }else if(tl[o]==GEY&&ds[o]<0){St n=c;load(n);if(burn(n,k)&&heroTo(n,o,d)&&burn(n,1))add(n,i,pt(p)+DC[d]);load(c);}
   }
   if(c.sticks&&(tl[p]==FLOOR||tl[p]==PR||tl[p]==PQ)){bool useful=false;for(int d=0;d<4;d++){int o=nb(p,d);if(o>=0&&(tl[o]==BRICK||ob[o]=='b'||ob[o]=='c'))useful=true;for(auto&h:cageHit)for(int x:h)if(x==o)useful=true;}if(!c.out)for(int x:cord)if(x==p||nb(x,0)==p||nb(x,1)==p||nb(x,2)==p||nb(x,3)==p)useful=true;
    if(useful){St n=c;load(n);if(burn(n,k)&&burn(n,1)){n.sticks--;n.hero=p;load(n);region(n);int best=-1;for(int z:q){int dx=z%W-p%W,dy=z/W-p/W;if(dx*dx+dy*dy<4||tl[z]==SAND)continue;St t=n;load(t);if(!burn(t,dist[z]))break;load(t);t.hero=z;if(!boom(t,{{p,'x'}},z)){load(n);continue;}if(!burn(t,1)){load(n);continue;}best=z;string a=pt(p)+"c";load(n);region(n);a+=path(p,z)+"*~40";add(t,i,a);break;}}load(c);}}
  }}
 if(win<0)return{0,(int)Q.size(),"",0};string pl=tail;int c=win,pu=0;while(Q[c].par>=0){pl=Q[c].a+pl;c=Q[c].par;pu++;}return{1,(int)Q.size(),pl,pu};}
int lines(const string&p,const Map&m){return 0;}
int main(int argc,char**argv){string f=argv[1];double sec=atof(argv[2]);int cap=atoi(argv[3]);unsigned seed=atoi(argv[4]);ifstream in(f);string mode;in>>mode;if(mode=="map"){Map m;string r;while(in>>r)m.push_back(r);Res x=solve(m,cap);printf("%d %d %d %s\n",x.ok,x.states,x.pushes,x.plan.c_str());return 0;}
double p=stod(mode);int np;in>>np;vector<pair<char,char>>put(np);for(auto&a:put){string t;in>>t;a={t[0],t[1]};}string need;in>>need;int minP;in>>minP;Map T;string r;while(in>>r)T.push_back(r);
 mt19937 g(seed*2654435761u);auto R=[&](int k){return (int)(g()%k);};int h=T.size(),w=T[0].size();auto t0=chrono::steady_clock::now();auto el=[&]{return chrono::duration<double>(chrono::steady_clock::now()-t0).count();};
 struct Cf{vector<pair<int,int>>pos;vector<string>wl;};int n=0,ok=0,ov=0,best=0;
 auto spot=[&](Cf&c,int k){vector<pair<int,int>>cs;char o=put[k].first;for(int y=0;y<h;y++)for(int x=0;x<w;x++)if(T[y][x]==put[k].second){bool wet=false,edge=false;for(int d=0;d<4;d++){char q=T[y+DY[d]][x+DX[d]];if(q=='l')wet=true;if(q=='H')edge=true;}if(o=='e'&&!wet)continue;if(strchr("c&db",o)&&edge&&R(10)<8)continue;bool bad=false;for(int j=0;j<(int)c.pos.size();j++)if(j!=k){auto&q=c.pos[j];if(q.first==x&&q.second==y)bad=true;if(o=='A'&&put[j].first=='A'&&abs(q.first-x)+abs(q.second-y)<5)bad=true;}if(!bad)cs.push_back({x,y});}if(cs.empty())return false;auto q=cs[R(cs.size())];if(k<(int)c.pos.size())c.pos[k]=q;else c.pos.push_back(q);return true;};
 auto mk=[&](Cf&c){Map m=T;for(int k=0;k<np;k++)m[c.pos[k].second][c.pos[k].first]=put[k].first;for(int y=0;y<h;y++)for(int x=0;x<w;x++)if(isdigit(m[y][x]))m[y][x]=c.wl[y][x]=='Y'?'Y':'.';return m;};
 auto free=[&](Cf&c,int x,int y){if(!isdigit(T[y][x]))return false;for(auto&q:c.pos)if(q.first==x&&q.second==y)return false;for(int d=0;d<4;d++)if(strchr("UVC(",T[y+DY[d]][x+DX[d]]))return false;return true;};
 set<string>tested;
 while(el()<sec){Cf c;bool bad=false;c.wl.assign(h,string(w,'.'));for(int k=0;k<np&&!bad;k++)bad=!spot(c,k);if(bad)continue;for(int y=1;y<h-1;y++)for(int x=1;x<w-1;x++)if(free(c,x,y)&&R(1000)<p*1000)c.wl[y][x]='Y';n++;Res x=solve(mk(c),cap);if(x.states<0)ov++;if(!x.ok)continue;ok++;int cur=x.pushes,stale=0;double until=el()+sec/4;
  while(el()<sec&&el()<until&&stale<500){Cf d=c;int k=1+R(3);while(k--){if(R(4)==0)spot(d,R(np));else{int X=1+R(w-2),Y=1+R(h-2);if(free(d,X,Y))d.wl[Y][X]=d.wl[Y][X]=='Y'?'.':'Y';}}stale++;Map m=mk(d);Res z=solve(m,cap);if(!z.ok)continue;if(z.pushes<cur-(R(6)==0?2:0))continue;if(z.pushes>cur)stale=0;cur=z.pushes;c=d;if(cur<minP||cur<=best)continue;string soft;bool b=false;for(char q:need){Map e=m;for(auto&r:e)for(auto&k:r)if(k==q)k=q=='%'?'H':'.';Res y=solve(e,cap);if(y.ok){b=true;break;}if(y.states<0)soft+=q;}if(b){if(R(3)==0)cur-=3;continue;}best=cur;printf("== %u %d %d %s %s\n",seed,cur,z.states,soft.empty()?"-":soft.c_str(),z.plan.c_str());for(auto&r:m)puts(r.c_str());fflush(stdout);}}
 printf("## проб %d решаемых %d не досчитал %d\n",n,ok,ov);}
