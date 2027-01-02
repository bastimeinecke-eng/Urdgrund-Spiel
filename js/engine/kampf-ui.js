// Kampfbühne 1.1 im Stil von Slay the Spire (Darstellung & Bedienung). Regeln stehen in kampf-logik.js.
// Bedienung: Karte ziehen – Angriffe auf einen Gegner, alles andere nach oben aufs Feld. Antippen hebt die Karte an,
// ein zweites Antippen spielt sie auf das markierte Ziel.
let SEL = null, HOVER = null, AUTO = false, AUTO_T = null, ENDING = false, DRAG = null, SHOWLOG = false;
const isTouch = () => window.matchMedia && window.matchMedia('(hover: none)').matches;
// Gegner nach Breite verteilen (Art-Director 21.12.2026): schmal 13 %, breit 20 %, ab 40 %, 1 % Lücke, rechts höchstens 97 %.
// Zu breit: alle gleich verkleinern (bis 75 %), erst dann überlappen, der mittlere steht vorn.
function enemyLayout() {
  const es = (C && C.enemies) || [];
  const st = typeof stage === 'function' && stage(), r = st && st.clientWidth ? st.clientHeight / st.clientWidth : 390 / 844;
  const ms = es.map(e => { const q = figurMass(figurKey(e), e.sprite, e.phase); return { m: Math.min(q.m, 2.15), a: q.a }; }), held = figurMass('kaelen');
  // Maßstab: Kari mit 1,78 m = 34 % Bühnenhöhe; ist jemand höher als 41 %, schrumpft die ganze Bühne mit.
  let M = Math.min(38 / held.m, 38 / Math.max(held.m, ...ms.map(x => x.m)));
  const platz = x => Math.max(14, x.m * M * r * x.a);   // Namen und Lebensleisten brauchen mindestens 14 %
  const breite = () => ms.reduce((s2, x) => s2 + platz(x), 0) + Math.max(0, ms.length - 1);
  if (breite() > 57) M *= Math.max(.75, 57 / breite());
  const ws = ms.map(x => x.m * M * r * x.a), ps = ms.map(platz), hs = ms.map(x => x.m * M), tot = breite();
  let links = tot > 57 ? 40 : Math.min(97 - tot, Math.max(40, 72 - tot / 2));
  const enger = tot > 57 ? (tot - 57) / Math.max(1, ws.length - 1) : 0;
  const out = ws.map((w, i) => { const x = links + ps[i] / 2; links += ps[i] + 1 - enger; return { x, w, h: hs[i], z: i === 1 && ws.length === 3 ? 2 : 1 }; });
  out.M = M; out.held = { h: held.m * M, w: held.m * M * r * held.a };
  return out;
}
const ENEMY_X = () => enemyLayout().map(l => l.x);
const PLAYER_X = 22;
// UX-1 (Bildrunde 21.12.): Die Füße stehen auf der Fußlinie. Jedes Kampfbild wird von unten her so vergrößert,
// dass seine Bodenlinie (Anteil der Bildhöhe, wo der freie Boden beginnt) auf der Fußlinie liegt.
const FUSS_N = 57, FUSS_K = 54; let FUSS = FUSS_N;   // Arena (Art-Director 21.12.2026): Lebensleisten enden über der Hand
const BODEN = { kampf_skjoldvik: .67 };
function bodenScale(field) { const b = BODEN[field] || .64; return Math.min(1.35, Math.max(1, (1 - FUSS / 100) / (1 - b))); }

// Effekte werden gesammelt und nach dem Neuzeichnen abgespielt (sonst löscht das Neuzeichnen sie sofort)
let FXQ = [], ENEMYTURN = null;
KAMPF_HOOKS.fx = ev => {
  if (!$('stage')) return;
  if (ENEMYTURN) { ENEMYTURN.push(ev); return; }
  FXQ.push(ev);
  if (FXQ.length === 1) requestAnimationFrame(flushFx);
};
function flushFx() {
  const q = FXQ; FXQ = [];
  const st = stage(); if (!st || !C) return;
  const xs = ENEMY_X(C.enemies.length), nr = {};   // nr: der wievielte Treffer auf denselben Gegner, mehrere kommen nacheinander (A-83)
  q.forEach(ev => {
    if (ev.type === 'hit') { ev.n = nr[ev.i] = (nr[ev.i] === undefined ? -1 : nr[ev.i]) + 1; ev.ms = q.some(x => x.type === 'play'); if (fxAn() && !GEGNERZUG && ev.v > 0 && C.enemies[ev.i]) KB.balken(ev.i, ev.v); }
    if (ev.type === 'hit') setTimeout(() => {
      const yMitte = FUSS - 17;
      setTimeout(() => spawnPop(xs[ev.i] + 5, yMitte, ev.v > 0 ? '−' + ev.v : 'geblockt', ev.v > 0 ? 'treffer' + (ev.v >= 20 ? ' glut' : '') : 'treffer grau'), fxAn() ? 40 : 0);
      const a = st.querySelector(`.actor.enemy[data-enemy="${ev.i}"]`);
      if (a && fxAn() && C && C.enemies[ev.i]) { KB.treffer(ev.i, ev.v, ev.n, ev.ms); if (!GEGNERZUG && ev.v > 0) KB.balken(ev.i, -ev.v); }
      sfx(ev.v >= 15 ? 'hitBig' : 'hit');
    }, fxAn() && !GEGNERZUG ? (ev.ms ? SCHLAG_MS : 320) + ev.n * 110 : 0);
    if (ev.type === 'selfdmg') {
      spawnPop(PLAYER_X + 5, FUSS - 17, '−' + ev.v, 'treffer' + (ev.v >= 20 ? ' glut' : ''));
      if (fxAn() && (GEGNERZUG || !q.some(x => x.type === 'play'))) KB.kariGetroffen(ev.v, GEGNERZUG);   // selbst bezahltes Leben unterbricht den Schlag nicht
      const f = document.createElement('div'); f.className = 'dmgflash'; st.appendChild(f); setTimeout(() => f.remove(), 500);
      sfx('hurt');
    }
    if (ev.type === 'play') { const d = cardDef(ev.inst); if (d) kartenAktion(d, ev.inst.id, (q.find(x => x.type === 'hit') || {}).i, q.filter(x => x.type === 'hit' && x.i === (q.find(y => y.type === 'hit') || {}).i).length);   // das getroffene Ziel, nach einem Todesstoß ist schon der nächste markiert
      playGhost(ev.inst); sfx('card'); if (ev.key) { keyFlash(); sfx('chime'); } }
    if (ev.type === 'geblockt') { spawnPop(PLAYER_X + 5, FUSS - 17, 'geblockt', 'treffer grau'); if (fxAn()) KB.schild(true); }
    if (ev.type === 'overheat') { spawnPop(PLAYER_X, 18, 'Überhitzung!'); sparks(PLAYER_X, 36, 16); sfx('fire'); }
    if (ev.type === 'raub') spawnPop(70, 18, typeof inBrising === 'function' ? inBrising('Vorräte geklaut!') : 'Vorräte geklaut!');
    if (ev.type === 'verpufft') { spawnPop(24, 24, 'Verpufft!'); reifErklaeren(); }
    if (ev.type === 'welle') spawnPop(66, 20, 'Verstärkung!');
    if (ev.type === 'stand') toast(ev.text);
    if (ev.type === 'raserei') { spawnPop(24, 24, 'RASEREI!'); document.body.classList.add('raserei-an'); }
    if (ev.type === 'rohr') { spawnPop(50, 30, 'Ein Rohr platzt!', 'status s-frost'); sfx('fire'); }
    if (ev.type === 'duo') { sparks(PLAYER_X, 34, 18); sfx('chime'); bigShake(); duoEinwurf(ev.k); }
    if (ev.type === 'laden') ladeFunke(ev.k);
    if (ev.type === 'relikt') reliktBlinkt(ev.id);
    if (ev.type === 'funke') funkeBild();
    if (ev.type === 'tat') { setTimeout(() => medalFlash(ev.k), 60); spawnPop(PLAYER_X, 14, `${COMPANIONS[ev.k].name}: ${HELDEN_TATEN[ev.k].name}`, 'status s-power'); }
    if (ev.type === 'schlag') { spawnPop(PLAYER_X + 7, FUSS - 30, '½ Astrid', 'status s-power'); medalFlash('astrid'); }
    if (ev.type === 'status') { const lbl = { vuln: 'Verwundbar', weak: 'Schwäche', frost: 'Frost', mut: 'Zorn' }[ev.k] || ev.k; spawnPop(xs[ev.i], 14, `${lbl} +${ev.v}`, 'status s-' + ev.k); }
    if (ev.type === 'pstatus') { const lbl = { vuln: 'Verwundbar', weak: 'Schwäche', frost: 'Frost', faden: 'Verheddert' }[ev.k] || ev.k; spawnPop(PLAYER_X, 16, `${lbl} +${ev.v}`, 'status s-' + ev.k); }
    if (ev.type === 'power') { spawnPop(PLAYER_X, 14, '✦ ' + ev.name, 'status s-power'); sfx('chime'); }
    if (ev.type === 'potion') { spawnPop(PLAYER_X, 16, ev.name, 'status s-power'); }
    if (ev.type === 'phase') { banner(ev.text); bigShake(); sfx('hitBig'); }
  });
}
// Gefährten im Kampf (Art-Director 22.12.2026): kein Körper am Rand, aber jede ihrer Handlungen ist zu sehen.
// Laden: ein Funke fliegt von der gespielten Karte in ihr Medaillon. Tat: Name über Kari. Duo: Einwurf in der Handzone.
function medalFlash(k) { const m = stage().querySelector(`.medal-wrap[data-k="${k}"]`); if (!m) return; m.classList.remove('blitz'); void m.offsetWidth; m.classList.add('blitz'); }
function ladeFunke(k) {
  if (!fxAn()) return medalFlash(k);
  const st = stage(), m = st.querySelector(`.medal-wrap[data-k="${k}"] .medal`); if (!m) return;
  const sr = st.getBoundingClientRect(), r = m.getBoundingClientRect();
  const f = document.createElement('i'); f.className = 'ladefunke'; f.style.left = '50%'; f.style.top = '55%';
  f.style.setProperty('--zx', (r.left + r.width / 2 - sr.left - sr.width * .5) + 'px');
  f.style.setProperty('--zy', (r.top + r.height / 2 - sr.top - sr.height * .55) + 'px');
  st.appendChild(f); setTimeout(() => { f.remove(); medalFlash(k); }, 480);
}
function duoEinwurf(k) {
  const st = stage(), cp = COMPANIONS[k]; if (!st || !cp || !fxAn()) return;
  const d = document.createElement('div'); d.className = 'duo-einwurf';
  d.innerHTML = `<img src="assets/portraits/frei/${cp.portrait}.webp" alt="" onerror="this.remove()"><div><b>${cp.name}</b><span>${cp.duo}</span></div>`;
  st.appendChild(d); setTimeout(() => d.remove(), 1300);
}
function sparks(xPct, yPct, n) {
  const st = stage();
  for (let k = 0; k < n; k++) {
    const s = document.createElement('i'); s.className = 'spark';
    const ang = Math.random() * Math.PI * 2, dist = 2 + Math.random() * 5;
    s.style.left = xPct + '%'; s.style.top = yPct + '%';
    s.style.setProperty('--dx', (Math.cos(ang) * dist) + 'em'); s.style.setProperty('--dy', (Math.sin(ang) * dist - 1.5) + 'em');
    st.appendChild(s); setTimeout(() => s.remove(), 700);
  }
}
function slash(xPct, yPct) {
  const s = document.createElement('i'); s.className = 'slash'; s.style.left = xPct + '%'; s.style.top = yPct + '%';
  s.style.setProperty('--rot', (-35 + Math.random() * 20) + 'deg');
  stage().appendChild(s); setTimeout(() => s.remove(), 400);
}
// Kampffeld: eigene Schlachtfeld-Bilder (assets/szenen/kampf_<region>.jpg) mit freier Fläche vorne.
// Region nach dem Ort, an dem gerade gekämpft wird; Bosse am Spiegel-See haben ihr eigenes Feld.
const KAMPF_REGION = { skjoldvik: 'skjoldvik', nordmauer: 'skjoldvik', raid: 'skjoldvik', hrafnvik: 'fjord', kluft: 'kluft', vindheimr: 'hochland', nebelkamm: 'grat', nida: 'nida', spiegelsee: 'spiegelsee', marsch: 'schneefeld', prolog3: 'schneefeld' };
const A2_FELD = { a2_aquaedukt: 'aquaedukt', a2_vigridr: 'vigridr', a2_asenwacht: 'asenwacht', a2_geiselhalle: 'asenwacht', a2_saftkammer: 'asenwacht', a2_wachturm: 'asenwacht',
  a2_moor: 'moor', a2_hoehle: 'hoehle', key_hoehle_nacht2: 'hoehle', key_hoehle_nacht3: 'hoehle', a2_kliff: 'kliff', a2_kliff_halle: 'kliff', a2_kliff_kamm: 'kliff', a2_kliff_mauer: 'kliffmauer', key_kliff_eisbruch: 'kliff', key_vigridr_duell: 'vigridr', key_hallvard_spur: 'vigridr', key_wurzelschrein_wagen: 'schrein', a2_lager_voelker: 'schneefeld', key_wurzelschrein: 'schrein', a2_marsch: 'schneefeld' };
function kampfFeld() {
  if (C && C.cfg && C.cfg.scripted === 'schrein') return 'kampf_schrein';
  if (C && C.cfg && C.cfg.feld) return 'kampf_' + C.cfg.feld;   // eigener Schauplatz für einzelne Kämpfe
  if (C && C.isBoss) {
    // Das Boss-Feld vor der Herz-Kuppel (mit Verdandi hinter Glas) nur für den Ausbruch am Spiegel-See.
    if ([G.lastBg, G.lastStationBg].some(b => b && (b === 'spiegelsee' || b.startsWith('sp_') || b.startsWith('spiegelsee')))) return 'kampf_boss';
    if (G.station >= 5 && ![G.lastBg, G.lastStationBg].some(b => b && A2_FELD[b])) return 'kampf_kliff';
  }
  for (const b of [G.lastBg, G.lastStationBg]) if (b && A2_FELD[b]) return 'kampf_' + A2_FELD[b];
  const base = [G.lastBg, G.lastStationBg].filter(Boolean).map(x => x.split('_')[0]);
  const pre = { skj: 'skjoldvik', hr: 'hrafnvik', kl: 'kluft', vi: 'vindheimr', ne: 'nebelkamm', ni: 'nida', sp: 'spiegelsee', ev: 'marsch', zs: 'marsch' };
  for (const b of base) { const r = KAMPF_REGION[b] || KAMPF_REGION[pre[b]]; if (r) return 'kampf_' + r; }
  return 'kampf_schneefeld';
}
// Kampf-Hintergrund: das Bild des Ortes, an dem gekämpft wird (sonst die alte Zeichnung)
// Gemalte Kampfbühnen (T-102): ein Bild statt drei Ebenen. Fehlt ein Ort hier, bleibt das alte Kampffeld.
const BUEHNE = { kampf_fjord: 'fjord', kampf_kluft: 'kluft', kampf_hochland: 'muehlen', kampf_grat: 'nebel', kampf_nida: 'halle', kampf_spiegelsee: 'see', kampf_boss: 'see', kampf_schneefeld: 'schneefeld', kampf_vigridr: 'vigridr', kampf_moor: 'moor', kampf_hoehle: 'hoehle', kampf_kliff: 'kliff', kampf_asenwacht: 'asenwacht', kampf_schrein: 'schrein', kampf_myrkvidr: 'myrkvidr', kampf_stumpf: 'stumpf' };
const buehne = () => { const f = kampfFeld(); return BUEHNE[f] ? 'buehne_' + BUEHNE[f] : f; };
function combatBg(mood) {
  const field = buehne();
  const A2 = typeof A2_BG !== 'undefined' ? A2_BG : {};
  // Ein echtes Kampffeld hat eine leere Mitte. Fehlt es, wird das Ortsbild nur als ferne, unscharfe Kulisse
  // gezeigt, damit gemalte Figuren nicht wie Gegner aussehen (UX-3).
  const keys = [G.lastBg, G.lastStationBg].filter(Boolean).map(x => IMG_OK[x] ? x : (A2[x] || BG_ALIAS[x] || x)).concat(C.isBoss ? ['spiegelsee'] : [], ['kampf_schneefeld']);
  const k = keys.find(x => IMG_OK[x]);
  const far = k ? `<img class="bg-img bg-far" src="assets/szenen/${k}.jpg" alt=""><div class="combat-shade far"></div>` : bgSnowBattleSVG(mood);
  const sk = `transform:scale(${bodenScale(field).toFixed(3)});transform-origin:50% 100%`;
  // Kampf in drei Ebenen (Welle 1, 22.12.2026): Ferne als Landschaft, Mitte und Vorn auf weißem Papier, per multiply übereinandergelegt.
  if (IMG_OK[field + '_fern']) {
    const eb = (s, c) => `<img class="kampf-ebene ${c}" src="assets/szenen/${field}_${s}.jpg" alt="" onerror="this.remove()">`;
    return `<img class="bg-img kampf-fern" src="assets/szenen/${field}_fern.jpg" alt="">` + eb('mitte', 'mitte') + eb('vorn', 'vorn') + '<div class="combat-shade"></div>';
  }
  stage().classList.toggle('gemalt', field.startsWith('buehne_'));
  if (field.startsWith('buehne_')) return `<img class="bg-img buehne" src="assets/szenen/${field}.jpg" alt="">`;
  if (IMG_OK[field]) return `<img class="bg-img" style="${sk}" src="assets/szenen/${field}.jpg" alt=""><div class="combat-shade"></div>`;
  // Noch nicht vorgeladen: das echte Kampffeld trotzdem versuchen; fehlt es, bleibt die Ersatzkulisse darunter sichtbar.
  return far + `<img class="bg-img" src="assets/szenen/${field}.jpg" alt="" style="${sk};opacity:0;transition:opacity .25s" onload="IMG_OK['${field}']=true;this.style.opacity=1;this.nextElementSibling.style.opacity=1;[...this.parentNode.querySelectorAll('.bg-far,.combat-shade.far')].forEach(e=>e.remove())" onerror="this.nextElementSibling.remove();this.remove()"><div class="combat-shade" style="opacity:0"></div>`;
}
function bigShake() { if (typeof OPT !== 'undefined' && !OPT.fx) return; const st = stage(); st.classList.remove('shake-big'); void st.offsetWidth; st.classList.add('shake-big'); setTimeout(() => st.classList.remove('shake-big'), 450); }
function keyFlash() { const f = document.createElement('div'); f.className = 'keyflash'; stage().appendChild(f); setTimeout(() => f.remove(), 700); }
function banner(t) { stage().querySelectorAll('.phase-banner').forEach(x => x.remove()); const b = document.createElement('div'); b.className = 'phase-banner'; b.textContent = t; stage().appendChild(b); setTimeout(() => b.remove(), 2600); }
// Bodenart der Arena nach Ort: Schnee, Holz, Stein, Eis (rein gezeichnet, bis eigene Kampfbühnen kommen).
function arenaArt() {
  const k = String(kampfFeld() || '');
  if (/steg|hafen|boot/.test(k)) return 'holz';
  if (/eis|fjord|spiegelsee|kluft/.test(k)) return 'eis';
  if (/nida|aquaedukt|asenwacht|hoehle|grube|runenkessel|kesselzug|stumpf|schrein/.test(k)) return 'stein';
  return 'schnee';
}
// Bewegung wie bei Slay the Spire: Kari springt beim Angriff vor, beim Block hebt er den Schild.
// Jede Kartenaktion grafisch (Entwickler, 21.12.2026): Speer stößt, Schild hebt sich, Glut flammt, Stein, Fäden, Eid.
function aktionsArt(c) {
  if (c.faction === 'funke') return 'glut';
  if (c.faction === 'jotunn') return c.type === 'Angriff' ? 'stoss' : 'stein';
  if (c.faction === 'nornen') return c.type === 'Angriff' ? 'stoss' : 'faden';
  if (c.faction === 'loki') return 'auge';
  if (c.type === 'Angriff') return c.aoe ? 'schwung' : 'stoss';
  if (c.block || c.type === 'Block') return 'schild';
  return 'kniff';
}
function kartenAktion(c) {
  if (!fxAn()) return;
  const st = stage(); if (!st || !C) return;
  const lay = enemyLayout(), H = lay.held, art = aktionsArt(c);
  const zi = C.target != null && C.enemies[C.target] && C.enemies[C.target].hp > 0 ? C.target : C.enemies.findIndex(e => e.hp > 0);
  const Z = lay[Math.max(0, zi)] || { x: 70, w: 13, h: 34 };
  const hand = { x: PLAYER_X + H.w * .3, y: FUSS - H.h * .55 }, ziel = { x: Z.x - Z.w * .25, y: FUSS - Z.h * .5 };
  const el = (cls, css, ms) => { const d = document.createElement('div'); d.className = 'aktfx ' + cls; Object.assign(d.style, css); st.appendChild(d); setTimeout(() => d.remove(), ms || 700); return d; };
  const linie = (a, b, cls, ms) => { const d = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); d.setAttribute('class', 'aktfx linie ' + cls); d.setAttribute('viewBox', '0 0 100 100'); d.setAttribute('preserveAspectRatio', 'none');
    d.innerHTML = `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" vector-effect="non-scaling-stroke"/>`; st.appendChild(d); setTimeout(() => d.remove(), ms || 600); };
  const angriff = c.type === 'Angriff';
  if (art === 'stoss') { setTimeout(() => heroMove('vor'), 120); setTimeout(() => linie(hand, ziel, 'speer'), 230); }
  if (art === 'schwung') { setTimeout(() => heroMove('vor'), 120); setTimeout(() => el('bogen', { left: '44%', top: (FUSS - 40) + '%', width: '54%', height: '34%' }, 600), 230); }
  if (art === 'schild' || (c.block && angriff === false)) { heroMove('schild'); el('schildscheibe', { left: (PLAYER_X + H.w * .42) + '%', top: (FUSS - H.h * .62) + '%', width: (H.h * .42) + 'vh', height: (H.h * .42) + 'vh' }, 900); }
  if (art === 'glut') { el('glutkern', { left: PLAYER_X + '%', top: (FUSS - H.h * .62) + '%' }, 700);
    if (angriff) { setTimeout(() => heroMove('vor'), 120); setTimeout(() => { const k = el('glutball', { left: hand.x + '%', top: hand.y + '%' }, 420); k.style.setProperty('--zx', (ziel.x - hand.x) + 'vw'); k.style.setProperty('--zy', (ziel.y - hand.y) * .9 + 'vh'); }, 150); } }
  if (art === 'stein') { heroMove('schild'); for (let k = 0; k < 5; k++) el('brocken', { left: (PLAYER_X - H.w * .5 + k * H.w * .25) + '%', top: FUSS + '%', animationDelay: k * 50 + 'ms' }, 800); }
  if (art === 'faden') { for (let k = 0; k < 3; k++) linie({ x: PLAYER_X, y: FUSS - H.h * (.3 + k * .2) }, { x: ziel.x, y: ziel.y + (k - 1) * 6 }, 'faden', 700); }
  if (art === 'auge') el('auge', { left: PLAYER_X + '%', top: (FUSS - H.h - 4) + '%' }, 900);
  if (art === 'eid') el('eidzeichen', { left: PLAYER_X + '%', top: (FUSS - H.h - 4) + '%' }, 900);
  if (art === 'kniff') el('kniff', { left: PLAYER_X + '%', top: (FUSS - H.h * .55) + '%' }, 700);
}
function fxAn() { return typeof OPT === 'undefined' || OPT.fx; }
let GEGNERZUG = false;
function heroMove(cls) { if (!fxAn()) return; const a = stage().querySelector('.actor.hero'); if (!a) return; a.classList.remove('vor', 'schild'); void a.offsetWidth; a.classList.add(cls); setTimeout(() => a.classList.remove(cls), 600); }
function spawnPop(xPct, yPct, txt, cls) {
  const d = document.createElement('div'); d.className = 'pop' + (cls ? ' ' + cls : '') + (/^−\d/.test(txt) && parseInt(txt.slice(1)) >= 20 ? ' big' : ''); d.style.left = xPct + '%'; d.style.top = yPct + '%'; d.textContent = txt;
  stage().appendChild(d); setTimeout(() => d.remove(), 850);
}

// Kompakte Karte (wie Slay the Spire): In der Hand stehen nur Name, Bild, Farbe und die wichtigsten Zahlen.
// Den vollen Text zeigt ein Tipp auf die Karte.
// In der Hand steht der Schaden, der gerade wirklich ankäme: steckender Speer, Glühen und Zorn eingerechnet (Entwickler-Test 23.12.2026: „Reißen“ zeigte 9 und machte 11)
function handSchaden(c) {
  if (!C || C.over || c.type !== 'Angriff' || !c.dmg || c.treffer && !KARI39[c.id]) return null;
  const e = c.reiss && C.speer ? C.enemies[C.speer.i] : getTarget(); if (!e || e.hp <= 0) return null;
  return KARI39[c.id] && einfach() ? previewDamage(c, e) : Math.round(previewDamage(c, e) / (c.hits || 1));   // neue Karten: ganzer Schaden, weil +2 nur einmal zählt
}
function kurzwert(c, hand) {
  const w = [], z = einfach() && (c.zahlt || c.preis) || {};   // Der Preis steht vorn (Neuling-Test 24.12.2026: „Kostet 0, warum habe ich 2 Leben weniger?“)
  if (z.lp) w.push(`<b class="k-preis">−${z.lp} ♥</b>`); if (z.h) w.push(`<b class="k-preis glut">−${z.h} ♨</b>`);
  if (!c.dmg && c.je && c.type === 'Angriff') w.push(`<b class="k-atk">⚔ je ${c.je}</b>`);
  const jetzt = hand ? handSchaden(c) : null;
  const viele = einfach() && KARI39[c.id] ? (c.treffer ? (C ? c.treffer(c) : 2) : c.hits || 1) : 0;
  if (viele > 1) w.push(`<b class="k-atk">⚔ ${jetzt !== null ? jetzt : c.dmg * viele}<small> in ${viele}</small></b>`);
  else if (c.dmg) w.push(`<b class="k-atk${jetzt !== null && jetzt > c.dmg ? ' mehr' : jetzt !== null && jetzt < c.dmg ? ' weniger' : ''}">⚔ ${jetzt !== null ? jetzt : c.dmg + (C && c.reiss ? reissBonus(c) : 0)}${c.hits > 1 ? '×' + c.hits : ''}</b>`);
  const S = einfach() && KARI39[c.id] ? { b: hand && C && !C.over ? previewBlock(c).block : (c.block || 0) + zeigBlock(c), s: c.zeigS ? c[c.zeigS] : zeigStein(c) } : null;
  if (S ? S.b : c.block) w.push(`<b class="k-blk${c.gebremst ? ' gebremst' : ''}${S && hand && S.b > (c.block || 0) ? ' mehr' : ''}">⛨ ${S ? S.b : c.block}</b>`);
  if (S && S.s) w.push(`<b class="k-stn">${ico('stn')} ${S.s}</b>`);
  if (c.frost) w.push(`<b class="k-frost">❄ ${c.frost}</b>`);
  if (c.stone) w.push(`<b class="k-stn">${ico('stn')} ${c.stone}</b>`);
  if (c.oath) w.push(`<b class="k-atk">+${c.oath} ⚔</b>`);
  if (c.heat > 0 || c.heizt) w.push(`<b class="k-heat">♨+${c.heat || c.heizt}</b>`);
  if (einfach() && c.energy && KARI39[c.id]) w.push(`<b>+${c.energy} <svg class="zieh blitz" viewBox="0 0 24 24" aria-label="Energie"><path d="M14 2L5 13.500h6L9.500 22 19 10h-6.500z"/></svg></b>`);
  if (einfach() && c.mut && KARI39[c.id] && c.type !== 'Kraft') w.push(`<b>+${c.mut} Zorn</b>`);
  if (c.draw) w.push(`<b>+${c.draw} <svg class="zieh" viewBox="0 0 24 24" aria-label="Karten"><path d="M4 7.500l9-3 4.500 13-9 3zM15 5.500l5 1.500-3 10"/></svg></b>`);
  return w.slice(0, 2).join(' ') || `<i>${typName(c.type)}</i>`;
}
// Der Held an Karis Seite: Figur hinter Kari und der Knopf für seine Tat
function heldHTML() {
  if (!C.held || C.lern) return '';
  const k = C.held, t = HELDEN_TATEN[k];
  return `<img class="held-figur ${C.mitDemSchlag ? 'schuetzt' : ''}" src="assets/portraits/frei/${COMPANIONS[k].portrait}.webp" alt="" onerror="this.remove()">
    <button class="held-tat ${KLASSE_BILD[spielerKlasse()] ? 'schmal' : ''} ${canTat() ? '' : 'off'}" onclick="tat()"><i>1</i><span><b>${t.name}</b></span></button>`;
}
function tat() {
  if (!C || C.over) return;
  if (!canTat()) { toast(C.tatGetan ? `${COMPANIONS[C.held].name} hat in diesem Zug schon geholfen.` : 'Zu wenig Energie.'); return; }
  // Beim ersten Mal je Gefährte erst erklären, dann handeln (A-1)
  G.tut = G.tut || {}; if (!G.tut['tat_' + C.held] && !AUTO) { G.tut['tat_' + C.held] = true; saveGame(); toast(`${HELDEN_TATEN[C.held].name}: ${HELDEN_TATEN[C.held].text} Kostet 1 Energie, einmal pro Zug. Noch einmal tippen zum Ausführen.`); return; }
  heldTat(); renderCombat();
}
// Uhr im Schreinkampf: zählt die echte Karawane, hängt an der Phase (mit Lokis Pfad fällt Phase 2 weg). Texte: Brown.
function schreinZaehler() {
  if (!isSchrein()) return '';
  if (C.cfg.stand && (C.schreinPhase || 1) < 3) { const w = G.flags.a2_wellen || 0; return `<div class="schrein-uhr p1" role="status"><b>Welle ${w + 1}</b><span>${w < 4 ? 'Schlägst du sie: ' + standGabe(w + 1) : 'Halte aus, solange du kannst'}</span></div>`; }
  const n = G.survivors, p = C.schreinPhase || 1, tot = C.schreinTote || 0;
  const [zahl, satz] = p >= 4 ? [n, 'leben. Gib Ylva den Funken.'] : p === 3 ? ['Pelle', 'Der Pfeil gilt ihm. Geh dazwischen.']
    : p === 2 ? [n, 'an den Schlitten. Deine Wärme schwindet: −5 Max-LP.'] : [n, 'an den Schlitten. Was du nicht blockst, trifft sie.'];
  return `<div class="schrein-uhr p${p}" role="status"><b>${zahl}</b><span>${satz}</span>${tot && p < 3 ? `<em>−${tot}</em>` : ''}</div>`;
}
function intentLabel(e) {
  if (e.skip) return { cls: 'skip', txt: 'setzt aus' };
  const it = currentIntent(e);
  if (it.t === 'blk') return { cls: 'def', txt: `Block +${it.v}${it.rd ? ' · liest 1 Karte' : ''}` };
  if (typeof ansage64 === 'function' && ansage64(it, e)) return { cls: 'oth', txt: ansage64(it, e) };
  if (typeof aktionAnsage === 'function' && aktionAnsage(it)) return { cls: 'oth', txt: aktionAnsage(it, e) };
  if (it.t === 'aim' && it.stoer) return { cls: 'oth', txt: (e.zt || 0) >= it.stoer ? 'Druck entweicht!' : `Pumpt · triff ihn für ${it.stoer - (e.zt || 0)}` };
  if (it.t === 'aim') return { cls: 'oth', txt: 'Zielt' };
  const st = [it.w ? `Schwäche ${it.w}` : '', it.vu ? `Verwundbar ${it.vu}` : '', it.fr ? `Frost ${it.fr}` : '', it.fa ? `Verheddert ${it.fa}` : '', it.rd ? 'liest 1 Karte' : ''].filter(Boolean).join(' · ');
  if (it.t === 'buff') return { cls: 'oth', txt: `Zorn +${it.v}${it.blk ? ' · Block ' + it.blk : ''}` };
  if (it.t === 'heal') return { cls: 'def', txt: `heilt ${it.v} %` };
  if (it.t === 'curse') return { cls: 'oth', txt: 'Fluch' };
  if (it.t === 'debuff') return { cls: 'oth', txt: st || 'Schwächt' };
  const extra = { purge: ' · Block weg', net: ' · Netz: nächster Zug 1 Karte weniger', ember: ' · Hitze', slice: ' · Schnitt' }[it.t] || '';
  const hits = it.hits > 1 ? `×${it.hits}` : '';
  return { cls: 'atk', txt: `${attackValue(e, it)}${hits}${e.aimed ? (e.flink ? ' · ab der 3. Karte je −3' : e.brech && it.ziel64 === 0 ? ` · triff für ${Math.max(0, e.brech - (e.zt || 0))}` : ' gezielt') : ''}${e.halb ? ' halbiert' : ''}${rage() ? ' · Wut' : ''}${extra}${st ? ' · ' + st : ''}` };
}
// Runen je Fraktion (Tolkien, Autorenrunde 21.12.2026): Ingwaz Vanen, Kenaz Funke, Thurisaz Jotunn, Naud Nornen, Gebo Loki, Fehu Zwerge, Raidho Reise
const FACTION_RUNE = { vanen: 'ᛜ', funke: 'ᚲ', jotunn: 'ᚦ', nornen: 'ᚾ', loki: 'ᚷ', zwerge: 'ᚠ', reise: 'ᚱ', kueste: 'ᛚ', niflheim: 'ᛁ' };
const RARITY_LABEL = { basis: 'Basis', common: 'Gewöhnlich', uncommon: 'Ungewöhnlich', rare: 'Selten', story: 'Geschichte' };
const KW_RE = /\b(Einmalig|Verfällt|Behalten|Verwundbar|Schwäche|Frost|Zorn|Abwehr|Vorschau|Fluch|Werfen|Herausreißen|Hitze|Zahle|Glühend|Starre|Bolzen|Pfeile?|Verbrenne|Zielen|Gegenschlag|Urd|Verdandi|Skuld|Fadenstärke|Berg|Lawine|Geduld|[Ff]este[rmn] Blocks?)\b/g;
function kwMark(t) { return t.replace(KW_RE, '<b class="kw">$1</b>'); }
const wutText = () => `Wut: Ab Zug 6 schlägt ein Endgegner jeden Zug um ${klein(2)} härter zu. Warte nicht zu lange.`;
const POWER_NAMES = { speerbruder: 'Speerbruder', torvalds_schule: 'Zehn Jahre Übung', offene_wunde: 'Offene Wunde', saatfeuer: 'Saatfeuer', glutkern: 'Glutkern',
  brennendes_herz: 'Brennendes Herz', ahnen: 'Geduld der Ahnen', eiserne_ruhe: 'Eiserne Ruhe', lawine: 'Lawine', berg_ohne_zeit: 'Berg ohne Zeit',
  schildmauer: 'Nordmauer', feinmechanik: 'Feinmechanik', saatlied: 'Saat-Lied', schicksalsfaden: 'Schicksalsfaden',
  runas_tafel: 'Runas Tafel', sturmgesang: 'Sturmtöchter-Gesang' };
function powerName(k) { if (POWER_NAMES[k]) return POWER_NAMES[k]; const id = Object.keys(CARDS).find(x => CARDS[x].power === k); return id ? CARDS[id].name : k; }
function explainPower(k) { const id = Object.keys(CARDS).find(x => CARDS[x].power === k); toast(id ? `${CARDS[id].name}: ${CARDS[id].text(CARDS[id])}` : k); }
function potionBarHTML() {
  if (einfach()) return '';
  if (!G.potions) return '';
  const slots = [];
  for (let i = 0; i < POTION_SLOTS; i++) { const p = G.potions[i];
    if (p) slots.push(`<button class="potion" onclick="potionUI(${i})" aria-label="${POTIONS[p].name}">${POTIONS[p].icon}</button>`); }
  return `<span class="potions">${slots.join('')}</span>`;
}
function potionUI(i) {
  const p = G.potions[i]; if (!p) return;
  openInfo2(POTIONS[p].name, `<p>${POTIONS[p].text}</p>`, 'Benutzen', () => { usePotion(i); renderCombat(); }, 'Behalten');
}
const ZIEL_KARTEN = ['y_atemweiss', 'y_stelle', 'y_atem'];   // Karten ohne Schaden, die trotzdem ein Ziel brauchen
const needsTarget = c => (c.type === 'Angriff' && !c.aoe) || !!c.cut || (!!c.frost && !c.frostAll && !c.block) || ZIEL_KARTEN.includes(c.id);


// Status-Symbole: kleine Stich-Zeichen statt Wörter (antippen erklärt)
const ICO = {
  blk: '<path d="M8 1.5 L14 3.5 V8 C14 11.5 11 13.8 8 14.8 C5 13.8 2 11.5 2 8 V3.5 Z"/>',
  stn: '<path d="M8 1.5 L14 6 L11.5 14 H4.5 L2 6 Z"/><path d="M2 6 H14 M8 1.5 L6 6 L8 14 M8 1.5 L10 6 L8 14" stroke-width="1"/>',
  speer: '<path d="M2 14 L11 5"/><path d="M14.5 1.5 L9.5 4 L12 6.5 Z"/>',
  heat: '<path d="M8 1.5 C11 5 12.5 7 12.5 10 A4.5 4.5 0 0 1 3.5 10 C3.5 7.5 5 6.5 6 4.5 C6.5 6.5 7.5 7 8 7 C8.2 5 8 3.5 8 1.5 Z"/>',
  stein: '<path d="M1 14 L6 4 L9 9 L11 6 L15 14 Z"/>',
  mut: '<path d="M3 13 L13 3 M9.5 3 H13 V6.5 M3 9 L7 13"/>',
  ruhe: '<circle cx="8" cy="8" r="5.5"/><circle cx="8" cy="8" r="1.5"/>',
  weak: '<path d="M2 14 L6.5 9.5 M8.5 7.5 L14 2 M5 6 L10 11"/>',
  vul: '<path d="M8 1.5 L14 3.5 V8 C14 11.5 11 13.8 8 14.8 C5 13.8 2 11.5 2 8 V3.5 Z"/><path d="M8 3 L6.5 7 L9.5 8.5 L7.5 13" stroke-width="1.2"/>',
  wunde: '<path d="M8 1.5 C10.500 5 12.500 7.500 12.500 10.200 A4.500 4.500 0 0 1 3.500 10.200 C3.500 7.500 5.500 5 8 1.500 Z" fill="currentColor"/>',
  frost: '<path d="M8 1 V15 M2 4.5 L14 11.5 M2 11.5 L14 4.5 M6 2.5 L8 4 L10 2.5 M6 13.5 L8 12 L10 13.5"/>',
  faden: '<rect x="4" y="2" width="8" height="12" rx="1.5"/><path d="M4 5 H12 M4 8 H12 M4 11 H12" stroke-width="1"/>',
  oath: '<path d="M8 1.5 V11 M5 11 H11 M8 11 V14.5"/><path d="M5.5 4 H10.5" stroke-width="1"/>',
  trait: '<path d="M8 1.5 L9.8 6 L14.5 6.2 L10.8 9.2 L12 14 L8 11.3 L4 14 L5.2 9.2 L1.5 6.2 L6.2 6 Z"/>',
  pet: '<path d="M2 14 H14 L12 6 L8 3 L4 6 Z"/><path d="M5 9 H11" stroke-width="1"/>',
  power: '<path d="M8 1 L9.5 6.5 L15 8 L9.5 9.5 L8 15 L6.5 9.5 L1 8 L6.5 6.5 Z"/>'
};
function ico(k) { return `<svg class="ico" viewBox="0 0 16 16" aria-hidden="true">${ICO[k]}</svg>`; }
// Ein Status-Chip: Symbol + Zahl. Der Name steht im Tooltip und kommt beim Antippen.
// Unter der Figur steht nur das Wort, das zählt, dafür lesbar. Der volle Name steht beim Antippen (A-82)
const kurzName = n => { n = n.replace(/\s*\(.*\)/, '').split(',')[0]; if (n.length < 15) return n; const t = n.split(/[\s-]/).pop(); return t.length > 4 ? t : n; };
function chip(cls, k, n, what, label) {
  return `<span class="tag st ${cls}" title="${label}" aria-label="${label}" onclick="event.stopPropagation();${what}">${ico(k)}${n === '' ? '' : `<b>${n}</b>`}</span>`;
}
// Kampffiguren: freigestellte Figur (assets/gegner/<key>.png) steht direkt im Bild;
// sonst gerahmte Stich-Tafel (<key>.jpg); sonst bleibt die Silhouette. Ergebnis wird gemerkt, damit nichts flackert.
const FIG = {};
const figurKey = e => e.key === 'hallvard' && e.name === 'Der Alte' ? 'hallvard_ruestung' : e.bild || e.key;   // Viggo trägt die Rüstung der Götter, bis er seinen Namen sagt (Malauftrag 30)
function figurImg(key) {
  const st = FIG[key];
  if (st === 'none') return '';
  if (st === 'jpg') return `<img class="gegner-bild" src="assets/gegner/${key}.jpg" alt="">`;
  if (st === 'png') return `<img class="gegner-fig" src="assets/gegner/${key}.png" alt="">`;
  return `<img class="gegner-fig" src="assets/gegner/${key}.png" alt="" onload="FIG['${key}']='png';this.parentNode.classList.add('hat-bild')"
    onerror="if(this.dataset.t){FIG['${key}']='none';this.remove();return}this.dataset.t=1;this.className='gegner-bild';this.src='assets/gegner/${key}.jpg';this.onload=()=>{FIG['${key}']='jpg';this.parentNode.classList.add('hat-bild')}">`;
}
function renderCombat() {
  { const h = stage() && stage().clientHeight; FUSS = h && h < 380 ? FUSS_K : FUSS_N; }   // kleines Handy: Fußlinie etwas höher, sonst liegen Marken unter der Hand
  if (C && !C.over && rage() && !C.wutGesagt) { C.wutGesagt = true; setTimeout(() => toast(wutText()), 500); }
  if (DRAG && !DRAG.el.isConnected) DRAG = null;   // die Karte unter dem Finger gibt es nicht mehr
  if (!C) return; if (DRAG) { DRAG.nach = true; return; }   // wird beim Loslassen nachgeholt
  const s = stage();
  if (C.over && !ENDING) {
    ENDING = true; stopAuto();
    // UX-19: kurzer Sieg-Moment (Band, Gegner zerfällt zu Glutasche); Tippen überspringt
    const won = C.won, wait = won ? 1250 : 650;
    let t = null; const fin = () => { if (!ENDING) return; clearTimeout(t); s.removeEventListener('pointerdown', fin); ENDING = false; afterCombat(); };
    if (won) setTimeout(() => { if (!ENDING) return; const b = document.createElement('div'); b.className = 'turn-band win'; b.textContent = C && C.lern ? 'Torvald: „Genug!“' : 'Sieg'; s.appendChild(b); setTimeout(() => s.addEventListener('pointerdown', fin), 250); }, fxAn() ? 620 : 250);   // erst der Schlag, dann das Wort
    t = setTimeout(fin, wait);
  }
  const target = getTarget();
  const shown = SEL !== null ? C.hand[SEL] : (HOVER !== null ? C.hand[HOVER] : null);
  const shownDef = shown ? cardDef(shown) : null;
  const lay = enemyLayout();
  const xs = ENEMY_X(C.enemies.length);
  const fs = parseFloat(getComputedStyle(s).fontSize) || 14;
  const total = C.hand.length, hm = handMasse(total, s.clientWidth, s.clientHeight);
  const pips = (n, max, zuviel) => `<span class="pips">${Array.from({ length: max }, (_, i) => `<i class="pip ${i < n ? 'on' : ''}${zuviel && i >= zuviel ? ' zuviel' : ''}"></i>`).join('')}</span>`;
  const incoming = incomingDamage(), net = netIncoming();
  const mood = C.isBoss || C.title.includes('Geister') ? 'mirror' : (C.title.includes('Südtor') ? 'fire' : 'pass');

  s.classList.remove('town-view', 'gespraech', 'schluessel'); // Kampf nie im Ortsbild-Zuschnitt (sonst ist der Hintergrund 0 groß)
  s.innerHTML = `<div class="layer combat-layer" style="--zoom:${Math.min(1.25, Math.max(1, 1 + (lay.M / (34 / 1.78) - .75))).toFixed(3)}">${combatBg(mood)}</div><canvas id="fx"></canvas>
    ${topbarHTML(`${potionBarHTML()}<span class="t turnlbl">Zug ${C.turn}</span>${AUTO ? '<button class="btn small red glow" onclick="toggleAuto()">Auto: an</button>' : ''}`)}
    ${SHOWLOG ? `<div class="logbox panel">${C.log.slice(0, 14).map(l => `<div>${esc(l)}</div>`).join('')}</div>` : (C.log[0] && !/^Gefecht: | gespielt\.$|: \d+ Schaden\.$/.test(C.log[0]) ? `<div class="toast">${esc(C.log[0])}</div>` : '')}
    ${schreinZaehler()}${heldHTML()}
    <div id="playfield" class="playfield"></div>
    <svg id="arrow" class="arrow"><path d="" /></svg>

    <div class="companions">${activeCompanions().map(k => {
      const cp = COMPANIONS[k], r = C.res[k], fertig = C.duoDone && C.duoDone[k];
      return `<div class="medal-wrap ${!fertig && r >= RES_MAX ? 'voll' : ''}" data-k="${k}" style="--res:${fertig ? 0 : r / RES_MAX}"><button class="medal ${canDuo(k) ? 'ready' : ''} ${fertig ? 'off' : ''}" onclick="duo('${k}')" aria-label="${cp.name}: ${cp.duo}">${portraitHTML(cp.portrait)}</button>
        <span class="medal-lbl">${fertig ? 'GETAN' : r >= RES_MAX ? 'BEREIT' : cp.name + ' ' + r + '/' + RES_MAX}</span></div>`; }).join('')}</div>
    ${C.mitDemSchlag && C.held ? `<button class="schlag-schild" style="left:${(PLAYER_X + lay.held.w * .62).toFixed(1)}%;top:${(FUSS - lay.held.h * .62).toFixed(1)}%" onclick="toast('${COMPANIONS[C.held].name} fängt den nächsten Treffer mit ab: nur halber Schaden.')" aria-label="${COMPANIONS[C.held].name} schützt: nächster Treffer halbiert">${portraitHTML(COMPANIONS[C.held].portrait)}<b>½</b></button>` : ''}

    <div class="arena ${arenaArt()}"><div class="arena-plane"></div><div class="arena-nebel"></div></div>
    <div class="actor hero" style="left:${PLAYER_X}%;top:${FUSS}%;width:${lay.held.w.toFixed(1)}%;height:${lay.held.h.toFixed(1)}%">${heldenFigur()}</div>${klassenLeiste()}${volkLeiste()}
    <div class="hpbox hero-hp ${C.enemies.length > 2 ? 'eng' : ''}" style="left:${PLAYER_X}%;top:${FUSS + 1}%">
      <div style="position:relative"><div class="pblock">${C.block}</div>
        <div class="bar"><div class="fillr" style="width:${Math.max(0, G.hp / maxHpEff() * 100)}%"></div><div class="lbl">${G.hp} / ${maxHpEff()}</div></div></div>
      <div class="tags">
        ${incoming ? `<span class="tag ${net ? 'vul' : 'blk'}">${net ? '−' + net + (C.sleds && C.sleds.some(h => h > 0) ? ' Schlitten' : ' droht') : 'geblockt'}</span>` : ''}
        ${einfach() && C.heat >= overheatAt() && !C.klasse && !C.powers.brennendes_herz ? `<span class="tag vul brennt" onclick="explain('hitze')">−${2 + (C.ueberhitzt || 0)} verbrennt</span>` : ''}
        ${C.stoneBlock ? chip('stn', 'stn', C.stoneBlock + ' bleibt', "explain('steinblock')", 'Fester Block ' + C.stoneBlock) : ''}
        ${C.heat || C.klasse === 'ylva' || kann('hitze') && C.hand.some(c => cardDef(c).faction === 'funke') ? `<span class="tag st heat" title="Hitze ${C.heat}" aria-label="Hitze ${C.heat}" onclick="explain('hitze')">${ico('heat')}${heatMax() > 20 ? `<b class="hitze-n${typeof glutTot === 'function' && glutTot() ? ' aus' : ''}">${typeof glutTot === 'function' && glutTot() ? 'Reif' : C.heat}</b>` : pips(C.heat, heatMax(), einfach() ? overheatAt() - 1 : 0)}</span>` : ''}
        ${!einfach() && ((G.companions.includes('bror') && C.klasse !== 'bror') || C.stone) ? `<span class="tag st stn" title="Starre ${C.stone} von ${C.petrifyAt || PETRIFY_AT}" aria-label="Starre ${C.stone} von ${C.petrifyAt || PETRIFY_AT}" onclick="explain('stein')">${ico('stein')}${pips(C.stone, C.petrifyAt || PETRIFY_AT)}</span>` : ''}
        ${klassenTags()}${volkTags()}${C.petrified ? chip('pet', 'pet', '', "explain('stein')", 'Versteinert') : ''}${C.petrifyNext ? chip('pet soon', 'pet', '!', "explain('stein')", 'Im nächsten Zug versteinert') : ''}
        ${einfach() && C.wunden && G.deck.some(c => ['k_weh', 'k_schorf', 'k_liste', 'k_fieber', 'k_narben'].includes(c.id)) ? chip('vul', 'wunde', C.wunden, "explain('wunde')", 'Wunden ' + C.wunden) : ''}
        ${C.oath ? chip('heat', 'oath', '+' + C.oath, "toast('Deine Angriffe in diesem Zug: +" + C.oath + " Schaden')", 'Angriffe +' + C.oath) : ''}
        ${C.rund ? chip('heat', 'oath', '½', "toast('Einmal für alle: Die Hälfte deines nächsten Angriffs trifft auch alle anderen')", 'Rundschlag bereit') : ''}
        ${C.mut ? chip('mut', 'mut', C.mut, "explain('mut')", 'Zorn ' + C.mut) : ''}${C.ruhe ? chip('blk', 'ruhe', C.ruhe, "explain('ruhe')", 'Abwehr ' + C.ruhe) : ''}
        ${C.weak ? chip('weak', 'weak', C.weak, "explain('schwaeche')", 'Schwäche ' + C.weak) : ''}${C.vuln ? chip('vul', 'vul', C.vuln, "explain('verwundbar')", 'Verwundbar ' + C.vuln) : ''}
        ${C.frost ? chip('frost', 'frost', C.frost, "explain('frost')", 'Frost ' + C.frost) : ''}${C.drawMalus ? chip('weak', 'faden', C.drawMalus, "explain('faden')", 'Verheddert ' + C.drawMalus) : ''}
        ${Object.keys(C.powers).map(k => chip('power', 'power', C.powers[k] > 1 ? C.powers[k] : '', `explainPower('${k}')`, powerName(k)) .replace('</span>', `<em>${powerName(k)}</em></span>`)).join('')}
      </div>
    </div>

    ${C.enemies.map((e, i) => {
      const L = lay[i], x = L.x, it = intentLabel(e);
      const hits = shownDef && e.hp > 0 && shownDef.type === 'Angriff' && (shownDef.aoe || C.target === i);
      const pd = hits ? Math.min(typeof zweiGrenze === 'function' ? zweiGrenze(e) : e.hp, Math.max(0, previewDamage(shownDef, e) - vorschauBlock(shownDef, e))) : 0;
      const big = e.sprite === 'bear';
      return `<div class="actor enemy ${e.hp <= 0 ? (e.weg ? 'flieht ' : '') + 'dead' + ((C.totGezeigt = C.totGezeigt || {})[i] ? ' weg' : (C.totGezeigt[i] = 1, '')) : ''} ${C.target === i && e.hp > 0 ? 'target' : ''} ${brisingGlueht(e) ? 'glueht' : ''}" data-enemy="${i}" style="--atem-d:${-i * .7}s;--atem-t:${3.2 + i * .3}s;left:${x}%;top:${FUSS}%;width:${L.w.toFixed(1)}%;height:${L.h.toFixed(1)}%;z-index:${18 + L.z}" onclick="enemyInfo(${i})"><div class="spr ${FIG[figurKey(e)] === 'png' || FIG[figurKey(e)] === 'jpg' ? 'hat-bild' : ''}">${SPRITES[e.sprite]}${figurImg(figurKey(e))}</div></div>
        ${C.speer && C.speer.i === i && e.hp > 0 ? `<svg class="speer-steckt" style="left:${x - L.w * .9}%;top:${FUSS - L.h * .8}%;width:${L.w}%;height:${L.h * .5}%" viewBox="0 0 100 60" preserveAspectRatio="none"><path d="M2 6 L96 48"/><path class="glut" d="M80 41 L96 48"/></svg>` : ''}
        ${e.hp > 0 ? `<div class="intent ${it.cls}" data-enemy="${i}" style="left:${x}%;top:${Math.max(it.cls === 'oth' ? 19.5 : 19, FUSS - L.h - 1).toFixed(1)}%;${it.cls === 'oth' ? `max-width:${Math.max(9, Math.min(18, ...C.enemies.map((q, j) => j !== i && q.hp > 0 ? Math.abs(lay[j].x - x) - .6 : 99))).toFixed(1)}%;` : ''}transform:translate(-50%,-100%)" onclick="enemyInfo(${i})"><span class="ico">${it.cls === 'atk' ? '⚔' : it.cls === 'def' ? '⛨' : '◎'}</span> ${it.txt}</div>
        <div class="hpbox" data-enemy="${i}" style="left:${x}%;top:${FUSS + 1}%" onclick="enemyInfo(${i})">
          <div class="hpname"><span>${kurzName(e.name)}</span>${pd ? `<span style="color:var(--gold)">${pd >= e.hp ? 'tödlich' : '−' + pd}</span>` : ''}</div>
          ${e.block ? `<div class="pblock" onclick="event.stopPropagation();explain('block')" aria-label="Block ${e.block}">${e.block}</div>` : ''}<div class="bar"><div class="fillr" style="width:${e.hp / e.maxHp * 100}%"></div>${e.z2 || (e.phase2 && e.phase === 1) || (e.trait === 'wut' && !e.enraged) ? `<div class="phasenmarke" style="left:${(e.phase2 ? e.phase2.at : .5) * 100}%"></div>` : ''}${pd ? `<div class="prev" style="left:${(e.hp - pd) / e.maxHp * 100}%;width:${pd / e.maxHp * 100}%"></div>` : ''}<div class="lbl">${e.trait === 'unbesiegbar' ? 'zu viele' : e.hp + '/' + e.maxHp}</div></div>
          <div class="tags${e.z2 ? ' eng' : ''}">${volkGegnerTag(e)}${typeof schwachTag === 'function' ? schwachTag(e) : ''}${typeof zweiTag === 'function' ? zweiTag(e) : ''}${e.beute ? `<span class="beute">hat ${mitZeichen(vorrat(e.beute))}</span>` : ''}${e.nebel ? `<span class="beute">Nebel · noch ${e.nebel} Treffer</span>` : ''}${e.trait === 'reifpanzer' && e.key === 'reifgarde' ? `<span class="beute">Reif · noch ${e.reif3 || S64.reif} Treffer</span>` : ''}${e.spiegel ? `<span class="beute">Zorn wie du${C.mut > 0 && !C.raserei ? ' +' + C.mut : ''}</span>` : ''}${e.karte ? `<span class="beute">hat „${cardDef(e.karte).name}“</span>` : ''}${C.speer && C.speer.i === i ? chip('speer', 'speer', C.speer.zuege ? '+' + C.speer.zuege * klein(SPEER_JE_ZUG) : '', "explain('speer')", 'Speer steckt seit ' + C.speer.zuege + ' Zügen') : ''}${brisingGlueht(e) ? chip('glut', 'heat', '', "explain('brising')", 'Glüht mit') : ''}${e.trait === 'siegel' ? chip('blk', 'trait', Math.max(0, SIEGEL - (e.runde || 0)), "toast('Siegel: So viel LP kann er in dieser Runde noch verlieren.')", 'Siegel') : ''}${e.vuln ? chip('vul', 'vul', e.vuln, "explain('verwundbar')", 'Verwundbar ' + e.vuln) : ''}${e.weak ? chip('weak', 'weak', e.weak, "explain('schwaeche')", 'Schwäche ' + e.weak) : ''}${e.frost ? chip('frost', 'frost', e.frost, "explain('frost')", 'Frost ' + e.frost) : ''}${e.mut ? chip('mut', 'mut', e.mut, "explain('mut')", 'Zorn ' + e.mut) : ''}${e.trait ? chip('trait', 'trait', '', `toast('${(e.traitText || '').replace(/'/g, '’')}')`, { raub: 'Raub', wut: 'Wut', auge: 'Adlerauge' }[e.trait] || 'Eigenart') : ''}${e.phase2 ? chip('trait', 'trait', e.phase + '/2', "toast('Phase 2 beginnt bei halber Lebenskraft.')", 'Phase ' + e.phase + '/2') : ''}</div>
        </div>` : ''}`;
    }).join('')}

    <div class="pilebar left"><button class="pile" onclick="openPile('draw')" aria-label="Nachziehstapel">Stapel<span class="n">${C.draw.length}</span></button><div class="orb">${C.energy}/${C.maxEnergy}</div></div>
    <div class="hand ${hm.voll ? 'voll' : ''}" id="hand" style="--hw:${hm.W.toFixed(1)}px;--sicht:${hm.sicht.toFixed(1)}px" data-eng="${hm.sicht < hm.W ? 1 : ''}">${C.hand.map((inst, i) => {
      const c = cardDef(inst), ok = canPlay(i);
      const mid = (total - 1) / 2, off = i - mid, rot = off * hm.dreh, yd = off * off * hm.tief;
      const d = previewDamage(c, target), b = previewBlock(c);
      const prev = [d ? (c.aoe ? 'alle ' : '') + d : '', b.block ? '+' + b.block + ' Block' : '', b.stone ? '+' + b.stone + ' festen Block' : ''].filter(Boolean).join(' · ');
      return `<div class="cardslot ${inst.fest !== undefined ? 'fest' : ''} ${SEL === i ? 'sel' : ''} ${DEAL ? 'deal' : ''} ${C.lern && ok && lernStep().ids.includes(inst.id) ? 'teach' : ''} ${ok && wechselBereit(cardDef(inst)) ? 'wechsel' : ''} ${ok ? 'ok' : ''}" data-i="${i}" style="margin-left:${i ? hm.abstand.toFixed(1) : 0}px;margin-right:${i < total - 1 ? hm.abstand.toFixed(1) : 0}px;--rot:${rot}deg;--yd:${yd.toFixed(1)}px;--i:${i};z-index:${15 + i}"
        >${cardHTML(inst, 'sm', { off: !ok, prev, kampf: true })}${SEL === i ? `<div class="mk">${cardHTML(inst, 'lg', { off: !ok, prev, kampf: true })}<button class="mk-hilfe" aria-label="Karte erklären">?</button></div>` : ''}</div>`;
    }).join('')}</div>
    <div class="pilebar right"><button class="btn red endturn ${!C.over && !C.pending && (C.hand.every((_, k) => !canPlay(k)) || (C.lern && lernStep().end)) ? 'glow' : ''}" onclick="endTurnUI()" ${C.over || C.pending ? 'disabled' : ''}>Zug beenden</button>
      <div style="display:flex;gap:.5em">${C.exhaust.length ? `<button class="pile" onclick="openPile('exhaust')" aria-label="Verbraucht">Weg<span class="n">${C.exhaust.length}</span></button>` : ''}
      <button class="pile" onclick="openPile('discard')" aria-label="Ablagestapel">Ablage<span class="n">${C.discard.length}</span></button></div></div>
    ${C.lern && !C.over ? lernLineHTML() : einfach() && !C.over && (C.uebung || C.funkeNeu) && uebungZeile() ? (z => `<div class="teach-line"><b>${z[0]}</b><span>${z[1]}</span></div>`)(uebungZeile()) : regelZeile()}
    ${!C.lern && !G.tutOff && C.hand.length && C.turn === 1 && (G.flags.kampfNr || 0) <= 2 && !G.flags.dragHint && !C.discard.length && !C.exhaust.length ? '<div class="hint">Karten ziehen: Angriffe auf einen Gegner, alles andere nach oben</div>' : ''}`;
  absichtenOrdnen();
  startFx();
  bindDrag();
  if (COACH) coachRestore();
  else if (C.turn === 1 && !(G.tut || {}).kampf && !G.tutOff) coach('kampf', TUTORIAL.kampf);
  else if (C.funkeNeu && !AUTO && !(G.tut || {}).funke && !document.getElementById('karte-gross')) {   // Der Funke stellt sich einmal groß vor (Entwickler, 24.12.2026)
    G.tut = G.tut || {}; G.tut.funke = true; saveGame();
    karteGross({ id: 'urdfunke', up: false }, { kampf: true, neu: true, zeile: ['Das ist neu', 'Dein erster Angriff, der durch Block hindurchgeht. In diesem Zug kostet er nichts, danach 2 Energie. Er liegt ab jetzt zweimal in deinem Deck.'] });
  }
  else if (typeof zweiHinweis === 'function' && zweiHinweis()) { /* S-78 */ }
  else if (typeof schwachHinweis === 'function' && schwachHinweis()) { /* S-77 */ }
  else if (C.heat >= 3 && !(G.tut || {}).hitze) coach('hitze', [{ sel: '.tag.heat', t: 'Hitze', x: einfach() ? 'Jede Flamme macht deine Glut-Karten stärker. Du kannst sie behalten oder ausgeben. Endet dein Zug bei <b>6 oder mehr</b>, verbrennst du dich.' : 'Funke-Karten heizen auf. Ab <b>4</b> bist du <b>glühend</b>, dann werden manche stärker. Endet dein Zug bei <b>5 oder mehr</b>, verbrennst du dich: −5 LP (im selben Kampf jedes Mal 3 mehr) und −2 Max-LP bis zur Rast. Wärmeblase und Funke dämpfen kühlen.' }]);
  else if (C.turn === 2 && C.held && !(G.tut || {}).tat) coach('tat', [{ sel: '.held-tat', t: `${COMPANIONS[C.held].name}s Tat`, x: `Einmal pro Zug, kostet <b>1 Energie</b>: ${HELDEN_TATEN[C.held].text}` }]);
  else if (C.turn === 3 && !(G.tut || {}).stapel) coach('stapel', [{ sel: '.pilebar.left .pile', t: 'Stapel', x: 'Links dein <b>Nachziehstapel</b>, rechts die <b>Ablage</b>. Ist der Stapel leer, wird die Ablage neu gemischt. Antippen zeigt, was drin ist.' }]);
  else if (C.speer && !(G.tut || {}).speer) coach('speer', [{ sel: '.tag.speer', t: 'Torvalds Speer', x: einfach() ? 'Der Speer <b>steckt</b>. Deine Angriffe auf diesen Gegner machen <b>+2 Schaden</b>. Je länger er steckt, desto härter trifft das <b>Herausreißen</b>.' : 'Der Speer <b>steckt</b>. Deine Angriffe auf diesen Gegner machen <b>+5 Schaden</b>, deine Block-Karten geben <b>5 weniger</b>. Eine Karte mit <b>Herausreißen</b> zieht ihn heraus. Je länger er steckt, desto härter.' }]);
  else setTimeout(firstSightHint, 450);
  if (C.pending && !AUTO && !C.over && !$('ov-vorschau')) { if (C.pending.type === 'wahl') openWahl(); else openVorschau(); }
}

// ---------- Ziehen & Antippen ----------
let HALT_HAND = 0;
// A-84: Der Finger liest die Hand. Die Karte darunter wird groß, die Nachbarn rücken weg. Seitlich wischen blättert,
// nach oben ziehen spielt, in die Hand zurück heißt: doch nicht. Loslassen nach dem Lesen spielt nie etwas.
function handFaecher(k, fx) {
  const S = [...document.querySelectorAll('#hand .cardslot')], W = S[0] ? S[0].offsetWidth : 0;
  S.forEach((e, i) => { const d = i - k, n = Math.abs(d); e.classList.toggle('lesen', i === k); e.style.translate = k < 0 || !d ? '' : `${Math.sign(d) * W * (n === 1 ? .62 : n === 2 ? .34 : .16)}px ${n > 1 ? 6 : 3}px`; });
  let g = $('hand-gross'); if (k < 0) { if (g) g.remove(); return; }
  if (!g) { g = document.createElement('div'); g.id = 'hand-gross'; stage().appendChild(g); }
  if (g.dataset.k !== String(k)) { const inst = C.hand[k], c = cardDef(inst), d = previewDamage(c, getTarget()), b = previewBlock(c); g.dataset.k = k;
    g.innerHTML = cardHTML(inst, 'lg', { off: !canPlay(k), kampf: true, prev: [d ? (c.aoe ? 'alle ' : '') + d : '', b.block ? '+' + b.block + ' Block' : '', b.stone ? '+' + b.stone + ' festen Block' : ''].filter(Boolean).join(' · ') }); }
  const B = stage().getBoundingClientRect(), r = S[k].parentNode.getBoundingClientRect(), x = r.left - B.left + S[k].offsetLeft + W / 2, w = g.offsetWidth;
  g.style.left = Math.max(8, Math.min(B.width - w - 8, x - w / 2)) + 'px';
}
// Welche Karte liegt unter dem Finger? Gezählt wird der Platz in Ruhe, sonst springt es, sobald die Nachbarn rücken
function handUnter(x) { const S = [...document.querySelectorAll('#hand .cardslot')]; if (!S.length) return -1; const l = S[0].parentNode.getBoundingClientRect().left; let k = 0; S.forEach((e, i) => { if (x >= l + e.offsetLeft) k = i; }); return k; }
function bindDrag() {
  const alt = $('hand-gross'); if (alt) alt.remove();
  mittelAusrichten();
  const slot = i => document.querySelector(`#hand .cardslot[data-i="${i}"]`);
  const ruhe = d => { const e = slot(d.i); if (e) { e.classList.remove('dragging'); e.style.transform = ''; } if ($('arrow')) $('arrow').style.display = 'none'; if ($('playfield')) $('playfield').classList.remove('on'); document.querySelectorAll('.actor.enemy.aim').forEach(a => a.classList.remove('aim')); };
  const lesen = d => { d.art = 'lesen'; if (SEL !== null) { const e = slot(SEL), m = e && e.querySelector('.mk'); if (m) m.remove(); if (e) e.classList.remove('sel'); SEL = null; } handFaecher(d.i); };
  document.querySelectorAll('#hand .cardslot').forEach(el => {
    el.addEventListener('pointerdown', ev => {
      if (AUTO || !C || C.over || C.pending || FILM_WART || DRAG && DRAG.el.isConnected || document.getElementById('demo')) return;
      if (ev.target.closest('.mk-hilfe')) return;
      const hand = $('hand').getBoundingClientRect(), i = +el.dataset.i, d = DRAG = { i, el, id: ev.pointerId, t: Date.now(), x0: ev.clientX, y0: ev.clientY, oben: hand.top, art: '', gewaehlt: SEL === i, mitte: !!ev.target.closest('.mk') };
      clearTimeout(HALT_HAND);   // schon gewählte Karte halten: große Karte mit Erklärung. Sonst gleich auffächern, ein schneller Tipp kommt ohne aus
      HALT_HAND = setTimeout(() => { if (DRAG !== d || d.art || !C || !C.hand[d.i]) return; if (!d.gewaehlt) return lesen(d); DRAG = null; HALT_KLICK = Date.now(); if (d.nach) renderCombat(); karteGross(C.hand[d.i], { kampf: true }); }, d.gewaehlt ? HALTEN_MS : 140);
      try { el.setPointerCapture(ev.pointerId); } catch (e) {}
    });
    el.addEventListener('pointermove', ev => {
      const d = DRAG; if (!d || d.el !== el || d.id !== ev.pointerId || !C) return;
      const dx = ev.clientX - d.x0, dy = ev.clientY - d.y0, st = stage().getBoundingClientRect();
      if (d.art !== 'ziehen') {
        if (!d.art && Math.hypot(dx, dy) < 10) return;
        // Nach oben: über die Hand hinaus oder steil gezogen. Ein Daumen wischt im Bogen, darum zählt die Höhe allein nicht
        if (dy < -26 && (d.mitte || ev.clientY < d.oben || -dy > Math.abs(dx) * 1.5)) { handFaecher(-1); d.art = 'ziehen'; const m = slot(d.i).querySelector('.mk'); if (m) m.remove(); slot(d.i).classList.remove('sel'); SEL = null; G.flags.dragHint = true; }
        else { if (d.art !== 'lesen') lesen(d); const k = handUnter(ev.clientX); if (k >= 0 && k !== d.i) { d.i = k; d.wisch = true; d.x0 = ev.clientX; d.y0 = ev.clientY; handFaecher(k); } return; }
      } else if (ev.clientY > Math.max(d.oben + 14, d.y0 - 12)) { ruhe(d); d.mitte = false; d.x0 = ev.clientX; d.y0 = ev.clientY; d.i = Math.max(0, handUnter(ev.clientX)); return lesen(d); }
      const c = cardDef(C.hand[d.i]), e = slot(d.i); e.classList.add('dragging');
      if (needsTarget(c) && canPlay(d.i)) {
        e.style.transform = 'translateY(-1.4em)';
        const r = e.getBoundingClientRect();
        const sx = r.left + r.width / 2 - st.left, sy = r.top - st.top, ex = ev.clientX - st.left, ey = ev.clientY - st.top;
        const arrow = $('arrow'); arrow.style.display = 'block';
        arrow.querySelector('path').setAttribute('d', `M${sx},${sy} Q${sx},${Math.min(sy, ey) - 40} ${ex},${ey}`);
        const hit = enemyAt(ev.clientX, ev.clientY);
        document.querySelectorAll('.actor.enemy').forEach(a => a.classList.toggle('aim', hit !== null && +a.dataset.enemy === hit));
      } else {   // die Karte hängt am Finger, auch wenn er vorher durch die Hand gewischt ist
        const h = $('hand').getBoundingClientRect();
        e.style.transform = `translate(${ev.clientX - h.left - e.offsetLeft - e.offsetWidth / 2}px, ${ev.clientY - h.top - e.offsetTop - e.offsetHeight / 2}px)`;
        $('playfield').classList.toggle('on', canPlay(d.i) && ev.clientY - st.top < st.height * 0.62);
      }
    });
    el.addEventListener('pointerup', ev => {
      const d = DRAG; if (!d || d.el !== el || d.id !== ev.pointerId) return; DRAG = null; clearTimeout(HALT_HAND); if (!C || d.nach && (C.over || !C.hand[d.i])) { handFaecher(-1); return renderCombat(); }
      if (!d.art) { tapCard(d.i); return; }
      if (d.art === 'lesen') { handFaecher(-1); if (!d.wisch && Date.now() - d.t < 260) return tapCard(d.i); if (d.nach || d.gewaehlt) renderCombat(); return; }   // ein etwas längerer Tipp bleibt ein Tipp
      ruhe(d);
      const c = cardDef(C.hand[d.i]), st = stage().getBoundingClientRect();
      if (canPlay(d.i)) {
        if (needsTarget(c)) { const hit = enemyAt(ev.clientX, ev.clientY); if (hit !== null) { SEL = null; HOVER = null; handSpielen(d.i, hit); } }
        else if (ev.clientY - st.top < st.height * 0.62) { SEL = null; HOVER = null; handSpielen(d.i, C.target); }
      } else { renderCombat(); return toast(whyNot(d.i)); }
      renderCombat();
    });
    ['pointercancel', 'lostpointercapture'].forEach(t => el.addEventListener(t, ev => { if (!DRAG || DRAG.el !== el || DRAG.id !== ev.pointerId) return; clearTimeout(HALT_HAND); DRAG = null; renderCombat(); }));
  });
  document.querySelectorAll('.mk-hilfe').forEach(b => b.addEventListener('click', ev => { ev.stopPropagation(); if (C && C.hand[SEL]) karteGross(C.hand[SEL], { kampf: true }); }));
}
function enemyAt(x, y) {
  for (const e of document.elementsFromPoint(x, y)) { const a = e.closest && e.closest('[data-enemy]'); if (a && C.enemies[+a.dataset.enemy].hp > 0) return +a.dataset.enemy; }
  return null;
}
function whyNot(i) { const c = cardDef(C.hand[i]); if (C.hand[i].fest !== undefined) return `Eingesponnen: Triff ${C.enemies[C.hand[i].fest].name}, dann ist die Karte frei.`; if (kariAn() && !kannZahlen(c)) return c.zahlt.h ? `Dafür brauchst du ${c.zahlt.h} Hitze.` : 'Dafür hast du zu wenig LP.'; return c.unplayable ? 'Ballast – nicht spielbar.' : (C.petrified && c.type === 'Angriff' ? 'Versteinert: keine Angriffe.' : 'Zu wenig Energie.'); }
function hoverCard() {}
// Kurze Sperre: Steht ein Film an, darf kein Zug mehr dazwischenkommen, sonst fiel Kari ohne seinen Pfeil (T-72)
let FILM_WART = false, ZUGENDE_T = 0;
function tapCard(i) {
  if (!C || AUTO || FILM_WART || document.getElementById('demo')) return;   // in der Vorführung führt nur „Weiter“
  if (SEL !== i) { SEL = i; renderCombat(); G.tut = G.tut || {}; if (!G.tut.halten && !C.lern) { G.tut.halten = true; toast('Noch einmal tippen oder nach oben ziehen spielt die Karte. „?“ erklärt sie.'); } return; }
  SEL = null; HOVER = null;
  if (!canPlay(i)) { renderCombat(); toast(whyNot(i)); return; }   // erst zeichnen, sonst ersetzt die Kampfzeile den Hinweis
  handSpielen(i, C.target); renderCombat();
}
function enemyInfo(i) {
  const e = C.enemies[i]; if (!e || e.hp <= 0 || FILM_WART) return;
  C.target = i;
  if (SEL !== null && C.hand[SEL] && needsTarget(cardDef(C.hand[SEL])) && canPlay(SEL)) { const k = SEL; SEL = null; handSpielen(k, i); renderCombat(); return; }
  const next = [0, 1, 2].map(k => { const it = e.pattern[(e.pIdx + k) % e.pattern.length], vor = k ? e.pattern[(e.pIdx + k - 1) % e.pattern.length] : null, ziel = k ? vor.t === 'aim' : e.aimed;
    const w = ATTACK_INTENTS.includes(it.t) ? ' (' + attackValue(Object.assign({}, e, { aimed: ziel }), it, k ? 1 : 0) + (it.hits > 1 ? '×' + it.hits : '') + ')' : it.t === 'aim' ? ' (nächster Schuss trifft doppelt)' : '';
    return `${k === 0 ? 'Jetzt' : k === 1 ? 'Dann' : 'Danach'}: ${it.n}${w}`; });
  renderCombat();
  // Drei Zeilen statt eines Textklotzes, links oben, damit Leben, Drohung und Karten frei bleiben (A-82)
  const regeln = [typeof schwachSatz === 'function' && e.schwach && schwachSatz(e), typeof zweiSatz === 'function' && e.z2 && zweiSatz(e), e.aktSatz, e.traitText].filter(Boolean).filter((t, k, L) => L.indexOf(t) === k), alt = document.getElementById('gegner-info'); if (alt) alt.remove();
  const k = document.createElement('div'); k.id = 'gegner-info'; k.onclick = () => k.remove();
  k.innerHTML = `<b>${e.name}</b>${next.map(t => { const m = t.match(/^(\S+): ([\s\S]*)$/); return `<p><em>${m[1]}</em><span>${m[2]}</span></p>`; }).join('')}${regeln.length ? `<small>${regeln.join(' ')}</small>` : ''}`;
  stage().appendChild(k); clearTimeout(window._gInfo); window._gInfo = setTimeout(() => k.remove(), 8000);
}
function pickTarget(i) { enemyInfo(i); }
// UX-7: Der Gegnerzug wird sichtbar abgespielt: kurzes Band, jeder Gegner stößt einzeln vor,
// Treffer und Zustände folgen nacheinander, dann fliegt die neue Hand herein.
function endTurnUI() {
  if (!C || C.over || FILM_WART || Date.now() - ZUGENDE_T < 450) return; SEL = null; ZUGENDE_T = Date.now();   // zweimal schnell getippt beendete sonst gleich zwei Züge
  const actors = C.enemies.map((e, i) => e.hp > 0 && !e.skip ? i : -1).filter(i => i >= 0);
  C.zuletzt = C.enemies.map((e, i) => !!document.querySelector(`#stage .intent.atk[data-enemy="${i}"]`));   // wer schlägt wirklich zu? Die anderen stoßen nicht vor (A-83)
  ENEMYTURN = [];
  try { endTurn(); lernkampfHand(); } finally { var evs = ENEMYTURN; ENEMYTURN = null; }
  DEAL = true; renderCombat(); DEAL = false;
  playEnemyTurn(actors, evs);
}
let DEAL = false;
function playEnemyTurn(actors, evs) {
  const st = stage(); if (!st) return;
  const fxOn = typeof OPT === 'undefined' || OPT.fx;
  const step = fxOn ? 620 : 0;
  GEGNERZUG = true; setTimeout(() => { GEGNERZUG = false; }, 900 + actors.length * step);
  const b = document.createElement('div'); b.className = 'turn-band'; b.textContent = 'Gegnerzug'; st.appendChild(b); setTimeout(() => b.remove(), 900);
  // Absicht pulsiert (200 ms) → Gegner holt aus und stößt (550 ms) → Kari wird bei der Hälfte getroffen
  actors.forEach((i, k) => {
    setTimeout(() => { const it = st.querySelector(`.intent[data-enemy="${i}"]`); if (it) { it.classList.remove('puls'); void it.offsetWidth; it.classList.add('puls'); } }, 50 + k * step);
    setTimeout(() => { const a = st.querySelector(`.actor.enemy[data-enemy="${i}"]`); if (a && fxOn && C) KB.gegner(i); }, 250 + k * step);
  });
  if (fxOn) evs.forEach(ev => ev.type === 'selfdmg' && ev.v > 0 && KB.balken(-1, ev.v));
  evs.forEach((ev, k) => setTimeout(() => { if (fxOn && ev.type === 'selfdmg' && ev.v > 0) KB.balken(-1, -ev.v); FXQ.push(ev); flushFx(); }, (fxOn ? 525 : 0) + Math.min(k, actors.length) * step + k * 60));
}

function duo(k) { if (!C) return; if (!canDuo(k)) { const cp = COMPANIONS[k]; toast(C.duoDone && C.duoDone[k] ? `${cp.name} hat in diesem Kampf schon alles gegeben. Im nächsten Kampf wieder.` : `${cp.name}: ${cp.duo} – ${cp.duoText} ${cp.hint} Einmal pro Kampf.`); return; } triggerDuo(k); renderCombat(); }
function toast(t) { const old = document.querySelector('.toast'); if (old) old.remove(); const d = document.createElement('div'); d.className = 'toast'; d.textContent = t; stage().appendChild(d); }

function toggleAuto() { if (typeof testModus === 'function' && testModus()) return testSieg();   // Testphase: Auto-Kampf ist sofort vorbei
  AUTO = !AUTO; SEL = null; if (AUTO && C) C.auto = true; if (AUTO) autoTick(); else stopAuto(); renderCombat(); }
function stopAuto() { AUTO = false; clearTimeout(AUTO_T); }
function autoTick() {
  clearTimeout(AUTO_T);
  if (!AUTO || !C || C.over) return;
  AUTO_T = setTimeout(() => { if (!AUTO || !C || C.over) return; if (FILM_WART) return autoTick(); if (C.klasse) { const f = kbZug(3, 5); if (f.length) kbTu(f[0]); else if (C.pending) kbTu(kbZuege()[0]); else endTurn(); } else aiStep('klug'); renderCombat(); autoTick(); }, 420);
}

function openVorschau() {
  const cards = vorschauCards(); const drop = new Set();
  const draw = () => {
    const el = $('ov-vorschau'); if (!el) return;
    el.querySelector('.cardgrid').innerHTML = cards.map((c, i) => `<button class="pick ${drop.has(i) ? 'sel' : ''}" onclick="window._vt(${i})">${cardHTML(c, 'md')}<div class="note" style="text-align:center">${i === 0 ? 'oben · ' : ''}${drop.has(i) ? 'wird abgelegt' : 'bleibt'}</div></button>`).join('');
  };
  window._vt = i => { drop.has(i) ? drop.delete(i) : drop.add(i); draw(); };
  overlay('ov-vorschau', 'Vorschau: tippe Karten an, die auf die Ablage sollen', '<div class="cardgrid"></div>',
    [{ text: 'Fertig', red: true, action: () => { closeOverlay('ov-vorschau'); resolveVorschau([...drop]); renderCombat(); } }], true);
  draw();
}

const EXPLAIN = {
  brising: 'Brising glüht mit: Solange du glühend bist, hat dieser Gegner keinen Block und nimmt 25 % mehr Schaden, schlägt aber 20 % härter zu.',
  schwaeche: 'Schwäche: Macht 25 % weniger Schaden mit Angriffen. Sinkt jede Runde um 1.',
  frost: 'Frost: Am Ende des Zuges so viel Schaden, danach sinkt Frost um 1.',
  mut: 'Zorn: Jeder Angriff macht so viel mehr Schaden. Hält den ganzen Kampf.',
  ruhe: 'Abwehr: Jede Karte, die Block gibt, gibt so viel mehr.',
  faden: 'Verheddert: Du ziehst im nächsten Zug so viele Karten weniger.',
  speer: 'Der Speer steckt: Deine Angriffe auf diesen Gegner machen +5 Schaden, deine Block-Karten geben 5 weniger. Herausreißen zieht ihn heraus: 8 Block und +5 Schaden je Zug, den er steckte.',
  hitze: 'Hitze: Ab 4 bist du glühend, dann werden manche Funke-Karten stärker. Endet dein Zug bei 5 oder mehr, überhitzt der Funke: −5 LP (im selben Kampf jedes Mal 3 mehr) und −2 Max-LP bis zur nächsten Rast. Wärmeblase, Funke dämpfen und Funke entfesseln senken die Hitze.',
  stein: 'Starre: Viele Steinkarten machen dich starrer. Bei Starre 4 bist du im nächsten Zug versteinert: keine Angriffe, aber 6 festen Block.',
  steinblock: 'Fester Block: Verfällt nicht am Zugende. Er wird nach deinem normalen Block verbraucht.',
  block: 'Block: fängt Schaden ab, bevor er die Lebenskraft trifft. Verfällt zu Beginn des eigenen Zuges.',
  verwundbar: 'Verwundbar: Das Ziel nimmt 25 % mehr Schaden. Sinkt nach jeder seiner Aktionen um 1.'
};
function explain(k) { toast(erklaerung(k)); }
// UX-4: Schritte des Lernkampfs. ENTWURF der Sprechzeilen – der Entwickler ersetzt sie in seiner Story-Fassung.
function lernStep() {
  const any = ids => C.hand.some((c, k) => ids.includes(c.id) && canPlay(k));
  if (C.turn === 1) {
    if (C.energy === C.maxEnergy) return { ids: ['speerhieb'], say: '„Zieh den Speer auf mich, Junge. Ich halte das aus.“', how: '<b>Zieh eine Karte mit ⚔ auf ihn.</b> Oder tippe sie zweimal an. Die goldene Kugel ist deine Kraft: 3 je Zug. Die Zahl oben auf der Karte ist ihr Preis.' };
    if (!C.block && any(['schildwall'])) return { ids: ['schildwall'], say: '„Siehst du die ⚔ über mir? So hart schlage ich gleich zu. Heb den Schild.“', how: '<b>Zieh eine Karte mit ⛨ nach oben.</b> Block fängt den Schlag ab, aber nur diesen Zug. Danach ist er weg.' };
    if (C.energy > 0 && any(['speerhieb', 'schildwall'])) return { ids: ['speerhieb', 'schildwall'], say: '„Noch Kraft übrig? Nutze sie.“', how: 'Solange Zahlen in der goldenen Kugel stehen, kannst du noch Karten spielen.' };
    return { ids: [], end: true, say: '„Gut. Jetzt bin ich dran.“', how: '<b>Tippe „Zug beenden“.</b> Dann schlägt er zu, und du bekommst 5 neue Karten und wieder 3 Kraft.' };
  }
  if (einfach()) {   // S-28: nur Angriff, Block, Absicht und der Funke. Alles Weitere lernt man unterwegs (LERNWEG)
    return { ids: [], end: C.energy < 1, say: '„Nicht reden. Kämpfen.“', how: '<b>Schau zuerst, was über ihm steht.</b> Dann entscheide: zuschlagen oder decken. Verlorene Herzen bleiben nach dem Kampf verloren, bis du rastest.' };
  }
  if (C.turn === 2) {
    if (!C.speer && !C.stats.gerissen && any(['torvalds_wurf'])) return { ids: ['torvalds_wurf'], say: '„Wirf ihn. Ja, auf mich. Und dann komm nach.“', how: 'Werfen: Der Speer bleibt stecken. Jeder Angriff auf dieses Ziel macht +5 Schaden.' };
    if (C.speer && C.hand.some(c => c.id === 'herausreissen') && C.energy > 1 && any(['speerhieb'])) return { ids: ['speerhieb'], say: '„Steckt. Jetzt nachsetzen, solange es wehtut.“', how: 'Solange er steckt, trifft jeder Schlag härter. Dafür schützt dich dein Schild schlechter.' };
    if (C.speer && any(['herausreissen'])) return { ids: ['herausreissen'], say: '„Und jetzt hol ihn dir zurück.“', how: 'Herausreißen zieht den Speer mit einem großen Treffer heraus. Je länger er steckte, desto härter.' };
    return { ids: [], end: true, say: '„Zehn Jahre, und der Griff stimmt endlich.“', how: 'Tippe „Zug beenden“.' };
  }
  if (C.turn >= 3 && !C.heat && any(['urdfunke'])) return { ids: ['urdfunke'], say: '„Der Funke in deiner Brust. Lass ihn raus.“', how: 'Funke-Karten heizen dich auf (Flammen unter deiner Leiste). Ab 5 verbrennst du dich.' };
  if (C.heat) return { ids: ['waermeblase'], end: C.energy === 0, say: '„Siehst du die Flammen unter deiner Leiste? Ab fünf verbrennst du dich.“', how: 'Hitze: Endet dein Zug bei 5 oder mehr, verlierst du Max-LP. Die Wärmeblase kühlt.' };
  return { ids: [], end: C.energy === 0, say: '„Mach mich fertig, wenn du kannst.“', how: 'Du kennst jetzt alles Wichtige. Der Rest erklärt sich, sobald er auftaucht.' };
}
// Sonderregeln eines Kampfes in einer Zeile: Runden bis zum Ende, Schlitten, Schildwall halten
function regelZeile() {
  const c = C.cfg || {}, T = []; if (C.over) return '';
  const lang = c.a34 && KAMPF34[c.a34].satz;   // lange Regeln verdeckten Ylvas Kopf (Art-Director, 29.12.2026): ein Knopf, der Satz per Tipp und schon vor dem Kampf
  if (c.survive && c.survive < 50) T.push(`Noch ${Math.max(1, c.survive - C.turn + 1)} ${c.survive - C.turn ? 'Runden' : 'Runde'} durchhalten.`);
  if (C.sleds) T.push(`<span class="sl-reihe">${c.sleds.titel || 'Schlitten'}: ${C.sleds.map((h, i) => { const m = klein(c.sleds.hp[i]); return `<i class="sl-lp${h > 0 ? '' : ' weg'}"><u style="width:${Math.max(0, h) / m * 100}%"></u><em>${h > 0 ? h : '✕'}</em></i>`; }).join('')}</span>${c.niederhalten ? ' LP. Dein Block schützt sie.' : '. Was du nicht blockst, trifft sie.'}`);
  if (c.niederhalten) { const e = getTarget(), rest = C.block + C.stoneBlock - incomingDamage(); if (e && e.hp > 0) T.push(rest >= e.hp ? `Zug beenden: ${e.name} gibt auf.` : `${e.name} gibt auf bei ${e.hp} Block übrig, jetzt ${Math.max(0, rest)}.`); }
  if (c.halten && C.turn <= c.halten.rounds) T.push(`Am Zugende mindestens ${c.halten.block} Block.`);
  return (T.length ? `<div class="teach-line${lang ? ' neben' : ''}"><b>Regel</b><span>${T.join(' ')}</span></div>` : '') + (lang ? `<button class="regel-knopf" onclick="event.stopPropagation();openInfo('${c.title}','<p>'+KAMPF34['${c.a34}'].satz+'</p>','Weiter',()=>{})">Regel</button>` : '');
}
function lernLineHTML() { const s = lernStep(); return `<div class="teach-line lernt"><b>Torvald</b> ${s.say}<span>${s.how}</span></div>`; }
// Lernen im Spiel: Taucht ein Zustand zum ersten Mal in einer Gegner-Absicht oder auf einer Handkarte auf,
// erklärt ihn ein kurzer Hinweis (einmal pro Begriff, nicht blockierend).
const FIRST_SIGHT = { verwundbar: 'Verwundbar', schwaeche: 'Schwäche', frost: 'Frost', mut: 'Zorn', faden: 'Verheddert' };
function firstSightHint() {
  if (!G || G.tutOff || COACH || !C || C.over || C.lern) return;
  G.tut = G.tut || {};
  let txt = C.enemies.filter(e => e.hp > 0).map(e => intentLabel(e).txt).join(' ');
  C.hand.forEach(inst => { try { const c = cardDef(inst); txt += ' ' + (typeof c.text === 'function' ? c.text(c) : (c.text || '')); } catch (e) { } });
  for (const k in FIRST_SIGHT) {
    if (!G.tut['kw_' + k] && txt.includes(FIRST_SIGHT[k])) { G.tut['kw_' + k] = true; saveGame(); toast(erklaerung(k)); return; }
  }
  // Gefährten-Medaille beim ersten Kampf mit Gefährten
  const cp = activeCompanions()[0];
  if (cp && !G.tut.kw_medaille) { const x = COMPANIONS[cp]; G.tut.kw_medaille = true; coach('medaille', [{ sel: '.companions .medal-wrap', t: `${x.name} kämpft mit`, x: `${x.hint} Jede passende Karte füllt ihren Ring. Ist er voll, tippe sie an: <b>${x.duo}</b>. ${x.duoText}` }]); return; }
  // Gegner-Eigenart (Stern unter dem Namen)
  if (!G.tut.kw_brising && C.enemies.some(brisingGlueht)) { G.tut.kw_brising = true; saveGame(); toast(erklaerung('brising')); return; }
  if (!G.tut.kw_eigenart && C.enemies.some(e => e.hp > 0 && e.trait)) { G.tut.kw_eigenart = true; saveGame(); toast('★ unter einem Gegner ist seine Eigenart. Antippen erklärt sie.'); }
}

// Gespielte Karte: kurz groß in der Mitte, dann weg (wie in Slay the Spire)
function playGhost(inst) {
  const st = stage(); if (!st) return;
  const g = document.createElement('div'); g.className = 'playghost';
  const c = cardDef(inst);
  g.innerHTML = cardHTML(inst, 'md') + `<div class="ghostburst t-${{ Angriff: 'atk', Block: 'blk', Fertigkeit: 'skl' }[c.type] || 'skl'}"></div>`;
  st.appendChild(g);
  setTimeout(() => g.remove(), 750);
}

// Der Funke erwacht: kurzer Moment über dem Kampf. [Story] Arbeitstext, der endgültige kommt mit E-35
function funkeBild() {
  const s = stage(); if (!s) return; const d = document.createElement('div'); d.className = 'funke-moment';
  d.innerHTML = `<div class="fm-licht"></div><div class="fm-text"><p>Neunzehn Winter lang hat es nur gewärmt. Jetzt schmilzt der Schnee um deine Stiefel, und es will hinaus.</p><h2>Der Urd-Funke erwacht</h2><small>Tippen, um weiterzukämpfen</small></div>`;
  d.onclick = () => d.remove(); s.appendChild(d); if (typeof sfx === 'function') sfx('reward');
}

// Absichten dreier Gegner stoßen am kleinen Handy aneinander: erst bricht die breitere um, dann rückt sie nach oben oder unten weg (A-82). Marken nie unter „Zug beenden“.
function absichtenOrdnen() {
  const L = [...document.querySelectorAll('#stage .intent')]; if (!L.length || !L[0].getBoundingClientRect) return;
  const R = e => e.getBoundingClientRect(), stoesst = (a, b) => { const p = R(a), q = R(b); return Math.min(p.right, q.right) - Math.max(p.left, q.left) > -3 && Math.min(p.bottom, q.bottom) - Math.max(p.top, q.top) > -2; };
  for (let n = 0; n < 2; n++) L.forEach((a, i) => L.slice(i + 1).forEach(b => { if (!stoesst(a, b)) return; const w = R(a).width >= R(b).width ? a : b; if (!w.classList.contains('bricht')) { w.classList.add('bricht'); return; } const o = w === a ? b : a, d = R(o).top - R(w).bottom - 4; w.style.marginTop = (parseFloat(w.style.marginTop) || 0) + d + 'px'; }));
  const tb = document.getElementById('topbar'), o = tb ? R(tb).bottom + 2 : 0; L.forEach(a => { const d = o - R(a).top; if (d > 0) a.style.marginTop = (parseFloat(a.style.marginTop) || 0) + d + 'px'; });
  const z = document.querySelector('#stage .endturn'); if (z) document.querySelectorAll('#stage .hpbox[data-enemy] .tags').forEach(t => { const p = R(t), q = R(z); if (p.right > q.left - 3 && p.bottom > q.top - 2) t.style.marginLeft = q.left - 4 - p.right + 'px'; });
}
