// Orte, Koordinaten (Pixel auf 1376x768) & Routen-Segmente der Weltkarte.
const MAP_IMAGE_SRC = 'assets/urdgrund_karte.jpg';
// ==================== WORLD MAP LOCATIONS (PIXEL-EXACT ON 1376x768) ====================
const MAP_NODES = [
  {
    id: 'skjoldvik', name: 'Skjoldvik', x: 280, y: 548, actOrder: 0,
    day: 'Tag 1', dist: '0 km', region: 'Westfjorde · Vanen',
    dossierVisited: 'Heimat der letzten Vanen. Vierzig Jahre stationäre Wärme-Akkumulation durch den Urd-Keim formten hier ein eisfreies Fjord-Mikroklima mit Terrassen-Gerste und Fischfang. Am Abend von Tag 1 von Hrimnirs schnellem 40-Mann-Schlitten-Stoßtrupp aus Vigrid überfallen.',
    dossierUnknown: 'Ausgangspunkt deiner Reise.'
  },
  {
    id: 'hrafnvik', name: 'Hrafnvik', x: 296, y: 126, actOrder: 1,
    day: 'Tag 5', dist: '75 km', region: 'Hrafnfjord · Küstenposten',
    dossierVisited: 'Windgepeitschter Handelsposten am äußeren Fjord. Heimat verbannter Küsten-Sippen – und des auffällig nervösen Händlers Soren, in dessen Lager Niflheim-Kohlemarken auftauchten.',
    dossierUnknown: 'Alter Handelsposten am Hrafnfjord. Seit der Vanen-Spaltung vor 14 Jahren gemieden.'
  },
  {
    id: 'kluft', name: 'Kluft-Brücke', x: 406, y: 402, actOrder: 2,
    day: 'Tag 12', dist: '165 km', region: 'Fjord-Pass',
    dossierVisited: 'Alte Basalt- und Seilbrücke über eine tiefe Eisschlucht. Hier lag der junge, verstoßene Jotunn Bror unter Geröll begraben.',
    dossierUnknown: 'Schmaler Übergang ins zerklüftete Vorland des Hochlands.'
  },
  {
    id: 'vindheimr', name: 'Vindheimr', x: 505, y: 245, actOrder: 3,
    day: 'Tag 19', dist: '245 km', region: 'Vorland des Urdar-Hochlands',
    dossierVisited: 'Verlassene Windmühlen-Siedlung am Fuß des Nebel-Kamms. Zuflucht des verbannten Nornen-Mechanikers Odd und seiner Uhrwerk-Eule.',
    dossierUnknown: 'Verlassene Mühlen am Fuß des steilen Hochlands.'
  },
  {
    id: 'nebelkamm', name: 'Nebel-Kamm', x: 535, y: 318, actOrder: 4,
    day: 'Tag 26', dist: '320 km', region: 'Aufstieg (+900 m)',
    dossierVisited: 'Steiler Terrassen-Aufstieg auf das +900 m hohe Urdar-Hochland. Gesäumt von geplünderten, aufgegebenen Außen-Kuppeln (Geister-Kuppeln) und dem schleichenden Weißen Webnebel.',
    dossierUnknown: 'Steiler Aufstieg zum terrassierten Hochland der Nornen (+900 m).'
  },
  {
    id: 'spiegelsee', name: 'Spiegel-See', x: 520, y: 446, actOrder: 5,
    day: 'Tag 30', dist: '380 km', region: 'Urdar-Hochland (+900 m) · Nornen',
    dossierVisited: 'Durch den Großen Dämpfer um -40 m abgesunkener, zugefrorener Kratersee. Die Nornen überleben hier von Tiefenfischen unter dem Eis, Pilzkellern und der zentralen Herz-Kuppel, hinter deren Panzerglas Verdandi sich zurückzog.',
    dossierUnknown: 'Sitz der Nornen auf dem Hochland. Gerüchte sprechen von einem abgesunkenen, zugefrorenen See.'
  },
  // Spoilerfreie Ferne Orte (erst in späteren Akten relevant, nur Legenden-Wissen!)
  {
    id: 'nidavellir', name: 'Eingang zu Nidavellir', x: 580, y: 515, actOrder: 99,
    day: 'Unbereist', dist: 'Südflanke', region: 'Geflutetes Zwergenreich',
    dossierVisited: '',
    dossierUnknown: 'Verschüttete Tore zu den alten Tiefenschmieden der Zwerge. Seit dem Großen Dämpfer vor Ragnarök unter Eiswasser begraben.'
  },
  {
    id: 'vigridr', name: 'Ödes Land (Vigrid)', x: 790, y: 420, actOrder: 99,
    day: 'Unbereist', dist: 'Osten', region: 'Niemandsland',
    dossierVisited: '',
    dossierUnknown: 'Weites, zerrissenes Niemandsland zwischen dem Hochland und dem Ringgebirge. Nur Splittergruppen, Späher und verlorene Asen-Wachten wagen sich hinein.'
  },
  {
    id: 'niflheim', name: 'Niflheim · Hvergelmir', x: 765, y: 160, actOrder: 99,
    day: 'Unbereist', dist: 'Nordosten', region: 'Asche-Hallen',
    dossierVisited: '',
    dossierUnknown: 'Rußgeschwärzte Stollen und Bergfesten im hohen Nordosten. Von dort stammen die Plünderer, die Skjoldvik überfielen.'
  },
  {
    id: 'yggdrasil', name: 'Yggdrasil-Stumpf', x: 1192, y: 378, actOrder: 99,
    day: 'Ziel der Odyssee', dist: '~1.350 km', region: 'Utgard-Sperre (Ringgebirge)',
    dossierVisited: '',
    dossierUnknown: 'Hinter dem gewaltigen Ringgebirge ruht der verkohlte Wurzelstumpf des gefallenen Weltenbaums. Dort soll der Urd-Keim nach dem Saat-Eid der Vanen gepflanzt werden.'
  }
];

const ROUTE_SEGMENTS = [
  { from: 'skjoldvik', to: 'hrafnvik', path: 'M 280 548 Q 330 420 315 300 Q 300 200 296 126' },
  { from: 'hrafnvik', to: 'kluft', path: 'M 296 126 Q 370 230 406 402' },
  { from: 'kluft', to: 'vindheimr', path: 'M 406 402 Q 430 300 505 245' },
  { from: 'vindheimr', to: 'nebelkamm', path: 'M 505 245 Q 540 280 535 318' },
  { from: 'nebelkamm', to: 'spiegelsee', path: 'M 535 318 Q 590 380 520 446' }
];
