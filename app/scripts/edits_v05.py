"""Útgáfa 0.5: endurskoðun á listunum eftir rýni ChatGPT 4. desember 2026 og eigin yfirferð.
Sameinuð atriði (ALIAS), breyttir textar og viðmið (EDITS), nýjar heimildir, leiðréttar og nýjar viðmiðunartöflur
og skilgreining á nauðsynjum fyrir greininguna „Hvað brestur fyrst?“ (NEEDS). Engin persónugögn."""

# Gamalt auðkenni -> auðkenni sem tekur við. Færslur notanda flytjast með þegar kerfið er opnað.
ALIAS = {
    "X02-dosaopnarar": "V02-1-02",
    "X07-varautvarp": "V07-1-01",
    "X15-utgangsslokkvitaeki": "X11-slokkvitaeki",
}

SOURCES = [
 {"codes": ["HFERD"], "t": "Bandaríska sóttvarnastofnunin CDC um vatnshreinsun á ferðalögum: algild holustærð síu ræður því hvað hún tekur, síur taka ekki veirur, fyrst er síað og svo sótthreinsað, og klórdíoxíð virkar aðeins að hluta á Cryptosporidium. Lesið 4. desember 2026.",
  "links": [{"t": "Water Treatment Options When Hiking, Camping, or Traveling", "u": "https://www.cdc.gov/drinking-water/prevention/water-treatment-hiking-camping-traveling.html"}]},
 {"codes": ["MATVAT"], "t": "Matís, algengar spurningar um mælingar: örverudeildin greinir kólígerla og E. coli í neysluvatni, sýni er tekið í dauðhreinsað glas sem deildin leggur til, og pH og leiðni fást líka mæld. Lesið 4. desember 2026.",
  "links": [{"t": "Algengar spurningar um mælingar", "u": "https://matis.is/maelingar-og-thjonusta/algengar-spurningar/"}]},
 {"codes": ["MATFL"], "t": "Matís fékk í júní 2026 faggildingu fyrir mælingar á flúoríði í vatni. Staðfestir íslenska rannsóknarleið. Segir ekkert um mælisett til heimanota. Lesið 4. desember 2026.",
  "links": [{"t": "Nýjar faggildingar Matís", "u": "https://matis.is/en/frettir/matis-hlytur-nyjar-faggildingar-fra-swedac-fyrir-thrjar-mikilvaegar-greiningar/"}]},
 {"codes": ["SKEL"], "t": "Matvælastofnun um þörungaeitur í skelfiski: tínsla til eigin neyslu er á eigin ábyrgð, niðurstöður vöktunar gilda mest í 12 daga að sumri og fjórar vikur að vetri, og reglan um mánuði með r dugar ekki. Lesið 4. desember 2026.",
  "links": [{"t": "Þörungaeitur í skelfiski", "u": "https://www.mast.is/is/neytendur/matareitrun/thorungaeitur-i-skelfiski"}]},
 {"codes": ["NCH"], "t": "National Center for Home Food Preservation við Georgíuháskóla, aðferð USDA fyrir fisk í krukkum: aðeins í þrýstiniðursuðutæki, og þrýstingurinn ræðst af gerð tækisins og hæð yfir sjó. Lesið 4. desember 2026.",
  "links": [{"t": "Fish (pint jars, USDA)", "u": "https://nchfp.uga.edu/how/can/preparing-and-canning-poultry-red-meats-and-seafoods/fish-pint-jars-usda/"}]},
 {"codes": ["KART"], "t": "Bændablaðið um uppskerubrest á kartöflum við Eyjafjörð sumarið 2024: kalt og blautt sumar og sumir bændur fengu innan við hálfa uppskeru. Frásögn af einu ári, ekki almenn uppskerutala. Lesið 4. desember 2026.",
  "links": [{"t": "Uppskerubrestur á kartöflum", "u": "https://www.bbl.is/lif-og-starf/uppskerubrestur-a-kartoflum"}]},
 {"codes": ["SEL"], "t": "Reglugerð nr. 1100/2019 um bann við selveiðum: allar selveiðar eru óheimilar nema með sérstöku leyfi Fiskistofu til eigin nytja, leyfið gildir eitt almanaksár og öll sala á sel og selaafurðum er bönnuð. Lesið 4. desember 2026.",
  "links": [{"t": "Reglugerð 1100/2019", "u": "https://island.is/reglugerdir/nr/1100-2019"}, {"t": "Veiðar á sel", "u": "https://island.is/veidar-a-sel"}]},
 {"codes": ["SJLOG"], "t": "Lög nr. 116/2006 um stjórn fiskveiða, 6. gr.: afla úr frístundaveiðum má aðeins hafa til eigin neyslu og óheimilt er að selja hann eða fénýta á annan hátt. Lesið 4. desember 2026.",
  "links": [{"t": "Lög nr. 116/2006", "u": "https://www.althingi.is/lagas/nuna/2006116.html"}]},
 {"codes": ["VVAR"], "t": "Reglugerð nr. 787/1998 um skotvopn og skotfæri, 33. gr.: eigandi sér til þess að óviðkomandi nái ekki til vopnanna, skotvopn og skotfæri eru geymd í aðskildum læstum hirslum og húsið er læst þegar enginn er heima. Lesið 4. desember 2026.",
  "links": [{"t": "Reglugerð 787/1998", "u": "https://files.reglugerd.is/pdf/0787-1998/current"}]},
 {"codes": ["SVEFN"], "t": "Heilsuvera um öryggi í svefnumhverfi barna: kerra, vagn og bílstóll eru aðeins svefnstaður undir eftirliti, og ungbarn sefur annaðhvort í svefnpoka eða undir barnasæng, ekki hvoru tveggja. Lesið 4. desember 2026.",
  "links": [{"t": "Öryggi í svefnumhverfi barna", "u": "https://www.heilsuvera.is/efnisflokkar/fyrirbyggjandi/slysavarnir-barna/oryggi-i-svefnumhverfi-barna/"}]},
]

# Breytingar á atriðum sem voru til. Lyklar: n heiti, m skýring, v sannprófun, q viðmið (None fellir það), t þrep, k tegund, s heimildir.
EDITS = {
 # ---------- Almennt orðalag í stað lýsingar á einu heimili
 "V01-1-01": {"m": "Minnst 3 L á mann á dag til drykkjar (Rauði krossinn). Listinn telur geymt vatn í mest 14 daga. Eftir það þarf vatnsból og prófaða hreinsun.", "s": ["AV", "RK", "Mat"]},
 "V01-1-02": {"q": "2 h stk.", "m": "Tvö ílát hið minnsta: annað til að sækja vatn og hitt til að geyma það. Stærð sem fullorðinn ber með aðra hönd lausa."},
 "V02-1-02": {"q": "2 h stk.", "m": "Einn þar sem dósirnar eru geymdar og annar til vara.",
              "v": "Opna dós af þeirri gerð sem heimilið á. Sá sem er einn heima með börn finnur opnarann."},
 "V07-1-01": {"n": "FM-útvarp á rafhlöðum, og annað með sveif eða sólarhleðslu til vara", "q": "2 h stk.",
              "v": "Finna Rás 1 eða Rás 2 þar sem búið er og skrá staðbundna tíðni á pappír. Prófa móttöku þar sem hún er verst í húsinu og finna betri stað ef það þarf."},
 "V03-1-01": {"v": "Máta ull eða önnur hlý lög, húfur og vettlinga. Skrá næturbúnað sem hæfir aldri hvers barns. Halda þurru og aðgengilegu."},
 "V03-1-02": {"v": "Velja rými sem hentar hópnum og halda flóttaleið opinni. Allir fullorðnir kunna að lesa mæli og vita hvert má fara ef skjól dugar ekki. Mælir sem geymir lægsta og hæsta hita sýnir hvað gerðist yfir nóttina."},
 "V03-2-01": {"m": "Svefnpláss og aðgengi fyrir allan hópinn"},
 "V03-4-01": {"v": "Meta hita og raka í raunhúsnæði, ásamt eldsneyti ef við á, viðhaldi og flutningi. Sumarnotkun húss sannar ekki vetrargetu."},
 "V04-1-02": {"v": "Prófa á símum allra fullorðinna. Skrá raunhleðslu, rétta snúru og hversu lengi hún dugar í valinni notkun."},
 "V07-1-02": {"v": "112, nánustu tengiliðir, fundarstaður og heimildir um staðbundnar tilkynningar. Merkja dagsetningu og tungumál sem allir fullorðnir skilja."},
 "V08-1-01": {"m": "Burðarhæfur farangur og viðeigandi sæti fyrir hvert barn við akstur"},
 "V08-2-01": {"n": "Staðfest móttaka í nærskjóli og á varastað",
              "v": "Skrá leyfi, lykla, vetrarhita og færð. Æfa með aðalleiðina lokaða og finna nærkost sem gengur með börn."},
 "V08-2-02": {"m": "Sá farangur sem kemst fyrir með alla barnabílstóla í notkun"},
 "V09-1-03": {"m": "Virkar fyrir núverandi stærð og hreyfigetu hvers barns",
              "v": "Prófa stigann og útganginn með öllum börnunum. Skrá vettlinga, skó, uppáhaldsgrip og skiptiföt í aðgengilegri tösku."},
 "V09-2-01": {"n": "Umönnun þegar aðeins einn fullorðinn er heima", "m": "Samþykkt umönnun fyrir öll börnin á hverri nauðsynlegri vakt"},
 "V09-3-02": {"m": "Viðeigandi svefnpláss og stærð fyrir hvert barn"},
 "V10-1-02": {"m": "Staðsetning sýnd af öllum fullorðnum"},
 "V11-2-01": {"q": "1 h stk.", "m": "Skynjari sem hæfir rýminu, prófaður eftir leiðbeiningum. Einn hið minnsta, og einn á hverri hæð þar sem brennt er eða sofið."},
 "V11-2-02": {"v": "Gaskútar eru ekki geymdir í kjallara eða öðru rými neðan jarðhæðar. Fara yfir eldsneytisílát, staðsetningu og skilyrði við eiganda og slökkvilið áður en birgðir eru skipulagðar."},
 "V05-2-02": {"v": "Velja viðeigandi kennslu. Allir fullorðnir geta kallað eftir hjálp og fundið töskuna. Skrá 112 á pappír og hvernig næst í aðstoð án eigin síma."},
 "V08-1-04": {"v": "Prófa með börnunum á leiðinni sem verður notuð. Sleppa tösku ef hún tefur brottför við beina hættu."},
 "V02-3-01": {"v": "Telja aðeins það sem nýtist áður en gæði eða öryggi bregðast. Raki í geymslu, pláss og eldunarorka ráða vali á pakkningum."},
 "V02-3-02": {"v": "Fræ, hugmynd og plöntubakki leggja ekkert til matar í dag. Athuga hversu stóran hluta matseðils uppskeran nærir."},
 "V07-4-02": {"v": "Staðfesta endurheimt lykils og nýjustu samþykktrar útgáfu án skýjaþjónustu. Geyma lágmarksleiðbeiningar á pappír, lykilaðgang aðskilinn."},
 "X14-veidirettur": {"n": "Veiðiréttur staðfestur: hver á réttinn, er veiðifélag, og hvaða veiðarfæri og tími eru leyfð"},
 "X09-arvatn": {"n": "Á, sjór og vatn: fullorðinn er alltaf hjá börnum við vatnið",
                "m": "Sá sem gætir barna við vatn sækir ekki vatn eða vinnur önnur verk á meðan."},

 # ---------- Vatn
 "X01-1-01": {"m": "Uppgefin holustærð, hvort hún er algild (absolute), og ending í lítrum samkvæmt framleiðanda",
              "v": "Sía með algilda holustærð 1 míkron eða fínni tekur Giardia og Cryptosporidium, og 0,3 míkron eða fínni tekur líka bakteríur. Slíkar síur taka ekki veirur. Blaut sía sem frýs getur skemmst án þess að það sjáist. Prófa heima og sótthreinsa vatnið eftir síun.",
              "s": ["VAT", "HFERD", "Mat"]},
 "X01-2-03": {"v": "Til dæmis sía og suða, eða sía og töflur. Síun og sótthreinsun saman ná því sem hvor um sig nær ekki: sían tekur sníkjudýrin og sótthreinsunin veirurnar. Tvær leiðir sem nota sömu dælu, sama ból eða sama eldsneyti eru ein leið."},
 "X01-2-06": {"n": "Prófstrimlar fyrir vatn: klórleif, pH, nítrat og harka",
              "v": "Þeir sýna hvort klórinn er enn virkur eftir biðtímann. Strimill mælir aðeins það sem á honum stendur: hann greinir ekki örverur og hreinn strimill sannar ekki að vatn sé drykkjarhæft. Geyma þurrt, fylgjast með fyrningu og æfa aflestur á kranavatni."},
 "X01-3-01": {"n": "Grunnmæling á vatnsbóli hjá rannsóknarstofu",
              "v": "Heilbrigðisfulltrúar leiðbeina um töku vatnssýna og rannsóknarstofan leggur til rétt ílát. Biðja um E. coli, kólígerla, grugg, leiðni, pH og flúor. Skrá dag, árstíð og hvort sýnið er hrávatn eða hreinsað vatn. Ein niðurstaða lýsir einu sýni: mæla aftur eftir leysingar og flóð.",
              "s": ["VEITA", "NEYSL", "MATVAT", "Mat"]},
 "X01-3-05": {"v": "Fyrst er lesið á merkimiðann: styrkur, hvort varan er ilmefnalaus og hvort hún má fara í drykkjarvatn. CDC gefur 2 dropa í lítra af 5–9% klór, tvöfalt í gruggugu eða mjög köldu vatni, og 30 mínútna bið. Annar styrkur: fylgja merkingu eða nota töflur. Klór dofnar og á að vera yngri en ársgamall. Klór dugar ekki á efnamengun: þá er skipt um ból."},
 "X01-3-09": {"n": "Örverugreining: kólígerlar og E. coli",
              "m": "Sýni hjá rannsóknarstofu á meðan hún starfar, og heimapróf til vara: fjöldi prófa, ræktunarhiti og tími",
              "v": "Matís greinir kólígerla og E. coli í neysluvatni og leggur til dauðhreinsuð sýnaglös. Prófa bæði hrávatnið og hreinsaða vatnið, reglulega og eftir leysingar eða flóð. Hreint próf útilokar hvorki veirur né sníkjudýr og lýsir aðeins því sýni, svo hreinsunin heldur áfram.",
              "s": ["MATVAT", "NEYSL", "Mat"]},
 "X01-3-14": {"v": "Sækja, forhreinsa, sía, sótthreinsa og mæla. Skrá mínútur og nýtanlega lítra, hver leysir af í veikindum og hvað fellur niður annars staðar á meðan. Prófa líka þegar einn fullorðinn er með börnin: þá sækir enginn vatn."},
 "X01-4-04": {"v": "Aðeins vara sem er merkt til notkunar í drykkjarvatn, með öryggisblaði. EPA lýsir blöndun stofnlausnar úr kornuðum þurrklór. Sterkur oxari: geymist þurr og svalur í lokuðu íláti, fjarri eldsneyti, sýrum og börnum. Blanda aðeins eftir prentuðum leiðbeiningum. Ef merkinguna vantar er önnur aðferð notuð."},
 "X01-4-06": {"t": 3, "n": "Flúormæling í vatni eftir öskufall",
              "m": "Samið um mælingu hjá rannsóknarstofu, og fjöldi mælinga",
              "v": "Matís er með faggilta mælingu á flúoríði í vatni. Óstaðfest er hvort mælisett fyrir heimili fæst hér á landi. Án mælingar er öskumengað yfirborðsvatn ekki notað til drykkjar.",
              "s": ["MATFL", "ASKA", "Mat"]},
 "X01-4-07": {"n": "Vetraraðgengi að vatni: frostvarið inntak eða vatnstaka frá bakka",
              "m": "Vatnstaka prófuð í frosti, með tíma og lítrum, og varaból ef aðkoman er ótrygg",
              "v": "Fyrsti kostur er inntak sem frýs ekki eða vatnstaka frá öruggum bakka. Út á ís er ekki farið nema ísinn sé mældur og traustur, aldrei einn og alltaf með línu og mannbrodda. Ótryggur ís lokar þeirri leið og þá er farið á varaból. Slöngur og síur eru tæmdar eða geymdar inni svo þær frjósi ekki."},

 # ---------- Matur
 "X02-thrystisuda": {"n": "Þrýstiniðursuðutæki (pressure canner)",
                     "m": "Kjöt, fisk og grænmeti má aðeins sjóða niður undir þrýstingi vegna hættu á bótúlisma. Hraðsuðupottur til matseldar er ekki sjálfkrafa hæfur til niðursuðu: tækið þarf að vera gert til þess. Sultur og súrsað grænmeti þola vatnsbað.",
                     "s": ["USDA", "NCH"]},
 "X02-nidursuda": {"m": "Prentuð, prófuð aðferð fyrir hráefnið, krukkustærðina og tækið. Tími og þrýstingur ráðast af tæki og hæð yfir sjó. Skrá hverja lotu.", "s": ["NCH"]},
 "X02-kartoflur": {"m": "Uppistaðan í íslenskri heimaræktun. Geymast vetrarlangt í kaldri geymslu. Uppskeran bregst sum ár: sumarið 2024 fengu sumir bændur við Eyjafjörð innan við hálfa uppskeru. Áætlunin þarf að þola eitt slíkt ár.",
                   "s": ["KART", "Mat"]},
 "X02-utsaedi": {"m": "Mat. Tekið frá að hausti og aldrei borðað. Geymt frostlaust og látið spíra í birtu fyrir niðursetningu."},
 "X02-frystir": {"m": "Halda frystinum lokuðum og skrá hvenær rofið hófst og hitann í honum. Tími og hiti ráða því hvað má nýta."},
 "X02-gas": {"m": "Mat: um klukkustund á hellu á dag. Mældu eigin notkun og skráðu hana sem vikunotkun. Ársnotkun og það sem má geyma heima í einu eru tvær ólíkar tölur: sjá töfluna í Eldvörnum og öryggi.", "s": ["Mat", "GAS"]},
 "X02-hnetur": {"m": "Þrána með tímanum og þarf að velta. Heilar hnetur eru köfnunarhætta fyrir ung börn: smjör eða malað."},
 "X02-dvitamin": {"m": "Að vetri myndar húðin ekkert D-vítamín af sól á Íslandi. Dagskammtur er sá sem stendur á umbúðunum. Kerfið reiknar ekki skammta."},
 "X02-cvitamin": {"m": "Korn og baunir gefa ekkert C-vítamín. Kartöflur, kál, spírur og skarfakál gera það. Dagskammtur er sá sem stendur á umbúðunum."},
 "X02-fjolvitamin": {"m": "Grunnforða af korni, baunum, sykri, olíu og mjólkurdufti vantar kalk og A-, C-, B12- og E-vítamín. Dagskammtur er sá sem stendur á umbúðunum."},
 "X02-neydarskammtar": {"m": "Mat: þrjár máltíðir á dag í þrjá daga. Aðeins það sem viðkomandi getur borðað, og vatn og eldun sem máltíðin þarf fylgir með."},

 # ---------- Hiti og orka
 "X03-gasofn": {"n": "Gasofn sem framleiðandi ætlar til notkunar inni, með súrefnisvara",
                "m": "Aðeins tæki sem er gert fyrir rýmið, með loftun og kolmónoxíðskynjara. Útigrill, prímus og hitarar til útinota hita aldrei hús. Ef örugg hitun fæst ekki er farið í annað skjól.", "s": ["CO", "GAS"]},
 "X03-tjaldhitun": {"n": "Hlýja í tjaldi eða skála: einangrun og þurr svefnbúnaður fyrst",
                    "m": "Brennslutæki eru ekki notuð í svefntjaldi. Í skála aðeins tæki sem er gert fyrir rýmið, með loftun og kolmónoxíðskynjara.", "s": ["CO", "Mat"]},
 "X03-steinoliuofn": {"m": "Aðeins gerð sem er ætluð til notkunar inni, með loftun og kolmónoxíðskynjara. Eldsneytið er geymt utan íbúðarrýmis.", "s": ["CO", "Mat"]},
 "X03-kamina": {"m": "Uppsetning og reykháfur eftir byggingarreglum, skoðað af fagmanni."},
 "X03-eldividur": {"m": "Mældu notkun á köldum degi og skráðu hana sem vikunotkun. Þá reiknast bæði viðmiðið og hve lengi viðurinn endist."},
 "X03-gasfordi": {"m": "Notkun ofnsins á klukkustund × klukkustundir á dag. Skráðu hana sem vikunotkun. Geymslumörk á gasi eru í töflunni í Eldvörnum og öryggi."},
 "X04-kertabirgdir": {"n": "Kerti til vara", "q": "20 h stk.", "m": "Mat. Varabirgðir, ekki aðallýsing: rafhlöðuljós koma fyrst. Alltaf í lukt eða stjaka sem veltur ekki, og aldrei án eftirlits."},
 "X04-hnapparafhlodur": {"m": "Geymdar þar sem börn ná ekki til, nýjar jafnt sem notaðar. Hnapparafhlaða sem barn gleypir er lífshættuleg. Athuga að rafhlöðuhólf lokist tryggilega."},
 "X04-alagslisti": {"m": "Fyrir hvert tæki: afl, stundir á dag og orka á dag. Síðan röðin: hvað fær afl fyrst þegar vatnsdæla, hiti, frystir og fjarskipti keppa um það sama."},
 "X04-hladanlegar": {"m": "Í þeim stærðum sem forgangstækin nota. Rafhlaða í rangri stærð gagnast engum."},
 "X04-hofudljos": {"q": "1 a stk.", "m": "Eitt á hvern fullorðinn, og barnaljós eftir aldri."},

 # ---------- Heilsa og hreinlæti
 "X05-saralokun": {"m": "Þegar hjálp er innan seilingar er hún sótt: 112. Djúp sár, sár sem hættir ekki að blæða úr og bit þurfa faglegt mat. Þetta er færni fyrir þann tíma þegar engin hjálp fæst."},
 "X06-brennsla": {"m": "Meðan sorphirða starfar fer úrgangur þangað eftir reglum sveitarfélagsins. Þetta á við þegar hún er hætt: aðeins hreinn pappír og ómeðhöndlað timbur, fjarri húsum og gróðri. Aldrei plast, málað timbur eða gagnvarið."},
 "X06-losunarstadur": {"m": "Meðan fráveita eða móttaka starfar er hún notuð. Annars: minnst 30 m frá vatnsbóli og neðan við það, fjarri leiksvæði, merkt og hulið.", "s": ["SPHERE", "Mat"]},
 "X06-hrae": {"m": "Meðan móttaka starfar gilda reglur hennar. Annars: fjarri vatni og neðan við vatnsból, og nógu djúpt til að dýr grafi það ekki upp."},
 "X06-klor": {"m": "Styrkur og notkun standa á umbúðunum. Dofnar á um það bil ári og þarf að velta."},
 "X07-amatorleyfi": {"m": "Hlusta má hver sem er. Að senda á amatörtíðnum krefst leyfis, og leyfið er bundið við mann en ekki tæki."},

 # ---------- Samgöngur og börn
 "X08-ferdafordi": {"n": "Eldsneyti fyrir leiðina milli A og B og varaleiðina, með ríflegum afgangi",
                    "m": "Settu þitt viðmið í lítrum eftir eyðslu bílsins með farm í vetrarfærð. Það sem er geymt utan tanks fer eftir reglum um geymslu eldsneytis: sjá Eldvarnir og öryggi."},
 "X08-brusar": {"m": "Aðeins brúsar sem eru gerðir fyrir eldsneytið. Magnið sem má geyma ræðst af húsnæðinu."},
 "X09-einnotableyjur": {"q": "6 bd<14 stk.", "m": "Mat: sex á dag á hvert bleyjubarn, talið í mest tvær vikur. Mældu eigin notkun. Lengri tími kallar á taubleyjur. Merktu „Á ekki við“ ef ekkert barn notar bleyjur."},
 "X09-taubleyjur": {"m": "Mat: um 25 stykki á barn duga milli þvotta. Þvottur krefst vatns, hita og þurrkunar: prófa heila lotu."},
 "X09-ungbarnablanda": {"n": "Ungbarnablanda fyrir barn sem fær blöndu, og til vara fyrir brjóstabarn",
                        "m": "Miðað við það sem barnið fær venjulega. Duft er aðeins blandað í öruggt vatn. Tilbúin fljótandi blanda þarf ekkert vatn. Merktu „Á ekki við“ ef ekkert ungbarn er í hópnum."},
 "X09-barnasvefnpoki": {"n": "Hlýr svefnbúnaður sem hæfir aldri barnsins",
                        "m": "Ungbarn sefur í svefnpoka eða undir barnasæng, ekki hvoru tveggja. Kerra, kerrupoki og bílstóll eru ekki svefnstaður án eftirlits.", "s": ["SVEFN", "Mat"]},

 # ---------- Eldvarnir og öryggi
 "X11-slokkvitaeki": {"m": "Mat: þrjú hið minnsta. Fjöldi og gerð ráðast af húsinu. Þrýstimælir skoðaður árlega."},
 "X11-gaskutar": {"n": "Gaskútar geymdir rétt, og slöngur og þrýstijafnarar skoðaðir",
                  "m": "Uppréttir og skorðaðir. Ekki í kjallara eða rými neðan jarðhæðar. Mest 11 kg af gasi inni í íbúð eða sumarhúsi. Úti í læsanlegum skáp með loftopum efst og neðst.", "s": ["GAS"]},
 "X11-loftun": {"n": "Bruni innandyra: aðeins tæki sem eru gerð til þess, og loftun. Regla sem allir kunna",
                "m": "Prímus, grill og rafstöð eru aðeins notuð úti. Kolmónoxíðskynjari er viðbótarvörn, ekki leyfi.", "s": ["CO"]},
 "X11-flottastigi": {"n": "Flóttaleið af efri hæð: stigi sem er gerður til þess",
                     "m": "Ræðst af húsinu, börnum og hreyfigetu. Kaðall er ekki flóttaleið fyrir börn. Æft með öllum."},
 "X11-eldgos": {"n": "Eldgos: aska og gas eru tvennt ólíkt",
                "m": "Rykgríma og gleraugu verja gegn ösku en ekki gasi. Við gasmengun: inn, gluggar lokaðir, slökkt á loftræstingu og fyrirmælum almannavarna fylgt. Vatnsból varin fyrir ösku.", "s": ["GOS", "ASKA"]},
 "X11-isoryggi": {"m": "Fyrsti kostur er leið á landi. Ís er aðeins farinn ef hann er mældur og traustur, aldrei einn."},

 # ---------- Skipti og samvinna
 "X12-faernisala": {"n": "Færni sem hópurinn getur boðið öðrum: viðgerðir, hleðsla, vatnshreinsun, mölun, aðhlynning og kennsla",
                    "m": "Hver ákveður sjálfur hvað hann býður. Lögvernduð störf, til dæmis lækningar og raflagnir, eru á hendi þeirra sem hafa réttindin meðan þau kerfi starfa.", "s": ["SELCO", "Mat"]},
 "X13-nagrannar": {"n": "Nágrannar við A og B þekktir með nafni, og hvað hver vill leggja til",
                   "m": "Aðeins það sem fólk býður sjálft. Enginn skráir eigur annarra að þeim forspurðum.", "s": ["PV", "Mat"]},

 # ---------- Veiðar
 "X14-kraeklingur": {"m": "Aðeins úr svæði með gilda vöktun Matvælastofnunar. Niðurstaða gildir mest í 12 daga að sumri og fjórar vikur að vetri. Án vöktunar er óvíst hvort þörungaeitur er í skelinni, og gamla reglan um mánuði með r dugar ekki.", "s": ["SKEL"]},
 "X14-sjoreglur": {"m": "Öllum heimil með sjóstöng og handfæri án sjálfvirkni. Aflinn er aðeins til eigin neyslu: hann má hvorki selja né fénýta á annan hátt, og fer því ekki í skipti.", "s": ["SJOR", "SJLOG"]},
 "X14-eggjataka": {"m": "Veiðikort þarf ekki til eggjatöku. Rétturinn fylgir landi og hefð og nær aðeins til þeirra tegunda sem lögin leyfa. Staðfestu tegund, svæði og tíma áður en tekið er."},
 "X14-silunganet": {"n": "Silunganet í nokkrum möskvastærðum, þar sem netaveiði er heimil",
                    "m": "Veiðiréttur einn dugar ekki: veiðifélag og reglur svæðisins ráða því hvort net eru leyfð, hvar og hvenær.", "s": ["LAX", "Mat"]},
 "X14-skotvopnaleyfi": {"m": "20 ára aldur, námskeið og leyfi lögreglustjóra. Leyfið er bundið við manninn sem hefur það. Leyfisnúmer og vopnaskrá eru ekki skráð hér."},
 "X14-veidikort": {"m": "Skylt við veiðar á villtum fuglum og spendýrum. Bundið við mann og endurnýjað árlega."},
 "X14-byssuskapur": {"m": "Lagaskylda. Húsið er læst þegar enginn er heima og óviðkomandi ná ekki til vopnanna.", "s": ["VOPN", "VVAR"]},

 # ---------- Öryggi og sjálfsvörn
 "X15-valdbeiting": {"n": "Enginn í hópnum getur veitt öðrum leyfi til valdbeitingar",
                     "m": "Fyrst er fólki komið í skjól og kallað eftir hjálp. Neyðarvörn ræðst af atvikum hverju sinni samkvæmt 12. gr. almennra hegningarlaga, ekki af samþykkt hóps.", "s": ["HGL"]},
 "X15-sorp": {"n": "Umbúðir og sorp sýna hvað er til: geymt inni eða í lokuðum ílátum þar til það er losað",
              "m": "Um losun og förgun, sjá Hreinlæti."},
 "X15-myrkuraefing": {"n": "Hópurinn ratar um húsið og lóðina í myrkri",
                      "m": "Æft á þekktri leið með dauft ljós til taks og útgönguleiðir auðar. Börn æfa með fullorðnum."},
 "X15-barnaaetlun": {"n": "Fullorðinn fer til barnanna þegar merki er gefið: hver, hvert og hver tekur við",
                     "m": "Ung börn bera enga ábyrgð á eigin undankomu. Áætlunin gengur líka þegar aðeins einn fullorðinn er heima."},
 "X15-leyfi": {"k": "Áætlun", "n": "Leyfi fullorðinna í gildi: skotvopnaleyfi og veiðikort (sjá Veiðar)",
               "m": "Hér er aðeins merkt hvort leyfin eru í gildi. Leyfisnúmer, vopnaskrá og geymslustaður eiga ekki heima í kerfinu."},
 "X15-vakttalstodvar": {"k": "Áætlun", "n": "Boðleið vaktar prófuð: talstöðvar og varaleið (tækin eru talin í Fjarskiptum)"},
 "X15-blaedingasett": {"k": "Áætlun", "n": "Blæðingasett á vísum stað við höndina (búnaðurinn er talinn í Heilsu)"},
 "X15-brottfarartilbuin": {"k": "Áætlun", "n": "Burðartöskur og bíll tilbúin til brottfarar (talið í Samgöngum)"},
 "X15-ikveikjuvorn": {"n": "Varnir gegn íkveikju: slökkvitæki við útganga og vatn tiltækt (tækin eru talin í Eldvörnum)"},
 "X15-skapalyklar": {"m": "Eigandi sér til þess að óviðkomandi nái ekki til vopnanna, og húsið er læst þegar enginn er heima.", "s": ["VOPN", "VVAR"]},
 "X15-veidivopn": {"m": "Skotvopn og skotfæri eru geymd í aðskildum læstum hirslum. Notkun til varnar ræðst af neyðarvarnarreglunni.", "s": ["VOPN", "VVAR", "HGL"]},
 "X15-personuvidvorun": {"q": "1 a stk."},
}

# Leiðréttingar á viðmiðunartöflum: (tafla, heiti raðar) -> ný röð (heiti, dálkur 2, dálkur 3, heimildir). None fellir röðina.
REF_ROWS = {
 ("1", "Sía, 1 míkron eða fínni"): ("Sía, 1 míkron eða fínni", "Sía með algilda (absolute) holustærð 1 míkron eða fínni tekur Giardia og Cryptosporidium. 0,3 míkron eða fínni tekur líka bakteríur.",
     "Slíkar síur taka ekki veirur og engin efni. Uppgefin nafnstærð segir minna en algild stærð. Sía fyrst og sótthreinsa svo.", ["VAT", "HREINS", "HFERD"]),
 ("1", "Klór, ilmefnalaus"): ("Klór, ilmefnalaus", "Drepur bakteríur og veirur. Lesa styrkinn á merkimiðanum fyrst. CDC: 2 dropar í lítra af 5–9% klór eða 10 dropar af 1% klór, og 30 mínútna bið.",
     "Drepur ekki Cryptosporidium. Tvöfaldur skammtur í gruggugu, lituðu eða mjög köldu vatni. Nota klór sem er yngri en ársgamall.", ["VAT", "EPA"]),
 ("1", "Klórdíoxíðtöflur"): ("Klórdíoxíðtöflur", "Drepa bakteríur og veirur og virka vel á Giardia.",
     "Virka aðeins að hluta á Cryptosporidium. Fylgja merkingu um skammt og biðtíma.", ["VAT", "HFERD"]),
 ("1", "Flúor eftir öskufall"): ("Flúor eftir öskufall", "Eiming og öfug osmósa taka mestan hluta flúors. Matís mælir flúoríð í vatni.",
     "Suða og klór fjarlægja ekki uppleyst sölt og venjulegar síur ekki heldur.", ["FLUOR", "EPA", "HREINS", "MATFL"]),
 ("14", "Fuglar og villt spendýr"): ("Fuglar og villt spendýr", "Veiðikort, og skotvopnaleyfi þegar skotvopn er notað. Landeigandi einn má veiða á eigin landi. Á afréttum og almenningum mega íslenskir ríkisborgarar og þeir sem eiga hér lögheimili veiða.",
     "Veiðitímar ráðast af reglugerð hvers árs.", ["VEIDI"]),
 ("14", "Egg"): ("Egg", "Eggjataka telst til veiða en krefst ekki veiðikorts.", "Aðeins þar sem hefð og réttur er fyrir, og aðeins þær tegundir sem lögin leyfa.", ["VEIDI"]),
 ("14", "Sjór"): ("Sjór", "Öllum er heimilt að veiða til eigin neyslu með sjóstöng og handfæri án sjálfvirkni.",
     "Aflann má hvorki selja né fénýta á annan hátt. Hann fer því ekki í skipti.", ["SJOR", "SJLOG"]),
 ("14", "Lax og silungur"): ("Lax og silungur", "Veiðiréttur fylgir landi.", "Kannaðu hvort veiðifélag fer með réttinn og hvaða veiðarfæri og tími eru leyfð. Net þurfa sérstaka heimild.", ["LAX"]),
 ("15", "Neyðarvörn"): ("Neyðarvörn", "Verk sem er nauðsynlegt til að verjast eða afstýra ólögmætri árás, sem er hafin eða vofir yfir, er refsilaust.",
     "Vörnin má ekki vera augljóslega hættulegri en árásin og tjónið sem af henni mátti vænta gaf tilefni til. Matið fer fram eftir á, hjá lögreglu og dómstólum.", ["HGL"]),
 ("15", "Farið út fyrir mörkin"): ("Farið út fyrir mörkin", "Þeim sem fer út fyrir mörk neyðarvarnar af því að hann varð svo skelfdur eða forviða að hann gat ekki fullkomlega gætt sín er ekki refsað.",
     "Undantekning sem dómstóll metur eftir á. Enginn getur reiknað með henni fyrir fram.", ["HGL"]),
 ("15", "Skotvopn"): ("Skotvopn", "Leyfi lögreglustjóra, 20 ára aldur og námskeið.",
     "Geymd í viðurkenndum byssuskáp og skotfæri í sér læstri hirslu. Óviðkomandi mega ekki ná til vopnanna og húsið er læst þegar enginn er heima. Flutt óhlaðin í umbúðum.", ["VOPN", "VVAR"]),
 ("15", "Bannað að eiga"): ("Bönnuð vopn", "Óheimilt er að eignast eða hafa í vörslum sínum piparúða, táragas og önnur gasvopn, rafmagnsvopn, kylfur sem ekki eru ætlaðar til íþrótta, fjaðrahnífa, lásboga og slöngubyssur.",
     "Hnífar með lengra blað en 12 cm eru aðeins leyfðir til heimilis eða vinnu.", ["VOPN"]),
 ("15", "Skotheld vesti og hjálmar"): ("Skotheld vesti og hjálmar", "Aðeins með leyfi lögreglustjóra.", "Vinnuhjálmur og hlífðargleraugu eru ekki slíkur búnaður.", ["VOPN"]),
}
# Nýjar raðir, bætt aftast í töflu.
REF_ADD = {
 "14": [
  ("Selur", "Allar selveiðar eru bannaðar nema með sérstöku leyfi Fiskistofu til eigin nytja.", "Leyfið gildir eitt almanaksár og sótt er um haustið á undan. Sala á sel og selaafurðum er bönnuð.", ["SEL"]),
  ("Skelfiskur", "Tínsla til eigin neyslu er á eigin ábyrgð.", "Aðeins úr svæði með gilda vöktun Matvælastofnunar: mest 12 dagar að sumri og fjórar vikur að vetri.", ["SKEL"]),
 ],
}
REF_NOTE = {
 "1": "Skammtar eru úr leiðbeiningum CDC. Merkimiði vörunnar gengur fyrir töflunni, og fyrirmæli veitu eða heilbrigðiseftirlits fyrir hvoru tveggja.",
}
SOURCE_TEXT = {
 "HGL": "Almenn hegningarlög nr. 19/1940, 12. gr. um neyðarvörn og 13. gr. um neyðarrétt.",
}

# Nýjar töflur. {GRAINS} o.s.frv. eru reiknuð úr listanum í finish().
REF_NEW = {
 "2": {"title": "Matur: hvernig viðmiðin eru sett saman", "cols": ["Hluti", "Viðmið listans", "Athugið"],
  "note": "Viðmiðin eru tillaga, ekki matseðill. Þín eigin vikunotkun gengur fyrir þegar þú skráir hana á atriði.",
  "rows": [
   ("Korn", "{GRAINS} á fullorðinn á dag samtals: mjöl, hrísgrjón, hafrar og pasta, og heilt korn frá þriggja mánaða þrepi.", "Ársforði samfélaga sem halda slíkan forða: 181 kg af korni á fullorðinn. Heilt korn geymist lengst en kallar á kvörn.", ["LDS"]),
   ("Baunir, fita og sykur", "{BEANS} af baunum, {OIL} af olíu og {SUGAR} af sykri eða hunangi á dag.", "Ársforðinn: 27 kg baunir, 9 L olía og 27 kg sykur. Olía þránar og þarf að velta.", ["LDS"]),
   ("Það sem grunnforðann vantar", "Dósamatur, harðfiskur, ávextir, lýsi og vítamín.", "Korn, baunir, sykur, olía og mjólkurduft gefa næga orku en vantar kalk og A-, C-, B12- og E-vítamín.", ["LDS"]),
   ("Orka", "Viðmið listans gefa um {KCAL2} kcal á fullorðinn á dag á tveggja vikna þrepi og um {KCAL3} frá þriggja mánaða þrepi.", "Lágmark í neyðaraðstoð er 2.100 kcal á mann á dag. Erfiðisvinna í kulda kallar á meira.", ["SPHERE", "Mat"]),
   ("Börn", "Barn telst hluti af fullorðnum í mat. Hlutfallið stillir þú undir Hópur.", "Sjálfgefið er 0,7. Ung börn þurfa minna og unglingar jafn mikið og fullorðnir.", ["Mat"]),
   ("Vatn og eldun", "Þurrmatur er aðeins matur ef vatn og eldun fylgja.", "Baunir og heilt korn þurfa langa suðu. Þrýstipottur og suðukassi spara eldsneyti.", ["Mat"]),
  ]},
 "11": {"title": "Gas og bruni innandyra: mörkin", "cols": ["Efni", "Reglan", "Athugið"],
  "note": "Úr tæknileiðbeiningum um F-gas á heimilum og leiðbeiningum um kolmónoxíð. Tæknileiðbeiningar eru ekki lagatexti. Slökkvilið svarar um einstök hús.",
  "rows": [
   ("Gaskútar inni", "Mest 11 kg af gasi inni í íbúð eða sumarhúsi.", "Kútar standa uppréttir og eru skorðaðir.", ["GAS"]),
   ("Kjallari", "Gaskútar eru ekki geymdir í kjallara eða rými neðan jarðhæðar.", "Gasið er þyngra en loft og safnast fyrir. Slökkviliðsstjóri getur veitt undanþágu.", ["GAS"]),
   ("Bílskúr og geymsla", "Allt að 11 kg í vel loftræstum bílskúr og 5 kg í geymslu í fjölbýli.", "", ["GAS"]),
   ("Úti", "Varið fyrir veðri og óviðkomandi, til dæmis í læsanlegum skáp með loftopum efst og neðst.", "", ["GAS"]),
   ("Tæki til útinota", "Prímus, gasgrill, útihitarar og rafstöðvar eru aðeins notuð úti.", "Aldrei í íbúð, kjallara, bílskúr eða tjaldi. Kolmónoxíð er lyktarlaust.", ["CO"]),
   ("Kolmónoxíðskynjari", "Viðbótarvörn þar sem brennt er inni.", "Skynjari gerir tæki til útinota ekki öruggt inni.", ["CO"]),
  ]},
}

# Nauðsynjar fyrir greininguna „Hvað brestur fyrst?“. eq: búnaður, einn dugar. all: rekstrarvörur, sú sem fyrst þrýtur ræður.
# alt: eldsneyti sem leggst saman. per: eitt á mann. cover: lausn sem endurnýjar sig ef hún er prófuð á staðnum. skip: þá þarf ekki rekstrarvörurnar.
NEEDS = [
 {"id": "vatn", "c": 1, "n": "Drykkjarvatn", "mode": "water", "store": ["V01-1-01"], "src": ["X01-2-01"]},
 {"id": "matur", "c": 2, "n": "Matur", "mode": "kcal"},
 {"id": "eldun", "c": 2, "n": "Eldun án rafmagns", "eq": ["X02-1-01", "X02-eldavel", "X03-kamina"], "alt": ["X02-gas", "X03-eldividur"]},
 {"id": "hiti", "c": 3, "n": "Hiti án veiturafmagns", "eq": ["X03-gasofn", "X03-kamina", "X03-steinoliuofn"], "alt": ["X03-gasfordi", "X03-eldividur"]},
 {"id": "svefn", "c": 3, "n": "Hlýr svefnbúnaður", "per": ["X03-svefnpoki"], "eq": ["V03-1-01"]},
 {"id": "ljos", "c": 4, "n": "Ljós", "eq": ["V04-1-01", "X04-hofudljos", "X04-vasaljos", "X04-luktir", "X04-solarljos", "X04-oliulampi"]},
 {"id": "hreinl", "c": 6, "n": "Sápa og salernispappír", "all": ["X06-sapa", "X06-salernispappir"]},
 {"id": "salerni", "c": 6, "n": "Salerni án fráveitu", "eq": ["X06-fotusalerni", "X06-kamar", "X06-moltusalerni", "V06-2-01"],
  "all": ["X06-salernispokar", "X06-thekjuefni"], "skip": ["X06-kamar", "X06-moltusalerni"]},
 {"id": "bleyjur", "c": 9, "n": "Bleyjur", "all": ["X09-einnotableyjur"], "cover": ["X09-taubleyjur"], "kids": 1},
 {"id": "bod", "c": 7, "n": "Útvarp og boð", "eq": ["V07-1-01", "X07-stuttbylgja"]},
]


def _fmt(x, unit):
    """0.5 kg -> '500 g'."""
    if x < 1: return ("%d %s" % (round(x * 1000), {"kg": "g", "L": "ml"}[unit]))
    return ("%s %s" % (("%.1f" % x).replace(".", ",").rstrip("0").rstrip(","), unit))


def finish(items, groups, ref, sources, parse_target):
    by_id = {it["id"]: it for it in items}
    all_codes = set(c for s in sources for c in s["codes"]) | {"Mat"}

    # Sameinuð atriði hverfa af listanum. Það sem tekur við er til.
    for old, new in ALIAS.items():
        assert old in by_id and new in by_id, (old, new)
    items[:] = [it for it in items if it["id"] not in ALIAS]
    by_id = {it["id"]: it for it in items}

    for iid, e in EDITS.items():
        assert iid in by_id, "óþekkt atriði í EDITS: " + iid
        it = by_id[iid]
        for k, v in e.items():
            if k == "q":
                if v is None: it.pop("q", None)
                else: it["q"] = parse_target(v, iid)
            elif k == "k":
                assert v in ("Birgðir", "Búnaður", "Færni", "Áætlun"); it["k"] = v
            elif k == "t":
                assert v in (1, 2, 3, 4); it["t"] = v
            elif k == "s":
                for c in v: assert c in all_codes, (iid, c)
                it["s"] = list(v)
            else:
                assert k in ("n", "m", "v"), (iid, k); it[k] = v

    # Matur í geymslu: barn telst hluti af fullorðnum. Önnur dagsviðmið eru á mann.
    for it in items:
        if it["c"] == 2 and it.get("g") == "geym" and it.get("q") and it["q"][1] == "pd":
            it["q"][1] = "ed"

    # Viðmiðunartöflur.
    for (c, name), row in REF_ROWS.items():
        rows = ref[c]["rows"]
        ix = [i for i, r in enumerate(rows) if r["n"] == name]
        assert len(ix) == 1, (c, name)
        if row is None: del rows[ix[0]]
        else:
            for code in row[3]: assert code in all_codes, code
            rows[ix[0]] = {"n": row[0], "a": row[1], "l": row[2], "s": row[3]}
    for c, add in REF_ADD.items():
        for row in add:
            for code in row[3]: assert code in all_codes, code
            ref[c]["rows"].append({"n": row[0], "a": row[1], "l": row[2], "s": row[3]})
    for c, note in REF_NOTE.items(): ref[c]["note"] = note

    def rate(iid): return by_id[iid]["q"][0]
    grains = ["X02-hveiti", "X02-hrisgrjon", "X02-hafrar", "X02-pasta", "X02-hveitikorn"]
    kcal = lambda tier: sum(it["q"][0] * it["kc"] for it in items if it.get("kc") and it.get("q") and it["q"][1] == "ed" and it["t"] <= tier)
    th = lambda n: "{:,}".format(int(round(n / 100.0) * 100)).replace(",", ".")
    fill = {"GRAINS": _fmt(sum(rate(i) for i in grains), "kg"), "BEANS": _fmt(rate("X02-baunir"), "kg"), "OIL": _fmt(rate("X02-olia"), "L"),
            "SUGAR": _fmt(rate("X02-sykur"), "kg"), "KCAL2": th(kcal(2)), "KCAL3": th(kcal(3))}
    for c, r in REF_NEW.items():
        assert c not in ref, c
        rows = []
        for row in r["rows"]:
            for code in row[3]: assert code in all_codes, code
            rows.append({"n": row[0], "a": row[1].format(**fill), "l": row[2], "s": row[3]})
        ref[c] = {"title": r["title"], "note": r["note"], "cols": r["cols"], "rows": rows}

    for s in sources:
        for code in s["codes"]:
            if code in SOURCE_TEXT: s["t"] = SOURCE_TEXT[code]

    # Nauðsynjar: öll auðkenni verða að vera til, og rekstrarvörur verða að vera teljanlegar.
    for nd in NEEDS:
        for key in ("store", "src", "eq", "all", "alt", "per", "cover", "skip"):
            for iid in nd.get(key, []):
                assert iid in by_id, "óþekkt atriði í NEEDS: %s (%s)" % (iid, nd["id"])
    return {"alias": dict(ALIAS), "needs": NEEDS}
