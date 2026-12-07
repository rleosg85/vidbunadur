function vidWithCalculator(site,html){
  if(!site||typeof site.fetch!=='function')throw Error('Ekki fannst fyrirliggjandi fetch fall vefsins.');
  const canonical='xn--vibnaur-xzad1h.is';
  const link='<section aria-label="Birgðir heimilisins" style="margin:1.2rem auto;padding:1rem;max-width:68rem;border-block:1px solid #84978d"><h2>Hvað þarf mitt heimili?</h2><p>Reiknaðu vatn, mat og búnað eftir aldri og fjölda daga. Settu það sem vantar á einn innkaupalista.</p><p><a href="/reiknivel">Opna birgðareiknivél</a> · <a href="/reiknivel#matargatlisti">Velja mat á gátlista heimilisins</a> · <a href="/reiknivel?pakki=7">Velja sjö daga heimilispakka</a></p></section>';
  const wrapper=Object.create(site);
  wrapper.fetch=async function(request,env,ctx){
    const url=new URL(request.url);
    const route=url.pathname.replace(/\/$/,'')||'/';
    const read=request.method==='GET'||request.method==='HEAD';
    if(read&&route==='/reiknivel'){
      if(['vidbunadur.is','www.vidbunadur.is','www.'+canonical].includes(url.hostname)){
        url.hostname=canonical;url.protocol='https:';return Response.redirect(url.href,308);
      }
      return new Response(request.method==='HEAD'?null:html,{headers:{'Content-Type':'text/html; charset=utf-8','Referrer-Policy':'no-referrer','Cache-Control':'no-cache'}});
    }
    const response=await site.fetch(request,env,ctx);
    if(request.method!=='GET'||!['/','/gatlistar/3-dagar'].includes(route)||response.status!==200||!response.headers.get('Content-Type')?.toLowerCase().includes('text/html'))return response;
    let inserted=false;
    const inject=new HTMLRewriter().on('main',{element(e){if(!inserted){e.append(link,{html:true});inserted=true;}}}).on('body',{element(e){e.onEndTag(tag=>{if(!inserted){tag.before(link,{html:true});inserted=true;}});}});
    const result=inject.transform(response);
    const headers=new Headers(result.headers);
    for(const key of ['content-length','etag','last-modified','content-md5'])headers.delete(key);
    return new Response(result.body,{status:result.status,statusText:result.statusText,headers});
  };
  return wrapper;
}
