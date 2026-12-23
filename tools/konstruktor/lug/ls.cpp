#include "lug.h"
int main(int c,char**v){vector<string> g;string s;while(getline(cin,s))if(s.size())g.push_back(s);Lv L=parse(g);auto r=solve(L,atoi(v[1]));int p=0;if(r.ok){int l=lines(L,r.path,p);printf("ok lines=%d pushes=%d moves=%zu states=%d\n%s\n",l,p,r.path.size(),r.states,r.path.c_str());}else printf("%s %d\n",r.over?"OVER":"NONE",r.states);}
