#include <bits/stdc++.h>
using namespace std;
typedef unsigned long long u;
const int W = 10, H = 10, N = W * H, K = 3; int DV[4] = {-W, W, -1, 1};
mt19937 rng; int R(int n) { return rng() % n; }
struct M { char g[N]; int o[K]; int hero, T, P, out, on0; int goal[1][2]; bool lock[N]; };
inline int belt(char c) { return c == '^' ? 0 : c == 'v' ? 1 : c == '<' ? 2 : c == '>' ? 3 : -1; }
struct S { int h, on, o[K]; };
struct Sim { const M &m; S s; int ride = 0; bool bad = false;
  int at(int t) { for (int i = 0; i < K; i++) if (s.o[i] == t) return i; return -1; }
  bool wk(int t) { char c = m.g[t]; if (c == 'U') return at(t) >= 0 || s.h == t; return c == '.' || c == 'P' || belt(c) >= 0; }
  bool cp(int t) { return at(t) < 0 && wk(t); }
  void settle() { if (!s.on) return; for (int it = 0; it < 90; it++) { bool ch = false; for (int i = 0; i < K; i++) { int b = belt(m.g[s.o[i]]); if (b < 0) continue; int z = s.o[i] + DV[b]; if (z == s.h || !cp(z)) continue; s.o[i] = z; ride++; ch = true; } int b = belt(m.g[s.h]); if (b >= 0) { int z = s.h + DV[b]; if (wk(z)) { int q = at(z); if (q < 0) { s.h = z; ch = true; } else if (belt(m.g[z]) < 0 && cp(z + DV[b])) { s.o[q] = z + DV[b]; s.h = z; ch = true; } } } if (!ch) return; } bad = true; } };
struct Res { int act, n, pulls, ride, best; string plan; };
Res solve(const M &m, int cap) {
  struct Q { u k; int par, mv; short ride; }; static vector<Q> q; static unordered_set<u> seen; q.clear(); seen.clear(); Res r{-1, 0, 0, 0, 0, ""};
  auto dec = [](u k) { S s; s.h = k & 511; s.on = k >> 9 & 1; for (int i = 0; i < K; i++) s.o[i] = k >> (10 + 9 * i) & 511; return s; };
  auto enc = [](S s) { if (s.o[0] > s.o[2]) swap(s.o[0], s.o[2]); u k = s.h | s.on << 9; for (int i = 0; i < K; i++) k |= (u)s.o[i] << (10 + 9 * i); return k; };
  auto reach = [&](const S &s, vector<int> &par) { par.assign(N, -2); vector<int> st{s.h}; par[s.h] = -1; for (size_t i = 0; i < st.size(); i++) for (int e = 0; e < 4; e++) { int t = st[i] + DV[e]; Sim x{m, s}; x.s.h = st[i]; if (!x.wk(t) || x.at(t) >= 0) continue; if (!s.on) { if (par[t] == -2) { par[t] = st[i] * 4 + e; st.push_back(t); } continue; } x.s.h = t; int b[K]; copy(x.s.o, x.s.o + K, b); x.settle(); if (x.bad || !equal(b, b + K, x.s.o)) continue; if (par[x.s.h] == -2) { par[x.s.h] = st[i] * 4 + e; st.push_back(x.s.h); } } return st; };
  auto canon = [&](S s) { if (s.on) return s; vector<int> p; auto c = reach(s, p); s.h = *min_element(c.begin(), c.end()); return s; };
  S a; a.h = m.hero; a.on = m.on0; copy(m.o, m.o + K, a.o); q.push_back({enc(canon(a)), -1, 0, 0}); seen.insert(q[0].k); vector<int> par;
  for (size_t i = 0; i < q.size(); i++) { S s = dec(q[i].k); auto cells = reach(s, par); int c = 0; for (auto &g : m.goal) for (int e = 1; e < 2; e++) if (s.o[e] == g[0] || s.o[e] == g[1]) { c++; break; } bool nr = par[m.out] != -2; r.best = max(r.best, c * 2 + nr);
    if (c == 1 && nr) { r.best = 100 + s.on; vector<int> v; for (int j = i; q[j].par >= 0; j = q[j].par) { v.push_back(q[j].mv); r.ride += q[j].ride; r.pulls += (q[j].mv & 7) == 4; } reverse(v.begin(), v.end()); r.act = v.size(); for (int x : v) r.plan += to_string(x >> 3) + ":" + to_string(x & 7) + " "; break; }
    if ((int)q.size() > cap) break;
    auto add = [&](Sim &x, int mv) { if (x.bad) return; u z = enc(canon(x.s)); if (seen.insert(z).second) q.push_back({z, (int)i, mv, (short)min(x.ride, 200)}); };
    int lev = -1; for (int x : cells) { for (int e = 0; e < 4; e++) { int t = x + DV[e]; if (m.g[t] == 'y') { if (!s.on && belt(m.g[x]) >= 0) { Sim z{m, s}; z.s.h = x; z.s.on = 1; z.settle(); add(z, x * 8 + 4); } else if (lev < 0 || s.on) { lev = x; Sim z{m, s}; z.s.h = x; z.s.on ^= 1; z.settle(); add(z, x * 8 + 4); } continue; } Sim z{m, s}; z.s.h = x; int k = z.at(t); if (k < 0 || !z.wk(t) || !z.cp(t + DV[e]) ) continue; z.s.o[k] = t + DV[e]; z.s.h = t; z.settle(); add(z, x * 8 + e); } } }
  r.n = q.size(); return r; }
int main(int c, char **v) { rng.seed(atoi(v[1])); double secs = atof(v[2]); int in = atoi(v[3]), out = atoi(v[4]), T = atoi(v[5]), on0 = atoi(v[6]); auto t0 = chrono::steady_clock::now(); auto el = [&] { return chrono::duration<double>(chrono::steady_clock::now() - t0).count(); }; const char *AR = "^v<>";
  auto cv = [](int p) { return (p / 8 + 1) * W + p % 8 + 1; }; auto freec = [&](M &m) { int t; do t = R(N); while (m.lock[t]); return t; };
  auto line = [&](M &m) { int t = freec(m), e = R(4), n = 2 + R(5); while (n-- && !m.lock[t]) { m.g[t] = AR[e]; t += DV[e]; } };
  auto make = [&](M &m) { again: memset(m.lock, 0, N); for (int t = 0; t < N; t++) { int x = t % W, y = t / W; m.g[t] = '.'; if (!x || !y || x == W - 1 || y == H - 1) m.g[t] = '/', m.lock[t] = true; } m.hero = cv(in); m.out = cv(out); m.on0 = on0; m.T = -1; if (T >= 0) m.T = cv(T), m.g[m.T] = 'T', m.lock[m.T] = true; m.lock[m.hero] = m.lock[m.out] = true;
    int fx = R(2) ? -1 : 1, x = fx > 0 ? 1 : 8, y = R(2) ? 1 : 8, dy = y == 1 ? W : -W, a = y * W + x; for (int z : {a, a + fx, a + dy, a + 2 * fx, a + fx + dy}) if (m.lock[z]) goto again; if (T >= 0 && abs(x + fx - m.out % W) + abs(y - m.out / W) < 4) goto again; m.g[a] = 'A'; m.g[a + fx] = 'G'; m.g[a + dy] = 'f'; m.goal[0][0] = a + 2 * fx; m.goal[0][1] = a + fx + dy; for (int z : {a, a + fx, a + dy, a + 2 * fx, a + fx + dy}) m.lock[z] = true;
    for (int i = 0; i < 2; i++) { int t = freec(m); m.g[t] = 'y'; m.lock[t] = true; } for (int i = 0; i < 9; i++) line(m); for (int i = 0; i < K; i++) m.o[i] = freec(m), m.g[m.o[i]] = '.'; };
  M best; Res br{-1}; double bs = -1e9;
  while (el() < secs) { M g; make(g); double cs = -1e9; for (int it = 0; it < 4000 && el() < secs; it++) { M m = g; int k = 1 + R(3); while (k--) { int z = R(12); if (z < 4) line(m); else if (z < 6) m.g[freec(m)] = '.'; else if (z < 7) m.g[freec(m)] = '/'; else if (z < 10) { int i = R(K); m.o[i] = freec(m); m.g[m.o[i]] = '.'; } else { int t = R(N); if (m.g[t] == 'y') { int w = freec(m); m.g[t] = '.'; m.lock[t] = false; m.g[w] = 'y'; m.lock[w] = true; } } }
      bool bad = false; set<int> st{m.hero, m.out}; for (int o : m.o) { st.insert(o); if (m.g[o] != '.') bad = true; if (o == m.goal[0][0] || o == m.goal[0][1]) bad = true; } if (bad || st.size() < K + 2) continue; int ar = 0, wl = 0; for (int i = 0; i < N; i++) { ar += belt(m.g[i]) >= 0; wl += m.g[i] == '/' && !m.lock[i]; } if (wl > 6) continue;
      Res r = solve(m, 60000); double s = 0.35 * min(ar, 40) + (r.act < 0 ? -40 + r.best * 3 + log2(r.n) : 4 * min(r.pulls, 7) + 0.9 * min(r.act, 26) - 0.5 * max(0, r.act - 32) + 0.1 * min(r.ride, 70) + 0.5 * log2(r.n));
      if (s >= cs || exp((s - cs) / 0.8) * 1000 > R(1000)) { g = m; cs = s; if (s > bs) { bs = s; best = m; br = r; } } } }
  if (br.act < 0) { puts("НЕТ"); return 1; } printf("%d %d n=%d pulls=%d ride=%d\n%s\n", br.best - 100, br.act, br.n, br.pulls, br.ride, br.plan.c_str()); best.g[best.o[0]] = best.g[best.o[2]] = 'c'; best.g[best.o[1]] = 'd'; for (int y = 1; y < 9; y++) printf("%.8s\n", best.g + y * W + 1); }
