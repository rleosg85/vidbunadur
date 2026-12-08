const vidSources={direct:'Beint eða tilvísun vantar',internal:'Innan Viðbúnaðar.is',google:'Google',bing:'Bing',duckduckgo:'DuckDuckGo',facebook:'Facebook',instagram:'Instagram',linkedin:'LinkedIn',youtube:'YouTube',email:'Tölvupóstur / fréttabréf',qr:'QR-kóði',campaign:'Önnur merkt herferð',ruv:'RÚV',mbl:'mbl.is',visir:'Vísir',alm:'Almannavarnir',island:'Ísland.is',chatgpt:'ChatGPT',other_is:'Aðrir íslenskir vefir',other:'Aðrir vefir'};
const vidSections={heat:'Hitaáætlun',water:'Vatnsgæði',air:'Loftgæði',hazards:'Áhættur á Íslandi',energy:'Varaafl og orka',winter:'Vetrarrof',official:'Gögn Almannavarna',plan:'Áætlun heimilisins',outage:'Þegar kerfi rofna',framework:'Tengd kerfi',tools:'Gögn og verkfæri',app_heim:'Yfirlit heimilis',app_gat:'Gátlistar',app_bok:'Handbók',app_til:'Birgðir',app_listinn:'Listinn',app_yfirlit:'Yfirlit',app_rof:'Rof',app_netid:'Samstarf',app_vetur:'Vetur',app_meira:'Fleira',app_byrja:'Uppsetning'};
const vidRegions=['Óþekktur landshluti','Höfuðborgarsvæðið','Suðurnes','Vesturland','Vestfirðir','Norðurland vestra','Norðurland eystra','Austurland','Suðurland'];
const vidPlaceGroups=[
  [],
  ['Reykjavík','Kópavogur','Hafnarfjörður','Garðabær','Mosfellsbær','Seltjarnarnes'],
  ['Reykjanesbær','Keflavík','Njarðvík','Grindavík','Sandgerði','Garður','Vogar'],
  ['Akranes','Borgarnes','Stykkishólmur','Grundarfjörður','Ólafsvík'],
  ['Ísafjörður','Bolungarvík','Patreksfjörður','Hólmavík'],
  ['Sauðárkrókur','Blönduós','Hvammstangi','Skagaströnd'],
  ['Akureyri','Húsavík','Dalvík','Siglufjörður','Ólafsfjörður','Þórshöfn'],
  ['Egilsstaðir','Seyðisfjörður','Neskaupstaður','Eskifjörður','Reyðarfjörður','Vopnafjörður'],
  ['Selfoss','Hveragerði','Þorlákshöfn','Vestmannaeyjar','Hella','Hvolsvöllur','Vík','Höfn']
];
const vidTownRegion={reykjavik:1,kopavogur:1,hafnarfjordur:1,gardabaer:1,mosfellsbaer:1,seltjarnarnes:1,keflavik:2,reykjanesbaer:2,njardvik:2,grindavik:2,akranes:3,borgarnes:3,stykkisholmur:3,isafjordur:4,bolungarvik:4,saudarkrokur:5,blonduos:5,hvammstangi:5,akureyri:6,husavik:6,dalvik:6,siglufjordur:6,egilsstadir:7,seydisfjordur:7,neskaupstadur:7,eskifjordur:7,selfoss:8,hveragerdi:8,vestmannaeyjar:8,hofn:8};
function vidAudienceGeo(req){
  const cf=req.cf||{},cc=String(cf.country||req.headers.get('cf-ipcountry')||'').toUpperCase();
  const country=/^[A-Z]{2}$/.test(cc)&&cc!=='XX'?cc:'ZZ';
  const town=String(cf.city||'').normalize('NFC').trim();
  const city=/^[\p{L}\p{M}][\p{L}\p{M} .’'-]{0,63}$/u.test(town)?town:'';
  const code=String(cf.regionCode||'').replace(/^IS-/,'');
  const folded=city.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ð/g,'d').replace(/þ/g,'th').replace(/æ/g,'ae');
  const region=country==='IS'?(/^[1-8]$/.test(code)?Number(code):(Object.hasOwn(vidTownRegion,folded)?vidTownRegion[folded]:0)):0;
  return {country,region,city};
}
function vidAudiencePayload(d){
  const exact=keys=>Object.keys(d).length===keys.length&&keys.every(k=>Object.hasOwn(d,k));
  if(!d||typeof d!=='object')return false;
  if(d.type==='area')return exact(['type','region','town'])&&Number.isInteger(d.region)&&d.region>=1&&d.region<=8&&(d.town===''||vidPlaceGroups[d.region].includes(d.town));
  if(!vidStatViews.has(d.page))return false;
  if(d.type==='view')return exact(['type','page','b','visit','source','open'])&&Number.isInteger(d.b)&&d.b>=0&&d.b<65536&&typeof d.visit==='boolean'&&typeof d.open==='boolean'&&typeof d.source==='string'&&(d.visit?Object.hasOwn(vidSources,d.source):d.source==='none');
  if(d.type!=='time'||!exact(['type','page','times'])||!Array.isArray(d.times)||!d.times.length||d.times.length>16)return false;
  const seen=new Set();let total=0;
  for(const pair of d.times){if(!Array.isArray(pair)||pair.length!==2)return false;const [s,n]=pair;
    if(typeof s!=='string'||seen.has(s)||!Number.isInteger(n)||n<1||n>120)return false;
    if(s&&(!Object.hasOwn(vidSections,s)||(s.startsWith('app_')?d.page!=='s_home':!['s_guide','w_home'].includes(d.page))))return false;
    seen.add(s);total+=n;
  }return total<=120;
}
async function vidAudienceCollect(req,env,url){
  if(req.method!=='POST')return vidStatResponse(null,405,'text/plain',{Allow:'POST'});
  if(url.protocol!=='https:'||url.hostname!=='xn--vibnaur-xzad1h.is'||req.headers.get('Origin')!==url.origin||(req.headers.has('Sec-Fetch-Site')&&req.headers.get('Sec-Fetch-Site')!=='same-origin'))return vidStatResponse(null,403);
  if(req.headers.get('DNT')==='1'||req.headers.get('Sec-GPC')==='1')return vidStatResponse(null,204);
  if(req.headers.get('Content-Type')?.split(';')[0].trim()!=='application/json')return vidStatResponse(null,415);
  if(!req.body||Number(req.headers.get('Content-Length'))>1200)return vidStatResponse(null,400);
  let data;
  try{const reader=req.body.getReader(),buf=new Uint8Array(1200);let size=0;
    for(;;){const part=await reader.read();if(part.done)break;if(size+part.value.length>buf.length){void reader.cancel().catch(()=>{});return vidStatResponse(null,400);}buf.set(part.value,size);size+=part.value.length;}
    data=JSON.parse(new TextDecoder().decode(buf.subarray(0,size)));
  }catch{return vidStatResponse(null,400);}
  if(!vidAudiencePayload(data))return vidStatResponse(null,400);
  if(!env?.DB)return vidStatResponse(null,503);
  try{
    const day=new Date().toISOString().slice(0,10),batch=[];
    function add(kind,bucket,n=1){
      const merge=kind==='bits'?'amount | excluded.amount':'amount + excluded.amount';
      batch.push(env.DB.prepare('INSERT INTO vid_audience_daily (day,kind,bucket,amount) VALUES(?,?,?,?) ON CONFLICT(day,kind,bucket) DO UPDATE SET amount='+merge).bind(day,kind,String(bucket),n));
    }
    if(data.type==='area'){add('survey_region',data.region);if(data.town)add('survey_town',data.town);}
    else if(data.type==='view'){
      add('bits',Math.floor(data.b/30),2**(data.b%30));
      if(data.open)add('opens',data.page);
      if(data.visit){const geo=vidAudienceGeo(req);
        add('visits','all');add('source',data.source);add('country',geo.country);add('landing',data.page);
        if(geo.country==='IS')add('region',geo.region);
        if(geo.country!=='ZZ'&&geo.city)add('city',geo.country+'|'+geo.city);
      }
    }else{
      add('seconds',data.page,data.times.reduce((n,x)=>n+x[1],0));
      for(const [name,n] of data.times)if(name)add('section',name,n);
    }
    await env.DB.batch(batch);return vidStatResponse(null,204);
  }catch{return vidStatResponse(null,503);}
}
async function vidAudienceData(db,start,end){
  const group=db.prepare("SELECT kind,bucket,SUM(amount) amount FROM vid_audience_daily WHERE day BETWEEN ? AND ? AND kind!='bits' GROUP BY kind,bucket").bind(start,end);
  const union=Array.from({length:30},(_,i)=>'MAX(amount & '+(2**i)+')').join(' | ');
  const bits=db.prepare("SELECT "+union+" AS mask FROM vid_audience_daily WHERE day BETWEEN ? AND ? AND kind='bits' GROUP BY bucket").bind(start,end);
  const [counts,blocks]=await db.batch([group,bits]);const groups=new Map();
  for(const row of counts.results){if(!groups.has(row.kind))groups.set(row.kind,new Map());groups.get(row.kind).set(row.bucket,row.amount);}
  let filled=0;for(const row of blocks.results){let m=row.mask;while(m){m&=m-1;filled++;}}
  return {groups,estimate:filled===65536?null:Math.round(-65536*Math.log1p(-filled/65536))};
}
const vidSafe=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function vidAudienceReport(data,basicViews){
  const rows=k=>[...(data.groups.get(k)||[])].sort((a,b)=>b[1]-a[1]);
  const get=(k,b)=>data.groups.get(k)?.get(b)||0;
  const fmt=n=>new Intl.NumberFormat('is-IS').format(n);
  const time=n=>n>=3600?Math.floor(n/3600)+' klst. '+Math.floor(n%3600/60)+' mín.':n>=60?Math.floor(n/60)+' mín. '+n%60+' sek.':n+' sek.';
  const names=new Intl.DisplayNames(['is'],{type:'region'});
  const country=s=>s==='ZZ'?'Óþekkt land':names.of(s)||s;
  const table=(title,cols,body)=>'<h3>'+title+'</h3>'+(body.length?'<table><thead><tr>'+cols.map(c=>'<th scope="col">'+c+'</th>').join('')+'</tr></thead><tbody>'+body.map(cells=>'<tr>'+cells.map(c=>'<td>'+vidSafe(c)+'</td>').join('')+'</tr>').join('')+'</tbody></table>':'<p>Engin gögn til birtingar á tímabilinu.</p>');
  const pair=(k,map)=>rows(k).map(([s,n])=>[map(s),fmt(n)]);
  const visits=get('visits','all'),opens=rows('opens').reduce((n,x)=>n+x[1],0),seconds=rows('seconds').reduce((n,x)=>n+x[1],0);
  const cityRows=domestic=>rows('city').filter(([s,n])=>s.startsWith('IS|')===domestic&&n>=5).map(([s,n])=>{const [cc,town]=s.split('|');return [domestic?town:town+' · '+country(cc),fmt(n)];});
  const byPage=rows('opens').map(([p,n])=>[vidStatLabels[p],fmt(n),time(get('seconds',p)),time(Math.round(get('seconds',p)/n))]);
  return '<section id="gestir"><h2>Gestir og heimsóknir</h2><div class="cards">'+[
    ['Áætlaðir einstakir vafrar',data.estimate===null?'≥ 65.536':fmt(data.estimate)],['Heimsóknir með samþykki',fmt(visits)],['Flettingar í grunntalningu',fmt(basicViews)],['Síðuflettingar með samþykki',fmt(opens)],['Virkur tími',time(seconds)]].map(([s,n])=>'<div>'+s+'<b>'+n+'</b></div>').join('')+'</div><p>Ítarlegar tölur ná til vafra sem leyfa mælinguna. Hver vafri telur að jafnaði einu sinni á völdu tímabili, líka þótt hann komi aftur. Annað tæki telst sér. Eftir 30 mínútna hlé hefst ný heimsókn. Grunntalningar eru neðar á síðunni.</p>'+
  table('Hvaðan koma heimsóknirnar?',['Tilvísun eða merktur tengill','Heimsóknir'],pair('source',s=>vidSources[s]))+
  table('Lönd',['Land samkvæmt netupplýsingum','Heimsóknir'],pair('country',country))+
  table('Ísland eftir landshlutum',['Landshluti','Heimsóknir'],pair('region',s=>vidRegions[Number(s)]))+
  '<p>Staðsetning er nálgun út frá tengingu. Farsímakerfi og VPN geta vísað á annan stað. Óþekkt land eða landshluti merkir að staðsetningargögn vantaði. Byggðarlag birtist þegar minnst fimm heimsóknir mælast þar á völdu tímabili.</p>'+
  table('Byggðarlög á Íslandi',['Byggðarlag','Heimsóknir'],cityRows(true))+table('Borgir og bæir erlendis',['Staður og land','Heimsóknir'],cityRows(false))+
  table('Landshlutar sem gestir tilgreina sjálfir',['Landshluti','Fjöldi svara'],pair('survey_region',s=>vidRegions[Number(s)]))+
  table('Byggðarlög sem gestir tilgreina sjálfir',['Byggðarlag','Fjöldi svara'],rows('survey_town').filter(([,n])=>n>=5).map(([s,n])=>[s,fmt(n)]))+
  '<p>Svæðissvar er valfrjálst og talið sérstaklega. Byggðarlag birtist frá fimm svörum. Svörin gefa vísbendingu um dreifingu þeirra sem svöruðu.</p>'+
  table('Hvar hefst heimsóknin?',['Fyrsta mælda síða','Heimsóknir'],pair('landing',s=>vidStatLabels[s]))+
  table('Mest skoðuðu síður',['Síða','Flettingar','Virkur tími alls','Meðaltal á flettingu'],byPage)+
  table('Síður eftir virkum tíma',['Síða','Virkur tími'],rows('seconds').map(([s,n])=>[vidStatLabels[s],time(n)]))+
  table('Kaflar og skjáir eftir virkum tíma',['Kafli eða skjár','Virkur tími'],rows('section').map(([s,n])=>[vidSections[s],time(n)]))+
  '<p>Tíminn telst meðan síðan er sýnileg og vafrinn í forgrunni. Talning stöðvast eftir 90 sekúndur án virkni. Á löngum síðum miðast kaflinn við þann hluta sem er á skjánum. Stuttar heimsóknir og lokaðir vafrar geta skilað ófullum tíma.</p></section>';
}

