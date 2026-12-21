# Zatar Darmstadt – Website

Statische One-Page-Website (HTML/CSS/JS, kein Build nötig) für **Zatar – Arabische Küche & Patisserie**, Rheinstraße 46, 64283 Darmstadt.

## Struktur
| Datei | Inhalt |
|---|---|
| `index.html` | Startseite mit allen Abschnitten |
| `js/menu.js` | **Speisekarte** – Gerichte & Preise hier pflegen |
| `js/main.js` | Navigation, „Jetzt geöffnet“-Anzeige, Menü-Tabs, Karte |
| `css/style.css` | Design (Farben oben unter `:root`) |
| `impressum.html`, `datenschutz.html` | Pflichtseiten (Vorlagen) |

## Zweisprachig (Deutsch / Arabisch)
| Datei | Inhalt |
|---|---|
| `index.html`, `speisekarte.html`, `manakish-fatayer.html` | Deutsche Version |
| `ar/index.html`, `ar/speisekarte.html` | Arabische Version (`dir="rtl"`, eigener Ton für arabische Gäste; keine Erklärseite) |
| `css/rtl.css` | Spiegelungen für Rechts-nach-links + arabische Schriften (Reem Kufi / Noto Kufi Arabic) |
| `kunefe.html`, `ar/kunefe.html` | Künefe-Seite: 3D-Künefe über der Flamme, beim Scrollen Schicht für Schicht erklärt (`js/kunefe-scene.js`, `css/kunefe.css`) |
| `css/loader.css`, `js/loader.js` | Ladebildschirm + Sprachauswahl beim ersten Besuch (gemeinsam für beide Sprachen) |

- Erster Besuch: Nach dem Laden erscheint die Sprachauswahl. Die Wahl wird im Browser gespeichert (`localStorage: zatarLang`).
- Wer Arabisch gewählt hat, wird von der deutschen Startseite automatisch auf `/ar/` geleitet. Der Umschalter oben („العربية“ / „Deutsch“) ändert die gespeicherte Wahl.
- Speisekarte bleibt zentral in `js/menu.js` (arabische Felder: `ar`, `titleAr`, `introAr`).
- Vor dem Livegang: `hreflang`-Links auf absolute URLs mit eigener Domain umstellen.

## Lokal ansehen
```bash
npx http-server -p 5500
```

## Bildschirme im Restaurant (`bildschirme/`)
Vier 50-Zoll-Bildschirme (quer), von links: 1 Manakish · 2 Fatayer & Arabische Teller · 3 Pizza & Getränke · 4 Werbevideos.
- Vorschau aller vier nebeneinander mit Stil-Umschalter: `bildschirme/index.html`
- Starten am Mac: Doppelklick auf `bildschirme/starten.command` – startet den Webserver (Port 5500) und öffnet die vier Bildschirme in Chrome im Vollbild. Stil, Bildschirm-Positionen und Auswahl oben im Skript einstellen; `starten.command vorschau` öffnet nur die Übersicht. Beenden: Terminal-Fenster schließen oder Ctrl+C
- Je Bildschirm im Vollbild: `bildschirme/screen.html?nr=1` … `?nr=4`, Stil mit `&stil=cloud` (Pantone 11-4201 TCX „Cloud Dancer“, Wandfarbe, Logo schwarz-weiß), `olive` (Hausfarben, eigenes Layout: Goldrahmen wie eine gedruckte Karte, Gericht frei in der Mitte, Punktlinien zum Preis), `burgund` (tiefes Burgunderrot mit Gold) oder `creme` (Aufbau wie olive auf hellem Grund, Deutsch burgund, Arabisch schwarz)
- Gerichte und Preise kommen aus `js/menu.js`; Aufteilung, Standard-Stil und Videoliste in `bildschirme/config.js`; Videos nach `bildschirme/videos/`
- Fotos für die Seitenleiste (Bildschirm 1–3): nach `bildschirme/fotos/` legen und in `config.js` als `foto: "fotos/…"` eintragen – ohne Foto steht dort die Einleitung der Kategorie; in der Vorschau zeigt ein Platzhalter die Stelle
- Schriften nur auf den Bildschirmen (lokal in `bildschirme/schriften/`): Gambetta + Switzer (Fontshare, ITF Free Font License – Dateien nicht einzeln weitergeben) und Amiri fürs Arabische (SIL OFL); die Website bleibt bei Fraunces, Inter, Reem Kufi
- Nicht für Suchmaschinen (`noindex`, `robots.txt`)

## Vor dem Livegang – TODO

### Pflicht (rechtlich, vor dem Entfernen von `noindex`)
- [x] **Google Fonts lokal einbinden** (Fraunces, Inter, Reem Kufi, Noto Kufi Arabic in `fonts/`), Google-Fonts-Abschnitt aus `datenschutz.html` streichen – Abmahnrisiko (IP-Übertragung an Google). *Kann ohne Inhaber erledigt werden – bei der nächsten Änderung mitmachen.*
- [x] **Hoster in `datenschutz.html` nennen**: Platzhalter „[HOSTING-ANBIETER ERGÄNZEN]“ durch Cloudflare, Inc. (USA, EU-US Data Privacy Framework) ersetzen. *Bei der nächsten Änderung mitmachen.*
- [x] **„Alle Preise inkl. MwSt.“** unter die Speisekarte (DE + AR) – Preisangabenverordnung. *Bei der nächsten Änderung mitmachen.*
- [ ] **Impressum** vom Inhaber bestätigen lassen: Name, Anschrift (Rheinstraße 44–46 ist korrekt), Telefon, E-Mail, USt-ID / Steuernummer-Angabe, Rechtsform.
- [x] **Datenschutzerklärung** mit dem e-recht24-Generator (Gratis-Version, Quellenangabe bleibt drin) erstellt und an die Seite angepasst: keine Analyse-Tools, Cloudflare (DPF/AVV), lokale Schriften, Sprachwahl im localStorage, OpenStreetMap erst nach Klick, Aufsichtsbehörde Hessen. **Offen:** E-Mail-Platzhalter ersetzen (wie im Impressum), Inhaber liest gegen. Bei neuen Diensten (Formular, Google Maps, Statistik) Generator neu durchlaufen.
- [ ] **Kling-Lizenz klären**: Künefe-Video (`images/kunefe/d|m/`) stammt aus dem Kling-Gratis-Tarif (Wasserzeichen). Kommerzielle Nutzung prüfen, ggf. 1 Monat Kling bezahlen und ohne Wasserzeichen neu exportieren, dann Einzelbilder neu erzeugen.
- [ ] **Vegan-/Vegetarisch-Kennzeichnung** in `js/menu.js` vom Inhaber bestätigen lassen.
- [ ] Nur eigene oder lizenzierte Bilder verwenden (keine Lieferando-/Uber-Eats-/Google-Fotos).

### Sollte bald gemacht werden
- [x] **Allergene-Hinweis** („Informationen zu Allergenen erhalten Sie im Restaurant“) unter die Speisekarte (DE + AR). *Bei der nächsten Änderung mitmachen.*
- [x] Google-Bewertungen: Namen der Bewerter nur abgekürzt zeigen.
- [ ] **Domain**: `.de` bei INWX (Domaininhaber = Restaurant/Inhaber, Auto-Verlängerung an), Nameserver auf Cloudflare, Custom Domain im Worker eintragen. Bei Lieferando nach Übertragung von `zatar-darmstadt.de` fragen (läuft über takeaway.com), sonst `zatardarmstadt.de`.
- [ ] Danach: **QR-Code für die Tüten** (Ziel: Startseite der eigenen Domain, SVG + PNG, Fehlerkorrektur H), `og:image` und `canonical` auf die neue Domain setzen, `noindex` entfernen.

### SEO & GEO (Google und KI-Assistenten)
- [x] robots.txt, sitemap.xml (mit DE/AR-Verweisen), llms.txt (Kurzfassung für KI-Assistenten)
- [x] Titel/Beschreibungen mit Suchbegriffen (Manakish, Künefe, Darmstadt, vegan)
- [x] FAQ-Abschnitt auf der Startseite (DE + AR) mit FAQPage-Daten; Restaurant-Daten auf DE + AR; Speisekarte als Menu-Daten (automatisch aus js/menu.js)
- [ ] **Impressum-E-Mail** eintragen → danach `noindex` auf allen Seiten entfernen (Sperre der Testversion)
- [ ] **Google Search Console** + **Bing Webmaster Tools** (Bing speist ChatGPT-Suche): Domain bestätigen (TXT-Eintrag in Cloudflare), Sitemap einreichen
- [ ] **Google-Unternehmensprofil** (Inhaber): Website `https://zatar-restaurant.de`, Speisekarten-Link `/speisekarte`, Kategorien, Fotos, Öffnungszeiten prüfen
- [ ] Gleiche Angaben (Name, Adresse, Telefon, Zeiten, Website) überall: Apple Business Connect, Bing Places, Wolt, Uber Eats, Instagram, Facebook, Tripadvisor
- [ ] Lieferando-Seite `zatar-darmstadt.de` klären (konkurriert mit der eigenen Domain)
- [ ] Offene Fakten vom Inhaber für FAQ: Halal? Kartenzahlung? Sitzplätze/Barrierefreiheit? Parken?

### Inhalt
- [ ] **Fotos einfügen** (größter Effekt!): echte Bilder von Manakish, Fatayer, Laden, Inhaber in `images/` legen und die Platzhalter ersetzen (Hero, Signature-Karten, Geschichte).
- [ ] **Geschichte** im Abschnitt „Unsere Geschichte“ mit dem Inhaber abstimmen (aktuell Entwurf).
- [ ] **Speisekarte/Preise/Öffnungszeiten** bestätigen (Quelle: Wolt, Sept. 2026). Künefe-Preis fehlt noch.
- [ ] Ggf. **Süßspeisen/Patisserie** ergänzen (Instagram heißt „zatar.patisserie“).
- [ ] Google-Unternehmensprofil mit der Website verlinken.
