import { readFileSync, writeFileSync, renameSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { buildGuide, buildOfficialResources } from '../vidbunadaraaetlun/build.mjs';

// Run against the built Worker entry in a checked-out copy of the existing Site.
const target=process.argv[2];
if(!target)throw Error('Tilgreindu byggða Worker-skrá, t.d. dist/server/index.js.');
const path=resolve(target);
const mark='/* VIDBUNADUR_REIKNIVEL_V1 */';
const body=readFileSync(path,'utf8').split(mark)[0].trimEnd();
const html=readFileSync(new URL('./index.html',import.meta.url),'utf8');
const hash=createHash('sha256').update(body).digest('hex').slice(0,10);
const previous='vidOriginal'+hash;
const exports=[...body.matchAll(/\bexport\s+default\s+|\bexport\s*\{[^}]*\bas\s+default\b[^}]*\}/g)];
if(exports.length!==1)throw Error('Sjálfvirk tenging þarfnast eins auðþekkjanlegs default exports. Upprunaskrá varðveitt.');
let original;
const match=exports[0];
if(match[0].includes('{')){
  const named=match[0].match(/\b([A-Za-z_$][\w$]*)\s+as\s+default\b/);
  const others=match[0].slice(match[0].indexOf('{')+1,-1).split(',').map(s=>s.trim()).filter(s=>s&&s!==named[0]);
  original=body.replace(match[0],()=>others.length?'export { '+others.join(', ')+' }':'')+'\nconst '+previous+' = '+named[1]+';';
}else{
  original=body.slice(0,match.index)+'const '+previous+' = '+body.slice(match.index+match[0].length);
}
const wrapper=readFileSync(new URL('./legacy-priority.js',import.meta.url),'utf8')+'\n'+readFileSync(new URL('./routes.mjs',import.meta.url),'utf8');
const bundle=names=>names.map(name=>readFileSync(new URL(name,import.meta.url),'utf8')).join('\n');
const statistics=bundle(['./statistics.js','./audience.js']);
const client=bundle(['./statistics-client.js','./audience-client.js']);
const guide=buildGuide(html);
const appPath=process.argv[3]||new URL('../../app/dist/standalone.html',import.meta.url);
const homeApp=readFileSync(appPath,'utf8');
if(!homeApp.includes('id="src-app"'))throw Error('Byggðu heimiliskerfið með app/scripts/build.py áður en vefurinn er tengdur.');
const pages=[html,guide,homeApp,buildOfficialResources()].map(page=>'vidStatMarkup('+JSON.stringify(page)+')');
const entryHtml=readFileSync(new URL('./mottaka.html',import.meta.url),'utf8');
const merged=original+'\n'+mark+'\n'+statistics+'\n'+wrapper+'\nexport default withSiteStatistics(vidWithCalculator('+previous+', '+pages.join(', ')+'), '+JSON.stringify(client)+', '+JSON.stringify(entryHtml)+');\n';
if(readFileSync(path,'utf8').includes(mark))throw Error('Reiknivélin er þegar tengd. Byggðu upprunalega Worker aftur áður en viðbótin er uppfærð.');
const temporary=path+'.reiknivel-check.mjs';
writeFileSync(temporary,merged);
try{
 const module=await import(pathToFileURL(temporary).href);
 if(typeof module.default?.fetch!=='function')throw Error('Worker hefur ekkert fetch fall.');
 const check=await module.default.fetch(new Request('https://xn--vibnaur-xzad1h.is/reiknivel'),{},{}); 
 if(check.status!==200||!(await check.text()).includes('id="choosePack"'))throw Error('Prófun reiknivélar mistókst.');
 renameSync(temporary,path);
}finally{const {rmSync}=await import('node:fs');rmSync(temporary,{force:true});}
