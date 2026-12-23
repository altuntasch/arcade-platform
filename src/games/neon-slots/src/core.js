export const SYMBOLS = [
  { icon: '⚡', name: 'Pulse', value: 12 },
  { icon: '◈', name: 'Shard', value: 10 },
  { icon: '⬢', name: 'Hex', value: 8 },
  { icon: '✶', name: 'Spark', value: 6 },
  { icon: '◎', name: 'Core', value: 14 },
];
export const REELS = 5;
export const SPIN_COST = 5;
export const SHOP = [
  { id: 'mult', icon: '🔮', name: 'Neon Lens', text: '+0,25 çarpan', cost: 12 },
  { id: 'flat', icon: '💾', name: 'Data Cache', text: 'Her spine +12 puan', cost: 10 },
  { id: 'spin', icon: '🔋', name: 'Energy Cell', text: '+1 spin hakkı', cost: 14 },
];

export function createRun() {
  return { round: 1, roundScore: 0, totalScore: 0, goal: 120, credits: 50, spins: 0, spinLimit: 5, multiplier: 1, flatBonus: 0, totalSpins: 0, bestSpin: 0, upgrades: 0 };
}

export function scoreSpin(symbols, run) {
  const base = symbols.reduce((sum, symbol) => sum + symbol.value, 0);
  const counts = {};
  for (const symbol of symbols) counts[symbol.icon] = (counts[symbol.icon] || 0) + 1;
  const chain = Math.max(...Object.values(counts));
  const chainBonus = chain >= 3 ? chain * 15 : 0;
  const chainIcon = chain >= 3 ? Object.keys(counts).find((icon) => counts[icon] === chain) : null;
  return { chain, chainBonus, chainIcon, gained: Math.floor((base + chainBonus + run.flatBonus) * run.multiplier) };
}

export const goalReached = (run) => run.roundScore >= run.goal;
export const canSpin = (run) => run.credits >= SPIN_COST && run.spins < run.spinLimit;

export function spin(run, random = Math.random) {
  if (!canSpin(run)) return null;
  const symbols = Array.from({ length: REELS }, () => SYMBOLS[Math.floor(random() * SYMBOLS.length)]);
  const result = { symbols, ...scoreSpin(symbols, run) };
  run.credits -= SPIN_COST;
  run.spins += 1;
  run.totalSpins += 1;
  run.roundScore += result.gained;
  run.totalScore += result.gained;
  run.bestSpin = Math.max(run.bestSpin, result.gained);
  return result;
}

export function buy(run, id) {
  const item = SHOP.find((entry) => entry.id === id);
  if (!item || run.credits < item.cost) return false;
  run.credits -= item.cost;
  run.upgrades += 1;
  if (id === 'mult') run.multiplier += 0.25;
  if (id === 'flat') run.flatBonus += 12;
  if (id === 'spin') run.spinLimit += 1;
  return true;
}

export function nextRound(run) {
  if (!goalReached(run)) return false;
  run.round += 1;
  run.spins = 0;
  run.roundScore = 0;
  run.spinLimit += 1;
  run.goal = Math.floor(run.goal * 1.35);
  run.credits += 15;
  return true;
}

// The run is lost once no further spin can be reached, not even by buying one.
export function isLost(run) {
  if (goalReached(run) || canSpin(run)) return false;
  const extraSpin = SHOP.find((item) => item.id === 'spin').cost;
  return run.credits < extraSpin + SPIN_COST;
}
