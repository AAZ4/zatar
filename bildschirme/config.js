/*
 * Bildschirme im Restaurant (4 × 50 Zoll, quer, Full HD oder 4K) – hier einstellen.
 *
 * Aufruf je Bildschirm:   bildschirme/screen.html?nr=1   (nr = 1 bis 4)
 * Design wählen:          &stil=cloud | olive | burgund | creme   (ohne Angabe gilt "stil" unten)
 *
 * Preise, Namen und Beschreibungen kommen aus js/menu.js (nur dort pflegen).
 */
window.ZATAR_SCREENS = {
  // Standard-Design, wenn in der Adresse kein &stil=… steht
  stil: "cloud",

  // Seite neu laden (Minuten) – so erscheinen geänderte Preise ohne Eingriff am Bildschirm
  neuLadenMinuten: 30,

  // Zeile unter dem Logo (Seitenleiste und Bildschirm 4)
  unterzeile: "Arabische Bäckerei & Küche",

  // Was auf welchem Bildschirm läuft (von links nach rechts).
  // foto: Bild für die Seitenleiste (am besten 4:5 hochkant, mind. 900 px breit) in bildschirme/fotos/ legen und eintragen,
  //       z. B. foto: "fotos/manakish.jpg". Ohne Foto steht dort die Einleitung der Kategorie.
  //       JPG = randloses Foto; PNG mit transparentem Hintergrund = freigestelltes Gericht mit Schatten.
  //       Stil „olive“/„creme“: Es dürfen auch mehrere sein, gern mit Beschriftung, z. B.
  //       foto: [{ bild: "fotos/a.png", name: "Zatar", ar: "زعتر" }, { bild: "fotos/b.png", name: "Sufiha", ar: "صفيحة" }]
  //       – sie stehen dann in der Mitte untereinander (die anderen Stile zeigen das erste).
  //       Stil F „teller“: die ersten zwei PNGs ragen oben links/rechts ins Bild (3. und 4. unten) – auch auf Bildschirm 2 und 3.
  // eckfotos (Bildschirm mit einer Kategorie, olive/creme): Fotos oder Videos für die Ecken oben links und rechts,
  //       z. B. eckfotos: ["fotos/links.png", { video: "fotos/rechts.mp4", nurIn: "creme", rand: "weich" }].
  //       In E (karten) zeigen die zwei Fotos eine Kachel: name = Gericht mit Preis, bereich = Kategorie mit „ab“-Preis.
  //       nurIn/nichtIn = nur in / nicht in diesen Stilen (gilt auch bei foto). Leer lassen = Ecken bleiben frei.
  bildschirme: {
    1: { bereiche: ["manakish"], spalten: 2, foto: [
      { bild: "fotos/manakisch-freigestellt.png", name: "Zatar", ar: "زعتر", nichtIn: "creme" },
      { bild: "fotos/sufiha-freigestellt.png", name: "Sufiha", ar: "صفيحة", nichtIn: "creme" }
    ],
    /* Stil D: Mitte = Video Handarbeit, Ecken oben = Manakish mit Dampf (links) und Ofen → Tüte (rechts).
       Zum Abschalten die jeweilige Zeile löschen; in A–C ändert sich nichts. */
    mitteVideo: { video: "fotos/manakisch-handarbeit.mp4", videoStil: "creme" },
    eckfotos: [
      { bild: "fotos/manakisch-freigestellt.png", video: "fotos/manakisch-dampf.mp4", nurIn: "creme" },
      { video: "fotos/ofen-tuete.mp4", nurIn: "creme", rand: "weich" }
    ] },
    // Bildschirm 2 und 3: Fotos in Stil F („teller“, in den Ecken) und E („karten“, in der linken Leiste)
    2: { bereiche: ["fatayer", "teller"], foto: [
      { bild: "fotos/fatayer-freigestellt.png", bereich: "fatayer", nurIn: ["teller", "karten"], klasse: "plate--dreieck" },
      { bild: "fotos/foul-freigestellt.png", name: "Foul mit Joghurt", nurIn: ["teller", "karten"] }
    ] },
    3: { bereiche: ["pizza", "drinks"], foto: [
      { bild: "fotos/pizza-freigestellt.png", bereich: "pizza", nurIn: ["teller", "karten"], klasse: "plate--rund" },
      { bild: "fotos/tee-freigestellt.png", name: "Schwarzer Tee", nurIn: ["teller", "karten"], klasse: "plate--flach" }   // flaches Querformat: kleiner, ganz sichtbar
    ] },
    4: { video: true }
  },

  // Instagram-Name für Bildschirm 4 (Text). Der QR-Code liegt als bildschirme/insta-qr.svg bei – bei neuem Namen neu erzeugen.
  instagram: "zatar.patisserie",

  // Werbevideos für Bildschirm 4: MP4-Dateien in den Ordner bildschirme/videos/ legen
  // und hier eintragen. Sie laufen nacheinander in Endlosschleife, ohne Ton.
  // Fehlt eine Datei, wird sie übersprungen; ohne Videos läuft eine Logo-Schleife.
  videos: [
    // "videos/werbung-1.mp4",
    // "videos/werbung-2.mp4"
  ],

  // Wird unten auf jedem Menü-Bildschirm angezeigt
  fusszeile: "Alle Preise in Euro inkl. MwSt."
};
