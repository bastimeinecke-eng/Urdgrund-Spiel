// Zwischensequenzen als Schnittfolge (A-33, A-35; Entwickler, 25.12.2026: „Mechanik gefällt mir“, „bau die Sequenzen direkt ein“).
// Die Bilder, Kameras und Sätze stehen in js/daten/regie_plan.js (erzeugt aus werkzeuge/gemini/regie/szenen.js, Format dort in LIESMICH.md). Hier nur der Abspieler.
// Eine Szene liefert { sequenz: [Einstellungen], … } und dazu  ende: fn  oder  wahl: [Optionen], frage.
// Einstellung: { b: Bild, k: [x%, y%, Vergrößerung], ein: 'hart' | 'ueber' | 'schwarz', still: ms vor dem Text, wer, seite: 'l' | 'r', text, dauer, nach, zu: Kamera-Ziel, zeit, stoss, wirkung, nacht: abgedunkelt, ton: Klang }
// Option: { text, meta, b, k, folge: [Einstellungen], act, ziel | nach, disabled, bleibt }. Zwei Optionen mit Bild (b) = geteilter Schirm, weitere stehen als schmaler Knopf unter der Frage. Ohne Bilder = Knöpfe auf dem letzten Bild.
// Regeln: Tippen = weiter. Überspringen führt immer zur Wahl, nie daran vorbei. act und ziel werden gespeichert, bevor die Folge läuft: Neuladen bringt nichts doppelt.
let SEQ = null;
const seqRuhig = () => matchMedia('(prefers-reduced-motion:reduce)').matches || document.body.classList.contains('nofx');
function sequenzSpielen(sc) {
  if (SEQ) SEQ.aus();
  C = null; closeOverlay('ov-info'); const s = stage(); s.className = s.className.replace(/\b(town-view|gespraech|imgfirst|peek|zwischenspiel|entscheidung|p[123])\b/g, ' ');
  s.innerHTML = `<div class="cine seq regie"><div class="rg-bilder"></div><div class="rg-schatten"></div><div class="rg-text"></div><div class="rg-schwarz"></div><div class="rg-wahl"></div><div class="seq-wahl"></div><div class="rg-wirkung"></div><button class="cine-skip" id="cineskip">Überspringen ›</button></div>`;
  const R = s.querySelector('.cine'), q = c => R.querySelector(c), B = q('.rg-bilder'), T = q('.rg-text'), Z = q('.rg-schwarz'), W = q('.rg-wahl'), F = q('.rg-wirkung'), K = $('cineskip'), ruhig = seqRuhig();
  let tot = false, weiter = null, vorn = null, fahrt = null, sprung = false, teil = 'film';
  let springe, gesprungen; const neuerSprung = () => { sprung = false; gesprungen = new Promise(r => springe = r); }; neuerSprung();   // Überspringen wartet nicht auf ladende Bilder
  const ENDE = {}, SPRUNG = {}, ich = SEQ = { aus() { tot = true; if (weiter) weiter(); } };
  const pruefe = () => { if (tot || !R.isConnected) throw ENDE; if (sprung) throw SPRUNG; };   // Szene verlassen oder übersprungen
  const warte = (ms, tipp = true) => new Promise(r => { let h; const f = () => { clearTimeout(h); if (weiter === f) weiter = null; r(); }; h = setTimeout(f, ms); weiter = f; f.tipp = tipp; });
  const ok = async (ms, tipp) => { if (ms) await warte(ms, tipp); pruefe(); };
  const lage = (i, k, x = .5, y = .5) => { const w = i.naturalWidth || 1920, h = i.naturalHeight || 1080, bw = R.clientWidth, bh = R.clientHeight, m = Math.max(bw / w, bh / h) * k[2], c = (v, g) => Math.max(0, Math.min(v, g));
    i.k = k; i.xy = [x, y]; i.style.transform = `translate(${-c(k[0] / 100 * w * m - bw * x, w * m - bw)}px,${-c(k[1] / 100 * h * m - bh * y, h * m - bh)}px) scale(${m})`; };
  const lade = n => { const i = new Image(); i.alt = ''; i.dataset.n = n; i.onload = () => i.k && lage(i, i.k, ...i.xy); i.src = `assets/szenen/${n}.jpg`; return Promise.race([gesprungen, i.decode().catch(() => console.error('Bild fehlt: ' + n)), new Promise(r => setTimeout(r, 6000))]).then(() => i); };   // schlechtes Netz: nach 6 Sekunden geht es ohne Bild weiter
  const blende = (e, von, bis, ms) => { const a = e.animate([{ opacity: von }, { opacity: bis }], { duration: ruhig ? 1 : ms, fill: 'forwards', easing: 'ease' }); return a.finished.catch(() => {}); };
  const hell = () => Z.getAnimations().forEach(a => a.cancel()), still = () => R.classList.remove('an');
  const sagen = e => { T.className = 'rg-text ' + (!e.b ? 'm' : e.seite || (e.wer ? 'r' : 'l')) + (e.oben ? ' oben' : ''); R.classList.toggle('text-oben', !!e.oben); T.innerHTML = (e.wer ? `<span class="cine-wer">${e.wer}</span>` : '') + `<p>${e.text}</p>`; R.classList.add('an'); };
  const dauer = t => 2300 + t.replace(/<[^>]+>/g, '').length * 50;
  async function bild(e) {
    R.classList.toggle('leer', !e.b); const alt = vorn; fahrt = null;
    if (e.ein === 'schwarz') { await blende(Z, getComputedStyle(Z).opacity, 1, 450); await ok(e.dunkel || 500, false); }
    if (!e.b) { B.innerHTML = ''; vorn = null; hell(); return; }
    const i = await lade(e.b); pruefe(); if (e.nacht) i.classList.add('nacht'); if (e.ton && typeof sfx === 'function') sfx(e.ton); lage(i, e.k); B.append(i); vorn = i;
    if (e.ein === 'ueber' && alt) await blende(i, 0, 1, e.weich || 900);
    if (alt) alt.remove(); if (e.ein === 'schwarz') blende(Z, 1, 0, 600).then(() => { if (vorn === i) hell(); }); else hell();
    if (e.stoss && !ruhig) B.animate([{ transform: 'translate(0,0)' }, { transform: 'translate(-7px,5px)' }, { transform: 'translate(6px,-4px)' }, { transform: 'translate(-3px,2px)' }, { transform: 'translate(0,0)' }], { duration: 340 });
    pruefe();
  }
  function fahr(i, b, ms) {
    if (ruhig) return lage(i, b);
    const a = [...i.k], t0 = performance.now(), me = fahrt = { ende() { lage(i, b); fahrt = null; } };
    (function z(t) { if (fahrt !== me) return; const p = Math.max(0, Math.min(1, (t - t0) / ms)), e = p * p * (3 - 2 * p); lage(i, a.map((v, j) => v + (b[j] - v) * e)); p < 1 ? requestAnimationFrame(z) : fahrt = null; })(t0);
  }
  async function reihe(L) {
    for (const [n, e] of L.entries()) {
      still(); L.slice(n + 1, n + 3).forEach(x => { if (x.b && x.b !== e.b) new Image().src = `assets/szenen/${x.b}.jpg`; });
      if (!(vorn && vorn.dataset.n === e.b && String(vorn.k) === String(e.k) && !e.ein)) await bild(e);
      F.innerHTML = e.wirkung ? lohnMarken(e.wirkung) : ''; F.classList.toggle('da', !!e.wirkung);
      if (e.zu && vorn) { fahr(vorn, e.zu, e.zeit || 2400); await ok((e.zeit || 2400) + (e.still || 0)); } else if (e.still) await ok(e.still);
      if (e.text) { sagen(e); await ok(e.dauer || dauer(e.text)); } else if (!e.still && !e.zu) await ok(e.dauer || 1500);
      if (e.nach) { still(); await ok(e.nach); }
    }
  }
  const fertig = async w => {   // Schluss: dunkel werden, dann weiter
    K.hidden = true; still(); F.classList.remove('da'); if (!sprung) await blende(Z, 0, 1, 700);
    if (tot || !R.isConnected) return; if (SEQ === ich) SEQ = null; tot = true;
    w ? (w.nach ? w.nach() : go(w.ziel)) : sc.ende();
  };
  const letzteZeile = () => { const L = sc.sequenz.filter(e => e.text), e = L[L.length - 1]; return e ? (e.wer ? `<i>${e.wer}</i> ` : '') + e.text : ''; };
  const frageText = () => { const f = sc.frage; return !f ? letzteZeile() : Array.isArray(f) ? `<i>${f[0]}</i> ${f[1]}` : f; };
  // Eine Option wurde angetippt. Liefert die Option, sobald ihre Wirkung gespeichert ist.
  const nimm = w => new Promise(fertigGewaehlt => {
    const los = () => { if (w.bleibt) { saveGame(); return fertigGewaehlt(w); } G.lastQ = w.text; if (w.ziel) G.scene = w.ziel; saveGame(); fertigGewaehlt(w); };
    if (w.act(los) !== 'wartet') los();
  });
  const marke = w => w.meta ? `<span class="meta">${lohnMarken(w.meta)}</span>` : '';
  async function wahlBilder(zwei, rest, sofort) {
    still(); if (!sofort) { await blende(Z, 0, 1, 900); await ok(300, false); }
    W.innerHTML = `<div class="rg-frage">${frageText()}</div><div class="rg-rest"></div>`; W.className = 'rg-wahl da' + (rest.length ? ' mit-rest' : '');
    const bilder = await Promise.all(zwei.map(o => lade(o.b))); pruefe();
    const H = []; for (const [n, o] of zwei.entries()) {
      const k = document.createElement('button'); k.className = `seq-k rg-h ${n ? 'r' : 'l'}`; k.disabled = !!o.disabled; k.innerHTML = `<span class="rg-t"><b>${o.text}</b>${marke(o)}</span>`;
      const i = bilder[n]; k.prepend(i); W.prepend(k); lage(i, o.k, n ? .75 : .25, .42); H.push({ k, i, o }); }
    const P = rest.map(o => { const k = document.createElement('button'); k.className = 'seq-k rg-mehr'; k.disabled = !!o.disabled; k.innerHTML = `<b>${o.text}</b>${marke(o)}`; W.querySelector('.rg-rest').append(k); return { k, o }; });
    hoehe(); hell(); void W.offsetWidth; W.classList.add('auf');
    const a = await new Promise(r => { let zu = false; [...H, ...P].forEach(h => h.k.onclick = v => { v.stopPropagation(); if (zu) return; zu = true; const frei = setInterval(() => { if (!document.querySelector('.overlay')) zu = false; }, 400); nimm(h.o).then(() => { clearInterval(frei); r(h); }); }); });
    pruefe();
    if (a.o.bleibt) return a.o;
    [...H, ...P].forEach(h => { h.k.disabled = true; h.k.classList.add(h === a ? 'ja' : 'nein'); });
    if (a.i) { W.classList.add('weg'); lage(a.i, a.o.k, .5, .42); await ok(2600); } else { await blende(Z, 0, 1, 500); }
    return a.o;
  }
  async function wahlListe(L) {   // eine Option oder keine Bilder: Knöpfe auf dem letzten Bild
    const e = [...sc.sequenz].reverse().find(x => x.b); if (e && !vorn) await bild({ b: e.b, k: e.k }); hell();
    T.className = 'rg-text l'; T.innerHTML = `<p>${frageText()}</p>`; R.classList.add('an', 'mit-wahl');
    const c = q('.seq-wahl'); c.innerHTML = L.map((w, i) => `<button class="btn seq-k" data-i="${i}" ${w.disabled ? 'disabled' : ''}><b>${w.text}</b>${marke(w)}</button>`).join('');
    hoehe(); const w = await new Promise(r => c.querySelectorAll('.seq-k').forEach(b => b.onclick = v => { v.stopPropagation(); if (b.disabled) return; b.disabled = true; nimm(L[+b.dataset.i]).then(r); }));
    pruefe(); c.innerHTML = ''; R.classList.remove('mit-wahl'); return w;
  }
  const hoehe = () => R.style.setProperty('--rest', Math.max(q('.rg-rest') ? q('.rg-rest').offsetHeight : 0, q('.seq-wahl').offsetHeight) + 'px');   // Platz für die Knöpfe unten: Text und große Optionen rücken darüber
  const mitSprung = async f => { try { await f(); } catch (e) { if (e !== SPRUNG) throw e; } };   // Überspringen beendet nur diesen Teil
  R.onclick = e => { if (e.target.closest('button') || teil === 'wahl') return; if (fahrt) fahrt.ende(); if (weiter && weiter.tipp) weiter(); };
  K.onclick = e => { e.stopPropagation(); sprung = true; springe(); if (weiter) weiter(); };
  window.addEventListener('resize', function neu() { if (!R.isConnected) return window.removeEventListener('resize', neu); R.querySelectorAll('img').forEach(i => i.k && lage(i, i.k, ...i.xy)); hoehe(); });
  (async () => {
    try {
      await mitSprung(() => reihe(sc.sequenz)); pruefeOhneSprung();
      if (!sc.wahl) return (sprung && sc.uebersprungen) ? sc.uebersprungen() : await fertig();
      let w; for (;;) {
        teil = 'wahl'; K.hidden = true; const sofort = sprung; neuerSprung(); F.classList.remove('da'); const mitBild = sc.wahl.filter(x => x.b);
        if (mitBild.length >= 2) w = await wahlBilder(mitBild.slice(0, 2), sc.wahl.filter(x => !mitBild.slice(0, 2).includes(x)), sofort); else w = await wahlListe(sc.wahl);
        if (!w.bleibt) break;
        sc.wahl = sc.wahl.filter(x => x !== w); W.className = 'rg-wahl'; neuerSprung(); teil = 'folge'; vorn = null; B.innerHTML = '';   // Antwort, aber die Wahl bleibt offen
        await reihe(w.folge || []); neuerSprung();
      }
      teil = 'folge'; neuerSprung(); K.hidden = false; B.innerHTML = ''; vorn = null;
      const f = w.folge || [];
      if (f.length) { const e = f[0], i = await lade(e.b || w.b); pruefeOhneSprung(); if (!e.ein) { lage(i, e.k || w.k); B.append(i); vorn = i; } W.className = 'rg-wahl'; W.innerHTML = ''; if (!e.ein) hell(); await mitSprung(() => reihe(f)); }
      pruefeOhneSprung(); await fertig(w);
    } catch (e) { if (e !== ENDE) { console.error(e); throw e; } }
  })();
  function pruefeOhneSprung() { if (tot || !R.isConnected) throw ENDE; }
}
// Holt eine Szene aus dem Regieplan. werte ersetzt {name} in den Sätzen, act kommt aus der Szene: Jede Option bekommt nach ihrer Reihenfolge { meta, act, ziel | nach }.
function regie(id, { werte = {}, optionen, mehr = [], frage } = {}) {
  const P = JSON.parse(JSON.stringify(REGIE[id]).replace(/\{(\w+)\}/g, (a, n) => n in werte ? JSON.stringify(String(werte[n])).slice(1, -1) : a));
  const r = { sequenz: P.shots };
  if (P.wahl) {
    r.frage = frage || P.wahl.frage;
    r.wahl = P.wahl.optionen.map((o, i) => { const w = Object.assign(o, optionen[i]); (w.folge || []).forEach(e => { if (e.wirkung && w.meta) e.wirkung = w.meta; }); return w; }).concat(mehr);
  }
  return r;
}
