import test from'node:test';import assert from'node:assert/strict';import{validateRun}from'./run-validation.js';
const now=Date.parse('2026-07-28T12:00:00Z');
const rush={clientRunId:'rush-12345678',gameId:'kurye-rush',score:2400,durationSeconds:180,completedAt:new Date(now).toISOString(),metrics:{deliveries:12,perks:5,reason:'complete'}};
test('accepts a plausible completed run',()=>assert.equal(validateRun(rush,now).ok,true));
test('rejects duplicate-friendly short ids',()=>assert.equal(validateRun({...rush,clientRunId:'x'},now).ok,false));
test('rejects future results',()=>assert.equal(validateRun({...rush,completedAt:new Date(now+3600_000).toISOString()},now).ok,false));
test('rejects impossible metrics',()=>assert.equal(validateRun({...rush,metrics:{...rush.metrics,deliveries:999}},now).ok,false));
test('rejects incomplete full-duration claims',()=>assert.equal(validateRun({...rush,durationSeconds:30},now).ok,false));
test('accepts plausible depo overflow',()=>assert.equal(validateRun({clientRunId:'depo-12345678',gameId:'depo-blok',score:900,durationSeconds:75,completedAt:new Date(now).toISOString(),metrics:{rowsCleared:2,productsCollected:24,bestCombo:2,reason:'overflow'}},now).ok,true));
test('accepts a plausible nebula escape',()=>assert.equal(validateRun({clientRunId:'nebula-12345678',gameId:'nebula-escape',score:8200,durationSeconds:90,completedAt:new Date(now).toISOString(),metrics:{threats:52,bestCombo:14,jumps:2,reason:'time'}},now).ok,true));
test('rejects a nebula combo above its threat count',()=>assert.equal(validateRun({clientRunId:'nebula-12345678',gameId:'nebula-escape',score:8200,durationSeconds:90,completedAt:new Date(now).toISOString(),metrics:{threats:12,bestCombo:14,jumps:2,reason:'time'}},now).ok,false));

import{SHOP,buy,canSpin,createRun,goalReached,nextRound,spin}from'../../../src/games/neon-slots/src/core.js';
const neon=(score,metrics)=>validateRun({clientRunId:'neon-12345678',gameId:'neon-slots',score,durationSeconds:60,completedAt:new Date(now).toISOString(),metrics},now).ok;
test('accepts every neon run the game itself can produce',()=>{
  for(let i=0;i<1500;i+=1){
    // Every tenth run is played with perfect luck.
    const run=createRun(),random=i%10?Math.random:()=>.99;
    for(let step=0;step<400;step+=1){
      if(goalReached(run)&&Math.random()<.8)nextRound(run);
      else if(Math.random()<.4)buy(run,SHOP[Math.floor(Math.random()*SHOP.length)].id);
      else if(canSpin(run))spin(run,random);
      if(run.totalSpins)assert.ok(neon(run.totalScore,{rounds:run.round,spins:run.totalSpins,bestSpin:run.bestSpin}),JSON.stringify(run));
    }
  }
});
test('rejects impossible neon runs',()=>{
  assert.equal(neon(900000,{rounds:1,spins:5,bestSpin:50000}),false);
  assert.equal(neon(300,{rounds:9,spins:5,bestSpin:80}),false);
  assert.equal(neon(5000,{rounds:1,spins:90,bestSpin:80}),false);
  assert.equal(neon(300,{}),false);
});
