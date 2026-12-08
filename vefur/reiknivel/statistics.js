const vidStatLabels = {
  w_home:'Forsíða og leiðarvísir', w_calc:'Birgðareiknivél', w_official:'Gögn Almannavarna',
  w_lists:'Yfirlit gátlista', w_3days:'Fyrstu þrír dagarnir', w_bag:'Taskan', w_car:'Bíllinn',
  w_review:'Yfirferð heimilisins', s_guide:'Áætlanir kerfisins', s_home:'Heimiliskerfið',
  w_pack:'Velja birgðapakka', w_food:'Opna matargátlista', w_export:'Sækja CSV',
  w_print:'Velja prentun', w_offline:'Velja ótengda útgáfu', w_pdf:'Opna bækling Almannavarna',
  w_source:'Fara á vef Almannavarna', w_video:'Opna myndband Almannavarna',
  s_setup_start:'Hefja uppsetningu', s_setup_finish:'Velja að ljúka grunnuppsetningu',
  s_list:'Opna gátlista úr uppsetningu', s_book:'Opna eða sækja handbók',
  s_offline:'Velja ótengda útgáfu', s_print:'Velja prentun', s_export:'Sækja CSV',
  s_pdf:'Opna bækling Almannavarna', s_source:'Fara á vef Almannavarna', s_video:'Opna myndband Almannavarna'
};
for (const [key,label] of Object.entries({heat:'hitaáætlun',water:'vatnsgæði',air:'loftgæði',hazards:'áhættur á Íslandi',winter:'vetrarrof',energy:'varaafl og orku'})) {
  for (const prefix of ['w_','s_']) vidStatLabels[prefix + key]='Velja kaflann um '+label;
}
vidStatLabels.w_open_system='Fylgja tengli úr leiðarvísi í kerfið';
const vidStatViews = new Set(['w_home','w_calc','w_official','w_lists','w_3days','w_bag','w_car','w_review','s_guide','s_home']);
const vidStatScript = '<script defer src="/maelingar/teljari.js?v=3"></script>';
const vidStatFooter = '<aside aria-label="Um mælingar" style="margin:1rem auto;padding:.5rem 1rem;max-width:70rem;font:normal .875rem system-ui"><a href="/maelingar">Um notkunarmælingar</a></aside>';
function vidStatMarkup(html) {
  const pos = html.toLowerCase().lastIndexOf('</body>');
  return pos === -1 ? html + vidStatFooter + vidStatScript : html.slice(0,pos) + vidStatFooter + vidStatScript + html.slice(pos);
}
const vidStatCss = 'html{color-scheme:light;font:16px/1.55 system-ui;color:#142e27;background:#f5f6f1}*{box-sizing:border-box}body{margin:0}header{background:#17392e;color:white;padding:1rem max(1rem,calc((100% - 66rem)/2))}header a{color:white;font-weight:700}main{max-width:68rem;margin:2rem auto;padding:0 1rem 4rem}h1{font-size:clamp(2rem,5vw,3.6rem);line-height:1.05;letter-spacing:-.035em}h2{line-height:1.2;margin-top:2rem}p{max-width:72ch}a{color:#07593e;text-underline-offset:3px}nav,.cards{display:flex;flex-wrap:wrap;gap:.6rem}nav a,button{color:#124934;background:white;padding:.55rem .9rem;border:1px solid #91aa99;border-radius:.45rem;font:inherit}nav a[aria-current]{background:#154633;color:white}.cards>div{background:white;border:1px solid #ccd7cd;border-radius:.65rem;padding:.8rem 1.2rem;flex:1 1 11rem}.cards b{display:block;font-size:2rem}table{border-collapse:collapse;background:white;width:100%;max-width:60rem}td,th{border-bottom:1px solid #ccd7cd;text-align:left;padding:.45rem .7rem}td:last-child,th:last-child{text-align:right;font-variant-numeric:tabular-nums}small{color:#455a50}summary,button{cursor:pointer}details{margin-top:1.2rem}button:disabled{opacity:.65}';
function vidStatResponse(body, status=200, type='text/html; charset=utf-8', extra={}) {
  return new Response(body, {status,headers:{'Content-Type':type,'Cache-Control':'private, no-store',
    'X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','X-Robots-Tag':'noindex, nofollow',
    'Content-Security-Policy':"default-src 'none'; script-src 'self'; style-src 'unsafe-inline'; connect-src 'self'; base-uri 'none'; frame-ancestors 'none'",...extra}});
}
function vidStatPage(title, body, pref=false) {
  return '<!doctype html><html lang="is"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+title+' · Viðbúnaður.is</title><style>'+vidStatCss+'</style><header><a href="/">Viðbúnaður.is</a></header><main><h1>'+title+'</h1>'+body+'</main>'+(pref?vidStatScript:'')+'</html>';
}
function vidStatPrivacy() {
  return vidStatPage('Um notkunarmælingar','<h2>Grunntalning</h2><p>Við teljum opnanir á völdum síðum og val á verkfærum. Hver talning bætist við heildarfjölda dagsins. Þú getur slökkt á öllum mælingum hér.</p><p id="vid-pref-status" role="status">Mælingar krefjast JavaScript.</p><button type="button" id="vid-pref" hidden></button><h2>Valfrjáls ítarleg mæling</h2><p>Með leyfi þínu teljum við heimsóknir og áætlum fjölda einstakra vafra. Slembitala og tími síðustu virkni vistast á tækinu. Slembitalan endurnýjast eftir 90 daga. Við sameinum merkin í daglega talningu. Þú getur afturkallað leyfið hér og eytt staðbundna talningarmerkinu.</p><p>Við teljum hvaðan heimsókn kom, til dæmis frá leitarvél eða fréttabréfi, hvaða síður eru skoðaðar og hve lengi þær eru í forgrunni. Við notum áætlað land og, ef hýsingin skilar þeim, landshluta og byggðarlag. Þú getur einnig valið íslenskan landshluta og byggðarlag sjálfviljugt. Svarið telst sérstaklega frá netstaðsetningu. Vafrinn man í 90 daga hvort hann hefur sent svar. Við biðjum aldrei um GPS-staðsetningu. Einstök byggðarlög sjást í yfirlitinu frá fimm heimsóknum. Engin gögn fara til Google Analytics.</p><p>Við vistum ekki IP-tölur, hráar tilvísunarslóðir, leitarorð, birgðir eða svör heimila í mælingagrunninum. Ótengd eintök senda engar mælingar. Do Not Track og Global Privacy Control slökkva á báðum mælingum.</p>',true);
}
function vidStatDashboard(rows,days,start,end,audience) {
  const totals=Object.fromEntries(Object.keys(vidStatLabels).map(k=>[k,0]));
  const daily=new Map();
  for(const row of rows) {
    if(!Object.hasOwn(totals,row.event)) continue;
    totals[row.event]+=row.total;
    if(vidStatViews.has(row.event)) {
      const v=daily.get(row.day)||[0,0]; v[row.event.startsWith('s_')?1:0]+=row.total; daily.set(row.day,v);
    }
  }
  function entries(prefix,views){return Object.entries(totals).filter(([k])=>k.startsWith(prefix)&&vidStatViews.has(k)===views).sort((a,b)=>b[1]-a[1]);}
  const fmt=n=>new Intl.NumberFormat('is-IS').format(n);
  function table(items){return '<table><thead><tr><th scope="col">Mæling</th><th scope="col">Fjöldi</th></tr></thead><tbody>'+items.map(([k,n])=>'<tr><th scope="row">'+vidStatLabels[k]+'</th><td>'+fmt(n)+'</td></tr>').join('')+'</tbody></table>';}
  const groups=[['w_',true,'Síðuopnanir á vefnum'],['w_',false,'Aðgerðir á vefnum'],['s_',true,'Opnanir í kerfinu'],['s_',false,'Aðgerðir í kerfinu']];
  const nav=[7,30,90].map(n=>'<a '+(n===days?'aria-current="page" ':'')+'href="?dagar='+n+'">'+n+' dagar</a>').join('');
  let dailyRows='';
  for(let i=0;i<days;i++){const day=new Date(Date.parse(end)-i*86400000).toISOString().slice(0,10);const [w,s]=daily.get(day)||[0,0];dailyRows+='<tr><th scope="row">'+day+'</th><td>'+fmt(w)+'</td><td>'+fmt(s)+'</td></tr>';}
  return vidStatPage('Notkun Viðbúnaðar.is','<p>'+start+' til '+end+' · íslenskur tími (UTC), dagurinn í dag er meðtalinn.</p><nav aria-label="Tímabil">'+nav+'<a href="?dagar='+days+'&amp;skra=csv">Sækja CSV</a></nav>'+audience+'<h2>Grunnmælingar á notkun</h2><div class="cards">'+groups.map(([p,v,l])=>'<div>'+l+'<b>'+fmt(entries(p,v).reduce((sum,[,n])=>sum+n,0))+'</b></div>').join('')+'</div><p>Hver síðuhleðsla getur skilað einni opnun og einni talningu af hverri tegund aðgerðar. Sami gestur getur talist aftur. Smellur á prentun eða niðurhal staðfestir aðeins að aðgerðin var valin. Samanburður uppsetningarhnappa fylgir ekki einstaklingum milli skrefa.</p>'+(!rows.length?'<p><strong>Engar mælingar hafa borist á þessu tímabili.</strong></p>':'')+groups.map(([p,v,l])=>'<h2>'+l+'</h2>'+table(entries(p,v))).join('')+'<details><summary>Síðuopnanir eftir dögum</summary><table><thead><tr><th>Dagur</th><th>Vefur</th><th>Kerfi</th></tr></thead><tbody>'+dailyRows+'</tbody></table></details><p><a href="/maelingar">Um mælingarnar</a></p>');
}
async function vidStatCollect(req,env,url) {
  if(req.method!=='POST') return vidStatResponse(null,405,'text/plain',{Allow:'POST'});
  if(req.headers.get('Origin')!==url.origin || url.hostname!=='xn--vibnaur-xzad1h.is' || url.protocol!=='https:' || (req.headers.has('Sec-Fetch-Site')&&req.headers.get('Sec-Fetch-Site')!=='same-origin')) return vidStatResponse(null,403);
  if(req.headers.get('DNT')==='1'||req.headers.get('Sec-GPC')==='1') return vidStatResponse(null,204);
  if(req.headers.get('Content-Type')?.split(';')[0].trim()!=='application/json') return vidStatResponse(null,415);
  if(!req.body || Number(req.headers.get('Content-Length'))>100) return vidStatResponse(null,400);
  const reader=req.body.getReader(), bytes=new Uint8Array(100);
  let length=0, data;
  try {
    for(;;){const {done,value}=await reader.read();if(done)break;if(length+value.length>bytes.length){void reader.cancel().catch(()=>{});return vidStatResponse(null,400);}bytes.set(value,length);length+=value.length;}
    data=JSON.parse(new TextDecoder().decode(bytes.subarray(0,length)));
  }catch{return vidStatResponse(null,400);}
  if(!data||Object.keys(data).length!==1||typeof data.event!=='string'||!Object.hasOwn(vidStatLabels,data.event))return vidStatResponse(null,400);
  if(!env?.DB) return vidStatResponse(null,503);
  try {
    await env.DB.prepare('INSERT INTO vid_stat_daily(day,event,total) VALUES (?,?,1) ON CONFLICT(day,event) DO UPDATE SET total=total+1').bind(new Date().toISOString().slice(0,10),data.event).run();
    return vidStatResponse(null,204);
  }catch{return vidStatResponse(null,503);}
}
function withSiteStatistics(site,client,entryHtml) {
  const wrapper=Object.create(site);
  wrapper.fetch=async function(req,env,ctx) {
    const url=new URL(req.url),path=url.pathname.replace(/\/$/,'');
    const entryHosts=['xn--verumvibuin-vdb.is','xn--verumvibin-o9a5j.is'];
    if(entryHosts.includes(url.hostname)||path==='/velja-vef'){
      const headers={'Content-Type':'text/html; charset=utf-8','Referrer-Policy':'no-referrer','X-Robots-Tag':'noindex, nofollow','Content-Security-Policy':"default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'","Cache-Control":"no-cache"};
      if(!['GET','HEAD'].includes(req.method))return new Response(null,{status:405,headers:{...headers,Allow:'GET, HEAD'}});
      return new Response(req.method==='HEAD'?null:entryHtml,{headers});
    }
    if(path==='/maelingar/umfang')return vidAudienceCollect(req,env,url);
    if(path==='/maelingar/telja') return vidStatCollect(req,env,url);
    if(!['/maelingar','/maelingar/teljari.js','/tolfraedi'].includes(path)) return site.fetch(req,env,ctx);
    if(!['GET','HEAD'].includes(req.method))return vidStatResponse(null,405,'text/plain',{Allow:'GET, HEAD'});
    const head=req.method==='HEAD';
    if(path==='/maelingar') return vidStatResponse(head?null:vidStatPrivacy());
    if(path==='/maelingar/teljari.js') return vidStatResponse(head?null:client,200,'text/javascript; charset=utf-8',{'Cache-Control':'public, max-age=300'});
    const email=req.headers.get('oai-authenticated-user-email')?.trim().toLowerCase();
    if(!email||!req.headers.get('oai-authenticated-user-id'))return vidStatResponse(head?null:vidStatPage('Tölfræði vefstjóra','<p>Skráðu þig inn með eigandareikningi vefsins til að skoða yfirlitið.</p><a href="/signin-with-chatgpt?return_to=%2Ftolfraedi" target="_top">Skrá inn með ChatGPT</a>'),401);
    if(!env?.VID_STATS_OWNER_EMAIL||email!==env.VID_STATS_OWNER_EMAIL.trim().toLowerCase())return vidStatResponse(head?null:vidStatPage('Aðgangur takmarkaður','<p>Þessi reikningur hefur ekki aðgang að tölfræðinni.</p>'),403);
    const days=[7,30,90].includes(Number(url.searchParams.get('dagar')))?Number(url.searchParams.get('dagar')):30;
    const end=new Date().toISOString().slice(0,10), start=new Date(Date.parse(end)-(days-1)*86400000).toISOString().slice(0,10);
    try {
      const {results}=await env.DB.prepare('SELECT day,event,total FROM vid_stat_daily WHERE day BETWEEN ? AND ? ORDER BY day,event').bind(start,end).all();
      if(url.searchParams.get('skra')==='csv'){
        const csv=['dagur,svaedi,kodi,fjoldi',...results.filter(r=>Object.hasOwn(vidStatLabels,r.event)).map(r=>[r.day,r.event.startsWith('s_')?'kerfi':'vefur',r.event,r.total].join(','))].join('\r\n');
        return vidStatResponse(head?null:csv,200,'text/csv; charset=utf-8',{'Content-Disposition':'attachment; filename="vidbunadur-'+days+'-dagar.csv"'});
      }
      return vidStatResponse(head?null:vidStatDashboard(results,days,start,end,vidAudienceReport(await vidAudienceData(env.DB,start,end),results.reduce((sum,r)=>sum+(vidStatViews.has(r.event)?r.total:0),0))));
    }catch{return vidStatResponse(head?null:vidStatPage('Tölfræði tímabundið óaðgengileg','<p>Ekki náðist samband við mælingagrunninn. Reyndu aftur síðar.</p>'),503);}
  };
  return wrapper;
}
