(() => {
  const designs = {
    performance: {name:'01 / Performance', label:'Performance', detail:'Produktstudio · lyst, presist, sportslig', title:'Finn sykkelen din.', intro:'Velg sykkeltype, fortell oss hvordan du sykler, og finn modellene som passer. Sammenlign prisene hos norske butikker.', kicker:'UTSTYR FOR DIN NESTE TUR'},
    compass: {name:'02 / Kompass', label:'Kompass', detail:'Nordisk digitalt verktøy · fjell og natur', title:'Riktig sykkel. Riktig pris.', intro:'Finn sykkelen ut fra dine behov. Se hva du får for pengene, og finn ut om prisen faktisk er god.', kicker:'UAVHENGIG SYKKELVELGER'},
    field: {name:'03 / Feltguide', label:'Feltguide', detail:'Varmt, redaksjonelt · en personlig guide', title:'Hvor går neste tur?', intro:'Fra første tråkk til neste store mål. Vi hjelper deg å finne en sykkel som passer hverdagen din, ambisjonene dine og lommeboka.', kicker:'EN GUIDE TIL TO HJUL'}
  };
  const requested = new URLSearchParams(location.search).get('design');
  const key = requested || 'compass';
  if (!designs[key]) return;
  const d = designs[key];
  document.body.classList.add('design-preview','design-'+key);
  const toolbar = document.createElement('aside');
  toolbar.className='design-toolbar';
  toolbar.setAttribute('aria-label','Velg designforslag');
  toolbar.innerHTML='<div class="design-toolbar-label"><b>DESIGNSTUDIO</b><span>Tre fungerende forslag</span></div><nav>'+Object.entries(designs).map(([id,def])=>'<a class="'+(key===id?'current':'')+'" href="?design='+id+'" '+(key===id?'aria-current="page"':'')+'>'+def.name+'</a>').join('')+'</nav><a class="original-link" href="index.html?design=original">Originalen ↗</a>';
  if(requested) document.body.prepend(toolbar);
  const header = document.querySelector('.hero-copy');
  header.querySelector('.eyebrow').textContent=d.kicker;
  header.querySelector('h1').textContent=d.title;
  header.querySelector('p').textContent=d.intro;
  header.querySelector('.hero-note').innerHTML='<span class="note-mark">✓</span><span><b>Uavhengig av butikk.</b> Modellene velges etter dine behov. Prishistorikken forteller om tilbudet er godt.</span>';
  const descriptor=document.createElement('div');
  descriptor.className='design-descriptor';
  descriptor.textContent=d.detail;
  if(key!=='compass') header.prepend(descriptor);

  // Long-john profile based on the general dimensions and layout of Urban Arrow Family.
  // The front wheel is smaller, both wheels sit on the same ground line, and the
  // load sits low between the two axles, ahead of the rider's steering column.
  function cargoBike(passengers=false){
    const wheel=(x,y,r,tire)=>`<g stroke-linecap="round"><circle cx="${x}" cy="${y}" r="${r}" fill="#f2f0e7" stroke="#354139" stroke-width="${tire}"/><circle cx="${x}" cy="${y}" r="${r-5}" fill="none" stroke="#819086" stroke-width="1.6"/><g stroke="#899386" stroke-width=".7">${Array.from({length:12},(_,i)=>`<path d="M${x} ${y-r+6}v${2*r-12}" transform="rotate(${i*15} ${x} ${y})"/>`).join('')}</g><circle cx="${x}" cy="${y}" r="6.2" fill="#b9c3b1" stroke="#53675a" stroke-width="1.3"/><circle cx="${x}" cy="${y}" r="3.5" fill="#34473b"/></g>`;
    return `<svg viewBox="0 0 260 150" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"><ellipse cx="131" cy="145" rx="123" ry="2" fill="#52604b" opacity=".14"/>${wheel(40,112,29,5.5)}${wheel(224,119,22,5)}<g fill="none" stroke-linecap="round" stroke-linejoin="round">
    <path d="M11 107 A35 35 0 0 1 74 99M202 115 A26 26 0 0 1 247 109" stroke="#607561" stroke-width="3"/>
    <path d="M22 75h47l-5 24M28 79l-5 24" stroke="#425447" stroke-width="2.5"/>
    <path d="M40 112 75 56 87 116 40 112 M75 56 100 98 Q113 115 135 116 H208 L224 119 M87 116 L117 62" stroke="#34473b" stroke-width="7.5"/>
    <path d="M40 112 75 56 87 116 40 112 M75 56 100 98 Q113 115 135 116 H208 M87 116 L117 62" stroke="#81957c" stroke-width="4.3"/>
    <path d="M75 56 70 33M59 31 Q70 34 83 31" stroke="#34473b" stroke-width="4.3"/>
    <path d="M117 62 117 35 Q117 27 112 24 L101 22" stroke="#34473b" stroke-width="5"/>
    <path d="M108 24 99 22 93 22" stroke="#34473b" stroke-width="4.5"/>
    <path d="M101 24 Q124 26 124 59" stroke="#7f8d7e" stroke-width="1.4"/>
    <path d="M213 74 214 98 224 119" stroke="#34473b" stroke-width="5"/>
    <path d="M118 100 209 111" stroke="#34473b" stroke-width="2.3"/>
    <path d="M41 108 86 106M41 116 86 126" stroke="#5f685d" stroke-width="2"/>
    <circle cx="87" cy="116" r="12.5" fill="#43564a" stroke="#34473b" stroke-width="2"/><circle cx="87" cy="116" r="7.5" fill="#a4af9d" stroke="#2e4233" stroke-width="1.4"/><path d="M87 116l8 12h11" stroke="#34473b" stroke-width="3.2"/>
    <path d="M126 46 Q118 46 119 55 L127 103 Q129 108 135 108 H199 Q205 108 208 101 L218 60 Q221 50 211 47Z" fill="#a8ad95" stroke="#34473b" stroke-width="2.6"/>
    <path d="M121 55 Q185 58 216 54M135 101h63" stroke="#d2d5c4" stroke-width="2"/>
    <path d="M126 59 134 98M211 59 201 98" stroke="#778570" stroke-width="1.4"/>
    ${passengers?`<g stroke="#405545" stroke-width="1.8"><circle cx="150" cy="34" r="8" fill="#dac6a4"/><path d="M136 52 Q136 42 150 42 Q163 42 163 52" fill="#718a73"/><path d="M142 30 Q150 23 158 31" stroke="#34473b" stroke-width="3"/><circle cx="179" cy="39" r="7" fill="#dac6a4"/><path d="M166 54 Q166 46 179 46 Q191 46 191 54" fill="#bc9b70"/><path d="M173 36 Q179 29 185 36" stroke="#34473b" stroke-width="2.5"/></g>`:''}
    </g></svg>`;
  }
  // Original technical side profiles, with a consistent wheelbase scale.
  function bike(type) {
    if(type==='cargo')return cargoBike();
    if(type==='unsure')return '<svg viewBox="0 0 260 150" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-linecap="round"><circle cx="130" cy="75" r="47" stroke-width="1.5" stroke-dasharray="3 6"/><path d="M130 33v84M88 75h84" opacity=".25"/><path d="M116 60a15 15 0 1 1 24 12c-7 5-10 10-10 17" stroke-width="5"/><circle cx="130" cy="102" r="2.6" fill="currentColor"/></g></svg>';
    const specs={
      road:{rear:60,front:194,r:40,y:103,bb:[118,110],seat:[99,47],head:[171,49],bottom:[175,64],saddle:[95,27],stem:[169,38],tire:3.5,tube:7,drop:true,color:'#7a8b7b'},
      gravel:{rear:58,front:197,r:41,y:102,bb:[118,110],seat:[99,48],head:[173,43],bottom:[178,64],saddle:[94,28],stem:[172,32],tire:6,tube:6,drop:true,color:'#ab9777'},
      mountain:{rear:54,front:200,r:43,y:102,bb:[118,105],seat:[99,56],head:[166,45],bottom:[171,62],saddle:[94,29],stem:[166,34],tire:9,tube:7,drop:false,color:'#687b63'},
      city:{rear:57,front:196,r:40,y:102,bb:[117,108],seat:[98,45],head:[170,38],bottom:[175,62],saddle:[94,25],stem:[170,25],tire:5,tube:6,drop:false,color:'#9a9e84'},
      cargo:{rear:44,front:220,r:31,y:112,bb:[104,113],seat:[85,53],head:[147,42],bottom:[151,59],saddle:[80,30],stem:[147,31],tire:6,tube:6,drop:false,color:'#9e9379'},
      new:{rear:76,front:180,r:30,y:111,bb:[122,114],seat:[108,76],head:[153,62],bottom:[159,82],saddle:[104,55],stem:[153,46],tire:6,tube:5.5,drop:false,color:'#b49b70'},
      confident:{rear:65,front:194,r:36,y:107,bb:[119,112],seat:[101,62],head:[165,53],bottom:[170,71],saddle:[97,38],stem:[165,38],tire:5.5,tube:6,drop:false,color:'#a1ad96'},
      advanced:{rear:60,front:199,r:39,y:105,bb:[120,110],seat:[101,61],head:[169,46],bottom:[175,65],saddle:[97,35],stem:[169,34],tire:8,tube:6.5,drop:false,color:'#687b63'}
    };
    const p=specs[type]||specs.city,{rear,front,r,y,bb,seat,head,bottom,saddle,stem,tire,tube,drop,color}=p;
    const [bx,by]=bb;const [sx,sy]=seat;const [hx,hy]=head;const [dx,dy]=bottom;
    const wheel=(x)=>`<g><circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="#354139" stroke-width="${tire}"/><circle cx="${x}" cy="${y}" r="${r-tire/2-3}" fill="none" stroke="#768477" stroke-width="1.5"/><g stroke="#858d83" stroke-width=".65" opacity=".78">${Array.from({length:12},(_,i)=>`<path d="M${x} ${y-r+tire/2+3} L${x} ${y+r-tire/2-3}" transform="rotate(${i*15} ${x} ${y})"/>`).join('')}</g><circle cx="${x}" cy="${y}" r="8" fill="#e5e6d9" stroke="#52645b" stroke-width="1.3"/><circle cx="${x}" cy="${y}" r="5" fill="none" stroke="#819086" stroke-dasharray="1 2"/><circle cx="${x}" cy="${y}" r="2.2" fill="#354139"/></g>`;
    const top=type==='new'?`M${sx+2} ${sy+12} Q${bx-2} ${by-13} ${dx} ${dy}`:type==='city'?`M${sx+2} ${sy+22} Q${bx-13} ${by-8} ${dx} ${dy}`:type==='cargo'?`M${sx} ${sy} L${hx} ${hy}`:`M${sx} ${sy} L${hx} ${hy}`;
    const down=type==='cargo'?`M${bx} ${by} L${dx} ${dy} L${front-8} ${y-27} L${front} ${y}`:`M${bx} ${by} L${dx} ${dy}`;
    const path=`M${rear} ${y} L${sx} ${sy} L${bx} ${by} Z ${top} ${down} M${hx} ${hy}L${dx} ${dy}`;
    return `<svg viewBox="0 0 260 150" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"><ellipse cx="130" cy="146" rx="107" ry="2.3" fill="#52604b" opacity=".12"/>${wheel(rear)}${wheel(front)}<g stroke-linecap="round" stroke-linejoin="round" fill="none"><path d="${path}" stroke="#34473b" stroke-width="${tube+1.5}"/><path d="${path}" stroke="${color}" stroke-width="${tube-1.1}"/><path d="M${hx} ${hy} L${dx} ${dy} Q${dx+7} ${dy+14} ${front} ${y}" stroke="#34473b" stroke-width="${['mountain','advanced'].includes(type)?7:5}"/>${['mountain','advanced'].includes(type)? `<path d="M${dx+1} ${dy+2} L${dx+10} ${dy+23}" stroke="#b8b9a8" stroke-width="4"/><path d="M${dx+9} ${dy+21} L${front} ${y}" stroke="#44564a" stroke-width="8"/>`:''}<path d="M${sx} ${sy} L${saddle[0]} ${saddle[1]+3}" stroke="#44534a" stroke-width="3.5"/><path d="M${saddle[0]-12} ${saddle[1]-2} Q${saddle[0]} ${saddle[1]+1} ${saddle[0]+12} ${saddle[1]-2} L${saddle[0]+14} ${saddle[1]+1} L${saddle[0]-12} ${saddle[1]+2}Z" stroke="#354139" fill="#354139" stroke-width="1.3"/><path d="M${hx} ${hy} L${stem[0]} ${stem[1]} L${stem[0]+13} ${stem[1]-2}" stroke="#34473b" stroke-width="3.5"/>${drop?`<path d="M${stem[0]+12} ${stem[1]-2} Q${stem[0]+29} ${stem[1]-1} ${stem[0]+23} ${stem[1]+14} Q${stem[0]+18} ${stem[1]+22} ${stem[0]+8} ${stem[1]+17} L${stem[0]+5} ${stem[1]+12}" stroke="#303b34" stroke-width="4"/><path d="M${stem[0]+22} ${stem[1]+3} l2 9" stroke="#7a887d" stroke-width="2.5"/>`:`<path d="M${stem[0]+10} ${stem[1]-2} l8 -7 h14" stroke="#303b34" stroke-width="3.5"/><path d="M${stem[0]+20} ${stem[1]-9} h10" stroke="#4d5b51" stroke-width="5"/>`}
    <path d="M${rear} ${y-6} L${bx} ${by-9} M${rear+1} ${y+6} L${bx} ${by+9}" stroke="#5f685d" stroke-width="1.4"/><circle cx="${bx}" cy="${by}" r="10" fill="#a0aa9e" stroke="#354139" stroke-width="1.5" stroke-dasharray="2 1"/><circle cx="${bx}" cy="${by}" r="6" fill="#ecede3" stroke="#65776a" stroke-width="1.4"/>${type==='new'?`<path d="M${rear} ${y-6} L${bx} ${by-12} Q${bx+15} ${by-12} ${bx+15} ${by} Q${bx+15} ${by+12} ${bx} ${by+12} L${rear} ${y+6} Q${rear-7} ${y} ${rear} ${y-6}Z" fill="#c7b895" stroke="#6e735f" stroke-width="1.5"/><circle cx="${bx}" cy="${by}" r="3" fill="#62705d" stroke="#62705d"/><path d="M${rear-r+6} ${y-11} A${r+4} ${r+4} 0 0 1 ${rear+r-4} ${y-10}" stroke="#9e987b" stroke-width="2.4"/>`:''}<path d="M${bx} ${by} l9 12 h12" stroke="#34473b" stroke-width="3.5"/><path d="M${rear+3} ${y+4} l4 10 -8 3" stroke="#4b5b51" stroke-width="2"/>${type==='road'||type==='gravel'? `<path d="M${bx+3} ${by-17} l-8 -20" stroke="#536e59" stroke-width="7"/><path d="M${bx-3} ${by-37} l-2 -5" stroke="#536e59" stroke-width="4"/>`:''}${type==='city'? `<path d="M${rear-r+5} ${y-7} A${r+4} ${r+4} 0 0 1 ${rear+r-4} ${y-12} M${front-r+5} ${y-7} A${r+4} ${r+4} 0 0 1 ${front+r-3} ${y-10}" stroke="#6d796f" stroke-width="2"/><path d="M${rear-14} ${y-r-7}h38l-7 32" stroke="#425447" stroke-width="2.5"/>`:''}${type==='cargo'? `<path d="M${hx+10} ${hy+14} H${front-9} L${front-15} ${y-22} H${hx+3}Z" fill="#b69c76" stroke="#4e584b" stroke-width="2"/><path d="M${hx+11} ${hy+20} H${front-12} M${hx+8} ${hy+30} H${front-13}" stroke="#e8d8ba" stroke-width="1.4"/><path d="M${rear-12} ${y-r-7} h31" stroke="#4e584b" stroke-width="3"/>`:''}</g></svg>`;
  }
  const categoryKeys=['road','gravel','mountain','city','cargo','unsure','new','confident','advanced'];
  // A consistent family of little contextual illustrations: the same muted
  // ink, rims, tubes and natural accent colours used by the category profiles.
  function purposeSketch(type){
    const backdrop={
      fast:`<g stroke="#789274" stroke-linecap="round"><path d="M16 110h79M24 96h59M37 82h40" stroke-width="3" opacity=".75"/><path d="M177 32a23 23 0 1 1 41 16" fill="#e5eadd" stroke="#425a45" stroke-width="2.1"/><circle cx="197" cy="34" r="2.3" fill="#425a45" stroke="none"/><path d="M197 34l12-11M197 10v6M174 34h5M215 34h5M183 18l4 4M211 18l-4 4" stroke="#425a45" stroke-width="2.2"/></g>`,
      comfort:`<path d="M6 106 38 74Q58 55 78 76T108 77Q130 53 158 82L188 72 251 102V137H6Z" fill="#d9e0cd"/><path d="M5 113Q58 91 100 108T181 109Q216 87 255 107" fill="none" stroke="#9caf94" stroke-width="2.5"/><circle cx="209" cy="36" r="13" fill="#d1b98c"/><path d="M20 131Q78 107 142 130T249 118" stroke="#b0a486" stroke-width="3" fill="none"/>`,
      commute:`<g stroke="#70836c" stroke-linejoin="round" stroke-width="2"><path d="M20 108V58l25-17 23 17v50M68 108V32h37v76M105 108V67h43v41M148 108V49l31-18 31 18v59" fill="#d7dece"/><path d="M30 65h10v12H30zM50 65h10v12H50zM78 43h7v10h-7zM91 43h7v10h-7zM78 61h7v10h-7zM91 61h7v10h-7zM119 78h13v14h-13zM163 60h11v12h-11zM185 60h11v12h-11z" fill="#fcfaf3" stroke-width="1.2"/><path d="M224 112V53m-9 0h18" fill="none"/><path d="M15 125h235M22 137h228" stroke="#a6ab98" stroke-width="2"/></g>`,
      explore:`<path d="M7 112 65 35 102 82 149 21 200 79 228 51 255 110V140H7Z" fill="#c6d1bd" stroke="#83987f" stroke-width="1.6"/><path d="M65 35 47 59l18-7 14 9 9-3M149 21l-24 31 23-11 15 13 11-1" fill="#f9f7ef"/><path d="M14 124 63 97 122 111 191 87 255 119V142H14Z" fill="#a4b599"/><path d="M3 142Q69 111 126 125T259 112" fill="none" stroke="#ddd0ad" stroke-width="5"/>`,
      mixed:`<path d="M5 93Q50 53 106 92T252 77V144H5Z" fill="#d9dfcb"/><path d="M4 142Q73 107 119 126T251 91" fill="none" stroke="#ad9b7f" stroke-width="12"/><path d="M7 142Q74 109 119 126" fill="none" stroke="#f7f3e8" stroke-width="2" stroke-dasharray="11 10"/><g stroke="#9c8f74" stroke-width="1.5" fill="#e3d6b9"><ellipse cx="182" cy="116" rx="3" ry="2"/><ellipse cx="201" cy="105" rx="3.5" ry="2"/><ellipse cx="225" cy="103" rx="2.8" ry="1.8"/></g>`,
      trail:`<path d="M0 113 50 49l39 40 56-68 66 69 36-36 13 50v40H0Z" fill="#c2ceb9"/><path d="M127 42 145 21l23 28-24-9z" fill="#f8f6ed"/><g fill="#708b70" stroke="#5b745d" stroke-width="1.4"><path d="M27 37 9 75h9L3 91h48L36 75h10zM226 38l-16 31h8l-13 19h43l-13-19h8z"/><path d="M27 89v24M226 88v25" stroke-width="3"/></g><path d="M5 137 47 108l34 19 45-32 39 16 39-21 51 35" stroke="#b09a77" stroke-width="4" stroke-linecap="round" fill="none"/>`,
      city:`<g stroke="#72836e" stroke-width="2" fill="#d7dfce" stroke-linejoin="round"><path d="M36 105V53l48-32 48 32v52z"/><path d="M25 54 84 16l59 38" fill="none" stroke-width="3"/><path d="M69 105V74h32v31" fill="#b2bda8"/><path d="M48 60h14v17H48zM107 60h14v17h-14z" fill="#faf6eb"/><circle cx="84" cy="44" r="8" fill="#faf6eb"/><path d="M84 38v6l4 2" fill="none"/><path d="M171 106V79m0 4q-19 0-19-18t19-18q20 0 20 18t-20 18" fill="#9fb396"/><path d="M13 126h236" fill="none" stroke="#b1af9a" stroke-width="2"/></g>`,
      family:`<path d="M8 112 43 79 78 103 120 76 159 98 205 69 252 110V143H8Z" fill="#e2e6d8"/><path d="M5 139H255" fill="none" stroke="#b6b8a5" stroke-width="1.7"/>`
    };
    const typeBike={fast:'road',comfort:'gravel',commute:'city',explore:'gravel',mixed:'confident',trail:'advanced',city:'confident'};
    const drawing=(type==='family'?cargoBike(true):bike(typeBike[type]||'road'));
    const inset=type==='family'?{x:14,y:13,w:232,h:134}:type==='fast'?{x:36,y:32,w:213,h:123}:{x:25,y:44,w:210,h:121};
    const layer=drawing.replace('<svg ',`<svg x="${inset.x}" y="${inset.y}" width="${inset.w}" height="${inset.h}" `);
    return `<svg viewBox="0 0 260 150" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">${backdrop[type]||''}${layer}</svg>`;
  }
  const purposeKeys=['fast','comfort','commute','explore','mixed','trail','city','family'];
  const sketches=()=> {
    document.querySelectorAll('.choice[data-answer], .choice[data-illustration]').forEach(el=>{
      const type=el.dataset.illustration||el.dataset.answer||(el.classList.contains('retained-choice')?'unsure':'');
      const icon=el.querySelector('.choice-icon');
      if(!icon||icon.dataset.illustrated)return;
      if(categoryKeys.includes(type)&&!(type==='city'&&document.querySelector('.audience-tab[data-audience=child]').classList.contains('active'))){
        el.classList.add('bike-choice');
        icon.innerHTML=bike(type);
      }else if(purposeKeys.includes(type)){
        el.classList.add('purpose-choice');
        icon.innerHTML=purposeSketch(type);
      }
      icon.dataset.illustrated='yes';
    });
    document.querySelector('.finder').dataset.stage=document.querySelector('#stepCount').textContent.trim();
  };
  const target=document.querySelector('#questionBody');
  let observer=new MutationObserver(sketches);
  observer.observe(target,{childList:true,subtree:true});
  sketches();
})();
