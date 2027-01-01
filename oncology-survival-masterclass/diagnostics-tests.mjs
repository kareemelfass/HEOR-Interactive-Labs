import assert from "node:assert/strict";
import {constantTransitions, runCohort} from "./model-core.mjs";
import {auditCycle, auditRun, compareProjection, injectFault, stateRewards, syntheticReference} from "./diagnostics-core.mjs";
let n=0;
const near=(actual,expected,tol=1e-9)=>assert.ok(Math.abs(actual-expected)<=tol,actual+" ≠ "+expected);
const test=(name,fn)=>{fn();n++;console.log("PASS "+name);};

test("Small positive first-exit hazards are not dropped",()=>{
 const t=constantTransitions(1e-12,2e-12);assert.ok(t.prog>0&&t.death>0);near(t.prog/t.death,.5);near(t.stay+t.prog+t.death,1,1e-14);
});
test("Every independently reconstructed default cycle and tunnel passes",()=>{
 const audit=auditRun(syntheticReference(60));assert.equal(audit.months.length,61);assert.equal(audit.failures.length,0);assert.ok(audit.checked>1500);
});
test("All three PPS structures, zero hazards, high risks and long horizons reconcile",()=>{
 const cases=[
  {months:120,earlyCut:120,earlyPPS:[1,.7,.49,.343],latePPS:[1,.7,.49,.343]},
  {months:120,earlyCut:120,earlyPPS:[1,.7,.56,.476],latePPS:[1,.7,.56,.476]},
  {months:120,earlyCut:6,earlyPPS:[1,.7,.56,.476],latePPS:[1,.9,.855,.81225]},
  {months:120,hProg:0,hPfDeath:0},
  {months:120,hProg:0,hPfDeath:1},
  {months:120,hProg:1,hPfDeath:0,earlyPPS:[1,.05,.0025,.000125],latePPS:[1,.05,.0025,.000125]}
 ];
 for(const cfg of cases) assert.equal(auditRun(runCohort({N:1000,...cfg})).failures.length,0);
});
test("Constant-PPS simulation matches independent convolution of first progressions and survival",()=>{
 const hp=.08,hd=.04,q=.2,N=1000,T=24, p=(1-Math.exp(-(hp+hd)))*hp/(hp+hd);
 const run=runCohort({N,months:T,hProg:hp,hPfDeath:hd,earlyCut:T,earlyPPS:[1,.8,.64,.512],latePPS:[1,.8,.64,.512]});
 for(let t=0;t<=T;t++){
  const pf=N*Math.exp(-(hp+hd)*t);
  const pd=Array.from({length:t},(_,i)=>N*Math.exp(-(hp+hd)*i)*p*(1-q)**(t-i-1)).reduce((a,b)=>a+b,0);
  near(run.history[t].pf,pf);near(run.history[t].pd,pd);near(run.history[t].dead,N-pf-pd);
 }
});
test("Baseline is audited against the original input N",()=>{
 const r=syntheticReference(12);r.history[0].pf-=1;r.history[0].total-=1;r.history[0].os-=1;
 assert.ok(auditCycle(r,0).failed.some(c=>c.id==="mass"));
});
test("Month one has no PD mortality and first progressions enter PD1",()=>{
 const run=syntheticReference(12),r=auditCycle(run,1);
 near(run.history[1].postDeath,0);
 near(r.tunnels[0].closing,run.history[1].newProg);
 near(r.tunnels[0].expectedClosing,r.tunnels[0].closing);
 assert.equal(r.failed.length,0);
});
test("Pooling final open tunnel reconciles last-tunnel survivors and prior inflow",()=>{
 const run=syntheticReference(12),a=auditCycle(run,6);
 const prior=a.tunnels.find(t=>t.group==="Early"&&t.tunnel==="PD2");
 const last=a.tunnels.find(t=>t.group==="Early"&&t.tunnel==="PD3+");
 near(last.expectedClosing,last.survivors+prior.survivors);near(last.closing,last.expectedClosing);
});
test("Double-counted progression leaves mass intact but breaks separate incidence",()=>{
 const r=syntheticReference(12),a=auditCycle(injectFault(r,"double-progression"),4);
 assert.ok(a.checks.find(c=>c.id==="mass").pass);
 assert.ok(a.failed.some(c=>c.id==="new-progression"));
 assert.equal(auditRun(r).failures.length,0);
});
test("Wrong allocation maintains PF balance but fails cause-specific probabilities",()=>{
 const a=auditCycle(injectFault(syntheticReference(12),"reallocate-exits"),4);
 for(const id of ["mass","pf-flow"])assert.ok(a.checks.find(c=>c.id===id).pass);
 for(const id of ["new-progression","new-pf-death"])assert.ok(a.failed.some(c=>c.id===id));
});
test("Incorrect tunnel routing is detected despite unchanged aggregate occupancy",()=>{
 const a=auditCycle(injectFault(syntheticReference(12),"wrong-tunnel"),4);
 for(const id of ["mass","pd-sum","early-sum"])assert.ok(a.checks.find(c=>c.id===id).pass);
 assert.deepEqual(a.failed.map(c=>c.id),["tunnel-early-1","tunnel-early-2"]);
});
test("Lost cohort triggers mass and retention error",()=>{
 const a=auditCycle(injectFault(syntheticReference(12),"lost-cohort"),4);
 for(const id of ["mass","pf-retention"])assert.ok(a.failed.some(c=>c.id===id));
});
test("Common observed history matches exactly at every observed month",()=>{
 const p=compareProjection({horizon:60,cutoff:12,pfsShape:.4,osShape:2.2});
 assert.equal(p.maxObservedPfs,0);assert.equal(p.maxObservedOs,0);
 for(const row of p.points.slice(0,13)){assert.equal(row.psmOs,row.stmOs);assert.equal(row.psmPfs,row.stmPfs);}
});
test("Shape 1 gives exact exponential tail and reproduces fixed-hazard PFS",()=>{
 const p=compareProjection();
 for(const row of p.points){
  near(row.psmPfs,Math.exp(-.12*row.t));
  if(row.t>p.cutoff)near(row.psmOs,p.points[p.cutoff].psmOs*Math.exp(-p.hOs*(row.t-p.cutoff)));
 }
});
test("Tail hazard increases or decreases according to shape",()=>{
 const p=compareProjection({pfsShape:.4,osShape:2.2});
 const tail=p.points.slice(p.cutoff+1);
 for(let i=1;i<tail.length;i++){
  assert.ok(tail[i].psmPfsHazard<tail[i-1].psmPfsHazard);
  assert.ok(tail[i].psmOsHazard>tail[i-1].psmOsHazard);
 }
});
test("Incompatible endpoints expose negative PD and withhold PSM economic results",()=>{
 const p=compareProjection({pfsShape:.4,osShape:2.2});
 assert.ok(p.violations.length>0);assert.equal(p.violations[0].month,30);
 assert.ok(p.points[30].psmPd<0);assert.equal(stateRewards(p).psm,null);
});
test("State rewards use correct units and reproduce area under OS",()=>{
 const p=compareProjection();
 const r=stateRewards(p,{uPf:1,uPd:1,cPf:12,cPd:12});
 const manual=prefix=>p.points.slice(1).reduce((a,row,i)=>a+(p.points[i][prefix+"Os"]+row[prefix+"Os"])/2,0)/12;
 for(const k of ["stm","psm"]){near(r[k].ly,manual(k));near(r[k].qaly,r[k].ly);near(r[k].cost,r[k].ly*144);}
 const zero=stateRewards(p,{uPf:0,uPd:0,cPf:0,cPd:0});
 for(const k of ["stm","psm"]){near(zero[k].cost,0);near(zero[k].qaly,0);}
});
test("Reject invalid arguments rather than silently proceeding",()=>{
 assert.throws(()=>compareProjection({cutoff:60,horizon:60}),/cutoff/);
 assert.throws(()=>compareProjection({pfsShape:0}),/shape/);
 assert.throws(()=>stateRewards(compareProjection(),{uPf:1.5}),/utilities/);
 assert.throws(()=>auditCycle(syntheticReference(12),20),/month/);
});
console.log(n+" diagnostic regression tests passed.");
