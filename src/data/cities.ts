/** Flutter city_guide_screen.dart içindeki şehir verileri. */
export type CityInfo = { name: string; translationKey: string; transportName: string; transportUrl: string };

export const CITY_INFOS: CityInfo[] = [
  { name: 'Istanbul', translationKey: 'istanbul', transportName: 'Istanbulkart', transportUrl: 'https://www.istanbulkart.istanbul/' },
  { name: 'Ankara', translationKey: 'ankara', transportName: 'EGO', transportUrl: 'https://www.ego.gov.tr/' },
  { name: 'Izmir', translationKey: 'izmir', transportName: 'ESHOT', transportUrl: 'https://www.eshot.gov.tr/' },
  { name: 'Eskisehir', translationKey: 'eskisehir', transportName: 'Estram', transportUrl: 'https://www.estram.com.tr/' },
  { name: 'Antalya', translationKey: 'antalya', transportName: 'Antalya Metropolitan Municipality', transportUrl: 'https://www.antalya.bel.tr/' },
];

export const TURKISH_CITIES: string[] = [
  'Adana',
  'Adıyaman',
  'Afyonkarahisar',
  'Ağrı',
  'Aksaray',
  'Amasya',
  'Ankara',
  'Antalya',
  'Ardahan',
  'Artvin',
  'Aydın',
  'Balıkesir',
  'Bartın',
  'Batman',
  'Bayburt',
  'Bilecik',
  'Bingöl',
  'Bitlis',
  'Bolu',
  'Burdur',
  'Bursa',
  'Çanakkale',
  'Çankırı',
  'Çorum',
  'Denizli',
  'Diyarbakır',
  'Düzce',
  'Edirne',
  'Elazığ',
  'Erzincan',
  'Erzurum',
  'Eskişehir',
  'Gaziantep',
  'Giresun',
  'Gümüşhane',
  'Hakkari',
  'Hatay',
  'Iğdır',
  'Isparta',
  'İstanbul',
  'İzmir',
  'Kahramanmaraş',
  'Karabük',
  'Karaman',
  'Kars',
  'Kastamonu',
  'Kayseri',
  'Kırıkkale',
  'Kırklareli',
  'Kırşehir',
  'Kilis',
  'Kocaeli',
  'Konya',
  'Kütahya',
  'Malatya',
  'Manisa',
  'Mardin',
  'Mersin',
  'Muğla',
  'Muş',
  'Nevşehir',
  'Niğde',
  'Ordu',
  'Osmaniye',
  'Rize',
  'Sakarya',
  'Samsun',
  'Şanlıurfa',
  'Siirt',
  'Sinop',
  'Şırnak',
  'Sivas',
  'Tekirdağ',
  'Tokat',
  'Trabzon',
  'Tunceli',
  'Uşak',
  'Van',
  'Yalova',
  'Yozgat',
  'Zonguldak',
];

/** Türkçe karakterleri sadeleştirip küçük harfe çevirir (Flutter _normalizeCity). */
export function normalizeCity(city: string): string {
  return city
    .toLowerCase()
    .replace(/\u0307/g, '')
    .replace(/ı/g, 'i')
    .replace(/ğ/g, 'g')
    .replace(/ü/g, 'u')
    .replace(/ş/g, 's')
    .replace(/ö/g, 'o')
    .replace(/ç/g, 'c');
}
