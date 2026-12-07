import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {buildGuide} from './build.mjs';
const file=name=>fs.readFileSync(new URL(name,import.meta.url),'utf8');
const data=JSON.parse(file('data.json')),groups=data.groups;
const model=vm.runInNewContext(file('model.js')+'\n;({energy,plan,defaultState,priority,horizons});');
assert.equal(groups.length,12);assert.equal(groups.flatMap(g=>g.items).length,60);
const basic=model.defaultState();let previous=new Set();
for(const days of model.horizons){
 const items=model.plan(groups,{...basic,days}).flatMap(g=>g.rows),now=new Set(items.map(x=>x.id));
 assert([...previous].every(id=>now.has(id)));assert.equal(now.size,items.length);previous=now;
}
assert.equal(previous.size,60);
const basicIds=model.plan(groups,basic).flatMap(g=>g.rows).map(x=>x.id);
assert(!basicIds.includes('vatn-04'));
const well=model.plan(groups,{...basic,flags:['well']}).flatMap(g=>g.rows);
assert.equal(well.find(x=>x.id==='vatn-04').p,1);
let state={...basic,days:365};const sched=model.plan(groups,state);
for(const group of sched){
 for(let i=1;i<group.rows.length;i++)assert(group.rows[i].p>=group.rows[i-1].p);
 }
const complete=Object.fromEntries([...previous].map(id=>[id,true]));
assert(model.plan(groups,{...state,done:complete}).every(g=>!g.next));
const e=model.energy({use:'1,2',usable:'2,4',rate:'0,75',hours:4,fuel:12,recovery:'0,9'});
assert.equal(e.runtime,48);assert.equal(e.daily,3);assert.equal(e.days,4);assert(Math.abs(e.balance+0.3)<1e-8);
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
console.log('12 lists, 60 tasks, six cumulative horizons, conditional priorities, energy calculations, offline calculator, and UI targets passed.');

