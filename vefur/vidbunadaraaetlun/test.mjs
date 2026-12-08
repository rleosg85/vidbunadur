import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {buildGuide} from './build.mjs';
const file=name=>fs.readFileSync(new URL(name,import.meta.url),'utf8');
const data=JSON.parse(file('data.json')),groups=data.groups;
const model=vm.runInNewContext(file('model.js')+'\n;({energy,plan,defaultState,priority,horizons,status,testText,winterWater,chargeDays});');
assert.equal(groups.length,16);assert.equal(groups.flatMap(g=>g.items).length,81);
const basic=model.defaultState();let previous=new Set();
for(const days of model.horizons){
 const items=model.plan(groups,{...basic,days}).flatMap(g=>g.rows),now=new Set(items.map(x=>x.id));
 assert([...previous].every(id=>now.has(id)));assert.equal(now.size,items.length);previous=now;
}
assert.equal(previous.size,81);
const basicIds=model.plan(groups,basic).flatMap(g=>g.rows).map(x=>x.id);
assert(!basicIds.includes('vatn-04'));
const well=model.plan(groups,{...basic,flags:['well']}).flatMap(g=>g.rows);
assert.equal(well.find(x=>x.id==='vatn-04').p,1);
let state={...basic,days:365};const sched=model.plan(groups,state);
for(const group of sched){
 for(let i=1;i<group.rows.length;i++)assert(group.rows[i].p>=group.rows[i-1].p);
 }
const complete=Object.fromEntries([...previous].map(id=>[id,true]));
const stamped=Object.fromEntries([...previous].map(id=>[id,{d:365,t:'2026-12-07'}]));
assert(model.plan(groups,{...state,done:complete,vottun:stamped}).every(g=>!g.next));
// Staðfesting án tímabils (eldri gögn): aðeins atriði sem mæla magn á dag opnast aftur á lengra tímabili.
assert.deepEqual(model.plan(groups,{...state,done:complete}).flatMap(g=>g.rows).filter(x=>x.st!=='ok').map(x=>x.id).sort(),['folk-02','gaedi-04','hiti-07','hiti-09','hrein-01','vatn-01']);
const water=groups.flatMap(g=>g.items).find(x=>x.id==='vatn-01');
assert.equal(model.testText(water,3),water.test);
assert(model.testText(water,14).includes('Fjórir í 14 daga þurfa að lágmarki 168 lítra'));
assert(model.testText(water,90).includes('1.080 lítra'));
const at=(days,vottun)=>model.status(water,{...basic,days,done:{'vatn-01':true},vottun});
assert.equal(at(3,{'vatn-01':{d:3}}),'ok');assert.equal(at(14,{'vatn-01':{d:3}}),'stale');assert.equal(at(14,{}),'stale');
assert.equal(at(14,{'vatn-01':{d:14}}),'ok');assert.equal(at(90,{'vatn-01':{d:14}}),'stale');assert.equal(at(7,{'vatn-01':{d:14}}),'ok');
const e=model.energy({use:'1,2',usable:'2,4',rate:'0,75',hours:4,fuel:12,recovery:'0,9'});
assert.equal(e.runtime,48);assert.equal(e.daily,3);assert.equal(e.days,4);assert(Math.abs(e.balance+0.3)<1e-8);assert(Math.abs(e.empty-8)<1e-8);
assert.equal(model.energy({use:1,usable:2,recovery:1}).empty,Infinity);
for(const invalid of ['',-1,'0','x','Infinity'])assert.equal(model.energy({use:invalid,usable:1}).runtime,null);
assert.equal(model.energy({rate:1,hours:25,fuel:10}).days,null);
assert.equal(model.energy({rate:1,hours:0,fuel:10}).days,null);
assert.equal(model.energy({rate:1,hours:4,fuel:0}).days,0);
const page=buildGuide(),calc=file('../reiknivel/index.html');
const embedded=page.match(/<script id="calc-bytes"[^>]*>([^<]+)<\/script>/)[1];
assert.equal(Buffer.from(embedded,'base64').toString(),calc);
const g=JSON.parse(page.match(/<script id="guide-data"[^>]*>(.*?)<\/script>/s)[1]);assert.deepEqual(g,data);
new vm.Script(file('ui.js'));
const ids=[...page.matchAll(/\sid="([\w-]+)"/g)].map(m=>m[1]);assert.equal(new Set(ids).size,ids.length);
for(const m of file('ui.js').matchAll(/\$\('([\w-]+)'\)/g))assert(ids.includes(m[1]),m[1]);
for (const id of Object.keys(basic.energy))assert(ids.includes(id));
assert(!page.includes('<script src='));assert(!page.includes('/*UI*/'));assert(!page.includes('/*MODEL*/'));
console.log('16 lists, 81 tasks, seven cumulative horizons, conditional priorities, horizon-bound confirmations, energy calculations, offline calculator, and UI targets passed.');


assert.deepEqual({...model.winterWater(basic.winter)},{target:1080,days:14,gap:912});
assert.equal(model.winterWater({...basic.winter,winterStock:''}),null);
assert.equal(model.winterWater({...basic.winter,winterStock:'0'}).days,0);
assert.equal(model.winterWater({...basic.winter,winterPeople:'1.5'}),null);
const input={use:1.2,usable:2.4,recovery:0.9,rate:0.75,hours:4,fuel:12};
assert(Math.abs(model.chargeDays(input,'independent')-8)<1e-8);
assert(Math.abs(model.chargeDays(input,'generator')-5)<1e-8);
assert.equal(model.chargeDays({...input,fuel:0},'generator'),2);
assert.equal(model.chargeDays({...input,fuel:''},'generator'),null);
assert.equal(model.chargeDays(input,'unknown'),null);
assert(page.includes('id="vetrarrof"') && page.includes('48 klukkustundir'));
console.log('Winter stock, access, horizon and constrained charging scenarios passed.');

for(const [source,name] of [[file('ui.js'),'number'],[calc,'fmt']]){
  const declaration=source.split('\n').find(line=>line.includes('const '+name+'='));
  const format=vm.runInNewContext(declaration.trim()+';'+name);
  assert.equal(format(1080),'1.080');
  assert.equal(format(1080.5),'1.080,5');
  assert.equal(format(0.75),'0,75');
}

assert.equal(model.plan(groups,basic)[0].id,'hiti');
assert(model.horizons.includes(210));
assert(model.plan(groups,{...basic,days:210}).flatMap(g=>g.rows).some(x=>x.id==='hiti-09'));
assert(model.plan(groups,{...basic,hazards:['gas']}).flatMap(g=>g.rows).some(x=>x.id==='loft-04'&&x.p===1));
assert(model.plan(groups,{...basic,heatType:'pump'}).flatMap(g=>g.rows).some(x=>x.id==='orka-02'&&x.p===1));
for(const id of ['hitaaaetlun','vatnsgaedi','loftgaedi','ahaettur','kerfisrammi'])assert(page.includes('id="'+id+'"'));
assert.equal((page.match(/type="checkbox" data-hazard=/g)||[]).length,10);

const officialSource=file('almannavarnir.html');
const editions=[...officialSource.matchAll(/class="vv-edition" href="([^"]+)"/g)].map(m=>new URL(m[1]));
assert.equal(editions.length,5);assert(editions.every(u=>u.hostname==='verumvidbuin.is'));assert.equal(editions.filter(u=>u.pathname.endsWith('.pdf')).length,4);
const clips=[...officialSource.matchAll(/href="https:\/\/player\.vimeo\.com\/video\/(\d+)/g)].map(m=>m[1]);
assert.equal(new Set(clips).size,23);assert(page.includes(officialSource.trim()));assert(page.includes('href="#almannavarnir"'));
console.log('Four publisher PDFs, the sign-language edition, 23 distinct films and embedded offline index passed.');
