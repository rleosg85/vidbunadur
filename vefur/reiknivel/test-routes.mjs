import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import assert from 'node:assert/strict';
import vm from 'node:vm';
const rank=vm.runInNewContext(fs.readFileSync(new URL('./legacy-priority.js',import.meta.url),'utf8')+'\n;rankExistingChecklist');
for(const [slug,late,first] of [['3-dagar','X06-thekjuefni','V01-1-01'],['billinn','X08-brusar','V08-1-03'],['taskan','X08-barnataska','X04-hofudljos'],['yfirferd','y-taska','y-vatn']]){
 const row=id=>'<label class="checkrow"><input type="checkbox" data-item="'+id+'"><span><strong>Efni</strong></span></label>';
 const before='<section id="hluti-1"><h2>Heiti</h2>'+row(late)+row('unknown')+row(first)+'</section>';
 const after=rank(before,'/gatlistar/'+slug);
 assert(after.indexOf(first)<after.indexOf(late));assert(after.indexOf(late)<after.indexOf('unknown'));assert.equal((after.match(/vid-priority/g)||[]).length,2);assert.equal((after.match(/type="checkbox"/g)||[]).length,3);
}
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'vid-reiknivel-'));
try{
 const component=path.join(dir,'reiknivel');
 fs.mkdirSync(component);
 fs.cpSync(new URL('../vidbunadaraaetlun',import.meta.url),path.join(dir,'vidbunadaraaetlun'),{recursive:true});
 const runner=path.join(component,'install.mjs'), worker=path.join(dir,'worker.mjs');
 fs.copyFileSync(new URL('./install.mjs',import.meta.url),runner);
 for(const name of ['mottaka.html','statistics.js','statistics-client.js','audience.js','audience-client.js'])fs.copyFileSync(new URL('./'+name,import.meta.url),path.join(component,name));
 fs.copyFileSync(new URL('./routes.mjs',import.meta.url),path.join(component,'routes.mjs'));
 fs.copyFileSync(new URL('./legacy-priority.js',import.meta.url),path.join(component,'legacy-priority.js'));
 fs.writeFileSync(path.join(component,'index.html'),'<button id="choosePack">Pakki</button>');
 globalThis.HTMLRewriter=class {
   selectors=new Map();on(s,h){this.selectors.set(s,h);return this;}
   transform(r){const selectors=this.selectors;return new Response(new ReadableStream({async start(c){let s=await r.text();let atEnd;selectors.get('body').element({onEndTag(cb){atEnd=cb;}});
    if(s.includes('<main>'))selectors.get('main').element({append(t){s=s.replace('</main>',t+'</main>');}});
    atEnd({before(t){s=s.replace('</body>',t+'</body>');}});c.enqueue(new TextEncoder().encode(s));c.close();}}),r);}
 };
 for(const [i,exportLine] of ['export default old;','export {old as default};'].entries()){
   fs.writeFileSync(worker,`const old={scheduled:()=>42,async fetch(r){let p=new URL(r.url).pathname;if(p==='/redirect')return Response.redirect('https://example.org',308);if(p==='/file')return new Response('pdf');return new Response(p==='/'?'<body><main>Original</main></body>':'<body>Gátlisti</body>',{headers:{'content-type':'text/html','etag':'old'}});}}; `+exportLine);
   const appFile=path.join(dir,'app.html');fs.writeFileSync(appFile,'<script id="src-app"></script>');
   execFileSync(process.execPath,[runner,worker,appFile]);const w=(await import(pathToFileURL(worker).href+'?v='+i)).default;
   for(const host of ['verumviðbuin.is','verumviðbúin.is']){
     for(const path of ['/','/tolfraedi','/maelingar/teljari.js']){
       const dest='https://'+host+path;
       const res=await w.fetch(new Request(dest),{},{});assert.equal(res.status,200);
       const body=await res.text();assert(body.includes('rekur þessa sjálfstæðu síðu'));
       assert.deepEqual([...body.matchAll(/href="([^"]+)"/g)].map(m=>m[1]),['https://verumvidbuin.is/','https://xn--vibnaur-xzad1h.is/almannavarnir']);
       assert(!/<script|<form|http-equiv/i.test(body));assert.equal(res.headers.get('Referrer-Policy'),'no-referrer');
       assert.equal(await (await w.fetch(new Request(dest,{method:'HEAD'}),{},{})).text(),'');
       assert.equal((await w.fetch(new Request(dest,{method:'POST'}),{},{})).status,405);
     }
   }
   const req=p=>new Request('https://xn--vibnaur-xzad1h.is'+p);
   for(const p of ['/','/forsida','/vidbunadaraaetlun','/kerfi/aaetlanir']){const r=await w.fetch(req(p),{},{});const html=await r.text();assert.equal(r.status,200);assert(html.includes('id="guide-data"'));assert(html.includes('/reiknivel?pakki=7'));assert(html.includes('/eldri-forsida'));}
   assert((await (await w.fetch(req('/kerfi/heimili'),{},{})).text()).includes('id="src-app"'));
   const official=await w.fetch(req('/almannavarnir'),{},{});
   assert.equal(official.status,200);const officialText=await official.text();
   assert(officialText.includes('<h1 id="vvTitle">'));assert(!officialText.includes('id="guide-model"'));
   const officialHead=await w.fetch(new Request('https://xn--vibnaur-xzad1h.is/almannavarnir/',{method:'HEAD'}),{},{});
   assert.equal(officialHead.status,200);assert.equal(await officialHead.text(),'');
   const oldHome=await w.fetch(req('/eldri-forsida'),{},{});assert.equal(await oldHome.text(),'<body>Gátlisti</body>');
   const shortList=await w.fetch(req('/gatlistar/3-dagar'),{},{});const listHtml=await shortList.text();assert(listHtml.includes('/vidbunadaraaetlun'));assert(listHtml.includes('/reiknivel?pakki=7'));assert(!shortList.headers.has('etag'));
   const normal=await w.fetch(req('/annad'),{},{});assert.equal(await normal.text(),'<body>Gátlisti</body>');assert.equal(normal.headers.get('etag'),'old');
   assert.equal(await (await w.fetch(req('/file'),{},{})).text(),'pdf');assert.equal((await w.fetch(req('/redirect'),{},{})).status,308);
   const head=await w.fetch(new Request('https://xn--vibnaur-xzad1h.is/reiknivel/',{method:'HEAD'}),{},{});assert.equal(await head.text(),'');
   const alias=await w.fetch(new Request('https://vidbunadur.is/reiknivel?pakki=7'),{},{});assert.equal(alias.status,308);assert(alias.headers.get('Location').endsWith('/reiknivel?pakki=7'));assert.equal(w.scheduled(),42);
 }
 console.log('Worker route, home and checklist navigation, redirects, other content and handlers passed on fixtures.');
}finally{fs.rmSync(dir,{recursive:true,force:true});}
