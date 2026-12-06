import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import assert from 'node:assert/strict';
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'vid-reiknivel-'));
try{
 const runner=path.join(dir,'install.mjs'), worker=path.join(dir,'worker.mjs');
 fs.copyFileSync(new URL('./install.mjs',import.meta.url),runner);
 fs.copyFileSync(new URL('./routes.mjs',import.meta.url),path.join(dir,'routes.mjs'));
 fs.writeFileSync(path.join(dir,'index.html'),'<button id="choosePack">Pakki</button>');
 globalThis.HTMLRewriter=class {
   selectors=new Map();on(s,h){this.selectors.set(s,h);return this;}
   transform(r){const selectors=this.selectors;return new Response(new ReadableStream({async start(c){let s=await r.text();let atEnd;selectors.get('body').element({onEndTag(cb){atEnd=cb;}});
    if(s.includes('<main>'))selectors.get('main').element({append(t){s=s.replace('</main>',t+'</main>');}});
    atEnd({before(t){s=s.replace('</body>',t+'</body>');}});c.enqueue(new TextEncoder().encode(s));c.close();}}),r);}
 };
 for(const [i,exportLine] of ['export default old;','export {old as default};'].entries()){
   fs.writeFileSync(worker,`const old={scheduled:()=>42,async fetch(r){let p=new URL(r.url).pathname;if(p==='/redirect')return Response.redirect('https://example.org',308);if(p==='/file')return new Response('pdf');return new Response(p==='/'?'<body><main>Original</main></body>':'<body>Gátlisti</body>',{headers:{'content-type':'text/html','etag':'old'}});}}; `+exportLine);
   execFileSync(process.execPath,[runner,worker]);const w=(await import(pathToFileURL(worker).href+'?v='+i)).default;
   const req=p=>new Request('https://xn--vibnaur-xzad1h.is'+p);
   for(const p of ['/','/gatlistar/3-dagar']){const r=await w.fetch(req(p),{},{});const html=await r.text();assert.equal((html.match(/Hvað þarf mitt heimili/g)||[]).length,1);assert(!r.headers.has('etag'));assert(html.includes('/reiknivel?pakki=7'));}
   const normal=await w.fetch(req('/annad'),{},{});assert.equal(await normal.text(),'<body>Gátlisti</body>');assert.equal(normal.headers.get('etag'),'old');
   assert.equal(await (await w.fetch(req('/file'),{},{})).text(),'pdf');assert.equal((await w.fetch(req('/redirect'),{},{})).status,308);
   const head=await w.fetch(new Request('https://xn--vibnaur-xzad1h.is/reiknivel/',{method:'HEAD'}),{},{});assert.equal(await head.text(),'');
   const alias=await w.fetch(new Request('https://vidbunadur.is/reiknivel?pakki=7'),{},{});assert.equal(alias.status,308);assert(alias.headers.get('Location').endsWith('/reiknivel?pakki=7'));assert.equal(w.scheduled(),42);
 }
 console.log('Worker route, home and checklist navigation, redirects, other content and handlers passed on fixtures.');
}finally{fs.rmSync(dir,{recursive:true,force:true});}
