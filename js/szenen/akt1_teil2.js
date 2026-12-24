// Akt I, Teil 2: Kluft-Brücke, Windheim, Nebel-Kamm, Zwergenhall (optional), Spiegel-See, Ende
// Stationen sind Ortsbilder mit antippbaren Orten. Tageslicht: zwei Orte pro Tag, jeder weitere Tag kostet Vorräte.

Object.assign(SCENES, {
  // ==================== KLUFT-BRÜCKE ====================
  kluft_hub: () => ({
    bg: 'kluft', portrait: G.flags.saved_bror ? 'bror' : 'astrid', kicker: `KLUFT-BRÜCKE · TAG ${G.day}`, title: 'Die Kluft-Brücke — Nach dem Gefecht',
    pins: daylightPins('kluft', [
      G.flags.saved_bror ? { x: 10, y: 72, label: 'Brors Lager', figur: 'bror', action: () => go('kluft_bror') } : { x: 13, y: 74, label: 'Die Geröllhalde', action: () => go('kluft_geroell') },
      { x: 31, y: 86, label: G.flags.rest_k ? 'Seilerhütte ✓' : 'Seilerhütte · Rasten', done: G.flags.rest_k, action: () => { if (G.flags.rest_k) return toast('Ihr habt hier schon gerastet.'); openRest({ heal: 18, upgrade: false, onDone: () => { G.flags.rest_k = true; renderScene(); } }); } },
      { x: 52, y: 80, label: 'Die toten Späher', done: G.knowledge.hrimnir_befehl, action: () => go('kluft_spaeher') },
      { x: 32, y: 62, label: 'Rune am Pfeiler', done: G.knowledge.zwergen_rune, action: () => go('kluft_rune') },
      { x: 90, y: 68, label: G.flags.schlucht ? 'Eisschlucht ✓' : 'Abstieg in die Eisschlucht', done: G.flags.schlucht, action: () => go('kluft_schlucht') }
    ]),
    html: `<p>Der Wind pfeift durch die Seile. Die Späher sind tot oder geflohen. Jon verbindet, wen er noch verbinden kann.</p>${daylightLine('kluft')}`,
    choices: [{ text: 'Weiter nach Windheim', meta: aufenthaltMeta(2, 'Wegwahl auf der Karte'), red: true, action: () => departOrWarn(2, () => startRoute(2), 'rest_k') }]
  }),

  kluft_bror: () => ({ bg: 'kluft', portrait: 'bror', kicker: 'KLUFT-BRÜCKE · BRORS LAGER', title: 'Bror am Feuer',
    html: `<p class="regie">Bror sitzt am äußersten Rand, die Hände unter den Knien.</p>${Q('Bror', 'Ihr seid klein, und ihr lauft überall herum. Ich bewege mich lieber nicht. Ihr könnt aber näher kommen. Ich zähle euch.')}`,
    choices: [
      ask('„Warum knien die Jotunn an den Wurzeln?“', 'q_b1', 0, () => { addKnowledge('jotunn_warten'); setNote('bror', '„Die Welt ist aus Ymir gemacht, und wir auch. Die Alten sagen, jetzt nimmt er seinen Körper zurück, und man darf ihn nicht stören.“ Er zögert. „Ich glaube, sie haben nur Angst, sich zu bewegen. Das verstehe ich. Bei mir geht dann immer etwas kaputt.“'); }),
      ask('„Was denkt ihr über die Asen?“', 'q_b2', 0, () => setNote('bror', '„Sie haben unseren Vater erschlagen und in seinem Schädel ihren Himmel aufgehängt.“ Er sieht auf seine Hände. „Aber sie sind tot. Wen soll man hassen, wenn alle tot sind?“')),
      ask('„Und über die Zwerge?“', 'q_b3', 0, () => { addKnowledge('zwerge_maden'); setNote('bror', '„Maden.“ Er sagt es ohne Bosheit. „So nennen die Alten sie, weil sie in Ymirs Knochen gruben. Aber der Sohn unseres Ältesten hatte einen Hammer von ihnen, den schönsten, den ich kenne. Männer mit Brising vor den Augen haben ihn dafür erschlagen.“'); }),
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
      html: `<p>Bei einem der Toten steckt ein Leder, mit Ruß beschrieben.</p>
        <div class="quote"><span class="who">Hrimnir an seine Späher</span>„Den Keim lebend. Den Träger lebend, wenn es geht. Keine Brände in den Schlitten, da sind Kinder drin. Die Unteren Stollen haben noch einen Winter, vielleicht zwei.“</div>
        <p>${G.flags.ylva === 'verschont' ? 'Darunter, in anderer Hand, nachgetragen: <em>„Nicht auf den Träger schießen. – Y.“</em>' : 'Darunter ein rotes Siegel: das Banner vom Südhang.'} Astrid kennt das Zeichen. „<strong>Ylva</strong>. Hrimnirs Bannerträgerin.“</p>`,
      choices: [
        ask('Das Leder Astrid zeigen', 'q_sp1', 0, () => setNote('spaeher', 'Astrid liest lange. „Er hätte uns fragen können“, sagst du. Sie faltet das Leder sehr klein und gibt es dir zurück. „Behalt es. Irgendwann musst du ihm in die Augen sehen.“')),
        back(null, 'kluft_hub')
      ] }; },

  kluft_rune: () => { addKnowledge('zwergen_rune');
    return { bg: 'kluft', portrait: G.flags.saved_bror ? 'bror' : 'kaelen', kicker: 'KLUFT-BRÜCKE · DER PFEILER', title: 'Die Rune am Pfeiler',
      html: `<p>Im Basalt sitzt eine Rune, scharf wie gestern geschlagen, und ein Amboss in einem Kreis: Zwergenarbeit. Jemand hat später ein Wort daruntergekratzt, in der Sprache der Menschen: <em>DANKE</em>.</p>
        ${G.flags.saved_bror ? Q('Bror', 'Da steht: „Gebaut für die Großen, damit sie nicht über unsere Dächer steigen.“ Das ist fast freundlich.') : '<p>Die Rune kann keiner von euch lesen.</p>'}`,
      choices: [back(null, 'kluft_hub')] }; },

  kluft_schlucht: () => ({ bg: 'kluft', portrait: 'astrid', kicker: 'KLUFT-BRÜCKE · ABSTIEG', title: 'In die Eisschlucht',
    html: `<p>Ein Pfad aus alten Eisenkrampen führt hinab in die Schlucht. Unten, im blauen Dämmer, liegt ein gefrorenes Reifrind – Fleisch für Tage. Aber von unten kommt auch ein Heulen.</p>`,
    choices: [
      { text: 'Hinabsteigen', meta: 'Kampf · +4 Vorräte · Karte', red: true, disabled: G.flags.schlucht, action: () => startFight({ title: 'Frostwölfe in der Eisschlucht', enemies: ['frostwolf', 'frostwolf'],
        onWin: () => { G.flags.schlucht = true; G.supplies += 4; go('kluft_hub'); setNote('kluft', 'Ihr zieht das Reifrind in Stücken herauf. ' + EFF('+4 Tage Vorräte')); } }) },
      back('Lieber nicht', 'kluft_hub')
    ] }),

  // ==================== WINDHEIM ====================
  vindheimr_hub: () => ({
    bg: 'vindheimr', portrait: 'odr', kicker: `WINDHEIM · TAG ${G.day}`, title: 'Windheim — Das Ticken im Wind',
    pins: daylightPins('vindheimr', [
      { x: 90, y: 55, label: 'Mittlere Mühle · Odd', done: G.companions.includes('odr'), action: () => go('vindheimr_odr') },
      { x: 14, y: 78, label: G.flags.speicher ? 'Speicher ✓' : 'Mühlenspeicher', done: G.flags.speicher, action: () => { if (G.flags.speicher) return toast('Der Speicher ist leer.'); G.flags.speicher = true; G.supplies += 6; G.lastQ = 'Den Mühlenspeicher öffnen'; setNote('vind', 'Unter den Mahlsteinen liegt alte Gerste, in Wachstuch geschlagen. Im Balken daneben zwei Reihen Kerben: links, wie groß die Kinder waren, rechts, was die Mühle noch kostet. Links hört der Älteste auf halber Höhe auf. Rechts geht es weiter. ' + EFF('+6 Tage Vorräte')); } },
      { x: 40, y: 82, label: G.flags.rest_v ? 'Mühlenfeuer ✓' : 'Mühlenfeuer · Rasten', done: G.flags.rest_v, action: () => { if (G.flags.rest_v) return toast('Ihr habt hier schon gerastet.');
        openRest({ heal: 25, upgrade: G.companions.includes('odr'), onDone: () => { G.flags.rest_v = true; changeMorale(G.flags.saved_bror ? 10 : 6);
          G.lastQ = 'Am Mühlenfeuer'; setNote('vind', G.flags.saved_bror ? 'Bror versucht, eine Suppenschale mit zwei riesigen Fingern zu halten, ohne sie zu zerdrücken. Zum ersten Mal seit Grünfjord lachen die Kinder.' : 'Astrid verteilt den letzten heißen Gerstenbrei. Für eine Nacht weicht die Schwere aus euren Knochen.'); } }); } },
      { x: 20, y: 46, label: 'Friedhof der Müller', done: G.knowledge.quote_eins_von_vier && G.visited.friedhof, action: () => go('vindheimr_friedhof') },
      { x: 55, y: 70, label: 'Uhrwerk-Werkstatt', done: G.flags.werkstatt, action: () => go('vindheimr_werkstatt') }
    ]),
    html: `<p>Sieben eingefrorene Mühlen ragen aus dem Nebel. Aus der mittleren kommt ein feines, regelmäßiges Ticken.</p>${daylightLine('vindheimr')}`,
    choices: [{ text: 'Aufstieg zum Nebel-Kamm', meta: aufenthaltMeta(3, 'Wegwahl auf der Karte'), red: true, action: () => departOrWarn(3, () => startRoute(3), 'rest_v') }]
  }),

  vindheimr_odr: () => {
    const ch = [
      ask('„Was ist am Spiegel-See passiert?“', 'q_o1', 0, () => { addKnowledge('grosser_daempfer'); setNote('odr', '„Die Essen der Zwerge liefen heiß, und die Hitze stieg bis zu uns. Verdandi ließ die Schleusen öffnen. Dreitausend Zwerge in einer Nacht. Wir nennen es den Großen Dämpfer.“ Er wischt sich die Hände ab, obwohl sie sauber sind. „Befohlen hat es eine. Die Kurbel hat einer gedreht. Frag mich nicht, wer.“'); }),
      ask('„Wie standen die Nornen zu den Zwergen?“', 'q_o2', 0, () => { addKnowledge('kuehlvertrag'); setNote('odr', '„Der Kühlvertrag: Wasser gegen Brising, dreihundert Jahre lang. Dann hat Verdandi die Meister ertränkt und ihre Uhren behalten. Sie gehen noch. Auf die Minute.“'); }),
      ask('„Und die Asen?“', 'q_o3', 0, () => { addKnowledge('nornen_asen'); setNote('odr', '„Wir haben das Schicksal gewoben, und die Asen haben uns gesagt, wie es auszusehen hat. Dann fielen sie, und wir webten weiter. Ohne Auftraggeber.“ Seine Eule dreht den Kopf. „Verdandi glaubt, der Auftraggeber sei jetzt sie.“'); })
    ];
    if (G.knowledge.zwergen_rune) ch.push(ask('Die Rune an der Kluft beschreiben', 'q_o4', 0, () => setNote('odr', '„Der Amboss im Kreis, das sind die Schleusenmeister von Zwergenhall. Wenn einer überlebt hat, dann am Krater, wo warme Luft aus dem Fels kommt.“ Er wird still. „Ich hätte ihm etwas zu sagen. Ich weiß seit vierzig Jahren nicht, was.“')));
    ch.push({ text: G.companions.includes('odr') ? 'Odd ist in der Karawane' : 'Odd in die Karawane aufnehmen', meta: G.companions.includes('odr') ? '' : 'Gefährte · seine Karte kommt in dein Deck', echo: true,
      done: G.companions.includes('odr'), disabled: G.companions.includes('odr'), action: () => {
        G.companions.push('odr'); G.factions.push('nornen'); gainCard('gef_odr', false, { where: 'Windheim' }); // [Story] Autoren prüfen: Fundort in der Chronik
        addChronik('Windheim: Odd schließt sich mit seiner Uhrwerk-Eule an.'); setNote('odr', 'Odd schnallt seinen Werkzeugkasten auf einen Karren. <em>„Endlich wieder Arbeit an lebendigem Holz.“</em>'); } });
    ch.push(back(null, 'vindheimr_hub'));
    return { bg: 'vindheimr', portrait: 'odr', kicker: 'WINDHEIM · MITTLERE MÜHLE', title: 'Odd, der Verbannte',
      html: `<p>Zwischen Zahnrädern sitzt <strong>Odd</strong>, ein Mechaniker der Nornen, auf der Schulter eine klickende <em>Brising-Eule</em>. Verbannt, weil er Verdandis Zahlen nachgerechnet hat.</p>
        ${Q('Odd', 'Zum Spiegel-See? Dann steckt euch Wachs in die Ohren. Verdandi hat sehr saubere Zahlen. Die Eule sagt, ihr kommt nicht an. Nehmt es nicht persönlich. Das sagt sie zu jedem.')}
        <p class="regie">Die Eule dreht den Kopf zu dir und hört auf zu klicken.</p>${Q('Odd', 'Handwarm. Ich habe sie gebaut, geölt und herumgetragen, und warm wird sie bei dir. Ich bin nicht gekränkt. Ich schreibe es nur auf.')}`,
      choices: ch };
  },

  vindheimr_friedhof: () => { G.visited.friedhof = true; addKnowledge('quote_eins_von_vier');
    return { bg: 'vindheimr', portrait: 'odr', kicker: 'WINDHEIM · FRIEDHOF', title: 'Der Friedhof der Müller',
      html: `<p>Vierhundert Pfähle im Schnee, in Reihen, an jedem ein Schild mit einer Nummer, keinem Namen. Am Eingang steht: <em>„Quote der Herz-Kuppel: Eins von vier. Auswahl nach Nutzen. Den Übrigen danken wir für ihren Dienst.“</em></p>
        ${G.companions.includes('odr') ? Q('Odd', 'Ich habe die Schilder gegossen. Verdandi wollte, dass es ordentlich aussieht. Es sieht ordentlich aus.') : ''}`,
      choices: [back(null, 'vindheimr_hub')] }; },

  vindheimr_werkstatt: () => ({ bg: 'vindheimr', portrait: 'odr', kicker: 'WINDHEIM · WERKSTATT', title: 'Die Uhrwerk-Werkstatt',
    html: `<p>Auf den Werkbänken liegen halbfertige Eulen, Zahnräder, eine Hand aus Brising. An der Wand hängt eine Zeichnung: ein Baum mit Wurzeln aus Röhren. Darunter, durchgestrichen: <em>„Webstuhl-Ofen, Entwurf Verdandi“</em>.</p>`,
    choices: [
      G.companions.includes('odr')
        ? { text: 'Odd an der Werkbank arbeiten lassen', meta: 'Eine Karte verbessern', disabled: G.flags.werkstatt, action: () => pickCard('Welche Karte verbessert Odd?', c => !c.up && CARDS[c.id].up, i => { G.deck[i].up = true; kartenEreignis(G.deck[i].id, 'up', 'Odds Werkbank'); G.flags.werkstatt = true; go('vindheimr_hub'); }) } // [Story] Autoren prüfen: Fundort in der Chronik
        : { text: 'Die halbfertigen Teile mitnehmen', meta: 'Karte: Zahnrad-Mechanik', disabled: G.flags.werkstatt, action: () => { G.flags.werkstatt = true; gainCard('zahnrad', false, { where: 'Windheim, Werkstatt' }); go('vindheimr_hub'); } }, // [Story] Autoren prüfen: Fundort in der Chronik
      back(null, 'vindheimr_hub')
    ] }),

  // ==================== NEBEL-KAMM ====================
  nebelkamm_arrival: () => {
    if (G.flags.took_loki && !G.flags.loki_preis) return { bg: 'nebelkamm', portrait: 'loki', kicker: 'NEBEL-KAMM · +900 M', title: 'Loki fordert seinen Preis',
      html: `<p class="regie">Zwischen den Geister-Kuppeln sitzt der Fremde aus Rabenbucht, als hätte er gewartet.</p>${Q('Loki', 'Ich sagte doch: später. Siehst du, wie pünktlich ich bin? Die Asen haben mich mit den Därmen meines Sohnes gebunden. Seitdem bin ich billiger geworden. Aber nicht umsonst.')}`,
      choices: [
        { text: 'Mit Vorräten zahlen', meta: '−4 Tage Vorräte', action: () => { G.flags.loki_preis = 'vorraete'; G.supplies = Math.max(0, G.supplies - 4); renderScene(); } },
        { text: 'Mit dir selbst zahlen', meta: 'Ballastkarte „Lokis Fluch“ ins Deck', action: () => { G.flags.loki_preis = 'karte'; addBallast('seidr_schuld', 'Nebel-Kamm, Lokis Preis'); renderScene(); } } // [Story] Autoren prüfen: Fundort in der Chronik
      ] };
    return { bg: 'nebelkamm', portrait: 'astrid', kicker: `NEBEL-KAMM · TAG ${G.day}`, title: 'Die Geister-Kuppeln der Nornen',
      html: `<p>Hier oben ragen Gerippe aus Brising aus dem Schnee: alte Außen-Siedlungen, die die Nornen selbst ausgeschlachtet haben.</p>
        <p class="regie">Du stützt dich an eine Rippe. Unter deiner Hand wird sie warm.</p>${Q('Astrid', 'Brising. Zwergenmetall, das hält Wärme. Seit vierzig Jahren gießt es keiner mehr. Bei mir ist es kalt geblieben.')}
        <p>Hinter euch summen Linsen auf. Zwei vergessene Automaten erwachen. Auch die sind aus Brising.</p>`,
      choices: [{ text: 'Die Automaten niederkämpfen', red: true, action: () => startFight({ title: 'Wächter der Geister-Kuppeln', relikt: true, enemies: ['laeuterer', 'sonde'], onWin: () => go('nebelkamm_hub') }) }] };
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
    html: `<p>Hier oben ist die Luft so dünn, dass die Kinder beim Laufen keuchen. Im Norden, zum Greifen nah, steht die weiße Wand.</p>${daylightLine('nebelkamm')}`,
    choices: [{ text: 'Weiter zum Spiegel-See', meta: aufenthaltMeta(4, 'Wegwahl auf der Karte'), red: true, action: () => departOrWarn(4, () => startRoute(4), 'rest_n') }]
  }),

  nebelkamm_kuppel: () => { addKnowledge('geister_kuppeln');
    return { bg: 'nebelkamm', portrait: 'runa', kicker: 'NEBEL-KAMM · GEISTER-KUPPEL', title: 'Die Kuppel der Übrigen', feld: 'links',   // die Toten an den Tischen bleiben frei
      html: `<p>Unter dem gesprungenen Glas sitzen sie noch an den Tischen: Familien in Nornen-Wolle, mit Reif überzogen. Die Kuppel wurde aufgegeben, als ihre Heizrohre in die Herz-Kuppel umgeleitet wurden. Niemand hat sie geholt. An der Tür ein Zettel: <em>„Ihr wurdet nicht ausgewählt. Danke für euren Dienst.“</em></p>
        ${G.knowledge.quote_eins_von_vier ? '<p>Eins von vier. Hier sind die anderen drei.</p>' : ''}`,
      choices: [back(null, 'nebelkamm_hub')] }; },

  nebelkamm_nadeln: () => ({ bg: 'nebelkamm', portrait: 'halfdan', kicker: 'NEBEL-KAMM · MESSWERK', title: 'Die Brising-Nadeln',
    html: `<p class="regie">Hundert feine Nadeln an Fäden. Sie zittern, wenn der Nebel atmet.</p>
      ${Q(G.flags.ylva === 'verschont' ? 'Jon' : 'Astrid', 'Die zeigen, wo die Kälte zuerst zugreift. Dann legen wir die Kranken woanders hin. So einfach wäre das gewesen.')}`,
    choices: [
      { text: 'Die Kranken neu verteilen', meta: 'Kranke −5 · Moral +2', disabled: G.flags.nadeln, action: () => { G.flags.nadeln = true; G.sick = Math.max(0, G.sick - 5); changeMorale(2); go('nebelkamm_hub'); setNote('nebel', 'Nach den Nadeln legt ihr die Kranken in die warme Mitte. Zum ersten Mal seit Tagen erkrankt in der Nacht niemand neu. ' + EFF('Kranke −5')); } },
      back(null, 'nebelkamm_hub')
    ] }),

  nebelkamm_feuer: () => { addKnowledge('hrimnir_spur'); addKnowledge('hrimnir_3');
    return { bg: 'nebelkamm', portrait: 'ylva', kicker: 'NEBEL-KAMM · FEUERSTELLE', title: 'Hrimnirs Spur', feld: 'links',   // Feuer, Pfoten und Tuch bleiben frei
      html: `<p>Eine Feuerstelle, kaum zwei Tage alt. Hrimnirs Trupp ist <em>vorausgegangen</em>, zum Spiegel-See. In der Asche liegt ein Leder mit Namen und Gewichten: die Kälte-Waage. Ein Mädchenname ist mit fester Hand durchgestrichen. Daneben steht klein: <em>meine</em>.</p>
        ${G.flags.ylva === 'verschont' ? '<p>An einem Stab im Schnee flattert ein Streifen rotes Tuch. Darunter, in den Schnee geritzt: <em>„Am See zählen sie euch. Lasst euch nicht zählen. – Y.“</em></p>' : '<p>Im Schnee liegt ein zerbrochener Armbrustbolzen, rot bemalt. Ylvas Farbe.</p>'}`,
      choices: [back(null, 'nebelkamm_hub')] }; },

  nebelkamm_rand: () => ({ bg: 'nebelkamm', portrait: 'keim', kicker: 'NEBEL-KAMM · NEBELRAND', title: 'Die weiße Wand',
    html: `<p>Zehn Schritte vor dir beginnt der Weiße Webnebel. Er ist nicht kalt, nicht wirklich. Er ist <em>leer</em>. Wer lange hineinsieht, hört Namen – geflüstert, wie bei einer Totenwache. Der Keim in deiner Brust schlägt schneller.</p>`,
    choices: [
      { text: 'Die Hand hineinhalten', meta: 'Eine starke Karte wählen · −3 LP', disabled: G.flags.nebelrand, action: () => { G.flags.nebelrand = true; zehrt(3, 3); openReward(true, () => { go('nebelkamm_hub'); setNote('nebel', 'Als du die Hand zurückziehst, sind die Fingerspitzen weiß. Aber in deinem Kopf ist ein neues Muster, klar wie Eis.'); }); } },
      { text: 'Den Namen lauschen', meta: 'Moral −2 · Wissen', disabled: G.flags.nebelrand, action: () => { G.flags.nebelrand = true; changeMorale(-2); addKnowledge('webnebel_namen'); go('nebelkamm_hub'); setNote('nebel', 'Unter den Namen ist einer, den du kennst. <em>Torvald.</em> Dann ein zweiter: der deiner Mutter. Der Nebel vergisst niemanden. Er nimmt sie nur mit.'); } },
      back(null, 'nebelkamm_hub')
    ] }),

  // ==================== ZWERGENHALL (OPTIONAL) ====================
  nida_hub: () => ({
    bg: 'nida', portrait: G.flags.andvari ? 'andvari' : 'keim', kicker: 'ZWERGENHALL · DIE TORHALLE', title: 'Zwergenhall — Die ertrunkene Stadt',
    pins: [
      { x: 12, y: 45, label: 'Halle der tausend Säulen', done: G.visited.nida_halle, action: () => go('nida_halle') },
      { x: 55, y: 34, label: 'Runenarchiv · Dvalinsheim', done: G.knowledge.asen_auftrag, action: () => go('nida_archiv') },
      { x: 92, y: 58, label: G.flags.esse ? 'Brokkrs Esse ✓' : 'Brokkrs Esse', done: G.flags.esse, action: () => go('nida_esse') },
      { x: 72, y: 45, label: 'Das Schleusentor', done: G.flags.andvari, new: !G.visited.andvari, action: () => go('nida_andvari') }
    ],
    html: `<p>Säulen, dick wie Türme, darunter schwarzes Wasser. Viertausend Zwerge lebten auf dieser Ebene. Unter dir liegen zwölf weitere.</p>`,
    choices: [{ text: 'Zurück an die Oberfläche', meta: 'Weiter auf dem Weg zum Spiegel-See', red: true, action: () => { G.note = {}; nodeDone(); } }]
  }),

  nida_halle: () => { G.visited.nida_halle = true; addKnowledge('nida_groesse');
    return { bg: 'nida', portrait: 'keim', kicker: 'ZWERGENHALL · TORHALLE', title: 'Die Halle der tausend Säulen',
      html: `<p>Jede Säule ist ein Haus, zwanzig Stockwerke hoch: Bäckerei, Schule, Gildenhaus der Glasbläser. Über einer Brücke hängt ein Kinderschuh. Jons Großvater hat nicht übertrieben.</p>
        ${G.flags.saved_bror ? Q('Bror', 'Sie haben in Ymirs Knochen gewohnt, und sie haben es schön gemacht. Ich wusste nicht, dass Maden das können. Die Alten auch nicht.') : ''}`,
      choices: [back(null, 'nida_hub')] }; },

  nida_archiv: () => { addKnowledge('asen_auftrag'); addKnowledge('kuehlvertrag');
    return { bg: 'nida', portrait: 'odr', kicker: 'ZWERGENHALL · DVALINSHEIM', title: 'Das Runenarchiv',
      html: `<p>Tausend Kupfertafeln. Zwei liegen noch auf dem Pult. Die erste ist der <strong>Kühlvertrag</strong>: Wasser gegen Brising, gesiegelt von Verdandi und dem Schleusenmeister der dritten Ebene.</p>
        <p>Die zweite trägt das goldene Siegel der Asen: <strong>„Auftrag für den Endkampf gegen Surtr und die Riesen: zehntausend Klingen, dazu ein Heer aus Brising. Lieferung vor dem Fimbulwinter. Ausfall wird als Verrat gewertet.“</strong></p>
        ${G.companions.includes('odr') ? Q('Odd', 'Darum liefen die Essen heiß. Sie haben getan, was Asgard verlangte. Wir auch. Dann haben wir uns gegenseitig umgebracht, damit die Rechnung aufgeht.') : ''}`,
      choices: [back(null, 'nida_hub')] }; },

  nida_esse: () => ({ bg: 'nida', portrait: 'kaelen', kicker: 'ZWERGENHALL · BROKKRS ESSE', title: 'Brokkrs Esse',
    html: `<p>Die große Esse ist kalt, aber in ihrem Schlund glimmt noch etwas – eine Glut, die seit vierzig Jahren brennt. Vor ihr stehen zwei Gestalten aus Brising, mit Algen überzogen: ein Schleusenwächter und ein Schmiedeautomat. Sie bewachen die Esse immer noch. Niemand hat ihnen gesagt, dass alle tot sind.</p>`,
    choices: [
      { text: 'Die Wächter bezwingen', meta: 'Kampf · Zwergenkarten werden verfügbar', red: true, disabled: G.flags.esse, action: () => startFight({ title: 'Brokkrs Esse', enemies: ['schleusenwaechter', 'schmiedeautomat'], rewards: 'none',
        onWin: () => { G.flags.esse = true; if (!G.factions.includes('zwerge')) G.factions.push('zwerge'); addChronik('Zwergenhall: Die Wächter von Brokkrs Esse sind gefallen.');
          pickZwerge(() => { go('nida_hub'); setNote('nida', 'Die Glut in der Esse flackert auf, als der Keim in ihre Nähe kommt. Als würde sie dich erkennen.'); }); } }) },
      back(null, 'nida_hub')
    ] }),

  nida_andvari: () => {
    G.visited.andvari = true;
    const asked = ['q_an1', 'q_an2', 'q_an3', 'q_an4', 'q_an5'].filter(k => G.visited[k]).length;
    const ch = [
      ask('„Wer bist du?“', 'q_an1', 0, () => setNote('andvari', '„Schleusenmeister der dritten Ebene. Der einzige, der es noch ist, weil der einzige, der noch ist.“ Er sieht auf seine Angel. „Einen Namen hatte ich auch. Aber dazu braucht es zwei, einen, der ihn hat, und einen, der ihn ruft.“')),
      ask('„Was geschah beim Großen Dämpfer?“', 'q_an2', 0, () => { addKnowledge('andvari_schuld'); setNote('andvari', '„Verdandi schickte eine Warnung: Kühlt die Essen, oder wir öffnen die Schleusen. Ich habe sie gelesen. Meinem König habe ich sie nicht gezeigt. Ich dachte, sie blufft.“ Lange Stille. „Dreitausend. Ich kannte jeden zweiten Namen.“'); }),
      ask('„Wie standet ihr zu den Asen?“', 'q_an3', 0, () => setNote('andvari', '„Die besten Kunden und die schlimmsten. Sie zahlten in Gold und nahmen unsere Söhne als Geiseln, damit wir pünktlich liefern. Man widerspricht Asen nicht. Man liefert.“')),
      ask('„Und zu den Nornen?“', 'q_an4', 0, () => setNote('andvari', '„Wir verkauften ihnen Uhren, damit sie pünktlich verachten konnten.“ Er wird leiser. „Verdandi hat einmal über einen meiner Witze gelacht. Ein einziges Mal.“')),
      ask('„Und zu den Riesen?“', 'q_an5', 0, () => setNote('andvari', '„Sie sagen, wir hätten in Ymirs Leiche gegraben. Stimmt. Wo sonst? Gedankt haben sie nie. Einmal hat es einer in den Stein gekratzt, an der Kluft. Ich bin hingelaufen, um es zu sehen.“' + (G.knowledge.zwergen_rune ? ' <em>Du hast die Rune gesehen. Das Wort darunter auch.</em>' : '')))
    ];
    if (!G.flags.andvari) ch.push({ text: '„Komm mit uns. Erzähl es denen, die noch leben.“', meta: asked >= 3 ? 'Er kommt mit' : `Er vertraut dir noch nicht (${asked}/3 Gespräche)`, red: asked >= 3, echo: true, disabled: asked < 3,
      action: () => { G.flags.andvari = true; G.companionsLore = (G.companionsLore || []).concat('andvari');
        addChronik('Zwergenhall: Der letzte Zwerg schließt sich der Karawane an. Er will berichten.');
        setNote('andvari', 'Er schultert einen Hammer, der größer ist als er. „Ich komme mit. Einer muss aufschreiben, wie es wirklich war. Auch das mit mir.“ Er sieht auf seine Hand. „Einen Ring hatte ich, der hat Gold vermehrt. Man hat ihn mir gestohlen, und seitdem tut mir jeder leid, der ihn trägt.“ ' + EFF('Der Schleusenmeister reist mit')); } });
    ch.push(back(null, 'nida_hub'));
    return { bg: 'nida', portrait: 'andvari', kicker: 'ZWERGENHALL · DAS SCHLEUSENTOR', title: 'Der letzte Schleusenmeister',
      html: `<p>Vor dem Schleusentor sitzt ein Zwerg auf einem Floß aus Türen und angelt. Unter ihm treiben Lichter: Leuchtfische. Er hat sie gezüchtet, damit es nicht so dunkel ist.</p>
        ${Q('Schleusenmeister', 'Besuch. Nach vierzig Jahren. Und er trägt ein Feuer in der Brust.' + (G.flags.saved_bror ? ' Und einen Riesen. Na, das wird ja gemütlich.' : ''))}`,
      choices: ch };
  },

  // ==================== SPIEGEL-SEE ====================
  spiegelsee_hub: () => ({
    bg: 'spiegelsee', portrait: 'runa', kicker: `SPIEGEL-SEE · TAG ${G.day}`, title: 'Der Spiegel-See — Das eisige Becken der Nornen',
    pins: [
      { x: 12, y: 80, label: 'Pilzkeller · Runa', done: G.visited.runa, action: () => go('spiegelsee_runa') },
      { x: 32, y: 73, label: 'Nornen-Heilstube', done: G.visited.triage, action: () => go('spiegelsee_heilstube') },
      { x: 61, y: 45, label: 'Herz-Kuppel · Verdandi', new: true, action: () => go('spiegelsee_verdandi') }
    ],
    html: `<p>Zweitausend Nornen leben auf dem See, für fünfhundert ist Platz unter dem Glas. Eure Leute planen schon den Frühling: Der Späher mit den blauen Fingern will barfuß laufen, ein kleines Mädchen will Äpfel.</p>`,
    choices: []
  }),

  spiegelsee_heilstube: () => { G.visited.triage = true;
    const ch = [];
    if (G.sick > 0 && !G.flags.triage) ch.push({ text: `Die ${G.sick} Kranken den Nornen übergeben`, meta: `−${G.sick} Menschen (sie bleiben hier) · Moral −4`, echo: true, action: () => {
      G.flags.triage = G.sick; loseSurvivors(G.sick, 'Die Kranken bleiben in der Heilstube der Nornen'); G.sick = 0; changeMorale(-4);
      setNote('triage', 'Eine Heilerin zeichnet mit Kreide Zeichen auf ihre Stirnen: ein Kreis, ein Strich, ein Kreuz. Du fragst nicht, was die Zeichen bedeuten. Sie sagt es dir trotzdem. „Kreis: wird gesund. Strich: vielleicht. Kreuz: wir sind freundlich zu ihnen.“'); } });
    ch.push(back(null, 'spiegelsee_hub'));
    return { bg: 'spiegelsee', portrait: 'runa', kicker: 'SPIEGEL-SEE · HEILSTUBE', title: 'Die Heilstube der Nornen',
      html: `<p>Lange Reihen von Liegen, sauber, warm, still. Auf jeder Stirn ein Kreidezeichen. „Eure Kranken können bleiben“, sagt eine Heilerin. „Wir behandeln jeden. Wer danach in die Kuppel darf, entscheiden andere.“</p>`,
      choices: ch };
  },

  spiegelsee_eisloch: () => SCENES.spiegelsee_hub(),   // E-44: Ort gestrichen, nur noch für alte Spielstände

  spiegelsee_runa: () => {
    G.visited.runa = true;
    const ch = [];
    if (G.knowledge.kaeltesucht_heilstube) ch.push({ text: 'Jons Beobachtungen teilen', meta: 'Kreuz-Wissen: Heilstube', done: G.flags.runa_trust, action: () => {
      G.flags.runa_trust = true; addChronik('Spiegel-See: Runa vertraut Kari ihren Verdacht über den biologischen Blindfleck an.');
      setNote('runa', 'Runa atmet scharf ein. „Der Keim braucht ein <em>lebendes</em> Gefäß – kein totes Brising. In der Kuppel verglüht er in wenigen Jahren!“ Sie senkt die Stimme. „' + ENEMIES[seeBoss()].name + ' hat ein loses Ventil. Ich kann es lockern.“ ' + EFF(ENEMIES[seeBoss()].name + ' startet geschwächt')); } });
    if (G.knowledge.grosser_daempfer) ch.push(ask('Odds Protokolle ansprechen', 'q_r2', 0, () => setNote('runa', 'Runa blickt über die Schulter. „Odd lebt noch? Dann weißt du, dass Verdandi eher tausend Fremde opfert, als einen Rechenfehler zuzugeben.“')));
    if (G.knowledge.quote_eins_von_vier) ch.push(ask('„Eins von vier. Bist du ausgewählt?“', 'q_r4', 0, () => { G.flags.runa_trust = true; setNote('runa', 'Runa sieht weg. „Ja. Meine Mutter nicht. Meine Schwester nicht.“ Sie dreht das Astrolabium, bis es klemmt. „Dafür gibt es eine Spalte im Buch. Sie heißt: tragbar.“ ' + EFF('Runa vertraut dir')); }));
    if (G.flags.kuppel) ch.push(ask('Nach der Außen-Kuppel fragen', 'q_r3', 0, () => {
      if (G.flags.kuppel === 'verschont') { G.flags.runa_trust = true; setNote('runa', '„Ihr habt die Fässer liegen lassen? Für Familien, die nie kommen?“ Zum ersten Mal sieht sie dich an wie einen Menschen, nicht wie eine Zahl. ' + EFF('Runa vertraut dir')); }
      else setNote('runa', '„Die Wächter haben gemeldet, dass jemand die letzte Außen-Kuppel geleert hat.“ Sie sagt nichts weiter.'); }));
    ch.push(back(null, 'spiegelsee_hub'));
    return { bg: 'spiegelsee', portrait: 'runa', kicker: 'SPIEGEL-SEE · PILZKELLER', title: 'Runa, die Zweiflerin',
      html: `<p class="regie">Runa dreht ein Astrolabium in klammen Fingern. Sie sieht dich nicht an.</p>
        ${Q('Runa', 'Verdandi will deinen Keim in den Webstuhl spannen. Wärme für fünfhundert, hundert Winter. Ich habe es sechsmal nachgerechnet. Sechsmal kam etwas anderes heraus. Verdandi verrechnet sich nicht. Also muss ich es sein. Bitte.')}`,
      choices: ch };
  },

  // E-45 · 1 von 4: Das Angebot muss man annehmen wollen.
  spiegelsee_verdandi: () => ({ bg: 'spiegelsee', portrait: 'verdandi', kicker: 'SPIEGEL-SEE · HERZ-KUPPEL', title: 'Unter dem Glas',
    html: `<p class="regie">Drinnen friert keiner. Leute ziehen Handschuhe aus und wissen nicht, wohin damit.</p>
      ${Q('Nils', 'Kari, ein Halm! Das Korn hatte ich seit Grünfjord im Schuh. Eben fällt es neben dich, und jetzt ist es schon daumenhoch. Darf ich mich auch mal neben dich stellen?')}
      <p class="regie">Verdandi ist blind. Trotzdem kommt sie genau auf dich zu.</p>
      ${Q('Verdandi', 'Esst erst, Betten haben wir auch. Mein Webstuhl kann deine Wärme verteilen, Kari. Bleib, und so wie heute ist es hundert Winter lang, für fünfhundert Menschen.')}
      ${G.flags.andvari ? '<p>Dann dreht sie den Kopf zu dem kleinen Mann hinter dir. „<strong>Andvari</strong>“, sagt sie, und es klingt nicht wie ein Uhrwerk. Seinen Namen hat er dir nie gesagt. Er antwortet auch jetzt nicht.</p>' : ''}`,
    choices: [
      { text: '„Wir bringen den Keim zum Stumpf. Dann wird Frühling.“', red: true, action: () => go('spiegelsee_wahrheit') },
      back('Noch nicht', 'spiegelsee_hub')
    ] }),

  // 2 von 4: Der Spieler rechnet selbst. Ab hier gibt es kein „Noch nicht“ mehr.
  spiegelsee_wahrheit: () => ({ bg: 'spiegelsee', img: 'sp_zeitluege', portrait: 'verdandi', kicker: 'SPIEGEL-SEE · HERZ-KUPPEL', title: 'Die Zeit-Lüge',
    html: `<p class="regie">Verdandi antwortet nicht dir. Sie geht vor Nils in die Knie.</p>
      ${Q('Verdandi', 'Wie alt bist du? Neun? Bis ein Weltenbaum den Winter bricht, vergehen hundert Jahre, falls er angeht. Achtzig, wenn alles gut geht. Kannst du schon rechnen?')}
      <p>Nils rechnet auf der Rinde. „Neunundachtzig“, sagt er. „Das geht noch.“ Er sieht Jon an, rechnet noch einmal und schreibt die Zahl nicht hin. Viele bewegen die Lippen. Gunnar sieht auf seine Hände.</p>
      <p class="regie">„Wir wussten es“, sagt Astrid. „Torvald wollte warten, bis du groß bist.“</p>
      ${Q('Astrid', 'Nächstes Jahr pflanzen wir, hat der Rat gesagt, jedes Jahr. Vierzehnmal hob ich die Hand. Vierzig Jahre wären schon um.')}`,
    choices: [{ text: '„Ich bin neunzehn.“', red: true, action: () => go('spiegelsee_antwort') }] }),

  // 3 von 4: Nils fragt zweimal nach Verdandis Plan und einmal nach Kari. Dann antwortet Kari.
  spiegelsee_antwort: () => {
    const ch = [];
    if (G.knowledge.gesetz_der_brache && !G.flags.astrid_rede) ch.push({ text: 'Astrid zu den Leuten sprechen lassen', meta: 'Kreuz-Wissen: Gesetz der Brache · 10 Überläufer weniger', action: () => { G.flags.astrid_rede = true; renderScene(); } });
    const haltung = (wert, text, meta) => ({ text, meta, echo: true, action: () => { G.flags.zeitluege_haltung = wert;
      addChronik(`Tag ${G.day} · Spiegel-See: Der neue Baum braucht hundert Jahre. Astrid und Torvald wussten es. Kari sagt: ${text}`);
      go(G.flags.runa_trust && G.knowledge.grosser_daempfer && !G.flags.c1 ? 'c1_plan' : 'spiegelsee_nacht'); } });   // C1 schließt hier an
    ch.push(haltung('ehrlich', '„Dann eben nicht für uns.“', 'Du versprichst ihnen nichts mehr'),
      haltung('wuetend', '„Zehn Winter hatte er Zeit, es mir zu sagen.“', 'Du machst Torvalds Knoten auf'),
      haltung('zweifelnd', '„Ich weiß nicht, ob ich das von euch verlangen darf.“', 'Jeder soll selbst entscheiden'));
    return { bg: 'spiegelsee', img: 'sp_verdandi', portrait: 'astrid', kicker: 'SPIEGEL-SEE · HERZ-KUPPEL', title: 'Für wen?',
      html: G.flags.astrid_rede ? Q('Astrid', 'Ich habe geschwiegen, als die Fackeln ausgingen, und jetzt wieder. Fragt mich etwas, und ich antworte. Wer trotzdem geht, den halte ich nicht auf.')
        : `<div class="banter"><p><b>Nils:</b> Und nach den hundert Wintern?</p><p><b>Verdandi:</b> Ein Baum aus Brising. Für den alten habe ich dreitausend Zwerge ertränkt. Er ist trotzdem tot.${G.flags.andvari ? '' : ' Ich wette nicht noch einmal.'}</p><p><b>Nils:</b> Wer kann so was bauen?</p>${G.flags.andvari ? '<p><b>Andvari:</b> Zwölf konnten das. Sie hatten Nachtschicht. <b>Verdandi:</b> Unter dem Glas ist ein Platz für dich. Seit vierzig Wintern.' + (G.flags.runa_trust ? ' <b>Runa, leise:</b> Fünfzehnhundert bleiben draußen.' : '') + '</p>' : '<p><b>Verdandi, zögernd:</b> Einer lebt noch. Er antwortet mir nicht.</p>'}${G.flags.runa_trust && !G.flags.andvari ? '<p><b>Runa, leise:</b> Fünfzehnhundert bleiben draußen.</p>' : ''}</div>
        <div class="banter"><p><b>Nils:</b> Und wie kommt der Keim aus Kari heraus?</p><p><b>Astrid:</b> Bei seiner Mutter ging er, als sie ging. Torvald hoffte, am Stumpf geht es anders. Und dass dort der Boden taut.</p></div>`,
      choices: ch };
  },

  // 4 von 4: Sie gehen einzeln, jeder lässt etwas da. Mit C1 folgt der Morgen in c1_wall.
  spiegelsee_nacht: () => {
    const auftakt = { ehrlich: 'Die meisten bleiben am Feuer sitzen.', wuetend: 'Torvalds Knoten ist offen. Das haben alle gesehen.', zweifelnd: 'Viele zählen ihre Jahre an den Fingern ab.' }[G.flags.zeitluege_haltung] || '';
    return { bg: 'lager', img: 'sp_nacht', portrait: 'gunnar', kicker: `SPIEGEL-SEE · NACHT`, title: 'Wer geht',
      html: `<p>${auftakt} Der junge Späher geht zuerst in die Kuppel und lässt seine Stiefel da. Drinnen kann er barfuß laufen. Die zwei Alten mit dem Salz gehen auch, streiten sich nach zwanzig Schritten und kehren um.</p>
        <p>Dann kommt eine Mutter mit dem kleinen Mädchen. Es will nicht. Es bindet seine Strohpuppe am ersten Schlitten fest, mit beiden Händen. „Die ist für meine Enkel“, sagt es zu dir. „Nicht verlieren.“</p>`,
      choices: [{ text: 'Weiter', red: true, action: () => go('spiegelsee_gunnar') }] };
  },
  // Gunnars Seite mit eigenem Bild (A-20)
  spiegelsee_gunnar: () => {
    const coup = G.flags.a1_liste && !G.flags.c1, n = ueberlaeufer();
    return { bg: 'lager', img: 'sp_gunnar', portrait: 'gunnar', kicker: 'SPIEGEL-SEE · NACHT', title: 'Wer geht',
      html: `<p class="regie">Gunnar kommt zuletzt, im guten Pelz${G.flags.apfel ? ', den Apfel in der Hand' : ''}.</p>
        ${G.flags.gunnar_saecke === 'schuldet' ? Q('Gunnar', 'Zwei Säcke schulde ich dir, also hör zu. Im Morgengrauen stehen ihre Automaten zwischen euch und dem Ufer. Den Keim gibt sie nicht her. Damit sind wir quitt.')
          : Q('Gunnar', 'Im Morgengrauen stehen ihre Automaten zwischen euch und dem Ufer. Den Keim gibt sie nicht her. Sag später nicht, ich hätte nichts gesagt. Ich denke an die Familien.')}`,
      choices: [{ text: G.flags.apfel ? '„Iss den Apfel, Gunnar. Das hier ist der Notfall.“' : '„Dann grüß mir die Familien.“', meta: `${n} Leute gehen mit ihm · am Morgen der Schildwall`, red: true, action: () => {
        ueberlaufen();
        if (coup) return go('c1_wall');
seeKampf({ onWin: () => go('zs_ylva5') }); } }] };
  },

  akt1_ende: () => {
    const hooks = [];
    if (G.flags.soren === 'gestaendnis') hooks.push('Soren hat gestanden – und ist frei. Die Küste wird davon erfahren.');
    else if (G.flags.soren === 'angeklagt') hooks.push('Soren liegt in Rabenbucht in Ketten.');
    else hooks.push('Soren handelt weiter in Rabenbucht. Niemand hat ihn zur Rede gestellt.');
    hooks.push(G.flags.saved_bror ? 'Bror geht mit euch nach Osten.' : 'Unter der Kluft-Brücke liegt ein junger Jotunn, den niemand ausgegraben hat.');
    if (G.flags.ylva === 'verschont') hooks.push('Vom Kraterrand sieht euch eine Bannerträgerin nach, die nicht geschossen hat.');
    if (G.flags.andvari) hooks.push('Andvari, der letzte Zwerg, geht mit euch. Abends schreibt er in ein Buch aus Kupferblech.');
    else if (G.flags.seen_kraterspalt) hooks.push('Unter dem Kraterrand sitzt ein alter Zwerg auf einem Floß und angelt. Er wird lange auf den nächsten Besuch warten.');
    if (G.flags.zurueckgelassen) hooks.push(`${G.flags.zurueckgelassen} Kranke blieben am Nebel-Kamm zurück. Ylva hat sie gefunden.`);
    hooks.push(G.flags.runa_trust ? 'Im Schnee hinter euch folgt eine einzelne Gestalt mit Brising-Astrolabium: Runa.' : 'Runa bleibt hinter dem Panzerglas zurück. Noch.');
    if (G.flags.took_loki) hooks.push('Loki führt ein Schuldbuch. Dein Name steht darin.');
    hooks.push(G.flags.apfel ? 'Am ersten Schlitten hängt eine Strohpuppe. Gunnar hat den Apfel nicht gegessen.' : 'Am ersten Schlitten hängt eine Strohpuppe. Gunnar hat sich nicht umgedreht.');
    if (G.flags.ylva_kind) hooks.push('Vor Ylvas Sattel reitet ein Vanen-Mädchen, das sie gegen Hrimnirs Befehl mitgenommen hat.');
    if (!G.flags.totenliste1) setTimeout(() => { if (G.scene === 'akt1_ende' && !G.flags.totenliste1) openTotenliste(); }, 700);
    return { bg: 'spiegelsee', portrait: 'runa', kicker: `ENDE AKT I · TAG ${G.day} · ${G.km} KM`, title: 'Der Weg ins Niemandsland',
      html: `<p>Der Schildwall bricht. Hinter Verdandi schnappen die Riegel ein. Ihr jagt über den Kraterrand nach Osten, ins Niemandsland.</p>
        <div class="summary"><div><b>${G.survivors}</b>Überlebende</div><div><b>${G.flags.defection || 0}</b>Überläufer</div><div><b>${G.deck.length}</b>Karten im Deck</div><div><b>${G.relics.length}</b>Relikte</div></div>
        <p>${hooks.join('<br>')}</p>
        <p class="zs-intro">Am Kraterrand steckt ein Bolzen mit rotem Tuch. Darum gewickelt: eine Karte eures Weges, ein Kreis um den Wurzelschrein. An ihm führt kein Weg zum Stumpf vorbei. Jemand hat Hrimnir verraten, wohin ihr wollt.</p>`,
      choices: [{ text: 'Weiter: Akt II', meta: einfach() ? 'Vorher packst du dein Deck neu' : 'Der Bruch des Fadens', red: true, action: () => einfach() ? packen({ titel: 'Akt II · Was nimmst du mit?', platz: DECK_PLATZ[2], zurueck: renderScene, done: () => go('a2_titel') }) : go('a2_titel') }, { text: 'Die Toten nennen', action: () => openTotenliste() }, { text: 'Weltkarte ansehen', action: () => openMap() }, { text: 'Neues Spiel', action: () => showTitle() }] };
  },

  // Ein verlorener Lauf bekommt ein richtiges Ende (S-25): wie weit, woran, neuer Versuch. [Story] Texte prüft der Erzähler (E-28)
  lauf_ende: () => { const v = G.verloren || {}, ort = (typeof MAP_NODES !== 'undefined' && MAP_NODES.find(x => x.actOrder === G.station)) || {};
    return { bg: 'raid', portrait: 'kaelen', kicker: `DER LAUF ENDET · TAG ${G.day}`, title: 'Kari fällt',
      html: `<p>${v.kampf ? `Gefallen bei „${v.kampf}“${v.gegner ? `, gegen ${v.gegner}` : ''}. ` : ''}${ort.name ? `Weiter als ${ort.name} kam die Karawane nicht.` : ''}</p>${v.grund ? `<p class="hinweis">${v.grund}</p>` : ''}
        <div class="statgrid"><div><b>${G.day}</b><span>Tage</span></div><div><b>${G.km}</b><span>Kilometer</span></div><div><b>${G.log ? G.log.fights : 0}</b><span>Kämpfe</span></div><div><b>${G.survivors}</b><span>lebten noch</span></div></div>`,
      choices: [{ text: 'Neuer Lauf', red: true, action: () => showTitle() }] }; },
  verblassen: () => ({ bg: 'raid', img: 'zs_totenwache', portrait: 'keim', kicker: 'ENDE', title: 'Das Verblassen',
    html: `<p>Die letzten Schlitten bleiben im Schnee stehen. Der Funke in deiner Brust brennt weiter – aber es ist niemand mehr da, den er wärmen könnte.</p>`,
    choices: [{ text: 'Neues Spiel', red: true, action: () => showTitle() }] }),

  ankunft: () => ({ bg: 'marsch', portrait: 'kaelen', kicker: `ANKUNFT · TAG ${G.day}`, title: `Ankunft: ${placeName(LEGS[G.arrival.i].to)}`,
    html: `<p>${G.arrival.lines.join('<br>')}</p>${G.ratGrollText || ratGrollZeile()}`,
    choices: [{ text: 'Weiter', red: true, action: () => { const to = LEGS[G.arrival.i].to; G.arrival = null; G.ratGroll = null; G.ratGrollText = null; G.daylight = null; go(STATION_SCENE[to]); } }] }),

  // ==================== NACHTLAGER (Story-Ereignis jeder Etappe) ====================
  marsch3: () => legScene(2, { title: 'Brors Frage', portrait: G.flags.saved_bror ? 'bror' : 'kaelen',
    html: G.flags.saved_bror ? `<p>Am Feuer stellt Bror die Frage, die alle meiden. „Bäume wachsen langsam. Für wen tragt ihr ihn?“ Niemand antwortet. Dann sagt ein kleines Mädchen: „Für meine Enkel.“ Bror nickt sehr langsam.</p>`
      : `<p>Die Mühlen von Windheim sind schon am Horizont. Ein Kind fragt dich, ob der neue Baum auch Äpfel trägt. Du weißt es nicht.</p>`,
    choices: [
      { text: 'Eine Geschichte von Grünfjord erzählen', meta: '+1 Max-LP', action: () => { changeMorale(4); G.maxHp += 1; G.hp += 1; legDone(); } },
      { text: 'Früh schlafen gehen', meta: '+2 LP', action: () => { G.hp = Math.min(maxHpEff(), G.hp + klein(6)); legDone(); } }
    ] }),

  marsch4: () => {
    const n = Math.max(G.sick, 4), wer = G.sick >= 4 ? `${n} Kranke; die Kälte-Sucht hat ihnen schon die Namen genommen` : `${n} Alte, die nicht mehr laufen können – Jon unter ihnen`;
    return legScene(3, { title: 'Die hinteren Schlitten', portrait: 'halfdan',
      html: `<p>Auf den Serpentinen bleiben die hinteren Schlitten zurück. Dort liegen <strong>${wer}</strong>. Wer sie trägt, braucht Kraft und Essen.</p>${Q('Gunnar', 'Es ist hart, aber es ist Vernunft. Wenn wir alle tragen, kommen wir alle nicht an. Ich sage nur, was jeder hier weiß.')}${Q('Astrid', 'In Niflheim nennen sie das die Kälte-Waage. Ich hätte nie gedacht, dass wir einen Gunnar brauchen, um sie zu erfinden.')}`,
      choices: [
        { text: 'Die hinteren Schlitten zurücklassen', meta: `−${n} Menschen · Moral −15 · Vorräte geschont · Fluch „Die hinteren Schlitten“`, echo: true, action: () => {
          G.flags.zurueckgelassen = n; loseSurvivors(n, 'Die hinteren Schlitten bleiben am Nebel-Kamm zurück'); G.sick = 0; changeMorale(-15); addBallast('hintere_wagen', 'Nebel-Kamm'); // [Story] Autoren prüfen: Fundort in der Chronik
          G.leg.banterAt = 1; G.leg.banterHTML = `<div class="banter"><div class="kicker">AM FEUER</div><p><b>Gunnar:</b> Ich hätte es nicht übers Herz gebracht. Du bist stärker als ich, Kari.</p><p>Nils schreibt die Namen der Zurückgelassenen auf seine Rinde. Bei Gunnars Satz hört er kurz auf.</p></div>`; legDone(); } },
        { text: 'Sie mittragen', meta: 'Vorräte −3 · Moral +5 · die Kranken bleiben', action: () => { G.supplies = Math.max(0, G.supplies - 3); changeMorale(5); G.flags.zurueckgelassen = 0; legDone(); } }
      ] });
  },

  marsch5: () => legScene(4, { title: 'Die letzte Geister-Kuppel', portrait: 'kaelen',
    html: `<p>Eine Außen-Kuppel ist noch nicht geplündert. Hinter dem gesprungenen Glas: Fässer mit Pilzmehl und gefaltete Decken, ordentlich beschriftet für Familien, die nicht mehr kommen.</p>`,
    choices: [
      { text: 'Plündern', meta: '+5 Tage Vorräte · die Nornen werden davon hören', echo: true, action: () => { G.supplies += 5; G.flags.kuppel = 'gepluendert'; legDone(); } },
      { text: 'Liegen lassen', meta: 'Moral −3 · Runa wird davon hören', echo: true, action: () => { G.flags.kuppel = 'verschont'; changeMorale(-3); legDone(); } }
    ] })
});

// E-45: Wie viele gehen, und der Moment, in dem sie fort sind. Zählt nur einmal, der Coup fragt danach nicht noch einmal.
function ueberlaeufer() { return G.flags.defection || Math.min(defectors(), Math.max(0, G.survivors - 10)); }
function ueberlaufen() { G.flags.gunnar_weg = true;
  if (!G.flags.defection) { G.flags.defection = ueberlaeufer(); loseSurvivors(G.flags.defection, 'Erschöpfte Vanen laufen zu den Nornen über'); } }
// Zwergenkarten nach der Esse: eine von drei wählen
function pickZwerge(done) {
  window._zw = id => { closeOverlay('ov-zw'); const k = gainCard(id, false, { wahl: true, where: 'Zwergenhall', chronik: `Zwergenhall: Kari nimmt ${CARDS[id].name} aus Brokkrs Esse.` }); saveGame(); tauschWahl(k, done); }; // [Story] Autoren prüfen: Fundort in der Chronik
  overlay('ov-zw', 'Aus Brokkrs Esse', `<p>In der Esse liegen drei Werkstücke, halb fertig, vierzig Jahre alt. Der Keim macht sie warm.</p>
    <div class="cardgrid">${['ambossschlag', 'schleusenbruch', 'esseglut'].map(id => `<button class="pick" onclick="karteGross({ id: '${id}', up: false }, { okText: 'Nehmen', ok: () => window._zw('${id}') })">${cardHTML({ id, up: false }, 'md')}</button>`).join('')}</div>`, [], true);
}

const STATION_SCENE = { hrafnvik: 'hrafnvik_hub', kluft: 'kluft_arrival', vindheimr: 'vindheimr_hub', nebelkamm: 'nebelkamm_arrival', spiegelsee: 'spiegelsee_hub' };

// Etappen-Szene: das Story-Ereignis der Nacht, dann das Nachtlager, dann die Ankunft
function legScene(i, ev) {
  const leg = LEGS[i];
  const days = leg.days + ((G.leg && G.leg.extra) || 0);
  const head = { bg: 'lager', kicker: `NACHTLAGER · ${placeName(leg.from).toUpperCase()} → ${placeName(leg.to).toUpperCase()}` };
  if (G.leg && G.leg.step === 'night') {
    if (G.leg.banterAt === undefined) G.leg.banterHTML = nextBanter(), G.leg.banterAt = 1;
    return Object.assign(head, { portrait: 'keim', title: 'Die Wärmeblase',
      html: `${G.leg.banterHTML || ''}<p>Die Wärmeblase reicht zwanzig Schritt weit, nicht für ${G.survivors} Menschen. Der Marsch kostet ${mitZeichen(vorrat(days))}, ihr habt ${mitZeichen(vorrat(G.supplies))}.</p>`,
      choices: [
        { text: 'Die Wärmeblase weiten', meta: `Alle schlafen warm · ${zehrText(2, half(3))}`, action: () => nightDone(true) },
        { text: 'Die Blase eng halten', meta: `Kari schont sich · hinten werden Menschen krank, und nicht alle stehen wieder auf`, action: () => nightDone(false) }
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
  G.arrival = { i, lines: [weit ? 'Die Wärmeblase war weit: alle schliefen warm.' : `Die Blase blieb eng: am Rand froren die Menschen.${einfach() ? ' ' + EFF(`−${half(3)} Menschen`) : ''}`].concat(lines) };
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
  const n = [{ name: 'Torvald', was: 'Speerträger von Grünfjord. Fiel am Tor, am ersten Tag.' }];
  if (G.flags.ragna_tot) n.push({ name: 'Die Fahrerin', was: 'Fiel an der Kluft-Brücke. Nach ihrem Namen hat keiner gefragt.' });
  if (G.flags.zurueckgelassen) n.push({ name: `${G.flags.zurueckgelassen} Kranke`, was: 'Am Nebel-Kamm zurückgelassen. Niemand weiß, wie lange sie durchhielten.' });
  n.push(...verhungert);
  return n;
}
function openTotenliste(akt) {
  akt = akt === 2 ? 2 : 1;
  G.flags['totenliste' + akt] = true; saveGame();
  const namen = totenNamen(akt), ohne = akt === 1 ? Math.max(0, ((G.log && G.log.dead) || 0) - (G.hungertote || []).length - (G.flags.defection || 0) - (G.flags.zurueckgelassen || 0) - (G.flags.triage || 0)) : 0, d = document.createElement('div');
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
  Leif: ['Torvald hätte auf mich gehört. Vielleicht.', 'Schon gut. Ich bin nur der mit dem Speerarm.'],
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
  G.ratGrollText = Q(g.wer, satz) + (G.morale < vorher ? '' : '');
  return G.ratGrollText;
}
