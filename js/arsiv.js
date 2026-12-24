/* Yönetici arşivi: kullanıcı onay verirse raporu ve açı verisini yöneticinin Google Drive'ına kaydeder.
   ADRES boşken bölüm hiç görünmez. Adres gizli değildir: yalnız kayıt ekler ve siler, kimseye kayıt okutmaz (drive/Kod.gs). */
(root => {
'use strict';
const ADRES = root.GK_ARSIV ?? 'https://script.google.com/macros/s/AKfycby-soITJLm9Y3EROzeaD3oQGaNjlPk_qsb5cSMNYMKTdJPNiylGDlpkDoJGo00y1bswiw/exec', METIN = '2026-12-24', DEPO = 'gk-arsiv';
const oku = d => { try { return { onay: '', kayit: {}, ...JSON.parse(d.getItem(DEPO) || '{}') }; } catch { return { onay: '', kayit: {} }; } };
const iz = s => { let h = 5381; for (let i = 0; i < s.length; i++) h = (h * 33 ^ s.charCodeAt(i)) >>> 0; return s.length + '.' + h; };
// depo, gonder ve kimlik dışarıdan verilebilir; böylece hesap testleri ağsız çalışır
function kur({ adres, depo, gonder, kimlik }) {
  let d = oku(depo), sira = Promise.resolve(); const yaz = () => { try { depo.setItem(DEPO, JSON.stringify(d)); } catch { /* depolama kapalıysa yalnız bu oturumda geçerli */ } };
  const post = async o => { const r = await gonder(adres, JSON.stringify(o)); if (!r?.tamam) throw new Error(r?.hata || 'yanit'); };
  const sirala = f => { const p = sira.then(f); sira = p.catch(() => {}); return p; };
  return {
    acik: () => !!adres, onayli: () => !!d.onay && d.surum === METIN, kayit: k => d.kayit[k], hepsi: () => Object.entries(d.kayit),
    onayla() { d.onay = new Date().toISOString(); d.surum = METIN; yaz(); }, kapat() { d.onay = ''; yaz(); },
    // Aynı analiz yeniden gönderilince yeni kayıt açılmaz, eskisi güncellenir. Dönüş: gönderildi mi
    kaydet: (k, v) => sirala(async () => {
      if (!d.onay || d.surum !== METIN) throw new Error('onay');
      const i = iz(JSON.stringify(v)), e = d.kayit[k]; if (e?.iz === i) return false;
      const no = e?.no || kimlik(); d.kayit[k] = { ...e, no, ad: v.sporcu, brans: v.brans }; yaz(); // Numara önce saklanır: yanıt yolda kaybolsa da kayıt silinebilir
      await post({ islem: 'kaydet', no, onay: d.onay, onaySurum: METIN, ...v }); d.kayit[k] = { no, iz: i, at: new Date().toISOString(), ad: v.sporcu, brans: v.brans }; yaz(); return true;
    }),
    sil: k => sirala(async () => { const e = d.kayit[k]; if (!e) return; await post({ islem: 'sil', no: e.no }); delete d.kayit[k]; yaz(); })
  };
}
if (typeof document === 'undefined') { root.ARSIV = { kur }; return; }

const cerceve = (() => { try { return self !== top; } catch { return true; } })();
const S = kur({ adres: cerceve || root.claude?.use ? '' : ADRES, depo: { getItem: k => localStorage.getItem(k), setItem: (k, v) => localStorage.setItem(k, v) }, kimlik: () => crypto.randomUUID(),
  // text/plain ön denetim isteği doğurmaz; Apps Script ön denetime yanıt vermez
  gonder: (u, b) => fetch(u, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: b, credentials: 'omit', referrerPolicy: 'no-referrer' }).then(r => r.json()) });
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const HATA = { kota: 'Arşiv bugünlük doldu. Yarın yeniden dene.', boyut: 'Rapor arşiv için çok büyük.', icerik: 'Rapor arşive uygun değil.' };
const durum = {}, saat = {}, son = {};
// Sayfadaki biçimle birlikte, tek başına açılan rapor biçimi
const bicim = () => [...document.styleSheets].flatMap(s => { try { return s.href?.includes('app.css') ? [...s.cssRules].map(r => r.cssText).filter(t => !/^(\.top|\.studio|\.tabs|\.brand|body|@media print|footer)/.test(t)) : []; } catch { return []; } }).join('') + `body{margin:0;font:16px/1.55 Archivo,Arial,sans-serif;background:#fff}${RAPOR.css}.rep{border:0;margin:0 auto}`;
function ciz(k) {
  const el = son[k]?.el; if (!el?.isConnected) return; const e = S.kayit(k), m = durum[k];
  if (!S.onayli()) el.innerHTML = `<h2>Raporu arşive kaydet</h2><label class="ck"><input type="checkbox" data-a="kutu"><span>Bu cihazda hazırladığım raporların Dr. Yasin Gökşin’in Google Drive arşivine kaydedilmesine ve Google’ın yurt dışındaki sunucularında saklanmasına onay veriyorum. Sporcu ben değilsem kendisinden, 18 yaşından küçükse velisinden izin aldım.</span></label><details><summary>Neler kaydedilir?</summary><ul><li>Sporcu adı, boy, kütle, ölçümler, tavsiyeler, eklem açıları ve rapordaki video kareleri kaydedilir. Videonun kendisi gönderilmez.</li><li>Kayıtlar analiz sonuçlarını saklamak ve sporcunun gelişimini değerlendirmek için tutulur. Yalnızca Dr. Yasin Gökşin görür.</li><li>Onay isteğe bağlıdır. Vermesen de uygulamanın tamamını kullanırsın.</li><li>Kaydını buradan silebilir, otomatik kaydı kapatabilirsin.</li></ul></details><div class="btns"><button class="btn" data-a="onay" disabled>Onayla ve kaydet</button></div>`;
  else el.innerHTML = `<div class="row"><p role="status">${m ? esc(m) : e?.at ? `Arşive kaydedildi: ${new Date(e.at).toLocaleString('tr-TR', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })}` : 'Rapor birazdan arşive kaydedilecek.'}</p><div class="btns">${durum[k + '!'] ? '<button class="btn" data-a="yine">Yeniden dene</button>' : ''}<button class="btn" data-a="kapat">Otomatik kaydı kapat</button></div></div>`;
  const L = S.hepsi(); if (L.length) el.insertAdjacentHTML('beforeend', `<details${durum.ac ? ' open' : ''}><summary>Bu cihazdan kaydedilenler (${L.length})</summary><ul>${L.map(([q, r]) => `<li>${esc(r.ad)}, ${esc(r.brans)}${r.at ? `, ${new Date(r.at).toLocaleDateString('tr-TR')}` : ''} <button class="btn" data-sil="${esc(q)}">Arşivden sil</button></li>`).join('')}</ul></details>`);
  const b = a => el.querySelector(`[data-a=${a}]`);
  if (b('kutu')) { b('kutu').onchange = x => { b('onay').disabled = !x.target.checked; }; b('onay').onclick = () => { S.onayla(); gonder(k); }; }
  if (b('kapat')) b('kapat').onclick = () => { S.kapat(); durum[k] = ''; ciz(k); }; if (b('yine')) b('yine').onclick = () => gonder(k);
  el.querySelectorAll('[data-sil]').forEach(x => x.onclick = async () => { x.disabled = true; x.textContent = 'Siliniyor…'; clearTimeout(saat[x.dataset.sil]); S.kapat(); durum.ac = true; try { await S.sil(x.dataset.sil); durum[x.dataset.sil] = ''; ciz(k); } catch { x.disabled = false; x.textContent = 'Silinemedi, yeniden dene'; } });
}
async function gonder(k) {
  clearTimeout(saat[k]); const o = son[k]; if (!o || !S.onayli()) return; durum[k] = 'Arşive kaydediliyor…'; durum[k + '!'] = false; ciz(k);
  try { await S.kaydet(k, { css: bicim(), ...await o.veri() }); durum[k] = ''; }
  catch (e) { durum[k] = HATA[e.message] || 'Arşive kaydedilemedi. İnternet bağlantını denetleyip yeniden dene.'; durum[k + '!'] = true; } ciz(k);
}
/* Raporun yanına arşiv bölümünü koyar; onay varsa rapor durulunca gönderir.
   veri: {sporcu, brans, boy, kutle, ozet, govde, csv} döndüren işlev */
root.ARSIV = { kur, bicim, bolum(el, k, veri, bekle = 4000) { el.hidden = !k || !S.acik(); if (el.hidden) return; el.className = 'arsiv no-p'; son[k] = { el, veri }; ciz(k); if (S.onayli()) { clearTimeout(saat[k]); saat[k] = setTimeout(gonder, bekle, k); } }, simdi: k => { if (son[k] && S.acik()) gonder(k); } };
})(globalThis);
