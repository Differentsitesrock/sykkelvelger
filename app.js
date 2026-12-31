const DEFAULT_BUDGET={road:25000,gravel:25000,mountain:15000,city:15000,cargo:50000,unsure:20000};
const esc=t=>String(t??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const state = {
  audience: 'adult', step: 0, advanced: [], catalog: [], history: [],
  answers: {
    adult: { surface: null, goal: null, assist: null, position: null, budget: 25000, budgetSet: true, height: '' },
    child: { height: '', skill: null, terrain: null, priority: [], budget: 5000, budgetSet: true }
  }
};
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const money = n => n == null ? 'Pris ikke bekreftet' : new Intl.NumberFormat('nb-NO').format(n) + ' kr';
const dateFmt = s => s ? new Date(s.slice(0,10) + 'T12:00:00').toLocaleDateString('nb-NO',{day:'numeric',month:'short',year:'numeric'}) : 'ukjent dato';
const slug = value => value.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const adultTypes = [
  ['road','Landevei','Asfalt, trening og fart','⌁'],
  ['gravel','Gravel','Asfalt, grus og lange omveier','↗'],
  ['mountain','Terreng','Skogssti, røtter og bakker','⌖'],
  ['city','By / hybrid','Pendling, trening og hverdagsbruk','→'],
  ['cargo','Lastesykkel','Barn, varer og mer bagasje','▰'],
  ['unsure','Ikke sikker','Vis meg retningen først','?']
];
const adultLabels = {road:'Landevei',gravel:'Gravel',mountain:'Terreng',city:'By / hybrid',cargo:'Lastesykkel',unsure:'Åpen for forslag'};
const adultCategoryFamilies = {road:['Landevei'],gravel:['Gravel','Elektrisk gravel'],mountain:['Terreng'],city:['Hybrid / pendling'],cargo:['Lastesykkel']};
const adultGoals = [
  ['fast','Trening og fart','Jeg vil presse tempoet og utvikle meg','↗'],
  ['comfort','Komfort og tur','Lengre turer, variert underlag, god flyt','⌁'],
  ['commute','Pendling','En sykkel som også fungerer i hverdagen','→'],
  ['explore','Oppdagelsesferd','Grus, nye ruter og kanskje bagasje','⌖'],
  ['family','Barn og bagasje','Transportere mer enn bare meg selv','▰']
];
const TYPE_GOALS={
  road:[['fast','Trening og fart','Jeg vil presse tempoet og bli sprekere','↗'],['long','Lange turer','Mange mil i komfort, uten å bli stiv i ryggen','⌁'],['commute','Pendling','Rask til jobb, men brukbar i hverdagen','→']],
  gravel:[['tour','Tur og eventyr','Grusveier, nye ruter og kanskje bagasje','⌖'],['fastg','Fart på grus','Trening og ritt, både på grus og asfalt','↗'],['commute','Pendling og hverdag','Én sykkel til jobb og helgetur','→']],
  mountain:[['easy','Rolige turer og enkel sti','Grusvei, skogsbilvei og lett sti','⌁'],['tech','Teknisk sti','Røtter, stein og bratte partier','⌖'],['xc','Fort og langt','Terrengritt og lange økter i skogen','↗']],
  city:[['commute','Til jobb og skole','Hver dag, i all slags vær','→'],['trim','Trening og tur','Litt fart, litt helg og noen bakker','↗'],['errands','Korte turer og handling','Butikken, besøk og kafé','▰']],
  cargo:[['kids','Kjøre barn','Barnehage, skole og helgeturer','▰'],['goods','Handling og varer','Bytte ut bilen på butikken','→'],['both','Litt av begge','Barn på vei bort, varer på vei hjem','⌁']]
};
const GOAL_ALIAS={long:'comfort',tour:'explore',fastg:'fast',easy:'explore',tech:'explore',xc:'fast',trim:'comfort',errands:'commute',kids:'family',goods:'family',both:'family'};
const G=a=>GOAL_ALIAS[a.goal]||a.goal;
const goalsFor=a=>TYPE_GOALS[a.surface]||adultGoals;
const GOAL_TEXT={long:[/endurance|komfort|lang/i,'Komfortabel geometri for lange turer'],fast:[/race|aero|rask|lett|stiv/i,'Bygget for fart'],fastg:[/race|rask|lett|ritt/i,'Rask på grus'],tour:[/bagasje|bikepack|feste|tur|eventyr/i,'Laget for tur og bagasje'],
  easy:[/hardtail|nybegynn|trygg|rolig|enkel/i,'Trygg og enkel på grus og lett sti'],tech:[/fulldemp|full-?demp|bakdemp|1[3-6]0 ?mm|trail|stisykkel/i,'Mer demping for røtter og stein'],xc:[/xc|cross|ritt|lett|rask/i,'Lett og rask for lange økter'],
  commute:[/skjerm|bagasjebrett|lys|pendl|hverdag/i,'Praktisk utstyr til hverdagen'],trim:[/sporty|rask|lett|trening|fitness/i,'Sporty nok til trening'],errands:[/bagasjebrett|kurv|lavt innsteg|oppreist|komfort/i,'Lett å gå av og på, og plass til poser'],
  kids:[/barn|seter|kasse|langhale|longtail/i,'Plass til barn'],goods:[/kasse|last|kg|bagasje/i,'Tar mye last'],both:[/barn|kasse|langhale|longtail/i,'Barn og varer i samme sykkel']};
const childTerrains = [['mixed','Asfalt og grus','Sykkelvei, skolevei og grussti','↗'],['trail','Mest sti','Skogsstier og røtter','⌖'],['city','Hverdag og skole','Korte turer og praktisk bruk','→']];
const goalLabels = Object.fromEntries([...adultGoals,...Object.values(TYPE_GOALS).flat()].map(([key,label])=>[key,label]));
const assistLabels = {no:'Uten motor',yes:'Motorhjelp ønskes',open:'Åpen for el'};
const positionOptions = [
  ['sporty','Sportslig','Mer fremoverlent. For deg som vil sykle raskt.'],
  ['balanced','Balansert','Litt fremoverlent. God balanse mellom fart og komfort.'],
  ['upright','Oppreist','Ryggen mer rett. God oversikt og avslappet sykling.'],
  ['open','Usikker','Vis alle sittestillinger. Jeg har ingen preferanse ennå.']
];
const positionLabels = {sporty:'Sportslig',balanced:'Balansert',upright:'Oppreist',open:'Åpen for sittestilling'};

async function init(){
  try{
    const [catalog,history]=await Promise.all([fetch('data/catalog.json').then(r=>r.json()),fetch('data/price-history.json').then(r=>r.json())]);
    state.catalog=catalog.products;state.day=catalog.observed_at;state.history=history.observations;
    Pris.start({vindu:priceWindow,nokkel:'sykkel',sted:()=>$('#folger'),finn:followed});bindAudience();renderWizard();renderPromoted();renderAll();
  }catch(error){$('#questionBody').innerHTML='<p>Sykkeldataene kunne ikke lastes. Start den lokale serveren fra prosjektmappen.</p>';}
}
function bindAudience(){
  $$('.audience-tab').forEach(button=>button.onclick=()=>{
    const nextAudience=button.dataset.audience;
    if(state.audience!==nextAudience){
      state.audience=nextAudience;state.step=0;state.advanced=[];
      state.answers[nextAudience]=nextAudience==='adult'?{surface:null,goal:null,assist:null,position:null,budget:25000,budgetSet:true,height:''}:{height:'',skill:null,terrain:null,priority:[],budget:5000,budgetSet:true};
    }else state.step=0;
    $('#recommendations').hidden=true;renderWizard();
  });
}
function questionCopy(){
  if(state.audience==='adult') return [
    ['Velg sykkeltype','Velg kategorien du vil utforske. Bruk og utstyr finjusterer vi i neste steg.'],
    ['Hva skal du bruke den mest til?','Velg det som ligner mest. Vi tar hensyn til resten når vi viser sykler.'],
    ['Sett rammene','Velg prisnivå og finjuster motor eller komponenter hvis du har preferanser.']
  ][state.step];
  return [
    ['Hvor stort er barnet?','Legg inn høyden, og velg erfaring for å gå videre. Alder er mindre presis enn høyde.'],
    ['Hvor skal barnet sykle?','Velg det vanligste underlaget — så får du forslag med en gang.'],
    ['Sett rammene','Velg prisnivå og hva som betyr mest. Treffene oppdateres mens du justerer.']
  ][state.step];
}
function renderWizard(){
  const a=state.answers[state.audience], [title,help]=questionCopy();
  const compass=document.body.classList.contains('design-compass');
  $('#questionTitle').textContent=compass?'Finn sykkelen som passer deg':title;$('#questionHelp').textContent=compass?'':help;
  $('#questionHelp').hidden=compass;
  $('#finderEyebrow').textContent=state.audience==='adult'?'DIN SYKKEL · 3 STEG':'TIL ET BARN · 3 STEG';
  $('#stepCount').textContent=compass?String(state.step+1):String(state.step+1).padStart(2,'0');
  $('.step-count i').textContent=compass?'/ 3':'/ 03';
  $('#progress').style.width=`${((state.step+1)/3)*100}%`;
  $('#backBtn').hidden=state.step===0;
  $('#backBtn').textContent=state.step===1?'← Endre sykkeltype':state.audience==='child'?'← Endre høyde og erfaring':'← Endre bruk';
  $('#nextBtn').hidden=state.step!==2;
  $('#nextBtn').textContent='Vis sykler ↗';
  $$('.audience-tab').forEach(button=>button.classList.toggle('active',button.dataset.audience===state.audience));
  $('#stepHint').textContent=state.step===2?'Velg «Vis sykler» når du er klar. Du kan gå tilbake og endre svar.':state.audience==='adult'?'Velg et svar for å gå rett videre. Du kan gå tilbake og endre det.':'Velg et svar for å gå rett videre. Høyde kan justeres underveis.';
  if(state.audience==='adult') renderAdultStep(a); else renderChildStep(a);
  if(state.audience==='child'&&state.step===2)$('#recommendations').hidden=false;
  if(!$('#recommendations').hidden&&state.step===2)renderResults();
  $('#backBtn').onclick=()=>{state.step=Math.max(0,state.step-1);$('#recommendations').hidden=true;renderWizard();};
  $('#nextBtn').onclick=finishFinder;
  $('#skipBtn').onclick=()=>{
    if(state.audience==='adult'){
      if(state.step===0)a.surface='unsure';
      if(state.step===1){a.goal=null;a.assist='open';a.position=null;}
      if(state.step===2)a.budgetSet=false;
    }else{
      if(state.step===0){a.height='';a.skill=null;}
      if(state.step===1){a.terrain=null;a.priority=[];}
      if(state.step===2)a.budgetSet=false;
    }
    if(state.step<2){advanceStep();}else{$('#recommendations').hidden=false;renderResults();}
  };
  bindAnswerEdits();
  $('#skipBtn').hidden=state.step===2;
}
function heightOk(a){const h=+a.height;return h>=130&&h<=215;}
function updateNext(){const a=state.answers[state.audience];const need=state.audience==='adult'&&state.step===2&&!heightOk(a);const b=$('#nextBtn');b.disabled=need;b.textContent=need?'Legg inn høyden din først':'Vis sykler ↗';}
// size_fit row: [label, height from, height to, low entry, price, shop, url, model year, stock, 1 = range given by shop or maker].
// nosize row: [price, shop, url, model year, stock] for shops that do not name a size.
const WHEEL_HEIGHT={12:[73,96],14:[85,102],16:[95,117],18:[105,127],20:[110,135],24:[130,160],26:[140,175],27.5:[150,185]};
function sizeFits(product,h){const slack=product.child?0:2;return (product.size_fit||[]).filter(([,lo,hi])=>h>=lo-slack&&h<=hi+slack);}
const frameRows=(product,frame)=>(product.size_fit||[]).filter(z=>frame==='low'?z[3]||!product.size_fit.some(y=>y[3]):frame==='any'?!z[3]:true);
// The bike as this rider can buy it: price, shop, link and model year all belong to a size that fits. Null = not in stock for them.
function forRider(product,a){
  const h=+a.height||0,rows=product.size_fit||[],frame=product.child?null:a.frame;let hits=frameRows(product,frame);
  if(h)hits=hits.filter(z=>sizeFits(product,h).includes(z));
  if(rows.length&&!hits.length)return null;
  let offers=hits.map(z=>({size:z[0],lo:z[1],hi:z[2],price:z[4],shop:z[5],url:z[6],year:z[7],stock:z[8],stated:z[9]}));
  if(!rows.length||!h)offers=offers.concat((product.nosize||[]).map(o=>({price:o[0],shop:o[1],url:o[2],year:o[3],stock:o[4]})));
  if(!offers.length)return null;
  offers.sort((x,y)=>x.price-y.price||(x.stock==='in_stock'?0:1)-(y.stock==='in_stock'?0:1)||(y.year||0)-(x.year||0));
  const o=offers[0],seen=new Set([o.shop]);
  const wheel=product.child&&/^\d{2}([.,]5)?["″]/.test(o.size||'')?parseFloat(o.size.replace(',','.')):product.wheel_inches;
  return {...product,price:o.price,retailer:o.shop,source:o.shop,url:o.url,buy:o,wheel_inches:wheel,fits:h?hits:[],
    model:product.years?product.base+(o.year?` ${o.year}`:''):product.model,
    offers:offers.filter(x=>x===o||!seen.has(x.shop)&&seen.add(x.shop))};
}
function advanceStep(){state.step=Math.min(2,state.step+1);renderWizard();}
function renderAdultStep(a){
  if(state.step===0){
    $('#questionBody').innerHTML=`${stepHeading('01','Hvilken sykkeltype ser du etter?')}<div class="option-grid">${adultTypes.map(([value,label,desc,icon])=>choice(value,label,desc,icon,a.surface===value)).join('')}</div>`;
    bindChoices(value=>{if(a.surface!==value){a.goal=null;a.assist=null;a.position=null;a.budget=DEFAULT_BUDGET[value]||25000;a.budgetSet=true;state.advanced=[];}a.surface=value;advanceStep();});return;
  }
  if(state.step===1){
    const options=goalsFor(a);
    $('#questionBody').innerHTML=`<div class="answer-stack">${adultTypeSummary(a)}<div class="answer-current">${stepHeading('02','Hva skal du bruke den mest til?')}<div class="option-grid">${options.map(([v,l,d,i])=>choice(v,l,d,i,a.goal===v)).join('')}</div></div></div>`;
    bindChoices(value=>{a.goal=value;advanceStep();});return;
  }
  $('#questionBody').innerHTML=`<div class="answer-stack">${adultTypeSummary(a)}${adultGoalSummary(a)}</div><div class="answer-current">${stepHeading('03','Budsjett og utstyr')}${budgetMarkup(a.budget,a.budgetSet,'Voksensykkel')}
    <div class="step-panel final-preferences">
      ${pillGroup('Motorhjelp? '+glossaryInfo('motor'),' ',[['no','Uten motor'],['yes','Med motor'],['open','Åpen']],'assist',a.assist)}
      ${pillGroup('Hvor vant er du?',' så vi ikke selger deg en racer du ikke trenger',[['nybeg','Ny eller lenge siden'],['mosjon','Mosjonist'],['ambis','Trener mye']],'level',a.level)}
      ${positionMarkup(a.position)}
      ${pillGroup('Ramme','',[['any','Vanlig'],['low','Lavt innsteg'],['open','Spiller ingen rolle']],'frame',a.frame)}
      <div class="panel-group"><div class="panel-label">Din høyde<small> må fylles ut, så vi bare viser sykler som finnes i din størrelse</small></div><input id="adultHeight" class="height-input" inputmode="numeric" placeholder="f.eks. 180" value="${a.height||''}"> cm <button type="button" id="noHeight" class="link-btn">Vis uten høyde</button></div>
    </div>${advancedMarkup(true)}</div>`;
  $('#adultHeight').oninput=e=>{a.height=e.target.value.replace(/\D/g,'');a.noHeight=false;updateNext();if(!$('#recommendations').hidden)renderResults();};
  bindPills('frame',value=>{a.frame=value;renderWizard();});updateNext();
  $('#noHeight').onclick=()=>{a.height='';a.noHeight=true;$('#recommendations').hidden=false;renderResults();$('#recommendations').scrollIntoView({behavior:'smooth',block:'start'});};
  bindBudget(a,()=>{renderResults();});
  bindPills('assist',value=>{a.assist=value;renderWizard();});
  bindPills('position',value=>{a.position=value;renderWizard();});
  bindPills('level',value=>{a.level=value;renderWizard();});
  bindAdvanced();
}
function renderChildStep(a){
  if(state.step===0){
    $('#questionBody').innerHTML=`${stepHeading('01','Hvor stort er barnet?')}<div class="child-input"><div class="child-height"><label for="childHeight">Barnets høyde i cm</label><input id="childHeight" inputmode="numeric" type="number" min="75" max="180" placeholder="f.eks. 120" value="${a.height}"><small>Oppgi høyden, ikke sykkelstørrelsen. Trykk Enter for å hoppe over erfaring.</small></div><div class="child-experience"><div class="panel-label">Erfaring</div>${[['new','Lærer / ny på sykkel','◌'],['confident','Sykler allerede','↗'],['advanced','Klar for sti og gir','⌖']].map(([v,l,i])=>choice(v,l,'',i,a.skill===v,true)).join('')}</div></div><div class="micro-note">Høyde er et bedre startpunkt enn alder. Vi viser størrelsesgrunnlaget på treffene.</div>`;
    $('#childHeight').oninput=e=>a.height=e.target.value;$('#childHeight').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();advanceStep();}};bindChoices(v=>{a.skill=v;advanceStep();});return;
  }
  if(state.step===1){
    const options=childTerrains;
    $('#questionBody').innerHTML=`<div class="answer-stack">${answerSummary('01 · Barnets størrelse og erfaring',childDetails(a),'♟',0,a.skill)}<div class="answer-current">${stepHeading('02','Hvor skal barnet sykle?')}<div class="option-grid child-terrain-grid">${options.map(([v,l,d,i])=>choice(v,l,d,i,a.terrain===v)).join('')}</div></div></div>`;
    bindChoices(v=>{a.terrain=v;advanceStep();});return;
  }
  $('#questionBody').innerHTML=`<div class="answer-stack">${answerSummary('01 · Barnets størrelse og erfaring',childDetails(a),'♟',0,a.skill)}${answerSummary('02 · Hvor skal barnet sykle?',childTerrains.find(x=>x[0]===a.terrain)?.[1]||'Ikke valgt','↗',1,a.terrain,childTerrains.find(x=>x[0]===a.terrain)?.[2])}</div><div class="answer-current">${stepHeading('03','Budsjett og prioriteringer')}${budgetMarkup(a.budget,a.budgetSet,'Barne- og juniorsykkel')}<div class="step-panel final-preferences"><div class="panel-group"><div class="panel-label">Hva vil dere merke mest? <small>Velg flere</small></div><div class="child-marks">${[['light','Lav vekt'],['simple','Enkel å bruke'],['value','God pris'],['sturdy','Robust']].map(([key,label])=>`<label class="child-mark"><input type="checkbox" value="${key}" ${a.priority.includes(key)?'checked':''}>${label}</label>`).join('')}</div></div></div><div class="micro-note">Sykkelen skal passe nå — ikke kjøpes for barnet å vokse inn i.</div></div>`;
  bindBudget(a,()=>renderResults());$$('.child-mark input').forEach(input=>input.onchange=()=>{a.priority=$$('.child-mark input:checked').map(x=>x.value);renderResults();});
}
function stepHeading(number,title){return `<div class="panel-label step-section-heading"><span class="step-number">${Number(number)||number}</span><span>${title}</span></div>`;}
function adultTypeSummary(a){
  const opt=adultTypes.find(x=>x[0]===a.surface);
  return answerSummary('01 · Hvilken sykkeltype ser du etter?',opt?.[1]||'Ikke valgt',opt?.[3]||'↗',0,a.surface,opt?.[2]);
}
function adultGoalSummary(a){
  const opt=goalsFor(a).find(x=>x[0]===a.goal);
  return answerSummary('02 · Hva skal du bruke den mest til?',opt?.[1]||'Ikke valgt',opt?.[3]||'↗',1,a.goal,opt?.[2]);
}
function answerSummary(label,value,icon,editStep,illustration,desc=''){
  if(!document.body.classList.contains('design-compass'))return `<div class="answer-summary"><span class="answer-summary-icon" aria-hidden="true">${icon}</span><span class="answer-summary-copy"><small>${label}</small><b>${value}</b></span><button type="button" class="edit-answer" data-edit-step="${editStep}">Endre</button></div>`;
  const [number,title]=label.split(' · ');
  return `<div class="chosen-section">${stepHeading(number,title)}<button type="button" class="choice selected retained-choice edit-answer" data-edit-step="${editStep}" data-illustration="${illustration||''}" aria-label="Endre ${value}"><span class="choice-icon" aria-hidden="true">${icon}</span><span class="choice-copy"><strong>${value}</strong>${desc?`<small>${desc}</small>`:''}</span><span class="retained-action"><span class="selected-check">✓</span><span>Endre</span></span></button></div>`;
}
function childDetails(a){const skill=({new:'Lærer å sykle',confident:'Sykler fra før',advanced:'Klar for sti og gir'})[a.skill]||'Erfaring ikke valgt';return `${a.height?`${a.height} cm`:'Høyde ikke oppgitt'} · ${skill}`;}
function bindAnswerEdits(){$$('.edit-answer').forEach(button=>button.onclick=()=>{state.step=Number(button.dataset.editStep);$('#recommendations').hidden=true;renderWizard();});}
function choice(value,label,desc,icon,selected,compact=false){return `<button type="button" class="choice ${compact?'compact ':''}${selected?'selected':''}" data-answer="${value}"><span class="choice-icon">${icon}</span><span><strong>${label}</strong>${desc?`<small>${desc}</small>`:''}</span>${selected?'<span class="tick">✓</span>':''}</button>`;}
function bindChoices(callback){$$('.choice[data-answer]').forEach(button=>button.onclick=()=>callback(button.dataset.answer));}
function pillGroup(label,hint,options,key,selected){return `<div class="panel-group"><div class="panel-label">${label}<small>${hint}</small></div><div class="pill-row">${options.map(([value,text])=>`<button class="pill ${selected===value?'active':''}" type="button" data-group="${key}" data-value="${value}">${text}</button>`).join('')}</div></div>`;}
function bindPills(key,callback){$$(`.pill[data-group="${key}"]`).forEach(button=>button.onclick=()=>callback(button.dataset.value));}
function positionMarkup(selected){
  return pillGroup('Sittestilling? '+glossaryInfo('position'),' ',positionOptions.map(([value,label])=>[value,label]),'position',selected).replace('<div class="pill-row">','<p class="position-help">Sportslig er mer fremoverlent, oppreist gir en rettere rygg.</p><div class="pill-row">');
}
function budgetMarkup(value,set,label){
  const controls=`<input class="budget-range" id="budgetRange" type="range" min="1000" max="100000" step="1000" value="${value}" aria-label="Cirka makspris"><div class="range-labels"><span>1 000 kr</span><span>100 000+ kr</span></div><label class="budget-check"><input id="noBudget" type="checkbox" ${set?'':'checked'}> Jeg har ikke bestemt meg ennå</label>`;
  if(!document.body.classList.contains('design-compass'))return `<div class="budget-area"><div class="budget-row"><label for="budgetRange">Cirka makspris · ${label}</label><strong id="budgetDisplay">${set?money(value):'Åpent budsjett'}</strong></div>${controls}</div>`;
  const icon='<svg viewBox="0 0 260 150" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"><ellipse cx="131" cy="132" rx="99" ry="5" fill="#52604b" opacity=".13"/><g stroke="#405745" stroke-linejoin="round"><rect x="36" y="30" width="157" height="78" rx="5" fill="#b0bd9e" stroke-width="2.7" transform="rotate(-9 113 69)"/><path d="M50 34l130-18" stroke="#e3e9d9" stroke-width="2"/><rect x="43" y="38" width="153" height="78" rx="6" fill="#d3dec5" stroke-width="2.7"/><path d="M52 56q12 0 12-9h110q0 9 13 9v42q-13 0-13 9H64q0-9-12-9z" fill="#e5eadd" stroke="#7b9475" stroke-width="2"/><circle cx="120" cy="77" r="19" fill="#a3b596" stroke="#5d7857" stroke-width="2"/><path d="M114 64v26m15-25-14 12 16 13" fill="none" stroke="#405745" stroke-width="3.5" stroke-linecap="round"/><path d="M65 77h17M158 77h17M69 55h17M159 99h17" stroke="#7e9276" stroke-width="2" stroke-linecap="round"/></g><g stroke="#776b4e" stroke-width="2"><path d="M169 105v13c0 7 38 7 38 0v-13" fill="#b9a47a"/><ellipse cx="188" cy="105" rx="19" ry="7" fill="#ddcba3"/><path d="M184 105h8" stroke="#947e57"/><path d="M195 112v13c0 8 40 8 40 0v-13" fill="#b9a47a"/><ellipse cx="215" cy="112" rx="20" ry="7" fill="#e1cda1"/><ellipse cx="215" cy="112" rx="13" ry="4" fill="none" stroke="#a88e5f" stroke-width="1.6"/></g></svg>';
  return `<div class="budget-area budget-card"><div class="budget-card-header"><span class="choice-icon" aria-hidden="true">${icon}</span><div class="budget-copy"><label for="budgetRange">Hvor mye vil du bruke?</label><small>Sett en cirka makspris, eller hold budsjettet åpent.</small></div><strong id="budgetDisplay">${set?money(value):'Åpent budsjett'}</strong></div><div class="budget-controls">${controls}</div></div>`;
}
function bindBudget(a,onChange=()=>{}){$('#budgetRange').oninput=e=>{a.budget=+e.target.value;a.budgetSet=true;$('#budgetDisplay').textContent=money(a.budget);$('#noBudget').checked=false;onChange();};$('#noBudget').onchange=e=>{a.budgetSet=!e.target.checked;$('#budgetDisplay').textContent=e.target.checked?'Åpent budsjett':money(a.budget);onChange();};}
const HAS={electronic:p=>p.electronic,carbon:p=>p.carbon,'frame-carbon':p=>/^Karbon/.test(p.material||''),hydraulic:p=>p.hydraulic===true,clearance40:p=>p.tire_clearance>=40};
function advancedMarkup(inline=false){
  const options=[['electronic','Elektroniske gir','electronic'],['carbon','Karbonhjul','carbon'],['frame-carbon','Karbonramme','frame'],['hydraulic','Hydrauliske bremser','hydraulic'],['clearance40','Minst 40 mm dekklaring','clearance']].filter(([k])=>state.catalog.filter(HAS[k]).length>=5);
  const contents=options.map(([value,label,key])=>`<div class="advanced-option"><label><input type="checkbox" value="${value}" ${state.advanced.includes(value)?'checked':''}>${label}</label>${glossaryInfo(key,label)}</div>`).join('');
  return inline?`<details class="advanced-inline"><summary>Ønsker du bestemte komponenter?</summary><div class="advanced-grid">${contents}</div></details>`:contents;
}
function bindAdvanced(){$$('.advanced-option input').forEach(input=>input.onchange=()=>{state.advanced=$$('.advanced-option input:checked').map(x=>x.value);if(!$('#recommendations').hidden)renderResults();});$$('.advanced-option .info>summary').forEach(summary=>summary.onclick=e=>e.stopPropagation());}
function finishFinder(){
  if(state.audience==='adult'&&!heightOk(state.answers.adult)){updateNext();$('#adultHeight')?.focus();return;}
  $('#recommendations').hidden=false;renderResults();$('#recommendations').scrollIntoView({behavior:'smooth',block:'start'});
}
function hasMotor(product){return product.assist===true||product.tags?.some(tag=>['elektrisk','el-sykkel','elsykkel'].includes(tag.toLowerCase()));}
function adultCandidate(product,a){
  if(a.surface&&a.surface!=='unsure'&&!adultCategoryFamilies[a.surface]?.includes(product.category))return false;
  if(G(a)==='family'&&a.surface!=='cargo')return false;
  if(a.surface==='road'&&G(a)==='commute'&&product.commute_fit==='poor')return false;
  if(a.assist==='yes'&&!hasMotor(product))return false;
  if(a.assist==='no'&&hasMotor(product))return false;
  if(a.frame==='low'&&!product.low_entry)return false;
  if(a.frame==='any'&&product.low_entry&&!(product.size_fit||[]).some(z=>!z[3]))return false;
  return true;
}
function adultScore(product){
  const a=state.answers.adult;let score=0;const why=[];const cat=product.category;const electric=!!product.assist||product.tags?.includes('elektrisk');
  if(a.surface==='road'){if(cat==='Landevei'){score+=8;why.push('Laget for asfalt og trening');}else if(cat==='Gravel'){score+=2;why.push('Kan også rulle fint på asfalt');}else score-=4;}
  if(a.surface==='gravel'){if(cat==='Gravel'||cat==='Elektrisk gravel'){score+=8;why.push('Bygget for grus og blandet underlag');}else if(cat==='Landevei'&&product.tire_clearance>=32)score+=1;else score-=5;}
  if(a.surface==='mountain'){if(cat==='Terreng'){score+=8;why.push('Bygget for sti og terreng');}else score-=5;}
  if(a.surface==='city'){if(cat==='Hybrid / pendling'){score+=8;why.push('Praktisk til by og pendling');}else if(cat==='Lastesykkel')score+=2;else score-=4;}
  if(a.surface==='cargo'){if(cat==='Lastesykkel'){score+=9;why.push('Laget for barn eller last');}else score-=6;}
  if(a.surface==='unsure')score+=cat==='Gravel'?2:0;
  if(G(a)==='fast'&&['Landevei','Terreng'].includes(cat)){score+=2;why.push('Relevant til trening');}
  if(G(a)==='comfort'&&['Gravel','Hybrid / pendling','Lastesykkel'].includes(cat)){score+=2;why.push('Komfortorientert valg');}
  if(G(a)==='commute'&&['Hybrid / pendling','Lastesykkel'].includes(cat)){score+=3;why.push('Praktisk i hverdagen');}
  if(G(a)==='commute'&&a.surface==='road'&&product.commute_fit==='good'){score+=4;why.push('Et mer anvendelig landeveisbygg til hverdagsbruk');}
  if(G(a)==='commute'&&a.surface==='road'&&product.commute_fit==='limited'){score-=2;why.push('Mer sportslig valg; sjekk praktisk utstyr for pendling');}
  if(G(a)==='explore'&&['Gravel','Elektrisk gravel','Terreng'].includes(cat)){score+=3;why.push('Passer tur og utforsking');}
  if(G(a)==='family'&&cat==='Lastesykkel'){score+=4;why.push('For transport av barn og ting');}
  if(a.assist==='yes'&&electric){score+=3;why.push('Motorhjelp');}
  if(a.position==='upright'&&['Hybrid / pendling','Lastesykkel'].includes(cat))score+=2;
  if(a.position==='sporty'&&cat==='Landevei')score+=2;
  if(a.budgetSet&&product.price!=null)score+=product.price<=a.budget?2:-6;
  const warn=[];const L=['nybeg','mosjon','ambis'],d=a.level&&product.level?Math.abs(L.indexOf(a.level)-L.indexOf(product.level)):0;
  {const gt=GOAL_TEXT[a.goal];const txt=`${product.model} ${product.review?.why||''} ${product.review?.warn||''}`;if(gt&&gt[0].test(txt)){score+=5;why.unshift(gt[1]);}
   if(a.goal==='tech'&&cat==='Terreng'&&/hardtail/i.test(txt)){score-=3;warn.push('Hardtail: går fint på sti, men en fulldemper er mer komfortabel i teknisk terreng');}
   if(cat==='Lastesykkel'){if(/langhale|longtail/i.test(txt))why.push('Langhale: smal og lett å parkere, plass til barn bak');else if(/kasse/i.test(txt))why.push('Kasse foran: du ser barna, og den tar mye varer');}}
  if(a.level&&product.level){if(d===0){score+=8;why.push(a.level==='nybeg'?'Enkel og trygg å komme i gang med':a.level==='mosjon'?'Riktig nivå for en mosjonist':'Nok sykkel for mye trening');}else if(d===2){score-=12;warn.push(a.level==='nybeg'?'Mer krevende og dyrere sykkel enn en nybegynner trenger':'Enklere sykkel enn du kanskje vil ha');}else score-=3;}
  if(+a.height&&!product.size_fit?.length)score-=4;
  if(a.level==='nybeg'&&product.price>25000){score-=6;warn.push('Dyrere enn en førstesykkel trenger å være');}if(product.match){for(const k of ['surface:'+a.surface,'goal:'+G(a),'assist:'+a.assist]){const m=product.match[k];if(!m)continue;if(!m.ok)score-=100;score+=m.score*2;why.unshift(...m.why.filter(w=>!/^(Landeveissykkel|Gravelsykkel|Terrengsykkel|Bysykkel|Lastesykkel):/.test(w)&&!(a.level&&/riktig nivå/.test(w))));warn.push(...m.warn);}}
  for(const f of state.advanced){if(f==='electronic')product.electronic?(score+=3,why.push('Elektroniske gir')):score-=100;if(f==='carbon')product.carbon?(score+=3,why.push('Karbonhjul')):score-=100;if(f==='frame-carbon')/^Karbon/.test(product.material||'')?(score+=2,why.push('Karbonramme')):score-=100;if(f==='hydraulic')product.hydraulic===true?(score+=2,why.push('Hydrauliske bremser')):score-=100;if(f==='clearance40')product.tire_clearance>=40?(score+=2,why.push('Plass til brede dekk')):score-=100;}
  const seen=new Set();return {score,why:why.filter(t=>{const k=t.split(':')[0];return seen.has(k)?false:seen.add(k)}).slice(0,3),warn:[...new Set(warn)].slice(0,2)};
}
function childScore(product){
  const a=state.answers.child;let score=0;const why=[];if(!product.child)return {score:-100,why};
  if(a.height){const b=product.buy;if(!b?.hi)return {score:-100,why};score+=b.stated?12:5;why.push(b.stated?`Oppgitt for ${b.lo}–${b.hi} cm`:`Ca. ${b.lo}–${b.hi} cm · sjekk modellens guide`);}
  if(a.skill==='new'&&product.wheel_inches<=16){score+=3;why.push('Enkel for nye syklister');}
  if(a.skill==='advanced'&&product.wheel_inches>=20){score+=2;why.push('Gir mer rom for videre sykling');}
  if(a.terrain==='trail'&&product.tags?.includes('terreng')){score+=5;why.push('Mer rettet mot sti');}
  if(a.terrain==='city'&&product.wheel_inches<=20){score+=2;why.push('Praktisk størrelse til hverdag');}
  if(a.priority.includes('light')&&product.weight_kg){score+=Math.max(0,7-product.weight_kg);why.push(`${String(product.weight_kg).replace('.',',')} kg`);}
  if(a.priority.includes('value')&&product.price!=null)score+=Math.max(0,6-product.price/1500);
  if(a.budgetSet&&product.price!=null)score+=product.price<=a.budget?3:-7;
  return {score,why:[...new Set(why)].slice(0,2)};
}
// The price window shows the size and shop of the card that was clicked. Curves are fetched the first time a window opens.
const windows=new Map();let curves=null;
function addWindow(p){const id=`${followId(p)}|${Math.round(p.price||0)}`;windows.set(id,p);return id;}
// With a height given: shops that have the size. Without: the lowest price in each of the other shops, any size.
function otherShops(p){if(p.offers)return p.offers.slice(1,5).map(o=>({butikk:o.shop,pris:o.price,url:o.url}));
  const best=new Map();for(const o of [...(p.size_fit||[]).map(z=>({butikk:z[5],pris:z[4],url:z[6]})),...(p.nosize||[]).map(z=>({butikk:z[1],pris:z[0],url:z[2]}))])if(o.butikk!==p.retailer&&!(best.get(o.butikk)?.pris<=o.pris))best.set(o.butikk,o);
  return [...best.values()].sort((a,b)=>a.pris-b.pris).slice(0,4);}
function priceWindow(id){const p=windows.get(id);if(!p||p.price==null)return null;const key=`${p.url}|${Math.round(p.price)}`;
  curves||=fetch('data/pris.json').then(r=>{if(!r.ok)throw Error('pris.json');return r.json();}).catch(e=>{curves=null;throw e;});
  return {id:followId(p),navn:`${p.brand} ${p.model}`,under:p.buy?.size?`Størrelse ${p.buy.size}`:'',bilde:p.image,pris:p.price,butikk:p.retailer,url:p.url,pd:p.dom?.[key],andreTittel:'Også hos',andreNote:'Sjekk årsmodell og størrelse hos butikken.',
    historikk:curves.then(c=>({h:c[key]||[[state.day,p.price]],andre:otherShops(p)}))};}
const followId=p=>[p.id,p.retailer,p.buy?.size||''].join('|');  // the same size in the same shop, so the comparison holds
function followed(id){const [pid,shop,size]=id.split('|'),p=state.catalog.find(x=>String(x.id)===pid);if(!p)return null;
  const o=[...(p.size_fit||[]).filter(z=>z[5]===shop&&(!size||z[0]===size)).map(z=>({pris:z[4],url:z[6]})),...(size?[]:(p.nosize||[]).filter(z=>z[1]===shop).map(z=>({pris:z[0],url:z[2]})))].sort((a,b)=>a.pris-b.pris)[0];
  return o?{...o,butikk:shop,navn:`${p.brand} ${p.base||p.model}${size?`, størrelse ${size}`:''}`}:null;}
// Price log of the shop page we link to: runs {observed_at, last_seen, price_nok} with the page's lowest price that day.
function getHistory(product){const page=(product.url||'').split('?')[0];return state.history.filter(x=>x.source_url===page).sort((a,b)=>a.observed_at.localeCompare(b.observed_at));}
// The verdict is worked out per size and shop by engine/prisdom.py, the same rules as on our other sites.
function assessPrice(product){
  if(product.price==null)return {t:'kort',k:'Ingen bekreftet nåpris',x:'Kontroller prisen hos butikken.'};
  return product.dom?.[`${product.url}|${Math.round(product.price)}`]||{t:'kort',k:'Vi følger prisen',x:'Etter 30 dager kan vi si om den er god.'};
}
const SIZE_TABLE={road:[[0,160,'XS / 47–50'],[160,168,'S / 51–52'],[168,176,'M / 53–54'],[176,184,'L / 55–56'],[184,192,'XL / 57–58'],[192,250,'XXL / 60+']],
  mtb:[[0,158,'XS'],[158,168,'S'],[168,178,'M'],[178,188,'L'],[188,250,'XL']]};
function sizeAdvice(product,height){const h=+height;if(product.child)return '';
  if(!h)return state.answers.adult.noHeight?`<li class="why-warn">Vær obs: Du har ikke oppgitt høyde. Sjekk at butikken har din størrelse før du kjøper.</li>`:'';
  if(product.fits?.length){const here=product.fits.filter(z=>z[5]===product.retailer&&z[4]===product.price&&z[6].split('?')[0]===product.url.split('?')[0]),f=here.length?here:product.fits;
    return `<li class="why-size">Din størrelse er ${product.buy.stock==='in_stock'?'på lager':'i nettbutikken, men lageret er ikke oppgitt'}: ${[...new Set(f.map(z=>esc(z[0])))].join(', ')}${f.some(z=>!z[9])?' (generell tabell, sjekk merkets egen)':''}</li>`;}
  const none='Vær obs: Butikken oppgir ikke hvilke størrelser som er på lager. Sjekk før du kjøper.';
  const t=['Landevei','Gravel','Elektrisk gravel'].includes(product.category)?SIZE_TABLE.road:SIZE_TABLE.mtb,row=product.category!=='Lastesykkel'&&t.find(([lo,hi])=>h>=lo&&h<hi);
  return `<li class="why-warn">${none}${row?` ${row[2]} passer ofte ${h} cm (generell tabell).`:''}</li>`;}
// The review is written for one model year; say so when the price is for another.
function yearNote(product){const y=product.buy?.year,r=product.review_year;
  if(!r||!product.years||y===r)return '';
  return `<li class="why-warn">Vær obs: ${y?`Prisen gjelder ${y}-modellen`:'Butikken oppgir ikke årsmodell'}. Vurderingen er skrevet for ${r}-modellen, så sjekk utstyret hos butikken.</li>`;}
// The shown price against similar bikes in the catalogue. Far off (over 45 %) usually means another kind of bike, not a deal.
function peerNote(product){const g=product.peer;if(!g||!product.price)return '';const d=Math.round((product.price/g.median-1)*100);
  return Math.abs(d)>45?'':`${Math.abs(d)<3?'Omtrent som medianen':`${Math.abs(d)} % ${d<0?'under':'over'} medianen`} for ${g.text} (${g.n} sykler).`;}
function reasonHtml(item){
  const r=item.product.review;const rv=r?`<p class="review-why"><b>Vår vurdering:</b> ${esc(r.why)}</p>`:'';const rw=r&&r.warn?`<li class="why-warn">Vær obs: ${esc(r.warn)}</li>`:'';
  const w=(item.why||[]).map(t=>`<li class="why-ok">${esc(t)}</li>`).join('');const x=(item.warn||[]).map(t=>`<li class="why-warn">${esc(t)}</li>`).join('')+rw;
  const note=peerNote(item.product),v=note?`<li class="why-value">Pris: ${esc(note)}</li>`:'';const z=yearNote(item.product)+sizeAdvice(item.product,state.answers.adult.height);
  const o=(item.product.offers||[]).length>1?`<li class="why-value">Også hos: ${item.product.offers.slice(1,4).map(x=>esc(x.shop)+' '+money(x.price)+(x.year&&x.year!==item.product.offers[0].year?` (${x.year}-modell)`:'')+(item.product.offers[0].size&&!x.size?' (størrelse ikke oppgitt)':'')).join(', ')}</li>`:'';return rv+(w||x||v||z||o?`<ul class="why-list">${w}${x}${v}${o}${z}</ul>`:'');}
function card(product,index,reason=''){
  const assessment=assessPrice(product);const history=getHistory(product);const varies=!product.buy&&new Set([...(product.size_fit||[]).map(z=>z[4]),...(product.nosize||[]).map(o=>o[0])]).size>1;const a=product.child?state.answers.child:state.answers.adult;const overBudget=a.budgetSet&&product.price!=null&&product.price>a.budget;
  const badges=[];if(product.merchant_promo_label)badges.push(`<span class="merchant-sale">${product.merchant_promo_label}<small>Ikke historisk bekreftet</small></span>`);if(overBudget)badges.push('<span class="merchant-sale">Over budsjett</span>');
  const extra=product.child?[product.wheel_inches?`${String(product.wheel_inches).replace('.',',')}″ hjul`:'',product.weight_kg?`${String(product.weight_kg).replace('.',',')} kg`:''].filter(Boolean).join(' · '):'';
  const specs=`${product.material?`<span>${product.material}</span>`:''}${product.groupset?`<span>${product.groupset}</span>`:''}${product.carbon?'<span>Karbonhjul</span>':''}${product.electronic?'<span>Elektroniske gir</span>':''}${extra?`<span>${extra}</span>`:''}`;
  const detail=`<details class="card-details"><summary>Utstyr og prisgrunnlag</summary><div class="detail-copy"><p><b>Ramme:</b> ${product.material||'Ikke bekreftet'} · <b>Gir:</b> ${product.groupset||'Ikke bekreftet'} · <b>Bremser:</b> ${product.brakes||'Ikke bekreftet'}${product.level_label?` · <b>Nivå:</b> ${product.level_label}`:''}</p><p>Spesifikasjonene er sjekket mot butikkens beskrivelse. «Ikke bekreftet» betyr at butikken ikke oppgir det.</p><p><b>Kilde:</b> ${product.source}. ${product.note||''}</p><div class="history-points"><b>Prislogg:</b> ${history.length?history.map(h=>`${dateFmt(h.observed_at)}${h.last_seen>h.observed_at?` til ${dateFmt(h.last_seen)}`:''}: ${money(h.price_nok)}`).join('<br>'):'Ingen målinger ennå.'}</div></div></details>`;
  return `<article id="price-${slug(product.brand+'-'+product.model)}" class="product-card" data-index="${String(index).padStart(2,'0')}"><div class="product-image ${product.image?'':'failed'}"><a class="til-vare" href="${esc(product.url)}" rel="noopener noreferrer" target="_blank" tabindex="-1" aria-hidden="true"><img src="${product.image||''}" alt="" loading="lazy" onerror="this.closest('.product-image').classList.add('failed')"></a><span class="image-fallback">↗</span><span class="product-image-label">${product.category}</span></div><div class="product-body"><div class="product-meta"><span>${product.brand} · ${product.source}</span>${reason?'<span class="match-label">Treff</span>':''}</div><h3><a class="til-vare" href="${esc(product.url)}" rel="noopener noreferrer" target="_blank">${product.brand} ${product.model}</a></h3><div class="reason">${reason||(product.review?`<p class="review-why"><b>Vår vurdering:</b> ${product.review.why}</p>`:'')}</div><div class="specs">${specs}</div><div class="price-line"><div><div class="price-current ${product.price==null?'none':''}">${product.price==null?money(product.price):Pris.prisknapp(addWindow(product),product.price,varies?'Fra ':'')}</div><div class="price-source">${product.price!=null?`Sjekket ${dateFmt(history.at(-1)?.last_seen)} · ${product.source}`:'Pris må sjekkes hos butikk'}</div></div>${badges.join('')}</div>${Pris.dom({...assessment,h:0})||`<div class="price-trust"><b>${esc(assessment.k)}</b><br>${esc(assessment.x)}</div>`}${Pris.knapp(followId(product))}<div class="shopline"><span>${product.retailer}</span><a href="${product.url}" rel="noopener noreferrer" target="_blank">Se modellen ↗</a></div>${detail}</div></article>`;
}
// Ranking with hard rules that points can never override: type family, adult vs child, budget, size in stock.
function rankFor(child,a){
  const scoreFn=child?childScore:adultScore,h=+a.height||0;
  state.hiddenSize=0;const views=[];
  for(const p of state.catalog){
    if(!!p.child!==child||!child&&!adultCandidate(p,a))continue;
    if(child&&h&&!p.size_fit?.length)continue;  // nobody says who it fits: never shown for a given height
    const v=forRider(p,a);
    if(!v){if(!child)state.hiddenSize++;continue;}
    if(a.budgetSet&&(v.price==null||v.price>a.budget))continue;
    views.push(v);
  }
  const ranked=views.map(product=>({product,...scoreFn(product)})).filter(x=>x.score>-30).sort((a,b)=>b.score-a.score||(a.product.price??Infinity)-(b.product.price??Infinity));
  // one card per bike: same family, or same model word, gears, frame, wheel size and price (colour variants under other names)
  const word=p=>p.model.toLowerCase().replace(/^bikes /,'').split(' ')[0];
  const fam=new Set(),out=[];for(const x of ranked){const p=x.product,k=p.brand+'|'+(p.family||p.model),k2=p.groupset&&p.material?[p.brand,word(p),p.groupset,p.material,p.wheel_inches||'',p.price].join('|'):k;if(fam.has(k)||fam.has(k2))continue;fam.add(k);fam.add(k2);out.push(x);}
  return out;
}
function renderResults(){
  const child=state.audience==='child';const a=child?state.answers.child:state.answers.adult;
  const ranked=rankFor(child,a);
  $('#resultsTitle').textContent=child?'Sykler som kan passe barnet.':'Disse kan passe deg.';
  $('#resultsIntro').textContent=child?'Høyde og passform trumfer alder. Se alltid størrelsesguiden hos butikken.':a.surface==='road'&&a.goal==='commute'?'Du valgte landevei og pendling. Rendyrkede aero-/racebygg er tatt ut; her prioriterer vi mer anvendelige landeveissykler.':'Match etter bruk først. Pris og komponenter hjelper deg å velge mellom dem.';
  $('#resultsCount').textContent=`${ranked.length} MODELLER I STARTUTVALGET`+(!child&&state.hiddenSize?` · ${state.hiddenSize} SKJULT FORDI DIN STØRRELSE IKKE ER PÅ LAGER`:'');
  const chips=[];
  if(child){if(a.height)chips.push(`${a.height} cm`);if(a.skill)chips.push(({new:'Lærer å sykle',confident:'Sykler fra før',advanced:'Klar for sti/gir'})[a.skill]);if(a.terrain)chips.push(({mixed:'Asfalt og grus',trail:'Sti',city:'Hverdag'})[a.terrain]);if(a.budgetSet)chips.push(`Maks ${money(a.budget)}`);}
  else{if(a.surface)chips.push(adultLabels[a.surface]);if(a.goal)chips.push(goalLabels[a.goal]);if(a.assist)chips.push(assistLabels[a.assist]);if(a.level)chips.push(({nybeg:'Ny på sykkel',mosjon:'Mosjonist',ambis:'Trener mye'})[a.level]);if(a.position)chips.push(positionLabels[a.position]);if(a.frame==='low')chips.push('Lavt innsteg');if(a.height)chips.push(`${a.height} cm`);else if(a.noHeight)chips.push('Høyde ikke oppgitt');if(a.budgetSet)chips.push(`Maks ${money(a.budget)}`);}
  $('#answerChips').innerHTML=chips.map(x=>`<span class="answer-chip">${x}</span>`).join('');
  $('#childFitNote').hidden=!child;if(child)$('#childFitNote').innerHTML='<b>Passform først.</b> Høydeintervallene er forhandleropplysninger der de finnes. Uten oppgitt intervall viser vi størrelsen som utgangspunkt, ikke fasit. Prøv sykkelen og sjekk at barnet når bremsehendlene.';
  $('#advanced').hidden=child;
  const emptyCopy=!child&&a.goal==='family'&&a.surface!=='cargo'?'Barn og bagasje peker mot lastesykkel. Gå tilbake og velg Lastesykkel for å se den kategorien.':!child&&a.assist==='yes'&&a.surface==='city'?'Vi har foreløpig ingen bekreftede el-hybrider i startutvalget. Prøv en annen kategori, eller kom tilbake når katalogen er utvidet.':'Ingen eksakte treff i startutvalget. Prøv å åpne budsjettet eller endre et valg.';
  $('#recommendationCards').innerHTML=ranked.length?ranked.slice(0,9).map((item,i)=>card(item.product,i+1,reasonHtml(item))).join(''):`<div class="empty-state">${emptyCopy}</div>`;
  if(!child){$('#advancedOptions').innerHTML=advancedMarkup(false);bindAdvanced();}
}
function renderPromoted(){const featured=state.catalog.filter(p=>p.merchant_promo_label);const el=$('#dealStrip');if(!featured.length){el.hidden=true;return;}el.hidden=false;el.innerHTML=`<div><b>Forhandlerannonserte tilbud</b><p>Vi viser dem tydelig som butikkens påstand, ikke som historisk prisanalyse.</p></div>${featured.map(p=>`<a href="#price-${slug(p.brand+'-'+p.model)}">${p.brand} ${p.model} · ${money(p.price)} ↗</a>`).join('')}`;}
function renderAll(){
  const term=$('#priceSearch').value.toLowerCase().trim(),category=$('#priceType').value,sort=$('#priceSort').value;
  const items=state.catalog.filter(p=>(category==='all'||p.category===category)&&(!term||`${p.brand} ${p.model} ${p.retailer} ${p.category}`.toLowerCase().includes(term)));
  if(sort==='price-up')items.sort((a,b)=>(a.price??Infinity)-(b.price??Infinity));if(sort==='price-down')items.sort((a,b)=>(b.price??-Infinity)-(a.price??-Infinity));if(sort==='name')items.sort((a,b)=>`${a.brand} ${a.model}`.localeCompare(`${b.brand} ${b.model}`));
  $('#priceCards').innerHTML=items.map((p,i)=>card(p,i+1)).join('');$('#noPriceResults').hidden=items.length>0;
}
$('#editAnswers').onclick=()=>$('#velger').scrollIntoView({behavior:'smooth'});
$('#browseAll').onclick=()=>{const b=$('#browseBox');b.hidden=!b.hidden;$('#browseAll').textContent=b.hidden?'Bla i hele utvalget ↓':'Skjul hele utvalget ↑';};$('#priceSearch').oninput=renderAll;$('#priceType').onchange=renderAll;$('#priceSort').onchange=renderAll;
// Test hook for tools/picker_guard.js (does nothing in the browser).
globalThis.__GUARD__?.register('bike',{state,rankFor,sizeFits,card,reasonHtml,WHEEL_HEIGHT,adultCategoryFamilies,goalsFor,adultTypes,DEFAULT_BUDGET});
init();
