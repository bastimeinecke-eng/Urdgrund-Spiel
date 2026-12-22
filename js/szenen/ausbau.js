// Ausbau Story 1.0 · Akt I und II
// Lagernächte (L1–L4), Pflichtkämpfe (P1, P2), Elite-Wege (E1 in route.js, E3), Coups (C1, C2),
// Reste der alten Welt (Torvalds Tür, Berger, Leichenhai, Der Stab) und die Liebesgeschichte (Hrafnvik, Kufen).
// Alles hängt sich an vorhandene Szenen an, damit die alten Dateien klein bleiben.

if (typeof ENEMIES !== 'undefined') Object.assign(ENEMIES, {
  eisschlitten: { name: 'Brising-Schlitten', sprite: 'raider', hp: 34,
    pattern: [{ t: 'atk', v: 7, n: 'Armbrust vom Schlitten' }, { t: 'atk', v: 5, hits: 2, n: 'Zwei Bolzen' }, { t: 'blk', v: 8, n: 'Hinter der Kufe' }] },
  spaeherhund: { name: 'Späherhund', sprite: 'wolf', hp: 18,
    pattern: [{ t: 'atk', v: 4, hits: 2, n: 'Zwei Bisse' }, { t: 'atk', v: 6, n: 'Anspringen' }] }
});

const SZA = t => `<p class="regie">${t}</p>`;
const NACHT = (t) => `<p class="note">${t}</p>`;

// ==================== Lagernacht ====================
// Drei Führungsfragen (Rationen, Wache, Kranke), zwei Gespräche, ein Morgen.
// G.lager = { id, step, talks: [], antwort, then }  then: 'leg' (zurück ins Nachtlager) oder 'a2lg' (Lager der vier Völker)
const LAGER = {};

function lagerBeginn(id, then) { G.lager = { id, step: 0, talks: [], antwort: null, then }; G.answer = null; }
function lagerWeiter() { G.lager.step++; G.lager.antwort = null; saveGame(); renderScene(); }
function lagerEnde() {
  const L = G.lager; G.flags['lager_' + L.id] = true; G.lager = null; saveGame();
  if (L.then === 'leg') { G.leg.step = 'night'; return go(LEGS[G.leg.i].scene); }
  if (L.then === 'a2lg') { G.scene = 'a2_lager'; return a2Next('lg', 2); }
}

SCENES.lagernacht = () => {
  const L = G.lager, cfg = LAGER[L.id];
  const head = { bg: cfg.bg || 'lager', kicker: `LAGERNACHT · ${cfg.ort} · TAG ${G.day}` };
  const fragen = cfg.fragen().filter(f => !f.when || f.when());
  const stand = `<p class="note">Vorräte <strong>${G.supplies} Tage</strong> · Kranke <strong>${G.sick}</strong> · Moral <strong>${G.morale}</strong> · Überlebende <strong>${G.survivors}</strong></p>`;
  if (L.step === 0) return Object.assign(head, { portrait: cfg.portrait, title: cfg.title, html: cfg.intro() + stand,
    choices: [{ text: 'Ans Feuer', red: true, action: () => lagerWeiter() }] });
  const fi = L.step - 1;
  if (fi < fragen.length) {
    const f = fragen[fi];
    return Object.assign(head, { portrait: f.portrait || cfg.portrait, title: f.title, html: (L.antwort || '') + (f.html ? f.html() : '') + stand,
      choices: f.wahl.filter(w => !w.when || w.when()).map(w => ({ text: w.text, meta: w.meta, echo: w.echo, action: () => { w.act(); lagerWeiter(); } })) });
  }
  const gespraeche = cfg.gespraeche().filter(g => !g.when || g.when());
  const max = (cfg.maxTalks ? cfg.maxTalks() : 2);
  if (!L.schlaf && L.talks.length < max && gespraeche.some(g => !L.talks.includes(g.k))) {
    return Object.assign(head, { portrait: cfg.portrait, title: 'Am Feuer',
      html: (L.antwort || '') + `<p>Am Feuer sitzen mehr Menschen, als Kari in einer Nacht sprechen kann. ${max - L.talks.length === 2 ? 'Zwei Gespräche.' : 'Noch ein Gespräch.'}</p>`,
      choices: gespraeche.filter(g => !L.talks.includes(g.k)).map(g => ({ text: g.name, action: () => { L.talks.push(g.k); L.antwort = g.text(); if (g.act) g.act(); saveGame(); renderScene(); } }))
        .concat([{ text: 'Schlafen gehen', meta: 'Das Feuer verlassen', action: () => { L.schlaf = true; L.antwort = null; renderScene(); } }]) });
  }
  const morgen = cfg.morgen();
  return Object.assign(head, { portrait: 'keim', title: 'Der Morgen',
    html: (L.antwort || '') + (cfg.ding ? `<p class="regie">${cfg.ding()}</p>` : '') + `<blockquote class="brief">${morgen}</blockquote>`,
    choices: [{ text: 'Weiter', red: true, action: () => { addChronik(morgen.replace(/„|“/g, '')); lagerEnde(); } }] });
};

// ---------- L1 · Gunnars Schlüssel (Tag 10, Etappe Hrafnvik → Kluft) ----------
LAGER.l1 = { ort: 'ZWISCHEN HRAFNVIK UND DER KLUFT', title: 'Gunnars Schlüssel', portrait: 'gunnar', bg: 'lager',
  intro: () => `${SZA('Schnee seit Mittag. Die Schlitten stehen enger als nötig. Jon hat am Abend die Säcke gezählt und dreimal neu angefangen.')}
    ${Q('Jon', 'Acht Tage. Wenn keiner hungert, sechs. Bis über die Kluft brauchen wir sieben.')}
    ${Q('Gunnar', 'Dann hungert eben jemand.')}${SZA('Er sagt es freundlich, als hätte er eine Lösung.')}
    ${Q('Gunnar', 'Der Schlüssel zur Rationskiste gehört zum Speicher. Ich habe dreißig Winter den Speicher geführt. Torvald hätte ihn mir gegeben.')}
    ${SZA('Astrid stellt sich zwischen Gunnar und den Schlitten, ohne Eile.')}${Q('Astrid', 'Der Speer ist beim Jungen gelandet. Der Schlüssel auch.')}
    ${Q('Gunnar', 'Der Speer ist zum Kämpfen. Der Schlüssel ist zum Rechnen. Kann der Junge rechnen?')}
    ${Q('Leif', 'Er kann nicht mal den Speer halten.')}
    ${MEHR('', SZA('Dagny lacht. Es ist das einzige Lachen am Feuer.') + Q('Dagny', 'Leif, wenn du so weitermachst, bekommt Grauhuf deinen Mantel auch.'))}
    ${G.flags.soren_kohle ? Q('Jon', 'Es fehlen zwei Säcke Gerste. Ich habe sie nicht verloren.') : ''}`,
  fragen: () => [
    { title: 'Rationen', html: () => `${SZA('Die zwei Alten vom Kornspeicher streiten über den Topf hinweg.')}${Q('Ivar', 'Schnee kauen spart Brennholz.')}${Q('Inga', 'Und die Zähne.')}${Q('Dagny', 'Ivar, Inga, Ruhe! Grauhuf will schlafen.')}`, wahl: [
      { text: 'Gleich für alle', meta: 'Vorräte −2 · Moral +2', act: () => { G.supplies = Math.max(0, G.supplies - 2); changeMorale(2); G.lager.antwort = Q('Gunnar', 'Gleich wenig ist auch wenig.'); } },
      { text: '„Wer zieht, isst“ (Gunnars Vorschlag)', meta: 'Vorräte +1 · Moral −4', act: () => { G.supplies += 1; changeMorale(-4); G.lager.antwort = SZA('Die Alten am Feuer stehen einer nach dem anderen auf.'); } },
      { text: 'Kinder zuerst', meta: 'Moral +3 · Kranke +1', act: () => { changeMorale(3); G.sick += 1; G.lager.antwort = SZA('Ivar und Inga geben ihren Anteil ab. Am Morgen husten sie.'); } }] },
    { title: 'Wache', wahl: [
      { text: 'Leif', meta: 'Leif fehlt am Feuer · wirkt in Akt III', act: () => { G.flags.a1_bjarni_wache = true; G.lager.antwort = SZA('Leif ist überrascht, dass Kari ihn fragt. Er steht die ganze Nacht.'); } },
      { text: 'Astrid', meta: 'Moral −1 · Astrid fehlt am Feuer', act: () => { G.flags.l1_wache = 'astrid'; changeMorale(-1); G.lager.antwort = SZA('Gunnar redet, solange sie fort ist, und die Alten hören zu.'); } },
      { text: 'Kari selbst', meta: 'Nur ein Gespräch · nächster Kampf mit −6 LP', act: () => { G.flags.l1_wache = 'kari'; G.hp = Math.max(1, G.hp - 6); } }] },
    { title: 'Die Kranken', wahl: [
      { text: 'Den Krankenschlitten in die Mitte der Wärmeblase', meta: `Kari −${half(2)} Max-LP bis zur Rast · Kranke −2`, act: () => { G.auszehrung = Math.min(30, (G.auszehrung || 0) + half(2)); G.hp = Math.min(G.hp, maxHpEff()); G.sick = Math.max(0, G.sick - 2); } },
      { text: 'Am Rand lassen', meta: 'Kranke +2', act: () => { G.sick += 2; G.lager.antwort = SZA('Jon sagt nichts. Nils schreibt einen Namen mit Fragezeichen.'); } }] },
    { title: 'Der Schlüssel', html: () => `${SZA('Auf dem hintersten Schlitten sitzt eine Alte neben ihrem Webrahmen. Sie spuckt in den Schnee.')}${Q('Eine Alte', 'Ein Schlüssel für einen Jungen. Mein Mann hat dreißig Winter auf seinen gewartet und ist erfroren, bevor er dran war.')}`, wahl: [
      { text: 'Gunnar geben', meta: 'Er rechnet ab jetzt laut · wirkt bis Akt III', echo: true, act: () => { G.flags.a1_schluessel = 'gunnar'; G.lager.antwort = SZA('Er bedankt sich vor allen. Ab jetzt rechnet er laut, und die Leute glauben seinen Zahlen.'); } },
      { text: 'Astrid geben', echo: true, act: () => { G.flags.a1_schluessel = 'astrid'; G.lager.antwort = SZA('Sie nimmt ihn, ohne ihn anzusehen. Gunnar lächelt zu lange.'); } },
      { text: 'Selbst behalten', meta: 'Moral −2 · am Nebel-Kamm eine Wahl mehr', echo: true, act: () => { G.flags.a1_schluessel = 'kari'; changeMorale(-2); G.lager.antwort = SZA('Die Alten murren. Die Weberin spuckt noch einmal in den Schnee.'); } }] }
  ],
  maxTalks: () => G.flags.l1_wache === 'kari' ? 1 : 2,
  gespraeche: () => [
    { k: 'dagny', name: 'Dagny und Grauhuf', text: () => `${SZA('Sie bürstet ihm Eis aus der Mähne und redet mit ihm, als hätte er sie geheiratet.')}${Q('Dagny', 'Er hat nie was gesagt, als ich ihn geheiratet hab. Ein guter Mann. Ein besserer als der erste.')}
      ${G.flags.kufen ? `${Q('Dagny', 'Seit Hrafnvik trägt der Junge Holz am Gürtel. Entweder er ist verliebt oder er friert an seltsamen Stellen.')}${SZA('Astrid sieht das Holz und erkennt Küstenruder. Sie sagt nichts.')}` : ''}` },
    { k: 'nils', name: 'Nils und die Schreibweisen', text: () => `${Q('Nils', 'Wie schreibt man dich?')}${Q('Kari', 'Wie man mich spricht.')}${Q('Nils', 'Das sagen alle. Dann schreibt es jeder anders, und am Ende weiß keiner, wer gemeint war. Mach du es.')}${SZA('Kari schreibt seinen Namen. Es ist der erste lebende Name auf der Rinde.')}` },
    { k: 'jon', name: 'Jon und der Hustensaft', text: () => `${SZA('Er kocht Birkenrinde aus, weil es keine Kräuter mehr gibt.')}${Q('Jon', 'Früher gab es Sommer, und im Sommer gab es Schafgarbe. Jetzt gibt es Rinde. Rinde hilft gegen gar nichts, aber sie riecht nach etwas. Deine Mutter mochte den Geruch.')}${SZA('Er sagt nicht mehr. Kari fragt nicht nach.')}` },
    { k: 'leif', name: 'Leif', when: () => !G.flags.a1_bjarni_wache, text: () => `${Q('Leif', 'Er hat mich jeden Tag geprügelt, mit dem Schaft. Dich nie.')}${Q('Kari', 'Mich hat er geschont.')}${Q('Leif', 'Eben.')}${SZA('Leif geht. Der Streit bleibt offen.')}` }
  ],
  ding: () => 'Dagny summt beim Bürsten zwei Takte vom Saat-Lied. Wie es weitergeht, weiß sie nicht mehr.',
  morgen: () => `„Tag ${G.day} · Schnee. Der Schlüssel liegt bei ${({ gunnar: 'Gunnar', astrid: 'Astrid', kari: 'Kari' })[G.flags.a1_schluessel] || 'niemandem'}.“`
};

// ---------- L2 · Die Waage (Tag 28, Nebel-Kamm; ersetzt die Einzelentscheidung „Die hinteren Schlitten“) ----------
LAGER.l2 = { ort: 'NEBEL-KAMM', title: 'Die Waage', portrait: 'halfdan', bg: 'lager',
  intro: () => `${SZA('Die hinteren Schlitten sind seit zwei Tagen eine halbe Stunde hinter dem Rest. Heute eine ganze. Jon war hinten und ist mit leeren Händen zurückgekommen.')}
    ${Q('Jon', 'Elf. Vier davon kommen nicht bis zum See, ganz gleich, was wir tun. Die anderen sieben vielleicht.')}
    ${Q('Gunnar', 'Und wir? Kommen wir bis zum See, wenn wir elf tragen? Ich sage nur, was alle denken. Einer muss es ja sagen.')}
    ${Q('Astrid', 'Du sagst es gern.')}${Q('Gunnar', 'Ich sage es ungern. Das ist der Unterschied zwischen mir und dem Winter.')}`,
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
      html: () => `<p>Dort liegen elf Kranke und Alte, Jon hat jeden einzelnen gezählt. Wer sie trägt, braucht Kraft und Essen.</p>`,
      wahl: [
        { text: 'Zurücklassen', meta: `−${half(11)} Überlebende · Moral −15 · Fluch „Die hinteren Schlitten“`, echo: true, act: () => hintereZurueck(false) },
        { text: 'Erst Nils die Namen aufschreiben lassen, dann zurücklassen', meta: 'Wie oben, aber die Namen bleiben · wirkt im Ödland', echo: true, act: () => hintereZurueck(true) },
        { text: 'Sie mittragen', meta: 'Vorräte −3 · Moral +5', act: () => { G.supplies = Math.max(0, G.supplies - 3); changeMorale(5); G.flags.zurueckgelassen = 0; } }] }
  ],
  gespraeche: () => [
    { k: 'gunnar', name: 'Gunnar, nachher', when: () => G.flags.zurueckgelassen, text: () => `${Q('Gunnar', 'Ich hätte es nicht übers Herz gebracht. Du bist stärker als ich, Kari.')}${Q('Kari', 'Du hast es vorgeschlagen.')}${Q('Gunnar', 'Vorgeschlagen. Nicht getan. Das ist der Unterschied, Junge.')}${SZA('Er wärmt sich die Hände.')}` },
    { k: 'odd', name: 'Odd und die Waage', when: () => G.companions.includes('odr') && G.flags.l2_wache !== 'odd', text: () => `${Q('Odd', 'Bei uns heißt das nicht Waage. Bei uns heißt das Zugang und Abgang. Du hast es eben ohne Buch gemacht. Das ist ehrlicher, glaube ich. Ich weiß nicht, ob es besser ist.')}` },
    { k: 'jon', name: 'Jon', when: () => G.flags.zurueckgelassen, text: () => `${Q('Jon', 'Ich war vierzig Jahre Heiler. Heute habe ich elf Menschen gesagt, dass sie zurückbleiben.')}${SZA('Er sieht auf seine Hände. Er sagt nichts mehr.')}` },
    { k: 'nils', name: 'Nils', when: () => G.flags.eyvind_hinten, text: () => `${Q('Nils', 'Er wollte nicht aufgeschrieben werden. Er hat gesagt, dann muss er sich nicht schämen. Ich hab ihn trotzdem aufgeschrieben. Ist das falsch?')}` },
    { k: 'astrid', name: 'Astrid', when: () => G.flags.l2_wache !== 'astrid', text: () => `${Q('Astrid', 'Die Waage gibt es in Niflheim auch. Dort steht sie wenigstens auf einem Platz, wo jeder sie sieht.')}` }
  ],
  ding: () => 'Eine der Kranken hinten trägt eine Sichel, blank gewetzt, seit vierzig Jahren ohne Halm.',
  morgen: () => `„Tag ${G.day} · Nebel-Kamm. Elf ${G.flags.zurueckgelassen ? 'blieben' : 'kamen mit'}.“`
};
function hintereZurueck(namen) {
  const n = half(11); G.flags.zurueckgelassen = n; loseSurvivors(n, 'Die hinteren Schlitten bleiben am Nebel-Kamm zurück');
  G.sick = 0; changeMorale(-15); addBallast('hintere_wagen', 'Nebel-Kamm');
  if (namen) { G.flags.eyvind_hinten = true; G.lager.antwort = SZA('Nils braucht eine Stunde und fragt jeden, wie man ihn schreibt. Einer der Kranken will nicht aufgeschrieben werden. Nils schreibt ihn trotzdem auf.'); }
}

// ---------- L3 · Am warmen Rohr (Tag 35, Aquädukt) ----------
LAGER.l3 = { ort: 'AM AQUÄDUKT', title: 'Am warmen Rohr', portrait: 'astrid', bg: 'zs_a2_rohr',
  intro: () => `${SZA('Das Rohr ist so dick wie ein Haus und summt. Wo man die Hand auflegt, ist es warm, aber nur eine Handbreit. Es reicht für zwanzig, wenn sie eng liegen. Unter dem Rohr tropft Schmelzwasser in jeden Topf. Zum ersten Mal seit Skjoldvik kostet Trinken keinen Brennstoff.')}
    ${G.flags.a1_schluessel === 'gunnar' ? SZA('Die Rationskiste ist aufgebrochen. Den Schlüssel hat Gunnar zu Verdandi mitgenommen. Die Kiste ist leichter, als sie sein sollte.') : ''}
    ${Q('Inga', 'Leg dich nicht so breit hin. Du bist nicht der Einzige, der friert.')}${Q('Ivar', 'Ich bin der Einzige, der so lange friert wie du. Das gibt Rechte.')}
    ${Q('Astrid', 'Zwanzig Plätze. Du musst sagen, wer.')}${Q('Kari', 'Warum ich?')}${Q('Astrid', 'Weil sonst Inga entscheidet.')}
    ${SZA('Gunnars leerer Platz am Feuer fällt Nils auf. Er rückt hinein und sagt nichts dazu.')}`,
  fragen: () => [
    { title: 'Rationen', wahl: [
      { text: 'Die zwei Hände Gerste aus der Mulde essen', meta: 'Moral +3 · die Gerste ist fort', when: () => G.flags.gerste, act: () => { G.flags.a2_gerste = 'gegessen'; changeMorale(3); G.lager.antwort = Q('Jon', 'Man isst niemals das Saatgut.') + Q('Astrid', 'Das ist kein Saatgut. Das ist das, was vom Saatgut übrig ist.'); } },
      { text: 'Hungern', meta: 'Moral −3 · Kranke +1', act: () => { changeMorale(-3); G.sick += 1; } },
      { text: 'Das Pferdefutter strecken', meta: 'Vorräte +1 · Kranke +1', act: () => { G.supplies += 1; G.sick += 1; G.lager.antwort = SZA('Grauhuf bekommt nichts. In der Nacht schiebt Inga ihm ihren Kanten zu.'); } }] },
    { title: 'Wache', wahl: [
      { text: 'Kari am Rohr', meta: 'Er hört die erste Niete knallen · bei Runas Forderung eine Wahl mehr', act: () => { G.flags.l3_wache = 'kari'; G.flags.l3_rohr = true; G.lager.antwort = SZA('Er spürt, wie der Keim schneller schlägt, je näher er dem Metall kommt. Um Mitternacht knallt die erste Niete. Kari weiß als Erster, was los ist.'); } },
      { text: 'Astrid', act: () => { G.flags.l3_wache = 'astrid'; G.lager.antwort = SZA('Die Niete knallt, und niemand weiß warum.'); } },
      { text: 'Odd', when: () => G.companions.includes('odr'), act: () => { G.flags.l3_wache = 'odd'; G.lager.antwort = Q('Odd', 'Es singt einen halben Ton zu hoch. Das tut es nur, wenn es gleich reißt.'); } }] },
    { title: 'Wer liegt am Rohr?', wahl: [
      { text: 'Die Kinder', meta: 'Kranke +1', act: () => { G.sick += 1; G.flags.l3_ivar = 'rand'; G.lager.antwort = SZA('Die Kinder schlafen zum ersten Mal seit dem Spiegel-See durch. Nils gibt seinen Platz einem Kleineren und schläft draußen.'); } },
      { text: 'Die Kranken', meta: 'Kranke −2', act: () => { G.sick = Math.max(0, G.sick - 2); G.flags.l3_ivar = 'rand'; } },
      { text: 'Die Alten', meta: 'Moral +1', act: () => { changeMorale(1); G.flags.l3_ivar = 'rohr'; G.lager.antwort = SZA('Inga und Ivar liegen am Rohr, ganz vorn, weil Inga darauf besteht.'); } }] }
  ],
  maxTalks: () => G.flags.l3_wache === 'kari' ? 1 : 2,
  gespraeche: () => [
    { k: 'ivar', name: 'Inga und Ivar', text: () => `${SZA('Sie streiten über nichts: wer im ersten Winter das Feuer hat ausgehen lassen. Es ist vierzig Jahre her. Beide wissen, dass es Inga war.')}${Q('Ivar', 'Sie lügt seit vierzig Jahren, und ich lasse sie. Das ist die Ehe.')}` },
    { k: 'astrid', name: 'Astrid und das Rohr', when: () => G.flags.l3_wache !== 'astrid', text: () => `${Q('Astrid', 'Weißt du, was ich sehe? Ein Ofen, der durch die ganze Welt läuft, und keiner von uns darf daneben schlafen. Die Vanen haben vierzig Jahre dasselbe gemacht. Nur ohne Rohr.')}${Q('Kari', 'Ich weiß. Ich habe auf der Mauer gestanden und doppelt gegessen.')}${SZA('Astrid sieht ihn an. Er spricht es zum ersten Mal aus.')}` },
    { k: 'jon', name: 'Jon', when: () => G.flags.gerste && G.flags.a2_gerste !== 'gegessen', text: () => `${SZA('Er zählt Gerstenkörner in der Hand, nicht um sie zu essen.')}${Q('Jon', 'Neunundsechzig. Früher hätte ich gesagt, das ist nichts. Zuletzt keimte bei uns nicht mal jedes zweite Korn. Wärme hatten wir. Licht nicht.')}` },
    { k: 'odd', name: 'Odd', when: () => G.companions.includes('odr') && G.flags.l3_wache !== 'odd', text: () => `${Q('Odd', 'Dieses Rohr hat Verdandi gebaut, als ich noch ihr Lehrling war. Ich habe die Nieten gezählt. Vierhunderttausend. Ich hätte nie gedacht, dass ich mal daneben schlafen muss wie ein Hund.')}` }
  ],
  ding: () => 'Inga trägt ein Stück Leinen, das einmal blau war. Es ist ihr Hochzeitstuch.',
  morgen: () => `„Tag ${G.day} · Aquädukt. Ivar schlief ein. Inga schimpfte weiter.“`
};

// ---------- L4 · Vier Völker, ein Topf (Senke, Nachtlager 2) ----------
LAGER.l4 = { ort: 'DIE SENKE', title: 'Vier Völker, ein Topf', portrait: 'freja', bg: 'a2_lager_voelker',
  intro: () => `${SZA(`Ein einziger großer Topf, weil ${G.flags.saved_bror ? 'Bror' : 'Astrid'} ihn auf dem Kliff gefunden hat. Vier Völker stehen davor, und jedes hat eine andere Vorstellung davon, was hineingehört.`)}
    ${Q('Jon', 'Robbe, Gerste, Pilz.' + (G.flags.andvari ? ' Und der Zwerg will Steine hineinlegen.' : ''))}
    ${G.flags.andvari ? MEHR('', Q('Andvari', 'Das ist kein Scherz. Stein hält Glut länger als Suppe.')) : ''}
    ${Q('Freya', 'Meine Leute haben zehn Tage auf dem Kliff gesessen. Zehn Tage Fischhaut. Ich will, dass sie zuerst essen.')}
    ${G.knowledge.asen_saft ? `${Q('Kari', 'Keiner von uns hat die Welt eingefroren. Die, die es waren, sind seit vierzig Jahren tot. Wir streiten uns um ihre Reste.')}${SZA(`Stille. Dann füllt ${G.flags.saved_bror ? 'Bror' : 'Freya'} die erste Schale für jemanden aus einem anderen Volk.`)}` : ''}
    ${G.flags.a2_sigrun === 'gerettet' ? `${SZA('Sigrun sitzt am Rand und webt, auf einem Rahmen aus zwei Speeren, die Namen der Verschwundenen aus dem Moor.')}${Q('Sigrun', 'Mein Mann hat mich gerufen. Ich bin nicht gegangen. Jetzt rufe ich sie. Damit sie wissen, wo wir sind.')}`
      : G.flags.a2_sigrun === 'loki' ? SZA('Die alte Weberin sitzt am Rand und webt, auf einem Rahmen aus zwei Speeren.')
      : G.flags.a2_sigrun ? `${SZA('Sigruns leerer Webrahmen steht auf einem Schlitten. Inga knotet einen Faden daran, zu locker.')}${Q('Jon', 'Sigrun hat immer gesagt, sie webt zu locker.')}` : ''}`,
  fragen: () => [
    { title: 'Rationen', wahl: [
      { text: 'Nach Köpfen', meta: 'Vorräte −2 · Moral +1', act: () => { G.supplies = Math.max(0, G.supplies - 2); changeMorale(1); G.lager.antwort = SZA('Niemand ist zufrieden, aber niemand geht.'); } },
      { text: 'Nach Völkern', meta: 'Vorräte +1 · Moral −2 · der offene Streit wird lauter', act: () => { G.supplies += 1; if (!G.knowledge.asen_saft) changeMorale(-2); G.flags.l4_voelker = true; G.lager.antwort = SZA('Vier Feuer statt einem.'); } },
      { text: 'Die vierzig Küstenleute zuerst', meta: 'Vorräte −2 · Freya vertraut dir mehr', act: () => { G.supplies = Math.max(0, G.supplies - 2); G.flags.l4_kueste = true; G.lager.antwort = SZA('Freya nickt einmal.'); } }] },
    { title: 'Die Wache', portrait: 'astrid',
      html: () => `<p>Hrimnirs Feuer stehen auf jedem Hügel im Norden. Jemand muss die Nachtwache am Rand halten. Wer Wache hält, sitzt nicht am Feuer.</p>`,
      wahl: [
        { text: 'Astrid hält Wache', echo: true, act: () => { G.flags.a2_geisel = 'astrid'; G.flags.hrimnir_4 = true; } },
        { text: 'Jon hält Wache', echo: true, act: () => { G.flags.a2_geisel = 'halfdan'; G.flags.hrimnir_4 = true; } },
        { text: 'Kari hält selbst Wache', meta: 'Kari schläft nicht: −6 LP', echo: true, act: () => { G.flags.a2_geisel = 'wagen'; G.flags.hrimnir_4 = true; G.hp = Math.max(1, G.hp - 6); } }] },
    { title: 'Die Kranken', when: () => G.flags.a2_geisel !== 'wagen', wahl: [
      { text: 'Kari hält die Blase über den Krankenschlitten', meta: '−4 LP vor dem Schrein · Kranke −3', act: () => { G.hp = Math.max(1, G.hp - 4); G.sick = Math.max(0, G.sick - 3); } },
      { text: 'Kari schläft', meta: 'Kranke +1 · volle Kraft am Schrein', act: () => { G.sick += 1; } }] }
  ],
  gespraeche: () => [
    { k: 'freya', name: 'Freya, über den Topf hinweg', text: () => Q('Freya', 'Torvald hat meinen Bruder aus einer brennenden Halle getragen. Das weiß ich seit vierzehn Jahren. Ich weiß nicht, was ich damit machen soll.') },
    { k: 'bror', name: 'Bror', when: () => G.flags.saved_bror, text: () => Q('Bror', 'Bei uns isst man nicht zusammen. Man isst nacheinander, der Älteste zuerst. Hier wäre das Inga. Die würde uns alle verhungern lassen.') },
    { k: 'runa', name: 'Runa', when: () => G.companions.includes('runa'), text: () => Q('Runa', 'Ich habe ausgerechnet, wie viele Menschen von einem Topf satt werden. Es geht nicht auf. Es geht trotzdem.') },
    { k: 'astrid', name: 'Astrid', when: () => G.flags.a2_geisel !== 'astrid', text: () => Q('Astrid', 'Freya zählt meine Schritte. Soll sie. Ich zähle sie selbst.') },
    { k: 'jon', name: 'Jon', when: () => G.flags.a2_geisel !== 'halfdan', text: () => `${SZA('Er schreibt die Namen aus dem Moor auf sein Kräuterleder. Nils hält die Lampe.')}${Q('Jon', 'Schreib nicht schöner als ich. Schreib nur richtig.')}` }
  ],
  maxTalks: () => G.flags.a2_geisel === 'wagen' ? 1 : 2,
  ding: () => `${G.flags.andvari ? 'Andvari' : 'Odd'} erkennt am Topf eine Zwergenmarke: ein Hochzeitstopf, den man gab, wenn zwei Häuser sich verbanden. „Hier sind es mehr.“`,
  morgen: () => `„Tag ${G.day} · Die Senke. Vier Völker, ein Topf.“`
};

// Lagernächte in die Etappen einhängen
const _legDoneAlt = legDone;
legDone = function () {
  const id = G.leg && { 1: 'l1', 5: 'l3' }[G.leg.i];
  if (id && !G.flags['lager_' + id]) { lagerBeginn(id, 'leg'); return go('lagernacht'); }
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
  if (s === 0 && !G.flags.stab) return SCENES.a2_stab();
  if (s === 1 && !G.flags.lager_l4) { if (!G.lager) lagerBeginn('l4', 'a2lg'); return SCENES.lagernacht(); }
  return _a2LagerAlt();
};

// ==================== Akt I ====================
// Torvalds Tür (Skjoldvik)
const _skjHubAlt = SCENES.skjoldvik_hub;
SCENES.skjoldvik_hub = () => { const sc = _skjHubAlt();
  sc.pins.push({ x: 24, y: 55, label: 'Torvalds Tür', done: G.visited.tuer, action: () => go('skjoldvik_tuer') }); return sc; };
SCENES.skjoldvik_tuer = () => { G.visited.tuer = true; G.flags.tuer_saat = true;
  return { bg: 'skjoldvik', portrait: 'torvald', kicker: 'SKJOLDVIK · TORVALDS HAUS', title: 'Torvalds Tür',
    html: `<p>Über dem Sturz hängt an einem Nagel ein halber Ring, die Bruchkante blank gegriffen. Im Türpfosten sitzen alte Kerben, kurz und schräg, nicht von einem Messer.</p><p>Kari geht daran vorbei, seit er laufen kann. Gefragt hat er nie.</p>`,
    choices: [back(null, 'skjoldvik_hub')] }; };

// Hrafnvik: Sorens Depot (Berger 1) und die Kufen (Freya, Tag 7, Nacht)
const _hrafHubAlt = SCENES.hrafnvik_hub;
SCENES.hrafnvik_hub = () => { const sc = _hrafHubAlt();
  if (G.flags.soren && G.flags.soren !== 'angeklagt') sc.pins.push({ x: 60, y: 34, label: 'Sorens Depot', done: G.visited.depot, action: () => go('hrafnvik_depot') });
  return sc; };
SCENES.hrafnvik_depot = () => { G.visited.depot = true;
  const ch = G.flags.a1_kerbholz ? [] : [
    { text: 'Zwei Fässer Tran auf Kerbholz nehmen', meta: 'Kranke −3 · Moral +2 · die Schuld wird eingelöst', echo: true, action: () => { G.flags.a1_kerbholz = true; G.sick = Math.max(0, G.sick - 3); changeMorale(2);
      addChronik(`Tag ${G.day} · Hrafnvik: Soren kerbt eine Schuld quer über einen Stab und spaltet ihn.`); G.answer = Q('Soren', 'Eine Hälfte du, eine ich. Was du zahlst, sage ich dir, wenn ich es brauche.'); renderScene(); } },
    { text: 'Nichts schulden', action: () => go('hrafnvik_hub') }];
  return { bg: 'hrafnvik', portrait: 'soren', kicker: 'HRAFNVIK · DAS ALTE KONTOR', title: 'Sorens Depot',
    html: `${G.answer || ''}<p>Am Tor des alten Kontors hängt ein Netzknoten aus Tau. Drinnen liegt, was Soren aus der Brisingzeit geborgen hat: Nieten, Lager, Glas, Tran.</p>${Q('Soren', 'Bergerecht. Was das Meer nicht mehr will, gehört dem, der es aufhebt.')}`,
    choices: ch.length ? ch : [back(null, 'hrafnvik_hub')] }; };
SCENES.hrafnvik_kufen = () => ({ bg: 'hrafnvik', portrait: 'freja', kicker: 'HRAFNVIK · EISRAND · NACHT', title: 'Die Kufen',
  html: `${SZA('In der Nacht steht am Eisrand ein Eissegler, die Kufen festgefroren. Eine Frau mit Robbenfellmütze hackt mit dem Ruderblatt auf das Eis ein.')}
    ${Q('Die Frau am Eisrand', 'Bleib stehen, Vane. Soren hat keine Gerste. Vierzehn Winter kam welche. Dieses Jahr nicht.')}
    ${SZA('Kari kniet und legt die Hände ans Eis. Es zischt.')}
    ${Q('Die Frau am Eisrand', 'Was kostet dich das?')}${Q('Kari', 'Weiß ich noch nicht.')}${Q('Die Frau am Eisrand', 'Dann ist es zu teuer.')}${SZA('Sie lässt ihn trotzdem.')}
    ${Q('Kari', 'Ich bin –')}${Q('Die Frau am Eisrand', 'Nicht. Wenn ich weiß, wie du heißt, weiß ich, zu wem du gehörst. Dann muss ich dich hassen, und ich habe einen halben Monat Eis vor mir.')}
    ${Q('Kari', 'Und du?')}${Q('Die Frau am Eisrand', 'Ich hab keinen. Wer mit uns fährt, kriegt ein Ruder. Du hast mich nur losgemacht. Dafür gibt es einen Span.')}
    ${SZA('Sie schneidet mit dem Messer einen Span aus ihrem Ruder und stößt ab. Schon im Fahren:')}
    ${Q('Die Frau am Eisrand', 'Siehst du an der Küste ein Feuer, das einmal in der Stunde aufflammt: Da lebt noch wer.')}
    ${SZA('Der Segler ist weg, bevor Kari aufsteht. Der Span ist warm von ihrer Hand.')}`,
  choices: [{ text: 'Den Span einstecken', red: true, action: () => { G.flags.kufen = true; G.flags.span = true; addChronik(`Tag ${G.day} · Hrafnvik: Eine Frau ohne Namen gibt Kari einen Span aus ihrem Ruder.`); startRoute(1); } }] });

// P1 · Grauhufs Spur (Tag 17, nach der Kluft) und die Kufen vor dem Aufbruch
const _startRouteAusbau = startRoute;
startRoute = function (i) {
  if (i === 1 && !G.flags.kufen && G.flags.soren) return go('hrafnvik_kufen');
  if (i === 2 && !G.flags.p1) return go('p1_grauhuf');
  _startRouteAusbau(i);
};
SCENES.p1_grauhuf = () => ({ bg: 'marsch', portrait: 'astrid', kicker: `PFLICHTKAMPF · TAG ${G.day}`, title: 'Grauhufs Spur',
  html: `${SZA('Seit der Kluft fährt der erste Schlitten ohne Führerin. Grauhuf zieht ihn trotzdem, im selben Schritt wie immer. Er kennt den Weg nicht, er kennt nur den Schlitten vor sich, und vor ihm ist keiner mehr.')}
    ${SZA('Am Waldrand bellen Hunde. Hrimnirs Späher haben die Nachzügler gefunden.')}
    ${Q('Astrid', 'Sie wollen nicht kämpfen. Sie wollen die Letzten.')}${Q('Kari', 'Wie viele Schlitten sind hinten?')}${Q('Astrid', 'Drei. Und Grauhuf läuft nach vorn, nicht nach hinten.')}
    <p class="note boss-note">Sonderregel: Nach ${isStory() ? 4 : 5} Runden erreicht der führerlose Schlitten den Wald, dann ist der Kampf vorbei. Jeder Schlag, den Kari nicht blockt, trifft einen der drei Nachzüglerschlitten.</p>`,
  choices: [{ text: 'Die Nachzügler decken', meta: 'Pflichtkampf', red: true, action: () => startFight({ title: 'Grauhufs Spur', rewards: 'normal',
    enemies: isStory() ? ['spaeherhund', 'spaeherhund'] : ['spaeherhund', 'spaeherhund', 'hundemeister'], survive: isStory() ? 4 : 5, surviveText: 'Der führerlose Schlitten erreicht den Wald.',
    sleds: { hp: [8, 8, 8], names: ['der vorderste Nachzüglerschlitten', 'der mittlere Nachzüglerschlitten', 'der hinterste Nachzüglerschlitten'] },
    onWin: () => { const v = (G.kampf && G.kampf.verlust) || 0; G.flags.p1 = true;
      if (v) { loseSurvivors(2 * v, 'Hrimnirs Späherhunde holen Nachzügler'); G.supplies = Math.max(0, G.supplies - v); }
      changeMorale(3 - v); addChronik(v ? `Tag ${G.day} · ${v} Nachzüglerschlitten blieben bei den Hunden.` : `Tag ${G.day} · Die Hunde bekamen niemanden.`);
      go('p1_danach'); } }) }] });
SCENES.p1_danach = () => ({ bg: 'marsch', portrait: 'eyvind', kicker: 'NACH DEM KAMPF', title: 'Grauhuf wartet',
  html: `${SZA('Nach dem Kampf steht Grauhuf am Waldrand und wartet. Niemand hat ihm gesagt, dass er warten soll.')}
    ${G.flags.ragnas_mantel ? SZA('Der Mantel ist ihm über die Kruppe gerutscht. Nils zieht ihn wieder hoch. Er ist zu klein dafür und braucht drei Versuche.') : SZA('Grauhufs Rücken ist weiß von Reif. Nils legt seine eigene Rinde darauf, als ob das wärmen würde.')}
    ${Q('Nils', 'Wie schreibt man Grauhuf?')}${Q('Kari', 'Wie man ihn spricht.')}${Q('Nils', 'Pferde zählen nicht.')}${SZA('Er schreibt ihn trotzdem auf, ganz unten.')}`,
  choices: [{ text: 'Weiter nach Vindheimr', red: true, action: () => startRoute(2) }] });

// C1 · Die Quote gegen sie wenden (Spiegel-See)
const _verdAlt = SCENES.spiegelsee_verdandi;
SCENES.spiegelsee_verdandi = () => { const sc = _verdAlt();
  if (G.flags.runa_trust && G.knowledge.grosser_daempfer && !G.flags.c1) {
    const b = sc.choices.find(c => c.text === 'Durch den Schildwall ausbrechen');
    if (b) { b.text = 'Die Quote gegen sie wenden'; b.meta = 'Coup · Akt-I-Bosskampf in zwei Abschnitten'; b.action = () => go('c1_plan'); }
  }
  return sc; };
SCENES.c1_plan = () => ({ bg: 'spiegelsee', portrait: 'runa', kicker: 'COUP · IM PILZKELLER', title: 'Die Quote gegen sie wenden',
  html: `${SZA('Runa hat das Quoten-Buch aus der Kanzlei geholt, eine Nacht lang, unter ihrem Mantel. In der Kanzlei hat eine alte Schreiberin weggesehen, als Runa es nahm.')}
    ${Q('Runa', 'Eins von vier wird aufgenommen. Aber das ist nicht das Gesetz. Das ist nur die Zahl. Das Gesetz steht auf der ersten Seite: „Wer als Zugang eingetragen ist, wird aufgenommen.“')}
    ${G.companions.includes('odr') ? Q('Odd', 'Das hat sie selbst geschrieben. Vor vierzig Jahren. Damals gab es noch genug.') : ''}
    ${Q('Kari', 'Und wer trägt ein?')}${Q('Runa', 'Wer die Feder hat. Heute Nacht ich.')}
    ${SZA('Jon zählt die Kranken und Alten. Es sind fünfundfünfzig. Das Buch hat auf der heutigen Seite vierzig freie Zeilen.')}${Q('Jon', 'Fünfzehn bleiben draußen. Die müssen mit euch durch den Wall.')}`,
  choices: [
    { text: 'Die Kranken zuerst', meta: 'Im Ausbruch 1 Block mehr nötig', echo: true, action: () => { G.flags.a1_liste = 'kranke'; go('c1_wall'); } },
    { text: 'Die Ältesten zuerst', meta: 'Kranke +3 nach dem Ausbruch', echo: true, action: () => { G.flags.a1_liste = 'alte'; go('c1_wall'); } },
    { text: 'Jon entscheidet', meta: 'Moral +2', echo: true, action: () => { G.flags.a1_liste = 'halfdan'; changeMorale(2); go('c1_wall'); } }] });
SCENES.c1_wall = () => ({ bg: 'spiegelsee', portrait: 'astrid', kicker: 'COUP · AM MORGEN', title: 'Der Schildwall',
  html: `${SZA('Drei lassen sich nicht eintragen.')}${Q('Inga', 'Ich bin kein Zugang. Ich bin seine Frau.')}${SZA('Ivar bleibt bei ihr. Die alte Weberin will ihren Webrahmen nicht hergeben, und der passt nicht durch die Kuppeltür.')}
    ${Q('Astrid', 'Ich halte das Tor. Ich bin gut darin, Dinge zu halten, die nicht zu halten sind.')}
    ${SZA('Morgens stehen vierzig Namen im Buch. Verdandis Automaten öffnen die Kuppel, weil das Buch es ihnen sagt. Dann schließen sie sich hinter den vierzig und drehen sich zu den anderen um.')}
    ${G.companions.includes('odr') ? Q('Odd', 'Sie muss uns reinlassen, weil wir draufstehen. Sie hätte uns auch ertränkt, wenn wir draufgestanden hätten. Ordnung ist Ordnung.') : ''}
    <p class="note boss-note">Sonderregel: In den ersten drei Runden muss Kari am Zugende mindestens ${G.flags.a1_liste === 'kranke' ? 7 : 6} Block haben. Jede Runde mit weniger streicht einen Namen aus dem Buch.</p>`,
  choices: [{ text: 'Den Schildwall halten', meta: 'Akt-I-Bosskampf', red: true, action: () => {
    G.flags.gunnar_weg = true; G.flags.c1 = true;
    if (!G.flags.defection) { G.flags.defection = Math.min(defectors(), Math.max(0, G.survivors - 10)); loseSurvivors(G.flags.defection, 'Erschöpfte Vanen laufen zu den Nornen über'); }
    startFight({ title: 'Ausbruch am Spiegel-See', enemies: ['schildwaechter', 'klingenautomat'], isBoss: true, rewards: 'none', hpEach: [1, 0.5],
      halten: { rounds: 3, block: G.flags.a1_liste === 'kranke' ? 7 : 6 },
      onWin: () => { const f = (G.kampf && G.kampf.halten) || 0;
        if (G.flags.a1_liste === 'alte') G.sick += 3;
        addChronik(`Tag ${G.day} · Spiegel-See: ${40 - f} Zugänge stehen in Verdandis Buch${f ? `, ${f} Namen wurden wieder gestrichen` : ''}. Die Feder führte Runa.`);
        addChronik(`Tag ${G.day} · Herz-Kuppel. Eingetragen, also eingelassen.`);
        go('c1_rueck'); } }); } }] });
SCENES.c1_rueck = () => ({ bg: 'spiegelsee', portrait: 'verdandi', kicker: 'COUP · RÜCKSCHLAG', title: 'Wer hat die Feder geführt?',
  html: `${Q('Verdandi', `${40 - ((G.kampf && G.kampf.halten) || 0)} Zugänge. Ordnungsgemäß eingetragen. Wer hat die Feder geführt?`)}
    ${SZA('Runa steht schon draußen im Schnee. Sie antwortet nicht. Später schreibt Nils auf: „Runa.“')}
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
    html: `<p>In der Tributkammer sitzt eine Frau zwischen offenen Truhen und sortiert Asen-Ringe nach Gewicht. Am Türpfosten hängt ein Netzknoten aus Tau, wie in Hrafnvik.</p>
      ${Q('Kari', 'Gehört das dir?')}<p><b>Bergerin:</b> „Es gehört dem, der es aufhebt. Ich tausche nur. Gold gegen Brot, Brot gegen Tran. Gold ist nichts mehr wert, aber Brot.“</p>
      ${G.flags.a1_kerbholz ? '<p>Sie sieht das halbe Kerbholz an Karis Gürtel und lacht kurz. „Salzhand. Der vergisst nichts. Zahl ihm, wenn er kommt. Er kommt immer.“</p>' : ''}`,
    choices: [back(null, 'a2_asenwacht')] }; };
// Goldene Ader: Löschsaft · Gruft: der Ring ist ganz
const _saftAlt = SCENES.a2_saftkammer;
SCENES.a2_saftkammer = () => { const sc = _saftAlt();
  if (typeof sc.html === 'string' && !sc.html.includes('Löschsaft')) sc.html += `<p>Neben den Zapfhähnen stehen versiegelte Krüge mit einem Zwergenzeichen: Löschsaft für die Essen.${G.flags.andvari ? ' Andvari legt die Hand darauf. „Das war der Preis des ersten Brising“, sagt er. Mehr sagt er nicht.' : ''}</p>`;
  return sc; };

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
  ch.push({ text: 'Durch den Sturm zur Höhle', meta: 'Pflichtkampf', red: true, action: () => startFight({ title: 'Die Sucher im Sturm', enemies: ['laeuterer', 'laeuterer', 'schildwaechter'], rewards: 'normal', hpBonus: 0.8,
    handShrink: true, survive: 4, surviveText: 'Die Karawane erreicht die Höhle.', heatHunt: true, firstMiss: !!G.flags.a2_gedaempft,
    onWin: () => { G.flags.p2 = 'kampf'; go('a2_hoehle'); } }) });
  return { bg: 'a2_moor', portrait: 'runa', kicker: `PFLICHTKAMPF · TAG ${G.day}`, title: 'Die Sucher im Sturm',
    html: `${SZA('Der Sturm kommt ohne Warnung, aber nicht allein. Zwischen den ersten Böen gehen Lampen. Drei, dann vier. Sie bewegen sich gegen den Wind.')}
      ${Q('Runa', 'Die suchen nicht uns. Die suchen Wärme. Also dich.')}${Q('Astrid', 'Wie weit ist die Höhle?')}${Q('Runa', 'Wenn wir laufen: vier Stunden. Wenn wir gehen, kommen wir nicht an.')}
      <p class="note boss-note">Sonderregel: Jede Runde zieht Kari eine Karte weniger. Nach vier Runden ist die Höhle erreicht. Jeder Punkt Hitze über 5 macht die Angriffe der Automaten stärker.${G.flags.a2_gedaempft ? ' Weil der Keim gedämpft brennt, geht ihr erster Angriff jeder Runde ins Leere.' : ''}</p>`,
    choices: ch }; };
SCENES.p2_platte = () => ({ bg: 'a2_moor', portrait: 'runa', kicker: 'NACH DEM STURM', title: 'Die Befehlsplatte',
  html: `${SZA('Einer der Läuterer liegt im Schnee. Auf seiner Brust ist eine Brisingplatte mit einem eingravierten Befehl. Runa kratzt das Eis ab.')}
    ${Q('Runa', '„Den Funken bergen. Der Träger ist kein Zugang.“ Das ist ihre Hand. Nicht die der Kanzlei. Ihre.')}${Q('Kari', 'Verdandi?')}${Q('Runa', 'Sie hat mir das Schreiben beigebracht. Ich erkenne jeden Bogen.')}`,
  choices: [{ text: 'In die Höhle', red: true, action: () => { G.flags.p2 = true; addChronik(`Tag ${G.day} · Vor der Höhle: Verdandi greift zum ersten Mal selbst nach dem Keim.`); go('a2_hoehle'); } }] });

// C2 · Die Belagerung (Kliff)
const _kliffAnkAlt = SCENES.a2_kliff_ankunft;
SCENES.a2_kliff_ankunft = () => { const sc = _kliffAnkAlt(); sc.choices = [{ text: 'Vom Kamm aus planen', meta: 'Coup in drei Phasen', red: true, action: () => go('c2_plan') }]; return sc; };
SCENES.c2_plan = () => ({ bg: 'a2_kliff', portrait: 'astrid', kicker: `COUP · VOM KAMM AUS · TAG ${G.day}`, title: 'Die Belagerung',
  html: `${SZA('Von der Höhe sieht man alles. Oben die Siedlung aus kieloben liegenden Booten. Unten der Ring der Plünderer, sechs Feuer im Halbkreis. Draußen auf dem festen Küsteneis zwölf Brising-Schlitten, wie Käfer auf einem Teller. Auf dem höchsten Bootskiel ein Signalfeuer, das jede Stunde einmal aufflammt.')}
    ${Q('Astrid', 'Das ist Freyas Zeichen. Sie zählt die Stunden, die sie noch hält.')}${Q('Astrid', 'Küsteneis. Es trägt Kufen. Aber Salz macht es mürbe, und zum Packeis hin wird es dünn.')}
    ${G.companions.includes('runa') ? Q('Runa', 'Und auf dem Eis stehen zwölf Schlitten aus Brising. Dann rechne ich das Gewicht.') : ''}`,
  choices: [
    { text: 'Die Landseite', meta: 'kürzer, lauter · der Alarm beginnt bei 1', echo: true, action: () => { G.flags.a2_kliff_weg = 'land'; go('c2_ring'); } },
    { text: 'Die Eisseite', meta: 'länger, leiser · in Phase 3 reicht Hitze 9', echo: true, action: () => { G.flags.a2_kliff_weg = 'eis'; go('c2_ring'); } }] });
SCENES.c2_ring = () => ({ bg: 'a2_kliff', portrait: 'kaelen', kicker: 'PHASE 1 · NACHT', title: 'Durch den Ring',
  html: `${SZA('Schleichen ist nichts für einen Jungen mit einem Feuer in der Brust. Jeder Schritt im Schnee zischt. Die Brillen der Plünderer sind aus Brising. Auf zehn Schritt wird die Fassung handwarm. Der Keim verrät, wer ihn trägt.')}
    <p class="note boss-note">Sonderregel: Spielt Kari mehr als drei Karten in einem Zug oder hat er mehr als 6 Hitze, steigt der Alarm. Bei 3 kommt der Hauptmann früher. Nach fünf Runden ist Kari an der Barrikade.</p>`,
  choices: [{ text: 'Durch den Ring schleichen', red: true, action: () => startFight({ title: 'Durch den Ring', enemies: ['messing_brille', 'messing_brille'], rewards: 'none', hpEach: [0.8, 0.8],
    alarm: true, alarmStart: G.flags.a2_kliff_weg === 'land' ? 1 : 0, survive: 5, surviveText: 'Kari erreicht die Barrikade.',
    onWin: () => { G.flags.c2_alarm = (G.kampf && G.kampf.alarm) || 0; go('c2_freya'); } }) }] });
SCENES.c2_freya = () => ({ bg: 'a2_kliff', portrait: 'freja', kicker: 'AN DER BARRIKADE', title: 'Einmal in der Stunde',
  html: `${SZA('Oben an der Barrikade richtet jemand einen Speer auf ihn. Rotes Haar unter einer Mütze aus Robbenfell. Auf dem höchsten Kiel flammt das Signalfeuer auf.')}
    ${Q('Freya', 'Noch ein Schritt, und du bist ein Loch im Schnee.')}${SZA('Sie sieht das Glühen. Der Speer sinkt eine Handbreit.')}${Q('Freya', G.flags.kufen ? 'Der mit den Kufen.' : 'Ein Vane, der glüht.')}
    ${Q('Kari', 'Einmal in der Stunde. Ich habe mitgezählt. Ich bin Kari aus Skjoldvik.')}${G.flags.kufen ? Q('Freya', 'Ich hatte dich gebeten, das nicht zu sagen.') : ''}
    ${Q('Freya', 'Skjoldvik. Dann bist du Torvalds Junge. Komm rein. Erst die Mauer. Dann du.')}
    ${Q('Freya', 'Meine Leute halten rechts. Deine links. Die Mitte halte ich. Dir traue ich nicht. Noch nicht.')}
    <p class="note boss-note">Phase 2: Drei Abschnitte der Bootsmauer (Vanen, Küste, Mitte). Jeder Schlag, den Kari nicht blockt, trifft einen Abschnitt. ${G.flags.c2_alarm >= 3 ? 'Der Alarm war zu laut: Der Hauptmann ist von Anfang an dabei.' : 'Nach vier Runden greift der Hauptmann selbst an.'}</p>`,
  choices: [{ text: 'Die Mauer aus Booten halten', red: true, action: () => { const st = isStory() ? 4 : 0;
    startFight({ title: 'Die Mauer aus Booten', enemies: G.flags.c2_alarm >= 3 ? ['pluenderer_hauptmann', 'pluenderer'] : ['pluenderer', 'pluenderer', 'fackel'], rewards: 'normal', isBoss: G.flags.c2_alarm >= 3,
      survive: G.flags.c2_alarm >= 3 ? 99 : 4, surviveText: 'Die Mauer hält. Am Tor steht der Hauptmann.',
      sleds: { hp: [12 + st, 12 + st, 18 + st], names: ['der Abschnitt der Vanen', 'der Abschnitt der Küste', 'die Mitte'], order: 'mitte' },
      onWin: () => { const v = (G.kampf && G.kampf.verlust) || 0; G.flags.c2_mauer = v; if (v) loseSurvivors(2 * v, 'Plünderer brechen in die Bootsmauer ein');
        if (G.flags.c2_alarm >= 3) return c2Hammer(); go('c2_hauptmann'); } }); } }] });
function c2Hammer() { gainRelic('thryms_hammer'); G.flags.a2_boss = true; addChronik(`Tag ${G.day} · Kliff: Der Hauptmann fällt am Tor. Sein Hammer steckt im Torbalken, zu groß für einen Menschen.`); go('c2_eis'); }
SCENES.c2_hauptmann = () => ({ bg: 'a2_kliff', portrait: 'astrid', kicker: 'BOSS VON AKT II', title: 'Der Hauptmann am Tor',
  html: `<p>Vorne der Hauptmann. Er trägt einen Hammer, viel zu groß für einen Menschen. Jeder dritte Schlag geht durch jeden Schild.</p>`,
  choices: [{ text: 'Das Tor halten', meta: 'Boss-Kampf', red: true, action: () => startFight({ title: 'Der Hauptmann am Tor', enemies: ['pluenderer_hauptmann', 'pluenderer'], isBoss: true, rewards: 'boss', hpEach: [1, 0.6], onWin: () => c2Hammer() }) }] });
SCENES.c2_eis = () => { const ziel = G.flags.a2_kliff_weg === 'eis' ? 9 : 10;
  return { bg: 'a2_kliff', portrait: 'runa', kicker: 'PHASE 3 · MORGEN', title: 'Das Eis unter den Kufen',
    html: `${SZA('Die Mauer hält. Aber draußen warten die Schlitten auf dem Eis, und auf jedem stehen sechs Männer.')}
      ${G.companions.includes('runa') ? Q('Runa', 'Wenn das Eis bricht, ist es vorbei! Aber das Eis bricht nicht von allein!') : ''}
      ${SZA('Kari geht durch das Tor, allein, hinaus auf das Küsteneis.')}
      <p class="note boss-note">Ziel: Hitze ${ziel} am Ende eines Zuges. Jeder Punkt Hitze über 6 kostet 2 LP pro Runde. Das ist gewollt.</p>`,
    choices: [{ text: 'Das Feuer in das Eis legen', red: true, action: () => startFight({ title: 'Das Eis unter den Kufen', enemies: ['eisschlitten', 'eisschlitten', 'eisschlitten'], rewards: 'none', heatGoal: ziel,
      onWin: () => { G.maxHp = Math.max(30, G.maxHp - 6); G.hp = Math.min(G.hp, maxHpEff()); G.flags.c2 = true;
        addChronik(`Tag ${G.day} · Kliff: Das Eis reißt in einem Stern aus Licht. Zwölf Schlitten sinken. Kari verliert dauerhaft 6 Max-LP.`); go('c2_danach'); } }) }] }; };
SCENES.c2_danach = () => ({ bg: 'a2_kliff', portrait: 'freja', kicker: 'NACH DEM EISBRUCH', title: 'Zu teuer',
  html: `${SZA('Kari liegt auf dem Eis. Jemand zieht ihn an den Füßen zurück. Es ist Freya. Sie dreht seine Hände um und sieht sie an. Die Haut ist grau bis über die Gelenke.')}
    ${Q('Freya', 'Das war zu teuer.')}${SZA('Sie lässt ihn los. Mehr sagt sie nicht.')}`,
  choices: [{ text: 'Aufs Kliff', red: true, action: () => go('a2_kliff') }] });

// Kliff: Leichenhai und die Einlösung des Kerbholzes (Berger 3)
const _kliffAlt = SCENES.a2_kliff;
SCENES.a2_kliff = () => { const sc = _kliffAlt();
  sc.pins.push({ x: 60, y: 82, label: 'Das Eisloch', done: G.visited.leichenhai, action: () => go('a2_leichenhai') });
  if (G.flags.a1_kerbholz && !G.flags.kerbholz_eingeloest) sc.pins.push({ x: 26, y: 50, label: 'Ein Ruderknecht', new: true, action: () => go('a2_kerbholz') });
  return sc; };
SCENES.a2_leichenhai = () => { const done = G.visited.leichenhai;
  return { bg: 'a2_kliff', portrait: 'freja', kicker: 'KLIFF · AM EISLOCH', title: 'Der Leichenhai',
    html: `${SZA('Im Loch, das Kari gebrochen hat, treibt am Morgen ein Hai. Grau, lang wie ein Boot, die Augen weiß. Die Küstenleute ziehen ihn mit vier Haken aufs Eis.')}
      ${Q('Freya', 'Leichenhai. Lebt unter dem Küsteneis und frisst, was das Meer nimmt. Frisch macht er dich erst betrunken und dann tot. Man gräbt ihn ein und wartet drei Monde. Der war schon alt, als eure Mauer gebaut wurde.')}
      ${Q('Jon', 'Die Leber. Tran gegen die krummen Beine der Kinder. Der hilft heute, nicht in drei Monden.')}`,
    choices: done ? [back(null, 'a2_kliff')] : [
      { text: 'Der Tran für die Kinder der Karawane', meta: 'Kranke −2', action: () => { G.visited.leichenhai = true; G.sick = Math.max(0, G.sick - 2); go('a2_kliff'); } },
      { text: 'Der Tran für die Kinder am Kliff, die bleiben', meta: 'Bund mit der Küste', action: () => { G.visited.leichenhai = true; G.flags.leichenhai_kueste = true; changeMorale(2); go('a2_kliff'); } }] }; };
SCENES.a2_kerbholz = () => ({ bg: 'a2_kliff', portrait: 'soren', kicker: 'KLIFF · DIE EINLÖSUNG', title: 'Salzhand löst ein',
  html: `${SZA('Ein Ruderknecht aus Hrafnvik war mit den Belagerten eingeschlossen. Er fuhr eine Woche nach Freya los. Er legt ein halbes Kerbholz auf den Tisch. Karis Hälfte passt.')}
    <p><b>Ruderknecht:</b> „Salzhand löst ein. Das Bergerecht an den zwölf Schlitten im Eis. Oder das Brising eurer Toten: Schnallen, Nadeln, das Gürtelschloss von dem am Tor.“</p>
    ${Q('Freya', 'Berger. Sie nennen die tote Welt ihren Strand. Was das Meer nimmt, gehört dem Meer.')}`,
  choices: [
    { text: 'Das Bergerecht an den Schlitten', meta: 'Die Küste sieht darin einen Raub am Meer', echo: true, action: () => { G.flags.kerbholz_eingeloest = 'schlitten'; changeMorale(-3); kerbEnde(); } },
    { text: 'Das Brising der Toten', meta: 'Dinge, an denen Namen hingen · Jon sieht weg', echo: true, action: () => { G.flags.kerbholz_eingeloest = 'tote'; changeMorale(-2); kerbEnde(); } }] });
function kerbEnde() { addChronik(`Tag ${G.day} · Kliff: Der Ruderknecht legt beide Hälften des Kerbholzes zusammen und wirft sie ins Feuer.`); go('a2_kliff'); }

// Senke: Der Stab
SCENES.a2_stab = () => ({ bg: 'a2_lager_voelker', portrait: 'astrid', kicker: 'AM RAND DER SENKE', title: 'Der Stab',
  html: `${SZA('Am Rand der Senke liegt ein Steinhaufen, darin steckt ein Stab. Der Knauf ist aus Brising, grün angelaufen. Um den Schaft ist Zwergweide gebunden, frisch geschnitten. Im Schaft sitzen Kerben, kurz und schräg.')}
    ${G.flags.tuer_saat ? Q('Kari', 'Die waren bei uns in der Tür.') : ''}
    ${Q('Astrid', 'Dann hat Ulfs Hof eine Schwester aufgenommen. Eine Kerbe für jede Nacht unter Dach. Später hat man die Höfe danach gefragt.')}
    ${SZA('Kari fasst den Knauf an. Er wird warm in seiner Hand. Er lässt los, als hätte er sich verbrannt.')}
    ${G.flags.torvald_bruder ? Q('Jon', 'Sieben Namen in der Wand, und in einer Nische dieselbe Weide. Eine geht die Gräber noch ab.') : ''}`,
  choices: [
    { text: 'Nils schreibt auf, was hier steht', meta: '„Eine Schwester. Name nicht bekannt.“', action: () => { G.flags.stab = 'notiert'; addChronik(`Tag ${G.day} · Senke: Eine Schwester. Name nicht bekannt.`); go('a2_lager'); } },
    { text: 'Vorbeiziehen', action: () => { G.flags.stab = 'vorbei'; go('a2_lager'); } }] });
