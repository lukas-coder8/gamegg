#include <bits/stdc++.h>
using namespace std;
typedef unsigned __int128 K;
int W,H;vector<string> m;
struct S{uint16_t h,p;uint8_t aw,n;uint16_t o[10];};
vector<char> kind;vector<array<int,3>> lamps;int eyes=0;vector<int> cages;int tnt;
const int DX[4]={0,0,-1,1},DY[4]={-1,1,0,0};const char*DN="UDLR";
int D[4];
inline int at(const S&s,int c){for(int i=0;i<s.n;i++)if(s.o[i]==c)return i;return -1;}
char tl[1024];
bool redOpen(const S&s){for(int i=0;i<s.n;i++)if(kind[i]=='c'&&tl[s.o[i]]=='P')return true;return false;}
struct B{bool lit;bool guard;bitset<1024> c;};
bool occ(const S&s,int c){return s.h==c||s.p==c||at(s,c)>=0;}
void beams(const S&s,B&b,bool red){b.c.reset();b.guard=false;int e=0;for(auto&l:lamps){int c=l[0],d=l[1];for(int k=0;k<200;k++){c+=D[d];char t=tl[c];if(t=='E'){e++;break;}if(t=='G'){b.guard=true;break;}if(t=='#')break;if(t=='U'&&!red&&!occ(s,c))break;if(t=='D'&&!occ(s,c))break;b.c[c]=1;if(s.p==c)break;int i=at(s,c);if(i>=0){char q=kind[i];if(q=='/'){d=d==0?3:d==3?0:d==1?2:1;}else if(q=='\\'){d=d==0?2:d==2?0:d==1?3:1;}else if(q=='c')break;}}}b.lit=e==eyes;}
bool walk(const S&s,int c,bool red,bool lit){char t=tl[c];if(t=='#'||t=='G'||t=='E')return false;if(t=='U')return red||occ(s,c);if(t=='D')return lit||occ(s,c);return true;}
bool step(const S&a,int d,S&b){b=a;bool red=redOpen(a);B bm;beams(a,bm,red);int c=a.h+D[d];if(c==a.p||!walk(a,c,red,bm.lit))return false;int i=at(a,c);if(i>=0){int e=c+D[d];if(e==a.p||at(a,e)>=0||!walk(a,e,red,bm.lit))return false;b.o[i]=e;}b.h=c;
 if(b.aw){red=redOpen(b);beams(b,bm,red);int x=b.p-D[d];if(x!=b.h&&walk(b,x,red,bm.lit)){int j=at(b,x);if(j<0)b.p=x;else{int e=x-D[d];if(e!=b.h&&at(b,e)<0&&walk(b,e,red,bm.lit)){b.o[j]=e;b.p=x;}}}}
 beams(b,bm,redOpen(b));return !bm.guard&&!bm.c[b.h];}
K key(const S&s){K k=s.h;k=k*512+s.p;k=k*2+s.aw;for(int i=0;i<s.n;i++)k=k*512+s.o[i];return k;}
struct Hs{size_t operator()(const K&k)const{uint64_t a=k,b=k>>64;a^=b*0x9E3779B97F4A7C15ull;a^=a>>31;a*=0xBF58476D1CE4E5B9ull;a^=a>>29;return a;}};
int main(int c,char**v){string l;while(getline(cin,l))if(l.size())m.push_back(l);H=m.size();W=m[0].size();D[0]=-W;D[1]=W;D[2]=-1;D[3]=1;S s{};size_t lim=atoll(v[1]);
 map<string,int> nm;
 for(int y=0;y<H;y++)for(int x=0;x<W;x++){char q=m[y][x];int i=y*W+x;tl[i]=strchr("#UDPEG",q)?q:'.';if(q=='@')s.h=i;else if(q=='f'){s.p=i;}else if(strchr("c/\\d",q)){s.o[s.n++]=i;kind.push_back(q);}else if(q=='>'||q=='<'){tl[i]='#';lamps.push_back({i,q=='>'?3:2,0});}else if(q=='E')eyes++;else if(q=='A'||q=='T'){tl[i]='#';if(q=='A')cages.push_back(i);else tnt=i;}}
 string all;
 for(int a=2;a<c;a++){string goal=v[a];unordered_map<K,pair<uint32_t,char>,Hs> seen;vector<S> st{s};vector<pair<uint32_t,char>> par{{0,0}};unordered_set<K,Hs> vis{key(s)};
  vector<array<int,3>> want;int sl=0;bool nq=false,lit=false,cg=false,t=false;stringstream ss(goal);string w;while(ss>>w){if(w=="lit")lit=true;else if(w=="cages")cg=true;else if(w=="tnt")t=true;else if(w=="nq")nq=true;else if(w=="sleep")sl=1;else if(w=="wake")sl=2;else{char k;int x,y;sscanf(w.c_str(),"%c%d,%d",&k,&x,&y);want.push_back({k,x,y});}}
  auto ok=[&](const S&q){if(sl&&(q.aw?2:1)!=sl)return false;for(auto&z:want){int cc=z[2]*W+z[1];if(z[0]=='@'){if(q.h!=cc)return false;continue;}if(z[0]=='f'){if(q.p!=cc)return false;continue;}int i=at(q,cc);if(i<0||kind[i]!=z[0])return false;}if(lit){B b;beams(q,b,redOpen(q));if(!b.lit)return false;}if(cg)for(int cc:cages){bool o=false;for(int d=0;d<4;d++){int i=at(q,cc+D[d]);if(i>=0&&kind[i]=='d')o=true;}if(!o)return false;}if(t){bool o=false;for(int d=0;d<4;d++)if(q.h==tnt+D[d])o=true;if(!o)return false;}return true;};
  vector<int> hd(1024,0),pd(1024,0);auto fl=[&](int from,vector<int>&r){r.assign(1024,999);deque<int> q{from};r[from]=0;while(q.size()){int u=q.front();q.pop_front();for(int d=0;d<4;d++){int n=u+D[d];if(n<0||n>=W*H||r[n]<999||strchr("#GE",tl[n]))continue;r[n]=r[u]+1;q.push_back(n);}}};
  for(auto&z:want){if(z[0]=='@')fl(z[2]*W+z[1],hd);if(z[0]=='f')fl(z[2]*W+z[1],pd);}
  auto est=[&](const S&q){return 2*(hd[q.h]+pd[q.p]);};
  vector<vector<uint32_t>> bk(6000);vector<uint16_t> gl{0};bk[est(s)].push_back(0);long found=ok(s)?0:-1;
  for(size_t lv=0;lv<bk.size()&&found<0&&st.size()<lim;lv++)for(size_t z=0;z<bk[lv].size()&&found<0&&st.size()<lim;z++){size_t i=bk[lv][z];for(int d=0;d<(nq?4:5);d++){S n;if(d<4){if(!step(st[i],d,n))continue;}else{n=st[i];n.aw^=1;}if(!vis.insert(key(n)).second)continue;st.push_back(n);gl.push_back(gl[i]+1);par.push_back({(uint32_t)i,d<4?DN[d]:'q'});size_t e=max<size_t>(lv,gl.back()+est(n));if(e>=bk.size())continue;bk[e].push_back(st.size()-1);if(ok(n)){found=st.size()-1;break;}}}
  if(found<0){printf("НЕТ %s, состояний %zu%s\n",goal.c_str(),st.size(),st.size()>=lim?" (предел)":" (все)");printf("до этого %s\n",all.c_str());return 1;}
  string p;for(size_t i=found;i;i=par[i].first)p+=par[i].second;reverse(p.begin(),p.end());printf("%s: %zu, состояний %zu %s\n",goal.c_str(),p.size(),st.size(),p.c_str());all+=p;s=st[found];fflush(stdout);}
 printf("ИТОГ %s!\n",all.c_str());}
