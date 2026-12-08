import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
const read=f=>fs.readFileSync(new URL(f,import.meta.url),'utf8');
const server=read('statistics.js')+'\n'+read('audience.js');
const {wrap,report,geo}=vm.runInNewContext(server+'\n;({wrap:withSiteStatistics,report:vidAudienceData,geo:vidAudienceGeo})',{Request,Response,URL,TextDecoder,Uint8Array});
const db=new DatabaseSync(':memory:');db.exec(read('statistics.sql'));db.exec(read('audience.sql'));
const DB={prepare(sql){return {bind(...args){return {all(){return {results:db.prepare(sql).all(...args)};}};}};},batch(stmt){db.exec('BEGIN');try{const results=stmt.map(s=>s.all());db.exec('COMMIT');return results;}catch(e){db.exec('ROLLBACK');throw e;}}};
const url='https://xn--vibnaur-xzad1h.is', worker=wrap({fetch:()=>new Response('ok')},''), env={DB,VID_STATS_OWNER_EMAIL:'owner@test.invalid'};
const ident={'oai-authenticated-user-id':'test','oai-authenticated-user-email':env.VID_STATS_OWNER_EMAIL};
async function send(payload,cf={},headers={}){const req=new Request(url+'/maelingar/umfang',{method:'POST',headers:{Origin:url,'Content-Type':'application/json',...headers},body:JSON.stringify(payload)});Object.defineProperty(req,'cf',{value:cf});return worker.fetch(req,env,{});}
const visit={type:'view',page:'w_home',b:45,visit:true,source:'google',open:true}, cf={country:'IS',city:'Akureyri'};
for(const d of [{...visit,ip:'x'},{...visit,b:-1},{...visit,page:'/a'},{...visit,source:'__proto__'},{type:'time',page:'s_home',times:[['app_private',10]]},{type:'time',page:'w_home',times:[['water',130]]}])assert.equal((await send(d)).status,400);
assert.equal((await send(visit,cf,{Origin:'https://other.invalid'})).status,403);
assert.equal((await send(visit,cf,{'Sec-GPC':'1'})).status,204);
assert.equal(db.prepare('select count(*) n from vid_audience_daily').get().n,0);
const today=new Date().toISOString().slice(0,10), yesterday=new Date(Date.now()-86400000).toISOString().slice(0,10);
async function html(){return (await worker.fetch(new Request(url+'/tolfraedi',{headers:ident}),env,{})).text();}
for(let i=0;i<4;i++)assert.equal((await send(visit,cf)).status,204);
assert.ok(!(await html()).includes('Akureyri'));await send(visit,cf);assert.ok((await html()).includes('Akureyri'));
assert.equal(geo({cf:{country:'IS',regionCode:'4'},headers:new Headers()}).region,4);
await send({...visit,b:46},{country:'PL',city:'Warszawa'});await send({...visit,b:65535},{});await send({...visit,b:46,visit:false,source:'none'});
await send({type:'time',page:'w_home',times:[['heat',10],['water',5],['',12]]});
db.prepare("INSERT INTO vid_audience_daily VALUES(?,?,?,?)").run(yesterday,'bits','1',2**15);
assert.equal((await send({type:'area',region:6,town:'Reykjavík'})).status,400);
assert.equal((await send({type:'area',region:6,town:'Akureyri'})).status,204);
assert.equal((await send({type:'area',region:1,town:''})).status,204);
const d=await report(DB,yesterday,today);assert.equal(d.groups.get('survey_region').get('6'),1);assert.equal(d.groups.get('survey_town').get('Akureyri'),1);assert.equal(d.estimate,3);assert.equal(d.groups.get('visits').get('all'),7);
assert.equal(d.groups.get('source').get('google'),7);assert.equal(d.groups.get('country').get('ZZ'),1);
assert.equal(d.groups.get('region').get('6'),5);assert.equal(d.groups.get('seconds').get('w_home'),27);
assert.equal(d.groups.get('section').get('water'),5);
const h=await html();for(const part of ['Virkur tími','Mest skoðuðu síður','Hitaáætlun','Google','Akureyri','Óþekkt land'])assert.ok(h.includes(part),part);
assert.ok(!h.includes('Warszawa'));assert.equal((await worker.fetch(new Request(url+'/tolfraedi'),env,{})).status,401);
console.log('Audience estimates, cross-day deduplication, consent signals, strict validation, geography, city threshold, source, engagement and owner dashboard passed.');

