// Shared category strip (like tekvelger): Sykler · Sko · Klær · Hjelm · Sykkelcomputer. Injected under the page header.
(() => {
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
  bar.innerHTML = '<div class="in">' + C.map(([h, k, t, i]) => `<a href="${h}"${k === cur ? ' aria-current="page"' : ''}>${i}<span>${t}</span></a>`).join('') + '</div>';
  const hd = document.querySelector('header'); hd.after(bar);
  const pos = getComputedStyle(hd).position;
  document.documentElement.style.setProperty('--catTop', (pos === 'sticky' || pos === 'fixed' ? hd.getBoundingClientRect().height : 0) + 'px');
})();
