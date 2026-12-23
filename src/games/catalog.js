import { Swords } from 'lucide-react';
import { kuryeRush } from './kurye-rush-meta';
import { depoBlok } from './depo-blok-meta';
import { nebulaEscape } from './nebula-escape-meta';
import { dinoDefence } from './dino-defence-meta';
import { neonSlots } from './neon-slots-meta';

// The first game is also the one the hero button opens.
export const games = [
  dinoDefence,
  kuryeRush,
  {
    id: 'televole-wars', name: 'Televole Wars', type: 'Kart Savaşı',
    description: 'Kadronu kur, sezonu oyna ve prime time ringine çık.', color: '#ff4f9a',
    ink: '#20232c', icon: Swords, image: '/images/game-covers/televole-wars.svg', ready: true, badge: 'OYNA',
    route: '/games/televole-wars/',
  },
  depoBlok,
  neonSlots,
  nebulaEscape,
];
