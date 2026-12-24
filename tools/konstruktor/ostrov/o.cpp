#include <bits/stdc++.h>
#include <unistd.h>
#include <sys/wait.h>
using namespace std;
typedef unsigned char u8; typedef uint64_t u64; typedef short i16;
int W,H,N; int DD[4]; const char DC[]="UDLR";
struct Ob{char t;i16 c;char f;bool operator<(const Ob&o)const{return tie(t,c,f)<tie(o.t,o.c,o.f);}};
char T0[720]; int TT=-1,RELIC=-1,EXIT=-1; bool PAR=false,STICKB=false; vector<int> fr; map<int,vector<int>> gate; map<int,vector<int>> friendGates;
struct S{ char t[720]; vector<Ob> o; vector<i16> si; int hero=0; bool aw=false; int st=0; unsigned fd=0; bool rel=false,lost=false,ex=false;
  int at(int c)const{for(size_t i=0;i<o.size();i++)if(o[i].c==c)return i;return -1;}
  bool sg(int c)const{for(i16 x:si)if(x==c)return true;return false;}
  bool occ(int c)const{return at(c)>=0||sg(c)||hero==c;}
  bool pr(char p)const{for(auto&q:o)if(q.t=='c'&&t[q.c]==p)return true;return false;}
  bool walk(int c)const{char k=t[c];if(k=='U')return pr('P')||occ(c);if(k=='V')return pr('Q')||occ(c);return strchr(".PQX_B=^v<>",k)!=nullptr;}
  bool stand(int c)const{char k=t[c];return walk(c)||k=='K'||k=='u'||(k=='E'&&EXIT>=0);}
  static bool sink(char k){return k=='W'||k=='u'||k=='h';}
  bool can(char ty,int c)const{if(sg(c))return false;int j=at(c);if(j>=0)return o[j].t=='F'&&o[j].f==0&&strchr("cdbL",ty);return walk(c)||sink(t[c]);}
  void put(int i,int c){char ty=o[i].t;int j=at(c);if(j>=0&&o[j].t=='F'){o[j].f=ty;o.erase(o.begin()+i);return;}
    if(sink(t[c])){if(ty=='L'&&t[c]!='h')t[c]='B';o.erase(o.begin()+i);return;}o[i].c=c;}
  static int bd(char k){return k=='^'?0:k=='v'?1:k=='<'?2:k=='>'?3:-1;}
  void run(){for(int g=0;g<300;g++){bool mv=false;for(size_t i=0;i<o.size();i++){if(o[i].t=='q'||o[i].t=='F')continue;int d=bd(t[o[i].c]);if(d<0)continue;int n=o[i].c+DD[d];if(n==hero||!can(o[i].t,n))continue;put(i,n);mv=true;break;}
      int d=bd(t[hero]);if(d>=0){int n=hero+DD[d];int j=at(n);if(stand(n)&&!sg(n)){if(j<0){enter(n);mv=true;}else if(strchr("cdbL",o[j].t)&&bd(t[n])<0&&can(o[j].t,n+DD[d])){put(j,n+DD[d]);enter(n);mv=true;}}}
      if(!mv)break;}}
  void enter(int n){if(t[hero]=='K')t[hero]='k';hero=n;if(t[n]=='x'){t[n]='.';st++;}pickx();}
  vector<i16> xs;
  void pickx(){for(size_t i=0;i<xs.size();i++)if(xs[i]==hero){xs.erase(xs.begin()+i);st++;break;}if(hero==RELIC)rel=true;if(hero==EXIT)ex=true;}
  bool step(int d){int n=hero+DD[d];if(!stand(n)||sg(n))return false;int j=at(n);
    if(j>=0){if(!strchr("cdbL",o[j].t)||!can(o[j].t,n+DD[d]))return false;put(j,n+DD[d]);}
    enter(n);
    if(aw){vector<int> ps;for(size_t i=0;i<o.size();i++)if(o[i].t=='q')ps.push_back(o[i].c);
      auto fly=[&](vector<int> v){for(int p:v){int e=p-DD[d];if(hero==e||!walk(e))continue;if(sg(e))continue;int k=at(e);if(k>=0){int b=e-DD[d];if(!strchr("cdbL",o[k].t)||hero==b||!can(o[k].t,b))continue;put(k,b);}o[at(p)].c=e;}};
      if(ps.size()<2)fly(ps);else{vector<Ob> o0=o;char w0[720];memcpy(w0,t,sizeof t);sort(ps.begin(),ps.end());fly(ps);vector<Ob> o1=o;o=o0;memcpy(t,w0,sizeof t);reverse(ps.begin(),ps.end());fly(ps);vector<Ob> o2=o;sort(o1.begin(),o1.end());sort(o2.begin(),o2.end());bool same=o1.size()==o2.size();for(size_t i=0;same&&i<o1.size();i++)same=o1[i].t==o2[i].t&&o1[i].c==o2[i].c&&o1[i].f==o2[i].f;if(!same)lost=true;}}
    run();return true;}
  struct Bm{double tm;char t;i16 c;};vector<Bm> fz;
  void fell(int c,int d){int len=0;for(int i=1;i<=2;i++){int e=c+DD[d]*i;char k=t[e];bool wet=sink(k)||k=='K'||k=='k';if(occ(e)||!(wet||k=='.'||k=='_'))break;t[e]='=';len=i;}if(len)t[c]='=';}
  void go(){int g=0;while(!fz.empty()&&g++<99){size_t b=0;for(size_t i=1;i<fz.size();i++)if(fz[i].tm<fz[b].tm-1e-9)b=i;Bm B=fz[b];fz.erase(fz.begin()+b);vector<pair<int,int>> pl;vector<int> ce;
      if(B.t=='x'){auto it=find(si.begin(),si.end(),B.c);if(it==si.end())continue;si.erase(it);int hx=hero%W-B.c%W,hy=hero/W-B.c/W;if(hx*hx+hy*hy<4)lost=true;}
      else{int j=-1;for(size_t i=0;i<o.size();i++)if(o[i].c==B.c&&o[i].t==B.t)j=i;if(j<0)continue;o.erase(o.begin()+j);}
      if(B.t=='b'){for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++)ce.push_back(B.c+y*W+x);}else ce={B.c,B.c+1,B.c-1,B.c+W,B.c-W};
      for(int c:ce){if(c<0||c>=N)continue;char k=t[c];
        if(k=='%'||k=='#')t[c]='_';
        else if(k=='p'){for(int d=0;d<4;d++)if(B.c+DD[d]==c)pl.push_back({c,d});}
        else if(k=='G'||(k=='M'&&B.t=='b')){t[c]='X';for(int f:gate[c])fd|=1u<<f;}
        else if(k=='A'||k=='1'){for(size_t i=0;i<fr.size();i++)if(fr[i]==c){bool steel=false;for(int q:friendGates[i])if(T0[q]=='M')steel=true;if(!steel||B.t=='b'){fd|=1u<<i;t[c]='.';}}}
        int j=at(c);if(j>=0){char y=o[j].t;if(y=='c')o.erase(o.begin()+j);else if(y=='d'||y=='b'){double nt=B.tm+0.25;bool f=false;for(auto&z:fz)if(z.t==y&&z.c==c){f=true;if(z.tm>nt)z.tm=nt;}if(!f)fz.push_back({nt,y,(i16)c});}}
        else if(sg(c)){bool f=false;for(auto&z:fz)if(z.t=='x'&&z.c==c)f=true;if(!f)fz.push_back({B.tm+0.25,'x',(i16)c});}
        if(hero==c)lost=true;}
      for(auto&p:pl)if(t[p.first]=='p')fell(p.first,p.second);
      if(lost)return;}
    run();}
};
typedef string K;
int one(int ac,char**av,istream&cin);
int main(int ac,char**av){if(ac<3)return one(ac,av,std::cin);string l,cur;vector<string> v;while(getline(std::cin,l)){if(l=="--"){v.push_back(cur);cur="";}else cur+=l+"\n";}for(auto&m:v){fflush(stdout);pid_t p=fork();if(!p){istringstream in(m);one(ac,av,in);fflush(stdout);_exit(0);}int z;waitpid(p,&z,0);if(z)printf("FAIL\n\n");}return 0;}
int one(int ac,char**av,istream&cin){ size_t cap=ac>1?atol(av[1]):3000000;vector<string>m;string l;while(getline(cin,l))if(!l.empty())m.push_back("/"+l+"/");m.insert(m.begin(),string(m[0].size(),'/'));m.push_back(m[0]);H=m.size();W=m[0].size();N=W*H;DD[0]=-W;DD[1]=W;DD[2]=-1;DD[3]=1;
  S s;memset(s.t,'/',sizeof s.t);
  for(int y=0;y<H;y++)for(int x=0;x<W;x++){int c=y*W+x;char k=m[y][x],t=k;if(k=='@'){s.hero=c;t='.';}else if(strchr("cdbLqF",k)){s.o.push_back({k,(i16)c,0});t='.';if(k=='q')PAR=true;}else if(k=='x'){s.xs.push_back(c);t='.';}else if(k=='T')TT=c;else if(k=='R'){RELIC=c;t='.';}else if(k=='E')EXIT=c;else if(k=='A'||(k>='1'&&k<='9')){fr.push_back(c);t=k=='A'?k:'1';}else if(strchr("fY*H",k))t='/';else if(k=='$'||k=='o'||k==',')t='.';s.t[c]=t;}
  memcpy(T0,s.t,sizeof T0);
  for(size_t i=0;i<fr.size();i++){int c=fr[i];if(s.t[c]!='1')continue;set<int>z{c};vector<int>q{c};for(size_t k=0;k<q.size();k++)for(int d=0;d<4;d++){int n=q[k]+DD[d];if(s.t[n]=='1'&&z.insert(n).second)q.push_back(n);if(s.t[n]=='G'||s.t[n]=='M'){gate[n].push_back(i);friendGates[i].push_back(n);}}}
  unsigned all=(1u<<fr.size())-1;bool bonus=RELIC>=0;
  auto pack=[&](const S&a){K k;auto p2=[&](int v){k+=(char)(v&255);k+=(char)(v>>8);};p2(a.hero);k+=(char)(a.aw|a.rel<<1|a.st<<2);k+=(char)a.fd;k+=(char)a.o.size();vector<Ob> o=a.o;sort(o.begin(),o.end());for(auto&q:o){k+=q.t;p2(q.c);if(q.t=='F')k+=q.f;}k+=(char)a.si.size();for(i16 x:a.si)p2(x);k+=(char)a.xs.size();for(i16 x:a.xs)p2(x);for(int i=0;i<N;i++)if(a.t[i]!=T0[i]){p2(i);k+=a.t[i];}return k;};
  auto unpack=[&](const K&k){S a;memcpy(a.t,T0,sizeof T0);size_t i=0;auto g2=[&](){int v=(u8)k[i]|((u8)k[i+1]<<8);i+=2;return v;};a.hero=g2();int f=(u8)k[i++];a.aw=f&1;a.rel=f>>1&1;a.st=f>>2;a.fd=(u8)k[i++];int n=(u8)k[i++];while(n--){Ob q;q.t=k[i++];q.c=g2();q.f=q.t=='F'?k[i++]:0;a.o.push_back(q);}n=(u8)k[i++];while(n--)a.si.push_back(g2());n=(u8)k[i++];while(n--)a.xs.push_back(g2());while(i<k.size()){int c=g2();a.t[c]=k[i++];}return a;};
  vector<K> Q;vector<int> par;vector<string> act;unordered_set<u64> seen;vector<int> prev(N),q;vector<u8> vis(N);
  auto hh=[&](const K&k){u64 h=1469598103934665603ULL;for(u8 c:k){h^=c;h*=1099511628211ULL;}h^=h>>32;h*=0x9e3779b97f4a7c15ULL;return h^(h>>29);};
  auto reach=[&](S&a){fill(vis.begin(),vis.end(),0);q.assign(1,a.hero);vis[a.hero]=1;prev[a.hero]=-1;if(a.aw||a.t[a.hero]=='K')return;
    bool u=a.pr('P'),v=a.pr('Q');u8 bl[720]={};for(auto&o:a.o)bl[o.c]=1;for(i16 x:a.si)bl[x]=1;
    for(size_t i=0;i<q.size();i++){int c=q[i];for(int d=0;d<4;d++){int n=c+DD[d];if(vis[n]||bl[n])continue;char k=a.t[n];bool ok=k=='U'?u:k=='V'?v:(strchr(".PQX_B=u",k)!=nullptr);if(!ok)continue;vis[n]=1;prev[n]=c*4+d;q.push_back(n);}}};
  auto pth=[&](int c){string p;while(prev[c]>=0){p+=DC[prev[c]&3];c=prev[c]>>2;}reverse(p.begin(),p.end());return p;};
  int win=-1;
  function<void(S&,int,const string&)> add=[&](S&a,int pa,const string&ac){ if(a.lost||win>=0)return;string e=ac;
    if(!a.aw&&a.t[a.hero]!='K'){auto sv=prev;auto sq=q;auto svv=vis;
      if(a.st<9){bool again=true;while(again){again=false;reach(a);for(size_t i=0;i<a.xs.size();i++)if(vis[a.xs[i]]){e+=pth(a.xs[i]);a.hero=a.xs[i];a.xs.erase(a.xs.begin()+i);a.st++;again=true;break;}
        if(!again&&RELIC>=0&&!a.rel&&vis[RELIC]){e+=pth(RELIC);a.hero=RELIC;a.rel=true;again=true;}}
      if(bonus&&a.rel)for(int d=0;d<4;d++){int c=EXIT+DD[d];if(c>=0&&c<N&&vis[c]){e+=pth(c)+DC[d^1];a.ex=true;break;}}
      char hk=a.t[a.hero];bool door=(hk=='U'&&!a.pr('P'))||(hk=='V'&&!a.pr('Q'));S b=a;if(!door)b.hero=*min_element(q.begin(),q.end());
      u64 z=hh(pack(b));prev=sv;q=sq;vis=svv;if(!seen.insert(z).second&&!(bonus?a.ex&&a.rel:a.fd==all))return;}}
    else if(!seen.insert(hh(pack(a))).second)return;
    Q.push_back(pack(a));par.push_back(pa);act.push_back(e);if(bonus?(a.rel&&a.ex):(a.fd==all))win=Q.size()-1;};
  add(s,-1,"");size_t i=0;
  for(;i<Q.size()&&win<0;i++){ if(Q.size()>cap)break;S a=unpack(Q[i]);reach(a);vector<int> R=q;auto pv=prev;
    auto P=[&](int c){string p;while(pv[c]>=0){p+=DC[pv[c]&3];c=pv[c]>>2;}reverse(p.begin(),p.end());return p;};
    bool single=a.aw||a.t[a.hero]=='K';
    for(int c:R){ if(win>=0)break;
      for(int d=0;d<4;d++){int n=c+DD[d];int j=a.at(n);char k=a.t[n];if(!single&&j<0&&k!='K'&&S::bd(k)<0&&n!=EXIT)continue;if(n==EXIT&&!a.rel)continue;S b=a;b.hero=c;if(b.step(d))add(b,i,P(c)+DC[d]);}
      bool full=false;
      for(int d=0;d<4;d++){int n=c+DD[d];int j=a.at(n);if(j<0||a.o[j].t!='F'||!a.o[j].f)continue;full=true;int m1=n+DD[d],g=m1+DD[d];if(a.at(m1)>=0||a.sg(m1))continue;char k=a.t[m1];if(!(a.walk(m1)||S::sink(k)||k=='K'||k=='k'))continue;if(m1==c||g==c||!a.can(a.o[j].f,g))continue;
        S b=a;b.hero=c;char ty=b.o[j].f;b.o[j].f=0;b.o.push_back({ty,(i16)n,0});b.put(b.o.size()-1,g);b.run();add(b,i,P(c)+"f");}
      if(PAR&&!full){S b=a;b.hero=c;b.aw=!a.aw;add(b,i,P(c)+"q");}
      if(TT>=0){bool nr=false;for(int d=0;d<4;d++)if(c+DD[d]==TT)nr=true;if(nr){S b=a;b.hero=c;for(auto&o:b.o)if(o.t=='d')b.fz.push_back({0.45,'d',o.c});if(!b.fz.empty()){S b2=b;reverse(b2.fz.begin(),b2.fz.end());b.go();b2.go();if(b.lost==b2.lost&&pack(b)==pack(b2))add(b,i,P(c)+"!~60");}}}
      if(a.st>0&&a.walk(c)&&a.at(c)<0&&!a.sg(c)&&S::bd(a.t[c])<0){bool nx=false,use=a.t[c]=='U'||a.t[c]=='V';for(int d=0;d<4;d++){int n=c+DD[d];if(a.sg(n))nx=true;if(strchr("%#pGA1",a.t[n]))use=true;int j=a.at(n);if(j>=0&&strchr("cdb",a.o[j].t))use=true;}
        if(use&&!nx){S b=a;b.hero=c;b.st--;b.si.push_back(c);add(b,i,P(c)+"c");}}
      if(!a.st)for(size_t z=0;z<a.si.size();z++){int x=a.si[z];bool nr=x==c;for(int d=0;d<4;d++)if(c+DD[d]==x)nr=true;if(nr){S b=a;b.hero=c;b.st++;b.si.erase(b.si.begin()+z);add(b,i,P(c)+"c");}}
      if(!a.si.empty()){int x=a.si.back();int hx=c%W-x%W,hy=c/W-x/W;bool nt=true;for(int d=0;d<4;d++)if(c+DD[d]==TT)nt=false;if(hx*hx+hy*hy>=4&&nt){S b=a;b.hero=c;b.fz.push_back({0.55,'x',(i16)x});b.go();if(!b.lost)add(b,i,P(c)+"*~80");}}
    }}
  if(win>=0){vector<string> v;int c=win;while(c>=0){v.push_back(act[c]);c=par[c];}reverse(v.begin(),v.end());string p;int n=0,ln=0;char la=0;for(auto&x:v){p+=x;string y=regex_replace(x,regex("~\\d+"),"");if(y.empty())continue;n++;if(!(y.size()==1&&y[0]==la&&strchr("UDLR",la)))ln++;la=y.back();}
    printf("OK states=%zu acts=%d lines=%d len=%zu\n%s\n",Q.size(),n,ln,p.size(),p.c_str());}
  else printf("%s states=%zu\n\n",i<Q.size()?"OVER":"NONE",Q.size());return 0;}
