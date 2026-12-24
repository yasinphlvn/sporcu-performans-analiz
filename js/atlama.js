/* Yüksek atlama: kare ve eklem işaretlemeye dayalı ölçüm.
   Ölçek, bilinen çıta yüksekliği ile iki direkten kurulur; bu yüzden elde çevrilen kamerada da çalışır. */
(() => {
const deg = 180 / Math.PI, avg = a => a.reduce((s, v) => s + v, 0) / a.length;
const angle = (a, b, c) => { const u = [a[0] - b[0], a[1] - b[1]], v = [c[0] - b[0], c[1] - b[1]]; return Math.acos(Math.max(-1, Math.min(1, (u[0] * v[0] + u[1] * v[1]) / Math.hypot(...u) / Math.hypot(...v)))) * deg; };

// ---- Hesap ----
// d: {fps, H (m), L (direk arası m), w (görüntü genişliği px), e: {p0,p1,t0,t1,b}, p: {td:{}, to:{}, bar:{}}, side: 'l'|'r'}
function measure(d) {
  const r = {}, e = d.e, td = d.p.td, to = d.p.to, B = d.p.bar, has = (o, ...k) => o && k.every(x => o[x]), sec = (a, b) => e[a] != null && e[b] != null && e[b] > e[a] ? (e[b] - e[a]) / d.fps : null;
  r.pen = sec('p0', 'p1'); r.fly = sec('p1', 't0'); r.con = sec('t0', 't1'); r.err = 1.4 / d.fps;
  if (has(td, 'om', 'ka', 'di', 'bi')) { const s = Math.sign(td.bi[0] - td.ka[0]) || 1; r.lean = Math.atan2((td.ka[0] - td.om[0]) * s, td.ka[1] - td.om[1]) * deg; r.kneeTd = angle(td.ka, td.di, td.bi); }
  if (has(to, 'om', 'ka', 'di', 'bi')) { r.kneeTo = angle(to.ka, to.di, to.bi); r.trunkTo = Math.abs(Math.atan2(to.ka[0] - to.om[0], to.ka[1] - to.om[1]) * deg); }
  if (has(B, 'lc', 'lt', 'rc', 'rt') && d.H > 0) {
    const sl = (B.lt[1] - B.lc[1]) / d.H, sr = (B.rt[1] - B.rc[1]) / d.H;
    if (sl > 5 && sr > 5 && B.rc[0] - B.lc[0] > 10) {
      // Düşey düzlemde ölçek (1/derinlik) görüntü x'i boyunca doğrusal değişir
      const at = x => { const q = (x - B.lc[0]) / (B.rc[0] - B.lc[0]); return { s: sl + (sr - sl) * q, y: B.lc[1] + (B.rc[1] - B.lc[1]) * q }; };
      if (B.ka) { const a = at(B.ka[0]); if (a.s > 5) { r.over = (a.y - B.ka[1]) / a.s; r.hip = d.H + r.over; if (B.d1 && B.d2) r.knees = (B.ka[1] - avg([B.d1[1], B.d2[1]])) / a.s; } }
      const cx = d.w / 2, Xl = (B.lc[0] - cx) / sl, Xr = (B.rc[0] - cx) / sr, dX = Xr - Xl, dz2 = d.L ** 2 - dX ** 2, inv = 1 / sr - 1 / sl;
      r.view = Math.acos(Math.min(1, dX / d.L)) * deg;
      // Kamera çıtaya dike yakınsa derinlik bilgisi kaybolur; uzaklık verilmez
      if (dz2 > 1 && Math.abs(sr / sl - 1) > .06 && has(to, 'uc', 'dt')) {
        const f = Math.sqrt(dz2) / Math.abs(inv), dZ = Math.sign(inv) * Math.sqrt(dz2), Hc = (B.lt[1] - B.rt[1]) / (sl - sr), sp = d.side === 'l' ? sl : sr, sf = sp + (to.uc[1] - to.dt[1]) / Hc;
        if (Hc > .3 && Hc < 4 && sf > 5) { const x = (to.uc[0] - cx) / sf - (to.dt[0] - cx) / sp, z = f / sf - f / sp, v = Math.abs(x * dZ - z * dX) / d.L; if (v < 3) r.dist = v; }
      }
    }
  }
  return r;
}
const R1 = 'Nicholson ve ark. 2024', R2 = 'IAAF 2018 finalistleri';
// ref aralığı; good: aralığın dışında kalması sorun olmayan yön
const M = {
  pen: { n: 'Sondan ikinci basış', u: 's', d: 2, lo: .12, hi: .16, ref: '0,14 ± 0,02', src: R1, low: 1, bad: 'uzun' },
  fly: { n: 'Son adımın uçuşu', u: 's', d: 2, ref: '0,05 ± 0,01', src: R1 },
  con: { n: 'Sıçrama basışı', u: 's', d: 2, lo: .16, hi: .18, ref: '0,17 ± 0,01', src: R1, low: 1, bad: 'uzun' },
  lean: { n: 'Yere değerken gövdenin geriye yatışı', u: '°', d: 0, lo: 14, hi: 21, er: 4, ref: '14–21', src: R2 },
  kneeTd: { n: 'Yere değerken basış dizi', u: '°', d: 0, lo: 157, hi: 180, er: 8, ref: '157–171', src: R2 },
  kneeTo: { n: 'Yerden kesilirken basış dizi', u: '°', d: 0, lo: 163, hi: 180, er: 8, ref: '163–177', src: R2 },
  trunkTo: { n: 'Kesilirken gövdenin dikeyden sapması', u: '°', d: 0, er: 4 },
  dist: { n: 'Basış noktasının çıtaya dik uzaklığı', u: 'm', d: 1, lo: .96, hi: 1.3, er: .2, ref: '1,13 ± 0,17', src: R1 },
  hip: { n: 'Kalça merkezinin yüksekliği', u: 'm', d: 2, er: .05 },
  over: { n: 'Kalça merkezi, çıtanın üstünde', u: 'cm', d: 0, k: 100, er: .05 },
  knees: { n: 'Dizler, kalçaya göre (çıta üstünde)', u: 'cm', d: 0, k: 100, lo: -9, hi: 0, er: .04, ref: 'kalçanın altında', src: 'Dapena, ISBS' }
};
// ok: aralıkta, near: fark hata payı içinde, dev: aralık dışında
function verdict(k, v, err) { const m = M[k]; if (v == null || m.lo == null) return 'info'; if (v >= m.lo && v <= m.hi || m.low && v < m.lo) return 'ok'; const g = v < m.lo ? m.lo - v : v - m.hi; return g <= (m.er ?? err) ? 'near' : 'dev'; }
const ADV = {
  pen: { t: 'Son iki basışı hızlandır', w: 'Ağırlık serbest bacağın üstünde bekliyor. Alçalma kalsın, bekleme kısalsın: ayak kalçaya yakın bassın, gövde ayağın üstünden akıp geçsin.', d: [['3–5 adımlı yaklaşmayla alçak çıta', '6–8 atlama', 'Yalnızca son iki basışın “tam-tak” ritmi izlenir.'], ['Ritim koşusu, her üçüncü adımda alçal', '4 × 20 m', 'Topuğa oturma, hızını koru.'], ['Serbest bacakla Bulgar çömelmesi', '3–4 × 5', 'Derin açıda kuvvet.']] },
  knees: { t: 'Kavisi kalça geçene kadar tut', w: 'Dizler, kalça tam çıtadayken yukarı çekilmiş. Kavis erken bozulunca kalça iner. Topuklar toplu, dizler aşağıda beklesin; kalça geçince çene göğse gelsin ve bacaklar kalksın.', d: [['Durarak geriye flop, minder önünden', '3 × 6', '“Kalça geçti” komutuyla topla.'], ['Kısa yaklaşmayla flop, lastik çıta', '6–8 atlama', 'Toplama anını videodan kontrol et.'], ['Omuz köprüsünde kalça itişi', '3 × 8', 'Üstte 2 saniye bekle.']] },
  con: { t: 'Sıçrama basışını kısalt', w: 'Basış ayağı yerde uzun kalıyor. Taban hızlı insin, bacak gergin karşılasın, itiş ayak bileğinde bitsin.', d: [['Düşme sıçraması, 30–40 cm kasa', '4 × 5', 'Yerde en kısa süre. Uzarsa kasayı alçalt.'], ['Sıçrama bacağıyla kasa üstüne, 3 adım', '4 × 4', 'Diz çökmeden itiş.'], ['Kalça itişi ve hızlı yarım çömelme', '3–4 × 4', 'Kalçada kuvvet, dizde hız.']] },
  lean: { lo: { t: 'Basışa daha geriden gir', w: 'Gövde yere değerken yeterince geride değil. Son adımda kalça öne geçsin, omuzlar geride kalsın.', d: [['Üç adımlı sıçrayış, yüksek hedefe el uzatma', '3 × 5', 'Son adımda omuzlar kalçanın gerisinde.'], ['Kavisli koşudan sıçrayış', '6 tekrar', 'Dış omuz düşmesin.']] }, hi: { t: 'Basışta geriye yatışı azalt', w: 'Gövde beklenenden fazla geride; bu, basışı uzatıp hızı düşürebilir.', d: [['Beş adımlı alçak çıta', '6 atlama', 'Son adımı bir ayak boyu kısalt.']] } },
  kneeTd: { t: 'Basışa gergin bacakla gir', w: 'Diz yere değerken fazla bükülü. Bacak gergin karşılamazsa itiş gecikir.', d: [['Kutu inişi, tek bacak tutuş', '3 × 5', 'Diz bükülmeden karşıla.'], ['Çoklu tek bacak sekme', '4 × 15 m', 'Kısa ve gergin temas.']] },
  kneeTo: { t: 'İtişi tamamla', w: 'Yerden kesilirken diz tam açılmamış.', d: [['Kasa üstüne tek bacak sıçrama', '4 × 4', 'Ayak ucuna kadar uzan.']] },
  dist: { lo: { t: 'Basış noktasını çıtadan uzaklaştır', w: 'Basış çıtaya yakın; kalça en yüksek noktasına çıtadan sonra ulaşabilir.', d: [['Yaklaşma işaretini kaydırma', '5 yaklaşma', 'Başlangıcı 10–20 cm geri al, basışı bantla işaretle.']] }, hi: { t: 'Basış noktasını çıtaya yaklaştır', w: 'Basış uzak; kalça çıtaya inerken gelebilir.', d: [['Yaklaşma işaretini kaydırma', '5 yaklaşma', 'Başlangıcı 10–20 cm ileri al, basışı bantla işaretle.']] } }
};
const ORDER = ['pen', 'knees', 'con', 'dist', 'lean', 'kneeTd', 'kneeTo'];
// Birden çok atlamada ortalama alınır: tek karelik hata küçülür
function summary(list) { const o = {}; for (const k in M) { const v = list.map(r => r[k]).filter(x => x != null); if (v.length) o[k] = { v: avg(v), n: v.length, s: verdict(k, avg(v), avg(list.map(r => r.err)) / Math.sqrt(v.length)) }; } return o; }
const advice = o => ORDER.filter(k => o[k]?.s === 'dev').map(k => { const a = ADV[k], v = a.t ? a : a[o[k].v < M[k].lo ? 'lo' : 'hi']; return { k, ...v }; });
const YA = globalThis.YA = { measure, verdict, summary, advice, M };
if (typeof document === 'undefined') return;

// ---- Arayüz ----
const $ = i => document.getElementById(i), nf = (v, d) => v.toLocaleString('tr-TR', { minimumFractionDigits: d, maximumFractionDigits: d }), esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const show = (k, v) => nf(v * (M[k].k || 1), M[k].d).replace('-', '−') + (M[k].u === '°' ? '°' : ' ' + M[k].u), margin = (k, e) => '±' + nf((M[k].er ?? e) * (M[k].k || 1), M[k].d);
const J = [['om', 'Omuzların ortası'], ['ka', 'Kalça merkezi'], ['di', 'Sıçrama bacağının dizi'], ['bi', 'Sıçrama bacağının bileği'], ['sd', 'Serbest diz'], ['sb', 'Serbest ayak bileği']];
const STEPS = [
  { e: 'p0', t: 'Sondan ikinci ayak yere değiyor', h: 'Serbest bacağın yere ilk değdiği kareyi bul.' },
  { e: 'p1', t: 'Sondan ikinci ayak havada', h: 'Aynı ayağın yerden ayrıldığı ilk kareyi bul.' },
  { e: 't0', t: 'Sıçrama ayağı yere değiyor', h: 'Basış ayağının yere ilk değdiği kare.' },
  { p: 'td', at: () => a.e.t0, t: 'Yere değme: eklemler', h: 'Sporcuya yakınlaştır, sonra sırayla dokun. Yanlış noktayı sürükleyerek düzelt.', pts: J },
  { e: 't1', t: 'Sıçrama ayağı havada', h: 'Ayak ucunun yerden ayrıldığı ilk kare.' },
  { p: 'to', at: () => a.e.t1 == null ? null : a.e.t1 - 1, t: 'Yerden kesilme: eklemler', h: 'Son temas karesi. Eklemlerden sonra ayak ucuna ve basışa yakın direğin tabanına dokun.', pts: [...J, ['uc', 'Basış ayağının ucu (yerde)'], ['dt', 'Basışa yakın direğin tabanı']] },
  { e: 'b', t: 'Kalça çıtanın üstünde', h: 'Kalçanın çıtayı geçtiği kare. Çoğunlukla kesilmeden 0,35–0,45 s sonra.' },
  { p: 'bar', at: () => a.e.b, t: 'Çıta, direkler ve kalça', h: 'Çıta ile direkler ölçeği kurar. İki direğin de görünmesi gerekir.', pts: [['lc', 'Çıtanın sol ucu'], ['lt', 'Sol direğin tabanı'], ['rc', 'Çıtanın sağ ucu'], ['rt', 'Sağ direğin tabanı'], ['ka', 'Kalça merkezi'], ['d1', 'Bir diz'], ['d2', 'Öteki diz']] }
];
const LINKS = [['om', 'ka', '#fff'], ['ka', 'sd', '#ff8a4c'], ['sd', 'sb', '#ff8a4c'], ['ka', 'di', '#4aa8ff'], ['di', 'bi', '#4aa8ff'], ['lc', 'rc', '#ffd84d'], ['lc', 'lt', '#7fd0d3'], ['rc', 'rt', '#7fd0d3'], ['ka', 'd1', '#ff8a4c'], ['ka', 'd2', '#4aa8ff']];
const blank = () => ({ H: null, e: {}, p: { td: {}, to: {}, bar: {} }, img: {}, side: 'r' });
let all = [blank()], ai = 0, a = all[0], step = 0, cur = 0, n = 0, fps = 30, cap = 30, L = 4, key = '', name = '', view = { z: 1, x: 0, y: 0 }, built = false, vid, cv, cx, want = null, seeking = false;
const keep = () => { try { if (key) localStorage.setItem('gk-atlama:' + key, JSON.stringify({ fps, cap, L, name, all: all.map(({ img, ...o }) => o) })); } catch { /* depolama kapalıysa yalnızca bellekte kalır */ } };
const data = o => ({ fps: cap, H: o.H, L, w: vid.videoWidth, e: o.e, p: o.p, side: o.side });

function build() {
  built = true; const P = $('p-atlama');
  P.innerHTML = `<div class="studio"><div class="in"><div class="sports" id="ya-sports" role="group" aria-label="Branş"></div><div class="shead"><div><h1>Yüksek atlama</h1><p id="ya-msg" role="status">Kareleri ve eklemleri sen işaretlersin, ölçümü uygulama yapar. Kamera elde çevrilse de çalışır. Bir atlama 3–5 dakika sürer.</p></div><div class="btns"><label class="btn pri" for="ya-f">Video yükle</label><input id="ya-f" type="file" accept="video/*" class="vh"></div></div>
  <div id="ya-ilk" class="ilk"><canvas id="ya-or" width="1280" height="720" role="img" aria-label="Çıta üstünde kavis yapan örnek sporcu"></canvas><div><h2>Neleri işaretleyeceksin?</h2><ol><li><b>Son iki basış.</b> Ayakların yere değdiği ve yerden ayrıldığı kareler.</li><li><b>Yere değme ve kesilme.</b> Omuz, kalça, diz ve bilek noktaları.</li><li><b>Çıta üstü.</b> Kalça, dizler, çıtanın ve direklerin uçları.</li></ol><p class="mut">Videoda iki direk ve ayaklar görünmeli. En iyisi yandan, 120 kare/s ve üzeri çekimdir. Video cihazından çıkmaz.</p></div></div>
  <div id="ya-w" hidden><div class="ya-set"><label>Sporcu adı<input id="ya-n" autocomplete="off"></label><label>Çıta yüksekliği (m)<input id="ya-h" type="number" min="0.5" max="2.6" step="0.01" inputmode="decimal" placeholder="1,80"></label><div class="chips" id="ya-all"></div><details><summary>Video ayarları</summary><div class="ya-set"><label>Direk arası (m)<input id="ya-l" type="number" min="3" max="5" step="0.01"></label><label>Dosyanın kare hızı<select id="ya-fps"></select></label><label>Çekim hızı (kare/s)<select id="ya-cap"></select></label></div></details></div>
  <div class="work"><div class="stage"><div class="cv"><canvas id="ya-cv" aria-label="Video karesi"></canvas><span class="tag" id="ya-tag"></span></div><input id="ya-seek" type="range" min="0" value="0" aria-label="Kare seç">
  <div class="ctl"><button class="btn" data-d="-10" aria-label="10 kare geri">−10</button><button class="btn ic" data-d="-1" aria-label="Önceki kare">‹</button><button class="btn ic" data-d="1" aria-label="Sonraki kare">›</button><button class="btn" data-d="10" aria-label="10 kare ileri">+10</button><span class="cks"><button class="btn ic" id="ya-zo" aria-label="Uzaklaştır">−</button><button class="btn ic" id="ya-zi" aria-label="Yakınlaştır">+</button></span></div><p class="mut">Yakınlaştırınca görüntüyü sürükleyerek kaydır.</p></div>
  <aside class="yan"><div id="ya-step"></div><details id="ya-det"${innerWidth > 1000 ? ' open' : ''}><summary>Bütün adımlar</summary><ol id="ya-list" class="ya-list"></ol></details></aside></div></div></div></div>
  <div class="in body" id="ya-out"></div>`;
  BASLA.ornek($('ya-or'));
  vid = document.createElement('video'); vid.muted = true; vid.playsInline = true; vid.preload = 'auto'; cv = $('ya-cv'); cx = cv.getContext('2d');
  const F = [24, 25, 30, 50, 60, 100, 120, 240]; $('ya-fps').innerHTML = $('ya-cap').innerHTML = F.map(f => `<option>${f}</option>`).join('');
  $('ya-f').onchange = e => { const f = e.target.files[0]; if (f) open(f); };
  vid.addEventListener('seeked', () => { seeking = false; if (want != null && want !== cur) return seek(want); draw(); });
  P.querySelectorAll('[data-d]').forEach(b => b.onclick = () => go(cur + +b.dataset.d)); $('ya-seek').oninput = e => go(+e.target.value);
  $('ya-zi').onclick = () => zoom(1.5); $('ya-zo').onclick = () => zoom(1 / 1.5);
  $('ya-n').onchange = e => { name = e.target.value.trim(); keep(); out(); }; $('ya-h').oninput = e => { a.H = parseFloat(e.target.value.replace(',', '.')) || null; keep(); chips(); out(); }; $('ya-l').oninput = e => { L = parseFloat(e.target.value) || 4; keep(); out(); };
  $('ya-fps').onchange = e => { const r = +e.target.value / fps; fps = +e.target.value; n = Math.floor(vid.duration * fps); for (const o of all) { for (const k in o.e) o.e[k] = Math.round(o.e[k] * r); } cap = fps; $('ya-cap').value = cap; $('ya-seek').max = n - 1; go(Math.round(cur * r)); keep(); side(); out(); };
  $('ya-cap').onchange = e => { cap = +e.target.value; keep(); out(); };
  $('ya-list').onclick = e => { const b = e.target.closest('[data-s]'); if (b) setStep(+b.dataset.s); };
  $('ya-all').onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.add) { all.push(blank()); ai = all.length - 1; } else if (b.dataset.del) { all.splice(ai, 1); ai = Math.max(0, ai - 1); } else ai = +b.dataset.i; a = all[ai]; $('ya-h').value = a.H ?? ''; keep(); chips(); setStep(next()); out(); };
  pointer(); addEventListener('keydown', e => { if (P.hidden || $('ya-w').hidden || /INPUT|SELECT|TEXTAREA/.test(e.target.tagName)) return; if (e.key === 'ArrowLeft') go(cur - 1); if (e.key === 'ArrowRight') go(cur + 1); });
}
const wait = (el, ev, ms = 9000) => new Promise((ok, no) => { const t = setTimeout(() => no(new Error('zaman aşımı')), ms); el.addEventListener(ev, () => { clearTimeout(t); ok(); }, { once: true }); el.addEventListener('error', () => { clearTimeout(t); no(new Error('biçim')); }, { once: true }); });
async function open(f) {
  const m = $('ya-msg'); $('ya-w').hidden = true; m.textContent = 'Video açılıyor…';
  try { const w = wait(vid, 'loadeddata'); if (vid.src) URL.revokeObjectURL(vid.src); vid.src = URL.createObjectURL(f); await w; if (!Number.isFinite(vid.duration)) throw new Error('süre'); } catch { m.textContent = 'Bu video tarayıcıda açılmıyor. MP4 (H.264) biçiminde dene.'; $('ya-ilk').hidden = false; return; }
  key = f.name + ':' + f.size; let old = null; try { old = JSON.parse(localStorage.getItem('gk-atlama:' + key)); } catch { /* bozuk kayıt yok sayılır */ }
  fps = old?.fps || (await IZLE.rate(vid) || 30); cap = old?.cap || fps; L = old?.L || 4; name = old?.name || ''; all = old?.all?.length ? old.all.map(o => ({ ...blank(), ...o })) : [blank()]; ai = 0; a = all[0]; n = Math.max(1, Math.floor(vid.duration * fps));
  $('ya-fps').value = fps; $('ya-cap').value = cap; $('ya-l').value = L; $('ya-n').value = name; $('ya-h').value = a.H ?? ''; $('ya-seek').max = n - 1; cv.width = vid.videoWidth; cv.height = vid.videoHeight; $('ya-ilk').hidden = true; document.querySelector('[for=ya-f]').classList.remove('pri'); document.querySelector('[for=ya-f]').textContent = 'Başka video'; view = { z: 1, x: 0, y: 0 }; cur = 0; $('ya-w').hidden = false;
  m.textContent = `${esc(f.name)}: ${nf(vid.duration, 1)} s, ${fps} kare/s, ${vid.videoWidth}×${vid.videoHeight}.` + (cap < 50 ? ' Bu hızda bir kare 0,03 saniyeden uzun; basış süreleri kaba kalır. 120 veya 240 kare/s çekim önerilir.' : ''); chips(); setStep(next()); if (next() === 0) go(0); out();
}
function seek(i) { cur = i; want = i; seeking = true; vid.currentTime = Math.min((i + .5) / fps, Math.max(0, vid.duration - .001)); }
function go(i) { i = Math.max(0, Math.min(n - 1, Math.round(i))); $('ya-seek').value = i; want = i; if (!seeking) seek(i); side(); }
const done = s => s.e ? a.e[s.e] != null : s.pts.every(([k]) => a.p[s.p][k]), next = () => { const i = STEPS.findIndex(s => !done(s)); return i < 0 ? STEPS.length - 1 : i; };
function setStep(i) { step = i; const s = STEPS[i], f = s.e ? a.e[s.e] : s.at(); if (f != null) go(f); else if (s.e) { const b = Math.max(0, ...Object.values(a.e).filter(x => x != null)); if (b && s.e !== 'p0') go(b + (s.e === 'b' ? .4 : s.e === 't0' ? .05 : .15) * cap); } side(); draw(); }
function chips() { $('ya-all').innerHTML = all.map((o, i) => `<button data-i="${i}" aria-pressed="${i === ai}">${i + 1}. atlama${o.H ? ' · ' + nf(o.H, 2) : ''}</button>`).join('') + '<button data-add="1">+ Atlama ekle</button>' + (all.length > 1 ? '<button data-del="1">Bu atlamayı sil</button>' : ''); }
function side() {
  const s = STEPS[step], f = s.e ? null : s.at(), pend = s.pts?.find(([k]) => !a.p[s.p][k]), on = s.pts && f === want;
  $('ya-step').innerHTML = `<div class="now"><span>Adım ${step + 1} / ${STEPS.length}</span><b>${s.t}</b><i class="ilr" aria-hidden="true">${STEPS.map((x, i) => `<i class="${i === step ? 'su' : done(x) ? 'ok' : ''}"></i>`).join('')}</i></div><p class="ya-h">${s.h}</p>` + (s.e ? `<button class="btn pri" id="ya-mark">${a.e[s.e] != null ? 'Kareyi değiştir' : 'Bu kareyi işaretle'} (${want ?? cur})</button>` : f == null ? '<p class="ya-n">Önce bu adımın karesini işaretle.</p>' : !on ? `<button class="btn" id="ya-back">İşaretli kareye dön (${f})</button>` : pend ? `<p class="ya-n">Şimdi dokun: <b>${pend[1]}</b></p>` : '<p class="ya-n">Tamam. Noktaları sürükleyerek inceltebilirsin.</p>') + (s.p === 'to' ? `<label class="inl">Yakın direk<select id="ya-side"><option value="r"${a.side === 'r' ? ' selected' : ''}>Sağdaki</option><option value="l"${a.side === 'l' ? ' selected' : ''}>Soldaki</option></select></label>` : '') + (s.pts && Object.keys(a.p[s.p]).length ? '<div class="ctl"><button class="btn" id="ya-geri">Son noktayı geri al</button><button class="btn" id="ya-clr">Noktaları sil</button></div>' : '') + (step > 0 ? '<button class="lnk" id="ya-on">Önceki adıma dön</button>' : '');
  const q = (i, f) => { const b = $(i); if (b) b.onclick = f; }; q('ya-mark', () => { const o = a.e[s.e], c = want ?? cur; a.e[s.e] = c; const p = STEPS.find(x => x.p && STEPS[STEPS.indexOf(x) - 1]?.e === s.e); if (p && o != null && o !== c) a.p[p.p] = {}; keep(); out(); setStep(Math.min(step + 1, STEPS.length - 1)); }); q('ya-on', () => setStep(step - 1)); q('ya-geri', () => { const k = s.pts.map(([x]) => x).filter(x => a.p[s.p][x]).pop(); delete a.p[s.p][k]; delete a.img[s.p]; keep(); side(); draw(); out(); }); q('ya-back', () => go(f)); q('ya-clr', () => { a.p[s.p] = {}; keep(); side(); draw(); out(); }); const sd = $('ya-side'); if (sd) sd.onchange = () => { a.side = sd.value; keep(); out(); };
  $('ya-list').innerHTML = STEPS.map((x, i) => `<li><button data-s="${i}"${i === step ? ' aria-current="step"' : ''} class="${done(x) ? 'ok' : ''}">${x.t}<small>${x.e ? a.e[x.e] != null ? 'kare ' + a.e[x.e] : '' : `${x.pts.filter(([k]) => a.p[x.p][k]).length}/${x.pts.length} nokta`}</small></button></li>`).join('');
}
const pts = () => { const s = STEPS[step]; return s.pts && s.at() === cur ? a.p[s.p] : null; };
function lines(c, P, k, r) { c.lineCap = 'round'; for (const [p, q, col] of LINKS) if (P[p] && P[q] && !(p === 'ka' && P.di && /d[12]/.test(q))) { const A = k(P[p]), B = k(P[q]); c.lineWidth = r * 1.5; c.strokeStyle = '#071a1f'; c.beginPath(); c.moveTo(...A); c.lineTo(...B); c.stroke(); c.lineWidth = r * .8; c.strokeStyle = col; c.stroke(); } for (const q in P) { const A = k(P[q]); c.beginPath(); c.arc(...A, r, 0, 7); c.lineWidth = r * .5; c.strokeStyle = '#071a1f'; c.fillStyle = '#fff'; c.fill(); c.stroke(); } }
const px = () => cv.width / Math.max(1, cv.clientWidth);
function draw() {
  if (!vid.videoWidth) return; const { z, x, y } = view; cx.setTransform(1, 0, 0, 1, 0, 0); cx.imageSmoothingQuality = 'high'; cx.drawImage(vid, x, y, cv.width / z, cv.height / z, 0, 0, cv.width, cv.height);
  const P = pts(); if (P) lines(cx, P, p => [(p[0] - x) * z, (p[1] - y) * z], 5 * px());
  $('ya-tag').textContent = `Kare ${cur} · ${nf(cur / fps, 2)} s`; for (const s of STEPS) if (s.p && s.at() === cur && done(s)) snap(s);
}
// Rapor görseli: sporcunun çevresi, işaretli noktalarla
function crop(src, kind, P) { const b = Object.entries(P).filter(([k]) => kind === 'bar' ? /ka|d1|d2/.test(k) : J.some(q => q[0] === k)).map(q => q[1]), X = b.map(p => p[0]), Y = b.map(p => p[1]), h = Math.max(Math.max(...Y) - Math.min(...Y), (Math.max(...X) - Math.min(...X)) * 1.2, 30) * (kind === 'bar' ? 3 : 1.7), w = h * .8, x = (Math.min(...X) + Math.max(...X) - w) / 2, y = (Math.min(...Y) + Math.max(...Y) - h) / 2, c = document.createElement('canvas'); c.width = 480; c.height = 600; const g = c.getContext('2d'), k = 600 / h; g.imageSmoothingQuality = 'high'; g.drawImage(src, x, y, w, h, 0, 0, 480, 600); lines(g, P, p => [(p[0] - x) * k, (p[1] - y) * k], 7); return c.toDataURL('image/jpeg', .85); }
function snap(s) { const first = !a.img[s.p]; a.img[s.p] = crop(vid, s.p, a.p[s.p]); if (first) out(); }
// Sürüklerken parmağın altı görünmez; noktanın çevresi karşı köşede büyütülür
function lens(p) { const u = px(), r = 62 * u, x = p[0] < cv.width / 2 ? cv.width - r - 10 * u : r + 10 * u, y = r + 44 * u, z = view.z * 2.5, q = [view.x + p[0] / view.z, view.y + p[1] / view.z]; cx.save(); cx.beginPath(); cx.arc(x, y, r, 0, 7); cx.fillStyle = '#071a1f'; cx.fill(); cx.clip(); cx.drawImage(vid, q[0] - r / z, q[1] - r / z, 2 * r / z, 2 * r / z, x - r, y - r, 2 * r, 2 * r); cx.restore(); cx.lineWidth = 3 * u; cx.strokeStyle = '#fff'; cx.beginPath(); cx.arc(x, y, r, 0, 7); cx.stroke(); cx.lineWidth = 1.5 * u; cx.strokeStyle = '#ff5b2e'; cx.beginPath(); cx.moveTo(x - 14 * u, y); cx.lineTo(x + 14 * u, y); cx.moveTo(x, y - 14 * u); cx.lineTo(x, y + 14 * u); cx.stroke(); }
const clampV = () => { view.x = Math.max(0, Math.min(cv.width * (1 - 1 / view.z), view.x)); view.y = Math.max(0, Math.min(cv.height * (1 - 1 / view.z), view.y)); };
function zoom(k, mx = cv.width / 2, my = cv.height / 2) { const z = Math.max(1, Math.min(10, view.z * k)); view.x += mx / view.z - mx / z; view.y += my / view.z - my / z; view.z = z; clampV(); draw(); }
function pointer() {
  let g = null; const at = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * cv.width / r.width, (e.clientY - r.top) * cv.height / r.height]; }, im = p => [view.x + p[0] / view.z, view.y + p[1] / view.z];
  cv.style.touchAction = 'none';
  cv.onpointerdown = e => { const p = at(e), P = pts(); let k = null; if (P) { let b = 16 * px(); for (const q in P) { const d = Math.hypot((P[q][0] - view.x) * view.z - p[0], (P[q][1] - view.y) * view.z - p[1]); if (d < b) { b = d; k = q; } } } g = { p, k, v: { ...view }, mv: false }; cv.setPointerCapture(e.pointerId); };
  cv.onpointermove = e => { if (!g) return; const p = at(e); if (!g.mv && Math.hypot(p[0] - g.p[0], p[1] - g.p[1]) < 6 * px()) return; g.mv = true; if (g.k) { pts()[g.k] = im(p); draw(); lens(p); return; } else { view.x = g.v.x - (p[0] - g.p[0]) / view.z; view.y = g.v.y - (p[1] - g.p[1]) / view.z; clampV(); } draw(); };
  cv.onpointerup = e => { if (!g) return; const s = STEPS[step], P = pts(); if (!g.mv && P) { const k = s.pts.find(([q]) => !P[q]); if (k) P[k[0]] = im(at(e)); } const ch = P && (g.k || !g.mv); g = null; if (ch) { keep(); draw(); side(); out(); if (done(s) && step < STEPS.length - 1 && !done(STEPS[step + 1])) $('ya-step').insertAdjacentHTML('beforeend', '<button class="btn pri" id="ya-nx">Sonraki adım</button>'), $('ya-nx').onclick = () => setStep(step + 1); } };
  cv.onpointercancel = () => { g = null; draw(); };
  cv.onwheel = e => { e.preventDefault(); zoom(e.deltaY < 0 ? 1.25 : .8, ...at(e)); };
}
// ---- Sonuç ve rapor ----
const GOAL = { pen: 'sondan ikinci basış 0,17 saniye ve altı.', con: 'sıçrama basışı 0,18 saniye ve altı.', knees: 'kalça çıta düzlemindeyken dizler kalça hizasının altında.', dist: 'basış noktası çıtadan 0,96–1,30 m uzakta ve atlamadan atlamaya benzer.', lean: 'yere değerken gövde 14–21° geride.', kneeTd: 'yere değerken basış dizi 157° ve üstü.', kneeTo: 'yerden kesilirken basış dizi 163° ve üstü.' };
const GOOD = { pen: 'Ağırlık sondan ikinci basışta beklemiyor.', con: 'Sıçrama basışı kısa.', knees: 'Kavis, kalça çıtadayken korunuyor.', dist: 'Basış noktasının uzaklığı uygun.', lean: 'Gövde yere değerken doğru yatıyor.', kneeTd: 'Basış bacağı gergin giriyor.', kneeTo: 'Bacak yerden kesilirken tam açılıyor.' };
const low = t => t.toLocaleLowerCase('tr-TR'), signed = (k, v) => (k === 'over' || k === 'knees') && v > 0 ? '+' + show(k, v) : show(k, v);
function reportOf(rs, name) {
  const use = rs.filter(r => Object.keys(M).some(k => r[k] != null)); if (!use.length) return '';
  const X = RAPOR.section, S = summary(use), adv = advice(S), good = ORDER.filter(k => S[k]?.s === 'ok'), near = ORDER.filter(k => S[k]?.s === 'near'), nm = r => r.H ? nf(r.H, 2) + ' m' : `${r.i + 1}. atlama`, e = use[0].err, Hs = use.map(r => r.H).filter(Boolean), one = use.length === 1;
  const rh = use.filter(r => r.pen != null && r.fly != null && r.con != null), hp = use.filter(r => r.hip != null), all3 = use.filter(r => r.img.td && r.img.to && r.img.bar), best = [...all3].sort((x, y) => (y.H || 0) - (x.H || 0))[0], vals = k => use.map(r => r[k]).filter(v => v != null), im = (k, cap) => use.filter(r => r.img[k]).slice(0, 6).map(r => ({ src: r.img[k], cap: `${nm(r)}${r[cap] != null ? ` · ${{ lean: 'gövde', kneeTo: 'diz', knees: 'dizler' }[cap]} ${signed(cap, r[cap])}` : ''}` }));
  // Kanıt cümlesi yalnız ölçülen değerlerden kurulur
  const ev = k => { const v = vals(k), out = v.filter(x => verdict(k, x, e) === 'dev').length, a = show(k, Math.min(...v)), b = show(k, Math.max(...v)); return `${M[k].n}, ${v.length > 1 ? `${v.length} atlamada ${a === b ? a : `${a} ile ${b} arasında`}, ortalama ${signed(k, S[k].v)}` : signed(k, v[0])}. Karşılaştırma ${M[k].ref} (${M[k].src}).${v.length > 1 ? ` ${v.length} atlamanın ${out} tanesi hata payını aşacak kadar dışarıda.` : ' Tek atlamadan kesin sonuç çıkarma; en az üç atlama işaretle.'}`; };
  const top = hp.length ? hp.reduce((x, y) => y.hip > x.hip ? y : x) : null, K = [...(top ? [[signed('hip', top.hip), `${nm(top)} atlamasında kalça merkezinin yüksekliği (±0,05 m)`]] : []), ...adv.map(v => [signed(v.k, S[v.k].v), `${low(M[v.k].n)}${one ? '' : ', ortalama'}. Karşılaştırma: ${M[v.k].ref}`, 1]), ...[...good, ...near].map(k => [signed(k, S[k].v), `${low(M[k].n)}${one ? '' : ', ortalama'}. Karşılaştırma: ${M[k].ref}`])].slice(0, 4);
  const lead = `${good.length ? `İyi giden: ${good.slice(0, 3).map(k => low(GOOD[k]).replace(/\.$/, '')).join(', ')}. ` : ''}${adv.length ? `Yükseklik kazandıracak ${adv.length > 1 ? `${adv.length} yer` : 'bir yer'} var: ${adv.map(v => low(v.t)).join('; ')}.` : 'Ölçülen yerlerde hata payını aşan bir sapma yok.'}`;
  const G = [['Süreler', ['pen', 'fly', 'con']], ['Yere değme anı (görüntü düzleminde)', ['lean', 'kneeTd']], ['Yerden kesilme anı', ['kneeTo', 'trunkTo', 'dist']], ['Çıta üstü', ['hip', 'over', 'knees']]], cols = [...use.map(nm), ...(one ? [] : ['Ort.'])], cell = (k, v) => v == null ? '' : signed(k, v).replace(/ .*/, '');
  const plan = adv.slice(0, 3), wk = [0, 1, 2, 3].map(w => plan.map(v => { const d = v.d; return w === 3 ? 'Tam yaklaşma, yeni video ve ölçüm. Hacim yarıya iner.' : `${d[Math.min(w, d.length - 1)][0]}, ${d[Math.min(w, d.length - 1)][1]}`; }));
  return RAPOR.page({ title: 'Yüksek atlama', sub: [name, `${use.length} atlama${Hs.length ? `, ${nf(Math.min(...Hs), 2)}${Math.max(...Hs) > Math.min(...Hs) ? '–' + nf(Math.max(...Hs), 2) : ''} m` : ''}`, `saniyede ${cap} kare`, new Date().toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' })].filter(Boolean).join(' · '), lead, kpis: K,
    good: good.map(k => `${GOOD[k]} ${M[k].n}: <b>${signed(k, S[k].v)}</b>, karşılaştırma ${M[k].ref}.`), bad: adv.map(v => `<b>${v.t}.</b> ${M[v.k].n} ${signed(v.k, S[v.k].v)}, karşılaştırma ${M[v.k].ref}.`),
    hero: best ? RAPOR.figs([['td', 'yere değme'], ['to', 'yerden kesilme'], ['bar', 'çıta üstü']].map(([k, t]) => ({ src: best.img[k], cap: `${nm(best)} · ${t}` }))) : '',
    body: [hp.length && hp.some(r => r.H) ? X('Çıta ile kalça arasındaki pay', `<p>${one ? '' : 'Kalça merkezinin çıtayla birlikte yükselip yükselmediğini gösterir. '}5 santimetreden küçük farklar hata payının içindedir ve yorumlanmaz.</p>${RAPOR.heights(hp.map(r => ({ ...r, l: `${r.i + 1}. atlama` })))}`, 1) : '',
      rh.length ? X('Son iki basışın ritmi', `<p>Her satır, sondan ikinci ayağın yere değdiği andan sıçrama ayağının yerden kesildiği ana kadardır.</p>${RAPOR.flow([{ l: 'Üst düzey ort.', ref: 1, segs: [[0, .14, 0], [.14, .19, -1], [.19, .36, 1]] }, ...rh.map(r => ({ l: nm(r), segs: [[0, r.pen, 0], [r.pen, r.pen + r.fly, -1], [r.pen + r.fly, r.pen + r.fly + r.con, 1]] }))], [[RAPOR.C[0], 'sondan ikinci basış'], [RAPOR.C[1], 'sıçrama basışı'], ['', 'kesik çizgi: uçuş']])}`, !hp.length) : '',
      im('td').length ? X('Yere değme anı', `<p>Mavi basış bacağı, turuncu serbest bacak, beyaz gövde. Omuzların ayağın gerisinde ve bacağın gergin olması beklenir.</p>${RAPOR.figs(im('td', 'lean'), Math.max(4, Math.min(6, im('td').length)))}`, 0, 1) : '', im('to').length ? X('Yerden kesilme anı', `<p>Gövdenin dike yakın, basış bacağının açık olması beklenir.</p>${RAPOR.figs(im('to', 'kneeTo'), Math.max(4, Math.min(6, im('to').length)))}`, 0, 1) : '',
      im('bar').length ? X('Çıta üstünde kavis', `<p>Dizlerin, kalça çıtadayken kalça hizasının altında kalması kavisin sürdüğünü gösterir. Artı değer dizlerin kalçanın üstüne çıktığını anlatır (hata payı ±4 cm).</p>${RAPOR.figs(im('bar', 'knees'), Math.max(4, Math.min(6, im('bar').length)))}`, 0, 1) : '',
      X('Ölçütler nerede duruyor?', RAPOR.ranges(ORDER.filter(k => S[k]).map(k => { const m = M[k], q = m.k || 1; return { ad: `${m.n}${m.u === '°' ? '' : ` (${m.u})`}`, alt: `karşılaştırma ${m.ref}`, vals: vals(k).map(v => v * q), v: S[k].v * q, lo: m.lo < -5 ? null : m.lo * q, hi: Math.min(m.hi, { kneeTd: 171, kneeTo: 177 }[k] ?? m.hi) * q, d: m.d, u: m.u }; })), 0, 1),
      adv.length ? X('Tavsiyeler', `<p>Her başlık yukarıdaki ölçümlerden çıkıyor ve önem sırasına göre dizildi. Doz ve hedefler çalışma önerisidir; yaş, sakatlık geçmişi ve dönem yüküne göre antrenörle uyarlanmalıdır.</p>${RAPOR.advice(adv.map(v => ({ t: v.t, kanit: ev(v.k), ne: v.w, rows: v.d, hedef: GOAL[v.k] })))}`) : '',
      plan.length ? X('Dört haftalık uygulama', `${RAPOR.weeks(plan.map(v => v.t), wk)}<p class="sm">Teknik ve sıçrama günleri arasında en az 48 saat bırak. Diz, ayak bileği ya da bel ağrısında sıçrama çalışması durdurulur.</p>`, 0, 1) : '',
      X('Tüm ölçümler', `${RAPOR.table(cols, G.map(([h, ks]) => [h, ks.filter(k => S[k]).map(k => [`${M[k].n} (${M[k].u})`, [...use.map(r => cell(k, r[k])), ...(one ? [] : [cell(k, S[k].v)])], margin(k, e), M[k].ref || 'veri yok'])]))}<p class="sm" style="margin-top:8px">Karşılaştırma değerleri elit erkeklerden ve 2018 Dünya Salon Şampiyonası finalistlerinden gelir; norm değil, yön göstericidir.</p>`, 0, 1),
      X('Nasıl ölçüldü, neye güvenilir', `<ul class="sm"><li>Olay kareleri ve eklemler elle işaretlendi. Bir kare ${nf(1 / cap, 3)} saniyedir; bundan küçük süre farkları yorumlanmaz.</li><li>Uzunluk ölçeği, girilen çıta yüksekliği ve ${nf(L, 2)} m direk arasıyla kuruldu.</li><li>Açılar görüntü düzlemindedir. Tek kamerayla üç boyutlu gerçek açıdan sapabilir.</li>${use.some(r => r.view > 70) ? '<li>Kamera çıta boyunca bakıyor; açı ve yükseklik hatası büyür. Daha yandan çek.</li>' : ''}${use.some(r => r.hip != null && r.dist == null) ? '<li>Basış uzaklığı bu kamera açısından hesaplanamadı.</li>' : ''}<li>Yaklaşma hızı, dikey çıkış hızı ve ağırlık merkezi bu yöntemle güvenle bulunamaz, bu nedenle verilmez.</li>${cap < 120 ? '<li>Sonraki çekim için saniyede 120 veya 240 kare ve sabit kamera kullan.</li>' : ''}</ul>`),
      X('Kaynaklar', '<ol class="sm"><li>Nicholson ve ark. (2024). Frontiers in Sports and Active Living 6:1352725. <a href="https://doi.org/10.3389/fspor.2024.1352725">doi.org/10.3389/fspor.2024.1352725</a>. Süreler ve basış uzaklığı.</li><li>Nicholson, Bennett, Bissas, Merlino (2019). 2018 Dünya Salon Şampiyonası erkekler yüksek atlama biyomekanik raporu, IAAF. Açı aralıkları.</li><li>Dapena, J. A biomechanical scientific support program for high jumpers, ISBS. <a href="https://ojs.ub.uni-konstanz.de/cpa/article/view/2670">ojs.ub.uni-konstanz.de/cpa/article/view/2670</a>. Son iki basışın temposu ve kavis.</li></ol>', 0, 1)].join('') });
}
YA.reportOf = reportOf;
function out() {
  const O = $('ya-out'), h = reportOf(all.map((o, i) => ({ i, H: o.H, img: o.img, ...measure(data(o)) })), name); if (!h) { O.innerHTML = '<div class="bos"><h1>Yüksek atlama raporu</h1><p>Rapor, videodaki kareleri işaretledikçe oluşur.</p><a class="btn pri" href="#atlama">İşaretlemeye başla</a></div>'; return; }
  O.innerHTML = `<div class="row no-p"><h2>Yüksek atlama raporu</h2><button class="btn pri" id="ya-pr">PDF olarak kaydet</button></div><p class="mut no-p">İşaretledikçe güncellenir. En az üç atlama işaretlersen sonuçlar güçlenir.</p><div id="ya-arsiv" hidden></div><article class="rep">${h}</article>`;
  const ak = key && 'atlama:' + key; ARSIV.bolum($('ya-arsiv'), ak, async () => { await shots(); const R = O.querySelector('.rep'); return { sporcu: name || 'Adsız', brans: 'Yüksek atlama', ozet: R.querySelector('.lead')?.textContent || '', govde: R.innerHTML }; }, 15000);
  $('ya-pr').onclick = async () => { const t = document.title; await shots(); if (ak) ARSIV.simdi(ak); document.title = `gokinetik-yuksek-atlama-raporu${name ? '-' + name : ''}`; document.body.classList.add('ya-print'); print(); setTimeout(() => { document.body.classList.remove('ya-print'); document.title = t; }, 500); }; shots();
}
// Kayıtlı işaretlemelerin görselleri ayrı bir oynatıcıyla arka planda hazırlanır
let v2 = null, work = null;
function shots() { return work ||= (async () => { let made = 0; try { for (const o of all) for (const s of STEPS) { const f = { td: o.e.t0, to: o.e.t1 == null ? null : o.e.t1 - 1, bar: o.e.b }[s.p]; if (!s.p || o.img[s.p] || f == null || !s.pts.every(([k]) => o.p[s.p][k])) continue; if (!v2) { v2 = document.createElement('video'); v2.muted = true; v2.playsInline = true; v2.preload = 'auto'; } if (v2.src !== vid.src) { const w = wait(v2, 'loadeddata'); v2.src = vid.src; await w; } const w = wait(v2, 'seeked'); v2.currentTime = Math.min((f + .5) / fps, v2.duration - .001); await w; o.img[s.p] = crop(v2, s.p, o.p[s.p]); made++; } } catch { /* görsel hazırlanamazsa rapor görselsiz kalır */ } work = null; if (made) out(); })(); }
YA.ui = () => { if (!built) { build(); out(); } else if (vid.videoWidth) draw(); };
YA.open = f => { YA.ui(); return open(f); };
})();
