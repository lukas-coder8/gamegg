#include <bits/stdc++.h>
using namespace std;typedef unsigned long long u64;typedef unsigned char u8;
int W,H,N;vector<string>g;vector<int>lamps;int DD[4];const char DC[5]="URDL";
struct S{short o[6];char t[6];u8 n;short br[4];u8 nb,tm,pw;short hero;int par;char a;};
int door=-1,sw=-1,tnt=-1;vector<int>cages;
bool isw(char c){return c=='W'||c=='h';}
struct R{int ok;long st;string pl;int maxw;};
R solve(const vector<string>&m,size_t cap){g=m;H=g.size();W=g[0].size();N=W*H;DD[0]=-W;DD[1]=1;DD[2]=W;DD[3]=-1;lamps.clear();cages.clear();door=sw=tnt=-1;S s;memset(&s,0,sizeof s);s.par=-1;for(int i=0;i<N;i++){char&c=g[i/W][i%W];if(c=='Z')lamps.push_back(i);if(c=='@'){s.hero=i;c='.';}if(c=='d'||c=='L'){s.o[s.n]=i;s.t[s.n++]=c;c='.';}if(c=='D')door=i;if(c=='s')sw=i;if(c=='T')tnt=i;if(c=='A')cages.push_back(i);}
 static char cl[900];auto view=[&](const S&s){for(int i=0;i<N;i++)cl[i]=g[i/W][i%W];for(int i=0;i<s.nb;i++)cl[s.br[i]]='.';if(door>=0)cl[door]=s.pw?'.':'#';for(int i=0;i<s.n;i++)cl[s.o[i]]=s.t[i];};
 auto lit=[&](const S&s,int h){static const int LD[4]={2,3,0,1};int d=DD[LD[s.tm&3]];int p=h;while(true){p-=d;char c=cl[p];if(c=='Z')return true;if(c=='.'||c=='d'||isw(c))continue;return false;}};
 vector<S>Q;unordered_set<u64>seen;seen.reserve(cap);auto key=[&](S&s){for(int i=0;i<s.n;i++)for(int j=i+1;j<s.n;j++)if(make_pair(s.t[i],s.o[i])>make_pair(s.t[j],s.o[j])){swap(s.t[i],s.t[j]);swap(s.o[i],s.o[j]);}sort(s.br,s.br+s.nb);u64 h=1469598103934665603ULL;auto mx=[&](u64 v){h^=v+0x9e3779b97f4a7c15ULL+(h<<6)+(h>>2);h*=1099511628211ULL;};for(int i=0;i<s.n;i++)mx(s.t[i]*1000+s.o[i]);for(int i=0;i<s.nb;i++)mx(s.br[i]+7777);mx(s.hero);mx(s.tm*2+s.pw);return h;};
 view(s);if(lit(s,s.hero))return{0,0,"",0};int need=0;for(int i=0;i<s.n;i++)if(s.t[i]=='d')need++;if(need<(int)cages.size())return{0,0,"",0};seen.insert(key(s));Q.push_back(s);
 for(size_t i=0;i<Q.size();i++){if(Q.size()>cap)return{0,-1,"",0};S c=Q[i];view(c);
  bool nt=false,ns=false;for(int d=0;d<4;d++){char k=cl[c.hero+DD[d]];if(k=='T')nt=true;if(k=='s')ns=true;}
  if(nt){bool all=true;for(int a:cages){bool f=false;for(int d=0;d<4;d++)if(cl[a+DD[d]]=='d')f=true;if(!f)all=false;}if(all){S e=c;e.tm=(e.tm+1)&3;if(lit(e,e.hero))all=false;}if(all){string p="!";int k=i;while(Q[k].par>=0){p+=Q[k].a;k=Q[k].par;}reverse(p.begin(),p.end());return{1,(long)Q.size(),p,0};}}
  if(ns){S n=c;n.pw^=1;n.tm=(n.tm+1)&3;n.par=i;n.a='r';if(!(door>=0&&n.hero==door)){view(n);if(!lit(n,n.hero)&&seen.insert(key(n)).second)Q.push_back(n);view(c);}}
  for(int d=0;d<4;d++){int t=c.hero+DD[d];char k=cl[t];S n=c;if(k=='d'||k=='L'){int r=t+DD[d];char q=cl[r];if(q!='.'&&!isw(q))continue;if(q=='h'||(isw(q)&&k=='d'))continue;int z=-1;for(int j=0;j<n.n;j++)if(n.o[j]==t)z=j;if(q=='W'){if(n.nb>=4)continue;n.br[n.nb++]=r;n.n--;n.o[z]=n.o[n.n];n.t[z]=n.t[n.n];n.o[n.n]=0;n.t[n.n]=0;}else n.o[z]=r;}else if(k!='.')continue;
   n.hero=t;n.tm=(n.tm+1)&3;n.par=i;n.a=DC[d];view(n);bool l=lit(n,t);if(!l&&seen.insert(key(n)).second)Q.push_back(n);view(c);}}
 return{0,(long)Q.size(),"",0};}
int main(int argc,char**argv){string mode=argv[1];if(mode=="map"){vector<string>m;string r;while(cin>>r)m.push_back(r);R x=solve(m,atol(argv[2]));printf("%d %ld %s\n",x.ok,x.st,x.pl.c_str());return 0;}
 double sec=atof(argv[2]);mt19937 r(atoi(argv[3]));int best=0;auto t0=chrono::steady_clock::now();long n=0,ok=0;const int w=19,h=13;
 while(chrono::duration<double>(chrono::steady_clock::now()-t0).count()<sec){auto K=[&](int k){return (int)(r()%k);};vector<string>m(h,string(w,'#'));for(int y=1;y<h-1;y++)for(int x=1;x<w-1;x++)m[y][x]='.';for(int y=3;y<h-3;y+=2)for(int x=3;x<w-3;x+=2)m[y][x]='#';
  auto put=[&](char c,int x0,int x1,int y0,int y1){for(int q=0;q<200;q++){int x=x0+K(x1-x0+1),y=y0+K(y1-y0+1);if(m[y][x]=='.'){m[y][x]=c;return make_pair(x,y);}}return make_pair(-1,-1);};
  int rv=10;for(int y=1;y<h-1;y++)m[y][rv]='W';auto nd=[&](char c,int x0,int x1){for(int q=0;q<99;q++){int x=x0+2*K((x1-x0)/2+1),y=2+2*K((h-3)/2);if(m[y][x]=='.'){m[y][x]=c;return;}}};
  for(int y=2;y<h-1;y+=2){int q=K(8);if(q)m[y][q&1?0:w-1]='Z';}for(int x=2;x<w-1;x+=2)if(x!=rv){int q=K(8);if(q)m[q&1?0:h-1][x]='Z';}int lc=0;for(auto&q:m)for(char c:q)lc+=c=='Z';
  m[1][1]='@';put('T',1,2,2,h-2);put('s',1,1,3,h-2);nd('d',4,8);nd('d',4,8);nd('L',4,8);for(int q=0;q<2+K(3);q++)nd('h',4,8);for(int q=0;q<1+K(3);q++)nd('h',12,14);for(int q=0;q<K(3);q++){int y=2+2*K((h-3)/2);m[y][rv]='h';}
  for(int q=0;q<2;q++){int y=2+K(h-4);if(K(2))m[y][w-2]='A';else m[K(2)?1:h-2][11+K(6)]='A';}int ac=0;for(auto&q:m)for(char c:q)ac+=c=='A';if(ac<2)continue;
  n++;R x=solve(m,16000000);if(!x.ok)continue;ok++;int rr=0,ch=0;for(size_t i=0;i<x.pl.size();i++){if(x.pl[i]=='r')rr++;if(i&&x.pl[i]!=x.pl[i-1])ch++;}int v=rr*12+ch-max(0,(int)x.pl.size()-190)/2;if(x.pl.size()<100||v<=best)continue;best=v;printf("== %d рубильник %d ходов %d сост %ld %s\n",v,rr,(int)x.pl.size(),x.st,x.pl.c_str());for(auto&q:m)puts(q.c_str());fflush(stdout);}
 printf("## %ld %ld\n",n,ok);}
