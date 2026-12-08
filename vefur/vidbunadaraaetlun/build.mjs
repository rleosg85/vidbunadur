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
  const hazards=JSON.parse(source('ahaettur.json'));
  const esc=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const groups=new Map(catalog.groups.map(g=>[g.id,g.title]));
  const card=h=>{
    if(!catalog.sources[h.source]||h.groups.some(g=>!groups.has(g))||!/^[-a-z0-9]+$/.test(h.id))throw Error('Ógild sviðsmynd: '+h.id);
    const [label,url]=catalog.sources[h.source];
    return '<article class="haz-card"><label class="haz-select"><input type="checkbox" data-hazard="'+esc(h.id)+'"> Í minni áætlun · '+esc(h.title)+'</label><details class="haz-details"><summary>'+esc(h.title)+'</summary><p>'+esc(h.action)+'</p><p><strong>Æfing.</strong> '+esc(h.test)+'</p><p>'+h.groups.map(id=>'<a href="#listi-'+id+'">'+esc(groups.get(id))+'</a>').join(' · ')+'</p><a href="'+esc(url)+'">'+esc(label)+'</a></details></article>';
  };
  const safety=source('husvernd.html').replace('HAZARDCARDS',hazards.map(card).join(''));
  const slots={ALMANNAVARNIR:source('almannavarnir.html'),HUSVERND:safety,WINTERGUIDE:source('vetrarrof.html'),'/*STYLES*/':source('guide.css'),'GUIDEDATA':JSON.stringify(catalog).replace(/</g,'\\u003c'),'CALCB64':Buffer.from(calculator).toString('base64'),'/*MODEL*/':source('model.js'),'/*UI*/':source('ui.js')};
  return source('page.html').replace(/\/\*STYLES\*\/|ALMANNAVARNIR|WINTERGUIDE|HUSVERND|GUIDEDATA|CALCB64|\/\*MODEL\*\/|\/\*UI\*\//g,token=>slots[token]);
}
export function buildOfficialResources(){
  const css=readFileSync(here('guide.css'),'utf8');
  const section=readFileSync(here('almannavarnir.html'),'utf8').replace('<h2 id="vvTitle">Verum viðbúin</h2>','<h1 id="vvTitle">Verum viðbúin</h1>');
  return '<!doctype html><html lang="is"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Almannavarnir á Íslandi · Leiðarvísir Viðbúnaðar.is</title><meta name="description" content="Hlutverk heimila og viðbragðsaðila, rýming, fjöldahjálp og tilkynningar. Bæklingar og táknmál frá Almannavörnum."><style>'+css+'</style></head><body><a class="skip" href="#almannavarnir">Fara í efnið</a><header><div class="wrap mast"><a class="brand" href="/">Viðbúnaður<span>.is</span></a><nav aria-label="Leiðarkerfi"><a href="/">Heimilisáætlun</a><a href="https://verumvidbuin.is/">Verum viðbúin hjá Almannavörnum</a></nav></div></header><main>'+section+'</main></body></html>';
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  writeFileSync(process.argv[2]||here('./index.html'),buildGuide());
}
