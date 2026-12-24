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
