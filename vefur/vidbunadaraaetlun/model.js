const levels = ['','Nauðsynlegt','Gott að hafa','Má bíða','Valkvætt'];
const horizons = [3,7,14,30,90,365];
const elevated = {
  medical: ['folk-02','orka-01','orka-02','ljos-03','ferdir-02'],
  well: ['vatn-03','vatn-04','orka-01','orka-02'],
  cold: ['kaeli-01','kaeli-02','kaeli-03','kaeli-04','orka-01','orka-02'],
  winter: ['hiti-01','hiti-02','hiti-03','hiti-04','ferdir-02']
};
const special = {
  apartment: 'Sameiginlegt varaafl eða staðfestur aðgangur annars staðar getur hentað fjölbýli. Rekstur eldsneytisrafstöðvar á svölum eða í bílakjallara kemur ekki til greina.',
  well: 'Vatnsdæla er rafháð. Staðfestið örugga áfyllingu áður en vatnsforðinn gengur til þurrðar.',
  medical: 'Hafið snemma samband við þjónustuaðila um varaafl og flutning. Fylgið einstaklingsbundinni áætlun við bilun.',
  cold: 'Mælið kælinn eða frystikistuna í heilan sólarhring og staðfestið ræsingu áður en þið veljið bankann.',
  winter: 'Fáið svar um virkni hita og dælu í húsinu og semjið fyrirfram um hlýjan dvalarstað.'
};
const defaultState=()=>({days:3,flags:[],done:{},energy:{use:'',usable:'',rate:'',hours:'',fuel:'',recovery:''}});
function priority(item,state) {
  return state.flags.some(f=>(elevated[f]||[]).includes(item.id)) ? 1 : item.p;
}
function plan(groups,state){
  return groups.map((g,index)=>{
    const rows=g.items.map((item,i)=>({...item,p:priority(item,state),i})).filter(item=>item.day<=state.days||item.p<g.items[item.i].p)
      .sort((a,b)=>a.p-b.p||a.day-b.day||a.i-b.i);
    const open=rows.filter(x=>!state.done[x.id]);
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
    daily:rate>0&&hours>0&&hours<=24?rate*hours:null,
    days:rate>0&&hours>0&&hours<=24&&fuel!==null?fuel/(rate*hours):null};
}
