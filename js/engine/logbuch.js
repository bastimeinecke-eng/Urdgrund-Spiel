// Lauf-Logbuch: hält echte Läufe auf DIESEM Gerät fest (Kämpfe, Kartenwahl, Boss-Relikte).
// Verschickt wird nur mit Zustimmung (tester.js). Der Spieler kann die Datei im Handbuch → Einstellungen herunterladen
// und zum Auswerten weitergeben: node tests/logbuch_auswerten.js <datei.json>
const LOGBUCH_KEY = 'urdgrund_logbuch_v1', LOGBUCH_MAX = 4000, SPIEL_VERSION = '1.4';

function logbuchLaden() { try { const l = JSON.parse(localStorage.getItem(LOGBUCH_KEY) || '[]'); return Array.isArray(l) ? l : []; } catch (e) { return []; } }
function logbuchSpeichern(l) {
  if (l.length > LOGBUCH_MAX) l.splice(0, l.length - LOGBUCH_MAX);
  try { localStorage.setItem(LOGBUCH_KEY, JSON.stringify(l)); }
  catch (e) { try { l.splice(0, Math.ceil(l.length / 2)); localStorage.setItem(LOGBUCH_KEY, JSON.stringify(l)); } catch (e2) {} } // Speicher voll: ältere Hälfte weg
}
function logbuch(typ, daten) {
  try {
    if (typeof G === 'undefined' || !G) return;
    const l = logbuchLaden();
    if (!G.laufId) {
      G.laufId = Date.now().toString(36) + Math.floor(Math.random() * 1e6).toString(36);
      l.push(logbuchEintrag('lauf_start', { deck: G.deck.map(c => c.id) }));
    }
    l.push(logbuchEintrag(typ, daten));
    logbuchSpeichern(l);
  } catch (e) {}
}
let LOG_NR = 0;
function logbuchEintrag(typ, daten) {
  if (!LOG_NR) LOG_NR = logbuchLaden().reduce((m, e) => Math.max(m, e.nr || 0), 0);
  return Object.assign({ typ, nr: ++LOG_NR, v: SPIEL_VERSION, lp: G.hp, hart: G.hard || undefined, zeit: new Date().toISOString(), lauf: G.laufId, modus: G.winter ? 'winter' : G.mode,
    stufe: G.winter ? G.winter.stufe || 0 : undefined, tag: G.day }, daten || {});
}
// Ein Kampf ist vorbei (aufgerufen in afterCombat, solange C noch steht)
function logbuchKampf(cfg) {
  if (!C) return;
  logbuch('kampf', { titel: cfg.title, gegner: cfg.enemies, elite: !!cfg.isElite, boss: !!cfg.isBoss, training: !!cfg.isTraining, auto: C.auto || undefined,
    sieg: !!C.won, zuege: C.stats.turns, lpVorher: C.hpStart, lpNachher: Math.max(0, G.hp), lpMax: maxHpEff(),
    schaden: C.stats.dmgTaken, jeZug: (C.stats.jeZug || []).concat(C.stats.dmgTaken - (C.schadenVor || 0)), karten: C.stats.cardsPlayed, duos: C.stats.duos, leer: C.stats.leer, maxTreffer: C.maxHit,
    versuch: cfg.retries || 0, gefaehrten: G.companions.slice(), deck: G.deck.map(c => c.id + (c.up ? '+' : '')), relikte: (G.relics || []).slice() });
  if (typeof testerSenden === 'function') setTimeout(testerSenden, 800);
  if (typeof devSenden === 'function') setTimeout(devSenden, 900);
}
function logbuchZusammenfassung() {
  const l = logbuchLaden();
  return { eintraege: l.length, laeufe: new Set(l.map(e => e.lauf)).size, kaempfe: l.filter(e => e.typ === 'kampf' && !e.training).length,
    wahlen: l.filter(e => e.typ === 'belohnung').length };
}
function logbuchExport() {
  const l = logbuchLaden();
  if (!l.length) return typeof openInfo === 'function' && openInfo('Lauf-Logbuch', '<p>Das Logbuch ist noch leer. Spiel ein paar Kämpfe, dann gibt es etwas zum Auswerten.</p>', 'OK', () => {});
  const blob = new Blob([JSON.stringify(l, null, 1)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `urdgrund_logbuch_${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}
function logbuchLoeschen() {
  if (!confirm('Lauf-Logbuch auf diesem Gerät löschen? Dein Spielstand bleibt erhalten.')) return;
  try { localStorage.removeItem(LOGBUCH_KEY); } catch (e) {}
  if (typeof openHandbuch === 'function') openHandbuch('optionen');
}
