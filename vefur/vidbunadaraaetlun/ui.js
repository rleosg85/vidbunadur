(() => {
'use strict';
const $=id=>document.getElementById(id);
const data=JSON.parse($('guide-data').textContent);
const known=new Set(data.groups.flatMap(g=>g.items.map(x=>x.id)));
const key='vidbunadur.rafmagnsrof.v1';
const flagNames={medical:'Rafháð umönnun',well:'Eigin vatnsdæla',cold:'Miklar kæli- eða frystibirgðir',winter:'Vetrarkuldi eða afskekkt búseta',apartment:'Fjölbýli eða takmarkað útisvæði'};
const detached=['file:','blob:'].includes(location.protocol);
document.body.classList.toggle('detached',detached);
const baked=JSON.parse($('saved-plan').textContent);
const savedKey=baked?.copy ? key+'.'+baked.copy : key;
let raw=baked?.state||{};
try{const disk=localStorage.getItem(savedKey);if(disk)raw=JSON.parse(disk);}catch{}
if(!raw||typeof raw!=='object')raw={};
const state=defaultState();
if(['independent','generator'].includes(raw.chargeSource))state.chargeSource=raw.chargeSource;
for(const id of Object.keys(state.winter)){
  if(typeof raw.winter?.[id]==='string')state.winter[id]=raw.winter[id].slice(0,16);
}
const heatNotes={
  '':'Fáið skriflegt svar um veituhita, dælu, stýringar og neyðarnúmer. Staðfestið hlýtt hús á meðan virkni er óljós.',
  direct:'Beint rennsli getur áfram fært hita ef veitan skilar heitu vatni undir nægum þrýstingi. Fáið staðfest hvernig lokar og stýringar í ykkar húsi virka án rafmagns. Við rof á lögn þarf annan varmagjafa eða hlýjan stað.',
  pump:'Heitt vatn getur borist að húsinu þótt hringrásardæla, mótorloki eða stýring inni sé straumlaus. Fáið tæknimann til að staðfesta afl, ræsingu og örugga varatengingu. Prófið kerfið með samþykktu verklagi og staðfestið einnig varma frá veitunni.',
  electric:'Rafmagnsofn, rafketill og varmadæla þarfnast rafmagns. Mælið afl og orku í kulda fyrir eina vistarveru. Athugið ræsiálag og afköst varmadælu. Ef varakerfi getur ekki haldið rýminu hlýju þarf staðfestan upphitaðan varastað.',
  independent:'Staðfestið að uppsett kynding henti inninotkun, útblástur og viðhald séu í lagi og loftinntök opin. Skráið hvaða stýringar eða dælur þurfa rafmagn, endingu eldsneytis í kulda og næstu tryggu afhendingu.'
};
state.heatType=Object.hasOwn(heatNotes,raw.heatType)?raw.heatType:'';
const hazardInputs=Array.from(document.querySelectorAll('[data-hazard]'));
state.hazards=hazardInputs.map(i=>i.dataset.hazard).filter(id=>Array.isArray(raw.hazards)&&raw.hazards.includes(id));
for(const el of document.querySelectorAll('[data-month][data-field]')){
  const i=Number(el.dataset.month),f=el.dataset.field;
  const str=raw.months?.[i]?.[f];
  if(typeof str==='string')state.months[i][f]=str.slice(0,140);
  el.value=state.months[i][f];
  const printed=el.ownerDocument.createElement('span');printed.className='month-print';printed.textContent=el.value||'Óskráð';el.after(printed);
  el.addEventListener('input',()=>{state.months[i][f]=el.value.slice(0,140);printed.textContent=el.value||'Óskráð';save();});
}
if(horizons.includes(raw.days))state.days=raw.days;
state.flags=Array.isArray(raw.flags)?Object.keys(flagNames).filter(f=>raw.flags.includes(f)):[];
for(const [id,value] of Object.entries(raw.done||{}))if(known.has(id)&&value===true)state.done[id]=true;
for(const [id,v] of Object.entries(raw.vottun||{}))if(state.done[id]&&v&&horizons.includes(v.d))state.vottun[id]={d:v.d,t:typeof v.t==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(v.t)?v.t:''};
const isoToday=()=>{const n=new Date();return n.getFullYear()+'-'+String(n.getMonth()+1).padStart(2,'0')+'-'+String(n.getDate()).padStart(2,'0');};
const dateText=t=>{const m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(t||'');return m?Number(m[3])+'.'+Number(m[2])+'.'+m[1]:'';};
for(const id of Object.keys(state.energy))if(amount(raw.energy?.[id])!==null)state.energy[id]=String(raw.energy[id]).slice(0,16);
const opened=new Set();
let priorPrint=null;
const number=n=>n.toLocaleString('en-US',{maximumFractionDigits:2}).replace(/[.,]/g,mark=>mark===','?'.':',');
const titleDays=d=>d===365?'1 ár':d===210?'7 mánuðir (210 dagar)':d+' dagar';
const text=(tag,value,cls)=>{const e=document.createElement(tag);if(value!==undefined)e.textContent=value;if(cls)e.className=cls;return e;};
function save(){try{localStorage.setItem(savedKey,JSON.stringify(state));}catch{$('saveStatus').textContent='Sjálfvirk vistun er óvirk. Sæktu eintak til að geyma breytingar.';}}
function link(label,url){const a=text('a',label);a.href=url;return a;}
function option(box,name,value,label,checked){
 const e=text('label');const input=text('input');input.type=name==='days'?'radio':'checkbox';
 input.name=name;input.value=String(value);input.checked=checked;e.append(input,document.createTextNode(label));box.append(e);
}
for(const d of horizons)option($('durations'),'days',d,titleDays(d),state.days===d);
for(const [f,label] of Object.entries(flagNames))option($('flags'),'flags',f,label,state.flags.includes(f));
const horizonNotes={3:'Byggið grunn sem allir á heimilinu finna.',7:'Æfið heila viku með sama mat, vatni og hleðslu og þið ætlið að treysta á.',14:'Staðfestið endurhleðslu, áfyllingu og aðra leið ef aðalbúnaður bilar.',30:'Skipuleggið viðhald, vaktaskipti og endurbirgðir milli heimila.',90:'Æfið erfiða vetrarviku og reiknið hvaða aðföng þarf aftur og aftur.',210:'Farið yfir sjö mánaðarlínur með ábyrgðarmanni, mældri orkuþörf og tryggri móttöku í öðru húsi.',365:'Ársáætlun tengir saman árstíðir, mælda framleiðslu, viðhald og reglulegar aðfangaleiðir.'};
function render(){
 $('heatAdvice').textContent=heatNotes[state.heatType];
 $('heatType').value=state.heatType;
 $('hazSummary').textContent=state.hazards.length?'Valdar sviðsmyndir: '+state.hazards.length+'. Val þeirra færir tengd verkefni framar þar sem við á.':'Veljið viðeigandi sviðsmyndir til að tengja þær heimilisáætluninni.';
 const items=plan(data.groups,state),all=items.flatMap(g=>g.rows),count=all.filter(x=>x.st==='ok').length;
 $('aim').textContent='Markmið: '+titleDays(state.days)+'. '+horizonNotes[state.days];
 $('localNotes').replaceChildren(...state.flags.map(f=>text('p',special[f])));
 $('progress').value=count;$('progress').max=Math.max(1,all.length);
 $('progressLabel').textContent=count+' af '+all.length+' atriðum staðfest · '+items.length+' listar á þessu þrepi';
 const first=items.find(g=>g.next);
 $('topTask').textContent=first?.next.title||'Áætlunin er yfirfarin';
 $('topDesc').textContent=first?first.next.action:'Veldu lengra tímabil eða endurtaktu prófin þegar aðstæður breytast.';
 $('topLink').href=first?'#listi-'+first.id:'#aaetlun';
 const sections=[];
 for(const [i,g] of items.entries()){
   const details=text('details',undefined,'group');details.id='listi-'+g.id;
   details.open=opened.has(g.id);
   const summary=text('summary');summary.append(text('span',String(i+1).padStart(2,'0'),'order'),text('strong',g.title),text('small',g.rows.filter(x=>x.st==='ok').length+'/'+g.rows.length+' staðfest'));
   const body=text('div',undefined,'group-body');body.append(text('p',g.intro));
   for(const item of g.rows){
     const row=text('article',undefined,'item'+(item.st==='ok'?' done':''));const side=text('div');side.append(text('span',item.p+' · '+levels[item.p],'p p'+item.p));
     const info=text('div');info.append(text('h4',item.title),text('p',item.action),text('p','Próf: '+testText(item,state.days),'test'));
     const v=state.vottun[item.id];
     if(item.st==='stale')info.append(text('p',(v?'Staðfest fyrir '+dayWords(v.d)+(v.t?' ('+dateText(v.t)+')':''):'Staðfest áður, án tímabils')+'. Fyrir '+dayWords(state.days)+' þarf að telja og prófa aftur.','stale'));
     const label=text('label',undefined,'check'),checkbox=text('input');checkbox.type='checkbox';checkbox.dataset.task=item.id;checkbox.checked=item.st==='ok';
     checkbox.setAttribute('aria-label','Staðfest: '+item.title);label.append(checkbox,document.createTextNode('Prófað og staðfest'+(item.timabil&&item.st==='ok'&&v?' fyrir '+dayWords(v.d)+(v.t?' ('+dateText(v.t)+')':''):'')));info.append(label);row.append(side,info);body.append(row);
   }
   const refs=text('p',undefined,'sourcelinks');refs.append(document.createTextNode('Heimildir: '));for(const [j,s] of g.sources.entries()){if(j)refs.append(document.createTextNode(' · '));refs.append(link(...data.sources[s]));}
   body.append(refs);details.append(summary,body);sections.push(details);
   details.addEventListener('toggle',()=>{if(priorPrint||!details.isConnected)return;if(details.open)opened.add(g.id);else opened.delete(g.id);});
 }
 $('lists').replaceChildren(...sections);
}
$('heatType').addEventListener('change',e=>{state.heatType=e.target.value;save();render();});
for(const input of hazardInputs){
  input.checked=state.hazards.includes(input.dataset.hazard);
  input.addEventListener('change',()=>{state.hazards=hazardInputs.filter(i=>i.checked).map(i=>i.dataset.hazard);save();render();});
}
$('setup').addEventListener('change',e=>{
 if(e.target.name==='days')state.days=Number(e.target.value);
 if(e.target.name==='flags')state.flags=Array.from($('flags').querySelectorAll('input:checked'),x=>x.value);
 save();render();updateEnergy();
});
$('lists').addEventListener('change',e=>{
 const id=e.target.dataset.task;if(!known.has(id))return;
 if(e.target.checked){state.done[id]=true;state.vottun[id]={d:state.days,t:isoToday()};}else{delete state.done[id];delete state.vottun[id];}
 opened.add(e.target.closest('details').id.slice(6));save();render();
 $('lists').querySelector('[data-task="'+id+'"]')?.focus({preventScroll:true});
});
function reveal(){const id=location.hash.slice(1);if(id.startsWith('listi-')){const group=$(id);if(group){group.open=true;group.scrollIntoView();}}}
window.addEventListener('hashchange',reveal);
$('topLink').addEventListener('click',()=>{const id=$('topLink').hash.slice(1);if($(id)?.tagName==='DETAILS')$(id).open=true;});
function renderWater(){
  const result=winterWater(state.winter);
  $('winterAnswer').textContent=result
    ? 'Heildarþörf '+number(result.target)+' L. Vantar '+number(result.gap)+' L. '+(result.gap>0?'Forðinn dugar í '+result.days+' heila daga. Fyrsti dagur með skort er dagur '+(result.days+1)+'.':'Tiltækt vatn nær yfir valið tímabil við skráða notkun.')
    : 'Sláðu inn gildan fjölda, notkun, tiltækt magn og tímabil. Óþekkt magn gefur enga staðfesta endingu.';
}
for(const id of Object.keys(state.winter)){
  const el=$(id);el.value=state.winter[id];el.maxLength=16;
  el.addEventListener('input',()=>{state.winter[id]=el.value;renderWater();save();});
}
renderWater();
$('chargeSource').value=state.chargeSource;
$('chargeSource').addEventListener('change',()=>{state.chargeSource=$('chargeSource').value;updateEnergy();save();});
function updateEnergy(){
 const v=energy(state.energy),D=state.days,aim=' Áætlunin nær yfir '+dayWords(D)+'.';
 const endurance=chargeDays(state.energy,state.chargeSource);
 $('balance').textContent=endurance===null?'Áætluð ending með hleðslu bíður mælinga og staðfests orkugjafa.':
    endurance===Infinity?'Dagleg hleðsla mætir álagi meðan gjafinn skilar tilgreindri orku. Staðfestið að það gildi allt tímabilið.':
    'Reiknuð ending með völdum gjafa: '+number(endurance)+' dagar. '+(endurance<D?'Nær ekki yfir '+dayWords(D)+'.':'Nær yfir valið tímabil miðað við forsendurnar.');
 $('runtime').textContent=v.runtime===null?'Sláðu inn jákvæða sólarhringsnotkun og nýtanlega orku.':'Áætlaður rekstrartími án hleðslu: '+number(v.runtime)+' klst.'+(v.runtime<24*D?' Það dugar í um '+number(v.runtime/24)+' daga af '+D+'.':'');
 $('fuelout').textContent=v.daily===null?'Sláðu inn jákvæða eyðslu og gangtíma, mest 24 klst. á dag.':'Notkun á dag: '+number(v.daily)+' L.'+(v.days===null?' Skráðu magn til að sjá endingu.':' Birgðir duga í um '+number(v.days)+' daga'+(v.days<D?', ekki út tímabilið.'+aim:'.'));
}
for(const id of Object.keys(state.energy)){const input=$(id);input.value=state.energy[id];input.maxLength=16;
 input.addEventListener('input',()=>{state.energy[id]=input.value.trim().slice(0,16);input.setAttribute('aria-invalid',String(input.value!==''&&(amount(input.value)===null||(id==='hours'&&amount(input.value)>24))));save();updateEnergy();});
}
function beforePrint(){if(priorPrint)return;priorPrint=Array.from(document.querySelectorAll('details.group,details.haz-details'),d=>d.open);document.querySelectorAll('details.group,details.haz-details').forEach(d=>{d.open=true;});}
function afterPrint(){if(!priorPrint)return;const arr=priorPrint;document.querySelectorAll('details.group,details.haz-details').forEach((d,i)=>{d.open=arr[i];});priorPrint=null;}
window.addEventListener('beforeprint',beforePrint);window.addEventListener('afterprint',afterPrint);
$('print').onclick=$('print2').onclick=()=>{beforePrint();window.print();};
function download(blob,name){const url=URL.createObjectURL(blob),a=link(name,url);a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);}
$('download').onclick=()=>{
 const root=document.documentElement.cloneNode(true);root.querySelectorAll('.month-print').forEach(n=>n.remove());
 for(const id of ['lists','durations','flags','sources','localNotes'])root.querySelector('#'+id).replaceChildren();
 root.querySelector('#saved-plan').textContent=JSON.stringify({copy:Date.now().toString(36),state}).replace(/</g,'\\u003c');
 root.querySelector('#saveStatus').textContent='';
 download(new Blob(['<!doctype html>\n',root.outerHTML],{type:'text/html;charset=utf-8'}),'Vidbunadur_heimilisaaetlun.html');
 $('saveStatus').textContent='Eintak með gangandi áætlun er tilbúið í niðurhölum vafrans.';
};
if(detached){
 let primaryUrl,weekUrl;const bytes=()=>Uint8Array.from(atob($('calc-bytes').textContent.trim()),c=>c.charCodeAt(0));
 for(const a of document.querySelectorAll('[data-calc]')){
   const target=a.dataset.calc;
   if(target==='?pakki=7'){const doc=new TextDecoder().decode(bytes()).replace("if(new URLSearchParams(window.location.search).get('pakki')==='7')el('weekKit').click();","el('weekKit').click();");weekUrl=URL.createObjectURL(new Blob([doc],{type:'text/html;charset=utf-8'}));a.href=weekUrl;}
   else{primaryUrl??=URL.createObjectURL(new Blob([bytes()],{type:'text/html;charset=utf-8'}));a.href=primaryUrl+target;}
   a.target='_blank';a.rel='noopener';
 }
}
for(const source of Object.values(data.sources)){const li=text('li');li.append(link(...source));$('sources').append(li);}
render();updateEnergy();reveal();
})();
