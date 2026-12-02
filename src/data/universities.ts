export type UniversityOption = { name: string; city: string };

// Flutter register_screen.dart ile aynı liste (İngilizce, Firestore'a bu değerler yazılır).
// city boşsa kullanıcı şehri kendisi girer ("Other").
export const UNIVERSITIES: readonly UniversityOption[] = [
  { name: 'Istanbul University', city: 'Istanbul' },
  { name: 'Istanbul Technical University', city: 'Istanbul' },
  { name: 'Bogazici University', city: 'Istanbul' },
  { name: 'Marmara University', city: 'Istanbul' },
  { name: 'Yildiz Technical University', city: 'Istanbul' },
  { name: 'Koç University', city: 'Istanbul' },
  { name: 'Sabancı University', city: 'Istanbul' },
  { name: 'Middle East Technical University', city: 'Ankara' },
  { name: 'Ankara University', city: 'Ankara' },
  { name: 'Hacettepe University', city: 'Ankara' },
  { name: 'Gazi University', city: 'Ankara' },
  { name: 'Bilkent University', city: 'Ankara' },
  { name: 'Ege University', city: 'Izmir' },
  { name: 'Dokuz Eylul University', city: 'Izmir' },
  { name: 'Anadolu University', city: 'Eskisehir' },
  { name: 'Eskisehir Technical University', city: 'Eskisehir' },
  { name: 'Akdeniz University', city: 'Antalya' },
  { name: 'Erciyes University', city: 'Kayseri' },
  { name: 'Karadeniz Technical University', city: 'Trabzon' },
  { name: 'Cukurova University', city: 'Adana' },
  { name: 'Other', city: '' },
];
