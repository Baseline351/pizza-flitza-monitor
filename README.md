# Pizza Flitza Monitor

Digitale Speisekarten für die Monitore in den Filialen **Zeven** und **Sittensen**.

Es gibt drei Bildschirme plus eine Startseite zum Auswählen:

| Screen | Inhalt |
|--------|--------|
| 1 | Pizzen / Empfehlungen des Hauses |
| 2 | Pizza selbst zusammenstellen (Beläge, Saucen, Preise) |
| 3 | Salate, Beilagen, Dips, Getränke, Baguettes |

---

## Wichtig: Shop vs. dieses Projekt

**Preise und Produktnamen kommen nicht aus diesem Projekt.** Sie werden live aus dem Onlineshop geladen:

`https://onlineshop.pizza-flitza.de/zeven/data/storeMenucard.json`  
`https://onlineshop.pizza-flitza.de/sittensen/data/storeMenucard.json`

Eine Pizza umbenennen, einen Preis ändern oder ein Produkt ein-/ausblenden: das macht man im **Onlineshop**, nicht hier.

In diesem Projekt ändert man nur Dinge, die **fest auf dem Monitor stehen** – Überschriften, Infotexte, Allergen-Hinweis, Farben, welche Shop-Kategorie auf welchem Screen landet.

---

## URLs am Monitor

Die Adresse enthält ein `#`. Das gehört dazu und darf nicht fehlen.

| Was man sehen will | URL (Beispiel) |
|--------------------|----------------|
| Start-Übersicht | `https://EURE-DOMAIN.de/` |
| Zeven, Screen 1 | `https://EURE-DOMAIN.de/#/zeven/1` |
| Zeven, Screen 2 | `https://EURE-DOMAIN.de/#/zeven/2` |
| Zeven, Screen 3 | `https://EURE-DOMAIN.de/#/zeven/3` |
| Sittensen, Screen 1 | `https://EURE-DOMAIN.de/#/sittensen/1` |
| Sittensen, Screen 2 | `https://EURE-DOMAIN.de/#/sittensen/2` |
| Sittensen, Screen 3 | `https://EURE-DOMAIN.de/#/sittensen/3` |

Lokal (zum Testen am Rechner) ist es dasselbe, nur mit `http://localhost:5173` statt der Domain.

---

## Einmal einrichten (am eigenen Rechner)

1. **Node.js** installieren: [https://nodejs.org](https://nodejs.org) (LTS-Version). Dabei wird auch `npm` mitinstalliert.
2. Den Projektordner in einem Terminal öffnen.
3. Abhängigkeiten installieren (nur einmal nötig, oder nach einem Update):

```bash
npm install
```

4. Die Vorschau starten:

```bash
npm run dev
```

5. Im Browser die angezeigte Adresse öffnen (meist `http://localhost:5173`).

Nach dem Speichern einer Datei aktualisiert sich die Vorschau von selbst. Zum Beenden im Terminal `Ctrl + C` drücken.

---

## Wie eine `.vue`-Datei aufgebaut ist

Die Bildschirm-Dateien liegen unter `src/components/` und haben drei Blöcke:

- **`<template>`** – das, was man auf dem Monitor sieht. **Hier ändert man Überschriften und Infotexte.**
- **`<script>`** – Technik/Logik. Nur anfassen, wenn weiter unten ausdrücklich steht, dass man dort etwas ändern soll.
- **`<style>`** – Aussehen. Besser nicht anfassen. Das Layout kommt aus den Webflow-CSS-Dateien.

Tipp: Im Editor nach einem Text suchen (meist `Cmd + F` / `Strg + F`), den Text ändern, speichern, in der Vorschau prüfen.

Anführungszeichen und spitze Klammern (`"` `'` `<` `>`) nicht löschen – nur den normalen Satz dazwischen austauschen.

---

## Wo man was ändert

### Texte auf den Bildschirmen

| Ich will … | Datei | Was tun |
|------------|--------|---------|
| Überschrift Screen 1 | `src/components/Screen1.vue` | Im `<template>` z. B. „Leckere Empfehlungen des Hauses“ ändern |
| Überschriften und Infotexte Screen 2 (Grundpizza, Zwiebeln gratis, Saucen-Hinweis, Größen Mini/Single/Jumbo) | `src/components/Screen2.vue` | Texte im `<template>` ändern |
| Überschriften Screen 3, Salat-Beschreibung, Getränke-Hinweis | `src/components/Screen3.vue` | Texte im `<template>` ändern |
| Hinweis zu Baguette-Dressings (unten links auf Screen 3) | `src/components/Screen3.vue` | Text im Block mit `class="info-flag"` |
| Allergen-Fußzeile | `Screen1.vue`, `Screen2.vue` und `Screen3.vue` | Gleicher Satz in der Leiste unten (`.bottom-bar`) – in **allen drei** Dateien anpassen |
| Name im Browser-Tab | `index.html` | `<title>Pizza Flitza</title>` |
| Buttons auf der Start-Übersicht | `src/components/Overview.vue` | Button-Beschriftungen (z. B. „Zeven Screen 1“). Die Zieladresse steht in `changeScreen('standort','nummer')` – `standort` ist `zeven` oder `sittensen`, `nummer` ist `1`, `2` oder `3` |

### Aussehen

| Ich will … | Datei | Was tun |
|------------|--------|---------|
| Hintergrundfarbe (dunkelrot) | `index.html` **und** `src/assets/pizza-flitza.webflow.css` | Farbwert `#681215` an **beiden** Stellen durch denselben neuen Wert ersetzen |
| Favicon (kleines Symbol im Tab) | Datei `favicon.png` im Projektordner | Bild ersetzen, Dateiname beibehalten |

### Shop-Anbindung (nur wenn Kategorien oder Filter nicht mehr stimmen)

Datei: `src/composables/getData.js`

| Ich will … | Wo genau | Was tun |
|------------|----------|---------|
| Welche Shop-Kategorie welche Liste füllt | Objekt `ids` ganz oben (`zeven` / `sittensen`) | Die Zahlen sind die Kategorie-IDs aus dem Shop. Zeven und Sittensen können unterschiedliche IDs haben (z. B. Salat, Käse, Dips). |
| Pizza erscheint nicht auf Screen 1 | Shop-Verfügbarkeit **oder** Funktion `filterPizza()` | Screen 1 zeigt nur Pizzen, die laut Shop verfügbar sind. Zuerst im Onlineshop prüfen. |
| Belag-Preisstufen (die Punkte bei Mini / Single / Jumbo) | Im Shop: Gruppe **„versteckte Zutaten“**, Artikel **PK1**, **PK2**, **PK3** | Die Fallback-Zahlen in `prices_self_arrange` greifen nur, wenn diese Shop-Daten fehlen. |
| Bestimmte Artikel ausblenden (z. B. Namen mit „ Grund“) | Filter-Funktionen in derselben Datei | z. B. `filterSauce`, `filter_cheese`, `filter_meat_fish` – dort stehen die Namen, die weggelassen werden. |

---

## Was man nicht anfassen sollte

- Die riesige auskommentierte Datenmenge in `src/composables/getData.js` (alte Testdaten)
- CSS-Dateien mit „Kopie“ im Namen (`src/assets/… Kopie.css`)
- Die Dateien unter `src/components/icons/`
- Den auskommentierten Alt-Code in `src/views/HomeView.vue`

---

## Online stellen (Deploy)

Wenn die Vorschau lokal gut aussieht:

```bash
npm run build
```

Danach den **Inhalt** des Ordners `dist` per FTP auf den Server legen (nicht den Ordner `dist` selbst als extra Ebene, sondern die Dateien darin).

Anschließend am Monitor die URLs mit `#/standort/screen` testen (siehe Tabelle oben).

---

## Wenn etwas kaputt geht

1. Die letzte Änderung rückgängig machen (Editor: Rückgängig, oder die Datei aus einer Sicherung holen).
2. Im Terminal nach einer roten Fehlermeldung schauen und sie notieren.
3. Häufige Ursache: ein Anführungszeichen oder eine spitze Klammer im Text versehentlich gelöscht.

Produktnamen und Preise, die „falsch“ auf dem Monitor stehen, liegen fast immer am Onlineshop, nicht an einer Datei hier.
