// Bilimsel dayanak: her ölçüt kaynağına ve dayanak türüne bağlıdır.
// dayanak: 'kaynak' = aralık yayından; 'yon' = yayın yalnızca yön veriyor, aralık bu uygulamanın çalışma varsayımı;
//          'uygulama' = antrenörlük uzlaşısı, sayısal yayın eşiği bulunmadı; 'bilgi' = yalnız ölçüm, hüküm yok
(function (root) {
'use strict';
const REF = {
  heider: ['Heiderscheit ve ark.', 2011, 'Effects of step rate manipulation on joint mechanics during running', 'Med Sci Sports Exerc', '10.1249/MSS.0b013e3181ebedf4', '45 koşucu. Adım sıklığını %5–10 artırmak dizdeki enerji soğurumunu, adım uzunluğunu ve frenleme impulsunu azalttı.', 0],
  folland: ['Folland ve ark.', 2017, 'Running technique is an important component of running economy and performance', 'Med Sci Sports Exerc', '10.1249/MSS.0000000000001245', '97 dayanıklılık koşucusu. Temasta pelvisin dikey salınımı enerji maliyetiyle ilişkili (r = 0,53). Daha dik kaval, daha dik gövde ve daha kısa temas daha iyi performansla ilişkili.', 1],
  wille: ['Wille ve ark.', 2014, 'Ability of sagittal kinematic variables to estimate ground reaction forces and joint kinetics in running', 'J Orthop Sports Phys Ther', '10.2519/jospt.2014.5367', '45 koşucu. Topuk–ağırlık merkezi mesafesi ve temas duruşu, frenleme ve diz yükünün bir bölümünü açıklıyor.', 0],
  bishop: ['Bishop ve ark.', 2018, 'Effects of inter-limb asymmetries on physical and sports performance: a systematic review', 'J Sports Sci', '10.1080/02640414.2017.1361894', '18 çalışma. Kuvvet asimetrisi sıçrama, vuruş ve bisiklet performansını olumsuz etkileyebilir; diğer bulgular tutarsız.', 0],
  yamashita: ['Yamashita ve ark.', 2020, 'Whole-body mechanics of double-leg attack in elite and non-elite male freestyle wrestlers', 'Front Sports Act Living', '10.3389/fspor.2020.00058', '11 elit ve 9 elit olmayan hafif sıklet erkek. Elitler temasta kalça ve ağırlık merkezini daha yüksekte tuttu, üst gövdeyi 0,20–0,30 s aralığında daha hızlı taşıdı. Toplam süre gruplar arasında farklı değildi.', 1],
  chaabene: ['Chaabene ve ark.', 2017, 'Physical and physiological attributes of wrestlers: an update', 'J Strength Cond Res', '10.1519/JSC.0000000000001738', 'Derleme. Anaerobik güç, maksimal ve izometrik kuvvet üst düzey güreşle yakından ilişkili; esneklik belirleyici görünmüyor.', 0],
  garcia: ['García-Pallarés ve ark.', 2011, 'Physical fitness factors to predict male Olympic wrestling performance', 'Eur J Appl Physiol', '10.1007/s00421-010-1809-8', '92 erkek güreşçi. Elitlerde sıçrama %8–17, kavrama kuvveti %6–19 daha yüksek.', 0],
  francino: ['Francino ve ark.', 2022, 'Effect of a six week in-season training program on wrestling-specific competitive performance', 'Int J Environ Res Public Health', '10.3390/ijerph19159325', '13 uluslararası güreşçi. SWFT: 23,5 ± 2,9 atış, indeks 14,9 ± 2,2. Tipik hata: 1,34 atış ve 0,73 indeks.', 1],
  spratford: ['Spratford ve Campbell', 2017, 'Postural stability, clicker reaction time and bow draw force predict performance in elite recurve archery', 'Eur J Sport Sci', '10.1080/17461391.2017.1285963', '39 elit okçu. Bırakış sonrası düşük salınım hızı, kısa klikır tepki süresi ve yüksek çekiş kuvveti daha iyi atışı öngördü.', 0],
  sarro: ['Sarro ve ark.', 2021, 'Relationship between bow stability and postural control in recurve archery', 'Eur J Sport Sci', '10.1080/17461391.2020.1754471', '8 okçu. En düşük puanlı atışta yay ve basınç merkezi yolu daha uzundu.', 0],
  vendrame: ['Vendrame ve ark.', 2024, 'Performance assessment in archery: a systematic review', 'Sports Biomech', '10.1080/14763141.2022.2049357', '41 çalışma. Uzman okçular duruş kararlılığını en üst düzeye çıkarıyor; hareketin tekrarlanabilirliği öne çıkıyor.', 0],
  chollet: ['Chollet ve ark.', 2000, 'A new index of coordination for the crawl: description and usefulness', 'Int J Sports Med', '10.1055/s-2000-8855', '43 yüzücü. IdC: 800 m temposunda −7,6 ± 6,4; 100 m −3,2 ± 5,1; 50 m −0,9 ± 5,6 (%).', 0],
  seifert: ['Seifert ve ark.', 2004, 'Effect of swimming velocity on arm coordination in the front crawl: a dynamic analysis', 'J Sports Sci', '10.1080/02640410310001655787', '14 elit erkek. Yaklaşık 1,8 m/s üzerinde koordinasyon yakalamalıdan karşıtlığa geçti; kulaç sıklığı arttı, uzunluğu azaldı.', 0],
  costill: ['Costill ve ark.', 1985, 'Energy expenditure during front crawl swimming: predicting success in middle-distance events', 'Int J Sports Med', '10.1055/s-2008-1025849', '39 yüzücü. 365,8 m serbest performansının en iyi tek öngörücüsü kulaç başına mesafe (r = 0,88).', 0],
  wakayoshi: ['Wakayoshi ve ark.', 1992, 'Determination and validity of critical velocity as an index of swimming performance in the competitive swimmer', 'Eur J Appl Physiol', '10.1007/BF00717953', '9 yüzücü. Mesafe–süre doğrusunun eğimi (kritik hız) 400 m hızıyla (r = 0,86) ve laktat birikim hızıyla (r = 0,95) ilişkili.', 0],
  toussaint: ['Toussaint ve ark.', 1998, 'Simulated front crawl swimming performance related to critical speed and critical power', 'Med Sci Sports Exerc', '10.1097/00005768-199801000-00020', 'Modelleme. Kritik hız aerobik kapasiteyi yansıtıyor; doğrunun kesişimi anaerobik kapasitenin güvenilir ölçüsü değil.', 0],
  laffite: ['Laffite ve ark.', 2004, 'Changes in physiological and stroke parameters during a maximal 400-m free swimming test in elite swimmers', 'Can J Appl Physiol', '10.1139/h2004-055', '7 yüzücü. Kulaç uzunluğu 400 m boyunca doğrusal azaldı; hız, sıklık artırılarak korundu.', 0],
  bini11: ['Bini ve ark.', 2011, 'Effects of bicycle saddle height on knee injury risk and cycling performance', 'Sports Med', '10.2165/11588740-000000000-00000', 'Derleme. Sele yüksekliği için 25–30° diz fleksiyonu öneriliyor; kanıtlar çelişkili.', 0],
  bini22: ['Bini ve Priego-Quesada', 2022, 'Methods to determine saddle height in cycling and implications of changes in saddle height in performance and injury risk: a systematic review', 'J Sports Sci', '10.1080/02640414.2021.1994727', '41 çalışma. Sele, pedal çevirirken ölçülen diz açısıyla ayarlanmalı. Bacak boyunun %4’ünden küçük değişimlerin etkisi önemsiz ya da küçük.', 0],
  ferrer: ['Ferrer-Roca ve ark.', 2014, 'Acute effects of small changes in bicycle saddle height on gross efficiency and lower limb kinematics', 'J Strength Cond Res', '10.1519/JSC.0b013e3182a1f1a9', '14 bisikletçi. %2 alçak ile %2 yüksek sele arasında diz ekstansiyonu yaklaşık 7° değişti.', 0],
  vercr: ['Vercruyssen ve Brisswalter', 2010, 'Which factors determine the freely chosen cadence during submaximal cycling?', 'J Sci Med Sport', '10.1016/j.jsams.2008.12.631', 'Derleme. Deneyimliler kısa sürüşte 80–100 dev/dk seçiyor; en ekonomik kadans 55–65 dev/dk.', 0],
  hansen: ['Hansen ve Smith', 2009, 'Factors affecting cadence choice during submaximal cycling and cadence influence on performance', 'Int J Sports Physiol Perform', '10.1123/ijspp.4.1.3', 'Derleme. Düşük–orta şiddette yüksek kadans ekonomik değil ve uzun sürüşte performansı düşürebilir.', 0],
  borszcz: ['Borszcz ve ark.', 2018, 'Functional threshold power in cyclists: validity of the concept and physiological responses', 'Int J Sports Med', '10.1055/s-0044-101546', '23 bisikletçi. 20 dk gücünün %95’i ile 60 dk gücü ortalamada yakın, bireyde uyum sınırları geniş (en dar −40…32 W).', 0],
  valenz: ['Valenzuela ve ark.', 2018, 'Is the functional threshold power a valid surrogate of the lactate threshold?', 'Int J Sports Physiol Perform', '10.1123/ijspp.2018-0008', '20 bisikletçi. FTP antrenmanlılarda laktat eşiğine yakın, rekreasyonel sporcularda eşiği düşük gösterebilir.', 0],
  poole: ['Poole ve ark.', 2016, 'Critical power: an important fatigue threshold in exercise physiology', 'Med Sci Sports Exerc', '10.1249/MSS.0000000000000939', 'Derleme. Kritik gücün altında yanıtlar dengelenir; üstünde W′ tükenene kadar sürdürülebilir.', 0],
  samsj: ['Samozino ve ark.', 2008, 'A simple method for measuring force, velocity and power output during squat jump', 'J Biomech', '10.1016/j.jbiomech.2008.07.028', '11 erkek. Vücut kütlesi, sıçrama yüksekliği ve itiş mesafesinden kuvvet, hız, güç; kuvvet platformundan farkı %3’ün altında.', 0],
  samsp: ['Samozino ve ark.', 2016, 'A simple method for measuring power, force, velocity properties, and mechanical effectiveness in sprint running', 'Scand J Med Sci Sports', '10.1111/sms.12490', '9 sprinter. Ara sürelerden kuvvet–hız profili; kuvvet platformuna göre yanlılık %5’in altında.', 0],
  balsa: ['Balsalobre-Fernández ve ark.', 2015, 'The validity and reliability of an iPhone app for measuring vertical jump performance', 'J Sports Sci', '10.1080/02640414.2014.996184', '20 erkek. Yüksek hızlı videodan uçuş süresiyle sıçrama yüksekliği, platformla neredeyse tam uyumlu (r = 0,995).', 0],
  foster98: ['Foster', 1998, 'Monitoring training in athletes with reference to overtraining syndrome', 'Med Sci Sports Exerc', '10.1097/00005768-199807000-00023', '25 sporcu. Monotonluk = günlük ortalama / SS, zorlanma = yük × monotonluk. Hastalıklar çoğunlukla bireysel eşik aşıldığında görüldü.', 0],
  foster01: ['Foster ve ark.', 2001, 'A new approach to monitoring exercise training', 'J Strength Cond Res', '', 'Seans algılanan zorluğu × süre, farklı egzersiz türlerinde geçerli bir yük ölçüsü. PubMed 11708692.', 0],
  impel: ['Impellizzeri ve ark.', 2020, 'Acute:chronic workload ratio: conceptual issues and fundamental pitfalls', 'Int J Sports Physiol Perform', '10.1123/ijspp.2019-0864', 'Akut:kronik yük oranının sakatlık riskini azaltmak için kullanımını destekleyen kanıt yok.', 0],
  hopkins: ['Hopkins', 2000, 'Measures of reliability in sports medicine and science', 'Sports Med', '10.2165/00007256-200030010-00001', 'Tekrarlı ölçümde tipik hata ve değişim katsayısı, bireysel değişimi yorumlamanın temelidir.', 0],
  stenum: ['Stenum ve ark.', 2021, 'Two-dimensional video-based analysis of human gait using pose estimation', 'PLoS Comput Biol', '10.1371/journal.pcbi.1008935', 'OpenPose, yürüyüş. Ortalama mutlak hata: kalça 4,0°, diz 5,6°, ayak bileği 7,4°; zaman ölçütlerinde 0,02 s.', 0],
  yue: ['Yue ve ark.', 2026, 'Validation of single-camera MediaPipe BlazePose for knee joint angle measurement across multiple functional tasks', 'JMIR Rehabil Assist Technol', '10.2196/102399', '15 yetişkin. BlazePose Heavy, durağan diz açısında 15,5° hata (RMSE). Klinik gonyometrenin yerini tutmaz.', 0]
};
const T = { deg: [5.6, 15.5] };
// [ad, birim, ondalık, alt, üst, dayanak, tolerans[yumuşak, güçlü], kaynaklar, neden, {ok, low, high} açıklama + öneri]
const M = {
  atletizm: {
    shank: ['Temasta kaval açısı', '°', 0, -2, 8, 'yon', T.deg, ['folland', 'wille'], 'Ayak bileğinin dizin ne kadar önünde yere değdiğini gösterir. Dikeye yakın kaval daha iyi performansla ilişkili.', { ok: 'Kaval yere değerken dikeye yakın.', high: ['Ayak dizin belirgin önünde yere değiyor (uzun adım eğilimi).', 'Adım sıklığını tercih edilen değerin %5–10 üzerine çıkaran metronomlu kısa koşularla çalış.'], low: ['Kaval geriye eğik; ölçümü ve temas karesini kontrol et.', 'Temas karesini elle düzelt.'] }],
    over: ['Ayak–ağırlık merkezi mesafesi', '% bacak', 0, -5, 25, 'yon', [5, 14], ['wille', 'heider'], 'Temas noktası ağırlık merkezinden uzaklaştıkça frenleme artar.', { ok: 'Temas ağırlık merkezine yakın.', high: ['Temas noktası ağırlık merkezinin çok önünde.', 'Ayağı kalçanın altına indirmeye odaklan; sıklığı küçük adımlarla artır.'], low: ['Temas ağırlık merkezinin arkasında görünüyor.', 'Kamera açısını ve temas karesini kontrol et.'] }],
    kneeMax: ['Destekte en büyük diz bükülmesi', '°', 0, 30, 45, 'yon', T.deg, ['folland'], 'Destekte daha açık diz, daha düşük enerji maliyetiyle ilişkili.', { ok: 'Diz destekte yeterince sert.', high: ['Destekte diz fazla çöküyor.', 'Tek bacak kuvveti ve sıçrama çalışmalarıyla bacak sertliğini geliştir.'], low: ['Diz bükülmesi az; iniş sert olabilir.', 'Yumuşak iniş ve bilek–diz koordinasyonu çalış.'] }],
    osc: ['Temasta pelvis dikey salınımı', '% boy', 1, null, null, 'bilgi', null, ['folland'], 'Daha küçük salınım daha iyi koşu ekonomisiyle ilişkili (r = 0,53). Kendi önceki değerinle karşılaştır.', {}],
    trunk: ['Gövde öne eğimi', '°', 0, 0, 10, 'yon', T.deg, ['folland'], 'Daha dik gövde daha iyi performansla ilişkili; ekonomiyle ilişki bulunmadı.', { ok: 'Gövde dengeli.', high: ['Gövde fazla öne eğik.', 'Kalça ekstansiyonu ve gövde dayanıklılığı çalış; bakışı ileride tut.'], low: ['Gövde geriye yaslanıyor.', 'Bilekten hafif öne eğimle koşu drilleri ekle.'] }],
    asym: ['Sağ–sol adım süresi farkı', '%', 1, 0, 5, 'uygulama', [3, 10], ['bishop'], 'Asimetrinin performansa etkisi branşa göre değişir; tek ölçümle karar verme.', { ok: 'Sağ–sol adım süreleri benzer.', high: ['Sağ ve sol adım süreleri belirgin farklı.', 'Tek bacak kuvvet ve sıçrama testiyle doğrula.'] }],
    cad: ['Adım sıklığı', 'adım/dk', 0, null, null, 'bilgi', null, ['heider'], 'Herkes için tek doğru değer yok. Uzun adım varsa hedef, kendi değerinin %5–10 üzeridir.', {}],
    gct: ['Yerde kalma süresi', 'ms', 0, null, null, 'bilgi', null, ['folland'], 'Daha kısa temas daha iyi performansla ilişkili. 100 kare/sn altında yalnızca kaba tahmindir.', {}],
    kneeTD: ['Temasta diz bükülmesi', '°', 0, null, null, 'bilgi', null, ['wille'], 'Temas duruşu, desteğin ilerisindeki yüklenmeyi etkiler.', {}]
  },
  gures: {
    hipEnd: ['Temasta kalça yüksekliği', 'x boy', 2, .24, .40, 'kaynak', [0, .08], ['yamashita'], 'Elitlerde 0,32, elit olmayanlarda 0,24 (boya oranı).', { ok: 'Kalça temasta elit aralıkta.', low: ['Kalça temasta elit aralığın altına düşüyor.', 'Seviye değiştirirken dizlerin üstünde kal; arka ayakla itişi sürdürerek penetrasyon adımı çalış.'], high: ['Kalça elit aralığın üzerinde.', 'Seviye değişimini biraz derinleştir.'] }],
    comEnd: ['Temasta ağırlık merkezi yüksekliği', 'x boy', 2, .30, .36, 'kaynak', [0, .03], ['yamashita'], 'Elitlerde 0,33, elit olmayanlarda 0,28 (boya oranı).', { ok: 'Ağırlık merkezi temasta elit aralıkta.', low: ['Temasta fazla alçalıyorsun; zemine verilen dikey kuvvet ve denge azalabilir.', 'Dalışı aşağı değil ileri yönlendir; arka ayak itişini erkene al.'], high: ['Ağırlık merkezi yüksek kalıyor.', 'Hücumdan önce seviye değişimini tamamla.'] }],
    comStart: ['Başlangıç duruşu yüksekliği', 'x boy', 2, .42, .45, 'kaynak', [0, .018], ['yamashita'], 'İki grupta da yaklaşık 0,43; gruplar arası fark yok.', { ok: 'Duruş yüksekliği çalışmadaki aralıkta.', high: ['Duruş çalışmadaki güreşçilerden daha yüksek.', 'Dizleri biraz daha bük; seviye değişimi mesafesi kısalır.'], low: ['Duruş çalışmadaki güreşçilerden daha alçak.', 'Hareketliliğini koruduğundan emin ol.'] }],
    vPeak: ['Üst gövde en yüksek ileri hızı', 'm/s', 2, 2.27, null, 'kaynak', [0, .23], ['yamashita'], 'Elitlerde 2,50 ± 0,23 m/s. Tepe hız gruplar arasında farklı değildi; erken hızlanma farklıydı.', { ok: 'Tepe hız elit aralıkta.', low: ['Üst gövde ileri hızı elit aralığın altında.', 'Arka ayaktan patlayıcı itiş, dirençli penetrasyon adımı ve alt ekstremite güç çalışması ekle.'] }],
    dur: ['Hücum süresi', 's', 2, null, .48, 'kaynak', [0, .05], ['yamashita'], 'Elitlerde 0,43 ± 0,05 s. Süre rakibe uzaklıkla da uzar.', { ok: 'Hücum süresi elit aralıkta.', high: ['Hücum elit aralıktan uzun sürüyor.', 'Mesafeyi hazırlık adımıyla kısalt, sonra dal.'] }],
    v25: ['0,25. saniyede ileri hız', 'm/s', 2, null, null, 'bilgi', null, ['yamashita'], 'Elitleri ayıran bölüm 0,20–0,30 s arasıdır. Kendi değerini takip et.', {}],
    disp: ['Üst gövde ileri yer değiştirmesi', 'm', 2, null, null, 'bilgi', null, ['yamashita'], 'Çalışmada iki grupta da 0,42 m; rakibe uzaklığı yansıtır.', {}]
  },
  okculuk: {
    elbow: ['Çekiş ön kolu – ok hattı farkı', '°', 0, 0, 10, 'uygulama', T.deg, ['vendrame'], 'Çekiş dirseğinin ok hattında ya da biraz üzerinde olması yaygın antrenörlük ölçütüdür.', { ok: 'Çekiş ön kolu ok hattıyla uyumlu.', high: ['Çekiş dirseği ok hattının belirgin üzerinde.', 'Lastik bantla tam çekişte sırt kasını kullanarak dirseği hatta indir.'], low: ['Çekiş dirseği ok hattının altında.', 'Çekiş omzu ve sırt kuvvetini gözden geçir; çekiş ağırlığı fazla olabilir.'] }],
    tilt: ['Omuz hattı eğimi', '°', 0, -5, 5, 'uygulama', T.deg, ['vendrame'], 'Yay omzunun çekiş omzundan yüksek olması artı değer verir.', { ok: 'Omuz hattı dengeli.', high: ['Yay omzu yükseliyor.', 'Yay omzunu aşağıda ve sabit tutma çalışması yap.'], low: ['Çekiş omzu yükseliyor.', 'Çekişi kürek kemiğiyle başlat; omuz silkmeyi azalt.'] }],
    lean: ['Gövdenin hedefe eğimi', '°', 1, -4, 4, 'uygulama', T.deg, ['vendrame'], 'Dik gövde tekrar edilebilir duruşu kolaylaştırır.', { ok: 'Gövde dik.', high: ['Gövde hedefe doğru eğiliyor.', 'Ağırlığı iki ayağa eşit dağıt.'], low: ['Gövde hedeften geriye kaçıyor.', 'Çekiş ağırlığını ve duruşu gözden geçir.'] }],
    anchor: ['Ankraj noktası dağılımı', 'mm', 0, 0, 10, 'yon', [5, 15], ['vendrame'], 'Atıştan atışa çekiş elinin yüze göre yer değişimi. Tekrarlanabilirlik uzmanlığın belirtisi.', { ok: 'Ankraj atıştan atışa tutarlı.', high: ['Ankraj noktası atıştan atışa değişiyor.', 'Kısa mesafede hedefsiz, yalnızca ankraj hissine odaklı seriler at.'] }],
    bowSway: ['Yay eli salınımı (bırakış öncesi 1 s)', 'mm/s', 0, null, null, 'bilgi', null, ['sarro'], 'Düşük puanlı atışlarda yay yolu daha uzundu. Atışlarını birbiriyle karşılaştır.', {}],
    hipSway: ['Kalça salınımı (bırakış öncesi 1 s)', 'mm/s', 0, null, null, 'bilgi', null, ['spratford', 'sarro'], 'Video ölçümü basınç merkezi ölçümüyle aynı şey değildir; yayın değerleriyle doğrudan kıyaslanmaz.', {}],
    post: ['Bırakış sonrası kalça salınımı', 'mm/s', 0, null, null, 'bilgi', null, ['spratford'], 'Elitlerde bırakış sonrası düşük salınım hızı daha iyi atışı öngördü.', {}],
    hold: ['Tam çekişte bekleme', 's', 1, null, null, 'bilgi', null, ['vendrame'], 'Süreden çok atıştan atışa tutarlılığı izle.', {}]
  },
  yuzme: {
    body: ['Gövdenin su yüzeyiyle açısı', '°', 0, -3, 8, 'uygulama', T.deg, ['costill'], 'Daha yatay gövde ön kesit alanını küçültür. Sayısal eşik bu uygulamanın varsayımıdır.', { ok: 'Gövde yataya yakın.', high: ['Kalça ve bacaklar batıyor.', 'Bakışı aşağı al, göğse hafif bas; yan ayak ve streamline drilleri ekle.'], low: ['Omuzlar kalçadan alçakta.', 'Baş konumunu ve ölçümü kontrol et.'] }],
    pull: ['Çekiş ortasında dirsek açısı', '°', 0, 90, 125, 'uygulama', T.deg, ['chollet'], 'El omuz hizasının altından geçerken üst kol–ön kol açısı. Sayısal eşik antrenörlük uzlaşısıdır.', { ok: 'Çekişte dirsek açısı uygun.', high: ['Kol çekişte fazla düz.', 'Yüksek dirsek yakalama ve kürek drilleri çalış.'], low: ['Dirsek fazla bükülü; el gövdeye yaklaşıyor.', 'Çekiş yolunu hafifçe aç.'] }],
    sr: ['Kulaç sıklığı', 'döngü/dk', 1, null, null, 'bilgi', null, ['seifert'], 'Hız arttıkça sıklık yükselir, kulaç uzunluğu düşer.', {}],
    sl: ['Kulaç uzunluğu', 'm/döngü', 2, null, null, 'bilgi', null, ['costill'], 'Orta mesafe performansının en iyi tek öngörücüsüydü (r = 0,88). Yüzme hızı girişinden hesaplanır.', {}],
    si: ['Kulaç indeksi', 'm²/s', 2, null, null, 'bilgi', null, ['costill'], 'Hız × kulaç uzunluğu. Aynı mesafede kendi gelişimini izlemek için kullan.', {}]
  },
  bisiklet: {
    kneeBDC: ['Alt ölü noktada diz bükülmesi', '°', 0, 25, 30, 'kaynak', T.deg, ['bini11', 'bini22', 'ferrer'], 'Sele yüksekliğinin ana göstergesi. Pedal çevirirken ölçülen değer duruş ölçümünden büyük çıkabilir.', { ok: 'Sele yüksekliği önerilen diz açısını veriyor.', high: ['Diz alt noktada fazla bükülü; sele alçak görünüyor.', 'Seleyi 3–5 mm’lik adımlarla yükselt ve yeniden ölç.'], low: ['Diz alt noktada fazla açık; sele yüksek görünüyor.', 'Seleyi 3–5 mm’lik adımlarla indir; kalça sallanmasını kontrol et.'] }],
    rpm: ['Kadans', 'dev/dk', 0, 80, 100, 'kaynak*', [3, 25], ['vercr', 'hansen'], 'Deneyimlilerin kısa sürüşte seçtiği aralık. En ekonomik kadans daha düşüktür (55–65).', { ok: 'Kadans deneyimli bisikletçilerin seçtiği aralıkta.', low: ['Kadans deneyimlilerin seçtiği aralığın altında.', 'Uzun, sakin sürüşte bu bir hata değildir; yüksek güçte kısa yüksek kadans tekrarları dene.'], high: ['Kadans aralığın üzerinde.', 'Düşük–orta şiddette daha ağır vites daha ekonomik olabilir.'] }],
    kneeTDC: ['Üst ölü noktada diz bükülmesi', '°', 0, null, null, 'bilgi', null, ['bini22'], 'Sele alçaldıkça artar.', {}],
    hipTDC: ['Üst noktada gövde–uyluk açısı', '°', 0, null, null, 'bilgi', null, ['bini22'], 'Açı daraldıkça alçak sürüş pozisyonunu sürdürmek zorlaşabilir.', {}],
    torso: ['Gövdenin yatayla açısı', '°', 0, null, null, 'bilgi', null, ['bini22'], 'Aerodinami ile konfor arasında tercih; tek doğru değer yok.', {}],
    ankle: ['Ayak bileği hareket genişliği', '°', 0, null, null, 'bilgi', null, ['stenum'], 'Video ölçümünde en zayıf eklem ayak bileğidir (ortalama hata 7,4°).', {}]
  }
};
const SPORT = {
  atletizm: { ad: 'Atletizm', hareket: 'Koşu', cekim: 'Yandan, sabit kamera; koşu yönüne dik. Tüm vücut kadrajda, en az 2 tam adım döngüsü. Olabilirse 100 kare/sn üzeri.' },
  gures: { ad: 'Güreş', hareket: 'Çift dalış (double-leg)', cekim: 'Yandan, sabit kamera. Kadrajda tek sporcu en iyi sonucu verir; rakip varsa iskeleti kontrol et ve başlangıç–temas karelerini elle doğrula.' },
  okculuk: { ad: 'Okçuluk', hareket: 'Çekiş, nişan ve bırakış', cekim: 'Okçunun göğsüne dik bak; ok hattı yatay görünsün. Tripod şart: kamera titremesi salınım ölçümünü bozar. En az 3 atış.' },
  yuzme: { ad: 'Yüzme', hareket: 'Serbest stil', cekim: 'Yandan su altı kamera en iyisi. Köpük ve yansıma iskeleti bozar; bozulursa açı aracını elle kullan.' },
  bisiklet: { ad: 'Bisiklet', hareket: 'Pedal çevirme', cekim: 'Sabit trainerda, tam yandan; kamera kalça yüksekliğinde. Kameraya yakın bacak ölçülür.' }
};
// Hüküm: ok | near (ölçüm hatası içinde) | dev (olası sapma) | bad (belirgin sapma) | info
function judge(sport, id, val) {
  const [ad, birim, on, lo, hi, dayanak, tol, refs, neden, msg] = M[sport][id], o = { id, ad, birim, on, lo, hi, dayanak, refs, neden, v: val.v, sd: val.sd, n: val.n, st: 'info', text: '', tip: '' };
  if (dayanak === 'bilgi') return o; const d = lo !== null && val.v < lo ? lo - val.v : hi !== null && val.v > hi ? val.v - hi : 0;
  if (!d) { o.st = 'ok'; o.text = msg.ok; return o; } const m = msg[val.v < (lo === null ? -Infinity : lo) ? 'low' : 'high'] || ['Aralık dışında.', '']; o.text = m[0]; o.tip = m[1]; o.d = d;
  o.st = d <= tol[0] ? 'near' : d > tol[1] && dayanak === 'kaynak' ? 'bad' : 'dev'; if (o.st === 'near') o.text += ' Fark ölçüm hatası içinde, kesin hüküm verilmez.'; return o;
}
const PROJ = [
  ['google-ai-edge/mediapipe', 'Apache-2.0', 'Poz tahmini. Uygulamanın kullandığı tek dış kod: tasks-vision 1.5.0 ve Pose Landmarker Full modeli.', 1],
  ['Kinovea/Kinovea', 'GPL-2.0', 'Fikir: kare kare oynatma, elle açı ve mesafe ölçümü, kalibrasyon.'],
  ['davidpagnon/Sports2D', 'BSD-3-Clause', 'Fikir: videodan 2B eklem ve segment açıları, boya göre ölçekleme.'],
  ['opencap-org/opencap-core', 'Apache-2.0', 'Fikir: laboratuvar dışı kinematik değerlendirme akışı.'],
  ['zzzhushi/running-gait-analysis', 'MIT', 'Fikir: tarayıcıda koşu ölçütleri ve antrenör dilinde geri bildirim.'],
  ['mvch1ne/sprintlab', 'MIT', 'Fikir: sprint temas süresi ve kalibrasyon.'],
  ['Clement0242/sprintfv', 'MIT', 'Fikir: sprint kuvvet–hız profili.'],
  ['swim-analysis-lab/swim-analysis-tools', 'MIT', 'Fikir: yüzme videosunda tarayıcı içi ölçüm.'],
  ['DevanMetz/Open-Float-Archery', 'MIT', 'Fikir: hedef üzerinde vuruş dağılımı.'],
  ['codePascal/bikefit-studio', 'Apache-2.0', 'Fikir: diz açısıyla sele ayarı.'],
  ['GoldenCheetah/GoldenCheetah', 'GPL-3.0', 'Fikir: kritik güç ve güç–süre eğrisi.'],
  ['mpbozentka/Swingstr', 'MIT', 'Fikir: iki denemeyi karşılaştırma.']
];
root.EV = { REF, M, SPORT, judge, PROJ };
})(typeof window !== 'undefined' ? window : globalThis);
