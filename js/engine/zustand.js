// Spielzustand, Speicherstand und Karawanen-Regeln (Version 2.0)
const SAVE_KEY = 'urdgrund_v10_save';
const START_LP = 58;
let G = null;

function newGame(mode) {
  return {
    version: '1.1', mode,
    klasse: 'kari', hp: KLEIN_LP, maxHp: KLEIN_LP, klein: true, kann: {}, auszehrung: 0,   // wenig LP am Anfang, stärker werden unterwegs (Entwickler 22.12.2026)
    deck: KLEIN_START.map(id => ({ id, up: false })),
    relics: [], companions: ['astrid'], factions: ['vanen', 'funke'],
    supplies: 14, survivors: 120, sick: 0, morale: 60, caravanActive: false,
    day: 1, km: 0, station: 0, scene: 'skjoldvik_hub',
    visited: {}, knowledge: {}, flags: {}, note: {},
    chronik: ['Tag 1 · Grünfjord: Vierzig Jahre lang wärmte der Urd-Keim das Fjordtal. Doch der Weiße Webnebel kriecht näher an die Nordmauer.'],
    log: { fights: 0, defeats: 0, hpLost: 0, overheats: 0, hunger: 0, dead: 0 },
    potions: [], pity: -5, potionChance: 40, removeCost: 3,
    stats: { played: {}, maxHit: 0, rares: 0, relicsFound: 0, cardsFound: [] }
  };
}
// Karten, die mit dem Speer-Umbau (21.12.2026) ersetzt wurden: alte Spielstände bekommen die Nachfolger
const ALTE_KARTEN = { k_schaufel: 'nachsetzen', blutschwur: 'torvalds_wurf', saateid: 'herausreissen', blutpreis: 'bohren', eid_torvald: 'torvalds_griff', schwurhieb: 'doppelstoss', thingurteil: 'durchbohren',
  thingrecht: 'blosse_haende', schuldwandel: 'nachsetzen', schuldglut: 'gluehender_speer', schwurbruder: 'speerbruder', ewiger_eid: 'torvalds_schule', blutgeld: 'offene_wunde',
  totenschuld: 'letzter_stoss', steinschwur: 'steinspitze', gluehender_eid: 'glutriss' };
// Spielstände aus Version 1.x um die Felder von 2.0 ergänzen
function migrateSave(g) {
  if (!g) return g;
  if (!g.klasse) g.klasse = 'kari';
  if (!Array.isArray(g.potions)) g.potions = [];
  if (typeof g.pity !== 'number') g.pity = -5;
  if (typeof g.potionChance !== 'number') g.potionChance = 40;
  if (typeof g.removeCost !== 'number') g.removeCost = 3;
  if (!g.stats || typeof g.stats !== 'object') g.stats = {};
  g.stats.played = g.stats.played || {}; g.stats.maxHit = g.stats.maxHit || 0; g.stats.rares = g.stats.rares || 0;
  g.stats.relicsFound = g.stats.relicsFound || 0; g.stats.cardsFound = g.stats.cardsFound || [];
  g.relics = (g.relics || []).filter(r => typeof RELICS === 'undefined' || RELICS[r]);
  (g.deck || []).forEach(c => { if (ALTE_KARTEN[c.id]) c.id = ALTE_KARTEN[c.id]; });
  g.deck = (g.deck || []).filter(c => CARDS[c.id]);
  // Stand aus 1.1 vor der Abreise: Der Lernweg ist neu, also mit dem neuen Startdeck beginnen (Prüfung 24.12.2026)
  if (!g.winter && !g.klein && g.scene === 'prolog') return Object.assign(newGame(g.mode), { scene: 'prolog' });
  if (!g.winter && !g.klein && !g.station && !g.route && !(g.flags || {}).akt2) Object.assign(g, { kann: {}, deck: KLEIN_START.map(id => ({ id, up: false })), hp: KLEIN_LP, maxHp: KLEIN_LP, klein: true });
  // Alter Stand der Geschichte: auf die kleinen Zahlen bringen, Gefährten werden Karten (S-28)
  if (!g.winter && !g.klein) {
    const d = n => Math.max(1, Math.round((n || 0) / 3));
    g.maxHp = d(g.maxHp); g.hp = Math.min(g.maxHp, d(g.hp)); g.auszehrung = g.auszehrung ? d(g.auszehrung) : 0; g.potions = []; g.klein = true;
    g.deck = g.deck.filter(c => !CARDS[c.id].comp);
    (g.companions || []).forEach(k => { if (CARDS['gef_' + k] && !g.deck.some(c => c.id === 'gef_' + k)) g.deck.push({ id: 'gef_' + k, up: false }); });
  }
  // S-39: Speer und Sagas heißen jetzt Stoß und Schild und Trotz. Alte Karten im Deck bleiben spielbar.
  if (!g.winter && g.kann && g.kann.speer) { g.kann.wechsel = true; delete g.kann.speer; if (g.kann.saga) g.kann.trotz = true; if (['speer', 'stein'].includes(g.fokus)) g.fokus = g.kann.trotz ? 'trotz' : undefined; delete g.lernOffen; }
  // gespeicherte Händler-Auslagen aus 1.0 enthalten noch ersetzte Karten
  Object.values(g.shops || {}).forEach(s => { if (!s || !Array.isArray(s.picks)) return; s.picks.forEach(p => { if (p && ALTE_KARTEN[p.id]) p.id = ALTE_KARTEN[p.id]; }); });
  return g;
}
function gainRelic(id) {
  if (!RELICS[id] || G.relics.includes(id)) return false;
  G.relics.push(id); G.stats.relicsFound++;
  if (RELICS[id].pickup) RELICS[id].pickup();
  if (typeof metaSee === 'function') metaSee('r:' + id);
  addChronik(`Relikt: ${RELICS[id].name}.`);
  return true;
}
function gainPotion(id) {
  if (einfach() || !POTIONS[id] || G.potions.length >= POTION_SLOTS) return false;
  G.potions.push(id);
  // Erster Trank: kurz erklären (Neuling-Test 21.12.2026)
  if (!G.flags.trank_erklaert && typeof toast === 'function') { G.flags.trank_erklaert = true; toast(`Trank „${POTIONS[id].name}“: oben bei ⚱ antippen. Im Kampf jederzeit trinkbar, kostet keine Energie.`); }
  return true;
}
// Karte ins Deck. why: { where (Fundort), rune, chronik (eigene Chronik-Zeile), still (keine Zeile) }
function gainCard(id, up, why) {
  why = why || {};
  const inst = { id, up: !!up };
  if (why.rune) inst.rune = true;
  G.deck.push(inst);
  if (CARDS[id].rarity === 'rare') G.stats.rares++;
  if (typeof karteNeu === 'function' && !why.still && karteNeu(id)) KARTEN_WARTEN.push(inst);   // wird einmal groß gezeigt
  if (typeof metaSee === 'function') metaSee(id, why.where);
  if (typeof einsortieren === 'function') einsortieren(inst, why);   // volles Deck, Geschenke auf den Schlitten (packen.js)
  if (!why.still) kartenEreignis(id, 'erhalt', why.where, why.chronik || (why.rune ? `Neue Karte: ${CARDS[id].name} (Runenfassung).` : null));
  return inst;
}
// Chronik-Kreislauf (Kartensystem 3.0, Abschnitt 8.1): Jedes Ereignis an einer Karte schreibt eine Zeile.
// art: erhalt | up | weg | verwandeln | verheizen | vermaechtnis. Story-Karten können eigene Texte tragen:
// CARDS[id].chr = { erhalt: 'schluessel', … } zeigt auf CHRONIK_TEXTE (js/daten/karten.js). Fehlt der Text, kommt die sachliche Zeile.
function kartenEreignis(id, art, wo, standard) {
  const c = CARDS[id]; if (!c || !G || !G.chronik) return;
  const key = c.chr && c.chr[art];
  const eigen = key && typeof CHRONIK_TEXTE !== 'undefined' ? CHRONIK_TEXTE[key] : null;
  const ballast = c.type === 'Ballast';
  // [Story] Autoren prüfen: sachliche Standard-Zeilen der Chronik
  const sachlich = { erhalt: ballast ? `Neuer Ballast: ${c.name}.` : `Neue Karte: ${c.name}.`, up: `Verbessert: ${c.name}.`,
    weg: ballast ? `Ballast verbrannt: ${c.name}.` : `Abgegeben: ${c.name}.`, verwandeln: `Verwandelt: ${c.name}.`,
    verheizen: `Verheizt: ${c.name}.`, vermaechtnis: `Vermächtnis: ${c.name}.` }[art];
  let t = eigen ? (typeof eigen === 'function' ? eigen(G) : eigen) : standard;
  if (!t && sachlich) t = wo ? sachlich.replace(/\.$/, ` (${wo}).`) : sachlich;
  if (t) addChronik(t);
}
function saveGame() { if (G && (G.volk && !G.figur || G.probelauf)) return; try { localStorage.setItem(G && G.winter ? 'urdgrund_winter_v2' : SAVE_KEY, JSON.stringify(G)); } catch (e) {} }
function loadWinter() { try { const r = localStorage.getItem('urdgrund_winter_v2'); const g = r ? migrateSave(JSON.parse(r)) : null; return g && g.winter && !g.winter.closed && (g.winter.floors || []).length === WINTER_FLOORS ? g : null; } catch (e) { return null; } }
function winterVeraltet() { try { const g = JSON.parse(localStorage.getItem('urdgrund_winter_v2') || 'null'); return !!(g && g.winter && !g.winter.closed && !loadWinter()); } catch (e) { return false; } }   // laufender Winterlauf aus einer älteren Version
function loadSave() { try { const r = localStorage.getItem(SAVE_KEY); return r ? migrateSave(JSON.parse(r)) : null; } catch (e) { return null; } }
function hasSave() { return !!loadSave(); }

function addKnowledge(k) { G.knowledge[k] = true; }
function addChronik(t) { G.chronik.unshift(t); }
function half(v) { return G.mode === 'story' ? Math.ceil(v / 2) : v; }
function clampMorale() { G.morale = Math.max(0, Math.min(100, Math.round(G.morale))); }
function changeMorale(d) { G.morale += d; clampMorale(); }
function loseSurvivors(n, why) {
  if (n <= 0) return;
  G.survivors = Math.max(0, G.survivors - n); G.log.dead += n;
  if (why) addChronik(schlittenAn() && !G.flags.akt2 ? `Tag ${G.day}: ${why}.` : `Tag ${G.day}: ${why} (Leute −${n}).`);   // in Akt I zählen die Schlitten
}
// ---------- Die Karawane: Schlitten statt Menschenzahl (S-35, Entwickler 24.12.2026; Konzept: docs/design/schlitten.md) ----------
// Jeder Schlitten hat ein Gesicht und hilft Kari. Wo früher „−8 Menschen“ stand, friert einer durch: Sein Nutzen ruht.
// Friert ein durchgefrorener noch einmal, ist er verloren. Auftauen kostet Vorräte. Benannte Figuren steigen um, sie sterben so nie.
// G.kar[id]: 0 warm · 1 durchgefroren · 2 verloren · 3 fort (Gunnar am Spiegel-See). Achtung: G.schlitten ist das Gepäck (Karten).
const SCHLITTEN = {
  heil:      { name: 'Heilstube', art: 'die Heilstube', wer: 'Jon', bild: 'halfdan', nutzen: 'Rast heilt 2 mehr', kurz: '2 Leben je Rast' },
  kueche:    { name: 'Küche', art: 'die Küche', wer: 'Inga und Ivar', bild: 'thorgest_ulla', nutzen: 'Marsch: 1 Vorrat weniger', kurz: '1 Essen je Marsch' },
  kinder:    { name: 'Kinder', art: 'der Kinderschlitten', wer: 'Nils', bild: 'eyvind', nutzen: 'Kampfbeginn: 2 Block', kurz: '2 Block je Kampf' },
  speicher:  { name: 'Speicher', art: 'der Speicher', wer: 'Gunnar', bild: 'gunnar', nutzen: 'Händler 1 billiger', kurz: 'den Rabatt' },
  werkstatt: { name: 'Werkstatt', art: 'die Werkstatt', wer: 'Odd', bild: 'odr', nutzen: 'Rast verbessert 2 Karten', kurz: 'die zweite Karte' }
};
const steigt = k => isStory() ? 0 : Math.min(2, (G.flags && G.flags[k]) || 0);   // Testrunde 1.3 (Carsten, Tobias): Immer dieselbe billige Lösung war keine Wahl. Jedes Mal kostet sie 1 mehr, höchstens 2 mehr. Erzählung bleibt mild
const tauPreis = () => 2 + steigt('tau_n'), warmPreis = () => 2 + steigt('warm_n');   // [Wert] Spieldesigner
function schlittenAn() { return !!G && einfach() && !!G.caravanActive && !G.winter && !G.volk && !G.tross && !G.v14; }   // S-57: Mit dem neuen Tross ruhen die alten Schlitten
function karawane() {
  if (!G.kar) { G.kar = { heil: 0, kueche: 0, kinder: 0, speicher: 0 }; if (!G.winter) G.sick = 0; }   // auch für alte Spielstände: alle warm, die Kranken gibt es nicht mehr als Zahl
  if ((G.companions || []).includes('odr') && G.kar.werkstatt === undefined) G.kar.werkstatt = 0;
  if (G.flags.gunnar_weg && G.kar.speicher < 2) { G.kar.speicher = 3; if (!Object.values(G.kar).some(z => z < 2)) G.kar.heil = 1; }   // einer bleibt immer: Jon holt seinen Schlitten zurück
  return G.kar;
}
const schlittenListe = zustand => Object.keys(karawane()).filter(id => zustand === undefined ? G.kar[id] < 2 : G.kar[id] === zustand);
function schlittenHilft(id) { return schlittenAn() && karawane()[id] === 0; }
function kannFrieren(id) { const z = karawane()[id]; return z === 0 || (z === 1 && schlittenListe().length > 1); }   // einer bleibt immer
function friert(id, wo) {
  if (!id || !kannFrieren(id)) return;
  const z = ++G.kar[id], S = SCHLITTEN[id];
  if (z === 2) { G.survivors = Math.max(10, G.survivors - 5); G.log.dead += 5; if (!G.deck.some(c => c.id === 'hintere_wagen')) addBallast('hintere_wagen', wo); }
  addChronik(`Tag ${G.day}${wo ? ' · ' + wo : ''}: ${S.art[0].toUpperCase() + S.art.slice(1)} ${z === 2 ? 'bleibt zurück' : 'friert durch'}.`);   // [Story] sachliche Zeile
  if (typeof zeigSchlitten === 'function') zeigSchlitten(id, z);
}
function tautAuf(id) { if (!id || karawane()[id] !== 1) return; G.kar[id] = 0; if (typeof zeigSchlitten === 'function') zeigSchlitten(id, 0); }
// Schaden ohne Wahl (Niederlage im Kampf): zuerst trifft es einen warmen
function einerFriert(wo) { const L = schlittenListe(0), M = L.length ? L : schlittenListe(1).filter(kannFrieren), id = M[Math.floor(Math.random() * M.length)]; friert(id, wo); return id; }
let marschKosten = tage => Math.max(1, tage - (schlittenHilft('kueche') ? 1 : 0));
function addBallast(id, wo) { gainCard(id, false, { where: wo }); }

// ---------- Etappen ----------
// Tage und Kilometer nach Drehbuch b1 (Akt I: Tag 1 → 32, 380 km). days = Marschtage des schnellen Weges,
// rast = Aufenthalt an der Station, von der die Etappe abgeht (Rabenbucht 5–8, Kluft 12–15, Windheim 19–22, Nebel-Kamm 26–27).
// Ankunft auf dem schnellen Weg: Rabenbucht 5, Kluft 12, Windheim 19, Nebel-Kamm 26, Spiegel-See 30 (Spieldesigner, 22.12.2026).
// Rund 20 km je Marschtag; mit den Aufenthalten im Schnitt 12 km am Tag wie in der Chronik.
const LEGS = [
  { from: 'skjoldvik', to: 'hrafnvik', days: 4, km: 75, scene: 'marsch1' },
  { from: 'hrafnvik', to: 'kluft', days: 4, rast: 3, km: 90, scene: 'marsch2' },
  { from: 'kluft', to: 'vindheimr', days: 4, rast: 3, km: 80, scene: 'marsch3' },
  { from: 'vindheimr', to: 'nebelkamm', days: 4, rast: 3, km: 75, scene: 'marsch4' },
  { from: 'nebelkamm', to: 'spiegelsee', days: 3, rast: 1, km: 60, scene: 'marsch5' }
];

// Nachtlager: Wärmeblase weit (Kari zehrt sich aus) oder eng (hintere Schlitten erkranken)
function applyNight(weit) {
  if (weit) { zehrt(2, half(3)); }
  else G.sick += half(5);
}

// Hungertote mit Namen (Designrunde 21.12.2026): pro Hungermarsch einer, nie zweimal im selben Lauf. Texte: Tolkien und Martin.
const HUNGERTOTE = [
  ['Bodil', 'Gab ihre Schale weiter. Dreimal. Keiner hat es gemeldet.'],
  ['Trygve', 'Zog den Schlitten bis Mittag. Dann zog der Schlitten ihn.'],
  ['Solveig', 'Log bei jeder Essensausgabe: Sie habe schon.'],
  ['Geir', 'Kaute Leder und lobte den Koch. Der Koch hat geweint.'],
  ['Vigdis', 'Hebamme. Zählte ihre Kinder bei jedem Halt, einundvierzig.'],
  ['Birger', 'Trug den Hausschlüssel den ganzen Weg. Wozu, fragte keiner.'],
  ['Dotta', 'Sparte Brot für den Frühling. Es lag noch in ihrer Hand.'],
  ['Knut', 'Schuldete jedem im dritten Schlitten etwas. Keiner fordert es ein.'],
  ['Eldrid', 'Sang beim Gehen. Heute merkten alle, dass es still war.'],
  ['Eskil', 'Elf Jahre. Tauschte sein Brot gegen ein Messer und war stolz.']
];
function hungertoter(akt) {
  G.hungertote = G.hungertote || [];
  const frei = HUNGERTOTE.filter(([n]) => !G.hungertote.some(t => t.name === n));
  if (!frei.length) return null;   // alle Namen verbraucht: Es bleibt die Zahl
  const [name, was] = frei[Math.floor(Math.random() * frei.length)], t = { name, was, akt };
  G.hungertote.push(t); addChronik(`Tag ${G.day}: ${name} wacht nicht mehr auf. ${was}`);
  return t;
}

// Marsch abschließen: Tage vergehen, Vorräte werden verbraucht, Krankheit wirkt. Gibt Bericht-Zeilen zurück.
function finishLeg(legIdx, extraDays) {
  const leg = LEGS[legIdx]; const days = leg.days + (extraDays || 0);
  const lines = [], kost = marschKosten(days);
  G.day += days; G.km += leg.km;
  // Hunger aus dem Aufenthalt an der letzten Station (Vorräte reichten dort nicht) zählt mit
  const short = Math.max(0, kost - G.supplies) + (G.aufenthaltHunger || 0);
  G.supplies = Math.max(0, G.supplies - kost);
  const rast = G.aufenthaltTage || 0; G.aufenthaltHunger = 0; G.aufenthaltTage = 0;
  lines.push(`Der Marsch hat ${vorrat(kost)} gekostet.`);
  if (short > 0) {
    // Hunger: die Karawane sucht Nahrung – 1 Mensch pro fehlendem Tag, Moral −3 pro Tag (höchstens −12 je Etappe)
    const dead = half(short); loseSurvivors(dead, `Hunger auf dem Marsch nach ${placeName(leg.to)}`);
    changeMorale(-Math.min(12, half(3 * short))); G.log.hunger += short;
    const toter = dead > 0 ? hungertoter(legIdx >= 5 ? 2 : 1) : null;
    if (G.deck.filter(c => c.id === 'hunger').length < 2) { const k = gainCard('hunger', false, { still: !!toter }); if (toter) k.mensch = toter.name; }
    if (toter) lines.push(`<b>${toter.name}</b> wacht nicht mehr auf. ${toter.was}`);
    lines.push(`<span class="effect">${vorrat(short)} zu wenig: ${schlittenAn() && !G.flags.akt2 ? '' : `Menschen −${dead}, `}Ballastkarte „Hunger“</span>`);
  }
  if (G.sick > 0) {
    if (G.sick >= 10) {
      const dead = half(Math.floor(G.sick / 4)); G.sick -= dead; loseSurvivors(dead, 'Die Kälte-Sucht fordert Opfer');
      changeMorale(-half(4));
      if (G.flags.blase_eng) { G.flags.blase_eng = false; lines.push('Jon: „Die lagen am Rand, als du die Wärme klein gehalten hast.“'); }
      lines.push(`<span class="effect">Kälte-Sucht: Menschen −${dead}</span>`);
      if (!G.deck.some(c => c.id === 'frostfinger')) { addBallast('frostfinger'); lines.push('<span class="effect">Ballastkarte „Frostfinger“</span>'); }
    } else G.sick += 2;
  }
  if (!einfach() && G.morale < 30) { const d = half(3); loseSurvivors(d, 'Desertion in der Nacht'); lines.push(`<span class="effect">${d} desertieren</span>`);
    if (!G.deck.some(c => c.id === 'zweifel')) addBallast('zweifel'); }
  G.station = legIdx + 1; (G.ankunft = G.ankunft || {})[G.station] = G.day;   // echter Ankunftstag für die Weltkarte
  return lines;
}

// Rast an einem warmen Ort: Auszehrung endet, Kranke erholen sich
function restAt() { G.auszehrung = 0; G.sick = Math.max(0, G.sick - 4); }

function defectors() {   // E-45: Karis Haltung am Spiegel-See verschiebt die Zahl leicht
  const haltung = G.flags.see14 ? 0 : { ehrlich: -5, wuetend: 5 }[G.flags.zeitluege_haltung] || 0;
  return Math.max(5, Math.min(40, Math.round((100 - G.morale) * 0.6)) + haltung - (G.knowledge.gesetz_der_brache && G.flags.astrid_rede ? 10 : 0));
}

// Vorschau für Aufbruch-Knöpfe: reicht das Essen?
function supplyMeta(legIdx, extra) {
  const days = marschKosten(LEGS[legIdx].days + (extra || 0));
  return G.supplies >= days ? `−${vorrat(days)}` : `⚠\uFE0E ${vorrat(days - G.supplies)} zu wenig: Hunger`;
}
// Aufenthalt an einer Station (Drehbuch: drei Tage an jeder Station). Wird beim Aufbruch einmal verbucht:
// Tage vergehen, die Karawane isst. Fehlen Vorräte, zählt der Hunger beim nächsten Marsch mit.
function aufenthaltTage(legIdx) { const L = LEGS[legIdx]; return (L && L.rast) || 0; }
function aufenthalt(legIdx) {
  const r = aufenthaltTage(legIdx);
  if (!r || G.aufenthaltVon === legIdx) return;
  G.aufenthaltVon = legIdx; G.aufenthaltTage = r;
  const iss = Math.min(G.supplies, r);
  G.day += r; G.supplies -= iss; G.aufenthaltHunger = r - iss;
}
// Text für den Aufbruch-Knopf: was der Aufenthalt kostet
function aufenthaltMeta(legIdx, vorne) {
  const r = aufenthaltTage(legIdx), t = r ? `Aufenthalt: −${vorrat(r)}` : '';
  return [vorne, t].filter(Boolean).join(' · ');
}
function departOrWarn(legIdx, fn, restFlag) {
  const rast = aufenthaltTage(legIdx), days = marschKosten(LEGS[legIdx].days) + rast;
  const los = () => { aufenthalt(legIdx); fn(); };
  if (restFlag && !G.flags[restFlag] && G.hp < maxHpEff() * 0.7 && !G.flags['warned_' + restFlag]) {
    G.flags['warned_' + restFlag] = true;
    return openInfo2('Ohne Rast weiter?', `<p>Du hast <strong>${G.hp} von ${maxHpEff()} LP</strong> und hier noch nicht gerastet. Der nächste Kampf kommt bestimmt.</p>`, 'Trotzdem aufbrechen', () => departOrWarn(legIdx, fn), 'Noch bleiben');
  }
  if (G.supplies >= days || G.aufenthaltVon === legIdx) return los();
  openInfo2('Zu wenig Vorräte', `<p>Ihr habt <strong>${vorrat(G.supplies)}</strong>. ${rast ? `Der Aufenthalt hier kostet <strong>${rast}</strong>, der` : 'Der'} Marsch mindestens <strong>${marschKosten(LEGS[legIdx].days)}</strong>. Fehlen Vorräte, verhungert jemand.</p><p>Hier gibt es vielleicht noch etwas zu tauschen oder zu holen.</p>`,
    'Trotzdem aufbrechen', los, 'Noch bleiben');
}
function placeName(id) { const n = MAP_NODES.find(x => x.id === id); return n ? n.name : id; }
