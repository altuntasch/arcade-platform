# Arcade Platform Supabase kurulumu

## 1. Proje ve veritabanı

Yeni bir Supabase projesi oluşturun ve Supabase CLI ile giriş yaptıktan sonra projeyi bağlayın:

```sh
supabase login
supabase link --project-ref PROJECT_REF
supabase db push
```

Migration'lar temel tabloları/RLS politikalarını, atomik `submit_arcade_run` RPC'sini ve Auth kullanıcısıyla aynı işlemde çalışan profil oluşturma trigger'ını kurar. Leaderboard view'ları dışarıya yalnız `rank`, `nickname` ve `xp` ya da `score` alanlarını açar.

## 2. Edge Function secret'ları

Rastgele ve uzun bir `RATE_LIMIT_SALT` üretip yalnız Supabase secret olarak kaydedin. `SUPABASE_` ile başlayan değerleri Supabase kendisi sağlar, elle eklenmez:

```sh
supabase secrets set RATE_LIMIT_SALT=RANDOM_LONG_VALUE
```

Secret (service-role) key hiçbir zaman `.env.local`, Render veya `VITE_` değişkeninde bulunmamalıdır.

## 3. Function deploy

```sh
supabase functions deploy register-with-nickname
supabase functions deploy login-with-nickname
supabase functions deploy submit-run
supabase functions deploy admin-reset-password
supabase functions deploy change-password
```

## 4. Doğrudan kaydı kapatma

Panelde Authentication ayarlarından yeni kullanıcı kaydını (`Allow new users to sign up`) kapatın. Hesapları yalnız `register-with-nickname` açar; bu ayar açık kalırsa kayıt sınırı atlanabilir. E-posta sağlayıcısı açık kalmalıdır.

Sınırlar: adres başına saatte 5, toplam günde 200 yeni hesap; oyuncu başına günde 200 yeni tur.

## 5. İlk admin

Önce normal arayüzden bir hesap oluşturun, sonra SQL Editor'da yalnız o hesabı admin yapın:

```sql
update public.profiles set is_admin=true where nickname='yonetici_nickname';
```

Admin şifre sıfırlama function'ı hedef kullanıcıya en az 8 karakterli geçici şifre verir. Kullanıcı sonraki girişinde şifre değiştirme ekranını kapatmadan devam edemez.

## 6. Güvenlik kontrolü

- Anon kullanıcı leaderboard view'larını okuyabilmeli, `profiles`, `runs`, `xp_ledger` ve `task_progress` tablolarını okuyamamalıdır.
- Giriş yapan kullanıcı yalnız kendi satırlarını okuyabilmelidir.
- Tarayıcı bundle'ında service-role key bulunmamalıdır.
- Aynı `client_run_id` tekrar gönderildiğinde RPC `duplicate: true` dönmeli ve XP değişmemelidir.

## 7. Siteyi lige bağlama (Vercel)

Vercel'de proje ayarlarındaki Environment Variables bölümüne iki değer ekleyip yeniden deploy edin:

```text
VITE_SUPABASE_URL=https://PROJECT_REF.supabase.co
VITE_SUPABASE_ANON_KEY=PUBLISHABLE_KEY
```

Yalnız publishable (herkese açık) key kullanılır; secret key buraya yazılmaz. Bu iki değer yokken lig kapalıdır ve oyunlar misafir modunda çalışır. Ligi kapatmak için değerleri silip yeniden deploy etmek yeterlidir.
