import test from 'node:test';
import assert from 'node:assert/strict';
import { SYMBOLS, buy, canSpin, createRun, isLost, nextRound, scoreSpin, spin } from '../src/core.js';

const [pulse, shard, hex, spark, core] = SYMBOLS;

test('a spin without a chain scores the symbol values', () => {
  assert.deepEqual(scoreSpin([pulse, shard, hex, spark, core], createRun()), { chain: 1, chainBonus: 0, chainIcon: null, gained: 50 });
});
test('chain, flat bonus and multiplier are combined', () => {
  assert.equal(scoreSpin([hex, hex, hex, spark, core], { ...createRun(), flatBonus: 12, multiplier: 1.25 }).gained, Math.floor((44 + 45 + 12) * 1.25));
});
test('one spin costs one spin right and five credits', () => {
  const run = createRun();
  spin(run, () => 0);
  assert.equal(run.spins, 1);
  assert.equal(run.credits, 45);
  assert.equal(run.totalScore, 5 * 12 + 75);
});
test('spinning stops at the limit and without credits', () => {
  assert.equal(spin({ ...createRun(), spins: 5 }), null);
  assert.equal(canSpin({ ...createRun(), credits: 4 }), false);
});
test('the shop charges credits and refuses unaffordable items', () => {
  const run = createRun();
  assert.equal(buy(run, 'mult'), true);
  assert.equal(run.multiplier, 1.25);
  assert.equal(run.credits, 38);
  assert.equal(buy({ ...run, credits: 3 }, 'flat'), false);
});
test('the next round needs the goal and keeps the total score', () => {
  const run = createRun();
  assert.equal(nextRound(run), false);
  run.roundScore = 130; run.totalScore = 130;
  assert.equal(nextRound(run), true);
  assert.deepEqual([run.round, run.goal, run.roundScore, run.totalScore, run.credits], [2, 162, 0, 130, 65]);
});
test('a run is lost only when no spin can be bought either', () => {
  assert.equal(isLost({ ...createRun(), spins: 5, credits: 19 }), false);
  assert.equal(isLost({ ...createRun(), spins: 5, credits: 18 }), true);
  assert.equal(isLost({ ...createRun(), credits: 4 }), true);
  assert.equal(isLost({ ...createRun(), spins: 5, credits: 0, roundScore: 120 }), false);
});
