# PoliLingo

Türkiye'ye gelen yabancı öğrenciler için çok dilli bir rehber uygulaması. Oturum açma, adım adım rehberler (oturma izni, banka, sağlık sigortası vb.), buddy bulma, şehir rehberi, acil durum bilgileri, yapay zekâ asistanı (sahte sohbet) ve topluluk ekranlarını içerir.

Uygulama başta Flutter ile yazılmıştı; şimdi **React Native + Expo (TypeScript)** ile yeniden yazıldı. Eski Flutter kodu `flutter-legacy/` klasöründe yalnızca referans olarak duruyor.

## Özellikler

| Bölüm | Açıklama |
| --- | --- |
| Açılış akışı | Splash, dil seçimi, tanıtım (onboarding), giriş ve kayıt (profil fotoğrafı dahil) |
| Home | Selamlama, günün ipucu, hızlı erişim, canlı ilerleme özeti, duyurular, profil çekmecesi |
| Rehberler | 5 adım adım rehber, arama, kaydetme, adım ve belge işaretleme (ilerleme Firestore'da saklanır) |
| Buddy | Buddy listesi, arama ve dil filtresi, buddy detayı |
| Şehir Rehberi | 81 il seçimi, toplu taşıma ve resmi hizmet bağlantıları, harita aramaları, öğrenci önerileri (Firestore) |
| SOS | Acil numaralar, faydalı Türkçe ifadeler (kopyalanabilir), hastaneler, ipuçları |
| AI | Anahtar kelimeye göre hazır yanıt veren sohbet (gerçek bir yapay zekâ bağlantısı yok) |
| Community | Akış, etkinlikler ve gruplar (sahte veri) |

Desteklenen diller: İngilizce, Türkçe, Arapça (RTL), Rusça, Fransızca, İspanyolca. Fransızca ve İspanyolca çevirilerinde eksik anahtarlar var, bunlar İngilizceye düşer.

## Teknolojiler

- Expo SDK 58, React Native 0.88, React 19, TypeScript
- Yönlendirme: expo-router (dosya tabanlı rotalar, alt sekmeler için `expo-router/js-tabs`)
- Backend: Firebase JS SDK (Authentication, Firestore, Storage). Flutter uygulamasıyla aynı Firebase projesini ve aynı veri şemasını kullanır
- Durum yönetimi: zustand
- Çeviri: i18next + react-i18next + expo-localization
- Yerel depolama: AsyncStorage
- Arayüz: expo-linear-gradient, @expo/vector-icons, expo-image, Inter yazı tipi (@expo-google-fonts/inter)
- Diğer: expo-image-picker, expo-clipboard, @react-native-community/datetimepicker

Yalnızca Expo Go ile çalışan kütüphaneler kullanılır; özel native modül (örn. `@react-native-firebase`) yoktur.

## Çalıştırma

Gereksinimler: Node.js (LTS), telefonda **Expo Go** uygulaması. Android Studio ya da Flutter gerekmez.

```bash
npm install
cp .env.example .env     # Firebase bilgilerini doldurun
npx expo start           # telefon ve bilgisayar aynı Wi-Fi'de olmalı
```

Terminalde çıkan QR kodu Expo Go ile okutun. Aynı ağda değilseniz `npx expo start --tunnel` kullanın.

### Ortam değişkenleri

`.env` dosyası git'e girmez. Şablonu `.env.example` dosyasındadır:

```
EXPO_PUBLIC_FIREBASE_API_KEY=
EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=
EXPO_PUBLIC_FIREBASE_PROJECT_ID=
EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET=
EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=
EXPO_PUBLIC_FIREBASE_APP_ID=
```

### Kontrol komutları

```bash
npx tsc --noEmit    # tip denetimi
npx expo lint       # lint
npx expo-doctor     # proje sağlık kontrolü
```

## Klasör yapısı

```
src/
  app/            expo-router rotaları (login, register, (tabs)/home, guide/[id], buddy/[id], city-guide, community ...)
  components/     ortak arayüz (Button, TextField, AppHeader, TabBar, ToastHost ...)
  data/           sabit veriler (rehberler, buddy'ler, ülkeler, üniversiteler, şehirler, community)
  features/       özelliğe göre servisler ve bileşenler (auth, home, guides, buddy, cityGuide, phrases)
  i18n/           i18next ayarı ve locales/*.json çeviri dosyaları
  lib/            Firebase başlatma
  store/          zustand store'ları (authStore, toastStore)
  theme/          renk, tipografi ve aralıklar (Flutter temasıyla aynı değerler)
flutter-legacy/   eski Flutter uygulaması (salt okunur referans)
```

`@/` yol takma adı `src/` klasörünü gösterir.

## Firestore / Storage şeması

Flutter uygulamasıyla birebir aynıdır; iki uygulama aynı veritabanını paylaşır.

- `users/{uid}`: uid, firstName, lastName, displayName, email, country, university, city, photoURL, createdAt, updatedAt, `savedGuides` (rehber id dizisi), `progress.{anahtar}.{completedSteps, checkedDocuments, updatedAt}`
- `student_spots`: city, name, category, address, rating, visitedAt (Timestamp), createdAt
- Storage: `profile_photos/{uid}/profile`

## Flutter'dan React Native'e geçiş

| Flutter | React Native / Expo |
| --- | --- |
| go_router | expo-router |
| riverpod | zustand |
| easy_localization | i18next + react-i18next + expo-localization |
| shared_preferences / hive | AsyncStorage |
| image_picker | expo-image-picker |
| google_fonts | @expo-google-fonts/inter |
| url_launcher | `Linking` (react-native) |
| firebase_auth / cloud_firestore / firebase_storage | Firebase JS SDK (`firebase`) |

Taşıma sırasında renkler, tasarım, çeviri dosyaları (`{param}` biçimiyle) ve Firestore alan adları değiştirilmeden korundu. Açılış akışı iyileştirildi: ilk açılışta splash, dil, onboarding ve login gösterilir; sonraki açılışlarda oturum açıksa doğrudan Home açılır.

## Bilinen sınırlamalar

- Flutter'da da çalışmayan bazı butonlar bilerek olduğu gibi bırakıldı: Buddy "Mesaj", "Bağlan" ve favori, Community "Katıl" (etkinlik), "Paylaş" ve "Fotoğraf".
- AI sohbeti hazır yanıtlarla çalışır, gerçek bir model çağırmaz.
- Community ve Buddy verileri sabit örnek veridir.
- Arapçaya geçişte yön (RTL) değişikliğinin tam uygulanması için uygulamanın yeniden başlatılması gerekir.
- Rehber belgeleri, adım açıklamaları ve süreler Flutter'daki gibi İngilizce kalır.
