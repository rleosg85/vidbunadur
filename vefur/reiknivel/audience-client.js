(() => {
  'use strict';
  if (location.protocol !== 'https:' || location.hostname !== 'xn--vibnaur-xzad1h.is') return;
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
  const pages = {'/':'w_home','/forsida':'w_home','/vidbunadaraaetlun':'w_home','/almannavarnir':'w_official','/reiknivel':'w_calc','/gatlistar':'w_lists','/gatlistar/3-dagar':'w_3days','/gatlistar/taskan':'w_bag','/gatlistar/billinn':'w_car','/gatlistar/yfirferd':'w_review','/kerfi/aaetlanir':'s_guide','/kerfi/heimili':'s_home'};
  const path=location.pathname.replace(/\/$/,'')||'/', page=pages[path], privacy=path==='/maelingar';
  if (!page&&!privacy) return;
  const opt='vid-audience-opt-v1', base='vid-statistics-disabled', key='vid-audience-meter-v1';
  const locked=()=>navigator.doNotTrack==='1'||navigator.globalPrivacyControl===true;
  const pref=()=>{try{return locked()||localStorage.getItem(base)==='1'?'no':localStorage.getItem(opt);}catch{return 'no';}};
  const ttl=90*86400000, gap=30*60000, idle=90000;
  let active=false, running=false, previous=0, lastInput=0, lastTouch=0, lastSection='', opening=false, lastDay='', blocked=false;
  const activePage=()=>document.visibilityState==='visible'&&document.hasFocus()&&navigator.onLine!==false;
  const sectionIds={hitaaaetlun:'heat',vatnsgaedi:'water',loftgaedi:'air',ahaettur:'hazards',orka:'energy',vetrarrof:'winter',almannavarnir:'official',aaetlun:'plan',rof:'outage',kerfisrammi:'framework',gogn:'tools'};
  const views=new Set(['heim','gat','bok','til','listinn','yfirlit','rof','netid','vetur','meira','byrja']);
  let sections=[];
  const pending=new Map();
  function section(){
    if(page==='s_home'){const view=location.hash.slice(1);return views.has(view)?'app_'+view:'';}
    if(page==='w_home'||page==='s_guide'){
      const point=Math.min(innerHeight*.38,260);
      for(const [node,name] of sections){const rect=node.getBoundingClientRect();if(rect.top<=point&&rect.bottom>point)return name;}
    }
    return '';
  }
  function source(){
    const known={google:'google',bing:'bing',duckduckgo:'duckduckgo',facebook:'facebook',fb:'facebook',instagram:'instagram',linkedin:'linkedin',youtube:'youtube',newsletter:'email',email:'email',qr:'qr'};
    const params=new URLSearchParams(location.search), tag=(params.get('utm_source')||'').toLowerCase();
    if(Object.hasOwn(known,tag))return known[tag];
    if(params.get('utm_medium')==='email')return 'email';
    if(tag)return 'campaign';
    try{
      if(!document.referrer)return 'direct';
      const host=new URL(document.referrer).hostname.toLowerCase();
      const sources={'google.is':'google','google.com':'google','bing.com':'bing','duckduckgo.com':'duckduckgo','facebook.com':'facebook','fb.me':'facebook','instagram.com':'instagram','linkedin.com':'linkedin','lnkd.in':'linkedin','youtube.com':'youtube','ruv.is':'ruv','mbl.is':'mbl','visir.is':'visir','verumvidbuin.is':'alm','almannavarnir.is':'alm','island.is':'island','chatgpt.com':'chatgpt'};
      if(host===location.hostname||host==='vidbunadur.is')return 'internal';
      for(const [domain,id] of Object.entries(sources))if(host===domain||host.endsWith('.'+domain))return id;
      return host.endsWith('.is')?'other_is':'other';
    }catch{return 'direct';}
  }
  const landing=source();
  function post(data){
    if(pref()!=='yes'||!navigator.onLine)return;
    fetch('/maelingar/umfang',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data),credentials:'omit',referrerPolicy:'no-referrer',keepalive:true,cache:'no-store'}).catch(()=>{});
  }
  function syncVisit(){
    if(!activePage()||pref()!=='yes'||blocked)return;
    const work=()=>{
      if(pref()!=='yes'||!activePage())return;
      const now=Date.now(),day=new Date(now).toISOString().slice(0,10);
      let state={};try{state=JSON.parse(localStorage.getItem(key)||'{}')||{};}catch{}
      if(!Number.isInteger(state.b)||state.b<0||state.b>=65536||!Number.isFinite(state.born)||now-state.born>=ttl||now<state.born){state={b:crypto.getRandomValues(new Uint16Array(1))[0],born:now};}
      const arrival=!Number.isFinite(state.last)||now-state.last>=gap||now<state.last;
      const fresh=state.day!==day;
      state.last=now;state.day=day;
      try{localStorage.setItem(key,JSON.stringify(state));}catch{return;}
      lastTouch=now;lastDay=day;
      if(arrival||fresh||!opening){post({type:'view',page,b:state.b,visit:arrival,source:arrival?(opening?'internal':landing):'none',open:!opening});opening=true;}
    };
    blocked=true;
    if(navigator.locks?.request)navigator.locks.request(key,work).catch(()=>{}).finally(()=>blocked=false);
    else {try{work();}finally{blocked=false;}}
  }
  function tick(now=performance.now()){
    if(!running)return;
    const elapsed=Math.max(0,Math.min(now, lastInput+idle)-previous);
    previous=now;
    if(elapsed>0)pending.set(lastSection,(pending.get(lastSection)||0)+Math.min(elapsed,20000));
    lastSection=section();
  }
  function flush(){
    if(pref()!=='yes'){pending.clear();return;}
    const times=[];
    for(const [name,ms] of pending){const seconds=Math.min(120,Math.floor(ms/1000));if(seconds){times.push([name,seconds]);pending.set(name,ms-seconds*1000);}}
    if(times.length)post({type:'time',page,times});
  }
  function focusChanged(){
    const now=performance.now();
    if(running){tick(now);flush();}
    running=active&&pref()==='yes'&&activePage();
    if(running){previous=lastInput=now;lastSection=section();syncVisit();}
  }
  function interact(e){if(e.isTrusted===false||!active||!activePage()||pref()!=='yes')return;const now=performance.now();if(!running){focusChanged();return;}tick(now);lastInput=now;if(Date.now()-lastTouch>60000)syncVisit();}
  function start(){
    if(active||!page||pref()!=='yes')return;
    active=true;sections=Object.entries(sectionIds).map(([id,name])=>[document.getElementById(id),name]).filter(([el])=>el);
    focusChanged();
  }
  document.addEventListener('visibilitychange',focusChanged);
  for(const ev of ['focus','blur','pageshow','online'])window.addEventListener(ev,focusChanged);
  window.addEventListener('blur',()=>{tick();flush();running=false;});
  window.addEventListener('pagehide',()=>{tick();flush();running=false;});
  window.addEventListener('offline',()=>{running=false;pending.clear();});
  for(const ev of ['pointerdown','keydown','scroll','touchstart','hashchange'])window.addEventListener(ev,interact,{capture:true,passive:true});
  setInterval(()=>{if(!running||pref()!=='yes')return;tick();flush();if(activePage()&&previous-lastInput<idle&&(Date.now()-lastTouch>=60000||new Date().toISOString().slice(0,10)!==lastDay))syncVisit();},15000);
  const box=document.createElement('aside');
  box.setAttribute('aria-label','Ítarlegar notkunarmælingar');
  box.style.cssText=privacy?'margin:1.5rem 0':'position:fixed;z-index:9999;bottom:12px;right:12px;max-width:min(29rem,calc(100% - 24px));padding:12px 16px;border:1px solid #849d90;background:#fff;color:#142e27;border-radius:10px;box-shadow:0 4px 24px #152f2826;font:15px/1.4 system-ui';
  const areaNote='vid-area-answered-v1';
  let regionSelect, townSelect, areaStatus, sendingArea=false;
  function recentAnswer(){try{return Date.now()-Number(localStorage.getItem(areaNote)||0)<90*86400000;}catch{return true;}}
  function addAreaForm(){
    if(locked()||recentAnswer())return;
    const details=document.createElement('details'), summary=document.createElement('summary');
    summary.textContent='Tilgreina landshluta á Íslandi (valfrjálst)';
    details.append(summary);
    const note=document.createElement('p');note.textContent='Þú getur hjálpað okkur að sjá hvaða landshlutum vefurinn nær til. Svarið birtist í sérstakri talningu. Þú velur hvort þú tilgreinir líka byggðarlag.';details.append(note);
    const region=document.createElement('select'),town=document.createElement('select');
    function field(title,input){const label=document.createElement('label');label.style.cssText='display:block;margin:.5rem 0';label.append(document.createTextNode(title+' '),input);details.append(label);}
    function option(label,value){const o=document.createElement('option');o.textContent=label;o.value=value;return o;}
    const names=['Veldu landshluta','Höfuðborgarsvæðið','Suðurnes','Vesturland','Vestfirðir','Norðurland vestra','Norðurland eystra','Austurland','Suðurland'];
    names.forEach((name,i)=>region.append(option(name,i)));
    function update(){town.replaceChildren(option('Aðeins landshluti',''));for(const name of vidPlaceGroups[Number(region.value)]||[])town.append(option(name,name));town.disabled=!Number(region.value);}
    region.onchange=update;update();field('Landshluti',region);field('Byggðarlag',town);
    regionSelect=region;townSelect=town;
    if(privacy&&pref()==='yes'){
      const b=document.createElement('button');b.type='button';b.textContent='Senda svæðissvar';b.onclick=()=>{const a=selectedArea();if(a)void submitArea(a);};details.append(b);
    }
    areaStatus=document.createElement('span');areaStatus.setAttribute('role','status');details.append(areaStatus);
    box.append(details);
  }
  function selectedArea(){return regionSelect&&Number(regionSelect.value)>0?{type:'area',region:Number(regionSelect.value),town:townSelect.value}:null;}
  async function submitArea(area){
    if(!area||sendingArea||recentAnswer()||pref()!=='yes'||!navigator.onLine)return;
    sendingArea=true;
    try{
      const r=await fetch('/maelingar/umfang',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(area),credentials:'omit',referrerPolicy:'no-referrer',keepalive:true,cache:'no-store'});
      if(!r.ok)throw Error();
      localStorage.setItem(areaNote,String(Date.now()));if(areaStatus)areaStatus.textContent='Svæðissvar móttekið.';
    }catch{if(areaStatus)areaStatus.textContent='Ekki tókst að senda. Þú getur reynt aftur.';}
    finally{sendingArea=false;}
  }
  function choice(allow){
    const area=allow?selectedArea():null;
    try{localStorage.setItem(opt,allow?'yes':'no');if(!allow)localStorage.removeItem(key);}catch{return;}
    if(!allow){active=running=opening=false;pending.clear();}else start();
    if(area)void submitArea(area);
    render();
  }
  function render(){
    box.replaceChildren();
    const state=pref();
    if(!privacy&&(state||locked())){box.remove();return;}
    const p=document.createElement('p');
    p.style.margin='0 0 .6rem';
    p.textContent=privacy?'Ítarleg mæling er '+(state==='yes'?'virk.':'óvirk.'):'Má telja þennan vafra og mæla hvaðan heimsóknin kemur og hve lengi síður eru virkar?';
    box.append(p);regionSelect=townSelect=null;
    if(!locked()&&localStorage.getItem(base)!=='1')addAreaForm();
    if(!locked()&&localStorage.getItem(base)!=='1'){
      for(const [label,allow] of [['Leyfa ítarlega mælingu',true],['Hafna ítarlegri mælingu',false]]){
        const b=document.createElement('button');b.type='button';b.textContent=label;b.style.cssText='padding:.45rem .65rem;margin:0 .35rem .25rem 0;border:1px solid #608071;border-radius:5px;background:white;color:#163f31;cursor:pointer;font:inherit';b.onclick=()=>choice(allow);box.append(b);
      }
    }
    if(!privacy){const a=document.createElement('a');a.href='/maelingar';a.textContent='Um mælingarnar';a.style.color='#154b36';box.append(a);}
    const parent=privacy?document.querySelector('main'):document.body;
    if(parent&&!box.isConnected)parent.append(box);
  }
  window.addEventListener('storage',e=>{if(e.key===opt||e.key===base||e.key===null){if(pref()!=='yes'){active=running=opening=false;pending.clear();}else start();render();}});
  document.getElementById('vid-pref')?.addEventListener('click',()=>{if(pref()==='no'){try{localStorage.removeItem(key);localStorage.removeItem(opt);}catch{}}render();});
  try{render();start();}catch{}
})();
