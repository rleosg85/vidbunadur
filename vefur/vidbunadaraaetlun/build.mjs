import {readFileSync,writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {resolve} from 'node:path';

const here=name=>new URL(name,import.meta.url);
export function buildGuide(calculator=readFileSync(here('../reiknivel/index.html'),'utf8')){
  const source=name=>readFileSync(here(name),'utf8');
  const catalog=JSON.parse(source('data.json'));
  const codes=new Set();
  for(const g of catalog.groups){
    if(!g.sources.every(s=>Object.hasOwn(catalog.sources,s)))throw new Error('Óþekkt heimild: '+g.id);
    for(const item of g.items){
      if(codes.has(item.id)||!item.test||![1,2,3,4].includes(item.p))throw new Error('Ógilt atriði: '+item.id);
      codes.add(item.id);
    }
  }
  const slots={WINTERGUIDE:source('vetrarrof.html'),'/*STYLES*/':source('guide.css'),'GUIDEDATA':JSON.stringify(catalog).replace(/</g,'\\u003c'),'CALCB64':Buffer.from(calculator).toString('base64'),'/*MODEL*/':source('model.js'),'/*UI*/':source('ui.js')};
  return source('page.html').replace(/\/\*STYLES\*\/|WINTERGUIDE|GUIDEDATA|CALCB64|\/\*MODEL\*\/|\/\*UI\*\//g,token=>slots[token]);
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  writeFileSync(process.argv[2]||here('./index.html'),buildGuide());
}
