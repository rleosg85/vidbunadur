const levels = ['','Nauðsynlegt','Gott að hafa','Má bíða','Valkvætt'];
const horizons = [3,7,14,30,90,210,365];
const elevated = {
  medical: ['folk-02','orka-01','orka-02','ljos-03','ferdir-02'],
  well: ['vatn-03','vatn-04','orka-01','orka-02'],
  cold: ['kaeli-01','kaeli-02','kaeli-03','kaeli-04','orka-01','orka-02'],
  winter: ['hiti-07','hiti-01','hiti-02','hiti-03','hiti-04','ferdir-02']
};
const special = {
  apartment: 'Sameiginlegt varaafl eða staðfestur aðgangur annars staðar getur hentað fjölbýli. Rekstur eldsneytisrafstöðvar á svölum eða í bílakjallara kemur ekki til greina.',
  well: 'Vatnsdæla er rafháð. Staðfestið örugga áfyllingu áður en vatnsforðinn gengur til þurrðar.',
  medical: 'Hafið snemma samband við þjónustuaðila um varaafl og flutning. Fylgið einstaklingsbundinni áætlun við bilun.',
  cold: 'Mælið kælinn eða frystikistuna í heilan sólarhring og staðfestið ræsingu áður en þið veljið bankann.',
  winter: 'Fáið svar um virkni hita og dælu í húsinu og semjið fyrirfram um hlýjan dvalarstað.'
};
const defaultState=()=>({days:3,heatType:'',months:Array.from({length:7},()=>({period:'',place:'',supply:'',backup:''})),hazards:[],flags:[],done:{},vottun:{},winter:{winterPeople:'4',winterRate:'3',winterStock:'168',winterDays:'90'},chargeSource:'unknown',energy:{use:'',usable:'',rate:'',hours:'',fuel:'',recovery:''}});
function priority(item,state) {
  if(['pump','electric'].includes(state.heatType)&&['orka-01','orka-02','hiti-07'].includes(item.id))return 1;
  const riskTasks={jardskjalfti:'ah-02',eldgos:'ferdir-02',aska:'loft-03',gas:'loft-04',ofsavedur:'hiti-07',ofanflod:'ferdir-02',vatnsflod:'gaedi-03',eldur:'loft-03',innvidir:'gaedi-03',smit:'hrein-01'};
  if(state.hazards?.some(h=>riskTasks[h]===item.id))return 1;
  return state.flags.some(f=>(elevated[f]||[]).includes(item.id)) ? 1 : item.p;
}
// Atriði með „timabil“ í data.json mæla magn sem eyðist á dag (vatn, lyf, rekstrarvörur).
// Staðfesting þeirra gildir fyrir tímabilið sem hún var gerð fyrir, ekki sjálfkrafa fyrir lengra tímabil.
function span(item,days){const t=item.timabil;if(!t)return 0;return t.mest?Math.min(days,t.mest):days;}
function covered(item,state){
  const v=state.vottun&&state.vottun[item.id];
  return v&&horizons.includes(v.d)?v.d:item.day;   // eldri staðfesting án tímabils telst aðeins fyrir fyrsta tímabil atriðisins
}
function status(item,state){
  if(!state.done[item.id])return 'open';
  if(!item.timabil)return 'ok';
  return covered(item,state)>=span(item,state.days)?'ok':'stale';
}
const dayWords=n=>({1:'einn dag',2:'tvo daga',3:'þrjá daga',4:'fjóra daga',7:'sjö daga',365:'eitt ár'})[n]||n+' daga';
const thousands=n=>String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g,'.');
function testText(item,days){
  const t=item.timabil;if(!t||!t.prof)return item.test;
  const n=span(item,days);
  const s=t.prof.replace('{dagar}',dayWords(n)).replace('{magn}',thousands(t.folk*t.a_mann_a_dag*n));
  return t.mest&&days>t.mest&&t.eftir?s+' '+t.eftir.replace('{fra}',String(t.mest+1)):s;
}
function plan(groups,state){
  return groups.map((g,index)=>{
    const rows=g.items.map((item,i)=>({...item,p:priority(item,state),i})).filter(item=>item.day<=state.days||item.p<g.items[item.i].p)
      .map(item=>({...item,st:status(item,state)}))
      .sort((a,b)=>a.p-b.p||a.day-b.day||a.i-b.i);
    const open=rows.filter(x=>x.st!=='ok');
    return {...g,rows,index,next:open[0],rank:open[0]?.p??5};
  }).filter(g=>g.rows.length).sort((a,b)=>a.rank-b.rank||(a.next?.day??0)-(b.next?.day??0)||a.index-b.index);
}
function amount(value){
  if(value===null||value===undefined||String(value).trim()==='')return null;
  const n=Number(String(value).replace(',','.'));
  return Number.isFinite(n)&&n>=0?n:null;
}
function energy(values){
  const [use,usable,rate,hours,fuel]=['use','usable','rate','hours','fuel'].map(k=>amount(values[k]));
  const recovery=amount(values.recovery);
  return {runtime:use>0&&usable!==null?24*usable/use:null,
    balance:use>0&&recovery!==null?recovery-use:null,
    empty:use>0&&usable!==null&&recovery!==null?(recovery>=use?Infinity:usable/(use-recovery)):null,   // dagar þar til bankinn tæmist með hleðslu dagsins
    daily:rate>0&&hours>0&&hours<=24?rate*hours:null,
    days:rate>0&&hours>0&&hours<=24&&fuel!==null?fuel/(rate*hours):null};
}

function winterWater(values){
  const people=amount(values.winterPeople), rate=amount(values.winterRate);
  const stock=amount(values.winterStock), horizon=amount(values.winterDays);
  if(!Number.isSafeInteger(people)||people<1||!(rate>0)||stock===null||!Number.isSafeInteger(horizon)||horizon<1)return null;
  const daily=people*rate, target=daily*horizon;
  return {target,gap:Math.max(0,target-stock),days:Math.floor(stock/daily+1e-10)};
}
// Daily energy balance, starting at usable capacity. Surplus charging cannot exceed capacity.
function chargeDays(values,source){
  const e=energy(values), load=amount(values.use), bank=amount(values.usable), gain=amount(values.recovery);
  if(!(load>0)||bank===null||gain===null)return null;
  if(gain===0)return bank/load;
  if(source==='independent')return e.empty;
  if(source!=='generator'||e.days===null)return null;
  const deficit=Math.max(0,load-gain);
  if(deficit>0 && bank/deficit<=e.days)return bank/deficit;
  return e.days+Math.max(0,bank-deficit*e.days)/load;
}
