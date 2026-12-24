#include <bits/stdc++.h>
using namespace std;
typedef unsigned long long u;
const int W = 25, H = 20, N = W * H; int DV[4] = {-W, W, -1, 1};
mt19937 rng; int R(int n) { return rng() % n; }
struct M { char g[N]; int d[3], hero, T; int goal[3][2]; bool lock[N]; };
struct St { int h, sand, d[3]; };
struct Info { int fly, ride; };
inline int belt(char c) { return c == '^' ? 0 : c == 'v' ? 1 : c == '<' ? 2 : c == '>' ? 3 : -1; }
inline bool walk(char c) { return c == '.' || c == 'g' || belt(c) >= 0; }
inline bool sink(char c) { return c == 'S' || c == 'h'; }
struct Sim { const M &m; St s; Info f{0, 0}; bool dead = false, lost = false;
  bool occ(int t) { return s.d[0] == t || s.d[1] == t || s.d[2] == t; }
  bool canPush(int t) { return !occ(t) && t != m.T && (walk(m.g[t]) || sink(m.g[t])); }
  void pushTo(int k, int t, int dir) { int from = s.d[k]; (void)from; s.d[k] = t; char c = m.g[t]; if (sink(c)) { lost = true; return; } if (c != 'g') return; int z = land(t, dir); if (z < 0 || z == s.h || !canPush(z)) return; f.fly++; pushTo(k, z, dir); }
  int land(int t, int dir) { int far = -1; for (int i = 1; i <= 3; i++) { int c = t + DV[dir] * i; if (i < 3 && (occ(c) || c == m.T)) return -1; char g = m.g[c]; if (!(walk(g) || sink(g))) { if (g == 'G' || g == 'f' || i == 1) return -1; break; } far = c; if (i == 3) break; if (i == 1) far = -1; } return far; }
  bool ok(int t) { return !occ(t) && t != m.T && (walk(m.g[t]) || sink(m.g[t])); }
  void heroTo(int t, int dir) { s.h = t; if (m.g[t] == 'h') { dead = true; return; } if (m.g[t] != 'g') return; int z = land(t, dir); if (z < 0 || occ(z) || z == m.T || !(walk(m.g[z]) || m.g[z] == 'S')) return; f.fly++; heroTo(z, dir); }
  int find(int t) { for (int i = 0; i < 3; i++) if (s.d[i] == t) return i; return -1; }
  bool step(int dir) { int t = s.h + DV[dir]; char c = m.g[t]; if (t == m.T || !(walk(c) || sink(c))) return false; int k = find(t); if (k >= 0) { int b = t + DV[dir]; if (!canPush(b)) return false; pushTo(k, b, dir); if (lost) return true; } heroTo(t, dir); if (dead) return true; if (m.g[s.h] == 'S') { if (++s.sand >= 2) { dead = true; return true; } } else s.sand = 0;
    for (int it = 0; it < 60; it++) { bool ch = false; for (int i = 0; i < 3; i++) { int b = belt(m.g[s.d[i]]); if (b < 0) continue; int z = s.d[i] + DV[b]; if (z == s.h || !canPush(z)) continue; pushTo(i, z, b); if (lost) return true; ch = true; } int b = belt(m.g[s.h]); if (b >= 0) { int z = s.h + DV[b]; int q = find(z); if (z != m.T && (walk(m.g[z]) || sink(m.g[z]))) { bool go = true; if (q >= 0) { int y = z + DV[b]; if (belt(m.g[z]) >= 0 || !canPush(y)) go = false; else { pushTo(q, y, b); if (lost) return true; } } if (go) { f.ride++; heroTo(z, b); if (dead) return true; ch = true; } } } if (!ch) return true; } lost = true; return true; } };
struct Res { int len, n, dead, fly, ride, best; string sol; };
Res solve(const M &m, int cap) {
  struct Q { u k; int par; char mv; unsigned char fl, rd; }; static vector<Q> q; static unordered_set<u> seen; q.clear(); seen.clear(); vector<int> dep; Res r{-1, 0, 0, 0, 0, 0, ""};
  auto enc = [](St s) { sort(s.d, s.d + 3); return (u)s.h | (u)s.sand << 9 | (u)s.d[0] << 10 | (u)s.d[1] << 19 | (u)s.d[2] << 28; };
  St a{m.hero, 0, {m.d[0], m.d[1], m.d[2]}}; q.push_back({enc(a), -1, 0, 0, 0}); seen.insert(q[0].k);
  for (size_t i = 0; i < q.size(); i++) { u k = q[i].k; St s{(int)(k & 511), (int)(k >> 9 & 1), {(int)(k >> 10 & 511), (int)(k >> 19 & 511), (int)(k >> 28 & 511)}}; int c = 0; for (int j = 0; j < 3; j++) { bool z = false; for (int e = 0; e < 3; e++) if (s.d[e] == m.goal[j][0] || s.d[e] == m.goal[j][1]) z = true; c += z; } bool near = false; for (int e = 0; e < 4; e++) if (s.h + DV[e] == m.T) near = true; r.best = max(r.best, c * 2 + (c == 3 && near));
    if (c == 3 && near) { for (int j = i; q[j].par >= 0; j = q[j].par) { r.sol += q[j].mv; r.fly += q[j].fl; r.ride += q[j].rd; } reverse(r.sol.begin(), r.sol.end()); r.len = r.sol.size(); break; }
    if ((int)q.size() > cap) break;
    for (int e = 0; e < 4; e++) { Sim x{m, s}; if (!x.step(e)) continue; if (x.dead) { r.dead++; continue; } if (x.lost) continue; u z = enc(x.s); if (seen.insert(z).second) q.push_back({z, (int)i, "UDLR"[e], (unsigned char)min(9, x.f.fly), (unsigned char)min(20, x.f.ride)}); } }
  r.n = q.size(); return r; }
int isl(int x, int y) { return (x - 1) % 5 < 3 && (y - 1) % 5 < 3; }
int main(int c, char **v) {
  if (c == 2) { ifstream f(v[1]); string r; getline(f, r); getline(f, r); M m; int k = 0, j = 0; for (int y = 0; y < H; y++) { getline(f, r); for (int x = 0; x < W; x++) { int t = y * W + x; m.g[t] = r[x]; if (r[x] == 'd') m.d[k++] = t, m.g[t] = '.'; if (r[x] == '@') m.hero = t, m.g[t] = '.'; if (r[x] == 'T') m.T = t; } } for (int t = 0; t < N; t++) if (m.g[t] == 'A') { int fx = m.g[t + 1] == 'G' ? 1 : -1, dy = m.g[t + W] == 'f' ? W : -W; m.goal[j][0] = t + 2 * fx; m.goal[j++][1] = t + fx + dy; } Res r2 = solve(m, 3000000); printf("%d n=%d dead=%d fly=%d ride=%d best=%d\n%s\n", r2.len, r2.n, r2.dead, r2.fly, r2.ride, r2.best, r2.sol.c_str()); return 0; }
  rng.seed(atoi(v[1])); double secs = atof(v[2]); auto t0 = chrono::steady_clock::now(); auto el = [&] { return chrono::duration<double>(chrono::steady_clock::now() - t0).count(); };
  auto cellOf = [](int i, int x, int y) { return (1 + (i / 5) * 5 + y) * W + 1 + (i % 5) * 5 + x; };
  auto make = [&](M &m) { memset(m.lock, 0, N); for (int y = 0; y < H; y++) for (int x = 0; x < W; x++) { char &z = m.g[y * W + x]; if (!x || !y || x == W - 1 || y == H - 1) { z = '/'; m.lock[y * W + x] = true; } else if (isl(x, y)) z = R(6) ? '.' : 'g'; else z = R(5) ? 'S' : R(2) ? 'h' : "^v<>"[R(4)]; } vector<int> p(20); iota(p.begin(), p.end(), 0); shuffle(p.begin(), p.end(), rng);
    for (int j = 0; j < 3; j++) { int fx = R(2), fy = R(2); auto at = [&](int x, int y) { return cellOf(p[j], fx ? 2 - x : x, fy ? 2 - y : y); }; m.g[at(0, 0)] = 'A'; m.g[at(1, 0)] = 'G'; m.g[at(0, 1)] = 'f'; m.goal[j][0] = at(2, 0); m.goal[j][1] = at(1, 1); for (int z : {at(0, 0), at(1, 0), at(0, 1), at(2, 0), at(1, 1)}) m.lock[z] = true; m.g[at(2, 0)] = m.g[at(1, 1)] = '.'; m.d[j] = cellOf(p[3 + j], R(3), R(3)); m.g[m.d[j]] = '.'; }
    m.T = cellOf(p[6], 1, 1); m.g[m.T] = 'T'; m.lock[m.T] = true; m.hero = cellOf(p[6], 0, 1); m.g[m.hero] = '.'; m.lock[m.hero] = true; };
  M best; Res br; double bs = -1e9;
  while (el() < secs) { M g; make(g); double cs = -1e9, t1 = el(); for (int it = 0; el() < secs && it < 200000 && (el() - t1 < secs / 2); it++) { M m = g; int k = 1 + R(4); while (k--) { if (R(8) == 0) { int j = R(3), t; do t = cellOf(R(20), R(3), R(3)); while (m.lock[t]); m.d[j] = t; m.g[t] = '.'; continue; } int t = R(N); if (m.lock[t]) continue; int x = t % W, y = t / W; m.g[t] = isl(x, y) ? (R(10) < 5 ? '.' : R(10) < 7 ? 'g' : R(3) ? "^v<>"[R(4)] : '/') : (R(10) < 5 ? 'S' : R(3) ? "^v<>"[R(4)] : 'h'); }
      bool bad = m.d[0] == m.d[1] || m.d[1] == m.d[2] || m.d[0] == m.d[2]; int ar = 0; for (int j = 0; j < 3; j++) { if (m.g[m.d[j]] != '.' || m.d[j] == m.hero) bad = true; for (auto &q : m.goal) if (q[0] == m.d[j] || q[1] == m.d[j]) bad = true; } for (char z : m.g) ar += belt(z) >= 0; if (bad || ar > 60) continue;
      Res r = solve(m, 60000); double s = r.len < 0 ? r.best * 6 + 0.8 * log2(r.n) - 60 : 1.5 * min(r.fly, 24) + 0.5 * min(r.ride, 30) + 0.25 * min(r.len, 110) + 0.7 * log2(r.n) + 0.8 * log2(1 + r.dead);
      if (s >= cs || exp((s - cs) / 0.7) * 1000 > R(1000)) { g = m; cs = s; if (s > bs) { bs = s; best = m; br = r; } } } }
  for (int j = 0; j < 3; j++) best.g[best.d[j]] = 'd'; best.g[best.hero] = '@'; printf("%d n=%d dead=%d fly=%d ride=%d best=%d\n%s\n", br.len, br.n, br.dead, br.fly, br.ride, br.best, br.sol.c_str()); for (int y = 0; y < H; y++) printf("%.*s\n", W, best.g + y * W); }
