// Orte, Koordinaten (Pixel auf 1376x768) & Routen-Segmente der Weltkarte.
const MAP_IMAGE_SRC = 'assets/urdgrund_karte.jpg';
// ==================== WORLD MAP LOCATIONS (PIXEL-EXACT ON 1376x768) ====================
const MAP_NODES = [
  {
    id: 'skjoldvik', name: 'Skjoldvik', x: 92, y: 366, actOrder: 0,
    day: 'Tag 1', dist: '0 km', region: 'Westfjorde · Vanen',
    dossierVisited: 'Heimat der letzten Vanen. Vierzig Jahre stationäre Wärme-Akkumulation durch den Urð-Keim formten hier ein eisfreies Fjord-Mikroklima mit Terrassen-Gerste und Fischfang. Am Abend von Tag 1 von Hrimnirs schnellem 40-Mann-Schlitten-Stoßtrupp aus Vígríðr überfallen.',
    dossierUnknown: 'Ausgangspunkt deiner Reise.'
  },
  {
    id: 'hrafnvik', name: 'Hrafnvik', x: 208, y: 190, actOrder: 1,
    day: 'Tag 6', dist: '75 km', region: 'Hrafnfjörðr · Küstenposten',
    dossierVisited: 'Windgepeitschter Handelsposten am äußeren Fjord. Heimat verbannter Küsten-Sippen – und des auffällig nervösen Händlers Soren, in dessen Lager Niflheim-Kohlemarken auftauchten.',
    dossierUnknown: 'Alter Handelsposten am Hrafnfjörðr. Seit der Vanen-Spaltung vor 14 Jahren gemieden.'
  },
  {
    id: 'kluft', name: 'Kluft-Brücke', x: 274, y: 224, actOrder: 2,
    day: 'Tag 14', dist: '165 km', region: 'Fjord-Pass',
    dossierVisited: 'Alte Basalt- und Seilbrücke über eine tiefe Eisschlucht. Hier lag der junge, verstoßene Jötunn Bror unter Geröll begraben.',
    dossierUnknown: 'Schmaler Übergang ins zerklüftete Vorland des Hochlands.'
  },
  {
    id: 'vindheimr', name: 'Vindheimr', x: 325, y: 258, actOrder: 3,
    day: 'Tag 21', dist: '245 km', region: 'Vorland des Urðar-Hochlands',
    dossierVisited: 'Verlassene Windmühlen-Siedlung am Fuß des Nebel-Kamms. Zuflucht des verbannten Nornen-Mechanikers Odr und seiner Uhrwerk-Eule.',
    dossierUnknown: 'Verlassene Mühlen am Fuß des steilen Hochlands.'
  },
  {
    id: 'nebelkamm', name: 'Nebel-Kamm', x: 356, y: 278, actOrder: 4,
    day: 'Tag 27', dist: '320 km', region: 'Aufstieg (+900 m)',
    dossierVisited: 'Steiler Terrassen-Aufstieg auf das +900 m hohe Urðar-Hochland. Gesäumt von geplünderten, aufgegebenen Außen-Kuppeln (Geister-Kuppeln) und dem schleichenden Weißen Webnebel.',
    dossierUnknown: 'Steiler Aufstieg zum terrassierten Hochland der Nornen (+900 m).'
  },
  {
    id: 'spiegelsee', name: 'Spiegel-See', x: 322, y: 358, actOrder: 5,
    day: 'Tag 32', dist: '380 km', region: 'Urðar-Hochland (+900 m) · Nornen',
    dossierVisited: 'Durch den Großen Dämpfer um -40 m abgesunkener, zugefrorener Kratersee. Die Nornen überleben hier von Tiefenfischen unter dem Eis, Pilzkellern und der zentralen Herz-Kuppel, hinter deren Panzerglas Verðandi sich zurückzog.',
    dossierUnknown: 'Sitz der Nornen auf dem Hochland. Gerüchte sprechen von einem abgesunkenen, zugefrorenen See.'
  },
  // Spoilerfreie Ferne Orte (erst in späteren Akten relevant, nur Legenden-Wissen!)
  {
    id: 'nidavellir', name: 'Eingang zu Niðavellir', x: 338, y: 478, actOrder: 99,
    day: 'Unbereist', dist: 'Südflanke', region: 'Geflutetes Zwergenreich',
    dossierVisited: '',
    dossierUnknown: 'Verschüttete Tore zu den alten Tiefenschmieden der Zwerge. Seit dem Großen Dämpfer vor Ragnarök unter Eiswasser begraben.'
  },
  {
    id: 'vigridr', name: 'Ödes Land (Vígríðr)', x: 672, y: 416, actOrder: 99,
    day: 'Unbereist', dist: 'Osten', region: 'Niemandsland',
    dossierVisited: '',
    dossierUnknown: 'Weites, zerrissenes Niemandsland zwischen dem Hochland und dem Ringgebirge. Nur Splittergruppen, Späher und verlorene Asen-Wachten wagen sich hinein.'
  },
  {
    id: 'niflheim', name: 'Niflheim · Hvergelmir', x: 788, y: 132, actOrder: 99,
    day: 'Unbereist', dist: 'Nordosten', region: 'Asche-Hallen',
    dossierVisited: '',
    dossierUnknown: 'Rußgeschwärzte Stollen und Bergfesten im hohen Nordosten. Von dort stammen die Plünderer, die Skjoldvik überfielen.'
  },
  {
    id: 'yggdrasil', name: 'Yggdrasil-Stumpf', x: 916, y: 390, actOrder: 99,
    day: 'Ziel der Odyssee', dist: '~1.350 km', region: 'Útgarð-Sperre (Ringgebirge)',
    dossierVisited: '',
    dossierUnknown: 'Hinter dem gewaltigen Ringgebirge ruht der verkohlte Wurzelstumpf des gefallenen Weltenbaums. Dort soll der Urð-Keim nach dem Saat-Eid der Vanen gepflanzt werden.'
  }
];

const ROUTE_SEGMENTS = [
  { from: 'skjoldvik', to: 'hrafnvik', path: 'M 92 366 Q 130 280 208 190' },
  { from: 'hrafnvik', to: 'kluft', path: 'M 208 190 Q 245 202 274 224' },
  { from: 'kluft', to: 'vindheimr', path: 'M 274 224 Q 302 240 325 258' },
  { from: 'vindheimr', to: 'nebelkamm', path: 'M 325 258 L 356 278' },
  { from: 'nebelkamm', to: 'spiegelsee', path: 'M 356 278 Q 368 335 322 358' }
];
