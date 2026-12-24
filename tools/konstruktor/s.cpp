#include <bits/stdc++.h>
using namespace std;
typedef unsigned char u8; typedef uint64_t u64;
int W,H; const int DX[4]={0,0,-1,1},DY[4]={-1,1,0,0}; const char DC[]="UDLR"; int DD[4];
struct Obj{ char t; short c; u8 hits; u8 ride; bool operator<(const Obj&o)const{return tie(t,c,hits,ride)<tie(o.t,o.c,o.hits,o.ride);} };
struct St{ short hero; u8 sticks; vector<Obj> o; vector<pair<short,char>> chg; vector<short> singles; u8 left; bool sand; u8 tm=0; u8 pw=0; };
struct Lv{ vector<char> t; vector<u8> railed; vector<Obj> o; int hero; int T; int nf; map<int,vector<int>> gate; vector<int> friends; vector<pair<int,int>> spots; vector<int> eyes; int TT=1; bool two=false; set<int> ns; u8 sw=0,pw0=0; bool belts=false; };
static bool R(char c){return c=='R';}
Lv parse(const vector<string>&m){
  H=m.size();W=m[0].size();DD[0]=-W;DD[1]=W;DD[2]=-1;DD[3]=1;
  Lv L;L.t.assign(W*H,'.');L.railed.assign(W*H,0);L.T=-1;L.hero=-1;L.nf=0;
  auto at=[&](int x,int y){return x<0||y<0||x>=W||y>=H?'/':m[y][x];};
  auto ru=[&](int x,int y){ string on="cdb%#Z"; if(on.find(at(x,y))==string::npos)return false;
    auto end=[&](int dx,int dy){int a=x+dx,b=y+dy;while(on.find(at(a,b))!=string::npos){a+=dx;b+=dy;}return at(a,b)=='R'||at(a,b)=='m';};
    return (end(-1,0)&&end(1,0))||(end(0,-1)&&end(0,1));};
  for(int y=0;y<H;y++)for(int x=0;x<W;x++){int c=y*W+x;char ch=m[y][x];char t=ch;
    if(ch=='@'){L.hero=c;t='.';}
    else if(strchr("^v<>",ch)){L.spots.push_back({c,ch=='^'?0:ch=='v'?1:ch=='<'?2:3});t='/';}
    else if(ch=='W'){L.spots.push_back({c,4});L.TT=4;t='/';}
    else if(ch=='&'){L.eyes.push_back(c);}
    else if(strchr("cdbZxIJ",ch)){L.o.push_back({ch,(short)c,0,0});t='.';if(ch!='x'&&ru(x,y))t='R';}
    else if(ch=='m'){L.o.push_back({'m',(short)c,0,0});t='R';}
    else if(ch=='T'){L.T=c;}
    else if(ch=='A'){L.friends.push_back(c);}
    else if(ch>='1'&&ch<='9'){L.friends.push_back(c);t='1';}
    else if(strchr("/HY*fysE",ch))t='/';
    if((ch=='%'||ch=='#')&&ru(x,y))L.railed[c]=1;
    if(ch=='a'){t='h';L.pw0|=1;}if(ch=='p'){t='i';L.pw0|=2;}if(ch==';'){t='z';L.pw0|=4;}if(t=='z')L.sw|=4;if(strchr("rlut",ch))L.belts=true;if(t=='h')L.sw|=1;if(t=='i')L.sw|=2;
    if(ch=='j')L.ns.insert(c);
    if(ch=='j'||ch=='$'||ch=='o'||ch=='`'||ch==',')t='.';
    if(strchr("{}[]",ch))L.two=true;
    L.t[c]=t;}
  L.nf=L.friends.size();
  for(int i=0;i<L.nf;i++){int c=L.friends[i];if(L.t[c]!='1')continue;set<int>s{c};vector<int>q{c};
    for(size_t k=0;k<q.size();k++)for(int d=0;d<4;d++){int n=q[k]+DD[d];if(L.t[n]=='1'&&!s.count(n)){s.insert(n);q.push_back(n);}if(L.t[n]=='G'||L.t[n]=='M')L.gate[n].push_back(i);}}
  for(auto&g:L.gate){sort(g.second.begin(),g.second.end());g.second.erase(unique(g.second.begin(),g.second.end()),g.second.end());}
  return L;}
struct Sim{ const Lv&L; vector<char> t; vector<Obj> o; int hero; bool lost=false; unsigned freed; int sticks; vector<short> singles; int tm=0; int pw=0; mutable bool wake=false;vector<short> chg0;
  Sim(const Lv&l,const St&s):L(l),t(l.t),o(s.o),hero(s.hero),freed(s.left),sticks(s.sticks),singles(s.singles),tm(s.tm),pw(s.pw){for(auto&p:s.chg)t[p.first]=p.second;}
  int objAt(int c)const{for(size_t i=0;i<o.size();i++)if(o[i].c==c&&o[i].t!='x')return i;for(short s:singles)if(s==c)return 1000;return -1;}
  bool pressed(char p)const{for(auto&q:o)if((q.t=='c'||q.t=='Z')&&t[q.c]==p)return true;return false;}
  static int bd(char k){return k=='u'?0:k=='t'?1:k=='l'?2:k=='r'?3:-1;}
  bool belt(int c)const{return L.belts&&on(4)&&bd(t[c])>=0;}
  void run(){if(!L.belts||!on(4))return;for(int g=0;g<400;g++){bool mv=false;for(auto&q:o){if(q.t=='x')continue;int d=bd(t[q.c]);if(d<0)continue;int n=q.c+DD[d];if(n==hero||!canPush(q.t,n))continue;if(t[n]=='S')continue;q.c=n;mv=true;}if(!mv)break;}}
  bool on(int k)const{return !(L.sw&k)||(pw&k);}
  bool offN()const{return !on(1)||pressed('N');}
  bool offK()const{return !on(2)||pressed('K');}
  bool offT()const{return !on(4)||pressed('~');}
  bool occ(int c)const{return objAt(c)>=0||hero==c;}
  static int turn(char m,int d){return m=='I'?(d==3?0:d==0?3:d==2?1:2):(d==3?1:d==1?3:d==2?0:2);}
  int ray(pair<int,int> sp,bool shut,bool lit,vector<int>*cells)const{static const int ROT[4]={1,2,0,3};int c=sp.first,d=sp.second==4?ROT[tm&3]:sp.second;for(int k=0;k<200;k++){c+=DD[d];char q=t[c];if(q=='&')return c;if(q=='g'){if(cells)wake=true;return -1;}
      if(q=='D'){if(!occ(c)&&(shut||!lit))return -1;}else if(!(walk(c)||q=='S'||q=='w'||q=='n'||q=='k'))return -1;
      if(cells)cells->push_back(c);int j=objAt(c);if(j>=0&&j<1000){char y=o[j].t;if(y=='I'||y=='J')d=turn(y,d);else if(y!='d')return -1;}}return -1;}
  bool eyesLit()const{if(L.eyes.empty())return false;set<int>h;for(auto&p:L.spots){int e=ray(p,true,false,nullptr);if(e>=0)h.insert(e);}return h.size()==L.eyes.size();}
  vector<int> beams()const{vector<int>v;if(L.spots.empty())return v;bool l=eyesLit();wake=false;for(auto&p:L.spots)ray(p,false,l,&v);return v;}
  bool caught()const{for(int c:beams())if(c==hero)return true;return wake||(t[hero]=='n'&&!offN())||(t[hero]=='k'&&!offK())||(t[hero]=='='&&!offT());}
  bool dopen(int c)const{if(t[c]=='D')return occ(c)||eyesLit();if(t[c]=='B'||t[c]=='F'||t[c]=='+')return on(t[c]=='B'?1:t[c]=='F'?2:4)||(getenv("NOPROP")?false:objAt(c)>=0)||hero==c;return pressed(t[c]=='U'?'P':'Q')||(getenv("NOPROP")?false:objAt(c)>=0)||hero==c;}
  bool walk(int c)const{char k=t[c];if(k=='U'||k=='V'||k=='D'||k=='B'||k=='F'||k=='+')return dopen(c);if(k=='n')return offN();if(k=='k')return offK();if(k=='=')return offT();return k=='.'||k=='~'||k=='N'||k=='K'||k=='R'||k=='P'||k=='Q'||k=='_'||k=='X'||bd(k)>=0;}
  bool stand(int c)const{return walk(c)||t[c]=='S';}
  bool canPush(char ty,int c)const{if(objAt(c)>=0)return false;if(ty=='m')return t[c]=='R';return walk(c)||t[c]=='S';}
  struct Boom{double tm;char t;short c;int ord;}; vector<Boom> fz;
  void roll(int i,int d,int start,int stop,double now){ int run=start; int id=i;
    for(int k=0;k<100;k++){Obj&ct=o[id]; if(stop>=0&&ct.c==stop)break;int n=ct.c+DD[d];char q=t[n];
      if(q=='%'||q=='q'||(q=='#'&&L.railed[n])){if(run>=2){ if(q=='%')t[n]='q';else t[n]=L.railed[n]?'R':'_'; if(((++ct.hits)&7)>=4){o.erase(o.begin()+id);} }break;}
      if(hero==n&&q=='R'){lost=true;break;}
      int j=objAt(n);
      if(j>=0&&j<1000&&run>=2){ if(o[j].t=='Z'){int m=n+DD[d];if(hero!=m&&canPush('Z',m)){ if(t[m]=='S')o.erase(o.begin()+j); else o[j].c=m;}break;}
        if(o[j].t=='b'){o[j].ride=1;fz.push_back({now+0.25+run/8.5,'b',(short)n,0});ct.ride=9;break;} }
      if(q!='R')break;
      if(j>=0&&j<1000&&o[j].t=='c'){o.erase(o.begin()+j);if(j<id)id--;run=-1;}
      else if(j>=0)break;
      Obj&c2=o[id];
      for(auto&s:singles)if(s==c2.c&&c2.ride==1)s=n;
      c2.c=n;if(L.two)c2.hits=(c2.hits&7)|((d+1)<<4);run++; }
  }
  void freeGate(int g){auto it=L.gate.find(g);if(it!=L.gate.end())for(int f:it->second)freed|=1u<<f;}
  void doBooms(){ int guard=0; while(!fz.empty()&&guard++<60){ size_t b=0;for(size_t i=1;i<fz.size();i++)if(fz[i].tm<fz[b].tm-1e-9)b=i; Boom B=fz[b];fz.erase(fz.begin()+b);
      vector<int> cells;
      if(B.t=='b'){int j=-1;for(size_t i=0;i<o.size();i++)if(o[i].t=='b'&&o[i].c==B.c)j=i;if(j<0)continue;o.erase(o.begin()+j);for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++)cells.push_back(B.c+y*W+x);}
      else {
        if(B.t=='d'){int j=-1;for(size_t i=0;i<o.size();i++)if(o[i].t=='d'&&o[i].c==B.c)j=i;if(j<0)continue;o.erase(o.begin()+j);}
        else { int hx=hero%W-B.c%W,hy=hero/W-B.c/W; if(hx*hx+hy*hy<4)lost=true; 
          auto it=find(singles.begin(),singles.end(),B.c); if(it==singles.end()){continue;} singles.erase(it); for(auto&q:o)if(q.t=='m'&&q.c==B.c&&q.ride==1)q.ride=0; }
        cells={B.c,B.c+1,B.c-1,B.c+W,B.c-W}; }
      vector<int> falls;
      for(int c:cells){char q=t[c];
        if(q=='%'||q=='q'||q=='#')t[c]=L.railed[c]?'R':'_';
        else if(q=='e'&&B.t=='x')t[c]='_';
        else if(q=='O')falls.push_back(c+W);
        else if(q=='G'||(q=='M'&&B.t=='b')){t[c]='X';freeGate(c);}
        if(q=='A'||q=='1'){for(int i=0;i<L.nf;i++)if(L.friends[i]==c)freed|=1u<<i; if(q=='A')t[c]='.';}
        for(size_t i=0;i<o.size();i++)if(o[i].c==c){ char ty=o[i].t;
            if(ty=='c'||ty=='I'||ty=='J'){o.erase(o.begin()+i);break;}
            if(ty=='d'||ty=='b'){double nt=B.tm+0.25;bool f=false;for(auto&z:fz)if(z.t==ty&&z.c==c){f=true;if(z.tm>nt)z.tm=nt;}if(!f)fz.push_back({nt,ty,(short)c,0});break;}
            if(ty=='m'){ if(o[i].ride==9||c==B.c){o.erase(o.begin()+i);} else { int dx=c%W-B.c%W,dy=c/W-B.c/W; if((dx==0)!=(dy==0)){int d=dy<0?0:dy>0?1:dx<0?2:3;roll(i,d,0,-1,B.tm);} } break;} 
          }
        for(short s:singles)if(s==c){bool f=false;for(auto&z:fz)if(z.t=='x'&&z.c==c)f=true;if(!f)fz.push_back({B.tm+0.25,'x',(short)c,0});}
        if(hero==c)lost=true; }
      for(int c:falls){ if(!(walk(c)||t[c]=='S'))continue; for(size_t i=0;i<o.size();i++)if(o[i].c==c){o.erase(o.begin()+i);break;} t[c]='0'; if(hero==c)lost=true; }
      if(lost)return; }
    for(auto&q:o)if(q.t=='m'&&q.ride==9)q.ride=0; }
  St out(){St s;s.hero=hero;s.sticks=sticks;s.o=o;sort(s.o.begin(),s.o.end());s.singles=singles;s.left=freed;s.sand=false;s.tm=tm;s.pw=pw;for(int i=0;i<W*H;i++)if(t[i]!=L.t[i])s.chg.push_back({(short)i,t[i]});return s;}
};
struct Node{St s;int par;string act;int cost;int from;};
struct Res{bool ok=false;bool over=false;int states=0;string plan;int pushes=0,lines=0;double dead=0;map<char,int> acts;};
u64 hs(const St&s,u64 rep){u64 h=1469598103934665603ULL;auto a=[&](u64 v){h^=v+0x9e3779b97f4a7c15ULL+(h<<6)+(h>>2);h*=1099511628211ULL;h^=h>>29;};a(rep);a(s.pw*131+7);a(s.sticks);a(s.left);for(auto&o:s.o)a(o.t*1000000007ULL+o.c*65536ULL+o.hits*256ULL+o.ride);a(77);for(auto&p:s.chg)a(p.first*256+p.second);a(78);for(short x:s.singles)a(x+1);return h;}
Res solve(const Lv&L,int cap,bool wantDead=false,string ban=""){
  Res r; St s0;s0.hero=L.hero;s0.sticks=0;s0.o=L.o;sort(s0.o.begin(),s0.o.end());s0.left=0;s0.sand=false;s0.pw=L.pw0;
  vector<Node> N;unordered_set<u64> seen,seen2;unsigned all=(1u<<L.nf)-1;
  const int TT=L.TT; vector<int> prev(W*H*TT),q;vector<u8> vis(W*H*TT);
  vector<u8> ok(W*H*TT),lit(W*H*TT);bool gl[4];u64 rh=0;
  auto reach=[&](Sim&S,int h){fill(vis.begin(),vis.end(),0);int t0=S.tm;bool pr=S.pressed('P'),pb=S.pressed('Q'),pn=S.offN(),pk=S.offK(),pt=S.offT(),p1=S.on(1),p2=S.on(2),p3=!S.on(4);
    for(int p=0;p<TT;p++){S.tm=p;bool lt=!L.eyes.empty()&&S.eyesLit();u8*O=&ok[p*W*H];u8*Z=&lit[p*W*H];memset(Z,0,W*H);
      for(int i=0;i<W*H;i++){char k=S.t[i];O[i]=(k=='.'||k=='~'||(k=='='&&pt)||(k=='+'&&!p3)||k=='N'||k=='K'||(k=='k'&&pk)||k=='R'||k=='P'||k=='Q'||k=='_'||k=='X'||(k=='U'&&pr)||(k=='V'&&pb)||(k=='B'&&p1)||(k=='F'&&p2)||(p3&&Sim::bd(k)>=0)||(k=='n'&&pn)||(k=='D'&&lt))?1:k=='S'?2:0;}
      for(int c:S.beams())Z[c]=1;gl[p]=S.wake;for(auto&o:S.o)if(o.t!='x')O[o.c]=0;for(short z:S.singles)O[z]=0;}
    S.tm=t0;q.clear();q.push_back(h*TT+t0);vis[h*TT+t0]=1;prev[h*TT+t0]=-1;int mn=h*TT+t0;rh=0;
    for(size_t i=0;i<q.size();i++){int e=q[i],c=e/TT,p=e%TT,np=(p+1)%TT;u64 z=e*0x9e3779b97f4a7c15ULL;z^=z>>31;rh+=z*0xbf58476d1ce4e5b9ULL;if(gl[np])continue;for(int d=0;d<4;d++){int n=c+DD[d];u8 o=ok[p*W*H+n];if(!o||lit[np*W*H+n]||vis[n*TT+np])continue;if(o==2&&S.t[c]=='S')continue;int ne=n*TT+np;vis[ne]=1;prev[ne]=e*4+d;q.push_back(ne);if(ne<mn)mn=ne;}}
    return TT==1?(u64)mn:(rh|(1ULL<<63));};
  const int NW=(W*H+63)/64; typedef array<u64,12> BB; BB mW{},mU{},mV{},mD{},mN{},mK{},mB{},mF{},mA{},m3{},m4{};
  auto setb=[&](BB&b,int c){b[c>>6]|=1ULL<<(c&63);};auto clr=[&](BB&b,int c){b[c>>6]&=~(1ULL<<(c&63));};
  for(int i=0;i<W*H;i++){char k=L.t[i];if(k=='k')setb(mK,i);if(k=='=')setb(m3,i);if(k=='+')setb(m4,i);if(k=='.'||k=='~'||k=='N'||k=='K'||k=='R'||k=='P'||k=='Q'||k=='_'||k=='X'||k=='S')setb(mW,i);if(Sim::bd(k)>=0)setb(mA,i);if(k=='B')setb(mB,i);if(k=='F')setb(mF,i);if(k=='U')setb(mU,i);if(k=='V')setb(mV,i);if(k=='D')setb(mD,i);if(k=='n')setb(mN,i);}
  auto freach=[&](Sim&S,int h)->u64{int t0=S.tm;BB w=mW;auto orr=[&](const BB&b){for(int i=0;i<NW;i++)w[i]|=b[i];};
    if(S.pressed('P'))orr(mU);if(S.pressed('Q'))orr(mV);if(S.offN())orr(mN);if(S.offK())orr(mK);if(S.on(1))orr(mB);if(S.on(2))orr(mF);if(!S.on(4))orr(mA);if(S.offT())orr(m3);if(S.on(4))orr(m4);
    for(auto&p:S.chg0)if(p>=0)setb(w,p);else clr(w,-p-1);
    for(auto&o:S.o)if(o.t!='x')clr(w,o.c);for(short z:S.singles)clr(w,z);
    BB ok_[4],lt_[4],Rr[4]={};bool g_[4];
    for(int p=0;p<TT;p++){S.tm=p;ok_[p]=w;if(!L.eyes.empty()&&S.eyesLit()){for(int i=0;i<NW;i++)ok_[p][i]|=mD[i];for(auto&o:S.o)if(o.t!='x'&&S.t[o.c]=='D')clr(ok_[p],o.c);}lt_[p]=BB{};for(int c:S.beams())setb(lt_[p],c);g_[p]=S.wake;}
    S.tm=t0;setb(Rr[t0%TT],h);BB fr[4]={};fr[t0%TT]=Rr[t0%TT];int idle=0;
    for(int p=t0%TT;idle<TT;p=(p+1)%TT){int q2=(p+1)%TT;bool ch=false;BB&f=fr[p];bool any=false;for(int i=0;i<NW;i++)any|=f[i]!=0;
      if(any&&!g_[q2]){BB n{};for(int i=0;i<NW;i++){u64 lo=i?f[i-1]:0,hi=i+1<NW?f[i+1]:0;n[i]=(f[i]<<1)|(lo>>63)|(f[i]>>1)|(hi<<63)|(f[i]<<W)|(lo>>(64-W))|(f[i]>>W)|(hi<<(64-W));}
        f=BB{};for(int i=0;i<NW;i++){n[i]&=ok_[p][i]&~lt_[q2][i]&~Rr[q2][i];if(n[i]){ch=true;Rr[q2][i]|=n[i];fr[q2][i]|=n[i];}}}
      else f=BB{};
      idle=ch?0:idle+1;if(TT>1&&!ch){bool a2=false;for(int k=0;k<TT;k++)for(int i=0;i<NW;i++)a2|=fr[k][i]!=0;if(!a2)break;if(idle>=TT)idle=0;}}
    u64 hh=1469598103934665603ULL;for(int p=0;p<TT;p++)for(int i=0;i<NW;i++){hh^=Rr[p][i]+0x9e3779b97f4a7c15ULL+(hh<<6)+(hh>>2);hh*=0xbf58476d1ce4e5b9ULL;hh^=hh>>31;}return hh;};
  map<char,vector<u8>> live;
  for(char ty:string("dcb")){ vector<u8> v(W*H,0);vector<int> qq; auto fl=[&](int c){char k=L.t[c];return k=='.'||k=='N'||k=='K'||k=='k'||k=='R'||k=='P'||k=='Q'||k=='X'||k=='U'||k=='V'||k=='G'||k=='%'||k=='#'||k=='A'||k=='D'||k=='n'||k=='e'||k=='B'||k=='F'||Sim::bd(k)>=0;};
    for(int c=W+1;c<W*H-W-1;c++){ if(!fl(c))continue; bool u=L.t[c]=='U'||L.t[c]=='V'||L.t[c]=='D'||L.t[c]=='B'||L.t[c]=='F'||((ty=='c')&&!L.spots.empty()); if(ty=='c')u|=L.t[c]=='P'||L.t[c]=='Q'||L.t[c]=='N'||L.t[c]=='K';
      if(ty=='d')for(int d=0;d<4;d++){char k=L.t[c+DD[d]];if(k=='G'||k=='A'||k=='1'||k=='O')u=true;for(auto&o:L.o)if(o.t=='b')u|=false;}
      if(ty=='b')for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){char k=L.t[c+y*W+x];if(k=='G'||k=='A'||k=='1'||k=='%'||k=='q'||k=='O')u=true;}
      if(ty=='d'){for(int d=0;d<4;d++)if(L.t[c+DD[d]]=='%')u=true;for(auto&o:L.o)if(o.t=='m'&&0)u=true;}
      if(L.belts)u=true;if(u){v[c]=1;qq.push_back(c);} }
    for(size_t i=0;i<qq.size();i++){int c=qq[i];for(int d=0;d<4;d++){int a=c-DD[d],b=a-DD[d];if(b<0||b>=W*H)continue;if(v[a]||!fl(a)||!(fl(b)||L.t[b]=='S'))continue;v[a]=1;qq.push_back(a);}}
    if(getenv("NOLIVE"))fill(v.begin(),v.end(),1);
    live[ty]=v; }
  const vector<u8>&ld=live['d'],&lc=live['c'],&lb=live['b'];
  auto pick=[&](Sim&S){(void)S;};
  {Sim S(L,s0);u64 m=freach(S,L.hero);seen.insert(hs(s0,m));N.push_back({s0,-1,"",0,0});}
  int win=-1;string wtail;
  for(size_t i=0;i<N.size();i++){
    if((int)N.size()>cap){r.over=true;break;}
    St s=N[i].s;Sim S(L,s);reach(S,s.hero);vector<int> cells=q;vector<int> pv=prev;auto vz=vis;
    int cp=0;auto pth=[&](int c){c=c*TT+cp;string p;while(pv[c]>=0){p+=DC[pv[c]&3];c=pv[c]>>2;}reverse(p.begin(),p.end());return p;};
    auto add=[&](Sim&Z,string act)->bool{ if(act.empty()||strchr("UDLRrc*!",act.back()))Z.tm=(cp+1)%TT;else Z.tm=cp; if(L.belts)Z.run();if(Z.lost||Z.caught())return false; 
      St n=Z.out();Z.chg0.clear();for(auto&p:n.chg)if(p.second=='_'||p.second=='R'||p.second=='X'||p.second=='.')Z.chg0.push_back(p.first);else if(p.second=='0')Z.chg0.push_back(-p.first-1);
      { if(n.left!=all){u64 k0=hs(n,(1ULL<<62)+n.hero*4+Z.tm);if(!seen2.insert(k0).second)return false;} u64 m=freach(Z,n.hero);if((Z.t[n.hero]=='D'&&!Z.eyesLit())||(Z.t[n.hero]=='U'&&!Z.pressed('P'))||(Z.t[n.hero]=='V'&&!Z.pressed('Q'))||(Z.t[n.hero]=='B'&&!Z.on(1))||(Z.t[n.hero]=='F'&&!Z.on(2))||(Z.t[n.hero]=='+'&&!Z.on(4)))m+=(u64)(W*H*TT+n.hero)*0x94d049bb133111ebULL;u64 k=hs(n,m);
        if(n.left==all){win=N.size();N.push_back({n,(int)i,act,0,0});return true;}
        if(!seen.insert(k).second)return false;
        N.push_back({n,(int)i,act,0,0});}
      return false;};
    bool done=false;
    { for(size_t k=0;k<S.o.size()&&!done;k++)if(S.o[k].t=='x')for(cp=0;cp<TT&&!done;cp++)if(vz[S.o[k].c*TT+cp]){Sim Z=S;Z.tm=cp;int c=Z.o[k].c;Z.o.erase(Z.o.begin()+k);Z.sticks++;Z.hero=c;{string pp=pth(c);if(pp.empty())pp="";int sv=cp;cp=(cp+TT-1)%TT;string keep=pp;done=add(Z,keep);cp=sv;}} }
    for(int ce:cells){ if(done)break;int c=ce/TT;cp=ce%TT;S.tm=cp; for(int d=0;d<4;d++){int n=c+DD[d];int j=S.objAt(n);
        if(j<0&&S.belt(n)&&S.t[c]!='S'){Sim Z=S;int h=n;for(int g=0;g<300;g++){int e=Sim::bd(Z.t[h]);if(e<0)break;int m=h+DD[e];int y=Z.objAt(m);if(y>=1000)break;if(y>=0){if(Z.belt(m)||Z.o[y].t=='Z'||!Z.stand(m)||!Z.canPush(Z.o[y].t,m+DD[e]))break;Z.o[y].c=m+DD[e];}else if(!Z.stand(m))break;h=m;}Z.hero=h;if(add(Z,pth(c)+DC[d])){done=true;break;}}
        if(j>=0&&j<1000){char ty=S.o[j].t;if(ty=='Z'||ban.find(ty)!=string::npos)continue;{int b0=n+DD[d];if((ty=='d'&&!ld[b0]&&S.t[b0]!='S')||(ty=='c'&&!lc[b0]&&S.t[b0]!='S')||(ty=='b'&&!lb[b0]&&S.t[b0]!='S'))continue;}if(!S.stand(n)||S.belt(n))continue;if(S.t[n]=='S'&&S.t[c]=='S')continue;int b=n+DD[d];if(!S.canPush(ty,b))continue;
          Sim Z=S;Z.hero=n;bool hadx=false;(void)hadx;
          if(ty=='m'){ if(Z.o[j].ride==1)for(auto&x:Z.singles)if(x==n)x=b; Z.o[j].c=b;if(L.two)Z.o[j].hits=(Z.o[j].hits&7)|((d+1)<<4);Z.roll(j,d,1,-1,0);if(!Z.fz.empty())Z.doBooms();}
          else if(Z.t[b]=='S')Z.o.erase(Z.o.begin()+j);else Z.o[j].c=b;
          if(add(Z,pth(c)+DC[d])){done=true;break;} }
        if(S.t[c]!='S'&&L.t[n]=='C'&&ban.find('r')==string::npos){ 
          Sim Z=S;Z.hero=c;bool f=false;
          for(int a=0;a<4&&!f;a++){int e=n+DD[a];if(!(Z.t[e]=='R'||L.railed[e]))continue;for(int g=0;g<4&&!f;g++)for(int k=1,x=e+DD[g];k<60&&(Z.t[x]=='R'||L.railed[x]);k++,x+=DD[g]){int ji=-1;for(size_t u=0;u<Z.o.size();u++)if(Z.o[u].t=='m'&&Z.o[u].c==x)ji=u;if(ji>=0){Z.roll(ji,g^1,0,e,0);if(!Z.fz.empty())Z.doBooms();f=true;break;}}}
          if(f&&add(Z,pth(c)+"r")){done=true;break;} }
        if(S.t[c]!='S'&&(L.t[n]=='h'||L.t[n]=='i'||L.t[n]=='z')&&ban.find(L.t[n])==string::npos){Sim Z=S;Z.hero=c;Z.pw^=L.t[n]=='h'?1:L.t[n]=='i'?2:4;if(add(Z,pth(c)+"r")){done=true;break;}}
        if(L.two&&S.t[c]!='S'&&strchr("{}[]",L.t[n])&&ban.find('r')==string::npos){
          Sim Z=S;Z.hero=c;int own=L.t[n]=='{'?2:L.t[n]=='}'?3:L.t[n]=='['?0:1;int ji=-1,ee=-1,home=-1;
          for(int a=0;a<4&&ji<0;a++){int e=n+DD[a];if(!(Z.t[e]=='R'||L.railed[e]))continue;for(int g=0;g<4&&ji<0;g++)for(int k=0,x=e;k<60&&(Z.t[x]=='R'||L.railed[x]);k++,x+=DD[g]){for(size_t u=0;u<Z.o.size();u++)if(Z.o[u].t=='m'&&Z.o[u].c==x)ji=u;if(ji>=0){ee=e;home=k?(g^1):-1;break;}}}
          if(ji>=0){int last=(Z.o[ji].hits>>4)-1;vector<int> li;if(last<0)li.push_back(own);if(home>=0){li.push_back(home);li.push_back(home^1);}else{if(last>=0){li.push_back(last^1);li.push_back(last);}for(int q=0;q<4;q++)li.push_back(q);}
            int go=-1;for(int q:li){int y=Z.o[ji].c+DD[q];if(Z.t[y]!='R')continue;int oj=Z.objAt(y);if(oj>=1000||(oj>=0&&Z.o[oj].t!='c'))continue;go=q;break;}
            if(go>=0){Z.roll(ji,go,0,go==home?ee:-1,0);if(!Z.fz.empty())Z.doBooms();if(add(Z,pth(c)+"r")){done=true;break;}}}} }
      if(done)break;
      if(L.T>=0&&S.t[c]!='S'){int md=abs(c%W-L.T%W)+abs(c/W-L.T/W);if(md==1){bool h=false;for(auto&o:S.o)if(o.t=='d')h=true;if(h){Sim Z=S;Z.hero=c;for(auto&o:Z.o)if(o.t=='d')Z.fz.push_back({0.45,'d',o.c,0});Z.doBooms();if(add(Z,pth(c)+"!")){done=true;break;}}}}
      if(s.sticks>0&&!L.ns.count(c)&&S.t[c]!='S'&&S.walk(c)&&ban.find('x')==string::npos){
        int cn=-1;for(int d=0;d<4;d++){int j=S.objAt(c+DD[d]);if(j>=0&&j<1000&&S.o[j].t=='m'&&S.o[j].ride==0)cn=j;}
        bool sn=false;for(int d=0;d<4;d++)for(short z:S.singles)if(z==c+DD[d])sn=true;
        if(cn>=0&&!sn){Sim Z=S;Z.hero=c;Z.sticks--;Z.singles.push_back(Z.o[cn].c);Z.o[cn].ride=1;if(add(Z,pth(c)+"c")){done=true;break;}}
        else if(cn<0&&!sn){bool use=false;for(int d=0;d<4;d++){int n=c+DD[d];char k=S.t[n];if(strchr("%q#GA1Oe",k)&&k!='.')use=true;int j=S.objAt(n);if(j>=0&&j<1000)use=true;}
          if(use){Sim Z=S;Z.hero=c;Z.sticks--;Z.singles.push_back(c);if(add(Z,pth(c)+"c")){done=true;break;}}} }
    }
    if(done)break;
    if(!s.singles.empty()){ short x=s.singles.back(); vector<int> tr; for(int ce:cells){int c=ce/TT;int hx=c%W-x%W,hy=c/W-x/W;if(hx*hx+hy*hy>=4&&S.t[c]!='S')tr.push_back(ce);} 
      int tries=0; bool carts=false;for(auto&o:s.o)if(o.t=='m')carts=L.belts;if(getenv("ALLPOS"))carts=true;for(int ce:tr){ if(tries>=(carts?400:40))break; tries++;int c=ce/TT;cp=ce%TT;S.tm=cp; Sim Z=S;Z.hero=c;Z.fz.push_back({0.55,'x',x,0});Z.doBooms();if(Z.lost)continue;if(add(Z,pth(c)+"*")){done=true;break;}if(TT==1&&!carts)break; }
      if(done)break; }
  }
  r.states=N.size();
  if(win>=0){r.ok=true;vector<string>a;int c=win;while(N[c].par>=0){a.push_back(N[c].act);c=N[c].par;}reverse(a.begin(),a.end());r.pushes=a.size();string last="";
    for(auto&x:a){r.plan+=x;char e=x.empty()?'x':x.back();r.acts[e]++; bool cont=x.size()==1&&!last.empty()&&last.back()==e&&strchr("UDLR",e);if(!cont)r.lines++;last=x;}}
  return r;}
#ifndef LIB
int main(int ac,char**av){ int cap=ac>1?atoi(av[1]):2000000;string ban=ac>2?av[2]:"";vector<string>m;string l;while(getline(cin,l))if(!l.empty())m.push_back(l);Lv L=parse(m);auto r=solve(L,cap,false,ban);
  printf("%s states=%d pushes=%d lines=%d len=%zu\n%s\n",r.ok?"OK":r.over?"OVER":"NONE",r.states,r.pushes,r.lines,r.plan.size(),r.plan.c_str());}
#endif
