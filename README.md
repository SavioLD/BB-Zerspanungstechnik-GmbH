# BB Zerspanungstechnik – Karriereseite

Recruiting-Landingpage (Meta-Ad-Funnel) der **BB Zerspanungstechnik GmbH**,
Königsbach-Stein. Aufbau 1:1 nach der ALWA-Seite
(`saviold.github.io/alwa-gmbh`), im CI von BBZ.

Ausgeschriebene Stelle: **Zerspanungsmechaniker Automatendrehtechnik (m/w/d)** –
und ausschließlich diese. Keine weiteren Positionen, keine Initiativbewerbung,
kein Link auf andere Vakanzen (auch nicht auf `bbz-technik.de/jobs`).

## Inhalt

- `index.html` – die komplette Seite (self-contained, kein Build-Schritt)
- `bilder/` – Logo und Hero-Fotos (siehe „Bildmaterial")
- `.nojekyll` – GitHub Pages liefert die Dateien 1:1 aus

## Live schalten (GitHub Pages)

1. Repo-Settings → **Pages** → Source: **Deploy from a branch**, Branch: `main` / `/ (root)`
2. Nach ein paar Minuten unter `https://saviold.github.io/BB-Zerspanungstechnik-GmbH/` erreichbar

## Sektionen (wie ALWA)

Topbar · Sticky-CTA (mobil) · Hero · Trust-Band · Die Stelle · Warum BBZ ·
Ablauf · Mid-CTA · Bewerbungsformular · FAQ · Footer

**Benefits** stehen im Trust-Band direkt unter dem Hero (alle fünf), in der
Stellenkarte („Das bieten wir dir") und in der FAQ. „Warum BBZ" zeigt
Fakten zur Fertigung und eine Fotogalerie.

Es gibt bewusst **keine Einblend-Animation** für Inhalte. Die aus der
Vorlage übernommene Variante hielt Stellenkarte und Benefits unsichtbar, bis
man hinscrollte – in Vorschauen, Ganzseiten-Screenshots und In-App-Browsern
blieben die Flächen leer.

## Inhalte – nur Belegtes

Auf der Seite steht nur, was aus dem Auftrag oder von bbz-technik.de stammt:

| Inhalt | Quelle |
|--------|--------|
| Stelle, Aufgaben, K.-o.-Kriterium, Benefits | Auftrag |
| Citizen & Star, CNC-Lang-/Kurzdrehautomaten, ø 3–38 mm, Teilelängen bis 800 mm, Losgrößen 10–500.000, Werkstoffe, 2 Roboter-Arme (Mobile Cobot Station), 2 Laserbeschrifter | bbz-technik.de/fertigung |
| „CNC-Maschinenpark der neuesten Generation", hochpräzise Dreh- und Frästeile | bbz-technik.de/ueber-uns |
| ISO 9001 und ISO 14001 (Zertifikate gültig bis 10.04.2027) | bbz-technik.de/qualitaet-und-service |
| Bildunterschrift „Geschäftsführer Bernd Braun" | steht auf der Startseite direkt unter diesem Foto |
| Adresse, Telefon, E-Mail | Impressum/Kontakt |
| Einsatzort Königsbach-Stein (nicht Werk Jockgrim) | vom Auftraggeber bestätigt |

Nicht übernommen, weil nicht belegt: Arbeitszeitmodell (Vollzeit/Schicht),
Befristung, Gehalt, Reaktionszeiten.

## CI

Alles steht **ausschließlich** im `:root`-Block oben in `index.html`.

| Token | Wert | Quelle |
|-------|------|--------|
| `--brand` | `#0d418c` | Logo-Schriftzug „BBZ", Linkfarbe auf bbz-technik.de |
| `--gray` | `#808080` | Logo-Fadenkreuz und Unterzeile |
| `--brand-900` | `#0a2a57` | dunkle Abstufung des BBZ-Blaus (Hero, Footer, Headlines) |
| `--brand-soft` | `#e8eef6` | heller Blauton, so auch auf bbz-technik.de verwendet |
| `--f-display` | Tilt Warp | Headline-Schrift von bbz-technik.de (h1–h6) |
| `--f-body` | Mulish | Fließtext-Schrift von bbz-technik.de |

Gestaltung bewusst **blau-grau**. Der gelbe Balken kommt nur im Original-Logo
vor, nirgends sonst. Tilt Warp hat nur einen Schnitt – Headlines daher immer
`font-weight:400`, sonst rechnet der Browser ein künstliches Fett.

## Vorfilterung (Screening)

Vier Fragen, **eine pro Schritt**, danach die Kontaktdaten – 5 Schritte.
Vorgegeben war genau ein K.-o.-Kriterium. Die übrigen drei Fragen sind
klassische, stellentypische Punkte und bewusst **optional**: BBZ hat dafür
keine Mindestanforderung genannt, also wird darüber auch niemand aussortiert.

| # | Frage | Kategorie | Erfüllt bei |
|---|-------|-----------|-------------|
| 1 | Erfahrung an CNC-Langdrehautomaten | **Pflicht (K.-o.)** | „Ja, mehrere Jahre" oder „Ja, erste Erfahrung" |
| 2 | Abgeschlossene Ausbildung | optional | Zerspanungsmechaniker/in oder andere Metall-/Mechanik-Ausbildung |
| 3 | Programmieren | optional | „Ich programmiere und richte selbstständig ein" |
| 4 | Anfahrt nach Königsbach-Stein | optional | bis 50 km |

**Logik**

- **Pflichtfrage nicht erfüllt** → Bewerbung endet sofort, freundlicher
  Abschlusshinweis („passt aktuell leider nicht zum gesuchten Profil"),
  keine weiteren Schritte, **nichts geht an die Lead Table**. Es werden keine
  anderen Stellen angeboten.
- **Optionale Frage nicht erfüllt** → Bewerber kommt normal weiter, die
  Antwort wird übertragen und im Feld `nicht_erfuellt` mit dem Fragennamen
  als „nicht erfüllt" markiert (z. B. `"Ausbildung, Programmieren"`; alles
  erfüllt = `"–"`).

**Konfiguration** im `<script>` am Seitenende:

```js
var QUESTIONS = [
  { field:"langdreh_erfahrung", label:"Erfahrung CNC-Langdrehautomaten", pflicht:true  },
  { field:"ausbildung",         label:"Ausbildung",                      pflicht:false },
  …
];
```

Eine Frage auf Pflicht/optional umstellen: `pflicht:true|false`. Welche Antwort
als erfüllt gilt, steht direkt am Radio-Input als `data-ok="1"`.

- **Kein Lebenslauf-Upload, keine Dateianhänge.**
- **Nur berufsbezogene Kriterien** – keine Fragen zu Alter, Herkunft,
  Gesundheit, Religion oder Familienstand (AGG).
- Antwort antippen → nach 0,28 s automatisch nächster Schritt; „Zurück"
  behält die Antwort.

## Mobile Laufruhe

Beim Schrittwechsel ändert sich nur, welcher Schritt sichtbar ist. Es gibt
in der gesamten Seite **kein** `window.scrollTo`, **kein** `scrollIntoView`,
**kein** `focus()`, keinen Reload und keinen Hash-Wechsel.

Die Höhe hält ein Grid-Stapel: Alle Schritte und beide Abschlussansichten
liegen im selben Grid-Feld übereinander, unsichtbare nur per
`visibility:hidden`. Der Container ist damit immer so hoch wie der größte
Schritt – in jedem Schritt **exakt gleich**, ohne festen Pixelwert, der bei
Textänderungen veralten könnte. Auch beim Abschluss wird die Navigation nur
unsichtbar, nicht entfernt – die Karte schrumpft nicht.

Alle „Jetzt bewerben"-Buttons springen auf die Formularkarte selbst: am Handy
steht sie danach komplett unter der Topbar im Bild.

Gemessen im Browser (Chromium, Touch-Emulation), jeweils beide Wege –
qualifiziert bis zur Bestätigung und K.-o.-Abbruch:

| Viewport | scrollY / Karte / Weiter-Button über alle Schritte | Skript-Scroll/Focus | Topbar + Karte |
|----------|----------------------------------------------------|---------------------|----------------|
| 360 × 640 | konstant | 0 | 577 px |
| 375 × 667 | konstant | 0 | 578 px |
| 390 × 844 | konstant | 0 | 560 px |
| 414 × 896 | konstant | 0 | 560 px |

Ein Schritt passt damit auch auf 360 × 640 bei eingeblendeter Browserleiste
komplett ins Bild.

## Lead Table


**Seit 17.12.2026:** Bewerbungen gehen nicht mehr direkt an die Lead Table, sondern zuerst an den Ländle Kompass (Adresse je Stelle in `index.html`, dort unter „Stelle → Einrichtung“ zu sehen). Erst nach der Prüfung im Kompass gehen sie an den Kunden bzw. in die Lead Table. Der Text unten beschreibt die frühere direkte Anbindung.

Kachel-Webhook steht in `index.html` unter `WEBHOOK_URL`
(`tableID 6af4d6a4ba300709966ec60d`, `customerID 6af4d69163da9d872c5d38de`).
Gesendet wird **nur** bei abgeschlossener, qualifizierter Bewerbung –
K.-o.-Abbrüche verlassen die Seite nie.

Lead Table übernimmt alle Formularfelder und ordnet sie im Kampagnen-Mapping
zu. Die Feldnamen folgen der Konvention der bestehenden Anbindungen derselben
Agentur (ALWA, Schanbacher): `vorname`, `nachname`, `telefon`, `email` als
Kontaktfelder, alles Weitere als Zusatzfelder.

Payload – **jedes Feld genau einmal**, Vor- und Nachname getrennt, **kein**
kombiniertes `name` / `fullname` / `vollstaendiger_name`, und außer
`vorname`/`nachname` enthält kein Key das Wort „name":

```json
{
  "vorname": "Max",
  "nachname": "Mustermann",
  "telefon": "0151 23456789",
  "email": "max.mustermann@beispiel.de",
  "stelle": "Zerspanungsmechaniker Automatendrehtechnik (m/w/d)",
  "langdreh_erfahrung": "Ja, mehrere Jahre",
  "ausbildung": "Zerspanungsmechaniker/in",
  "programmieren": "Richte ein und passe bestehende Programme an",
  "anfahrt": "Bis 25 km",
  "nicht_erfuellt": "Programmieren",
  "datum": "11.11.2026",
  "datenschutz": "Ja (Einwilligung mit Absenden, Art. 6 Abs. 1 lit. a DSGVO)",
  "quelle": "Karriereseite BBZ",
  "seite": "https://…/?utm_source=…"
}
```

**Testeintrag (11.11.2026):** über den echten Formularablauf im Browser
gesendet – „Max Testeintrag", `0151 11122233`,
`max.testeintrag@example.com`, `seite` mit `utm_source=TESTEINTRAG-bitte-loeschen`.
Genau **ein** POST, Antwort **HTTP 200** mit Lead-ID
`6af4dc68ba3007099670a9c5`. Bitte in der Kachel prüfen, dass Name, Telefon
und E-Mail je einmal in der richtigen Spalte stehen, und den Eintrag danach
löschen.

Fehlerverhalten: Antwortet der Server mit einem Fehler, sieht der Bewerber
einen Hinweis und kann erneut absenden. Nur bei einem Netzwerk-/CORS-Problem
geht einmalig ein einfacher Request ohne Preflight raus (wie bei ALWA).

## Bildmaterial

| Datei | verwendet für | Quelle |
|-------|---------------|--------|
| `bilder/bbz-logo.jpg` | Topbar, Hero, Footer, Favicon | Original-Logo von bbz-technik.de, unverändert (162 × 95 px) |
| `bilder/hero.jpg` | Hero Desktop (2400 px breit) | Foto Maschinenhalle von bbz-technik.de |
| `bilder/hero-mobile.jpg` | Hero mobil (Hochformat-Ausschnitt) | dasselbe Foto |
| `bilder/stelle-langdreher.jpg` | Foto neben „Die Stelle" | bbz-technik.de (Mitarbeiter mit Drehteilen) |
| `bilder/einblick-citizen.jpg` | Galerie, großes Bild | bbz-technik.de (Geschäftsführer Bernd Braun am Citizen L20) |
| `bilder/einblick-pruefen.jpg` | Galerie | bbz-technik.de (Sichtprüfung mit der Lupe) |
| `bilder/einblick-cobot.jpg` | Galerie | bbz-technik.de (Roboter-Arm) |
| `bilder/einblick-team.jpg` | Galerie | bbz-technik.de (Mitarbeiter im BBZ-Shirt) |
| `bilder/einblick-drehteile.jpg` | Galerie | bbz-technik.de (Drehteile) |

Alle Fotos laden lazy und haben feste Abmessungen – beim Nachladen
verschiebt sich nichts, auch nicht das Formular weiter unten. Gebäudefotos
sind bewusst nicht dabei: Es ist nicht klar, welches Werk (Königsbach oder
Jockgrim) sie zeigen.

Das Logo auf der Website liegt nur in 162 × 95 px vor. Für Topbar und Footer
reicht das. Für die Creatives und die Facebook-Bilder (Schritt 2) wird eine
größere Datei gebraucht (SVG, PDF oder PNG ab ca. 1000 px Breite).

Die Fotos sind eine Übergangslösung aus dem Website-Material. Sobald das
eigene Bildmaterial im Repo liegt, können sie getauscht werden (Dateien mit
gleichem Namen ersetzen).

## Noch zu prüfen

- **„Wir melden uns persönlich"** (Hero, Ablauf, Formular) ist der
  Standard-Ablauf aus der ALWA-Vorlage – setzt voraus, dass jemand die Leads
  aus der Lead Table anruft oder anschreibt.
- Das Analytics-Snippet am Seitenende ist wie bei ALWA übernommen, mit
  `data-website-id="bbz_zerspanungstechnik"` – ID ggf. anpassen.
- Links zu Impressum und Datenschutz zeigen auf `bbz-technik.de/impressum`
  und `/datenschutz`.

## Creatives (Meta Ads) – anonym, Absender Fachkräftekompass

Die Anzeigen laufen **ohne Firmennamen** unter dem Absender
„Fachkräftekompass". Kein Firmenlogo, keine Ortsangabe genauer als „Raum
Pforzheim", keine Fertigungsdetails, über die man das Unternehmen finden
könnte. Das Skript bricht ab, sobald ein Firmenhinweis im Creative steht.

```bash
node creatives/build.cjs
```

| Datei | Format | Größe |
|-------|--------|-------|
| `fk-pop-post-4x5.png` / `fk-dreissig-post-4x5.png` | Post (Feed) 4:5 | 1080 × 1350 |
| `fk-pop-story-9x16.png` / `fk-dreissig-story-9x16.png` | Story/Reels 9:16 | 1080 × 1920 |
| `fk-pop-quer-1-91.png` / `fk-dreissig-quer-1-91.png` | Querformat 1,91:1 | 2400 × 1256 |

- **pop:** leuchtendes Akzentblau, riesiges „LANGDREHER GESUCHT!",
  freigestellter Mitarbeiter davor, Benefits als Pills, weißer Button
- **dreissig:** Nachtblau, gigantische blaue „30" hinter dem freigestellten
  Mitarbeiter, „TAGE URLAUB.", weitere Benefits als Chips, blauer Button
- Personen freigestellt mit rembg (`bilder/freigestellt/`, aus den
  anonymisierten Fotos)
- CI von der-fachkraefte-kompass.com: Nachtblau `#0F1B2D`, Akzent `#2B59C3`,
  Hellblau `#7FA2F0`/`#9DB8F5`, Schrift Plus Jakarta Sans
  (`creatives/fonts/`), Orbit-Linien aus dem Website-Hero
- Logo unverändert aus dem Seitenkopf übernommen:
  `bilder/fachkraefte-kompass-logo-hell.svg` / `-dunkel.svg`
- Fotos: von bbz-technik.de, **Firmen-Aufnäher auf den Shirts per Inpainting
  entfernt** → `bilder/website-anonym/`. Die Originale in `bilder/website/`
  bleiben unverändert.
- Werbetexte: `creatives/werbetexte.md` – ebenfalls anonym

**Achtung:** Die Karriereseite (`index.html`) ist weiterhin klar als BBZ
gebrandet. Wer auf die Anzeige klickt, sieht dort das Unternehmen.
