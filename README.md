# Arcade Platform

Tarayıcıda çalışan küçük oyunlar için bir arcade platformu denemesi. Hobi projesi.
Ortak profil, XP, günlük/haftalık görevler ve skor tabloları tek portalda toplanıyor.

*A hobby experiment: a small browser arcade with shared profile, XP, tasks and leaderboards.*

## Oyunlar

| Oyun | Tür |
| --- | --- |
| Nebula Escape | Uzayda hayatta kalma |
| Kurye Rush | 3 dakikalık teslimat roguelite'ı |
| Depo Tetris | Raf dizme bulmacası |
| Televole Wars | Kart savaşı (yalnızca derlenmiş hali) |

Rota Ustası ve Sepet Savaşı şimdilik yalnızca "yakında" kartı.

## Lokalde çalıştırma

Node.js 22 veya üstü gerekir.

```sh
npx pnpm@10.13.1 install
npx pnpm@10.13.1 dev
```

Ardından http://localhost:5173 adresini aç. Hesap ya da veritabanı gerekmez:
misafir modunda skorlar, XP ve görevler tarayıcıda saklanır.

Windows'ta projeyi kısa bir klasöre koy (ör. `C:\dev\arcade-platform`); çok uzun yollarda Vite açılmaz.

## Test ve derleme

```sh
npx pnpm@10.13.1 test
npx pnpm@10.13.1 build
```

## İsteğe bağlı: ortak lig

Hesap açma ve çevrimiçi skor tablosu Supabase ister. Kurulum: [supabase/README.md](supabase/README.md).
Yayınlama: [DEPLOY.md](DEPLOY.md).

## Teknoloji

React, Vite, Canvas, Supabase (isteğe bağlı).
