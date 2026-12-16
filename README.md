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

**Preise und Produktnamen kommen nicht aus diesem Projekt.** Sie kommen aus dem
FoodGenius-Shop des jeweiligen Standorts (Adressen in `config/shops.json`).

Ein GitHub-Ablauf (**Actions → „Karte holen“**) holt die Karte einmal am Tag
(14:20 UTC, also vor dem Pi-Update um 16:50) mit `scripts/fetch-menu.mjs` und speichert sie als

`public/data/zeven/menu.json`  
`public/data/sittensen/menu.json`

Gespeichert wird nur, wenn die neuen Daten plausibel sind (genug Gruppen, Artikel,
Pizzen mit Preis, Belag-Kategorien). Sonst bleibt der letzte gute Stand und der
Ablauf wird rot. Von Hand: in GitHub bei „Karte holen“ auf **Run workflow**, oder
lokal `npm run karte`.

Was woher kommt:

- **Pizzen, Salate, Beilagen, Dips, Getränke, Baguettes**: die Gruppen im Shop (nach Namen)
- **Beläge auf Screen 2**: die Extras der „Grundpizza“ im Shop (Soßen, Käse, Fisch & Fleisch,
  Gemüse & Obst, Plant Based). Die drei Preisklassen ergeben sich aus den Belag-Preisen.
- **Do-it-yourself-Baguette**: alle Zutaten mit einem Preis für die Größe „Baguette“
- **Symbole (vegan, vegetarisch, Fisch)**: Diäten und Allergene im Shop. Ohne Angabe kein
  Symbol; die Legende zeigt nur Symbole, die vorkommen. Rind/Schwein/Geflügel gibt es in
  FoodGenius nicht.
- **Banner „Angebot“ bei den Beilagen**: aktive Angebote im Shop

Die alte Version für `onlineshop.pizza-flitza.de` liegt zum Nachschlagen in
`src/composables/getData.alt-shop.js`.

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

Hinweis: Die Vorschau liest die Karte aus `public/data/`. Für den neuesten Stand vorher
`npm run karte` ausführen (holt die Karte direkt aus dem Shop).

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
| Überschriften und Infotexte Screen 2 (Grundpizza, Saucen-Hinweis, Größen Mini/Single/Jumbo) | `src/components/Screen2.vue` | Texte im `<template>` ändern |
| Überschriften Screen 3, Salat-Beschreibung, Getränke-Hinweis | `src/components/Screen3.vue` | Texte im `<template>` ändern |
| Hinweis „Zu jedem Baguette … ein Dip gratis“ (Screen 3, unter der Baguettes-Überschrift) | `src/components/Screen3.vue` | Text im Block mit `class="info-flag is-inline"` |
| Hinweis „inkl. Dressing gratis“ neben der Salate-Überschrift | `src/components/Screen3.vue` | Block mit `class="info-text"` in der Salate-Karte |
| Text unter „Kidsmenü“ auf Screen 1 | `src/components/Screen1.vue` | Steht fest im Template, **nicht** aus dem Shop. Ändert sich das Angebot, hier **und** im Shop anpassen. |
| Satz „Hier zwei Zutaten nach Belieben dazuwählen“ | `src/components/Screen3.vue` | Text im Block mit `class="diy-subline"` |
| Beschriftungen der Legende (vegan, Rind, …) | `src/components/LegendBar.vue` | Liste `legend` oben in der Datei – gilt für alle drei Bildschirme gleichzeitig |
| Allergen-Fußzeile | `Screen1.vue`, `Screen2.vue` und `Screen3.vue` | Gleicher Satz in der Leiste unten (`.bottom-bar`) – in **allen drei** Dateien anpassen |
| Name im Browser-Tab | `index.html` | `<title>Pizza Flitza</title>` |
| Buttons auf der Start-Übersicht | `src/components/Overview.vue` | Button-Beschriftungen (z. B. „Zeven Screen 1“). Die Zieladresse steht in `changeScreen('standort','nummer')` – `standort` ist `zeven` oder `sittensen`, `nummer` ist `1`, `2` oder `3` |

### Aussehen

| Ich will … | Datei | Was tun |
|------------|--------|---------|
| Hintergrundfarbe (dunkelrot) | `index.html` **und** `src/assets/pizza-flitza.webflow.css` | Farbwert `#681215` an **beiden** Stellen durch denselben neuen Wert ersetzen |
| Favicon (kleines Symbol im Tab) | Datei `favicon.png` im Projektordner | Bild ersetzen, Dateiname beibehalten |
| Aussehen von Legende, Tagesangebot-Banner, „Do It Yourself“-Block | `src/assets/pizza-flitza.custom.css` | Eigene Ergänzungen, die ein neuer Webflow-Export **nicht** überschreibt |

### Shop-Anbindung (nur wenn Kategorien oder Filter nicht mehr stimmen)

Datei: `src/composables/getData.js`

| Ich will … | Wo genau | Was tun |
|------------|----------|---------|
| Welche Shop-Kategorie welche Liste füllt | Objekt `ids` ganz oben (`zeven` / `sittensen`) | Die Zahlen sind die Kategorie-IDs aus dem Shop. Zeven und Sittensen können unterschiedliche IDs haben (z. B. Salat, Käse, Dips). |
| Pizza erscheint nicht auf Screen 1 | Shop-Verfügbarkeit **oder** Funktion `filterPizza()` | Screen 1 zeigt nur Pizzen, die laut Shop verfügbar sind. Zuerst im Onlineshop prüfen. |
| Belag-Preisstufen (die Punkte bei Mini / Single / Jumbo) | Im Shop: Gruppe **„versteckte Zutaten“**, Artikel **PK1**, **PK2**, **PK3** | Die Fallback-Zahlen in `prices_self_arrange` greifen nur, wenn diese Shop-Daten fehlen. |
| Bestimmte Artikel ausblenden (z. B. Namen mit „ Grund“) | Filter-Funktionen in derselben Datei | z. B. `filterSauce`, `filter_cheese`, `filter_meat_fish` – dort stehen die Namen, die weggelassen werden. |
| Getränke-Gruppen (Limo, Dosen, Säfte, Wasser, Weine) | Liste `drink_groups` | Der Shop liefert die Getränke ohne Gruppen. Zugeordnet wird über die Größe, bei Wasser zusätzlich über den Namen. Die Größe hängt sich automatisch an die Überschrift, z. B. „Dosen 0,33 l“. Die letzte Gruppe „Weitere“ fängt alles auf, was in keine passt – taucht sie auf dem Monitor auf, fehlt oben eine Gruppe. |
| Beilagen-Gruppen (Pizzabrötchen, Fingerfood) | Liste `side_dish_groups` | Zugeordnet wird über den Namen. Alles, was nicht „Pizzabrötchen“ oder „Pizzabrot“ heißt, landet in „Fingerfood“ – dort erscheint auch das Tagesangebot (Flitzastangen). |
| Spalte „Plant Based“ auf Screen 2 | `filter_plant_based()` | Sucht im Shop die Zutaten-Gruppe **„Plant Based“** über den Namen, weil sie je Standort woanders hängt (Zeven unter Käse, Sittensen unter versteckte Zutaten). Angezeigt werden nur Artikel mit Pizzapreis – Falafel gibt es laut Shop nur auf Salat und taucht deshalb nicht auf. |
| Kidsmenü steht extra statt in der Pizzaliste | `filterPizza()` | Erkannt am Namen („Kidsmen“). Soll es wieder mit in die Liste, die Abfrage dort entfernen. |

---

## Automatisches Verkleinern (nichts läuft mehr aus dem Bild)

Die Monitore können nicht scrollen. Damit auch bei neuen Pizzen oder Baguettes alles
sichtbar bleibt, misst jeder Bildschirm nach dem Laden seine eigene Höhe und
verkleinert den kompletten Inhalt so weit, bis er passt.

- Zuständig ist `src/composables/useFitToScreen.js`.
- Das Layout bleibt dabei exakt gleich, nur die Größe ändert sich.
- Geprüft wird **Höhe und Breite**: Spalten haben eine Mindestbreite (ihr
  längstes Wort plus Preis). Passt die nicht, würden sie aus ihrer grünen
  Karte ragen – dann verkleinert sich stattdessen die ganze Seite. Es muss
  also nichts von Hand nachgestellt werden, wenn neue Artikel dazukommen.
- **Je mehr Artikel im Shop stehen, desto kleiner wird die Schrift.** Wenn es am
  Monitor zu klein wird, hilft nur, im Shop Artikel zu entfernen oder auszublenden.

Damit möglichst wenig verkleinert werden muss, sind die Listen in die Breite
gezogen (in `src/assets/pizza-flitza.custom.css`):

| Bereich | Aufteilung |
|---------|------------|
| Pizzen (Screen 1) | vier Spalten statt drei, Größen als Punkte, Kidsmenü als Karte neben der Überschrift |
| Salate / Pizzabrötchen / Fingerfood / Dips (Screen 3) | nebeneinander, Salate doppelt so breit (längste Namen) |
| Getränke (Screen 3) | eine Spalte je Gruppe |
| Baguettes (Screen 3) | zwei Spalten, Überschrift oben neben der weißen Dressing-Notiz |

Wer hier etwas ändert: danach am Monitor prüfen, ob die Schrift größer oder
kleiner geworden ist. Mehr Spalten heißt kürzere Zeilen und damit meist größere
Schrift – aber nur so lange die Namen nicht anfangen umzubrechen.

---

## Pizzagrößen als Punkte (Screen 1)

Statt „Mini: / Single: / Jumbo:“ vor jedem Preis steht dort ein Punkt, der mit der
Pizza größer wird – dieselbe Idee wie die Größenkreise auf Screen 2. Was welcher
Punkt bedeutet, steht in der Leiste unten auf Screen 1.

Der Shop liefert die Preise **unsortiert und teils doppelt**. Damit auf dem Monitor
immer Mini, Single, Jumbo in dieser Reihenfolge und jede Größe nur einmal steht,
sortiert `sort_prices()` in `src/composables/getData.js` sie.

**Bei doppelten Preisen gilt der erste Preis aus dem Shop.** Steht bei einer Pizza
also ein falscher Preis, liegen im Shop zwei Preissätze – dort den alten löschen,
nicht hier etwas ändern. Größen, die keine Pizzagröße sind (z. B. Kidsmenü),
behalten ihren Namen aus dem Shop.

---

## Symbole und Legende (vegan, vegetarisch, Fisch, Fleisch)

Unten auf jedem Bildschirm steht eine Legende, die Symbole stehen hinter den
Produktnamen (Screen 1 bei den Pizzen, Screen 3 bei den Baguettes).

Die Einordnung wird **aus dem Shop abgeleitet**: Zu jeder Zutat sind dort
Zusatzstoffe hinterlegt (`Allergene` und `Freiwillig`). Daraus ergibt sich:

| Symbol | Woraus es kommt |
|--------|-----------------|
| Rind / Schwein / Geflügel | Zusatzstoff 34 / 35 / 36 an einer Zutat |
| Fisch & Meeresfrüchte | Zusatzstoff 23, 25 oder 27 an einer Zutat |
| vegetarisch | kein Fleisch/Fisch, aber Milch (21) oder Ei (22) |
| vegan | nichts davon |

**Wichtig:** Ist eine Zutat im Shop unbekannt, wird bewusst **kein** vegan/vegetarisch
angezeigt – lieber gar kein Symbol als ein falsches.

Fehlen im Shop die Zusatzstoffe (z. B. bei Thunfisch), greift die Liste
`additive_corrections` in `src/composables/getData.js`. Am besten die Zusatzstoffe
im Shop nachtragen, dann kann der Eintrag dort wieder raus.

---

## Zutaten, die der Shop nicht liefert

Manche Zutaten sind im Shop nur intern hinterlegt und stehen nicht in der JSON.
Früher stand deshalb ein `?` auf dem Monitor (z. B. beim Baguette Bruschetta).

Diese Namen stehen jetzt in `missing_ingredients` in `src/composables/getData.js`,
getrennt nach `zeven` und `sittensen`, weil dieselbe Id je Standort etwas
anderes bedeuten kann.

Kommt ein neues `?` dazu: im Shop nachsehen, wie der Artikel heißt, und die Id
mit Namen dort ergänzen.

---

## Tagesangebote (z. B. Flitzastangen montags)

Ein Artikel bekommt automatisch einen pulsierenden Banner bei den Beilagen, wenn er
**im Shop auf bestimmte Wochentage begrenzt** ist. Im Projekt muss dafür nichts
geändert werden.

- Im Shop beim Artikel die Verfügbarkeit auf den Wochentag setzen (1 = Montag … 7 = Sonntag).
- Der Artikel verschwindet dann aus der normalen Beilagen-Liste und erscheint an
  seinem Tag als Banner mit dem Hinweis „Nur montags“.
- Im Banner steht auch die **Beschreibung aus dem Shop** (bei den Flitzastangen
  z. B. „4 herzhaft mit Käse gefüllte Pizzastangen; mit Salami oder Schinken“).
  Ändert sich die Auswahl, wird der Text im Shop angepasst, nicht hier.
- Aktuell hat **nur Zeven** die Flitzastangen. Sollen sie auch in Sittensen laufen,
  müssen sie dort im Shop angelegt werden.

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
