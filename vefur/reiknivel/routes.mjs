function vidWithCalculator(site,html,guide,homeApp,officialResources){
  if(!site||typeof site.fetch!=='function')throw Error('Ekki fannst fyrirliggjandi fetch fall vefsins.');
  const canonical='xn--vibnaur-xzad1h.is';
  const link='<section aria-label="Birgðir heimilisins" style="margin:1.2rem auto;padding:1rem;max-width:68rem;border-block:1px solid #84978d"><h2>Hvað þarf mitt heimili?</h2><p>Reiknaðu vatn, mat og búnað eftir aldri og fjölda daga. Settu það sem vantar á einn innkaupalista.</p><p><a href="/reiknivel">Opna birgðareiknivél</a> · <a href="/reiknivel#matargatlisti">Velja mat á gátlista heimilisins</a> · <a href="/reiknivel?pakki=7">Velja sjö daga heimilispakka</a></p></section>';
  const guidePaths=new Set(['/','/forsida','/vidbunadaraaetlun','/kerfi/aaetlanir']);
  const wrapper=Object.create(site);
  wrapper.fetch=async function(request,env,ctx){
    const url=new URL(request.url);
    const route=url.pathname.replace(/\/$/,'')||'/';
    const read=request.method==='GET'||request.method==='HEAD';
    if(read&&(route==='/reiknivel'||route==='/kerfi/heimili'||route==='/almannavarnir'||guidePaths.has(route))){
      if(['vidbunadur.is','www.vidbunadur.is','www.'+canonical].includes(url.hostname)){
        url.hostname=canonical;url.protocol='https:';return Response.redirect(url.href,308);
      }
      return new Response(request.method==='HEAD'?null:(route==='/reiknivel'?html:route==='/kerfi/heimili'?homeApp:route==='/almannavarnir'?officialResources:guide),{headers:{'Content-Type':'text/html; charset=utf-8','Referrer-Policy':'no-referrer','Cache-Control':'no-cache'}});
    }
    if(read&&route==='/eldri-forsida'){
      url.pathname='/forsida';
      return site.fetch(new Request(url,request),env,ctx);
    }
    const response=await site.fetch(request,env,ctx);
    const checklist=/^\/gatlistar\/(3-dagar|taskan|billinn|yfirferd)$/.test(route);
    if(request.method!=='GET'||(!checklist&&route!=='/gatlistar')||response.status!==200||!response.headers.get('Content-Type')?.toLowerCase().includes('text/html'))return response;
    let inserted=false;
    const paths=['3-dagar','yfirferd','taskan','billinn'],titles=['Fyrstu þrír dagarnir','Yfirferð heimilisins','Taskan','Bíllinn'];
    const sequence='<section aria-label="Vinnuröð heimilislista"><h2>Í hvaða röð?</h2><ol>'+paths.map((p,i)=>'<li><a href="/gatlistar/'+p+'">'+titles[i]+'</a></li>').join('')+'</ol><p>Þetta er sjálfgefin vinnuröð. Yfirvofandi rýming færir töskuna framar og aðstæður ráða hvort heimilið reiðir sig á bíl. Barnavörur miða við heimili með börn. Veldu búnað sem hentar eigin aðstæðum og árstíma.</p><p><a href="/vidbunadaraaetlun#vetrarrof">90 daga vetrarrof og öryggi fólks</a> · <a href="/kerfi/aaetlanir#hitaaaetlun">Hitaáætlun</a> · <a href="/kerfi/aaetlanir#ahaettur">Áhættur á Íslandi</a> · <a href="/almannavarnir">Bæklingar Almannavarna</a> · <a href="/vidbunadaraaetlun">Sjá forgangsröð fyrir mitt heimili</a> · <a href="/kerfi">Opna viðbúnaðarkerfið</a></p></section>';
    const navigation=(route==='/gatlistar/3-dagar'?link:'')+sequence+vidStatFooter+vidStatScript;
    const inject=new HTMLRewriter().on('main',{element(e){if(!inserted){e.append(navigation,{html:true});inserted=true;}}}).on('body',{element(e){e.onEndTag(tag=>{if(!inserted){tag.before(navigation,{html:true});inserted=true;}});}});
    const prepared=checklist?new Response(rankExistingChecklist(await response.text(),route),{status:response.status,statusText:response.statusText,headers:response.headers}):response;
    const result=inject.transform(prepared);
    const headers=new Headers(result.headers);
    for(const key of ['content-length','etag','last-modified','content-md5'])headers.delete(key);
    return new Response(result.body,{status:result.status,statusText:result.statusText,headers});
  };
  return wrapper;
}
