// Navigation, Kopfleiste, Szenen-Anzeige, Titelbildschirm
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
let selectedMode = 'story';

function stage() { return $('stage'); }

function topbarHTML(extra) {
  const warn = v => v ? ' warn' : '';
  const c = G.caravanActive;
  return `<div id="topbar">
    <div class="stats">
      <span class="stat hp" onclick="toast('LP: deine Lebenskraft. Die zweite Zahl ist dein Maximum (Max-LP). Auszehrung und Überhitzung senken es bis zur nächsten Rast.')">LP <b>${G.hp}/${maxHpEff()}</b></span>
      ${c ? `<span class="stat sup${warn(G.supplies <= 3)}">Vorräte <b>${G.supplies}</b></span>
      <span class="stat ppl" onclick="toast('Leute: die Überlebenden deiner Karawane. Szenen sagen oft „Überlebende“ – gemeint ist dieselbe Zahl.')">Leute <b>${G.survivors}</b></span>
      <span class="stat sick${warn(G.sick >= 10)}">Kranke <b>${G.sick}</b></span>
      <span class="stat mor${warn(G.morale < 30)}">Moral <b>${G.morale}</b></span>` : G.winter ? `<span class="stat sup" onclick="toast('Vorräte: Damit kaufst du beim Händler Karten, Relikte und Essen.')">Vorräte <b>${G.supplies}</b></span>` : ''}
    </div>
    <div class="loc">${G.winter ? `Akt ${G.winter.floor >= AKT2_AB ? 'II' : 'I'} · Etappe ${G.winter.floor % AKT2_AB + 1}` : (u => u ? `Tag ${u.tag} · ${u.km} km` : `Tag ${G.day} · ${G.km} km`)(typeof unterwegsStand === 'function' ? unterwegsStand() : null)}</div>
    <div class="btns">${extra || ''}
      ${G.caravanActive ? '<button class="btn small" onclick="openMap()">Karte</button>' : ''}
      <button class="btn small" onclick="openDeck()">Deck ${G.deck.length}</button>
      <button class="btn small menubtn" id="helpbtn" onclick="openMenu()" aria-label="Menü und Hilfe">≡</button>
    </div></div>`;
}
// Alles, was man selten braucht, liegt im Menü – die Kopfleiste bleibt frei für große Daumen-Knöpfe.
function openMenu() {
  const inFight = typeof C !== 'undefined' && C && !C.over;
  const b = (text, fn) => ({ text, action: () => { closeOverlay('ov-menu'); fn(); } });
  const btns = [b('Handbuch & Begriffe', () => openHandbuch()), b('Nils\u2019 Rinde · Wer ist wer', () => openRinde()), b('Chronik der Karawane', () => openChronik())];
  if (inFight) btns.push(b('Kampfprotokoll ' + (SHOWLOG ? 'aus' : 'an'), () => { SHOWLOG = !SHOWLOG; renderCombat(); }), b(AUTO ? 'Auto-Kampf aus' : 'Auto-Kampf an', () => toggleAuto()));
  btns.push(b(SOUND_ON ? 'Ton aus' : 'Ton an', () => { toggleSound(); if (inFight) renderCombat(); else if (G) renderScene(); }));
  if (fsCan()) btns.push(b(fsOn() ? 'Vollbild verlassen' : 'Vollbild', () => toggleFs()));
  overlay('ov-menu', 'Menü', '<div class="menu-list"></div>', []);
  const list = document.querySelector('#ov-menu .menu-list');
  btns.forEach(x => { const el = document.createElement('button'); el.className = 'btn'; el.textContent = x.text; el.onclick = x.action; list.appendChild(el); });
}

function go(id) { G.scene = id; G.answer = null; saveGame(); renderScene(); }

function endReveal() {
  G.seenPlace = G.seenPlace || {}; G.seenPlace[G.scene] = true; saveGame();
  const s = stage(), r = $('reveal'); s.classList.remove('revealing');
  // Kamerafahrt sanft beenden, damit die Orte genau auf dem Bild sitzen
  const L = s.querySelector('.layer.kb-pan');
  if (L) { const t = getComputedStyle(L).transform; L.style.transform = t; L.classList.remove('kb-pan'); void L.offsetWidth; L.style.transition = 'transform .8s ease-out'; L.style.transform = 'none'; }
  if (r) { r.classList.add('out'); setTimeout(() => r.remove(), 600); }
  fitTown();
  setTimeout(() => { if (G.scene === 'skjoldvik_hub') coach('ort', TUTORIAL.ort); else if (document.querySelector('.daylight')) coach('tageslicht', TUTORIAL.tageslicht); }, 900);
}
function togglePeek() {
  const s = stage(); s.classList.toggle('peek');
  const b = $('peekbtn'); if (b) b.textContent = s.classList.contains('peek') ? 'Text zeigen' : 'Bild ansehen';
  setTimeout(fitTown, 360);
}
// Ortsbild und Pins gemeinsam so legen, dass alle Pins über dem Textfeld sichtbar sind.
// Bild und Pins teilen sich ein Rechteck im Seitenverhältnis des Bildes: Pins sitzen so genau auf ihren Objekten.
const TOWN_RATIO = 1376 / 768;
function fitTown() {
  const s = stage(), layer = s && s.querySelector('.layer'), box = s && s.querySelector('.pinbox');
  if (!layer || !box || !s.classList.contains('town-view')) return;
  const W = s.clientWidth, Hs = s.clientHeight, peek = s.classList.contains('peek');
  const panel = s.querySelector('.scene-panel'), tb = (s.querySelector('.topbar') || { offsetHeight: 0 }).offsetHeight;
  const bottom = peek || !panel ? Hs : panel.offsetTop - 6;
  box.querySelectorAll('.pin').forEach(p => { if (p.dataset.y) p.style.top = p.dataset.y; else p.dataset.y = p.style.top; });   // immer von der Ausgangslage rechnen
  const ys = [...box.querySelectorAll('.pin')].map(p => parseFloat(p.style.top)).filter(v => !isNaN(v));
  const lo = ys.length ? Math.min(...ys) : 30, hi = ys.length ? Math.max(...ys) : 60;
  // Bild mindestens so breit wie die Bühne und hoch genug bis unter das Textfeld
  let w = W, h = W / TOWN_RATIO;
  if (h < bottom) { h = bottom; w = h * TOWN_RATIO; }
  // Pins (mit Schild darüber ~ 2.4em) sollen zwischen Topbar und Textfeld liegen
  const fs = parseFloat(getComputedStyle(s).fontSize) || 14, pad = (box.querySelector('.pinfig') ? 6.2 : 2.6) * fs;   // Figuren über den Pins brauchen mehr Kopfraum
  let t = (tb + pad + bottom - 8) / 2 - ((lo + hi) / 2) * h / 100;   // Mitte der Pins in die Mitte der freien Fläche
  t = Math.min(0, Math.max(bottom - h, t));
  // Oberster Pin samt Figur nie unter der Kopfleiste: lieber das Bild etwas nach unten rücken (oben bleibt dunkler Grund)
  const need = tb + pad - lo * h / 100;
  if (t < need) t = need;
  const l = (W - w) / 2;
  [layer, box].forEach(el => Object.assign(el.style, { left: l + 'px', top: t + 'px', width: w + 'px', height: h + 'px', right: 'auto', bottom: 'auto' }));
  box.style.transform = 'none';
  // Nachmessen: ragt eine Marke (samt Figur) unter die Kopfleiste, das Bild um genau so viel tiefer setzen
  const tbBottom = (s.querySelector('#topbar') || { getBoundingClientRect: () => ({ bottom: s.getBoundingClientRect().top }) }).getBoundingClientRect().bottom + 6;
  const ober = Math.min(...[...box.querySelectorAll('.pin')].map(p => p.getBoundingClientRect().top));
  if (isFinite(ober) && ober < tbBottom) { const d = tbBottom - ober; [layer, box].forEach(el => { el.style.top = (parseFloat(el.style.top) + d) + 'px'; }); }
  // Kein Ort unter dem Textfeld: Reicht der Platz nicht, rücken die Schilder gleichmäßig nach oben zusammen
  if (!peek && panel) {
    const pins = [...box.querySelectorAll('.pin')], grenze = panel.getBoundingClientRect().top - 3, bh = box.clientHeight;
    const unten = pins.map(p => p.getBoundingClientRect().bottom), max = Math.max(...unten), min = Math.min(...unten);
    if (max > grenze && max > min) pins.forEach((p, i) => { const y = min + (unten[i] - min) * Math.max(0, grenze - min) / (max - min); p.style.top = (parseFloat(p.style.top) + (y - unten[i]) * 100 / bh) + '%'; });
  }
}
window.addEventListener('resize', () => setTimeout(fitTown, 50));
function renderScene() {
  C = null;
  const sc = (SCENES[G.scene] || SCENES.skjoldvik_hub)();
  const s = stage();
  // Antwort auf eine Nachfrage steht oben, nicht versteckt am Textende
  // Antwort kurz – mehr Hintergrund nur auf Wunsch („Mehr erfahren“)
  const ansHtml = G.answer && G.answer.html.includes('<!--mehr-->') ? (([k, t]) => `${k}<details class="more"><summary>${nachfrage(t)}</summary>${t}</details>`)(G.answer.html.split('<!--mehr-->')) : (G.answer ? G.answer.html : '');
  const ans = G.answer && G.answer.scene === G.scene ? `<div class="answer"><div class="q">${esc(G.answer.q)}</div>${ansHtml}</div>` : '';
  // Schon gelesener Text fällt weg (Entwickler, 21.12.2026): Kommt in einer Szene neuer Text dazu, zeigen wir nur den neuen.
  if (!ans && sc.html && !sc.mapScene && !sc.prolog) sc.html = nurNeuerText(G.scene, sc.html);
  const pinFigur = l => { const m = /·\s*([A-ZÄÖÜ][\wäöüß]+)\s*$/.exec(String(l || '')); const id = m && typeof SPRECHER !== 'undefined' ? SPRECHER[m[1]] : null; return id ? `<img class="pinfig" src="assets/portraits/frei/${id}.webp" alt="" onerror="this.remove()">` : ''; };
  const pins = (sc.pins || []).map((p, i) => `<button class="pin ${p.done && !p.new ? 'done' : ''} ${p.new ? 'new' : ''} ${p.cls || ''}" style="left:${p.x}%;top:${p.y}%" onclick="window._pin(${i})">${pinFigur(p.label)}${p.icon ? `<b>${p.icon}</b>` : ''}<span>${p.done && !p.new && !p.icon && !String(p.label).includes('✓') ? '✓ ' : ''}${p.label}${p.new && p.done ? '<em class="pin-neu">Neues</em>' : ''}</span><i></i></button>`).join('');
  // Ortsbilder: beim ersten Betreten erst das Bild zeigen, dann den Text. Jederzeit „Bild ansehen“.
  const town = sc.pins && !sc.mapScene;
  G.seenPlace = G.seenPlace || {};
  const reveal = town && !G.seenPlace[G.scene];
  s.classList.remove('peek');
  s.classList.toggle('revealing', !!reveal);
  if (reveal) { const sid = G.scene; setTimeout(() => { if ($('reveal') && G.scene === sid) endReveal(); }, 2400); }   // UX-25: Ortstitel endet von selbst
  s.classList.toggle('town-view', !!town);
  // UX-9/10 · Bild zuerst: ein neues Schlüsselbild ist kurz frei zu sehen, dann gleitet der Text hoch (Tippen überspringt)
  const pic = sc.img || SCENE_IMG[G.scene];
  G.seenImg = G.seenImg || {};
  const imgFirst = !reveal && !sc.prolog && !sc.mapScene && pic && IMG_OK[pic] && !G.seenImg[pic];
  if (imgFirst) { G.seenImg[pic] = true; const sid = G.scene; setTimeout(() => { if (G.scene === sid) s.classList.remove('imgfirst'); }, 1500); }
  s.classList.toggle('imgfirst', !!imgFirst);
  // Ausblend-Kante am Text nur, solange noch etwas darunter liegt
  setTimeout(() => { const t = $('scenetext'); if (!t) return; const upd = () => t.classList.toggle('at-end', t.scrollTop + t.clientHeight >= t.scrollHeight - 4); upd(); t.addEventListener('scroll', upd, { passive: true }); }, 60);
  if (imgFirst) s.addEventListener('pointerdown', function skip() { s.classList.remove('imgfirst'); s.removeEventListener('pointerdown', skip); });
  // Gleicher Hintergrund wie eben: Bildebene behalten statt neu zu laden (kein Flackern)
  const detail = sc.img || SCENE_IMG[G.scene];
  if (!sc.mapScene && !sc.prolog) { G.lastBg = detail && IMG_OK[detail] ? detail : sc.bg; if (sc.pins) G.lastStationBg = sc.bg; }
  const bgKey = sc.bgHTML ? '' : sc.bg + (detail ? '|' + detail : '');
  // Gespräch wie in Banner Saga (Entwickler, 21.12.2026): Sprecher groß im Bild, A links, B rechts, C hinten in der Mitte.
  const personen = (town || sc.mapScene || sc.prolog) ? [] : gespraechPersonen((ans || '') + sc.html);
  s.classList.toggle('gespraech', personen.length > 0);
  s.classList.toggle('etappe-rat', !!sc.etappeRat);
  // Zwischenspiele (andere Sicht als Karis) tragen einen eigenen Rahmen: Glut an den Rändern, Kopfzeile „Währenddessen“
  const zsJetzt = /^ZWISCHENSPIEL/i.test(String(sc.kicker || ''));
  if (s.classList.contains('zwischenspiel') && !zsJetzt && !sc.prolog) setTimeout(() => toast('Zurück bei Kari.'), 300);   // Neuling-Test: Rückkehr ansagen
  s.classList.toggle('zwischenspiel', zsJetzt);
  ['p1', 'p2', 'p3'].forEach((c, k) => s.classList.toggle(c, Math.min(2, personen.length) === k + 1));   // Bühne v2: höchstens zwei
  // Ausgang immer oben rechts, benannt nach dem Ort (Entwickler, 21.12.2026)
  const ausgang = (sc.choices || []).find(c => c.kind === 'back');
  // Geht es hier nicht mehr weiter (nur noch der Rückweg, Fragen erledigt), steht der Ausgang unten als Hauptknopf (Entwickler, 21.12.2026).
  const ausgangUnten = !!ausgang && !ans && (sc.choices || []).every(c => c.kind === 'back' || (c.kind === 'ask' && c.done));
  window._ausgang = () => { G.answer = null; G.fragenListe = null; ausgang.action(); };
  // Zurück aus einer Antwort: gleich zur Fragenliste, ohne den Einstieg noch einmal zu erzählen
  const nurFragen = !ans && G.fragenListe === G.scene;
  const personenHTML = personen.length ? `<div class="personen">${personen.map((p, k) => `<div class="person weg" data-who="${p.who}"><div class="bust">${figurFrei(p.id, ['links', 'rechts', 'mitte'][k])}</div></div>`).join('')}</div>` : '';
  const oldLayer = bgKey && !reveal ? s.querySelector(`.layer[data-bg="${bgKey}"]`) : null;
  s.innerHTML = `<div class="layer ${reveal ? 'kb-pan' : ''}" data-bg="${bgKey}">${sc.bgHTML || (detail ? bgDetail(sc.bg, detail) : bgFor(sc.bg))}</div><canvas id="fx"></canvas>${personenHTML}${ausgang && !ausgangUnten ? `<button class="btn ausgang" onclick="window._ausgang()">${ausgangText(sc)}</button>` : ''}${sc.prolog ? '' : topbarHTML()}${town ? `<div class="pinbox">${pins}</div>` : pins}
    ${town || (!sc.prolog && !sc.mapScene && pic && IMG_OK[pic]) ? `<button class="btn small peekbtn" id="peekbtn" onclick="togglePeek()">Bild ansehen</button>` : ''}
    ${reveal ? `<div class="place-reveal" id="reveal" onclick="endReveal()"><div class="k">${sc.kicker || ''}</div><div class="t">${sc.title.split(' — ')[0]}</div>${sc.title.includes(' — ') ? `<div class="s">${sc.title.split(' — ')[1]}</div>` : ''}<div class="tap">Tippen zum Betreten</div></div>` : ''}
    <div class="scene-panel panel ${sc.pins ? 'town' : ''} ${sc.mapScene ? 'mapscene' : ''} ${sc.prolog ? 'prolog' : ''}">
      ${sc.portrait && PORTRAITS[sc.portrait] && sc.portrait !== 'keim' ? `<div class="portrait">${portraitHTML(sc.portrait)}</div>` : ''}
      <div class="body">
        <div><div class="kicker">${sc.kicker || ''}</div><div class="h">${sc.title}</div></div>
        <div class="text" id="scenetext">${ans || (nurFragen ? '<p class="regie">Was willst du noch wissen?</p>' : sc.html)}</div>
        <div class="choices" id="choices"></div>
      </div>
    </div>`;
  if (oldLayer) { const nl = s.querySelector('.layer'); nl.replaceWith(oldLayer); }
  window._pin = i => { G.answer = null; sc.pins[i].action(); };
  const box = $('choices');
  // Gespräch und Handlungen getrennt: oben Fragen als Sprechblasen, darunter Handlungen als Karten
  const mkBtn = ch => {
    const b = document.createElement('button');
    b.className = 'btn choice' + (ch.kind === 'ask' ? ' ask' : ch.kind === 'back' ? ' back' : ' act') + (ch.red ? ' red' : '') + (ch.done ? ' done' : '');
    // „Hat Folgen“ ohne zu verraten, wann und wie (Entwickler, 21.12.2026)
    const meta = ch.meta ? String(ch.meta).split(' · ').filter(t => !/^Wegwahl auf der Karte$|Akt\s*[IV]+|wirkt|später|liest .* vor|Kreuz-Wissen/i.test(t)).join(' · ') : '';
    b.innerHTML = `<span class="ct">${ch.text}</span>${ch.echo ? '<span class="echo" title="Diese Entscheidung wird nicht vergessen">⚖ wird nicht vergessen</span>' : ''}${meta ? `<span class="meta">${lohnMarken(meta)}</span>` : ''}`;
    if (ch.meta && /Kreuz-Wissen/.test(ch.meta)) b.classList.add('wissen');
    if (ch.kind !== 'ask' && ch.kind !== 'back' && ch.echo) b.classList.add('entscheid'); // Entscheidungen sehen aus wie die anderen Karten, nur kräftiger umrandet (Entwickler, 22.12.2026)
    if (ch.cls) b.classList.add(...ch.cls.split(' ').filter(Boolean));
    if (ch.disabled) b.disabled = true;
    b.onclick = () => { if (ch.disabled) return; G.lastQ = ch.text; ch.action(); };
    // UX-13: „↻ wirkt nach“ erklärt sich beim ersten Auftauchen einmal selbst
    if (ch.echo && !G.tutOff && !(G.tut || {}).echo) { G.tut = G.tut || {}; G.tut.echo = true; saveGame(); setTimeout(() => toast('⚖ wird nicht vergessen: Diese Entscheidung hat später Folgen – manchmal erst Tage später.'), 600); }
    return b;
  };
  // Drei feste Zonen (Entscheidung des Entwicklers, 21.12.2026):
  // 1. Fragen als kleine Chips in einer Zeile · 2. Entscheidungen als große Karten mit ⚖ · 3. Fußzeile: ‹ Zurück links, Weiter rechts
  const renderChoices = () => {
    s.classList.remove('entscheidung');
    const istWissen = c => c.meta && /Kreuz-Wissen/.test(c.meta);
    const asks = sc.choices.filter(c => c.kind === 'ask' || (c.kind !== 'back' && istWissen(c)));   // Kreuz-Wissen wird wie eine Frage behandelt
    const backs = [];   // der Rückweg steht oben rechts
    if (ausgangUnten) {
      const f = document.createElement('div'); f.className = 'zone z-fuss';
      f.insertAdjacentHTML('beforeend', '<span class="z-luecke"></span>');
      const b = document.createElement('button'); b.className = 'btn choice red weiter ausgang-unten'; b.textContent = ausgangText(sc);
      b.onclick = () => window._ausgang(); f.appendChild(b); box.appendChild(f);
      return;
    }
    // Nach einer Antwort: nur „Ich habe noch andere Fragen“ zurück zur Fragenliste
    if (ans && asks.length) {
      const f = document.createElement('div'); f.className = 'zone z-fuss';
      f.insertAdjacentHTML('beforeend', '<span class="z-luecke"></span>');
      const b = document.createElement('button'); b.className = 'btn choice red weiter'; b.textContent = '„Ich habe noch andere Fragen.“';
      b.onclick = () => { G.answer = null; G.fragenListe = G.scene; renderScene(); }; f.appendChild(b); box.appendChild(f);
      return;
    }
    const acts = sc.choices.filter(c => c.kind !== 'ask' && c.kind !== 'back' && !istWissen(c));
    // Eine einzelne Handlung neben Fragen steht als hervorgehobene Option in derselben Reihe, nicht allein am Rand (Entwickler, 22.12.2026)
    const inReihe = asks.length && acts.length === 1 && !acts[0].red;
    const weiter = acts.length === 1 && !inReihe ? acts : [], entscheid = acts.length === 1 ? [] : acts;
    // Nicht alles auf einmal: erst die Fragen, dann auf eigenem Bildschirm die Entscheidung
    if (asks.length && entscheid.length && !box.dataset.entscheiden) {
      const g = document.createElement('div'); g.className = 'zone z-fragen';
      asks.forEach(c => { const b = mkBtn(c); b.classList.add('chip'); g.appendChild(b); }); box.appendChild(g);
      const f = document.createElement('div'); f.className = 'zone z-fuss';
      backs.forEach(c => { const b = mkBtn(Object.assign({}, c, { text: rueckwegText(c, personen.length > 0) })); b.classList.add('zurueck'); f.appendChild(b); });
      f.insertAdjacentHTML('beforeend', '<span class="z-luecke"></span>');
      const e = document.createElement('button'); e.className = 'btn choice red weiter'; e.innerHTML = `Entscheiden › <span class="meta">${entscheid.length} Wege</span>`;
      e.onclick = () => { box.dataset.entscheiden = '1'; box.innerHTML = ''; renderChoices(); }; f.appendChild(e); box.appendChild(f);
      return;
    }
    if (box.dataset.entscheiden) {
      const f = document.createElement('div'); f.className = 'zone z-fuss';
      const z = document.createElement('button'); z.className = 'btn choice zurueck'; z.textContent = 'Fragen';
      z.onclick = () => { delete box.dataset.entscheiden; box.innerHTML = ''; renderChoices(); };
      const g = document.createElement('div'); g.className = 'zone z-entscheid';
      entscheid.forEach(c => { const b = mkBtn(c); b.classList.add('wahl'); g.appendChild(b); }); box.appendChild(g);
      f.appendChild(z); box.appendChild(f); s.classList.add('entscheidung');
      return;
    }
    if (asks.length) {
      const g = document.createElement('div'); g.className = 'zone z-fragen';
      asks.forEach(c => { const b = mkBtn(c); b.classList.add('chip'); g.appendChild(b); });
      if (inReihe) { const b = mkBtn(acts[0]); b.classList.add('chip', 'wichtig'); g.appendChild(b); }
      box.appendChild(g);
    }
    if (entscheid.length) {
      const g = document.createElement('div'); g.className = 'zone z-entscheid';
      entscheid.forEach(c => { const b = mkBtn(c); b.classList.add('wahl'); g.appendChild(b); }); box.appendChild(g);
      s.classList.add('entscheidung');
    }
    if (backs.length || weiter.length) {
      const g = document.createElement('div'); g.className = 'zone z-fuss';
      backs.forEach(c => { const b = mkBtn(Object.assign({}, c, { text: rueckwegText(c, personen.length > 0) })); b.classList.add('zurueck'); g.appendChild(b); });
      const sp = document.createElement('span'); sp.className = 'z-luecke'; g.appendChild(sp);
      weiter.forEach(c => { const b = mkBtn(c); b.classList.add('weiter'); if (c.red !== false) b.classList.add('red'); g.appendChild(b); }); box.appendChild(g);   // red: false = Weiter noch nicht dran (Skjoldvik vor dem Übungskampf)
    }
  };
  annotateTerms($('scenetext'));
  if (personen.length) setTimeout(markiereSprecher, 0);
  paginateScene(sc, renderChoices);
  const t = $('scenetext'); if (t) t.scrollTop = 0;
  startFx();
  if (town) { const tx = $('scenetext'); if (tx) tx.onclick = e => { if (e.target.closest('a,button,abbr,.term')) return; tx.classList.toggle('open'); fitTown(); };
    fitTown(); requestAnimationFrame(fitTown); }
  sceneTutorial(sc, town, reveal);
}
// Tutorial-Hinweise passend zur Szene (jeder nur einmal)
function sceneTutorial(sc, town, reveal) {
  if (COACH) { coachRestore(); if (COACH) return; }
  if (reveal) return;
  if (town && G.scene === 'skjoldvik_hub') return G.visited.torvald_train ? coach('rot', TUTORIAL.rot) : coach('ort', TUTORIAL.ort);
  // UX-20: Karawanen-Werte erklären sich einzeln, wenn sie zum ersten Mal wichtig werden
  if (G.caravanActive && !G.tutOff && (G.tut || {}).karawane) {
    const once = (k, cond, txt) => { if (cond && !G.tut[k]) { G.tut[k] = true; saveGame(); setTimeout(() => toast(txt), 700); return true; } };
    once('kw_kranke', G.sick > 0, 'Kranke: Menschen mit Kälte-Sucht. Sie entstehen nachts in der Kälte. Rasten senkt sie.')
      || once('kw_moral', G.morale !== 60, 'Moral: die Hoffnung der Leute. Unter 30 laufen Menschen davon. Totenwachen, Geschichten und gute Taten heben sie.')
      || once('kw_heilen', G.hp < maxHpEff() * 0.6, 'So heilst du: Rast an Rast-Orten, Salbe beim Händler, warme Quellen unterwegs.');
  }
  if (G.caravanActive) coach('karawane', TUTORIAL.karawane);
  if (G.scene === 'weg' && G.route && G.route.schritt !== 'lager' && !G.route.reise) coach('weg', TUTORIAL.weg);   // erst, wenn die Karte zu sehen ist (Neuling-Test 22.12.2026)
  if (sc.title === 'Die Wärmeblase') coach('nacht', TUTORIAL.nacht);
  if (town && document.querySelector('.daylight')) coach('tageslicht', TUTORIAL.tageslicht);
}

// ---------- Titel ----------
function fsCan() { const d = document.documentElement; return !!(document.fullscreenEnabled || document.webkitFullscreenEnabled) && !!(d.requestFullscreen || d.webkitRequestFullscreen); }
function fsOn() { return !!(document.fullscreenElement || document.webkitFullscreenElement); }
// PC-Ansicht (#pc): Knopf zurück in den Handy-Simulator, in der Leiste und auf dem Titel.
// Merkt sich pro Szene, welche Absätze schon zu sehen waren (kurze Prüfsummen im Spielstand).
const _zuletzt = {};   // gleiche Szene, gleicher Text neu gezeichnet: dieselbe Ansicht wie vorher
function nurNeuerText(key, html) {
  if (!_zuletzt[key]) Object.keys(_zuletzt).forEach(k => delete _zuletzt[k]);   // neue Szene: alte Ansichten vergessen
  if (_zuletzt[key] && _zuletzt[key][0] === html) return _zuletzt[key][1];
  const r = nurNeuerText2(key, html); _zuletzt[key] = [html, r]; return r;
}
function nurNeuerText2(key, html) {
  try {
    const d = document.createElement('div'); d.innerHTML = html;
    const bl = [...d.children];
    const h = el => { let x = 0; const t = el.textContent.replace(/\s+/g, ' ').trim(); for (let i = 0; i < t.length; i++) x = (x * 31 + t.charCodeAt(i)) | 0; return (x >>> 0).toString(36); };
    const alt = (G.gelesen || {})[key] || [];
    const neu = bl.filter(el => !alt.includes(h(el)));
    merkeGelesen(key, bl, h);
    if (bl.length < 2 || !neu.length || neu.length === bl.length) return html;
    return neu.map(el => el.outerHTML).join('');
  } catch (e) { return html; }
}
function merkeGelesen(key, bl, h) {
  if (!h || !bl.length) return;
  G.gelesen = G.gelesen || {}; const a = G.gelesen[key] || (G.gelesen[key] = []);
  bl.forEach(el => { const x = h(el); if (!a.includes(x)) a.push(x); });
  if (a.length > 40) a.splice(0, a.length - 40);
}
function fsButton() { return fsCan() ? `<button class="btn small" onclick="toggleFs()">${fsOn() ? 'Fenster' : 'Vollbild'}</button>` : ''; }
function toggleFs() {
  const d = document.documentElement;
  if (fsOn()) (document.exitFullscreen || document.webkitExitFullscreen).call(document);
  else { const p = (d.requestFullscreen || d.webkitRequestFullscreen).call(d); if (p && p.then) p.then(() => { try { screen.orientation.lock('landscape').catch(() => {}); } catch (e) {} }).catch(() => {}); }
}
function showTitle() {
  C = null; G = null;
  const s = stage();
  const save = loadSave();
  s.innerHTML = `<div class="layer title-bg">${bgFor('skjoldvik')}</div><div class="title-vignette"></div><canvas id="fx"></canvas>
    ${fsCan() ? `<button class="btn small fsbtn" onclick="toggleFs()">${fsOn() ? 'Fenster' : 'Vollbild'}</button>` : ''}
    <div class="title-box">
      <div class="title-rune">ᚢ ᚱ ᛞ</div>
      <h1>URDGRUND</h1>
      <div class="title-sub">AKT I · FLUCHT AUS DER ASCHE</div>
      <p class="title-tag">Vierzig Winter nach dem Fall der Götter. Ein Keim, ein Herz, hundertzwanzig Menschen – und tausend Kilometer Eis.</p>
      <div class="choices title-main">
        ${save ? '<button class="btn red big" onclick="continueGame()">Fortsetzen</button><button class="btn" onclick="startNew()">Neues Spiel</button>' : '<button class="btn red big" onclick="startNew()">Neues Spiel</button>'}
      </div>
      <details class="title-more"><summary>Weitere Wege ›</summary>
        <div class="choices">
          <button class="btn" onclick="openAkt2Start()">Akt II direkt</button>
          ${loadWinter() ? '<button class="btn" onclick="continueWinter()">Winterlauf fortsetzen</button>' : '<button class="btn" onclick="openWinterMenu()">Winterlauf</button>'}
          <button class="btn" onclick="openCardChronik()">Kartenchronik</button>
        </div>
        <p class="note">Winterlauf: jedes Mal ein neuer Weg durch denselben Winter, ohne deine Geschichte zu berühren.</p>
      </details>
      <div class="title-ver">Version 1.1 · Akt I und II, Auftakt von Akt III</div>
    </div>`;
  startFx();
}
function startNew() { G = newGame('story'); playProlog(); }
function continueWinter() { G = loadWinter(); if (!G) return openWinterMenu(); renderScene(); }
function continueGame() { G = loadSave(); if (!G) return startNew(); if (G.scene === 'prolog') return playProlog(); renderScene(); }

// ---------- Kampf starten (Brücke zwischen Story und Kampf) ----------
let FIGHT = null; // aktuelle Kampf-Konfiguration inkl. Rückrufen
function startFight(cfg) {
  // Vor dem Kampf: Wer steht an Karis Seite? (nur wenn es etwas zu wählen gibt, nie im Lernkampf und am Schrein)
  const da = Object.keys(COMPANIONS).filter(k => G.companions.includes(k));
  if (da.length > 1 && !cfg.scripted && !cfg.isTraining && !cfg.lern && !testModus()) return heldWahl(cfg, da);
  kampfBeginnen(cfg);
}
function heldWahl(cfg, da) {
  overlay('ov-held', 'Wer geht an deiner Seite?', `<div class="heldwahl">${da.map(k => { const t = HELDEN_TATEN[k];
    return `<button class="pick held-karte ${G.held === k ? 'zuletzt' : ''}" onclick="window._held('${k}')">
      <img src="assets/portraits/${COMPANIONS[k].portrait}.jpg" alt=""><b>${COMPANIONS[k].name}</b><i>${t.art}</i><span class="tat">${t.name}</span><span>${t.text}</span></button>`; }).join('')}</div>
    <p class="note">Die Tat kostet 1 Energie und geht einmal pro Zug.</p>`, [], true);
  window._held = k => { G.held = k; closeOverlay('ov-held'); saveGame(); kampfBeginnen(cfg); };
}
function kampfBeginnen(cfg) {
  if (G && G.flags) G.flags.kampfNr = (G.flags.kampfNr || 0) + 1;   // Hinweise nur in den ersten Kämpfen
  FIGHT = cfg; G.log.fights += cfg.isTraining ? 0 : 1;
  combatStart({ title: cfg.title, enemies: cfg.enemies, isTraining: cfg.isTraining, isElite: cfg.isElite, isBoss: cfg.isBoss, hpBonus: cfg.hpBonus, dmgBonus: cfg.dmgBonus, akt2: cfg.akt2, hpEach: cfg.hpEach, scripted: cfg.scripted, gedaempft: cfg.gedaempft });
  C.hpStart = G.hp;
  if (cfg.lern && !G.tutOff) lernkampfSetup();
  renderCombat();
  if (testModus()) setTimeout(testSieg, 0);
}
// Testmodus nur für die Entwicklung: „#test“ an die Adresse hängen, dann werden Kämpfe sofort gewonnen. Kein Knopf, wird nicht gespeichert.
function testModus() { try { return location.hash === '#test'; } catch (e) { return false; } }
function testSieg() { if (typeof C === 'undefined' || !C || C.over) return; C.enemies.forEach(e => { e.hp = 0; }); checkWin(); renderCombat(); }
// UX-4: Geführter Lernkampf gegen Torvald. Feste Ziehreihenfolge, je Zug eine neue Sache:
// Zug 1 Angriff und Block, Zug 2 Speer, Zug 3 Hitze. Hinweise als Torvalds Sprechzeilen, ohne Fenster.
function lernkampfSetup() {
  const all = C.hand.concat(C.draw), take = id => { const k = all.findIndex(c => c.id === id); return k < 0 ? null : all.splice(k, 1)[0]; };
  C.hand = ['speerhieb', 'speerhieb', 'speerhieb', 'schildwall', 'schildwall'].map(take).filter(Boolean);
  C.draw = all;
  C.lern = true; G.tut = G.tut || {}; G.tut.kampf = G.tut.speer = G.tut.hitze = G.tut.stapel = true; saveGame();
}
// Zu Beginn von Zug 2 und 3 bekommt der Lernkampf eine feste Hand (UX-14): je Zug genau eine neue Sache.
const LERN_HAND = { 2: ['torvalds_wurf', 'herausreissen', 'speerhieb', 'schildwall', 'speerhieb'], 3: ['urdfunke', 'waermeblase', 'speerhieb', 'schildwall', 'schildwall'] };
function lernkampfHand() {
  if (!C || !C.lern || C.over || !LERN_HAND[C.turn]) return;
  const pool = C.hand.concat(C.draw, C.discard); C.hand = []; C.draw = []; C.discard = [];
  LERN_HAND[C.turn].forEach(id => { const k = pool.findIndex(c => c.id === id); if (k >= 0) C.hand.push(pool.splice(k, 1)[0]); });
  C.discard = pool;
}
function afterCombat() {
  const cfg = FIGHT;
  if (typeof logbuchKampf === 'function') logbuchKampf(cfg);
  if (C.won) {
    G.log.hpLost += Math.max(0, (C.hpStart || G.hp) - G.hp); G.log.overheats += C.stats.overheats;
    C = null;
    if (!cfg.isTraining) (G.relics || []).forEach(id => RELICS[id] && RELICS[id].win && RELICS[id].win());
    if (G.relics.includes('andvaranaut') && !cfg.isTraining) G.supplies = Math.max(0, G.supplies - 1);
    saveGame();
    const rew = cfg.rewards || 'normal';
    if (rew === 'none') return cfg.onWin();
    return openReward(['elite', 'boss'].includes(rew) ? rew : false, () => cfg.onWin());
  }
  // Niederlage
  if (cfg.isTraining) { C = null; return (cfg.onLose || cfg.onWin)(); }
  if (G.winter) { G.log.defeats++; C = null; G.winter.lost = true; saveGame(); return go('winter_ende'); }
  G.log.defeats++;
  // Ein Satz, warum (Neuling-Test 21.12.2026): Duo ungenutzt oder schon wund in den Kampf gegangen
  const grund = (() => {
    const bereit = Object.keys(C.res || {}).filter(k => canDuo(k)).map(k => COMPANIONS[k].name);
    if (bereit.length) return `${bereit[0]} war bereit und wurde nicht gerufen. Tippe auf das leuchtende Bild, wenn ein Gefährte bereit ist.`;
    if (C.hpStart && C.hpStart < maxHpEff() * 0.5) return `Du bist mit nur ${C.hpStart} LP in den Kampf gegangen. Eine Rast oder Salbe vorher hilft.`;
    return 'Achte auf die Absicht über dem Gegner: Bei einem großen Angriff lieber Block spielen.';
  })();
  // Gnade bei wiederholter Niederlage: volle Rast-LP nicht, aber Gegner jedes Mal 10 % schwächer (bis −30 %)
  cfg.retries = (cfg.retries || 0) + 1;
  cfg.hpBonus = (cfg.hpBonusBase || (cfg.hpBonusBase = cfg.hpBonus || 1)) * Math.max(0.7, 1 - 0.1 * cfg.retries);
  G.hp = Math.max(G.hp, Math.round(maxHpEff() * (cfg.retries >= 2 ? 0.8 : 0.6)));
  if (G.caravanActive) loseSurvivors(Math.min(G.mode === 'story' ? 5 : 8, Math.max(0, G.survivors - 5)), `Niederlage im Kampf: ${cfg.title}`);
  changeMorale(-10);
  C = null; saveGame();
  if (G.survivors <= 0) return go('verblassen');
  openInfo('Niedergeschlagen', `<p class="hinweis">${grund}</p><p>Deine Gefährten ziehen dich aus dem Kampf. Die Karawane zahlt dafür. Auch die Gegner sind angeschlagen (−${Math.round((1 - Math.max(0.7, 1 - 0.1 * cfg.retries)) * 100)} % Lebenskraft).</p><p>${EFF(`LP auf ${G.hp}`)}${G.caravanActive ? EFF(`−${G.mode === 'story' ? 5 : 8} Überlebende`) : ''}${EFF('Moral −10')}</p>`,
    'Erneut versuchen', () => startFight(cfg));
}

// ---------- Schnee ----------
let fxRaf = null;
const flakes = Array.from({ length: 55 }, () => ({ x: Math.random(), y: Math.random(), r: 1 + Math.random() * 1.8, vy: .0008 + Math.random() * .0014, vx: -.0004 - Math.random() * .0007, a: .3 + Math.random() * .45 }));
function startFx() {
  const cv = $('fx'); if (!cv) return;
  cv.width = cv.parentElement.clientWidth; cv.height = cv.parentElement.clientHeight;
  if (fxRaf) return;
  const reduce = (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) || (typeof OPT !== 'undefined' && !OPT.fx);
  const loop = () => {
    const c = $('fx');
    if (c && c.width) {
      const ctx = c.getContext('2d'); ctx.clearRect(0, 0, c.width, c.height);
      flakes.forEach(f => { if (!reduce) { f.x += f.vx; f.y += f.vy; } if (f.y > .97) { f.y = 0; f.x = Math.random(); } if (f.x < 0) f.x = 1;
        ctx.fillStyle = `rgba(240,246,252,${f.a})`; ctx.beginPath(); ctx.arc(f.x * c.width, f.y * c.height, f.r, 0, 6.29); ctx.fill(); });
    }
    fxRaf = requestAnimationFrame(loop);
  };
  loop();
}

// Akt II: aus dem Spielstand am Ende von Akt I weiter, oder direkt mit typischen Entscheidungen
function openAkt2Start() {
  const sv = loadSave();
  const amEnde = sv && (sv.scene === 'akt1_ende' || (sv.flags && sv.flags.akt2));
  openInfo2('Akt II – Der Bruch des Fadens', amEnde
    ? `<p>Dein Spielstand ist ${sv.flags && sv.flags.akt2 ? 'schon in Akt II' : 'am Ende von Akt I'}. Akt II übernimmt alle deine Entscheidungen.</p>`
    : `<p>Akt II übernimmt die Entscheidungen aus Akt I. Ohne Spielstand beginnt er mit einer typischen Reise: Bror, Odd und Runa halten zu dir, Ylva hat nicht geschossen, Soren hat gestanden.</p>`,
    amEnde ? 'Weiter mit meinem Spielstand' : 'Akt II direkt beginnen', () => { if (amEnde) { G = sv; if (G.scene === 'akt1_ende') go('a2_titel'); else renderScene(); } else startAkt2Direkt(selectedMode); }, 'Zurück');
}

// ---------- Gespräche ----------
// Sprecher aus den Zitaten der Szene: höchstens drei, in der Reihenfolge ihres ersten Satzes.
function gespraechPersonen(html) {
  const out = [], seen = new Set();
  for (const m of html.matchAll(/<span class="who">([^<]+)<\/span>/g)) {
    const who = m[1].trim(), id = typeof SPRECHER !== 'undefined' ? SPRECHER[who] : null;
    if (!id || seen.has(who) || who === 'Kari' || id === 'kaelen') continue;   // Bühne v2: Kari steht nie im Bild, der Spieler ist Kari
    seen.add(who); out.push({ who, id });
    if (out.length === 3) break;
  }
  return out;
}
// Gesprächsbühne v2 (Art-Director, 22.12.2026): Bühne je Seite, höchstens zwei Figuren, Kari nie.
// Die Reihenfolge der Auftritte bis zur aktuellen Seite wird nachgespielt: Neue Figur → freier Platz, sonst verdrängt sie
// die, die am längsten nicht gesprochen hat. Wer steht, wechselt nie die Seite. Wer spricht, ist hell, wer zuhört, dunkler.
function markiereSprecher() {
  const t = $('scenetext'), st = stage(); if (!t || !st) return;
  const els = [...document.querySelectorAll('.personen .person')]; if (!els.length) return;
  const cast = els.map(p => p.dataset.who);
  const bl = [...t.querySelectorAll('.quote, .regie, p')].filter(b => !b.parentElement.closest('.quote'));
  let last = -1; bl.forEach((b, i) => { if (b.offsetParent !== null) last = i; });
  const seq = [];
  bl.slice(0, last + 1).forEach(b => {
    let who = null;
    if (b.matches('.quote')) { const w = b.querySelector('.who'); who = w ? w.textContent.trim().split(/[ ,·]/)[0] : null; }
    else { const anf = b.textContent.slice(0, 40); let best = 99;   // wer zuerst genannt wird, handelt
      cast.forEach(n => { const m = new RegExp('(^|[^\\wäöüß])' + n + '($|[^\\wäöüß])').exec(anf); if (m && m.index < best) { best = m.index; who = n; } }); }
    seq.push(who && cast.includes(who) ? who : null);
  });
  const B = { links: null, rechts: null }, zeit = {};
  seq.forEach((who, i) => { if (!who) return; zeit[who] = i;
    if (B.links !== who && B.rechts !== who) { const s = !B.links ? 'links' : !B.rechts ? 'rechts' : ((zeit[B.links] || 0) <= (zeit[B.rechts] || 0) ? 'links' : 'rechts'); B[s] = who; } });
  const jetzt = seq.length ? seq[seq.length - 1] : null;
  els.forEach(p => { const w = p.dataset.who, seite = B.links === w ? 'links' : B.rechts === w ? 'rechts' : null;
    const neu = seite && !p.classList.contains(seite);
    p.classList.remove('links', 'rechts', 'mitte', 'weg', 'kommt'); p.classList.add(seite || 'weg');
    if (neu) p.classList.add('kommt'); p.classList.toggle('aktiv', !!seite && w === jetzt); });
  st.classList.toggle('buehne-leer', !B.links && !B.rechts);
}

// Statt „Mehr erfahren“ fragt Kari nach, wie man im Gespräch nachfragt (Entwickler, 21.12.2026).
const NACHFRAGEN = ['Weiter zuhören ›'];  // schlicht statt „Und dann?“ (Entwickler, 22.12.2026)
function nachfrage(text) { let h = 0; for (const ch of String(text || '')) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return NACHFRAGEN[h % NACHFRAGEN.length]; }
// Der Rückweg heißt, was er ist: im Gespräch verabschiedet man sich, an einem Ort sieht man sich weiter um.
function rueckwegText(ch, imGespraech) { return ch.text && ch.text !== 'Noch etwas anderes …' ? ch.text : (imGespraech ? 'Sich verabschieden' : 'Weiter umsehen'); }
// Ausgang nach dem Ort: im Lager „Zurück ins Lager“, sonst „Zurück nach <Ort>“
function ausgangText(sc) {
  const k = String(sc.kicker || ''), ort = (k.split('·').map(x => x.trim()).find(x => x && !/^(AKT|TAG|ZWISCHENSPIEL)\b/i.test(x)) || '');
  if (/LAGER|NACHT|MORGEN|FEUER/i.test(k)) return '‹ Zurück ins Lager';
  if (!ort) return '‹ Zurück';
  const schoen = ort === ort.toUpperCase() ? ort.charAt(0) + ort.slice(1).toLowerCase() : ort;
  return '‹ Zurück nach ' + schoen.replace(/-(\w)/g, (m, c) => '-' + c.toUpperCase());
}

// Belohnungen und Preise als Marken: Moral, Vorräte, Überlebende … Relikte und Karten lassen sich antippen.
function lohnMarken(meta) {
  return String(meta).split(' · ').map(t => {
    const rel = /Relikt\s+„([^“]+)“/.exec(t), kar = /Karte\s+„([^“]+)“/.exec(t);
    if (rel) return `<span class="lohn l-relikt" role="button" tabindex="0" data-relikt="${rel[1]}" onclick="lohnInfo(event,this)">◆ ${rel[1]}</span>`;
    if (kar) return `<span class="lohn l-karte" role="button" tabindex="0" data-karte="${kar[1]}" onclick="lohnInfo(event,this)">▭ ${kar[1]}</span>`;
    const neg = /[−-]\s*\d/.test(t) && !/\+/.test(t);
    if (t.length > 30) return `<span class="lohn-text">${t}</span>`;   // lange Beschreibungen bleiben Fließtext
    return `<span class="lohn ${neg ? 'l-minus' : /\+/.test(t) ? 'l-plus' : ''}">${t}</span>`;
  }).join('');
}
function lohnInfo(ev, el) {
  ev.stopPropagation(); ev.preventDefault();
  if (el.dataset.relikt) {
    const r = Object.values(RELICS).find(x => x.name === el.dataset.relikt);
    return openInfo(el.dataset.relikt, `<p>${r ? r.text : 'Ein Relikt.'}</p>`, 'Zurück', () => {});
  }
  const id = Object.keys(CARDS).find(k => CARDS[k].name === el.dataset.karte);
  openInfo(el.dataset.karte, id ? `<div style="display:flex;justify-content:center">${cardHTML({ id, up: false }, 'lg')}</div>` : '<p>Eine Karte.</p>', 'Zurück', () => {});
}

// Nachfrage öffnet eine neue Seite: der alte Text verschwindet, nur das Neue steht da (Entwickler, 22.12.2026)
document.addEventListener('toggle', e => {
  const d = e.target;
  if (!d.matches || !d.matches('details.more') || !d.open) return;
  const box = d.closest('#scenetext') || d.parentElement;
  const neu = [...d.childNodes].filter(n => n.nodeName !== 'SUMMARY');
  box.innerHTML = ''; neu.forEach(n => box.appendChild(n)); box.scrollTop = 0;
  box.classList.remove('neue-seite'); void box.offsetWidth; box.classList.add('neue-seite');
}, true);
