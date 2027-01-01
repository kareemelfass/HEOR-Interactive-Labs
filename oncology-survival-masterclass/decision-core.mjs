// A single illustrative, closed cohort. All counts are per 100 at month 12.
export function routes(pre) {
  if (!Number.isInteger(pre) || pre < 0 || pre > 25) throw RangeError('Incompatible death count');
  return {pre, progressed:50-pre, post:25-pre, pf:50, pd:25, cost:2000*(50-pre)};
}
export function exposure(total,pdOn,stopAtPD=false) {
  if (!Number.isInteger(total)||total<0||total>75||!Number.isInteger(pdOn)) throw RangeError('Invalid exposure');
  const min=Math.max(0,total-50), max=stopAtPD?0:Math.min(total,25);
  if (min>max) return {possible:false,min,max};
  const on=Math.max(min,Math.min(max,pdOn));
  return {possible:true,min,max,pfOn:total-on,pfOff:50-total+on,pdOn:on,pdOff:25-on,cost:3000*total};
}
export function histories(swap,at) {
  const deaths=swap?[12,8]:[8,12], durations=deaths.map((d,i)=>d-[2,6][i]);
  return {deaths,durations,mean:(durations[0]+durations[1])/2,survival:50*durations.filter(x=>x>at).length};
}
// Each entry separates a decision from the evidence that would support it.
export const cases=[
 ['State costs and QALYs','Time in each disease state','PFS and OS by arm',
 'Two-curve PSM','Integrate PF and PD occupancy over time. Apply state-specific costs and utilities. Check that the weights do not depend on patient history.'],
 ['Cost at first progression','First progressions','Cumulative incidence of death before PD',
 'Extended PSM','Subtract deaths before progression from all PF exits. Multiply new progressions in each interval by the one-off cost.','Supply the competing-risk death curve or equivalent event data. PFS exits include people who died first.'],
 ['Drug acquisition cost','Patients receiving treatment','Alive on treatment curve',
 'Extended PSM','Use the number on treatment at each dose date, with the appropriate dose and unit cost. Check dose holds and restarts.','PFS alone misses early stops and treatment beyond progression. Obtain actual exposure or justify a treatment rule.'],
 ['Treatment beyond progression','Treated patients in PD','Joint treatment and PD data',
 'Extended PSM','Use observed joint occupancy for state-specific costs. A documented rule that everyone stops by progression would also fix the overlap at zero.','Overall exposure gives bounds. Link progression to treatment status, justify a stopping rule or test alternative allocations.'],
 ['Survival by time since progression','Mortality by duration in PD','Linked progression and death times',
 'Semi-Markov STM','Estimate mortality by time since progression. Use tunnel states to represent duration bands and validate the implied OS.','Seek linked records or evidence on survival from progression. Aggregate death counts cannot tell which patient progressed when.'],
 ['Change the second-line therapy','Survival under a new sequence','Uptake and comparative outcomes',
 'Sequence STM','Track eligibility and receipt of each line. Estimate outcomes for the new sequence in a comparable population and test treatment selection assumptions.','The original OS curve includes the trial mix of later therapies. Seek evidence on uptake and comparative effects for eligible patients.'],
 ['Waning of progression benefit','OS after a change in progression','Supported transition effects',
 'Transition scenario','Change the progression process, specify which mortality rates remain applicable and recompute OS. Compare with the fitted baseline.','Supply or vary the effect on progression and the mortality assumptions. The original OS curve alone cannot predict the change.']
];
export function decide(index,evidence) {
  const [,target,need,method,why,gap]=cases[index];
  const missing=!evidence && !!gap;
  return {target,need,method:missing?'Evidence gap':method,why:missing?gap:why,missing};
}
