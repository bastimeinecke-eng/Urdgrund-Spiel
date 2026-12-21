// Kampfbühne 1.1 im Stil von Slay the Spire (Darstellung & Bedienung). Regeln stehen in kampf-logik.js.
// Bedienung: Karte ziehen – Angriffe auf einen Gegner, alles andere nach oben aufs Feld. Antippen hebt die Karte an,
// ein zweites Antippen spielt sie auf das markierte Ziel.
let SEL = null, HOVER = null, AUTO = false, AUTO_T = null, ENDING = false, DRAG = null, SHOWLOG = false;
const isTouch = () => window.matchMedia && window.matchMedia('(hover: none)').matches;
const ENEMY_X = n => n === 1 ? [72] : n === 2 ? [62, 83] : [56, 71, 86];
const PLAYER_X = 26;
// UX-1 (Bildrunde 21.12.): Die Füße stehen auf der Fußlinie. Jedes Kampfbild wird von unten her so vergrößert,
// dass seine Bodenlinie (Anteil der Bildhöhe, wo der freie Boden beginnt) auf der Fußlinie liegt.
const FUSS = 60;   // kompakte Karten (UX 21.12.) machen unten Platz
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
  const xs = ENEMY_X(C.enemies.length);
  q.forEach(ev => {
    if (ev.type === 'hit') {
      spawnPop(xs[ev.i], 24, '−' + ev.v);
      const a = st.querySelector(`.actor.enemy[data-enemy="${ev.i}"]`);
      if (a) { a.classList.remove('hit'); void a.offsetWidth; a.classList.add('hit'); }
      sparks(xs[ev.i], 38, ev.v >= 15 ? 14 : 8); slash(xs[ev.i], 36);
      if (ev.v >= 25) bigShake();
      sfx(ev.v >= 15 ? 'hitBig' : 'hit');
    }
    if (ev.type === 'selfdmg') {
      spawnPop(PLAYER_X, 26, '−' + ev.v);
      st.classList.remove('shake'); void st.offsetWidth; st.classList.add('shake');
      const f = document.createElement('div'); f.className = 'dmgflash'; st.appendChild(f); setTimeout(() => f.remove(), 500);
      sfx('hurt');
    }
    if (ev.type === 'play') { playGhost(ev.inst); sfx('card'); if (ev.key) { keyFlash(); sfx('chime'); } }
    if (ev.type === 'overheat') { spawnPop(PLAYER_X, 18, 'Überhitzung!'); sparks(PLAYER_X, 36, 16); sfx('fire'); }
    if (ev.type === 'raub') spawnPop(70, 18, 'Vorräte geraubt!');
    if (ev.type === 'rohr') { spawnPop(50, 30, 'Ein Rohr platzt!', 'status s-frost'); sfx('fire'); }
    if (ev.type === 'duo') { sparks(PLAYER_X, 34, 18); sfx('chime'); bigShake(); }
    if (ev.type === 'status') { const lbl = { vuln: 'Verwundbar', weak: 'Schwäche', frost: 'Frost', mut: 'Mut' }[ev.k] || ev.k; spawnPop(xs[ev.i], 14, `${lbl} +${ev.v}`, 'status s-' + ev.k); }
    if (ev.type === 'pstatus') { const lbl = { vuln: 'Verwundbar', weak: 'Schwäche', frost: 'Frost', faden: 'Faden' }[ev.k] || ev.k; spawnPop(PLAYER_X, 16, `${lbl} +${ev.v}`, 'status s-' + ev.k); }
    if (ev.type === 'power') { spawnPop(PLAYER_X, 14, '✦ ' + ev.name, 'status s-power'); sfx('chime'); }
    if (ev.type === 'potion') { spawnPop(PLAYER_X, 16, ev.name, 'status s-power'); }
    if (ev.type === 'phase') { banner(ev.text); bigShake(); sfx('hitBig'); }
  });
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
  a2_moor: 'moor', a2_hoehle: 'hoehle', key_hoehle_nacht2: 'hoehle', key_hoehle_nacht3: 'hoehle', a2_kliff: 'kliff', a2_kliff_halle: 'kliff', a2_lager_voelker: 'schneefeld', key_wurzelschrein: 'schrein', a2_marsch: 'schneefeld' };
function kampfFeld() {
  if (C && C.cfg && C.cfg.scripted === 'schrein') return 'kampf_schrein';
  if (C && C.isBoss) return G.station >= 5 ? 'kampf_kliff' : 'kampf_boss';
  for (const b of [G.lastBg, G.lastStationBg]) if (b && A2_FELD[b]) return 'kampf_' + A2_FELD[b];
  const base = [G.lastBg, G.lastStationBg].filter(Boolean).map(x => x.split('_')[0]);
  const pre = { skj: 'skjoldvik', hr: 'hrafnvik', kl: 'kluft', vi: 'vindheimr', ne: 'nebelkamm', ni: 'nida', sp: 'spiegelsee', ev: 'marsch', zs: 'marsch' };
  for (const b of base) { const r = KAMPF_REGION[b] || KAMPF_REGION[pre[b]]; if (r) return 'kampf_' + r; }
  return 'kampf_schneefeld';
}
// Kampf-Hintergrund: das Bild des Ortes, an dem gekämpft wird (sonst die alte Zeichnung)
function combatBg(mood) {
  const field = kampfFeld();
  const A2 = typeof A2_BG !== 'undefined' ? A2_BG : {};
  // Ein echtes Kampffeld hat eine leere Mitte. Fehlt es, wird das Ortsbild nur als ferne, unscharfe Kulisse
  // gezeigt, damit gemalte Figuren nicht wie Gegner aussehen (UX-3).
  const keys = [G.lastBg, G.lastStationBg].filter(Boolean).map(x => IMG_OK[x] ? x : (A2[x] || BG_ALIAS[x] || x)).concat(C.isBoss ? ['spiegelsee'] : [], ['kampf_schneefeld']);
  const k = keys.find(x => IMG_OK[x]);
  const far = k ? `<img class="bg-img bg-far" src="assets/szenen/${k}.jpg" alt=""><div class="combat-shade far"></div>` : bgSnowBattleSVG(mood);
  const sk = `transform:scale(${bodenScale(field).toFixed(3)});transform-origin:50% 100%`;
  if (IMG_OK[field]) return `<img class="bg-img" style="${sk}" src="assets/szenen/${field}.jpg" alt=""><div class="combat-shade"></div>`;
  // Noch nicht vorgeladen: das echte Kampffeld trotzdem versuchen; fehlt es, bleibt die Ersatzkulisse darunter sichtbar.
  return far + `<img class="bg-img" src="assets/szenen/${field}.jpg" alt="" style="${sk};opacity:0;transition:opacity .25s" onload="IMG_OK['${field}']=true;this.style.opacity=1;this.nextElementSibling.style.opacity=1;[...this.parentNode.querySelectorAll('.bg-far,.combat-shade.far')].forEach(e=>e.remove())" onerror="this.nextElementSibling.remove();this.remove()"><div class="combat-shade" style="opacity:0"></div>`;
}
function bigShake() { if (typeof OPT !== 'undefined' && !OPT.fx) return; const st = stage(); st.classList.remove('shake-big'); void st.offsetWidth; st.classList.add('shake-big'); setTimeout(() => st.classList.remove('shake-big'), 450); }
function keyFlash() { const f = document.createElement('div'); f.className = 'keyflash'; stage().appendChild(f); setTimeout(() => f.remove(), 700); }
function banner(t) { stage().querySelectorAll('.phase-banner').forEach(x => x.remove()); const b = document.createElement('div'); b.className = 'phase-banner'; b.textContent = t; stage().appendChild(b); setTimeout(() => b.remove(), 2600); }
function spawnPop(xPct, yPct, txt, cls) {
  const d = document.createElement('div'); d.className = 'pop' + (cls ? ' ' + cls : '') + (/^−\d/.test(txt) && parseInt(txt.slice(1)) >= 20 ? ' big' : ''); d.style.left = xPct + '%'; d.style.top = yPct + '%'; d.textContent = txt;
  stage().appendChild(d); setTimeout(() => d.remove(), 850);
}

// Kompakte Karte (wie Slay the Spire): In der Hand stehen nur Name, Bild, Farbe und die wichtigsten Zahlen.
// Den vollen Text zeigt ein Tipp auf die Karte.
function kurzwert(c) {
  const w = [];
  if (c.dmg) w.push(`<b class="k-atk">⚔ ${c.dmg}${c.hits > 1 ? '×' + c.hits : ''}</b>`);
  if (c.block) w.push(`<b class="k-blk">⛨ ${c.block}</b>`);
  if (c.stone) w.push(`<b class="k-stn">◆ ${c.stone}</b>`);
  if (c.oath) w.push(`<b class="k-atk">+${c.oath} ⚔</b>`);
  if (c.heat > 0) w.push(`<b class="k-heat">♨+${c.heat}</b>`);
  if (c.draw) w.push(`<b>+${c.draw} ✋</b>`);
  return w.slice(0, 2).join(' ') || `<i>${c.type}</i>`;
}
function cardHTML(inst, size, opts) {
  opts = opts || {};
  const c = cardDef(inst);
  const cost = c.cost === null ? '' : (C && C.schwurFree && c.schwur ? 0 : c.cost);
  const tcls = { Angriff: 'atk', Block: 'blk', Fertigkeit: 'skl', Ballast: 'bal', Kraft: 'pow' }[c.type] || 'skl';
  return `<div class="card f-${c.faction} r-${c.rarity} t-${tcls} ${c.key ? 'key' : ''} ${c.rune ? 'rune' : ''} ${size === 'md' ? 'md' : ''} ${size === 'lg' ? 'md lg' : ''} ${opts.off ? 'off' : ''}">
    ${c.cost === null ? '' : `<div class="cost ${cost === 0 && c.cost > 0 ? 'free' : ''}">${cost}</div>`}
    <div class="name">${c.name}${c.isUp ? '+' : ''}</div>
    <div class="art">${cardArt(c)}</div>
    <div class="type">${c.type === 'Ballast' ? 'Ballast' : c.type} · ${c.schwur ? 'Schwur' : c.wache ? 'Wache' : FACTION_LABEL[c.faction]}</div><div class="seal" title="${RARITY_LABEL[c.rarity] || 'Ballast'} · ${FACTION_LABEL[c.faction]}">${FACTION_RUNE[c.faction] || 'ᛁ'}</div>
    <div class="kurz">${kurzwert(c)}</div>
    <div class="desc"><div>${kwMark(c.text(c))}</div></div>
    ${opts.prev ? `<div class="prevv">${opts.prev}</div>` : ''}
  </div>`;
}

function intentLabel(e) {
  if (e.skip) return { cls: 'skip', txt: 'setzt aus' };
  const it = currentIntent(e);
  if (it.t === 'blk') return { cls: 'def', txt: `Block +${it.v}` };
  if (it.t === 'aim') return { cls: 'oth', txt: 'Zielt' };
  const st = [it.w ? `Schwäche ${it.w}` : '', it.vu ? `Verwundbar ${it.vu}` : '', it.fr ? `Frost ${it.fr}` : '', it.fa ? `Faden ${it.fa}` : ''].filter(Boolean).join(' · ');
  if (it.t === 'buff') return { cls: 'oth', txt: `Mut +${it.v}${it.blk ? ' · Block ' + it.blk : ''}` };
  if (it.t === 'heal') return { cls: 'def', txt: `heilt ${it.v} %` };
  if (it.t === 'curse') return { cls: 'oth', txt: 'Fluch' };
  if (it.t === 'debuff') return { cls: 'oth', txt: st || 'Schwächt' };
  const extra = { purge: ' · Block weg', net: ' · Netz', ember: ' · Hitze', slice: ' · Schnitt' }[it.t] || '';
  const hits = it.hits > 1 ? `×${it.hits}` : '';
  return { cls: 'atk', txt: `${attackValue(e, it)}${hits}${e.aimed ? ' gezielt' : ''}${rage() ? ' · Wut' : ''}${extra}${st ? ' · ' + st : ''}` };
}
const FACTION_RUNE = { vanen: 'ᚠ', funke: 'ᚲ', jotunn: 'ᚦ', nornen: 'ᛈ', loki: 'ᛚ', zwerge: 'ᛞ', reise: 'ᛁ' };
const RARITY_LABEL = { basis: 'Basis', common: 'Gewöhnlich', uncommon: 'Ungewöhnlich', rare: 'Selten', story: 'Geschichte' };
const KW_RE = /\b(Einmalig|Flüchtig|Bewahren|Verwundbar|Schwäche|Frost|Mut|Ruhe|Vorschau|Seidr-Schuld|Schuld|Hitze|Glühend|Starre|Stein-Block|Faden-Schnitt)\b/g;
function kwMark(t) { return t.replace(KW_RE, '<b class="kw">$1</b>'); }
const POWER_NAMES = { schwurbruder: 'Schwurbruder', ewiger_eid: 'Ewiger Eid', blutgeld: 'Blutgeld', saatfeuer: 'Saatfeuer', glutkern: 'Glutkern',
  brennendes_herz: 'Brennendes Herz', ahnen: 'Geduld der Ahnen', eiserne_ruhe: 'Eiserne Ruhe', lawine: 'Lawine', berg_ohne_zeit: 'Berg ohne Zeit',
  schildmauer: 'Nordmauer', feinmechanik: 'Feinmechanik', saatlied: 'Saat-Lied', schicksalsfaden: 'Schicksalsfaden',
  runas_tafel: 'Runas Tafel', sturmgesang: 'Sturmtöchter-Gesang' };
function powerName(k) { return POWER_NAMES[k] || k; }
function explainPower(k) { const id = Object.keys(CARDS).find(x => CARDS[x].power === k); toast(id ? `${CARDS[id].name}: ${CARDS[id].text(CARDS[id])}` : k); }
function potionBarHTML() {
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
const needsTarget = c => (c.type === 'Angriff' && !c.aoe) || !!c.cut;


// Status-Symbole: kleine Stich-Zeichen statt Wörter (antippen erklärt)
const ICO = {
  blk: '<path d="M8 1.5 L14 3.5 V8 C14 11.5 11 13.8 8 14.8 C5 13.8 2 11.5 2 8 V3.5 Z"/>',
  stn: '<path d="M8 1.5 L14 6 L11.5 14 H4.5 L2 6 Z"/><path d="M2 6 H14 M8 1.5 L6 6 L8 14 M8 1.5 L10 6 L8 14" stroke-width="1"/>',
  debt: '<path d="M8 2 V14 M4 14 H12 M2.5 5 H13.5"/><path d="M2.5 5 L1 9.5 H4 Z M13.5 5 L12 9.5 H15 Z"/>',
  heat: '<path d="M8 1.5 C11 5 12.5 7 12.5 10 A4.5 4.5 0 0 1 3.5 10 C3.5 7.5 5 6.5 6 4.5 C6.5 6.5 7.5 7 8 7 C8.2 5 8 3.5 8 1.5 Z"/>',
  stein: '<path d="M1 14 L6 4 L9 9 L11 6 L15 14 Z"/>',
  mut: '<path d="M3 13 L13 3 M9.5 3 H13 V6.5 M3 9 L7 13"/>',
  ruhe: '<circle cx="8" cy="8" r="5.5"/><circle cx="8" cy="8" r="1.5"/>',
  weak: '<path d="M2 14 L6.5 9.5 M8.5 7.5 L14 2 M5 6 L10 11"/>',
  vul: '<path d="M8 1.5 L14 3.5 V8 C14 11.5 11 13.8 8 14.8 C5 13.8 2 11.5 2 8 V3.5 Z"/><path d="M8 3 L6.5 7 L9.5 8.5 L7.5 13" stroke-width="1.2"/>',
  frost: '<path d="M8 1 V15 M2 4.5 L14 11.5 M2 11.5 L14 4.5 M6 2.5 L8 4 L10 2.5 M6 13.5 L8 12 L10 13.5"/>',
  faden: '<rect x="4" y="2" width="8" height="12" rx="1.5"/><path d="M4 5 H12 M4 8 H12 M4 11 H12" stroke-width="1"/>',
  oath: '<path d="M8 1.5 V11 M5 11 H11 M8 11 V14.5"/><path d="M5.5 4 H10.5" stroke-width="1"/>',
  trait: '<path d="M8 1.5 L9.8 6 L14.5 6.2 L10.8 9.2 L12 14 L8 11.3 L4 14 L5.2 9.2 L1.5 6.2 L6.2 6 Z"/>',
  pet: '<path d="M2 14 H14 L12 6 L8 3 L4 6 Z"/><path d="M5 9 H11" stroke-width="1"/>',
  power: '<path d="M8 1 L9.5 6.5 L15 8 L9.5 9.5 L8 15 L6.5 9.5 L1 8 L6.5 6.5 Z"/>'
};
function ico(k) { return `<svg class="ico" viewBox="0 0 16 16" aria-hidden="true">${ICO[k]}</svg>`; }
// Ein Status-Chip: Symbol + Zahl. Der Name steht im Tooltip und kommt beim Antippen.
function chip(cls, k, n, what, label) {
  return `<span class="tag st ${cls}" title="${label}" aria-label="${label}" onclick="event.stopPropagation();${what}">${ico(k)}${n === '' ? '' : `<b>${n}</b>`}</span>`;
}
// Kampffiguren: freigestellte Figur (assets/gegner/<key>.png) steht direkt im Bild;
// sonst gerahmte Stich-Tafel (<key>.jpg); sonst bleibt die Silhouette. Ergebnis wird gemerkt, damit nichts flackert.
const FIG = {};
function figurImg(key) {
  const st = FIG[key];
  if (st === 'none') return '';
  if (st === 'jpg') return `<img class="gegner-bild" src="assets/gegner/${key}.jpg" alt="">`;
  if (st === 'png') return `<img class="gegner-fig" src="assets/gegner/${key}.png" alt="">`;
  return `<img class="gegner-fig" src="assets/gegner/${key}.png" alt="" onload="FIG['${key}']='png';this.parentNode.classList.add('hat-bild')"
    onerror="if(this.dataset.t){FIG['${key}']='none';this.remove();return}this.dataset.t=1;this.className='gegner-bild';this.src='assets/gegner/${key}.jpg';this.onload=()=>{FIG['${key}']='jpg';this.parentNode.classList.add('hat-bild')}">`;
}
function renderCombat() {
  if (!C || DRAG) return;
  const s = stage();
  if (C.over && !ENDING) {
    ENDING = true; stopAuto();
    // UX-19: kurzer Sieg-Moment (Band, Gegner zerfällt zu Glutasche); Tippen überspringt
    const won = C.won, wait = won ? 1250 : 650;
    let t = null; const fin = () => { if (!ENDING) return; clearTimeout(t); s.removeEventListener('pointerdown', fin); ENDING = false; afterCombat(); };
    if (won) setTimeout(() => { if (!ENDING) return; const b = document.createElement('div'); b.className = 'turn-band win'; b.textContent = C && C.lern ? 'Torvald: „Genug!“' : 'Sieg'; s.appendChild(b); setTimeout(() => s.addEventListener('pointerdown', fin), 250); }, 250);
    t = setTimeout(fin, wait);
  }
  const target = getTarget();
  const shown = SEL !== null ? C.hand[SEL] : (HOVER !== null ? C.hand[HOVER] : null);
  const shownDef = shown ? cardDef(shown) : null;
  const xs = ENEMY_X(C.enemies.length);
  const fs = parseFloat(getComputedStyle(s).fontSize) || 14;
  const total = C.hand.length, kleineHand = total >= 6;
  const cardW = 7.2 * fs * (window.innerHeight <= 520 ? 1.12 : 1) * (kleineHand ? .88 : 1), safeW = s.clientWidth * (kleineHand ? .8 : .7);
  let overlap = 0.6 * fs;
  if (total > 1 && total * cardW + (total - 1) * overlap > safeW) overlap = (safeW - total * cardW) / (total - 1);
  const pips = (n, max) => `<span class="pips">${Array.from({ length: max }, (_, i) => `<i class="pip ${i < n ? 'on' : ''}"></i>`).join('')}</span>`;
  const incoming = incomingDamage(), net = netIncoming();
  const mood = C.isBoss || C.title.includes('Geister') ? 'mirror' : (C.title.includes('Südtor') ? 'fire' : 'pass');

  s.innerHTML = `<div class="layer combat-layer">${combatBg(mood)}</div><canvas id="fx"></canvas>
    ${topbarHTML(`${potionBarHTML()}<span class="t turnlbl">Zug ${C.turn}</span>${AUTO ? '<button class="btn small red glow" onclick="toggleAuto()">Auto: an</button>' : ''}`)}
    ${SHOWLOG ? `<div class="logbox panel">${C.log.slice(0, 14).map(l => `<div>${esc(l)}</div>`).join('')}</div>` : (C.log[0] ? `<div class="toast">${esc(C.log[0])}</div>` : '')}
    <div id="playfield" class="playfield"></div>
    <svg id="arrow" class="arrow"><path d="" /></svg>

    <div class="companions">${activeCompanions().map(k => {
      const cp = COMPANIONS[k], r = C.res[k], fertig = C.duoDone && C.duoDone[k];
      return `<div class="medal-wrap"><button class="medal ${canDuo(k) ? 'ready' : ''} ${fertig ? 'off' : ''}" onclick="duo('${k}')" aria-label="${cp.name}: ${cp.duo}">${portraitHTML(cp.portrait)}</button>
        <span class="medal-lbl">${fertig ? 'GETAN' : r >= RES_MAX ? 'BEREIT' : r + '/' + RES_MAX}</span></div>`; }).join('')}</div>

    <div class="boden"></div>
    <div class="actor hero" style="left:${PLAYER_X}%;top:${FUSS}%;width:11%;height:26%"><div class="spr ${FIG.kaelen === 'png' || FIG.kaelen === 'jpg' ? 'hat-bild' : ''}">${SPRITES.kaelen}${figurImg('kaelen')}</div><i class="ember"></i></div>
    <div class="hpbox hero-hp" style="left:${PLAYER_X}%;top:${FUSS + 1}%">
      <div style="position:relative"><div class="pblock">${C.block}</div>
        <div class="bar"><div class="fillr" style="width:${Math.max(0, G.hp / maxHpEff() * 100)}%"></div><div class="lbl">${G.hp} / ${maxHpEff()}</div></div></div>
      <div class="tags">
        ${incoming ? `<span class="tag ${net ? 'vul' : 'blk'}">${net ? '−' + net + ' droht' : 'geblockt'}</span>` : ''}
        ${C.stoneBlock ? chip('stn', 'stn', C.stoneBlock, "explain('steinblock')", 'Stein-Block ' + C.stoneBlock) : ''}
        ${C.debt ? chip('debt', 'debt', C.debt, "explain('schuld')", 'Schuld ' + C.debt) : ''}
        ${C.heat || C.hand.some(c => cardDef(c).faction === 'funke') ? `<span class="tag st heat" title="Hitze ${C.heat}" aria-label="Hitze ${C.heat}" onclick="explain('hitze')">${ico('heat')}${pips(C.heat, 6)}</span>` : ''}
        ${G.companions.includes('bror') || C.stone ? `<span class="tag st stn" title="Starre ${C.stone} von ${C.petrifyAt || PETRIFY_AT}" aria-label="Starre ${C.stone} von ${C.petrifyAt || PETRIFY_AT}" onclick="explain('stein')">${ico('stein')}${pips(C.stone, C.petrifyAt || PETRIFY_AT)}</span>` : ''}
        ${C.petrified ? chip('pet', 'pet', '', "explain('stein')", 'Versteinert') : ''}${C.petrifyNext ? chip('pet soon', 'pet', '!', "explain('stein')", 'Im nächsten Zug versteinert') : ''}
        ${C.oath ? chip('heat', 'oath', '+' + C.oath, "toast('Deine Angriffe in diesem Zug: +" + C.oath + " Schaden')", 'Angriffe +' + C.oath) : ''}
        ${C.mut ? chip('mut', 'mut', C.mut, "explain('mut')", 'Mut ' + C.mut) : ''}${C.ruhe ? chip('blk', 'ruhe', C.ruhe, "explain('ruhe')", 'Ruhe ' + C.ruhe) : ''}
        ${C.weak ? chip('weak', 'weak', C.weak, "explain('schwaeche')", 'Schwäche ' + C.weak) : ''}${C.vuln ? chip('vul', 'vul', C.vuln, "explain('verwundbar')", 'Verwundbar ' + C.vuln) : ''}
        ${C.frost ? chip('frost', 'frost', C.frost, "explain('frost')", 'Frost ' + C.frost) : ''}${C.drawMalus ? chip('weak', 'faden', C.drawMalus, "explain('faden')", 'Faden ' + C.drawMalus) : ''}
        ${Object.keys(C.powers).map(k => chip('power', 'power', C.powers[k] > 1 ? C.powers[k] : '', `explainPower('${k}')`, powerName(k)) .replace('</span>', `<em>${powerName(k)}</em></span>`)).join('')}
      </div>
    </div>

    ${C.enemies.map((e, i) => {
      const x = xs[i], it = intentLabel(e);
      const hits = shownDef && e.hp > 0 && shownDef.type === 'Angriff' && (shownDef.aoe || C.target === i);
      const pd = hits ? Math.min(e.hp, Math.max(0, previewDamage(shownDef, e) - e.block)) : 0;
      const big = e.sprite === 'bear';
      return `<div class="actor enemy ${e.hp <= 0 ? 'dead' : ''} ${C.target === i && e.hp > 0 ? 'target' : ''}" data-enemy="${i}" style="left:${x}%;top:${FUSS}%;width:${big ? 18 : 11}%;height:${big ? 29 : 26}%" onclick="enemyInfo(${i})"><div class="spr ${FIG[e.key] === 'png' || FIG[e.key] === 'jpg' ? 'hat-bild' : ''}">${SPRITES[e.sprite]}${figurImg(e.key)}</div></div>
        ${e.hp > 0 ? `<div class="intent ${it.cls}" style="left:${x}%;top:15%" onclick="enemyInfo(${i})"><span class="ico">${it.cls === 'atk' ? '⚔' : it.cls === 'def' ? '⛨' : '◎'}</span> ${it.txt}</div>
        <div class="hpbox" data-enemy="${i}" style="left:${x}%;top:${FUSS + 1}%" onclick="enemyInfo(${i})">
          <div class="hpname"><span>${e.name}</span>${pd ? `<span style="color:var(--gold)">${pd >= e.hp ? 'tödlich' : '−' + pd}</span>` : ''}</div>
          <div class="bar"><div class="fillr" style="width:${e.hp / e.maxHp * 100}%"></div>${pd ? `<div class="prev" style="left:${(e.hp - pd) / e.maxHp * 100}%;width:${pd / e.maxHp * 100}%"></div>` : ''}<div class="lbl">${e.trait === 'unbesiegbar' ? 'zu viele' : e.hp + '/' + e.maxHp}</div></div>
          <div class="tags">${e.block ? chip('blk', 'blk', e.block, "explain('block')", 'Block ' + e.block) : ''}${e.vuln ? chip('vul', 'vul', e.vuln, "explain('verwundbar')", 'Verwundbar ' + e.vuln) : ''}${e.weak ? chip('weak', 'weak', e.weak, "explain('schwaeche')", 'Schwäche ' + e.weak) : ''}${e.frost ? chip('frost', 'frost', e.frost, "explain('frost')", 'Frost ' + e.frost) : ''}${e.mut ? chip('mut', 'mut', e.mut, "explain('mut')", 'Mut ' + e.mut) : ''}${e.trait ? chip('trait', 'trait', '', `toast('${(e.traitText || '').replace(/'/g, '’')}')`, { raub: 'Raub', wut: 'Wut', auge: 'Adlerauge' }[e.trait] || 'Eigenart') : ''}${e.phase2 ? chip('trait', 'trait', e.phase + '/2', "toast('Phase 2 beginnt bei halber Lebenskraft.')", 'Phase ' + e.phase + '/2') : ''}</div>
        </div>` : ''}`;
    }).join('')}

    <div class="pilebar left"><button class="pile" onclick="openPile('draw')" aria-label="Nachziehstapel">Stapel<span class="n">${C.draw.length}</span></button><div class="orb">${C.energy}/${C.maxEnergy}</div></div>
    <div class="hand ${kleineHand ? 'klein' : ''}" id="hand">${C.hand.map((inst, i) => {
      const c = cardDef(inst), ok = canPlay(i);
      const mid = (total - 1) / 2, off = i - mid, rot = off * Math.min(4, 20 / Math.max(4, total)), yd = Math.abs(off) * 3;
      const d = previewDamage(c, target), b = previewBlock(c);
      const prev = [d ? (c.aoe ? 'alle ' : '') + d : '', b.block ? '+' + b.block + ' Block' : '', b.stone ? '+' + b.stone + ' Stein-Block' : ''].filter(Boolean).join(' · ');
      return `<div class="cardslot ${SEL === i ? 'sel' : ''} ${DEAL ? 'deal' : ''} ${C.lern && ok && lernStep().ids.includes(inst.id) ? 'teach' : ''} ${ok ? 'ok' : ''}" data-i="${i}" style="margin-left:${i ? overlap / 2 : 0}px;margin-right:${i < total - 1 ? overlap / 2 : 0}px;--rot:${rot}deg;--yd:${yd}px;--dx:${Math.round(-off * (7.2 * fs + overlap))}px;--i:${i};z-index:${15 + i}"
        >${cardHTML(inst, 'sm', { off: !ok, prev })}</div>`;
    }).join('')}</div>
    <div class="pilebar right"><button class="btn red endturn ${!C.over && !C.pending && (C.hand.every((_, k) => !canPlay(k)) || (C.lern && lernStep().end)) ? 'glow' : ''}" onclick="endTurnUI()" ${C.over || C.pending ? 'disabled' : ''}>Zug beenden</button>
      <div style="display:flex;gap:.5em"><button class="pile" onclick="openPile('exhaust')" aria-label="Verbraucht">Weg<span class="n">${C.exhaust.length}</span></button>
      <button class="pile" onclick="openPile('discard')" aria-label="Ablagestapel">Ablage<span class="n">${C.discard.length}</span></button></div></div>
    ${C.lern && !C.over ? lernLineHTML() : ''}
    ${SEL !== null && C.hand[SEL] ? kwNotesHTML(C.hand[SEL]) : ''}
    ${!C.lern && C.hand.length && C.turn === 1 && (G.flags.kampfNr || 0) <= 2 && !G.flags.dragHint && !C.discard.length && !C.exhaust.length ? '<div class="hint">Karten ziehen: Angriffe auf einen Gegner, alles andere nach oben</div>' : ''}`;
  startFx();
  bindDrag();
  if (COACH) coachRestore();
  else if (C.turn === 1 && !(G.tut || {}).kampf && !G.tutOff) coach('kampf', TUTORIAL.kampf);
  else if (C.heat >= 3 && !(G.tut || {}).hitze) coach('hitze', [{ sel: '.tag.heat', t: 'Hitze', x: 'Funke-Karten heizen auf. Ab <b>4</b> bist du <b>glühend</b>, dann werden manche stärker. Endet dein Zug bei <b>5 oder mehr</b>, verbrennst du dich: −2 Max-LP bis zur Rast. Wärmeblase und Funke dämpfen kühlen.' }]);
  else if (C.turn === 3 && !(G.tut || {}).stapel) coach('stapel', [{ sel: '.pilebar.left .pile', t: 'Stapel', x: 'Links dein <b>Nachziehstapel</b>, rechts die <b>Ablage</b>. Ist der Stapel leer, wird die Ablage neu gemischt. Antippen zeigt, was drin ist.' }]);
  else if (C.debt && !(G.tut || {}).schuld) coach('schuld', [{ sel: '.tag.debt', t: 'Schuld', x: `Du hast eine Karte mit <b>Schuld</b> gespielt. Jetzt steht hier <b>Schuld ${C.debt}</b>. Zu Beginn deines <b>nächsten</b> Zuges verlierst du ${C.debt} LP – Block schützt nicht. Starke Karten jetzt, bezahlen später.` }]);
  else setTimeout(firstSightHint, 450);
  if (C.pending && !AUTO && !$('ov-vorschau')) openVorschau();
}

// ---------- Ziehen & Antippen ----------
function bindDrag() {
  document.querySelectorAll('#hand .cardslot').forEach(el => {
    el.addEventListener('pointerdown', ev => {
      if (AUTO || !C || C.over || C.pending) return;
      DRAG = { i: +el.dataset.i, el, x0: ev.clientX, y0: ev.clientY, moved: false };
      try { el.setPointerCapture(ev.pointerId); } catch (e) {}
    });
    el.addEventListener('pointermove', ev => {
      if (!DRAG || DRAG.el !== el) return;
      const dx = ev.clientX - DRAG.x0, dy = ev.clientY - DRAG.y0;
      if (!DRAG.moved && Math.hypot(dx, dy) < 10) return;
      DRAG.moved = true; G.flags.dragHint = true;
      const c = cardDef(C.hand[DRAG.i]);
      el.classList.add('dragging');
      const st = stage().getBoundingClientRect();
      if (needsTarget(c) && canPlay(DRAG.i)) {
        el.style.transform = 'translateY(-3em) scale(1.25)';
        const r = el.getBoundingClientRect();
        const sx = r.left + r.width / 2 - st.left, sy = r.top - st.top, ex = ev.clientX - st.left, ey = ev.clientY - st.top;
        const arrow = $('arrow'); arrow.style.display = 'block';
        arrow.querySelector('path').setAttribute('d', `M${sx},${sy} Q${sx},${Math.min(sy, ey) - 40} ${ex},${ey}`);
        const hit = enemyAt(ev.clientX, ev.clientY);
        document.querySelectorAll('.actor.enemy').forEach(a => a.classList.toggle('aim', hit !== null && +a.dataset.enemy === hit));
      } else {
        el.style.transform = `translate(${dx}px, ${dy}px) scale(1.2)`;
        $('playfield').classList.toggle('on', canPlay(DRAG.i) && ev.clientY - st.top < st.height * 0.62);
      }
    });
    el.addEventListener('pointerup', ev => {
      if (!DRAG || DRAG.el !== el) return;
      const d = DRAG; DRAG = null;
      if ($('arrow')) $('arrow').style.display = 'none';
      if (!d.moved) { tapCard(d.i); return; }
      const c = cardDef(C.hand[d.i]);
      const st = stage().getBoundingClientRect();
      if (canPlay(d.i)) {
        if (needsTarget(c)) { const hit = enemyAt(ev.clientX, ev.clientY); if (hit !== null) { SEL = null; HOVER = null; playCard(d.i, hit); } }
        else if (ev.clientY - st.top < st.height * 0.62) { SEL = null; HOVER = null; playCard(d.i, C.target); }
      } else toast(whyNot(d.i));
      renderCombat();
    });
    el.addEventListener('pointercancel', () => { DRAG = null; renderCombat(); });
  });
}
function enemyAt(x, y) {
  for (const e of document.elementsFromPoint(x, y)) { const a = e.closest && e.closest('[data-enemy]'); if (a && C.enemies[+a.dataset.enemy].hp > 0) return +a.dataset.enemy; }
  return null;
}
function whyNot(i) { const c = cardDef(C.hand[i]); return c.unplayable ? 'Ballast – nicht spielbar.' : (C.petrified && c.type === 'Angriff' ? 'Versteinert: keine Angriffe.' : 'Zu wenig Energie.'); }
function hoverCard() {}
function tapCard(i) {
  if (!C || AUTO) return;
  if (SEL !== i) { SEL = i; renderCombat(); return; }
  SEL = null; HOVER = null;
  if (!canPlay(i)) { toast(whyNot(i)); renderCombat(); return; }
  playCard(i, C.target); renderCombat();
}
function enemyInfo(i) {
  const e = C.enemies[i]; if (!e || e.hp <= 0) return;
  C.target = i;
  if (SEL !== null && C.hand[SEL] && needsTarget(cardDef(C.hand[SEL])) && canPlay(SEL)) { const k = SEL; SEL = null; playCard(k, i); renderCombat(); return; }
  const next = [0, 1, 2].map(k => { const it = e.pattern[(e.pIdx + k) % e.pattern.length]; return `${k === 0 ? 'Jetzt' : k === 1 ? 'Dann' : 'Danach'}: ${it.n}${it.t === 'blk' || it.t === 'aim' ? '' : ' (' + attackValue(Object.assign({}, e, { aimed: false }), it) + ')'}`; });
  renderCombat();
  toast(`${e.name} – ${next.join(' · ')}${e.traitText ? ' · ' + e.traitText : ''}`);
}
function pickTarget(i) { enemyInfo(i); }
// UX-7: Der Gegnerzug wird sichtbar abgespielt: kurzes Band, jeder Gegner stößt einzeln vor,
// Treffer und Zustände folgen nacheinander, dann fliegt die neue Hand herein.
function endTurnUI() {
  if (!C || C.over) return; SEL = null;
  const actors = C.enemies.map((e, i) => e.hp > 0 && !e.skip ? i : -1).filter(i => i >= 0);
  ENEMYTURN = [];
  try { endTurn(); lernkampfHand(); } finally { var evs = ENEMYTURN; ENEMYTURN = null; }
  DEAL = true; renderCombat(); DEAL = false;
  playEnemyTurn(actors, evs);
}
let DEAL = false;
function playEnemyTurn(actors, evs) {
  const st = stage(); if (!st) return;
  const fxOn = typeof OPT === 'undefined' || OPT.fx;
  const step = fxOn ? 380 : 0;
  const b = document.createElement('div'); b.className = 'turn-band'; b.textContent = 'Gegnerzug'; st.appendChild(b); setTimeout(() => b.remove(), 700 + actors.length * step);
  actors.forEach((i, k) => setTimeout(() => {
    const a = st.querySelector(`.actor.enemy[data-enemy="${i}"]`);
    if (a) { a.classList.remove('lunge'); void a.offsetWidth; a.classList.add('lunge'); }
  }, 250 + k * step));
  evs.forEach((ev, k) => setTimeout(() => { FXQ.push(ev); flushFx(); }, 330 + Math.min(k, actors.length) * step + k * 60));
}

function duo(k) { if (!C) return; if (!canDuo(k)) { const cp = COMPANIONS[k]; toast(C.duoDone && C.duoDone[k] ? `${cp.name} hat in diesem Kampf schon alles gegeben. Im nächsten Kampf wieder.` : `${cp.name}: ${cp.duo} – ${cp.duoText} ${cp.hint} Einmal pro Kampf.`); return; } triggerDuo(k); renderCombat(); }
function toast(t) { const old = document.querySelector('.toast'); if (old) old.remove(); const d = document.createElement('div'); d.className = 'toast'; d.textContent = t; stage().appendChild(d); }

function toggleAuto() { AUTO = !AUTO; SEL = null; if (AUTO) autoTick(); else stopAuto(); renderCombat(); }
function stopAuto() { AUTO = false; clearTimeout(AUTO_T); }
function autoTick() {
  clearTimeout(AUTO_T);
  if (!AUTO || !C || C.over) return;
  AUTO_T = setTimeout(() => { if (!AUTO || !C || C.over) return; aiStep('klug'); renderCombat(); autoTick(); }, 420);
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
  schwaeche: 'Schwäche: Macht 25 % weniger Schaden mit Angriffen. Sinkt jede Runde um 1.',
  frost: 'Frost: Am Ende des Zuges so viel Schaden, danach sinkt Frost um 1.',
  mut: 'Mut: Jeder Angriff macht so viel mehr Schaden. Hält den ganzen Kampf.',
  ruhe: 'Ruhe: Jede Karte, die Block oder Stein-Block gibt, gibt so viel mehr.',
  faden: 'Faden: Du ziehst im nächsten Zug so viele Karten weniger.',
  schuld: 'Schuld: Zu Beginn deines nächsten Zuges verlierst du so viele LP. Block schützt nicht.',
  hitze: 'Hitze: Ab 4 bist du glühend, dann werden manche Funke-Karten stärker. Endet dein Zug bei 5 oder mehr, überhitzt der Funke: −2 Max-LP bis zur nächsten Rast. Wärmeblase, Funke dämpfen und Funke entfesseln senken die Hitze.',
  stein: 'Starre: Wache-Karten geben Starre +1. Bei Starre 4 bist du im nächsten Zug versteinert: keine Angriffe, aber 10 Stein-Block.',
  steinblock: 'Stein-Block verfällt nicht am Zugende. Er wird nach deinem normalen Block verbraucht.',
  block: 'Block: fängt Schaden ab, bevor er die Lebenskraft trifft. Verfällt zu Beginn des eigenen Zuges.',
  verwundbar: 'Verwundbar: Das Ziel nimmt 25 % mehr Schaden. Sinkt nach jeder seiner Aktionen um 1.'
};
function explain(k) { toast(EXPLAIN[k]); }
// UX-4: Schritte des Lernkampfs. ENTWURF der Sprechzeilen – der Entwickler ersetzt sie in seiner Story-Fassung.
function lernStep() {
  const any = ids => C.hand.some((c, k) => ids.includes(c.id) && canPlay(k));
  if (C.turn === 1) {
    if (C.energy === C.maxEnergy) return { ids: ['speerhieb'], say: '„Zieh den Speer auf mich, Junge. Ich halte das aus.“', how: 'Angriff: Karte auf den Gegner ziehen – oder zweimal tippen.' };
    if (!C.block && any(['schildwall'])) return { ids: ['schildwall'], say: '„Siehst du die ⚔ über mir? So hart schlage ich gleich zu. Heb den Schild.“', how: 'Block fängt Schaden ab. „droht“ unter deiner Leiste zeigt, was durchkommt.' };
    if (C.energy > 0 && any(['speerhieb', 'schildwall'])) return { ids: ['speerhieb', 'schildwall'], say: '„Noch Kraft übrig? Nutze sie.“', how: 'Jede Karte kostet Energie – die Zahl oben links. Du hast 3 pro Zug.' };
    return { ids: [], end: true, say: '„Gut. Jetzt bin ich dran.“', how: 'Tippe „Zug beenden“. Gespielte Karten gehen auf die Ablage (rechts), neue kommen vom Stapel (links).' };
  }
  if (C.turn === 2) {
    if (!C.debt && any(['blutschwur', 'saateid'])) return { ids: ['blutschwur', 'saateid'], say: '„Ein Schwur trifft härter als alles andere. Spiel ihn.“', how: 'Schwur-Karten sind stark – aber sie haben einen Preis.' };
    if (C.debt) return { ids: [], end: C.energy === 0 || !C.hand.some((_, k) => canPlay(k)), say: `„Und jetzt der Preis: Schuld ${C.debt}. Nächsten Zug zahlst du mit eigenem Blut. Kein Schild hilft.“`, how: 'Schuld: Zu Beginn deines nächsten Zuges verlierst du so viele LP.' };
  }
  if (C.turn >= 3 && !C.heat && any(['urdfunke'])) return { ids: ['urdfunke'], say: '„Der Funke in deiner Brust. Lass ihn raus.“', how: 'Funke-Karten heizen dich auf (Flammen unter deiner Leiste). Ab 5 verbrennst du dich.' };
  if (C.heat) return { ids: ['waermeblase'], end: C.energy === 0, say: '„Siehst du die Flammen unter deiner Leiste? Ab fünf verbrennst du dich.“', how: 'Hitze: Endet dein Zug bei 5 oder mehr, verlierst du Max-LP. Die Wärmeblase kühlt.' };
  return { ids: [], end: C.energy === 0, say: '„Mach mich fertig, wenn du kannst.“', how: 'Du kennst jetzt alles Wichtige. Der Rest erklärt sich, sobald er auftaucht.' };
}
// UX-6: Begriffe der gewählten Karte als Zettel daneben (wie bei Legends of Runeterra)
function kwNotesHTML(inst) {
  let t = ''; try { const c = cardDef(inst); t = (typeof c.text === 'function' ? c.text(c) : (c.text || '')) + ' ' + (c.schwur ? 'Schwur' : ''); } catch (e) { return ''; }
  const keys = Object.keys(KEYWORDS).filter(k => new RegExp('(^|[^A-Za-zÄÖÜäöüß-])' + k + '($|[^A-Za-zÄÖÜäöüß])').test(t)).slice(0, 3);
  if (!keys.length) return '';
  return `<div class="kw-notes">${keys.map(k => { const x = KEYWORDS[k], i = x.indexOf(':'); return `<div class="kw-note"><b>${k}</b>${i > 0 ? x.slice(i + 1) : x}</div>`; }).join('')}</div>`;
}
function lernLineHTML() { const s = lernStep(); return `<div class="teach-line"><b>Torvald</b> ${s.say}<span>${s.how}</span></div>`; }
// Lernen im Spiel: Taucht ein Zustand zum ersten Mal in einer Gegner-Absicht oder auf einer Handkarte auf,
// erklärt ihn ein kurzer Hinweis (einmal pro Begriff, nicht blockierend).
const FIRST_SIGHT = { verwundbar: 'Verwundbar', schwaeche: 'Schwäche', frost: 'Frost', mut: 'Mut', faden: 'Faden' };
function firstSightHint() {
  if (!G || G.tutOff || COACH || !C || C.over || C.lern) return;
  G.tut = G.tut || {};
  let txt = C.enemies.filter(e => e.hp > 0).map(e => intentLabel(e).txt).join(' ');
  C.hand.forEach(inst => { try { const c = cardDef(inst); txt += ' ' + (typeof c.text === 'function' ? c.text(c) : (c.text || '')); } catch (e) { } });
  for (const k in FIRST_SIGHT) {
    if (!G.tut['kw_' + k] && txt.includes(FIRST_SIGHT[k])) { G.tut['kw_' + k] = true; saveGame(); toast(EXPLAIN[k]); return; }
  }
  // Gefährten-Medaille beim ersten Kampf mit Gefährten
  const cp = activeCompanions()[0];
  if (cp && !G.tut.kw_medaille) { const x = COMPANIONS[cp]; G.tut.kw_medaille = true; saveGame(); toast(`${x.name} kämpft mit (Bild oben links). ${x.hint} Bei 3/3 antippen: ${x.duo} – ${x.duoText}`); return; }
  // Gegner-Eigenart (Stern unter dem Namen)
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
