import {auditCycle, auditRun, compareProjection, injectFault, stateRewards, syntheticReference} from "./diagnostics-core.mjs?v=20270101.2";

const $ = id => document.getElementById(id);
const fmt = (x,d=3) => Number(x).toFixed(d);
const pct = x => fmt(100*x,2)+"%";
const residual = x => Math.abs(x)<1e-12 ? "0" : Number(x).toExponential(3);
const badge = pass => '<span class="audit-'+(pass?'pass':'fail')+'">'+(pass?'PASS':'FAIL')+'</span>';
const stat = (label,value,sub="") => '<div class="stat"><small>'+label+'</small><strong>'+value+'</strong><small>'+sub+'</small></div>';
const table = (heads,rows,classes="") => '<div class="table-scroll"><table class="'+classes+'"><thead><tr>'+
  heads.map(x=>'<th scope="col">'+x+'</th>').join("")+'</tr></thead><tbody>'+
  rows.map(row=>'<tr>'+row.map(x=>'<td>'+x+'</td>').join("")+'</tr>').join("")+'</tbody></table></div>';
let activeRun = null, activeAudit = null, projection = null;

function downloadCsv(name, headers, rows) {
  // Escape CSV syntax and spreadsheet formula prefixes in user-entered strings.
  const cell = x => {
    if (x === null || x === undefined) return '""';
    const v = typeof x === "string" && /^\s*[=+\-@\t\r]/.test(x) ? "'"+x : String(x);
    return '"'+v.replace(/"/g,'""')+'"';
  };
  const data=[headers,...rows].map(row=>row.map(cell).join(",")).join("\r\n");
  const url=URL.createObjectURL(new Blob([data],{type:"text/csv;charset=utf-8"}));
  const a=document.createElement("a");a.href=url;a.download=name;a.click();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
}

function checkTable(checks) {
  return table(["Verification check","Recorded","Independently expected","Residual","Status"],
    checks.map(c=>[c.label,
      c.unit==="flag"?(c.actual===1?"Yes":"No"):fmt(c.actual,c.unit==="probability"?8:4),
      c.unit==="flag"?(c.expected===1?"Yes":"No"):fmt(c.expected,c.unit==="probability"?8:4),
      residual(c.residual),badge(c.pass)]),"audit-checks");
}

export function renderTraceAudit(run) {
  activeRun = run;
  activeAudit = run ? auditRun(run) : null;
  const slider = $("audit-month");
  slider.disabled = !run;
  $("audit-export").disabled = !run;
  if (!run) {
    ["audit-summary","audit-pf-flow","audit-tunnels","audit-checks"].forEach(id=>$(id).innerHTML="");
    $("audit-status").textContent="Run valid cohort inputs in chapter 10 to inspect the trace.";
    return;
  }
  slider.max=run.history.length-1;
  slider.value=Math.min(Number(slider.value),run.history.length-1);
  renderSelectedAudit();
}

function renderSelectedAudit() {
  if (!activeRun || !activeAudit) return;
  const month=Number($("audit-month").value), result=activeAudit.months[month],
    row=activeRun.history[month], previous=activeRun.history[month-1], n=result.n;
  $("audit-month-value").textContent=month;
  $("audit-summary").innerHTML=[
    stat("All-cycle checks",activeAudit.checked,"Across "+activeAudit.months.length+" monthly rows"),
    stat("Failed checks",activeAudit.failures.length,activeAudit.failures.length?"Investigate before using results":"Internal identities only"),
    stat("Selected-month checks",result.checks.length-result.failed.length+" / "+result.checks.length,"Passed")
  ].join("");
  $("audit-status").innerHTML='<div class="callout '+(result.failed.length?'danger':'')+'">'+
    badge(!result.failed.length)+' <strong>Month '+month+'</strong> · '+(month===0?"Opening cohort; there are no incident events.":"Opening balances and pathway allocations compared against closing balances.")+'</div>';
  if (previous) {
    const {transition:t}=activeRun;
    $("audit-pf-flow").innerHTML=table(["PF and PD flow","Expected calculation","Recorded patients"],[
      ["Opening PF",fmt(previous.pf,4),fmt(previous.pf,4)],
      ["Remain PF",fmt(previous.pf,4)+" × "+fmt(t.stay,6),fmt(row.pf,4)],
      ["New progression",fmt(previous.pf,4)+" × "+fmt(t.prog,6),fmt(row.newProg,4)],
      ["Death before PD",fmt(previous.pf,4)+" × "+fmt(t.death,6),fmt(row.fromPfDeath,4)],
      ["Opening PD",fmt(previous.pd,4),fmt(previous.pd,4)],
      ["Closing PD",fmt(previous.pd,4)+" + "+fmt(row.newProg,4)+" − "+fmt(row.postDeath,4),fmt(row.pd,4)],
      ["New deaths",fmt(row.fromPfDeath,4)+" + "+fmt(row.postDeath,4),fmt(row.dead-previous.dead,4)],
      ["Cumulative deaths",fmt(previous.dead,4)+" + "+fmt(row.fromPfDeath+row.postDeath,4),fmt(row.dead,4)],
      ["Ever progressed (cumulative)",fmt(previous.cumProg,4)+" + "+fmt(row.newProg,4),fmt(row.cumProg,4)]
    ]);
    $("audit-tunnels").innerHTML=table(["Opening tunnel","Opening","Death probability","Deaths","Survivors","Survivor destination","New entries","Expected closing","Actual closing","Residual"],
      result.tunnels.map(t=>[t.group+" "+t.tunnel,fmt(t.opening),pct(t.probability),fmt(t.deaths),fmt(t.survivors),
        t.destination,fmt(t.incomingNew),fmt(t.expectedClosing),fmt(t.closing),residual(t.residual)]));
  } else {
    $("audit-pf-flow").innerHTML=table(["Opening state","Expected patients","Recorded patients"],[["PF",fmt(n),fmt(row.pf)],["PD","0",fmt(row.pd)],["Death","0",fmt(row.dead)]]);
    $("audit-tunnels").innerHTML="<p>No one has yet entered a post-progression tunnel.</p>";
  }
  $("audit-checks").innerHTML=checkTable(result.checks);
}

// A shared plotting view: probability scale for survival and numerical rate scale for hazards.
function diagnosticChart(node, points, series, cutoff, probability) {
  const W=900,H=340,p={l:65,r:22,t:36,b:44},pw=W-p.l-p.r,ph=H-p.t-p.b;
  const maxX=points.at(-1).t;
  const values=points.flatMap(d=>series.map(s=>d[s.key])).filter(v=>Number.isFinite(v));
  const maxY=probability?1:Math.max(.05,Math.ceil(Math.max(...values,0)*20)/20);
  const X=t=>p.l+t/maxX*pw,Y=y=>p.t+(1-y/maxY)*ph;
  const marker=X(cutoff);
  let svg='<rect x="'+p.l+'" y="'+p.t+'" width="'+(marker-p.l)+'" height="'+ph+'" fill="#e8f5f2"/>';
  for(let j=0;j<=4;j++){
    const v=maxY*j/4, y=Y(v), label=probability?Math.round(100*v)+"%":fmt(v,3);
    svg+='<line x1="'+p.l+'" x2="'+(W-p.r)+'" y1="'+y+'" y2="'+y+'" stroke="#d5e1e7" stroke-dasharray="3 3"/>'+
      '<text x="'+(p.l-8)+'" y="'+(y+4)+'" font-size="12" text-anchor="end" fill="#516a78">'+label+'</text>';
  }
  for(let j=0;j<=4;j++){const t=maxX*j/4;svg+='<text x="'+X(t)+'" y="'+(H-22)+'" font-size="12" text-anchor="middle" fill="#516a78">'+fmt(t,0)+'</text>';}
  svg+='<line x1="'+marker+'" x2="'+marker+'" y1="'+p.t+'" y2="'+(H-p.b)+'" stroke="#596d7a" stroke-dasharray="5 4"/>'+
     '<text x="'+Math.min(marker+7,W-150)+'" y="20" font-size="12" fill="#516a78">Cutoff: '+cutoff+' months</text>';
  for(const s of series){
    const xy=points.filter(d=>Number.isFinite(d[s.key])).map(d=>X(d.t)+","+Y(d[s.key])).join(" ");
    svg+='<polyline points="'+xy+'" fill="none" stroke="'+s.color+'" stroke-width="2.7" '+(s.dashed?'stroke-dasharray="7 4"':'')+' stroke-linejoin="round"/>';
  }
  node.innerHTML='<svg viewBox="0 0 '+W+' '+H+'" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">'+svg+
    '<text x="'+W/2+'" y="'+(H-4)+'" text-anchor="middle" fill="#516a78" font-size="12">Months</text>'+
    '<text x="13" y="'+(H/2)+'" text-anchor="middle" transform="rotate(-90 13 '+H/2+')" fill="#516a78" font-size="12">'+(probability?"Survival":"Average hazard / month")+'</text></svg>'+
    '<div class="legend">'+series.map(s=>'<span><svg viewBox="0 0 30 10" style="width:30px;min-width:0;height:10px;display:inline-block" aria-hidden="true"><line x1="0" y1="5" x2="30" y2="5" stroke="'+s.color+'" stroke-width="3" '+(s.dashed?'stroke-dasharray="6 3"':'')+'/></svg> '+s.label+'</span>').join("")+'</div>';
}
const projectionIds=["projection-cutoff","projection-horizon","projection-pfs-shape","projection-os-shape"];
const rewardIds=["reward-pf-u","reward-pd-u","reward-pf-c","reward-pd-c"];
const number = id => $(id).value.trim()==="" ? NaN : Number($(id).value);
function renderProjection() {
  const [cutoff,horizon,pfsShape,osShape]=projectionIds.map(number);
  $("projection-cutoff-value").textContent=cutoff+" months";
  $("projection-horizon-value").textContent=horizon+" months";
  $("projection-pfs-shape-value").textContent=fmt(pfsShape,2);
  $("projection-os-shape-value").textContent=fmt(osShape,2);
  try {
    projection=compareProjection({cutoff,horizon,pfsShape,osShape});
    $("projection-errors").textContent="";
    const a=projection, last=a.points.at(-1), first=a.violations[0];
    $("projection-summary").innerHTML=[
      stat("Observed-period maximum gap",pct(Math.max(a.maxObservedPfs,a.maxObservedOs)),"Exact agreement by construction"),
      stat("Maximum tail OS gap",pct(a.maxTailOs),"Absolute percentage-point difference"),
      stat("First invalid month",first?first.month:"None",first?first.reason:"Monthly-grid checks passed")
    ].join("");
    const styles=[
      {key:"stmPfs",label:"STM PFS",color:"#177d78"},
      {key:"psmPfs",label:"PSM PFS",color:"#177d78",dashed:true},
      {key:"stmOs",label:"STM OS",color:"#4169a0"},
      {key:"psmOs",label:"PSM OS",color:"#4169a0",dashed:true}
    ];
    diagnosticChart($("projection-survival"),a.points,styles,a.cutoff,true);
    diagnosticChart($("projection-hazards"),a.points,styles.map(s=>({...s,key:s.key+"Hazard"})),a.cutoff,false);
    $("projection-checks").innerHTML='<div class="callout '+(first?'danger':'')+'">'+badge(!first)+' '+
      (first?'First failure at month '+first.month+': '+first.reason+'. No invalid PSM state rewards will be calculated.':'Monthly PSM endpoint values remain within [0,1], non-increasing and ordered PFS ≤ OS.')+
      '</div>'+table(["Comparison at month "+horizon,"STM","PSM","PSM minus STM (percentage points)"],[
      ["PFS",pct(last.stmPfs),pct(last.psmPfs),fmt(100*(last.psmPfs-last.stmPfs),2)],
      ["OS",pct(last.stmOs),pct(last.psmOs),fmt(100*(last.psmOs-last.stmOs),2)],
      ["PD occupancy",pct(last.stmPd),pct(last.psmPd),fmt(100*(last.psmPd-last.stmPd),2)]
    ])+table(["Boundary hazard anchor","Rate per month"],[["PFS",fmt(a.hPfs,5)],["OS",fmt(a.hOs,5)]]);
    renderRewards();
  } catch (e) {
    projection=null;$("projection-errors").textContent=e.message;
    ["projection-summary","projection-survival","projection-hazards","projection-checks","reward-results"].forEach(id=>$(id).innerHTML="");
  }
  $("projection-export").disabled=!projection;
}
function renderRewards() {
  if (!projection) return;
  try {
    const [uPf,uPd,cPf,cPd]=rewardIds.map(number), {stm,psm}=stateRewards(projection,{uPf,uPd,cPf,cPd});
    $("reward-results").innerHTML=table(["Undiscounted per patient","STM","PSM","PSM minus STM"],
      [["PF months","pfMonths"],["PD months","pdMonths"],["Life-years","ly"],["QALYs","qaly"],["State costs (£)","cost"]].map(([name,k])=>
        [name,fmt(stm[k],k==="cost"?2:4),psm?fmt(psm[k],k==="cost"?2:4):"Not calculated",psm?fmt(psm[k]-stm[k],k==="cost"?2:4):"Not applicable"]));
  } catch(e) { $("reward-results").textContent=e.message; }
}
const faultDescriptions={
  none:["No inconsistency is injected.","All listed identities and independently computed flows pass. This does not establish clinical validity.","Continue to evidence-based validation."],
  "double-progression":["The progression incidence counter is doubled; occupancy has not changed.","The expected progression probability, PF/PD flow balances and cumulative progression increment expose the inflated count.","Count each first progression once and reconcile event costs to the corrected counter."],
  "reallocate-exits":["One quarter of recorded progression events are reassigned to pre-progression death.","Total PF exits still reconcile; separate first-exit probabilities and the PD flow do not.","Allocate competing exits using the intended cause-specific hazard shares, not a residual rule."],
  "wrong-tunnel":["Forty percent of recorded early PD1 occupancy is placed in PD2.","Total PD and the cohort total are unchanged. The destination-specific closing tunnel checks fail.","Route new progressions to PD1 at the end of the cycle; advance only surviving opening-tunnel patients."],
  "lost-cohort":["Five percent of closing PF occupancy is removed without recording a destination.","The mass-conservation and PF flow checks identify missing expected patients.","Assign every PF exit to a valid destination and recalculate totals."]
};
function renderFault() {
  const key=$("fault-case").value, run=injectFault(syntheticReference(24),key,4), result=auditCycle(run,4);
  $("fault-answer").value="";$("fault-feedback").textContent="";$("fault-solution").innerHTML="";
  const mass=result.checks.find(c=>c.id==="mass"), pf=result.checks.find(c=>c.id==="pf-flow");
  $("fault-summary").innerHTML=[stat("Population conservation",badge(mass.pass),"Total = initial N"),
    stat("PF flow balance",badge(pf.pass),"Opening PF = occupancy + first exits"),
    stat("Detailed failures",result.failed.length,"Among "+result.checks.length+" checks")].join("");
  const coreIds=["mass","pf-flow","new-progression","new-pf-death","pd-flow","new-pd-death","cum-progression","tunnel-early-1","tunnel-early-2"];
  $("fault-checks").innerHTML=checkTable(result.checks.filter(c=>coreIds.includes(c.id)||!c.pass));
}
function revealFault() {
  const d=faultDescriptions[$("fault-case").value];
  $("fault-solution").innerHTML='<div class="callout"><strong>Finding:</strong> '+d[0]+'<p><strong>Why the diagnostic works:</strong> '+d[1]+'</p><p><strong>Repair or follow-up:</strong> '+d[2]+'</p></div>';
}
const register=[
 ["Structure and estimand","Clinical pathway, competing events, time origin, evidence population"],
 ["Parameter provenance","Compatible endpoint definitions, risk units, source and uncertainty"],
 ["Cycle algebra","PF flows, incident and cumulative counts, probability sums, absorbing death"],
 ["Tunnel and history allocation","Opening-count mortality, destination, time since progression, history groups"],
 ["Boundary and fault tests","Zero exits, no progression, extreme values and deliberately inconsistent input"],
 ["Observed-period agreement","Compare PFS, OS and events with the fitting evidence; document residuals"],
 ["Long-term survival credibility","Inspect alternative tails, implied hazards and suitable external mortality"],
 ["Cross-model comparison","Align inputs and conventions, reconcile differences with other model structures"],
 ["External validation","Independent observed follow-up, event rates or registry evidence"],
 ["Economic calculation verification","State and event costs, treatment exposure, QALY integration and discounting"],
 ["Reviewer sign-off","Document reviewer, date, evidence, decision and unresolved limitations"]
];
function renderRegister(){
  $("validation-register").innerHTML=register.map(([title,description],i)=>'<div class="validation-row"><label for="review-status-'+i+'">'+title+
    '<small>'+description+'</small></label><select id="review-status-'+i+'" aria-label="'+title+' status"><option>Not assessed</option><option>Pass (reviewed)</option><option>Fail / unresolved</option><option>Not applicable</option></select>'+
    '<input id="review-note-'+i+'" aria-label="'+title+' evidence or notes" type="text" placeholder="Evidence / reviewer / date / issue"></div>').join("");
}

export function initDiagnostics(){
  $("audit-month").addEventListener("input",renderSelectedAudit);
  $("audit-export").addEventListener("click",()=>{
    if (!activeAudit) return;
    downloadCsv("oncology-cohort-verification-register.csv",["month","check","description","recorded","expected","residual","unit","status"],
      activeAudit.months.flatMap(m=>m.checks.map(c=>[m.month,c.id,c.label,c.actual,c.expected,c.residual,c.unit,c.pass?"PASS":"FAIL"])));
  });
  projectionIds.forEach(id=>$(id).addEventListener("input",renderProjection));
  rewardIds.forEach(id=>$(id).addEventListener("input",renderRewards));
  $("projection-reset").addEventListener("click",()=>{["12","60","1","1"].forEach((v,i)=>$(projectionIds[i]).value=v);renderProjection();});
  $("projection-crossing").addEventListener("click",()=>{["12","60",".4","2.2"].forEach((v,i)=>$(projectionIds[i]).value=v);renderProjection();});
  $("projection-export").addEventListener("click",()=>{
    if(!projection) return;
    const fields=["t","stmPfs","stmOs","stmPd","psmPfs","psmOs","psmPd","stmPfsHazard","stmOsHazard","psmPfsHazard","psmOsHazard"];
    downloadCsv("oncology-structural-comparison.csv",["cutoff_month","pfs_tail_shape","os_tail_shape","phase",...fields],
      projection.points.map(p=>[projection.cutoff,projection.pfsShape,projection.osShape,p.t<=projection.cutoff?"synthetic observed":"extrapolation",...fields.map(k=>p[k])]));
  });
  $("fault-case").addEventListener("change",renderFault);
  $("fault-submit").addEventListener("click",()=>{
    const chosen=$("fault-answer").value;
    if(!chosen){$("fault-feedback").textContent="Select a diagnosis first.";return;}
    const correct=chosen===$("fault-case").value;
    $("fault-feedback").textContent=correct?"Correct. Review the mechanism and repair below.":"Not quite. Compare balances with the separately calculated event and destination checks.";
    if(correct) revealFault(); else $("fault-solution").innerHTML="";
  });
  $("fault-reveal").addEventListener("click",revealFault);
  $("validation-export").addEventListener("click",()=>{
    downloadCsv("oncology-model-validation-register.csv",["review_check","scope","reviewer_status","evidence_notes"],
      register.map(([title,description],i)=>[title,description,$("review-status-"+i).value,$("review-note-"+i).value]));
  });
  $("validation-reset").addEventListener("click",renderRegister);
  renderProjection();renderFault();renderRegister();
}
