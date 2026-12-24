const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), vm = require('node:vm'), path = require('node:path');
require('../js/arsiv.js');
// Google hizmetlerinin bellekteki karşılığı
function sunucu() {
  const klasor = {}, satir = []; let n = 0; const prop = {};
  const dizin = ad => { const id = 'k' + ++n, f = {}; return klasor[id] = { id, ad, f, cop: false, getId: () => id, createFolder: dizin, setTrashed(v) { this.cop = v; }, getFilesByName: a => ({ hasNext: () => a in f, next: () => f[a] }), createFile: (a, c, t) => f[a] = { id: 'd' + ++n, c, t, getId() { return this.id; }, setContent(x) { this.c = x; return this; } } }; };
  const sayfa = { getLastRow: () => satir.length, setFrozenRows() {}, deleteRow: i => satir.splice(i - 1, 1), getRange: (r, c, h = 1, w = 1) => ({ getValue: () => satir[r - 1][c - 1], getValues: () => satir.slice(r - 1, r - 1 + h).map(q => q.slice(c - 1, c - 1 + w)), setValues(v) { v.forEach((q, i) => satir[r - 1 + i] = [...q]); return { setFontWeight() {} }; } }) }, tablo = { getId: () => 't1', getSheets: () => [sayfa] };
  const c = vm.createContext({ console: { error() {} }, LockService: { getScriptLock: () => ({ waitLock() {}, releaseLock() {} }) }, ContentService: { MimeType: {}, createTextOutput: t => ({ setMimeType: () => t }) }, Utilities: { formatDate: (d, z, f) => d.toISOString().slice(0, f.length) },
    PropertiesService: { getScriptProperties: () => ({ getProperty: k => prop[k] ?? null, setProperty: (k, v) => prop[k] = v, setProperties: o => Object.assign(prop, o) }) }, SpreadsheetApp: { create: () => tablo, openById: () => tablo }, DriveApp: { createFolder: dizin, getFolderById: i => klasor[i], getFileById: () => ({ moveTo() {} }) } });
  vm.runInContext(fs.readFileSync(path.join(__dirname, '../drive/Kod.gs'), 'utf8'), c);
  return { klasor, satir, post: b => JSON.parse(c.doPost({ postData: { contents: b } })), kota: v => { c.GUNLUK = v; } };
}
const kur = (s, ek = {}) => { const m = {}; let i = 0; return globalThis.ARSIV.kur({ adres: 'x', depo: { getItem: k => m[k], setItem: (k, v) => m[k] = v }, gonder: async (u, b) => s.post(b), kimlik: () => `00000000-0000-4000-8000-${String(++i).padStart(12, '0')}`, ...ek }); };
const V = { sporcu: 'Ayşe', brans: 'Yüzme', boy: 170, kutle: 60, ozet: 'İyi', govde: '<h1>Rapor</h1><b>x</b>', css: '.a{}', csv: 'a;b' };

test('onay olmadan hiçbir şey gönderilmez', async () => { let n = 0; const a = kur(null, { gonder: async () => { n++; } }); await assert.rejects(a.kaydet('k', V), /onay/); assert.equal(n, 0); });
test('kayıt açılır, aynı analiz güncellenir, değişmeyen yeniden gönderilmez, silinir', async () => {
  const s = sunucu(), a = kur(s); a.onayla();
  assert.equal(await a.kaydet('k', V), true); assert.equal(await a.kaydet('k', V), false); assert.equal(await a.kaydet('k', { ...V, govde: '<h1>Yeni</h1>' }), true);
  assert.equal(s.satir.length, 2); const f = Object.values(s.klasor).find(q => q.f['rapor.html']); assert.ok(f.f['rapor.html'].c.includes('<h1>Yeni</h1>') && f.f['rapor.html'].c.includes("default-src 'none'")); assert.equal(f.f['acilar.csv'].c, 'a;b');
  await a.kaydet('m', V); assert.equal(s.satir.length, 3); await a.sil('k'); assert.equal(s.satir.length, 2); assert.ok(f.cop); assert.equal(a.kayit('k'), undefined);
});
test('sunucu onaysız, etkin içerikli, numarasız ve kota üstü kaydı almaz; formülü yazıya çevirir', () => {
  const s = sunucu(), no = i => `00000000-0000-4000-8000-00000000000${i}`, g = (o = {}) => s.post(JSON.stringify({ islem: 'kaydet', no: no(1), onay: 'z', onaySurum: 'y', ...V, ...o }));
  assert.equal(g({ onay: '' }).hata, 'onay'); assert.equal(g({ no: '1' }).hata, 'kayit-no');
  for (const govde of ['<script>1</script>', '<img src=x onerror=1>', '<meta http-equiv=refresh>', '<a href="javascript:1">']) assert.equal(g({ govde }).hata, 'icerik');
  assert.equal(g({ css: '</style><p>' }).hata, 'icerik'); assert.equal(s.post('{').hata, 'sunucu');
  assert.ok(g({ sporcu: '=IMPORTXML("x")' }).tamam); assert.equal(s.satir[1][2][0], "'"); s.kota(1); assert.equal(g({ no: no(2) }).hata, 'kota'); assert.ok(g().tamam);
});
test('hatalı yanıtta kayıt numarası saklanır, yeniden denemede aynı kayıt yazılır', async () => { const s = sunucu(); let ilk = true; const a = kur(s, { gonder: async (u, b) => { const r = s.post(b); if (ilk) { ilk = false; throw new Error('ağ'); } return r; } }); a.onayla(); await assert.rejects(a.kaydet('k', V)); await a.kaydet('k', V); assert.equal(s.satir.length, 2); });
