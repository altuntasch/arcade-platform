import { Star } from 'lucide-react';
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
    id: 'televole-wars', name: 'Rating Wars', type: 'Kadro Kurma',
    description: 'Slotu çevir, beşlini kur ve prime time reytingini zirveye taşı.', color: '#ffbc67',
    ink: '#20232c', icon: Star, image: '/images/game-covers/televole-wars.svg', ready: true, badge: 'OYNA',
    route: '/games/televole-wars/',
  },
  depoBlok,
  neonSlots,
  nebulaEscape,
];
