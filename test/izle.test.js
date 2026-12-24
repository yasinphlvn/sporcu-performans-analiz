// Çalıştırma: node --test. Bütün veriler üretilmiştir; gerçek kişi görüntüsü kullanılmaz
const test = require('node:test'), assert = require('node:assert');
require('../js/engine.js'); require('../js/samples.js'); require('../js/izle.js');
const { YG, SAMPLE, IZLE } = globalThis, near = (a, b, e, m) => assert.ok(Math.abs(a - b) <= e, `${m || ''} ${a} yerine ${b} bekleniyordu`);
// Kamera i. karede dünyayı bu dönüşümle görür: çevirme, hafif yakınlaşma ve eğilme
const view = i => { const z = 1 + .0008 * i, r = .0004 * i; return [z * Math.cos(r), z * Math.sin(r), -6 * i, 1.5 * i]; };
const step = i => IZLE.mul(view(i), IZLE.inv(view(i - 1)));

test('dönüşümün tersi ve bileşimi', () => { const T = view(40), q = IZLE.ap(IZLE.inv(T), ...IZLE.ap(T, 120, 300)); near(q[0], 120, 1e-9); near(q[1], 300, 1e-9); });
test('kamera zinciri her kareyi ilk karenin düzlemine döndürür', () => { const C = IZLE.chain([null, ...Array.from({ length: 59 }, (_, i) => step(i + 1))], 1280, 720); assert.equal(C.durum, 'hareketli'); const q = IZLE.ap(C.T[59], ...IZLE.ap(view(59), 500, 400)); near(q[0], 500, 1e-6); near(q[1], 400, 1e-6); });
test('kamera durumu: sabit, belirsiz ve bilinmiyor', () => { const I = [1, 0, 0, 0], mv = [1, 0, 5, 0]; assert.equal(IZLE.chain(Array(50).fill(I), 1280, 720).durum, 'sabit'); assert.equal(IZLE.chain(Array.from({ length: 50 }, (_, i) => i > 20 && i < 30 ? null : mv), 1280, 720).durum, 'belirsiz'); assert.equal(IZLE.chain(Array(50).fill(null), 1280, 720).durum, 'bilinmiyor'); });
test('hareketli kamerayla çekilen koşu, sabit kamerayla aynı ölçümleri verir', () => {
  const d = SAMPLE.make.atletizm(), o = { sport: 'atletizm', height: 1.75, params: d.params }, a = YG.analyse(d.frames, d.fps, o), C = IZLE.chain(d.frames.map((_, i) => i ? step(i) : null), 1280, 720);
  const moved = d.frames.map((f, i) => ({ ...f, p: f.p.map(q => [...IZLE.ap(view(i), q[0], q[1]), q[2]]) })), b = YG.analyse(moved.map((f, i) => ({ ...f, cam: C.T[i] })), d.fps, o);
  assert.deepEqual(b.warn, []); for (const k in a.m) near(b.m[k].v, a.m[k].v, Math.abs(a.m[k].v) * .001 + 1e-6, k);
  const i = 30, p = b.R.px(b.R.M.lk.x[i], b.R.M.lk.y[i], i), q = moved[i].p[9]; near(p[0], q[0], 12); near(p[1], q[1], 12);
});
test('hesaplanamayan kamera hareketinde hüküm verilmez', () => { const d = SAMPLE.make.bisiklet(); assert.ok(YG.analyse(d.frames, d.fps, { sport: 'bisiklet', height: 1.75, cam: 'belirsiz', params: {} }).warn.length); });
test('en uzun aralıksız bölüm seçilir, kısa boşluk köprülenir', () => { const F = [...'##...####.#####....###'].map(c => c === '#' ? [1] : null); assert.deepEqual(IZLE.longest(F, 1), [5, 15]); assert.deepEqual(IZLE.longest(F, 0), [10, 15]); });
test('sağ-sol karışması düzeltilir', () => {
  const d = SAMPLE.make.atletizm(), F = d.frames.map(f => f.p.map(q => [...q])), pairs = [[9, 10], [11, 12], [13, 14], [15, 16]]; for (let i = 20; i < 27; i++) for (const [l, r] of pairs) [F[i][l], F[i][r]] = [F[i][r], F[i][l]];
  assert.equal(IZLE.unswap(F, pairs), 7); near(F[23][9][0], d.frames[23].p[9][0], 1e-9);
});
test('forma rengi benzerliği: aynı dağılım 1, ayrık dağılım 0', () => { near(IZLE.alike([.5, .5, 0], [.5, .5, 0]), 1, 1e-9); near(IZLE.alike([1, 0], [0, 1]), 0, 1e-9); });
