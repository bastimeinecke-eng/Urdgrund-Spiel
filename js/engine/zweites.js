// Zweites Leben der Eliten in Akt II bis IV (S-78, Entwickler, 27.12.2026: „Zweites Leben“). Ohne Bildschirm, Anzeige ganz unten.
// Vorbild: der Champion in Slay the Spire (slay-the-spire.fandom.com): Unter halben LP bricht er seine Absicht ab, schüttelt Schwächungen ab und kämpft härter. Wer ihn kennt, spart seinen großen Zug dafür auf.
// Grund: Der sts-veteran tötete Eliten in einem Riesenzug, bevor sie einmal zuschlugen. Der Riesenzug bleibt, er beendet aber nur die erste Hälfte.
// Bei halben LP: Der Schaden stoppt bis zum Zugende, der Gegner schlägt sofort zurück (Zahl steht vorher da, Block hilft), danach greift er nur noch an. Ist er gerade aufgebrochen (schwach.js) oder setzt er aus, kommt kein Gegenschlag. Eine neue Reihe, die gerade erst ankommt, schlägt trotzdem zurück.
const ZWEI = { bei: .5, lp: .75, zorn: 0, hoechst: 9, a34: ['schnitter', 'pass', 'kurbel'] };   // [Wert] lp: Faktor auf die LP
const zweiGrenze = e => e && e.z2 && e.hp > 0 ? Math.max(1, e.hp - e.z2.bei) : e ? e.hp : 0;   // so viel nimmt er höchstens noch
const zweiZu = e => !!(e && C && e.schutz === C.turn && !C.amEnde);
// Der Gegenschlag (höchstens 9, sonst schlägt der Webautomat 20 von 21 LP weg): sein stärkster gewöhnlicher Angriff. Der lange gezielte Schuss des Jägers zählt nicht
function konter(e) { const L = e.pattern.filter(p => p.t === 'atk' && p.ziel64 === undefined), v = L.map(p => attackValue(Object.assign({}, e, { aimed: false }), p, 1) * (p.hits || 1)); return v.length ? Math.min(ZWEI.hoechst, Math.max(...v)) : 0; }
function wendeAlle(schlag) { if (!C || C.over) return; C.enemies.forEach(e => { if (!e.wende || e.hp <= 0 || C.over) return;
  const ruht = e.skip && !e.ankunft || (typeof offen === 'function' && offen(e)), n = konter(e); e.wende = false; e.z2 = null; if (e.brech && !e.skip && currentIntent(e) && currentIntent(e).ziel64 !== undefined) { e.aimed = false; e.pIdx = 3; e.skip = true; clog(`${e.name} verreißt den Schuss.`); }   /* „triff für 13“ war sonst nicht zu schaffen */ if (schlag) e.schutz = C.turn;
  e.weak = 0; e.vuln = 0; C.stats.wende = (C.stats.wende || 0) + 1;
  if (schlag && !ruht && n) { clog(`${e.name} schlägt zurück: ${n}.`); KAMPF_HOOKS.fx({ type: 'stand', text: `${e.name} schlägt zurück: ${n}` }); damagePlayer(n, e.name, false, e); if (G.hp <= 0 && !C.over) { G.hp = 0; combatDefeat(); return; } }
  else { clog(`${e.name} fängt sich.`); KAMPF_HOOKS.fx({ type: 'stand', text: `${e.name} fängt sich` }); }
  if (!eigeneRegel(e)) { const A = e.pattern.filter(p => p.t === 'atk'); if (A.length) { e.pattern = A; e.pIdx = 0; } }
  e.mut += ZWEI.zorn; KAMPF_HOOKS.changed(); }); }
{
  const gib = e => { if (!e || e.trait === 'unbesiegbar') return; e.hp = e.maxHp = Math.max(2, Math.round(e.maxHp * ZWEI.lp)); e.phase2 = null; if (e.trait === 'wut') { delete e.trait; delete e.traitText; } e.z2 = { bei: Math.ceil(e.maxHp * ZWEI.bei) }; };
  const groesster = L => L.slice().sort((a, b) => b.maxHp - a.maxHp)[0];
  const cs = combatStart; combatStart = function (cfg) { const r = cs(cfg); if (!cfg || !C || !einfach()) return r;
    if (cfg.a34) { if (ZWEI.a34.includes(cfg.a34)) gib(groesster(C.wellen && C.wellen.length ? C.wellen[C.wellen.length - 1] : C.enemies)); }   // bei Reihen nur der Größte der letzten
    else if (cfg.isElite && kariAn() && v14() && G.flags.akt2 && !cfg.scripted && !cfg.isTraining && !cfg.isBoss) { const e = C.enemies.find(x => x.schwach) || groesster(C.enemies); if (!(e.nebel || e.meister || e.key === 'reifgarde')) gib(e); }   // Nebel, Reif und gerufene Hunde bremsen einen Riesenzug schon selbst
    KAMPF_HOOKS.changed(); return r; };
  const he = hitEnemy; hitEnemy = function (e, d, a, durch) { if (!e || e.hp <= 0) return he(e, d, a, durch); if (zweiZu(e)) return;
    if (e.z2 && !e.wende) { const max = (durch ? 0 : e.block) + zweiGrenze(e); if (d >= max) { e.wende = true; return he(e, max, a, durch); } }
    else if (e.wende) return; return he(e, d, a, durch); };
  const dc = dmgCalc; dmgCalc = function (b, t, a) { return a && (zweiZu(t)) ? 0 : dc(b, t, a); };
  const id = intentDamage; intentDamage = function (e) { return e.z2 && e.hp > 0 && e.frost >= e.hp ? id(Object.assign({}, e, { hp: 9999 })) : id(e); };   // Frost tötet ihn nicht, er kommt nur an die Hälfte
  // Erst nach der ganzen Karte: Mehrere Treffer laufen ins Leere, dann kommt der Gegenschlag
  const nach = f => function () { const r = f.apply(this, arguments); if (C && !C.over && C.enemies.some(e => e.wende)) wendeAlle(true); return r; };
  playCard = nach(playCard); heldTat = nach(heldTat); triggerDuo = nach(triggerDuo); resolveWahl = nach(resolveWahl);
  const st = startTurn; startTurn = function (f) { const r = st(f); if (C && !C.over) wendeAlle(false); return r; };   // Frost und Dauerwirkung am Zugende: kein Gegenschlag, der Block ist da schon weg
  if (typeof kbWert === 'function') { const kw = kbWert; kbWert = function () { let v = kw(); if (C && !C.over) C.enemies.forEach(e => { if (e.hp > 0 && e.z2) v -= 60; }); return v;   // hoch genug, sonst scheut der Bot den Gegenschlag, bleibt knapp darüber stehen und stirbt (sts-veteran)
    }; }
}
// ---------- Anzeige: Marke auf dem Balken (kampf-ui.js), Schild darunter, Satz beim Antippen ----------
const zweiTag = e => e.hp <= 0 ? '' : e.z2 ? `<span class="beute zwei-tag">½ ⚔${konter(e)}</span>` : zweiZu(e) ? '<span class="beute">Zu bis Zugende</span>' : '';
const zweiSatz = e => e.z2 ? `Zweites Leben: Bei ${e.z2.bei} LP stoppt dein Schaden bis zum Zugende. Er schlägt sofort für ${konter(e)} zurück und greift danach nur noch an. Setzt er gerade aus, schlägt er nicht zurück` : '';
function zweiHinweis() { const e = C && !G.tutOff && !AUTO && C.enemies.find(x => x.hp > 0 && x.z2); if (!e || (G.tut || {}).zwei) return false;
  coach('zwei', [{ sel: '.zwei-tag', t: 'Sein zweites Leben', x: `Bei <b>${e.z2.bei} LP</b> stoppt dein Schaden bis zum Zugende. Er schlägt <b>sofort für ${konter(e)}</b> zurück und greift danach nur noch an. Block hilft. Setzt er gerade aus, schlägt er nicht zurück.` }]); return true; }
