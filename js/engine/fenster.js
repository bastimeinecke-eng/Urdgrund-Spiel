// Fenster über der Bühne: Belohnung, Rast, Deck, Chronik, Stapel, Info, Weltkarte
function overlay(id, title, body, buttons, noClose) {
  if (typeof goetter === 'function' && v14()) { title = goetter(title); body = goetter(body); }
  closeOverlay(id);
  const ov = document.createElement('div'); ov.className = 'overlay'; ov.id = id;
  if (!noClose) ov.addEventListener('click', e => { if (e.target === ov) closeOverlay(id); });   // UX-31: Tippen außerhalb schließt
  ov.innerHTML = `<div class="panel"><div class="ov-head"><span class="h">${title}</span>${noClose ? '' : `<button class="btn small" onclick="closeOverlay('${id}')">Schließen</button>`}</div>
    <div class="ov-body">${body}</div><div class="choices" style="justify-content:flex-end"></div></div>`;
  const box = ov.querySelector('.choices');
  (buttons || []).forEach(b => { const el = document.createElement('button'); el.className = 'btn' + (b.red ? ' red' : '') + (b.cls ? ' ' + b.cls : ''); if (typeof G !== 'undefined' && G && /\d (Vorr|Max-LP|LP)/.test(b.text)) el.innerHTML = mitZeichen(b.text); else el.textContent = b.text; el.onclick = b.action; if (b.disabled) el.disabled = true; box.appendChild(el); });
  stage().appendChild(ov);
  return ov;
}
function closeOverlay(id) { const o = $(id); if (o) o.remove(); }
function openInfo2(title, html, btn, fn, btn2) {
  if (!btn2) return openInfo(title, html, btn, fn);   // sonst stand da ein leerer Knopf, der das Ergebnis verschluckte (Würfelspiel, Test Bruder, 24.12.2026)
  overlay('ov-info', title, html, [{ text: btn2, action: () => closeOverlay('ov-info') }, { text: btn, red: true, action: () => { closeOverlay('ov-info'); fn(); } }], true);
}
function openInfo(title, html, btn, fn) { overlay('ov-info', title, html, [{ text: btn, red: true, action: () => { closeOverlay('ov-info'); fn(); } }], true); }

// ---------- Kartenwahl nach dem Sieg (2.0: Seltenheit mit Ausgleich, Runenfassung, Beute) ----------
function cardLocked(id) { return !!(G.winter && typeof metaLocked === 'function' && metaLocked(id)); }
function rewardPool() {
  if (einfach()) return einfachPool();
  const kk = G.klasse || 'kari';
  if (kk !== 'kari') return KLASSEN[kk].pool().filter(id => !cardLocked(id));
  return Object.keys(CARDS).filter(id => { const c = CARDS[id];
    if (karteFremd(id, kk) || c.geschichte) return false;
    if (['basis', 'ballast', 'story'].includes(c.rarity)) return false;
    if (c.abStation != null && (G.station || 0) < c.abStation) return false;
    if (c.comp) return !einfach() && G.companions.includes(c.comp) && !cardLocked(id);
    return G.factions.includes(c.faction) && !cardLocked(id); });
}
// kind: false/'normal', true/'elite', 'shop', 'boss'
const imZweitenAkt = () => !!(G.flags.akt2 || (G.winter && G.winter.floor >= AKT2_AB));   // ab hier sind manche Karten schon verbessert
function wahlSchema() {
  const n = k => G.deck.filter(c => KARI39[c.id] && KARI39[c.id].g === k && c.id !== 'urdfunke').length, frei = G.companions.includes('bror') && rnd() < .5 ? 'stein' : '', offen = BUILDS39.filter(kann);
  if (offen.length < 2) return [offen[0], offen[0], frei];
  const h = n('hitze'), t = n('trotz'), mein = h === t ? G.flags.build39 || 'hitze' : h > t ? 'hitze' : 'trotz', wahl = G.flags.wahlen39 || 0;
  return [mein, mein, wahl % 2 ? frei : mein === 'hitze' ? 'trotz' : 'hitze'];
}
// In Akt I gibt es bis zum Boss mindestens zehn Kartenwahlen, auch auf dem kurzen Weg (Entwickler, 24.12.2026: „ob die Anzahl der Karten ausreicht“). Wer zurückliegt, wählt nach einem Kampf zweimal.
const WAHL_SOLL = [1, 2, 5, 7, 9];
function wahlFehlt() { if (v14()) return false; const s = G.station || 0; return einfach() && G.kann && !G.flags.akt2 && s < 5 && hatBuild() && (G.flags.wahlen39 || 0) < WAHL_SOLL[s]; }
// Anteil schlichter Karten bei Eliten und Händlern je Akt (S-79, Entwickler, 28.12.2026). Vorher 0: Funkenmesser, Heißes Eis und fünf weitere Glut-Karten kamen nie vor. Vorbild Slay the Spire: 50 % (slaythespire.wiki.gg). Dafür sind die Eliten in reise.js etwas härter
const ANGEBOT14 = { schlicht: { 1: .4, 2: 0 } };   // [Wert] Test: WERTE="ANGEBOT14.schlicht[1]=.5" node tests/umbau_akt1.js …
function rollRewards(kind) {
  if (kind === true) kind = 'elite';
  const pool = rewardPool();
  const base = kind === 'boss' ? { rare: 100, unc: 0 } : kind === 'elite' ? { rare: 10, unc: 40 } : kind === 'shop' ? { rare: 9, unc: 37 } : { rare: 3, unc: 37 };
  const picks = [];
  if (einfach() && (kind === 'boss' || kind === 'selten')) { const P = seltenePool().map(id => ({ id, up: false })); P.forEach(p => typeof metaSee === 'function' && metaSee(p.id)); return P; }
  // Geschichte (S-44): Zwei von drei Karten gehören zu dem Build, von dem du am meisten hast, die dritte ist abwechselnd der andere Build oder frei.
  // Gewöhnliche sind schlicht, ungewöhnliche bauen auf (ab der Rabenbucht 45 %), seltene gibt es beim Boss, beim Händler und ab Akt II.
  if (einfach()) {
    const spaet = aktJetzt() > 1, rar = kind === 'shop' ? .25 : spaet ? (kind === 'elite' ? .12 : .04) : 0, sch = ANGEBOT14.schlicht[aktJetzt()] || 0, unc = kind === 'elite' || kind === 'shop' ? 1 - rar - sch : spaet || (G.station || 0) >= 1 ? .45 : 0, b = meinBuild();
    const schema = kind === 'shop' ? [b, rnd() < .5 ? b : ''] : hatBuild() ? wahlSchema() : ['', '', ''], da = id => G.deck.filter(c => c.id === id).length;
    schema.forEach(g0 => { const z = rnd(), will = z < rar ? 'rare' : z < rar + unc ? 'uncommon' : 'common';
      const ok = (g, r) => k39(g, r === 'rare').filter(id => stufe(id) === r && !picks.some(p => p.id === id) && !(CARDS[id].type === 'Kraft' && da(id)) && da(id) < (r === 'common' ? 4 : 2) && (hatBuild() || !FACHWORT.includes(id)));
      const g = g0 || '', L = [[g, will], ...(sch && will === 'common' ? [[b, will]] : []), [g, 'uncommon'], [g, 'common'], ['', will], ['', 'common'], ['', 'uncommon']].map(x => ok(...x)).find(l => l.length); if (!L) return;
      const M = L.filter(id => !(G.letzteWahl || []).includes(id)), T = M.length && will !== 'common' ? M : L, id = T[Math.floor(rnd() * T.length)];
      picks.push({ id, up: spaet && !!CARDS[id].up && rnd() < .3 }); });
    if (kind !== 'shop') G.letzteWahl = picks.map(p => p.id);
    picks.forEach(p => typeof metaSee === 'function' && metaSee(p.id));
    return picks;
  }
  const frei = pool;
  let guard = 0;
  while (picks.length < 3 && guard++ < 200) {
    const rareCh = Math.max(0, base.rare + (kind === 'boss' ? 0 : (G.pity || 0)));
    const r = rnd() * 100; const rar = r < rareCh ? 'rare' : r < rareCh + base.unc ? 'uncommon' : 'common';
    let cands = frei.filter(id => CARDS[id].rarity === rar && !picks.some(p => p.id === id));
    if (!cands.length) cands = frei.filter(id => !picks.some(p => p.id === id));
    if (!cands.length) break;
    cands = wahlGemischt(wahlErlaubt(cands, G.deck, G.letzteWahl), picks.map(p => p.id));
    if (!picks.length && kind !== 'shop') cands = wahlPassend(cands, G.klasse || 'kari', G.deck);
    const id = cands[Math.floor(rnd() * cands.length)];
    if (kind !== 'boss') { if (CARDS[id].rarity === 'rare') G.pity = -5; else if (CARDS[id].rarity === 'common') G.pity = Math.min(40, (G.pity || 0) + 1); }
    picks.push({ id, rune: rnd() < 1 / 60, up: imZweitenAkt() && !!CARDS[id].up && rnd() < .3 });
  }
  if (kind !== 'shop') G.letzteWahl = picks.map(p => p.id);
  picks.forEach(p => typeof metaSee === 'function' && metaSee(p.id));
  return picks;
}
function randomRelic(tiers) {
  if (einfach() && (G.station || 0) < 5 && !tiers.includes('boss')) { const p = AKT1_RELIKTE.filter(k => !G.relics.includes(k) && (!RELIKT_IDEE[k] || kann(RELIKT_IDEE[k])) && (k !== 'odrs_eule' || G.companions.includes('odr'))); return p.length ? p[Math.floor(rnd() * p.length)] : null; }
  const pool = Object.keys(RELICS).filter(k => { const r = RELICS[k]; return !r.story && !(k === 'basaltring' && einfach() && !G.deck.some(c => CARDS[c.id] && /festen Block/.test(cardDef(c).text(cardDef(c))))) && !(einfach() && (k === 'surts_glut' || k === 'kesselring')) && (!einfach() || (G.station || 0) >= 5 || AKT1_RELIKTE.includes(k)) && !(einfach() && RELIKT_IDEE[k] && !kann(RELIKT_IDEE[k])) && reliktPasst(k, G.klasse || 'kari') && tiers.includes(r.tier) && !G.relics.includes(k) && !(G.winter && typeof metaLocked === 'function' && metaLocked('r:' + k)); });
  return pool.length ? pool[Math.floor(rnd() * pool.length)] : null;
}
// Boss-Relikte der Geschichte: Eins gibt +1 Energie und hat einen Nachteil, die anderen sind anders stark. Zwei Energie-Relikte gibt es nie, dauerhaft sind höchstens 4 Energie möglich (Entwickler, 24.12.2026)
function bossRelikte() {
  const L = (hatEnergieRelikt() ? [] : ['fimbulherz', 'zahltag']).concat(G.relics.includes('ymirs_zahn') ? [] : ['ymirs_zahn']);
  for (let k = 0; k < 40 && L.length < 3; k++) { const r = randomRelic(['rare']) || randomRelic(['uncommon', 'common']); if (r && !L.includes(r)) L.push(r); }
  return L;
}
function rollRelicTier() { const r = rnd(); return r < 0.5 ? ['common'] : r < 0.83 ? ['uncommon'] : ['rare']; }
function randomPotion() { const ks = Object.keys(POTIONS).filter(k => !POTIONS[k].story); return ks[Math.floor(rnd() * ks.length)]; }
// Beute nach dem Sieg: Elite garantiert ein Relikt, Tränke mit steigender Chance
function rollLoot(kind) {
  const loot = [];
  if (v14()) { const n = LOHN[kind] || 0; if (n) { brisingDazu(n); loot.push({ t: 'Brising', name: `+${n}`, text: `du hast ${G.supplies}`, cls: 'l-relic' }); } return loot; }   // Relikte nur aus Truhen und vom Endgegner
  const kampf = typeof FIGHT !== 'undefined' && FIGHT || {};   // Relikte verdient man nur im Kampf (Entwickler, 23.12.2026): Elites und Kämpfe mit relikt: true
  if (kind === 'elite' || einfach() && kampf.relikt) { const r = einfach() && RELICS[kampf.reliktId] && !G.relics.includes(kampf.reliktId) ? kampf.reliktId : randomRelic(rollRelicTier()) || randomRelic(['common', 'uncommon', 'rare']); if (r && gainRelic(r)) loot.push({ t: 'Relikt', name: RELICS[r].name, text: reliktText(r), cls: 'l-relic', bild: r }); }
  if (kind !== 'boss' && !einfach()) {   // Tränke gibt es nur noch im Winterlauf
    if (rnd() * 100 < (G.potionChance || 40) + (kind === 'elite' ? 20 : 0)) {
      const p = randomPotion();
      if (gainPotion(p)) loot.push({ t: 'Trank', name: POTIONS[p].name, text: POTIONS[p].text, cls: 'l-potion' });
      G.potionChance = Math.max(10, (G.potionChance || 40) - 10);
    } else G.potionChance = Math.min(90, (G.potionChance || 40) + 10);
  }
  return loot;
}
// Keine Karte genommen: Schleifstein. Drei Steine verbessern eine Karte (Entwickler 21.12.2026: Überspringen soll sich lohnen).
function schleifstein(done) {
  if (einfach()) {   // Schleifen ohne Sammeln: keine Karte genommen, dafür wird sofort eine besser
    const kann = c => !c.up && CARDS[c.id].up; if (!G.deck.some(kann)) return done();
    return pickCard('Welche Karte verbesserst du?', kann, i => { G.deck[i].up = true; kartenEreignis(G.deck[i].id, 'up'); saveGame(); toast(`${CARDS[G.deck[i].id].name} ist jetzt besser.`); done(); }, true);
  }
  G.schleif = (G.schleif || 0) + 1;
  const kann = c => !c.up && CARDS[c.id].up;
  if (G.schleif < 3 || !G.deck.some(kann)) { saveGame(); toast(`Schleifstein ${Math.min(3, G.schleif)}/3`); return done(); }
  G.schleif -= 3;
  pickCard('Drei Schleifsteine: Welche Karte wird besser?', kann, i => { G.deck[i].up = true; kartenEreignis(G.deck[i].id, 'up'); saveGame(); done(); }, true);
}
function openReward(kind, done, title) {
  if (kind === true) kind = 'elite'; if (!kind) kind = 'normal';
  if (kind === 'boss' && !openReward._relicDone) {
    const opts = einfach() ? bossRelikte() : []; if (!einfach()) for (let k = 0; k < 40 && opts.length < 3; k++) { const r = randomRelic(['boss']); if (r && !opts.includes(r)) opts.push(r); }
    if (opts.length) {
      window._br = id => { if (typeof logbuch === 'function') logbuch('bossrelikt', { angeboten: opts, gewaehlt: id || null }); if (id) gainRelic(id); closeOverlay('ov-bossrelic'); openReward._relicDone = true; openReward(kind, done, title); openReward._relicDone = false; };
      return overlay('ov-bossrelic', 'Boss bezwungen · Wähle ein Relikt', `<div class="relic-row">${opts.map(r => `<button class="relic-pick" onclick="window._br('${r}')">${reliktMedaillon(r)}<b>${RELICS[r].name}</b><span>${reliktText(r)}</span></button>`).join('')}</div>`,
        [{ text: 'Keines nehmen', action: () => window._br(null) }], true);
    }
  }
  if (!v14() && (kind === 'elite' || kind === 'boss')) { const nb = einfach() ? 2 : NARBE; G.maxHp += nb; G.hp += nb; }
  const loot = rollLoot(kind);
  if (!v14() && (kind === 'elite' || kind === 'boss')) loot.unshift({ t: 'Narbe', name: `+${einfach() ? 2 : NARBE} Max-LP`, text: 'Was dich nicht umbringt.', cls: 'l-relic' });
  const picks = rollRewards(kind);
  if (einfach() && kind !== 'boss') G.flags.wahlen39 = (G.flags.wahlen39 || 0) + 1;
  const beste = einfach() ? besteKarte(picks.map(p => p.id)) : null;
  const RL = { common: 'GEWÖHNLICH', uncommon: 'UNGEWÖHNLICH', rare: 'SELTEN' };
  const sN = (G.schleif || 0) % 3;   // Schleifstein als vierter Platz in der Reihe (Art-Director 22.12.2026): spart eine Zeile, ist eine echte Wahl
  const schleifKnopf = einfach() ? `<button class="btn skip schleif-slot" aria-label="Keine Karte nehmen"><b>Weiter ohne Karte</b></button>` : `<button class="btn skip schleif-slot" aria-label="Keine Karte, Schleifstein nehmen"><b>Schleifstein</b><span class="steine">${[0, 1, 2].map(i => `<i class="${i < sN ? 'an' : i === sN ? 'neu' : ''}"></i>`).join('')}</span><small>Keine Karte nehmen. Drei Steine verbessern eine Karte.</small></button>`;
  const el = document.createElement('div'); el.className = 'reward-screen'; el.id = 'ov-reward';
  el.innerHTML = `<h2>${title || (kind === 'elite' ? 'ELITE BEZWUNGEN' : kind === 'boss' ? 'BOSS BEZWUNGEN' : 'SIEG')}</h2>
    ${loot.length ? `<div class="loot">${loot.map(l => `<span class="loot-item ${l.cls}${l.bild ? ' mit-bild' : ''}" title="${l.text}">${l.bild ? reliktMedaillon(l.bild) : ''}<b>${l.t}:</b> ${l.name}<i>${l.text}</i></span>`).join('')}</div>` : ''}
    <div class="sub">Wähle eine Karte für dein Deck</div>${sortenZeile()}
    <div class="reward-row">${picks.map(p => { const c = CARDS[p.id], r = stufe(p.id); return `<button class="pick reward-card r-${r} ${c.key ? 'is-key' : ''} ${p.rune ? 'is-rune' : ''}" data-id="${p.id}" data-rune="${p.rune ? 1 : ''}"><span class="halo"></span>${cardHTML({ id: p.id, up: p.up, rune: p.rune }, 'lg')}<span class="rlabel">${p.rune ? 'RUNENFASSUNG · ' : ''}${einfach() ? (sorteVon(p.id) === 'Wunden' ? 'WUNDEN' : BUILD_NAME[buildVon(p.id)]) || 'GRUNDKARTE' : c.key ? 'SCHLÜSSELKARTE' : RL[r] || ''}</span>${sortenMarke(p.id)}${einfach() && p.id === beste ? ratChip(kartenRat(p.id)) : ''}</button>`; }).join('')}${schleifKnopf}</div>`;
  if (einfach()) el.querySelector('.reward-row').after(el.querySelector('.schleif-slot'));   // klein unter die Karten, die schwächste Wahl zieht sonst den Blick (A-82)
  stage().appendChild(el);
  if (picks.some(p => stufe(p.id) === 'rare')) { el.classList.add('has-rare'); setTimeout(() => sfx('chime'), 300); }
  let busy = false;
  const finish = id => { if (busy) return; busy = true;
    if (typeof logbuch === 'function') logbuch('belohnung', { art: kind, angeboten: picks.map(p => p.id), gewaehlt: id || null });
    const pk = picks.find(p => p.id === id);
    const inst = id ? gainCard(id, !!(pk && pk.up), { rune: pk && pk.rune, wahl: true }) : null;
    if (einfach() && id && BUILDS39.includes(buildVon(id))) G.flags.build39 = buildVon(id);   // bei Gleichstand zählt, was du zuletzt genommen hast
    saveGame();
    if (!id) { el.remove(); return einfach() ? done() : schleifstein(done); }   // Geschichte: Schleifen ist der Lohn für den langen Weg und neue Builds, nicht für jeden Kampf (Entwickler, 23.12.2026)
    el.classList.add('chosen');
    const pc = el.querySelector(`[data-id="${id}"]`); pc.classList.add('pick-it');
    const sr = el.getBoundingClientRect(), r = pc.getBoundingClientRect();
    const dx = sr.left + sr.width / 2 - (r.left + r.width / 2), dy = sr.top + sr.height * 0.45 - (r.top + r.height / 2);
    pc.style.transform = `translate(${dx}px, ${dy}px) scale(1.25)`;
    el.insertAdjacentHTML('beforeend', `<div class="burst r-${stufe(id)}"></div><div class="added">${cardDef({ id }).name.toUpperCase()}${einfach() ? '' : ' · INS DECK GELEGT'}</div>`);
    setTimeout(() => { el.classList.add('leaving'); }, 1300);
    setTimeout(() => { el.remove(); tauschWahl(inst, done); }, 1700); };
  window._rw = finish;
  G.tut = G.tut || {}; G.tut.belohnung = true;   // UX-23: Erklärung steht im Panel, kein Fenster über den Karten
  sfx('reward');
  el.querySelectorAll('.reward-card').forEach(b => b.onclick = () => { const p = picks.find(x => x.id === b.dataset.id); karteGross({ id: p.id, up: p.up, rune: p.rune }, { neu: karteNeu(p.id), okText: 'Ins Deck', ok: () => finish(p.id) }); });   // immer gleich: antippen = groß ansehen, dann „Ins Deck“ (Entwickler, 23.12.2026)
  el.querySelector('.skip').onclick = () => finish(null);
}

// ---------- Rast: heilen, Karte entfernen, Karte verbessern ----------
// Lagerfeuer: ein Satz pro Gefährte, abhängig von den Entscheidungen
function campfireLines() {
  const L = [];
  L.push(G.knowledge.gesetz_der_brache ? 'Astrid poliert ihren Schild und sagt lange nichts. „Vierzig Jahre Brache. Und jetzt laufen wir selbst hindurch.“' : 'Astrid zählt die Schlitten, zweimal. „Solange ich zählen kann, leben wir.“');
  if (G.flags.saved_bror) L.push('Bror hält die Hand viel zu nah ans Feuer. „Bei uns wärmt der Stein. Euer Feuer frisst sich selbst auf. Das ist traurig und schön.“');
  if (G.companions.includes('odr')) L.push('Odd ölt seine Eule. „Sie hat in vierzig Jahren nicht ein Mal gelogen. Das unterscheidet sie von ihren Erbauern.“');
  if (G.flags.andvari) L.push('Andvari sitzt am weitesten vom Feuer entfernt. „Zu viel Feuer hat mein Volk getötet. Zu wenig wird eures töten.“');
  if (G.flags.ylva === 'verschont') L.push('Jemand fragt leise, warum die Bannerträgerin am Südhang nicht geschossen hat. Niemand weiß es.');
  return L;
}
const RAST_ZEICHEN = {
  herz: '<svg viewBox="0 0 48 48"><path d="M24 41C10 31 5 24 5 16.500A9.500 9.500 0 0 1 24 13a9.500 9.500 0 0 1 19 3.500C43 24 38 31 24 41z"/><path d="M24 19v12M18 25h12"/></svg>',
  hammer: '<svg viewBox="0 0 48 48"><path d="M10 10h22l6 6-6 6H10z"/><path d="M19 22v20h6V22"/><path d="M36 30l3 3M40 26h4M34 36v4"/></svg>',
  ballast: '<svg viewBox="0 0 48 48"><path d="M24 6v24M15 22l9 9 9-9"/><path d="M7 34l4 8h26l4-8"/></svg>',
  karten: '<svg viewBox="0 0 48 48"><path d="M8 13l15-4 7 26-15 4z"/><path d="M26 10h15v27H30"/></svg>'
};
function openRest(opt) {
  if (!opt.schon) { restAt(); opt.schon = true; }   // „Neu packen“ und zurück heilte sonst jedes Mal wieder Kranke
  let healV = einfach() ? Math.round(opt.heal * .4) : opt.heal;
  if (schlittenHilft('heil')) healV += 2;
  if (G.relics.includes('fimbulherz') && !einfach()) healV = Math.ceil(healV / 2);
  if (G.winter && G.winter.stufe >= 3) healV = Math.ceil(healV * 0.8);
  const hasBallast = G.deck.some(c => CARDS[c.id].type === 'Ballast');
  const btns = [
    { text: `Heilen (+${healV} LP)`, red: true, action: () => { G.hp = Math.min(maxHpEff(), G.hp + healV); closeOverlay('ov-rest'); saveGame(); opt.onDone(); } },
    { text: G.companions.includes('odr') ? 'Karte verbessern (Odd hilft)' : 'Eine Karte verbessern', disabled: G.relics.includes('gleipnir') || !G.deck.some(c => !c.up && CARDS[c.id].up), action: () => pickCard('Welche Karte verbesserst du?', c => !c.up && CARDS[c.id].up, i => {
      const fertig = L => { L.forEach(k => { G.deck[k].up = true; kartenEreignis(G.deck[k].id, 'up'); }); closeOverlay('ov-rest'); saveGame(); opt.onDone(); };
      // Odds Werkstatt (S-35): zweite Karte. Beide gelten erst zusammen, sonst gäbe Neuladen dazwischen Karten umsonst
      const zweite = c => c !== G.deck[i] && !c.up && CARDS[c.id].up;
      if (schlittenHilft('werkstatt') && G.deck.some(zweite)) return pickCard('Odds Werkstatt: Welche zweite Karte wird besser?', zweite, j => fertig([i, j]), true);
      fertig([i]); }) }
  ];
  if (einfach()) btns.push({ text: 'Ballast ablegen', disabled: !hatBallast(), action: () => ballastAblegen(() => { closeOverlay('ov-rest'); saveGame(); opt.onDone(); }) });
  if (einfach()) btns.push({ text: 'Deck neu packen', disabled: !(G.schlitten || []).length, action: () => { closeOverlay('ov-rest'); packen({ zurueck: () => openRest(opt), done: v14() ? () => { opt.gepackt = true; openRest(opt); } : opt.onDone }); } });   // seit 1.4 kostet Packen die Rast nicht mehr
  else btns.push({ text: 'Eine Karte abgeben', disabled: G.deck.length <= 5, action: () => pickCard('Welche Karte gibst du ab?', darfWeg, i => { const c = G.deck.splice(i, 1)[0]; if (c.mensch) addChronik(`Tag ${G.day}: Die Karawane lässt ${c.mensch} los.`); else kartenEreignis(c.id, 'weg'); closeOverlay('ov-rest'); saveGame(); opt.onDone(); }) });
  const restHelp = !(G.tut && G.tut.rast) && !G.tutOff; G.tut = G.tut || {}; G.tut.rast = true;
  if (einfach()) {   // Drei Kacheln mit Zeichen statt Textknöpfen (Entwickler, 24.12.2026)
    const voll = G.hp >= maxHpEff(), T = [['herz', 'Heilen', voll ? 'Du bist gesund' : `${G.hp} → ${Math.min(maxHpEff(), G.hp + healV)} Leben`], ['hammer', 'Verbessern', 'Eine Karte wird stärker'], ['ballast', 'Ballast ablegen', hatBallast() ? `${G.deck.filter(istBallast).length} im Deck` : 'Du trägst keinen'], ['karten', 'Neu packen', (G.schlitten || []).length ? `${G.schlitten.length} ${G.schlitten.length === 1 ? 'Karte' : 'Karten'} im Gepäck` : 'Das Gepäck ist leer']];
    window._rast = i => btns[i].action();
    // Auftauen kostet Vorräte, nicht die Rast (S-35)
    window._tau = id => { const p = tauPreis(); if (G.supplies < p) return; G.supplies -= p; G.flags.tau_n = (G.flags.tau_n || 0) + 1; tautAuf(id); saveGame(); renderScene(); openRest(opt); };
    const kalt = schlittenAn() ? schlittenListe(1) : [];
    if (typeof rast14 === 'function' && v14()) return rast14(T, btns, voll);
    overlay('ov-rest', 'Rast am Lagerfeuer · Wähle eins', `${bossHinweis() || nextBanter()}<div class="rast-wahl">${T.map(([z, t, u], i) => `<button class="rast-k${i === 0 && !voll ? ' an' : ''}" ${btns[i].disabled ? 'disabled' : ''} onclick="window._rast(${i})">${RAST_ZEICHEN[z]}<b>${t}</b><small>${u}</small></button>`).join('')}</div>${kalt.length ? `<div class="tau-reihe">${kalt.map(id => `<button class="tau" ${G.supplies < tauPreis() ? 'disabled' : ''} onclick="window._tau('${id}')"><img src="assets/portraits/${SCHLITTEN[id].bild}.jpg" alt=""><span><b>${SCHLITTEN[id].name} auftauen</b><small>${mitZeichen('−' + vorrat(tauPreis()))} · ${mitZeichen(SCHLITTEN[id].nutzen)}</small></span></button>`).join('')}</div>` : ''}`, [], true);
    return;
  }
  overlay('ov-rest', 'Rast am Lagerfeuer', `<p>Eine Nacht an einem warmen Ort. ${EFF('Auszehrung endet')} ${EFF('Kranke −4')}</p>${nextBanter() || campfireLines().slice(0, 2).map(l => `<p class="campfire">${l}</p>`).join('')}<p>Wofür nutzt du die Rast?</p>
    <p class="note">LP ${G.hp}/${maxHpEff()} · Deck ${G.deck.length} Karten${hasBallast ? ' · mit Ballast' : ''}</p>${restHelp ? '<p class="panel-help">Wähle <b>eins</b>: heilen, eine Karte verbessern oder ' + (einfach() ? 'dein Deck neu packen' : 'eine abgeben (ein schlankes Deck ist stärker)') + '.</p>' : ''}`, btns, true);
}
// Ballast wird man an der Rast (statt heilen oder verbessern) und beim Händler wieder los (Entwickler, 24.12.2026, S-14)
const istBallast = c => CARDS[c.id] && CARDS[c.id].type === 'Ballast', hatBallast = () => G.deck.some(istBallast);
function ballastAblegen(fertig) {
  const weg = i => { const c = G.deck.splice(i, 1)[0]; if (c.mensch) addChronik(`Tag ${G.day}: Die Karawane lässt ${c.mensch} los.`); else kartenEreignis(c.id, 'weg'); if (typeof logbuch === 'function') logbuch('karte', { id: c.id, wie: 'abgelegt', wo: G.scene }); toast(`${cardDef(c).name} abgelegt.`); fertig(); };
  const arten = new Set(G.deck.filter(istBallast).map(c => c.id + (c.mensch || '')));
  if (arten.size === 1) return weg(G.deck.findIndex(istBallast));   // nur eine Sorte: nichts zu wählen
  pickCard('Welchen Ballast legst du ab?', istBallast, weg);
}
const darfWeg = c => !CARDS[c.id].gefaehrte;   // einen Gefährten gibt man nicht ab
// Was ändert das Verbessern? Kurz in Worten: „Schaden 3 → 5“ (Entwickler, 23.12.2026)
const UP_WORT = { cost: 'Energie', b: 'Block', g: 'Block', m: 'je Hitze +', dmg: 'Schaden', hits: 'Treffer', block: 'Block', stone: 'fester Block', heal: 'Heilung', draw: 'Karten', energy: 'Energie +', hotDmg: 'glühend +', hotBlock: 'glühend +', reiss: 'Herausreißen +', jeZug: 'je Zug +', steckBlock: 'mit Speer +',
  steckStone: 'mit Speer +', steckDraw: 'mit Speer', amount: 'Wirkung', mult: 'je Hitze', base: 'Grundwert', heatMult: 'je Hitze', n: 'Züge', vuln: 'Verwundbar', weak: 'Schwäche', frost: 'Frost', mut: 'Zorn', ruhe: 'Abwehr', oath: 'Angriffe +', vorschau: 'Vorschau', hit: 'je Treffer' };
// {n} heißt auf jeder Karte etwas anderes: das Wort steht im Text dahinter
function nWort(id) { const t = CARDS[id].text({ n: '¤' }); return /¤ feste/.test(t) ? 'fester Block' : /¤ (Schaden|je Wunde)|: \+¤|Schaden = .*¤/.test(t) && !/Block/.test(t.slice(t.indexOf('¤') - 25)) ? 'Schaden +' : /¤ (LP|Leben)/.test(t) ? 'Leben' : /¤ Block/.test(t) ? 'Block +' : /¤ Karte|Ziehe ¤/.test(t) ? 'Karten' : /¤ (Züge|Zug)/.test(t) ? 'Züge' : 'Wirkung'; }
function upUnterschied(inst) {
  const a = cardDef(inst), b = cardDef(Object.assign({}, inst, { up: true })), L = [];
  Object.keys(UP_WORT).forEach(k => { if (k === 'dmg' && b.b !== a.b) return; if (k === 'block' && b.g !== a.g) return; if (typeof b[k] === 'number' && b[k] !== (a[k] || 0) && !(k === 'cost' && b[k] === a[k])) L.push(`${k === 'n' ? nWort(inst.id) : UP_WORT[k]} <b>${a[k] || 0} → ${b[k]}</b>`); });
  if (b.retain && !a.retain) L.push('<b>bleibt auf der Hand</b>'); if (a.exhaust && !b.exhaust) L.push('<b>nicht mehr einmalig</b>'); if (b.brBlock && !a.brBlock) L.push(`<b>+${b.brBlock} Block</b>`); if (b.kernDraw && !a.kernDraw) L.push('<b>zieht 1 Karte</b>');
  return L.length ? L : ['<b>stärkere Wirkung</b>'];
}
function pickCard(title, filter, fn, pflicht) {   // pflicht: nicht wegtippbar, sonst ginge es danach nicht weiter
  const bessern = /schleif|verbess|schmiedest|wird besser/i.test(title);
  window._pc = i => { if (bessern) return schleifVorschau(i, () => { closeOverlay('ov-pick'); fn(i); }); closeOverlay('ov-pick'); fn(i); };
  // Alle Karten auf einen Blick: gleiche als Stapel, schon verbesserte blass dabei
  const G1 = {}; G.deck.forEach((c, i) => { const k = [c.id, c.up ? 1 : 0, c.rune ? 1 : 0, c.mensch || ''].join('|'), g = G1[k] = G1[k] || { c, i, n: 0 }; g.n++; if (!filter(g.c) && filter(c)) { g.c = c; g.i = i; } });   // zweite, noch wählbare Kopie nicht verstecken
  const L = Object.values(G1).filter(g => filter(g.c) || (bessern && g.c.up)).sort((a, b) => (a.c.up ? 1 : 0) - (b.c.up ? 1 : 0));
  overlay('ov-pick', title, `<div class="cardgrid pickgrid">${L.map(g => { const ok = filter(g.c); return `<button class="pick${ok ? '' : ' schon'}" ${ok ? `onclick="window._pc(${g.i})"` : 'disabled'}>${cardHTML(g.c, 'sm')}${g.n > 1 ? `<span class="stackn">×${g.n}</span>` : ''}${bessern ? `<span class="updiff">${ok ? upUnterschied(g.c).slice(0, 2).join('<br>') : 'schon verbessert'}</span>` : ''}</button>`; }).join('')}</div>`, [], !!pflicht);
}
// Vorher und nachher nebeneinander, dann erst entscheiden
function schleifVorschau(i, ja) {
  const c = G.deck[i], b = Object.assign({}, c, { up: true });
  overlay('ov-schleif', 'So wird die Karte besser', `<div class="schleifen"><div>${cardHTML(c, 'lg')}<small>vorher</small></div><div class="schleif-mitte"><span class="pfeil">➜</span>${upUnterschied(c).map(x => `<p>${x}</p>`).join('')}</div><div class="neu">${cardHTML(b, 'lg')}<small>nachher</small></div></div>`,
    [{ text: 'Andere Karte', action: () => closeOverlay('ov-schleif') }, { text: 'Diese Karte verbessern', red: true, action: () => {
      const o = document.getElementById('ov-schleif'); if (!o || o.classList.contains('fertig')) return; o.classList.add('fertig'); o.querySelectorAll('.choices .btn').forEach(b => { b.disabled = true; }); if (typeof sfx === 'function') sfx('reward'); setTimeout(() => { closeOverlay('ov-schleif'); ja(); }, 950); } }], true);
}

// ---------- Ansichten ----------
// UX-11: Gleiche Karten als Stapel mit „×3“, Reiter nach Typ, Ballast mit Glut-Rand
let DECK_TAB = 'Alle';
function openDeck(tab) {
  DECK_TAB = tab || 'Alle';
  const TYPES = ['Alle', 'Angriff', 'Block', 'Fertigkeit', 'Kraft', 'Ballast'];
  const groups = {};
  G.deck.forEach(c => { const k = c.id + '|' + (c.up ? 1 : 0) + '|' + (c.rune ? 1 : 0) + '|' + (c.mensch || ''); (groups[k] = groups[k] || { c, n: 0 }).n++; });
  const order = { Angriff: 0, Block: 1, Fertigkeit: 2, Kraft: 3, Ballast: 4 };
  const list = Object.values(groups).filter(g => DECK_TAB === 'Alle' || CARDS[g.c.id].type === DECK_TAB)
    .sort((a, b) => (order[CARDS[a.c.id].type] ?? 5) - (order[CARDS[b.c.id].type] ?? 5) || CARDS[a.c.id].cost - CARDS[b.c.id].cost || (CARDS[a.c.id].name > CARDS[b.c.id].name ? 1 : -1));
  const have = new Set(G.deck.map(c => CARDS[c.id].type));
  const tabs = TYPES.filter(t => t === 'Alle' || have.has(t)).map(t => `<button class="btn small ${t === DECK_TAB ? 'red' : ''}" onclick="openDeck('${t}')">${typName(t)}</button>`).join('');
  overlay('ov-deck', einfach() ? `Deck · ${deckAnzahl() > deckPlatz() ? `<b class="zuviel">${deckAnzahl()}</b> Karten, Platz für ${deckPlatz()}` : `${deckAnzahl()} von ${deckPlatz()}`}${G.deck.length > deckAnzahl() ? ` · dazu ${G.deck.length - deckAnzahl()} Ballast` : ''}` : `Deck (${G.deck.length})`, `<div class="deck-tabs">${tabs}</div><div class="cardgrid deckgrid">${list.map(g => { const c = g.c, bal = CARDS[c.id].type === 'Ballast'; return `<button class="pick ${bal ? 'is-ballast' : ''}" onclick="zoomCard('${c.id}',${c.up ? 1 : 0},${c.rune ? 1 : 0},'${c.mensch || ''}')">${cardHTML(c, 'md')}${g.n > 1 ? `<span class="stackn">×${g.n}</span>` : ''}${bal ? `<span class="balnote">${einfach() ? 'Ballast' : 'Bei Rast verbrennen'}</span>` : ''}</button>`; }).join('')}</div>
    ${einfach() && (G.schlitten || []).length ? `<p class="t" style="margin:.6em 0 .2em">Im Gepäck · ${G.schlitten.length}</p><div class="cardgrid deckgrid blass">${stapel(G.schlitten).map(g => `<button class="pick" onclick="zoomCard('${g.c.id}',${g.c.up ? 1 : 0},0,'')">${cardHTML(g.c, 'md')}${g.n > 1 ? `<span class="stackn">×${g.n}</span>` : ''}</button>`).join('')}</div>` : ''}
    ${G.relics.length ? `<p class="t" style="color:var(--gold);margin:.6em 0 .2em">Relikte</p><div class="relic-list">${G.relics.map(r => `<span class="relic-chip mit-bild">${reliktMedaillon(r)}<span><b>${RELICS[r].name}</b> ${reliktText(r)}</span></span>`).join('')}</div>` : ''}
    ${G.potions.length && !einfach() ? `<p class="t" style="color:var(--gold);margin:.6em 0 .2em">Tränke (${G.potions.length}/${POTION_SLOTS})</p><div class="relic-list">${G.potions.map(p => `<span class="relic-chip"><b>${POTIONS[p].icon} ${POTIONS[p].name}</b> ${POTIONS[p].text}</span>`).join('')}</div>` : ''}
    <details style="margin:.4em 0"><summary class="t" style="cursor:pointer;color:var(--gold)">Regeln & Begriffe</summary>${(einfach() ? Object.values(EW).filter(t => !/Speer (steckt|bleibt)|Zieht den Speer|versteiner/i.test(t) && (G.volk || !/^(Frost|Gegenschlag|Bolzen|Opfer|Bonus)/.test(t))) : Object.values(KEYWORDS)).map(t => `<p style="margin:.3em 0;font-size:.88em">${t}</p>`).join('')}
      <p style="margin:.3em 0;font-size:.88em">Ballast: Kommt durch Hunger, Kälte-Sucht, Zweifel, Loki oder schwere Entscheidungen ins Deck. ${einfach() ? 'Er zählt nicht zu deinen Kartenplätzen. Ablegen kannst du ihn an einer Rast oder beim Händler.' : 'Bei einer Rast oder beim Händler kannst du jede Karte abgeben.'}</p>
      <p style="margin:.3em 0;font-size:.88em">${wutText()}</p></details>`,
    [{ text: 'Laufstatistik', action: () => openStats() }, { text: 'Kartenchronik', action: () => openCardChronik() }]);
  const ov = $('ov-deck'), kopf = ov.querySelector('.ov-head'); kopf.insertBefore(ov.querySelector('.deck-tabs'), kopf.lastElementChild); ov.querySelector('.ov-body').append(ov.querySelector('.panel > .choices'));   // eine Kopfzeile, keine Fußleiste: zwei ganze Reihen passen (A-82)
}
function zoomCard(id, up, rune, mensch) { karteGross({ id, up: !!up, rune: !!rune, mensch: mensch || undefined }); }
function openStats() {
  const st = G.stats || {}, pl = Object.entries(st.played || {}).sort((a, b) => b[1] - a[1]).slice(0, 5);
  overlay('ov-stats', 'Laufstatistik', statsHTML(), []);
}
function statsHTML() {
  const st = G.stats || {}, pl = Object.entries(st.played || {}).sort((a, b) => b[1] - a[1]).slice(0, 5);
  return `<div class="statgrid">
    <div><b>${G.log ? G.log.fights : 0}</b><span>Kämpfe</span></div><div><b>${st.maxHit || 0}</b><span>stärkster Treffer</span></div>
    <div><b>${st.rares || 0}</b><span>seltene Karten</span></div><div><b>${G.relics.length}</b><span>Relikte</span></div><div><b>${G.deck.length}</b><span>Karten im Deck</span></div></div>
    ${pl.length ? `<p class="t" style="color:var(--gold);margin:.6em 0 .2em">Am häufigsten gespielt</p><p>${pl.map(([id, n]) => `<span class="effect">${CARDS[id] ? cardDef({ id }).name : id} · ${n}×</span>`).join(' ')}</p>` : ''}`;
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
  // UX-10: Nur bereiste Orte, der aktuelle und der nächste sind zu sehen. Der Rest liegt im Webnebel.
  // Beschriftet werden nur der aktuelle und der nächste Ort (die Karte trägt die Namen schon im Bild).
  const known = MAP_NODES.filter(n => n.actOrder != null && n.actOrder <= st + 1);
  const pins = known.map(n => { const cls = n.actOrder === st ? 'current' : n.actOrder < st ? 'visited' : 'next';
    return `<button class="mpin ${cls}" style="left:${n.x}px;top:${n.y}px" onclick="mapInfo('${n.id}')" aria-label="${n.name}"><i></i>${cls === 'visited' ? '' : `<span>${n.name}</span>`}</button>`; }).join('');
  const fog = `<svg class="mapfog" viewBox="0 0 1376 768"><defs><filter id="fogblur"><feGaussianBlur stdDeviation="38"/></filter><mask id="fogmask"><rect width="1376" height="768" fill="white"/><g filter="url(#fogblur)">${known.map(n => `<circle cx="${n.x}" cy="${n.y}" r="${n.actOrder > st ? 120 : 170}" fill="black"/>`).join('')}</g></mask></defs><rect width="1376" height="768" fill="rgba(236,228,210,.88)" mask="url(#fogmask)"/></svg>`;
  overlay('ov-map', `Weltkarte · Tag ${G.day} · ${G.km} km von etwa 1.350`, `<div class="mapwrap"><div class="mapvp" id="mapvp"><div class="mapstage" id="mapstage"><img src="${MAP_IMAGE_SRC}" alt="Weltkarte von Urdgrund">${fog}<svg viewBox="0 0 1376 768">${paths}</svg>${pins}</div><div class="mapnote">Gezeichnet in Grünfjord. Das Nahe ist groß, das Ferne ein Gerücht.</div>
    <div class="mapctl"><button class="btn small" onclick="mapZoom(1.25)">+</button><button class="btn small" onclick="mapZoom(.8)">−</button><button class="btn small" onclick="mapCenter()" aria-label="Zentrieren">◎</button></div></div>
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
// Karte nie aus dem Bild schieben: ist sie größer als das Fenster, bleibt der Rand am Rand; ist sie kleiner, sitzt sie mittig
function mapClamp() { const vp = $('mapvp'); if (!vp) return; const W = 1376 * mapS, H = 768 * mapS, vw = vp.clientWidth, vh = vp.clientHeight;
  mapX = W > vw ? Math.min(0, Math.max(vw - W, mapX)) : (vw - W) / 2; mapY = H > vh ? Math.min(0, Math.max(vh - H, mapY)) : (vh - H) / 2; }
function mapApply() { mapClamp(); const m = $('mapstage'); if (m) { m.style.transform = `translate(${mapX}px,${mapY}px) scale(${mapS})`; m.style.setProperty('--mk', 1 / mapS); } }
function mapZoom(f) { const vp = $('mapvp'); const fit = vp ? Math.min(vp.clientWidth / 1376, vp.clientHeight / 768) : .3; mapS = Math.max(fit, Math.min(2.2, mapS * f)); mapApply(); }
function mapCenter() { const vp = $('mapvp'); if (!vp) return; const n = MAP_NODES.find(x => x.actOrder === G.station) || MAP_NODES[0];
  mapS = Math.max(vp.clientWidth / 1376, vp.clientHeight / 768, Math.min(1, vp.clientWidth / 900)); mapX = vp.clientWidth / 2 - n.x * mapS; mapY = vp.clientHeight / 2 - n.y * mapS; mapApply(); }
function mapInfo(id) {
  const n = MAP_NODES.find(x => x.id === id), seen = n.actOrder <= G.station;
  $('mapside').innerHTML = `<div class="kicker">${n.actOrder === G.station ? 'AKTUELLER STANDORT' : seen ? 'BEREIST' : 'LEGENDE'}</div><div class="h">${n.name}</div>
    <p class="note">${(G.ankunft || {})[n.actOrder] ? 'Tag ' + G.ankunft[n.actOrder] : n.actOrder > G.station ? 'ab ' + n.day : n.day} · ${n.dist} · ${n.region}</p><p>${seen ? n.dossierVisited : n.dossierUnknown}</p>`;
}

// ---------- Nils' Rinde: Wer ist wer (Art-Director 22.12.2026) ----------
// Je Gruppe ein Reiter, höchstens acht Einträge in zwei Spalten: passt ohne Scrollen ins Querformat.
const RINDE_GRUPPEN = [['karawane', 'Bei uns'], ['unterwegs', 'Unterwegs'], ['gegen', 'Gegen uns'], ['namen', 'Die Namen']];
function openRinde(tab) {
  const kennt = G.kennt || {}, gr = f => typeof f.gruppe === 'function' ? f.gruppe() : f.gruppe;
  const wer = RINDE.filter(f => f.bekannt ? f.bekannt() : !!kennt[f.name]);
  const ht = G.hungertote || [], ohne = Math.max(0, ((G.log && G.log.dead) || 0) - ht.length);
  const da = RINDE_GRUPPEN.filter(([k]) => k === 'namen' ? ht.length || ohne : wer.some(f => gr(f) === k));
  if (!da.some(([k]) => k === tab)) tab = (da[0] || RINDE_GRUPPEN[0])[0];
  const zeile = (name, rolle, satz, tot, id) => `<div class="rinde-e${tot ? ' tot' : ''}"><span class="rinde-bild${id ? '' : ' leer'}">${id ? portraitHTML(id) : ''}</span>
    <span class="rinde-t"><b>${name}</b>${rolle ? `<i>${rolle}</i>` : ''}<q>${satz}</q></span></div>`;
  const body = tab === 'namen'
    ? ht.map(t => zeile(t.name, '', t.was, true, null)).join('') + (ohne ? `<p class="rinde-rest">Und ${ohne}, deren Namen ich nicht weiß.</p>` : '')
    : wer.filter(f => gr(f) === tab).map(f => zeile(f.name, f.rolle, typeof f.satz === 'function' ? f.satz() : f.satz, f.tot && f.tot(), SPRECHER[f.name])).join('');
  overlay('ov-rinde', 'Nils\u2019 Rinde', `<div class="helptabs rinde-tabs">${da.map(([k, t]) => `<button class="btn small ${k === tab ? 'red' : ''}" onclick="openRinde('${k}')">${t}</button>`).join('')}</div>
    <div class="rinde">${body || '<p class="rinde-rest">Noch steht hier niemand.</p>'}</div>`, []);
}
// Wer auf einer gezeigten Seite mit Namen spricht oder fett genannt wird, ist Kari ab jetzt bekannt (erster Tag wird gemerkt).
function merkeNamen() {
  const t = document.getElementById('scenetext'); if (!t || !G || typeof RINDE === 'undefined') return;
  if (String(G.scene).startsWith('zs_')) return;   // Zwischenspiele: Nils und Kari waren nicht dabei
  G.kennt = G.kennt || {};
  t.querySelectorAll('.quote .who, strong').forEach(w => { if (w.offsetParent === null) return;
    const n = w.textContent.trim().split(/[ ,·]/)[0]; if (!G.kennt[n] && RINDE.some(f => f.name === n)) G.kennt[n] = G.day; });
}

