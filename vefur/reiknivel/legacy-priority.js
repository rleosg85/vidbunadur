// Original checklist identifiers are kept, so household checkmarks remain attached to the same tasks.
function rankExistingChecklist(html, route) {
  const configuration = {
    '3-dagar': [
      'V01-1-01 V02-1-01 V04-1-01 V07-1-01 V03-1-01 V05-1-01 V05-1-02 V07-1-02 X06-sapa X09-einnotableyjur V02-1-02 V09-1-02 V11-1-01 X11-loftun V04-1-03',
      'V04-1-02 X02-1-01 X06-salernispappir X06-salernispokar X01-1-03 X06-fotusalerni X09-nafnmidi V12-1-01 V12-1-02 V08-1-03',
      'V08-1-04', 'X06-thekjuefni'],
    'taskan': [
      'X08-bakpoki X08-innihaldslisti X02-neydarskammtar X03-alteppi X04-hofudljos X05-sjukratoskur X07-kort',
      'X01-1-01 X08-vatnsheldirpokar', 'X07-attaviti X07-merkjataeki', 'X08-barnataska'],
    'billinn': [
      'V08-1-03 X08-bilneydarbunadur X08-vetrardekk',
      'X08-varadekk X08-startbanki X08-bilskofla', 'X08-bilverkfaeri X04-bilhledsla X08-dekkjavidgerd', 'X08-drattartog X08-brusar'],
    'yfirferd': [
      'y-vatn y-matur y-lyf y-ljos y-eldur y-hiti y-blad',
      'y-aefing', 'y-taska y-bill', '']
  };
  const slug=route.split('/').pop(), rows=configuration[slug];
  if(!rows) return html;
  const names=['','Nauðsynlegt','Gott að hafa','Má bíða','Valkvætt'];
  const rank=new Map(rows.flatMap((row,index)=>row.split(' ').filter(Boolean).map(id=>[id,index+1])));
  // Each original section has one run of <label class="checkrow"> elements.
  // Sort within the existing sections without rebuilding inputs or changing their storage keys.
  return html.replace(/<section\b[^>]*\bid=["']hluti-\d+["'][^>]*>[\s\S]*?<\/section>/gi,section=>{
    const rowRE=/<label\b[^>]*\bclass=["']checkrow["'][^>]*>[\s\S]*?<\/label>/gi;
    const matches=[...section.matchAll(rowRE)];
    const ordered=matches.map(([markup],sequence)=>{
      const id=markup.match(/\bdata-item=["']([^"']+)["']/i)?.[1],p=rank.get(id);
      return {sequence,p:p||5,markup:p?markup.replace(/<\/strong>/i,'</strong><small class="vid-priority"><b>'+p+' · '+names[p]+'</b></small>'):markup};
    }).sort((a,b)=>a.p-b.p||a.sequence-b.sequence);
    let pos=0;
    return section.replace(rowRE,()=>ordered[pos++].markup);
  });
}

