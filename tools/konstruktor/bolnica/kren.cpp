#include <bits/stdc++.h>
using namespace std;
typedef unsigned long long u;
const int CX = 12, CY = 8, W = 2 * CX + 1, H = 2 * CY + 1;
int DV[4] = {-W, W, -1, 1};
struct M { char g[W * H]; int ob[3]; int crate; int P, Q, U, V, g1, g2; };
mt19937 rng;
int R(int n) { return rng() % n; }
int cellAt(int cx, int cy) { return (2 * cy + 1) * W + 2 * cx + 1; }
int reg(int p) { int x = p % W; return x < 8 ? 0 : x < 16 ? 1 : 2; }
struct Res { int d; string s; int n; int dead; };
static vector<u> tab; static vector<unsigned> used;
Res solve(const M &m, int cap) {
  static vector<u> st; static vector<int> par; static vector<char> mv; static vector<int> dep;
  st.clear(); par.clear(); mv.clear(); dep.clear();
  if (tab.empty()) tab.assign(1 << 20, 0);
  for (auto i : used) tab[i] = 0; used.clear();
  auto add = [&](u k, int p, char c, int d) { unsigned h = (k * 0x9E3779B97F4A7C15ull) >> 44; while (tab[h]) { if (tab[h] == k + 1) return; h = (h + 1) & ((1 << 20) - 1); } tab[h] = k + 1; used.push_back(h); st.push_back(k); par.push_back(p); mv.push_back(c); dep.push_back(d); };
  auto enc = [](const int *o) { return (u)o[0] | (u)o[1] << 10 | (u)o[2] << 20; };
  add(enc(m.ob), -1, 0, 0);
  int a = m.crate == 0 ? 1 : 0, b = m.crate == 2 ? 1 : 2, dead = 0;
  for (size_t i = 0; i < st.size() && (int)st.size() < cap; i++) {
    int o[3] = {(int)(st[i] & 1023), (int)(st[i] >> 10 & 1023), (int)(st[i] >> 20 & 1023)};
    if ((o[a] == m.g1 && o[b] == m.g2) || (o[a] == m.g2 && o[b] == m.g1)) { string s; for (int k = i; par[k] >= 0; k = par[k]) s += mv[k]; reverse(s.begin(), s.end()); return {dep[i], s, (int)st.size(), dead}; }
    for (int d = 0; d < 4; d++) {
      int q[3] = {o[0], o[1], o[2]}, ord[3] = {0, 1, 2}, D = DV[d]; bool bad = false;
      auto key = [&](int i) { int x = o[i] % W, y = o[i] / W; return d == 0 ? y : d == 1 ? -y : d == 2 ? x : -x; };
      stable_sort(ord, ord + 3, [&](int i, int j) { return key(i) < key(j); });
      for (int z = 0; z < 3 && !bad; z++) { int k = ord[z]; for (;;) { int t = q[k] + D; char c = m.g[t]; if (c == '/') break; if (q[0] == t || q[1] == t || q[2] == t) break; if (t == m.U && q[m.crate] != m.P) break; if (t == m.V && q[m.crate] != m.Q) break; q[k] = t; if (c == 'W') { bad = true; break; } } }
      if (bad) { dead++; continue; }
      u k = enc(q); if (k != st[i]) add(k, i, "^v<>"[d], dep[i] + 1);
    }
  }
  return {-1, "", (int)st.size(), dead};
}
void fresh(M &m, double braid) {
  memset(m.g, '/', sizeof m.g);
  vector<char> z(CX * CY);
  for (int r = 0; r < 3; r++) { vector<pair<int, int>> s{{r * 4 + R(4), R(CY)}}; z[s[0].second * CX + s[0].first] = 1; m.g[cellAt(s[0].first, s[0].second)] = '.';
    while (s.size()) { auto [x, y] = s.back(); vector<int> o; int dx[4] = {0, 0, -1, 1}, dy[4] = {-1, 1, 0, 0}; for (int d = 0; d < 4; d++) { int a = x + dx[d], b = y + dy[d]; if (a < r * 4 || a >= r * 4 + 4 || b < 0 || b >= CY || z[b * CX + a]) continue; o.push_back(d); } if (o.empty()) { s.pop_back(); continue; } int d = o[R(o.size())], a = x + dx[d], b = y + dy[d]; z[b * CX + a] = 1; m.g[cellAt(x, y) + DV[d]] = '.'; m.g[cellAt(a, b)] = '.'; s.push_back({a, b}); } }
  for (int y = 1; y < H - 1; y++) for (int x = 1; x < W - 1; x++) if ((x + y) % 2 && x != 8 && x != 16 && m.g[y * W + x] == '/' && R(1000) < braid * 1000) m.g[y * W + x] = '.';
}
int cr(int r) { return cellAt(r * 4 + R(4), R(CY)); }
void place(M &m) { m.U = (2 * R(CY) + 1) * W + 8; m.V = (2 * R(CY) + 1) * W + 16; m.g[m.U] = m.g[m.V] = '.'; }
bool valid(const M &m) { set<int> s{m.ob[0], m.ob[1], m.ob[2], m.P, m.Q}; if (s.size() < 5 || m.ob[0] > m.ob[1] || m.ob[1] > m.ob[2]) return false; for (int p : {m.ob[0], m.ob[1], m.ob[2], m.P, m.Q, m.g1, m.g2, m.U, m.V}) if (m.g[p] != '.') return false; return abs(m.g1 - m.g2) / W >= 4; }
void rnd(M &m, int braid) { do { fresh(m, braid / 100.0); place(m); int c = cr(0); int a = cr(0), b = cr(0); int t[3] = {c, a, b}; sort(t, t + 3); copy(t, t + 3, m.ob); m.crate = find(t, t + 3, c) - t; m.P = cr(0); m.Q = cr(0); m.g1 = cellAt(CX - 1, R(CY)); m.g2 = cellAt(CX - 1, R(CY)); } while (!valid(m)); }
void mut(M &m) {
  int k = R(12);
  if (k < 6) { for (;;) { int x = 1 + R(W - 2), y = 1 + R(H - 2); if ((x + y) % 2 == 0 || x == 8 || x == 16) continue; char &c = m.g[y * W + x]; c = c == '/' ? '.' : '/'; break; } }
  else if (k == 6) { int p = cr(R(3)); m.g[p] = m.g[p] == '.' ? 'W' : '.'; }
  else if (k == 7) { int c = m.ob[m.crate], a = m.ob[(m.crate + 1) % 3], b = m.ob[(m.crate + 2) % 3]; int *w[3] = {&c, &a, &b}; *w[R(3)] = cr(0); int t[3] = {c, a, b}; sort(t, t + 3); copy(t, t + 3, m.ob); m.crate = find(t, t + 3, c) - t; }
  else if (k == 8) m.P = cr(0); else if (k == 9) m.Q = cr(0);
  else if (k == 10) { m.g[m.U] = m.g[m.V] = '/'; place(m); }
  else (R(2) ? m.g1 : m.g2) = cellAt(CX - 1, R(CY));
}
int waters(const M &m) { return count(m.g, m.g + W * H, 'W'); }
int lost(const M &m) { vector<char> z(W * H); vector<int> q{m.ob[0]}; z[m.ob[0]] = 1; for (size_t i = 0; i < q.size(); i++) for (int d : DV) { int t = q[i] + d; if (m.g[t] != '/' && !z[t]) { z[t] = 1; q.push_back(t); } } return W * H - count(m.g, m.g + W * H, '/') - q.size(); }
int main(int c, char **v) {
  int seed = atoi(v[1]), secs = atoi(v[2]), want = atoi(v[3]); rng.seed(seed); auto t0 = chrono::steady_clock::now(); auto el = [&] { return chrono::duration<double>(chrono::steady_clock::now() - t0).count(); };
  M best; Res br{-1}; double bs = -1;
  while (el() < secs * 0.15 || br.d < 0) { M m; rnd(m, 20); Res r = solve(m, 60000); if (br.d < 0 || abs(r.d - want) < abs(br.d - want)) { if (r.d < 0) continue; best = m; br = r; } if (el() > secs) return 0; }
  M cur = best; bs = -1e9; double cs = bs;
  while (el() < secs) { M m = cur; int n = 1 + R(3); while (n--) mut(m); if (!valid(m) || waters(m) > 7) continue; Res r = solve(m, 200000); if (r.d < 0) continue; double s = -0.5 * abs(r.d - want) + 0.4 * min(waters(m), 6) + 0.6 * log2(1 + r.dead) + 0.8 * log2(r.n) - 0.8 * lost(m); double T = 0.6; if (s >= cs || exp((s - cs) / T) * 1000 > R(1000)) { cur = m; cs = s; if (s > bs) { bs = s; best = m; br = r; } } }
  string g(best.g, W * H); g[best.P] = 'P'; g[best.Q] = 'Q'; g[best.U] = 'U'; g[best.V] = 'V'; for (int i = 0; i < 3; i++) g[best.ob[i]] = i == best.crate ? 'c' : 'd';
  printf("%d %s %d %d\n", br.d, br.s.c_str(), br.n, br.dead); for (int y = 0; y < H; y++) printf("%s%s\n", g.substr(y * W, W).c_str(), (y * W + W - 2 == best.g1 || y * W + W - 2 == best.g2) ? " <" : "");
}
