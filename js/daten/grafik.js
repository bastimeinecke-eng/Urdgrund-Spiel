// Hintergründe, Porträts & Sprites (übernommen aus v7.8, ergänzt für 1.0)
function bgFjordSVG() {
  return `<svg viewBox="0 0 1024 576" preserveAspectRatio="xMidYMid slice" class="fill">
    <defs>
      <linearGradient id="fjSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#112130"/><stop offset="50%" stop-color="#335061"/><stop offset="85%" stop-color="#b37e50"/><stop offset="100%" stop-color="#e3b878"/></linearGradient>
      <linearGradient id="fjWat" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#1d3240"/><stop offset="100%" stop-color="#091117"/></linearGradient>
    </defs>
    <rect width="1024" height="340" fill="url(#fjSky)"/>
    <circle cx="512" cy="206" r="42" fill="#fff0c9" opacity="0.88"/>
    <polygon points="0,340 0,68 188,150 315,256 385,340" fill="#1c2a36"/>
    <polygon points="1024,340 1024,52 808,136 688,248 612,340" fill="#182530"/>
    <ellipse cx="174" cy="222" rx="32" ry="10" fill="#c94b24" opacity="0.46"/>
    <ellipse cx="174" cy="222" rx="14" ry="4" fill="#fae2a0" opacity="0.9"/>
    <rect x="336" y="296" width="118" height="40" fill="#3a281c" stroke="#18100b" stroke-width="2"/>
    <polygon points="324,298 395,258 466,298" fill="#241a12" stroke="#140e0a" stroke-width="2"/>
    <rect x="356" y="312" width="14" height="14" fill="#f6c967"/><rect x="420" y="312" width="14" height="14" fill="#f6c967"/>
    <rect x="576" y="300" width="106" height="36" fill="#36251a" stroke="#18100b" stroke-width="2"/>
    <polygon points="566,302 629,266 692,302" fill="#241a12" stroke="#140e0a" stroke-width="2"/>
    <rect x="812" y="248" width="110" height="88" fill="#38291f" stroke="#18110c" stroke-width="2"/>
    <polygon points="878,226 904,226 904,268 891,258 878,268" fill="#9e2a22" stroke="#ecc678" stroke-width="1.5"/>
    <rect x="0" y="334" width="1024" height="12" fill="#d5e4eb"/>
    <rect x="0" y="346" width="1024" height="230" fill="url(#fjWat)"/>
    <path d="M518,356 Q556,376 598,356 L592,346 L524,346 Z" fill="#593a22" stroke="#1c120a" stroke-width="2"/>
  </svg>`;
}

function bgSnowBattleSVG(mood='pass') {
  const pal = mood === 'fire'
    ? { s1:'#1b0e12', s2:'#4d211d', s3:'#9e4429', g1:'#d9c0ba', g2:'#6b4b4c', g3:'#180e10', m:'#261419' }
    : (mood === 'mirror'
      ? { s1:'#081218', s2:'#152f3b', s3:'#396570', g1:'#bed9e3', g2:'#486673', g3:'#0d181f', m:'#11232d' }
      : { s1:'#0d1a26', s2:'#1f3b4d', s3:'#52757d', g1:'#d2e3eb', g2:'#546e7d', g3:'#121c24', m:'#162633' });
  return `<svg viewBox="0 0 1024 576" preserveAspectRatio="xMidYMid slice" class="fill">
    <defs>
      <linearGradient id="bsSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="${pal.s1}"/><stop offset="55%" stop-color="${pal.s2}"/><stop offset="100%" stop-color="${pal.s3}"/></linearGradient>
      <linearGradient id="bsGnd" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="${pal.g1}"/><stop offset="55%" stop-color="${pal.g2}"/><stop offset="100%" stop-color="${pal.g3}"/></linearGradient>
    </defs>
    <rect width="1024" height="318" fill="url(#bsSky)"/>
    <polygon points="0,310 128,150 264,234 426,112 580,224 740,132 894,210 1024,148 1024,310" fill="${pal.m}"/>
    <path d="M0,298 Q240,282 512,296 T1024,290 L1024,576 L0,576 Z" fill="url(#bsGnd)"/>
    <rect x="0" y="370" width="1024" height="206" fill="#06080a" opacity="0.45"/>
  </svg>`;
}

function bgSpiegelSeeSVG() {
  return `<svg viewBox="0 0 1024 576" preserveAspectRatio="xMidYMid slice" class="fill">
    <defs>
      <linearGradient id="spSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#071117"/><stop offset="58%" stop-color="#17323d"/><stop offset="100%" stop-color="#4e7880"/></linearGradient>
    </defs>
    <rect width="1024" height="340" fill="url(#spSky)"/>
    <polygon points="0,335 160,180 340,260 560,165 780,248 1024,170 1024,335" fill="#13222b"/>
    <!-- Abgesunkene Ufer-Terrassen & Geister-Kuppeln -->
    <rect x="0" y="328" width="1024" height="248" fill="#1c272e"/>
    <ellipse cx="512" cy="435" rx="440" ry="96" fill="#0e181e" stroke="#425f6b" stroke-width="2"/>
    <path d="M210,428 L420,442 L680,418 M420,442 L540,486" fill="none" stroke="#85a8b5" stroke-width="1.2" opacity="0.45"/>
    <!-- Geplünderte Außen-Kuppel links (dunkel) -->
    <path d="M120,330 A72,62 0 0 1 264,330 Z" fill="#182228" stroke="#4b5e66" stroke-width="2" stroke-dasharray="6,4"/>
    <!-- Zentrale Glaskuppel (warm beleuchtet) -->
    <path d="M402,330 A110,94 0 0 1 622,330 Z" fill="#2c4e59" fill-opacity="0.72" stroke="#d8b670" stroke-width="3"/>
    <path d="M454,330 A58,52 0 0 1 570,330 Z" fill="#d9a04e" fill-opacity="0.28"/>
    <!-- Gläserne Gärten rechts -->
    <path d="M726,330 A76,64 0 0 1 878,330 Z" fill="#22424a" fill-opacity="0.7" stroke="#93c8e2" stroke-width="2.5"/>
  </svg>`;
}

const PORTRAITS = {
  kaelen:   `<svg viewBox="0 0 100 100" class="fill"><rect width="100" height="100" fill="#1a262e"/><polygon points="10,100 24,58 76,58 90,100" fill="#27414d"/><polygon points="28,60 50,76 72,60 68,84 32,84" fill="#9e2a22"/><circle cx="50" cy="40" r="18" fill="#e0be9b"/><path d="M30,38 Q34,14 54,16 Q72,18 68,36 Q56,26 44,28 Z" fill="#332217"/><circle cx="50" cy="78" r="5" fill="#fae2a0"/></svg>`,
  astrid:   `<svg viewBox="0 0 100 100" class="fill"><rect width="100" height="100" fill="#1e282d"/><polygon points="10,100 24,58 76,58 90,100" fill="#2f3f47"/><polygon points="28,60 50,76 72,60 68,86 32,86" fill="#9e2a22"/><circle cx="50" cy="40" r="19" fill="#d9bca0"/><path d="M28,39 Q32,14 50,14 Q68,14 72,39 Q58,26 50,27 Q42,26 28,39 Z" fill="#b8c0c4"/><line x1="38" y1="35" x2="45" y2="49" stroke="#8c251c" stroke-width="2.5"/></svg>`,
  bror:     `<svg viewBox="0 0 100 100" class="fill"><rect width="100" height="100" fill="#24292e"/><polygon points="8,100 22,56 78,56 92,100" fill="#464d54"/><path d="M36,64 L52,74 L48,96" fill="none" stroke="#e0632c" stroke-width="4.5"/><polygon points="28,16 72,16 76,58 24,58" fill="#5a636b" stroke="#101315" stroke-width="2.5"/><rect x="37" y="31" width="8" height="4" fill="#fae2a0"/><rect x="55" y="31" width="8" height="4" fill="#fae2a0"/></svg>`,
  halfdan:  `<svg viewBox="0 0 100 100" class="fill"><rect width="100" height="100" fill="#261f18"/><polygon points="10,100 28,58 72,58 90,100" fill="#4a3828"/><circle cx="50" cy="40" r="19" fill="#d8b998"/><path d="M30,44 Q32,76 50,82 Q68,76 70,44 Q60,54 50,54 Q40,54 30,44 Z" fill="#c9c2b8"/><rect x="30" y="16" width="40" height="14" rx="4" fill="#6b4b2a"/></svg>`,
  torvald:  `<svg viewBox="0 0 100 100" class="fill"><rect width="100" height="100" fill="#2a1d17"/><polygon points="8,100 24,58 76,58 92,100" fill="#3a2f2a"/><circle cx="50" cy="39" r="19" fill="#d4b292"/><path d="M31,42 Q34,74 50,78 Q66,74 69,42 Q58,50 50,50 Q42,50 31,42 Z" fill="#6b4d38"/><path d="M29,34 Q32,14 50,14 Q68,14 71,34 Z" fill="#594130"/></svg>`,
  soren:    `<svg viewBox="0 0 100 100" class="fill"><rect width="100" height="100" fill="#241c17"/><polygon points="12,100 26,58 74,58 88,100" fill="#4d3b27"/><circle cx="50" cy="40" r="18" fill="#d6b490"/><path d="M32,46 Q50,62 68,46 L62,64 L38,64 Z" fill="#4a3525"/><rect x="32" y="18" width="36" height="10" fill="#2c2219"/></svg>`,
  loki:     `<svg viewBox="0 0 100 100" class="fill"><rect width="100" height="100" fill="#131c24"/><polygon points="10,100 24,58 76,58 90,100" fill="#1e2b36"/><circle cx="50" cy="40" r="18" fill="#c4bfb8"/><path d="M30,36 Q42,14 68,20 Q72,34 64,42 Z" fill="#26292e"/><path d="M40,48 Q50,54 60,48" fill="none" stroke="#8c251c" stroke-width="2.5"/><circle cx="43" cy="37" r="2.5" fill="#70d6ff"/><circle cx="57" cy="37" r="2.5" fill="#70d6ff"/></svg>`,
  runa:     `<svg viewBox="0 0 100 100" class="fill"><rect width="100" height="100" fill="#14262e"/><polygon points="12,100 26,58 74,58 88,100" fill="#264552"/><circle cx="50" cy="40" r="18" fill="#e6d3be"/><path d="M30,42 Q32,14 50,14 Q68,14 70,42 Q56,28 44,28 Z" fill="#2b2623"/><circle cx="50" cy="68" r="7" fill="none" stroke="#f5d078" stroke-width="2"/></svg>`,
  verdandi: `<svg viewBox="0 0 100 100" class="fill"><rect width="100" height="100" fill="#121d24"/><polygon points="8,100 22,56 78,56 92,100" fill="#20323d"/><circle cx="50" cy="40" r="19" fill="#d9cfc4"/><path d="M26,42 Q30,12 50,12 Q70,12 74,42 Z" fill="#c7d0d4"/><rect x="33" y="34" width="34" height="7" rx="2" fill="#8f672e" stroke="#f5d078" stroke-width="1.2"/></svg>`,
  keim:     `<svg viewBox="0 0 100 100" class="fill"><rect width="100" height="100" fill="#1b1411"/><circle cx="50" cy="52" r="32" fill="#4a1d12"/><circle cx="50" cy="52" r="18" fill="#c94b24"/><path d="M50,24 Q64,46 58,66 Q50,78 42,66 Q36,46 50,24 Z" fill="#fae2a0"/></svg>`
};

const SPRITES = {
  kaelen: `<svg viewBox="0 0 140 190" class="fill"><path d="M58,64 Q22,68 8,86 Q28,96 56,82 Z" fill="#9e2a22" stroke="#170e0b" stroke-width="2.5"/><polygon points="56,128 46,184 62,184 68,132" fill="#231c18" stroke="#120e0b" stroke-width="2.5"/><polygon points="72,128 84,184 98,184 82,128" fill="#2e241d" stroke="#120e0b" stroke-width="2.5"/><polygon points="50,62 90,62 96,134 44,134" fill="#233b45" stroke="#120e0b" stroke-width="2.5"/><circle cx="72" cy="84" r="8" fill="#e0632c" opacity="0.55"/><circle cx="72" cy="84" r="3.5" fill="#fff0ba"/><circle cx="70" cy="36" r="15" fill="#e0be9b" stroke="#120e0b" stroke-width="2.5"/><line x1="104" y1="88" x2="128" y2="20" stroke="#e4f2f7" stroke-width="6" stroke-linecap="round"/></svg>`,
  raider: `<svg viewBox="0 0 140 190" class="fill"><polygon points="56,126 44,184 60,184 68,128" fill="#1c1614" stroke="#0d0a08" stroke-width="2.5"/><polygon points="74,126 86,184 100,184 84,126" fill="#291f1b" stroke="#0d0a08" stroke-width="2.5"/><polygon points="46,60 94,60 98,132 42,132" fill="#3b2620" stroke="#0d0a08" stroke-width="2.5"/><circle cx="70" cy="36" r="15" fill="#54443c" stroke="#0d0a08" stroke-width="2.5"/><line x1="40" y1="88" x2="14" y2="28" stroke="#c96338" stroke-width="6" stroke-linecap="round"/></svg>`,
  wolf:   `<svg viewBox="0 0 180 130" class="fill"><polygon points="46,84 38,124 52,124 62,84" fill="#4f606b" stroke="#10161c" stroke-width="2.5"/><polygon points="116,84 126,124 140,124 130,84" fill="#3e4d57" stroke="#10161c" stroke-width="2.5"/><path d="M40,66 Q66,38 124,48 Q152,58 164,86 L136,88 L48,88 Z" fill="#6f838f" stroke="#10161c" stroke-width="2.5"/><polygon points="12,56 44,36 58,56 42,74 14,68" fill="#8da4b0" stroke="#10161c" stroke-width="2.5"/><circle cx="32" cy="52" r="3" fill="#fae2a0"/></svg>`,
  bear:   `<svg viewBox="0 0 240 190" class="fill"><polygon points="62,126 52,184 86,184 96,128" fill="#6d8794" stroke="#10181f" stroke-width="3"/><polygon points="146,126 156,184 192,184 180,126" fill="#546b78" stroke="#10181f" stroke-width="3"/><path d="M54,96 Q74,38 148,46 Q210,56 214,114 Q210,144 166,144 L76,144 Q48,136 54,96 Z" fill="#8fabba" stroke="#10181f" stroke-width="3"/><polygon points="122,48 144,6 162,48" fill="#d9f4fc" stroke="#10181f" stroke-width="2.5"/><polygon points="22,86 68,62 88,96 64,126 18,112" fill="#b4cfd9" stroke="#10181f" stroke-width="3"/><circle cx="48" cy="86" r="4.5" fill="#e83d30"/></svg>`,
  verdandi:`<svg viewBox="0 0 180 200" class="fill"><circle cx="90" cy="86" r="68" fill="none" stroke="#c89b4b" stroke-width="5" stroke-dasharray="18,8"/><circle cx="90" cy="86" r="50" fill="none" stroke="#93c8e2" stroke-width="3" stroke-dasharray="10,6"/><polygon points="56,192 70,84 110,84 124,192" fill="#1e303b" stroke="#0d151a" stroke-width="2.5"/><circle cx="90" cy="60" r="18" fill="#d9cfc4" stroke="#0d151a" stroke-width="2.5"/><rect x="74" y="54" width="32" height="7" fill="#c89b4b"/></svg>`
};

// ---- Ergänzungen 1.0 ----
PORTRAITS.odr = `<svg viewBox="0 0 100 100" class="fill"><rect width="100" height="100" fill="#1c2226"/><polygon points="10,100 26,58 74,58 90,100" fill="#3d3a2c"/><circle cx="50" cy="40" r="18" fill="#d6b894"/><rect x="34" y="34" width="12" height="8" rx="2" fill="#93c8e2" stroke="#2a2016" stroke-width="2"/><rect x="54" y="34" width="12" height="8" rx="2" fill="#93c8e2" stroke="#2a2016" stroke-width="2"/><path d="M32,30 Q50,16 68,30" fill="none" stroke="#5a4630" stroke-width="5"/><circle cx="74" cy="66" r="9" fill="#c89b4b" stroke="#2a2016" stroke-width="2"/><circle cx="71" cy="64" r="2" fill="#1a1511"/><circle cx="77" cy="64" r="2" fill="#1a1511"/></svg>`;

SPRITES.automat = `<svg viewBox="0 0 150 190" class="fill"><rect x="40" y="56" width="70" height="78" rx="8" fill="#8a6a34" stroke="#2a1d0e" stroke-width="3"/><circle cx="75" cy="94" r="14" fill="#2c4e59" stroke="#f5d078" stroke-width="3"/><circle cx="75" cy="94" r="5" fill="#93c8e2"/><rect x="52" y="22" width="46" height="34" rx="6" fill="#a8823f" stroke="#2a1d0e" stroke-width="3"/><circle cx="75" cy="38" r="7" fill="#e05246"/><line x1="40" y1="74" x2="10" y2="44" stroke="#c9d6dc" stroke-width="5"/><line x1="110" y1="74" x2="140" y2="40" stroke="#c9d6dc" stroke-width="5"/><polygon points="52,134 44,184 62,184 66,134" fill="#5a4426" stroke="#2a1d0e" stroke-width="2.5"/><polygon points="84,134 88,184 106,184 98,134" fill="#5a4426" stroke="#2a1d0e" stroke-width="2.5"/></svg>`;
SPRITES.schuetze = `<svg viewBox="0 0 140 190" class="fill"><polygon points="56,126 44,184 60,184 68,128" fill="#1c1614" stroke="#0d0a08" stroke-width="2.5"/><polygon points="74,126 86,184 100,184 84,126" fill="#291f1b" stroke="#0d0a08" stroke-width="2.5"/><polygon points="46,60 94,60 98,132 42,132" fill="#30302a" stroke="#0d0a08" stroke-width="2.5"/><circle cx="70" cy="36" r="15" fill="#4a3d36" stroke="#0d0a08" stroke-width="2.5"/><line x1="8" y1="82" x2="62" y2="82" stroke="#6b4b2a" stroke-width="6" stroke-linecap="round"/><path d="M14,64 Q6,82 14,100" fill="none" stroke="#c9d6dc" stroke-width="3"/></svg>`;
SPRITES.waechter = `<svg viewBox="0 0 150 190" class="fill"><rect x="28" y="54" width="44" height="80" rx="6" fill="#b38a3e" stroke="#2a1d0e" stroke-width="3"/><polygon points="62,60 102,60 106,134 58,134" fill="#2c4452" stroke="#0d151a" stroke-width="2.5"/><circle cx="84" cy="36" r="15" fill="#c7d0d4" stroke="#0d151a" stroke-width="2.5"/><line x1="120" y1="186" x2="120" y2="14" stroke="#8a6a34" stroke-width="5"/><polygon points="112,14 128,14 120,0" fill="#e4f2f7"/><polygon points="66,134 60,184 76,184 80,134" fill="#1e303b"/><polygon points="88,134 92,184 108,184 100,134" fill="#1e303b"/></svg>`;

PORTRAITS.gunnar = `<svg viewBox="0 0 100 100" class="fill"><rect width="100" height="100" fill="#241c14"/><circle cx="50" cy="42" r="17" fill="#cbb79a"/><polygon points="12,100 26,62 74,62 88,100" fill="#3a3028"/></svg>`;
PORTRAITS.ragna = `<svg viewBox="0 0 100 100" class="fill"><rect width="100" height="100" fill="#1e1a16"/><circle cx="50" cy="42" r="17" fill="#cbb79a"/><polygon points="12,100 26,62 74,62 88,100" fill="#3a3028"/></svg>`;
PORTRAITS.eyvind = `<svg viewBox="0 0 100 100" class="fill"><rect width="100" height="100" fill="#1a1a18"/><circle cx="50" cy="42" r="17" fill="#cbb79a"/><polygon points="12,100 26,62 74,62 88,100" fill="#3a3028"/></svg>`;
PORTRAITS.toke = `<svg viewBox="0 0 100 100" class="fill"><rect width="100" height="100" fill="#1a1816"/><circle cx="50" cy="42" r="17" fill="#cbb79a"/><polygon points="12,100 26,62 74,62 88,100" fill="#3a3028"/></svg>`;
PORTRAITS.hrimnir = `<svg viewBox="0 0 100 100" class="fill"><rect width="100" height="100" fill="#1f1414"/><circle cx="50" cy="42" r="17" fill="#cbb79a"/><polygon points="12,100 26,62 74,62 88,100" fill="#3a3028"/></svg>`;
PORTRAITS.andvari = `<svg viewBox="0 0 100 100" class="fill"><rect width="100" height="100" fill="#12201f"/><polygon points="12,100 24,62 76,62 88,100" fill="#3a3a30"/><circle cx="50" cy="44" r="16" fill="#cbb79a"/><path d="M30,48 Q32,96 50,98 Q68,96 70,48 Q60,60 50,60 Q40,60 30,48 Z" fill="#d8d2c4"/><path d="M32,34 Q50,18 68,34 L66,28 Q50,10 34,28 Z" fill="#5a4a2a"/><circle cx="43" cy="42" r="2.2" fill="#93c8e2"/><circle cx="57" cy="42" r="2.2" fill="#93c8e2"/><circle cx="74" cy="80" r="5" fill="none" stroke="#f5d078" stroke-width="2.5"/></svg>`;
PORTRAITS.ylva = `<svg viewBox="0 0 100 100" class="fill"><rect width="100" height="100" fill="#1f1414"/><polygon points="10,100 24,58 76,58 90,100" fill="#2e2420"/><path d="M20,100 L30,60 L42,62 L34,100 Z" fill="#9e2a22"/><circle cx="50" cy="40" r="17" fill="#d4b090"/><path d="M30,44 Q28,14 50,14 Q72,14 70,44 Q66,26 50,26 Q38,26 34,44 Z" fill="#1a1412"/><path d="M38,46 L46,48 M54,48 L62,46" stroke="#3a2a22" stroke-width="2"/><path d="M36,34 L64,36" stroke="#2a2a2a" stroke-width="3" opacity=".4"/></svg>`;

function bgNidaSVG() {
  const cols = Array.from({ length: 11 }, (_, i) => { const x = 40 + i * 95; return `<rect x="${x}" y="70" width="34" height="380" fill="#1d1a16" stroke="#3a3020" stroke-width="2"/><rect x="${x - 6}" y="60" width="46" height="16" fill="#2a2418"/>`; }).join('');
  return `<svg viewBox="0 0 1024 576" preserveAspectRatio="xMidYMid slice" class="fill"><defs><linearGradient id="nd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#07090b"/><stop offset=".7" stop-color="#14181a"/><stop offset="1" stop-color="#0a1214"/></linearGradient></defs>
    <rect width="1024" height="576" fill="url(#nd)"/>${cols}<rect x="0" y="450" width="1024" height="126" fill="#0c1a1e"/><path d="M0,452 Q260,440 512,454 T1024,448" fill="none" stroke="#4e7880" stroke-width="2" opacity=".6"/>
    <circle cx="512" cy="240" r="60" fill="#e0b060" opacity=".08"/><path d="M470,300 L512,200 L554,300 Z" fill="none" stroke="#c89b4b" stroke-width="2" opacity=".4"/></svg>`;
}

// Szenen-Hintergrund nach Schlüssel. Liegt assets/szenen/<key>.jpg vor, wird das Bild darüber gelegt.
// Eigene Bilder für einzelne Szenen (Unterorte, Ereignisse). Fehlt ein Bild, bleibt das Bild des Ortes.
const SCENE_IMG = {
  skjoldvik_mulde: 'skj_mulde', skjoldvik_heilstube: 'skj_heilstube', skjoldvik_torvald: 'skj_tempel', skjoldvik_ylva: 'skj_suedhang', skjoldvik_tor: 'skjoldvik_tor', feuer_loeffel: 'feuer_loeffel', feuer_torvald: 'feuer_torvald', hrafnvik_depot: 'hrafnvik_depot', skjoldvik_flucht: 'skj_flucht', skjoldvik_speicher: 'skj_speicher', skjoldvik_tuer: 'skj_tuer', marsch1: 'zs_totenwache',
  hrafnvik_soren: 'hr_steg', hrafnvik_kufen: 'hr_kufen',
  kluft_arrival: 'kl_verschuettet', kluft_bror: 'kl_lager', kluft_spaeher: 'kl_spaeher', kluft_rune: 'kl_rune', kluft_schlucht: 'kl_schlucht', kluft_geroell: 'kl_geroell', kluft_ragna: 'kl_grauhuf',
  vindheimr_odr: 'vi_muehle', vindheimr_friedhof: 'vi_friedhof', vindheimr_werkstatt: 'vi_werkstatt',
  nebelkamm_arrival: 'ne_ankunft', nebelkamm_kuppel: 'ne_kuppel', nebelkamm_nadeln: 'ne_nadeln', nebelkamm_feuer: 'ne_feuer', nebelkamm_rand: 'ne_rand',
  nida_halle: 'ni_halle', nida_archiv: 'ni_archiv', nida_esse: 'ni_esse', nida_andvari: 'ni_andvari',
  spiegelsee_runa: 'sp_runa', spiegelsee_heilstube: 'sp_heilstube', spiegelsee_verdandi: 'sp_verdandi', akt1_ende: 'sp_ende'
};
// Szenenbilder vorab laden, damit beim Wechsel nichts nachlädt
const IMG_OK = {};
function preloadScenes() {
  // Erst das, was man sofort sieht; der Rest lädt einzeln im Hintergrund (schneller Start am Handy)
  const first = ['skjoldvik', 'prolog1', 'prolog2', 'prolog_eismeer', 'prolog_nacht', 'prolog_herd', 'prolog_mulde', 'prolog_krater', 'prolog4', 'prolog5', 'skj_mulde', 'skj_heilstube', 'skj_tempel', 'nordmauer'];
  const rest = ['zs_lager', 'kampf_schneefeld', 'raid', 'hrafnvik', 'kluft', 'vindheimr', 'nebelkamm', 'spiegelsee', 'nida', 'zs_lager'].concat(Object.values(SCENE_IMG),
    ['ev_koehler', 'ev_eisfischen', 'ev_baer', 'ev_sturm', 'ev_kraterspalt', 'ev_quelle'],
    ['skjoldvik', 'fjord', 'kluft', 'hochland', 'grat', 'nida', 'spiegelsee', 'schneefeld', 'boss', 'aquaedukt', 'vigridr', 'asenwacht', 'moor', 'hoehle', 'kliff', 'schrein'].map(r => 'kampf_' + r),
    ['skjoldvik', 'fjord', 'kluft', 'hochland', 'grat', 'boss', 'nida', 'spiegelsee', 'schneefeld', 'aquaedukt', 'asenwacht', 'gruft', 'vigridr', 'moor', 'sturm', 'hoehle', 'kliff', 'kliffmauer', 'schrein'].map(r => `kampf_${r}_fern`),
    [0, 1, 2, 3, 4, 5, 6, 7, 8, 10].map(i => 'etappe_' + i),
    ['a2_aquaedukt', 'a2_asenwacht', 'a2_geiselhalle', 'a2_saftkammer', 'a2_wachturm', 'a2_vigridr', 'a2_marsch', 'a2_moor', 'a2_hoehle', 'a2_kliff', 'a2_kliff_kamm', 'a2_kliff_mauer', 'a2_kliff_halle', 'a2_lager_voelker', 'key_wurzelschrein', 'key_uebergabe_1', 'key_uebergabe_2', 'key_uebergabe_3', 'key_uebergabe_4'],
    ['reise_terrassen', 'reise_eismeer', 'reise_hochpfad', 'reise_muehlenstrasse', 'reise_garten', 'reise_asenstrasse', 'reise_schwertreihen', 'reise_torfstich', 'reise_walstrand', 'key_a2_rohr', 'zs_a2_rohr']).filter(k => !first.includes(k));
  // Kampffiguren früh laden, damit im ersten Kampf keine Silhouette aufblitzt
  ['kaelen', 'hallvard', 'hallvard_ruestung', 'torvald', 'pluenderer', 'fackel', 'schuetze', 'hundemeister', 'frostwolf', 'baer', 'laeuterer', 'sonde', 'schildwaechter', 'klingenautomat', 'schleusenwaechter', 'schmiedeautomat', 'ketill', 'hrimnir', 'hrimnirs_garde', 'hrimnirs_jaeger', 'laeuterin', 'pluenderer_hauptmann', 'aschenwanderer', 'einherjar', 'messingwaechter', 'messing_brille', 'nebelgaenger', 'leitwolf', 'kampfhund', 'kesselhund']
    .forEach(k => { const im = new Image(); im.onload = () => { if (typeof FIG !== 'undefined' && !FIG[k]) FIG[k] = 'png'; }; im.src = `assets/gegner/${k}.png`; });
  const load = k => new Promise(res => { const im = new Image(); im.onload = () => { IMG_OK[k] = true; res(); }; im.onerror = res; im.src = `assets/szenen/${k}.jpg`; });
  first.forEach(load);
  setTimeout(async () => { for (const k of rest) await load(k); }, 2500);
}
// Detailbild über dem Ortsbild: erscheint nur, wenn die Datei existiert
function bgDetail(base, detail) {
  if (IMG_OK[detail]) return `<img class="bg-img" src="assets/szenen/${detail}.jpg" alt="">`;
  return bgFor(base) + `<img class="bg-img" src="assets/szenen/${detail}.jpg" alt="" onload="IMG_OK['${detail}']=true" onerror="this.remove()">`;
}
// Orte ohne eigenes Bild leihen sich einen passenden Stich (Marsch = die Karawane im Weiß)
const BG_ALIAS = { marsch: 'a2_marsch', lager: 'zs_lager' };
function bgFor(key) {
  if (key === 'marsch' && typeof G !== 'undefined' && G && G.station >= 5) key = 'a2_marsch';   // Akt II: eigenes Marschbild
  // Akt II: eigenes Bild, solange es fehlt, liegt der Ersatz darunter
  if (typeof A2_BG !== 'undefined' && A2_BG[key]) return bgFor(A2_BG[key]) + `<img class="bg-img" src="assets/szenen/${key}.jpg" alt="" onload="IMG_OK['${key}']=true" onerror="this.remove()">`;
  if (BG_ALIAS[key]) key = BG_ALIAS[key];
  let svg;
  if (key === 'skjoldvik' || key === 'nordmauer') svg = bgFjordSVG();
  else if (key === 'raid') svg = bgSnowBattleSVG('fire');
  else if (key === 'nebelkamm') svg = bgSnowBattleSVG('mirror');
  else if (key === 'spiegelsee') svg = bgSpiegelSeeSVG();
  else if (key === 'nida') svg = bgNidaSVG();
  else svg = bgSnowBattleSVG('pass');
  // Ist das Bild schon geladen, nur das Bild zeigen – so blitzt die alte Zeichnung nicht auf
  if (IMG_OK[key]) return `<img class="bg-img" src="assets/szenen/${key}.jpg" alt="">`;
  return svg + `<img class="bg-img" src="assets/szenen/${key}.jpg" alt="" onload="IMG_OK['${key}']=true" onerror="this.remove()">`;
}

// Porträt: SVG, darüber ein Bild aus assets/portraits/<id>.jpg, falls vorhanden (z. B. aus Gemini)
// Figuren verändern sich im Lauf der Reise: je nach Fortschritt und Entscheidungen gibt es Stufen.
// Datei assets/portraits/<id>_<stufe>.jpg; fehlt sie, wird die nächst niedrigere Stufe gezeigt.
function portraitStage(id) {
  if (typeof G === 'undefined' || !G) return 1;
  const f = G.flags || {}, k = G.knowledge || {}, far = (G.station || 0) >= 4;
  if (id === 'kaelen') return far ? 3 : (G.caravanActive ? 2 : 1);
  if (id === 'astrid') return f.astrid_rede ? 3 : (G.flags.buckel || G.relics.includes('schildbuckel') ? 2 : 1);
  if (id === 'bror') return far ? 3 : (f.saved_bror ? 2 : 1);
  if (id === 'odr') return G.companions.includes('odr') && far ? 2 : 1;
  if (id === 'ylva') return f.ylva === 'verschont' && (k.hrimnir_spur || far) ? 2 : 1;
  if (id === 'runa') return f.runa_trust ? 2 : 1;
  if (id === 'andvari') return f.andvari ? 2 : 1;
  return 1;
}
const PORTRAIT_OK = {};
// Blickrichtung (Wunsch des Entwicklers): Porträts stehen links und schauen zur Aktion, also nach rechts.
// Diese Bilder schauen von sich aus nach links und werden gespiegelt, bis es neue Bilder gibt.
const BLICK_LINKS = new Set(['soren', 'ketill', 'gunnar', 'ragna', 'torvald', 'andvari', 'astrid', 'hrimnir']);
// Blickregel für Gespräche: links stehende Figuren schauen nach rechts zur Mitte, rechts stehende nach links,
// die Figur in der Mitte schaut zum Spieler. Gespiegelt wird nur, wer von sich aus in die falsche Richtung schaut.
// Die freigestellten Gesprächsfiguren (A-19, 24.12.2026) schauen anders als die kleinen Köpfe: fast alle nach links. Nach vorn oder zueinander: nie spiegeln.
const FREI_RECHTS = new Set(['soren', 'ragna', 'freja']), FREI_VORN = new Set(['toke', 'bjarni', 'thorgest_ulla']);
function blickSpiegeln(id, platz) { return FREI_VORN.has(id) ? false : platz === 'links' ? !FREI_RECHTS.has(id) : platz === 'rechts' ? FREI_RECHTS.has(id) : false; }
// Bilder, auf denen die Sprecher schon zu sehen sind: scharf zeigen, keine Figur davorstellen
const MOMENT_BILD = new Set(['feuer_loeffel', 'feuer_torvald', 'skjoldvik_tor', 'skjoldvik_knoten', 'sp_nacht', 'sp_gunnar', 'sp_zeitluege', 'zs_loki', 'zs_egil', 'zs_rabe', 'zs_friedhof', 'zs_quotenbuch', 'zs_a2_drill', 'zs_a2_webstuhl', 'zs_a2_zelt', 'zs_a2_geisel', 'zs_a2_rohr']);
function figurFrei(id, platz) {
  return `<img class="frei${blickSpiegeln(id, platz) ? ' gespiegelt' : ''}" src="assets/portraits/frei/${id}.webp" alt="" onerror="this.outerHTML=portraitHTML('${id}')">`;
}
function portraitHTML(id) {
  const st = portraitStage(id);
  let src = `assets/portraits/${id}.jpg`;
  for (let n = st; n >= 2; n--) if (PORTRAIT_OK[`${id}_${n}`] !== false) { src = `assets/portraits/${id}_${n}.jpg`; break; }
  const fb = `assets/portraits/${id}.jpg`;
  return (PORTRAITS[id] || '') + `<img class="bg-img${BLICK_LINKS.has(id) ? ' gespiegelt' : ''}" src="${src}" alt="" onload="PORTRAIT_OK['${src.split('/').pop().replace('.jpg', '')}']=true" onerror="if(this.src.indexOf('${fb}')<0){PORTRAIT_OK['${src.split('/').pop().replace('.jpg', '')}']=false;this.src='${fb}'}else this.remove()">`;
}
