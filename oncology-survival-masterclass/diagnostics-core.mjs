/* Verification and diagnostic experiments. Every count is an expected cohort count.
   These functions do not fit clinical data or confer external validation. */
import {runCohort} from "./model-core.mjs?v=20270101.2";

const sum = values => values.reduce((a, b) => a + b, 0);
const copy = value => structuredClone(value);
const tolerance = n => Math.max(1e-8, Math.abs(n) * 1e-9);

export function auditCycle(run, month) {
  const {history, transition: tp, ep, lp, earlyCut} = run;
  if (!Number.isInteger(month) || month < 0 || month >= history.length) {
    throw Error("Select a valid cohort month.");
  }
  const n = run.N, r = history[month], prev = history[month - 1];
  const tol = tolerance(n), checks = [], tunnels = [];
  const check = (id, label, actual, expected, unit = "patients", threshold = tol) => {
    const residual = actual - expected;
    checks.push({id, label, actual, expected, residual, unit,
      pass: Number.isFinite(residual) && Math.abs(residual) <= threshold});
  };
  const countCheck = (id, label, actual, expected) => check(id, label, actual, expected);
  const stateValues = [r.pf, r.pd, r.dead, r.early, r.late, r.deadPF, r.deadPD,
    r.newProg, r.fromPfDeath, r.postDeath, r.cumProg, ...r.earlyTunnels, ...r.lateTunnels];
  check("nonnegative", "Non-negative finite state and event counts",
    stateValues.every(x => Number.isFinite(x) && x >= -tol) ? 1 : 0, 1, "flag", 0);
  check("row-sum", "PF transition probability row sums to 1",
    tp.stay + tp.prog + tp.death, 1, "probability", 1e-10);
  countCheck("mass", "PF + PD + cumulative death", r.pf + r.pd + r.dead, n);
  countCheck("reported-total", "Reported total equals state sum", r.total, r.pf + r.pd + r.dead);
  countCheck("early-sum", "Early PD equals sum of early tunnels", r.early, sum(r.earlyTunnels));
  countCheck("late-sum", "Late PD equals sum of late tunnels", r.late, sum(r.lateTunnels));
  countCheck("pd-sum", "PD equals early + late PD", r.pd, r.early + r.late);
  countCheck("os", "OS count equals PF + PD", r.os, r.pf + r.pd);
  countCheck("death-sum", "Cumulative deaths equal PF + PD deaths", r.dead, r.deadPF + r.deadPD);
  countCheck("ever-progressed", "Ever progressed equals alive PD + deaths after PD", r.cumProg, r.pd + r.deadPD);
  if (!prev) {
    countCheck("baseline-pf", "Baseline PF", r.pf, n);
    countCheck("baseline-pd", "Baseline PD", r.pd, 0);
    countCheck("baseline-death", "Baseline cumulative deaths", r.dead, 0);
    countCheck("baseline-events", "Baseline incident events", r.newProg + r.fromPfDeath + r.postDeath, 0);
    return {month, checks, tunnels, n, failed: checks.filter(c => !c.pass)};
  }

  // Recalculate every incidence from the previous trace and intended transition probabilities.
  // New progressors arrive only at cycle end; their first full PD month is next cycle.
  const expectedProg = prev.pf * tp.prog, expectedPFDeath = prev.pf * tp.death;
  countCheck("pf-retention", "PF remaining = starting PF × stay probability", r.pf, prev.pf * tp.stay);
  countCheck("new-progression", "New progression = starting PF × progression probability", r.newProg, expectedProg);
  countCheck("new-pf-death", "PF deaths = starting PF × pre-PD death probability", r.fromPfDeath, expectedPFDeath);
  countCheck("pf-flow", "PF start = PF end + both first exits", prev.pf, r.pf + r.newProg + r.fromPfDeath);
  let expectedPDDeath = 0;
  for (const [name, start, end, probs] of [
    ["Early", prev.earlyTunnels, r.earlyTunnels, ep],
    ["Late", prev.lateTunnels, r.lateTunnels, lp]
  ]) {
    const incoming = Array(probs.length).fill(0);
    const groupEntry = name === "Early" ? month <= earlyCut : month > earlyCut;
    if (groupEntry) incoming[0] = expectedProg;
    const individual = start.map((opening, i) => {
      const probability = probs[i], deaths = opening * probability, survivors = opening - deaths;
      expectedPDDeath += deaths;
      incoming[Math.min(i + 1, probs.length - 1)] += survivors;
      return {group: name, tunnel: i === probs.length - 1 ? "PD" + (i + 1) + "+" : "PD" + (i + 1),
        opening, probability, deaths, survivors, destination: i >= probs.length - 2 ? "PD" + probs.length + "+" : "PD" + (i + 2)};
    });
    individual.forEach((v, i) => {
      const closing = end[i], expectedClosing = incoming[i];
      tunnels.push({...v, closing, expectedClosing, residual: closing - expectedClosing,
        incomingNew: i === 0 && groupEntry ? expectedProg : 0});
      countCheck("tunnel-" + name.toLowerCase() + "-" + (i + 1),
        name + " " + v.tunnel + ": expected closing occupancy", closing, expectedClosing);
    });
  }
  countCheck("new-pd-death", "PD deaths = sum of opening tunnel deaths", r.postDeath, expectedPDDeath);
  countCheck("pd-flow", "PD end = PD start + progressions − PD deaths", r.pd, prev.pd + r.newProg - r.postDeath);
  countCheck("cum-pf-death", "Cumulative PF death increment = incident PF deaths", r.deadPF - prev.deadPF, r.fromPfDeath);
  countCheck("cum-pd-death", "Cumulative PD death increment = incident PD deaths", r.deadPD - prev.deadPD, r.postDeath);
  countCheck("cum-progression", "Cumulative progression increment = incident progression", r.cumProg - prev.cumProg, r.newProg);
  countCheck("death-flow", "Death increment = incident PF + PD deaths", r.dead - prev.dead, r.fromPfDeath + r.postDeath);
  check("absorbing", "Death does not decrease", r.dead >= prev.dead - tol ? 1 : 0, 1, "flag", 0);
  check("pf-monotone", "PF does not increase", r.pf <= prev.pf + tol ? 1 : 0, 1, "flag", 0);
  return {month, checks, tunnels, n, failed: checks.filter(c => !c.pass)};
}

export function auditRun(run) {
  const months = run.history.map(r => auditCycle(run, r.month));
  return {months, checked: months.reduce((a, m) => a + m.checks.length, 0),
    failures: months.flatMap(m => m.failed.map(c => ({month: m.month, ...c})))};
}

// A deliberately corrupted COPY, never a change to the live teaching engine.
export function injectFault(run, kind, month = 4) {
  const altered = copy(run), r = altered.history[month];
  if (!r || month === 0) throw Error("Choose a post-baseline fault month.");
  if (kind === "none") return altered;
  if (kind === "double-progression") r.newProg *= 2;
  else if (kind === "reallocate-exits") {
    const moved = r.newProg * 0.25;
    r.newProg -= moved; r.fromPfDeath += moved;
  } else if (kind === "wrong-tunnel") {
    const moved = r.earlyTunnels[0] * 0.4;
    r.earlyTunnels[0] -= moved; r.earlyTunnels[1] += moved;
  } else if (kind === "lost-cohort") {
    const lost = r.pf * 0.05;
    r.pf -= lost; r.os -= lost; r.total -= lost;
  } else throw Error("Unknown teaching fault.");
  return altered;
}

const decay = (s, h, elapsed, shape, scale) =>
  s * Math.exp(-h * scale * Math.expm1(shape * Math.log1p(elapsed / scale)) / shape);

export function syntheticReference(months = 60) {
  return runCohort({N: 1000, months, hProg: .08, hPfDeath: .04, earlyCut: 6,
    earlyPPS: [1, .70, .56, .476], latePPS: [1, .90, .855, .81225]});
}

// A controlled cross-model experiment: exact common synthetic history up to cutoff.
// The tail retains the last MONTHLY AVERAGE hazard as its initial instantaneous rate.
// shape=1 yields constant hazard; limited to positive shape parameters.
export function compareProjection({horizon=60, cutoff=12, pfsShape=1, osShape=1}={}) {
  if (!Number.isInteger(horizon) || horizon < 4 || horizon > 120 ||
      !Number.isInteger(cutoff) || cutoff < 2 || cutoff >= horizon)
    throw Error("Choose 2 ≤ cutoff < horizon ≤ 120 whole months.");
  if (![pfsShape, osShape].every(x => Number.isFinite(x) && x > 0 && x <= 3))
    throw Error("Choose positive hazard-shape values no greater than 3.");
  const stm = syntheticReference(horizon), n = stm.history[0].total;
  const observed = stm.history[cutoff], before = stm.history[cutoff - 1];
  const hPfs = -Math.log(observed.pf / before.pf);
  const hOs = -Math.log(observed.os / before.os);
  const scale = 12, points = [];
  stm.history.forEach((r, t) => {
    const sp = r.pf/n, so = r.os/n, prev = points.at(-1);
    const pfs = t <= cutoff ? sp : decay(observed.pf/n, hPfs, t-cutoff, pfsShape, scale);
    const os = t <= cutoff ? so : decay(observed.os/n, hOs, t-cutoff, osShape, scale);
    const avgHazard = (s, s0) => s > 0 && s0 > 0 ? -Math.log(s/s0) : null;
    points.push({t, stmPfs: sp, stmOs: so, psmPfs: pfs, psmOs: os,
      stmPd: so-sp, psmPd: os-pfs,
      stmPfsHazard: prev ? avgHazard(sp, prev.stmPfs) : null,
      stmOsHazard: prev ? avgHazard(so, prev.stmOs) : null,
      psmPfsHazard: prev ? avgHazard(pfs, prev.psmPfs) : null,
      psmOsHazard: prev ? avgHazard(os, prev.psmOs) : null});
  });
  // No artificial clamping: an invalid curve pair is exposed, not silently repaired.
  const violations = [];
  for (const [i,p] of points.entries()) {
    if (![p.psmPfs,p.psmOs].every(x => Number.isFinite(x) && x >= 0 && x <= 1))
      violations.push({month:p.t, reason:"Survival outside [0,1]"});
    if (p.psmPfs > p.psmOs + 1e-12) violations.push({month:p.t, reason:"PFS > OS (negative PD occupancy)"});
    if (i && (p.psmPfs > points[i-1].psmPfs + 1e-12 || p.psmOs > points[i-1].psmOs + 1e-12))
      violations.push({month:p.t, reason:"Survival increases"});
  }
  const maxDifference = (key1,key2,start,end) => Math.max(...points.slice(start,end).map(p => Math.abs(p[key1]-p[key2])));
  return {points, cutoff, horizon, pfsShape, osShape, hPfs, hOs, scale, violations,
    maxObservedPfs: maxDifference("psmPfs","stmPfs",0,cutoff+1),
    maxObservedOs: maxDifference("psmOs","stmOs",0,cutoff+1),
    maxTailPfs: maxDifference("psmPfs","stmPfs",cutoff+1),
    maxTailOs: maxDifference("psmOs","stmOs",cutoff+1)};
}

// Undiscounted per-patient state occupancy integrals on a monthly grid.
// No transition-specific, treatment-duration or other event costs are inferred from PSM.
export function stateRewards(projection, args = {}) {
  const {uPf=.8,uPd=.6,cPf=1000,cPd=1500} = args;
  if (![uPf,uPd].every(x => Number.isFinite(x) && x >= 0 && x <= 1) ||
      ![cPf,cPd].every(x => Number.isFinite(x) && x >= 0))
    throw Error("Enter utilities from 0 to 1 and non-negative monthly state costs.");
  const integrate = key => {
    let area=0;
    const p=projection.points;
    for (let i=1; i<p.length; i++) area+=(p[i-1][key]+p[i][key])*(p[i].t-p[i-1].t)/2;
    return area;
  };
  const rewards = prefix => {
    const pf = integrate(prefix+"Pfs"), pd = integrate(prefix+"Pd");
    return {pfMonths:pf,pdMonths:pd,ly:(pf+pd)/12,qaly:(pf*uPf+pd*uPd)/12,cost:pf*cPf+pd*cPd};
  };
  return {stm:rewards("stm"), psm:projection.violations.length ? null : rewards("psm")};
}
