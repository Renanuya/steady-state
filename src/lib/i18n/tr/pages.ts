import type { pages as english } from '../en/pages';

export const pages: Record<keyof typeof english, string> = {
  'meta.safety':
    'Ritmik sese karşı kimler dikkatli olmalı ve ölçülü bir ses düzeyinde nasıl dinlenir.',
  'meta.about':
    'Tarayıcınızda üretilen, ücretsiz ve açık kaynaklı odaklanma radyosu. Hesap yok, takip yok.',
  'meta.contribute': 'Steady State için istasyon, kaynak veya çeviri ekleme rehberi.',
  'meta.engine': 'Ses motoru için gizli dinleme ve deneme sayfası.',

  'safety.lead':
    'Bu sitedeki hiçbir şey tıbbi tavsiye değildir. Hiçbir istasyon bir rahatsızlığı gidermez; bir rahatsızlığı kontrol altında tutmak için de hazırlanmamıştır.',
  'safety.doctorTitle': 'Önce doktora sorun',
  'safety.doctorLead':
    'Aşağıdakilerden biri sizin için geçerliyse ritmik ses kullanmadan önce doktorunuzla konuşun:',
  'safety.seizures': 'epilepsi veya geçmişte nöbet',
  'safety.hearing': 'işitmeyle ilgili bir rahatsızlık',
  'safety.implant': 'vücuda yerleştirilmiş tıbbi cihaz',
  'safety.doctorNote': 'Bu sayfa sizin durumunuzu değerlendiremez. Doktor değerlendirebilir.',
  'safety.stopTitle': 'Rahatsız ederse durdurun',
  'safety.stopText':
    'Rahatsızlık, baş dönmesi veya kaygı hissederseniz durdurun. Kendinizi dinlemeye zorlamanız gerekmez.',
  'safety.drivingTitle': 'Araç kullanırken dinlemeyin',
  'safety.drivingText':
    'Araç veya makine kullanırken ya da çevrenizi duymanız gerektiğinde dinlemeyin.',
  'safety.volumeTitle': 'Sesi ölçülü tutun',
  'safety.volumeText':
    'Site kendi ses çıkışını sınırlar, ama cihazınızın veya kulaklığınızın ne kadar yüksek çaldığını bilemez. Daha yüksek sesle veya daha uzun dinlemenin daha çok işe yaradığını öne sürmüyoruz.',
  'safety.screenTitle': 'Ekranda çakan ışık yok',
  'safety.screenText':
    'Vuru, yavaşça kayan bir grafik olarak çizilir; hiçbir zaman yanıp sönmez. Yanıp sönen tek şey, site adının yanındaki imleçtir: saniyede bir kez. Cihazınızda hareketi azaltma ayarı açıksa ikisi de sabit durur.',
  'safety.screenSound': 'Ritmik ses, ekran kapalıyken bile bazı kişileri etkileyebilir.',
  'safety.science': 'Çalışmalar ne buldu, ne bulmadı',

  'about.lead':
    'Steady State, çalışırken dinlemeniz için tonlar ve gürültü çalar. Sesi tarayıcınız üretir; frekanslar ve gürültü türleri yayımlanmış çalışmalardan alınmıştır. Ücretsizdir.',
  'about.whyTitle': 'Neden var',
  'about.whyText':
    'Ritmik ses hakkında büyük iddialar dolaşır. Kanıtlar ise sınırlı ve karışık. Bu yüzden her istasyon ne çaldığını, hangi çalışmalara dayandığını ve A ile D arasındaki notunu gösterir. Buradaki hiçbir istasyon A almadı.',
  'about.whyYou':
    'Bir istasyon işe koyulmanıza yardımcı olabilir. Hiçbir etkisi olmayabilir de. Etkisi kişiden kişiye değişir.',
  'about.howTitle': 'Nasıl çalışır',
  'about.howBegin': 'Siz dinlemeye başlamadan hiçbir ses çalmaz.',
  'about.howSound': 'Sesi tarayıcınız hesaplar. Kaydedilmiş veya üretilmiş müzik yoktur.',
  'about.howBeat': 'Bir kulakta 250 Hz, diğerinde 260 Hz, 10 Hz’lik bir vuru oluşturur.',
  'about.howLevel': 'Ses en az iki saniyede yükselir ve sabit bir üst sınırı aşmaz.',
  'about.howOffline': 'Site, ilk ziyaretten sonra çevrimdışı da çalışır.',
  'about.privacyTitle': 'Takip yok, hesap yok',
  'about.privacyText':
    'Ziyaret istatistiği, çerez veya üyelik yok. Ayarlarınız bu tarayıcının yerel depolamasında kalır. Sayfalar başka sitelerden hiçbir şey yüklemez.',
  'about.privacyHost':
    'Her web sitesinde olduğu gibi, barındırma hizmeti hangi dosyaların istendiğini görebilir.',
  'about.sourceTitle': 'Açık kaynak',
  'about.sourceText':
    'Kod, metinler ve istasyon ayarları herkese açıktır. Aşağıdaki lisanslarla kopyalayabilir, değiştirebilir ve paylaşabilirsiniz.',
  'about.code': 'Kod',
  'about.codeLicense': 'MIT',
  'about.text': 'Metinler',
  'about.textLicense': 'CC BY-SA 4.0',
  'about.presets': 'İstasyon ayarları',
  'about.presetsLicense': 'CC0',
  'about.font': 'Yazı tipi',
  'about.fontLicense': 'IBM Plex Mono, SIL Open Font License 1.1',
  'about.repo': 'GitHub’daki kaynak kod',
  'about.contribute': 'Nasıl katkıda bulunulur',

  'contribute.lead':
    'Steady State, GitHub’da herkese açık olarak geliştirilir. Değişiklikler pull request ile gelir. Kurallar ve önceden çalıştırılacak kontroller şu dosyada: {contributing}.',
  'contribute.sessionTitle': 'İstasyon ekleyin',
  'contribute.sessionFind':
    'Ne çaldığını açıkça yazan, yayımlanmış bir çalışma bulun: mod, tonlar veya gürültü türü ve süre. Çalışmada olmayan bir sayı istasyona girmez.',
  'contribute.sessionDescribe':
    'Çalışmayı {protocols} dosyasında anlatın: ne çalındı, ne ölçüldü, ne bulundu ve istasyon hangi yönlerden farklı.',
  'contribute.sessionAdd': 'İstasyonu {sessions} dosyasına, metnini {strings} dosyasına ekleyin.',
  'contribute.sessionCheck':
    'İstasyona {content} dosyasındaki ölçeğe göre not verin ve {validate} komutunu çalıştırın. Komut, kaynağı olmayan veya notu izin verilen üst sınırı aşan istasyonu reddeder.',
  'contribute.referenceTitle': 'Kaynak ekleyin',
  'contribute.referenceOpen':
    'DOI sayfasını açın; başlığı, yazarları ve yılı kontrol edin. Asla ezberden kaynak göstermeyin.',
  'contribute.referenceAdd':
    'Kaydı {references} dosyasına ekleyin. Hiçbir etki bulmayan çalışma, etki bulan kadar değerlidir.',
  'contribute.referenceCheck':
    '{verify} komutunu çalıştırın. Komut her DOI’yi sorgular ve başlıkları karşılaştırır.',
  'contribute.translationTitle': 'Çeviri ekleyin',
  'contribute.translationCopy':
    '{strings} içindeki İngilizce metni kopyalayıp çevirin. Anahtarlara, sayılara ve birimlere dokunmayın.',
  'contribute.translationHedge':
    'İhtiyat payını koruyun: İngilizcesi “may” diyorsa çeviri de “-ebilir” demeli. {content} dosyasındaki yasaklı ifadeler her dilde geçerlidir.',
  'contribute.translationCheck': '{check} komutunu çalıştırın. Eksik satır varsa komut hata verir.',
  'contribute.mistakeTitle': 'Hata bildirin',
  'contribute.mistakeText':
    'Yanlış bir sayı, yanlış okuduğumuz bir çalışma, bozulan bir sayfa: bir issue açın. Kod yazmanız gerekmez.',
  'contribute.mistakeLink': 'GitHub’da issue açın',

  // The hidden engine page, and catalogue notes that no page prints.
  'control.stop': '■ durdur',
  'mode.binaural': 'binaural',
  'mode.speakers': 'hoparlör',
  'mode.isochronic': 'izokronik',
  'mode.monaural': 'monaural',
  'mode.masking': 'maskeleme',
  'adaptation.alpha10': 'Çalışmada tonlar 5 dk sürdü.',
  'adaptation.theta6': 'Çalışmada tonlar 30 dk sürdü.',
  'adaptation.beta14': 'Çalışmada 5 dakikalık üç bölüm vardı.',
  'adaptation.brownNoise': 'Bir çalışmanın kontrol koşuluna dayanır.',
  'adaptation.whiteNoise': 'Çalışmalarda süreli görevler kullanıldı.',
  'engine.mode': 'Mod',
  'engine.carrier': 'Taşıyıcı (Hz)',
  'engine.beat': 'Vuru (Hz)',
  'engine.noise': 'Gürültü',
  'engine.volume': 'Ses düzeyi',
  'engine.off': 'kapalı',
  'engine.white': 'beyaz',
  'engine.pink': 'pembe',
  'engine.brown': 'kahverengi',
  'engine.idle': 'Durdu',
  'engine.noiseOnly': 'Yalnızca gürültü',
  'engine.left': 'Sol',
  'engine.right': 'Sağ',
  'engine.first': 'f₁',
  'engine.second': 'f₂',
  'engine.difference': 'Δ',
  'engine.modulation': 'Vuru',
  'engine.hz': ' Hz',
  'engine.percent': '%',
  'engine.timeSeparator': ':',
  'engine.playing': 'Çalıyor: {mode}, vuru {beat} hertz.',
  'engine.clamped': 'Bir ayar, motorun sınırları içinde kalması için değiştirildi.',
  'engine.error':
    '✕ Ses çalıştırılamadı. Tarayıcınızın ses ayarlarını kontrol edip yeniden deneyin.'
};
