# Drive arşivinin kurulumu

Bir kez yapılır, yaklaşık beş dakika sürer. Kayıtların toplanacağı Google hesabıyla giriş yapılmış olmalı.

1. [script.new](https://script.new) adresini aç. Gelen sayfadaki her şeyi sil, [Kod.gs](Kod.gs) dosyasının tamamını yapıştır ve kaydet (Ctrl+S).
2. Sağ üstten **Dağıt > Yeni dağıtım** seç. Dişli simgesinden **Web uygulaması** türünü seç. "Şu kullanıcı olarak yürüt" alanı **Ben**, "Erişimi olanlar" alanı **Herkes** olmalı. **Dağıt**'a bas.
3. **Erişime izin ver**'e bas ve hesabını seç. Betik sana ait olduğu ve Google'ın incelemesinden geçmediği için uyarı çıkabilir: **Gelişmiş**, sonra projeye git bağlantısı. İstenen izin, Drive'ında klasör, rapor ve tablo oluşturmak içindir; Google bunu bütün Drive'a erişim olarak gösterir.
4. Çıkan **Web uygulaması** adresini kopyala (`https://script.google.com/macros/s/…/exec`). Bu adres `js/arsiv.js` dosyasındaki `ADRES` değerine yazılır.

## Kayıtlara erişim

İlk kayıtta Drive'da özel bir **Gökinetik Arşivi** klasörü açılır. İçindeki **Gökinetik Kayıtları** tablosunda her analiz bir satırdır: tarih, sporcu, branş, özet, raporu indirme bağlantısı ve klasörü. Tabloyu sırala, süz ya da ara. İnen rapor dosyası tarayıcıda açılır, oradan PDF alınabilir.

## Bilinmesi gerekenler

- Adres herkese açık koddadır. Adresi bilen biri kayıt ekleyebilir ama hiçbir kaydı okuyamaz. Günde en çok 300 yeni kayıt alınır (`GUNLUK`).
- Kaydı durdurmak için Apps Script'te **Dağıt > Dağıtımları yönet** bölümünden dağıtımı arşivle.
- `Kod.gs` değişirse aynı bölümden dağıtımı düzenleyip **Yeni sürüm** seç; adres aynı kalır.
