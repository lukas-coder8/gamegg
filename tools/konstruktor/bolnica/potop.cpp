#include <bits/stdc++.h>
using namespace std; typedef unsigned long long u;
const int W=27,H=19;string g[H];int D4[4]={-W,W,-1,1};
struct S{int h,f,d,c[3],dam,st,ent,bomb,x;};// st sticks taken bits, ent: A,B,C,Dvis
int T,mouth[3]={3*W+9,3*W+17,13*W+9},by[3]={3*W+10,3*W+16,13*W+10},home[3];int X0=-1;
bool open_(const S&s,int p){int x=p%W,y=p/W;char c=g[y][x];for(int k=0;k<3;k++)if(p==mouth[k])return s.dam>>k&1;
 if(x<9||x>17){int k=x<9?(y<9?0:2):(y<9?1:3);if(k==3)return false;return (s.dam>>k&1)&&(y==3||y==13)&&c!='G'&&c!='H'&&c!='f'&&c!='1'&&c!='2'&&c!='3';}
 return c!='H'&&c!='Y'&&c!='D';}
bool occ(const S&s,int p){return p==s.f||p==s.d||p==T||p==s.bomb||p==s.c[0]||p==s.c[1]||p==s.c[2];}
void cats(S&s){for(int it=0;it<20;it++){bool m=false;for(int k=0;k<3;k++){int bn=99,bd=0;for(int e=0;e<4;e++){int n=0,p=s.c[k]+D4[e];while(open_(s,p)&&!occ(s,p)&&p!=s.h){n++;p+=D4[e];}if(p==s.f&&n<bn)bn=n,bd=e;}if(bn&&bn<99){s.c[k]+=D4[bd]*bn;m=true;}}if(!m)break;}}
u enc(const S&s){u k=s.h;auto a=[&](int v,int b){k=k<<b|v;};a(s.f,10);a(s.d<0?1023:s.d,10);for(int i=0;i<3;i++){int c=s.c[i];a(c,9);}a(s.dam,3);k=k*8+0;u z=k*0x9E3779B97F4A7C15ull;z^=(u)(s.st|s.ent<<3|(s.bomb<0?0:1+(s.bomb==by[1])+2*(s.bomb==by[2]))<<7|s.x<<10)*0xC2B2AE3D27D4EB4Full;z^=z>>29;z*=0xBF58476D1CE4E5B9ull;return z^z>>32;}
int main(int ac,char**av){for(auto&r:g)cin>>r;long cap=ac>1?atol(av[1]):20000000;int ban=ac>2?atoi(av[2]):0;S a;memset(&a,0,sizeof a);a.d=-1;a.bomb=-1;int k=0;
 for(int y=0;y<H;y++)for(int x=0;x<W;x++){int p=y*W+x;char c=g[y][x];if(c=='@')a.h=p;if(c=='T')T=p;if(c=='q')a.f=p;if(c=='d'&&x>9&&x<17)a.d=p;if(c=='x'&&x>9&&x<17)X0=p;}
 a.c[0]=3*W+3;a.c[1]=3*W+23;a.c[2]=13*W+3;a.x=0;for(int i=0;i<3;i++)home[i]=a.c[i];cats(a);
 vector<S>q{a};vector<pair<int,char>>par{{-1,0}};unordered_set<u>seen{enc(a)};int end=-1;long ndead=0;
 auto have=[&](const S&s){return (s.st&1)+(s.st>>1&1)+(s.st>>2&1)-__builtin_popcount(s.dam)-(s.bomb>=0);};
 for(size_t i=0;i<q.size()&&end<0&&(long)q.size()<cap;i++){S s=q[i];
  auto add=[&](S t,char c){if(t.h==X0)t.st|=1;if(t.h==17*W+16||t.h==17*W+17)t.ent|=8,t.st|=4;for(int k=0;k<3;k++)if(t.h==mouth[k]){int c0=t.c[k];int cx=c0%W;if(cx>9&&cx<17){t.ent|=1<<k;if(k==0)t.st|=2;}}
   if(seen.insert(enc(t)).second){q.push_back(t);par.push_back({(int)i,c});if(end<0&&t.ent==15&&t.x){int e=0;for(int e2=0;e2<4;e2++)if(t.h+D4[e2]==T)e=1;if(e)end=q.size()-1;}}};
  for(int e=0;e<4;e++){int p=s.h+D4[e];S t=s;if(!open_(s,p)){continue;}int x=p%W;if(x<9||x>17)continue;if(p==T||p==s.bomb||p==s.c[0]||p==s.c[1]||p==s.c[2])continue;int b=p+D4[e];
   if(p==s.f){if(!open_(s,b)||occ(s,b)||b%W<10||b%W>16)continue;t.f=b;}
   if(p==s.d){if(b==14*W+17&&e==3){if(!(s.ent&8))continue;t.d=-1;t.x=1;}else{if(!open_(s,b)||occ(s,b)||b%W<10||b%W>16)continue;t.d=b;}}
   t.h=p;cats(t);add(t,"UDLR"[e]);}
  if(s.bomb<0&&have(s)>0)for(int k=0;k<3;k++)if(s.h==by[k]&&!(s.dam>>k&1)){S t=s;t.bomb=s.h;add(t,'c');}
  if(s.bomb>=0){int dx=s.h%W-s.bomb%W,dy=s.h/W-s.bomb/W;if(dx*dx+dy*dy>=4){int k=s.bomb==by[0]?0:s.bomb==by[1]?1:2;S t=s;bool bad=false;for(int e=-1;e<4;e++){int p=s.bomb+(e<0?0:D4[e]);if(p==t.f||p==t.d||p==t.c[0]||p==t.c[1]||p==t.c[2])bad=true;}if(!bad){t.bomb=-1;t.dam|=1<<k;cats(t);add(t,'*');}}}
 }
 if(end<0){printf("НЕТ n=%zu\n",q.size());int best=0;map<int,int>m;for(auto&s:q)m[s.dam<<5|s.ent<<1|s.x]++;for(auto&z:m)printf("dam%d ent%d x%d:%d  ",z.first>>5,z.first>>1&15,z.first&1,z.second);puts("");return 0;}
 string r;for(int j=end;j>0;j=par[j].first)r+=par[j].second;reverse(r.begin(),r.end());printf("OK %zu n=%zu\n%s\n",r.size(),q.size(),r.c_str());}
