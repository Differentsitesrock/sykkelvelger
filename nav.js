// Shared header + category strip (like tekvelger): Sykler · Sko · Klær · Hjelm · Sykkelcomputer.
// Every page (bikes, gear, guides) gets the same header from here, so jumping between pages never changes it.
(() => {
  const base = (document.currentScript && document.currentScript.src || location.href).replace(/nav\.js(\?.*)?$/, '');
  const P = 'fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"';
  const C = [
    ['index.html', 'sykler', 'Sykler', `<svg viewBox="0 0 32 32" ${P}><circle cx="8" cy="21" r="5.5"/><circle cx="24" cy="21" r="5.5"/><path d="M8 21l5-10h8l3 10M13 11l3 10h-8M18 8h4"/></svg>`],
    ['sko.html', 'sko', 'Sko', `<svg viewBox="0 0 32 32" ${P}><path d="M3 21c4 0 7-2 9-6l4 2c3 1 7 1 11 3v4H3z"/><path d="M12 15l2-3M15 17l2-3"/></svg>`],
    ['klaer.html', 'klaer', 'Klær', `<svg viewBox="0 0 32 32" ${P}><path d="M11 4l-6 4 3 6 3-2v16h10V12l3 2 3-6-6-4c-1 2-3 3-5 3s-4-1-5-3z"/></svg>`],
    ['hjelm.html', 'hjelm', 'Hjelm', `<svg viewBox="0 0 32 32" ${P}><path d="M4 20a12 10 0 0124 0zM4 20h24l-3 4H8z"/><path d="M12 12l2 8M19 11l-1 9"/></svg>`],
    ['gps.html', 'gps', 'Sykkelcomputer', `<svg viewBox="0 0 32 32" ${P}><rect x="8" y="4" width="16" height="24" rx="3"/><path d="M11 9h10v9H11zM13 23h6"/></svg>`],
  ];
  const cur = document.body.dataset.page || 'sykler';
  const css = `.catbar{background:#fbfaf5;border-bottom:1px solid #d8d7cb;position:sticky;top:var(--catTop,64px);z-index:15}
  .catbar .in{max-width:1120px;margin:0 auto;padding:0 16px;display:flex;gap:4px;overflow-x:auto;scrollbar-width:none}
  .catbar a{display:flex;align-items:center;gap:8px;min-height:52px;padding:6px 14px;color:#173d33;text-decoration:none;font:600 15px 'DM Sans',sans-serif;white-space:nowrap;border-bottom:3px solid transparent}
  .catbar a svg{width:24px;height:24px;color:#285847}.catbar a[aria-current]{border-bottom-color:#173d33}.catbar a[aria-current] svg{color:#173d33}
  .catbar a:hover{background:#eef1e6}@media(max-width:700px){.catbar a{padding:6px 10px;font-size:14px}}`;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  const bar = document.createElement('nav'); bar.className = 'catbar'; bar.setAttribute('aria-label', 'Kategorier');
  bar.innerHTML = '<div class="in">' + C.map(([h, k, t, i]) => `<a href="${base + h}"${k === cur ? ' aria-current="page"' : ''}>${i}<span>${t}</span></a>`).join('') + '</div>';
  const hcss = `.svtop{height:64px;padding:0 max(24px,calc((100% - 1220px)/2));display:flex;align-items:center;gap:24px;background:#fbfaf5;border-bottom:1px solid #dfded4;position:relative;z-index:16}
  .svtop .svb{display:flex;gap:10px;align-items:center;text-decoration:none;color:#17221d;font:800 12px 'DM Mono',monospace;letter-spacing:.13em}
  .svtop .svm{position:relative;display:grid;place-items:center;width:31px;height:31px;background:#173d33;color:#dafa5e;font:800 17px Manrope,sans-serif;letter-spacing:-.1em}
  .svtop .svm span{position:absolute;right:-5px;top:-4px;font:600 11px 'DM Mono',monospace;color:#e87749}.svtop .svl{font-weight:400;color:#728177}
  .svtop nav{display:flex;gap:28px;margin-left:auto}.svtop nav a{font:500 11px 'DM Mono',monospace;text-transform:uppercase;letter-spacing:.04em;text-decoration:none;color:#5f6d62}.svtop nav a:hover{color:#173d33}
  @media(max-width:700px){.svtop{padding:0 16px;height:58px}.svtop nav{gap:14px}.svtop nav a{font-size:10px}.svtop nav a:first-child{display:none}}`;
  const hs = document.createElement('style'); hs.textContent = hcss; document.head.appendChild(hs);
  const top = document.createElement('header'); top.className = 'svtop';
  top.innerHTML = `<a class="svb" href="${base}index.html" aria-label="Sykkelvelger, til forsiden"><span class="svm">S<span>↗</span></span><span>SYKKEL<span class="svl">VELGER</span></span></a>`
    + `<nav><a href="${base}index.html#velger">Sykkelvelgeren</a><a href="${base}guide/">Kjøpeguider</a><a href="${['sko', 'klaer', 'hjelm', 'gps'].includes(cur) ? '#ordbok' : base + 'index.html#katalog'}">Ordboka</a></nav>`;
  const old = document.querySelector('header'); if (old) old.replaceWith(top); else document.body.prepend(top);
  const hd = top; hd.after(bar);
  const pos = getComputedStyle(hd).position;
  document.documentElement.style.setProperty('--catTop', (pos === 'sticky' || pos === 'fixed' ? hd.getBoundingClientRect().height : 0) + 'px');
})();
