'use strict';
const assert=require('node:assert/strict'),M=require('./math.js');
let n=0;function test(name,fn){fn();n++;console.log('PASS '+name)}
function close(a,b,e=1e-12){assert.ok(Math.abs(a-b)<=e, a+' != '+b)}
function vec(a,b){a.forEach((x,i)=>close(x,b[i]));assert.equal(a.length,b.length)}
test('default rows and absorbing death',()=>{let f=M.makeMatrix([[70,25,5],[10,70,20]]);vec(f.mle[0],[.7,.25,.05]);vec(f.mle[1],[.1,.7,.2]);vec(f.mle[2],[0,0,1]);M.verifyMatrix(f.mle)});
test('known answer cycle 2, exact manual arithmetic',()=>{const {mle}=M.makeMatrix([[70,25,5],[10,70,20]]);let t=M.trace(mle,[100,0,0],2);vec(t[1].states,[70,25,5]);vec(t[2].states,[51.5,35,13.5]);vec(t[2].flows[0],[49,17.5,3.5]);vec(t[2].flows[1],[2.5,17.5,5]);vec(t[2].flows[2],[0,0,5])});
test('different initial composition',()=>{let t=M.trace(M.makeMatrix([[70,25,5],[10,70,20]]).mle,[50,50,0],1);vec(t[1].states,[40,47.5,12.5])});
test('no-data row blocks MLE',()=>{assert.equal(M.makeMatrix([[0,0,0],[10,70,20]]).mle,null)});
test('no-data fit is prior-only and uniform when symmetric',()=>{let f=M.estimateRow([0,0,0],0,[true,true,true],1);assert.equal(f.mle,null);assert.equal(f.priorOnly,true);vec(f.mean,[1/3,1/3,1/3])});
test('zero count vs positive prior',()=>{let f=M.estimateRow([20,0,0]);vec(f.mle,[1,0,0]);vec(f.mean,[21/23,1/23,1/23]);close(f.variance[1],22/(23*23*24));close(f.covariance[0][1],-21/(23*23*24))});
test('structural zero has zero posterior mean, variance and covariance',()=>{let f=M.estimateRow([20,0,0],0,[true,false,true]);vec(f.mean,[21/22,0,1/22]);assert.equal(f.variance[1],0);assert.equal(f.covariance[0][1],0)});
test('only allowed outcome is deterministic',()=>{let f=M.estimateRow([10,0,0],0,[true,false,false]);vec(f.mean,[1,0,0]);vec(f.variance,[0,0,0])});
test('missing with only one allowed state has point-identified bounds',()=>{let f=M.estimateRow([0,0,0],10,[true,false,false]);assert.deepEqual(f.bounds,[[1,1],[0,0],[0,0]])});
test('structural zero contradiction is rejected',()=>assert.throws(()=>M.estimateRow([20,1,0],0,[true,false,true]),/contradicts/));
test('invalid input and noninteger rejection',()=>{for(const a of [[-1,0,0],[1.25,0,0],[NaN,0,0],[Infinity,0,0],[1000001,0,0]])assert.throws(()=>M.estimateRow(a));assert.throws(()=>M.estimateRow([0,0,0],-1));assert.throws(()=>M.estimateRow([1,2,3],0,[false,false,false]));assert.throws(()=>M.estimateRow([1,2,3],0,[true,true,true],0))});
test('missing bounds exact',()=>{let f=M.estimateRow([65,20,5],10);assert.equal(f.n,90);assert.equal(f.N,100);vec(f.mle,[65/90,20/90,5/90]);vec(f.bounds[0],[.65,.75]);vec(f.bounds[1],[.2,.3]);vec(f.bounds[2],[.05,.15])});
test('all missing vs no eligible',()=>{let f=M.estimateRow([0,0,0],10);assert.equal(f.mle,null);f.bounds.forEach(x=>vec(x,[0,1]));assert.equal(M.estimateRow([0,0,0]).bounds,null)});
test('no missing bounds equal observed probability',()=>{const f=M.estimateRow([1,2,3]);f.bounds.forEach((x,i)=>vec(x,[f.mle[i],f.mle[i]]))});
test('Wilson independent known boundary 0/20',()=>{const x=M.wilson(0,20);close(x[0],0);close(x[1],0.16112515805281938,1e-9);close(M.wilson(20,20)[0],1-x[1]);assert.throws(()=>M.wilson(2,1))});
test('published historical HIV count denominator and row',()=>{let c=[1251,350,116,17];assert.equal(M.sum(c),1734);let p=M.estimateRow(c).mle;vec(p,[1251/1734,350/1734,116/1734,17/1734])});
test('published CRC rounding, unique count reconstruction',()=>assert.deepEqual(M.compatibleCounts(600,[.0283,.0417,.9300],4),[[17,25,558]]));
test('ambiguous and infeasible rounded data not unique',()=>{assert.ok(M.compatibleCounts(100,[.3,.3,.4],1).length>1);assert.equal(M.compatibleCounts(10,[.9,.9,.9],4).length,0)});
test('invalid matrix and nonabsorbing death rejected',()=>{assert.throws(()=>M.verifyMatrix([[.8,.5,.1],[0,1,0],[0,0,1]]));assert.throws(()=>M.verifyMatrix([[1,0,0],[0,1,0],[.1,.1,.8]]));assert.throws(()=>M.trace([[1,0,0],[0,1,0],[0,0,1]],[-1,101,0],2));});
test('deterministic absorbing and identity edge cases',()=>{let t=M.trace([[0,0,1],[0,0,1],[0,0,1]],[100,0,0],20);t.slice(1).forEach(r=>vec(r.states,[0,0,100]));t=M.trace([[1,0,0],[0,1,0],[0,0,1]],[70,30,0],20);t.forEach(r=>vec(r.states,[70,30,0]))});
test('random integer matrices: row sums, conservation, nonnegative occupancy, death monotonicity and covariance row sums',()=>{let seed=42;const rng=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/2**32};for(let i=0;i<1000;i++){const rows=Array.from({length:2},()=>[1+Math.floor(500*rng()),Math.floor(500*rng()),Math.floor(500*rng())]),f=M.makeMatrix(rows,.5);for(let P of [f.mle,f.posterior]){M.verifyMatrix(P);let x=M.trace(P,[70,30,0],20);x.forEach((r,t)=>{close(M.sum(r.states),100,1e-9);assert.ok(r.states.every(v=>v>=0));if(t)assert.ok(r.states[2]+1e-10>=x[t-1].states[2])})}f.fits.forEach(z=>z.covariance.forEach(r=>close(M.sum(r),0,1e-12)))}});
console.log('Passed '+n+' named tests, including 1000 randomized matrix cases.');
