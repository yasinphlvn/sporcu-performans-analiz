/* Gökinetik arşivi: uygulamadan gelen onaylı raporları bu Google hesabının Drive'ına kaydeder.
   Kurulum: drive/KURULUM.md. Bu adres yalnızca yazar ve siler; kayıtları kimseye okutmaz.
   Arşivi görmek için Drive'daki "Gökinetik Arşivi" klasörünü aç. */
var KLASOR = 'Gökinetik Arşivi', TABLO = 'Gökinetik Kayıtları';
var GUNLUK = 300, ENBUYUK = 15e6; // Günde en çok yeni kayıt; bir gönderinin en çok karakteri
var BASLIK = ['Kayıt zamanı', 'Son güncelleme', 'Sporcu', 'Branş', 'Boy (cm)', 'Kütle (kg)', 'Özet', 'Raporu indir', 'Klasör', 'Onay zamanı', 'Onay metni', 'Kayıt no'];

function doGet() { return yanit({ tamam: true, ad: 'Gökinetik arşivi' }); }

function doPost(e) {
  var kilit = LockService.getScriptLock();
  try {
    var ham = e && e.postData && e.postData.contents || '';
    if (!ham || ham.length > ENBUYUK) return yanit({ hata: 'boyut' });
    var g = JSON.parse(ham);
    if (!/^[0-9a-f-]{36}$/.test(g.no || '')) return yanit({ hata: 'kayit-no' });
    kilit.waitLock(25000);
    if (g.islem === 'sil') return yanit(sil(g.no));
    if (g.islem === 'kaydet') return yanit(kaydet(g));
    return yanit({ hata: 'islem' });
  } catch (h) {
    console.error(h);
    return yanit({ hata: 'sunucu' });
  } finally { kilit.releaseLock(); }
}

function kaydet(g) {
  if (!g.onay || !g.onaySurum) return { hata: 'onay' };
  // Rapor yönetici bilgisayarında açılacağı için etkin içerik taşıyan gönderi alınmaz
  if (typeof g.govde !== 'string' || !g.govde || /<\s*(script|iframe|frame|object|embed|form|meta|base|link)\b|\son\w+\s*=|javascript:/i.test(g.govde) || /<\s*\//.test(g.css || '')) return { hata: 'icerik' };
  var a = arsiv(), satir = bul(a.sayfa, g.no), simdi = new Date(), ad = metin(g.sporcu, 80) || 'Adsız', brans = metin(g.brans, 40), klasor;
  if (!satir && !kota()) return { hata: 'kota' };
  if (satir) klasor = DriveApp.getFolderById(a.sayfa.getRange(satir, 9).getValue().split('/').pop());
  var baslik = Utilities.formatDate(simdi, 'Europe/Istanbul', 'yyyy-MM-dd HH.mm') + ' ' + ad.replace(/[\/\\]/g, '-') + ', ' + brans;
  if (!klasor) klasor = a.klasor.createFolder(baslik);
  var rapor = dosya(klasor, 'rapor.html', belge(g, ad), 'text/html');
  if (g.csv) dosya(klasor, 'acilar.csv', String(g.csv), 'text/csv');
  var ilk = satir ? a.sayfa.getRange(satir, 1).getValue() : simdi;
  var deger = [[ilk, simdi, ad, brans, sayi(g.boy), sayi(g.kutle), metin(g.ozet, 600), 'https://drive.google.com/uc?export=download&id=' + rapor.getId(), 'https://drive.google.com/drive/folders/' + klasor.getId(), metin(g.onay, 30), metin(g.onaySurum, 20), g.no]];
  a.sayfa.getRange(satir || a.sayfa.getLastRow() + 1, 1, 1, BASLIK.length).setValues(deger);
  return { tamam: true };
}

function sil(no) {
  var a = arsiv(), satir = bul(a.sayfa, no);
  if (!satir) return { tamam: true };
  DriveApp.getFolderById(a.sayfa.getRange(satir, 9).getValue().split('/').pop()).setTrashed(true);
  a.sayfa.deleteRow(satir);
  return { tamam: true };
}

// Klasör ve tablo ilk kayıtta açılır; ikisi de özeldir, yalnız hesap sahibi görür
function arsiv() {
  var p = PropertiesService.getScriptProperties(), k = p.getProperty('klasor'), t = p.getProperty('tablo');
  if (!k || !t) {
    var yeni = DriveApp.createFolder(KLASOR), s = SpreadsheetApp.create(TABLO), y = s.getSheets()[0];
    y.getRange(1, 1, 1, BASLIK.length).setValues([BASLIK]).setFontWeight('bold'); y.setFrozenRows(1);
    DriveApp.getFileById(s.getId()).moveTo(yeni);
    k = yeni.getId(); t = s.getId(); p.setProperties({ klasor: k, tablo: t });
  }
  return { klasor: DriveApp.getFolderById(k), sayfa: SpreadsheetApp.openById(t).getSheets()[0] };
}
function bul(s, no) {
  var n = s.getLastRow() - 1; if (n < 1) return 0;
  var i = s.getRange(2, BASLIK.length, n, 1).getValues().map(function (r) { return r[0]; }).indexOf(no);
  return i < 0 ? 0 : i + 2;
}
function dosya(klasor, ad, icerik, tur) {
  var v = klasor.getFilesByName(ad);
  return v.hasNext() ? v.next().setContent(icerik) : klasor.createFile(ad, icerik, tur);
}
function kota() {
  var p = PropertiesService.getScriptProperties(), gun = Utilities.formatDate(new Date(), 'Europe/Istanbul', 'yyyy-MM-dd'), q = (p.getProperty('kota') || '').split(' '), n = q[0] === gun ? +q[1] : 0;
  if (n >= GUNLUK) return false;
  p.setProperty('kota', gun + ' ' + (n + 1)); return true;
}
function belge(g, ad) {
  return '<!DOCTYPE html><html lang="tr"><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; img-src data:; style-src \'unsafe-inline\'"><meta name="viewport" content="width=device-width"><title>' + kacis(ad) + ' raporu, Gökinetik</title><style>' + (g.css || '') + '</style></head><body><main class="rep">' + g.govde + '</main></body></html>';
}
function kacis(s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
// Tabloda formül gibi çalışacak metin düz yazıya çevrilir
function metin(s, n) { s = String(s == null ? '' : s).replace(/[\u0000-\u001f]+/g, ' ').trim().slice(0, n); return /^[=+\-@]/.test(s) ? "'" + s : s; }
function sayi(v) { v = +v; return v > 0 && v < 1000 ? v : ''; }
function yanit(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
