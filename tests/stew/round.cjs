'use strict';
const assert=require('node:assert/strict');
const Stew=require('../../projects/stew/round.js');
// Just two boundary cases. No random sweep.
const slip=Stew.create(0,()=>.75);
const pick=slip.items[0];
assert(Stew.grab(slip,0,0).slip);
assert.equal(slip.grams,0);
assert.equal(slip.coins,2);
assert(!pick.gone);
const pot=Stew.create(2,()=>0);
const link=pot.items.find(i=>i.jackpot);
const all=pot.items.reduce((sum,i)=>sum+Stew.weight(i),0);
assert(Stew.grab(pot,link.id,Math.PI*.5/link.rate).jackpot);
assert.equal(pot.grams,all);
assert(Stew.verdict(pot).win&&pot.done);
assert.equal(Stew.grab(pot,0,0),null);
console.log('Passed: slip, whole pot.');
