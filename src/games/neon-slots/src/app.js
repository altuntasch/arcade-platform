import { SHOP, SYMBOLS, REELS, buy, canSpin, createRun, goalReached, isLost, nextRound, spin } from './core.js';
import { arcadeStore } from '../../../shared/platform/store.js';

const $ = (id) => document.getElementById(id);
const format = (value) => Math.floor(value).toLocaleString('tr-TR');
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
let run, startedAt, spinning = false, ended = false;

let audioEnabled = true, audioContext;
function tone(frequency, length = 0.09, volume = 0.04) {
  if (!audioEnabled) return;
  audioContext ||= new AudioContext();
  const osc = audioContext.createOscillator(), gain = audioContext.createGain(), now = audioContext.currentTime;
  osc.frequency.value = frequency;
  gain.gain.setValueAtTime(volume, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + length);
  osc.connect(gain).connect(audioContext.destination);
  osc.start(); osc.stop(now + length);
}
$('sound').addEventListener('click', () => { audioEnabled = !audioEnabled; $('sound').textContent = `SES: ${audioEnabled ? 'AÇIK' : 'KAPALI'}`; });

$('reels').innerHTML = Array.from({ length: REELS }, () => '<div class="reel">◇</div>').join('');
const reels = [...$('reels').children];
$('shop').innerHTML = SHOP.map((item) => `<button data-id="${item.id}"><span>${item.icon}</span><div><b>${item.name}</b><small>${item.text}</small></div><strong>${item.cost}</strong></button>`).join('');

function log(message, kind = '') { $('log').textContent = message; $('log').className = `log ${kind}`; }

function paint() {
  $('round').textContent = run.round;
  $('spins').textContent = Math.max(0, run.spinLimit - run.spins);
  $('credits').textContent = run.credits;
  $('total').textContent = format(run.totalScore);
  $('score').textContent = format(run.roundScore);
  $('goal').textContent = format(run.goal);
  $('progress').style.width = `${Math.min(100, (run.roundScore / run.goal) * 100)}%`;
  $('build').textContent = `Çarpan ×${run.multiplier.toLocaleString('tr-TR')} · Sabit bonus +${run.flatBonus}`;
  const locked = spinning || ended;
  $('spin').disabled = $('lever').disabled = locked || !canSpin(run);
  $('next').disabled = locked || !goalReached(run);
  $('finish').disabled = locked;
  for (const button of $('shop').children) button.disabled = locked || run.credits < SHOP.find((item) => item.id === button.dataset.id).cost;
}

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
async function pull() {
  if (spinning || ended || !canSpin(run)) return;
  const before = { roundScore: run.roundScore, totalScore: run.totalScore };
  const result = spin(run), after = { roundScore: run.roundScore, totalScore: run.totalScore };
  spinning = true;
  Object.assign(run, before); paint(); // keep the new score hidden until the reels stop
  log('Makaralar dönüyor…');
  $('lever').classList.add('pulled'); tone(180);
  for (const reel of reels) reel.className = 'reel rolling';
  const timer = setInterval(() => reels.forEach((reel) => { if (reel.classList.contains('rolling')) reel.textContent = SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)].icon; }), 70);
  for (let index = 0; index < REELS; index += 1) {
    await wait(calm ? 0 : index ? 130 : 350);
    reels[index].className = 'reel'; reels[index].textContent = result.symbols[index].icon; tone(320 + index * 50);
  }
  clearInterval(timer);
  $('lever').classList.remove('pulled');
  Object.assign(run, after); spinning = false;
  result.symbols.forEach((symbol, index) => reels[index].classList.toggle('hit', symbol.icon === result.chainIcon));
  if (result.chainBonus) tone(760, 0.25, 0.05);
  const gained = `+${format(result.gained)} puan${result.chainBonus ? ` · ${result.chain}’li zincir!` : ''}`;
  if (goalReached(run)) log(`${gained} Hedef geçildi, sonraki raunda hazırsın.`, 'win');
  else if (isLost(run)) { log(`${gained} Çevirecek hakkın kalmadı.`, 'lose'); paint(); ended = true; paint(); await wait(calm ? 0 : 900); return finish(); }
  else if (!canSpin(run)) log(`${gained} Spin hakkın bitti; Energy Cell alıp devam edebilirsin.`, 'lose');
  else log(gained, result.chainBonus ? 'win' : '');
  paint();
}

function finish() {
  ended = true;
  if (run.totalSpins) {
    arcadeStore?.recordRun({ clientRunId: `neon-${startedAt}-${run.totalScore}`, gameId: 'neon-slots', score: run.totalScore, durationSeconds: Math.min(3600, Math.max(1, (Date.now() - startedAt) / 1000)), completedAt: new Date().toISOString(), metrics: { rounds: run.round, spins: run.totalSpins, bestSpin: run.bestSpin } });
  }
  const best = arcadeStore?.getSnapshot().gameStats['neon-slots'].bestScore || 0;
  $('final-score').textContent = `${format(run.totalScore)} PUAN`;
  $('summary').innerHTML = [[run.round, 'Raunt'], [run.totalSpins, 'Spin'], [format(run.bestSpin), 'En iyi spin'], [format(best), 'Rekor']].map(([value, label]) => `<span><b>${value}</b>${label}</span>`).join('');
  $('end').classList.remove('hidden');
  paint(); $('restart').focus();
}

function start() {
  run = createRun(); startedAt = Date.now(); ended = false; spinning = false;
  $('end').classList.add('hidden');
  reels.forEach((reel) => { reel.className = 'reel'; reel.textContent = '◇'; });
  log('Kolu çek ya da ÇEVİR’e bas.');
  paint();
}

$('spin').addEventListener('click', pull);
$('lever').addEventListener('click', pull);
$('next').addEventListener('click', () => { if (!spinning && !ended && nextRound(run)) { tone(560, 0.2); log(`Raunt ${run.round} başladı. Yeni hedef: ${format(run.goal)}.`); paint(); } });
$('shop').addEventListener('click', (event) => {
  const id = event.target.closest('button')?.dataset.id;
  if (!id || spinning || ended || !buy(run, id)) return;
  tone(640, 0.15); log(`${SHOP.find((item) => item.id === id).name} alındı.`, 'win');
  if (isLost(run)) { log('Krediler bitti, çevirecek hakkın kalmadı.', 'lose'); finish(); } else paint();
});
$('finish').addEventListener('click', () => { if (!spinning && !ended) finish(); });
$('restart').addEventListener('click', start);
start();
