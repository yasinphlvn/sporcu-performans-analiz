// Ölçüm motoru: eklem koordinatlarından olay, açı ve branş ölçütleri üretir. Tarayıcıda ve Node'da çalışır.
(function (root) {
'use strict';
const J = ['nose','ls','rs','le','re','lw','rw','lh','rh','lk','rk','la','ra','lhe','rhe','lt','rt'];
const MP = [0,11,12,13,14,15,16,23,24,25,26,27,28,29,30,31,32];
const DEG = 180 / Math.PI, G = 9.81;
const mean = a => a.length ? a.reduce((s, v) => s + v, 0) / a.length : NaN;
const sd = a => { if (a.length < 2) return NaN; const m = mean(a); return Math.sqrt(a.reduce((s, v) => s + (v - m) ** 2, 0) / (a.length - 1)); };
const median = a => { const b = a.filter(Number.isFinite).sort((x, y) => x - y); return b.length ? (b[(b.length - 1) >> 1] + b[b.length >> 1]) / 2 : NaN; };
const quant = (a, q) => { const b = a.filter(Number.isFinite).sort((x, y) => x - y); return b[Math.min(b.length - 1, Math.max(0, Math.round(q * (b.length - 1))))]; };

// 2. derece Butterworth, ileri ve geri geçiş (faz kayması yok)
function lowpass(x, fs, fc) {
  const n = x.length; if (n < 8 || fc >= fs * 0.45) return x.slice();
  const c = 1 / Math.tan(Math.PI * fc / fs), r = Math.SQRT2, a0 = 1 / (1 + r * c + c * c);
  const b1 = 2 * a0, a1 = 2 * a0 * (1 - c * c), a2 = a0 * (1 - r * c + c * c), pad = Math.min(n - 1, Math.round(fs / 2));
  const run = s => { const o = new Array(s.length); let x1 = s[0], x2 = s[0], y1 = s[0], y2 = s[0];
    for (let i = 0; i < s.length; i++) { const y = a0 * s[i] + b1 * x1 + a0 * x2 - a1 * y1 - a2 * y2; x2 = x1; x1 = s[i]; y2 = y1; y1 = y; o[i] = y; } return o; };
  let e = []; for (let i = pad; i > 0; i--) e.push(2 * x[0] - x[i]); e = e.concat(x); for (let i = 1; i <= pad; i++) e.push(2 * x[n - 1] - x[n - 1 - i]);
  return run(run(e).reverse()).reverse().slice(pad, pad + n);
}
const deriv = (x, fs) => x.map((_, i) => i === 0 ? (x[1] - x[0]) * fs : i === x.length - 1 ? (x[i] - x[i - 1]) * fs : (x[i + 1] - x[i - 1]) * fs / 2);
function angle3(a, b, c) { const u = [a[0] - b[0], a[1] - b[1]], v = [c[0] - b[0], c[1] - b[1]];
  return Math.acos(Math.max(-1, Math.min(1, (u[0] * v[0] + u[1] * v[1]) / (Math.hypot(...u) * Math.hypot(...v) || 1)))) * DEG; }

// Ham kareler (piksel, y aşağı) -> metre, y yukarı, ilerleme yönü +x. Kamera hareketliyse kareler önce ilk karenin düzlemine taşınır (frames[i].cam)
function prepare(frames, fps, opt) {
  const n = frames.length, P = {}, vis = {};
  J.forEach((k, j) => {
    const xs = [], ys = [], v = frames.map(f => f.p ? f.p[j][2] : 0); vis[k] = mean(v);
    const good = i => frames[i].p && v[i] >= 0.3; let last = -1;
    for (let i = 0; i < n; i++) if (good(i)) { const c = frames[i].cam, q = frames[i].p[j], x = c ? c[0] * q[0] - c[1] * q[1] + c[2] : q[0], y = c ? c[1] * q[0] + c[0] * q[1] + c[3] : q[1];
      if (last < 0) for (let q = 0; q < i; q++) { xs[q] = x; ys[q] = y; }
      else for (let q = last + 1; q < i; q++) { const w = (q - last) / (i - last); xs[q] = xs[last] + (x - xs[last]) * w; ys[q] = ys[last] + (y - ys[last]) * w; }
      xs[i] = x; ys[i] = y; last = i; }
    if (last < 0) { P[k] = null; return; }
    for (let q = last + 1; q < n; q++) { xs[q] = xs[last]; ys[q] = ys[last]; }
    const fc = Math.min(opt.sport === 'gures' ? 12 : 9, fps * 0.3); P[k] = { x: lowpass(xs, fps, fc), y: lowpass(ys, fps, fc) };
  });
  if (J.some(k => !P[k])) return null;
  const at = (k, i) => [P[k].x[i], P[k].y[i]], dist = (a, b, i) => Math.hypot(P[a].x[i] - P[b].x[i], P[a].y[i] - P[b].y[i]);
  const idx = [...Array(n).keys()];
  // Ölçek: kalça-diz-ayak bileği uzunluğu boyun yaklaşık 0,491'i kabul edilir; en uzun %20'lik dilim kısalmayı azaltır
  const leg = Math.max(...['l', 'r'].map(s => quant(idx.map(i => dist(s + 'h', s + 'k', i) + dist(s + 'k', s + 'a', i)), 0.8)));
  const mpp = opt.mpp || 0.491 * opt.height / leg;
  let dir;
  if (opt.sport === 'okculuk') { const l = median(idx.map(i => P.lw.x[i] - P.ls.x[i])), r = median(idx.map(i => P.rw.x[i] - P.rs.x[i])); dir = Math.sign(Math.abs(l) > Math.abs(r) ? l : r); }
  else if (opt.sport === 'yuzme') dir = Math.sign(median(idx.map(i => P.nose.x[i] - (P.lh.x[i] + P.rh.x[i]) / 2)));
  else dir = Math.sign(median(idx.map(i => P.lt.x[i] - P.lhe.x[i] + P.rt.x[i] - P.rhe.x[i])));
  dir = dir || 1; const base = Math.max(...J.map(k => quant(P[k].y, 0.98)));
  const M = {}; J.forEach(k => M[k] = { x: P[k].x.map(v => v * dir * mpp), y: P[k].y.map(v => (base - v) * mpp) });
  const mid = (a, b) => ({ x: M[a].x.map((v, i) => (v + M[b].x[i]) / 2), y: M[a].y.map((v, i) => (v + M[b].y[i]) / 2) });
  M.sh = mid('ls', 'rs'); M.hip = mid('lh', 'rh'); M.com = com(M);
  // Ölçüm düzleminden i. karenin pikseline dönüş; çizimler bununla yapılır
  const px = (x, y, i) => { const X = x / (dir * mpp), Y = base - y / mpp, c = frames[i]?.cam; if (!c) return [X, Y]; const d = c[0] * c[0] + c[1] * c[1], u = X - c[2], v = Y - c[3]; return [(c[0] * u + c[1] * v) / d, (c[0] * v - c[1] * u) / d]; };
  return { sport: opt.sport, cal: !!opt.mpp, px, M, n, fps, mpp, dir, vis, base, H: opt.height, near: vis.lk + vis.la >= vis.rk + vis.ra ? 'l' : 'r', at };
}
// Ağırlık merkezi: de Leva (1996) kütle oranları, sadeleştirilmiş 2B model
function com(M) {
  const seg = [['sh', 'hip', .4346, .45], ['nose', 'nose', .0694, 0]];
  for (const s of ['l', 'r']) seg.push([s + 's', s + 'e', .0271, .58], [s + 'e', s + 'w', .0223, .6], [s + 'h', s + 'k', .1416, .41], [s + 'k', s + 'a', .0433, .45], [s + 'he', s + 't', .0137, .44]);
  const W = seg.reduce((a, s) => a + s[2], 0), f = ax => M.nose.x.map((_, i) => seg.reduce((a, [p, q, w, r]) => a + w * (M[p][ax][i] * (1 - r) + M[q][ax][i] * r), 0) / W);
  return { x: f('x'), y: f('y') };
}
const pt = (M, k, i) => [M[k].x[i], M[k].y[i]];
const flex = (M, a, b, c) => M[a].x.map((_, i) => 180 - angle3(pt(M, a, i), pt(M, b, i), pt(M, c, i)));
function curves(R) {
  const { M } = R, c = {};
  for (const s of ['l', 'r']) { c[s + 'Diz'] = flex(M, s + 'h', s + 'k', s + 'a'); c[s + 'Kalca'] = flex(M, s + 's', s + 'h', s + 'k'); c[s + 'Dirsek'] = flex(M, s + 's', s + 'e', s + 'w'); c[s + 'Bilek'] = M.nose.x.map((_, i) => angle3(pt(M, s + 'k', i), pt(M, s + 'a', i), pt(M, s + 't', i))); }
  // Koşuda kalça açısı işaretlidir: uyluk gövde hattının gerisindeyse eksi (ekstansiyon)
  if (R.sport === 'atletizm') for (const s of ['l', 'r']) c[s + 'Kalca'] = M.sh.x.map((_, i) => { const t = Math.atan2(M[s + 'k'].x[i] - M[s + 'h'].x[i], M[s + 'h'].y[i] - M[s + 'k'].y[i]) * DEG, g = Math.atan2(M.sh.x[i] - M.hip.x[i], M.sh.y[i] - M.hip.y[i]) * DEG; return ((t + g + 540) % 360) - 180; });
  c.govde = M.sh.x.map((v, i) => Math.atan2(v - M.hip.x[i], M.sh.y[i] - M.hip.y[i]) * DEG);
  return c;
}
function peaks(x, minGap, minProm) { // yerel tepeler
  const out = []; for (let i = 1; i < x.length - 1; i++) if (x[i] >= x[i - 1] && x[i] > x[i + 1]) {
    const lo = Math.min(...x.slice(Math.max(0, i - minGap), i + 1)), hi = Math.min(...x.slice(i, i + minGap + 1));
    if (x[i] - Math.max(lo, hi) < minProm) continue;
    if (out.length && i - out[out.length - 1] < minGap) { if (x[i] > x[out[out.length - 1]]) out[out.length - 1] = i; } else out.push(i); }
  return out;
}

const detect = {
  atletizm(R) { const { M, n, fps, H } = R, ev = [];
    for (const s of ['l', 'r']) { const low = M.nose.y.map((_, i) => Math.min(M[s + 'he'].y[i], M[s + 't'].y[i])), g = quant(low, .06), on = low.map(v => v < g + .022 * H);
      let st = on[0] ? -1 : null; for (let i = 1; i < n; i++) { if (on[i] && !on[i - 1]) st = i; if (!on[i] && on[i - 1] && st !== null) { if (st > 0 && (i - st) / fps > .06) ev.push({ i: st, type: 'temas', side: s }, { i, type: 'kalkis', side: s }); st = null; } } }
    return ev; },
  gures(R) { const { M, fps, n } = R, vy = deriv(M.com.y, fps), vx = deriv(M.sh.x, fps);
    let pk = 0; for (let i = 0; i < n; i++) if (vx[i] > vx[pk]) pk = i; let st = pk; while (st > 0 && !(vy[st] > -.1 && st < pk && vy.slice(st, pk).some(v => v < -.1))) st--;
    let en = pk; while (en < n - 1 && vx[en] > .75 * vx[pk]) en++; return [{ i: st, type: 'baslangic' }, { i: en, type: 'bitis' }]; },
  okculuk(R) { const { M, fps } = R, d = drawSide(R), v = deriv(M[d + 'w'].x, fps).map((a, i) => { const b = deriv2(M[d + 'w'].y, fps, i); return Math.hypot(a, b); });
    const hold = v.map((s, i) => s < .12 && Math.hypot(M[d + 'w'].x[i] - M.nose.x[i], M[d + 'w'].y[i] - M.nose.y[i]) < .17 * R.H); const ev = []; let run = 0;
    for (let i = 0; i < v.length; i++) { if (hold[i]) run++; else { if (run > fps * .8) { let k = i; while (k < v.length - 1 && v[k + 1] > v[k]) k++; if (v[k] > .35 && M[d + 'w'].x[Math.min(v.length - 1, k + 2)] <= M[d + 'w'].x[Math.max(0, i - 2)] + .02) ev.push({ i: i - run, type: 'ankraj' }, { i, type: 'birakis' }); } run = 0; } }
    return ev; },
  yuzme(R) { const { M, fps } = R, ev = []; for (const s of ['l', 'r']) peaks(M[s + 'w'].x.map((v, i) => v - M[s + 's'].x[i]), Math.round(fps * .5), .25).forEach(i => ev.push({ i, type: 'uzanma', side: s })); return ev; },
  bisiklet(R) { const { M, fps, near: s } = R, y = M[s + 'a'].y; return peaks(y.map(v => -v), Math.round(fps * .3), .12).map(i => ({ i, type: 'aon', side: s })).concat(peaks(y, Math.round(fps * .3), .12).map(i => ({ i, type: 'uon', side: s }))); }
};
const deriv2 = (x, fs, i) => i === 0 || i === x.length - 1 ? 0 : (x[i + 1] - x[i - 1]) * fs / 2;
const drawSide = R => { const e = s => median(R.M[s + 'w'].x.map((v, i) => v - R.M.sh.x[i])); return e('l') > e('r') ? 'r' : 'l'; };
const path = (o, a, b) => { let L = 0; for (let i = a + 1; i < b; i++) L += Math.hypot(o.x[i] - o.x[i - 1], o.y[i] - o.y[i - 1]); return L; };

// Tekrar listesi: her değer kendi karesi (at), tarafı ve ait olduğu tekrarla (rep) saklanır
const L = () => { const a = []; a.add = (v, i, side, rep = i) => { if (Number.isFinite(v)) a.push({ v, i, s: side || '', r: rep }); return a; }; return a; };
const one = (v, i = 0, s) => L().add(v, i, s);
const argmax = (x, a, b) => { let k = a; for (let i = a; i <= b && i < x.length; i++) if (x[i] > x[k]) k = i; return k; };
const argmin = (x, a, b) => { let k = a; for (let i = a; i <= b && i < x.length; i++) if (x[i] < x[k]) k = i; return k; };
const by = (ev, type, side) => ev.filter(e => e.type === type && (!side || e.side === side)).sort((a, b) => a.i - b.i);
// Kulaç döngüsünün evreleri: uzanma -> yakalama -> çekiş (omuz altı) -> itiş sonu -> toparlanma -> uzanma
function strokes(R, ev) {
  const { M, fps } = R, out = [];
  for (const s of ['l', 'r']) { const e = by(ev, 'uzanma', s).map(k => k.i), rel = M[s + 'w'].x.map((v, i) => v - M[s + 's'].x[i]), v = deriv(rel, fps);
    for (let q = 1; q < e.length; q++) { const a = e[q - 1], b = e[q]; let p = -1; for (let i = a + 1; i < b; i++) if (rel[i - 1] > 0 && rel[i] <= 0 && M[s + 'w'].y[i] < M[s + 's'].y[i]) { p = i; break; } if (p < 0) continue;
      const x = argmin(rel, p, b), top = Math.min(...v.slice(a, x + 1)); let c = a; while (c < p && v[c] > .3 * top) c++; out.push({ s, a, c, p, x, t: argmax(M[s + 'w'].y, x, b), b }); } }
  return out.sort((a, b) => a.a - b.a);
}
// Krank açısı (0 = üst ölü nokta, 90 = önde): ayak bileği yörüngesinin merkezine göre
function crank(R) { const a = R.M[R.near + 'a'], cx = (quant(a.x, .02) + quant(a.x, .98)) / 2, cy = (quant(a.y, .02) + quant(a.y, .98)) / 2; return a.x.map((x, i) => (Math.atan2(x - cx, a.y[i] - cy) * DEG + 360) % 360); }

const measure = {
  atletizm(R, C, ev, prm) { const { M, fps, H } = R, td = by(ev, 'temas'), m = {}; if (!td.length) return m;
    const LEG = .491 * H, k = {}; for (const q of ['shank', 'over', 'kneeTD', 'kneeMax', 'osc', 'gct', 'foot', 'vel', 'flight', 'stepLen', 'fmax', 'kleg', 'kvert', 'kneeSw', 'hipExt', 'cad']) k[q] = L();
    for (const [n, e] of td.entries()) { const s = e.side, i = e.i, r = i;
      k.shank.add(Math.atan2(M[s + 'a'].x[i] - M[s + 'k'].x[i], M[s + 'k'].y[i] - M[s + 'a'].y[i]) * DEG, i, s); k.over.add((M[s + 'a'].x[i] - M.com.x[i]) / LEG * 100, i, s); k.kneeTD.add(C[s + 'Diz'][i], i, s); k.foot.add(Math.atan2(M[s + 't'].y[i] - M[s + 'he'].y[i], M[s + 't'].x[i] - M[s + 'he'].x[i]) * DEG, i, s);
      const nx = td[n + 1], step = nx && nx.side !== s ? (nx.i - i) / fps : NaN; if (step > 0) k.cad.add(60 / step, i, s);
      const same = td.find(o => o.side === s && o.i > i), off = by(ev, 'kalkis', s).find(o => o.i > i && (!same || o.i < same.i)); if (!off || (off.i - i) / fps >= .6) continue;
      const tc = (off.i - i) / fps, j = argmax(C[s + 'Diz'], i, off.i); k.kneeMax.add(C[s + 'Diz'][j], j, s, r); const hy = M.hip.y.slice(i, off.i + 1); k.osc.add((Math.max(...hy) - Math.min(...hy)) / H * 100, j, s, r); k.gct.add(tc * 1000, i, s, r);
      // Hız: destekteki ayak yere sabittir, pelvis onun üzerinden bu hızla geçer (koşu bandında da geçerli)
      const a = i + Math.round((off.i - i) * .2), b = i + Math.round((off.i - i) * .8), t = [], x = []; for (let q = a; q <= b; q++) { t.push(q / fps); x.push(M.hip.x[q] - M[s + 'a'].x[q]); } const v = prm.speed > 0 ? prm.speed : t.length > 2 ? linreg(t, x).slope : NaN; k.vel.add(v, i, s, r);
      if (same) { const w = argmax(C[s + 'Diz'], off.i, same.i); k.kneeSw.add(C[s + 'Diz'][w], w, s, r); const h = argmin(C[s + 'Kalca'], i, same.i); k.hipExt.add(-C[s + 'Kalca'][h], h, s, r); }
      if (step > 0) { const tf = step - tc; k.flight.add(tf * 1000, off.i, s, r); k.stepLen.add(v * step, i, s, r);
        // Yay-kütle modeli, Morin ve ark. 2005: yalnız temas ve uçuş süresi, hız, bacak boyu ve kütle
        if (tf > 0 && v > 0) { const F = G * Math.PI / 2 * (tf / tc + 1), dy = F * tc * tc / (Math.PI ** 2) - G * tc * tc / 8, l0 = .53 * H, q = l0 * l0 - (v * tc / 2) ** 2, dl = q > 0 ? l0 - Math.sqrt(q) + dy : NaN; k.fmax.add(F / G, j, s, r); if (dy > 0) k.kvert.add(F * prm.mass / dy / 1000, j, s, r); if (dl > 0) k.kleg.add(F * prm.mass / dl / 1000, j, s, r); } } }
    Object.assign(m, k); m.trunk = one(mean(C.govde), td[0].i); const S = f => mean(k.cad.filter(q => q.s === f).map(q => 60 / q.v)), a = S('l'), b = S('r'); if (a && b) m.asym = one(Math.abs(a - b) / Math.max(a, b) * 100, td[0].i);
    return m; },
  gures(R, C, ev) { const { M, fps, H } = R, a = ev.find(e => e.type === 'baslangic')?.i, b = ev.find(e => e.type === 'bitis')?.i; if (a === undefined || b === undefined || b <= a) return {}; const v = deriv(M.sh.x, fps), at = s => Math.min(R.n - 1, a + Math.round(s * fps)), pk = argmax(v, a, b), T = trailSide(R, a);
    return { dur: one((b - a) / fps, b), comStart: one(M.com.y[a] / H, a), comEnd: one(M.com.y[b] / H, b), hipEnd: one(M.hip.y[b] / H, b), vPeak: one(v[pk], pk), tPeak: one((pk - a) / fps, pk), v20: one(v[at(.2)], at(.2)), v25: one(v[at(.25)], at(.25)), v30: one(v[at(.3)], at(.3)), drop: one((M.com.y[a] - M.com.y[b]) * 100, b), kneeTrail: one(C[T + 'Diz'][b], b, T), kneeLead: one(C[(T === 'l' ? 'r' : 'l') + 'Diz'][b], b, T === 'l' ? 'r' : 'l'), trunkEnd: one(C.govde[b], b), disp: one(M.sh.x[b] - M.sh.x[a], b) }; },
  okculuk(R, C, ev) { const { M, fps } = R, d = drawSide(R), b = d === 'l' ? 'r' : 'l', rel = by(ev, 'birakis'), m = {}; if (!rel.length) return m;
    const o = {}; for (const q of ['hipSway', 'bowSway', 'post', 'elbow', 'tilt', 'lean', 'hold', 'bowArm', 'drop', 'anchor']) o[q] = L(); const ax = [], ay = [];
    for (const e of rel) { const g = Math.round(.06 * fps), i1 = e.i - g, i0 = Math.max(0, i1 - Math.round(fps)), an = by(ev, 'ankraj').reverse().find(k => k.i < e.i), T = (i1 - i0) / fps, r = e.i, av = f => mean(M.nose.x.slice(i0, i1).map((_, k) => f(i0 + k)));
      o.hipSway.add(path(M.hip, i0, i1) / T * 1000, i1, '', r); o.bowSway.add(path(M[b + 'w'], i0, i1) / T * 1000, i1, '', r); const p1 = Math.min(R.n, e.i + Math.round(.5 * fps)); o.post.add(path(M.hip, e.i, p1) / ((p1 - e.i) / fps) * 1000, e.i, '', r); o.drop.add((M[b + 'w'].y[i1] - Math.min(...M[b + 'w'].y.slice(e.i, Math.min(R.n, e.i + Math.round(.25 * fps))))) * 100, e.i, '', r);
      o.elbow.add(av(i => { const w = pt(M, d + 'w', i), l = pt(M, d + 'e', i), t = pt(M, b + 'w', i); return (Math.atan2(l[1] - w[1], w[0] - l[0]) - Math.atan2(w[1] - t[1], t[0] - w[0])) * DEG; }), i1, d, r); o.bowArm.add(av(i => C[b + 'Dirsek'][i]), i1, b, r);
      o.tilt.add(av(i => Math.atan2(M[b + 's'].y[i] - M[d + 's'].y[i], M[b + 's'].x[i] - M[d + 's'].x[i]) * DEG), i1, '', r); o.lean.add(av(i => C.govde[i]), i1, '', r); if (an) o.hold.add((e.i - an.i) / fps, an.i, '', r);
      ax.push(av(i => M[d + 'w'].x[i] - M.nose.x[i])); ay.push(av(i => M[d + 'w'].y[i] - M.nose.y[i])); }
    if (rel.length > 1) { const mx = mean(ax), my = mean(ay); rel.forEach((e, q) => o.anchor.add(Math.hypot(ax[q] - mx, ay[q] - my) * 1000, e.i - Math.round(.06 * fps), d, e.i)); o.anchor.total = Math.hypot(sd(ax), sd(ay)) * 1000; } if (o.hold.length > 1) { const h = o.hold.map(q => q.v); m.holdCV = one(sd(h) / mean(h) * 100, rel[0].i); }
    return Object.assign(m, o); },
  yuzme(R, C, ev, prm) { const { M, fps, H } = R, m = {}, st = strokes(R, ev), k = {}; for (const q of ['pull', 'cyc', 'glide', 'pullT', 'pushT', 'recT', 'reach', 'idc']) k[q] = L();
    for (const s of ['l', 'r']) { const e = by(ev, 'uzanma', s).map(q => q.i); for (let q = 1; q < e.length; q++) k.cyc.add((e[q] - e[q - 1]) / fps, e[q - 1], s); }
    for (const q of st) { const T = q.b - q.a; k.pull.add(180 - C[q.s + 'Dirsek'][q.p], q.p, q.s, q.a); k.glide.add((q.c - q.a) / T * 100, q.a, q.s); k.pullT.add((q.p - q.c) / T * 100, q.c, q.s, q.a); k.pushT.add((q.x - q.p) / T * 100, q.p, q.s, q.a); k.recT.add((q.b - q.x) / T * 100, q.x, q.s, q.a); k.reach.add((M[q.s + 'w'].x[q.a] - M[q.s + 's'].x[q.a]) / H * 100, q.a, q.s);
      const o = st.filter(z => z.s !== q.s).sort((a, b) => Math.abs(a.x - q.c) - Math.abs(b.x - q.c))[0]; if (o && Math.abs(o.x - q.c) < T * .4) k.idc.add((o.x - q.c) / T * 100, q.c, q.s, q.a); }
    const body = M.sh.x.map((v, i) => Math.atan2(M.sh.y[i] - M.hip.y[i], v - M.hip.x[i]) * DEG), md = median(body); m.body = one(md, body.reduce((a, v, i) => Math.abs(v - md) < Math.abs(body[a] - md) ? i : a, 0));
    if (k.cyc.length) { const T = mean(k.cyc.map(q => q.v)), sr = 60 / T; m.sr = one(sr, k.cyc[0].i); if (prm.speed > 0) { m.sl = one(prm.speed * T, k.cyc[0].i); m.si = one(prm.speed * m.sl[0].v, k.cyc[0].i); } const kd = peaks(M.la.y.map((v, i) => v - M.ra.y[i]), Math.max(3, Math.round(fps * .12)), .06); if (kd.length > 2) { m.kick = one(2 * T * fps * (kd.length - 1) / (kd[kd.length - 1] - kd[0]), kd[0]); m.kickAmp = one((quant(M.la.y.map((v, i) => v - M.hip.y[i]), .95) - quant(M.la.y.map((v, i) => v - M.hip.y[i]), .05)) * 100, kd[0]); } }
    delete k.cyc; return Object.assign(m, k); },
  bisiklet(R, C, ev) { const { M } = R, s = R.near, b = by(ev, 'aon').map(e => e.i), u = by(ev, 'uon').map(e => e.i), m = {}; if (!b.length) return m; const L1 = (f, a) => { const l = L(); a.forEach(i => l.add(f(i), i, s)); return l; };
    m.kneeBDC = L1(i => C[s + 'Diz'][i], b); if (u.length) { m.kneeTDC = L1(i => C[s + 'Diz'][i], u); m.hipTDC = L1(i => 180 - C[s + 'Kalca'][i], u); }
    if (b.length > 1) { m.rpm = one(60 * R.fps * (b.length - 1) / (b[b.length - 1] - b[0]), b[0]); const an = crank(R), f = L(); for (let q = 0; q < u.length; q++) { const e = u[q + 1] ?? Math.min(R.n - 1, u[q] + Math.round(R.fps * 60 / m.rpm[0].v)); let k = -1; for (let i = u[q]; i < e; i++) if (k < 0 && an[i] >= 90 && an[i] < 180) k = i; if (k > 0) f.add((M[s + 'k'].x[k] - (M[s + 't'].x[k] * .75 + M[s + 'he'].x[k] * .25)) * 100, k, s, u[q]); } m.kneeFwd = f; m.rock = one((quant(M.hip.y, .97) - quant(M.hip.y, .03)) * 1000, b[0]); }
    m.torso = one(90 - mean(C.govde), b[0]); m.ankle = one(quant(C[s + 'Bilek'], .97) - quant(C[s + 'Bilek'], .03), b[0]); m.elbow = one(median(C[s + 'Dirsek']), b[0], s); return m; }
};
const trailSide = (R, i) => R.M.la.x[i] < R.M.ra.x[i] ? 'l' : 'r';
// Kayıt denetimi: hareket beklenen tekniğe benzemiyorsa hüküm verilmez. Eşikler çalışma varsayımıdır.
function check(frames, R, sport, ev, m) {
  const { M, vis } = R, w = [], out = (k, lo, hi) => m[k] && (m[k].v < lo || m[k].v > hi), found = frames.filter(f => f.p).length / frames.length;
  if (found < .7) w.push('Kişi karelerin önemli bölümünde bulunamadı.');
  const need = sport === 'okculuk' ? ['lw', 'rw', 'lh', 'rh'] : sport === 'yuzme' ? ['nose', 'lh'] : sport === 'bisiklet' ? ['h', 'k', 'a'].map(k => R.near + k) : ['lh', 'rh', 'lk', 'rk', 'la', 'ra'];
  if (need.some(k => vis[k] < .4)) w.push('Ölçüm için gereken eklemler net görünmüyor.');
  if (sport !== 'okculuk' && median(M.sh.x.map((_, i) => Math.abs(M.ls.x[i] - M.rs.x[i]) / (Math.hypot(M.sh.x[i] - M.hip.x[i], M.sh.y[i] - M.hip.y[i]) || 1))) > .5) w.push('Kamera yandan değil, önden veya çapraz görünüyor.');
  if (sport === 'atletizm') { const td = ev.filter(e => e.type === 'temas').sort((a, b) => a.i - b.i), on = s => { const a = Array(R.n).fill(false); for (const e of td.filter(e => e.side === s)) { const o = ev.filter(k => k.type === 'kalkis' && k.side === s && k.i > e.i).sort((a, b) => a.i - b.i)[0]; if (o) a.fill(true, e.i, o.i); } return a; };
    if (td.length < 4) w.push('Dörtten az adım bulundu.'); if (out('cad', 130, 330)) w.push('Adım sıklığı koşu için olası aralığın dışında.');
    if (td.some((e, i) => i && e.side === td[i - 1].side)) w.push('Sağ ve sol adımlar sırayla algılanmadı.');
    const L = on('l'), Rr = on('r'), any = L.filter((v, i) => v || Rr[i]).length, both = L.filter((v, i) => v && Rr[i]).length; if (any && both / any > .1) w.push('İki ayak aynı anda yerde; hareket koşu değil, yürüyüş olabilir.'); }
  if (sport === 'gures' && (out('disp', .15, 2.5) || out('dur', .15, 1.5) || out('vPeak', .8, 6))) w.push('İleri hücum hareketi bulunamadı ya da olaylar yanlış karede.');
  if (sport === 'yuzme' && out('body', -40, 40)) w.push('Gövde yatay değil; kayıt serbest stil yüzmeye benzemiyor.');
  if (sport === 'yuzme' && out('sr', 10, 90)) w.push('Kulaç sıklığı olası aralığın dışında.');
  if (sport === 'bisiklet' && (!m.rpm || out('rpm', 30, 180))) w.push('Düzenli pedal döngüsü bulunamadı.');
  return w;
}
function analyse(frames, fps, opt, events) {
  const R = prepare(frames, fps, opt); if (!R) return null; const C = curves(R), ev = events || detect[opt.sport](R), raw = measure[opt.sport](R, C, ev, { mass: 70, ...opt.params }), m = {};
  for (const k in raw) { const a = raw[k].map(q => q.v); if (a.length) m[k] = { v: raw[k].total ?? mean(a), sd: raw[k].total === undefined ? sd(a) : NaN, n: a.length, list: [...raw[k]] }; }
  if (m.cad) m.cad.v = 60 / mean(m.cad.list.map(q => 60 / q.v));
  return { R, C, events: ev, m, warn: [...(opt.cam === 'belirsiz' ? ['Kamera hareket ediyor ve hareketi güvenle hesaplanamadı. Kamerayı sabitle ya da arkada belirgin nesneler olan bir çekim kullan.'] : []), ...check(frames, R, opt.sport, ev, m)] };
}

// ---- Performans hesapları ----
const linreg = (x, y) => { const mx = mean(x), my = mean(y); let a = 0, b = 0, c = 0; x.forEach((v, i) => { a += (v - mx) * (y[i] - my); b += (v - mx) ** 2; c += (y[i] - my) ** 2; }); const s = a / b; return { slope: s, icept: my - s * mx, r2: a * a / (b * c) }; };
const perf = {
  jump(t, m, hpo) { const h = G * t * t / 8, F = hpo > 0 ? m * G * (h / hpo + 1) : NaN, v = Math.sqrt(G * h / 2); return { h, F, v, P: F * v, Prel: F * v / m }; },
  sprint(splits, m, H) { // x(t)=Vmax*(t+tau*e^(-t/tau))-Vmax*tau ; en küçük kareler
    const d = splits.filter(s => s[0] > 0 && s[1] > 0); if (d.length < 3) return null; let best = { e: Infinity };
    const fit = tau => { const f = d.map(s => s[1] + tau * Math.exp(-s[1] / tau) - tau), V = f.reduce((a, q, i) => a + q * d[i][0], 0) / f.reduce((a, q) => a + q * q, 0); return { tau, V, e: f.reduce((a, q, i) => a + (V * q - d[i][0]) ** 2, 0) }; };
    for (let tau = .4; tau < 2.6; tau += .002) { const r = fit(tau); if (r.e < best.e) best = r; }
    const k = .5 * 1.204 * .9 * .2025 * H ** .725 * m ** .425 * .266, F = [], V = []; for (let t = 0; t <= d[d.length - 1][1]; t += .02) { const v = best.V * (1 - Math.exp(-t / best.tau)); V.push(v); F.push((best.V / best.tau * Math.exp(-t / best.tau) * m + k * v * v) / m); }
    const L = linreg(V, F), F0 = L.icept, V0 = -F0 / L.slope; return { Vmax: best.V, tau: best.tau, F0, V0, Pmax: F0 * V0 / 4, rmse: Math.sqrt(best.e / d.length), V, F, d, n: d.length }; },
  critical(pts) { const p = pts.filter(q => q[0] > 0 && q[1] > 0); if (p.length < 2 || new Set(p.map(q => q[1])).size < 2) return null; const L = linreg(p.map(q => q[1]), p.map(q => q[0])); return { cs: L.slope, d: L.icept, r2: L.r2, p }; },
  swft(a, b, c, h0, h1) { const n = a + b + c; return n > 0 && h0 > 0 && h1 > 0 ? { n, idx: (h0 + h1) / n } : null; },
  idc(t) { const [rs, re, ls, le, rs2] = t, T = rs2 - rs; return T > 0 && t.every(Number.isFinite) ? { idc: ((re - ls) + (le - rs2)) / 2 / T * 100, T } : null; },
  week(l) { const m = mean(l), s = sd(l), tot = l.reduce((a, b) => a + b, 0); return { tot, mean: m, mono: s > 0 ? m / s : NaN, strain: s > 0 ? tot * m / s : NaN }; },
  group(a) { const mx = mean(a.map(p => p[0])), my = mean(a.map(p => p[1])); return { mx, my, sx: sd(a.map(p => p[0])), sy: sd(a.map(p => p[1])), r: mean(a.map(p => Math.hypot(p[0] - mx, p[1] - my))) }; },
  trials(a) { const m = mean(a), s = sd(a); return { m, s, cv: s / m * 100 }; }
};
root.YG = { J, MP, G, DEG, mean, sd, median, quant, analyse, perf, angle3, lowpass, deriv, strokes, crank, by, argmax, argmin, drawSide, trailSide };
})(typeof window !== 'undefined' ? window : globalThis);
