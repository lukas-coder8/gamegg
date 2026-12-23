#include "lug.h"
int main(int c,char**v){ifstream f(v[1]);vector<string> g;string s;while(getline(f,s))if(s.size())g.push_back(s);Lv L=parse(g);int p;set<int> u;lines(L,v[2],p,&u);for(int y=0;y<H;y++)for(int x=0;x<W;x++)if(g[y][x]=='.'&&!u.count(y*W+x))g[y][x]='Y';for(auto&r:g)puts(r.c_str());}
