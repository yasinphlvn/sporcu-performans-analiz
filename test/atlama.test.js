const test = require('node:test'), assert = require('node:assert');
require('../js/atlama.js');
const { YA } = globalThis, near = (a, b, e, m) => assert.ok(Math.abs(a - b) <= e, `${m || ''} ${a} yerine ${b} bekleniyordu`);
// Bilinen bir kamerayla kurulan sahne: ölçüm, gerçek değerleri geri bulmalı
const f = 1150, w = 464, hc = 1.1, y0 = 400, cam = (x, y, z) => [w / 2 + f * x / z, y0 - f * (y - hc) / z];
const th = 60 * Math.PI / 180, L = 4, H = 1.88, l = [-1, 14], u = [Math.cos(th), Math.sin(th)], on = (s, y, o = 0) => cam(l[0] + u[0] * s + u[1] * o, y, l[1] + u[1] * s - u[0] * o);
const scene = () => ({ fps: 60, H, L, w, side: 'r', e: { p0: 10, p1: 22, t0: 26, t1: 38, b: 62 }, p: { td: {}, to: { uc: on(3, 0, 1), dt: on(4, 0) }, bar: { lc: on(0, H), lt: on(0, 0), rc: on(4, H), rt: on(4, 0), ka: on(2, 2.08), d1: on(2, 2.0), d2: on(2, 2.0) } } });
test('kalça yüksekliği eğik kamerada geri bulunur', () => { const r = YA.measure(scene()); near(r.hip, 2.08, .005); near(r.over, .20, .005); near(r.knees, -.08, .005); near(r.view, 60, .5); });
test('basış uzaklığı eğik kamerada geri bulunur', () => near(YA.measure(scene()).dist, 1, .02));
test('basış süreleri kare sayısından gelir', () => { const r = YA.measure(scene()); near(r.pen, .2, 1e-9); near(r.fly, 4 / 60, 1e-9); near(r.con, .2, 1e-9); });
test('çıtaya dik bakan kamerada uzaklık verilmez, yükseklik verilir', () => { const d = scene(), c = (s, y) => cam(-2 + s, y, 15); d.p.bar = { lc: c(0, H), lt: c(0, 0), rc: c(4, H), rt: c(4, 0), ka: c(2, 2.1) }; const r = YA.measure(d); near(r.hip, 2.1, .005); assert.equal(r.dist, undefined); });
test('gövde yatışı koşu yönünden bağımsızdır', () => { const d = scene(), p = { om: [120, 100], ka: [100, 170], di: [80, 210], bi: [55, 250] }; d.p.td = p; const a = YA.measure(d).lean; d.p.td = Object.fromEntries(Object.entries(p).map(([k, q]) => [k, [464 - q[0], q[1]]])); near(YA.measure(d).lean, a, 1e-9); near(a, 15.9, .1); });
test('ters işaretlenen olaylardan süre çıkmaz', () => { const d = scene(); d.e.p1 = 5; assert.equal(YA.measure(d).pen, null); });
test('hata payı içindeki fark düzeltme sayılmaz', () => { assert.equal(YA.verdict('con', .19, .023), 'near'); assert.equal(YA.verdict('con', .21, .01), 'dev'); assert.equal(YA.verdict('con', .15, .02), 'ok'); });
test('tavsiyeler önem sırasıyla ve yalnızca sapmalardan gelir', () => { const S = YA.summary(Array.from({ length: 6 }, () => ({ pen: .2, con: .203, lean: 16, err: .023 }))); assert.deepEqual(YA.advice(S).map(a => a.k), ['pen', 'con']); });
