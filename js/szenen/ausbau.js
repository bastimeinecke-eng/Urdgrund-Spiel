// Ausbau Story 1.0 · Akt I und II
// Lagernächte (L1–L4), Pflichtkämpfe (P1, P2), Elite-Wege (E1 in route.js, E3), Coups (C1, C2),
// Reste der alten Welt (Torvalds Tür, Berger, Leichenhai, Der Stab) und die Liebesgeschichte (Rabenbucht, Kufen).
// Alles hängt sich an vorhandene Szenen an, damit die alten Dateien klein bleiben.

if (typeof ENEMIES !== 'undefined') Object.assign(ENEMIES, {
  eisschlitten: { name: 'Brising-Schlitten', sprite: 'raider', hp: 34,
    pattern: [{ t: 'atk', v: 7, n: 'Armbrust vom Schlitten' }, { t: 'atk', v: 5, hits: 2, n: 'Zwei Pfeile' }, { t: 'blk', v: 8, n: 'Hinter der Kufe' }] },
  spaeherhund: { name: 'Späherhund', sprite: 'wolf', bild: 'kesselhund', hp: 18,
    pattern: [{ t: 'atk', v: 4, hits: 2, n: 'Zwei Bisse' }, { t: 'atk', v: 6, n: 'Anspringen' }] }
});

const SZA = t => `<p class="regie">${t}</p>`;
const NACHT = (t) => `<p class="note">${t}</p>`;

// ==================== Lagernacht ====================
// Drei Führungsfragen (Rationen, Wache, Kranke), zwei Gespräche, ein Morgen.
// G.lager = { id, step, talks: [], antwort, then }  then: 'leg' (zurück ins Nachtlager) oder 'a2lg' (Lager der vier Völker)
const LAGER = {};
const LAGER_VERWALTUNG = ['Rationen', 'Wache', 'Die Kranken', 'Der Schlüssel'];   // im einfachen Urdgrund gestrichen, die Gespräche bleiben

function lagerBeginn(id, then) { G.lager = { id, step: 0, talks: [], antwort: null, then }; G.answer = null; }
function lagerWeiter() { G.lager.step++; G.lager.antwort = null; saveGame(); renderScene(); }
function lagerEnde() {
  const L = G.lager; G.flags['lager_' + L.id] = true; G.lager = null; saveGame();
  if (L.then === 'leg') { G.leg.step = 'night'; return go(LEGS[G.leg.i].scene); }
  if (L.then === 'a2lg') { G.scene = 'a2_lager'; return a2Next('lg', 2); }
}

// Lagernacht auf einer Etappe = letzte Nacht vor der Ankunft (Kanon E-8)
function lagerTag() { return G.lager && G.lager.then === 'leg' && G.leg ? G.day + LEGS[G.leg.i].days + (G.leg.extra || 0) - 1 : G.day; }
// Wer im Lager wo sitzt (A-16, Entwickler 23.12.2026: Gesichter sehen und im Lager anklicken). Plätze in Prozent des Bildes, je Bild eigene.
const LAGER_FIGUR = { dagny: 'ragna', nils: 'eyvind', jon: 'halfdan', leif: 'bjarni', gunnar: 'gunnar', odd: 'odr', astrid: 'astrid', ivar: 'thorgest_ulla', freya: 'freja', bror: 'bror', runa: 'runa' };
const lagerName = g => g.k === 'ivar' ? 'Inga und Ivar' : g.name.split(/ und |,/)[0];
SCENES.lagernacht = () => {
  const L = G.lager, cfg = LAGER[L.id];
  const head = { bg: cfg.bg || 'lager', kicker: `LAGERNACHT · ${cfg.ort} · TAG ${lagerTag()}` };
  const fragen = cfg.fragen().filter(f => (!f.when || f.when()) && !(einfach() && LAGER_VERWALTUNG.includes(f.title)));
  if (einfach() && !fragen.length && L.step === 0) L.step = 1;   // nichts zu entscheiden: gleich ans Feuer
  const stand = `<p class="note">Vorräte <strong>${G.supplies}</strong> · Menschen <strong>${G.survivors}</strong></p>`;
  if (L.step === 0) return Object.assign(head, { portrait: cfg.portrait, title: cfg.title, html: cfg.intro(),   // Vorräte, Kranke, Moral stehen schon in der Kopfleiste
    choices: [{ text: 'Ans Feuer', red: true, action: () => lagerWeiter() }] });
  const fi = L.step - 1;
  if (fi < fragen.length) {
    const f = fragen[fi];
    return Object.assign(head, { portrait: f.portrait || cfg.portrait, title: f.title, html: ((L.antwort || '') + (f.html ? f.html() : '')) || stand,
      choices: f.wahl.filter(w => !w.when || w.when()).map(w => ({ text: w.text, meta: w.meta, echo: w.echo, action: () => { L.antwort = null; const weiter = () => { L.step++; saveGame(); renderScene(); }; if (w.act(weiter) !== 'wartet') weiter(); }   // die Antwort auf die Wahl bleibt stehen (ging vorher verloren)
        })) });
  }
  const gespraeche = cfg.gespraeche().filter(g => !g.when || g.when());
  const max = (cfg.maxTalks ? cfg.maxTalks() : 2);
  // Ein Gespräch hat seinen eigenen Bildschirm: groß im Bild, wer spricht. Danach zurück ans Feuer.
  if (L.antwort && L.wer) return Object.assign(head, { portrait: LAGER_FIGUR[L.wer] || cfg.portrait, title: L.werName || 'Am Feuer', html: L.antwort,
    choices: [{ text: 'Weiter', red: true, action: () => { L.antwort = null; L.wer = null; saveGame(); renderScene(); } }] });
  if (L.antwort && !L.schlaf) return Object.assign(head, { portrait: cfg.portrait, title: 'Am Feuer', html: L.antwort,
    choices: [{ text: 'Ans Feuer setzen', red: true, action: () => { L.antwort = null; saveGame(); renderScene(); } }] });
  if (!L.schlaf && L.talks.length < max && gespraeche.some(g => !L.talks.includes(g.k))) {
    // Gesichter als Reihe im Textfeld, das Lagerbild bleibt frei (Entwickler, 23.12.2026: „Köpfe passen nicht zum Bild“)
    return Object.assign(head, { title: 'Am Feuer',
      html: `<p>Am Feuer sitzen mehr Menschen, als Kari in einer Nacht sprechen kann. ${max - L.talks.length === 2 ? 'Zu wem setzt du dich? Zwei Gespräche.' : max === 1 ? 'Zu wem setzt du dich?' : 'Noch ein Gespräch.'}</p>`,
      choices: gespraeche.map(g => { const schon = L.talks.includes(g.k), fig = head.bg === 'zs_a2_rohr' && g.k === 'ivar' ? null : LAGER_FIGUR[g.k];
        return { text: `${fig ? `<img src="assets/portraits/${fig}.jpg" alt="">` : ''}<span>${lagerName(g)}</span>`, cls: 'gesicht', done: schon, disabled: schon,
          action: () => { L.talks.push(g.k); L.wer = g.k; L.werName = g.name; L.antwort = g.text(); if (g.act) g.act(); saveGame(); renderScene(); } }; })
        .concat([{ text: 'Schlafen gehen', cls: 'schlafen', red: true, action: () => { L.schlaf = true; L.antwort = null; renderScene(); } }]) });
  }
  if (einfach() && L.id === 'l1') { setTimeout(lagerEnde, 0); return Object.assign(head, { title: 'Der Morgen', html: '<p>Es schneit.</p>', choices: [] }); }
  const morgen = cfg.morgen();
  return Object.assign(head, { portrait: 'keim', title: 'Der Morgen',
    html: (L.antwort || '') + `<div>${cfg.ding ? `<p class="regie">${cfg.ding()}</p>` : ''}<blockquote class="brief">${morgen}</blockquote></div>`,
    choices: [{ text: 'Weiter', red: true, action: () => { addChronik(morgen.replace(/„|“/g, '')); lagerEnde(); } }] });
};

// ---------- L1 · Gunnars Schlüssel (Tag 10, Etappe Rabenbucht → Kluft) ----------
LAGER.l1 = { ort: 'ZWISCHEN RABENBUCHT UND DER KLUFT', title: 'Gunnars Schlüssel', portrait: 'gunnar', bg: 'lager',
  intro: () => `${SZA('Jon hat die Säcke gezählt und dreimal neu angefangen.')}${Q('Jon', 'Bis über die Kluft reicht es, wenn keiner satt wird. Wenn alle satt werden, reicht es nicht.')}
    ${Q('Gunnar', 'Dann hungert eben jemand. Den Schlüssel zur Rationskiste nehme ich. Dreißig Winter habe ich den Speicher geführt, und ich habe nie gehungert. Das ist Erfahrung.')}
    ${SZA('Astrid stellt sich vor den Schlitten, ohne Eile.')}${Q('Astrid', 'Der Speer ist beim Jungen gelandet. Der Schlüssel auch.')}
    ${Q('Gunnar', 'Der Speer ist zum Kämpfen. Der Schlüssel ist zum Rechnen. Kann der Junge rechnen?')}
    ${Q('Leif', 'Er kann nicht mal den Speer halten.')}
    ${G.knowledge.soren_kohle ? Q('Jon', 'Es fehlen zwei Säcke Gerste. Ich habe sie nicht verloren.') : ''}`,
  fragen: () => [
    { title: 'Rationen', html: () => `${SZA('Ivar und Inga, die zwei Alten vom Speicher, streiten über den Topf hinweg.')}${Q('Ivar', 'Schnee kauen spart Brennholz.')}${Q('Inga', 'Und die Zähne.')}`, wahl: [
      { text: 'Gleich für alle', meta: 'Vorräte −2 · Moral +2', act: () => { G.supplies = Math.max(0, G.supplies - 2); changeMorale(2); G.lager.antwort = Q('Gunnar', 'Gleich wenig ist auch wenig.'); } },
      { text: '„Wer zieht, isst“ (Gunnars Vorschlag)', meta: 'Vorräte +1', act: () => { G.supplies += 1; changeMorale(-4); G.lager.antwort = SZA('Die Alten am Feuer stehen einer nach dem anderen auf.'); } },
      { text: 'Kinder zuerst', meta: 'Moral +3 · Kranke +1', act: () => { changeMorale(3); G.sick += 1; G.lager.antwort = SZA('Ivar und Inga geben ihren Anteil ab. Am Morgen husten sie.'); } }] },
    { title: 'Wache', wahl: [
      { text: 'Leif', meta: 'Leif fehlt am Feuer · wirkt in Akt III', act: () => { G.flags.a1_bjarni_wache = true; G.lager.antwort = SZA('Leif ist überrascht, dass Kari ihn fragt. Er steht die ganze Nacht.'); } },
      { text: 'Astrid', meta: 'Moral −1 · Astrid fehlt am Feuer', act: () => { G.flags.l1_wache = 'astrid'; changeMorale(-1); G.lager.antwort = SZA('Gunnar redet, solange sie fort ist, und die Alten hören zu.'); } },
      { text: 'Kari selbst', meta: 'Nur ein Gespräch · nächster Kampf mit −2 LP', act: () => { G.flags.l1_wache = 'kari'; G.hp = Math.max(1, G.hp - klein(6)); } }] },
    { title: 'Die Kranken', wahl: [
      { text: 'Den Krankenschlitten in die Mitte der Wärmeblase', meta: `${zehrText(2, half(2))} · Kranke −2`, act: () => { zehrt(2, half(2)); G.sick = Math.max(0, G.sick - 2); } },
      { text: 'Am Rand lassen', meta: 'Kranke +2', act: () => { G.sick += 2; G.lager.antwort = SZA('Jon sagt nichts. Nils schreibt einen Namen mit Fragezeichen.'); } }] },
    { title: 'Der Schlüssel', html: () => `${SZA('Auf dem hintersten Schlitten sitzt eine Alte neben ihrem Webrahmen. Sie spuckt in den Schnee.')}${Q('Eine Alte', 'Ein Schlüssel für einen Jungen. Mein Mann hat dreißig Winter auf seinen gewartet und ist erfroren, bevor er dran war.')}`, wahl: [
      { text: 'Gunnar geben', meta: 'Er rechnet ab jetzt laut · wirkt bis Akt III', echo: true, act: () => { G.flags.a1_schluessel = 'gunnar'; G.lager.antwort = SZA('Er bedankt sich vor allen. Ab jetzt rechnet er laut, und die Leute glauben seinen Zahlen.'); } },
      { text: 'Astrid geben', echo: true, act: () => { G.flags.a1_schluessel = 'astrid'; G.lager.antwort = SZA('Sie nimmt ihn, ohne ihn anzusehen. Gunnar lächelt zu lange.'); } },
      { text: 'Selbst behalten', meta: 'Moral −2 · am Nebel-Kamm eine Wahl mehr', echo: true, act: () => { G.flags.a1_schluessel = 'kari'; changeMorale(-2); G.lager.antwort = SZA('Die Alten murren. Die Weberin spuckt noch einmal in den Schnee.'); } }] }
  ],
  maxTalks: () => 1,
  gespraeche: () => [
    { k: 'dagny', name: 'Die Fahrerin und ihr Pferd', text: () => `${SZA('Sie bürstet dem Pferd das Eis aus der Mähne.')}${Q('Fahrerin', 'Er hat nie was gesagt, als ich ihn geheiratet hab. Ein guter Mann. Ein besserer als der erste.')}
      ${G.flags.kufen ? Q('Fahrerin', 'Und du trägst seit Rabenbucht Holz am Gürtel. Entweder du bist verliebt, oder du frierst an seltsamen Stellen.') : ''}` },
    { k: 'nils', name: 'Nils und die Schreibweisen', text: () => `${Q('Nils', 'Wie schreibt man dich? Alle sagen: wie man mich spricht. Dann schreibt es jeder anders, und am Ende weiß keiner, wer gemeint war. Mach du es.')}${SZA('Kari schreibt. Es ist der erste lebende Name auf der Rinde.')}` },
    { k: 'jon', name: 'Jon und der Hustensaft', text: () => `${SZA('Er kocht Birkenrinde aus. Kräuter gibt es keine mehr.')}${Q('Jon', 'Rinde hilft gegen gar nichts. Aber sie riecht nach etwas, und dann husten sie leiser. Deine Mutter mochte den Geruch. Mehr sag ich nicht.')}` },
  ],
  ding: () => 'Dagny summt beim Bürsten zwei Takte vom Saat-Lied. Wie es weitergeht, weiß sie nicht mehr.',
  morgen: () => `„Tag ${lagerTag()} · Schnee. Der Schlüssel liegt bei ${({ gunnar: 'Gunnar', astrid: 'Astrid', kari: 'Kari' })[G.flags.a1_schluessel] || 'niemandem'}.“`
};

// ---------- L2 · Die Waage (Tag 28, Nebel-Kamm; ersetzt die Einzelentscheidung „Die hinteren Schlitten“) ----------
LAGER.l2 = { ort: 'NEBEL-KAMM', title: 'Die Waage', portrait: 'halfdan', bg: 'lager',
  intro: () => `${SZA('Jon war bei den hinteren Schlitten. Sie fallen immer weiter zurück.')}${Q('Jon', 'Ein paar kommen nicht bis zum See, ganz gleich, was wir tun. Die anderen vielleicht. Ich weiß, wer welche sind. Sie auch.')}
    ${Q('Gunnar', 'Und wir? Kommen wir bis zum See, wenn wir sie alle tragen? Ich sage nur, was alle denken.')}
    ${SZA('Astrid sagt, das sage er gern.')}${Q('Gunnar', 'Ungern. Das ist der Unterschied zwischen mir und dem Winter.')}`,
  fragen: () => [
    { title: 'Rationen', wahl: [
      { text: 'Die letzte Reserve öffnen', meta: 'Vorräte +3 heute · Moral +2 · am Krater fehlt der Puffer', act: () => { G.supplies += 3; changeMorale(2); G.flags.l2_reserve = true; } },
      { text: 'Für den Krater sparen', meta: 'Moral −2', act: () => { changeMorale(-2); G.lager.antwort = SZA('Gunnar nickt, und das ist schlimmer als ein Einwand.'); } },
      { text: 'Nur die Kinder bekommen die Reserve', meta: 'Vorräte +1 · Moral +3', when: () => G.flags.a1_schluessel === 'kari', act: () => { G.supplies += 1; changeMorale(3); G.lager.antwort = SZA('Kari schließt die Kiste selbst auf. Niemand fragt ihn, ob er darf.'); } }] },
    { title: 'Wache', wahl: [
      { text: 'Astrid', meta: 'Sie geht zu den hinteren Schlitten', act: () => { G.flags.l2_wache = 'astrid'; } },
      { text: 'Odd mit der Eule', meta: 'Die Eule findet Hrimnirs Feuerstelle · Vorräte +1', when: () => G.companions.includes('odr'), act: () => { G.flags.l2_wache = 'odd'; G.supplies += 1; G.lager.antwort = SZA('Am Morgen kennt die Karawane den Rußkreis, bevor sie die Feuerstelle erreicht, und umgeht eine Falle.'); } },
      { text: 'Gunnar', meta: '„Er wacht am wärmsten Schlitten.“', act: () => { G.flags.l2_wache = 'gunnar'; G.supplies = Math.max(0, G.supplies - 1); G.lager.antwort = SZA('Am Morgen fehlt ein Sack Robbenfett. Niemand kann es beweisen.'); } }] },
    { title: 'Die hinteren Schlitten', portrait: 'halfdan',
      html: () => `<p>Dort liegen Kranke und Alte. Wer sie trägt, braucht Kraft und Essen.</p>`,
      wahl: [
        { text: 'Zurücklassen', meta: 'Ein Schlitten geht verloren · Ballastkarte · +3 Vorräte', echo: true, when: () => schlittenListe().length > 1, act: weiter => hintereZurueck(false, weiter) },
        { text: 'Erst Nils die Namen aufschreiben lassen, dann zurücklassen', meta: 'Wie oben, aber die Namen bleiben · wirkt im Ödland', echo: true, when: () => schlittenListe().length > 1, act: weiter => hintereZurueck(true, weiter) },
        { text: 'Sie mittragen', meta: 'Vorräte −3 · Moral +5', act: () => { G.supplies = Math.max(0, G.supplies - 3); changeMorale(5); G.flags.zurueckgelassen = 0; G.lager.antwort = SZA('Astrid spannt sich selbst vor den letzten Schlitten.'); } }] }
  ],
  maxTalks: () => 1,
  gespraeche: () => [
    { k: 'gunnar', name: 'Gunnar, nachher', when: () => G.flags.zurueckgelassen, text: () => `${Q('Gunnar', 'Ich hätte es nicht übers Herz gebracht. Du bist stärker als ich, Kari.')}${Q('Kari', 'Du hast es vorgeschlagen.')}${SZA('Er wärmt sich die Hände.')}${Q('Gunnar', 'Vorgeschlagen. Nicht getan. Das ist der Unterschied, Junge.')}` },
    { k: 'odd', name: 'Odd und die Waage', when: () => G.companions.includes('odr') && G.flags.l2_wache !== 'odd', text: () => `${Q('Odd', 'Bei uns heißt das nicht Waage. Bei uns heißt das Zugang und Abgang. Ich habe die Federn für das Buch gebaut. Sie kratzen nicht. Darauf war ich stolz.')}` },
    { k: 'jon', name: 'Jon', when: () => G.flags.zurueckgelassen, text: () => `${Q('Jon', 'Vierzig Jahre Heiler. Ich hab ihnen gesagt, wir holen sie nach. Keiner hat mir geglaubt. Sie haben genickt, damit ich gehen kann.')}` },
    { k: 'nils', name: 'Nils', when: () => G.flags.eyvind_hinten, text: () => `${Q('Nils', 'Er wollte nicht aufgeschrieben werden. Er hat gesagt, dann muss er sich nicht schämen. Ich hab ihn trotzdem aufgeschrieben. Ist das falsch?')}` },
    { k: 'astrid', name: 'Astrid', when: () => G.flags.l2_wache !== 'astrid', text: () => `${Q('Astrid', 'Die Waage gibt es in Niflheim auch. Dort steht sie wenigstens auf einem Platz, wo jeder sie sieht.')}` }
  ],
  ding: () => 'Eine der Kranken hinten trägt eine Sichel, blank gewetzt, seit vierzig Jahren ohne Halm.',
  morgen: () => `„Tag ${lagerTag()} · Nebel-Kamm. Die hinteren Schlitten ${G.flags.zurueckgelassen ? 'blieben' : 'kamen mit'}.“`
};
function hintereZurueck(namen, weiter) {   // erst wählen, dann gilt es
  waehleSchlitten('Welcher Schlitten bleibt zurück?', 'weg', id => {
    const n = half(11); G.flags.zurueckgelassen = n; loseSurvivors(n, 'Die hinteren Schlitten bleiben am Nebel-Kamm zurück');
    changeMorale(-15); G.supplies += 3;   // [Wert] weniger Esser
    if (id && schlittenListe().length > 1) { G.kar[id] = 1; friert(id, 'Nebel-Kamm'); }
    G.lager.antwort = SZA('Jon sagt ihnen, ihr holt sie nach, und alle nicken.');
    if (namen) { G.flags.eyvind_hinten = true; G.lager.antwort = SZA('Nils braucht eine Stunde und fragt jeden, wie man ihn schreibt. Einer der Kranken will nicht aufgeschrieben werden. Nils schreibt ihn trotzdem auf.'); }
    weiter();
  });
  return 'wartet';
}

// ---------- L3 · Am warmen Rohr (Tag 35, Aquädukt) ----------
LAGER.l3 = { ort: 'AM AQUÄDUKT', title: 'Am warmen Rohr', portrait: 'astrid', bg: 'zs_a2_rohr',
  intro: () => `${G.flags.a1_schluessel === 'gunnar' ? SZA('Die Rationskiste ist aufgebrochen und zu leicht. Den Schlüssel hat Gunnar mitgenommen.') : ''}
    ${SZA('Über dem Eistal läuft ein Rohr aus Brising. Alle drängen sich daran.')}${Q('Jon', 'Fühlt sich an wie Sommer. Fühlt sich an wie gestohlen.')}
    ${SZA('Am warmen Rohr liegen Inga und Ivar, die Alten mit dem Salz.')}${Q('Inga', 'Mach dich nicht so breit. Du bist nicht der Einzige, der friert.')}${Q('Ivar', 'Ich bin der Einzige, der so lange friert wie du. Das gibt Rechte.')}
    ${Q('Astrid', 'Es reicht für zwanzig, Kari. Sag du, für wen. Sonst entscheidet Inga.')}`,
  fragen: () => [
    { title: 'Rationen', wahl: [
      { text: 'Die zwei Hände Gerste aus der Mulde essen', meta: 'Moral +3 · die Gerste ist fort', when: () => G.flags.gerste, act: () => { G.flags.a2_gerste = 'gegessen'; changeMorale(3); G.lager.antwort = Q('Jon', 'Man isst niemals das Saatgut.') + Q('Astrid', 'Das ist kein Saatgut. Das ist das, was vom Saatgut übrig ist.'); } },
      { text: 'Hungern', meta: 'Moral −3 · Kranke +1', act: () => { changeMorale(-3); G.sick += 1; } },
      { text: 'Das Pferdefutter strecken', meta: 'Vorräte +1 · Kranke +1', act: () => { G.supplies += 1; G.sick += 1; G.lager.antwort = SZA('Grauhuf bekommt nichts. In der Nacht schiebt Inga ihm ihren Kanten zu.'); } }] },
    { title: 'Wache', wahl: [
      { text: 'Kari am Rohr', meta: 'Er hört die erste Niete knallen · nur ein Gespräch', act: () => { G.flags.l3_wache = 'kari'; G.flags.l3_rohr = true; G.lager.antwort = SZA('Er spürt, wie der Keim schneller schlägt, je näher er dem Metall kommt. Um Mitternacht knallt die erste Niete. Kari weiß als Erster, was los ist.'); } },
      { text: 'Astrid', act: () => { G.flags.l3_wache = 'astrid'; G.lager.antwort = SZA('Die Niete knallt, und niemand weiß warum.'); } },
      { text: 'Odd', when: () => G.companions.includes('odr'), act: () => { G.flags.l3_wache = 'odd'; G.lager.antwort = Q('Odd', 'Es singt einen halben Ton zu hoch. Das tut es nur, wenn es gleich reißt.'); } }] },
    { title: 'Wer liegt am Rohr?', wahl: [
      { text: 'Die Kinder', meta: 'Kranke +1', act: () => { G.sick += 1; G.flags.l3_ivar = 'rand'; G.lager.antwort = SZA('Die Kinder schlafen zum ersten Mal seit dem Spiegel-See durch. Nils gibt seinen Platz einem Kleineren und schläft draußen.'); } },
      { text: 'Die Kranken', meta: 'Kranke −2', act: () => { G.sick = Math.max(0, G.sick - 2); G.flags.l3_ivar = 'rand'; } },
      { text: 'Die Alten', meta: 'Moral +1', act: () => { changeMorale(1); G.flags.l3_ivar = 'rohr'; G.lager.antwort = SZA('Inga und Ivar liegen am Rohr, ganz vorn, weil Inga darauf besteht.'); } }] }
  ],
  maxTalks: () => G.flags.l3_wache === 'kari' ? 1 : 2,
  gespraeche: () => [
    { k: 'ivar', name: 'Inga und Ivar', text: () => `${SZA('Sie streiten, wer im ersten Winter das Feuer ausgehen ließ.')}${Q('Ivar', 'Es war Inga. Sie lügt seit vierzig Jahren, und ich lasse sie. Das ist die Ehe.')}` },
    { k: 'astrid', name: 'Astrid und das Rohr', when: () => G.flags.l3_wache !== 'astrid', text: () => `${Q('Astrid', 'Ein Ofen, der durch die ganze Welt läuft, und keiner darf daneben schlafen. Wir haben vierzig Jahre dasselbe gemacht. Nur ohne Rohr.')}${Q('Kari', 'Ich weiß. Ich habe auf der Mauer gestanden und doppelt gegessen.')}` },
    { k: 'jon', name: 'Jon', when: () => G.flags.gerste && G.flags.a2_gerste !== 'gegessen', text: () => `${SZA('Er zählt Gerstenkörner in der Hand.')}${Q('Jon', 'Neunundsechzig. Bei uns keimte nie mehr als jedes zweite. Wärme hatten wir. Licht nicht. Man sät eben doppelt.')}` },
    { k: 'odd', name: 'Odd', when: () => G.companions.includes('odr') && G.flags.l3_wache !== 'odd', text: () => `${Q('Odd', 'Als Lehrling habe ich hier die Nieten gezählt. Vierhunderttausend. Eine fehlte, und Verdandi hat mich gelobt. Ich schlafe jetzt daneben wie ein Hund und bin immer noch stolz. Widerlich.')}` }
  ],
  ding: () => 'Inga trägt ein Stück Leinen, das einmal blau war. Es ist ihr Hochzeitstuch.',
  morgen: () => `„Tag ${lagerTag()} · Aquädukt. Ivar schlief ein. Inga schimpfte weiter.“`
};

// ---------- L4 · Vier Völker, ein Topf (Senke, Nachtlager 2) ----------
LAGER.l4 = { ort: 'DIE SENKE', title: 'Vier Völker, ein Topf', portrait: 'freja', bg: 'a2_lager_voelker',
  intro: () => `${SZA('Ein Topf, vier Völker, vier Meinungen, was hineingehört.')}${Q('Jon', 'Robbe, Gerste, Pilz.' + (G.flags.andvari ? ' Und der Zwerg will Steine hineinlegen.' : ''))}
    ${Q('Freya', 'Meine Leute haben zehn Tage Fischhaut gegessen. Sie essen zuerst. Ich nicht. Ich habe keinen Hunger.')}
    ${G.knowledge.asen_saft ? `${Q('Kari', 'Die, die den Baum leergetrunken haben, sind seit vierzig Jahren tot. Wir streiten uns um ihre Reste.')}${SZA(`${G.flags.saved_bror ? 'Bror' : 'Freya'} füllt die erste Schale. Für einen von den anderen.`)}` : ''}
    ${G.flags.a2_sigrun === 'gerettet' ? `${SZA('Sigrun webt am Rand die Namen der Verschwundenen aus dem Moor.')}${Q('Sigrun', 'Mein Mann hat mich gerufen. Jetzt rufe ich sie. Damit sie wissen, wo wir sind.')}`
      : G.flags.a2_sigrun === 'loki' ? SZA('Die alte Weberin sitzt am Rand und webt.')
      : G.flags.a2_sigrun ? `${SZA('Sigruns leerer Webrahmen. Inga knotet einen Faden daran, zu locker.')}${Q('Jon', 'Sigrun hat immer gesagt, sie webt zu locker.')}` : ''}`,
  fragen: () => [
    { title: 'Rationen', wahl: [
      { text: 'Nach Köpfen', meta: 'Vorräte −2 · Moral +1', act: () => { G.supplies = Math.max(0, G.supplies - 2); changeMorale(1); G.lager.antwort = SZA('Niemand ist zufrieden, aber niemand geht.'); } },
      { text: 'Nach Völkern', meta: 'Vorräte +1 · Moral −2 · der offene Streit wird lauter', act: () => { G.supplies += 1; if (!G.knowledge.asen_saft) changeMorale(-2); G.flags.l4_voelker = true; G.lager.antwort = SZA('Vier Feuer statt einem.'); } },
      { text: 'Die vierzig Küstenleute zuerst', meta: 'Vorräte −2 · Freya vertraut dir mehr', act: () => { G.supplies = Math.max(0, G.supplies - 2); G.flags.l4_kueste = true; G.lager.antwort = SZA('Freya nickt einmal.'); } }] },
    { title: 'Die Wache', portrait: 'astrid',
      html: () => `<p>Hrimnirs Feuer stehen auf jedem Hügel im Norden. Jemand muss die Nachtwache am Rand halten. Wer Wache hält, sitzt nicht am Feuer.</p>`,
      wahl: v14() ? [   // T-75: zwei Wege, der Preis steht vorher da
        { text: 'Kari selbst', meta: 'Hinten fehlt die Wärme, zwei erfrieren · −2 LP', echo: true, act: () => { G.flags.a2_geisel = 'wagen'; G.flags.hrimnir_4 = true; G.hp = Math.max(1, G.hp - klein(6)); } },
        { text: 'Astrid', meta: 'Dann steht sie dort allein', echo: true, act: () => { G.flags.a2_geisel = 'astrid'; G.flags.hrimnir_4 = true; } }] : [
        { text: 'Astrid hält Wache', echo: true, act: () => { G.flags.a2_geisel = 'astrid'; G.flags.hrimnir_4 = true; } },
        { text: 'Jon hält Wache', echo: true, act: () => { G.flags.a2_geisel = 'halfdan'; G.flags.hrimnir_4 = true; } },
        { text: 'Kari hält selbst Wache', meta: 'Kari schläft nicht: −2 LP', echo: true, act: () => { G.flags.a2_geisel = 'wagen'; G.flags.hrimnir_4 = true; G.hp = Math.max(1, G.hp - klein(6)); } }] },
    { title: 'Die Kranken', when: () => G.flags.a2_geisel !== 'wagen', wahl: [
      { text: 'Kari hält die Blase über den Krankenschlitten', meta: '−1 LP vor dem Schrein · Kranke −3', act: () => { G.hp = Math.max(1, G.hp - klein(4)); G.sick = Math.max(0, G.sick - 3); } },
      { text: 'Kari schläft', meta: 'Kranke +1 · volle Kraft am Schrein', act: () => { G.sick += 1; } }] }
  ],
  gespraeche: () => [
    { k: 'freya', name: 'Freya, über den Topf hinweg', text: () => Q('Freya', 'Torvald hat meinen Bruder aus dem Feuer getragen, und ich habe ihn vierzehn Jahre gehasst. Ich habe gesehen, dass es eine Frau war. Aber seinen Namen kannte ich, ihren nicht.') },
    { k: 'bror', name: 'Bror', when: () => G.flags.saved_bror, text: () => Q('Bror', 'Bei uns isst man nicht zusammen. Man isst nacheinander, der Älteste zuerst. Hier wäre das Inga. Die würde uns alle verhungern lassen.') },
    { k: 'runa', name: 'Runa', when: () => G.companions.includes('runa'), text: () => Q('Runa', 'Ich habe ausgerechnet, wie viele Menschen von einem Topf satt werden. Es geht nicht auf. Es geht trotzdem.') },
    { k: 'astrid', name: 'Astrid', when: () => G.flags.a2_geisel !== 'astrid', text: () => Q('Astrid', 'Freya zählt meine Schritte. Soll sie. Ich zähle sie selbst.') },
    { k: 'jon', name: 'Jon', when: () => G.flags.a2_geisel !== 'halfdan', text: () => `${SZA('Er schreibt die Namen aus dem Moor ab. Nils schreibt mit.')}${Q('Jon', 'Schreib nicht schöner als ich. Schreib nur richtig.')}` }
  ],
  maxTalks: () => G.flags.a2_geisel === 'wagen' ? 1 : 2,
  ding: () => `${G.flags.andvari ? 'Andvari' : G.companions.includes('odr') ? 'Odd' : 'Runa'} erkennt am Topf eine Zwergenmarke: ein Hochzeitstopf, den man gab, wenn zwei Häuser sich verbanden. „Hier sind es mehr.“`,
  morgen: () => `„Tag ${G.day} · Die Senke. Vier Völker, ein Topf.“`
};

// Lagernächte in die Etappen einhängen
const _legDoneAlt = legDone;
legDone = function () {
  const id = G.leg && { 1: 'l1', 5: 'l3' }[G.leg.i];
  if (id && !G.flags['lager_' + id]) { lagerBeginn(id, 'leg'); G.lager.antwort = G.leg.antwort || null; G.leg.antwort = null; return go('lagernacht'); }
  if (G.leg && G.leg.antwort) { G.leg.banterAt = 1; G.leg.banterHTML = `<div class="banter">${G.leg.antwort}</div>`; G.leg.antwort = null; }
  _legDoneAlt();
};
const _marsch4Alt = SCENES.marsch4;
SCENES.marsch4 = () => {
  if (!G.flags.lager_l2 && !(G.leg && G.leg.step === 'night')) { if (!G.lager) lagerBeginn('l2', 'leg'); return SCENES.lagernacht(); }
  return _marsch4Alt();
};
const _a2LagerAlt = SCENES.a2_lager;
SCENES.a2_lager = () => {
  const s = a2Step('lg');
  if (s === 0 && !G.flags.stab && !v14()) return SCENES.a2_stab();
  if (s === 1 && !G.flags.a2_thing && !G.flags.lager_l4 && !G.lager) return SCENES.a2_wagenthing();
  if (s === 1 && !G.flags.lager_l4) { if (!G.lager) lagerBeginn('l4', 'a2lg'); return SCENES.lagernacht(); }
  return _a2LagerAlt();
};
// Das Wagenthing (E-13, b2 Szene 7): ein Recht für alle, ein Platz bleibt leer oder nicht. Zahlt in Akt III aus (a2_thing).
SCENES.a2_wagenthing = () => {
  const fragt = G.flags.a2_astrid === 'verurteilt' ? 'Jon' : 'Astrid';
  const fertig = (wert, titel, html, chron) => { G.flags.a2_thing = wert; addChronik(`Tag ${G.day} · Senke: ${chron}`);
    openInfo(titel, html, 'Weiter', () => { G.answer = null; saveGame(); renderScene(); }); };
  return { bg: 'a2_lager_voelker', portrait: 'freja', kicker: 'DIE SENKE · NACHTLAGER 1', title: 'Der Kreis',
    html: `${Q('Freya', 'Im Sturm wirft man Fracht über Bord. Menschen nie.')}
      ${SZA('Die Schlitten stehen im Kreis. Ab heute hat hier jedes Volk eine Stimme. Ein Platz ist noch frei.')}
      ${Q('Kari', 'Und Niflheim?')}${Q('Freya', 'Die stehen da oben auf den Hügeln.')}<p><b>Lässt du ihnen den Platz frei?</b></p>`,
    choices: [
      { text: 'Den Platz frei lassen', meta: 'Moral −2 · wirkt in Akt III', echo: true, action: () => { changeMorale(-2);   // [Wert]
        fertig('offen', 'Der leere Platz', `${Q(fragt, 'Sie haben Grünfjord verbrannt.')}${Q('Kari', 'Dann sollen sie hier stehen, wenn wir darüber reden.')}${G.flags.a2_kind ? SZA('Der Junge aus Kessel drei setzt sich hinein. Er wusste nicht, dass es ein Platz war.') : SZA('Es zieht durch die Lücke. Keiner rückt nach.')}`,
          'Ab heute hat jedes Volk eine Stimme. Ein Platz bleibt leer.'); } },
      { text: 'Den Kreis schließen', meta: 'Moral +2 · wirkt in Akt III', echo: true, action: () => { changeMorale(2);   // [Wert]
        fertig('zu', 'Der Kreis', `${SZA('Vier Mann schieben einen Schlitten in die Lücke. Es zieht gleich weniger.')}${Q('Runa', 'Dichter. Ja. So bauen wir auch.')}`,
          'Ab heute hat jedes Volk eine Stimme.'); } }
    ] };
};

// ==================== Akt I ====================
// Torvalds Tür (Grünfjord)
const _skjHubAlt = SCENES.skjoldvik_hub;
SCENES.skjoldvik_hub = () => { const sc = _skjHubAlt();
  sc.pins.push({ x: 36, y: 55, label: 'Tür mit dem halben Ring', done: G.visited.tuer, action: () => go('skjoldvik_tuer') }); return sc; };
SCENES.skjoldvik_tuer = () => { G.visited.tuer = true; G.flags.tuer_saat = true;
  return { bg: 'skjoldvik', portrait: 'torvald', kicker: 'GRÜNFJORD · TORVALDS HAUS', title: 'Torvalds Tür',
    html: `<p>Über dem Sturz hängt an einem Nagel ein halber Ring, die Bruchkante blank gegriffen. Im Türpfosten sitzen alte Kerben, kurz und schräg, nicht von einem Messer.</p><p>Kari geht daran vorbei, seit er laufen kann. Gefragt hat er nie.</p>`,
    choices: [back(null, 'skjoldvik_hub')] }; };

// Rabenbucht: Sorens Depot (Berger 1) und die Kufen (Freya, Tag 7, Nacht)
const _hrafHubAlt = SCENES.hrafnvik_hub;
SCENES.hrafnvik_hub = () => { const sc = _hrafHubAlt();
  if ((G.flags.soren || G.knowledge.soren_kohle) && G.flags.soren !== 'angeklagt') sc.pins.push({ x: 32, y: 45, label: 'Sorens Lager', done: G.visited.depot, action: () => go('hrafnvik_depot') });
  return sc; };
SCENES.hrafnvik_depot = () => { G.visited.depot = true;
  const ch = G.flags.a1_kerbholz ? [] : [
    { text: 'Zwei Fässer Tran nehmen', meta: '+4 Vorräte · Soren hat dann einen Gefallen gut', echo: true, action: () => { G.flags.a1_kerbholz = true; G.supplies += 4; G.sick = Math.max(0, G.sick - 3); changeMorale(2);
      addChronik(`Tag ${G.day} · Rabenbucht: Zwei Fässer Tran auf Schulden. Soren bricht einen Stock längs durch, jeder behält eine Hälfte.`);
      setNote('depot', `Soren ritzt zwei Kerben in einen Stock, eine für jedes Fass, und bricht ihn längs durch. „Eine Hälfte du, eine ich. Wenn einer mit meiner Hälfte kommt und sie passt, dann komme ich.“ ${EFF('+4 Vorräte')}`); } },
    { text: 'Nichts nehmen', meta: 'Ihr schuldet niemandem etwas', action: () => go('hrafnvik_hub') }];
  return { bg: 'hrafnvik', portrait: 'soren', kicker: 'RABENBUCHT · HINTER DEM SCHUPPEN', title: 'Sorens Lager',
    html: `<p>Ein altes Lagerhaus, halb im Eis. An der Tür hängt ein dicker Knoten aus Tau, Sorens Zeichen. Drinnen liegt, was er aus Wracks holt: Nägel, Glas und Fässer voll Tran. Das ist Öl aus Robbenfett, man kann es essen und damit heizen, nur nicht beides.</p>${Q('Soren', 'Zwei Fässer kann ich entbehren. Bezahlen müsst ihr heute nichts. Ich melde mich, wenn ich etwas brauche, und dann sagt ihr nicht Nein.')}`,
    choices: ch.length ? ch : [back(null, 'hrafnvik_hub')] }; };
SCENES.hrafnvik_kufen = () => ({ bg: 'hrafnvik', portrait: 'freja', kicker: 'RABENBUCHT · EISRAND · NACHT', title: 'Die Kufen',
  html: `${SZA('Nachts am Eisrand hackt eine Frau die festgefrorenen Kufen ihres Seglers frei.')}${Q('Die Frau am Eisrand', 'Bleib stehen, Vane. Wenn du Gerste suchst: Es gibt keine. Vierzehn Winter lang lag jedes Jahr ein Sack vor Sorens Tür, und keiner weiß, von wem. Dieses Jahr nicht.')}
    ${SZA('Kari kniet und legt die Hände ans Eis. Es zischt.')}${Q('Die Frau am Eisrand', 'Was kostet dich das?')}
    ${Q('Kari', 'Weiß ich noch nicht. Ich bin –')}
    ${Q('Die Frau am Eisrand', 'Dann ist es zu teuer. Und behalt deinen Namen. Sonst weiß ich, zu wem du gehörst, und muss dich hassen. Ich habe einen halben Monat Eis vor mir.')}
    ${SZA('Sie schneidet einen Span aus ihrem Ruder und stößt ab.')}${Q('Die Frau am Eisrand', 'Wer mit uns fährt, kriegt ein Ruder. Du hast mich nur losgemacht, also gibt es einen Span. Und siehst du an der Küste ein Feuer, das einmal in der Stunde aufflammt: Da lebt noch wer.')}`,
  choices: [{ text: 'Den Span einstecken', red: true, action: () => { G.flags.kufen = true; G.flags.span = true; addChronik(`Tag ${G.day} · Rabenbucht: Eine Frau ohne Namen gibt Kari einen Span aus ihrem Ruder.`); startRoute(1); } }] });

// P1 · Grauhufs Spur (Tag 17, nach der Kluft) und die Kufen vor dem Aufbruch
const _startRouteAusbau = startRoute;
startRoute = function (i) {
  if (i === 1 && !G.flags.kufen && (G.flags.soren || v14())) return go('hrafnvik_kufen');
  if (i === 2 && !G.flags.p1) return go('p1_grauhuf');
  _startRouteAusbau(i);
};
SCENES.p1_grauhuf = () => ({ bg: 'marsch', portrait: 'astrid', kicker: `PFLICHTKAMPF · TAG ${G.day}`, title: 'Der führerlose Schlitten',
  html: `${SZA('Das Pferd zieht den ersten Schlitten allein. Am Waldrand bellen Hunde.')}${Q('Astrid', 'Hrimnirs Späher. Die wollen nicht kämpfen. Die wollen die Letzten. Drei Schlitten.')}
    <p class="note boss-note">Sonderregel: Nach ${isStory() ? 4 : 5} Runden erreicht der führerlose Schlitten den Wald, dann ist der Kampf vorbei. Jeder Schlag, den Kari nicht blockt, trifft einen der drei Nachzüglerschlitten.</p>`,
  choices: [{ text: 'Die Nachzügler decken', meta: 'Pflichtkampf', red: true, action: () => startFight({ title: 'Der führerlose Schlitten', rewards: 'normal',
    enemies: isStory() ? ['spaeherhund', 'spaeherhund'] : ['spaeherhund', 'spaeherhund', 'hundemeister'], survive: isStory() ? 4 : 5, surviveText: 'Der führerlose Schlitten erreicht den Wald.',
    sleds: { hp: [8, 8, 8], names: ['der vorderste Nachzüglerschlitten', 'der mittlere Nachzüglerschlitten', 'der hinterste Nachzüglerschlitten'] },
    onWin: () => { const v = (G.kampf && G.kampf.verlust) || 0; G.flags.p1 = true;
      if (v) { loseSurvivors(2 * v, 'Hrimnirs Späherhunde holen Nachzügler'); if (!v14()) G.supplies = Math.max(0, G.supplies - v); einerFriert('Hrimnirs Späherhunde'); }   // die Nachzügler kommen auf einem deiner Schlitten unter
      changeMorale(3 - v); addChronik(v ? `Tag ${G.day} · ${v} Nachzüglerschlitten blieben bei den Hunden.` : `Tag ${G.day} · Die Hunde bekamen niemanden.`);
      go('p1_danach'); } }) }] });
SCENES.p1_danach = () => ({ bg: 'marsch', portrait: 'eyvind', kicker: 'NACH DEM KAMPF', title: 'Das Pferd wartet',
  html: `${G.flags.grauhuf ? SZA('Das Pferd trägt den Mantel noch, den du ihm umgebunden hast.') : SZA('Für den Mantel war keine Zeit, jetzt hat das Pferd Reif auf dem Rücken.')}${Q('Nils', 'Wie es heißt, wusste auch nur sie. Na ja. Pferde zählen sowieso nicht.')}${SZA('Er schreibt es trotzdem auf, ganz unten: „Pferd. Läuft noch.“')}`,
  choices: [{ text: 'Weiter nach Windheim', red: true, action: () => startRoute(2) }] });

// E-34 · Hitze: Jon misst das Fieber. Danach das Fenster „Neuer Build“ (startRoute → lernen).
SCENES.feuer_loeffel = () => ({ bg: 'lager', portrait: 'halfdan', kicker: `LAGER · TAG ${G.day}`, title: 'Der Löffel',
  html: `${SZA('Jon hält dir einen Löffel Rindensud hin.')}${Q('Jon', 'Trink. Es hilft gegen gar nichts, aber es riecht nach Medizin. Seit dem Südtor hast du Fieber, Junge, und es wird schlimmer, sobald einer seinen Namen sagt.')}
    ${SZA('Er sagt „Torvald“. Der Löffel in deiner Hand wird rot, dann gelb.')}${Q('Jon', 'Lass los! Drei Stück hat mir deine Mutter so verdorben. Bei Rot hat sie das Eis vom Brunnen getaut. Bei Gelb hat sie sich die Finger verbrannt und gesagt, es sei nichts.')}
    ${SZA('Er drückt deine Hand in den Schnee, bis es aufhört zu zischen.')}${Q('Jon', 'Wütend sein darfst du, das wärmt uns alle. Mach nichts halb, hätte er gesagt, aber kühl dich ab, bevor es gelb wird. Behalt den Löffel, ich habe ja noch einen. Genau einen.')}`,
  choices: [{ text: 'Den Löffel einstecken', red: true, action: () => { G.flags.lernszene4 = true; startRoute(G.flags.lernEtappe ?? G.station ?? 0); } }] });
// E-34 · Sagas: Alle erzählen zusammen über Torvald, Kari beendet es.
SCENES.feuer_torvald = () => ({ bg: 'lager', portrait: 'astrid', kicker: `LAGER · TAG ${G.day} · NACHT`, title: 'Das Schneehuhn',
  html: `${SZA('Keiner kann schlafen. Astrid fängt einfach an.')}${Q('Astrid', 'Torvald war der beste Speer an allen Fjorden. Als ich ein Mädchen war, hat er mich auf Schneehühner mitgenommen und kein einziges getroffen.')}
    <div class="banter"><p><b>Jon:</b> Er hat nur die nicht getroffen, die Junge hatten. Das waren komischerweise alle.</p><p><b>Nils:</b> Am Tor hat er den Speer auch runtergenommen. Vielleicht war das auch so einer.</p></div>
    <div class="banter">${G.flags.saved_bror ? '<p><b>Bror:</b> Ich kannte ihn nicht. Aber der Griff ist ganz dünn, da hat jemand sehr lange festgehalten.</p>' : ''}${G.companions.includes('odr') ? '<p><b>Odd:</b> Die Eule fragt, ob das alles stimmt. Ich habe ihr gesagt, darum geht es gerade nicht.</p>' : '<p>Gunnar sagt nichts. Aber er rückt näher.</p>'}</div>
    ${SZA('Das Feuer ist aus, und keiner friert. Alle sehen dich an.')}${Q('Kari', 'Jeden Morgen hat er mir den Griff gerade gerückt. Ich konnte es seit Jahren. Ich habe ihn jeden Morgen wieder ein bisschen falsch gehalten, damit er kommt.')}`,
  choices: [{ text: 'Am kalten Feuer sitzen bleiben', red: true, action: () => { G.flags.lernszene3 = true; addChronik(`Tag ${G.day} · Am Feuer: eine Geschichte über Torvald, von allen erzählt. Das Ende wusste nur Kari.`); startRoute(G.flags.lernEtappe ?? G.station ?? 1); } }] });

// C1 · Die Quote gegen sie wenden (Spiegel-See)
SCENES.c1_plan = () => ({ bg: 'spiegelsee', portrait: 'runa', kicker: 'COUP · IM PILZKELLER', title: 'Die Quote gegen sie wenden',
  html: `${SZA('Runa zieht das Quoten-Buch unter dem Mantel hervor. Ihre Hände zittern.')}${Q('Runa', 'Eins von vier ist nur die Zahl. Das Gesetz steht auf der ersten Seite: „Wer als Zugang eingetragen ist, wird aufgenommen.“')}
    ${G.companions.includes('odr') ? Q('Odd', 'Das hat sie selbst geschrieben. Vor vierzig Jahren. Damals gab es noch genug.') : ''}
    ${Q('Kari', 'Und wer trägt ein?')}${Q('Runa', 'Wer die Feder hat. Heute Nacht ich.')}
    ${Q('Jon', 'Fünfundfünfzig Kranke und Alte. Vierzig freie Zeilen. Fünfzehn müssen mit euch durch den Wall.')}`,
  choices: [
    { text: 'Die Kranken zuerst', meta: schlittenListe(1).some(id => id !== 'speicher') ? 'Ein Schlitten taut auf · am Morgen 1 Block mehr nötig' : 'Am Morgen 1 Block mehr nötig', echo: true, action: () => { G.flags.a1_liste = 'kranke'; antwortDann('Vierzig Kranke stehen im Buch, und die Ältesten binden sich die Stiefel zu.', () => go('spiegelsee_nacht')); } },
    { text: 'Die Ältesten zuerst', meta: 'Nach dem Ausbruch friert ein Schlitten durch', echo: true, action: () => { G.flags.a1_liste = 'alte'; antwortDann('Die Alten stehen im Buch, und die Kranken müssen mit durch den Wall.', () => go('spiegelsee_nacht')); } },
    { text: 'Jon entscheidet', meta: 'Moral +2', echo: true, action: () => { G.flags.a1_liste = 'halfdan'; changeMorale(2); antwortDann('Jon sagt Runa vierzig Namen, und seinen eigenen lässt er weg.', () => go('spiegelsee_nacht')); } }] });
SCENES.c1_wall = () => ({ bg: 'spiegelsee', portrait: 'astrid', kicker: 'COUP · AM MORGEN', title: 'Der Schildwall',
  html: `${SZA('Zwei lassen sich nicht eintragen, die Alten mit dem Salz.')}${Q('Alte', 'Ich bin kein Zugang. Ich bin seine Frau.')}
    ${SZA('Vierzig gehen hinein. Dann drehen die Automaten sich um.')}${G.companions.includes('odr') ? Q('Odd', 'Sie lässt sie rein, weil sie draufstehen. Sie hätte sie auch ertränkt, wenn sie draufgestanden hätten. Ordnung ist Ordnung.') : ''}
    ${Q('Astrid', 'Ich halte das Tor. Ich bin gut darin, Dinge zu halten, die nicht zu halten sind.')}
    <p class="note boss-note">Sonderregel: In den ersten drei Runden muss Kari am Zugende mindestens ${G.flags.a1_liste === 'kranke' ? 4 : 3} Block haben. Jede Runde mit weniger streicht einen Namen aus dem Buch.</p>`,
  choices: [{ text: 'Den Schildwall halten', meta: 'Akt-I-Bosskampf', red: true, action: () => {
    G.flags.gunnar_weg = true; G.flags.c1 = true;
    if (!G.flags.defection) { G.flags.defection = Math.min(defectors(), Math.max(0, G.survivors - 10)); loseSurvivors(G.flags.defection, 'Erschöpfte Leute aus Grünfjord bleiben bei den Nornen'); }
    seeKampf({
      halten: { rounds: 3, block: G.flags.a1_liste === 'kranke' ? 4 : 3 },
      onWin: () => { const f = (G.kampf && G.kampf.halten) || 0;
        if (G.flags.a1_liste === 'alte') einerFriert('Ausbruch am Spiegel-See');
        addChronik(`Tag ${G.day} · Spiegel-See: ${40 - f} Zugänge stehen in Verdandis Buch${f ? `, ${f} Namen wurden wieder gestrichen` : ''}. Die Feder führte Runa.`);
        addChronik(`Tag ${G.day} · Herz-Kuppel. Eingetragen, also eingelassen.`);
        if (G.flags.a1_liste === 'kranke') return tauenLassen(() => go('c1_rueck'));   // die Kranken sind jetzt in der Kuppel (S-21)
        go('c1_rueck'); } }); } }] });
SCENES.c1_rueck = () => ({ bg: 'spiegelsee', portrait: 'verdandi', kicker: 'COUP · RÜCKSCHLAG', title: 'Wer hat die Feder geführt?',
  html: `${Q('Verdandi', `${40 - ((G.kampf && G.kampf.halten) || 0)} Zugänge. Ordnungsgemäß eingetragen. Wer hat die Feder geführt?`)}
    ${SZA('Runa steht schon draußen im Schnee. Sie antwortet nicht. Später schreibt Nils auf: „Runa.“ Die in der Kuppel stehen schon auf seiner Rinde, bei den Lebenden. Sie zählen weiter zu euch.')}
    ${G.flags.a1_liste === 'kranke' ? SZA('Die Ältesten laufen neben dir, weil du die Kranken zuerst eingetragen hast.') : G.flags.a1_liste === 'alte' ? SZA('Drei husten jetzt schlimmer, weil ihre Zeilen an die Alten gingen.') : ''}
    ${G.flags.a1_liste === 'halfdan' ? `${SZA('Am Kraterrand fragt Kari Jon, warum er sich nicht selbst eingetragen hat.')}${Q('Jon', 'Weil ich der Einzige bin, der den Husten von euch allen kennt. Und weil Nils draußen ist.')}` : ''}`,
  choices: [{ text: 'Weiter', red: true, action: () => go('zs_ylva5') }] });

// ==================== Akt II ====================
// Berger 2: die Bergerin in der Tributkammer
const _awAlt = SCENES.a2_asenwacht;
SCENES.a2_asenwacht = () => { const sc = _awAlt();
  if (sc.pins) sc.pins.push({ x: 80, y: 70, label: 'Die Bergerin', done: G.visited.bergerin, action: () => go('a2_bergerin') });
  return sc; };
SCENES.a2_bergerin = () => { G.visited.bergerin = true;
  return { bg: 'a2_asenwacht', portrait: 'soren', kicker: 'ASEN-WACHT · TRIBUTKAMMER', title: 'Die Bergerin',
    html: `<p>In der Tributkammer sitzt eine Frau zwischen offenen Truhen und sortiert Asen-Ringe nach Gewicht. Am Türpfosten hängt ein Netzknoten aus Tau, wie in Rabenbucht.</p>
      ${Q('Kari', 'Gehört das dir?')}<p><b>Bergerin:</b> „Es gehört dem, der es aufhebt. Ich tausche nur. Gold gegen Brot, Brot gegen Tran. Gold ist nichts mehr wert, aber Brot.“</p>
      ${G.flags.a1_kerbholz ? '<p>Sie sieht den halben Stock an Karis Gürtel und lacht kurz. „Sorens Kerben. Der vergisst nichts. Zahl ihm, wenn er kommt. Er kommt immer.“</p>' : ''}`,
    choices: [back(null, 'a2_asenwacht')] }; };

// E3 und P2 · vor der Basalthöhle
const _hoehleAlt = SCENES.a2_hoehle;
SCENES.a2_hoehle = () => {
  if (!G.flags.p2) return SCENES.p2_sturm();
  if (G.flags.p2 === 'kampf') return SCENES.p2_platte();
  return _hoehleAlt();
};
SCENES.p2_sturm = () => { const ch = [];
  if (!G.flags.a2_loki_pfad && !G.flags.e3 && !isStory()) ch.push({ text: 'Den tiefen Nebel gehen (Elite)', meta: 'Drei starke Nebelgänger · einer der Verschwundenen kommt zurück', action: () => startFight({ title: 'Der tiefe Nebel', enemies: ['nebelgaenger', 'nebelgaenger', 'nebelgaenger'], isElite: true, rewards: 'elite', hpBonus: 1.1,
    onWin: () => { G.flags.e3 = true; G.survivors += 1; changeMorale(4); addChronik(`Tag ${G.day} · Moor: Arnulf kommt aus dem Nebel zurück. Er weiß nicht mehr, wie er heißt. Nils sagt es ihm.`);
      openInfo('Arnulf', `${Q('Nils', 'Du heißt Arnulf. Du schuldest Dagny noch ein Fass.')}<p><b>Arnulf:</b> „Wer ist Dagny?“</p>${Q('Nils', 'Sie ist tot. Du musst es nicht mehr bezahlen.')}`, 'Weiter', () => renderScene()); } }) });
  ch.push({ text: 'Durch den Sturm zur Höhle', meta: 'Pflichtkampf', red: true, action: () => startFight({ title: 'Die Sucher im Sturm', feld: 'sturm', enemies: ['laeuterer', 'laeuterer', 'schildwaechter'], rewards: 'normal', hpBonus: 0.8,
    handShrink: true, survive: 4, surviveText: 'Die Karawane erreicht die Höhle.', heatHunt: true, firstMiss: !!G.flags.a2_gedaempft,
    onWin: () => { G.flags.p2 = 'kampf'; go('a2_hoehle'); } }) });
  return { bg: 'kampf_sturm_fern', portrait: 'runa', kicker: `PFLICHTKAMPF · TAG ${G.day}`, title: 'Die Sucher im Sturm',
    html: `${SZA('Im Sturm gehen Lampen. Sie bewegen sich gegen den Wind.')}${Q('Runa', 'Die suchen nicht uns. Die suchen Wärme. Also dich. Zur Höhle sind es vier Stunden, wenn wir laufen. Wenn wir gehen, brauche ich nicht zu rechnen.')}
      <p class="note boss-note">Sonderregel: Jede Runde zieht Kari eine Karte weniger. Nach vier Runden ist die Höhle erreicht. Jeder Punkt Hitze über 5 macht die Angriffe der Automaten stärker.${G.flags.a2_gedaempft ? ' Weil der Keim gedämpft brennt, geht ihr erster Angriff jeder Runde ins Leere.' : ''}</p>`,
    choices: ch }; };
SCENES.p2_platte = () => ({ bg: 'a2_moor', portrait: 'runa', kicker: 'NACH DEM STURM', title: 'Die Befehlsplatte',
  html: `${SZA('Runa kratzt das Eis von einer Brisingplatte auf dem toten Läuterer.')}${Q('Runa', '‚Holt den Keim. Der Junge zählt nicht.‘ Das hat Verdandi selbst geschrieben. Sie hat mir das Schreiben beigebracht. Ich erkenne jeden Bogen.')}`,
  choices: [{ text: 'In die Höhle', red: true, action: () => { G.flags.p2 = true; addChronik(`Tag ${G.day} · Vor der Höhle: Verdandi greift zum ersten Mal selbst nach dem Keim.`); go('a2_hoehle'); } }] });

// C2 · Die Belagerung (Kliff)
const _kliffAnkAlt = SCENES.a2_kliff_ankunft;
SCENES.a2_kliff_ankunft = () => { const sc = _kliffAnkAlt(); sc.choices = [{ text: 'Vom Kamm aus planen', meta: 'Coup in drei Phasen', red: true, action: () => go('c2_plan') }]; return sc; };
SCENES.c2_plan = () => ({ bg: 'a2_kliff_kamm', portrait: 'astrid', kicker: `COUP · VOM KAMM AUS · TAG ${G.day}`, title: 'Die Belagerung',
  html: `${SZA('Oben eine Siedlung aus umgedrehten Booten. Unten der Ring der Plünderer, sechs Feuer. Draußen auf dem Eis zwölf Brising-Schlitten. Auf dem höchsten Kiel ein Signalfeuer, das jede Stunde einmal aufflammt.')}
    ${Q('Astrid', 'Das Zeichen der Sturmtöchter. Freya führt sie. Sie zählt die Stunden, die sie noch hält. Ich gehe hinten, wenn ihr hineingeht.')}
    ${G.companions.includes('runa') ? Q('Runa', 'Zwölf Schlitten aus Brising auf Küsteneis. Salz macht es mürbe. Ich rechne das Gewicht.') : ''}`,
  choices: [
    { text: 'Die Landseite', meta: 'kürzer, lauter · der Alarm beginnt bei 1', echo: true, action: () => { G.flags.a2_kliff_weg = 'land'; go('c2_ring'); } },
    { text: 'Die Eisseite', meta: v14() ? 'länger, leiser' : 'länger, leiser · in Phase 3 reicht Hitze 9', echo: true, action: () => { G.flags.a2_kliff_weg = 'eis'; go('c2_ring'); } }] });
SCENES.c2_ring = () => ({ bg: 'a2_kliff', portrait: 'kaelen', kicker: 'PHASE 1 · NACHT', title: 'Durch den Ring',
  html: `${SZA('Schleichen ist nichts für einen Jungen mit einem Feuer in der Brust. Jeder Schritt im Schnee zischt.')}
    <p class="note boss-note">Sonderregel: Spielt Kari mehr als drei Karten in einem Zug oder hat er mehr als 6 Hitze, steigt der Alarm. Bei 3 kommt der Hauptmann früher. Nach fünf Runden ist Kari an der Barrikade.</p>`,
  choices: [{ text: 'Durch den Ring schleichen', red: true, action: () => startFight({ title: 'Durch den Ring', enemies: ['messing_brille', 'messing_brille'], rewards: 'none', hpEach: [0.8, 0.8],
    alarm: true, alarmStart: G.flags.a2_kliff_weg === 'land' ? 1 : 0, survive: 5, surviveText: 'Kari erreicht die Barrikade.',
    onWin: () => { G.flags.c2_alarm = (G.kampf && G.kampf.alarm) || 0; go('c2_freya'); } }) }] });
SCENES.c2_freya = () => ({ bg: 'a2_kliff_mauer', portrait: 'freja', kicker: 'AN DER BARRIKADE', title: 'Einmal in der Stunde',
  html: `${SZA('Über der Barrikade ein Speer, dahinter eine Mütze aus Robbenfell.')}${Q('Freya', 'Noch ein Schritt, und du bist ein Loch im Schnee.')}
    ${SZA('Sie sieht das Glühen. Der Speer sinkt eine Handbreit.')}${Q('Freya', G.flags.kufen ? 'Der mit den Kufen.' : 'Ein Vane, der glüht.')}
    ${Q('Kari', 'Einmal in der Stunde. Ich habe mitgezählt. Ich bin Kari aus Grünfjord.')}
    ${Q('Freya', (G.flags.kufen ? 'Ich hatte dich gebeten, das nicht zu sagen. ' : '') + 'Dann bist du Torvalds Junge. Komm rein. Die Mitte halte ich, dir traue ich nicht. Erst die Mauer. Dann du.')}
    <p class="note boss-note">Phase 2: Drei Abschnitte der Bootsmauer (Grünfjord, Küste, Mitte). Jeder Schlag, den Kari nicht blockt, trifft einen Abschnitt. ${G.flags.c2_alarm >= 3 ? 'Der Alarm war zu laut: Der Hauptmann ist von Anfang an dabei.' : 'Nach vier Runden greift der Hauptmann selbst an.'}</p>`,
  choices: [{ text: 'Die Mauer aus Booten halten', red: true, action: () => { const st = isStory() ? 4 : 0;
    startFight({ title: 'Die Mauer aus Booten', enemies: G.flags.c2_alarm >= 3 ? ['pluenderer_hauptmann', 'pluenderer'] : ['pluenderer', 'pluenderer', 'fackel'], rewards: 'normal', isBoss: G.flags.c2_alarm >= 3,
      survive: G.flags.c2_alarm >= 3 ? 99 : 4, surviveText: 'Die Mauer hält. Am Tor steht der Hauptmann.',
      sleds: { hp: [12 + st, 12 + st, 18 + st], names: ['der Abschnitt von Grünfjord', 'der Abschnitt der Küste', 'die Mitte'], order: 'mitte' },
      onWin: () => { const v = (G.kampf && G.kampf.verlust) || 0; G.flags.c2_mauer = v; if (v) loseSurvivors(2 * v, 'Plünderer brechen in die Bootsmauer ein');
        if (G.flags.c2_alarm >= 3) return c2Hammer(); go('c2_hauptmann'); } }); } }] });
function c2Hammer() { gainRelic('thryms_hammer'); G.flags.a2_boss = true; addChronik(`Tag ${G.day} · Kliff: Der Hauptmann fällt am Tor. Sein Hammer steckt im Torbalken, zu groß für einen Menschen.`); go('c2_eis'); }
SCENES.c2_hauptmann = () => ({ bg: 'a2_kliff_mauer', portrait: 'astrid', kicker: 'BOSS VON AKT II', title: 'Der Hauptmann am Tor',
  html: `<p>Vorne der Hauptmann. Er trägt einen Hammer, viel zu groß für einen Menschen. Jeder dritte Schlag geht durch jeden Schild.</p>`,
  choices: [{ text: 'Das Tor halten', meta: 'Boss-Kampf', red: true, action: () => startFight({ title: 'Der Hauptmann am Tor', enemies: ['pluenderer_hauptmann', 'pluenderer'], isBoss: true, rewards: 'boss', hpEach: [1, 0.6], onWin: () => c2Hammer() }) }] });
SCENES.c2_eis = () => { const ziel = G.flags.a2_kliff_weg === 'eis' ? 9 : 10;
  return { bg: 'a2_kliff', portrait: 'runa', kicker: 'PHASE 3 · MORGEN', title: 'Das Eis unter den Kufen',
    html: `${SZA('Draußen warten die Schlitten, auf jedem sechs Männer.')}${G.companions.includes('runa') ? Q('Runa', 'Wenn das Eis bricht, ist es vorbei! Es bricht nur nicht von allein! Das war keine Bitte, Kari!') : ''}
      <p class="note boss-note">Kari geht allein hinaus. Ziel: Hitze ${ziel} am Ende eines Zuges. Jeder Punkt Hitze über 6 kostet 1 LP pro Runde. Das ist gewollt.</p>`,
    choices: [{ text: 'Das Feuer in das Eis legen', red: true, action: () => startFight({ title: 'Das Eis unter den Kufen', enemies: ['eisschlitten', 'eisschlitten', 'eisschlitten'], rewards: 'none', heatGoal: ziel,
      onWin: () => { G.maxHp = Math.max(klein(30), G.maxHp - klein(6)); G.hp = Math.min(G.hp, maxHpEff()); G.flags.c2 = true;
        addChronik(`Tag ${G.day} · Kliff: Das Eis reißt in einem Stern aus Licht. Zwölf Schlitten sinken. Kari verliert dauerhaft 2 Max-LP.`); go('c2_danach'); } }) }] }; };
SCENES.c2_danach = () => ({ bg: 'key_kliff_eisbruch', portrait: 'freja', kicker: 'NACH DEM EISBRUCH', title: 'Zu teuer',
  html: `${SZA('Freya zieht Kari an den Füßen vom Eis. Seine Hände sind grau.')}${Q('Freya', 'Das war zu teuer.')}`,
  choices: [{ text: 'Aufs Kliff', red: true, action: () => go('a2_kliff') }] });

// Kliff: Leichenhai und die Einlösung des Kerbholzes (Berger 3)
const _kliffAlt = SCENES.a2_kliff;
SCENES.a2_kliff = () => { const sc = _kliffAlt();
  sc.pins.push({ x: 60, y: 82, label: 'Das Eisloch', done: G.visited.leichenhai, action: () => go('a2_leichenhai') });
  if (G.flags.a1_kerbholz && !G.flags.kerbholz_eingeloest) sc.pins.push({ x: 26, y: 50, label: 'Ein Ruderknecht', new: true, action: () => go('a2_kerbholz') });
  return sc; };
SCENES.a2_leichenhai = () => { const done = G.visited.leichenhai;
  return { bg: 'a2_kliff', portrait: 'freja', kicker: 'KLIFF · AM EISLOCH', title: 'Der Leichenhai',
    html: `${SZA('Im Eisloch treibt ein Hai, grau und lang wie ein Boot.')}${Q('Freya', 'Leichenhai. Frisst, was das Meer nimmt. Frisch macht er dich erst betrunken und dann tot. Man gräbt ihn ein und wartet drei Monde.')}
      ${Q('Jon', 'Die Leber. Tran gegen die krummen Beine der Kinder. Der hilft heute, nicht in drei Monden.')}`,
    choices: done ? [back(null, 'a2_kliff')] : [
      { text: 'Der Tran für die Kinder der Karawane', meta: 'Kranke −2', action: () => { G.visited.leichenhai = true; G.sick = Math.max(0, G.sick - 2); go('a2_kliff'); } },
      { text: 'Der Tran für die Kinder am Kliff, die bleiben', meta: 'Bund mit der Küste', action: () => { G.visited.leichenhai = true; G.flags.leichenhai_kueste = true; changeMorale(2); go('a2_kliff'); } }] }; };
SCENES.a2_kerbholz = () => ({ bg: 'a2_kliff', portrait: 'soren', kicker: 'KLIFF · DIE EINLÖSUNG', title: 'Soren will seinen Gefallen',
  html: `${SZA('Ein Ruderknecht aus Rabenbucht legt einen halben Stock auf den Tisch. Karis Hälfte passt.')}
    <p><b>Ruderknecht:</b> „Soren will seinen Gefallen. Entweder gehört ihm, was von den zwölf Schlitten im Eis zu holen ist. Oder das Brising eurer Toten: Schnallen, Nadeln, das Gürtelschloss von dem am Tor.“</p>
    ${Q('Freya', 'Berger. Sie nennen die tote Welt ihren Strand. Was das Meer nimmt, gehört dem Meer.')}`,
  choices: [
    { text: 'Ihm die Schlitten im Eis lassen', meta: 'Die Küste sieht darin einen Raub am Meer', echo: true, action: () => { G.flags.kerbholz_eingeloest = 'schlitten'; changeMorale(-3); kerbEnde(); } },
    { text: 'Das Brising der Toten', meta: 'Dinge, an denen Namen hingen · Jon sieht weg', echo: true, action: () => { G.flags.kerbholz_eingeloest = 'tote'; changeMorale(-2); kerbEnde(); } }] });
function kerbEnde() { addChronik(`Tag ${G.day} · Kliff: Der Ruderknecht legt beide Hälften des Kerbholzes zusammen und wirft sie ins Feuer.`); go('a2_kliff'); }

// Senke: Der Stab
SCENES.a2_stab = () => ({ bg: 'a2_lager_voelker', portrait: 'astrid', kicker: 'AM RAND DER SENKE', title: 'Der Stab',
  html: `${SZA('Ein Stab in einem Steinhaufen, umwickelt mit frischer Weide. Im Schaft sitzen Kerben, kurz und schräg.')}${G.flags.tuer_saat ? Q('Kari', 'Die waren bei uns in der Tür.') : ''}
    ${Q('Astrid', G.flags.tuer_saat ? 'Dann hat Ulfs Hof eine Schwester aufgenommen, eine Seherin. Eine Kerbe für jede Nacht unter Dach. Später hat man die Höfe danach gefragt.' : 'Eine Schwester, eine Seherin. Eine Kerbe für jede Nacht unter einem Dach. Später hat man die Höfe danach gefragt.')}
    ${G.knowledge.torvald_bruder ? Q('Jon', 'In der Geisel-Halle standen sieben Frauennamen, und in einer Nische lag dieselbe Weide. Eine geht die Gräber noch ab.') : ''}`,
  choices: [
    { text: 'Nils schreibt auf, was hier steht', meta: '„Eine Schwester. Name nicht bekannt.“', action: () => { G.flags.stab = 'notiert'; addChronik(`Tag ${G.day} · Senke: Eine Schwester. Name nicht bekannt.`); go('a2_lager'); } },
    { text: 'Vorbeiziehen', action: () => { G.flags.stab = 'vorbei'; go('a2_lager'); } }] });
