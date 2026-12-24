# Gökinetik

Dr. Yasin Gökşin tarafından tasarlanmıştır. Tüm kullanım hakları saklıdır.

**Uygulamayı aç: https://yasinphlvn.github.io/sporcu-performans-analiz/** Kurulum ve hesap gerekmez.

Atletizm, güreş, okçuluk, yüzme ve bisiklet için tarayıcıda çalışan hareket, teknik ve performans analizi uygulaması.

## Kendi bilgisayarında çalıştırma

Derleme gerekmez. Klasörü herhangi bir yerel sunucuyla aç:

```bash
python3 -m http.server 8000
```

Sonra tarayıcıda `http://localhost:8000` adresine git. `index.html` dosyasına çift tıklamak yetmez, çünkü tarayıcı poz modelini yalnızca bir sunucudan yükler.

Hesap testleri için: `node --test`

## Neler yapar?

| Bölüm | İçerik |
|---|---|
| Video analizi | Videodan iskelet çıkarma, anlık açı ve açısal hız, hareketin evreleri, tekrar tekrar ölçüm, ortalama ± standart sapma eğrileri, hareket genişliği, sağ–sol karşılaştırması, koşuda tahmini yer tepki kuvveti, ölçüm güveni |
| Hatalar ve düzeltme planı | Aynı nedene bağlı ölçümler tek sorunda birleşir; her sorunda kanıt karesi, neden önemli, olası nedenler, çalışma ve dozu, sayısal hedef, yeniden ölçüm zamanı ve kaynak bulunur |
| Sporcu izleme | Sporcuyu dokunarak seçme ve yalnızca onu izleme. Kişiden emin olunmazsa izleme durur ve yeniden sorar. Kare hızı videodan ölçülür, kamera hareketi arka plandan hesaplanıp çıkarılır |
| Yüksek atlama | Kare ve eklem işaretlemeyle son iki basışın süresi, basış ve ayrılma açıları, kalçanın çıtaya göre yüksekliği, basış uzaklığı, tavsiyeler ve PDF. Ölçek çıta ve direklerden kurulur, elde çevrilen kamerada da çalışır |
| Testler | Sprint kuvvet–hız profili, sıçrama ve asimetri, kritik hız ve kritik güç, güreş testi, yarış bölümleri, hedef dağılımı, test güvenirliği |
| Antrenman yükü | Süre × algılanan zorluk, monotonluk ve zorlanma |
| Rapor | Bütün branşlarda aynı A4 düzeni: kapak özeti, ölçüt aralık grafiği, zaman akışı, evre görselleri, sorunlar, eklem eğrileri, tavsiyeler, dört haftalık uygulama, hata paylı ölçüm tablosu, ölçüm güveni ve kaynakça; PDF, HTML ve CSV |
| Bilimsel dayanak | Her ölçütün referansı, dayanağın türü ve kaynağı |

## Hükümler nasıl verilir?

- Her ölçüt bir yayına bağlıdır. Sayısal aralık doğrudan yayından gelmiyorsa uygulama bunu “çalışma varsayımı” ya da “antrenörlük uzlaşısı” olarak yazar.
- Ölçüm hatası içindeki farklar “sınırda” sayılır.
- Kayıt beklenen harekete benzemiyorsa (yanlış kamera açısı, az adım, olası olmayan sıklık) hüküm ve ölçüm değeri verilmez, nedeni yazılır.
- Toplam puan ve sakatlık tahmini verilmez.

## Sınırlar

- Kamera hareketinin düzeltilmesi, kameranın yerinden oynamadan çevrildiğini varsayar. Kamerayla birlikte yürünen çekimde hız ve mesafe yanıltıcı olur. En doğru sonuç sabit kamerayla alınır.
- Ölçüm tek kameralı ve iki boyutludur. Video tabanlı diz açısında yaklaşık 5,6°, BlazePose ile durağan ölçümde 15,5° hata bildirilmiştir.
- Güreş referansı 11 elit hafif sıklet erkekten gelir. Kadın ve genç sporcular için ayrı norm yoktur.
- Atletizm koşu, sprint ve sıçramayı kapsar; atmalar için ölçüt yoktur.
- Kaynakların dördü (Folland 2017, Fukuchi 2017, Yamashita 2020, Francino 2022) tam metin, diğerleri özet olarak okundu.
- Açılıştaki hareketler modelle üretilmiş örnek veridir, gerçek bir sporcuya ait değildir.
- Koşudaki kuvvet değerleri temas ve uçuş süresinden hesaplanan tahmindir (Morin ve ark. 2005); kuvvet platformu ölçümü değildir.
- Gerçek sporcu videolarıyla geçerlik çalışması yapılmadı.
- Tıbbi tanı aracı değildir.

## Gizlilik

Videolar yalnızca tarayıcıda işlenir ve hiçbir yere gönderilmez. Kullanıcı onay verirse rapor (içindeki video kareleriyle) ve açı verisi yöneticinin Google Drive arşivine kaydedilir; kullanıcı kaydını uygulamadan silebilir. Kurulumu [drive/KURULUM.md](drive/KURULUM.md) anlatır. İçerik güvenliği kuralı veri bağlantılarını uygulamanın kendi adresi ve bu arşivle sınırlar. Dışarıdan yalnızca Google Fonts yazı tipi yüklenir.

## Üçüncü taraf bileşenler

`vendor/` klasöründeki MediaPipe tasks-vision 1.5.0 ve Pose Landmarker Full modeli Google’a aittir ve [Apache-2.0](vendor/MEDIAPIPE-LICENSE.txt) lisanslıdır. Başka bir projeden kod alınmadı. İncelenen açık kaynak projeler uygulamanın “Bilimsel dayanak” bölümünde listelenir.

## Dosyalar

| Dosya | Görevi |
|---|---|
| `js/engine.js` | Açılar, olay algılama, ölçütler |
| `js/bio.js` | Evreler, ortalama eğriler, hareket genişliği, simetri, ölçüm güveni |
| `js/coach.js` | Sorunlar, nedenleri, çalışmalar ve hedefler |
| `js/basla.js` | Başlangıç sayfasının ve branş kartlarının örnek görselleri |
| `js/rapor.js` | Bütün branşların ortak rapor düzeni ve grafikleri |
| `js/atlama.js` | Yüksek atlama ölçümü, arayüzü ve raporu |
| `js/arsiv.js`, `drive/Kod.gs` | Onaylı raporların yöneticinin Drive arşivine kaydı |
| `js/evidence.js` | Ölçüt aralıkları ve kaynakça |
| `js/yazilim-gl.js` | WebGL olmayan bilgisayarda videonun işlemciyle analizi |
| `js/draw.js`, `js/app.js` | Çizim, grafikler, arayüz ve rapor |
