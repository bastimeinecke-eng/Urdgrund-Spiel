// Kampfbühne 1.1 im Stil von Slay the Spire (Darstellung & Bedienung). Regeln stehen in kampf-logik.js.
// Bedienung: Karte ziehen – Angriffe auf einen Gegner, alles andere nach oben aufs Feld. Antippen hebt die Karte an,
// ein zweites Antippen spielt sie auf das markierte Ziel.
let SEL = null, HOVER = null, AUTO = false, AUTO_T = null, ENDING = false, DRAG = null, SHOWLOG = false;
const isTouch = () => window.matchMedia && window.matchMedia('(hover: none)').matches;
const ENEMY_X = n => n === 1 ? [72] : n === 2 ? [62, 83] : [56, 71, 86];
const PLAYER_X = 26;

// Effekte werden gesammelt und nach dem Neuzeichnen abgespielt (sonst löscht das Neuzeichnen sie sofort)
let FXQ = [];
KAMPF_HOOKS.fx = ev => {
  if (!$('stage')) return;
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
// Kampf-Hintergrund: das Bild des Ortes, an dem gekämpft wird (sonst die alte Zeichnung)
function combatBg(mood) {
  const keys = [G.lastBg, G.lastStationBg].filter(Boolean);
  const k = keys.find(x => IMG_OK[x]);
  if (k) return `<img class="bg-img" src="assets/szenen/${k}.jpg" alt=""><div class="combat-shade"></div>`;
  return bgSnowBattleSVG(mood);
}
function bigShake() { const st = stage(); st.classList.remove('shake-big'); void st.offsetWidth; st.classList.add('shake-big'); setTimeout(() => st.classList.remove('shake-big'), 450); }
function keyFlash() { const f = document.createElement('div'); f.className = 'keyflash'; stage().appendChild(f); setTimeout(() => f.remove(), 700); }
function banner(t) { const b = document.createElement('div'); b.className = 'phase-banner'; b.textContent = t; stage().appendChild(b); setTimeout(() => b.remove(), 2600); }
function spawnPop(xPct, yPct, txt, cls) {
  const d = document.createElement('div'); d.className = 'pop' + (cls ? ' ' + cls : '') + (/^−\d/.test(txt) && parseInt(txt.slice(1)) >= 20 ? ' big' : ''); d.style.left = xPct + '%'; d.style.top = yPct + '%'; d.textContent = txt;
  stage().appendChild(d); setTimeout(() => d.remove(), 850);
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
    <div class="type">${c.type === 'Ballast' ? 'Ballast' : c.type} · ${FACTION_LABEL[c.faction]}</div><div class="seal" title="${RARITY_LABEL[c.rarity] || 'Ballast'} · ${FACTION_LABEL[c.faction]}">${FACTION_RUNE[c.faction] || 'ᛁ'}</div>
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
const KW_RE = /\b(Einmalig|Flüchtig|Bewahren|Verwundbar|Schwäche|Frost|Mut|Ruhe|Vorschau|Schuld|Hitze)\b/g;
function kwMark(t) { return t.replace(KW_RE, '<b class="kw">$1</b>'); }
const POWER_NAMES = { schwurbruder: 'Schwurbruder', ewiger_eid: 'Ewiger Eid', blutgeld: 'Blutgeld', saatfeuer: 'Saatfeuer', glutkern: 'Glutkern',
  brennendes_herz: 'Brennendes Herz', ahnen: 'Geduld der Ahnen', eiserne_ruhe: 'Eiserne Ruhe', lawine: 'Lawine', berg_ohne_zeit: 'Berg ohne Zeit',
  schildmauer: 'Nordmauer', feinmechanik: 'Feinmechanik', saatlied: 'Saat-Lied' };
function powerName(k) { return POWER_NAMES[k] || k; }
function explainPower(k) { const id = Object.keys(CARDS).find(x => CARDS[x].power === k); toast(id ? `${CARDS[id].name}: ${CARDS[id].text(CARDS[id])}` : k); }
function potionBarHTML() {
  if (!G.potions) return '';
  const slots = [];
  for (let i = 0; i < POTION_SLOTS; i++) { const p = G.potions[i];
    slots.push(p ? `<button class="potion" onclick="potionUI(${i})" title="${POTIONS[p].name}: ${POTIONS[p].text}">${POTIONS[p].icon}</button>` : '<span class="potion empty"></span>'); }
  return `<span class="potions">${slots.join('')}</span>`;
}
function potionUI(i) {
  const p = G.potions[i]; if (!p) return;
  openInfo2(POTIONS[p].name, `<p>${POTIONS[p].text}</p>`, 'Benutzen', () => { usePotion(i); renderCombat(); }, 'Behalten');
}
const needsTarget = c => (c.type === 'Angriff' && !c.aoe) || !!c.cut;

function renderCombat() {
  if (!C || DRAG) return;
  const s = stage();
  if (C.over && !ENDING) { ENDING = true; stopAuto(); setTimeout(() => { ENDING = false; afterCombat(); }, 650); }
  const target = getTarget();
  const shown = SEL !== null ? C.hand[SEL] : (HOVER !== null ? C.hand[HOVER] : null);
  const shownDef = shown ? cardDef(shown) : null;
  const xs = ENEMY_X(C.enemies.length);
  const fs = parseFloat(getComputedStyle(s).fontSize) || 14;
  const cardW = 6.2 * fs, total = C.hand.length, safeW = s.clientWidth * 0.5;
  let overlap = -0.5 * fs;
  if (total > 1 && total * cardW + (total - 1) * overlap > safeW) overlap = (safeW - total * cardW) / (total - 1);
  const pips = (n, max) => `<span class="pips">${Array.from({ length: max }, (_, i) => `<i class="pip ${i < n ? 'on' : ''}"></i>`).join('')}</span>`;
  const incoming = incomingDamage(), net = Math.max(0, incoming - C.block - C.stoneBlock);
  const mood = C.isBoss || C.title.includes('Geister') ? 'mirror' : (C.title.includes('Südtor') ? 'fire' : 'pass');

  s.innerHTML = `<div class="layer combat-layer">${combatBg(mood)}</div><canvas id="fx"></canvas>
    ${topbarHTML(`${potionBarHTML()}<span class="t" style="color:var(--gold)">Zug ${C.turn}</span><button class="btn small" onclick="SHOWLOG=!SHOWLOG;renderCombat()">Protokoll</button><button class="btn small ${AUTO ? 'red glow' : ''}" onclick="toggleAuto()">${AUTO ? 'Auto: an' : 'Auto'}</button>`)}
    ${SHOWLOG ? `<div class="logbox panel">${C.log.slice(0, 14).map(l => `<div>${esc(l)}</div>`).join('')}</div>` : (C.log[0] ? `<div class="toast">${esc(C.log[0])}</div>` : '')}
    <div id="playfield" class="playfield"></div>
    <svg id="arrow" class="arrow"><path d="" /></svg>

    <div class="companions">${activeCompanions().map(k => {
      const cp = COMPANIONS[k], r = C.res[k];
      return `<div class="medal-wrap"><button class="medal ${r >= 3 ? 'ready' : ''}" onclick="duo('${k}')" aria-label="${cp.name}: ${cp.duo}">${portraitHTML(cp.portrait)}</button>
        <span class="medal-lbl">${r >= 3 ? 'BEREIT' : r + '/3'}</span></div>`; }).join('')}</div>

    <div class="actor hero" style="left:${PLAYER_X}%;top:50%;width:11%;height:26%"><div class="spr">${SPRITES.kaelen}</div><i class="ember"></i></div>
    <div class="hpbox" style="left:${PLAYER_X}%;top:51%">
      <div style="position:relative"><div class="pblock">${C.block}</div>
        <div class="bar"><div class="fillr" style="width:${Math.max(0, G.hp / maxHpEff() * 100)}%"></div><div class="lbl">${G.hp} / ${maxHpEff()}</div></div></div>
      <div class="tags">
        ${incoming ? `<span class="tag ${net ? 'vul' : 'blk'}">${net ? '−' + net + ' droht' : 'geblockt'}</span>` : ''}
        ${C.stoneBlock ? `<span class="tag stn" onclick="explain('steinblock')">Stein-Block ${C.stoneBlock}</span>` : ''}
        ${C.debt ? `<span class="tag debt" onclick="explain('schuld')">Schuld ${C.debt}</span>` : ''}
        <span class="tag heat" onclick="explain('hitze')">Hitze ${pips(C.heat, 6)}</span>
        ${G.companions.includes('bror') || C.stone ? `<span class="tag stn" onclick="explain('stein')">Stein ${pips(C.stone, 4)}</span>` : ''}
        ${C.petrified ? '<span class="tag pet">Versteinert</span>' : ''}${C.petrifyNext ? '<span class="tag pet">Bald versteinert</span>' : ''}
        ${C.oath ? `<span class="tag heat">Angriffe +${C.oath}</span>` : ''}
        ${C.mut ? `<span class="tag mut" onclick="explain('mut')">Mut ${C.mut}</span>` : ''}${C.ruhe ? `<span class="tag blk" onclick="explain('ruhe')">Ruhe ${C.ruhe}</span>` : ''}
        ${C.weak ? `<span class="tag weak" onclick="explain('schwaeche')">Schwäche ${C.weak}</span>` : ''}${C.vuln ? `<span class="tag vul" onclick="explain('verwundbar')">Verwundbar ${C.vuln}</span>` : ''}
        ${C.frost ? `<span class="tag frost" onclick="explain('frost')">Frost ${C.frost}</span>` : ''}${C.drawMalus ? `<span class="tag weak" onclick="explain('faden')">Faden ${C.drawMalus}</span>` : ''}
        ${Object.keys(C.powers).map(k => `<span class="tag power" onclick="explainPower('${k}')">✦ ${powerName(k)}${C.powers[k] > 1 ? ' ×' + C.powers[k] : ''}</span>`).join('')}
      </div>
    </div>

    ${C.enemies.map((e, i) => {
      const x = xs[i], it = intentLabel(e);
      const hits = shownDef && e.hp > 0 && shownDef.type === 'Angriff' && (shownDef.aoe || C.target === i);
      const pd = hits ? Math.min(e.hp, Math.max(0, previewDamage(shownDef, e) - e.block)) : 0;
      const big = e.sprite === 'bear';
      return `<div class="actor enemy ${e.hp <= 0 ? 'dead' : ''} ${C.target === i && e.hp > 0 ? 'target' : ''}" data-enemy="${i}" style="left:${x}%;top:50%;width:${big ? 18 : 11}%;height:${big ? 29 : 26}%" onclick="enemyInfo(${i})"><div class="spr">${SPRITES[e.sprite]}<img class="gegner-bild" src="assets/gegner/${e.key}.jpg" alt="" onload="this.parentNode.classList.add('hat-bild')" onerror="this.remove()"></div></div>
        ${e.hp > 0 ? `<div class="intent ${it.cls}" style="left:${x}%;top:15%" onclick="enemyInfo(${i})"><span class="ico">${it.cls === 'atk' ? '⚔' : it.cls === 'def' ? '⛨' : '◎'}</span> ${it.txt}</div>
        <div class="hpbox" data-enemy="${i}" style="left:${x}%;top:51%" onclick="enemyInfo(${i})">
          <div class="hpname"><span>${e.name}</span>${pd ? `<span style="color:var(--gold)">${pd >= e.hp ? 'tödlich' : '−' + pd}</span>` : ''}</div>
          <div class="bar"><div class="fillr" style="width:${e.hp / e.maxHp * 100}%"></div>${pd ? `<div class="prev" style="left:${(e.hp - pd) / e.maxHp * 100}%;width:${pd / e.maxHp * 100}%"></div>` : ''}<div class="lbl">${e.hp}/${e.maxHp}</div></div>
          <div class="tags">${e.block ? `<span class="tag blk">Block ${e.block}</span>` : ''}${e.vuln ? `<span class="tag vul" onclick="event.stopPropagation();explain('verwundbar')">Verwundbar ${e.vuln}</span>` : ''}${e.weak ? `<span class="tag weak" onclick="event.stopPropagation();explain('schwaeche')">Schwäche ${e.weak}</span>` : ''}${e.frost ? `<span class="tag frost" onclick="event.stopPropagation();explain('frost')">Frost ${e.frost}</span>` : ''}${e.mut ? `<span class="tag mut" onclick="event.stopPropagation();explain('mut')">Mut ${e.mut}</span>` : ''}${e.trait ? `<span class="tag trait" onclick="event.stopPropagation();toast('${(e.traitText || '').replace(/'/g, '’')}')">${{ raub: 'Raub', wut: 'Wut', auge: 'Adlerauge' }[e.trait] || 'Eigenart'}</span>` : ''}${e.phase2 ? `<span class="tag trait">Phase ${e.phase}/2</span>` : ''}</div>
        </div>` : ''}`;
    }).join('')}

    <div class="pilebar left"><button class="pile" onclick="openPile('draw')" aria-label="Nachziehstapel">Stapel<span class="n">${C.draw.length}</span></button><div class="orb">${C.energy}/${C.maxEnergy}</div></div>
    <div class="hand" id="hand">${C.hand.map((inst, i) => {
      const c = cardDef(inst), ok = canPlay(i);
      const mid = (total - 1) / 2, off = i - mid, rot = off * Math.min(4, 20 / Math.max(4, total)), yd = Math.abs(off) * 3;
      const d = previewDamage(c, target), b = previewBlock(c);
      const prev = [d ? (c.aoe ? 'alle ' : '') + d : '', b.block ? '+' + b.block + ' Block' : '', b.stone ? '+' + b.stone + ' Stein' : ''].filter(Boolean).join(' · ');
      return `<div class="cardslot ${SEL === i ? 'sel' : ''} ${ok ? 'ok' : ''}" data-i="${i}" style="margin-left:${i ? overlap / 2 : 0}px;margin-right:${i < total - 1 ? overlap / 2 : 0}px;--rot:${rot}deg;--yd:${yd}px;z-index:${15 + i}"
        >${cardHTML(inst, 'sm', { off: !ok, prev })}</div>`;
    }).join('')}</div>
    <div class="pilebar right"><button class="btn red endturn" onclick="endTurnUI()" ${C.over || C.pending ? 'disabled' : ''}>Zug beenden</button>
      <div style="display:flex;gap:.5em"><button class="pile" onclick="openPile('exhaust')" aria-label="Verbraucht">Weg<span class="n">${C.exhaust.length}</span></button>
      <button class="pile" onclick="openPile('discard')" aria-label="Ablagestapel">Ablage<span class="n">${C.discard.length}</span></button></div></div>
    ${C.hand.length && C.turn === 1 && !G.flags.dragHint ? '<div class="hint">Karten ziehen: Angriffe auf einen Gegner, alles andere nach oben</div>' : ''}`;
  startFx();
  bindDrag();
  if (COACH) coachRestore();
  else if (C.turn === 1) coach('kampf', TUTORIAL.kampf);
  else if (C.heat >= 3 && !(G.tut || {}).hitze) coach('hitze', [{ sel: '.tag.heat', t: 'Hitze', x: 'Funke-Karten heizen auf. Ab <b>4</b> werden manche stärker. Endet dein Zug bei <b>5 oder mehr</b>, verbrennst du dich: −2 Max-LP bis zur Rast. Wärmeblase und Funke dämpfen kühlen.' }]);
  else if (C.turn === 3 && !(G.tut || {}).stapel) coach('stapel', [{ sel: '.pilebar.left .pile', t: 'Stapel', x: 'Links dein <b>Nachziehstapel</b>, rechts die <b>Ablage</b>. Ist der Stapel leer, wird die Ablage neu gemischt. Antippen zeigt, was drin ist.' }]);
  else if (C.debt && !(G.tut || {}).schuld) coach('schuld', [{ sel: '.tag.debt', t: 'Schuld – ein Beispiel', x: 'Du hast einen Schwur gespielt, zum Beispiel <b>„Schwur der Wacht“: 20 Schaden, Schuld 5</b>. Jetzt steht hier <b>Schuld 5</b>. Zu Beginn deines <b>nächsten</b> Zuges verlierst du 5 LP – Block schützt nicht. Starke Karten jetzt, bezahlen später.' }]);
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
function endTurnUI() { if (!C || C.over) return; SEL = null; endTurn(); renderCombat(); }
function duo(k) { if (!C) return; if (!canDuo(k)) { const cp = COMPANIONS[k]; toast(`${cp.name}: ${cp.duo} – ${cp.duoText} ${cp.hint}`); return; } triggerDuo(k); renderCombat(); }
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
  hitze: 'Hitze: Endet dein Zug bei 5 oder mehr, überhitzt der Funke: −2 Max-LP bis zur nächsten Rast. Manche Funke-Karten werden ab Hitze 4 stärker. Wärmeblase, Funke dämpfen und Funke entfesseln senken die Hitze.',
  stein: 'Stein: Jede Wache-Karte gibt +1. Bei 4 bist du im nächsten Zug versteinert: keine Angriffe, aber 10 Stein-Block.',
  steinblock: 'Stein-Block verfällt nicht am Zugende. Er wird nach deinem normalen Block verbraucht.',
  verwundbar: 'Verwundbar: Das Ziel nimmt 25 % mehr Schaden. Sinkt nach jeder seiner Aktionen um 1.'
};
function explain(k) { toast(EXPLAIN[k]); }

// Gespielte Karte: kurz groß in der Mitte, dann weg (wie in Slay the Spire)
function playGhost(inst) {
  const st = stage(); if (!st) return;
  const g = document.createElement('div'); g.className = 'playghost';
  const c = cardDef(inst);
  g.innerHTML = cardHTML(inst, 'md') + `<div class="ghostburst t-${{ Angriff: 'atk', Block: 'blk', Fertigkeit: 'skl' }[c.type] || 'skl'}"></div>`;
  st.appendChild(g);
  setTimeout(() => g.remove(), 750);
}
