# Yasin Gökşin Performans Analizi

Atletizm, güreş, okçuluk, yüzme ve bisiklet için tarayıcıda çalışan hareket, teknik ve performans analizi uygulaması.

## Çalıştırma

Kurulum ya da derleme gerekmez. Klasörü herhangi bir yerel sunucuyla aç:

```bash
python3 -m http.server 8000
```

Sonra tarayıcıda `http://localhost:8000` adresine git. `index.html` dosyasına çift tıklamak yetmez, çünkü tarayıcı poz modelini yalnızca bir sunucudan yükler.

Hesap testleri için: `node --test`

## Neler yapar?

| Bölüm | İçerik |
|---|---|
| Hareket ve teknik | Videodan iskelet çıkarma, eklem açıları, olay algılama, elle açı ve mesafe ölçümü, kayıtlı analizleri karşılaştırma |
| Performans testleri | Sprint kuvvet–hız profili, sıçrama ve asimetri, kritik hız ve kritik güç, güreş testi, yarış bölümleri, hedef dağılımı, test güvenirliği |
| Antrenman yükü | Süre × algılanan zorluk, monotonluk ve zorlanma |
| Rapor | Doğrular, hatalar, öneriler, grafikler ve kaynakça; HTML ve CSV indirme, yazdırma |
| Bilimsel dayanak | Her ölçütün referansı, dayanağın türü ve kaynağı |

## Hükümler nasıl verilir?

- Her ölçüt bir yayına bağlıdır. Sayısal aralık doğrudan yayından gelmiyorsa uygulama bunu “çalışma varsayımı” ya da “antrenörlük uzlaşısı” olarak yazar.
- Ölçüm hatası içindeki farklar “sınırda” sayılır.
- Kayıt beklenen harekete benzemiyorsa (yanlış kamera açısı, az adım, olası olmayan sıklık) hüküm verilmez, nedeni yazılır.
- Toplam puan ve sakatlık tahmini verilmez.

## Sınırlar

- Ölçüm tek kameralı ve iki boyutludur. Video tabanlı diz açısında yaklaşık 5,6°, BlazePose ile durağan ölçümde 15,5° hata bildirilmiştir.
- Güreş referansı 11 elit hafif sıklet erkekten gelir. Kadın ve genç sporcular için ayrı norm yoktur.
- Atletizm koşu, sprint ve sıçramayı kapsar; atmalar için ölçüt yoktur.
- Kaynakların üçü tam metin, diğerleri özet olarak okundu. Uygulamadaki kaynakçada tam metin okunanlar işaretlidir.
- Açılıştaki hareketler modelle üretilmiş örnek veridir, gerçek bir sporcuya ait değildir.
- Tıbbi tanı aracı değildir.

## Gizlilik

Videolar yalnızca tarayıcıda işlenir ve hiçbir yere gönderilmez. İçerik güvenliği kuralı veri bağlantılarını uygulamanın kendi adresiyle sınırlar. Dışarıdan yalnızca Google Fonts yazı tipi yüklenir.

## Üçüncü taraf bileşenler

`vendor/` klasöründeki MediaPipe tasks-vision 1.5.0 ve Pose Landmarker Full modeli Google’a aittir ve [Apache-2.0](vendor/MEDIAPIPE-LICENSE.txt) lisanslıdır. Başka bir projeden kod alınmadı. İncelenen açık kaynak projeler uygulamanın “Bilimsel dayanak” bölümünde listelenir.
