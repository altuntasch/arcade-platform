# Arcade Platform'i yayınlama

Önerilen akış: `GitHub main → testler → Render otomatik deploy`.

## Vercel

Repoyu Vercel'de içe aktarıp Deploy'a basın; ayarlar kökteki `vercel.json` dosyasından gelir. Misafir modu için ortam değişkeni gerekmez. `main` dalına yüklenen her değişiklik yeniden yayınlanır.

## Render

Render'da repoyu Blueprint olarak açın; kökteki `render.yaml` build, yayın klasörü, güvenlik başlıkları ve eski oyun adreslerinin yönlendirmelerini hazırlar.

Environment bölümüne yalnız şu public değerleri ekleyin:

```text
VITE_SUPABASE_URL=https://PROJECT_REF.supabase.co
VITE_SUPABASE_ANON_KEY=PUBLIC_ANON_KEY
```

Supabase service-role key ve `RATE_LIMIT_SALT` Render'a eklenmez. Bunlar yalnız Supabase Edge Function secret'ıdır. Ayrıntılı backend adımları `supabase/README.md` içindedir.

## Canlıya alma kontrolü

Önce yerelde:

```sh
pnpm test
pnpm run build
```

Deploy sonrasında şunları doğrulayın:

- `/` portalı açılır.
- `/games/kurye-rush/`, `/games/depo-blok/` ve `/games/nebula-escape/` doğrudan açılır ve sayfa yenilenebilir.
- Eski `/src/games/.../index.html` adresleri temiz oyun adreslerine yönlenir.
- Misafir oyuncu çevrimdışı oynayabilir.
- Yeni hesap açılır, bekleyen misafir turları senkronize olur ve ortak lig görünür.
- Yanlış şifre denemeleri sekizinci başarısız denemeden sonra 15 dakika sınırlandırılır.
- Aynı turun ikinci gönderimi yeni skor veya XP üretmez.

Render ortam değişkenleri yoksa portal bilinçli olarak “Ortak lig henüz yapılandırılmadı” mesajını gösterir; backend hata veriyorsa bu metin kullanılmaz.
