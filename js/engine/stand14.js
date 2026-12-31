// Karis letzter Stand (Entwickler, 26.12.2026, S-62): Der Kampf am Wurzelschrein ist nicht zu gewinnen, aber er zählt.
// Neue Läufe (v14): Es kommen Wellen, bis Kari fällt. Jede geschlagene Welle gibt Ylva etwas für Akt III mit.
// Danach geht es weiter wie bisher: Pfeil auf Pelle, dazwischenwerfen, Funkengabe. Alte Spielstände behalten den alten Ablauf.
const STAND14 = {   // [Wert] gemessen mit tests/umbau_akt1.js … akt2 (Zeile „Letzter Stand“). hp: Anteil der normalen LP, zorn: Zorn zu Beginn der Welle
  wellen: [
    { wer: ['hrimnirs_jaeger', 'hrimnirs_jaeger'], hp: .8, zorn: 0 },
    { wer: ['hrimnirs_jaeger', 'kampfhund', 'kampfhund'], hp: .8, zorn: 0 },
    { wer: ['hrimnirs_jaeger', 'hrimnirs_jaeger', 'hrimnirs_jaeger'], hp: .9, zorn: 1 },
    { wer: ['reifgarde', 'reifgarde'], hp: .6, zorn: 3 },
    { wer: ['reifgarde', 'hrimnirs_jaeger', 'reifgarde'], hp: .8, zorn: 5 },
    { wer: ['reifgarde', 'reifgarde', 'reifgarde'], hp: 1.2, zorn: 8 }],
  schaden: .7, druck: 3,   // alle 3 Züge +1 Zorn für alle: Wer sich nur eingräbt, fällt auch
  leben: 3, brising: 10
};
const istStand = () => !!(C && C.cfg && C.cfg.stand);
const standGabe = n => ['', `Ylva beginnt mit +${STAND14.leben} Leben`, '„Kari fragen“ holt zwei Karten', `+${STAND14.brising} Brising für Ylva`, 'Ylva bekommt ein Relikt mehr'][n] || '';
{ const alt = startFight; startFight = function (cfg) {
    if (v14() && cfg && cfg.scripted === 'schrein' && !cfg.stand) {
      const W = STAND14.wellen.map(w => w.wer); if (G.flags.ylva_tafel === 'genommen') W[0] = W[0].slice(1);   // T-75: Die Tafel mit den Namen hat Jäger heimgehen lassen
      Object.assign(cfg, { stand: true, enemies: W[0], wellen: W.slice(1), dmgBonus: STAND14.schaden }); G.hp = maxHpEff();
    } return alt.apply(this, arguments); }; }
{ const alt = combatStart; combatStart = function (cfg) {
    if (cfg && cfg.stand) G.flags.a2_wellen = 0;   // Neuladen beginnt den Kampf neu, also auch die Zählung
    const r = alt.apply(this, arguments);
    if (istStand()) { [C.enemies].concat(C.wellen).forEach((w, k) => w.forEach(e => { const s = STAND14.wellen[k]; e.hp = e.maxHp = Math.max(1, Math.round(e.maxHp * s.hp)); e.mut += s.zorn; })); KAMPF_HOOKS.changed();
      if (G.flags.a2_loki_pfad === true && !C.over) { clog('Lokis Jahr: Der erste Zug fehlt dir.'); KAMPF_HOOKS.fx({ type: 'stand', text: 'Lokis Jahr: Der erste Zug fehlt dir.' }); endTurn(); } }
    return r; }; }
{ const alt = checkWin; checkWin = function () {
    if (istStand() && !C.over && !C.gefallen && C.enemies.every(e => e.hp <= 0) && G.flags.a2_wellen < STAND14.wellen.length) {
      const n = ++G.flags.a2_wellen, letzte = !C.wellen.length; G.flags.a2_stand = n >= 3 ? 'lange' : 'kurz';
      clog(`Welle ${n} geschlagen. ${standGabe(n)}`); KAMPF_HOOKS.fx({ type: 'stand', text: standGabe(n) || `Welle ${n} hält er auch noch auf` });
      if (letzte) { C.wellen.push(C.enemies.map(e => Object.assign({}, e, { hp: 999, maxHp: 999, block: 0 }))); C.gefallen = true; }   // mehr Garde hat Hrimnir nicht, dann entscheidet der Pfeil
    } return alt.apply(this, arguments); }; }
{ const alt = startTurn; startTurn = function (f) {
    if (istStand() && !f && !C.gefallen && C.turn % STAND14.druck === 0) { livingEnemies().forEach(e => { e.mut++; }); clog('Der Nebel rückt näher: Hrimnirs Männer schlagen härter zu.'); }
    const r = alt.apply(this, arguments);
    if (istStand() && !C.over) { const ids = []; if (!C.befreit && (C.turn >= 3 || C.gefallen)) { C.befreit = true; ids.push('13_falle'); }   // T-64: Ylva befreit die Geiseln im dritten Zug, spätestens wenn Kari fällt
      const id = C.gefallen && (C.dazwischen ? '34c_abschied' : '34b_pfeil'); if (id && C.film !== id) { C.film = id; ids.push(id); } if (ids.length) KAMPF_HOOKS.fx({ type: 'standfilm', ids }); }   // Sequenz vor der letzten Karte (js/szenen/akt2_14.js)
    return r; }; }
// Was Ylva davon hat (am Anfang von Akt III)
function standErbe() { const n = G.flags.a2_wellen || 0; if (!n || G.flags.a3_erbe) return; G.flags.a3_erbe = true;
  G.maxHp += STAND14.leben; G.hp = maxHpEff();
  if (n >= 3) G.supplies += STAND14.brising;
  if (n >= 4) { let k = null; for (let i = 0; i < 12 && !k; i++) { k = randomRelic(['common', 'uncommon']); if (k && (NUTZLOS.ylva.includes(k) || G.relics.includes(k))) k = null; } if (k) gainRelic(k); } }   // seine eigenen gehen seit dem Neustart ohnehin alle mit (aufbruch14.js)
{ const alt = a3Beginn; a3Beginn = function () { const neu = G.figur !== 'ylva' && v14(); alt.apply(this, arguments); if (neu) { standErbe(); saveGame(); } }; }
const ZAHLWORT = ['keine', 'eine', 'zwei', 'drei', 'vier', 'fünf', 'sechs'];
function standSatz() { const n = G.flags.a2_wellen; if (n === undefined) return '';
  return n ? `Kari hielt ${ZAHLWORT[n]} Welle${n > 1 ? 'n' : ''}. Was er gehalten hat, trägt Ylva weiter: ${[`+${STAND14.leben} Leben`, 'zwei Karten bei „Kari fragen“', `+${STAND14.brising} Brising`, 'ein Relikt mehr'].slice(0, n).join(', ')}.` : 'Kari fiel, bevor alle vom Eis waren.'; }
{ const alt = SCENES.akt2_ende; SCENES.akt2_ende = () => { const sc = alt(), s = v14() && standSatz(); if (v14()) sc.html = sc.html.replace(/<p>Kari ist tot\.[^<]*<br>/, s ? `<p><b>${s}</b><br>` : '<p>'); return sc; }; }
