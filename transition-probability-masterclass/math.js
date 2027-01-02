/* Numerical engine. Inputs are integer, paired-observation counts; not event rates. */
(function(root,factory){const api=factory();if(typeof module==="object"&&module.exports)module.exports=api;else root.TPMath=api;})(typeof globalThis!=="undefined"?globalThis:this, function(){
'use strict';
const sum=a=>a.reduce((x,y)=>x+y,0);
const count=x=>Number.isSafeInteger(x)&&x>=0&&x<=1000000;
const check=(ok,msg)=>{if(!ok)throw new Error(msg)};
function estimateRow(counts,missing=0,allowed=counts.map(()=>true),prior=1){
  check(counts.length>=2&&counts.length===allowed.length,"Invalid row dimensions");
  check(counts.every(count)&&count(missing),"Counts must be nonnegative whole numbers (up to 1,000,000).");
  check(allowed.some(Boolean),"At least one destination must be possible.");
  check(allowed.every((a,i)=>a||counts[i]===0),"Observation contradicts a structural zero.");
  check(Number.isFinite(prior)&&prior>0&&prior<=100,"Prior weight must be positive and at most 100.");
  const n=sum(counts),N=n+missing;
  const mle=n?counts.map(x=>x/n):null;
  const a=counts.map((x,i)=>allowed[i]?x+prior:0),A=sum(a);
  const mean=a.map(x=>x/A);
  const variance=a.map(x=>x*(A-x)/(A*A*(A+1)));
  const covariance=a.map((x,i)=>a.map((y,j)=>i===j?variance[i]:(x===0||y===0?0:-x*y/(A*A*(A+1)))));
  const onlyOne=allowed.filter(Boolean).length===1;
  const bounds=N?counts.map((x,i)=>allowed[i]?(onlyOne?[1,1]:[x/N,(x+missing)/N]):[0,0]):null;
  return {n,N,missing,mle,alpha:a,mean,variance,covariance,bounds,priorOnly:n===0};
}
function makeMatrix(rows,prior=1){
  check(Array.isArray(rows)&&rows.length===2&&rows.every(r=>r.length===3),"Two living-state rows of three counts are required.");
  const fits=rows.map(r=>estimateRow(r,0,[true,true,true],prior));
  return {fits,mle:fits.some(x=>!x.mle)?null:[...fits.map(x=>x.mle),[0,0,1]],posterior:[...fits.map(x=>x.mean),[0,0,1]]};
}
function verifyMatrix(P){
  check(Array.isArray(P)&&P.length===3&&P.every(r=>r.length===3),"Invalid matrix size.");
  check(P.every(r=>r.every(x=>Number.isFinite(x)&&x>=0&&x<=1)&&Math.abs(sum(r)-1)<1e-10),"Not a stochastic matrix.");
  check(P[2][0]===0&&P[2][1]===0&&P[2][2]===1,"Death must be absorbing.");
  return true;
}
function trace(P,initial,cycles){
  verifyMatrix(P);check(initial.length===3&&initial.every(x=>Number.isFinite(x)&&x>=0)&&sum(initial)>0,"Invalid starting cohort.");
  check(Number.isInteger(cycles)&&cycles>=1&&cycles<=100,"Invalid cycle count.");
  let current=initial.slice();const total=sum(initial),result=[{cycle:0,states:current.slice(),flows:null}];
  for(let t=1;t<=cycles;t++){
    const flows=current.map((x,i)=>P[i].map(p=>x*p));
    const next=P[0].map((_,j)=>sum(flows.map(r=>r[j])));
    check(Math.abs(sum(next)-total)<1e-8*Math.max(1,total),"Population not conserved.");
    check(next[2]+1e-10>=current[2],"Death decreases.");
    current=next; result.push({cycle:t,states:current.slice(),flows});
  }return result;
}
function wilson(k,n,z=1.959963984540054){
 check(count(k)&&count(n)&&n>0&&k<=n,"Invalid binomial count.");
 const p=k/n,d=1+z*z/n,center=(p+z*z/(2*n))/d,h=z*Math.sqrt(p*(1-p)/n+z*z/(4*n*n))/d;
 return [Math.max(0,center-h),Math.min(1,center+h)];
}
function compatibleCounts(n,reported,digits=4){
 check(count(n)&&n>0&&reported.every(p=>Number.isFinite(p)&&p>=0&&p<=1),"Invalid source row.");
 const unit=10**(-digits),choices=reported.map(p=>{
   const l=Math.max(0,Math.ceil((p-unit/2)*n-1e-9)),u=Math.min(n,Math.floor((p+unit/2)*n+1e-9));
   return Array.from({length:Math.max(0,u-l+1)},(_,i)=>i+l)
 });
 let solutions=[];function rec(prefix,remaining,i){if(solutions.length>100)return;if(i===choices.length){if(remaining===0)solutions.push(prefix);return;}for(const n of choices[i])if(n<=remaining)rec([...prefix,n],remaining-n,i+1)}
 rec([],n,0);return solutions;
}
return {sum,estimateRow,makeMatrix,verifyMatrix,trace,wilson,compatibleCounts};
});
