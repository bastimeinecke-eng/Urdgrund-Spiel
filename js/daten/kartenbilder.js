// Kartenbilder: gezeichnete Motive nach Fraktion und Kartentyp.
// Liegt ein Bild unter assets/karten/<id>.webp (z. B. aus Gemini), wird es stattdessen gezeigt.
// Seit 1.2: assets/karten/<id>.webp (800 px) und assets/karten/klein/<id>.webp (360 px), dazu die id in KARTEN_MIT_BILD.
const FACTION_COLORS = { niflheim: ['#141a22', '#7c93a6'],
  vanen: ['#5a2a1c', '#c4703a'], funke: ['#4a1a0c', '#f0a040'], jotunn: ['#2c343a', '#8fa3b0'],
  nornen: ['#173040', '#c89b4b'], loki: ['#22182e', '#9f6bc9'], reise: ['#1c1c22', '#6c6c7a'], zwerge: ['#2a2016', '#e0b060']
};
const GLYPHS = {
  attack: '<path d="M20,46 L72,10 L78,16 L26,52 Z" fill="#e8e0d0"/><path d="M24,40 L32,48 L22,54 L16,48 Z" fill="#8a6a3a"/>',
  aoe: '<path d="M10,44 Q50,4 90,44" fill="none" stroke="#e8e0d0" stroke-width="5"/><path d="M14,48 Q50,14 86,48" fill="none" stroke="#e8e0d0" stroke-width="2" opacity=".6"/>',
  block: '<circle cx="50" cy="29" r="19" fill="#7a5a34" stroke="#e8d8b0" stroke-width="3"/><circle cx="50" cy="29" r="5" fill="#e8d8b0"/>',
  skill: '<circle cx="50" cy="28" r="17" fill="none" stroke="#e8d8b0" stroke-width="2.5"/><path d="M50,14 L50,42 M40,20 L60,36 M60,20 L40,36" stroke="#e8d8b0" stroke-width="2.5"/>',
  flame: '<path d="M50,6 Q66,24 60,38 Q56,50 50,52 Q40,50 38,40 Q34,26 50,6 Z" fill="#ffcf70"/><path d="M50,24 Q58,34 54,44 Q50,50 46,44 Q42,34 50,24 Z" fill="#fff3c0"/>',
  stone: '<path d="M18,50 L34,18 L50,30 L64,12 L84,50 Z" fill="#9fb0bb" stroke="#1d2428" stroke-width="2"/>',
  gear: '<circle cx="50" cy="29" r="14" fill="none" stroke="#e0c070" stroke-width="5" stroke-dasharray="6 4"/><circle cx="50" cy="29" r="5" fill="#93c8e2"/>',
  eye: '<path d="M18,29 Q50,6 82,29 Q50,52 18,29 Z" fill="#2a1e36" stroke="#c9a0f0" stroke-width="2"/><circle cx="50" cy="29" r="7" fill="#70d6ff"/>',
  oath: '<path d="M30,50 L30,22 Q30,14 38,14 L62,14 Q70,14 70,22 L70,50" fill="none" stroke="#e8d8b0" stroke-width="4"/><circle cx="50" cy="30" r="6" fill="#d44439"/>',
  ballast: '<path d="M20,14 L80,44 M80,14 L20,44" stroke="#8a8a96" stroke-width="4"/><circle cx="50" cy="29" r="20" fill="none" stroke="#8a8a96" stroke-width="2" stroke-dasharray="4 4"/>',
  anvil: '<path d="M22,26 L78,26 L70,34 L60,34 L64,48 L36,48 L40,34 L30,34 Z" fill="#c9a060" stroke="#2a1d0e" stroke-width="2"/><path d="M56,10 L70,22" stroke="#ffcf70" stroke-width="3"/>'
};
function cardGlyph(c) {
  if (c.type === 'Ballast') return GLYPHS.ballast;
  if (c.faction === 'zwerge') return GLYPHS.anvil;
  if (c.faction === 'funke') return GLYPHS.flame;
  if (c.faction === 'jotunn') return GLYPHS.stone;
  if (c.faction === 'nornen') return GLYPHS.gear;
  if (c.faction === 'loki') return GLYPHS.eye;
  if (c.speer && c.type !== 'Angriff') return GLYPHS.oath;
  if (c.type === 'Angriff') return c.aoe ? GLYPHS.aoe : GLYPHS.attack;
  if (c.type === 'Block') return GLYPHS.block;
  return GLYPHS.skill;
}
const KARTEN_MIT_BILD = new Set('eiserne_ruhe kein_zurueck letzter_stoss offene_wunde brennendes_herz torvalds_schule saatfeuer tranlampe brandung weltenbrand ymirs_knochen abkuehlen ambossschlag aschewind astrid_schildstoss bannerruf basaltbeben basaltwache bergruhe blosse_haende bohren bror_brotkanten bror_schulter daempfen doppelstoss durchbohren eidesfaden entfesseln eschenwall eulenblick fadenschnitt felswurf fjordklinge frostbasalt funkenflug funkenmesser funkenregen funkenschild geduld gluehender_speer glutatem glutbasalt glutkern glutschwur glutstoss grabstein herausreissen herzofen hunger kieselhagel kohlenatem lavafaust nachsetzen odr_zahnwerk riesenschritt scherenschnitt schildmutter schildwall schleusenbruch schmiedeglut sippentreue speerbruder speerhieb speerwurf steinbruch steinfaust steinhaut steinruf steinspitze torvalds_griff torvalds_wurf uhrwerk urdfunke wachstein waermeblase zahnrad ahnengeduld gef_astrid gef_bror gef_freja gef_odr gef_runa grauhuf halfdans_leder hallvards_pfand harz_siegel kieloben lawine netzwurf robbenspeer schicksalsfaden schlupfloch sturmflut webtakt wuerfel zweite_rechnung k_anfassen k_decke k_durch k_faust k_fieber k_gabel k_gluehend k_kratz k_lauf k_narben k_rund k_rundum k_schorf k_ueberkoch k_weh k_wette k_wieder kari_fragen vy_ducken vy_opferpfeil vy_sack vy_sproede vy_werk'.split(' '));
// Bild der Karte: gemalt, sonst ein Zeichen in der Farbe des Volks
function cardArt(c, gross) {
  const gb = c.gefaehrte && 'gef_' + c.gefaehrte; if (gb && KARTEN_MIT_BILD.has(gb)) return `<img src="assets/karten/${gross ? '' : 'klein/'}${gb}.webp" alt="" draggable="false">`;
  if (c.gefaehrte) return `<img class="gef" src="assets/portraits/${COMPANIONS[c.gefaehrte].portrait}.jpg" alt="" draggable="false">`;
  const b0 = einfach() && c.bild || c.id;
  if (KARTEN_MIT_BILD.has(b0)) return `<img src="assets/karten/${gross ? '' : 'klein/'}${b0}.webp" alt="" draggable="false">`;
  if (c.geschichte) return '<span class="ohne-bild"></span>';   // ruhige Fläche, bis das Bild gemalt ist (Entwickler: keine Platzhalter-Grafiken)
  const [a, b] = FACTION_COLORS[c.faction] || FACTION_COLORS.reise, k = 'g' + c.id + (gross ? 'x' : '');
  return `<svg viewBox="0 0 100 75" preserveAspectRatio="xMidYMid slice"><defs><radialGradient id="${k}" cx="50%" cy="40%" r="70%"><stop offset="0" stop-color="${b}" stop-opacity=".55"/><stop offset="1" stop-color="${a}"/></radialGradient></defs>
    <rect width="100" height="75" fill="url(#${k})"/><g transform="translate(0 9.5)">${cardGlyph(c)}</g></svg>`;
}
