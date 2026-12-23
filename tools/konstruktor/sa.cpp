#define LIB
#include "s.cpp"
int main(int ac,char**av){ string f=av[1];double secs=atof(av[2]);int seed=atoi(av[3]);int cap=atoi(av[4]);double dens=ac>5?atof(av[5]):0.22;string fill=ac>6?av[6]:"YYYS#";int target=ac>7?atoi(av[7]):999;
  mt19937 g(seed);auto rnd=[&](int n){return (int)(g()%n);};auto U=[&]{return g()/4294967296.0;};
  ifstream in(f);vector<string>m;string l;while(getline(in,l))if(!l.empty())m.push_back(l);int h=m.size(),w=m[0].size();
  vector<pair<int,int>> cells;for(int y=0;y<h;y++){if((int)m[y].size()!=w){printf("width %d %zu\n",y,m[y].size());return 1;}for(int x=0;x<w;x++)if(strchr(getenv("FIXQ")?".cdbxYIJ":getenv("FIXP")?".cdbxYQIJ":".cdbxYPQNKIJ",m[y][x])&&m[y][x]!=',')cells.push_back({x,y});}
  auto clean=[&](vector<string> a){for(auto&r:a)for(auto&c:r)if(c==',')c='.';return a;};
  int dyn=cap,last=0;auto eval=[&](const vector<string>&a,Res&r)->double{ auto b=clean(a);Lv L=parse(b);r=solve(L,dyn);if(r.ok)last=r.states;if(!r.ok){int no=0;for(auto p:cells)if(strchr("YS#",a[p.second][p.first]))no++;return r.over?-65+20.0*no/cells.size():-100+6*log10(r.states+1.0);}
    if(r.lines>target)return target-1.5*(r.lines-target);int no=0;for(auto p:cells)if(strchr("YS#",a[p.second][p.first]))no++;double dn=(double)no/cells.size();
    double sc=min(r.lines,target)+0.1*min(r.pushes,target*3)+4*((r.acts['r']>0)+(r.acts['c']>0)); sc-=60*fabs(dn-dens); 
    return sc;};
  auto need=[&](const vector<string>&a)->double{ double pen=0;auto b=clean(a);for(int y=0;y<h;y++)for(int x=0;x<w;x++)if(strchr("cdbxmZIJ",b[y][x])){auto d=b;d[y][x]=b[y][x]=='m'?'R':'.';Lv L=parse(d);auto r=solve(L,cap/2);if(r.ok)pen+=7;}
    int base=-1;for(int y=0;y<h;y++)for(int x=0;x<w;x++)if(b[y][x]=='g'||(b[y][x]=='W'&&getenv("NW"))){auto d=b;d[y][x]='/';if(base<0){Lv L0=parse(b);base=solve(L0,cap/2).lines;}Lv L=parse(d);auto r=solve(L,cap/2);if(r.ok&&r.lines>=base-1)pen+=b[y][x]=='W'?7:3;}return pen;};
  auto cur=m;
  for(auto p:cells)if(cur[p.second][p.first]=='.'&&U()<dens*0.6)cur[p.second][p.first]=fill[rnd(fill.size())];
  Res r;double cs=eval(cur,r);vector<string> bestm;Res bestr;if(ac>8){string pl=av[8];Lv L=parse(clean(m));set<int> used;int c=L.hero;used.insert(c);vector<Obj>o=L.o;for(char ch:pl){int d=string("UDLR").find(ch);if(d<0||d>3)continue;c+=DD[d];used.insert(c);for(auto&q:o)if(q.c==c&&q.t!='x'){q.c+=DD[d];used.insert(q.c);}}
   for(int k=0;cs<0&&k<400;k++){cur=m;double dd=0.88+0.12*U();for(auto p:cells)if(cur[p.second][p.first]=='.'&&!used.count(p.second*W+p.first)&&U()<dd)cur[p.second][p.first]=fill[rnd(fill.size())];cs=eval(cur,r);}}
  printf("start %.1f %d\n",cs,r.states);fflush(stdout);double best=-1e9;auto t0=chrono::steady_clock::now();int n=0;
  while(true){if(best<-1&&n%4000==3999){cur=m;for(auto p:cells)if(cur[p.second][p.first]=='.'&&U()<dens)cur[p.second][p.first]=fill[rnd(fill.size())];cs=eval(cur,r);}double el=chrono::duration<double>(chrono::steady_clock::now()-t0).count();if(el>secs)break;double T=3.0*(1-el/secs)+0.2;n++;
    auto a=cur;int k=1+rnd(3); if(n%400==0&&best>0){cur=bestm;cs=best;r=bestr;a=cur;}
    if(r.ok&&rnd(10)<6){ int c=parse(clean(cur)).hero;vector<int> us;Lv L=parse(clean(cur));auto o=L.o;for(char ch:r.plan){size_t d=string("UDLR").find(ch);if(d>3)continue;c+=DD[d];us.push_back(c);for(auto&q:o)if(q.c==c&&q.t!='x'&&q.t!='m'){q.c+=DD[d];us.push_back(q.c);}}
      int c1=us[rnd(us.size())];int yy=c1/W,xx=c1%W;bool f=false;for(auto&z:cells)if(z==make_pair(xx,yy))f=true;if(f&&a[yy][xx]=='.')a[yy][xx]=fill[rnd(fill.size())];k=rnd(3);}
for(int i=0;i<k;i++){auto p=cells[rnd(cells.size())];char&c=a[p.second][p.first];
      if(strchr("cdbxPQNKIJ",c)){auto q=(!getenv("FIXQ")&&rnd(2))?cells[rnd(cells.size())]:make_pair(p.first+rnd(3)-1,p.second+rnd(3)-1);bool okc=false;for(auto&z:cells)if(z==q)okc=true;if(okc&&!strchr("cdbxPQNKIJ",a[q.second][q.first])){char o=c;c='.';a[q.second][q.first]=o;}}
      else c=(c=='.')?fill[rnd(fill.size())]:(rnd(3)?'.':fill[rnd(fill.size())]);}
    dyn=r.ok?min(cap,(int)(r.states*2.2+4000)):cap;Res q;double s=eval(a,q);if(s>best&&s>0)s-=need(a);
    if(s>=cs||U()<exp((s-cs)/T)){cur=a;cs=s;r=q;if(s>best){best=s;bestm=a;bestr=q;printf("== %.1f n=%d el=%.0f lines=%d pushes=%d states=%d\n",s,n,el,q.lines,q.pushes,q.states);for(auto&x:clean(a))puts(x.c_str());puts(q.plan.c_str());fflush(stdout);}}
  }
  printf("evals %d\n",n);}
