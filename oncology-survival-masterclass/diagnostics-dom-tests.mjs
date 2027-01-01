import fs from "node:fs";
import assert from "node:assert/strict";
const html=fs.readFileSync(new URL("./index.html",import.meta.url),"utf8");
const attr=(source,name)=>new RegExp('(?:^|\\s)'+name+'="([^"]*)"').exec(source)?.[1]??"";
const map=[...html.matchAll(/<([a-zA-Z][\w-]*)\b([^>]*?\bid="[^"]+"[^>]*?)>/g)]
 .map(m=>({id:attr(m[2],"id"),tag:m[1],value:attr(m[2],"value"),title:attr(m[2],"data-title"),max:attr(m[2],"max")}));
assert.equal(new Set(map.map(x=>x.id)).size,map.length,"Duplicate HTML ID");
for(const m of map.filter(x=>x.tag==="select")){
 const block=html.split('id="'+m.id+'"')[1]?.split("</select>")[0]??"";
 const options=[...block.matchAll(/<option([^>]*)>([^<]*)<\/option>/g)];
 const first=options.find(o=>/\bselected\b/.test(o[1]))??options[0];
 if(first)m.value=attr(first[1],"value")||first[2];
}
for(const label of html.matchAll(/<label[^>]*\bfor="([^"]+)"/g)) assert.ok(map.some(e=>e.id===label[1]),"Missing label target "+label[1]);
const ids=new Map(),nav=[],sections=[];
let download=null, nativeCreate=URL.createObjectURL;
class Elem {
  constructor(opts={}) {Object.assign(this,{value:"",max:"",innerHTML:"",textContent:"",disabled:false,style:{},dataset:{title:opts.title||""},events:{},children:[],...opts});this.classList={toggle:()=>{}};}
  addEventListener(name,fn){(this.events[name]??=[]).push(fn);}
  fire(name){for(const fn of this.events[name]||[])fn();}
  click(){this.fire("click");if(this.download)download={name:this.download,url:this.href};}
  add(o){if(!this.children.length)this.value=o.value;this.children.push(o);}
  append(e){this.children.push(e);if(this.id==="chapternav")nav.push(e);}
  setAttribute(){}
  querySelector(sel){if(sel==="tbody")return this.body??=new Elem();return this[sel]??=new Elem();}
}
for(const o of map){const e=new Elem(o);ids.set(o.id,e);if(/^c\d+$/.test(o.id))sections.push(e);}
const get=id=>ids.get(id)||(/^review-(status|note)-\d+$/.test(id)?(ids.set(id,new Elem({id,value:id.includes("status")?"Not assessed":""})),ids.get(id)):null);
globalThis.document={
 getElementById:get,createElement:tag=>new Elem({tag}),
 querySelectorAll:sel=>sel===".section"?sections:sel===".navbtn"?nav:[]
};
globalThis.location={hash:""};
globalThis.history={replaceState(a,b,hash){location.hash=hash;}};
globalThis.window={scrollTo(){},addEventListener(){}};
let lastBlob;
URL.createObjectURL=blob=>{lastBlob=blob;return nativeCreate(blob);};
try{
 globalThis.Option=class{constructor(title,value){this.value=value;this.text=title;}};
 get('evidence').checked=true;
 await import("./lab.js");
 await import("./decision-ui.js");
 let count=0;
 const test=async(name,fn)=>{await fn();count++;console.log("PASS "+name);};
 await test("All lesson images have downloadable SVG data and descriptive text",()=>{
  for(const name of ["structure","choice","paths","route","on","pair"]){
   const frame=get(name+"-image");
   assert.equal(frame.img.src,frame.a.href);
   assert.match(frame.img.src,/^data:image\/svg/);
   assert.ok(frame.img.alt.length>45);
   if(process.env.PREVIEW_SVG)fs.writeFileSync(process.env.PREVIEW_SVG+"/"+name+".svg",decodeURIComponent(frame.img.src.split(",")[1]));
  }
 });
 await test("Decision, pathway, treatment and history controls update",()=>{
   for(let i=1;i<7;i++){
    get("goal").value=i;
    get("evidence").checked=false;get("goal").fire("input");
    assert.match(get("choice-note").textContent,/Evidence gap/);
    get("evidence").checked=true;get("evidence").fire("input");
    assert.doesNotMatch(get("choice-note").textContent,/Evidence gap/);
   }
   get("route-d").value=0;get("route-d").fire("input");
   assert.match(get("route-note").textContent,/100,000/);
   get("on-stop").checked=true;get("on-stop").fire("input");
   assert.equal(get("on-pd").value,0);
   get("on-total").value=70;get("on-total").fire("input");
   assert.match(get("on-note").textContent,/allows at most/);
   get("pairing").value="late";get("pairing").fire("input");
   assert.match(get("pair-note").textContent,/1 of 2/);
 });
 await test("All 20 chapter buttons navigate without runtime failure",()=>{
  assert.equal(nav.length,20);for(let i=0;i<20;i++){nav[i].click();assert.equal(location.hash,"#c"+i);}
 });
 await test("Original cohort and diagnostic initialise",()=>{
  assert.match(get("teststatus").textContent,/PASSED/);
  assert.match(get("audit-summary").innerHTML,/686/);
  assert.match(get("audit-status").innerHTML,/PASS/);
 });
 await test("Audit month changes and exports all checks",async()=>{
  get("audit-month").value="0";get("audit-month").fire("input");assert.match(get("audit-tunnels").innerHTML,/No one/);
  get("audit-month").value="6";get("audit-month").fire("input");assert.match(get("audit-tunnels").innerHTML,/PD3\+/);
  get("audit-export").click();assert.equal(download.name,"oncology-cohort-verification-register.csv");assert.equal((await lastBlob.text()).split("\r\n").length,687);
 });
 await test("Invalid inputs clear audit and reset restores it",()=>{
  get("sim-n").value="2";get("sim-run").click();assert.match(get("audit-status").textContent,/Run valid/);assert.ok(get("audit-export").disabled);
  get("sim-reset").click();assert.match(get("audit-status").innerHTML,/PASS/);
 });
 await test("Crossing preset causes failure and suppresses state rewards, reset restores",async()=>{
  get("projection-crossing").click();assert.match(get("projection-checks").innerHTML,/First failure at month 30/);assert.match(get("reward-results").innerHTML,/Not calculated/);
  get("projection-reset").click();assert.match(get("projection-checks").innerHTML,/PASS/);assert.match(get("projection-survival").innerHTML,/<svg/);
  get("projection-export").click();assert.equal((await lastBlob.text()).split("\r\n").length,62);
 });
 await test("Invalid reward input rejected, valid input recovers",()=>{
  get("reward-pf-u").value="";get("reward-pf-u").fire("input");assert.match(get("reward-results").textContent,/utilities/);
  get("reward-pf-u").value=".8";get("reward-pf-u").fire("input");assert.match(get("reward-results").innerHTML,/QALYs/);
 });
 await test("All five fault diagnoses give feedback and repair",()=>{
  for(const f of ["none","double-progression","reallocate-exits","wrong-tunnel","lost-cohort"]){
   get("fault-case").value=f;get("fault-case").fire("change");get("fault-answer").value=f;get("fault-submit").click();assert.match(get("fault-feedback").textContent,/Correct/);assert.match(get("fault-solution").innerHTML,/Repair or follow-up/);
  }
  get("fault-answer").value="wrong-tunnel";get("fault-submit").click();assert.match(get("fault-feedback").textContent,/Not quite/);
 });
 await test("Validation register exports user notes and protects formula prefix",async()=>{
  get("review-status-0").value="Pass (reviewed)";get("review-note-0").value="=sample formula";get("validation-export").click();
  const csv=await lastBlob.text();assert.match(csv,/'=sample formula/);assert.equal(csv.split("\r\n").length,12);
 });
 console.log(count+" DOM interaction tests passed (emulated DOM; no visual browser).");
}finally{URL.createObjectURL=nativeCreate;}
