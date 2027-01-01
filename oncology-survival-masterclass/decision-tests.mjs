import assert from 'node:assert/strict';
import {routes,exposure,histories,cases,decide} from './decision-core.mjs';
for(let d=0;d<=25;d++){
 const r=routes(d);
 assert.equal(r.post+r.pre,25);
 assert.equal(r.progressed+r.pre+r.pf,100);
 assert.equal(r.progressed-r.post,r.pd);
}
assert.equal(routes(5).cost,90000);
assert.throws(()=>routes(26));
for(let t=0;t<=75;t++) for(let k=0;k<=25;k++) for(const stop of [true,false]){
 const e=exposure(t,k,stop);
 assert.equal(e.possible,!stop||t<=50);
 if(!e.possible)continue;
 assert.equal(e.pfOn+e.pfOff,50);
 assert.equal(e.pdOn+e.pdOff,25);
 assert.equal(e.pfOn+e.pdOn,t);
 for(const v of Object.values(e))assert.ok(v>=0);
 if(stop)assert.equal(e.pdOn,0);
}
assert.equal(exposure(40,15).cost,120000);
assert.equal(exposure(40,15).pfOff,25);
for(const swap of [true,false]){
 const h=histories(swap,4);
 assert.equal(h.mean,6);
 assert.equal(h.survival,swap?50:100);
 assert.equal(histories(swap,6).survival,swap?50:0);
 for(let t=0;t<=12;t++){
   assert.equal(h.deaths.filter(x=>x>t).length,(t<8)+(t<12));
 }
}
cases.forEach((c,i)=>{
 assert.equal(decide(i,true).method,c[3]);
 assert.equal(decide(i,false).missing,i>0);
 assert.ok(decide(i,false).why);
});
console.log('PASS routes, exposure, paired histories, decision branches');
