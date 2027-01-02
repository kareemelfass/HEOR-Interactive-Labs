'use strict';
const M=TPMath,$=id=>document.getElementById(id),states=['Mild','Severe','Death'],colors=['#19998c','#e3b353','#526b83'];
const fmt=(x,d=2)=>Number.isFinite(x)?x.toFixed(d):'—',pct=(x,d=2)=>Number.isFinite(x)?fmt(100*x,d)+'%':'—',sum=M.sum;
const read=id=>{const s=$(id).value;return s.trim()===''?NaN:Number(s)};
const set=(id,x)=>{$(id).value=x};
const html=(id,s)=>{$(id).innerHTML=s};
const status=(id,msg,type='')=>{$(id).className='callout'+(type?' '+type:'');$(id).textContent=msg};
const cell=(s,cls='num')=>'<td class="'+cls+'">'+s+'</td>';
const row=(name,cells)=>'<tr><th scope="row">'+name+'</th>'+cells.map(x=>cell(x)).join('')+'</tr>';
const methods=[['Survival analysis',11],['Direct counts',9],['Multi-state modelling',7],['Logistic regression',2],['Negative binomial',2],['Poisson regression',1],['Calibration',1]];
function renderMethods(){const share=$('freqMode').value==='share';html('methodChart',methods.map(([name,n])=>'<div class="bar-row"><span>'+name+'</span><div class="bar-bg" title="'+n+' of 28 models"><div class="bar-fill" style="width:'+100*n/28+'%"></div></div><b>'+(share?pct(n/28,1):n+' / 28')+'</b></div>').join(''))}
$('freqMode').addEventListener('change',renderMethods);renderMethods();
html('introDots',Array.from({length:100},(_,i)=>'<span class="'+(i<70?'mild':i<95?'severe':'death')+'"></span>').join(''));
const defaultRows=[[70,25,5],[10,70,20]];
function getRows(){return [0,1].map(i=>[0,1,2].map(j=>read('n'+i+j)))}
function setRows(rows){rows.forEach((r,i)=>r.forEach((n,j)=>set('n'+i+j,n)))}
const emptySVG='<text x="50%" y="50%" text-anchor="middle" font-size="15" fill="#5c7380">Enter valid, identified rows</text>';
let current=null;
function flowChart(P){
 const Y=[55,139,223],X=[62,398], label=(x,y,s,fill='#243f50',size=12,anchor='middle')=>'<text x="'+x+'" y="'+y+'" fill="'+fill+'" font-size="'+size+'" font-weight="700" text-anchor="'+anchor+'">'+s+'</text>';
 let s=label(62,16,'AT START')+label(398,16,'AT END');
 for(let i=0;i<3;i++)for(let j=0;j<3;j++)if(P[i][j]>0){
  const x1=X[0]+28,x2=X[1]-28, y1=Y[i]+(j-1)*9,y2=Y[j]+(i-1)*9;
  const ym=(y1+y2)/2, xm=150+(i*48)+(j*9),thickness=2+P[i][j]*8;
  s+='<path d="M'+x1+' '+y1+' C 190 '+y1+' 270 '+y2+' '+x2+' '+y2+'" fill="none" stroke="'+colors[j]+'" stroke-width="'+thickness+'" opacity=".46"><title>'+states[i]+' to '+states[j]+': '+pct(P[i][j])+'</title></path>';
  // Every probability is also tabulated; explicit text on hover avoids overlapping crossing labels.
 }
 for(let i=0;i<3;i++){for(let x of X){s+='<circle cx="'+x+'" cy="'+Y[i]+'" r="28" fill="'+colors[i]+'" stroke="#fff" stroke-width="2"/>'+label(x,Y[i]+4,states[i],i===1?'#3c300b':'#fff',10)}}
 s+=label(230,267,'Widths reflect conditional probabilities; hover for details.','#5c7380',11);
 html('flowSVG',s);
}
function traceChart(data){
 const W=520,H=270,left=45,right=12,top=15,bottom=35, w=W-left-right,h=H-top-bottom,N=sum(data[0].states);
 let s='';for(let k=0;k<=4;k++){let yy=top+h*k/4;s+='<line x1="'+left+'" y1="'+yy+'" x2="'+(W-right)+'" y2="'+yy+'" stroke="#dde8e7"/><text x="'+(left-5)+'" y="'+(yy+4)+'" text-anchor="end" font-size="10" fill="#5c7380">'+(100-25*k)+'%</text>'}
 const n=data.length-1,x=t=>left+w*t/n,y=v=>top+h*(1-v/N);
 for(let j=0;j<3;j++){const p=data.map((r,i)=>(i?'L':'M')+x(i).toFixed(2)+' '+y(r.states[j]).toFixed(2)).join(' ');s+='<path d="'+p+'" fill="none" stroke="'+colors[j]+'" stroke-width="3" stroke-linejoin="round"/>';for(let t=0;t<data.length;t++)s+='<circle cx="'+x(t)+'" cy="'+y(data[t].states[j])+'" r="3.1" fill="'+colors[j]+'"><title>Cycle '+t+' · '+states[j]+': '+fmt(data[t].states[j])+' people</title></circle>'}
 const tick=Math.max(1,Math.ceil(n/8));for(let t=0;t<=n;t++)if(t%tick===0||t===n)s+='<text x="'+x(t)+'" y="'+(H-15)+'" text-anchor="middle" font-size="10" fill="#5c7380">'+t+'</text>';
 s+='<text x="260" y="269" text-anchor="middle" font-size="12" fill="#5c7380">Annual cycles</text>';html('traceSVG',s)
}
function updateMatrix(){
 current=null;$('csv').disabled=true;
 const mode=$('method').value,prior=read('matrixPrior'),rows=getRows();
 $('initialLabel').textContent=read('initialMild')+'%';$('cycleLabel').textContent=read('cycles');
 try{
  const r=M.makeMatrix(rows,prior);r.fits.forEach((x,i)=>{$('total'+i).textContent=x.n});
  const P=mode==='mle'?r.mle:r.posterior;
  if(!P){
   html('matrixBody',r.fits.map((f,i)=>row(states[i],f.mle?[...f.mle.map(x=>pct(x)),pct(sum(f.mle))]:['Not estimable','—','—','—'])).join('')+row('Death',['0.00%','0.00%','100.00%','100.00%']));
   throw new Error("At least one living-state row has no paired observations. The MLE is unidentified; no cohort trace is produced. A prior-only estimate can be explored explicitly.");
  }
  M.verifyMatrix(P);
  html('matrixBody',P.map((r,i)=>row(states[i],[...r.map(x=>pct(x)),pct(sum(r))])).join(''));
  const priorOnly=mode==='posterior'&&r.fits.some(f=>f.priorOnly);
  status('matrixStatus',priorOnly?'Prior-only row: its probabilities come entirely from the selected prior. This is not observed evidence.':'Each row is valid and sums to 100%. Death is absorbing.',priorOnly?'warn':'');
  flowChart(P);const start=read('initialMild'),cy=read('cycles');const data=M.trace(P,[start,100-start,0],cy);traceChart(data);
  html('traceBody',data.map(r=>row(r.cycle,[...r.states.map(x=>fmt(x)),fmt(sum(r.states))])).join(''));
  const maxErr=Math.max(...data.map(r=>Math.abs(sum(r.states)-100)));
  status('traceCheck','Population conserved across '+cy+' cycles; maximum absolute error '+maxErr.toExponential(2)+'. Death never decreases.','');
  current={rows,P,data,mode,prior,priorOnly};$('csv').disabled=false;
 }catch(e){
  if(!rows.flat().every(x=>Number.isSafeInteger(x)&&x>=0&&x<=1e6)){html('matrixBody','');$('total0').textContent='—';$('total1').textContent='—';}
  else if(!e.message.startsWith('At least one'))html('matrixBody','');
  status('matrixStatus',e.message,'error');html('flowSVG',emptySVG);html('traceSVG',emptySVG);html('traceBody','');status('traceCheck','Trace blocked. Correct inputs or select a justified estimator.','warn')
 }
}
['n00','n01','n02','n10','n11','n12','matrixPrior','method','initialMild','cycles'].forEach(id=>$(id).addEventListener('input',updateMatrix));
$('resetCounts').addEventListener('click',()=>{setRows(defaultRows);set('method','mle');set('matrixPrior','1');set('initialMild',100);set('cycles',6);updateMatrix()});
$('zeroRow').addEventListener('click',()=>{setRows([[0,0,0],defaultRows[1]]);set('method','mle');updateMatrix()});
$('noDeath').addEventListener('click',()=>{setRows([[75,25,0],defaultRows[1]]);set('method','mle');updateMatrix()});
$('csv').addEventListener('click',()=>{
 if(!current)return;const {rows,P,data,mode,prior,priorOnly}=current;
 const csv=['synthetic educational example,annual cycle', 'estimator,'+mode,'prior_per_allowed_destination,'+(mode==='posterior'?prior:'not applied'),'contains_prior_only_row,'+priorOnly,
 'start,end,observed_count,transition_probability'];
 P.forEach((r,i)=>r.forEach((p,j)=>csv.push([states[i],states[j],i===2?'structural':rows[i][j],p].join(','))));
 csv.push('','cycle,mild,severe,death,total'); data.forEach(r=>csv.push([r.cycle,...r.states,sum(r.states)].join(',')));
 const url=URL.createObjectURL(new Blob([csv.join('\n')+'\n'],{type:'text/csv;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download='transition-count-lab.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)
});
function updateMissing(){
 try{const fit=M.estimateRow([0,1,2].map(i=>read('miss'+i)),read('miss3'));
 $('knownN').textContent=fit.n;$('unknownN').textContent=fit.missing;$('baselineN').textContent=fit.N;
 html('missBody',states.map((s,i)=>row(s,[fit.mle?pct(fit.mle[i]):'Not estimable',fit.bounds?pct(fit.bounds[i][0])+' – '+pct(fit.bounds[i][1]):'Undefined'])).join(''));
 status('missingStatus',fit.N===0?'No eligible patients: neither complete-case estimates nor full-cohort bounds are defined.':fit.n===0?'All endpoints missing: each marginal bound is 0–100%; nothing about the transition row was observed.':fit.missing===0?'Every endpoint is known. Bounds collapse to the observed proportions.':'The complete-case denominator is '+fit.n+', whereas the bounds refer to all '+fit.N+' initially eligible patients.',fit.missing||!fit.N?'warn':'');
 }catch(e){['knownN','unknownN','baselineN'].forEach(id=>$(id).textContent='—');html('missBody','');status('missingStatus',e.message,'error')}
}
['miss0','miss1','miss2','miss3'].forEach(id=>$(id).addEventListener('input',updateMissing));$('resetMissing').addEventListener('click',()=>{[65,20,5,10].forEach((v,i)=>set('miss'+i,v));updateMissing()});
function updateUnc(){
 try{const fit=M.estimateRow([0,1,2].map(i=>read('u'+i)),0,[true,$('a1').checked,$('a2').checked],read('prior'));
 html('uncBody',states.map((s,i)=>row(s,[fit.mle?pct(fit.mle[i]):'Not estimable',pct(fit.mean[i]),pct(Math.sqrt(fit.variance[i]))])).join(''));
 html('postBar',fit.mean.map((p,i)=>'<div style="width:'+100*p+'%;background:'+colors[i]+'" title="'+states[i]+': '+pct(p)+'"></div>').join(''));
 $('covText').textContent='Posterior covariance (Mild, Severe): '+fmt(fit.covariance[0][1],6)+'. Negative covariance captures the row-sum constraint.';
 status('uncStatus',fit.priorOnly?'No paired observations: the mean is entirely prior-driven.': 'Joint posterior mean sum: '+pct(sum(fit.mean))+'. Structural zeros remain zero.',fit.priorOnly?'warn':'');
 }catch(e){html('uncBody','');html('postBar','');$('covText').textContent='';status('uncStatus',e.message,'error')}
}
['u0','u1','u2','a1','a2','prior'].forEach(id=>$(id).addEventListener('input',updateUnc));$('resetUnc').addEventListener('click',()=>{[20,0,0].forEach((v,i)=>set('u'+i,v));$('a1').checked=$('a2').checked=true;set('prior','1');updateUnc()});
$('wilsonZero').textContent=fmt(100*M.wilson(0,20)[1],2);
const hc=[1251,350,116,17], hn=sum(hc);
html('hivBody',['A','B','C','D'].map((s,i)=>row(s,[hc[i].toLocaleString('en-US'),pct(hc[i]/hn,4)])).join('')+row('Total',[hn.toLocaleString('en-US'),pct(sum(hc.map(n=>n/hn)))]));
$('hivCheck').textContent='Denominator = '+hn.toLocaleString('en-US')+'. Each probability = its count divided by '+hn.toLocaleString('en-US')+'; unrounded sum = 1.';
const crc=[0.0283,0.0417,0.9300],sol=M.compatibleCounts(600,crc,4);
html('crcBody',['Colonoscopy','FIT / FOBT','No screen'].map((s,i)=>row(s,[crc[i].toFixed(4),sol.length===1?String(sol[0][i]):'Not unique'])).join(''));
$('crcCheck').textContent=sol.length===1?'Exactly one integer row is compatible with the rounded published probabilities: '+sol[0].join(' + ')+' = 600.':'Rounded data do not identify a unique count row.';
const quizzes=[
 ['100 start in Mild and 20 end in Severe. All endpoints observed. Which annual TP is estimated?',['20/100 = 20%','20 divided by all patients in every health state','20% per month'],0,'The probability conditions on the origin state and one-year interval.'],
 ['50 start Mild, 40 have known endpoints, 10 are lost. Eight observed patients end Severe. What is the complete-case TP?',['8/50 = 16%','8/40 = 20%','8/10 = 80%'],1,'20% is conditional on observed pairs; the full-cohort marginal bound is 16–36%.'],
 ['A patient starts Mild, then progresses and dies during the same cycle. Which end destination counts?', ['Both Severe and Death in the row','Severe only','Death only'],2,'The row models the cycle-end state. Progression is a separate event, if measured.'],
 ['A clinically plausible transition has zero observations. Is its probability necessarily exactly zero?', ['Yes','No, distinguish sampling and structural zeros'],1,'Zero observations do not establish an impossible pathway.'],
 ['Which probability uncertainty method respects the sum-to-one constraint for a complete row?', ['Independent beta draws for every cell','Joint Dirichlet row, if appropriate','Independent uniform draws for every cell'],1,'Draw mutually exclusive probabilities jointly; additionally consider cross-row dependence.'],
 ['The same individual supplies four successive paired observations. Can all pairs automatically be treated as independent?', ['Yes','No'],1,'Use a dependence-aware method such as resampling whole trajectories for uncertainty.'],
 ['The annual cohort trace sums to 100 in every year. Does this prove the model is clinically valid?', ['Yes','No'],1,'Population conservation establishes arithmetic integrity, not correct clinical transitions or long-term assumptions.']
];
quizzes.forEach(([q,opts,answer,why],i)=>{
 const el=document.createElement('div');el.className='quiz';el.innerHTML='<p>'+(i+1)+'. '+q+'</p>'+opts.map((o,j)=>'<label><input type="radio" name="q'+i+'" value="'+j+'"> '+o+'</label>').join('')+'<div class="feedback" aria-live="polite">Select an answer.</div>';el.addEventListener('change',e=>{if(e.target.type!=='radio')return;let good=Number(e.target.value)===answer;const f=el.querySelector('.feedback');f.className='feedback '+(good?'good':'bad');f.textContent=(good?'Correct. ':'Not quite. ')+why});$('quizList').append(el);
});
updateMatrix();updateMissing();updateUnc();
