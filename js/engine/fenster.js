// Fenster über der Bühne: Belohnung, Rast, Deck, Chronik, Stapel, Info, Weltkarte
function overlay(id, title, body, buttons, noClose) {
  closeOverlay(id);
  const ov = document.createElement('div'); ov.className = 'overlay'; ov.id = id;
  ov.innerHTML = `<div class="panel"><div class="ov-head"><span class="h">${title}</span>${noClose ? '' : `<button class="btn small" onclick="closeOverlay('${id}')">Schließen</button>`}</div>
    <div class="ov-body">${body}</div><div class="choices" style="justify-content:flex-end"></div></div>`;
  const box = ov.querySelector('.choices');
  (buttons || []).forEach(b => { const el = document.createElement('button'); el.className = 'btn' + (b.red ? ' red' : ''); el.textContent = b.text; el.onclick = b.action; if (b.disabled) el.disabled = true; box.appendChild(el); });
  stage().appendChild(ov);
  return ov;
}
function closeOverlay(id) { const o = $(id); if (o) o.remove(); }
function openInfo2(title, html, btn, fn, btn2) {
  overlay('ov-info', title, html, [{ text: btn2, action: () => closeOverlay('ov-info') }, { text: btn, red: true, action: () => { closeOverlay('ov-info'); fn(); } }], true);
}
function openInfo(title, html, btn, fn) { overlay('ov-info', title, html, [{ text: btn, red: true, action: () => { closeOverlay('ov-info'); fn(); } }], true); }

// ---------- Kartenwahl nach dem Sieg ----------
function rollRewards(elite) {
  const pool = Object.keys(CARDS).filter(id => { const c = CARDS[id]; return G.factions.includes(c.faction) && !['basis', 'ballast'].includes(c.rarity); });
  const w = elite ? { common: 0, uncommon: 60, rare: 40 } : { common: 60, uncommon: 30, rare: 10 };
  const picks = [];
  let guard = 0;
  while (picks.length < 3 && guard++ < 200) {
    const r = rnd() * 100; const rar = r < w.common ? 'common' : r < w.common + w.uncommon ? 'uncommon' : 'rare';
    const cands = pool.filter(id => CARDS[id].rarity === rar && !picks.includes(id));
    if (cands.length) picks.push(cands[Math.floor(rnd() * cands.length)]);
  }
  return picks;
}
function openReward(elite, done, title) {
  const picks = rollRewards(elite);
  const RL = { common: 'GEWÖHNLICH', uncommon: 'UNGEWÖHNLICH', rare: 'SELTEN' };
  const el = document.createElement('div'); el.className = 'reward-screen'; el.id = 'ov-reward';
  el.innerHTML = `<h2>${title || (elite ? 'ELITE BEZWUNGEN' : 'SIEG')}</h2><div class="sub">Wähle eine Karte für dein Deck</div>
    <div class="reward-row">${picks.map(id => { const r = CARDS[id].rarity; return `<button class="pick reward-card r-${r}" data-id="${id}"><span class="halo"></span>${cardHTML({ id, up: false }, 'lg')}<span class="rlabel">${RL[r] || ''}</span></button>`; }).join('')}</div>
    <button class="btn skip">Überspringen</button>`;
  stage().appendChild(el);
  let busy = false;
  const finish = id => { if (busy) return; busy = true;
    if (id) { G.deck.push({ id, up: false }); addChronik(`Neue Karte: ${CARDS[id].name}.`); }
    saveGame();
    if (!id) { el.remove(); return done(); }
    el.classList.add('chosen');
    const pc = el.querySelector(`[data-id="${id}"]`); pc.classList.add('pick-it');
    const sr = el.getBoundingClientRect(), r = pc.getBoundingClientRect();
    const dx = sr.left + sr.width / 2 - (r.left + r.width / 2), dy = sr.top + sr.height * 0.45 - (r.top + r.height / 2);
    pc.style.transform = `translate(${dx}px, ${dy}px) scale(1.25)`;
    el.insertAdjacentHTML('beforeend', `<div class="burst r-${CARDS[id].rarity}"></div><div class="added">${CARDS[id].name.toUpperCase()} · INS DECK GELEGT</div>`);
    setTimeout(() => { el.classList.add('leaving'); }, 1300);
    setTimeout(() => { el.remove(); done(); }, 1700); };
  window._rw = finish;
  setTimeout(() => coach('belohnung', TUTORIAL.belohnung), 700);
  sfx('reward');
  el.querySelectorAll('.reward-card').forEach(b => b.onclick = () => finish(b.dataset.id));
  el.querySelector('.skip').onclick = () => finish(null);
}

// ---------- Rast: heilen, Karte entfernen, Karte verbessern ----------
// Lagerfeuer: ein Satz pro Gefährte, abhängig von den Entscheidungen
function campfireLines() {
  const L = [];
  L.push(G.knowledge.gesetz_der_brache ? 'Astrid poliert ihren Schild und sagt lange nichts. „Vierzig Jahre Brache. Und jetzt laufen wir selbst hindurch.“' : 'Astrid zählt die Wagen, zweimal. „Solange ich zählen kann, leben wir.“');
  if (G.flags.saved_bror) L.push('Bror hält die Hand viel zu nah ans Feuer. „Bei uns wärmt der Stein. Euer Feuer frisst sich selbst auf. Das ist traurig und schön.“');
  if (G.companions.includes('odr')) L.push('Odr ölt seine Eule. „Sie hat in vierzig Jahren nicht ein Mal gelogen. Das unterscheidet sie von ihren Erbauern.“');
  if (G.flags.andvari) L.push('Andvari sitzt am weitesten vom Feuer entfernt. „Zu viel Feuer hat mein Volk getötet. Zu wenig wird eures töten.“');
  if (G.flags.ylva === 'verschont') L.push('Jemand fragt leise, warum die Bannerträgerin am Südhang nicht geschossen hat. Niemand weiß es.');
  return L;
}
function openRest(opt) {
  restAt();
  const btns = [
    { text: `Heilen (+${opt.heal} LP)`, red: true, action: () => { G.hp = Math.min(maxHpEff(), G.hp + opt.heal); closeOverlay('ov-rest'); saveGame(); opt.onDone(); } },
    { text: 'Eine Karte entfernen', action: () => pickCard('Welche Karte soll aus dem Deck?', () => true, i => { const c = G.deck.splice(i, 1)[0]; addChronik(`Karte entfernt: ${CARDS[c.id].name}.`); closeOverlay('ov-rest'); saveGame(); opt.onDone(); }) }
  ];
  if (opt.upgrade) btns.push({ text: 'Eine Karte verbessern', action: () => pickCard('Welche Karte verbessert Odr?', c => !c.up && CARDS[c.id].up, i => { G.deck[i].up = true; addChronik(`Odr verbessert: ${CARDS[G.deck[i].id].name}.`); closeOverlay('ov-rest'); saveGame(); opt.onDone(); }) });
  setTimeout(() => coach('rast', TUTORIAL.rast), 50);
  overlay('ov-rest', 'Rast am Lagerfeuer', `<p>Eine Nacht an einem warmen Ort. ${EFF('Auszehrung endet')} ${EFF('Kranke −4')}</p>${nextBanter() || campfireLines().slice(0, 2).map(l => `<p class="campfire">${l}</p>`).join('')}<p>Wofür nutzt du die Rast?</p>
    <p class="note">LP ${G.hp}/${maxHpEff()} · Deck ${G.deck.length} Karten${G.deck.some(c => CARDS[c.id].type === 'Ballast') ? ' · mit Ballast' : ''}</p>`, btns, true);
}
function pickCard(title, filter, fn) {
  window._pc = i => { closeOverlay('ov-pick'); fn(i); };
  overlay('ov-pick', title, `<div class="cardgrid">${G.deck.map((c, i) => filter(c) ? `<button class="pick" onclick="window._pc(${i})">${cardHTML(c, 'sm')}</button>` : '').join('')}</div>`, []);
}

// ---------- Ansichten ----------
function openDeck() {
  const sorted = G.deck.slice().sort((a, b) => (CARDS[a.id].name > CARDS[b.id].name ? 1 : -1));
  overlay('ov-deck', `Deck (${G.deck.length})`, `<div class="cardgrid">${sorted.map(c => cardHTML(c, 'sm')).join('')}</div>
    <details style="margin:.4em 0"><summary class="t" style="cursor:pointer;color:var(--gold)">Regeln & Begriffe</summary>${Object.values(EXPLAIN).map(t => `<p style="margin:.3em 0;font-size:.88em">${t}</p>`).join('')}
      <p style="margin:.3em 0;font-size:.88em">Ballast: Kommt durch Hunger, Kälte-Sucht, Zweifel oder Loki ins Deck und lässt sich nur bei einer Rast entfernen.</p>
      <p style="margin:.3em 0;font-size:.88em">Einmalig: Die Karte ist nach dem Ausspielen für den Rest des Kampfes weg.</p>
      <p style="margin:.3em 0;font-size:.88em">Boss-Wut: Ab Zug 5 legt ein Boss jeden Zug 3 Schaden nach.</p></details>
    ${G.relics.length ? `<p><b class="t">Relikte:</b> ${G.relics.map(r => `<span class="effect" title="${RELICS[r].text}">${RELICS[r].name} – ${RELICS[r].text}</span>`).join(' ')}</p>` : ''}`, []);
}
function openPile(which) {
  const list = which === 'draw' ? C.draw.slice().sort((a, b) => (a.id > b.id ? 1 : -1)) : which === 'discard' ? C.discard : C.exhaust;
  const name = { draw: 'Nachziehstapel (sortiert)', discard: 'Ablagestapel', exhaust: 'Verbraucht' }[which];
  overlay('ov-pile', `${name} (${list.length})`, `<div class="cardgrid">${list.map(c => cardHTML(c, 'sm')).join('') || '<p>Leer.</p>'}</div>`, []);
}
function openChronik() {
  const k = Object.keys(G.knowledge);
  overlay('ov-chr', 'Chronik der Karawane', `<div class="chronik">${G.chronik.map(e => `<p>${e}</p>`).join('')}</div>
    ${k.length ? `<p class="t" style="color:var(--frost)">Kreuz-Wissen</p><p>${k.map(x => `<span class="effect">${KNOWLEDGE_LABELS[x] || x}</span>`).join(' ')}</p>` : ''}`, []);
}

// ---------- Weltkarte (echte Pergamentkarte, Route nur bis zum aktuellen Ort) ----------
let mapS = 0.6, mapX = 0, mapY = 0, mapDrag = null;
function openMap() {
  const st = G.station;
  const paths = ROUTE_SEGMENTS.slice(0, st).map(r => `<path d="${r.path}" fill="none" stroke="rgba(255,235,195,.55)" stroke-width="7" stroke-linecap="round"/><path d="${r.path}" fill="none" stroke="#a82626" stroke-width="4" stroke-dasharray="10 6" stroke-linecap="round"/>`).join('');
  const pins = MAP_NODES.map(n => { const cls = n.actOrder === st ? 'current' : n.actOrder < st ? 'visited' : '';
    return `<button class="mpin ${cls}" style="left:${n.x}px;top:${n.y}px" onclick="mapInfo('${n.id}')"><i></i><span>${n.name}</span></button>`; }).join('');
  overlay('ov-map', `Weltkarte · Tag ${G.day} · ${G.km} von 380 km`, `<div class="mapwrap"><div class="mapvp" id="mapvp"><div class="mapstage" id="mapstage"><img src="${MAP_IMAGE_SRC}" alt="Weltkarte von Urðgrund"><svg viewBox="0 0 1376 768">${paths}</svg>${pins}</div>
    <div class="mapctl"><button class="btn small" onclick="mapZoom(1.25)">+</button><button class="btn small" onclick="mapZoom(.8)">−</button><button class="btn small" onclick="mapCenter()">Zentrieren</button></div></div>
    <div class="mapside panel" id="mapside"></div></div>`, []);
  const ov = $('ov-map'); ov.querySelector('.panel').style.maxWidth = '70em'; ov.querySelector('.panel').style.height = '100%';
  ov.querySelector('.ov-body').style.display = 'flex'; ov.querySelector('.ov-body').style.flex = '1';
  const vp = $('mapvp');
  vp.addEventListener('pointerdown', e => { if (e.target.closest('.mpin,.mapctl')) return; mapDrag = { x: e.clientX - mapX, y: e.clientY - mapY }; });
  vp.addEventListener('pointermove', e => { if (!mapDrag) return; mapX = e.clientX - mapDrag.x; mapY = e.clientY - mapDrag.y; mapApply(); });
  ['pointerup', 'pointerleave', 'pointercancel'].forEach(t => vp.addEventListener(t, () => { mapDrag = null; }));
  vp.addEventListener('wheel', e => { e.preventDefault(); mapZoom(e.deltaY < 0 ? 1.12 : .89); }, { passive: false });
  setTimeout(mapCenter, 20);
  mapInfo((MAP_NODES.find(n => n.actOrder === st) || MAP_NODES[0]).id);
}
function mapApply() { const m = $('mapstage'); if (m) m.style.transform = `translate(${mapX}px,${mapY}px) scale(${mapS})`; }
function mapZoom(f) { mapS = Math.max(.3, Math.min(2.2, mapS * f)); mapApply(); }
function mapCenter() { const vp = $('mapvp'); if (!vp) return; const n = MAP_NODES.find(x => x.actOrder === G.station) || MAP_NODES[0];
  mapS = Math.max(.35, Math.min(1, vp.clientWidth / 900)); mapX = vp.clientWidth / 2 - n.x * mapS; mapY = vp.clientHeight / 2 - n.y * mapS; mapApply(); }
function mapInfo(id) {
  const n = MAP_NODES.find(x => x.id === id), seen = n.actOrder <= G.station;
  $('mapside').innerHTML = `<div class="kicker">${n.actOrder === G.station ? 'AKTUELLER STANDORT' : seen ? 'BEREIST' : 'LEGENDE'}</div><div class="h">${n.name}</div>
    <p class="note">${n.day} · ${n.dist} · ${n.region}</p><p>${seen ? n.dossierVisited : n.dossierUnknown}</p>`;
}
