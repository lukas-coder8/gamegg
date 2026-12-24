#include <bits/stdc++.h>
using namespace std;
typedef unsigned long long u;
const int S = 8, N = 64; int DX[4] = {0, 0, -1, 1}, DY[4] = {-1, 1, 0, 0};
mt19937 rng; int R(int n) { return rng() % n; }
struct M { char g[N]; vector<int> logs; int d, in, out, fx, fy; vector<pair<int, int>> sp; };
int nb(int p, int d) { int x = p % S + DX[d], y = p / S + DY[d]; return x < 0 || y < 0 || x >= S || y >= S ? -1 : y * S + x; }
struct Res { int push, n, fill, shade; };
struct Sv { u st; int par; short dep; short mv; };
vector<int> trace_;
Res solve(const M &m, int cap) {
  vector<int> wid(N, -1); int w = 0; for (int i = 0; i < N; i++) if (m.g[i] == 'W') wid[i] = w++; if (w > 14) return {-1, 0, 0, 0};
  int L = m.logs.size(); vector<int> goals; int gt = m.fy * S + (m.fx ? 6 : 1); for (int d = 0; d < 4; d++) { int q = nb(gt, d); if (q >= 0 && m.g[q] == '.' ) goals.push_back(q); }
  vector<Sv> q; unordered_set<u> seen; seen.reserve(cap * 2);
  auto run = [&](int *l, int d, int mask, int hero, bool *z, bool *lit) { bool occ[N] = {}; for (int i = 0; i < L; i++) if (l[i] < 64) occ[l[i]] = true; memset(lit, 0, N); for (auto [p, dir] : m.sp) for (int c = p; c >= 0; c = nb(c, dir)) { if (m.g[c] != '.' && m.g[c] != 'W') break; lit[c] = true; if (occ[c]) break; }
    memset(z, 0, N); if (lit[hero]) return -1; int st[N], n = 1, mn = hero; st[0] = hero; z[hero] = true; while (n) { int c = st[--n]; mn = min(mn, c); for (int k = 0; k < 4; k++) { int t = nb(c, k); if (t < 0 || z[t] || occ[t] || t == d || lit[t]) continue; if (m.g[t] == '.' || (m.g[t] == 'W' && (mask >> wid[t] & 1))) { z[t] = true; st[n++] = t; } } } return mn; };
  auto add = [&](int *l, int d, int mask, int hero, int par, int dep, int mv) { bool z[N], lit[N]; int h = run(l, d, mask, hero, z, lit); if (h < 0) return; int s[6]; copy(l, l + L, s); sort(s, s + L); u k = 0; for (int i = 0; i < L; i++) k = k << 7 | s[i]; k = k << 6 | d; k = k << 14 | mask; k = k << 6 | h; if (seen.insert(k).second) q.push_back({k, par, (short)dep, (short)mv}); };
  int l0[6]; copy(m.logs.begin(), m.logs.end(), l0); add(l0, m.d, 0, m.in, -1, 0, 0);
  for (size_t i = 0; i < q.size(); i++) { if ((int)q.size() > cap) return {-2, (int)q.size(), 0, 0}; u k = q[i].st; int h = k & 63, mask = k >> 6 & 16383, d = k >> 20 & 63, l[6]; u r = k >> 26; for (int j = L - 1; j >= 0; j--) { l[j] = r & 127; r >>= 7; }
    bool z[N], lit[N]; run(l, d, mask, h, z, lit);
    if (z[m.out] && find(goals.begin(), goals.end(), d) != goals.end()) { trace_.clear(); for (int c = i; q[c].par >= 0; c = q[c].par) trace_.push_back(q[c].mv); reverse(trace_.begin(), trace_.end()); int sh = 0; for (int j = 0; j < L; j++) if (l[j] < 64 && lit[l[j]]) sh++; return {q[i].dep, (int)q.size(), __builtin_popcount(mask), sh}; }
    auto ok = [&](int t) { return m.g[t] == '.' || (m.g[t] == 'W' && (mask >> wid[t] & 1)); };
    for (int j = 0; j <= L; j++) { int o = j < L ? l[j] : d; if (o > 63) continue; for (int e = 0; e < 4; e++) { int from = nb(o, e ^ 1), to = nb(o, e); if (from < 0 || to < 0 || !z[from]) continue; if (to == d) continue; bool b = false; for (int a = 0; a < L; a++) if (l[a] == to) b = true; if (b) continue; if (ok(to)) { int n[6]; copy(l, l + L, n); int nd = d; if (j < L) n[j] = to; else nd = to; add(n, nd, mask, o, i, q[i].dep + 1, from * 4 + e); } else if (m.g[to] == 'W' && j < L) { int n[6]; copy(l, l + L, n); n[j] = 64; add(n, d, mask | 1 << wid[to], o, i, q[i].dep + 1, from * 4 + e); } } } }
  return {-1, (int)q.size(), 0, 0};
}
bool valid(const M &m) { set<int> s(m.logs.begin(), m.logs.end()); s.insert(m.d); if (s.size() != m.logs.size() + 1 || s.count(m.in) || s.count(m.out)) return false; for (int p : s) if (m.g[p] != '.') return false; if (m.g[m.in] != '.' || m.g[m.out] != '.') return false; int w = 0; for (int i = 0; i < N; i++) if (m.g[i] == 'W') { w++; for (int d = 0; d < 4; d++) { int t = nb(i, d); if (t >= 0 && m.g[t] == 'W') return false; } } if (w > 13) return false; for (auto [p, d] : m.sp) { if (m.g[p] != '.' && m.g[p] != 'W') return false; for (int c = p; c >= 0; c = nb(c, d)) { if (c == m.in) return false; if (m.g[c] == '/') break; int t = nb(c, d); if (t < 0 && c == m.out) return false; } } return true; }
int main(int c, char **v) {
  if (c == 5) { ifstream f(v[1]); string r; getline(f, r); M m; m.d = 0; for (int y = 0; y < S; y++) { getline(f, r); for (int x = 0; x < S; x++) { int p = y * S + x; m.g[p] = r[x]; if (r[x] == 'L') m.logs.push_back(p), m.g[p] = '.'; if (r[x] == 'd') m.d = p, m.g[p] = '.'; if (r[x] == 'A') m.fx = x > 0, m.fy = y; } } int p, d; while (f >> p >> d) m.sp.push_back({p, d}); m.in = atoi(v[2]); m.out = atoi(v[3]); Res q = solve(m, 4000000); printf("%d", q.push); for (int t : trace_) printf(" %d", t); puts(""); return 0; }
  int seed = atoi(v[1]); double secs = atof(v[2]); int in = atoi(v[3]), out = atoi(v[4]), L = atoi(v[5]), T = atoi(v[6]), want = atoi(v[7]); rng.seed(seed); auto t0 = chrono::steady_clock::now(); auto el = [&] { return chrono::duration<double>(chrono::steady_clock::now() - t0).count(); };
  auto cage = [](M &m) { m.g[m.fy * S + (m.fx ? 7 : 0)] = 'A'; m.g[m.fy * S + (m.fx ? 6 : 1)] = 'G'; m.g[(m.fy ? 6 : 1) * S + (m.fx ? 7 : 0)] = '/'; };
  auto make = [&](M &m) { do { fill(m.g, m.g + N, '.'); m.fx = R(2); m.fy = R(2) * 7; cage(m); if (T >= 0) { if (abs((m.fx ? 6 : 1) - out % 8) + abs(m.fy - out / 8) < 4) { m.logs = {0, 0}; m.d = 0; continue; } m.g[T] = 'T'; } m.in = in; m.out = out; m.logs.clear(); for (int i = 0; i < L; i++) m.logs.push_back(R(N)); m.d = R(N); m.sp.clear(); m.sp.push_back(R(2) ? make_pair(R(8), 1) : make_pair(R(8) * 8, 3)); for (int i = 0; i < 9; i++) { int p = R(N); if (m.g[p] == '.') m.g[p] = 'W'; } } while (!valid(m)); };
  M best; Res br{-1, 0, 0, 0}; double bs = -1e9;
  while (el() < secs) { M g; make(g); double cs = -1e9; for (int it = 0; it < 2500 && el() < secs; it++) { M m = g; int k = 1 + R(3); while (k--) { int z = R(10); if (z < 5) { int p = R(N); if (strchr("AGT", m.g[p]) || (p == (m.fy ? 6 : 1) * S + (m.fx ? 7 : 0))) continue; int q = R(10); m.g[p] = q < 5 ? '.' : q < 9 ? 'W' : '/'; } else if (z < 8) m.logs[R(L)] = R(N); else if (z == 8) m.d = R(N); else m.sp[0] = R(2) ? make_pair(R(8), 1) : make_pair(R(8) * 8, 3); }
      if (!valid(m)) continue; int w = 0, st = 0; for (char x : m.g) { w += x == 'W'; st += x == '/'; } if (st > 7) continue; Res r = solve(m, 60000); double s; if (r.push < 0) s = -50; else { s = -0.4 * abs(r.push - want) + 3 * r.fill + 5 * min(r.shade, 1) + 1.2 * min(w, 11) + 0.5 * log2(r.n); if (r.push >= want / 2) { M a = m; a.sp.clear(); Res q = solve(a, 60000); if (q.push >= 0 && q.push + 3 < r.push) s += 6; } }
      if (s >= cs || exp((s - cs) / 1.0) * 1000 > R(1000)) { g = m; cs = s; if (s > bs) { bs = s; best = m; br = r; } } } }
  printf("%d %d %d %d\n", br.push, br.n, br.fill, br.shade); string g(best.g, N); for (int p : best.logs) g[p] = 'L'; g[best.d] = 'd'; for (int y = 0; y < S; y++) puts(g.substr(y * S, S).c_str()); for (auto [p, d] : best.sp) printf("%d %d\n", p, d);
}
