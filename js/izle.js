/* Sporcu izleyici: seçilen kişiyi yakın kadrajda izler, kamera hareketini arka plandan hesaplar.
   Her kare ayrı aranır; böylece zamansal yumuşatmanın yarattığı gecikme oluşmaz. */
(root => {
'use strict';
const med = a => { const b = [...a].sort((x, y) => x - y); return b.length ? b[b.length >> 1] : 0; };

// ---- Kamera hareketi: gri karede köşe parçaları eşlenir, benzerlik dönüşümü (kayma, ölçek, dönme) RANSAC ile bulunur ----
function gray(ctx, w, h) { const d = ctx.getImageData(0, 0, w, h).data, g = new Float32Array(w * h); for (let i = 0; i < g.length; i++) g[i] = .3 * d[i * 4] + .59 * d[i * 4 + 1] + .11 * d[i * 4 + 2]; return g; }
function corners(g, w, h, skip, C = 18) {
  const out = [];
  for (let cy = 10; cy + C < h - 10; cy += C) for (let cx = 10; cx + C < w - 10; cx += C) { let best = 0, bx = 0, by = 0;
    for (let y = cy; y < cy + C; y += 2) for (let x = cx; x < cx + C; x += 2) { let a = 0, b = 0, c = 0; for (let v = -2; v <= 2; v++) for (let u = -2; u <= 2; u++) { const i = (y + v) * w + x + u, dx = g[i + 1] - g[i - 1], dy = g[i + w] - g[i - w]; a += dx * dx; b += dx * dy; c += dy * dy; } const s = (a + c) / 2 - Math.sqrt(((a - c) / 2) ** 2 + b * b); if (s > best) { best = s; bx = x; by = y; } }
    if (best > 1500 && !skip.some(r => bx > r[0] && bx < r[2] && by > r[1] && by < r[3])) out.push([bx, by, best]); }
  return out.sort((a, b) => b[2] - a[2]).slice(0, 140);
}
function match(g0, g1, w, h, pts, guess) {
  const R = 4, S = 9, out = [];
  for (const [x, y] of pts) { let m0 = 0; for (let v = -R; v <= R; v++) for (let u = -R; u <= R; u++) m0 += g0[(y + v) * w + x + u]; m0 /= 81; const gx = Math.round(guess[0]), gy = Math.round(guess[1]); let b1 = 1e12, b2 = 1e12, bx = 0, by = 0; const E = new Map();
    for (let dy = gy - S; dy <= gy + S; dy++) for (let dx = gx - S; dx <= gx + S; dx++) { const X = x + dx, Y = y + dy; if (X < R || Y < R || X >= w - R || Y >= h - R) continue; let e = 0, m1 = 0; for (let v = -R; v <= R; v += 2) for (let u = -R; u <= R; u += 2) m1 += g1[(Y + v) * w + X + u]; m1 /= 25; for (let v = -R; v <= R && e < b2; v++) for (let u = -R; u <= R; u++) { const q = g0[(y + v) * w + x + u] - m0 - g1[(Y + v) * w + X + u] + m1; e += q * q; } E.set(dx * 1000 + dy, e); if (e < b1) { if (Math.abs(dx - bx) + Math.abs(dy - by) > 2) b2 = b1; b1 = e; bx = dx; by = dy; } else if (e < b2 && Math.abs(dx - bx) + Math.abs(dy - by) > 2) b2 = e; }
    if (b1 > 81 * 260 || b1 > .8 * b2) continue; const sub = (l, r) => (Number.isFinite(l) && Number.isFinite(r) && l + r - 2 * b1 > 0 ? Math.max(-.5, Math.min(.5, .5 * (l - r) / (l + r - 2 * b1))) : 0);
    out.push([x, y, x + bx + sub(E.get((bx - 1) * 1000 + by), E.get((bx + 1) * 1000 + by)), y + by + sub(E.get(bx * 1000 + by - 1), E.get(bx * 1000 + by + 1))]); }
  return out;
}
// [a, b, tx, ty]: x' = a x - b y + tx, y' = b x + a y + ty
const ap = (T, x, y) => [T[0] * x - T[1] * y + T[2], T[1] * x + T[0] * y + T[3]];
function fit(m) { let n = m.length, sx = 0, sy = 0, su = 0, sv = 0; for (const [x, y, u, v] of m) { sx += x; sy += y; su += u; sv += v; } sx /= n; sy /= n; su /= n; sv /= n; let A = 0, B = 0, D = 0; for (const [x, y, u, v] of m) { const p = x - sx, q = y - sy, r = u - su, s = v - sv; A += p * r + q * s; B += p * s - q * r; D += p * p + q * q; } const a = D ? A / D : 1, b = D ? B / D : 0; return [a, b, su - a * sx + b * sy, sv - b * sx - a * sy]; }
function motion(m) {
  if (m.length < 8) return null; let best = [], sd = 7; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647, inl = (T, t) => m.filter(q => { const [u, v] = ap(T, q[0], q[1]); return Math.hypot(u - q[2], v - q[3]) < t; });
  for (let k = 0; k < 160; k++) { const i = Math.floor(rnd() * m.length), j = Math.floor(rnd() * m.length); if (i === j || Math.hypot(m[i][0] - m[j][0], m[i][1] - m[j][1]) < 25) continue; const T = fit([m[i], m[j]]); if (Math.abs(Math.hypot(T[0], T[1]) - 1) > .12) continue; const q = inl(T, 1.2); if (q.length > best.length) best = q; }
  if (best.length < 8 || best.length < m.length * .3) return null; const T = fit(best); return { T, n: best.length, r: best.length / m.length };
}
class Camera { constructor(w, h) { this.k = Math.min(1, 416 / Math.max(w, h)); this.w = Math.round(w * this.k); this.h = Math.round(h * this.k); this.c = document.createElement('canvas'); this.c.width = this.w; this.c.height = this.h; this.x = this.c.getContext('2d', { willReadFrequently: true }); this.g = null; this.v = [0, 0]; }
  // Önceki kareden bu kareye dönüşümü kaynak pikselinde verir; bulunamazsa null
  next(src, person) { this.x.drawImage(src, 0, 0, this.w, this.h); const g = gray(this.x, this.w, this.h); let out = null;
    if (this.g) { const k = this.k, sk = person ? [[(person.x - person.s * .6) * k, (person.y - person.s * .7) * k, (person.x + person.s * .6) * k, (person.y + person.s * .7) * k]] : [], M = motion(match(this.g, g, this.w, this.h, corners(this.g, this.w, this.h, sk), this.v)) || (this.v[0] || this.v[1] ? motion(match(this.g, g, this.w, this.h, corners(this.g, this.w, this.h, sk), [0, 0])) : null);
      if (M) { const cx = this.w / 2, cy = this.h / 2, q = ap(M.T, cx, cy); this.v = [q[0] - cx, q[1] - cy]; out = { T: [M.T[0], M.T[1], M.T[2] / k, M.T[3] / k], n: M.n, r: M.r }; } }
    this.g = g; return out; } }

// ---- Kişi izleme ----
const boxOf = p => { const X = p.map(q => q[0]), Y = p.map(q => q[1]), x0 = Math.min(...X), x1 = Math.max(...X), y0 = Math.min(...Y), y1 = Math.max(...Y); return { x: (x0 + x1) / 2, y: (y0 + y1) / 2, s: Math.max(x1 - x0, y1 - y0) * 1.12 }; };
// Gövde merkezi, kolların savrulmasından kutu merkezine göre daha az etkilenir
const core = p => [(p[1][0] + p[2][0] + p[7][0] + p[8][0]) / 4, (p[1][1] + p[2][1] + p[7][1] + p[8][1]) / 4];
class Tracker {
  constructor(L, w, h, map, LV) { Object.assign(this, { L, LV, w, h, map, miss: 0, ts: 0 }); const mk = n => { const c = document.createElement('canvas'); c.width = c.height = n; return [c, c.getContext('2d', { willReadFrequently: true })]; }; [this.c, this.x] = mk(448); [this.pc, this.pp] = mk(160); this.x.imageSmoothingQuality = 'high'; }
  look(src, cx, cy, S, rot, live) { const x = this.x, N = 448, k = N / S; x.setTransform(1, 0, 0, 1, 0, 0); x.fillStyle = '#555'; x.fillRect(0, 0, N, N); x.translate(N / 2, N / 2); x.rotate(rot); x.scale(k, k); x.drawImage(src, -cx, -cy, this.w, this.h); this.light(); // Canlı kip: model bir önceki pozun yerinden devam eder. Zaman damgası saniye saniye ilerletilir ki modelin kendi yumuşatması kareler arasında gecikme yaratmasın
    let r; if (live) { this.LV.detectForVideo(this.c, this.ts += 1000).close?.(); r = this.LV.detectForVideo(this.c, this.ts += 1000); } else r = this.L.detect(this.c); const c = Math.cos(-rot), s = Math.sin(-rot);
    const out = r.landmarks.map(l => this.map.map(j => { const u = (l[j].x - .5) * S, v = (l[j].y - .5) * S; return [cx + u * c - v * s, cy + u * s + v * c, l[j].visibility ?? 1]; })); r.close?.(); return out; }
  // Karanlık çekimde kadraj aydınlatılır (kendisiyle toplanır), yoksa model kişiyi bulamıyor
  light() { const x = this.x, d = x.getImageData(150, 100, 148, 248).data; let m = 0, n = 0; for (let i = 0; i < d.length; i += 64) { m += .3 * d[i] + .59 * d[i + 1] + .11 * d[i + 2]; n++; } m /= n; this.lum = m; let g = Math.min(2.5, 105 / Math.max(m, 1)) - 1; if (g < .15) return; const M = x.getTransform(); x.setTransform(1, 0, 0, 1, 0, 0); this.pp.setTransform(1, 0, 0, 1, 0, 0); if (!this.tc) { this.tc = document.createElement('canvas'); this.tc.width = this.tc.height = 448; } const t = this.tc.getContext('2d'); t.drawImage(this.c, 0, 0); x.globalCompositeOperation = 'lighter'; while (g > .02) { x.globalAlpha = Math.min(1, g); x.drawImage(this.tc, 0, 0); g -= 1; } x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; x.setTransform(M); }
  // Gövde dokusu: bir önceki karedeki kişi parçasındaki köşelerin ortanca kayması
  patch(src, cx, cy, S) { const x = this.pp, k = 160 / S; x.setTransform(1, 0, 0, 1, 0, 0); x.fillStyle = '#555'; x.fillRect(0, 0, 160, 160); x.setTransform(k, 0, 0, k, 80 - cx * k, 80 - cy * k); x.drawImage(src, 0, 0, this.w, this.h); return gray(x, 160, 160); }
  flow(src, cx, cy) { const o = this.old; if (!o) return null; const g = this.patch(src, cx, cy, o.S), C = corners(o.g, 160, 160, [], 9).filter(p => Math.abs(p[0] - 80) < 24 && Math.abs(p[1] - 80) < 42), m = match(o.g, g, 160, 160, C, [0, 0]); if (m.length < 4) return null; const dx = m.map(q => q[2] - q[0]), dy = m.map(q => q[3] - q[1]), a = med(dx), b = med(dy), ok = m.filter((_, i) => Math.hypot(dx[i] - a, dy[i] - b) < 4).length; return ok >= 4 && ok > m.length * .45 ? [a * o.S / 160, b * o.S / 160] : null; }
  start(x, y, s) { this.b = { x, y, s }; this.v = [0, 0]; this.miss = 0; this.rot = 0; this.old = null; this.first = true; this.tor = 0; }
  // cam: önceki kareden bu kareye kamera dönüşümü
  step(src, cam) { const b = this.b, T = cam?.T, m = T ? ap(T, b.x, b.y) : [b.x, b.y], zoom = T ? Math.hypot(T[0], T[1]) : 1, s = b.s * zoom; let px = m[0] + this.v[0], py = m[1] + this.v[1]; const f = this.flow(src, px, py); if (f && Math.hypot(...f) < .12 * s) { px += f[0]; py += f[1]; }
    const lim = this.first ? .3 : .2 + Math.min(.15, this.miss * .02), size = this.first ? .4 : .45, cand = [];
    // Aynı kare farklı kadrajlarla ölçülür; boyu, gövdesi ve yeri tutarlı adayların eklem ortancası alınır
    const scan = (q, rot, oy = 0, ox = 0, live = false) => { for (const p of this.look(src, px + ox * s, py + oy * s, s * q, rot, live)) { const c = core(p), z = boxOf(p), d = Math.hypot(c[0] - px, c[1] - py) / s, r = Math.abs(Math.log(z.s / s)), t = Math.hypot((p[1][0] + p[2][0] - p[7][0] - p[8][0]) / 2, (p[1][1] + p[2][1] - p[7][1] - p[8][1]) / 2) / s; if (d > lim || r > size) continue; const k = 1.5 * d + .5 * r + (this.tor ? 1.2 * Math.abs(t - this.tor) : 0); if (k < (this.first ? 1.3 : .42)) cand.push({ p, c, z, t, rot, k }); } };
    const sure = () => cand.filter(c => c.k < .17).length > 1; if (this.LV) scan(1.7, this.rot, 0, 0, true); const live = cand[0]?.k < .2 && !this.first; if (!live) for (const q of [2.1, 1.7, 2.6]) if (!sure()) scan(q, this.rot);
    if (!live && !sure() && !this.first && (this.miss < 3 || this.miss % 3 === 0)) { for (const [q, oy, ox] of [[1.5, -.1, 0], [2, -.2, 0], [1.9, .15, 0], [1.6, 0, .15], [1.6, 0, -.15], [3.2, 0, 0]]) { scan(q, this.rot, oy, ox); if (sure()) break; } if (!sure()) for (const r of [90, -90, 45, -45, 180]) { scan(2.1, r * Math.PI / 180); if (sure()) break; } }
    let best = null; if (cand.length) { cand.sort((a, b) => a.k - b.k); const e = cand[0], near = cand.filter(c => c.k < e.k + .08 && c.p.reduce((a, q, i) => a + Math.hypot(q[0] - e.p[i][0], q[1] - e.p[i][1]), 0) / 17 / s < .06), p = e.p.map((q, i) => { const X = near.map(c => c.p[i]); return X.length < 2 ? q : X.length === 2 ? [0, 1, 2].map(k => (X[0][k] + X[1][k]) / 2) : [0, 1, 2].map(k => med(X.map(u => u[k]))); }), sp = near.length > 1 ? p.map((q, i) => Math.max(...near.map(c => Math.hypot(c.p[i][0] - q[0], c.p[i][1] - q[1]))) / s) : null; best = { p, c: core(p), z: boxOf(p), rot: e.rot, t: e.t, sp }; }
    // Canlı kip yanlış yere takıldıysa boş kare verilir; model aramaya baştan başlar
    if (this.LV && !live) { this.x.setTransform(1, 0, 0, 1, 0, 0); this.x.fillStyle = '#555'; this.x.fillRect(0, 0, 448, 448); this.LV.detectForVideo(this.c, this.ts += 1000).close?.(); }
    if (best) this.tor = this.tor ? this.tor + .1 * (best.t - this.tor) : best.t; this.spread = best?.sp || null;
    // Konum: poz bulunduysa gövde merkezi, bulunamadıysa doku kayması ve son hız
    const at = best ? best.c : [px, py], nv = [at[0] - m[0], at[1] - m[1]], cap = .22 * s, l = Math.hypot(...nv) || 1, g = best ? .5 : f ? .4 : 0, c = Math.min(1, cap / l); if (!this.first) this.v = [this.v[0] + g * (nv[0] * c - this.v[0]), this.v[1] + g * (nv[1] * c - this.v[1])]; if (!best && !f) this.v = [this.v[0] * .9, this.v[1] * .9];
    this.miss = best ? 0 : this.miss + 1; if (best) this.rot = best.rot; this.b = { x: at[0], y: at[1], s: best ? s + (this.first ? .3 : .08) * (best.z.s - s) : s }; this.first = !best && this.first; const S = this.b.s * .62; this.old = { S, g: this.patch(src, at[0], at[1], S) }; return best ? best.p : null; }
}
// Sağ-sol karışması: her karede bacak ve kol çiftleri için "olduğu gibi / yer değiştir" seçimi, hareketin sürekliliğine göre (Viterbi)
function unswap(F, idx, cams) {
  const n = F.length, on = []; F.forEach((p, i) => { if (p) on.push(i); }); if (on.length < 3) return 0; const get = (i, sw) => idx.map(([l, r]) => (sw ? [F[i][r], F[i][l]] : [F[i][l], F[i][r]])), rel = i => core(F[i]);
  let S = [0, .15], bk = []; for (let q = 1; q < on.length; q++) { const i = on[q], h = on[q - 1], c1 = rel(i), c0 = rel(h), z = boxOf(F[i]).s, N = [1e18, 1e18], b = [0, 0]; for (const t of [0, 1]) for (const u of [0, 1]) { const A = get(h, u), B = get(i, t); let e = 0; for (let k = 0; k < idx.length; k++) for (const w of [0, 1]) e += Math.min(.6, Math.hypot(B[k][w][0] - c1[0] - A[k][w][0] + c0[0], B[k][w][1] - c1[1] - A[k][w][1] + c0[1]) / z); const v = S[u] + e / (i - h) + (t ? .02 : 0); if (v < N[t]) { N[t] = v; b[t] = u; } } S = N; bk.push(b); }
  let t = S[1] < S[0] ? 1 : 0, c = 0; for (let q = on.length - 1; q >= 0; q--) { if (t) { c++; const p = F[on[q]]; for (const [l, r] of idx) [p[l], p[r]] = [p[r], p[l]]; } if (q) t = bk[q - 1][t]; } return c;
}
root.IZLE = { Camera, Tracker, ap, fit, motion, unswap, boxOf, core, med };
})(globalThis);
