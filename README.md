# Ivorya Cafe — Web Sitesi ve Yönetim Paneli

Ivorya Cafe için geliştirilmiş, müşteriye yönelik modern bir web sitesi (**Aşama 1**) ile korumalı cafe yönetim panelini (**Aşama 2**) tek çatı altında birleştiren tam kapsamlı (full-stack) web uygulaması.

## Özellikler

### Aşama 1 — Müşteri Sitesi
- **Ana Sayfa (`/`)**: Hero alanı, marka hikâyesi özeti, veritabanından gelen öne çıkan ürünler, canlı müşteri yorumları ve Instagram galeri bölümü.
- **Menü (`/menu`)**: Kategorili filtreleme (`Sıcak Kahve`, `Soğuk İçecekler`, `Tatlı & Fırın`, `Kahvaltı`), canlı arama ve her üründe alerjen bilgisi.
- **Hakkımızda (`/about` / `/hakkimizda`)**: Cafe hikâyesi, ekip profilleri ve mekân fotoğrafları.
- **İletişim (`/contact` / `/iletisim`)**: Google Maps haritası, çalışma saatleri, telefon/WhatsApp bağlantısı ve doğrulamalı iletişim formu.
- **Rezervasyon (`/reservation` / `/rezervasyon`)**: Tarih, saat ve kişi sayısı seçimi; **saatlik kapasite kontrolü** ile aynı saat diliminde kapasite aşımının atomik SQL kontrolüyle engellenmesi.
- **Sepet ve Sipariş (`/cart` / `/sepet`)**:
  - Ürün ekleme, adet artırma/azaltma, silme ve toplam hesabı.
  - `localStorage` üzerinden sayfa yenilemelerinde sepetin korunması.
  - **Güvenlik**: Sahte ödeme formundaki kart bilgileri hiçbir sunucuya iletilmez ve veritabanına kesinlikle kaydedilmez; sipariş tutarı sunucuda ürün fiyatlarından yeniden hesaplanır ve ardından **Sipariş Alındı** ekranı gösterilir.
- **Müşteri Yorumları**: D1 veritabanından okuma, yıldızlı/doğrulamalı yeni yorum ekleme (boş yorum, geçersiz puan ve 500+ karakter engellemesi) ve hiç yorum olmadığında anlamlı boş durum ekranı.
- **404 Sayfası**: Bilinmeyen rotalar için özel tasarım 404 sayfası.
- **Sosyal Medya & Bonuslar**: Header, footer ve ayrı bölümde `@ivoryacafe` Instagram yönlendirmesi + feed galerisi, WhatsApp sipariş/iletişim butonu, mobil hamburger menü, **Açık/Koyu tema** ve **TR/EN çoklu dil desteği**.

### Aşama 2 — Korumalı Yönetim Paneli (`/admin`)
- **Giriş Ekranı**: Ortam değişkenlerinden doğrulanan kullanıcı adı/şifre ve Web Crypto HMAC-SHA256 imzalı `HttpOnly` çerez oturumu.
- **Ürün Yönetimi**: Yeni ürün ekleme, fiyat ve açıklama güncelleme, ürün silme.
- **Sipariş & Rezervasyon Yönetimi**: Gelen kayıtları listeleme ve durum değiştirme (`Bekliyor`, `Hazırlanıyor`, `Tamamlandı`).
- **Yorum Moderasyonu**: Uygunsuz yorumları tek tıkla silme.

---

## Kullanılan Teknolojiler

- **Frontend**: React 18, TypeScript, Vite, Tailwind CSS v4, React Router v7, Lucide Icons
- **Backend (Edge API)**: Cloudflare Pages Functions (Workers) + Hono + Zod
- **Veritabanı**: Cloudflare D1 (SQLite)
- **Dağıtım**: Cloudflare Pages + Workers + D1

---

## Klasör Yapısı

```text
├── functions/
│   ├── api/[[route]].ts     # Hono edge API rotaları (public + admin)
│   └── lib/                 # HMAC oturum doğrulama, Zod şemaları, tipler
├── migrations/
│   ├── 0001_init.sql        # D1 tablo şemaları ve erişim politikası
│   └── 0002_seed.sql        # Başlangıç menü, yorum ve örnek kayıtlar
├── public/
│   └── images/              # Optimize edilmiş Ivorya Cafe görselleri
├── shared/
│   ├── constants.ts         # Sabitler, saat dilimleri, cafe bilgileri
│   └── types.ts             # Ortak TypeScript tipleri
├── src/
│   ├── components/          # Header, Footer, ProductCard, ReviewsSection vb.
│   ├── context/             # ThemeContext, LanguageContext, CartContext
│   ├── lib/                 # API istemcisi ve TR/EN çeviri sözlüğü
│   └── pages/               # Müşteri sayfaları ve AdminPage
├── .dev.vars.example        # Lokal Worker gizli değişken örneği
├── .env.example             # Frontend ortam değişkeni örneği
└── wrangler.toml            # Cloudflare Pages & D1 yapılandırması
```

---

## Veritabanı Tabloları ve Erişim Kuralları

Tablolar: `products`, `reviews`, `orders`, `reservations`, `contact_messages`.

Tarayıcıdan veritabanına doğrudan erişim yoktur; tüm sorgular `functions/api/[[route]].ts` üzerindeki Workers API katmanından geçer:
- **Herkese Açık (Public)**: Mevcut ürünleri okuma (`GET /api/products`), yorumları okuma/ekleme (`GET/POST /api/reviews`), sipariş oluşturma (`POST /api/orders`), müsaitlik sorgulama/rezervasyon oluşturma (`GET /api/reservations/availability`, `POST /api/reservations`), iletişim mesajı gönderme (`POST /api/contact`).
- **Sadece Yönetici (`requireAdmin` HMAC Session)**: Ürün ekleme/güncelleme/silme, tüm sipariş ve rezervasyonları görme, durum güncelleme ve yorum silme (`/api/admin/*`).

---

## Kurulum ve Lokal Geliştirme

1. **Bağımlılıkları yükleyin:**
   ```bash
   npm install
   ```

2. **Ortam değişkenlerini hazırlayın:**
   `.dev.vars.example` dosyasını `.dev.vars` olarak kopyalayın ve kendi güçlü şifrelerinizi girin (`.dev.vars` dosyası `.gitignore` içindedir, asla Git'e eklenmez):
   ```bash
   cp .dev.vars.example .dev.vars
   ```

3. **Lokal D1 veritabanı migration ve seed işlemini çalıştırın:**
   ```bash
   npm run db:migrate:local
   ```

4. **Projeyi derleyip Cloudflare Pages + D1 ile lokalde başlatın:**
   ```bash
   npm run pages:dev
   ```
   Uygulama `http://127.0.0.1:8788` adresinde hem frontend hem Workers API + D1 ile ayağa kalkacaktır.

---

## Cloudflare Pages + D1 ile Canlıya Alma

1. **D1 Veritabanı Oluşturun:**
   ```bash
   npx wrangler d1 create ivorya-db
   ```
   Çıktıdaki `database_id` değerini `wrangler.toml` içine yazın.

2. **Uzak D1 Migration Çalıştırın:**
   ```bash
   npm run db:migrate:remote
   ```

3. **Ortam Değişkenlerini (Secrets) Tanımlayın:**
   Cloudflare Dashboard > Pages > Project > Settings > Environment Variables bölümünden Production ve Preview için şu gizli değişkenleri ekleyin:
   - `ADMIN_USERNAME`
   - `ADMIN_PASSWORD`
   - `ADMIN_SESSION_SECRET` (en az 32 karakter rastgele gizli anahtar)
   - `CAFE_HOURLY_CAPACITY` (ör. `20`)

4. **Yayınlayın:**
   ```bash
   npm run deploy
   ```
