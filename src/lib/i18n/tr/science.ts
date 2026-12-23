import type { science as english } from '../en/science';

// \u00a0 keeps a unit on the same line as its number.
export const science: Record<keyof typeof english, string> = {
  'meta.science':
    'Ritmik ses ve gürültü çalışmaları neyi ölçtü, onlara nasıl not veriyoruz ve kaynaklar.',
  'meta.myths': 'Ses ve beyin hakkında güvenilir kanıtı olmayan altı yaygın iddia, kaynaklarıyla.',

  'science.lead':
    'Bu sitedeki hiçbir istasyonun arkasında güçlü kanıt yok. Çalışmaların neyi ölçtüğünü, neyi bulmadığını ve bizim neyi dışarıda bıraktığımızı burada okuyabilirsiniz.',

  'science.short.title': 'Kısaca',
  'science.short.beta.title': 'Beta 14\u00a0Hz belirgin bir artış göstermedi.',
  'science.short.beta.text':
    'Bu istasyonun dayandığı pilot çalışmada, 14\u00a0Hz’de ne hatırlama puanları ne de yanıt hızı anlamlı biçimde arttı.',
  'science.short.white.title': 'Beyaz gürültü bazı gruplara yaradı, bazılarını geriletti.',
  'science.short.white.text':
    'Dikkat güçlüğü olan çocuklar ve gençler laboratuvar görevlerinde biraz daha başarılı oldu. Karşılaştırma grupları daha kötü sonuç aldı.',
  'science.short.brown.title': 'Kahverengi gürültü yalnızca bir karşılaştırma sesiydi.',
  'science.short.brown.text':
    'Dayandığı çalışma, iyileşmeleri yavaş müziğe bağlıyor. Kahverengi gürültünün dikkate etkisi belirsiz.',
  'science.short.focus.title': 'Alfa ve tetanın odaklanmaya etkisi test edilmedi.',
  'science.short.focus.text':
    'Bir çalışma beyin etkinliğini, diğeri beyin etkinliğini ve ruh halini kaydetti. İkisinde de dikkat görevi yoktu.',
  'science.short.reviews.title': 'Binaural vuru derlemeleri birbiriyle uyuşmuyor.',
  'science.short.reviews.text':
    'Biri, çeşitli ölçümlerde ortalama bir yarar buldu. Diğerinde 14 çalışmanın beşi beklenen beyin yanıtını buldu, sekizi bununla çelişti.',
  'science.short.home.title': 'Evde yapılan bir testte vurularla puanlar düştü.',
  'science.short.home.text':
    'Yetişkinler, binaural vurular çalarken akıl yürütme testinde daha kötü sonuç aldı. Sessizlik, klasik müzik ve düz bir ton anlamlı bir fark yaratmadı.',

  'science.grades.title': 'Notlar',
  'science.grades.intro': 'Her istasyonun bir harf notu var. Not, sesi değil kanıtı değerlendirir.',
  'science.grades.letter': 'Not',
  'science.grades.A': 'Birden çok kontrollü çalışma veya meta-analiz aynı etkiyi buldu.',
  'science.grades.B':
    'Yarara dair bir miktar kontrollü kanıt var, ama etki küçük veya yalnızca belirli koşullarda görülüyor.',
  'science.grades.C':
    'Karışık veya ön bulgular: küçük çalışmalar, tutarsız sonuçlar ya da iyi sonuç verisi olmayan makul bir fikir.',
  'science.grades.D': 'Güvenilir kanıt yok veya kanıtlar iddianın aleyhine.',
  'science.grades.none': 'Bu notu alan istasyon yok.',
  'science.grades.never': 'Asla istasyon olarak sunulmaz.',

  'science.read.title': 'Notlar nasıl okunur',
  'science.read.people':
    'Not, test edilen şeyi ve test edilen kişileri kapsar. Çocuklarda çıkan bir sonuç yetişkinler için geçerli olmayabilir.',
  'science.read.eeg':
    'Çalışmaların birkaçı, beyindeki elektriksel etkinliğin kaydı olan EEG’yi kullandı. EEG’deki bir değişim, daha iyi odaklanmayla aynı şey değildir.',
  'science.read.lower': 'Kaynaklar uyuşmadığında düşük olan notu kullanırız.',
  'science.read.vary':
    'Etkisi kişiden kişiye değişir. Hiçbir not, bir sesin sizde nasıl sonuç vereceğini söyleyemez.',

  'science.sessions.title': 'İstasyon istasyon',
  'science.sessions.intro':
    'Her ton çifti yayımlanmış tek bir çalışmadan gelir. Bizim sürümümüzün ondan farkı, her istasyonun sayfasında yazar.',
  'science.tested': 'Test edilen',
  'science.found': 'Bulunan',
  'science.open': 'Gösterilmeyen',
  'science.sources': 'Kaynaklar',
  'science.alpha10.tested':
    '20 ile 29 yaş arası 23 yetişkin. Vurusuz beş dakika, sol kulakta 250\u00a0Hz ve sağ kulakta 260\u00a0Hz ile geçen beş dakikayla karşılaştırıldı.',
  'science.alpha10.found':
    'EEG’deki alfa etkinliği başın ön, orta ve arka bölgelerinde arttı. Yanlardaki değişim anlamlı değildi.',
  'science.alpha10.open': 'Odaklanmaya herhangi bir etki. Dikkat test edilmedi.',
  'science.theta6.tested':
    '28 genç yetişkin. 17’si 30 dakika boyunca sol kulakta 250\u00a0Hz, sağ kulakta 256\u00a0Hz dinledi. Diğer 11’i sessizlikte kaldı.',
  'science.theta6.found':
    'EEG’deki teta etkinliği on dakika içinde geniş bir alana yayıldı. Ses dinleyen grup daha az gerginlik de bildirdi.',
  'science.theta6.open': 'Odaklanmaya herhangi bir etki. Dikkat görevi yoktu.',
  'science.beta14.tested':
    '20’şer kişilik üç grupta 60 yetişkin; vurular 10, 14 veya 30\u00a0Hz. 15 dakikalık sesten önce ve sonra rakam hatırlama testi yaptılar.',
  'science.beta14.found':
    '14\u00a0Hz’de anlamlı bir sonuç yok. Puanlar yalnızca 10\u00a0Hz’de yükseldi, yanıtlar yalnızca 10 ve 30\u00a0Hz’de hızlandı.',
  'science.beta14.open':
    '14\u00a0Hz’de daha iyi bellek beklemek için bir neden. Bütün gruplar vuru dinledi; diğer artışların nedeni alıştırma olabilir.',
  'science.brownNoise.tested':
    '26 yetişkin. Her biri on dakikalık dikkat testini sessizlikte, yavaş müzikle, hızlı müzikle ve koltuk başlığındaki hoparlörden gelen kahverengi gürültüyle yaptı.',
  'science.brownNoise.found':
    'Yazarlar iyileşmeleri yavaş müziğe bağlıyor. Gürültü ve dikkat üzerine ayrı bir derleme, kapsamına alabileceği bir kahverengi gürültü çalışması bulamadı.',
  'science.brownNoise.open':
    'Kahverengi gürültünün sessizlikten daha iyi olup olmadığı. Makalenin özeti bunun için bir sayı vermiyor.',
  'science.whiteNoise.tested':
    'Çocuklar ve üniversite çağındaki katılımcılarla, beyaz veya pembe gürültü eşliğinde yapılan laboratuvar görevlerinin meta-analizi. Ayrıca 65 ve 90 çocukla yapılmış iki ayrı çalışmayı kullanıyoruz.',
  'science.whiteNoise.found':
    'DEHB’si olan veya yüksek düzeyde belirti gösterenlerde ortalamada küçük bir artış (13 çalışma, 335 kişi, g = 0,249). Karşılaştırma gruplarında daha kötü sonuçlar (11 çalışma, 335 kişi, g = −0,212). Etki büyüklüğü g’nin 0 olması, fark olmadığı anlamına gelir.',
  'science.whiteNoise.open':
    'Herkes için bir yarar. 90 çocukla yapılan çalışmada en dikkatli grup daha kötü sonuç aldı, ortadaki grup değişmedi.',

  'science.dropped.title': 'Vazgeçtiğimiz iki istasyon',
  'science.dropped.speakers.title': 'Hoparlör için Alfa 10\u00a0Hz',
  'science.dropped.speakers.text':
    'Çalışma, sesini 10\u00a0Hz olarak adlandırıyor; oysa ritim 20 dakikalık her seansta 8 ile 38\u00a0Hz arasında değişti ve beyaz gürültüyle birlikte çalındı. Makale tonun frekansını ve kesin zamanlamayı vermiyor. Sabit bir sürüm bizim uydurmamız olurdu.',
  'science.dropped.gamma.title': 'Gama 40\u00a0Hz',
  'science.dropped.gamma.text':
    '250\u00a0Hz’lik bir tonun darbelerini kullanmayı planlamıştık. On yetişkinle yapılan bir çalışma, darbelerini birbiriyle çelişen iki biçimde anlatıyor. Bir bellek kliniğinden 35 gönüllüyle yapılan diğeri ise 5000\u00a0Hz’lik bir ton kullandı; bu, ses motorumuzun 500\u00a0Hz’lik sınırının çok üzerinde. İkisi de planımızı desteklemiyor.',

  'science.limits.title': 'Bu sitenin öne süremeyeceği şeyler',
  'science.limits.intro': 'Bu sayfadaki hiçbir şey aşağıdaki ifadeleri desteklemez.',
  'science.limits.eeg':
    'EEG’deki bir değişim daha iyi odaklanmanın, belleğin veya iş performansının habercisidir.',
  'science.limits.groups': 'Bir yaş veya dikkat grubunda çıkan sonuç herkes için geçerlidir.',
  'science.limits.groupsNote': 'Bazı gruplar daha kötü sonuç aldı.',
  'science.limits.noise':
    'Bütün gürültü renklerinin kanıtı aynıdır veya tonlara gürültü eklemek etkilerini artırır.',
  'science.limits.lab':
    'Süresi belirsiz, kullanıcının yönettiği bir seans, laboratuvardaki programı veya ses basıncını yeniden oluşturur.',
  'science.limits.more':
    'Daha uzun veya daha yüksek sesle dinlemek daha iyidir ya da herhangi bir istasyonun tıbbi yararı vardır.',

  'science.myths.title': 'Dayanağı olmayan yaygın iddialar',
  'science.myths.text':
    'Altı iddia D notu alıyor. Vuruların IQ’nuzu geliştirebileceği veya uykuda size bir şey öğretebileceği de bunların arasında.',
  'science.myths.link': 'Efsaneleri okuyun →',

  'science.references.title': 'Kaynakça',
  'science.references.intro': 'Her başlık makaleye bağlantı verir.',
  'science.etAl': '{name} ve ark.',
  'science.and': ' ve ',

  'myths.lead':
    'Ses ve beyin hakkında altı yaygın iddia. Hepsinin notu D: güvenilir kanıt yok veya kanıtlar iddianın aleyhine. Hiçbirini istasyon olarak sunmuyoruz.',
  'myths.grades': 'Notlar nasıl veriliyor →',

  'myths.tuning.claim': '“432\u00a0Hz akort bedeni yeniler.”',
  'myths.tuning.text':
    'Müziği alışılmış 440\u00a0Hz yerine 432\u00a0Hz’e akort etmek, her notayı yarım sesin yaklaşık üçte biri kadar pesleştirir. Bir denemede kanserli 43 kişinin göğsünde telli bir çalgı çalındı; çalgı bir kez 432\u00a0Hz’e, bir kez 443\u00a0Hz’e akort edildi. Pes akort, kalp atış hızında (dakikada 1 atıma karşı 3 atımlık düşüş) ve bir atardamar ölçümünde biraz daha iyi sonuç verdi. Ruh hali ikisinde de düzeldi; yazarlar farkı akordun yarattığını kesin olarak söyleyemiyor. Başka bir denemede, hücre stresinin bir göstergesi 432\u00a0Hz müzik dinleyen öğrencilerde, hiç müzik dinlemeyenlere göre daha yüksekti. İki deneme de hastalığın düzelip düzelmediğini test etmedi.',

  'myths.dna.claim': '“528\u00a0Hz’lik ‘Solfeggio’ tonu DNA’yı onarır.”',
  'myths.dna.text':
    'Hücreler DNA’yı kendi proteinleriyle, en az beş ana yoldan onarır. Aralık 2026’da PubMed’de “528\u00a0Hz” ifadesini DNA ile birlikte aradık; hiçbir çalışma çıkmadı. Bir denemede öğrencilere 20 dakika 528\u00a0Hz müzik dinletildi. DNA değil, tükürükteki üç protein ölçüldü. Bazı düzeyler müzik dinlemeyen öğrencilerinkinden farklıydı, ama dikkat testi puanları farklı değildi.',

  'myths.speakers.claim': '“Binaural vurular hoparlörden de işe yarar.”',
  'myths.speakers.text':
    'Binaural vuru, sesin kendisinde yoktur. Her kulağa ayrı bir ton geldiğinde algılanır; çalışmalarda bu yüzden genellikle kulaklık kullanılır. Hoparlörde iki ton da iki kulağa ulaşır. Yine de bir dalgalanma duyabilirsiniz, ama bu, iki tonun karışmasıyla oluşan sıradan bir vurudur. Araştırmacılar buna monaural vuru der ve bu farklı bir uyarandır.',

  'myths.volume.claim': '“Ses ne kadar yüksekse etki o kadar güçlüdür.”',
  'myths.volume.text':
    'Okuduğumuz gürültü çalışmalarında daha yüksek ses, güvenilir biçimde daha iyi değildi. 90 okul çocuğunda en yüksek düzeylere çıkmanın pek etkisi olmadı. 40 yetişkinde 45\u00a0dB’lik gürültü sürdürülen dikkati artırdı, 65\u00a0dB’lik gürültü artırmadı. Daha yüksek gürültü çalışma belleğine yardımcı oldu, ama daha fazla yazım hatası ve daha düşük gürültüye göre daha fazla stres belirtisi de görüldü. Bu çalışmalarda gürültü kullanıldı; dolayısıyla vurularla ilgili soruyu çözmezler. İşitme kaybı riski ise sesin yüksekliğine, ayrıca ne kadar uzun ve ne kadar sık dinlediğinize bağlıdır.',

  'myths.iq.claim': '“Vurularla IQ’nuzu geliştirebilirsiniz.”',
  'myths.iq.text':
    'Bir çalışmada 551 yetişkin, evde iki bölümlü bir akıl yürütme testi yaptı. İkinci bölümde bazıları 5 veya 15\u00a0Hz’lik binaural vurular dinledi ve puanları 5 ila 7 yüzde puanı düştü. Klasik müzik veya düz bir ton dinleyenlerin ya da hiçbir şey dinlemeyenlerin puanları anlamlı biçimde değişmedi. Bu tek bir oturumdu; haftalarca süren alıştırma hakkında bir şey söylemez. Tekrarlanan dinlemeden sonra zekânın arttığı bir çalışma bulamadık.',

  'myths.sleep.claim': '“Teta veya delta vuruları siz uyurken öğretir.”',
  'myths.sleep.text':
    'Koşullanma gibi basit öğrenmelerin uykuda gerçekleştiğine dair bir miktar destek var. 51 makalelik bir derleme, dil gibi daha karmaşık konularda karışık sonuçlar buldu; yeni bilginin uyanık yaşama taşındığına dair kesin bir işaret bulmadı. Bir deneyde, derin uykuda sözcük çiftleri dinletildi; sesler yavaş beyin dalgalarının belirli bir noktasına denk getirildi. Bu sözcüklerle ilgili sonraki tahminlerin %39’u doğruydu; şansla beklenen oran %33’tü. Dalganın başka bir noktasında etki kayboldu. Vurular öğrenilecek sözcük taşımaz; uyuyanlara bir şey öğrettikleri bir çalışma da bulamadık.'
};
