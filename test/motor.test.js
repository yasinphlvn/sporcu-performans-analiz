// Çalıştırma: node --test
const test = require('node:test'), assert = require('node:assert');
require('../js/engine.js'); require('../js/samples.js');
const { YG, SAMPLE } = globalThis, near = (a, b, e, m) => assert.ok(Math.abs(a - b) <= e, `${m || ''} ${a} yerine ${b} bekleniyordu`);
const run = s => { const d = SAMPLE.make[s](); return YG.analyse(d.frames, d.fps, { sport: s, height: 1.75, params: d.params }); };

test('sprint modeli bilinen Vmax ve tau değerini geri bulur', () => {
  const V = 9.5, tau = 1.1, sure = x => { let a = 0, b = 20; for (let i = 0; i < 60; i++) { const t = (a + b) / 2; V * (t + tau * Math.exp(-t / tau)) - V * tau < x ? a = t : b = t; } return a; };
  const r = YG.perf.sprint([5, 10, 20, 30, 40].map(x => [x, sure(x)]), 75, 1.8); near(r.Vmax, V, .02); near(r.tau, tau, .01);
});
test('sıçrama yüksekliği uçuş süresinden g·t²/8 ile bulunur', () => near(YG.perf.jump(.55, 75, .4).h, 9.81 * .55 ** 2 / 8, .001));
test('üç nokta açısı', () => near(YG.angle3([1, 0], [0, 0], [0, 1]), 90, 1e-9));
for (const s of Object.keys(SAMPLE.make)) test(`${s} örneğinde olaylar bulunur ve kayıt denetimi uyarı vermez`, () => { const a = run(s); assert.ok(a.events.length); assert.ok(Object.keys(a.m).length > 3); assert.deepEqual(a.warn, []); });
test('ayakta duran kişi için koşu hükmü verilmez', () => { const d = SAMPLE.make.atletizm(), f = d.frames[0]; const a = YG.analyse(d.frames.map((_, i) => ({ t: i / d.fps, p: f.p })), d.fps, { sport: 'atletizm', height: 1.75, params: {} }); assert.ok(a.warn.length); });

// ---- Biyomekanik katman ve bulgu motoru ----
globalThis.DR = { nf: v => String(v) }; require('../js/evidence.js'); require('../js/bio.js'); require('../js/coach.js');
const { EV, BIO, COACH } = globalThis, judged = (s, a) => Object.keys(EV.M[s]).filter(k => a.m[k]).map(k => EV.judge(s, k, a.m[k]));
test('koşu hızı destekteki ayaktan bulunur (modelde 0,57 m / 0,175 s)', () => near(run('atletizm').m.vel.v, 3.26, .15));
test('dikey kuvvet Morin 2005 formülüne uyar', () => { const a = run('atletizm'), q = a.m.fmax.list[0], c = a.m.gct.list.find(z => z.r === q.r).v, f = a.m.flight.list.find(z => z.r === q.r).v; near(q.v, Math.PI / 2 * (f / c + 1), 1e-9); });
test('koşu normu bilinen hızlarda yayın değerini verir, aralık dışında susar', () => { near(EV.norms(3.5).cad[0], 171.4, 1e-9); near(EV.norms(3).kneeSw[0], 101.1, 1e-9); assert.equal(EV.norms(7), null); });
for (const s of Object.keys(SAMPLE.make)) test(`${s}: evreler sıralı, her ölçütün tanımı ve her sorunun kaynağı var`, () => { const a = run(s), b = BIO.build(a, s), i = b.phases.map(p => p.i);
  assert.ok(b.phases.length >= 4); assert.deepEqual(i, [...i].sort((x, y) => x - y)); assert.ok(b.curves.length && b.rom.every(r => r.hi >= r.lo)); for (const k in a.m) assert.ok(EV.M[s][k], k);
  for (const p of COACH.P[s]) { for (const k of [...p.parts.map(q => q[0]), ...p.ilgi]) assert.ok(EV.M[s][k], `${p.id} ${k}`); for (const k of p.kanit[2]) assert.ok(EV.REF[k], k); assert.equal(p.plan.length, 4); }
  assert.ok(COACH.problems(s, judged(s, a), a.m).length); });
test('aralık içindeki değerlerden sorun üretilmez', () => { const m = { v: 4, sd: 1, n: 2, list: [{ v: 4, i: 1, r: 1 }, { v: 4, i: 2, r: 2 }] }; assert.equal(COACH.problems('atletizm', [EV.judge('atletizm', 'shank', m)], { shank: m }).length, 0); });
