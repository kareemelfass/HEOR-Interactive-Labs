import {cases,decide,routes,exposure,histories} from './decision-core.mjs?v=20270101.3';
const el=id=>document.getElementById(id);
const navy='#153653', teal='#10736d', gold='#a15816', red='#a43c4c', gray='#47647a', mint='#dcf3ed', cream='#fff0d9', rose='#fce7eb', pale='#ecf2f8';
const money=n=>'£'+n.toLocaleString('en-GB');
const rect=(x,y,w,h,fill,r=10)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+fill+'"/>';
const txt=(x,y,s,size=16,color=navy,weight=600,anchor='middle')=>'<text x="'+x+'" y="'+y+'" font-size="'+size+'" text-anchor="'+anchor+'" font-weight="'+weight+'" fill="'+color+'">'+String(s).replaceAll('&','&amp;').replaceAll('<','&lt;')+'</text>';
const line=(d,color=gray,width=2,arrow=false)=>'<path d="'+d+'" stroke="'+color+'" stroke-width="'+width+'" fill="none" stroke-linejoin="round" '+(arrow?'marker-end="url(#tip)"':'')+'/>';
const arrow=d=>line(d,gray,2,true);
const box=(x,y,w,bg,col,title,value)=>rect(x,y,w,64,bg)+txt(x+w/2,y+23,title,15,col)+txt(x+w/2,y+49,value,22,col,700);
function graphic(id,title,height,body,desc){
 const frame=el(id);
 if(!frame.firstChild){
   frame.className='lesson-image';
   frame.innerHTML='<img><div class="image-actions"><a download="'+id+'.svg">Save SVG</a><button type="button">Save PNG</button></div>';
   frame.querySelector('button').onclick=async event=>{
     const button=event.currentTarget;
     button.disabled=true;
     try{
       const img=new Image();
       img.src=frame.querySelector('img').src;
       await img.decode();
       const canvas=document.createElement('canvas');
       canvas.width=img.naturalWidth*4;canvas.height=img.naturalHeight*4;
       canvas.getContext('2d').drawImage(img,0,0,canvas.width,canvas.height);
       const a=document.createElement('a');a.download=id+'.png';a.href=canvas.toDataURL('image/png');a.click();
       button.textContent='Save PNG';
     }catch{button.textContent='PNG failed, retry';}finally{button.disabled=false;}
   };
 }
 const svg='<svg xmlns="http://www.w3.org/2000/svg" width="460" height="'+height+'" viewBox="0 0 460 '+height+'" font-family="Arial, sans-serif"><title>'+title+'</title><defs><marker id="tip" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto"><path d="M0 0L6 3L0 6Z" fill="'+gray+'"/></marker></defs>'+rect(0,0,460,height,'white',0)+txt(230,28,title,19,navy,700)+body+txt(230,height-12,'HEOR Interactive Labs  /  Teaching example',13,gray,400)+'</svg>';
 const img=frame.querySelector('img');img.alt=title+'. '+desc;
 frame.querySelector('a').href=img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);
}
function bind(ids,render){
 ids.forEach(id=>el(id).addEventListener('input',render));render();
}
bind(['route-focus'],()=>{
 const i=+el('route-focus').value;
 const descriptions=['The first documented progression moves a living patient from PF to PD.','A death before progression removes a patient directly from PF.','A patient who progressed earlier dies in PD. The risk may depend on time since progression.'];
 const labels=['Progression','Direct death','Death after PD'];
 let body=box(10,53,154,mint,teal,'Progression-free','PF')+box(296,53,154,cream,gold,'Progressed','PD')+box(153,224,154,rose,red,'Absorbing state','Death');
 ['M164 85H294','M87 117V171Q87 186 102 186H190V222','M373 117V171Q373 186 358 186H270V222'].forEach((p,k)=>body+=line(p,k===i?navy:'#a5b7c5',k===i?4:2,true));
 [[230,73],[151,151],[304,151]].forEach(([x,y],k)=>body+=txt(x,y,labels[k],15,k===i?navy:gray,k===i?700:400));
 graphic('structure-image','Three routes through the model',324,body,descriptions[i]);el('structure-note').textContent=descriptions[i];
});
function flow(id,pre){
 const r=routes(pre);
 const body=box(130,48,200,pale,navy,'Started in PF',100)+line('M230 112V130H77M230 130H383')+
 [77,230,383].map(x=>arrow('M'+x+' 130v17')).join('')+
 box(6,150,142,mint,teal,'Still PF',50)+box(159,150,142,cream,gold,'Progressed',r.progressed)+box(312,150,142,rose,red,'Died first',r.pre)+
 line('M230 214V232H137M230 232H323')+arrow('M137 232v17')+arrow('M323 232v17')+
 box(50,252,174,cream,gold,'Alive in PD',25)+box(236,252,174,rose,red,'Died after PD',r.post)+
 txt(230,345,'Deaths    '+pre+' + '+r.post+' = 25',17,red)+txt(230,371,'Progression costs    '+money(r.cost),17,navy);
 graphic(id,'From baseline to month 12',405,body,'Of 100, 50 remain PF, '+pre+' die first and '+r.progressed+' progress. 25 remain alive in PD and '+r.post+' die after progression. Each progression costs £2,000.');
 return r;
}
bind(['path-pre'],()=>flow('paths-image',+el('path-pre').value));
bind(['route-d'],()=>{
 const r=flow('route-image',+el('route-d').value);
 el('route-value').textContent=r.pre;
 el('route-note').textContent='50 PF exits − '+r.pre+' direct deaths = '+r.progressed+' first progressions. At £2,000 each, this costs '+money(r.cost)+' through month 12. Of the '+r.progressed+' who progressed, '+r.post+' died and 25 remain alive.';
});
cases.forEach(([title],i)=>el('goal').add(new Option(title,i)));
bind(['goal','evidence'],()=>{
 const k=+el('goal').value,r=decide(k,el('evidence').checked);
 el('evidence-row').hidden=k===0;
 el('evidence-label').textContent=r.need+' available';
 const body=rect(18,47,424,57,pale)+txt(230,69,'QUANTITY NEEDED',13,gray)+txt(230,91,r.target,17)+arrow('M230 104V125')+
 rect(18,128,424,57,r.missing?rose:mint)+txt(230,150,r.missing?'MISSING':'AVAILABLE',13,r.missing?red:teal)+txt(230,172,r.need,17)+
 line('M230 185V201H115M230 201H345')+arrow('M115 201v30')+arrow('M345 201v30')+
 rect(6,234,218,60,r.missing?pale:navy)+rect(236,234,218,60,r.missing?red:pale)+
 txt(115,256,'IF SUPPORTED',13,r.missing?gray:'white')+txt(115,280,cases[k][3],17,r.missing?gray:'white')+
 txt(345,256,'IF MISSING',13,r.missing?'white':gray)+txt(345,280,'Seek evidence',17,r.missing?'white':gray);
 graphic('choice-image','From question to structure',326,body,[r.target,r.need,r.method].join('. '));
 el('choice-note').textContent=r.method+'. '+r.why;
});
bind(['on-total','on-pd','on-stop'],()=>{
 const total=+el('on-total').value,slider=el('on-pd'),stop=el('on-stop').checked;
 const e=exposure(total,+slider.value,stop);
 el('on-count').textContent=total;
 slider.disabled=!e.possible||e.min===e.max;
 el('on-split').textContent=e.possible?e.pdOn:'Infeasible';
 const note=el('on-note');
 if(!e.possible){
   note.textContent='The stopping rule allows at most 50 treated patients. Reduce the total or allow treatment beyond progression.';
   graphic('on-image','Incompatible treatment rule',175,rect(12,48,436,84,rose)+txt(230,81,total+' on drug exceeds 50 in PF',19,red)+txt(230,111,'At least '+e.min+' would need treatment in PD.',16,red),note.textContent);return;
 }
 slider.min=e.min;slider.max=e.max;slider.value=e.pdOn;
 const bar=(y,label,a,b,color,bg)=>txt(24,y,label,17,color,700,'start')+txt(436,y,a+' on   /   '+b+' off',17,navy,600,'end')+rect(24,y+12,(a+b)*8.24,32,bg,4)+rect(24,y+12,a*8.24,32,color,Math.min(4,a*4));
 const body=txt(230,55,'Dark = on drug     /     Light = off drug',15,gray)+bar(91,'PF  ·  50',e.pfOn,e.pfOff,teal,mint)+bar(172,'PD  ·  25',e.pdOn,e.pdOff,gold,cream)+
 rect(17,237,426,85,pale)+txt(230,262,'On drug in PD    '+e.pdOn+'    (range '+e.min+' to '+e.max+')',17)+txt(230,297,total+' doses × £3,000 = '+money(e.cost),20,navy,700);
 note.textContent=e.pfOn+' in PF and '+e.pdOn+' in PD receive treatment. A £200 monitoring fee per treated patient in PD adds '+money(200*e.pdOn)+' at this visit. The drug cost alone is '+money(e.cost)+'.';
 graphic('on-image','Treatment at month 12  /  75 alive',358,body,note.textContent+' Off drug, '+e.pfOff+' in PF and '+e.pdOff+' in PD.');
});
bind(['pairing','landmark'],()=>{
 const t=+el('landmark').value,h=histories(el('pairing').value==='late',t);
 el('landmark-value').textContent=t;
 let body=txt(230,57,'Teal = PF     /     Amber = PD     /     × = death',15,gray);
 const x=m=>50+31*m;
 [0,2,4,6,8,10,12].forEach(m=>body+=line('M'+x(m)+' 74V237','#d6e2eb',1)+txt(x(m),256,m,15,gray));
 h.deaths.forEach((d,i)=>{
  const y=110+80*i,p=i?6:2;
  body+=txt(23,y+17,i?'B':'A',19)+rect(50,y,p*31,24,teal,0)+rect(x(p),y,(d-p)*31,24,gold,0)+txt(x(d)+9,y+19,'×',23,red)+txt((x(d)+x(p))/2,y-9,h.durations[i]+' mo',15,gold);
 });
 body+=txt(236,279,'Months from baseline',15,gray)+rect(15,297,430,71,pale)+txt(230,323,'Mean time in PD  ·  6 months',16)+txt(230,351,'Alive beyond '+t+' months in PD  ·  '+h.survival+'%',19,teal);
 const note=el('pair-note');
 note.textContent='A survives '+h.durations[0]+' months after progression and B survives '+h.durations[1]+'. '+h.survival/50+' of 2 survive strictly beyond '+t+' months after their own progression. Review cost at £1,000 each is '+money(20*h.survival)+'.';
 graphic('pair-image','Two histories  /  identical curves',402,body,note.textContent);
});
