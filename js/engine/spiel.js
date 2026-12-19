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
      <span class="stat hp">LP <b>${G.hp}/${maxHpEff()}</b></span>
      ${c ? `<span class="stat sup${warn(G.supplies <= 3)}">Vorräte <b>${G.supplies}</b></span>
      <span class="stat ppl">Leute <b>${G.survivors}</b></span>
      <span class="stat sick${warn(G.sick >= 10)}">Kranke <b>${G.sick}</b></span>
      <span class="stat mor${warn(G.morale < 30)}">Moral <b>${G.morale}</b></span>` : ''}
    </div>
    <div class="loc">Tag ${G.day} · ${G.km} km</div>
    <div class="btns">${soundButton()}${fsButton()}${extra || ''}
      ${G.caravanActive ? '<button class="btn small" onclick="openMap()">Karte</button>' : ''}
      <button class="btn small" onclick="openDeck()">Deck ${G.deck.length}</button>
      <button class="btn small" onclick="openChronik()">Chronik</button>
      <button class="btn small helpbtn" id="helpbtn" onclick="openHandbuch()" aria-label="Hilfe">?</button>
    </div></div>`;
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
  const ys = [...box.querySelectorAll('.pin')].map(p => parseFloat(p.style.top)).filter(v => !isNaN(v));
  const lo = ys.length ? Math.min(...ys) : 30, hi = ys.length ? Math.max(...ys) : 60;
  // Bild mindestens so breit wie die Bühne und hoch genug bis unter das Textfeld
  let w = W, h = W / TOWN_RATIO;
  if (h < bottom) { h = bottom; w = h * TOWN_RATIO; }
  // Pins (mit Schild darüber ~ 2.4em) sollen zwischen Topbar und Textfeld liegen
  const fs = parseFloat(getComputedStyle(s).fontSize) || 14, pad = 2.6 * fs;
  let t = (tb + pad + bottom - 8) / 2 - ((lo + hi) / 2) * h / 100;   // Mitte der Pins in die Mitte der freien Fläche
  t = Math.min(0, Math.max(bottom - h, t));
  const l = (W - w) / 2;
  [layer, box].forEach(el => Object.assign(el.style, { left: l + 'px', top: t + 'px', width: w + 'px', height: h + 'px', right: 'auto', bottom: 'auto' }));
  box.style.transform = 'none';
}
window.addEventListener('resize', () => setTimeout(fitTown, 50));
function renderScene() {
  C = null;
  const sc = (SCENES[G.scene] || SCENES.skjoldvik_hub)();
  const s = stage();
  // Antwort auf eine Nachfrage steht oben, nicht versteckt am Textende
  // Antwort kurz – mehr Hintergrund nur auf Wunsch („Mehr erfahren“)
  const ansHtml = G.answer && G.answer.html.includes('<!--mehr-->') ? (([k, t]) => `${k}<details class="more"><summary>Mehr erfahren</summary>${t}</details>`)(G.answer.html.split('<!--mehr-->')) : (G.answer ? G.answer.html : '');
  const ans = G.answer && G.answer.scene === G.scene ? `<div class="answer"><div class="q">${esc(G.answer.q)}</div>${ansHtml}</div>` : '';
  const pins = (sc.pins || []).map((p, i) => `<button class="pin ${p.done ? 'done' : ''} ${p.new ? 'new' : ''} ${p.cls || ''}" style="left:${p.x}%;top:${p.y}%" onclick="window._pin(${i})">${p.icon ? `<b>${p.icon}</b>` : ''}<span>${p.done && !p.icon ? '✓ ' : ''}${p.label}</span><i></i></button>`).join('');
  // Ortsbilder: beim ersten Betreten erst das Bild zeigen, dann den Text. Jederzeit „Bild ansehen“.
  const town = sc.pins && !sc.mapScene;
  G.seenPlace = G.seenPlace || {};
  const reveal = town && !G.seenPlace[G.scene];
  s.classList.remove('peek');
  s.classList.toggle('revealing', !!reveal);
  s.classList.toggle('town-view', !!town);
  // Gleicher Hintergrund wie eben: Bildebene behalten statt neu zu laden (kein Flackern)
  const detail = sc.img || SCENE_IMG[G.scene];
  if (!sc.mapScene && !sc.prolog) { G.lastBg = detail && IMG_OK[detail] ? detail : sc.bg; if (sc.pins) G.lastStationBg = sc.bg; }
  const bgKey = sc.bgHTML ? '' : sc.bg + (detail ? '|' + detail : '');
  const oldLayer = bgKey && !reveal ? s.querySelector(`.layer[data-bg="${bgKey}"]`) : null;
  s.innerHTML = `<div class="layer ${reveal ? 'kb-pan' : ''}" data-bg="${bgKey}">${sc.bgHTML || (detail ? bgDetail(sc.bg, detail) : bgFor(sc.bg))}</div><canvas id="fx"></canvas>${sc.prolog ? '' : topbarHTML()}${town ? `<div class="pinbox">${pins}</div>` : pins}
    ${town ? `<button class="btn small peekbtn" id="peekbtn" onclick="togglePeek()">Bild ansehen</button>` : ''}
    ${reveal ? `<div class="place-reveal" id="reveal" onclick="endReveal()"><div class="k">${sc.kicker || ''}</div><div class="t">${sc.title.split(' — ')[0]}</div>${sc.title.includes(' — ') ? `<div class="s">${sc.title.split(' — ')[1]}</div>` : ''}<div class="tap">Tippen zum Betreten</div></div>` : ''}
    <div class="scene-panel panel ${sc.pins ? 'town' : ''} ${sc.mapScene ? 'mapscene' : ''} ${sc.prolog ? 'prolog' : ''}">
      ${sc.portrait && PORTRAITS[sc.portrait] ? `<div class="portrait">${portraitHTML(sc.portrait)}</div>` : ''}
      <div class="body">
        <div><div class="kicker">${sc.kicker || ''}</div><div class="h">${sc.title}</div></div>
        <div class="text" id="scenetext">${ans ? ans + `<details class="more again"><summary>Beschreibung nochmal lesen</summary>${sc.html}</details>` : sc.html}</div>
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
    b.innerHTML = `${ch.text}${ch.echo ? '<span class="echo" title="Diese Entscheidung wirkt später nach">↻ wirkt nach</span>' : ''}${ch.meta ? `<span class="meta">${ch.meta}</span>` : ''}`;
    if (ch.disabled) b.disabled = true;
    b.onclick = () => { if (ch.disabled) return; G.lastQ = ch.text; ch.action(); };
    return b;
  };
  const renderChoices = () => {
    const asks = sc.choices.filter(c => c.kind === 'ask'), rest = sc.choices.filter(c => c.kind !== 'ask');
    const acts = rest.filter(c => c.kind !== 'back').concat(rest.filter(c => c.kind === 'back'));
    if (!asks.length) { acts.forEach(c => box.appendChild(mkBtn(c))); return; }
    const g1 = document.createElement('div'); g1.className = 'cgroup cg-ask';
    g1.innerHTML = `<div class="cg-label">Fragen <span>${asks.filter(c => !c.done).length} offen</span></div>`;
    asks.forEach(c => g1.appendChild(mkBtn(c))); box.appendChild(g1);
    if (acts.length) {
      const g2 = document.createElement('div'); g2.className = 'cgroup cg-act';
      g2.innerHTML = `<div class="cg-label">${acts.some(c => c.kind !== 'back') ? 'Handeln' : 'Weiter'}</div>`;
      acts.forEach(c => g2.appendChild(mkBtn(c))); box.appendChild(g2);
    }
  };
  annotateTerms($('scenetext'));
  paginateScene(sc, renderChoices);
  const t = $('scenetext'); if (t) t.scrollTop = 0;
  startFx();
  if (town) { const tx = $('scenetext'); if (tx) tx.onclick = e => { if (e.target.closest('a,button,abbr,.term')) return; tx.classList.toggle('open'); fitTown(); };
    fitTown(); requestAnimationFrame(fitTown); }
  sceneTutorial(sc, town, reveal);
}
// Tutorial-Hinweise passend zur Szene (jeder nur einmal)
function sceneTutorial(sc, town, reveal) {
  if (COACH) return coachRestore();
  if (reveal) return;
  if (town && G.scene === 'skjoldvik_hub') return coach('ort', TUTORIAL.ort);
  if (G.caravanActive) coach('karawane', TUTORIAL.karawane);
  if (G.scene === 'weg') coach('weg', TUTORIAL.weg);
  if (sc.title === 'Die Wärmeblase') coach('nacht', TUTORIAL.nacht);
  if (town && document.querySelector('.daylight')) coach('tageslicht', TUTORIAL.tageslicht);
}

// ---------- Titel ----------
function fsCan() { const d = document.documentElement; return !!(document.fullscreenEnabled || document.webkitFullscreenEnabled) && !!(d.requestFullscreen || d.webkitRequestFullscreen); }
function fsOn() { return !!(document.fullscreenElement || document.webkitFullscreenElement); }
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
      <h1>URÐGRUND</h1>
      <div class="title-sub">AKT I · FLUCHT AUS DER ASCHE</div>
      <p class="title-tag">Vierzig Winter nach dem Fall der Götter. Ein Keim, ein Herz, hundertzwanzig Menschen – und tausend Kilometer Eis.</p>
      <div class="choices">
        <button class="btn red" onclick="startNew()">Neues Spiel</button>
        ${save ? '<button class="btn" onclick="continueGame()">Fortsetzen</button>' : ''}
        <button class="btn" onclick="openAkt2Start()">Akt II</button>
        ${loadWinter() ? '<button class="btn" onclick="continueWinter()">Winterlauf fortsetzen</button>' : '<button class="btn" onclick="openWinterMenu()">Winterlauf</button>'}
        <button class="btn" onclick="openCardChronik()">Kartenchronik</button>
      </div>
      <div class="title-ver">Version 2.1 · Akt II: Der Bruch des Fadens</div>
    </div>`;
  startFx();
}
function startNew() { G = newGame('story'); playProlog(); }
function continueWinter() { G = loadWinter(); if (!G) return openWinterMenu(); renderScene(); }
function continueGame() { G = loadSave(); if (!G) return startNew(); if (G.scene === 'prolog') return playProlog(); renderScene(); }

// ---------- Kampf starten (Brücke zwischen Story und Kampf) ----------
let FIGHT = null; // aktuelle Kampf-Konfiguration inkl. Rückrufen
function startFight(cfg) {
  FIGHT = cfg; G.log.fights += cfg.isTraining ? 0 : 1;
  combatStart({ title: cfg.title, enemies: cfg.enemies, isTraining: cfg.isTraining, isElite: cfg.isElite, isBoss: cfg.isBoss, hpBonus: cfg.hpBonus, hpEach: cfg.hpEach, scripted: cfg.scripted, gedaempft: cfg.gedaempft });
  C.hpStart = G.hp;
  renderCombat();
}
function afterCombat() {
  const cfg = FIGHT;
  if (C.won) {
    G.log.hpLost += Math.max(0, (C.hpStart || G.hp) - G.hp); G.log.overheats += C.stats.overheats;
    C = null;
    if (!cfg.isTraining) (G.relics || []).forEach(id => RELICS[id] && RELICS[id].win && RELICS[id].win());
    if (G.relics.includes('andvaranaut') && !cfg.isTraining) G.supplies = Math.max(0, G.supplies - 1);
    saveGame();
    const rew = cfg.rewards || 'normal';
    if (rew === 'none') return cfg.onWin();
    return openReward(rew === 'elite', () => cfg.onWin());
  }
  // Niederlage
  if (cfg.isTraining) { C = null; return (cfg.onLose || cfg.onWin)(); }
  if (G.winter) { G.log.defeats++; C = null; G.winter.lost = true; saveGame(); return go('winter_ende'); }
  G.log.defeats++;
  // Gnade bei wiederholter Niederlage: volle Rast-LP nicht, aber Gegner jedes Mal 10 % schwächer (bis −30 %)
  cfg.retries = (cfg.retries || 0) + 1;
  cfg.hpBonus = (cfg.hpBonusBase || (cfg.hpBonusBase = cfg.hpBonus || 1)) * Math.max(0.7, 1 - 0.1 * cfg.retries);
  G.hp = Math.max(G.hp, Math.round(maxHpEff() * (cfg.retries >= 2 ? 0.8 : 0.6)));
  if (G.caravanActive) loseSurvivors(Math.min(G.mode === 'story' ? 5 : 8, Math.max(0, G.survivors - 5)), `Niederlage im Kampf: ${cfg.title}`);
  changeMorale(-10);
  C = null; saveGame();
  if (G.survivors <= 0) return go('verblassen');
  openInfo('Niedergeschlagen', `<p>Deine Gefährten ziehen dich aus dem Kampf. Die Karawane zahlt dafür. Auch die Gegner sind angeschlagen (−${Math.round((1 - Math.max(0.7, 1 - 0.1 * cfg.retries)) * 100)} % Lebenskraft).</p><p>${EFF(`LP auf ${G.hp}`)}${G.caravanActive ? EFF(`−${G.mode === 'story' ? 5 : 8} Überlebende`) : ''}${EFF('Moral −10')}</p>`,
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
    : `<p>Akt II übernimmt die Entscheidungen aus Akt I. Ohne Spielstand beginnt er mit einer typischen Reise: Bror, Odr und Runa halten zu dir, Ylva hat nicht geschossen, Soren hat gestanden.</p>`,
    amEnde ? 'Weiter mit meinem Spielstand' : 'Akt II direkt beginnen', () => { if (amEnde) { G = sv; if (G.scene === 'akt1_ende') go('a2_titel'); else renderScene(); } else startAkt2Direkt(selectedMode); }, 'Zurück');
}
