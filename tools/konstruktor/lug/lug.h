#include <bits/stdc++.h>
static bool DROWN=getenv("DROWN")!=0;
using namespace std; typedef unsigned char u8; typedef unsigned long long u64;
static int W,H; static int DD[4]; static const char*DC="UDLR";
struct Lv{vector<string>g; string t; vector<pair<char,int>> ob; int hero=-1; vector<int> dets; int targets=0;};
static Lv parse(const vector<string>&g){Lv L;L.g=g;H=g.size();W=g[0].size();DD[0]=-W;DD[1]=W;DD[2]=-1;DD[3]=1;
 for(int y=0;y<H;y++)for(int x=0;x<W;x++){char c=g[y][x];int p=y*W+x;if(c==','||c=='E')c=c==','?'.':'H';if(c=='@'){L.hero=p;c='.';}
  if(c=='c'||c=='d'||c=='L'){L.ob.push_back({c,p});c='.';} if(c=='T')L.dets.push_back(p); if(c=='A'||c=='G')L.targets++; L.t+=c;}
 sort(L.ob.begin(),L.ob.end());return L;}
struct Arr{char d[640];int n=0;char&operator[](int i){return d[i];}const char&operator[](int i)const{return d[i];}Arr&operator=(const string&s){n=s.size();memcpy(d,s.data(),n);return *this;}Arr(){}Arr(const Arr&a){n=a.n;memcpy(d,a.d,n);}Arr&operator=(const Arr&a){n=a.n;memcpy(d,a.d,n);return *this;}const char*begin()const{return d;}const char*end()const{return d+n;}};
struct Ob{pair<char,short> a[10];int n=0;size_t size()const{return n;}pair<char,short>&operator[](int i){return a[i];}const pair<char,short>&operator[](int i)const{return a[i];}pair<char,short>*begin(){return a;}pair<char,short>*end(){return a+n;}const pair<char,short>*begin()const{return a;}const pair<char,short>*end()const{return a+n;}template<class I>void assign(I b,I e){n=0;for(;b!=e;++b)a[n++]={b->first,(short)b->second};}};
struct S{Arr t; Ob o; short hero; u8 sticks=0; bool dead=false; int freed=0;
 int at(int c)const{for(int i=0;i<(int)o.size();i++)if(o[i].second==c&&o[i].first!='0')return i;return -1;}
 bool pressed(char p)const{for(auto&q:o)if(q.first=='c'&&t[q.second]==p)return true;return false;}
 bool walk(int c)const{char k=t[c];if(k=='U')return pressed('P')||at(c)>=0||hero==c;if(k=='V')return pressed('Q')||at(c)>=0||hero==c;return k&&strchr("._XPQz^v<>x",k);}
 bool stand(int c)const{char k=t[c];return walk(c)||k=='K'||k=='u';}
 static bool wet(char k){return k&&strchr("WuhIJMN",k);}
 static int arrow(char k){return k=='^'?0:k=='v'?1:k=='<'?2:k=='>'?3:-1;}
 static int cur(char k){return k=='I'?0:k=='N'?-1:k=='M'?1:k=='J'?3:-1;}
 static int curr(char k){return k=='I'?0:k=='M'?1:k=='N'?2:k=='J'?3:-1;}
 bool can(int c)const{if(at(c)>=0)return false;return walk(c)||wet(t[c]);}
 void go(int n){if(t[hero]=='K')t[hero]='W';hero=n;if(t[n]=='x'){t[n]='.';sticks++;}}
 u8 fl[10];
 void settle(){for(size_t i=0;i<o.size();i++){auto&q=o[i];if(q.first=='0'||fl[i])continue;char k=t[q.second];if(!wet(k))continue;if(k=='h'||q.first!='L'){if(!DROWN&&q.first!='L')dead=true;q.first='0';continue;}if(curr(k)>=0)fl[i]=1;else{t[q.second]='_';q.first='0';}}}
 bool conv(){vector<int> left;if(arrow(t[hero])>=0)left.push_back(-1);for(int i=0;i<(int)o.size();i++){if(o[i].first=='0')continue;char k=t[o[i].second];if(arrow(k)>=0||(fl[i]&&curr(k)>=0))left.push_back(i);}
  bool mv=false,pr=true;while(left.size()&&pr){pr=false;vector<int> nl;for(size_t z=0;z<left.size();z++){int r=left[z];int a=r<0?hero:o[r].second;char k=t[a];int d=arrow(k)>=0?arrow(k):curr(k);int n=a+DD[d];bool ok=true;
    if(r<0){if(!stand(n))ok=false;else{int b=at(n);if(b>=0){if(find(left.begin(),left.end(),b)!=left.end()||!can(n+DD[d]))ok=false;else o[b].second=n+DD[d];}}if(ok)go(n);}
    else if(fl[r]){if(at(n)>=0||!wet(t[n]))ok=false;else{o[r].second=n;if(curr(t[n])<0){fl[r]=0;if(t[n]=='h')o[r].first='0';else{t[n]='_';o[r].first='0';}}}}
    else{if(hero==n||!can(n))ok=false;else o[r].second=n;}
    if(ok){mv=true;pr=true;}else nl.push_back(r);}left=nl;}
  for(int r:left)if(r>=0&&fl[r]){fl[r]=0;t[o[r].second]='_';o[r].first='0';}
  return mv;}
 void resolve(){memset(fl,0,10);for(int i=0;i<200;i++){settle();if(!conv()){settle();return;}}dead=true;}
 void drain(int c){vector<int> st{c};t[c]='z';while(st.size()){int a=st.back();st.pop_back();for(int d=0;d<4;d++){int n=a+DD[d];if(n<0||n>=W*H)continue;if(t[n]&&strchr("WuhIJMN_K",t[n])){t[n]='z';st.push_back(n);}}}}
 bool blast(vector<int> q){set<int> done;bool hit=false;for(size_t i=0;i<q.size();i++){int c=q[i];for(int d=-1;d<4;d++){int n=d<0?c:c+DD[d];if(n<0||n>=W*H)continue;if(n==hero)hit=true;char&k=t[n];if(k=='D')drain(n);else if(k=='G'){k='X';freed++;}else if(k=='A'){k='.';freed++;}else if(k=='#'||k=='%')k='_';int b=at(n);if(b>=0){if(o[b].first=='c')o[b].first='0';else if(o[b].first=='d'){o[b].first='0';q.push_back(n);}}}}return hit;}
 void norm(){int m=0;for(int i=0;i<o.n;i++)if(o.a[i].first!='0')o.a[m++]=o.a[i];o.n=m;sort(o.a,o.a+m);}
};
struct Res{bool ok=false,over=false;int states=0,pushes=0,lines=0;string path;vector<pair<int,int>> pc;set<int> used;};
struct Nd{S s;int par;string act;};
static void flood(const S&s,vector<short>&pv){pv.assign(W*H,-2);static vector<int> q;q.clear();q.push_back(s.hero);pv[s.hero]=-1;for(size_t i=0;i<q.size();i++){int c=q[i];for(int d=0;d<4;d++){int n=c+DD[d];if(n<0||n>=W*H||pv[n]!=-2)continue;char k=s.t[n];if(k=='K'||k=='x'||S::arrow(k)>=0||!s.stand(n)||s.at(n)>=0)continue;if(s.t[c]=='K'&&0)continue;pv[n]=d;q.push_back(n);}if(s.t[s.hero]=='K'&&i==0&&0)break;}}
static Res solve(const Lv&L,int cap){Res R;S s0;s0.t=L.t;s0.o.assign(L.ob.begin(),L.ob.end());s0.hero=L.hero;s0.resolve();s0.norm();
 deque<Nd> nd;unordered_set<u64> seen,pre;seen.reserve(1<<16);vector<short> pv;
 auto mix=[](u64 h,u64 v){h^=v+0x9e3779b97f4a7c15ULL+(h<<6)+(h>>2);h*=0xbf58476d1ce4e5b9ULL;return h^(h>>29);};
 auto base=[&](const S&s){u64 h=s.sticks+77;for(auto&q:s.o)h=mix(h,q.first*1000+q.second);for(int i=0;i<W*H;i+=8){u64 a,b;memcpy(&a,s.t.d+i,8);memcpy(&b,L.t.data()+i,8);if(i+8>W*H){u64 m=(1ULL<<(8*(W*H-i)))-1;a&=m;b&=m;}if(a!=b)h=mix(h,a^(i*0x94d049bb133111ebULL));}return h;};
 auto key=[&](const S&s){u64 bh=base(s);flood(s,pv);int mn=s.hero;bool sp=s.t[s.hero]=='K'||S::arrow(s.t[s.hero])>=0||((s.t[s.hero]=='U'&&!s.pressed('P'))||(s.t[s.hero]=='V'&&!s.pressed('Q')));if(!sp)for(int i=0;i<W*H;i++)if(pv[i]!=-2){mn=i;break;}return mix(bh,mn+(sp?5000:0));};
 seen.insert(key(s0));nd.push_back({s0,-1,""});
 for(size_t h=0;h<nd.size();h++){if((int)nd.size()>cap){R.over=true;R.states=nd.size();return R;}
  S s=nd[h].s;vector<short> P;flood(s,P);
  auto path=[&](int c){string p;while(P[c]>=0){p+=DC[P[c]];c-=DD[P[c]];}reverse(p.begin(),p.end());return p;};
  auto fin=[&](){string a;vector<string> v;int i=nd.size()-1;while(i>=0){v.push_back(nd[i].act);i=nd[i].par;}reverse(v.begin(),v.end());for(auto&x:v)a+=x;R.ok=true;R.states=nd.size();R.path=a;};
  auto add=[&](S&n,string act)->bool{n.norm();if(n.dead)return false;bool win=n.freed==L.targets;if(!win){int dy=0;for(auto&q:n.o)dy+=q.first=='d';int xs=n.sticks;for(char c:n.t)xs+=c=='x';if(dy+xs==0)return false;if(!pre.insert(mix(base(n),n.hero+9000)).second)return false;if(!seen.insert(key(n)).second)return false;}
   nd.push_back({n,(int)h,act});if(win){fin();return true;}return false;};
  if(s.t[s.hero]=='K'){for(int d=0;d<4;d++){int n=s.hero+DD[d];if(!s.stand(n))continue;S z=s;int b=s.at(n);if(b>=0){if(!z.can(n+DD[d]))continue;z.o[b].second=n+DD[d];}z.go(n);z.resolve();if(z.t[z.hero]=='h')continue;if(add(z,string(1,DC[d])))return R;}continue;}
  for(int c=0;c<W*H;c++)if(P[c]!=-2){
   for(int T:L.dets)if(abs(T/W-c/W)+abs(T%W-c%W)==1){vector<int> q;for(auto&x:s.o)if(x.first=='d')q.push_back(x.second);if(q.empty())break;S z=s;z.hero=c;for(auto&x:z.o)if(x.first=='d')x.first='0';if(!z.blast(q)&&z.freed>s.freed){z.resolve();if(add(z,path(c)+"!"))return R;}}
   if(s.sticks&&s.at(c)<0&&S::arrow(s.t[c])<0&&s.t[c]!='u'){bool in=false;for(int d=0;d<4;d++){int n=c+DD[d];char k=s.t[n];int b=s.at(n);if(strchr("DGA#%",k)||(b>=0&&s.o[b].first!='L'))in=true;}
    if(in){int bx=-1;for(int e=0,bl=1e9;e<W*H;e++)if(P[e]!=-2&&hypot(e%W-c%W,e/W-c/W)>=2){int l=path(e).size();if(l<bl){bl=l;bx=e;}}
     if(bx>=0){S z=s;z.sticks--;z.hero=bx;if(!z.blast({c})){z.resolve();string a=path(c)+"c";S y=s;y.hero=c;vector<short> Q;flood(y,Q);string p;int e=bx;while(Q[e]>=0){p+=DC[Q[e]];e-=DD[Q[e]];}reverse(p.begin(),p.end());if(add(z,a+p+"*"))return R;}}}}
   for(int d=0;d<4;d++){int n=c+DD[d];if(n<0||n>=W*H)continue;int b=s.at(n);char k=s.t[n];if(!s.stand(n))continue;if(b<0&&!(k=='K'||k=='x'||S::arrow(k)>=0))continue;S z=s;z.hero=c;if(b>=0){if(!z.can(n+DD[d]))continue;z.o[b].second=n+DD[d];}z.go(n);z.resolve();if(add(z,path(c)+DC[d]))return R;}}
 }R.states=nd.size();return R;}
static int lines(const Lv&L,const string&p,int&pushes,set<int>*used=0){S s;s.t=L.t;s.o.assign(L.ob.begin(),L.ob.end());s.hero=L.hero;int l=0;pushes=0;int lo=-1,ld=-1;auto us=[&](int c){if(used)used->insert(c);};for(auto&q:s.o)us(q.second);us(s.hero);s.resolve();
 for(char c:p){const char*w=strchr(DC,c);if(c=='!'){vector<int>q;for(auto&x:s.o)if(x.first=='d'){q.push_back(x.second);x.first='0';}s.blast(q);s.resolve();continue;}if(c=='c'){s.dead=false;s.sticks--;s.freed=s.freed;s.t[0]=s.t[0];static int pl;pl=s.hero;s.freed|=0;s.dead=false;s.sticks=s.sticks;extern int PL;PL=pl;continue;}if(c=='*'){extern int PL;s.blast({PL});s.resolve();continue;}
  int d=w-DC,n=s.hero+DD[d];int b=s.at(n);if(b>=0){s.o[b].second=n+DD[d];us(n+DD[d]);pushes++;if(b!=lo||d!=ld)l++;lo=b;ld=d;}s.go(n);us(n);s.resolve();us(s.hero);for(auto&q:s.o)if(q.first!='0')us(q.second);}return l;}
int PL;
