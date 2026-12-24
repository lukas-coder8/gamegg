#include <bits/stdc++.h>
using namespace std;
const int C = 5, R = 5, N = 25, MID = 12;
struct E { int a, b, t; };
struct G { vector<E> e; int kind[N]; };
mt19937 rng; int rnd(int n) { return rng() % n; }
struct Cnt { long steps, cap; set<string> sols; string cur; bool over; int all; const G *g; vector<int> at[N];
  void go(int n, unsigned long long mask, int got) {
    if (over || sols.size() > 1) return; if (++steps > cap) { over = true; return; }
    vector<pair<int, int>> q; auto put = [&](int v, int k) { if (g->kind[v] > 0) k |= 1 << (g->kind[v] - 1); for (auto &p : q) if (p.first == v && p.second == k) return; q.push_back({v, k}); };
    put(n, got);
    for (size_t i = 0; i < q.size(); i++) { auto [v, k] = q[i]; if (v == MID && k == all) { sols.insert(cur); return; }
      for (int j : at[v]) { auto &x = g->e[j]; if (x.t == 1) continue; if (x.t == 2 && x.a == v) put(x.b, k); if (x.t >= 3 && (k >> (x.t - 3) & 1)) put(x.a == v ? x.b : x.a, k); } }
    map<pair<int, int>, vector<int>> ways;
    for (auto [v, k] : q) for (int j : at[v]) if (g->e[j].t == 1 && !(mask >> j & 1)) { auto &w = ways[{j, v}]; bool dom = false; for (int z : w) if ((z & k) == k) dom = true; if (!dom) { w.erase(remove_if(w.begin(), w.end(), [&](int z) { return (z & k) == z; }), w.end()); w.push_back(k); } }
    for (auto &[jv, w] : ways) for (int k : w) { auto [j, v] = jv; auto &x = g->e[j]; cur.push_back(char(40 + j)); go(x.a == v ? x.b : x.a, mask | 1ull << j, k); cur.pop_back(); }
  } };
Cnt count(const G &g, long cap) { Cnt c; c.steps = 0; c.cap = cap; c.over = false; c.g = &g; int m = 0; for (int i = 0; i < N; i++) m = max(m, g.kind[i]); c.all = (1 << m) - 1; for (size_t j = 0; j < g.e.size(); j++) { if (!g.e[j].t) continue; c.at[g.e[j].a].push_back(j); c.at[g.e[j].b].push_back(j); } c.go(MID, 0, 0); return c; }
int main(int argc, char **v) {
  rng.seed(atoi(v[1])); double secs = atof(v[2]); int friends = atoi(v[3]); auto t0 = chrono::steady_clock::now(); auto el = [&] { return chrono::duration<double>(chrono::steady_clock::now() - t0).count(); };
  G base; for (int y = 0; y < R; y++) for (int x = 0; x < C; x++) { int n = y * C + x; if (x < C - 1) base.e.push_back({n, n + 1, 0}); if (y < R - 1) base.e.push_back({n, n + C, 0}); }
  double bs = -1; G best; Cnt bc;
  while (el() < secs) {
    G g = base; for (int &k : g.kind) k = 0; int n = MID; vector<int> seen;
    for (int i = 0; i < 60; i++) { vector<int> o; for (size_t j = 0; j < g.e.size(); j++) if (!g.e[j].t && (g.e[j].a == n || g.e[j].b == n)) o.push_back(j); if (o.empty()) break; int j = o[rnd(o.size())]; g.e[j].t = 1; n = g.e[j].a == n ? g.e[j].b : g.e[j].a; if (n == MID && i > 18) break; }
    if (n != MID) continue;
    vector<int> p; for (int i = 0; i < N; i++) if (i != MID) { int d = 0; for (auto &x : g.e) if (x.t && (x.a == i || x.b == i)) d++; if (d) p.push_back(i); }
    if ((int)p.size() < friends + 2) continue; shuffle(p.begin(), p.end(), rng); for (int i = 0; i < friends + 2; i++) g.kind[p[i]] = i + 1;
    double cs = -1;
    for (int it = 0; it < 400 && el() < secs; it++) {
      G m = g; int k = 1 + rnd(3); while (k--) { int z = rnd(10); if (z < 7) { auto &x = m.e[rnd(m.e.size())]; int q = rnd(12); x.t = q < 5 ? 1 : q < 7 ? 0 : q < 10 ? 2 : 3 + rnd(2); if (x.t == 2 && rnd(2)) swap(x.a, x.b); } else { int a = rnd(N), b = rnd(N); if (a != MID && b != MID) swap(m.kind[a], m.kind[b]); } }
      int ar = 0, dr[2] = {0, 0}; for (auto &x : m.e) { if (x.t == 2) ar++; if (x.t >= 3) dr[x.t - 3]++; } if (ar > 6 || dr[0] > 2 || dr[1] > 2) continue;
      Cnt c = count(m, 300000); double s; if (c.over) s = 0.5; else if (c.sols.empty()) s = 0; else if (c.sols.size() > 1) s = 1; else s = 10 + c.sols.begin()->size() + 1.5 * log2(c.steps) + ar + 3 * ((dr[0] > 0) + (dr[1] > 0));
      if (s >= cs || rnd(100) < 3) { g = m; cs = s; if (s > bs) { bs = s; best = m; bc = c; } }
    }
  }
  if (bs < 10) { puts("НЕТ"); return 0; }
  string sol; for (char ch : *bc.sols.begin()) sol += to_string(ch - 40) + " ";
  printf("%f %ld\n%s\n", bs, bc.steps, sol.c_str()); for (int k : best.kind) printf("%d ", k); puts(""); for (auto &x : best.e) printf("%d %d %d\n", x.a, x.b, x.t);
}
