// ÖRNEK VERİ: gerçek bir sporcu değildir. Beş branş için matematiksel modelle üretilmiş iskelet hareketi.
(function (root) {
'use strict';
const W = 1280, HH = 720, S = 300, GY = 640, H = 1.75, L1 = .43, L2 = .43;
// Dönemsel kübik (Catmull-Rom) ara değerleme: k = [[faz, değer], ...]
function loop(k, u) { u = ((u % 1) + 1) % 1; const n = k.length; let i = n - 1; while (i > 0 && k[i][0] > u) i--; if (k[0][0] > u) i = n - 1;
  const g = j => { const q = ((j % n) + n) % n, o = Math.floor(j / n); return [k[q][0] + o, k[q][1]]; }; let uu = u; if (k[0][0] > u) uu += 1;
  const [t0, a] = g(i - 1), [t1, b] = g(i), [t2, c] = g(i + 1), [t3, d] = g(i + 2), h = t2 - t1, s = (uu - t1) / h, m1 = (c - a) / (t2 - t0) * h, m2 = (d - b) / (t3 - t1) * h;
  return (2 * s ** 3 - 3 * s * s + 1) * b + (s ** 3 - 2 * s * s + s) * m1 + (-2 * s ** 3 + 3 * s * s) * c + (s ** 3 - s * s) * m2; }
const ease = s => { s = Math.max(0, Math.min(1, s)); return s * s * s * (10 - 15 * s + 6 * s * s); };
function track(k, t) { if (t <= k[0][0]) return k[0][1]; for (let i = 1; i < k.length; i++) if (t <= k[i][0]) return k[i - 1][1] + (k[i][1] - k[i - 1][1]) * ease((t - k[i - 1][0]) / (k[i][0] - k[i - 1][0])); return k[k.length - 1][1]; }
// İki halkalı ters kinematik; b = +1 eklem öne, -1 arkaya bükülür
function ik(a, c, l1, l2, b) { let dx = c[0] - a[0], dy = c[1] - a[1], d = Math.hypot(dx, dy), m = (l1 + l2) * .9995; if (d > m) { dx *= m / d; dy *= m / d; d = m; }
  const q = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - q * q)); return { m: [a[0] + dx * q / d - b * dy * h / d, a[1] + dy * q / d + b * dx * h / d], e: [a[0] + dx, a[1] + dy] }; }
const foot = (a, deg) => { const r = deg * Math.PI / 180, f = (l, o) => [a[0] + l * Math.cos(r) - o * Math.sin(r), a[1] + l * Math.sin(r) + o * Math.cos(r)]; return [f(-.05, -.07), f(.17, -.07)]; };
const polar = (a, l, deg) => [a[0] + l * Math.sin(deg * Math.PI / 180), a[1] + l * Math.cos(deg * Math.PI / 180)];
function pack(o, ox) { return YG.J.map(k => [ox + o[k][0] * S, GY - o[k][1] * S, 1]); }
const noise = (t, s) => Math.sin(t * 5.1 + s) * .5 + Math.sin(t * 9.7 + 2.1 * s) * .3 + Math.sin(t * 17.3 + 3.7 * s) * .2;

const make = {
  atletizm() { const fps = 100, T = .73, fr = [], n = 292;
    const ax = [[0,.33],[.12,.05],[.24,-.24],[.36,-.47],[.46,-.52],[.58,-.28],[.72,.14],[.84,.42],[.93,.42]], ay = [[0,.075],[.12,.075],[.24,.085],[.36,.20],[.46,.36],[.58,.46],[.72,.36],[.84,.23],[.93,.12]], fa = [[0,8],[.08,0],[.22,0],[.36,-52],[.5,-85],[.65,-55],[.85,5],[.94,12]];
    for (let i = 0; i < n; i++) { const t = i / fps, u = t / T, o = {}, hip = [0, .895 - .033 * Math.cos(4 * Math.PI * (u - .15))], lean = 7, sh = polar(hip, .5, lean); o.nose = [sh[0] + .11, sh[1] + .22];
      for (const [s, ph, off] of [['l', 0, .012], ['r', .508, -.012]]) { const p = u + ph, a = [loop(ax, p) + .012 * noise(t * .55, ph * 9), loop(ay, p) + .003 * noise(t * .6, 4 + ph * 9)], h = [hip[0] + off, hip[1]], k = ik(h, a, L1, L2, 1), [he, to] = foot(k.e, loop(fa, p));
        const sw = Math.cos(2 * Math.PI * (p - .95)), sx = [sh[0] - off, sh[1]], e = polar(sx, .3, 180 + 38 * sw + 8), w = polar(e, .25, 180 + 38 * sw - 82); Object.assign(o, { [s + 'h']: h, [s + 'k']: k.m, [s + 'a']: k.e, [s + 'he']: he, [s + 't']: to, [s + 's']: sx, [s + 'e']: e, [s + 'w']: w }); }
      fr.push({ t, p: pack(o, 640) }); }
    return { fps, frames: fr }; },
  bisiklet() { const fps = 60, rpm = 76, n = 240, fr = [], bb = [0, .36], hip = [-.24, 1.076];
    for (let i = 0; i < n; i++) { const t = i / fps, o = {}, lean = 47 + .8 * noise(t * .5, 2), sh = polar(hip, .5, lean), bar = [.52, 1.07]; o.nose = [sh[0] + .2, sh[1] + .15];
      for (const [s, ph] of [['l', 0], ['r', Math.PI]]) { const th = 2 * Math.PI * rpm / 60 * t + ph, ped = [bb[0] + .17 * Math.sin(th), bb[1] + .17 * Math.cos(th)], fa = -14 - 9 * Math.sin(th + 2.4) + 1.6 * noise(t * .4, 3), r = fa * Math.PI / 180, an = [ped[0] - .13 * Math.cos(r) - .09 * Math.sin(r), ped[1] - .13 * Math.sin(r) + .09 * Math.cos(r)];
        const h = [hip[0], hip[1]], k = ik(h, an, L1, L2, 1), [he, to] = foot(k.e, fa), arm = ik(sh, bar, .3, .27, -1); Object.assign(o, { [s + 'h']: h, [s + 'k']: k.m, [s + 'a']: k.e, [s + 'he']: he, [s + 't']: to, [s + 's']: sh, [s + 'e']: arm.m, [s + 'w']: arm.e }); }
      fr.push({ t, p: pack(o, 640) }); }
    return { fps, frames: fr, bb, hip }; },
  yuzme() { const fps = 50, T = 1.32, n = 330, fr = [];
    const wx = [[0,.55],[.12,.5],[.3,.3],[.42,.02],[.55,-.32],[.64,-.44],[.78,-.12],[.9,.36]], wy = [[0,-.06],[.12,-.16],[.3,-.36],[.42,-.42],[.55,-.27],[.64,-.02],[.78,.27],[.9,.16]];
    for (let i = 0; i < n; i++) { const t = i / fps, u = t / T, o = {}, tr = 15, r = tr * Math.PI / 180, hip = [-.15, 1.12 + .008 * Math.sin(4 * Math.PI * u)], sh = [hip[0] + .5 * Math.cos(r), hip[1] + .5 * Math.sin(r)]; o.nose = [sh[0] + .23, sh[1] - .01];
      for (const [s, ph] of [['l', 0], ['r', .5]]) { const p = u + ph, w = [sh[0] + loop(wx, p + .012 * noise(t * .4, ph * 7)), sh[1] + loop(wy, p) + (s === 'r' ? .035 * Math.max(0, Math.sin(2 * Math.PI * (p - .1))) : 0) + .01 * noise(t * .5, ph * 5)], rec = ((p % 1) + 1) % 1 > .62, a = ik(sh, w, .3, .27, rec ? 1 : -1);
        const kick = Math.sin(2 * Math.PI * (3 * u) + (s === 'r' ? Math.PI : 0)), th = -188 + 10 * kick, kd = polar(hip, L1, 90 + th + 0), kn = [hip[0] - L1 * Math.cos((6 + 9 * kick) * Math.PI / 180), hip[1] - L1 * Math.sin((6 + 9 * kick) * Math.PI / 180)], sg = 8 + 13 * Math.sin(2 * Math.PI * 3 * u + (s === 'r' ? Math.PI : 0) - .9), an = [kn[0] - L2 * Math.cos(sg * Math.PI / 180), kn[1] - L2 * Math.sin(sg * Math.PI / 180)];
        const fr2 = (sg + 14) * Math.PI / 180; Object.assign(o, { [s + 'h']: hip, [s + 'k']: kn, [s + 'a']: an, [s + 'he']: [an[0] - .02, an[1] + .05], [s + 't']: [an[0] - .19 * Math.cos(fr2), an[1] - .19 * Math.sin(fr2)], [s + 's']: sh, [s + 'e']: a.m, [s + 'w']: a.e }); }
      fr.push({ t, p: pack(o, 640) }); }
    return { fps, frames: fr, params: { speed: 1.38 } }; },
  okculuk() { const fps = 50, D = 5.2, shots = 3, n = Math.round(D * shots * fps), fr = [], av = [[0, 0], [.021, -.015], [-.013, .019]];
    for (let i = 0; i < n; i++) { const t = i / fps, q = Math.min(shots - 1, Math.floor(t / D)), u = t - q * D, o = {}, amp = [1, 1.7, 1.2][q], sw = .0035 * amp;
      const hip = [sw * noise(t, 1), .93], sh = [hip[0] - .02 + sw * noise(t, 2), 1.43]; o.nose = [sh[0] + .05, 1.62]; o.lh = [hip[0] + .1, .93]; o.rh = [hip[0] - .1, .93]; o.la = [.21, .08]; o.ra = [-.21, .08];
      for (const s of ['l', 'r']) { const k = ik(o[s + 'h'], o[s + 'a'], L1, L2, s === 'l' ? -1 : 1); o[s + 'k'] = k.m; o[s + 'a'] = k.e; o[s + 'he'] = [o[s + 'a'][0] - .02, .02]; o[s + 't'] = [o[s + 'a'][0] + (s === 'l' ? .08 : -.08), .01]; }
      const up = ease(u / .8) * (1 - ease((u - 4.5) / .6)), dr = ease((u - .8) / 1.1), rel = 4.1 + [0, -.35, .12][q], fol = u > rel ? ease((u - rel) / .14) * (1 - ease((u - 4.5) / .5)) : 0;
      o.ls = [sh[0] + .18, sh[1] + .012 * up]; o.rs = [sh[0] - .18, sh[1] + .035 * dr * up]; const bow = [o.ls[0] + .2 + .36 * up, o.ls[1] - .5 + .51 * up]; if (up > .9) { bow[0] += .005 * amp * noise(t, 4); bow[1] += .006 * amp * noise(t, 5) - (u > rel ? .03 * fol : 0); }
      const anc = [o.nose[0] - .045 + av[q][0], o.nose[1] - .115 + av[q][1]], start = [bow[0] - .1, bow[1]], w = [start[0] + (anc[0] - start[0]) * dr - .17 * fol, start[1] + (anc[1] - start[1]) * dr + .01 * fol];
      const L = ik(o.ls, bow, .3, .27, -1), R = ik(o.rs, w, .3, .27, 1), R2 = ik(o.rs, w, .3, .27, -1), r = R.m[1] > R2.m[1] ? R : R2; o.le = L.m; o.lw = L.e; o.rw = r.e; { const f = dr * up, g = [r.e[0] - .265, r.e[1] + .02 + .012 * q]; o.re = [r.m[0] + (g[0] - r.m[0]) * f, r.m[1] + (g[1] - r.m[1]) * f]; } fr.push({ t, p: pack(o, 600), up, dr: u > rel ? 0 : dr * up, shot: q, u, rel }); }
    return { fps, frames: fr, shots }; },
  gures() { const fps = 100, n = 170, fr = [], t0 = .5, d = .47;
    for (let i = 0; i < n; i++) { const t = i / fps, u = (t - t0) / d, o = {}, hx = (u <= 0 ? 0 : u < 1 ? .4 * u ** 2.4 : .4 + .14 * (1 - Math.exp(-(t - t0 - d) / .07))) + (u < 0 ? .008 * Math.sin(t * 9) : 0), hy = track([[0, .765], [t0 - .02, .765], [t0 + d * .95, .43], [1.25, .46], [1.7, .58]], t), lean = track([[0, 47], [t0, 47], [t0 + d * .6, 58], [t0 + d, 52], [1.7, 32]], t);
      const hip = [hx, hy], sh = polar(hip, .5, lean); o.nose = [sh[0] + .17, sh[1] + .17 - .03 * ease(u)]; const lead = [track([[0, .16], [t0 + .06, .16], [t0 + d * .85, .74]], t), .075 + (u > .1 && u < .85 ? .09 * Math.sin((u - .1) / .75 * Math.PI) : 0)], trail = [track([[0, -.34], [t0 + d * .9, -.34], [1.4, .02]], t), .085 + .05 * ease(u)];
      for (const [s, a, f] of [['l', lead, 0], ['r', trail, -28 * ease(u) - 6]]) { const k = ik(hip, a, L1, L2, 1), [he, to] = foot(k.e, f), hand = [track([[0, sh[0] + .34], [t0, sh[0] + .36], [t0 + d, sh[0] + .42]], t), track([[0, .92], [t0, .92], [t0 + d * .8, .5], [1.7, .52]], t) + (s === 'l' ? .05 : -.04)], w = ik(sh, hand, .3, .27, -1); Object.assign(o, { [s + 'h']: hip, [s + 'k']: k.m, [s + 'a']: k.e, [s + 'he']: he, [s + 't']: to, [s + 's']: sh, [s + 'e']: w.m, [s + 'w']: w.e }); }
      fr.push({ t, p: pack(o, 430) }); }
    return { fps, frames: fr }; }
};
root.SAMPLE = { W, HH, S, GY, H, make };
})(typeof window !== 'undefined' ? window : globalThis);
