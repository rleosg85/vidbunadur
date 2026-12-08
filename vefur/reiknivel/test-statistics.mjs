import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {DatabaseSync} from 'node:sqlite';
const source = name => readFileSync(new URL(name, import.meta.url),'utf8');
const server = source('statistics.js')+'\n'+source('audience.js');
const client = source('statistics-client.js');
const wrap = vm.runInNewContext(server+'\nwithSiteStatistics',{Request,Response,URL,TextDecoder,Uint8Array});
const sqlite = new DatabaseSync(':memory:');
sqlite.exec(source('statistics.sql'));
sqlite.exec(source('audience.sql'));
const DB = {batch(statements){return statements.map(s=>s.all());},prepare(sql){return {bind(...args){return {run(){return sqlite.prepare(sql).run(...args);},all(){return {results:sqlite.prepare(sql).all(...args)};}};}};}};
const host='https://xn--vibnaur-xzad1h.is', owner='owner@example.test';
const env={DB, VID_STATS_OWNER_EMAIL:owner};
const service=wrap({fetch:()=>new Response('existing')},client);
const req=(path,init={},config=env)=>service.fetch(new Request(host+path,init),config,{});
const collect=(body,headers={})=>req('/maelingar/telja',{method:'POST',headers:{Origin:host,'Content-Type':'application/json',...headers},body});
const post=key=>collect(JSON.stringify({event:key}));
const id={'oai-authenticated-user-id':'test','oai-authenticated-user-email':owner};
for(const val of ['null','{}','bad','{"event":"w_home","other":"test"}','{"event":"__proto__"}','{"event":"constructor"}','{"event":"w_home","email":"x"}','x'.repeat(1024)]) assert.equal((await collect(val)).status,400);
assert.equal((await collect('{"event":"w_home"}',{Origin:'https://example.test'})).status,403);
assert.equal((await collect('{"event":"w_home"}',{'Content-Type':'text/plain'})).status,415);
for(const h of [{DNT:'1'},{'Sec-GPC':'1'}])assert.equal((await collect('{"event":"w_home"}',h)).status,204);
assert.equal(sqlite.prepare('select count(*) as n from vid_stat_daily').get().n,0);
assert.equal((await req('/tolfraedi')).status,401);
assert.equal((await req('/tolfraedi?skra=csv',{headers:{...id,'oai-authenticated-user-email':'other@example.test'}})).status,403);
assert.equal((await req('/tolfraedi',{headers:id},{DB})).status,403);
assert.equal((await req('/tolfraedi',{headers:id},{VID_STATS_OWNER_EMAIL:owner})).status,503);
assert.match(await (await req('/tolfraedi',{headers:id})).text(),/Engar mælingar/);
await Promise.all(Array.from({length:7},()=>post('w_home')));
await post('s_setup_start');await post('s_home');
assert.equal(sqlite.prepare('select total from vid_stat_daily where event=?').get('w_home').total,7);
assert.deepEqual(sqlite.prepare('pragma table_info(vid_stat_daily)').all().map(r=>r.name),['day','event','total']);
const old=new Date(Date.now()-8*86400000).toISOString().slice(0,10);
sqlite.prepare('insert into vid_stat_daily values(?,?,?)').run(old,'w_car',3);
for(const days of [7,30,90]){
 const r=await req('/tolfraedi?dagar='+days+'&skra=csv',{headers:id});
 assert.equal(r.status,200);assert.match(r.headers.get('Cache-Control'),/no-store/);
 const csv=await r.text();assert.match(csv,/kerfi,s_setup_start,1/);assert.match(csv,/vefur,w_home,7/);
 assert.equal(csv.includes(old),days>7);
}
assert.match(await (await req('/maelingar')).text(),/Slökkva|slökkt/);
assert.equal(await (await req('/maelingar',{method:'HEAD'})).text(),'');
assert.equal(await (await req('/else')).text(),'existing');
function browser(path,options={}){
 const out=[],handlers={}, prefs=new Map(), button={},status={};
 if(options.optout)prefs.set('vid-statistics-disabled','1');
 const document={currentScript:{remove(){}},visibilityState:options.visibility||'visible',getElementById:k=>k==='vid-pref'?button:status,addEventListener:(k,cb)=>{handlers[k]=cb;}};
 const sandbox={document,navigator:{onLine:options.online!==false,globalPrivacyControl:!!options.gpc,doNotTrack:options.dnt},location:new URL(path,host),
 localStorage:{getItem:k=>prefs.get(k),setItem:(k,v)=>prefs.set(k,v),removeItem:k=>prefs.delete(k)},URL,
 fetch:(url,o)=>{assert.equal(url,'/maelingar/telja');assert.equal(o.credentials,'omit');assert.equal(o.referrerPolicy,'no-referrer');const data=JSON.parse(o.body);assert.deepEqual(Object.keys(data),['event']);out.push(data.event);return Promise.resolve();}};
 vm.runInNewContext(client,sandbox);
 function click(attributes){const el={tagName:'BUTTON',getAttribute:n=>attributes[n],...attributes};handlers.click?.({isTrusted:true,target:{closest:()=>el}});}
 return {out,handlers,document,click,button,status,prefs};
}
for(const options of [{optout:true},{dnt:'1'},{gpc:true},{online:false}])assert.equal(browser('/reiknivel',options).out.length,0);
assert.equal(browser('file:///tmp/home.html').out.length,0);
assert.equal(browser('/unknown').out.length,0);
const hidden=browser('/',{visibility:'hidden'});assert.deepEqual(hidden.out,[]);hidden.document.visibilityState='visible';hidden.handlers.visibilitychange();assert.deepEqual(hidden.out,['w_home']);
const calc=browser('/reiknivel?pakki=private');calc.click({id:'choosePack'});calc.click({id:'choosePack'});calc.click({id:'anything'});assert.deepEqual(calc.out,['w_calc','w_pack']);
const app=browser('/kerfi/heimili#private');for(const act of ['sustart','sudone','suset'])app.click({'data-act':act});assert.deepEqual(app.out,['s_home','s_setup_start','s_setup_finish']);
const docs=browser('/almannavarnir');docs.click({tagName:'A',href:'https://verumvidbuin.is/example.pdf#private'});assert.deepEqual(docs.out,['w_official','w_pdf']);
const topics=browser('/');for(const href of ['/#hitaaaetlun','/#vatnsgaedi','/#loftgaedi','/#private_person','/kerfi/heimili'])topics.click({tagName:'A',href});assert.deepEqual(topics.out,['w_home','w_heat','w_water','w_air','w_open_system']);
const prefs=browser('/maelingar');prefs.button.onclick();assert.ok(prefs.prefs.size);prefs.button.onclick();assert.equal(prefs.prefs.size,0);assert.deepEqual(prefs.out,[]);
console.log('Statistics passed: aggregate SQLite, access control, report windows/CSV, opt-out, offline, browser signals and instrumented actions.');

