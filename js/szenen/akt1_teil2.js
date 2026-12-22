// Akt I, Teil 2: Kluft-Brücke, Vindheimr, Nebel-Kamm, Nidavellir (optional), Spiegel-See, Ende
// Stationen sind Ortsbilder mit antippbaren Orten. Tageslicht: zwei Orte pro Tag, jeder weitere Tag kostet Vorräte.

Object.assign(SCENES, {
  // ==================== KLUFT-BRÜCKE ====================
  kluft_hub: () => ({
    bg: 'kluft', portrait: G.flags.saved_bror ? 'bror' : 'astrid', kicker: `KLUFT-BRÜCKE · TAG ${G.day}`, title: 'Die Kluft-Brücke — Nach dem Gefecht',
    pins: daylightPins('kluft', [
      G.flags.saved_bror ? { x: 8, y: 72, label: 'Brors Lager', action: () => go('kluft_bror') } : { x: 8, y: 74, label: 'Die Geröllhalde', action: () => go('kluft_geroell') },
      { x: 36, y: 84, label: G.flags.rest_k ? 'Seilerhütte ✓' : 'Seilerhütte · Rasten', done: G.flags.rest_k, action: () => { if (G.flags.rest_k) return toast('Ihr habt hier schon gerastet.'); openRest({ heal: 18, upgrade: false, onDone: () => { G.flags.rest_k = true; renderScene(); } }); } },
      { x: 50, y: 80, label: 'Die toten Späher', done: G.knowledge.hrimnir_befehl, action: () => go('kluft_spaeher') },
      { x: 32, y: 62, label: 'Rune am Pfeiler', done: G.knowledge.zwergen_rune, action: () => go('kluft_rune') },
      { x: 90, y: 68, label: G.flags.schlucht ? 'Eisschlucht ✓' : 'Abstieg in die Eisschlucht', done: G.flags.schlucht, action: () => go('kluft_schlucht') }
    ]),
    html: `<p>Der Wind pfeift durch die Seile der Brücke. Die Karawane sammelt sich im Windschatten des Pfeilers, Verwundete werden verbunden. Die Späher sind tot oder geflohen – für den Moment seid ihr sicher.</p>${daylightLine('kluft')}`,
    choices: [{ text: 'Weiter nach Vindheimr', meta: aufenthaltMeta(2, 'Wegwahl auf der Karte'), red: true, action: () => departOrWarn(2, () => startRoute(2), 'rest_k') }]
  }),

  kluft_bror: () => ({ bg: 'kluft', portrait: 'bror', kicker: 'KLUFT-BRÜCKE · BRORS LAGER', title: 'Bror am Feuer',
    html: `<p>Bror sitzt am äußersten Rand des Lagers, weil er fürchtet, jemanden zu zertreten. Er ist jung für einen Jotunn – sechzig Winter – und so groß wie zwei Schlitten übereinander. Seine Haut sieht aus wie nasser Basalt; dort, wo sie riss, glimmt es rot.</p>${Q('Bror', 'Ihr seid laut, ihr Kleinen. Und ihr redet, als würdet ihr morgen sterben. Vielleicht stimmt das.')}`,
    choices: [
      ask('„Warum knien die Jotunn an den Wurzeln?“', 'q_b1', 0, () => { addKnowledge('jotunn_warten'); setNote('bror', '„Weil wir aus Ymir gemacht sind. Seine Knochen sind die Berge, sein Blut war das Meer.“<!--mehr-->„Die Asen haben ihn erschlagen und aus ihm die Welt gebaut – und uns, seine Kinder, haben sie an den Rand gestellt. Jetzt stirbt die Welt. Die Alten sagen: Das ist Ymir, der seinen Körper zurücknimmt. Man darf ihn nicht stören.“ Er zögert. „Ich glaube, sie haben nur Angst, sich zu bewegen.“'); }),
      ask('„Was denkt ihr über die Asen?“', 'q_b2', 0, () => setNote('bror', 'Brors Stimme wird tief, der Boden zittert leicht. „Sie haben unseren Vater ermordet und in seinem Schädel ihren Himmel aufgehängt.“<!--mehr-->„Sie nannten es Ordnung. Wir nennen es Grabraub.“ Er sieht auf seine Hände. „Aber sie sind tot. Wen soll man hassen, wenn alle tot sind?“')),
      ask('„Und über die Zwerge?“', 'q_b3', 0, () => { addKnowledge('zwerge_maden'); setNote('bror', '„Maden.“ Er sagt es ohne Bosheit, wie man einen Namen sagt. „So erzählen es die Alten: Die Zwerge krochen aus Ymirs Fleisch, als es schon faulte.“<!--mehr-->„Sie gruben in seinen Knochen nach Erz. Für die Asen. Thrym hatte einen Sohn. Den haben Plünderer aus dem Süden erschlagen, Männer mit Brising vor den Augen. Sie nahmen seinen Hammer mit – Zwergenarbeit, das Einzige, was er von ihnen je annahm.“ Er schweigt. „Aber unsere Brücken haben sie gebaut. Ohne sie wären wir nie über die Kluft gekommen.“'); }),
      ask('„Warum hast du das Menschenkind gewärmt?“', 'q_b4', 0, () => { changeMorale(3); setNote('bror', '„Es hat geweint. Ich habe es auf meinen Bauch gelegt, da ist es warm.“ Er versteht deine Frage nicht ganz. „Hätte ich es nicht tun sollen? Die Alten sagen nein. Du sagst?“ ' + EFF('Moral +3')); }),
      back(null, 'kluft_hub')
    ] }),

  kluft_geroell: () => ({ bg: 'kluft', portrait: 'astrid', kicker: 'KLUFT-BRÜCKE · GERÖLLHALDE', title: 'Die stille Halde',
    html: `<p>Der Hang, unter dem der junge Jotunn lag, ist still. Eine blaugraue Hand ragt aus dem Schotter, die Finger halb geöffnet. Darunter, im Schnee, ein kleiner Abdruck: Kinderstiefel. Er hat etwas gewärmt, bevor der Hang kam.</p>`,
    choices: [
      { text: 'Steine auf die Hand schichten', meta: 'Moral +2', done: G.flags.steine, disabled: G.flags.steine, action: () => { G.flags.steine = true; changeMorale(2); setNote('geroell', 'Ein paar aus der Karawane helfen schweigend. Astrid legt den letzten Stein. „Wir hätten ihn ausgraben können“, sagt niemand laut.'); } },
      back(null, 'kluft_hub')
    ] }),

  kluft_spaeher: () => { addKnowledge('hrimnir_befehl'); G.flags.hrimnir_1 = true;   // Befehl I, Anlage für Akt III/IV (hrimnir_1)
    return { bg: 'kluft', portrait: 'ylva', kicker: 'KLUFT-BRÜCKE · DIE TOTEN SPÄHER', title: 'Hrimnirs Befehl',
      html: `<p>Bei einem der toten Späher steckt ein gefaltetes Leder, mit Ruß beschrieben. Die Schrift ist ungelenk, aber lesbar:</p>
        <div class="quote"><span class="who">Hrimnir an seine Späher</span>„Den Keim lebend. Den Träger lebend, wenn es geht. Keine Brände in den Schlitten, da sind Kinder drin. Die Unteren Stollen haben noch einen Winter, vielleicht zwei. Danach entscheiden die Kessel, wer weiterlebt.“</div>
        <p>${G.flags.ylva === 'verschont' ? 'Darunter, in anderer Hand, nachgetragen: <em>„Nicht auf den Träger schießen. – Y.“</em>' : 'Darunter ein rotes Siegel: das Banner vom Südhang.'} Astrid kennt das Zeichen. „<strong>Ylva</strong>. Hrimnirs Bannerträgerin.“</p>`,
      choices: [
        ask('Das Leder Astrid zeigen', 'q_sp1', 0, () => setNote('spaeher', 'Astrid liest lange. „Er hätte uns fragen können“, sagt sie schließlich. „Vor vierzig Jahren. Wir hätten nein gesagt.“ Sie gibt dir das Leder zurück. „Behalt es. Irgendwann musst du ihm in die Augen sehen.“')),
        back(null, 'kluft_hub')
      ] }; },

  kluft_rune: () => { addKnowledge('zwergen_rune');
    return { bg: 'kluft', portrait: G.flags.saved_bror ? 'bror' : 'kaelen', kicker: 'KLUFT-BRÜCKE · DER PFEILER', title: 'Die Rune am Pfeiler',
      html: `<p>In den Basaltpfeiler ist eine Rune geschlagen, so scharf, als wäre es gestern gewesen. Darunter ein Zeichen, das du von Jons Nägeln kennst: ein Amboss in einem Kreis. Die Brücke ist Zwergenarbeit. Die Seile wurden ersetzt, viele Male – der Stein nie.</p>
        ${G.flags.saved_bror ? Q('Bror', 'Da steht: „Gebaut für die Großen, damit sie nicht über unsere Dächer steigen.“ Sie haben uns Brücken gebaut, damit wir ihnen fernbleiben. Das ist sehr … zwergisch.') : '<p>Niemand von euch kann die Rune lesen. Aber jemand hat später ein Wort daruntergekratzt, in der Sprache der Menschen: <em>DANKE</em>.</p>'}`,
      choices: [back(null, 'kluft_hub')] }; },

  kluft_schlucht: () => ({ bg: 'kluft', portrait: 'astrid', kicker: 'KLUFT-BRÜCKE · ABSTIEG', title: 'In die Eisschlucht',
    html: `<p>Ein Pfad aus alten Eisenkrampen führt hinab in die Schlucht. Unten, im blauen Dämmer, liegt ein gefrorenes Reifrind – Fleisch für Tage. Aber von unten kommt auch ein Heulen.</p>`,
    choices: [
      { text: 'Hinabsteigen', meta: 'Kampf · +4 Vorräte · Karte', red: true, disabled: G.flags.schlucht, action: () => startFight({ title: 'Frostwölfe in der Eisschlucht', enemies: ['frostwolf', 'frostwolf'],
        onWin: () => { G.flags.schlucht = true; G.supplies += 4; go('kluft_hub'); setNote('kluft', 'Ihr zieht den Ochsen in Stücken herauf. ' + EFF('+4 Tage Vorräte')); } }) },
      back('Lieber nicht', 'kluft_hub')
    ] }),

  // ==================== VINDHEIMR ====================
  vindheimr_hub: () => ({
    bg: 'vindheimr', portrait: 'odr', kicker: `VINDHEIMR · TAG ${G.day}`, title: 'Vindheimr — Das Ticken im Wind',
    pins: daylightPins('vindheimr', [
      { x: 90, y: 55, label: 'Mittlere Mühle · Odd', done: G.companions.includes('odr'), action: () => go('vindheimr_odr') },
      { x: 14, y: 78, label: G.flags.speicher ? 'Speicher ✓' : 'Mühlenspeicher', done: G.flags.speicher, action: () => { if (G.flags.speicher) return toast('Der Speicher ist leer.'); G.flags.speicher = true; G.supplies += 6; G.lastQ = 'Den Mühlenspeicher öffnen'; setNote('vind', 'Unter den Mahlsteinen liegt alte Gerste, sorgfältig in Wachstuch geschlagen. Jemand hat hier für einen Winter gespart, der nie kam. ' + EFF('+6 Tage Vorräte')); } },
      { x: 40, y: 82, label: G.flags.rest_v ? 'Mühlenfeuer ✓' : 'Mühlenfeuer · Rasten', done: G.flags.rest_v, action: () => { if (G.flags.rest_v) return toast('Ihr habt hier schon gerastet.');
        openRest({ heal: 25, upgrade: G.companions.includes('odr'), onDone: () => { G.flags.rest_v = true; changeMorale(G.flags.saved_bror ? 10 : 6);
          G.lastQ = 'Am Mühlenfeuer'; setNote('vind', G.flags.saved_bror ? 'Bror versucht, eine Suppenschale mit zwei riesigen Fingern zu halten, ohne sie zu zerdrücken. Zum ersten Mal seit Skjoldvik lachen die Kinder.' : 'Astrid verteilt den letzten heißen Gerstenbrei. Für eine Nacht weicht die Schwere aus euren Knochen.'); } }); } },
      { x: 20, y: 46, label: 'Friedhof der Müller', done: G.knowledge.quote_eins_von_vier && G.visited.friedhof, action: () => go('vindheimr_friedhof') },
      { x: 55, y: 70, label: 'Uhrwerk-Werkstatt', done: G.flags.werkstatt, action: () => go('vindheimr_werkstatt') }
    ]),
    html: `<p>Die eingefrorenen Flügel von <strong>Vindheimr</strong> ragen aus dem Nebel, sieben Mühlen auf einem Hügel. Einst mahlten sie Gerste für die Außen-Kuppeln der Nornen; jetzt drehen sie sich nur noch, wenn der Sturm sie zwingt. Aus der mittleren Mühle kommt ein feines, regelmäßiges Ticken.</p>${daylightLine('vindheimr')}`,
    choices: [{ text: 'Aufstieg zum Nebel-Kamm', meta: aufenthaltMeta(3, 'Wegwahl auf der Karte'), red: true, action: () => departOrWarn(3, () => startRoute(3), 'rest_v') }]
  }),

  vindheimr_odr: () => {
    const ch = [
      ask('„Was ist am Spiegel-See passiert?“', 'q_o1', 0, () => { addKnowledge('grosser_daempfer'); setNote('odr', '„Kurz vor Ragnarök liefen die Schmieden von Nidavellir heiß. Die Zwerge schmiedeten für die Asen – Waffen für die letzte Schlacht –, und die Hitze stieg durch den Fels bis zu uns.“<!--mehr-->„Verdandi ließ die Schleusen sprengen. Der See stürzte in die Tiefe, vierzig Meter. Dreitausend Zwerge ertranken in einer Nacht. Wir nennen es den Großen Dämpfer. Wir sagen es mit Stolz.“ Er spuckt aus. „Ich nicht mehr.“'); }),
      ask('„Wie standen die Nornen zu den Zwergen?“', 'q_o2', 0, () => { addKnowledge('kuehlvertrag'); setNote('odr', '„Wie zwei Männer, die in einem Bett schlafen müssen und sich hassen. Die Zwerge brauchten das Wasser, das an der Wurzel vorbei nach unten sickert. Für ihre Hämmer, ihre Bälge, ihre Essen.“<!--mehr-->„Wir brauchten ihr Brising. Der Kühlvertrag: Wasser gegen Brising, dreihundert Jahre lang. Sie hielten uns für Buchhalter mit Webstühlen, wir hielten sie für schmutzige Gräber. Jedes Zahnrad in der Herz-Kuppel ist Zwergenarbeit. Verdandi hat die Meister ertränkt und ihre Uhren behalten.“'); }),
      ask('„Und die Asen?“', 'q_o3', 0, () => { addKnowledge('nornen_asen'); setNote('odr', '„Wir waren ihre Schreiber. Am Brunnen Urdarbrunnr haben wir das Schicksal gewoben – und die Asen haben uns gesagt, wie es auszusehen hat.“<!--mehr-->„Sie nannten es Rat. Es war Diktat.“ Seine Eule dreht den Kopf. „Als sie fielen, haben wir weitergewoben. Nur ohne Auftraggeber. Verdandi glaubt, dass sie jetzt selbst die Asen ist.“'); })
    ];
    if (G.knowledge.zwergen_rune) ch.push(ask('Die Rune an der Kluft beschreiben', 'q_o4', 0, () => setNote('odr', 'Odd wird still. „Der Amboss im Kreis ist das Zeichen der Schleusenmeister von Nidavellir. Wenn einer überlebt hat, dann am Krater, wo die Luft noch warm aus dem Fels kommt.“<!--mehr-->„Diese Zunft bediente unsere Kühlung. Sie kannten jedes Rohr unter dem See – besser als wir.“')));
    ch.push({ text: G.companions.includes('odr') ? 'Odd ist in der Karawane' : 'Odd in die Karawane aufnehmen', meta: G.companions.includes('odr') ? '' : 'Gefährte · Nornen-Karten · Relikt „Brising-Eule“', echo: true,
      done: G.companions.includes('odr'), disabled: G.companions.includes('odr'), action: () => {
        G.companions.push('odr'); G.factions.push('nornen'); gainCard('uhrwerk', false, { where: 'Vindheimr, Odd' }); G.relics.push('odrs_eule'); // [Story] Autoren prüfen: Fundort in der Chronik
        addChronik('Vindheimr: Odd schließt sich mit seiner Uhrwerk-Eule an.'); setNote('odr', 'Odd schnallt seinen Werkzeugkasten auf einen Karren. <em>„Endlich wieder Arbeit an lebendigem Holz.“</em>'); } });
    ch.push(back(null, 'vindheimr_hub'));
    return { bg: 'vindheimr', portrait: 'odr', kicker: 'VINDHEIMR · MITTLERE MÜHLE', title: 'Odd, der Verbannte',
      html: `<p>Zwischen Zahnrädern und Kurbelwellen sitzt <strong>Odd</strong>, ein Nornen-Mechaniker mit verbrannten Händen und einer klickenden <em>Brising-Eule</em> auf der Schulter. Verbannt, weil er Verdandis Zahlen nachgerechnet hat.</p>
        ${Q('Odd', 'Ihr wollt hinauf zum Spiegel-See? Dann steckt Wachs in die Ohren, bevor Verdandi euch ihre sauberen Zahlen vorrechnet.')}`,
      choices: ch };
  },

  vindheimr_friedhof: () => { G.visited.friedhof = true; addKnowledge('quote_eins_von_vier');
    return { bg: 'vindheimr', portrait: 'odr', kicker: 'VINDHEIMR · FRIEDHOF', title: 'Der Friedhof der Müller',
      html: `<p>Hinter der letzten Mühle stehen Holzpfähle im Schnee, ordentlich in Reihen. An jedem hängt ein Brisingschild mit einer Nummer, keinem Namen. Vierhundert Pfähle. Vindheimr hatte fünfhundert Einwohner.</p>
        <p>Auf einem Brett am Eingang, in sauberer Nornen-Schrift: <em>„Quote der Herz-Kuppel: Eins von vier. Auswahl nach Nutzen. Die Übrigen danken für ihren Dienst.“</em></p>
        ${G.companions.includes('odr') ? Q('Odd', 'Ich habe die Schilder gegossen. Verdandi wollte, dass es ordentlich aussieht.') : ''}`,
      choices: [back(null, 'vindheimr_hub')] }; },

  vindheimr_werkstatt: () => ({ bg: 'vindheimr', portrait: 'odr', kicker: 'VINDHEIMR · WERKSTATT', title: 'Die Uhrwerk-Werkstatt',
    html: `<p>Auf den Werkbänken liegen halbfertige Eulen, Zahnräder, eine Hand aus Brising. An der Wand hängt eine Zeichnung: ein Baum mit Wurzeln aus Röhren. Darunter, durchgestrichen: <em>„Webstuhl-Ofen, Entwurf Verdandi“</em>.</p>`,
    choices: [
      G.companions.includes('odr')
        ? { text: 'Odd an der Werkbank arbeiten lassen', meta: 'Eine Karte verbessern', disabled: G.flags.werkstatt, action: () => pickCard('Welche Karte verbessert Odd?', c => !c.up && CARDS[c.id].up, i => { G.deck[i].up = true; kartenEreignis(G.deck[i].id, 'up', 'Odds Werkbank'); G.flags.werkstatt = true; go('vindheimr_hub'); }) } // [Story] Autoren prüfen: Fundort in der Chronik
        : { text: 'Die halbfertigen Teile mitnehmen', meta: 'Karte: Zahnrad-Mechanik', disabled: G.flags.werkstatt, action: () => { G.flags.werkstatt = true; gainCard('zahnrad', false, { where: 'Vindheimr, Werkstatt' }); go('vindheimr_hub'); } }, // [Story] Autoren prüfen: Fundort in der Chronik
      back(null, 'vindheimr_hub')
    ] }),

  // ==================== NEBEL-KAMM ====================
  nebelkamm_arrival: () => {
    if (G.flags.took_loki && !G.flags.loki_preis) return { bg: 'nebelkamm', portrait: 'loki', kicker: 'NEBEL-KAMM · +900 M', title: 'Loki fordert seinen Preis',
      html: `<p>Zwischen den Brising-Skeletten der Geister-Kuppeln sitzt der Fremde aus Hrafnvik, als hätte er gewartet.</p>${Q('Loki', 'Ich sagte doch: später. Jetzt ist später. Siehst du, wie pünktlich ich bin? Die Nornen nennen das Schicksal. Ich nenne es Kerbholz: Jemand schnitzt, und irgendwann ist das Holz voll.')}${Q('Loki', 'Die Asen haben mich mit den Därmen meines eigenen Sohnes gebunden, weil ich ihnen die Wahrheit gesagt habe. Seitdem bin ich billiger geworden. Aber nicht umsonst. Umsonst ist nur der Tod, und selbst der lässt sich hier oben sehr viel Zeit.')}`,
      choices: [
        { text: 'Mit Vorräten zahlen', meta: '−4 Tage Vorräte', action: () => { G.flags.loki_preis = 'vorraete'; G.supplies = Math.max(0, G.supplies - 4); renderScene(); } },
        { text: 'Mit dir selbst zahlen', meta: 'Ballastkarte „Lokis Fluch“ ins Deck', action: () => { G.flags.loki_preis = 'karte'; addBallast('seidr_schuld', 'Nebel-Kamm, Lokis Preis'); renderScene(); } } // [Story] Autoren prüfen: Fundort in der Chronik
      ] };
    return { bg: 'nebelkamm', portrait: 'astrid', kicker: `NEBEL-KAMM · TAG ${G.day}`, title: 'Die Geister-Kuppeln der Nornen',
      html: `<p>Hier oben ragen halb zerstörte Brising-Skelette aus dem Schnee: alte Außen-Siedlungen, die die Nornen selbst ausgeschlachtet haben. Plötzlich erwachen zwei vergessene Automaten mit summenden Linsen.</p>`,
      choices: [{ text: 'Die Automaten niederkämpfen', red: true, action: () => startFight({ title: 'Wächter der Geister-Kuppeln', enemies: ['laeuterer', 'sonde'], onWin: () => go('nebelkamm_hub') }) }] };
  },

  nebelkamm_hub: () => ({
    bg: 'nebelkamm', portrait: 'astrid', kicker: `NEBEL-KAMM · TAG ${G.day}`, title: 'Nebel-Kamm — Zwischen den Geister-Kuppeln',
    pins: daylightPins('nebelkamm', [
      { x: 12, y: 40, label: 'In der Geister-Kuppel', done: G.knowledge.geister_kuppeln, action: () => go('nebelkamm_kuppel') },
      { x: 50, y: 25, label: G.flags.nadeln ? 'Brising-Nadeln ✓' : 'Die Brising-Nadeln', done: G.flags.nadeln, action: () => go('nebelkamm_nadeln') },
      { x: 40, y: 78, label: G.flags.rest_n ? 'Windschatten ✓' : 'Windschatten · Rasten', done: G.flags.rest_n, action: () => { if (G.flags.rest_n) return toast('Ihr habt hier schon gerastet.'); openRest({ heal: 15, upgrade: G.companions.includes('odr'), onDone: () => { G.flags.rest_n = true; renderScene(); } }); } },
      { x: 58, y: 82, label: 'Hrimnirs Feuerstelle', done: G.knowledge.hrimnir_spur, action: () => go('nebelkamm_feuer') },
      { x: 82, y: 70, label: 'Am Nebelrand', done: G.flags.nebelrand, action: () => go('nebelkamm_rand') }
    ]),
    html: `<p>Der Nebel-Kamm liegt neunhundert Meter über den Fjorden. Hier oben ist die Luft so dünn, dass die Kinder beim Laufen keuchen. Zwischen den Brising-Skeletten der aufgegebenen Kuppeln liegt Schnee, der nie taut. Und im Norden, zum Greifen nah, steht die weiße Wand.</p>${daylightLine('nebelkamm')}`,
    choices: [{ text: 'Weiter zum Spiegel-See', meta: aufenthaltMeta(4, 'Wegwahl auf der Karte'), red: true, action: () => departOrWarn(4, () => startRoute(4), 'rest_n') }]
  }),

  nebelkamm_kuppel: () => { addKnowledge('geister_kuppeln');
    return { bg: 'nebelkamm', portrait: 'runa', kicker: 'NEBEL-KAMM · GEISTER-KUPPEL', title: 'Die Kuppel der Übrigen',
      html: `<p>Unter dem gesprungenen Glas sitzen sie noch an den Tischen: Familien in Nornen-Wolle, mit Reif überzogen. Die Kuppel wurde aufgegeben, als ihre Heizrohre in die Herz-Kuppel umgeleitet wurden. Niemand hat sie geholt. An der Tür ein Zettel: <em>„Ihr wurdet nicht ausgewählt. Danke für euren Dienst.“</em></p>
        ${G.knowledge.quote_eins_von_vier ? '<p>Eins von vier. Hier sind die anderen drei.</p>' : ''}`,
      choices: [back(null, 'nebelkamm_hub')] }; },

  nebelkamm_nadeln: () => ({ bg: 'nebelkamm', portrait: 'halfdan', kicker: 'NEBEL-KAMM · MESSWERK', title: 'Die Brising-Nadeln',
    html: `<p>In einem Messwerk hängen hundert feine Nadeln an Fäden, jede auf eine Richtung ausgerichtet. Sie zittern, wenn der Nebel atmet. Die Nornen haben hier gemessen, wie schnell die Kälte kommt – und wer an ihr erkrankt.</p>
      ${Q(G.flags.ylva === 'verschont' ? 'Jon' : 'Astrid', 'Wenn wir wissen, wo die Kälte zuerst zugreift, können wir die Kranken in die Mitte der Schlitten legen.')}`,
    choices: [
      { text: 'Die Kranken neu verteilen', meta: 'Kranke −5 · Moral +2', disabled: G.flags.nadeln, action: () => { G.flags.nadeln = true; G.sick = Math.max(0, G.sick - 5); changeMorale(2); go('nebelkamm_hub'); setNote('nebel', 'Nach den Nadeln legt ihr die Kranken in die warme Mitte. Zum ersten Mal seit Tagen erkrankt in der Nacht niemand neu. ' + EFF('Kranke −5')); } },
      back(null, 'nebelkamm_hub')
    ] }),

  nebelkamm_feuer: () => { addKnowledge('hrimnir_spur'); addKnowledge('hrimnir_3');
    return { bg: 'nebelkamm', portrait: 'ylva', kicker: 'NEBEL-KAMM · FEUERSTELLE', title: 'Hrimnirs Spur',
      html: `<p>Eine Feuerstelle, kaum zwei Tage alt: Kohleschlacke aus Niflheim, Hundespuren, Kufen. Hrimnirs Trupp ist euch nicht gefolgt – er ist <em>vorausgegangen</em>, Richtung Spiegel-See.</p>
        <p>In der Asche liegt ein halb verbranntes Leder: eine Liste mit Namen und Gewichten, unterschrieben mit Hrimnirs Siegel. Die Kälte-Waage. Ein Name ist mit fester Hand durchgestrichen, ein Mädchenname, und daneben steht klein: <em>meine</em>.</p>
        ${G.flags.ylva === 'verschont' ? '<p>An einem Stab im Schnee flattert ein Streifen rotes Tuch. Darunter, in den Schnee geritzt: <em>„Am See zählen sie euch. Lasst euch nicht zählen. – Y.“</em></p>' : '<p>Im Schnee liegt ein zerbrochener Armbrustbolzen, rot bemalt. Ylvas Farbe.</p>'}`,
      choices: [back(null, 'nebelkamm_hub')] }; },

  nebelkamm_rand: () => ({ bg: 'nebelkamm', portrait: 'keim', kicker: 'NEBEL-KAMM · NEBELRAND', title: 'Die weiße Wand',
    html: `<p>Zehn Schritte vor dir beginnt der Weiße Webnebel. Er ist nicht kalt, nicht wirklich. Er ist <em>leer</em>. Wer lange hineinsieht, hört Namen – geflüstert, wie bei einer Totenwache. Der Keim in deiner Brust schlägt schneller.</p>`,
    choices: [
      { text: 'Die Hand hineinhalten', meta: 'Eine Karte wählen (Elite-Auswahl) · Auszehrung +3', disabled: G.flags.nebelrand, action: () => { G.flags.nebelrand = true; G.auszehrung = Math.min(30, G.auszehrung + 3); G.hp = Math.min(G.hp, maxHpEff()); openReward(true, () => { go('nebelkamm_hub'); setNote('nebel', 'Als du die Hand zurückziehst, sind die Fingerspitzen weiß. Aber in deinem Kopf ist ein neues Muster, klar wie Eis.'); }); } },
      { text: 'Den Namen lauschen', meta: 'Moral −2 · Wissen', disabled: G.flags.nebelrand, action: () => { G.flags.nebelrand = true; changeMorale(-2); addKnowledge('webnebel_namen'); go('nebelkamm_hub'); setNote('nebel', 'Unter den Namen ist einer, den du kennst. <em>Torvald.</em> Dann ein zweiter: der deiner Mutter. Der Nebel vergisst niemanden. Er nimmt sie nur mit.'); } },
      back(null, 'nebelkamm_hub')
    ] }),

  // ==================== NIDAVELLIR (OPTIONAL) ====================
  nida_hub: () => ({
    bg: 'nida', portrait: G.flags.andvari ? 'andvari' : 'keim', kicker: 'NIDAVELLIR · DIE TORHALLE', title: 'Nidavellir — Die ertrunkene Stadt',
    pins: [
      { x: 12, y: 45, label: 'Halle der tausend Säulen', done: G.visited.nida_halle, action: () => go('nida_halle') },
      { x: 58, y: 42, label: 'Runenarchiv · Dvalinsheim', done: G.knowledge.asen_auftrag, action: () => go('nida_archiv') },
      { x: 92, y: 58, label: G.flags.esse ? 'Brokkrs Esse ✓' : 'Brokkrs Esse', done: G.flags.esse, action: () => go('nida_esse') },
      { x: 72, y: 45, label: 'Das Schleusentor', done: G.flags.andvari, new: !G.visited.andvari, action: () => go('nida_andvari') }
    ],
    html: `<p>Die Stufen enden in einer Halle, so groß, dass das Licht deiner Fackel die Decke nicht erreicht. Säulen, dick wie Türme, verschwinden nach oben im Dunkel. Auf dem Boden steht schwarzes Wasser, knöcheltief, glatt wie ein Spiegel. Hier unten ist es warm.</p>
      <p>Dies war einmal die Torhalle von Nidavellir. Viertausend Zwerge lebten allein auf dieser Ebene. Unter dir liegen zwölf weitere.</p>`,
    choices: [{ text: 'Zurück an die Oberfläche', meta: 'Weiter auf dem Weg zum Spiegel-See', red: true, action: () => { G.note = {}; nodeDone(); } }]
  }),

  nida_halle: () => { G.visited.nida_halle = true; addKnowledge('nida_groesse');
    return { bg: 'nida', portrait: 'keim', kicker: 'NIDAVELLIR · TORHALLE', title: 'Die Halle der tausend Säulen',
      html: `<p>Jede Säule ist ein Haus. Fenster, Türen, Treppen sind in den Stein gehauen, zwanzig Stockwerke hoch. An manchen hängen noch Schilder: Bäckerei, Schule, Gildenhaus der Glasbläser. Brücken aus Eisen spannen sich zwischen ihnen, und über einer hängt ein Kinderschuh.</p>
        <p>Jons Großvater hatte nicht übertrieben. Größer als zwanzig Skjoldviks. Allein diese Halle.</p>
        ${G.flags.saved_bror ? Q('Bror', 'Sie haben in Ymirs Knochen gewohnt. Und sie haben es schön gemacht. Ich wusste nicht, dass Maden etwas schön machen können.') : ''}`,
      choices: [back(null, 'nida_hub')] }; },

  nida_archiv: () => { addKnowledge('asen_auftrag'); addKnowledge('kuehlvertrag');
    return { bg: 'nida', portrait: 'odr', kicker: 'NIDAVELLIR · DVALINSHEIM', title: 'Das Runenarchiv',
      html: `<p>Hinter einer Brisingtür, die sich nur mit Gewalt öffnen lässt, liegen tausend Tafeln aus Kupfer, trocken und unversehrt. Zwei davon liegen auf einem Pult, als hätte jemand sie zuletzt gelesen.</p>
        <p>Die erste ist der <strong>Kühlvertrag</strong>: Wasser vom Spiegel-See gegen Brising aus Nidavellir, gesiegelt von Verdandi und einem Schleusenmeister namens <em>Andvari</em>.</p>
        <p>Die zweite trägt das goldene Siegel der Asen: <strong>„Auftrag für den Endkampf: zehntausend Klingen, dreihundert Kufen, ein Tor für Asgard. Lieferung vor dem Fimbulwinter. Ausfall wird als Verrat gewertet.“</strong> Die Essen liefen heiß, weil die Asen es befahlen. Und die Nornen ertränkten die Schmiede dafür.</p>
        ${G.companions.includes('odr') ? Q('Odd', 'Sie haben nur getan, was Asgard verlangte. Wir auch. Und am Ende haben wir uns gegenseitig umgebracht, damit die Rechnung aufgeht.') : ''}`,
      choices: [back(null, 'nida_hub')] }; },

  nida_esse: () => ({ bg: 'nida', portrait: 'kaelen', kicker: 'NIDAVELLIR · BROKKRS ESSE', title: 'Brokkrs Esse',
    html: `<p>Die große Esse ist kalt, aber in ihrem Schlund glimmt noch etwas – eine Glut, die seit vierzig Jahren brennt. Vor ihr stehen zwei Gestalten aus Brising, mit Algen überzogen: ein Schleusenwächter und ein Schmiedeautomat. Sie bewachen die Esse immer noch. Niemand hat ihnen gesagt, dass alle tot sind.</p>`,
    choices: [
      { text: 'Die Wächter bezwingen', meta: 'Kampf · Zwergenkarten werden verfügbar', red: true, disabled: G.flags.esse, action: () => startFight({ title: 'Brokkrs Esse', enemies: ['schleusenwaechter', 'schmiedeautomat'], rewards: 'none',
        onWin: () => { G.flags.esse = true; if (!G.factions.includes('zwerge')) G.factions.push('zwerge'); addChronik('Nidavellir: Die Wächter von Brokkrs Esse sind gefallen.');
          pickZwerge(() => { go('nida_hub'); setNote('nida', 'Die Glut in der Esse flackert auf, als der Keim in ihre Nähe kommt. Als würde sie dich erkennen.'); }); } }) },
      back(null, 'nida_hub')
    ] }),

  nida_andvari: () => {
    G.visited.andvari = true;
    const asked = ['q_an1', 'q_an2', 'q_an3', 'q_an4', 'q_an5'].filter(k => G.visited[k]).length;
    const ch = [
      ask('„Wer bist du?“', 'q_an1', 0, () => setNote('andvari', '„Andvari. Schleusenmeister der dritten Ebene.“<!--mehr-->„Der einzige, der noch Schleusenmeister ist, weil der einzige, der noch ist.“ Er lacht, es klingt wie rostendes Eisen. „Ich lag in einer Luftblase unter dem Tor, drei Tage, bis das Wasser sich setzte. Dann vierzig Jahre hier. Man gewöhnt sich an alles. Nur nicht an die Stille.“')),
      ask('„Was geschah beim Großen Dämpfer?“', 'q_an2', 0, () => { addKnowledge('andvari_schuld'); setNote('andvari', '„Verdandi schickte eine Nachricht: Kühlt die Essen, oder wir öffnen die Schleusen. Ich habe sie gelesen.“<!--mehr-->„Ich habe sie meinem König nicht gezeigt.“ Er sieht auf seine Hände. „Wir hatten den Auftrag der Asen. Ausfall wäre Verrat. Also habe ich gedacht: Sie bluffen. Sie brauchen unser Brising.“ Lange Stille. „Sie bluffte nicht. Dreitausend. Ich kannte jeden zweiten Namen.“'); }),
      ask('„Wie standet ihr zu den Asen?“', 'q_an3', 0, () => setNote('andvari', '„Sie waren die besten Kunden, die man haben kann, und die schlimmsten. Sie zahlten in Gold und Versprechen, und sie nahmen Geiseln, damit wir pünktlich lieferten.“<!--mehr-->„Unsere Söhne saßen in Asgard und lernten dort, gute Gäste zu sein.“ Er zieht einen Ring vom Finger und dreht ihn. „Sie haben uns Brokkr genommen, unseren besten Schmied, weil er Loki eine Wette abgenommen hatte. Man widerspricht Asen nicht. Man liefert.“')),
      ask('„Und zu den Nornen?“', 'q_an4', 0, () => setNote('andvari', '„Buchhalter mit Webstühlen. Sie zählten unser Wasser bis auf den letzten Becher und rümpften die Nase über unseren Ruß.“<!--mehr-->„Wir verkauften ihnen Uhren, damit sie pünktlich verachten konnten.“ Er wird leiser. „Und doch … Verdandi und ich haben den Vertrag zusammen gesiegelt. Sie hat einmal über einen meiner Witze gelacht. Ein einziges Mal.“')),
      ask('„Und zu den Riesen?“', 'q_an5', 0, () => setNote('andvari', '„Die Großen sagen, wir hätten in Ymirs Leiche gegraben. Stimmt.“<!--mehr-->„Wo sollte man sonst graben? Die Welt ist Ymir.“ Er zuckt mit den Schultern. „Wir haben ihnen Brücken gebaut, damit sie nicht über unsere Dächer stiegen. Sie haben nie Danke gesagt. Einmal hat einer es in den Stein gekratzt, an der Kluft. Ich bin hingelaufen, um es zu sehen.“' + (G.knowledge.zwergen_rune ? ' <em>Du hast die Rune gesehen. Das Wort darunter auch.</em>' : '')))
    ];
    if (!G.flags.andvari) ch.push({ text: '„Komm mit uns. Erzähl es denen, die noch leben.“', meta: asked >= 3 ? 'Andvari schließt sich an · Relikt „Andvaranaut“' : `Er vertraut dir noch nicht (${asked}/3 Gespräche)`, red: asked >= 3, echo: true, disabled: asked < 3,
      action: () => { G.flags.andvari = true; G.companionsLore = (G.companionsLore || []).concat('andvari'); if (!G.relics.includes('andvaranaut')) G.relics.push('andvaranaut');
        addChronik('Nidavellir: Andvari, der letzte Zwerg, schließt sich der Karawane an. Er will berichten.');
        setNote('andvari', 'Andvari sieht lange in die Glut deines Keims. Dann legt er dir den Ring in die Hand.„Andvaranaut. Er hat Gold vermehrt, als es noch Gold gab. Jetzt macht er nur noch gierig. Pass auf ihn auf – und auf dich.“ Er schultert einen Hammer, der größer ist als er. „Ich komme mit. Irgendwer muss aufschreiben, wie es wirklich war.“ ' + EFF('Relikt: Andvaranaut') + EFF('Andvari reist mit')); } });
    ch.push(back(null, 'nida_hub'));
    return { bg: 'nida', portrait: 'andvari', kicker: 'NIDAVELLIR · DAS SCHLEUSENTOR', title: 'Andvari, der Letzte',
      html: `<p>Vor dem riesigen Schleusentor, auf einem Floß aus Türen, sitzt ein Zwerg. Sein Bart ist weiß und reicht bis zu den Knien, seine Augen sind hell von zu wenig Licht. Er angelt. Im schwarzen Wasser unter ihm treiben Lichter – Leuchtfische, die er gezüchtet hat, damit es nicht so dunkel ist.</p>
        ${Q('Andvari', 'Besuch. Nach vierzig Jahren. Und er trägt ein Feuer in der Brust.' + (G.flags.saved_bror ? ' Und einen Riesen. Na, das wird ja gemütlich.' : ''))}`,
      choices: ch };
  },

  // ==================== SPIEGEL-SEE ====================
  spiegelsee_hub: () => ({
    bg: 'spiegelsee', portrait: 'runa', kicker: `SPIEGEL-SEE · TAG ${G.day}`, title: 'Der Spiegel-See — Das eisige Becken der Nornen',
    pins: [
      { x: 12, y: 80, label: 'Pilzkeller · Runa', done: G.visited.runa, action: () => go('spiegelsee_runa') },
      { x: 32, y: 73, label: 'Nornen-Heilstube', done: G.visited.triage, action: () => go('spiegelsee_heilstube') },
      { x: 45, y: 82, label: 'Die Eislöcher', done: G.visited.eisloch, action: () => go('spiegelsee_eisloch') },
      { x: 61, y: 45, label: 'Herz-Kuppel · Verdandi', new: true, action: () => go('spiegelsee_verdandi') }
    ],
    html: `<p>Unter euch öffnet sich der Kessel des <strong>Spiegel-Sees</strong> – vierzig Meter unter seiner alten Uferlinie, vollständig zugefroren. An den Hängen sieht man noch die weiße Linie, wo einmal das heilige Wasser stand, und oben am Rand die leeren Gerippe der alten Kuppeln. Zwischen Eislöchern für Tiefenfische und Schächten zu den Pilzkellern erhebt sich die <strong>Herz-Kuppel</strong> aus Panzerglas und Brising. Rund zweitausend Nornen leben noch hier. Für fünfhundert ist Platz unter dem Glas.</p>`,
    choices: []
  }),

  spiegelsee_heilstube: () => { G.visited.triage = true;
    const ch = [];
    if (G.sick > 0 && !G.flags.triage) ch.push({ text: `Die ${G.sick} Kranken den Nornen übergeben`, meta: `−${G.sick} Überlebende (sie bleiben hier) · Moral −4`, echo: true, action: () => {
      G.flags.triage = G.sick; loseSurvivors(G.sick, 'Die Kranken bleiben in der Heilstube der Nornen'); G.sick = 0; changeMorale(-4);
      setNote('triage', 'Eine Heilerin zeichnet mit Kreide Zeichen auf ihre Stirnen: ein Kreis, ein Strich, ein Kreuz. Du fragst nicht, was die Zeichen bedeuten. Sie sagt es dir trotzdem. „Kreis: wird gesund. Strich: vielleicht. Kreuz: wir sind freundlich zu ihnen.“'); } });
    ch.push(back(null, 'spiegelsee_hub'));
    return { bg: 'spiegelsee', portrait: 'runa', kicker: 'SPIEGEL-SEE · HEILSTUBE', title: 'Die Heilstube der Nornen',
      html: `<p>Lange Reihen von Liegen, sauber, warm, still. Auf jeder Stirn ein Kreidezeichen. Die Heilerinnen arbeiten schnell und ohne Hast, wie Uhrwerke. Niemand weint hier. Es ist der ordentlichste Ort, den du je gesehen hast, und der traurigste.</p>
        ${Q('Heilerin', 'Eure Kranken können hierbleiben. Wir behandeln jeden. Wir entscheiden nur nicht, wer danach in die Kuppel darf.')}`,
      choices: ch };
  },

  spiegelsee_eisloch: () => { G.visited.eisloch = true;
    return { bg: 'spiegelsee', portrait: G.flags.andvari ? 'andvari' : 'kaelen', kicker: 'SPIEGEL-SEE · EISLÖCHER', title: 'Was unter dem Eis liegt',
      html: `<p>Durch die Eislöcher ziehen die Nornen Tiefenfische hoch, blass und blind. Wenn du hinunterschaust, siehst du in der Tiefe Lichter. Nicht Fische. Fenster. Die oberen Stockwerke einer Stadt, die einmal unter dem See lag und jetzt in ihm.</p>
        ${G.flags.andvari ? Q('Andvari', 'Das ist das Gildenhaus der Glasbläser. Da habe ich geheiratet.') : G.flags.seen_kraterspalt ? '<p>Du weißt jetzt, was das ist. Du warst dort.</p>' : '<p>Eine Fischerin bemerkt deinen Blick. „Nicht hinsehen“, sagt sie. „Da unten ist nichts mehr.“</p>'}`,
      choices: [back(null, 'spiegelsee_hub')] }; },

  spiegelsee_runa: () => {
    G.visited.runa = true;
    const ch = [];
    if (G.knowledge.kaeltesucht_heilstube) ch.push({ text: 'Jons Beobachtungen teilen', meta: 'Kreuz-Wissen: Heilstube', done: G.flags.runa_trust, action: () => {
      G.flags.runa_trust = true; addChronik('Spiegel-See: Runa vertraut Kari ihren Verdacht über den biologischen Blindfleck an.');
      setNote('runa', 'Runa atmet scharf ein. „Der Keim braucht ein <em>lebendes</em> Gefäß – kein totes Brising. In der Kuppel verglüht er in wenigen Jahren!“ Sie senkt die Stimme. „Der Klingen-Automat hat ein loses Ventil. Ich kann es lockern.“ ' + EFF('Der Klingen-Automat startet geschwächt')); } });
    if (G.knowledge.grosser_daempfer) ch.push(ask('Odds Protokolle ansprechen', 'q_r2', 0, () => setNote('runa', 'Runa blickt über die Schulter. „Odd lebt noch? Dann weißt du, dass Verdandi eher tausend Fremde opfert, als einen Rechenfehler zuzugeben.“')));
    if (G.knowledge.quote_eins_von_vier) ch.push(ask('„Eins von vier. Bist du ausgewählt?“', 'q_r4', 0, () => { G.flags.runa_trust = true; setNote('runa', 'Runa sieht weg. „Ja. Meine Mutter nicht. Meine Schwester nicht.“ Sie dreht das Astrolabium in den Händen. „Ich habe nachgerechnet, immer wieder. Es geht nicht auf. Auch mit deinem Keim nicht. Verdandi weiß das.“ ' + EFF('Runa vertraut dir')); }));
    if (G.flags.kuppel) ch.push(ask('Nach der Außen-Kuppel fragen', 'q_r3', 0, () => {
      if (G.flags.kuppel === 'verschont') { G.flags.runa_trust = true; setNote('runa', '„Ihr habt die Fässer liegen lassen? Für Familien, die nie kommen?“ Zum ersten Mal sieht sie dich an wie einen Menschen, nicht wie eine Zahl. ' + EFF('Runa vertraut dir')); }
      else setNote('runa', '„Die Wächter haben gemeldet, dass jemand die letzte Außen-Kuppel geleert hat.“ Sie sagt nichts weiter.'); }));
    ch.push(back(null, 'spiegelsee_hub'));
    return { bg: 'spiegelsee', portrait: 'runa', kicker: 'SPIEGEL-SEE · PILZKELLER', title: 'Runa, die Zweiflerin',
      html: `<p>Runa hält ein kleines Brising-Astrolabium in klammen Fingern. Als sie den warmen Urd-Funken spürt, weiten sich ihre Augen – nicht vor Gier, sondern vor Unruhe.</p>
        ${Q('Runa', 'Verdandi will deinen Keim in den Webstuhl der Herz-Kuppel spannen. Ein Ofen für exakt fünfhundert gesunde Seelen … aber meine Messungen stimmen nicht mit ihren überein.')}`,
      choices: ch };
  },

  spiegelsee_verdandi: () => {
    const d = defectors();
    const ch = [];
    if (G.knowledge.gesetz_der_brache && !G.flags.astrid_rede) ch.push({ text: 'Astrid zu den Vanen sprechen lassen', meta: 'Kreuz-Wissen: Gesetz der Brache · 10 Überläufer weniger', action: () => { G.flags.astrid_rede = true; renderScene(); } });
    ch.push({ text: 'Durch den Schildwall ausbrechen', meta: 'Akt-I-Bosskampf', red: true, action: () => {
      G.flags.gunnar_weg = true;
      if (!G.flags.defection) { G.flags.defection = Math.min(defectors(), Math.max(0, G.survivors - 10)); loseSurvivors(G.flags.defection, 'Erschöpfte Vanen laufen zu den Nornen über'); }
      startFight({ title: 'Ausbruch am Spiegel-See', enemies: ['schildwaechter', 'klingenautomat'], isBoss: true, rewards: 'none',
        hpEach: G.flags.runa_trust ? [1, 0.5] : null, onWin: () => go('zs_ylva5') }); } });
    ch.push(back('Noch nicht', 'spiegelsee_hub'));
    return { bg: 'spiegelsee', portrait: 'verdandi', kicker: 'FINALE AKT I', title: 'Die Zeit-Lüge',
      html: `<p><strong>Verdandi</strong> steht vor dem Brising-Webstuhl der Herz-Kuppel. Ohne Augenlicht wendet sie ihr Gesicht exakt dem Puls deiner Brust zu.</p>
        ${Q('Verdandi', 'Skjoldviks Rat hat euch belogen. Ein neuer Weltenbaum braucht achtzig bis hundert Jahre, um diese Eiswüste zu erwärmen. Niemand aus deiner Karawane erlebt diesen Frühling. Gib mir den Keim – hier rettet er fünfhundert Menschen.')}
        ${G.flags.andvari ? '<p>Dann hält sie inne. Ihr Kopf wendet sich, sehr langsam, zu dem kleinen Mann hinter dir. „Andvari“, sagt sie. Zum ersten Mal klingt ihre Stimme nicht wie ein Uhrwerk. Andvari antwortet nicht.</p>' : ''}
        ${G.flags.astrid_rede ? '<p>Astrid tritt vor die Vanen. „Ich habe vierzig Jahre geschwiegen, damit andere erfrieren. Ich werde nicht noch einmal schweigen.“ Einige, die schon gehen wollten, bleiben stehen.</p>' : ''}
        <p>Ein Raunen geht durch deine Reihen. Vorne steht Gunnar, und er spricht schon mit einer Norne am Schildwall, leise, mit freundlichen Händen. Bei Moral ${G.morale} werden <strong>${Math.min(d, Math.max(0, G.survivors - 10))} Vanen</strong> mit ihm zu den Nornen überlaufen.</p>
        ${G.flags.gunnar_saecke === 'schuldet' ? Q('Gunnar', 'Ich vergesse nicht, was ich dir schulde, Junge. Darum sage ich es dir ins Gesicht: Ich gehe. Hier ist es warm.') : Q('Gunnar', 'Ich denke an die Familien. Irgendjemand muss das ja.')}`,
      choices: ch };
  },

  akt1_ende: () => {
    const hooks = [];
    if (G.flags.soren === 'gestaendnis') hooks.push('Soren hat gestanden – und ist frei. Die Küste wird davon erfahren.');
    else if (G.flags.soren === 'angeklagt') hooks.push('Soren liegt in Hrafnvik in Ketten.');
    else hooks.push('Soren handelt weiter in Hrafnvik. Niemand hat ihn zur Rede gestellt.');
    hooks.push(G.flags.saved_bror ? 'Bror geht mit euch nach Osten.' : 'Unter der Kluft-Brücke liegt ein junger Jotunn, den niemand ausgegraben hat.');
    if (G.flags.ylva === 'verschont') hooks.push('Irgendwo vor euch reitet eine Bannerträgerin, die nicht geschossen hat.');
    if (G.flags.andvari) hooks.push('Andvari, der letzte Zwerg, geht mit euch. Abends schreibt er in ein Buch aus Kupferblech.');
    else if (G.flags.seen_kraterspalt) hooks.push('Unter dem Kraterrand sitzt ein alter Zwerg auf einem Floß und angelt. Er wird lange auf den nächsten Besuch warten.');
    if (G.flags.zurueckgelassen) hooks.push(`${G.flags.zurueckgelassen} Kranke blieben am Nebel-Kamm zurück. Ylva wird davon hören.`);
    if (G.flags.nifl_kind) hooks.push('Ein Mädchen aus Niflheim trägt jetzt den Mantel eines Vanen-Kindes.');
    hooks.push(G.flags.runa_trust ? 'Im Schnee hinter euch folgt eine einzelne Gestalt mit Brising-Astrolabium: Runa.' : 'Runa bleibt hinter dem Panzerglas zurück. Noch.');
    if (G.flags.took_loki) hooks.push('Loki führt ein Schuldbuch. Dein Name steht darin.');
    hooks.push('Gunnar ging mit den Überläufern in die Herz-Kuppel. Er hat sich nicht umgedreht.');
    if (G.flags.apfel) hooks.push('In Gunnars Tasche: der letzte Apfel aus Skjoldvik. Er hat ihn immer noch nicht gegessen.');
    if (G.flags.gerste) hooks.push('In Karis Beutel: zwei Hände voll Gerste aus der Mulde. Niemand weiß, ob sie noch keimt.');
    if (G.flags.ylva_kind) hooks.push('Vor Ylvas Sattel reitet ein Vanen-Mädchen, das sie gegen Hrimnirs Befehl mitgenommen hat.');
    if (G.flags.ylva_loki) hooks.push('Auch Ylva steht jetzt in Lokis Schuldbuch.');
    if (!G.flags.totenliste1) setTimeout(() => { if (G.scene === 'akt1_ende' && !G.flags.totenliste1) openTotenliste(); }, 700);
    return { bg: 'spiegelsee', portrait: 'runa', kicker: `ENDE AKT I · TAG ${G.day} · ${G.km} KM`, title: 'Der Weg ins Niemandsland',
      html: `<p>Der Schildwall bricht. Verdandi weicht ohne Panik hinter das Panzerglas der Herz-Kuppel zurück; schwere Riegel schnappen ein. Eure Karawane jagt über den Kraterrand ostwärts, hinaus nach Vigrid, ins Niemandsland.</p>
        <div class="summary"><div><b>${G.survivors}</b>Überlebende</div><div><b>${G.flags.defection || 0}</b>Überläufer</div><div><b>${G.sick}</b>Kranke</div><div><b>${G.morale}</b>Moral</div><div><b>${G.deck.length}</b>Karten im Deck</div><div><b>${G.relics.length}</b>Relikte</div></div>
        <p>${hooks.join('<br>')}</p>
        <p class="zs-intro">Am Kraterrand steckt ein Pfeil im Schnee, mit rotem Tuch. Darum gewickelt ist eine Karte des Weges nach Osten. Um einen Ort ist ein Kreis gezogen: den Wurzelschrein. Die Schrift ist Hrimnirs. Jemand hat ihm verraten, wohin ihr wollt.</p>
        `,
      choices: [{ text: 'Weiter: Akt II', meta: 'Der Bruch des Fadens', red: true, action: () => go('a2_titel') }, { text: 'Die Toten nennen', action: () => openTotenliste() }, { text: 'Weltkarte ansehen', action: () => openMap() }, { text: 'Neues Spiel', action: () => showTitle() }] };
  },

  verblassen: () => ({ bg: 'raid', portrait: 'keim', kicker: 'ENDE', title: 'Das Verblassen',
    html: `<p>Die letzten Schlitten bleiben im Schnee stehen. Der Funke in deiner Brust brennt weiter – aber es ist niemand mehr da, den er wärmen könnte.</p>`,
    choices: [{ text: 'Neues Spiel', red: true, action: () => showTitle() }] }),

  ankunft: () => ({ bg: 'marsch', portrait: 'kaelen', kicker: `ANKUNFT · TAG ${G.day}`, title: `Ankunft: ${placeName(LEGS[G.arrival.i].to)}`,
    html: `<p>${G.arrival.lines.join('<br>')}</p>${G.ratGrollText || ratGrollZeile()}`,
    choices: [{ text: 'Weiter', red: true, action: () => { const to = LEGS[G.arrival.i].to; G.arrival = null; G.ratGroll = null; G.ratGrollText = null; G.daylight = null; go(STATION_SCENE[to]); } }] }),

  // ==================== NACHTLAGER (Story-Ereignis jeder Etappe) ====================
  marsch3: () => legScene(2, { title: 'Brors Frage', portrait: G.flags.saved_bror ? 'bror' : 'kaelen',
    html: G.flags.saved_bror ? `<p>Am Feuer stellt Bror die Frage, die alle meiden. „Wenn der Baum hundert Jahre braucht, für wen tragt ihr ihn dann?“ Niemand antwortet. Dann sagt ein kleines Mädchen: „Für meine Enkel.“ Bror nickt sehr langsam.</p>`
      : `<p>Die Mühlen von Vindheimr sind schon am Horizont. Ein Kind fragt dich, ob der neue Baum auch Äpfel trägt. Du weißt es nicht.</p>`,
    choices: [
      { text: 'Eine Geschichte von Skjoldvik erzählen', meta: 'Moral +4', action: () => { changeMorale(4); legDone(); } },
      { text: 'Früh schlafen gehen', meta: '+6 LP', action: () => { G.hp = Math.min(maxHpEff(), G.hp + 6); legDone(); } }
    ] }),

  marsch4: () => {
    const n = Math.max(G.sick, 4), wer = G.sick >= 4 ? `${n} Kranke; die Kälte-Sucht hat ihnen schon die Namen genommen` : `${n} Alte, die nicht mehr laufen können – Jon unter ihnen`;
    return legScene(3, { title: 'Die hinteren Schlitten', portrait: 'halfdan',
      html: `<p>Auf den Serpentinen bleiben die hinteren Schlitten zurück. Dort liegen <strong>${wer}</strong>. Wer sie trägt, braucht Kraft und Essen.</p>${Q('Gunnar', 'Es ist hart, aber es ist Vernunft. Wenn wir alle tragen, kommen wir alle nicht an. Ich sage nur, was jeder hier weiß.')}${Q('Astrid', 'In Niflheim nennen sie das die Kälte-Waage. Ich hätte nie gedacht, dass wir einen Gunnar brauchen, um sie zu erfinden.')}`,
      choices: [
        { text: 'Die hinteren Schlitten zurücklassen', meta: `−${n} Überlebende · Moral −15 · Vorräte geschont · Fluch „Die hinteren Schlitten“`, echo: true, action: () => {
          G.flags.zurueckgelassen = n; loseSurvivors(n, 'Die hinteren Schlitten bleiben am Nebel-Kamm zurück'); G.sick = 0; changeMorale(-15); addBallast('hintere_wagen', 'Nebel-Kamm'); // [Story] Autoren prüfen: Fundort in der Chronik
          G.leg.banterAt = 1; G.leg.banterHTML = `<div class="banter"><div class="kicker">AM FEUER</div><p><b>Gunnar:</b> Ich hätte es nicht übers Herz gebracht. Du bist stärker als ich, Kari.</p><p>Nils schreibt die Namen der Zurückgelassenen auf seine Rinde. Bei Gunnars Satz hört er kurz auf.</p></div>`; legDone(); } },
        { text: 'Sie mittragen', meta: 'Vorräte −3 · Moral +5 · die Kranken bleiben', action: () => { G.supplies = Math.max(0, G.supplies - 3); changeMorale(5); G.flags.zurueckgelassen = 0; legDone(); } }
      ] });
  },

  marsch5: () => legScene(4, { title: 'Die letzte Geister-Kuppel', portrait: 'kaelen',
    html: `<p>Eine Außen-Kuppel ist noch nicht geplündert. Hinter dem gesprungenen Glas: Fässer mit Pilzmehl, ordentlich beschriftet für Familien, die nicht mehr kommen.</p>`,
    choices: [
      { text: 'Plündern', meta: '+5 Tage Vorräte · die Nornen werden davon hören', echo: true, action: () => { G.supplies += 5; G.flags.kuppel = 'gepluendert'; legDone(); } },
      { text: 'Liegen lassen', meta: 'Moral −3 · Runa wird davon hören', echo: true, action: () => { G.flags.kuppel = 'verschont'; changeMorale(-3); legDone(); } }
    ] })
});

// Zwergenkarten nach der Esse: eine von drei wählen
function pickZwerge(done) {
  window._zw = id => { closeOverlay('ov-zw'); gainCard(id, false, { where: 'Nidavellir', chronik: `Nidavellir: Kari nimmt ${CARDS[id].name} aus Brokkrs Esse.` }); saveGame(); done(); }; // [Story] Autoren prüfen: Fundort in der Chronik
  overlay('ov-zw', 'Aus Brokkrs Esse', `<p>In der Esse liegen drei Werkstücke, halb fertig, vierzig Jahre alt. Der Keim macht sie warm.</p>
    <div class="cardgrid">${['ambossschlag', 'schleusenbruch', 'esseglut'].map(id => `<button class="pick" onclick="window._zw('${id}')">${cardHTML({ id, up: false }, 'md')}</button>`).join('')}</div>`, [], true);
}

const STATION_SCENE = { hrafnvik: 'hrafnvik_hub', kluft: 'kluft_arrival', vindheimr: 'vindheimr_hub', nebelkamm: 'nebelkamm_arrival', spiegelsee: 'spiegelsee_hub' };

// Etappen-Szene: das Story-Ereignis der Nacht, dann das Nachtlager, dann die Ankunft
function legScene(i, ev) {
  const leg = LEGS[i];
  const days = leg.days + ((G.leg && G.leg.extra) || 0);
  const head = { bg: 'lager', kicker: `NACHTLAGER · ${placeName(leg.from).toUpperCase()} → ${placeName(leg.to).toUpperCase()} · ${days} TAGE` };
  if (G.leg && G.leg.step === 'night') {
    if (G.leg.banterAt === undefined) G.leg.banterHTML = nextBanter(), G.leg.banterAt = 1;
    return Object.assign(head, { portrait: 'keim', title: 'Die Wärmeblase',
      html: `${G.leg.banterHTML || ''}<p>Die Nächte auf dem Marsch sind lang. Die Wärmeblase des Keims reicht nur fünfzehn, zwanzig Schritt – nicht für ${G.survivors} Menschen.</p>
        <p>Vorräte: <strong>${G.supplies} Tage</strong> für ${days} Tage Marsch. Kranke: <strong>${G.sick}</strong>. Auszehrung: <strong>−${G.auszehrung} Max-LP</strong>.</p>`,
      choices: [
        { text: 'Die Wärmeblase weiten', meta: `Alle schlafen warm · Kari −${half(3)} Max-LP bis zur nächsten Rast`, action: () => nightDone(true) },
        { text: 'Die Blase eng halten', meta: `Kari schont sich · ${half(5)} neue Kranke in den hinteren Schlitten`, action: () => nightDone(false) }
      ] });
  }
  return Object.assign(head, { portrait: ev.portrait, title: ev.title, html: ev.html,
    choices: ev.choices.length ? ev.choices : [{ text: 'Lager aufschlagen', red: true, action: () => legDone() }] });
}
function legDone() { G.leg.step = 'night'; renderScene(); }
function nightDone(weit) {
  applyNight(weit);
  const i = G.leg.i; const lines = finishLeg(i, G.leg.extra || 0);
  G.leg = null;
  if (G.survivors <= 0) return go('verblassen');
  G.arrival = { i, lines: [weit ? 'Die Wärmeblase war weit: alle schliefen warm.' : 'Die Blase blieb eng: am Rand froren die Menschen.'].concat(lines) };
  go('ankunft');
}

// Totenliste am Akt-Ende: Stille, Namen, ein Bild (wie die Rast nach einer Schlacht in Banner Saga)
function totenNamen(akt) {
  const verhungert = (G.hungertote || []).filter(t => t.akt === akt).map(t => ({ name: t.name, was: t.was }));
  if (akt === 2) {
    const n = (G.a2tote || []).filter(t => t.name !== 'Kari');
    n.push(...verhungert);
    const verloren = (G.chronik || []).filter(e => e.includes('class="vergessen"')).length;
    if (verloren) n.push({ name: `${verloren} Namen`, was: 'Im Nebel der Moore verloren. Ihre Zeilen in der Chronik sind ausgekratzt.' });
    if (G.a2 && G.a2.schreinStart && G.a2.schreinStart > G.survivors) n.push({ name: `${G.a2.schreinStart - G.survivors} an den Schlitten`, was: 'Am Wurzelschrein, als Hrimnirs Männer über die Schlitten herfielen.' });
    n.push({ name: 'Kari', was: 'Träger des Urd-Keims. Er gab den Funken weiter, für einen Jungen, der ein Wort vergessen hatte.' });
    return n;
  }
  const n = [{ name: 'Torvald', was: 'Speerträger von Skjoldvik. Fiel am Tor, am ersten Tag.' }];
  if (G.flags.ragna_tot) n.push({ name: 'Dagny', was: 'Fiel an der Kluft-Brücke. Grauhuf zieht weiter.' });
  if (G.flags.zurueckgelassen) n.push({ name: `${G.flags.zurueckgelassen} Kranke`, was: 'Am Nebel-Kamm zurückgelassen. Niemand weiß, wie lange sie durchhielten.' });
  n.push(...verhungert);
  return n;
}
function openTotenliste(akt) {
  akt = akt === 2 ? 2 : 1;
  G.flags['totenliste' + akt] = true; saveGame();
  const namen = totenNamen(akt), ohne = akt === 1 ? Math.max(0, ((G.log && G.log.dead) || 0) - (G.hungertote || []).length) : 0, d = document.createElement('div');
  d.className = 'totenliste' + (akt === 2 ? ' akt2' : ''); d.id = 'totenliste';
  d.innerHTML = `<img class="bg-img" src="assets/szenen/${akt === 2 ? 'key_wurzelschrein' : 'sp_ende'}.jpg" alt="" onerror="this.src='assets/szenen/sp_ende.jpg';this.onerror=null"><div class="tl-shade"></div>
    <div class="tl-body"><div class="tl-k">Akt ${akt === 2 ? 'II' : 'I'} · Die Toten</div>
      ${namen.map((t, i) => `<div class="tl-name${t.name === 'Kari' ? ' tl-held' : ''}" style="animation-delay:${0.8 + i * 1.1}s">${t.name}<span>${t.was}</span></div>`).join('')}
      ${ohne ? `<div class="tl-rest" style="animation-delay:${0.8 + namen.length * 1.1}s">und ${ohne} weitere, deren Namen nur ihre Familien tragen.</div>` : ''}
      <div class="tl-tap" style="animation-delay:${1.6 + namen.length * 1.1}s">Tippen zum Weitergehen</div></div>`;
  d.onclick = () => { d.classList.add('out'); setTimeout(() => d.remove(), 700); };
  stage().appendChild(d);
}

// Wer im Wegrat überstimmt wurde, meldet sich bei der Ankunft (Rat mit kleinen Folgen, 21.12.2026).
// Jede Figur grollt mit eigener Stimme (Martin-1, Tolkien-2); je Figur zählt G.ratGrollN mit, die Zeilen wechseln.
const RAT_GROLL = {
  Jon: ['Ich sag nichts.', 'Mein Weg war es nicht. Ich nähe trotzdem, wer sich unterwegs aufgerissen hat.'],
  Astrid: ['Gut. Dann hält eben jemand anders die Mauer, wenn es schiefgeht.', 'Vierzig Winter hat mich keiner gefragt. Jetzt fragt ihr und hört nicht zu.'],
  Bror: ['Der Berg hätte gewartet. Ich auch.', 'Riesen vergessen nichts. Wir verzeihen nur schneller, als ihr denkt.'],
  Odd: ['Wunderbar. Der Weg, auf dem nichts zu reparieren war.', 'Nächstes Mal baue ich eine Maschine, die abstimmt. Die verliert wenigstens würdevoll.'],
  Runa: ['Ich hatte es ausgerechnet. Ihr habt es ausprobiert.', 'Verdandi hat mich wenigstens überstimmt, weil sie es besser wusste.'],
  Andvari: ['Hrmpf.', 'Zwerge haben ein Wort für Leute, die nicht auf Zwerge hören. Es ist lang.'],
  Dagny: ['Grauhuf hätte den anderen Weg genommen. Grauhuf ist klüger als ihr.', 'Die Kufen sagen nichts. Ich schon.'],
  Leif: ['Torvald hätte auf mich gehört. Vielleicht.', 'Schon gut. Ich bin nur der mit dem Speerarm.'],
  Ivar: ['Kalt war es. Ich sag es nur.', 'Inga hätte auf mich gehört. Na gut, nein.'],
  Nils: ['Ich schreib auf, dass ich recht gehabt hätte.', 'Großvater sagt, man darf ruhig auf Kinder hören. Er sagt es leise.']
};
const RAT_GROLL_SONST = ['Wir sind da. Mit meinem Weg wären wir auch da. Nur anders müde.', 'Merkt euch, wer recht hatte. Ich merke es mir jedenfalls.'];
function ratGrollZeile() {
  const g = G.ratGroll; if (!g || typeof Q !== 'function') return '';
  G.ratGrollN = G.ratGrollN || {};
  const n = G.ratGrollN[g.wer] = (G.ratGrollN[g.wer] || 0) + 1;
  const satz = (RAT_GROLL[g.wer] || RAT_GROLL_SONST)[(n - 1) % 2];
  const vorher = G.morale; changeMorale(-1);
  G.ratGroll = null;   // Zeile und Moral nur einmal, auch wenn die Ankunft neu gezeichnet wird
  G.ratGrollText = Q(g.wer, satz) + (G.morale < vorher ? '<p class="hinweis">Moral −1</p>' : '');
  return G.ratGrollText;
}
