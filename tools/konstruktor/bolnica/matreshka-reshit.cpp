#include <bits/stdc++.h>
using namespace std;
const int W=23,H=23,N=W*H;const int DD[4]={-W,W,-1,1};
typedef array<short,6> It;
struct M{char t[N];int nc,nd;It it;int h,tnt;vector<int> cg;};
int ring(int x,int y){int a=abs(x-11),b=abs(y-11);return max(a,b);}
struct R{bool ok;int st,push,ev,lines,back,used;vector<pair<int,int>> path;string s;};
static inline int kind(char c){return c=='C'?1:c=='('?2:c=='['?4:0;}
static inline int pk(char c){return c=='p'?1:c==')'?2:c==']'?4:0;}
int off(const M&m,const It&a){int o=0;for(int i=0;i<m.nc;i++)o|=pk(m.t[a[i]]);return o;}
static bool wk(char c,int o){if(c=='#')return false;int k=kind(c);return !k||(k&o);}
struct Reg{bitset<N> b;int mn;};
void region(const M&m,const It&a,int h,int o,Reg&r){static int q[N];r.b.reset();r.mn=h;int n=0;bitset<N> oc;for(int i=0;i<m.nc+m.nd;i++)oc[a[i]]=1;q[n++]=h;r.b[h]=1;for(int i=0;i<n;i++)for(int d:DD){int c=q[i]+d;if(r.b[c]||oc[c]||!wk(m.t[c],o))continue;r.b[c]=1;q[n++]=c;if(c<r.mn)r.mn=c;}}
R solve(const M&m,size_t lim){R z{};struct Nd{It a;short h;int p;signed char i,d;};vector<Nd> v;unordered_set<unsigned long long> seen;auto key=[&](It a,int mn){sort(a.begin(),a.begin()+m.nc);sort(a.begin()+m.nc,a.begin()+m.nc+m.nd);unsigned long long k=mn;for(int i=0;i<m.nc+m.nd;i++)k=k*627+a[i];return k*0x9E3779B97F4A7C15ull^(k>>29);};
 Reg r;region(m,m.it,m.h,off(m,m.it),r);v.push_back({m.it,(short)m.h,-1,0,0});seen.insert(key(m.it,r.mn));
 for(size_t f=0;f<v.size();f++){Nd c=v[f];{int q=0;for(int i=m.nc;i<m.nc+m.nd;i++)q+=5*ring(c.a[i]%W,c.a[i]/W);for(int i=0;i<m.nc;i++)q+=ring(c.a[i]%W,c.a[i]/W);z.back=max(z.back,q);}int o=off(m,c.a);region(m,c.a,c.h,o,r);
  bool g=true;for(int q:m.cg){bool e=false;for(int d:DD)for(int i=m.nc;i<m.nc+m.nd;i++)if(c.a[i]==q+d)e=true;if(!e)g=false;}
  if(g){bool e=false;for(int d:DD)if(r.b[m.tnt+d])e=true;if(e){z.ok=true;z.back=0;z.st=v.size();vector<int> p;for(int i=f;i>0;i=v[i].p)p.push_back(i);reverse(p.begin(),p.end());z.push=p.size();int pi=-1,pd=-1,po=off(m,m.it);set<int> u;int deep=0;for(int i:p){auto&n=v[i];if(n.i!=pi||n.d!=pd)z.lines++;pi=n.i;pd=n.d;u.insert(n.i);int oo=off(m,n.a);if(oo!=po)z.ev++;po=oo;int g2=ring(n.h%W,n.h/W);if(g2<deep-1){z.back++;deep=g2;}deep=max(deep,g2);z.path.push_back({v[n.p].a[n.i],n.d});}z.used=u.size();return z;}}
  if(v.size()>lim){z.st=v.size();return z;}
  for(int i=0;i<m.nc+m.nd;i++)for(int d=0;d<4;d++){int a=c.a[i],to=a+DD[d];if(!r.b[a-DD[d]])continue;if(!wk(m.t[to],o)||!wk(m.t[a],o))continue;bool oc=false;for(int j=0;j<m.nc+m.nd;j++)if(c.a[j]==to)oc=true;if(oc)continue;Nd n=c;n.a[i]=to;n.h=a;n.p=f;n.i=i;n.d=d;int o2=off(m,n.a);int k=kind(m.t[a]);if(k&&!(k&o2))continue;Reg r2;region(m,n.a,a,o2,r2);if(seen.insert(key(n.a,r2.mn)).second)v.push_back(n);}}
 z.st=v.size();return z;}
void show(const M&m){string s[H];for(int y=0;y<H;y++)s[y]=string(m.t+y*W,W);for(int i=0;i<m.nc;i++)s[m.it[i]/W][m.it[i]%W]='c';for(int i=m.nc;i<m.nc+m.nd;i++)s[m.it[i]/W][m.it[i]%W]='d';for(int q:m.cg)s[q/W][q%W]='A';s[m.tnt/W][m.tnt%W]='T';s[m.h/W][m.h%W]='@';for(auto&l:s)puts(l.c_str());}
mt19937 g;int rn(int n){return g()%n;}
int main(){M m{};string l;int y=0;vector<int> c,d;while(getline(cin,l)){for(int x=0;x<W;x++){char q=l[x];int i=y*W+x;m.t[i]=q;if(q=='c')c.push_back(i),m.t[i]='.';if(q=='d')d.push_back(i),m.t[i]='.';if(q=='@')m.h=i,m.t[i]='.';if(q=='T')m.tnt=i,m.t[i]='#';if(q=='A')m.cg.push_back(i),m.t[i]='#';}y++;}m.nc=c.size();m.nd=d.size();int k=0;for(int i:c)m.it[k++]=i;for(int i:d)m.it[k++]=i;R r=solve(m,4000000);printf("%d состояний %d толчков %d линий %d перекл %d глубина %d\n",r.ok,r.st,r.push,r.lines,r.ev,r.back);for(auto&p:r.path)printf("%d,%d%c ",p.first%W,p.first/W,"UDLR"[p.second]);puts("");}
