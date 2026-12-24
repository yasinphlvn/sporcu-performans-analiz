const test = require('node:test'), assert = require('node:assert');
require('../js/rapor.js');
const R = globalThis.RAPOR, clean = h => { assert.ok(!/NaN|undefined|Infinity|null/.test(h), h.match(/.{30}(NaN|undefined|Infinity|null).{20}/)?.[0]); return h; };

test('aralık grafiği açık uçlu aralıkta ve tek değerde bozulmaz', () => {
  clean(R.ranges([{ ad: 'A', alt: '', vals: [1, 2], v: 1.5, lo: null, hi: 2, d: 1, u: 's' }, { ad: 'B', alt: '', vals: [], v: 7, lo: 5, hi: null, d: 0, u: '°' }, { ad: 'C', alt: '', vals: [0], v: 0, lo: null, hi: null, d: 0, u: '%' }]));
});
test('zaman akışı ve yükseklik grafiği sonlu koordinat üretir', () => {
  clean(R.flow([{ l: '1. adım', segs: [[0, .2, 0], [.2, .3, -1]] }], [[R.C[0], 'yerde']]));
  clean(R.heights([{ H: 1.7, hip: 1.62, l: '1. atlama' }]));
});
test('sayfa imzayı taşır, dışarıdan gelen metni kaçışlar', () => {
  const h = clean(R.page({ title: '<img src=x>', sub: 's', lead: '', kpis: [], good: [], bad: [], hero: '', body: R.section('Başlık', '<p>x</p>', 1, 1) }));
  assert.ok(h.includes('Dr. Yasin Gökşin') && !h.includes('<img src=x>') && h.includes('class="yeni bir"'));
  assert.equal(R.section('Boş', ''), '');
});
