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
void show(const M&m){string s[H];for(int y=0;y<H;y++)s[y]=string(m.t+y*W,W);for(int i=0;i<m.nc;i++)s[m.it[i]/W][m.it[i]%W]='c';for(int i=m.nc;i<m.nc+m.nd;i++)s[m.it[i]/W][m.it[i]%W]='d';for(int q:m.cg)s[q/W][q%W]='A';s[m.tnt/W][m.tnt%W]='T';if(m.t[m.h]!='.')fprintf(stderr,"герой на плите\n");s[m.h/W][m.h%W]='@';for(auto&l:s)puts(l.c_str());}
mt19937 g;int rn(int n){return g()%n;}
int main(int c0,char**v0){g.seed(atoi(v0[1]));int sec=atoi(v0[2]);size_t lim=atoi(v0[3]);M m{};string l;int y=0;vector<int> c,d;while(getline(cin,l)){for(int x=0;x<W;x++){char q=l[x];int i=y*W+x;m.t[i]=q;if(q=='c')c.push_back(i),m.t[i]='.';if(q=='d')d.push_back(i),m.t[i]='.';if(q=='@')m.h=i,m.t[i]='.';if(q=='T')m.tnt=i,m.t[i]='#';if(q=='A')m.cg.push_back(i),m.t[i]='#';}y++;}m.nc=c.size();m.nd=d.size();int k=0;for(int i:c)m.it[k++]=i;for(int i:d)m.it[k++]=i;
 auto t0=time(0);auto val=[&](const M&m){R r=solve(m,lim);if(!r.ok)return pair<double,R>{-1e9,r};int np=0;for(int i=0;i<N;i++)np+=!!pk(m.t[i]);return pair<double,R>{r.ev*6+r.lines*1.5-np*3+(r.used==m.nc+m.nd?10:-30)-max(0,r.push-80)*0.5,r};};
 auto cell=[&](int lo,int hi){for(;;){int x=1+rn(W-2),y=1+rn(H-2),r=ring(x,y),i=y*W+x;if(r<lo||r>hi||m.t[i]!='.')continue;bool b=i==m.h;for(int j=0;j<m.nc+m.nd;j++)b|=m.it[j]==i;if(!b)return i;}};
 if(val(m).first<-1e8){vector<int> w;for(int i=0;i<N;i++){int x=i%W,y=i/W;if(m.t[i]=='#'&&x&&y&&x<W-1&&y<H-1&&i!=m.tnt&&i!=m.cg[0]&&!(ring(x,y)%2))w.push_back(i);}M b=m;for(int k=1;k<9&&val(m).first<-1e8;k++)for(int q=0;q<25;q++){m=b;for(int j=0;j<k;j++)m.t[w[rn(w.size())]]='.';if(val(m).first>-1e8)break;}}
 auto e=val(m);double bs=-1e9,T=5;long it=0;M best=m;
 while(time(0)-t0<sec){it++;M n=m;swap(m,n);int a=rn(12);vector<int> p,w;for(int i=0;i<N;i++){if(pk(m.t[i]))p.push_back(i);if(m.t[i]=='#'&&i%W&&i%W<W-1&&i>=W&&i<N-W&&i!=m.tnt&&i!=m.cg[0]&&!(ring(i%W,i/W)%2&&ring(i%W,i/W)>2))w.push_back(i);}
  if(a<1&&p.size()>4)m.t[p[rn(p.size())]]='.';else if(a<4){int i=p[rn(p.size())];char q=m.t[i];int r=ring(i%W,i/W);m.t[i]='.';if(rn(3))m.t[cell(max(0,r<=2?0:r-(rn(3)==0?2:0)),r<=2?2:min(10,r+(rn(3)==0?2:0)))]=q;else m.t[cell(0,8)]=q;}
  else if(a<6){int j=rn(m.nc+m.nd);m.it[j]=cell(0,2);if(rn(3)==0)m.h=cell(0,2);}else if(a<9)m.t[cell(0,10)]='#';else if(w.size())m.t[w[rn(w.size())]]='.';
  auto f=val(m);if(f.first>=e.first||exp((f.first-e.first)/T)>rn(10000)/10000.0)e=f;else swap(m,n);T=max(0.5,5*(1-double(time(0)-t0)/sec));
  if(e.first>bs){bs=e.first;best=m;R r=e.second;printf("счёт %.0f толчков %d линий %d переключений %d вещей %d состояний %d шаг %ld\n",bs,r.push,r.lines,r.ev,r.used,r.st,it);show(m);fflush(stdout);}}
 printf("всего шагов %ld\n",it);}
