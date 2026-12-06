# PoliLingo — Salı Demosu İçin Geliştirme Planı ve To-Do Listesi

**Ders:** Digital Entrepreneurship · **Demo:** Salı, 8 Aralık 2026 · **Hazırlanma:** 2 Aralık 2026

Bu plan şu kaynaklara dayanıyor:
- `PoliLingo_Business_Model_Canvas_TR_Items.pdf` / `PoliLingo_Yeni_PDF.pdf` (BMC, TR + EN)
- `PoliLingo LocalGuide — Value Proposition Canvas` (16 sayfa, TR + EN) ve `PoliLingo_Value_Proposition_Canvas.pdf` (4 sayfa)
- `PoliLingo – Müşteri Görüşmeleri.pdf` (3 öğrenci, 4 teknik)
- `PoliLingo_Exam_Answers_Q1-Q10_Short.docx`
- `digital girişim tahta/` (32 ders tahtası fotoğrafı)
- Uygulamanın şu anki kodu (React Native / Expo, `baran319/PoliLingo-RN`)
- **`PoliLingo_Islem_Basina_Ucretlendirme_Uygulama_Plani.pdf` (ekibin v2 isteği, 6 Aralık 2026 eklendi → Bölüm 0)**

> **Sıra:** Önce **Bölüm 0** (ekibin işlem başı ücretlendirme isteği), sonra §3'teki kendi maddelerimiz. Ortak maddeler Bölüm 0'da birleştirildi.

---

## 0. Ekibin isteği: İşlem başı ücretlendirme (pay-per-use)

**Model:** Temel hizmetler ücretsiz. Kullanıcı sadece ihtiyaç duyduğu tek bir hizmet için ödeme yapar. **Aylık abonelik yok.** Bu yüzden §3'teki eski "P1-1 Premium abonelik ekranı" maddesi **iptal edildi**, yerini bu bölüm aldı.

### 0.1 Alınan kararlar (6 Aralık 2026)
| Konu | Karar |
|---|---|
| Fiyatlar | **Örnek fiyatlar** gösterilir, admin panelinden değiştirilebilir (aşağıdaki tablo) |
| Ödeme | **Gerçek para alınmaz.** Ödeme ekranında **kart bilgisi alanı olmaz**, sadece hizmet özeti + toplam + "Öde / Onayla" butonu. Onaylayınca sipariş "ödendi" olur. Gerçek ödeme (iyzico/Stripe, mağaza kuralları) demodan sonra |
| Ekran etiketleri | Ekranlarda "demo" ibaresi **yok**, açıklama sunumda sözlü yapılır |
| Admin | Sadece **Baran** (`aydinyurtb@gmail.com` hesabı). Enes'ten Baran'ı Firebase projesine **Editor** olarak eklemesi istenecek, böylece kuralları Baran yönetir |
| AI belge analizi | Akış gösterilir (fotoğraf/dosya seç → analiz), **örnek bir sonuç** döner. Gerçek AI demodan sonra |
| Zorunlu uyarı (PDF'ten, ürün kuralı) | Her ücretli hizmet detayında: *"Bu ücret PoliLingo destek hizmeti içindir, resmî başvuru harcı değildir. Hiçbir ücretli hizmet resmî işlemin kabulünü garanti etmez."* (6 dilde) |

> **Teknik not (gerçek ürün için):** Demo sürümünde sipariş durumu uygulamanın kendisi tarafından yazılıyor. Gerçek ödemeye geçerken ödeme doğrulaması ve sipariş durumu **sunucuya** (Cloud Functions) taşınmalı. Aksi halde kullanıcı sahte "ödendi" kaydı oluşturabilir.

### 0.2 Örnek hizmet kataloğu
| Hizmet (arayüz adı) | Kategori | Ücret birimi | Örnek fiyat | Teslimat |
|---|---|---|---|---|
| Smart Document Analysis | AI | Belge başına | ₺99 | Çeviri + detaylı açıklama + kişisel kontrol listesi |
| AI ek soru paketi | AI | Paket | ₺49 / 50 soru | Ücretsiz kota bitince ek soru hakkı |
| Residence Permit Support | Rehber | İşlem başına | ₺299 | Kişisel destek talebi |
| Bank Account Support | Rehber | İşlem başına | ₺299 | Kişisel destek talebi |
| University Registration Support | Rehber | İşlem başına | ₺299 | Kişisel destek talebi |
| Buddy Video Call | Buddy | Seans (30 dk) | ₺149 | Planlı çevrim içi görüşme |
| Physical Buddy Assistance | Buddy | Saat başına | ₺250 | Yerel öğrencinin yanında gelmesi |
| Local Assistance (Şehir) | Şehir | Hizmet başına | ₺199 | İsteğe bağlı yerel destek talebi |
| Gönüllü Buddy | Buddy | — | Ücretsiz | Gönüllü destek talebi |

**Hep ücretsiz kalanlar:** SOS (hesap şartı yok), temel rehberler ve belge listeleri, şehir bilgisi/harita/resmî linkler, görev listesi ve temel hatırlatma, temel AI soru-cevap (kota dahilinde), gizlilik ve güvenlik.

### 0.3 Aşama A: Altyapı
- [ ] **Firestore `services`:** id, ad ve açıklama (6 dil), kategori, ücret birimi, fiyat, para birimi (TRY), süre, aktif/pasif, ilgili rehber/buddy, sıra. Başlangıç verisi 0.2'deki tablo.
- [ ] **Firestore `orders`:** uid, serviceId, **fiyat ve hizmet adının o anki kopyası**, durum (`pending` → `paid` → `completed` / `cancelled` / `refund_requested` / `refunded`), oluşturulma zamanı, randevu bilgisi (buddyId, tarih-saat, yüz yüze/online), not.
- [ ] **Kullanım hakları:** `users/{uid}.credits` (ör. `aiQuestions`, `documentAnalysis`). Satın almada artar, kullanımda azalır. Ücretsiz AI kotası: günde 10 soru (örnek).
- [ ] **Admin rolü:** `users/{uid}.role = "admin"` sadece Baran'da. Kurallar admin kontrolünü bu alan üzerinden yapar.
- [ ] **Yönetici paneli** (sadece admin'e görünen ekran, profil menüsünde): hizmet listesi → fiyat/süre düzenle, aktif/pasif yap · sipariş listesi ve durum değiştirme (ör. "tamamlandı", "iade edildi") · basit gelir özeti (toplam sipariş, toplam tutar).
- [ ] **Firestore kuralları:** `services` herkes okur, sadece admin yazar · `orders` kullanıcı kendi siparişini oluşturur ve okur, admin hepsini okur/günceller · `users.role` ve `credits` alanlarını kullanıcı kendisi değiştiremez (demo sürümünde credits istisnası, bkz. teknik not).

### 0.4 Aşama B: Satın alma akışı (PDF s.3)
- [ ] **Hizmet kataloğu ekranı** (Premium Services / Ücretli Hizmetler): kategorilere göre kartlar, örnek fiyat, ücret birimi.
- [ ] **Hizmet detay ekranı:** kapsam, teslim şekli, süre, (varsa) randevu seçimi, toplam ücret, iptal/iade koşulları, zorunlu uyarı.
- [ ] **Ödeme onay ekranı:** sipariş özeti + toplam + "Öde / Onayla". **Kart alanı yok.** Onay → `orders` kaydı `paid` → başarı ekranı.
- [ ] **Teslimat:** belge analizi → kullanım hakkı; kişisel destek → talep kaydı; Buddy → onaylı randevu.
- [ ] **Profil menüsü:** **My Purchases** (siparişler + durum + detay), **Payment History** (tarih, tutar, makbuz özeti), **Help & Refunds** (destek mesajı, iade talebi → sipariş `refund_requested`).

### 0.5 Aşama C: Mevcut ekranlara giriş noktaları (PDF s.1)
- [ ] **Ana sayfa:** "Ücretli Hizmetler" kartı → katalog · **SOS'a doğrudan erişim** kartı.
- [ ] **Rehber detay:** rehberin sonunda **"Kişisel destek al"** → ilgili Support hizmeti (ikamet / banka / üniversite).
- [ ] **İlerleme (ana sayfa):** görevde **"Yardım al"** → ilgili hizmet; satın alınmış destek varsa durumunu göster.
- [ ] **Buddy detay:** boş "Bağlan/Mesaj" butonları yerine **"Book a Buddy"**: gönüllü (ücretsiz) ve ücretli (video / yüz yüze) seçenekleri ayrı, fiyat, **müsait saat seçimi**, aynı buddy + aynı saat için **çakışma kontrolü**. Buddy sekmesindeki "Bağlantılarım" rezervasyonları listeler. (§3 P0-2 bununla birleşti.)
- [ ] **Şehir Rehberi:** öğrenci önerisi kartında **"Yerel destek iste"** → Local Assistance hizmeti.
- [ ] **AI Asistan:** mesaj alanına **kamera** ve **dosya** butonu (expo-image-picker, expo-document-picker) → Smart Document Analysis akışı → örnek analiz sonucu (çeviri, açıklama, kontrol listesi) · cevabın altında **"Gelişmiş yardım al"** · ücretsiz soru kotası göstergesi, kota bitince ek soru paketi. Mikrofon / sesli çeviri → demodan sonra.

### 0.6 PDF'teki P0 temel maddeler (§3 ile ortak)
- [ ] Acil numaralar doğrulanmış (§3 P0-1: 182 düzeltme, 114, 157 YİMER, tekrar eden 112)
- [ ] Tüm ekranlar seçilen dilde (§3 P0-3: rehber içerik çevirileri)
- [ ] Gizlilik: belge verisi asgari tutulur (demo sürümünde belge sunucuya yüklenmez), şikâyet/engelleme (buddy için "Bildir")

### 0.7 Demodan sonraya (PDF P2 ve gerçek ürün)
- Gerçek ödeme sağlayıcısı + sunucu doğrulaması + çift ödeme koruması (iOS/Android mağaza kuralları kontrol edilecek: dijital ürün ve gerçek kişi hizmeti ayrı değerlendirilir)
- Gerçek AI belge analizi ve sesli çeviri
- Buddy komisyonu ve ödemeleri, iade yönetimi
- Analitik: satın alma dönüşümü, işlem başı maliyet, memnuniyet, iade oranı (§3 P1-2 ile birleşir)

### 0.8 Business Model Canvas güncellemesi (slayt/doküman, kod değil)
- **Revenue Streams:** Pay-per-use services, paid personalized assistance, paid document analysis, local guide service commissions, optional service packages. ("Premium abonelikler" çıkarılır.)
- **Cost Structure:** AI, sunucu, bakım, pazarlama ve Buddy ödemeleri.

---

## 1. Hoca demoda ne görmek isteyecek? (Ders notlarından çıkarım)

Tahta fotoğraflarına göre dersin ana çizgisi **Steve Blank'in Customer Discovery** süreci ve **Osterwalder'ın Value Proposition Design** yöntemi. Demoda bu kavramları **uygulamanın içinde göstermek** en çok puanı getirir:

| Ders kavramı (tahtadan) | Demoda nasıl gösterilir |
|---|---|
| *"Startup is not execution of a model, it is a search process"* | Müşteri görüşmeleri → özellik kararları → test → ölçüm döngüsü |
| *Get out of the building* / 6 müşteri içgörüsü tekniği | "Bu özelliği Öğrenci 3 istedi" gibi her özelliği görüşmeye bağlamak |
| *Search for Problem/Solution Fit* | VPC'deki her acı gidericinin uygulamada karşılığı (izlenebilirlik tablosu, §3) |
| *Develop the product for the few, not the many* (MVP) | Önce İstanbul'daki uluslararası öğrenciler; turist/dijital göçebe sonra |
| *Test the solution: High-fidelity MVP test → Measure customer behaviour* | Uygulama içi ölçüm (analitik) + geri bildirim formu |
| *Pivot or Proceed: Verify metrics* | "Pass/fail" hedefli hipotez tablosu ve sonuçları |
| *Use the BMC as the Customer Discovery Scorecard* | BMC'deki gelir modelinin (freemium) uygulamada denenmesi |
| *Data-driven decision making* (Google Analytics, CRM, AI) | Basit bir metrik paneli |
| *Customer interaction: personalized messages, online support, reviews, feedback forms* | Buddy mesajlaşma/talep, puan-yorum, geri bildirim formu |
| *Automated operations: Chatbots, AI-Agents* | Gerçek (ya da kaynaklı) AI asistan |
| *Challenges: Cybersecurity & data privacy, Customer trust & online credibility* | Gizlilik ekranı, hesap silme, "resmi kaynaklarla doğrulandı" rozetleri |

---

## 2. Boşluk analizi: Canvas'lar ne vaat ediyor, uygulama ne yapıyor?

### Müşteri görüşmelerinden çıkan 4 istek (Co-Creator) ve 3 ortak bulgu

| # | Öğrencilerin istediği | Uygulamada durum | Boşluk |
|---|---|---|---|
| 1 | **Ana dilde adım adım yardım** (Öğrenci 3) | Rehberler var, başlıklar çevrili | ❌ Adım açıklamaları, belgeler ve süreler **sadece İngilizce**. Ana istek tam karşılanmıyor. |
| 2 | **Yüz yüze veya online yerel öğrenci eşleşmesi** (Öğrenci 1, 2, 3) | Buddy listesi ve detay ekranı var | ❌ "Mesaj" ve "Bağlan" butonları **çalışmıyor**. Canvas'taki temel farklılaştırıcı (insan desteği) demoda gösterilemiyor. |
| 3 | **"Resmi kaynaklardan doğrulanmış" güncel bilgi** (Öğrenci 3) | Rehberlerde uyarı metni ve resmi link var | ⚠️ Rehber başına "son kontrol tarihi" yok. Hatalı bilgi bildirme yok. SOS'ta **yanlış numara** var (aşağıya bak). |
| 4 | **Net belge listesi** (Öğrenci 2) | Belge kontrol listesi var ✅ | ⚠️ Sadece İngilizce. |
| B1 | Bilgi net ve güncel değil | — | Doğrulama rozetleri ve geri bildirim |
| B2 | Güven her şeyden önemli | Buddy'de "doğrulandı" rozeti (sahte veri) | Puan/yorum, gizlilik, doğrulanmış bilgi |
| B3 | Ayrıntılı yardıma ödeme isteği var | — | ❌ Freemium/premium hiç yok (BMC gelir modeli denenmiyor) |

### VPC "Değer Haritası" ve BMC maddeleri

| Canvas maddesi | Durum |
|---|---|
| Çok dilli **AI** şehir ve bürokrasi asistanı (VPC: *"RAG, bot tahmin yürütmez, kaynaklara dayanır"*) | ❌ Anahtar kelimeyle hazır cevap veriyor, gerçek AI değil |
| **Anlık çeviri** (VPC MVP) | ⚠️ Sadece 8 hazır Türkçe ifade kartı var |
| **Son tarih hatırlatmaları** (VPC "beklenmedik kazanç", "süre ve randevu kaçırma" acısı) | ❌ Yok |
| **SIM kart ve mobil internet paketlerine kolay erişim** (BMC değer önerisi + GSM ortakları + GSM reklam geliri) | ❌ Uygulamada hiç yok |
| **Konaklamaya kolay erişim**, ortak yurtlar (BMC) | ⚠️ Sadece haritada "yurt ara" linki var |
| **Dolandırılma korkusu**, sahte ilan (VPC acılar) | ❌ Uyarı/ipucu yok |
| **Müşteri geri bildirimi** (BMC Customer Relationships) | ❌ Yok |
| **Premium abonelik**, ücretli rehber, premium rehberler (BMC gelir) | ❌ Yok |
| **Puanlanmış, doğrulanmış rehberler** (VPC) | ⚠️ Puanlar sahte veri, yorum yok |
| Pasaport ve kişisel verilerin güvende olması (VPC "zorunlu kazanç") | ⚠️ Gizlilik metni, hesap silme yok |

### Bulunan hatalar (demodan önce mutlaka düzeltilmeli)

- 🐞 **SOS'ta yanlış numara:** `182` "zehir danışma" olarak yazılmış. **182 = MHRS hastane randevu hattı.** Zehir danışma hattı **114**'tür (UZEM). Enes'in Flutter versiyonunda da aynı hata var. Güvenilir bilgi vaat eden bir uygulamada demo sırasında yakalanırsa çok kötü olur.
- 🐞 **SOS'ta 112 iki kez var** ("Genel acil" ve "Ambulans"). Türkiye'de 2021'den beri tek acil numara 112. Tekrar kafa karıştırıyor.
- ➕ **157 YİMER (Yabancılar İletişim Merkezi) yok.** Öğrenci 1 görüşmede doğrudan *"157 Göç İdaresi hattından yardım aldı"* dedi. Görüşmeden gelen bir özellik olarak eklemek çok iyi bir demo anı olur.
- ➕ **182 MHRS** (hastane randevusu) doğru etiketiyle kalabilir. VPC'deki "hastane randevusu almak" işine uyuyor.

> Not: Numaraları eklemeden önce resmi kaynaklardan bir kez daha teyit edin (turkiye.gov.tr, goc.gov.tr).

---

## 3. Önerilen özellikler: öncelik sırasıyla

**Öncelik:** P0 = demo için şart · P1 = büyük artı · P2 = vakit kalırsa
**Efor:** S = birkaç saat · M = yarım gün · L = 1 gün+

### P0 — Demo için şart

#### P0-1. SOS numaralarını düzelt + 157 YİMER ekle · S
- 182'yi "MHRS – Hastane randevusu" olarak düzelt, 114 "Zehir danışma" ekle, tekrar eden 112'yi kaldır, 157 YİMER ekle ("Yabancılar için çok dilli destek").
- 6 dilde çeviri anahtarları.
- **Canvas bağlantısı:** VPC "Acil bilgilere erişimi hızlandırır", görüşme Öğrenci 1.

#### P0-2. Buddy ile gerçek bağlantı talebi ("Bağlan" butonu) · M-L
Canvas'ın **temel farklılaştırıcısı** (*"Dijital rehberlik + insan desteği + topluluk"*) ve 3 öğrencinin de en çok istediği özellik. Şu an buton boş.
- "Bağlan"a basınca form: **Yüz yüze / Online** seçimi, konu (İkamet, Banka, Vergi numarası, Hastane, Ev, Diğer), tarih tercihi, kısa not.
- Firestore `buddy_requests` koleksiyonuna yazılır. Durum: `beklemede → kabul edildi → tamamlandı`.
- Buddy sekmesindeki "Bağlantılarım" sekmesi bu talepleri listeler (şu an boş bir ekran).
- "Mesaj" butonu, ilk sürümde talebin içindeki not alanı olabilir. Gerçek sohbet P2.
- Demo için: Talep 5 saniye sonra otomatik "kabul edildi" olabilir, ya da Enes başka telefondan kabul eder. **Bu demo anı çok etkili olur.**
- **Canvas:** VPC "Doğrulanmış Buddy eşleşmesi", BMC "İnsandan insana destek", "Kullanıcıları yerel rehberlerle buluşturma".

#### P0-3. Rehber içeriklerini en az Türkçe ve Arapçaya çevir · M
- Şu an adım açıklamaları, belge listeleri ve süreler İngilizce. Ana müşteri isteği (#1) bu.
- `src/data/guides.ts` içindeki metinleri çeviri anahtarlarına taşı. Önce **TR + AR**, sonra RU.
- **Canvas:** Co-Creator #1, VPC "Kendi dilinde anlaşılır yönlendirme".

#### P0-4. "Resmi kaynaklardan doğrulandı" rozeti + "Hata bildir" · S-M
- Her rehberin üstünde: **✓ Resmi kaynaklarla doğrulandı · Son kontrol: 01.12.2026** + kaynak sayısı.
- Rehberin altında: **"Bu bilgi güncel değil mi? Bildir"** → kısa form → Firestore `feedback` (tip: `outdated_info`).
- **Canvas:** Co-Creator #3 ("doğrulanmış ibaresi kritik"), BMC "Resmî bilgilerin güncellenmesi", ders "Customer trust and online credibility".

#### P0-5. Uygulama içi geri bildirim formu · S
- Profil menüsünde **"Geri bildirim gönder"**: 1-5 yıldız, "En çok hangi özellik işine yaradı?", serbest metin.
- Firestore `feedback`.
- **Canvas:** BMC "Müşteri geri bildirimi", ders "reviews and feedback forms", Customer Discovery "Verify customers".

#### P0-6. Demo hazırlığı (kod dışı) · M
§6'ya bak. Test verilerinin temizlenmesi, demo hesabı, yedek video, internet.

### P1 — Büyük artı

#### ~~P1-1. Freemium / Premium ekranı~~ · İPTAL → Bölüm 0 (işlem başı ücretlendirme) ile değiştirildi

<details><summary>Eski içerik (referans)</summary>

#### P1-1. Freemium / Premium ekranı + "Premium'a ilgi" deneyi · M
**Ödeme alınmayacak.** Amaç BMC'deki gelir hipotezini **The Scientist** tekniğiyle test etmek. Bu ders için çok değerli.
- Ekran: **Ücretsiz** (rehberler, AI, SOS, topluluk) vs **Premium** (öncelikli buddy eşleşmesi, yanında gelen rehber, detaylı/premium rehberler, belge kontrolü).
- Fiyat seçenekleri: örneğin "Aylık ₺X / Tek seferlik işlem ₺Y". Hangisine basıldığı kaydedilir.
- Buton: **"Bekleme listesine katıl"** → Firestore `premium_interest`. Kullanıcıya "Henüz aktif değil, ilgin için teşekkürler" mesajı.
- Bu bir **"fake door" / smoke test** deneyi. Demoda "Kaç kişi premium'a tıkladı?" diye sonuç gösterilir.
- **Canvas:** BMC Revenue Streams, Öğrenci 2'nin "ayrıntılı yardıma ödeme yaparım" sözü, VPC "Fiyat fikirleri test edilecek hipotezlerdir".

</details>

#### P1-2. Basit analitik + "Metrikler" paneli · M
- Önemli olayları Firestore `analytics_events`'e yaz: rehber açıldı, adım işaretlendi, AI'a soru soruldu, buddy talebi, premium tıklaması, dil seçimi. **Kişisel veri yazılmaz**, sadece olay adı, dil, tarih ve anonim kullanıcı kimliği.
- Profil menüsünde gizli bir **"Metrikler (demo)"** ekranı: En çok açılan rehber, dil dağılımı, toplam buddy talebi, premium ilgi oranı.
- **Ders:** "Data-driven decision making: Google Analytics, CRM, AI", "Verify metrics → Pivot or Proceed". Demoda bu ekranı göstermek doğrudan ders konusu.

#### P1-3. Gerçek AI asistan (kaynaklı cevap) · L
- VPC'nin MVP'si *"AI sohbet asistanı (resmi kaynaklar, RAG); bot tahmin yürütmez"*. Şu anki bot sahte.
- **Önerilen yol:** **Firebase AI Logic** (Gemini) ile Firebase JS SDK üzerinden çağırmak. Ayrı sunucu gerekmez ve API anahtarı uygulama koduna gömülmez. Enes'in Firebase konsolunda özelliği açması gerekir. Ücretsiz kotası ve Expo Go uyumluluğu **kurulumdan önce doğrulanmalı**.
- **Basit RAG:** Bizim 5 rehberin içeriği ve resmi linkler sistem talimatına konur. AI sadece bunlara dayanarak cevap verir, cevabın altında **kaynak linki** gösterir, bilmediğinde "157 YİMER'i arayın / resmi siteye bakın" der.
- Kullanıcının dilinde cevap verir (6 dil).
- **Yedek plan:** Kurulum yetişmezse mevcut bot kalır ama cevaplar rehber içeriğine bağlanır ("İkamet rehberini aç" butonu) ve ekranda "Demo modu" yazar. **Asla sahte AI'ı gerçekmiş gibi sunmayın.**
- **Güvenlik notu (ders: Cybersecurity):** API anahtarını uygulama koduna gömmek güvenlik açığıdır. Bu yüzden Firebase AI Logic tercih ediliyor. Sunumda bunu anlatmak artı puan.

#### P1-4. "Memura göster" modu · S
- Görüşmelerde en çok geçen sorun **memurlarla iletişimde dil engeli** (Öğrenci 2 ve 3).
- SOS'taki Türkçe ifade kartlarına ve rehber adımlarına **"Göster"** butonu: Türkçe cümle **tam ekran, büyük yazıyla** açılır, öğrenci telefonu görevliye gösterir.
- Rehbere özel cümleler: "İkamet izni başvurusu için geldim", "Vergi numarası almak istiyorum", "Öğrenci hesabı açmak istiyorum" vb.
- **Canvas:** VPC "Anlık çeviri", "Dil engeli → çok dilli destek". Ucuz ama demoda çok etkili.

#### P1-5. Yeni rehberler: SIM kart/IMEI ve Ev kiralama/yurt · M
- **SIM kart & telefon kaydı (IMEI):** BMC'de değer önerisi, ortak (Turkcell/Vodafone/Türk Telekom) ve gelir kalemi olarak geçiyor ama uygulamada hiç yok. Yurt dışından getirilen telefonların belirli bir süre sonra kayıt gerektirmesi yabancı öğrencilerin gerçek bir sorunu. **Süre ve ücretler sık değiştiği için içerik resmi kaynaktan (BTK / e-Devlet) teyit edilmeli.**
- **Ev kiralama ve yurt:** Kira sözleşmesi, depozito, adres kaydı (öğrenci 2 "adres kaydı" sorununu yaşadı), **sahte ilan/dolandırıcılık uyarıları** (VPC acısı).
- Mevcut rehber yapısına ekleniyor (adımlar, belgeler, kaynaklar, ilerleme).

#### P1-6. Gizlilik ve güven · S-M
- Kayıtta **KVKK/gizlilik onayı** kutusu ve kısa gizlilik metni ekranı ("Hangi veriyi neden tutuyoruz").
- Profil menüsünde **"Hesabımı sil"** (Firebase hesabı + `users/{uid}` dokümanı).
- **Ders:** "Cybersecurity and Data Privacy Issues", sınav cevabı Q7: *"collect only the data you need"*. VPC "Pasaport ve kişisel verilerin güvende olması" (zorunlu kazanç).

### P2 — Vakit kalırsa

| # | Özellik | Efor | Canvas bağlantısı |
|---|---|---|---|
| P2-1 | **Son tarih hatırlatıcısı:** İkamet izni bitiş tarihi girilir, ana sayfada geri sayım ve yerel bildirim gösterilir (`expo-notifications`, Expo Go'da yerel bildirim desteği doğrulanmalı) | M | VPC "Geç kalmadan gelen son tarih hatırlatmaları", "Süre aşımı" riski |
| P2-2 | **Buddy puan ve yorumları** (tamamlanan talepten sonra) | M | VPC "Doğrulanmış ve puanlanmış rehberler", ders "reviews" |
| P2-3 | **Buddy olarak başvur** (yerel Türk öğrenciler için form) | M | BMC "Yerel öğrenci ağı" (Key Resource), iki taraflı pazar |
| P2-4 | **Topluluk akışını Firestore'a bağla** (gerçek gönderi) | M | VPC "Kampüs/şehir topluluğu" |
| P2-5 | **Sponsorlu içerik kartı** (örnek GSM kampanyası, "Sponsorlu" etiketli) | S | BMC "GSM reklamları ve sponsorlu içerik" |
| P2-6 | **Ortak yurtlar** listesi (örnek veri, "Örnek" etiketli) | S | BMC "Ortak yurtlar (karşılıklı tanıtım)" |
| P2-7 | Fransızca/İspanyolca eksik çeviriler | M | — |
| P2-8 | Buddy ile uygulama içi sohbet | L | "Personalized messages, online support" |

> **Etik not:** Sponsorlu içerik, ortak yurt ve buddy verileri gerçek bir anlaşmaya dayanmıyorsa ekranda açıkça "Örnek / Demo" yazmalı. BMC'nin kendi notu da *"Tüm iş ortaklıkları ve gelir akışları önerilmiştir, kesinleşmemiştir"* diyor. Demoda bunu söylemek güvenilirliği artırır.

---

## 4. Hipotez tablosu (Customer Discovery 3. ve 4. faz: pass/fail hedefleri)

Tahtada: *"You test your solution… compare their responses to 'pass/fail' goals you developed earlier"* ve *"Stop and assess… Pivot or Proceed"*. Demodan önce 3-5 kişiyle test edip bu tabloyu doldurun:

| # | Hipotez | Nasıl ölçülür | Geçme kriteri (öneri) | Sonuç |
|---|---|---|---|---|
| H1 | Öğrenciler bir rehberi kendi dillerinde baştan sona takip edebilir | Rehber adımı işaretleme (analitik) | Test edenlerin ≥%60'ı en az 3 adım işaretler | |
| H2 | Öğrenciler gerçek bir yerel öğrenciden yardım ister | Buddy talebi sayısı | Test edenlerin ≥%40'ı talep gönderir | |
| H3 | Ayrıntılı yardıma ödeme isteği var | Premium bekleme listesi tıklaması | Test edenlerin ≥%30'u katılır | |
| H4 | "Doğrulandı" rozeti güveni artırır | Geri bildirim sorusu: "Bilgiye ne kadar güvendin?" 1-5 | Ortalama ≥4 | |
| H5 | En çok ihtiyaç ikamet izninde | En çok açılan rehber | İkamet ilk sırada | |

Sonuçlara göre **"Proceed"** (devam) ya da **"Pivot"** (yön değiştir) kararı slaytta gösterilir.

---

## 5. Gün gün plan

| Gün | Kod işleri | Kod dışı işler |
|---|---|---|
| **Çar 2 Ara** (bugün) | — (plan hazır) | Planı Enes'le paylaş, görev dağılımını yap |
| **Per 3 Ara** | P0-1 SOS düzeltme · P0-4 doğrulama rozeti + hata bildir · P0-5 geri bildirim formu | Enes'e **tek mesajda** gereken tüm Firestore kurallarını gönder (bkz. §7) |
| **Cum 4 Ara** | P0-2 Buddy bağlantı talebi + Bağlantılarım | Görüşülen 3 öğrenciye Expo Go linkiyle test daveti hazırla |
| **Cmt 5 Ara** | P0-3 rehber çevirileri (TR + AR) · P1-4 Memura göster | Slaytların iskeleti (§6) |
| **Paz 6 Ara** | P1-1 Premium ekranı · P1-2 analitik + metrik paneli | **Kullanıcı testi** (3-5 öğrenci), geri bildirim topla |
| **Pzt 7 Ara** | P1-3 AI (yetişirse) veya yedek plan · P1-6 gizlilik · hata düzeltme | Hipotez tablosunu doldur · test verisi temizliği · **yedek demo videosu** · prova |
| **Sal 8 Ara** | ❌ Kod yok (sadece acil düzeltme) | **DEMO** |

Vakit daralırsa kesme sırası: önce P2, sonra P1-3 (AI) ve P1-5, en son P1-1. **P0'lar kesilmemeli.**

---

## 6. Demo ve sunum hazırlığı

### Önerilen demo akışı (8-10 dk)
1. **Problem (1 dk):** Öğrencilerin sözleri: "Doğru bilgiyi araştırmak 2-3 günümü aldı", "Memurlarla dil engeli", "Yanımda biri olsa güven verirdi".
2. **Customer Discovery (1,5 dk):** 6 teknikten kullandığımız 4'ü (+ planlanan 2), 3 görüşme, Google Trends (ikamet izni araması dönem başında zirve yapıyor).
3. **Value Proposition Canvas + BMC (1,5 dk):** Acı → çözüm eşleşmesi.
4. **Canlı demo (4 dk), her özelliği bir müşteri acısına bağlayarak:**
   - Dili Arapça/Türkçe seç → "Kendi dilinde yardım"
   - İkamet rehberi → belge listesi → adım işaretle → "✓ Doğrulandı" rozeti → "Memura göster"
   - Buddy → **Bağlan (yüz yüze)** → talep kabul edildi
   - AI'a "İkamet için hangi belgeler lazım?" sor → kaynaklı cevap
   - SOS → 157 YİMER
   - Premium → bekleme listesi
5. **Test sonuçları ve metrikler (1 dk):** Hipotez tablosu + metrik paneli → **Proceed / Pivot** kararı.
6. **Sonraki adımlar (30 sn):** Üniversite uluslararası ofisleriyle pilot, gerçek buddy ağı, Anthropologist (Göç İdaresi'nde gözlem) ve Impersonator tekniklerini tamamlamak.

### Kontrol listesi
- [ ] **Teknoloji kararı:** Demoda hangi versiyon gösterilecek? (Enes'in Flutter'ı mı, RN mi, ikisi birden mi?) Yeni özellikler sadece RN versiyonunda olacak.
- [ ] Test verilerini temizle: "TEST - Starbucks Kozyatağı" önerisi, `testmail@gmail.com` hesabı.
- [ ] Temiz bir **demo hesabı** aç (önceden birkaç rehber adımı işaretli, profil fotoğraflı).
- [ ] İstanbul için 3-4 gerçekçi **öğrenci önerisi** gir (gerçek mekânlar).
- [ ] **İnternet planı:** Okul Wi-Fi'ı Expo Go'yu engelleyebilir. Telefon hotspot'u + `npx expo start --tunnel` hazırda olsun.
- [ ] **Yedek demo videosu:** Canlı demo bozulursa oynat (ekran kaydı, 2-3 dk).
- [ ] Projeksiyona telefon ekranını yansıtma yöntemi (iPhone: QuickTime ile Mac'e, Android: scrcpy).
- [ ] Slaytlarda **VPC + BMC + görüşmeler + hipotez tablosu + demo + metrikler**.
- [ ] README ve GitHub reposu düzgün (hoca bakarsa).
- [ ] Prova: en az 2 kez, süre tutarak.

---

## 7. Teknik notlar ve koordinasyon

### Enes'e gönderilecek Firestore kuralları
Yeni koleksiyonlar ortak Firebase'de olduğu için **her biri için Enes'in kural eklemesi gerekecek.** Hepsini **tek seferde** isteyin (Perşembe):
- `buddy_requests`: kullanıcı kendi talebini oluşturur ve okur
- `feedback`: giriş yapmış kullanıcı sadece oluşturabilir, okuyamaz
- `premium_interest`: giriş yapmış kullanıcı sadece oluşturabilir
- `analytics_events`: giriş yapmış kullanıcı sadece oluşturabilir, alan kısıtlı
- `users/{uid}` silme izni (hesap silme için)
- (AI için) Firebase AI Logic'in konsolda etkinleştirilmesi

Kesin kural metinleri, özellikler yazılırken VS Code'daki Claude'dan istenecek.

### Geliştirme kuralları (CLAUDE.md ile uyumlu)
- Her özellik ayrı adım: plan → onay → kod → Expo Go testi → commit → push.
- Sadece Expo Go'da çalışan paketler (`npx expo install`).
- Firestore alan adları Flutter ile uyumlu kalmalı. Yeni koleksiyonlar Enes'in uygulamasını bozmaz.

---

## 8. Hızlı özet: To-Do

**Bölüm 0 — Ekibin isteği (ÖNCE BU)**
- [ ] Altyapı: `services` + `orders` + kullanım hakları + admin rolü + yönetici paneli + kurallar
- [ ] Satın alma akışı: katalog → detay → onay (kart alanı yok) → My Purchases / Payment History / Help & Refunds
- [ ] Giriş noktaları: Ana sayfa kartı + SOS kartı, rehber sonu "Kişisel destek al", ilerleme "Yardım al", Book a Buddy, şehir "Yerel destek iste", AI kamera/dosya + kota
- [ ] Enes'ten Baran'ı Firebase projesine Editor olarak eklemesini iste
- [ ] BMC'yi güncelle (Revenue Streams / Cost Structure)

**P0 — şart**
- [ ] SOS: 182'yi düzelt (MHRS), 114 zehir danışma ekle, tekrar eden 112'yi kaldır, **157 YİMER** ekle
- [ ] ~~Buddy "Bağlan"~~ → Bölüm 0'daki **Book a Buddy** ile birleşti
- [ ] Rehber içeriklerini **TR + AR**'ye çevir (adımlar, belgeler, süreler)
- [ ] Rehberlere **"✓ Resmi kaynaklarla doğrulandı · Son kontrol"** rozeti + **"Hata bildir"**
- [ ] **Geri bildirim formu** (profil menüsü)
- [ ] Enes'e Firestore kurallarını tek mesajda gönder
- [ ] Test verisi temizliği + demo hesabı + yedek video + internet planı

**P1 — büyük artı**
- [ ] ~~Premium/Freemium abonelik~~ → İPTAL, Bölüm 0
- [ ] **Analitik** olayları + **Metrikler** paneli
- [ ] **Gerçek AI** (Firebase AI Logic + rehberlere dayalı, kaynaklı cevap) veya dürüst yedek plan
- [ ] **"Memura göster"** tam ekran Türkçe cümle modu
- [ ] Yeni rehberler: **SIM kart/IMEI** ve **Ev kiralama/yurt + dolandırıcılık uyarıları**
- [ ] **Gizlilik:** KVKK onayı, gizlilik ekranı, hesap silme

**P2 — vakit kalırsa**
- [ ] Son tarih hatırlatıcısı (ikamet bitiş geri sayımı)
- [ ] Buddy puan/yorum · Buddy olarak başvur
- [ ] Topluluk akışını gerçek veriye bağla
- [ ] Sponsorlu GSM kartı ve ortak yurtlar ("Örnek" etiketli)
- [ ] fr/es çevirileri

**Sunum**
- [ ] Hipotez tablosu (pass/fail) + 3-5 kişiyle kullanıcı testi
- [ ] Slaytlar: Problem → Customer Discovery → VPC → BMC → Demo → Metrikler → Pivot/Proceed → Sonraki adımlar
- [ ] Demo akışı provası ×2
