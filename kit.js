// Velgere for sko, klær, hjelm og sykkelcomputer. Samme motor: noen få valg -> regler gir «passer fordi»,
// skrevne tester gir kvalitet, pris sammenlignes med produkter på samme nivå. Data: data/klaer.json (export_klaer.py).
// Tekst fra butikker og testsider settes alltid gjennom esc().
(() => {
const $ = id => document.getElementById(id);
const esc = t => String(t ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const safe = u => /^https:\/\//.test(u || '') ? u : '#';
const kr = n => Math.round(n).toLocaleString('nb-NO') + ' kr';
const P = 'fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"';
const I = {
  road:`<svg viewBox="0 0 32 32" ${P}><path d="M12 28l3-24M20 28l-3-24M16 9v2M16 15v2M16 21v3"/></svg>`,
  gravel:`<svg viewBox="0 0 32 32" ${P}><path d="M3 24c5-1 7-6 13-6s8 5 13 6"/><circle cx="9" cy="27" r="1"/><circle cx="16" cy="25" r="1"/><circle cx="23" cy="27" r="1"/></svg>`,
  mtb:`<svg viewBox="0 0 32 32" ${P}><path d="M3 26l8-12 5 6 4-5 9 11z"/><path d="M11 14l2-3"/></svg>`,
  flat:`<svg viewBox="0 0 32 32" ${P}><rect x="6" y="12" width="20" height="8" rx="2"/><path d="M10 12v-2M16 12v-2M22 12v-2M10 20v2M16 20v2M22 20v2"/></svg>`,
  city:`<svg viewBox="0 0 32 32" ${P}><path d="M4 28V12l7-4v20M11 28V6h10v22M21 28V14h7v14M14 10h4M14 14h4M14 18h4"/></svg>`,
  snow:`<svg viewBox="0 0 32 32" ${P}><path d="M16 4v24M5.6 10l20.8 12M5.6 22L26.4 10M12 6l4 3 4-3M12 26l4-3 4 3"/></svg>`,
  aero:`<svg viewBox="0 0 32 32" ${P}><path d="M3 20c4-8 14-11 26-6-6 1-9 4-11 8z"/><path d="M4 12h6M2 16h5"/></svg>`,
  bunn:`<svg viewBox="0 0 32 32" ${P}><path d="M11 3v6M21 3v6M9 9h14l1 11-5 1-3-6-3 6-5-1z"/></svg>`,
  troye:`<svg viewBox="0 0 32 32" ${P}><path d="M11 4l-6 4 3 6 3-2v16h10V12l3 2 3-6-6-4c-1 2-3 3-5 3s-4-1-5-3z"/></svg>`,
  jakke:`<svg viewBox="0 0 32 32" ${P}><path d="M11 4l-6 4v18h6M21 4l6 4v18h-6M11 4l5 5 5-5M16 9v19M11 28h10"/></svg>`,
  regn:`<svg viewBox="0 0 32 32" ${P}><path d="M8 16a8 8 0 0116 0zM16 16v9a2 2 0 01-4 0"/><path d="M8 5l-1 3M16 3l-1 3M24 5l-1 3"/></svg>`,
  tights:`<svg viewBox="0 0 32 32" ${P}><path d="M10 3h12l1 25h-5l-2-15-2 15H9z"/></svg>`,
  varmere:`<svg viewBox="0 0 32 32" ${P}><path d="M8 5h7l1 22h-6zM19 5h5l-1 22h-5"/><path d="M9 9h6M19 9h5"/></svg>`,
  hender:`<svg viewBox="0 0 32 32" ${P}><path d="M10 28v-9l-3-5 2-1 3 3V6a1.5 1.5 0 013 0v7-9a1.5 1.5 0 013 0v9-7a1.5 1.5 0 013 0v8-5a1.5 1.5 0 013 0v10l-3 9z"/></svg>`,
  sokk:`<svg viewBox="0 0 32 32" ${P}><path d="M12 3h8v13l4 5a4 4 0 01-6 5l-7-7a4 4 0 01-1-3V3z"/><path d="M12 8h8"/></svg>`,
  base:`<svg viewBox="0 0 32 32" ${P}><path d="M11 5l-5 3v20h20V8l-5-3c-1 2-3 3-5 3s-4-1-5-3z"/><path d="M10 13h12M10 18h12M10 23h12"/></svg>`,
  overs:`<svg viewBox="0 0 32 32" ${P}><path d="M5 22c3 0 6-1 8-5V5h8v10c2 1 6 2 7 5v5H5z"/><path d="M13 10h8"/></svg>`,
  lue:`<svg viewBox="0 0 32 32" ${P}><path d="M6 22a10 10 0 0120 0zM5 22h22v4H5zM16 8V6"/><circle cx="16" cy="5" r="1.5"/></svg>`,
  gps1:`<svg viewBox="0 0 32 32" ${P}><rect x="9" y="6" width="14" height="20" rx="3"/><path d="M13 13h6M13 17h4"/></svg>`,
  gps2:`<svg viewBox="0 0 32 32" ${P}><rect x="8" y="4" width="16" height="24" rx="3"/><path d="M11 20l3-4 3 2 4-6"/></svg>`,
  gps3:`<svg viewBox="0 0 32 32" ${P}><rect x="8" y="4" width="16" height="24" rx="3"/><path d="M11 9l5 3 5-3v11l-5 3-5-3z"/></svg>`,
  gps4:`<svg viewBox="0 0 32 32" ${P}><rect x="6" y="3" width="20" height="26" rx="3"/><path d="M9 7h14v13H9zM12 12l3 3 5-6M12 24h8"/></svg>`,
  light:`<svg viewBox="0 0 32 32" ${P}><path d="M5 18c2-6 8-9 15-6l7 3-3 6H7z"/><path d="M26 10l3-2M27 14h3"/></svg>`,
  shield:`<svg viewBox="0 0 32 32" ${P}><path d="M16 3l10 4v8c0 7-5 11-10 14-5-3-10-7-10-14V7z"/><path d="M11 16l4 4 6-7"/></svg>`,
  coin:`<svg viewBox="0 0 32 32" ${P}><circle cx="16" cy="16" r="11"/><path d="M19 11h-4a3 3 0 000 6h2a3 3 0 010 6h-5M16 8v3M16 23v2"/></svg>`,
  feather:`<svg viewBox="0 0 32 32" ${P}><path d="M26 5C14 5 8 13 8 24l-3 4M8 24c8 0 14-4 15-12M12 18h8"/></svg>`,
};
const sp = (i, k) => (i.spec || {})[k];
const lvl = i => sp(i, 'level');
const stock = i => (i.offers[0] || {}).stock === 'in_stock';
const LV = {1:'inngangsnivå', 2:'trenings­nivå', 3:'entusiastnivå', 4:'avansert nivå', 5:'toppnivå'};
// level preference: +points when inside the wanted range, minus per step outside
function wantLevel(i, lo, hi, r, why) {
  const L = lvl(i); if (!L) return;
  if (L >= lo && L <= hi) { r.s += 14; if (why) r.why.push(why.replace('{n}', LV[L])); }
  else r.s -= 9 * (L < lo ? lo - L : L - hi);
}

const PAGES = {
 sko: {
  cats:['sko'], kicker:'Skovelgeren', h1:'Sko som passer pedalene og planene dine.',
  lead:'Stiv såle gir fart, myk såle gir gåturer. Vi spør hvor og hvordan du sykler, og finner skoene som passer. Sålemateriale, stivhet og lukking kommer fra produsentens modellserier.',
  steps:[
   {id:'use', h:'Hvor sykler du?', tiles:true, o:[['landevei','Landevei','SPD-SL, stiv og lett','road'],['terreng','Gravel og terreng','To-bolts SPD, kan gå','mtb'],['flat','Flate pedaler','Stisykling uten klosser','flat'],['pendling','Pendling og by','Ser ut som vanlige sko','city'],['vinter','Vinter','Varme og tette','snow']]},
   {id:'lvl', h:'Hvor seriøst?', o:[['komfort','Komfort og turer'],['trening','Trening'],['ritt','Ritt og fart']],
    opt:st => ['flat','pendling','vinter'].includes(st.use) ? [['komfort','Komfort og hverdag'],['trening','Mye bruk, vil ha kvalitet']] : null},
  ],
  // Hard: a road choice shows only road shoes, etc. (the tiles show how many each choice gives)
  hard:{step:'use', f:(i, v) => { const use = sp(i,'use') || (i.shoe === 'landevei' ? 'landevei' : i.shoe === 'terreng' ? 'terreng' : null), flat = use === 'stisykling' && !!sp(i,'flat');
    return ({landevei:use === 'landevei', gravel:use === 'gravel' || use === 'terreng', terreng:use === 'terreng' || use === 'gravel', flat, pendling:['pendling', 'gravel', 'terreng'].includes(use) || flat, vinter:use === 'vinter'})[v] ?? true; }},
  wishes:[['BOA','Hjul (BOA)',i => sp(i,'closure') === 'BOA'],['wide','Bred fot',i => !!sp(i,'wide')],['walk','Kan gå i dem',i => !!sp(i,'walkable')],['karbon','Karbonsåle',i => sp(i,'sole') === 'karbon']],
  score(i, st, r) {
    const u = st.use, use = sp(i,'use') || (i.shoe === 'landevei' ? 'landevei' : i.shoe === 'terreng' ? 'terreng' : null);
    const clips = use === 'stisykling' && !sp(i,'flat');  // stisko med plass til klosser: ikke for flate pedaler
    const okUse = {landevei:['landevei'], gravel:['gravel','terreng'], terreng:['terreng','gravel'], flat:['stisykling'], pendling:['pendling','gravel','terreng'], vinter:['vinter']}[u] || [];
    if (use) { if (okUse.includes(use) && !clips) { r.s += 26; r.why.push({landevei:'Landeveissko for SPD-SL-klosser.', gravel:'To-bolts SPD-klosser med såle du kan gå på.', terreng:'Terrengsko med grep i sålen.', stisykling:'Laget for flate pedaler: myk gummisåle som biter i pinnene.', pendling:'Forsenket klosse, så du kan gå inn på jobb uten å skli.', vinter:'Vintersko: isolert og tett mot slaps.'}[use] || 'Passer der du sykler.'); }
               else { r.s -= 35; r.warn.push(use === 'landevei' ? 'Landeveissko er håpløse å gå i, og passer ikke SPD-pedaler.' : clips ? 'Laget for klikkpedaler på sti, ikke for flate pedaler.' : use === 'stisykling' ? 'For flate pedaler, ikke klosser.' : 'Laget for en annen type sykling.'); } }
    if (u === 'pendling' && sp(i,'walkable')) r.s += 8;
    if (u === 'pendling' && use === 'stisykling' && !clips) { r.s += 30; r.why.push('Uten klosser: fungerer med vanlige pedaler og til å gå i.'); r.warn.pop(); }
    const S = sp(i,'stiffness'), sole = sp(i,'sole');
    if (st.lvl === 'ritt') { wantLevel(i, 4, 5, r, 'Racesko på {n}.'); if (sole === 'karbon') { r.s += 10; r.why.push(`Karbonsåle${S ? ` med stivhet ${Math.round(S)} på produsentens skala` : ''}: hver watt går rett i pedalen.`); } }
    if (st.lvl === 'trening') { wantLevel(i, 2, 4, r); if (sole === 'kompositt') r.why.push(`Karbonforsterket nylonsåle${S ? ` (stivhet ${Math.round(S)})` : ''}: stiv nok til trening, snill nok til lange dager.`); }
    if (st.lvl === 'komfort') { wantLevel(i, 1, 3, r); if (S && S <= 7) { r.s += 6; r.why.push(`Mykere såle (stivhet ${Math.round(S)}): mindre slitsomt på lange turer og når du går.`); } if (S >= 11) r.warn.push('Veldig stiv såle. Raskt, men lite tilgivende på en søndagstur.'); }
    if (sp(i,'closure') === 'BOA') r.why.push('BOA-hjul: stram til mens du sykler.');
  },
  blurb:{landevei:'Landeveissko har stiv såle og tre-bolts klosser (SPD-SL). De er raske, men du går som en pingvin.', gravel:'Gravel- og terrengsko bruker to-bolts SPD-klosser som sitter forsenket i sålen. Du kan gå til kafeen uten å skli.', terreng:'Terrengsko har grep i sålen og tåler gjørme. Jo stivere, desto raskere i bakkene og verre å gå i.', flat:'Til flate pedaler vil du ha myk, klebrig gummi. Sålen skal bite i pinnene, ikke i ankelen din.', pendling:'Pendlersko ser ut som vanlige sko, men har plass til en SPD-klosse. Sjefen merker ingenting.', vinter:'Vintersko er isolerte og tette. Alternativet er skoovertrekk og å håpe på det beste.'},
 },
 klaer: {
  code:{h:'Kleskodeksen', sub:'De uskrevne reglene ingen forteller deg før du har brutt dem. De påvirker ikke rangeringen. Bare selvfølelsen.', o:[
   ['Bibsen er svart.','Andre farger finnes. De viser også alt.'],
   ['Skoene er hvite.','Og rene. Ingen vet hvorfor, men alle ser det når de ikke er det.'],
   ['Sokkene har riktig høyde.','Over ankelen, under leggen. Vinduet er omtrent tolv centimeter, og det er smalere enn det høres ut.'],
   ['Ingenting under bibsen.','Puten er undertøyet. Dette er den viktigste regelen, og den eneste med medisinsk begrunnelse.'],
   ['Proffdrakt krever proffben.','Lagtrøye fra et World Tour-lag er lov, men da må du holde følge i bakkene.'],
   ['Brillene går utenpå stroppene.','Under stroppene er en klassisk nybegynnerfeil. Utenpå ser ut som du har gjort dette før.'],
   ['Matchende sett er lov.','Men da forventer folk at du sykler fort. Velg med omhu.'],
   ['Gult er opptatt.','Den gule trøya må vinnes. Kjøpt gul trøye er en tilståelse.']]},
  cats:null, kicker:'Klærvelgeren', h1:'Lycra er ikke et valg. Det er en livsstil.',
  lead:'Ingen ser bra ut i sykkelbukse, men den som har riktig bukse, bryr seg ikke. Velg plagg, hvordan du sykler og hvor kaldt det er. Vi finner det som passer, med tester og pris mot plagg på samme nivå.',
  steps:[
   {id:'cat', h:'Hva trenger du?', tiles:true, filter:true, o:[['bunn','Bibs og shorts','Det viktigste plagget','bunn',['bibshorts','shorts']],['troye','Trøyer','Tre lommer og en drøm','troye',['troye']],['tights','Lange bukser','Når det er under 10 grader','tights',['tights']],['jakke','Jakker og vester','For vind og kulde','jakke',['jakke']],['regn','Regnjakker','For norsk sommer','regn',['regn']],['varmere','Sleeves og varmere','Retten til å angre','varmere',['varmere']],['hansker','Hansker','Redder håndflater','hender',['hansker']],['sokker','Sokker','Personlighet, lovlig','sokk',['sokker']],['baselayer','Baselayer','Laget ingen ser','base',['baselayer']],['overtrekk','Skoovertrekk','Ser rart ut, virker','overs',['skoovertrekk']],['hode','Lue og hals','For ørene','lue',['hode']]]},
   {id:'how', h:'Hvordan sykler du?', o:[['kort','Korte turer og pendling'],['lang','Lange turer, 3 timer+'],['trening','Trening'],['ritt','Ritt og fart']]},
   {id:'temp', h:'Hvor kaldt er det?', o:[['varmt','Over 18 grader'],['mildt','10 til 18'],['kjolig','3 til 10'],['kaldt','Under 3']]},
  ],
  wishes:[['herre','Herre',i => i.gender !== 'dame','Kjønn'],['dame','Dame',i => i.gender !== 'herre','Kjønn'],['race','Stram (race)',i => i.fit === 'stram (race)' || sp(i,'aero'),'Passform'],['relax','Avslappet',i => i.fit === 'avslappet','Passform'],['vann','Vanntett',i => sp(i,'waterproof') === 'vanntett'],['vind','Vindtett',i => !!sp(i,'windproof')],['refleks','Refleks',i => !!sp(i,'reflective')],['merino','Merino',i => !!sp(i,'merino')]],
  score(i, st, r) {
    const h = st.how, t = st.temp, cold = i.season === 'kaldt' || sp(i,'winter'), light = i.season === 'sommer';
    if (t) {
      const lo = sp(i,'temp_min'), hi = sp(i,'temp_max');
      if (lo != null && hi != null) { const want = {varmt:[18,30], mildt:[10,18], kjolig:[3,10], kaldt:[-10,3]}[t]; if (hi >= want[0] && lo <= want[1]) { r.s += 24; r.why.push(`Laget for ${lo} til ${hi} grader.`); } else { r.s -= 25; r.warn.push(`Produsenten oppgir ${lo} til ${hi} grader.`); } }
      else if (t === 'kaldt' || t === 'kjolig') { if (cold) { r.s += 20; r.why.push('Varmt plagg for kalde dager' + (sp(i,'windproof') ? ', og vindtett.' : '.')); } else if (light) { r.s -= 28; r.warn.push('Tynt. Planlegger du å sykle fort nok til å holde varmen?'); } }
      else if (t === 'varmt') { if (light || sp(i,'aero')) { r.s += 14; r.why.push('Lett og luftig: laget for varme dager.'); } else if (cold) { r.s -= 30; r.warn.push('Vinterplagg. Om sommeren blir dette en mobil badstue.'); } }
      else if (!cold) r.s += 6;
      if ((t === 'kjolig' || t === 'mildt') && sp(i,'windproof')) { r.s += 6; r.why.push('Vindtett front: gjør mest når det er kjølig og blåser.'); }
    }
    if (h === 'lang') { wantLevel(i, 3, 5, r); if (sp(i,'long_rides') || sp(i,'use') === 'langtur') { r.s += 18; r.why.push('Laget for lange turer' + (sp(i,'pad') === 'premium' ? ', med en setepute som tåler mange timer.' : '.')); } else if (sp(i,'pad') === 'premium') { r.s += 10; r.why.push('Premium setepute: det merkes etter time tre.'); } if (sp(i,'use') === 'ritt') r.warn.push('Racesnitt med tynnere pute. Raskt, men mindre komfortabelt etter 4 timer.'); }
    if (h === 'ritt') { wantLevel(i, 4, 5, r, 'Racesnitt på {n}.'); if (i.fit === 'stram (race)' || sp(i,'aero') || sp(i,'use') === 'ritt') { r.s += 14; r.why.push('Stramt, aerodynamisk snitt som ikke flagrer.'); } }
    if (h === 'trening') { wantLevel(i, 2, 4, r); }
    if (h === 'kort') { wantLevel(i, 1, 3, r); if (sp(i,'reflective')) { r.s += 6; r.why.push('Refleks: synlig i mørket på vei hjem.'); } if (lvl(i) >= 5) r.warn.push('Toppmodell. Litt mye for turen til butikken.'); }
    if (sp(i,'merino')) r.why.push('Merino: varmer selv når den er våt, og lukter ikke etter tre turer. Nesten.');
    if (sp(i,'waterproof') === 'vanntett') r.why.push('Vanntett membran: tørr innenfra, så lenge du ikke svetter for mye.');
  },
  blurb:{bunn:'Selene er ikke et motevalg. De er grunnen til at shortsen sitter der den skal etter 80 km. Puten avgjør: jo lengre turer, desto mer bør du bry deg.', troye:'Racesnitt sitter stramt og flagrer ikke. Avslappet snitt tilgir en julemiddag. Begge har tre lommer: banan, slange og gelen du sa du ikke trengte.', tights:'For dagene da det er 4 grader og du fortsatt mener at «det er ikke så ille».', jakke:'Norge har fire årstider: våt, vind, våt vind og juli. En vindvest er det mest undervurderte plagget i garderoben.', regn:'Vanntett og pustende samtidig er bransjens enhjørning. Noen kommer nærmere enn andre.', varmere:'Arm- og benvarmere lar deg angre på kortermet klokka sju og ombestemme deg klokka elleve.', hansker:'Hansker demper vibrasjoner, redder håndflatene ved velt og er det eneste som skiller deg fra iskalde fingre i april.', sokker:'Det eneste stedet du kan vise personlighet uten å bryte kleskoden. Høyde er en religion; vi blander oss ikke.', baselayer:'Laget ingen ser, men alle merker. Holder deg tørr innerst, så trøya kan gjøre jobben sin.', overtrekk:'Ser rart ut. Er geniale. Holder føttene tørre når skoene ellers ville vært et akvarium.', hode:'For ørene som ikke ble spurt om de ville være med ut i 2 grader.'},
 },
 hjelm: {
  cats:['hjelm'], kicker:'Hjelmvelgeren', h1:'Det viktigste du har på deg. Også det dummeste å spare på.',
  lead:'Alle hjelmer i norske butikker oppfyller EU-kravet. Forskjellen ligger i vekt, lufting, rotasjonsvern og passform. Vi spør hvor du sykler og hva som er viktigst for deg.',
  steps:[
   {id:'use', h:'Hvor sykler du?', tiles:true, o:[['landevei','Landevei','Lett og luftig','road'],['gravel','Gravel og tur','Litt av alt','gravel'],['terreng','Terreng','Dekker bakhodet','mtb'],['by','By og pendling','Lys og synlighet','city'],['aero','Ritt og tempo','Fart før lufting','aero']]},
   {id:'pri', h:'Hva er viktigst?', o:[['sikker','Best mulig beskyttelse'],['lett','Lett og luftig'],['verdi','God nok til en god pris']]},
  ],
  hard:{step:'use', f:(i, v) => { const ht = sp(i,'helmet_type'); return !ht ? false : ({landevei:['landevei','aero'], gravel:['landevei','terreng'], terreng:['terreng'], by:['by'], aero:['aero']}[v] || [ht]).includes(ht); }},
  wishes:[['mips','MIPS eller rotasjonsvern',i => !!sp(i,'mips')]],
  score(i, st, r) {
    const ht = sp(i,'helmet_type'), u = st.use;
    const ok = {landevei:['landevei','aero'], gravel:['landevei','terreng'], terreng:['terreng'], by:['by'], aero:['aero','landevei']}[u] || [];
    if (ht) { if (ok.includes(ht)) { r.s += 26; r.why.push({landevei:'Landeveishjelm: lett, med mye lufting.', terreng:'Terrenghjelm: dekker mer av bakhodet, og har skjerm.', by:'Byhjelm: laget for pendling, ofte med lys og refleks.', aero:'Aerohjelm: glatt fasong som sparer watt i fart.'}[ht]); if (u === 'aero' && ht === 'landevei') r.s -= 10; }
              else { r.s -= 24; r.warn.push('Laget for en annen type sykling.'); } }
    if (sp(i,'mips')) { r.s += st.pri === 'sikker' ? 18 : 8; r.why.push(sp(i,'mips') === 'MIPS' ? 'MIPS: et lag som glir og demper rotasjon ved fall.' : 'Eget rotasjonsvern (som MIPS) mot skrå slag.'); } else if (st.pri === 'sikker') r.warn.push('Ingen rotasjonsvern oppgitt.');
    if (st.pri === 'lett') { wantLevel(i, 3, 5, r); const w = sp(i,'weight_g'); if (w && w < 280) { r.s += 10; r.why.push(`Bare ${w} gram.`); } }
    if (st.pri === 'verdi') wantLevel(i, 1, 3, r);
  },
  blurb:{landevei:'Landeveishjelmer er lette og luftige. Mer lufting koster ofte mer, fordi skallet må være sterkt med færre materialer.', gravel:'Gravel er landevei med grus. En luftig landeveishjelm eller en lett terrenghjelm fungerer begge.', terreng:'Terrenghjelmer går lenger ned i nakken og har skjerm mot sol og greiner.', by:'Byhjelmer har ofte innebygd lys, og noen er godkjent for raske elsykler.', aero:'Aerohjelmer sparer noen watt i 40 km/t. I 20 km/t sparer de mest stolthet.'},
 },
 gps: {
  showAll:true,  // few products: show them all at once; the questions only narrow and sort
  cats:['computer'], kicker:'Sykkelcomputer-velgeren', h1:'Fordi Strava ikke tror deg uten.',
  lead:'En enkel sykkelcomputer viser fart, puls og watt. De dyreste navigerer, planlegger økter og forteller deg at du burde hvile. Vi spør hva den skal gjøre, og kobler til tester fra DC Rainmaker, GPLama og andre.',
  steps:[
   {id:'need', h:'Hva skal den gjøre?', tiles:true, o:[['trening','Trening med økter','Struktur og data','gps2'],['nav','Navigasjon og kart','Finn veien','gps3'],['alt','Alt, med stor skjerm','Kart og berøring','gps4']]},
   {id:'where', h:'Hvor sykler du mest?', o:[['landevei','Landevei og gravel'],['terreng','Terreng']]},
  ],
  // Hard: never simpler than asked for; navigation needs maps. More than you asked for is allowed (and says so).
  hard:{step:'need', f:(i, v) => { const L = lvl(i); if (!L) return false; const lo = {enkel:1, trening:3, nav:3, alt:5}[v] || 1; return L >= lo && (!(v === 'nav' || v === 'alt') || !!sp(i,'maps')); }},
  wishes:[['touch','Berøringsskjerm',i => !!sp(i,'touch')],['solar','Solcelle',i => !!sp(i,'solar')],['kart','Kart',i => !!sp(i,'maps')]],
  score(i, st, r) {
    const L = lvl(i), use = sp(i,'use');
    const want = {enkel:[1,2], trening:[3,4], nav:[3,4], alt:[5,5]}[st.need] || [1,5];
    if (L) { if (L >= want[0] && L <= want[1]) r.s += 22; else if (L > want[1]) { r.s += 2; r.why.push('Kan mer enn du ba om.'); } else { r.s -= 26; r.warn.push('Enklere enn du ønsket.'); } }
    if ((st.need === 'nav' || st.need === 'alt') && sp(i,'maps')) { r.s += 12; r.why.push('Kart og sving-for-sving-navigasjon.'); } else if (st.need === 'nav' && !sp(i,'maps')) { r.s -= 20; r.warn.push('Ingen kart oppgitt.'); }
    if (st.need === 'alt' && sp(i,'touch')) r.why.push('Stor berøringsskjerm.');
    if (st.need === 'enkel' && L === 1) r.why.push('Viser det du trenger, uten å spørre om du har hvilt nok.');
    if (st.where === 'terreng' && use === 'terreng') { r.s += 14; r.why.push('Laget for terreng: stisystemer og hopp i dataene.'); }
    if (sp(i,'solar')) r.why.push('Solcelle: lengre batteritid på lange dager.');
  },
  blurb:{enkel:'En enkel computer viser fart, distanse, puls og watt. Den gjør ikke turen raskere, men du får vite hvor treg den var.', trening:'Treningsmodeller henter økter fra apper og viser hva du skal gjøre. Lydighet er ikke inkludert.', nav:'Med kart får du sving-for-sving-navigasjon. Du går deg aldri vill igjen, bare frivillig.', alt:'Toppmodellene har stor skjerm, kart og batteri for de lengste dagene.'},
 },
};


// Ordboka per side (som på tekvelger): forklaringer på samme side som velgeren. Ingen tall eller modellnavn her.
const ORD = {
 sko:[
  ['SPD-SL','Klossystemet for landevei: en bred, trekantet klosse med tre skruer. Gir stor kontaktflate og stabil pedal, men stikker ut under skoen, så du går som en pingvin.'],
  ['SPD (to-bolts)','Liten metallklosse med to skruer som sitter forsenket i sålen. Brukes på terreng, gravel og pendling. Du kan gå normalt med den.'],
  ['Flate pedaler','Pedaler uten klosser. Skoen holdes på plass av myk gummi og pinner i pedalen. Lett å sette ned foten, populært på sti.'],
  ['Stivhet','Hvor lite sålen bøyer seg. Stivere såle sender mer av kraften til pedalen, men er mindre behagelig å gå i. Skalaen er produsentens egen, så den kan ikke sammenlignes mellom merker.'],
  ['Karbonsåle','Den stiveste og letteste sålen. Vanlig på racesko. Merkes mest når du tråkker hardt.'],
  ['Komposittsåle','Nylon forsterket med glassfiber eller karbon. Litt mykere og billigere enn ren karbon, og godt nok for de fleste.'],
  ['BOA','Et lite hjul som strammer skoen med en tynn vaier. Lett å justere mens du sykler.'],
  ['Skoovertrekk','Et trekk utenpå skoen som holder vind, regn og kulde ute. Gjør vanlige sko brukbare om vinteren.'],
 ],
 klaer:[
  ['Bib','Sykkelshorts med seler i stedet for strikk i livet. Sitter bedre, glir ikke ned og klemmer ikke magen.'],
  ['Setepute (chamois)','Puten i shortsen. Den skal brukes uten undertøy. Jo lengre turer, desto viktigere er puten.'],
  ['Racesnitt','Stramt plagg som ikke flagrer i vinden. Raskere, men tilgir lite.'],
  ['Avslappet snitt','Litt løsere passform. Mer behagelig på tur og for deg som ikke vil se ut som en proff.'],
  ['Baselayer','Det innerste laget. Det transporterer svette bort fra huden, så du ikke fryser når du stopper.'],
  ['Merino','Ull fra merinosau. Varmer selv når den er våt, og lukter mindre enn syntetisk stoff.'],
  ['Vindtett','Stopper vinden foran, der den treffer hardest. Ofte med tynnere stoff bak, så svetten kommer ut.'],
  ['Vanntett membran','Et lag i stoffet som slipper damp ut, men ikke regn inn. Ingen membran slipper ut all svette.'],
  ['Arm- og benvarmere','Løse ermer og bein du drar på når det er kaldt og tar av når det blir varmt. Plass i baklomma.'],
 ],
 hjelm:[
  ['EN 1078','Den europeiske standarden for sykkelhjelm. Alle hjelmer som selges lovlig i Norge, oppfyller den.'],
  ['MIPS','Et tynt lag inni hjelmen som kan gli litt ved et slag på skrå. Det skal redusere rotasjon av hodet, som kan gi hjerneskade.'],
  ['Rotasjonsvern','Fellesnavn for MIPS og lignende systemer fra andre produsenter. De løser samme problem på hver sin måte.'],
  ['Lufting','Hullene i skallet. Flere og større hull gir kjøligere hode, men krever et sterkere og ofte dyrere skall.'],
  ['Aerohjelm','Glatt hjelm med få hull som sparer energi i høy fart. Varmere på en sakte dag.'],
  ['Passform','Hjelmen skal sitte fast uten å klemme, og ikke vippe når du rister på hodet. Mål rundt hodet over øyenbrynene.'],
 ],
 gps:[
  ['Wattmåler','Måler hvor mye kraft du tråkker med. Sykkelcomputeren viser tallet, men selve måleren sitter på pedalen, kranken eller navet.'],
  ['ANT+ og Bluetooth','Måtene computeren snakker med sensorene dine på (puls, fart, watt). De fleste støtter begge.'],
  ['Strukturerte økter','Treningsøkter du legger inn i en app, som computeren så viser steg for steg mens du sykler.'],
  ['Sving-for-sving','Navigasjon som sier fra før hver avkjøring. Krever kart på enheten.'],
  ['Berøringsskjerm','Lettere å bruke i kart, men vanskeligere med tykke hansker og i regn. Knapper er mer pålitelige om vinteren.'],
  ['Solcelle','Lader litt fra sola mens du sykler. Gir lengre batteritid, men erstatter ikke laderen.'],
 ],
};
const page = document.body.dataset.page, C = PAGES[page];
let items = [], st = {max:null, wish:new Set()}, shown = 24, nolimit = false;
// Choices stay until you change them: switching category keeps how/temp/size/budget, and they survive a reload.
const KEY = 'sv-kit-' + page, FS = C.steps.find(x => x.filter);
const save = () => { try { localStorage.setItem(KEY, JSON.stringify({...st, wish:[...st.wish], nolimit})); } catch (e) {} };
try { const o = JSON.parse(localStorage.getItem(KEY) || 'null'); if (o) { Object.assign(st, o, {wish:new Set(o.wish || [])}); nolimit = !!o.nolimit; } } catch (e) {}
const multi = s => !!s.filter;  // the "what do you need" step: several categories at once
const list = v => v == null ? [] : Array.isArray(v) ? v : [v];  // a single value (guides, old saved choices) counts as a list of one
const has = (s, v) => multi(s) ? list(st[s.id]).includes(v) : st[s.id] === v;
const answered = s => multi(s) ? list(st[s.id]).length > 0 : !!st[s.id];
const stepCats = () => { if (!FS || !answered(FS)) return C.cats; return [...new Set(list(st[FS.id]).flatMap(v => (FS.o.find(o => o[0] === v) || [, , , , []])[4]))]; };
const hardOK = (i, v = C.hard && st[C.hard.step]) => !C.hard || !v || C.hard.f(i, v);
const pool = () => { const cs = stepCats(); return cs ? items.filter(i => cs.includes(i.cat) && hardOK(i)) : []; };
// All questions are visible from the start; results come as soon as the first one is answered, the rest only sharpen them.
const ready = () => !!C.showAll || answered(C.steps[0]);
const SIZES = page === 'sko' ? ['38','39','40','41','42','43','44','45','46','47'].map(z => ['sk:' + z, z, 'Skostørrelse (EU)'])
  : page === 'klaer' || page === 'hjelm' ? ['XS','S','M','L','XL','XXL'].map(z => ['sz:' + z, z, 'Størrelse']) : [];
const isSize = k => k.startsWith('sz:') || k.startsWith('sk:');
const sizeWishes = () => [...st.wish].filter(isSize);  // several sizes allowed: an item passes if ANY of them is in stock
const sizeWish = () => sizeWishes()[0];
const sizeOK = (i, z) => i.sizes.includes(z) || (page === 'sko' && i.sizes.includes(z + '.5'));
const W = () => (C.wishes || []).map(w => ({k:w[0], t:w[1], f:w[2], g:w[3] || 'Ønsker'})).concat(SIZES.map(([k, t, g]) => ({k, t, g, size:true, f:i => !i.sizes?.length || sizeOK(i, t)})), [{k:'test', t:'Bare testet', f:i => i.reviews.length > 0, g:'Annet'}, {k:'lager', t:'På lager nå', f:stock, g:'Annet'}]);
function filtered(extra) {
  const ws = W().filter(w => st.wish.has(w.k) || w.k === extra), plain = ws.filter(w => !w.size), sz = ws.filter(w => w.size);
  return pool().filter(i => (st.max == null || i.price <= st.max) && plain.every(w => w.f(i)) && (!sz.length || sz.some(w => w.f(i))));
}
function score(i) {
  const r = {s:50, why:[], warn:[]}; C.score(i, st, r);
  { const sw = sizeWishes(); if (sw.length) { if (i.sizes?.length) { const z = sw.map(k => k.slice(3)).filter(x => sizeOK(i, x)); r.s += 4; r.why.unshift(z.length > 1 ? `Størrelse ${z.join(' og ')} er på lager.` : `Din størrelse (${z[0]}) er på lager.`); } else { r.s -= 4; r.warn.unshift('Butikken oppgir ikke hvilke størrelser som er på lager. Sjekk før du kjøper.'); } } }
  if (i.test != null) { r.s += (i.test - 6.5) * 7; }
  if (i.vs_median != null) r.s += Math.max(-10, Math.min(10, -i.vs_median / 4));
  if (stock(i)) r.s += 3;
  return r;
}

function ordbok() {
  const L = ORD[page]; if (!L || $('ordbok')) return;
  const sec = document.createElement('section'); sec.className = 'band'; sec.id = 'ordbok';
  sec.innerHTML = `<div class="wrap"><h2>Ordboka</h2><p class="sub">Hva betyr egentlig alt dette? Trykk på et ord.</p><div class="ordgrid">${L.map(([t, d]) => `<details><summary>${esc(t)}</summary><p>${esc(d)}</p></details>`).join('')}</div></div>`;
  const trust = document.querySelector('.trust')?.closest('section'); trust ? trust.before(sec) : document.body.append(sec);
  const snar = document.createElement('p'); snar.className = 'ordsnar'; snar.innerHTML = 'Usikker på hva alt dette betyr? <a href="#ordbok">Les Ordboka</a>';
  $('steps').after(snar);
}
function head() {
  $('kicker').textContent = C.kicker; $('h1').textContent = C.h1; $('lead').textContent = C.lead;
  if (C.code && !$('code')) { const sec = document.createElement('section'); sec.className = 'band'; sec.id = 'code';
    sec.innerHTML = `<div class="wrap"><h2>${esc(C.code.h)}</h2><p class="sub">${esc(C.code.sub)}</p><ol class="codex">${C.code.o.map(([t, d]) => `<li><b>${esc(t)}</b> ${esc(d)}</li>`).join('')}</ol></div>`;
    const trust = document.querySelector('.trust')?.closest('section'); trust ? trust.before(sec) : document.body.append(sec); }
}
function drawSteps() {
  let html = '', open = true;
  C.steps.forEach((s, n) => {
    if (!open) return;
    const cnt = o => s.filter ? items.filter(i => o[4].includes(i.cat)).length : C.hard && C.hard.step === s.id ? items.filter(i => C.cats.includes(i.cat) && hardOK(i, o[0])).length : null;
    html += `<div class="step">${n + 1} · ${s.h}${C.showAll ? ' <span class="opt">valgfritt</span>' : ''}</div>`;
    if (s.tiles) html += `<div class="tiles">${s.o.map(o => { const c = cnt(o); return c === 0 ? '' : `<button class="tile" data-s="${s.id}" data-v="${o[0]}" aria-pressed="${has(s, o[0])}">${I[o[3]] || ''}<b>${o[1]}</b><small>${o[2]}${c ? ` · ${c}` : ''}</small></button>`; }).join('')}</div>`;
    const O = (s.opt && s.opt(st)) || s.o; if (!multi(s) && st[s.id] && !O.some(o => o[0] === st[s.id])) delete st[s.id];
    if (multi(s) && st[s.id]) { st[s.id] = list(st[s.id]).filter(v => s.o.some(o => o[0] === v)); }
    if (!s.tiles) html += `<div class="opts">${O.map(o => `<button class="chip" data-s="${s.id}" data-v="${o[0]}" aria-pressed="${st[s.id] === o[0]}">${o[1]}</button>`).join('')}</div>`;
    if (multi(s) && s.tiles) html += `<p class="sub multi">Du kan velge flere.</p>`;
  });
  $('steps').innerHTML = html;
  const show = ready(); ['q3', 'q4', 'counter'].forEach(id => $(id).classList.toggle('hide', !show));
  tops();
  if (!show) return;
  $('q3h').textContent = `${C.steps.length + 1} · Hvor mye vil du bruke?`; $('q4h').innerHTML = `${C.steps.length + 2} · Noen ønsker? <span class="opt">valgfritt</span>`;
  const ps = pool().map(i => i.price).sort((a, b) => a - b); if (!ps.length) return;
  const top = Math.max(300, Math.ceil(ps[Math.floor(ps.length * .97)] / 100) * 100), lo = Math.max(50, Math.floor(ps[0] / 50) * 50), pr = $('pr');
  pr.min = lo; pr.max = top; pr.step = 50; if (st.max == null && !nolimit) pr.value = top; else if (st.max != null) pr.value = Math.min(top, Math.max(lo, st.max));
  const bins = 24, w = (top - lo) / bins || 1, h = Array(bins).fill(0); ps.forEach(p => h[Math.min(bins - 1, Math.max(0, Math.floor((p - lo) / w)))]++);
  const mx = Math.max(1, ...h), cur = +pr.value;
  $('hist').innerHTML = h.map((n, b) => `<i class="${nolimit || lo + b * w <= cur ? 'on' : ''}" style="height:${Math.round(n / mx * 100)}%"></i>`).join('');
  $('pv').textContent = nolimit ? 'Ingen grense' : 'Maks ' + kr(cur); if (!nolimit) st.max = cur;
  const ws = W(), groups = [...new Set(ws.map(x => x.g))];
  $('wish').innerHTML = groups.map(g => `<div class="grp">${ws.filter(x => x.g === g).map(x => { const on = st.wish.has(x.k), n = on ? filtered().length : filtered(x.k).length; return n || on ? `<button class="chip" data-w="${x.k}" aria-pressed="${on}">${x.t}<small>${n}</small></button>` : ''; }).join('')}</div>`).join('');
  const n = filtered().length; $('cn').innerHTML = `<b>${n}</b> ${n === 1 ? 'treff passer' : 'treff passer'}`;
}
const testLine = v => `<li class="rev"><a href="${safe(v.url)}" target="_blank" rel="noopener">${esc(v.ch)}${v.score != null ? ` ${String(v.score).replace('.', ',')}/${v.max}` : v.kind === 'video' ? ' (video)' : ''}: ${esc(v.title)}</a>${v.verdict ? `<span class="verd">«${esc(v.verdict)}»</span>` : ''}</li>`;
function why(i, r) {
  const L = [];
  r.why.slice(0, 3).forEach(t => L.push(`<li class="ok">${esc(t)}</li>`));
  if (i.vs_median != null) { const pe = esc(i.peer || 'kategorien'); L.push(`<li class="val">${i.vs_median <= -10 ? `${-i.vs_median} % under medianen for ${pe}` : i.vs_median >= 25 ? `${i.vs_median} % over medianen for ${pe}` : `Omtrent som medianen for ${pe}`}</li>`); }
  r.warn.slice(0, 1).forEach(t => L.push(`<li class="warn">${esc(t)}</li>`));
  i.reviews.slice(0, 2).forEach(v => L.push(testLine(v)));
  return `<ul class="why">${L.join('')}</ul>`;
}
function card(i, n, r) {
  const pills = [lvl(i) ? LV[lvl(i)] : '', sp(i,'sole') ? sp(i,'sole') + 'såle' : '', sp(i,'closure') || '', sp(i,'mips') || '', i.gender && i.gender !== 'unisex' && page !== 'gps' ? i.gender : ''].filter(Boolean).map(p => `<span class="pill">${esc(p)}</span>`).join('');
  const others = i.offers.slice(1, 3).map(o => `${esc(o.shop)} ${kr(o.price)}`).join(' · ');
  const tb = i.test != null ? `<span class="testbadge" title="Snitt av skrevne tester, omregnet til 10">${String(i.test).replace('.', ',')}<small>/10 i test</small></span>` : '';
  return `<article class="card">${n ? `<span class="rank">#${n}</span>` : ''}${tb}<div class="img">${i.image ? `<img src="${safe(i.image)}" alt="${esc(i.brand + ' ' + i.name)}" loading="lazy">` : '<span class="noimg">uten bilde</span>'}</div>
  <div class="b"><span class="meta">${esc(i.brand)} · ${esc(i.label || '')}</span><h3>${esc(i.name)}</h3><div class="pills">${stock(i) ? '<span class="pill stock">På lager</span>' : ''}${pills}</div>
  <span class="price">${kr(i.price)}</span>${r ? why(i, r) : ''}${others ? `<span class="others">Også hos: ${others}</span>` : ''}
  <a class="cta" href="${safe(i.url)}" target="_blank" rel="noopener">Se hos ${esc(i.shop)} ↗</a></div></article>`;
}
function results() {
  $('res').classList.remove('hide');
  const first = C.steps[0]; $('blurb').textContent = (C.blurb || {})[st[first.id]] || '';
  const L = filtered().map(i => ({i, r:score(i)})), sort = $('sort').value;
  if (sort === 'price') L.sort((a, b) => a.i.price - b.i.price);
  else if (sort === 'test') L.sort((a, b) => (b.i.test ?? -1) - (a.i.test ?? -1) || b.r.s - a.r.s);
  else if (sort === 'value') { const ms = L.map(x => x.r.s).sort((a, b) => a - b), med = ms[Math.floor(ms.length / 2)] ?? 0; L.sort((a, b) => ((b.r.s >= med) - (a.r.s >= med)) || ((a.i.vs_median ?? 0) - (b.i.vs_median ?? 0))); }
  else L.sort((a, b) => b.r.s - a.r.s || a.i.price - b.i.price);
  $('rh').textContent = L.length ? `${L.length} treff som passer` : 'Ingen treff med disse valgene';
  $('rs').textContent = {match:'Rangert etter valgene dine, skrevne tester og pris mot produkter på samme nivå.', value:'Den beste halvdelen etter valgene dine, sortert etter pris mot samme nivå.', test:'Høyest testkarakter først. Produkter uten test kommer sist.', price:'Billigste først.'}[sort];
  $('grid').innerHTML = L.slice(0, shown).map((x, n) => card(x.i, n + 1, x.r)).join('') || '<div class="empty">Ingenting her. Slipp opp på et ønske eller hev budsjettet litt.</div>';
  $('more').classList.toggle('hide', L.length <= shown);
}
// Results follow every change at once: no "show" button needed.
function redraw() { drawSteps(); if (ready()) results(); else $('res').classList.add('hide'); save(); }
// Test winners follow the chosen categories (all of the page's categories before you choose).
let ALL = [];
function tops() {
  const cs = stepCats(), src = (cs ? ALL.filter(i => cs.includes(i.cat)) : ALL).filter(i => hardOK(i));
  const best = src.filter(i => i.test != null && i.test >= 7.5 && stock(i)).sort((a, b) => b.test - a.test || (a.vs_median ?? 0) - (b.vs_median ?? 0)).slice(0, 8);
  const names = FS && answered(FS) ? list(st[FS.id]).map(v => (FS.o.find(o => o[0] === v) || [, ''])[1].toLowerCase()) : [];
  $('topsh').textContent = names.length ? `Testvinnere på lager i ${names.join(', ')}` : 'Testvinnere på lager';
  $('tops').innerHTML = best.map(i => card(i, 0, {why:[], warn:[]})).join('') || '<div class="empty">Ingen testvinnere på lager i det du har valgt akkurat nå.</div>';
}
function next(sel) { const el = document.querySelector(sel); if (!el) return; const r = el.getBoundingClientRect(); if (r.top > innerHeight - 140) el.scrollIntoView({behavior:'smooth', block:'center'}); }
document.addEventListener('click', e => {
  const b = e.target.closest('[data-s]'), w = e.target.closest('[data-w]');
  if (b) { const s = b.dataset.s, step = C.steps.find(x => x.id === s), v = b.dataset.v, was = ready();
    if (multi(step)) { const a = list(st[s]); st[s] = a.includes(v) ? a.filter(x => x !== v) : [...a, v]; } else st[s] = st[s] === v ? undefined : v;  // tap again to clear
    shown = 24; redraw(); }  // no auto-scroll: you stay where you clicked
  if (w) { const k = w.dataset.w, x = W().find(v => v.k === k); if (st.wish.has(k)) st.wish.delete(k); else { W().filter(v => v.g === x.g && v.g !== 'Ønsker' && v.g !== 'Annet' && !v.size).forEach(v => st.wish.delete(v.k)); st.wish.add(k); } redraw(); }
});
$('pr').addEventListener('input', () => { nolimit = false; $('nolimit').setAttribute('aria-pressed', 'false'); st.max = +$('pr').value; redraw(); });
$('nolimit').addEventListener('click', () => { nolimit = !nolimit; st.max = nolimit ? null : +$('pr').value; $('nolimit').setAttribute('aria-pressed', String(nolimit)); redraw(); });
$('show').addEventListener('click', () => { results(); $('res').scrollIntoView({behavior:'smooth'}); });
$('show').textContent = 'Til resultatene ↓';
$('sort').addEventListener('change', results);
$('more').addEventListener('click', () => { shown += 24; results(); });
head(); ordbok();
fetch('data/klaer.json').then(r => r.json()).then(d => {
  items = (d.items || []).filter(i => i.price > 0);
  const all = C.cats ? items.filter(i => C.cats.includes(i.cat)) : items, tested = all.filter(i => i.reviews.some(v => v.kind === 'skrevet')).length;
  $('upd').textContent = `${all.length} produkter fra norske butikker, ${tested} med skreven test. Egenskaper merket som maskinlest kommer fra produsentens modellserier og er ikke kontrollert mot hver modell ennå. Sist oppdatert ${d.updated ? new Date(d.updated).toLocaleDateString('nb-NO', {day:'numeric', month:'long'}) : ''}.`;
  ALL = all; redraw();
}).catch(() => { $('steps').innerHTML = '<div class="empty">Produktene er ikke lastet ennå. Prøv igjen om litt.</div>'; });
// Test hook for tools/picker_guard.js (does nothing in the browser).
globalThis.__GUARD__?.register('kit', {C, st, setItems: v => { items = v.filter(i => i.price > 0); }, filtered, score, stepCats, W, sizeWish, sizeWishes, hardOK});
})();
