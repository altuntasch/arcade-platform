import { Egg } from 'lucide-react';

// Dino Defence lives in its own repository and is only linked from here, so
// there is a single web version and players keep their saved progress.
export const dinoDefence = {
  id: 'dino-defence',
  name: 'Dino Defence',
  type: 'Kule savunma',
  description: 'Dinozorlarını yerleştir, yumurtaları çiftlik hayvanlarından koru.',
  color: '#8fd14f',
  ink: '#1c2a18',
  icon: Egg,
  image: '/images/game-covers/dino-defence.webp',
  ready: true,
  external: true,
  badge: 'ŞİMDİ OYNA',
  route: 'https://altuntasch.github.io/dino-defence/',
};
