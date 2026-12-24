/* Başlangıç sayfasının görselleri: branşın örnek hareketi, iskelet ve açılarla. Gerçek sporcu görüntüsü kullanılmaz. */
(root => {
'use strict';
const W = 1280, HH = 720, ix = DR.ix;
// Çıta üstündeki sırtüstü geçiş; konumlar elle çizilmiş örnek duruştur, ölçüm değildir
const FLOP = { nose: [842, 322], ls: [760, 318], rs: [756, 312], le: [716, 372], re: [708, 262], lw: [646, 356], rw: [640, 236], lh: [636, 262], rh: [632, 258], lk: [522, 312], rk: [534, 286], la: [470, 420], ra: [492, 400], lhe: [476, 442], rhe: [500, 422], lt: [424, 424], rt: [446, 408] };
const kare = { frames: [{ t: 0, p: YG.J.map(k => [...FLOP[k], 1]) }] };
function atlama(c, yazi) {
  const f = kare.frames[0], L = DR.line; DR.scene.okculuk(c, 0);
  c.fillStyle = '#1d5560'; c.beginPath(); c.roundRect(700, 540, 470, 112, 14); c.fill(); c.fillStyle = '#2b7380'; c.beginPath(); c.roundRect(700, 530, 470, 34, 12); c.fill();
  L(c, [[250, 652], [250, 300]], 12, '#dbe8e7'); L(c, [[1010, 652], [1010, 300]], 12, '#8fb0b1'); L(c, [[250, 346], [1010, 346]], 9, '#ffd166'); c.setLineDash([4, 16]); c.lineCap = 'round'; c.strokeStyle = '#ffffff70'; c.lineWidth = 4; c.beginPath(); c.moveTo(300, 600); c.quadraticCurveTo(590, -40, 900, 500); c.stroke(); c.setLineDash([]);
  DR.athlete(c, 'atletizm', f, kare);
  // Baş, sırtüstü geçişe uygun: yüz yukarı, tepe ileri
  const [x, y] = [FLOP.nose[0] - 16, FLOP.nose[1] + 6]; c.fillStyle = '#cbd8d6'; c.beginPath(); c.arc(x, y, 35, 0, 7); c.fill(); c.beginPath(); c.ellipse(x - 6, y - 34, 6, 8, 0, 0, 7); c.fill(); c.fillStyle = '#33585f'; c.beginPath(); c.ellipse(x + 3, y + 3, 35, 35, 0, -Math.PI * .3, Math.PI * .72); c.fill();
  DR.skeleton(c, f, W); if (yazi) DR.label(c, [650, 180], 'kalça çıtanın üstünde', 1);
}
const S = {}, get = s => S[s] ||= (() => { const m = SAMPLE.make[s](); return { ...m, bb: m.bb }; })();
function kareCiz(c, s, i) {
  if (s === 'atlama') return atlama(c); const m = get(s), f = m.frames[i % m.frames.length]; DR.scene[s](c, f.t); DR.athlete(c, s, f, m); if (s === 'yuzme') DR.scene.yuzmeF(c, f.t); DR.skeleton(c, f, W);
}
// Kart görseli: sporcunun çevresinden 4:3 kesit
const AN = { atletizm: .12, gures: .42, okculuk: .2, yuzme: .3, bisiklet: .3 };
function kart(el, s) {
  const b = document.createElement('canvas'); b.width = W; b.height = HH; const n = s === 'atlama' ? 1 : get(s).frames.length, i = Math.floor(n * (AN[s] || 0)); kareCiz(b.getContext('2d'), s, i);
  const p = (s === 'atlama' ? kare : get(s)).frames[i].p, X = p.map(q => q[0]), Y = p.map(q => q[1]), a = el.width / el.height, gen = Math.max(...X) - Math.min(...X), h = Math.min(HH, Math.max((Math.max(...Y) - Math.min(...Y)) * 1.36, gen * 1.25 / a, 400)), w = h * a, cx = (Math.min(...X) + Math.max(...X)) / 2, cy = (Math.min(...Y) + Math.max(...Y)) / 2 - h * .04;
  el.getContext('2d').drawImage(b, Math.max(0, Math.min(W - w, cx - w / 2)), Math.max(0, Math.min(HH - h, cy - h / 2)), w, h, 0, 0, el.width, el.height);
}
let on = 'atletizm', t0 = 0, son = -1;
function ciz(cv, t, dur) { const m = on === 'atlama' ? null : get(on), i = m ? Math.floor((t - t0) / 1000 * (dur ? 0 : on === 'okculuk' || on === 'yuzme' ? .8 : .3) * m.fps + m.frames.length * AN[on]) % m.frames.length : 0; if (son === on + i) return; son = on + i; kareCiz(cv.getContext('2d'), on, i); }
root.BASLA = { kart, ornek: el => atlama(el.getContext('2d'), true), ciz, sec: s => { on = s; t0 = performance.now(); } };
})(globalThis);
