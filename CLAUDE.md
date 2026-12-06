# PoliLingo (React Native + Expo)

Yabancı öğrenciler için çok dilli rehber uygulaması. Flutter'dan React Native + Expo (TypeScript) ile yeniden yazılıyor. Expo Go ile test edilir; Flutter ve Android Studio kullanılmaz.

Eski Flutter kodu `flutter-legacy/` altında referans olarak duruyor (silme, değiştirme).

## Çalışma kuralları
- Her aşamadan önce Türkçe kısa plan anlat, onay bekle. Aşama sonunda özetle ve commit atmak isteyip istemediğini sor.
- `git push` yalnızca kullanıcı "push yap" derse, yalnızca `origin` (baran319/PoliLingo-RN) remote'una. `enes` remote'una asla push yapma, dokunma.
- Dosya silmeden önce sor.
- Paket eklerken her zaman `npx expo install`. Yalnızca Expo Go'da çalışan kütüphaneler. `@react-native-firebase` KULLANMA.
- Her aşama sonunda `npx tsc --noEmit` ve `npx expo lint`.
- Expo API'leri sık değişir: kod yazmadan önce `https://docs.expo.dev/versions/v<major>.0.0/` dokümanına bak.

## Komutlar
`npx expo start` (aynı Wi-Fi) · `npx expo start --tunnel` · `npx tsc --noEmit` · `npx expo lint`

## Yapı
- `src/app/` expo-router rotaları · `src/theme/` renk/tipografi (Flutter `app_theme.dart` ile aynı)
- `src/i18n/` i18next + `locales/*.json` (Flutter çevirileri aynen; `{param}` interpolation)
- `src/lib/firebase.ts` Firebase JS SDK (Auth + AsyncStorage persistence, Firestore, Storage)
- `src/components/` ortak UI (Button, TextField, SearchablePickerSheet, ToastHost) · `src/store/` zustand (authStore, toastStore) · `src/data/` sabit listeler
- `src/features/<ozellik>/` servisler · yol takma adı `@/` = `src/`
- Firebase config `.env` içinde (`EXPO_PUBLIC_FIREBASE_*`, git'e girmez; şablon `.env.example`). Kaynak: Flutter `web` config, proje `polilingo-4a22e`.

## Kütüphane karşılıkları
go_router→expo-router · riverpod→zustand · easy_localization→i18next+react-i18next+expo-localization · shared_preferences/hive→AsyncStorage · lottie→lottie-react-native · flutter_svg→react-native-svg · image_picker→expo-image-picker · google_fonts→@expo-google-fonts/inter

## Firestore / Storage şeması (Flutter ile birebir aynı, Flutter da aynı DB'yi kullanıyor)
- `users/{uid}`: uid, firstName, lastName, displayName, email, country, university, city, photoURL, createdAt, updatedAt, `savedGuides` (rehber id dizisi, arrayUnion/arrayRemove), `progress.{trackId|progressKey}.{completedSteps, checkedDocuments?, updatedAt}`
- `student_spots`: city, name, category, address, rating, visitedAt (Timestamp), createdAt
- Bölüm 0 (docs/DEMO_PLANI.md, işlem başı ücretlendirme) — yeni, Flutter bunları kullanmaz:
  - `users/{uid}`: ek alanlar `role` (`"admin"`, yalnızca konsoldan elle), `credits` (`aiQuestions`, `documentAnalysis`), `aiDaily` (`date`, `used`)
  - `services/{id}`: name/description (6 dil haritası), category, unit, price, currency, durationMinutes, active, order, delivery, grants, relatedGuideId, relatedBuddyId (`src/features/services/`)
  - `support_requests/{id}`: uid, userEmail, orderId?, type (`help|refund`), message, status (`open|resolved`), createdAt
  - `orders/{id}`: uid, userName, userEmail, serviceId, serviceName, unit, price, currency, grants, status, createdAt, updatedAt, paidAt, appointment, note (hizmet adı ve fiyatı sipariş anındaki kopya)
  - Yeni kural taslağı: `docs/firestore.rules` (tam dosya değil; mevcut kurallarla birleştirilecek)
- Storage: `profile_photos/{uid}/profile`

## Rotalar (Flutter router)
`/splash /language /onboarding /login /register /buddy/:id /guide/:id /city-guide /community` + sekmeler `/home /ai /buddy /guides /sos`

## Durum
- [x] Aşama 1: kurulum, tema, i18n, Firebase, auth servisi (ekran yok)
- [x] Aşama 2: splash, dil seçimi, onboarding, login (🌐 dil butonu dahil), register
  - Açılış akışı: ilk açılış splash→language→onboarding→login; sonra oturum varsa /home, yoksa /login (`onboarding_done` AsyncStorage anahtarı)
- [x] Aşama 3: alt sekmeli yapı + Home
  - `src/app/(tabs)/` (`expo-router/js-tabs` + özel `TabBar`): home, ai, buddy, guides, sos (Aşama 3-4'te dolduruldu)
  - Home: selamlama, ipucu, hızlı erişim, canlı ilerleme (`users/{uid}.progress`), duyurular, profil çekmecesi (`src/features/home/`)
  - Dil değiştirme: login 🌐 (`from=login`) ve profil çekmecesi "Dil · <ad>" satırı (`from=home`) `/language` ekranını açar, seçimden sonra geri döner. Etiket anahtarı `language.title`; dil listesi `src/i18n/languages.ts`
  - Rehber verisi tamamı `src/data/guides.ts` (GUIDES, progressKey, contentKey)
- [ ] Aşama 4 (parça parça, her parça sonunda test+commit):
  - [x] 4A guides + guide detail (`src/features/guides/`, `AppHeader` bileşeni)
  - [x] 4B buddy + buddy detail (`src/features/buddy/`, veri `src/data/buddies.ts`; Message/Connect/Save butonları Flutter'da da işlevsiz)
  - [x] 4C city guide (`src/features/cityGuide/`, veri `src/data/cities.ts`; student_spots canlı liste + öneri formu; `expo-clipboard`, `@react-native-community/datetimepicker` eklendi). Phrase cards bileşeni (`src/features/phrases/`) hazır ama Flutter'da SOS ekranında kullanılıyor, 4D'de bağlanacak
  - [x] 4D SOS (`(tabs)/sos.tsx`, ifade kartları burada), AI (`(tabs)/ai.tsx`, sahte sohbet 1.4 sn gecikme + anahtar kelime yanıtı), Community (`src/app/community.tsx`, veri `src/data/community.ts`; Home 'Hızlı Erişim'de kart)

- [x] Aşama 5: toparlama (dev-check ve ComingSoon silindi, README.md yazıldı, genel kontrol)

- [ ] Bölüm 0 / Aşama A (altyapı): [x] A1 tipler + seed (6 dil) + servis fonksiyonları + kural taslağı · [x] A2 yönetici paneli (`src/app/admin.tsx`, `src/features/admin/`, yalnızca Türkçe; profil çekmecesinde `role==='admin'` ise satır). `ordersApi.ts`: `useAllOrders` (admin), `useMyOrders(uid)` (where uid==, sıralama istemcide). (Geçici 'Örnek sipariş' butonu B2'de kaldırıldı.)

- [ ] Bölüm 0 / Aşama B (satın alma): [x] B1 katalog `/services` + detay `/services/[id]` (`src/features/services/ServiceCard.tsx`, `DateTimeField.tsx`; yeni çeviri anahtarları `services.*` 6 dilde; Home kartı + profil çekmecesi satırı; buddy hizmetlerinde buddy+tarih/saat seçimi, çakışma kontrolü Aşama C'de `bookings` ile) · [x] B2 ödeme onayı `/checkout/[id]` + başarı ekranı; `purchaseService` (ordersApi.ts): sipariş doğrudan `paid`, hak+sipariş tek transaction, fiyat/aktiflik işlemde yeniden doğrulanır; örnek sipariş butonu kaldırıldı; çeviri anahtarları `checkout.*` · [x] B3 `/purchases` (+`/purchases/[id]`), `/payments`, `/help` (SSS, destek mesajı, iade talebi = sipariş `refund_requested` + `support_requests` tek batch, taleplerim); admin 'Destek' sekmesi; profil çekmecesinde 3 satır; çeviri anahtarları `purchases.*`, `payments.*`, `help.*`. Kullanıcı kendi siparişini iptal edemez, yalnızca iade ister

- [ ] Bölüm 0 / Aşama C (giriş noktaları): [x] C1 rehber sonu 'Kişisel destek al' (`findGuideSupport`), Home ilerleme 'Yardım al'/durum, şehir 'Yerel destek iste' · [x] C2 Buddy rezervasyonu: `src/features/buddy/{slots,SlotPicker,ConnectionsList}`, `bookings/{buddyId_saat}` (buddyId, startAt, orderId, createdAt; `purchaseService` transaction'da çakışmayı `slot_taken` ile yakalar, admin iptal/iade `updateOrderStatus(order,status)` kaydı siler), buddy `availableHours`, Bağlantılarım = randevulu siparişler, `DateTimeField` silindi (`dateTimeLabel` → `format.ts`) · [x] C3 AI kota/kamera/dosya/belge analizi (`(tabs)/ai.tsx`: her soru, öneri çipleri dahil, `consumeAiQuestion` harcar; kota biterse satın alma düğmesi; kamera/dosya düğmeleri `expo-image-picker`+`expo-document-picker`, belge hakkı dosya seçilince düşer, sonuç sabit örnek, hiçbir şey yüklenmez; bot yanıtlarında 'Gelişmiş yardım al' → `/services`) · [x] C4 randevuya bağlı mesajlaşma (`src/features/messages/` ChatView/messagesApi/openChat, rota `/chat/[orderId]`, `orders/{id}/messages` {uid, from user|buddy, text, createdAt, reported}; `appointment.endAt` = startAt + hizmet süresi (yoksa 60 dk), orders create kuralı doğrular; 'Bildir' = mesaj `reported` + `support_requests` type `report`; admin 'Mesajlar' sekmesi buddy adına yanıtlar)
  - C4 ek kararları: Bağlantılarım'dan açılan sipariş detayında 'İade talep et'in yanında 'Mesaj at' butonu · mesajlaşma ödeme anından randevu bitişine (başlangıç + hizmet süresi) kadar açık · süre dolunca buton görünür, basınca 'Bu randevunun süresi doldu, artık mesaj gönderilemez' uyarısı, eski mesajlar okunabilir · iptal/iade edilmiş randevuda da gönderilemez · süre ve durum kontrolü Firestore kuralında da olacak

- [ ] Bölüm 0 / Aşama D (P0 temel): [x] D1 SOS numaraları (112 tek, 114 zehir, 182 MHRS, 157 YİMER) · [x] D2 rehber rozeti (`GUIDES_LAST_VERIFIED` sabiti `src/data/guides.ts`, tarihi linkleri kontrol edince güncelle) + 'Hata bildir' (`ReportOutdatedSheet`) · [x] D3 `/feedback` formu + admin 'Geri bildirim' sekmesi; ikisi de `feedback/{id}` {uid, type outdated_info|general, guideId?, rating?, feature?, message (her zaman, boş olabilir), lang, createdAt}, e-posta yok · [ ] D4 rehber içerikleri TR+AR (sonra RU), parçalar: [x] D4a ikamet+banka (anahtarlar `guide_content.<k>.{step_N_desc,doc_N,duration,source_N}`, anahtarı olmayan rehber/dil `guides.ts` İngilizcesine düşer) · [x] D4b üniversite+SGK · [x] D4c İstanbulkart · [x] D4d Rusça (5 rehberin tamamı TR+AR+RU)

## Notlar
- Arapça RTL: `I18nManager.forceRTL` tam etki için uygulama yeniden başlatması ister.
- fr.json ve es.json Flutter'da da eksik (217 anahtar en'e düşüyor); çeviri tamamlanmadı.
- Flutter'daki kullanılmayan paketler (dio, hive, shimmer, uuid, timeago) taşınmadı.
