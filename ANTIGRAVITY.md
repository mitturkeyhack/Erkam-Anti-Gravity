# ERKAM AG — Antigravity Geliştirme Notu

Bu dosya, `mitturkeyhack/Erkam-Anti-Gravity` deposunda Antigravity ile yapılan tasarım, hız ve deneyim iyileştirmelerini takip eder. Ana `mitturkeyhack/Erkam` (Google Play kapalı test) deposuyla tamamen ayrıdır; bu depodaki değişiklikler ana depoyu ve Play Store sürümünü etkilemez.

> **Güvenlik uyarısı:** Bu depo herkese açıktır. Bu dosyaya asla şifre, API anahtarı, imza parolası, e-posta listesi veya telefon numarası yazma.

---

## 1. Ana Depodan Ayrım ve Kurulum

- **Depo:** `mitturkeyhack/Erkam-Anti-Gravity` (Public)
- **Uygulama adı / paket adı:** `ERKAM AG` / `com.mitturkeyhack.erkam.ag`
  - Google Play'deki `ERKAM` (`com.mitturkeyhack.erkam`) ile aynı telefonda **yan yana** kurulabilir.
- **Uygulama içi güncelleme:** [guncelleme.js](app/src/main/assets/www/js/guncelleme.js) ve [ulak.js](app/src/main/assets/www/js/ulak.js) bu deponun GitHub Releases adresine bağlıdır.
- **İmza anahtarı:** Bu depoya özel kalıcı test imza anahtarı (`IMZA_ANAHTARI`) tanımlıdır (`v0.1.2` ve sonrası **Nizam → Güncellemeleri Denetle** ile silmeden üstüne kurulur).
- **Veritabanı yedeği:** `.github/workflows/yedek.yml` içindeki gece 03:17 otomatik zamanlayıcısı bu depoda kapatılmıştır (yedekleme yalnızca ana depoda çalışır).
- **Ortak Supabase uyarısı:** Uygulama şu an mevcut Supabase projesine (`xzbprcsiwaoxcmzklayu`) bağlıdır. Bu depoda yapılan arayüz, CSS, JS ve Android iyileştirmeleri veritabanını etkilemez; veritabanı şeması (SQL migration) gerektiren bir özellik olursa önce onay alınır.

---

## 2. Bugüne Kadar Yapılanlar

### `v0.1.1` — Bağımsız Geliştirme Deposu Kurulumu (17 Aralık 2026)
- `mitturkeyhack/Erkam` deposunun tam `main` geçmişi aktarıldı (eski release etiketleri kopyalanmadan `v0.1.1` ile temiz başlandı).
- Paket adı `com.mitturkeyhack.erkam.ag`, uygulama etiketi `ERKAM AG` olarak ayrıldı.
- Güncelleme (`guncelleme.js`) ve paylaşım (`ulak.js`) bağlantıları `Erkam-Anti-Gravity` deposuna yönlendirildi.
- `yedek.yml` otomatik gece zamanlayıcısı kapatıldı; `SUPABASE_ANAHTAR` sırrı eklendi ve uçtan uca test doğrulandı.

### `v0.1.2` — Hız, Açılış Performansı ve Akıcı Geçişler (17 Aralık 2026)
Tasarım dili ve ekran düzeni birebir korunarak Instagram/X akıcılığı eklendi:
- **Keep-Alive Sekmeler & Yönlü Geçiş (`ekranlar.js`, `app.css`):** Şûra, Suffe, Mesajlar ve Profil panelleri bellekte canlı tutulur; sekme geçişlerinde ekran sıfırlanmaz, kaydırma konumu korunur, sağa/sola yönlü yumuşak geçiş (210 ms) çalışır.
- **Alt Menü Kayan Gösterge:** Aktif sekme altında zümrüt çizgi (`.alt-iz`) akıcı kayar, ikon yaylanır, hafif dokunsal titreşim verir. Aktif sekmeye tekrar basınca en üste kaydırır / tazeler.
- **Geri Dönüş & 0 ms Detay (`cekirdek.js`, `sayfalar.js`):** Kelam detayından veya profilden geri dönünce Şûra artık sıfırlanmaz. Kelam detayı hafızadaki kartla 0 ms'de açılır, altında sadece cevaplar yüklenir.
- **İyimser Etkileşimler (Optimistic UI):** Tasdik (yaylı hilal + zümrüt halka patlaması), Heybe ve sohbet mesajı gönderimi sunucuyu beklemeden anında ekrana yansır; hata olursa temizce geri alınır.
- **Kapanış Animasyonları & Parmak Hareketleri:** Tam ekran sayfalarda sağa kayarak kapanma + sol kenardan sürükleyerek geri dönme; alt yapraklarda aşağı kayarak kapanma + aşağı sürükleyerek kapatma; çekmecede sola kayarak kapanma.
- **Aşağı Çekerek Yenileme (Pull-to-Refresh):** Şûra, Suffe, Mesajlar ve Profil'de ERKAM hilali dönerek yeniler.
- **Anında Açılış & Derin Performans (`baslat.js`, `MainActivity.java`, `medya.js`):**
  - Son profil, Şûra, Suffe ve sohbet listesi yerel önbellekte tutulur; açılışta beklemeden ekrana gelir, arka planda sessizce güncellenir (çıkışta temizlenir).
  - Seçilen tema `SharedPreferences`'a kaydedilir; açılıştaki koyu/açık renk parlaması giderildi.
  - Eski kelamlar aşağı kaydırdıkça otomatik ve eklemeli (`insertAdjacentHTML`) yüklenir; `medya.js` içindeki global `MutationObserver` ve 800 ms döngüsü kaldırıldı.
  - Boş ekranda dönen çark yerine kart şekilli iskelet yükleyici (Skeleton Shimmer) eklendi.
  - Çökme ekranındaki geliştirici metni son kullanıcıya uygun hâle getirildi.
- **Kalıcı test imza anahtarı (`IMZA_ANAHTARI`)** tanımlandı.
- **Emülatör doğrulaması:** Pixel 6 / Android 14 emülatöründe 7 adımlı akış (Giriş → Misafir Şûra → Neşret/Yoldaş Ol → Suffe → Şûra geri dönüş → Mesajlar → Kayıt) sıfır hata ile doğrulandı.

### `v0.1.3` — "Yeni Kelamlar" Yüzen Hapı (17 Aralık 2026)
- **Tasarım kararı:** Zümrüt hap + en fazla 3 benzersiz yazarın mini avatarı + **ikonsuz** kompakt görünüm (`Yeni kelam` / `N yeni kelam` / `20+ yeni kelam`).
- **Akışı zıplatmayan arka plan kontrolü (`ekranlar.js`, `baslat.js`, `misafir.js`, `app.css`):**
  - Şûra'da okurken yeni kelam gelirse liste zıplamaz; üst çubuğun altında yumuşakça zümrüt hap belirir.
  - Hapa dokununca (veya aktif Şûra sekmesine basınca) hafif titreşimle en üste yumuşakça kayar ve yeni kelamlar giriş animasyonuyla eklenir.
  - Aşağı çekip yenileyince veya başka sekmeye geçince temizce yönetilir; misafir modunda da çalışır.

---

## 3. Sırada Değerlendirilen Fikirler (Yol Haritası)

- [ ] **Fotoğraflarda yakınlaştırma (Pinch-to-Zoom & çift tık):** Tam ekran görsel izleyicide büyütme ve kaydırma.
- [ ] **Çift dokunarak tasdik:** Kelam metnine/görseline çift dokununca ortada zümrüt hilal parlayıp tasdikleme.
- [ ] **Otomatik neşir taslağı (Draft):** Yarım kalan kelam metnini cihazda koruma.
- [ ] **Suffe okuma konforu:** Ders ekranında `A- / A+` yazı boyutu ve açılan derslerin çevrimdışı okunabilmesi.
- [ ] **Link & kod vurgusu:** Kelam içindeki `https://...` bağlantıları (güvenli açılış) ve `` `kod` `` etiketleri.
- [ ] **Sohbette uzun basınca kopyala & çevrimdışı şeridi:** Tek tıkla mesaj kopyalama + bağlantı kesilince üstte sakin durum şeridi.
- [ ] **Dijital Huzur hatırlatıcısı (Nizam'da isteğe bağlı):** Sakin kullanım süre hatırlatıcısı.
- [ ] **Şûra "Tüm Meclis / Yoldaşlarım" filtresi** *(veritabanı sorgusu gerektirir — onay sonrası)*.

---

## 4. Test ve Yayın Kuralları
- Her yeni sürüm GitHub Actions **APK Derle** (uçtan uca `ci/deneme.js` dahil) ile derlenir.
- Yeni APK linki paylaşılmadan önce **Emülatör Testi** (`emulator-test.yml` / `ci/emulator.sh`) çalıştırılıp ekran görüntüleri ve `logcat` kayıtları kontrol edilir.
- Ana depodaki Google Play 14 günlük kapalı test süreci ve Play Console hatırlatmaları için bkz. [DEVAM.md](DEVAM.md).
