// Start: Titelbild, Querformat-Hinweis, Tastenkürzel
(function () {
  const rot = $('rotate');
  if (rot) {
    try { if (!sessionStorage.getItem('urd_rot_ok')) rot.classList.add('on'); } catch (e) { rot.classList.add('on'); }
    $('rotate-ok').onclick = () => { rot.classList.remove('on'); try { sessionStorage.setItem('urd_rot_ok', '1'); } catch (e) {} };
  }
  addEventListener('keydown', e => {
    if (e.key === 'Escape') document.querySelectorAll('.overlay').forEach(o => { if (o.querySelector('.ov-head .btn')) o.remove(); });
    if (C && !C.over && !document.querySelector('.overlay')) {
      if (e.key === 'e' || e.key === 'E') endTurnUI();
      const n = parseInt(e.key, 10); if (n >= 1 && n <= 9 && n <= C.hand.length) { SEL = null; tapCard(n - 1); if (isTouch()) tapCard(n - 1); }
    }
  });
  let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { if (C) { const st = $('stage'), offen = [...st.querySelectorAll(':scope > [id^="ov-"], :scope > #demo')]; renderCombat(); offen.forEach(o => { if (!o.isConnected) st.appendChild(o); }); }   // offene Fenster im Kampf überstehen das Drehen (T-72)
     else if (typeof trossWieder === 'function' && trossWieder()) { /* Karawanenbild bleibt offen */ } else if (document.querySelector('#stage .cine')) {}   // Film läuft: regie.js passt das Bild selbst an
  else if (document.querySelector('#stage [id^="ov-"], #karte-gross')) {}   // offenes Fenster bleibt: Beim Drehen des Handys war sonst die Kartenbelohnung weg (Neuling-Test, 27.12.2026)
  else if (G) renderScene(); else showTitle(); }, 120); });
  // Neben der Bühne (Kameraloch, breite Handys) läuft das Szenenbild unscharf und dunkel weiter, statt schwarz zu bleiben (Entwickler, 25.12.2026)
  const amb = $('ambiente'), st = $('stage'); let ambBild = '';
  const ambNeu = () => { const b = [...st.querySelectorAll(':scope > .layer img, :scope > .combat-layer img')].filter(i => /assets\/szenen\//.test(i.src)).pop(), u = b ? b.src : '';
    if (u && u !== ambBild) { ambBild = u; amb.style.backgroundImage = `url("${u}")`; } };
  if (amb) new MutationObserver(ambNeu).observe(st, { childList: true });
  preloadScenes();
  showTitle();
  if (typeof offPruefen === "function") offPruefen();
})();
