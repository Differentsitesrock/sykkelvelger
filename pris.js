/* Prisdom, priskurve og «Følg prisen», felles for alle sidene. Dommen er regnet ut på forhånd av engine/prisdom.py, så reglene finnes bare ett sted.
   Følgelisten ligger bare i nettleseren til den som bruker siden. Ingenting sendes til oss. */
const Pris = (() => {
  const esc = t => String(t ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';'), kr = v => String(Math.round(v)).replace(/\B(?=(\d{3})+$)/g, '\u00a0') + '\u00a0kr';
  const MND = ['jan.', 'feb.', 'mars', 'april', 'mai', 'juni', 'juli', 'aug.', 'sep.', 'okt.', 'nov.', 'des.'], dato = d => `${+d.slice(8)}. ${MND[+d.slice(5, 7) - 1]}`, dag = d => Date.parse(d) / 864e5;
  const bra = pd => !!pd && (pd.t === 'tilbud' || pd.t === 'ned');
  /* Trappekurve: prisen står til den skifter. Skalaen går alltid fra 0, så et lite hopp aldri ser stort ut. */
  function kurve(h) {
    if (!h || h.length < 2) return '';
    const W = 260, H = 64, a = dag(h[0][0]), b = dag(h[h.length - 1][0]) || a + 1, topp = Math.max(...h.map(x => x[1])), X = d => ((dag(d) - a) / Math.max(1, b - a) * W).toFixed(1), Y = v => (H - v / topp * (H - 6)).toFixed(1);
    let s = `M0 ${Y(h[0][1])}`; for (const [d, v] of h.slice(1)) s += `H${X(d)}V${Y(v)}`;
    const lav = Math.min(...h.map(x => x[1])), siste = h[h.length - 1];
    return `<svg class="pk" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" role="img" aria-label="Pris fra ${dato(h[0][0])} til ${dato(siste[0])}: høyest ${kr(topp)}, lavest ${kr(lav)}, nå ${kr(siste[1])}"><path class="pk-f" d="${s}V${H}H0Z"/><path class="pk-s" d="${s}" vector-effect="non-scaling-stroke"/></svg><span class="pk-t"><span>${dato(h[0][0])}</span><span>${dato(siste[0])}</span></span><span class="pk-t">Høyest ${kr(topp)}, lavest ${kr(lav)}</span>`;
  }
  function dom(pd) {
    if (!pd || pd.t === 'kort') return ''; /* for kort logg: ikke fyll kortene med at vi ikke vet */
    return `<div class="pd pd-${pd.t}"><b>${esc(pd.k)}.</b> ${esc(pd.x)}${pd.h && pd.h.length > 1 && new Set(pd.h.map(x => x[1])).size > 1 ? `<details><summary>Se prisen dag for dag</summary>${kurve(pd.h)}</details>` : ''}</div>`;
  }
  /* ---- Prisvinduet: graf man kan ta på, andre butikker og «Følg prisen». Felles for alle varer, også de som ikke er satt ned. ---- */
  const MIL = 864e5, iso = n => new Date(n * MIL).toISOString().slice(0, 10), prisDag = (h, n) => { let v = h[0][1]; for (const [d, p] of h) if (dag(d) <= n) v = p; return v; };
  /* Hver dag har sin egen bredde, så et prisfall i dag også synes. */
  function graf(h) {
    const W = 600, H = 200, a = dag(h[0][0]), b = dag(h[h.length - 1][0]), alle = h.map(x => x[1]), topp = Math.max(...alle) * 1.12, X = n => ((n - a) / (b - a + 1) * W).toFixed(1), Y = v => (H - v / topp * H).toFixed(1);
    let s = `M0 ${Y(h[0][1])}`; for (const [d, v] of h.slice(1)) s += `H${X(dag(d))}V${Y(v)}`; s += `H${W}`;
    return `<div class="pg" tabindex="0" role="slider" aria-label="Pris dag for dag. Bruk piltastene." aria-valuemin="${a}" aria-valuemax="${b}" data-h="${esc(JSON.stringify(h))}"><p class="pg-ut"></p><div class="pg-flate"><svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true"><path class="pk-f" d="${s}V${H}H0Z"/><path class="pk-s" d="${s}" vector-effect="non-scaling-stroke"/></svg><i class="pg-l"></i><i class="pg-p"></i></div><div class="pk-t"><span>${dato(h[0][0])}</span><span>${b > a ? dato(iso(b)) : ''}</span></div></div>`;
  }
  function pek(g, n) {
    const h = JSON.parse(g.dataset.h), a = +g.getAttribute('aria-valuemin'), b = +g.getAttribute('aria-valuemax'), topp = Math.max(...h.map(x => x[1])) * 1.12; n = Math.max(a, Math.min(b, Math.round(n))); const v = prisDag(h, n), x = (n - a + .5) / (b - a + 1) * 100 + '%';
    g.dataset.n = n; g.setAttribute('aria-valuenow', n); g.setAttribute('aria-valuetext', `${dato(iso(n))}: ${kr(v)}`); g.querySelector('.pg-ut').innerHTML = `<b>${kr(v)}</b> ${dato(iso(n))}`;
    g.querySelector('.pg-l').style.left = x; const p = g.querySelector('.pg-p').style; p.left = x; p.top = (1 - v / topp) * 100 + '%';
  }
  function sammendrag(h, pd) {
    if (pd && pd.t !== 'kort') return `<div class="pd pd-${pd.t}"><b>${esc(pd.k)}.</b> ${esc(pd.x)}</div>`;
    const P = h.map(x => x[1]), dager = Math.round(dag(h[h.length - 1][0]) - dag(h[0][0])) + 1, vent = dager < 30 ? ' Etter 30 dager kan vi si om prisen er god.' : '';
    return `<div class="pd">${new Set(P).size === 1 ? `Prisen har vært den samme siden vi begynte å følge med ${dato(h[0][0])}` : `Siden ${dato(h[0][0])} har prisen vært høyest ${kr(Math.max(...P))} og lavest ${kr(Math.min(...P))}`}${/\.$/.test(dato(h[0][0])) && new Set(P).size === 1 ? '' : '.'}${vent}</div>`;
  }
  /* v = { navn, under, bilde, pris, butikk, url, id, pd, andre: [{ butikk, pris, url }], andreTittel, historikk: løfte om [[dag, pris], ...] } */
  let vindu = null;
  /* Prisen selv som knapp, med grafikon. Åpner vinduet gjennom O.vindu(id). Bilde og navn på kortet skal være lenker rett til butikken i ny fane. */
  const prisknapp = (id, pris, foran = '') => `<button type="button" class="prisknapp" data-pris="${esc(id)}" aria-haspopup="dialog" aria-label="${foran}${kr(pris)}, se prisgraf" title="Se prisgraf"><span>${foran}${kr(pris)}</span><i><svg viewBox="0 0 20 16" aria-hidden="true"><path d="M3 15V8M10 15V2M17 15v-5"/></svg></i></button>`;
  function vis(v) {
    if (!vindu) {
      vindu = document.createElement('dialog'); vindu.className = 'pv'; vindu.setAttribute('aria-labelledby', 'pv-navn'); document.body.append(vindu);
      vindu.addEventListener('click', e => { if (e.target === vindu || e.target.closest('.pv-lukk')) vindu.close(); });
      const flytt = e => { const f = e.target.closest?.('.pg-flate'); if (!f || (e.type === 'pointermove' && e.pointerType !== 'mouse' && !e.buttons)) return; const r = f.getBoundingClientRect(), g = f.parentNode, a = +g.getAttribute('aria-valuemin'), b = +g.getAttribute('aria-valuemax'); pek(g, a + Math.floor((e.clientX - r.left) / r.width * (b - a + 1))); };
      vindu.addEventListener('pointermove', flytt); vindu.addEventListener('pointerdown', flytt);
      vindu.addEventListener('keydown', e => { const g = e.target.closest?.('.pg'), d = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1, Home: -1e6, End: 1e6 }[e.key]; if (g && d) { e.preventDefault(); pek(g, +g.dataset.n + d); } });
      vindu.addEventListener('close', () => document.documentElement.classList.remove('pv-apen'));
    }
    vindu.innerHTML = `<div class="pv-inn"><button type="button" class="pv-lukk" aria-label="Lukk">Lukk</button><div class="pv-topp">${v.bilde ? `<img src="${esc(v.bilde)}" alt="" onerror="this.remove()"${v.skjulRef ? ' referrerpolicy="no-referrer"' : ''}>` : ''}<div><h2 id="pv-navn">${esc(v.navn)}</h2><p>${esc(v.under)}</p><p class="pv-pris"><b>${kr(v.pris)}</b> hos ${esc(v.butikk)}</p></div></div><div class="pv-graf"><p>Henter prisene …</p></div><div class="pv-andre"></div><div class="pv-bunn"><a class="pv-til" href="${esc(v.url)}" target="_blank" rel="sponsored noopener">Se hos ${esc(v.butikk)}</a>${knapp(v.id)}</div></div>`;
    document.documentElement.classList.add('pv-apen'); vindu.showModal(); vindu.scrollTop = 0; const her = vindu.firstChild;
    v.historikk.then(({ h, andre }) => {
      if (vindu.firstChild !== her) return;
      vindu.querySelector('.pv-graf').innerHTML = `<h3>Prisen hos ${esc(v.butikk)}</h3>${graf(h)}${sammendrag(h, v.pd)}`; const g = vindu.querySelector('.pg'); pek(g, +g.getAttribute('aria-valuemax'));
      if (andre?.length) vindu.querySelector('.pv-andre').innerHTML = `<h3>${esc(v.andreTittel || 'Andre butikker')}</h3><ul>${andre.map(x => `<li><a href="${esc(x.url)}" target="_blank" rel="sponsored noopener">${esc(x.butikk)}</a><span>${kr(x.pris)}</span></li>`).join('')}</ul>${v.andreNote ? `<p>${esc(v.andreNote)}</p>` : ''}`;
    }).catch(() => { if (vindu.firstChild === her) vindu.querySelector('.pv-graf').innerHTML = '<p>Fikk ikke hentet prisene. Prøv igjen om litt.</p>'; });
  }
  /* ---- Følg prisen ---- */
  let O = null; /* { nokkel, finn: id => { navn, pris, url, butikk } eller null, sted: () => element, klikk: funksjon etter endring } */
  const les = () => { try { return JSON.parse(localStorage.getItem('pris-' + O.nokkel)) || {}; } catch { return {}; } };
  const skriv = v => { try { localStorage.setItem('pris-' + O.nokkel, JSON.stringify(v)); return true; } catch { return false; } };
  const knapp = id => { const pa = !!O && !!les()[id]; return `<button type="button" class="pf" data-folg="${esc(id)}" aria-pressed="${pa}">${pa ? 'Du følger prisen' : 'Følg prisen'}</button>`; };
  function linje(id, v, n = O.finn(id), kat = '') {
    const d = n ? n.pris - v.pris : 0, ord = !n ? 'Ikke på lager nå' : Math.abs(d) < Math.max(1, v.pris * .01) ? 'Samme pris' : `${kr(Math.abs(d))} ${d < 0 ? 'billigere' : 'dyrere'}`;
    return `<li><span class="pf-n">${n ? `<a href="${esc(n.url)}" target="_blank" rel="sponsored noopener">${esc(n.navn)}</a>` : esc(v.navn)}</span><span>${n ? `${kr(n.pris)} hos ${esc(n.butikk)}` : `Var ${kr(v.pris)}`}</span><b class="${n && ord !== 'Samme pris' ? d < 0 ? 'pf-ned' : 'pf-opp' : ''}">${ord}</b><button type="button" data-folg="${esc(id)}"${kat ? ` data-kat="${kat}"` : ''} aria-label="Slutt å følge ${esc(v.navn)}">Fjern</button></li>`;
  }
  /* ---- Bjelle ved prisen og «Mine varer» øverst (Tekvelger): én liste på tvers av kategoriene. Slås på med { mine: 1 } i start(). ---- */
  const KAT = { skjerm: ['Skjermer', '/data.json'], mus: ['Mus', '/mus/data.json'], tastatur: ['Tastatur', '/tastatur/data.json'], headset: ['Headsett', '/headset/data.json'], stol: ['Stoler', '/stol/data.json'] };
  const lesKat = k => { try { return JSON.parse(localStorage.getItem('pris-' + k)) || {}; } catch { return {}; } }, antall = () => Object.keys(KAT).reduce((n, k) => n + Object.keys(lesKat(k)).length, 0);
  const BJELLE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 17V11a6 6 0 0 1 12 0v6l1.5 2h-15z"/><path d="M10 21.5h4"/></svg>';
  const bjelle = (id, navn) => { const pa = !!O && !!les()[id]; return `<button type="button" class="pf-b" data-folg="${esc(id)}" data-navn="${esc(navn)}" aria-pressed="${pa}" aria-label="Følg prisen på ${esc(navn)}" title="${pa ? 'Du følger prisen' : 'Følg prisen'}">${BJELLE}</button>`; };
  let minKnapp = null, mineVindu = null; const mineHent = {};
  function mineTegn() {
    if (!minKnapp) { const h = document.querySelector('header .wrap'); if (!h) return; minKnapp = document.createElement('button'); minKnapp.type = 'button'; minKnapp.className = 'pf-mine'; minKnapp.setAttribute('aria-haspopup', 'dialog'); h.append(minKnapp); minKnapp.addEventListener('click', mineVis); }
    const n = antall(); minKnapp.innerHTML = `${BJELLE}<span>Mine varer</span>${n ? `<b>${n}</b>` : ''}`; minKnapp.setAttribute('aria-label', `Mine varer: ${n}`);
  }
  async function mineInnhold() {
    const deler = await Promise.all(Object.entries(KAT).map(async ([k, [navn, fil]]) => {
      const L = Object.entries(lesKat(k)); if (!L.length) return ''; const d = await (mineHent[k] ??= fetch(fil).then(r => r.json()).catch(() => { delete mineHent[k]; return null; })); if (!d) return `<h3>${navn}</h3><p>Fikk ikke hentet prisene. Prøv igjen om litt.</p>`;
      const finn = id => { const p = d.p.find(p => String(p.id) === id); return p ? { navn: p.a?.disp || p.n, pris: p.o[0][1], butikk: p.o[0][0], url: p.o[0][2] } : null; };
      return `<h3>${navn}</h3><ul>${L.map(([id, v]) => linje(id, v, finn(id), k)).join('')}</ul>`;
    }));
    return deler.join('') ? deler.join('') + '<p>Vi sammenligner med prisen da du begynte å følge. Listen ligger bare i denne nettleseren.</p>' : '<p>Du følger ingen varer ennå. Trykk på bjellen ved en pris, så dukker varen opp her.</p>';
  }
  async function mineVis() {
    if (!mineVindu) { mineVindu = document.createElement('dialog'); mineVindu.className = 'pv pf-liste'; mineVindu.setAttribute('aria-labelledby', 'pf-tittel'); document.body.append(mineVindu); mineVindu.addEventListener('click', e => { if (e.target === mineVindu || e.target.closest('.pv-lukk')) mineVindu.close(); }); mineVindu.addEventListener('close', () => document.documentElement.classList.remove('pv-apen')); }
    if (!mineVindu.open) { mineVindu.innerHTML = '<div class="pv-inn"><button type="button" class="pv-lukk">Lukk</button><h2 id="pf-tittel">Mine varer</h2><div class="pf-inn"><p>Henter prisene …</p></div></div>'; document.documentElement.classList.add('pv-apen'); mineVindu.showModal(); }
    const inn = await mineInnhold(); mineVindu.querySelector('.pf-inn').innerHTML = inn;
  }
  function tegn() {
    if (O.mine) return mineTegn(); const el = O.sted(); if (!el) return; const L = Object.entries(les()); el.hidden = !L.length;
    const inn = L.length ? `<h2>Prisene du følger</h2><ul>${L.map(x => linje(...x)).join('')}</ul><p>Sammenlignet med prisen da du begynte å følge. Listen ligger bare i denne nettleseren, så kom tilbake hit for å se den.</p>` : '';
    (el.querySelector('.wrap') || el).innerHTML = inn;
  }
  const oppdater = id => { const pa = !!les()[id]; document.querySelectorAll('.pf[data-folg],.pf-b[data-folg]').forEach(k => { if (k.dataset.folg !== id) return; k.setAttribute('aria-pressed', pa); if (k.classList.contains('pf')) k.textContent = pa ? 'Du følger prisen' : 'Følg prisen'; else k.title = pa ? 'Du følger prisen' : 'Følg prisen'; }); };
  function start(o) {
    O = o; tegn();
    if (o.vindu) document.addEventListener('click', e => { const b = e.target.closest?.('[data-pris]'), v = b && o.vindu(b.dataset.pris); if (v) vis(v); });
    document.addEventListener('click', e => {
      const b = e.target.closest?.('[data-folg]'); if (!b) return; const id = b.dataset.folg;
      if (b.dataset.kat) { const k = b.dataset.kat, w = lesKat(k); delete w[id]; try { localStorage.setItem('pris-' + k, JSON.stringify(w)); } catch { /* listen tegnes likevel på nytt */ } tegn(); mineVis(); if (k === O.nokkel) oppdater(id); return; }
      const v = les(), n = O.finn(id);
      if (v[id]) delete v[id]; else if (n) v[id] = { ...n.husk, navn: n.navn, pris: n.pris, dag: new Date().toISOString().slice(0, 10) };
      if (!skriv(v)) return void (b.classList.contains('pf-b') ? b.title = 'Nettleseren tillater ikke lagring' : b.textContent = 'Nettleseren tillater ikke lagring');
      const foer = b.getBoundingClientRect().top; tegn(); if (b.isConnected) window.scrollBy({ top: b.getBoundingClientRect().top - foer, behavior: 'instant' }); /* listen ligger over kortene: hold kortet i ro */
      if (!O.mine) { document.querySelectorAll('.pf[data-folg]').forEach(k => { if (k.dataset.folg === id) k.outerHTML = knapp(id); }); document.querySelector(`.pf[data-folg="${CSS.escape(id)}"]`)?.focus({ preventScroll: true }); } else oppdater(id);
    });
  }
  return { tegn: () => O && tegn(), bra, dom, vis, prisknapp, bjelle, graf, kurve, knapp, start, kr, liste: les };
})();
globalThis.Pris = Pris;
