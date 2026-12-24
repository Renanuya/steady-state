import type { sessionText as english } from '../en/sessions';

const prose = (...sentences: string[]) => sentences.join(' ');

// Sentences that several sessions share.
const twoTones = prose(
  'Her kulağa bir tane olmak üzere iki sabit, saf ton: solda {left} Hz, sağda {right} Hz.',
  'Aralarındaki {beat} Hz’lik fark vurudur ve siz dinlerken değişmez.',
  'Müzik yoktur; siz eklemedikçe gürültü de yoktur.'
);
const reviews = prose(
  'Binaural vurularla ilgili sonuçlar genel olarak karışık: 14 EEG çalışmasını inceleyen bir derlemede 8 çalışma beyin etkinliğinde öngörülen etkiyle çelişti, 5’i onu destekledi, 1’i karışık sonuç verdi (Ingendoh ve ark., 2023).',
  '22 çalışmalık bir meta-analiz, dikkat ve bellek dahil çeşitli ölçümlerde ortalama bir etki buldu; ancak bu etki {beat} Hz’e veya odaklanmaya bağlanamaz (Garcia-Argibay ve ark., 2019).'
);
const noiseLoop = prose(
  'Gürültüyü tarayıcınız üretir ve döngü halinde tekrarlar.',
  'Varsayılan olarak ana ses düzeyinin {level} dB altında çalar. Bu bir yazılım ayarıdır, kulağınıza ulaşan sesin yüksekliği değildir.'
);
const playback =
  'Ses yavaşça yükselir ve yavaşça kısılır, düzeyini siz seçersiniz; siz durdurana veya süre dolana kadar çalar.';
const addedNoise =
  'Gürültü kaydırıcısıyla kahverengi gürültü ekleyebilirsiniz; bu gürültü çalışmada yoktu.';
const listening = prose(
  'Cihazınızın sesini kısın, başlatın, rahat ve ölçülü bir düzeye getirin, sonra her zamanki gibi çalışın.',
  'İstediğiniz zaman, rahatsız olursanız da hemen durdurun.',
  'Etkisi kişiden kişiye değişir; daha uzun veya daha yüksek sesle dinlemenin daha çok işe yaradığını söyleyemeyiz.'
);
const withHeadphones = prose(
  'Her kulağa kendi tonu gitsin diye kulak üstü veya kulak içi stereo kulaklık kullanın.',
  listening
);
const withOrWithoutHeadphones = prose('Kulaklık şart değil.', listening);

export const sessionText: Record<keyof typeof english, string> = {
  'text.marker': '#',
  'text.what': 'Bu nedir',
  'text.more': 'Araştırmalar ve kaynaklar',
  'text.research': 'Araştırmalar ne diyor',
  'text.differs': 'Bizim sürümümüzün farkı',
  'text.use': 'Nasıl kullanılır',
  'text.sources': 'Kaynaklar',

  'text.alpha-10.what': twoTones,
  'text.alpha-10.research': prose(
    'Bu tonların dayandığı çalışma dikkati değil, beyin etkinliğini (EEG) ölçtü; bu yüzden odaklanmaya yararı olduğunu gösteremez.',
    reviews,
    'Çalışmanın kendisinde, 20–29 yaş arası 23 yetişkinde bu tonların çaldığı 5 dakikadaki alfa etkinliği, vurusuz 5 dakikaya göre 5 EEG bölgesinin 4’ünde daha yüksekti (Kim ve ark., 2023).'
  ),
  'text.alpha-10.differs': prose(
    'İki ton çalışmadakiyle aynı, ama koşullar farklı.',
    'Çalışmada tonlar kulaklıkla, yaklaşık 60 dB’de 5 dakika çalındı ve vurusuz 5 dakikayla karşılaştırıldı.',
    'Burada karşılaştırma bölümü, belirlenmiş bir ses yüksekliği ve 5 dakikada durma yok.',
    playback,
    addedNoise
  ),
  'text.alpha-10.use': withHeadphones,

  'text.theta-6.what': twoTones,
  'text.theta-6.research': prose(
    'Bu tonların dayandığı çalışma dikkati değil, ruh halini ve beyin etkinliğini (EEG) ölçtü; bu yüzden odaklanmaya yararı olduğunu gösteremez.',
    reviews,
    'Çalışmanın kendisi küçüktü: bu tonları dinleyen 17 genç yetişkinde, sessizlikte kalan 11 kişiye göre bazı EEG bölgelerinde daha fazla teta etkinliği görüldü ve gerginlik puanları daha düşüktü (Jirakittayakorn ve Wongsawat, 2017).'
  ),
  'text.theta-6.differs': prose(
    'İki ton çalışmadakiyle aynı, ama koşullar farklı.',
    'Çalışmada tonlar 65 dB’de 30 dakika çalındı; öncesinde 5 dakikalık başlangıç ölçümü, sonrasında 5 dakikalık izlem vardı.',
    'Burada başlangıç ölçümü, izlem, belirlenmiş bir ses yüksekliği ve 30 dakikada durma yok.',
    playback,
    addedNoise
  ),
  'text.theta-6.use': prose(
    withHeadphones,
    'Uykunuz gelirse durdurun; araç veya makine kullanırken dinlemeyin.',
    'Bu uyarı bizim, çalışmanın bir bulgusu değil.'
  ),

  'text.beta-14.what': twoTones,
  'text.beta-14.research': prose(
    'Bu tonların dayandığı pilot çalışma, 14 Hz’de ne bellek puanlarında ne de yanıt hızında anlamlı bir artış buldu (Mujib ve ark., 2021).',
    '20’şer yetişkinden oluşan üç grupta puanlar yalnızca 10 Hz’de anlamlı biçimde yükseldi, yanıtlar yalnızca 10 ve 30 Hz’de hızlandı. Her grup vuru dinlediği için bu artışlar bile alıştırmanın etkisinden ayrılamaz.',
    reviews
  ),
  'text.beta-14.differs': prose(
    'İki ton, çalışmadaki 14 Hz grubunun dinledikleriyle aynı, ama koşullar farklı.',
    'O grup gözleri kapalı olarak 5 dakikalık üç bölüm dinledi, ara verebildi ve sesi, zorunlu bir alt sınırın üzerinde rahat ettiği düzeye ayarladı.',
    'Burada planlı ara, gözlerinizi kapatma talimatı, en düşük ses sınırı ve 15 dakikada durma yok.',
    playback,
    addedNoise
  ),
  'text.beta-14.use': withHeadphones,

  'text.brown-noise.what': prose(
    'Tonu, vurusu ve müziği olmayan, sabit, rastgele bir ses.',
    'En güçlü olanlar düşük frekanslardır; yukarı doğru her oktavda düzey 6 dB düşer.',
    noiseLoop
  ),
  'text.brown-noise.research': prose(
    'Kahverengi gürültünün dikkate etkisi belirsiz.',
    'Bu istasyonun dayandığı çalışmada bir kontrol koşuluydu: 26 yetişkin kahverengi gürültü, sessizlik, yavaş müzik ve hızlı müzik eşliğinde dikkat testi yaptı; makalenin özeti iyileşmeleri yavaş müziğe bağlıyor (De Francesco ve ark., 2025).',
    'Kahverengi gürültünün sessizlikle karşılaştırmasına dair bir sonuç vermiyor.',
    'Beyaz ve pembe gürültü üzerine bir meta-analiz, kahverengi gürültüyle ilgili ölçütlere uyan bir çalışma bulamadı; bu yüzden oradaki ortalamalar burada geçerli değil (Nigg ve ark., 2024).'
  ),
  'text.brown-noise.differs': prose(
    'Çalışmada, koltuk başlığındaki bir hoparlörden sabit düzeyde bir kayıt çalındı.',
    'Burada ise gürültüyü tarayıcınız üretir; yani aynı kayıt değildir.',
    'Çalışmada gürültü 3 dakikalık dinlenme, 10 dakikalık dikkat testi ve bazı değerlendirmeler boyunca sürdü; burada belirli bir program yok.',
    playback
  ),
  'text.brown-noise.use': prose(
    withOrWithoutHeadphones,
    'Gürültü dikkatinizi dağıtıyorsa kapatın.'
  ),

  'text.white-noise.what': prose(
    'Tonu, vurusu ve müziği olmayan, sabit, rastgele bir ses.',
    'Yayın olmayan bir televizyon kanalının hışırtısı gibi, bütün frekanslarda eşit güçtedir.',
    noiseLoop
  ),
  'text.white-noise.research': prose(
    'Beyaz veya pembe gürültüyle yapılan laboratuvar görevlerinde DEHB’si olmayan karşılaştırma grupları daha kötü sonuç aldı (11 çalışma). DEHB’si veya yüksek düzeyde dikkat sorunları olan çocuklarda ve üniversite çağındaki katılımcılarda ise ortalamada küçük bir artış görüldü (13 çalışma; Nigg ve ark., 2024).',
    '8–10 yaş arası 90 çocukta, beyaz gürültüyle en dikkatli grup daha kötü, en az dikkatli grup daha iyi sonuç aldı; ortadaki grup değişmedi (Helps ve ark., 2014).',
    'Değerlendirmeye yönlendirilen 65 çocukta kaçırılan ve hatalı yanıtlar genelde değişmedi, ancak yanıtlar daha az değişkendi (Egeland ve ark., 2023).',
    '{grade} notu yalnızca dikkat görevlerindeki bu küçük, gruba özgü farkları kapsar; tıbbi bir iddia değildir.'
  ),
  'text.white-noise.differs': prose(
    'Çalışmalarda süreli testler sırasında, araştırmacıların belirlediği düzeylerde, kulaklıktan televizyon hışırtısı kaydı veya hazırlanmış bir parça çalındı.',
    'Burada gürültüyü tarayıcınız üretir, kulaklık şart değildir ve test yoktur.',
    playback,
    'Çalışmalara çocuklar ve gençler katıldı; sonuçları sizin için geçerli olmayabilir.'
  ),
  'text.white-noise.use': prose(
    withOrWithoutHeadphones,
    'Gürültüyle işiniz daha kötü gidiyorsa kapatın: bu çalışmalarda bazı gruplar daha kötü sonuç aldı.'
  )
};
