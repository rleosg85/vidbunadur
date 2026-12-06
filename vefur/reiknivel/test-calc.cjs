const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const html = fs.readFileSync(require('node:path').join(__dirname,'index.html'),'utf8');
const scripts = Object.fromEntries([...html.matchAll(/<script id="(model|ui)">([\s\S]*?)<\/script>/g)].map(m=>[m[1],m[2]]));
assert(!html.includes('\uFFFD'));
assert(scripts.model && scripts.ui);
let passed=0;
const eq=(a,b)=>{assert.equal(a,b);passed++;};
const ctx=vm.createContext({});
vm.runInContext(scripts.model+';globalThis.api={initialState,calculate,packCount}',ctx);
const {initialState,calculate,packCount}=ctx.api;
function person(age,ref='avg',unit='y',kcal='',milk=''){return {age,ref,unit,kcal,milk};}
const base=()=>initialState('2028-01-01');
const scenario=(change)=>{const s=base();Object.assign(s,change);return calculate(s)};
const household=[person(35,'f'),person(35,'m'),person(1),person(3)];
let m=scenario({people:household,duration:1,unit:'week',waterStock:24});
eq(m.days,7); eq(m.rows[0].total,84); eq(m.rows[0].shortage,60);eq(m.rows[0].packages,12);eq(m.total.energy,49350);eq(m.gear.find(g=>g.id==='lamp').total,2);
m=scenario({people:household,unit:'year',duration:1,split:true,cycle:7,waterStock:24});
eq(m.days,366);eq(m.rows[0].total,4392);eq(m.rows[0].lot,84);eq(m.rows[0].packages,12);eq(m.gear.find(g=>g.id==='lamp').total,2);
eq(scenario({start:'2027-01-01',unit:'year',duration:1}).days,365);
eq(scenario({start:'2028-01-31',unit:'month',duration:1}).days,29);
m=scenario({people:[person(11,'avg','mo','','600')],unit:'month',duration:2});
eq(m.days,60);eq(m.total.infantDays,31);eq(m.total.energy,29*1099);eq(m.total.milk,18600);eq(m.total.unknownMilkDays,0);eq(m.total.transitions,1);
m=scenario({people:[person(2,'avg','mo'),person(5,'avg','mo','','0')],duration:3});
eq(m.total.unknownMilkDays,3);eq(m.total.infantDays,6);eq(m.total.energy,0);
m=scenario({people:[person(47,'avg','mo')],duration:2,unit:'month'});
eq(m.total.energy,31*1099+29*1506);
for(const [age,ref,energy] of [[4,'m',1506],[11,'f',2199],[17,'m',3035],[18,'f',2247],[25,'m',2701],[51,'f',1984],[71,'m',2414]]){
  eq(scenario({people:[person(age,ref)],duration:1}).total.energy,energy);
}
m=scenario({people:[person(35,'avg','y',2000)],duration:10,dietMargin:10,foodStock:5000,pantry:[{name:'Prófun',count:2,energy:2500,share:50}]});
eq(m.total.energy,22000);eq(m.rows[1].own,10000);eq(m.rows[1].shortage,12000);eq(m.foods[0].packages,3);
let s=base();s.supplies.nappies={stock:10,rate:5,limit:6,pack:12};s.duration=1;s.unit='year';s.split=true;s.cycle=3;s.gear.radio.stock=1;m=calculate(s);
eq(m.supplies[0].total,30);eq(m.supplies[0].lot,15);eq(m.supplies[0].packages,1);eq(m.gear.find(r=>r.id==='radio').shortage,0);
eq(packCount(0.000000001,100),1);eq(packCount(0.30000000000000004,0.1),3);eq(packCount(0,1),0);
for(const change of [{duration:0},{duration:0.5},{duration:999999,unit:'year'},{people:[]},{people:[person(-1)]},{start:'2026-02-31'},{waterStock:-1},{split:true,cycle:0},{pantry:[{name:'',count:0,energy:500,share:101}]}]){assert(scenario(change).error);passed++;}
class Field{
  constructor(){this.handlers={};this.dataset={};this.innerHTML='';this.hidden=false;}
  addEventListener(e,h){(this.handlers[e]??=[]).push(h);}
  fire(e,target=this){return Promise.all(this.handlers[e].map(h=>h({target})));}
  replaceChildren(){this.innerHTML='';}querySelectorAll(){return [];}insertAdjacentHTML(where,x){this.innerHTML+=x;}scrollIntoView(){}focus(){}click(){}remove(){}appendChild(){}
  get lastElementChild(){return this;}querySelector(){return this;}closest(){return this;}
}
const ids=[...html.split('<script')[0].matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
eq(new Set(ids).size,ids.length);
const nodes=Object.fromEntries(ids.map(id=>[id,new Field()])),inputs=new Field();
const document={getElementById:id=>{assert(id in nodes,id);return nodes[id]},querySelector:()=>inputs,documentElement:{outerHTML:html},body:new Field(),createElement:()=>new Field()};
let blob,printCalls=0;
const browser=vm.createContext({document,Intl,Blob,URL:{createObjectURL:b=>{blob=b;return 'temp'},revokeObjectURL:()=>{}},setTimeout:()=>{},URLSearchParams,window:{location:{search:""},print:()=>printCalls++}});
vm.runInContext(scripts.model,browser);vm.runInContext(scripts.ui,browser);
assert(nodes.results.innerHTML.includes('Heildarþörf heimilisins'));eq(nodes.csv.disabled,false);
nodes.addPerson.fire('click');eq(nodes.csv.disabled,true);const age=new Field();age.dataset.key='people.1.age';age.value='2';inputs.fire('input',age);eq(nodes.csv.disabled,false);
nodes.unit.value='week';nodes.unit.fire('input');nodes.duration.value='1';nodes.duration.fire('input');
assert(nodes.results.innerHTML.includes('<b>42</b>'));nodes.split.checked=true;nodes.split.fire('input');eq(nodes.cycleField.hidden,false);
nodes.addFood.fire('click');eq(nodes.csv.disabled,true);const energy=new Field();energy.dataset.key='pantry.0.energy';energy.value='2000';inputs.fire('input',energy);eq(nodes.csv.disabled,false);
const name=new Field();name.dataset.key='pantry.0.name';name.value='=danger()';inputs.fire('input',name);
nodes.csv.fire('click');const csvBlob=blob;nodes.print.fire('click');eq(printCalls,1);nodes.offline.fire('click');const offlineBlob=blob;
Promise.all([csvBlob.text(),offlineBlob.text()]).then(([csv,offline])=>{
 assert(csv.includes('42'));assert(csv.includes("'=danger()"));assert(offline.includes('<script id="model">'));assert(!offline.includes('=danger()'));
 console.log('Calculation, validation, UI event and export checks passed:',passed,'plus content assertions.');
}).catch(e=>{console.error(e);process.exitCode=1;});


(async function(){
 const evaluate=code=>vm.runInContext(code,browser);
 const enter=(id,value)=>{nodes[id].value=value;nodes[id].fire('input');};
 nodes.weekKit.fire('click');eq(evaluate('state.pantry.filter(p=>p.catalog).length'),6);eq(evaluate('state.duration'),7);
 eq(evaluate('state.pantry.reduce((n,p)=>n+Number(p.share),0)'),100);eq(nodes.packageContents.hidden,false);
 const n=evaluate('state.pantry.length');nodes.weekKit.fire('click');eq(evaluate('state.pantry.length'),n);
 evaluate("state.people=[newPerson(35),newPerson(35),newPerson(2),newPerson(6)];state.gear.radio.stock=1;syncControls()");
 enter('waterStock',24);eq(evaluate("shoppingRows(calculate(state)).find(r=>r.id==='water').qty"),12);
 eq(evaluate("shoppingRows(calculate(state)).some(r=>r.id==='radio')"),false);
 nodes.pets.checked=true;nodes.pets.fire('input');eq(nodes.savePlan.disabled,true);
 enter('petWater',0.5);enter('petFood',100);enter('petFoodStock',100);eq(nodes.savePlan.disabled,false);
 eq(evaluate('calculate(state).petRows[1].shortage'),600);eq(evaluate('calculate(state).petRows[0].total'),3.5);
 nodes.waterChoice.value='fill';nodes.waterChoice.fire('change');assert(nodes.packageRows.innerHTML.includes('Fylla drykkjarvatnsílát'));
 const toggle=new Field();toggle.dataset.pick='water';toggle.checked=false;nodes.packageRows.fire('change',toggle);
 nodes.packCsv.fire('click');const csv=await blob.text();assert(!csv.includes('Fylla drykkjarvatnsílát'));assert(csv.includes('Venjulegt fóður'));
 nodes.savePlan.fire('click');const doc=await blob.text();eq(JSON.parse(doc).selection.water,'fill');
 enter('waterStock',0);
 nodes.loadPlan.files=[{size:doc.length,text:async()=>doc}];await nodes.loadPlan.fire('change');eq(evaluate('Number(state.waterStock)'),24);
 eq(evaluate('omitted.has("water")'),true);
 const bad=JSON.parse(doc);bad.plan.waterStock=-10;assert.throws(()=>evaluate('readPlan('+JSON.stringify(bad)+')'));
 eq(evaluate('Number(state.waterStock)'),24);
 const home=new Field();home.dataset.home='family';nodes.profiles.fire('click',home);eq(nodes.savePlan.disabled,true);
 console.log('Household presets, seven-day kit, pets, food inventory, water choice, CSV and JSON round trip passed.');
})().catch(e=>{console.error(e);process.exitCode=1;});