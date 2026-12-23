import type { help as en } from '../en/help';

export const help: Record<keyof typeof en, string> = {
  'shortcuts.close': 'kapat',
  'shortcuts.hint': 'Metin sayfalarında ok tuşları her zamanki gibi sayfayı kaydırır.',
  'shortcuts.on': 'kısayollar: açık',
  'shortcuts.off': 'kısayollar: kapalı',
  'key.space': 'boşluk',
  'key.volume': '↑ ↓',
  'key.session': 'j k',
  'key.mute': 'm',
  'key.theme': 't',
  'key.timer': '1 2 3 4',
  'action.play': 'Çal veya duraklat',
  'action.volume': 'Sesi %5 artır veya azalt',
  'action.session': 'Sonraki veya önceki istasyon',
  'action.mute': 'Sesi kapat veya aç',
  'action.theme': 'Temayı değiştir',
  'action.timer': 'Süre: 25, 50, 90 dk veya ∞',
  'action.help': 'Kısayolları göster'
};
