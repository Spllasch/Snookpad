const $ = (s) => document.querySelector(s);

// ---------- Icons (eigene Linien-Icons, 24er Raster) ----------
const ICONS = {
  back: "m15 18-6-6 6-6",
  sidebar: "M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z|M9 3v18",
  undo: "M9 14 4 9l5-5|M4 9h11a5 5 0 0 1 0 10h-3",
  redo: "m15 14 5-5-5-5|M20 9H9a5 5 0 0 0 0 10h3",
  page: "M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9Z|M14 3v6h6|M8 13h8|M8 17h5",
  upload: "M12 15V3|m7 8 5-5 5 5|M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4",
  gear: "M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z|M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1Z",
  search: "M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14Z|m21 21-4.3-4.3",
  moon: "M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z",
  sun: "M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z|M12 2v2|M12 20v2|m4.9 4.9 1.4 1.4|m17.7 17.7 1.4 1.4|M2 12h2|M20 12h2|m6.3 17.7-1.4 1.4|m19.1 4.9-1.4 1.4",
  plus: "M12 5v14|M5 12h14",
  minus: "M5 12h14",
  fit: "m18 8 4 4-4 4|m6 8-4 4 4 4|M2 12h20",
  check: "M20 6 9 17l-5-5",
  trash: "M3 6h18|M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2|M19 6l-1 14a2 2 0 0 1-2 1H8a2 2 0 0 1-2-1L5 6|M10 11v6|M14 11v6",
  flow: "M4 4h6v5H4Z|M14 15h6v5h-6Z|M7 9v3a2 2 0 0 0 2 2h8v1",
  pen: "M12 20h9|M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z",
  marker: "m9 11-6 6v3h9l3-3|m22 12-4.6 4.6a2 2 0 0 1-2.8 0l-5.2-5.2a2 2 0 0 1 0-2.8L14 4",
  line: "M4 19C8 9 14 15 19 5|M14 5h5v5",
  eraser: "m7 21-4.3-4.3a1 1 0 0 1 0-1.4l9.6-9.6a1 1 0 0 1 1.4 0l5.6 5.6a1 1 0 0 1 0 1.4L13 21|M22 21H7|m5 11 9 9",
  text: "M4 7V4h16v3|M9 20h6|M12 4v16",
  note: "M15.5 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V8.5Z|M15 3v6h6",
  shapes: "M3 3h8v8H3Z|M13 7a4 4 0 1 0 8 0a4 4 0 1 0-8 0|M7 13l4.5 8h-9Z",
  lasso: "M7 22a5 5 0 0 1-2-4|M3.3 14A6.8 6.8 0 0 1 2 10c0-4.4 4.5-8 10-8s10 3.6 10 8-4.5 8-10 8a12 12 0 0 1-5-1|M5 18a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z",
  grip: "M9 6h.01|M15 6h.01|M9 12h.01|M15 12h.01|M9 18h.01|M15 18h.01",
  network: "M12 7a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z|M5 21a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z|M19 21a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z|M12 7v5|M5 17v-2a3 3 0 0 1 3-3h8a3 3 0 0 1 3 3v2",
  star: "M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.5 2.9 1-6.1-4.4-4.3 6.1-.9Z",
};
function icon(name) {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("aria-hidden", "true");
  svg.classList.add("ic");
  ICONS[name].split("|").forEach((d) => {
    const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    path.setAttribute("d", d);
    svg.append(path);
  });
  return svg;
}
document.querySelectorAll("[data-icon]").forEach((node) => node.prepend(icon(node.dataset.icon)));

// ---------- Einheitliche Dialoge: Titel, Fußzeile, Haupt- und Löschknopf ----------
function polishDialog(dialog) {
  if (dialog.querySelector(".pd, .dfoot")) return;
  const kids = [...dialog.children];
  if (kids[0]?.tagName === "P") kids[0].classList.add("dtitle");
  const buttons = [];
  for (let i = kids.length - 1; i >= 0 && kids[i].tagName === "BUTTON"; i--) buttons.unshift(kids[i]);
  if (!buttons.length) return;
  const cancel = buttons.find((b) => b.textContent === "Abbrechen"), actions = buttons.filter((b) => b !== cancel);
  const foot = document.createElement("div");
  foot.className = "dfoot";
  const title = kids[0]?.tagName === "P" ? kids[0].textContent.trim() : "";
  // Bestätigung zum Löschen: Knopf eindeutig benennen
  if (/lösch\w*\?$/i.test(title)) actions.forEach((b) => { if (b.textContent === "Ja") b.textContent = "Löschen"; });
  actions.forEach((b) => { if (/löschen/i.test(b.textContent)) b.classList.add("danger"); });
  // Auswahlmenüs (Titel ohne Fragezeichen oder viele Möglichkeiten) als Liste
  const form = dialog.querySelector("input, select, textarea");
  if (!form && (actions.length > 2 || (actions.length > 1 && title && !title.endsWith("?")))) {
    foot.classList.add("list");
    foot.append(...actions);
    if (cancel) foot.append(cancel);
  } else {
    const main_ = actions.at(-1);
    if (main_) main_.classList.add(main_.classList.contains("danger") ? "danger-fill" : "primary");
    if (cancel) { cancel.textContent = actions.length ? "Abbrechen" : "Schließen"; foot.append(cancel); }
    foot.append(...actions);
  }
  dialog.append(foot);
}
$("#pick").showModal = function () { polishDialog(this); HTMLDialogElement.prototype.showModal.call(this); };
const sheet = $("#sheet"), canvas = $("canvas"), paper = canvas.getContext("2d");
let ctx = paper;
// Handy-Ansicht: gilt nur auf schmalen Bildschirmen (gleiche Grenze wie css/08-handy.css)
const phone = matchMedia("(max-width: 700px)");

const APP_VERSION = "0.36.4";
const CHANGELOG = [
  { v: "0.36.4", date: "12.12.2026", behoben: ["Anmeldeseite: Die Katze blieb auf manchen Geräten gleich beim Öffnen stehen"] },
  { v: "0.36.3", date: "11.12.2026", besser: ["Anmeldeseite: Wer nicht mehr klickt, dem nimmt die Katze das Laufen wieder ab"] },
  { v: "0.36.2", date: "11.12.2026", besser: ["Anmeldeseite: Katze springt etwas höher, Hindernisse mit dunklem Rand besser zu sehen", "Selbst spielen ist fairer: genug Abstand zwischen Hindernissen, Sprung kurz vor der Landung wird vorgemerkt, nach einem Treffer läuft die Katze nach 3 Sekunden wieder von selbst; ohne Klick übernimmt nach 2,5 Sekunden die Automatik"], entfernt: ["Fische zum Einsammeln auf der Anmeldeseite"] },
  { v: "0.36.1", date: "11.12.2026", neu: ["Server aktualisiert sich selbst: neue server.js auf GitHub wird innerhalb von 15 Minuten übernommen (Admin › Server zeigt den Stand)"] },
  { v: "0.36.0", date: "11.12.2026", neu: ["Neue Anmeldung: die Snookpad-Katze läuft durch die Jahreszeiten, Wechsel alle 10 Sekunden", "2FA wird schon bei der Registrierung eingerichtet (Pflicht)", "Grüner/roter Punkt zeigt, ob Server und Datenbank erreichbar sind (Antwortzeit beim Drüberfahren)", "Konto: Liste der angemeldeten Geräte, jedes einzeln abmelden", "Admin: Seite „Server“ mit Zustand, Backups und Anmeldeprotokoll", "Tabellen-Papier mit echten Zellen: Text-Werkzeug oder Klick ohne Werkzeug, Enter/Tab springen weiter", "Ruhemodus mit schlafender Katze nach einstellbarer Zeit (Einstellungen › Darstellung)", "iPhone/iPad: dezenter Hinweis zum Installieren auf dem Home-Bildschirm"] },
  { v: "0.35.1", date: "11.12.2026", besser: ["Ohne Anmeldung erscheint sofort die Anmeldung statt kurz die App", "Schnellerer erster Aufruf: nur noch eine Skript- und eine Stildatei"] },
  { v: "0.35.0", date: "11.12.2026", neu: ["Benutzerverwaltung als Tabelle: Status, Rolle, 2FA, Registrierung, letzte Aktivität, Speicher", "Filter (wartend, ohne 2FA, gesperrt, Admins) und Sortierung per Klick auf die Spalte"] },
  { v: "0.34.0", date: "11.12.2026", neu: ["Sicherung exportieren lädt bei Anmeldung alle Daten direkt aus der Datenbank"] },
  { v: "0.33.0", date: "11.12.2026", neu: ["Registrierung direkt in Snookpad; neue Konten werden erst nach Freigabe aktiv", "Einstellungen › Benutzer (nur Admin): Registrierungen freigeben, Konten sperren, Passwort oder 2FA zurücksetzen, löschen"] },
  { v: "0.32.1", date: "11.12.2026", neu: ["Verbunden mit dem eigenen Snookpad-Server"] },
  { v: "0.32.0", date: "11.12.2026", neu: ["Anmeldung mit Zwei-Faktor-Authentifizierung (Authenticator-App) und eigener Snookpad-Server", "Notizen liegen auf dem Server, der Browser hält eine Kopie; offline weiterarbeiten, später automatisch abgleichen", "Einstellungen › Konto: Abgleich, Passwort ändern, abmelden, überall abmelden", "Auto-Update: neue Versionen werden automatisch übernommen"], besser: ["Feste Dateinamen im Projektordner"] },
  { v: "0.31.2", date: "11.12.2026", besser: ["Koordinatensystem ohne Zahlen, mit 5-mm-Karos und einem Strich je Zentimeter"] },
  { v: "0.31.1", date: "11.12.2026", neu: ["Papier „Koordinatensystem“ mit x- und y-Achse, Einteilung und Karos"], entfernt: ["Cornell-Papier (bestehende Seiten werden zum Koordinatensystem)"] },
  { v: "0.31.0", date: "11.12.2026", neu: ["Auswahl-Werkzeug (Lasso, Taste S): umkreisen oder antippen, verschieben, Größe ändern, umfärben, duplizieren, kopieren, ausschneiden, einfügen, löschen"], besser: ["Auto-Form sitzt jetzt als Schalter in der Stift-Leiste (Taste G bleibt)"] },
  { v: "0.30.0", date: "10.12.2026", neu: ["Formen-Werkzeug: 14 Formen (u. a. Rechteck, Kreis, Dreieck, Stern, Pfeil, Sprechblase, Zylinder, Wolke) aufziehen oder per Klick setzen, verschieben, Größe ändern, füllen", "Auto-Form oben in der Leiste: schiefe Linien werden gerade, gezeichnete Kreise, Dreiecke, Rechtecke usw. werden zu sauberen Formen", "Tastenkürzel F (Formen) und G (Auto-Form an/aus)"] },
  { v: "0.29.2", date: "10.12.2026", besser: ["Textfelder auf Handy und Tablet mit großem Griff zum Verschieben"] },
  { v: "0.29.1", date: "10.12.2026", behoben: ["Mit dem Finger ließ sich nicht schreiben: Der Finger zeichnet jetzt automatisch, bis einmal ein Stift benutzt wurde"], besser: ["Mit zwei Fingern zoomen bricht einen angefangenen Finger-Strich ab", "Post-its lassen sich auch im Scroll-Modus mit dem Finger bedienen", "Der Finger scrollt beim Reinzoomen auch seitlich"] },
  { v: "0.29.0", date: "10.12.2026", neu: ["Handy-Ansicht: Blatt in voller Breite, Werkzeuge als Symbole, Seitenleiste zum Einblenden, Einstellungen mit Reitern"] },
  { v: "0.28.0", date: "10.12.2026", neu: ["Snookpad lässt sich als App installieren (PWA), z. B. auf iPad und Android über den Browser", "Läuft nach dem ersten Öffnen auch ohne Internet"] },
  { v: "0.27.2", date: "10.12.2026", behoben: ["Post-its über das Blatt hinaus ziehen erzeugte neue Blätter; sie bleiben jetzt im Bereich der vorhandenen Blätter"] },
  { v: "0.27.1", date: "10.12.2026", besser: ["Neue Post-its sind größer (240 × 240 statt 180 × 180)"] },
  { v: "0.27.0", date: "10.12.2026", neu: ["Post-its in sechs Farben: Punkt oben links wechselt die Farbe"], besser: ["Post-its mit runden Ecken, weichem Schatten, Griff zum Verschieben und feineren Bedienelementen"] },
  { v: "0.26.0", date: "10.12.2026", neu: ["Nochmal auf das aktive Werkzeug klicken beendet es; ohne Werkzeug verschiebt Ziehen das Blatt"] },
  { v: "0.25.0", date: "10.12.2026", neu: ["Textfelder am Rand anfassen und verschieben"], besser: ["Textfelder mit abgerundetem blauem Rahmen, Papier bleibt sichtbar"] },
  { v: "0.24.1", date: "10.12.2026", behoben: ["Beim Schreiben im vergrößerten Blatt landete die Schrift an der falschen Stelle und das Blatt wurde verschoben"] },
  { v: "0.24.0", date: "10.12.2026", besser: ["Notizbücher mit 500+ Seiten öffnen und speichern deutlich schneller", "Gespeichert werden nur noch geänderte Notizbücher", "Code aufgeräumt und in übersichtliche Dateien aufgeteilt"], entfernt: ["Reste der alten Aufgaben-Funktion"] },
  { v: "0.23.2", date: "10.12.2026", besser: ["Standardnamen werden durchnummeriert: „Notizbuch Nr. 2 – 10.12.2026“"] },
  { v: "0.23.1", date: "10.12.2026", besser: ["Ohne Namen heißen neue Fächer, Ordner und Notizbücher z. B. „Notizbuch 10.12.2026“"] },
  { v: "0.23.0", date: "10.12.2026", neu: ["Designvorlagen mit einem Klick", "Papierfarbe, Ecken, Schrift und Dichte der Oberfläche einstellbar", "Darstellung als Datei teilen und laden"] },
  { v: "0.22.0", date: "10.12.2026", neu: ["Schnellsuche mit Strg + K: Fächer, Ordner, Notizbücher, Text auf Seiten, Termine, Noten und Befehle", "Bilder und Text mit Strg + V einfügen", "Rechtsklick auf das Blatt: Einfügen, Papier, Export und Seitenbefehle", "Papierkorb für gelöschte Notizbücher, Ordner und Fächer (30 Tage)", "Netzplan: Geräte rasten am Punktraster ein (Alt hält das Einrasten an)"], besser: ["Saubere Handschrift: geglättete, durchgehende Striche ohne Stufen"] },
  { v: "0.21.5", date: "10.12.2026", besser: ["Logo ist jetzt das Katzenfoto, auch als Tab-Symbol"] },
  { v: "0.21.4", date: "10.12.2026", besser: ["Neues Logo: getigerte Katze mit verschmitztem Blick"] },
  { v: "0.21.3", date: "10.12.2026", neu: ["Datum auf jedem Ordner, beim Anlegen und Bearbeiten änderbar"] },
  { v: "0.21.2", date: "10.12.2026", besser: ["Kalender: Monat und Jahr direkt auswählbar", "Aufgaben-Widget entfernt, Knopf oben rechts legt jetzt einen Termin an"] },
  { v: "0.21.1", date: "10.12.2026", besser: ["Netzwerkgeräte direkt im Netzplan-Werkzeug platzieren, ohne Werkzeugwechsel"] },
  { v: "0.21.0", date: "10.12.2026", neu: ["Netzplan-Werkzeug: Geräte mit Namen, Schnittstellen, IP-Adresse, Präfix und Gateway", "Netz, Broadcast und Hostbereich werden je Schnittstelle berechnet", "Kabel zwischen Schnittstellen (Kupfer, Glasfaser, WLAN), Geräte verschiebbar", "Ping-Simulation mit Hin- und Rückweg, Pfadanzeige und Fehlergrund"] },
  { v: "0.20.2", date: "10.12.2026", behoben: ["Nach dem Platzieren eines Stickers geht es automatisch zum vorherigen Werkzeug zurück; mit Umschalt mehrere setzen, Esc beendet den Modus"] },
  { v: "0.20.1", date: "10.12.2026", behoben: ["Gepunktete Linien funktionieren wieder (Namenskonflikt mit der Übersicht)", "Optionsleiste von Stift und Linie bleibt in einer Zeile"] },
  { v: "0.20.0", date: "10.12.2026", neu: ["Export als PDF oder Word (.docx): aktuelle Seite oder ganzes Notizbuch, getippter Text optional bearbeitbar in Word"], behoben: ["Seitenminiaturen zeigen das Papier der jeweiligen Seite"] },
  { v: "0.19.2", date: "10.12.2026", besser: ["Noten wieder mit Tendenz: 2+, 2, 2− usw."] },
  { v: "0.19.1", date: "10.12.2026", besser: ["Noten vereinfacht: Fach wählen, Note 1–6, Klassenschnitt und Notenspiegel", "Gewichtung, Tendenz und Übernahme der Notiz-Fächer entfernt"] },
  { v: "0.19.0", date: "10.12.2026", neu: ["Eigener Bereich „Noten“ mit Klassenfächern, Notentabelle und Vorlage für Note 1–6 mit Tendenz und Notenspiegel", "Widgets mit der Maus verschieben und in der Breite ziehen"], besser: ["Noten-Widget fasst die Fachschnitte zusammen und öffnet den Notenbereich"] },
  { v: "0.18.0", date: "10.12.2026", neu: ["Noten-Widget: Noten je Fach mit gewichtetem Schnitt, Klassenschnitt und Notenspiegel", "Übersicht anpassen: Widgets verschieben, ein- und ausblenden, Breite ändern"] },
  { v: "0.17.3", date: "10.12.2026", besser: ["Klick auf einen Kalendertag klappt alle Einträge direkt im Kalender auf, mit Termin und Aufgabe hinzufügen"] },
  { v: "0.17.2", date: "10.12.2026", besser: ["Kalender zeigt Titel der Einträge statt Punkte, dazu „+ N weitere“", "Tage mit Einträgen sind hervorgehoben"] },
  { v: "0.17.1", date: "10.12.2026", besser: ["Termin-Dialog vereinfacht: nur Titel, Datum und Fach"] },
  { v: "0.17.0", date: "10.12.2026", neu: ["Übersicht (Dashboard) als Startseite: Uhr mit Sekunden, Kalender, Aufgaben, nächste Termine, zuletzt bearbeitet", "Termine und Aufgaben je Fach, farbig markiert"] },
  { v: "0.16.1", date: "10.12.2026", besser: ["Neues Logo: Wels (Catfish) passend zum Namen Snookpad"] },
  { v: "0.16.0", date: "10.12.2026", neu: ["Logo für Snookpad, auch als Tab-Symbol", "Sechs Hintergrund-Farbwelten für das ganze Programm", "Zwölf Akzentfarben plus eigene Farbe"], besser: ["Knopf für Hell/Dunkel zeigt Mond bzw. Sonne"] },
  { v: "0.15.1", date: "10.12.2026", besser: ["Die App heißt jetzt Snookpad"] },
  { v: "0.15.0", date: "10.12.2026", neu: ["Tastenkürzel in den Einstellungen frei belegbar"], besser: ["Hauptknopf oben rechts passt zur Ansicht: „Neues Fach“ bzw. „Neuer Ordner“"], behoben: ["Farbfelder wieder kreisrund"] },
  { v: "0.14.0", date: "10.12.2026", besser: ["Einheitliche Linien-Icons statt Emojis", "Aufgeräumte Kopfzeile mit gruppierten Knöpfen", "Werkzeugleiste als gegliederte Gruppe mit Farbanzeige", "Alle Dialoge im selben Stil mit klaren Haupt- und Löschknöpfen", "Einheitliche Auswahlfelder"] },
  { v: "0.13.0", date: "10.12.2026", neu: ["Zoom mit Knöpfen, Strg + Mausrad, Strg + Plus/Minus und Zwei-Finger-Geste", "Radierer mit einstellbarer Größe und Vorschaukreis", "Eigene Sticker hochladen, in Ordnern sortiert"], besser: ["Radierer trifft genau den Bereich des Kreises"] },
  { v: "0.12.0", date: "10.12.2026", neu: ["Einstellungen: Darstellung, Schreiben, Seiten, Daten, Datenschutz", "Sicherung als Datei exportieren und importieren, mit Erinnerung", "Versionsprotokoll und Übersicht der Tastenkürzel", "Akzentfarbe, automatischer Dunkelmodus, Textglättung, Standardpapier und -schrift"], besser: ["Neue Notizbücher übernehmen das Standardpapier aus den Einstellungen"] },
  { v: "0.11.0", date: "09.12.2026", neu: ["Papier pro Seite statt pro Notizbuch", "Neuer Papierdialog mit Vorschau für Notizbuch, neue Seite und Papier ändern"], besser: ["Seitenübersicht in Blöcken je Notizbuch, auf- und zuklappbar"] },
  { v: "0.10.0", date: "09.12.2026", neu: ["Linie als Gerade oder Kurve mit Pfeilspitzen und Anfassern", "Text per Rechtsklick: Wörter markieren, formatieren und hervorheben", "Farbe und Name für Fächer und Ordner"], besser: ["Gerade und Kurve in einem Werkzeug"] },
  { v: "0.9.0", date: "08.12.2026", neu: ["Seitenminiaturen mit Seitenmenü: drehen, duplizieren, ausschneiden, einfügen, leeren", "Eigener Farbwähler mit Farbcode, Pipette und letzten Farben", "Ebenen Fächer, Ordner, Notizbücher, Seiten"], behoben: ["Schrift wird beim mehrfachen Drehen nicht mehr dauerhaft kleiner"] },
  { v: "0.8.0", date: "08.12.2026", neu: ["Post-its außerhalb des Papiers", "Import von PDF, Word, Excel und PowerPoint", "Mermaid-Diagramme"], besser: ["Schreiben nur auf dem Papier"] },
  { v: "0.7.0", date: "07.12.2026", neu: ["Textformatierung, Schriftarten, Ausrichtung", "Autokorrektur, Sticker, Netzplan-Papier, Stiftarten"] },
  { v: "0.1.0 bis 0.6.0", date: "07.12.2026", neu: ["Grundfunktionen: Zeichnen mit Druck, Radierer, Marker, Notizbücher und Seiten, automatisches Speichern, Vorlagen, Dark Mode, Datum"] },
];
const KEY_ACTIONS = [
  ["pen", "Stift", "P"], ["marker", "Marker", "M"], ["line", "Linie", "L"], ["shape", "Formen", "F"], ["snap", "Formerkennung ein/aus", "G"], ["eraser", "Radierer", "E"], ["lasso", "Auswahl (Lasso)", "S"], ["text", "Text", "T"],
  ["note", "Post-it", ""], ["sticker", "Sticker", ""], ["net", "Netzplan", ""],
  ["newItem", "Neues Notizbuch (in der Schreibansicht) bzw. neue Notiz", "N"], ["dark", "Hell / Dunkel umschalten", "D"],
  ["undo", "Rückgängig", "Strg+Z"], ["redo", "Wiederholen", "Strg+Y"], ["sidebar", "Seitenleiste ein/aus", "Strg+B"],
  ["zoomIn", "Vergrößern", "Strg++"], ["zoomOut", "Verkleinern", "Strg+-"], ["zoomReset", "Zoom 100 %", "Strg+0"],
  ["settings", "Einstellungen öffnen", "Strg+,"], ["search", "Schnellsuche", "Strg+K"],
];
const DEFAULT_KEYS = Object.fromEntries(KEY_ACTIONS.map(([id, , key]) => [id, key]));
// Hintergrund-Farbwelten: [hell, dunkel] je mit bar, edge, desk, paper
const TINTS = {
  lavender: { name: "Lavendel", chip: "#e6e4f5" },
  slate: { name: "Neutral", chip: "#e9ebef", light: ["#eef0f3", "#d3d8df", "#d6dae1", "#ffffff"], dark: ["#16181c", "#3a3f47", "#0c0d10", "#24272d"] },
  ocean: { name: "Ozean", chip: "#dfeaf6", light: ["#e9f1f9", "#c7d6e7", "#cfdced", "#ffffff"], dark: ["#111a24", "#304256", "#080d13", "#1d2938"] },
  mint: { name: "Mint", chip: "#dff2ea", light: ["#eaf5f0", "#c6ddd3", "#cde2d8", "#ffffff"], dark: ["#101c18", "#2f4a40", "#070e0c", "#1b2c26"] },
  sand: { name: "Sand", chip: "#f3ecdf", light: ["#f6f1e8", "#ddd2c0", "#e3d9c8", "#fffdf9"], dark: ["#1c1813", "#4a4033", "#0f0c09", "#2b251d"] },
  rose: { name: "Rosé", chip: "#f6e4ea", light: ["#f8eef1", "#e3ccd4", "#e8d2da", "#ffffff"], dark: ["#1d1418", "#4a3139", "#0f090c", "#2c1f25"] },
};
// Designvorlagen: setzen Design, Farbwelt, Akzent, Ecken und Papier auf einmal
const PRESETS = [
  { name: "Standard", theme: "light", tint: "lavender", accent: "", radius: "m", paperTone: "auto", dots: ["#f3f2fa", "#6c63d9", "#ffffff"] },
  { name: "Mitternacht", theme: "dark", tint: "slate", accent: "#7c9cff", radius: "m", paperTone: "auto", dots: ["#16181c", "#7c9cff", "#24272d"] },
  { name: "Ozean", theme: "light", tint: "ocean", accent: "#0284c7", radius: "l", paperTone: "white", dots: ["#e9f1f9", "#0284c7", "#ffffff"] },
  { name: "Wald", theme: "light", tint: "mint", accent: "#1f8a4c", radius: "m", paperTone: "cream", dots: ["#eaf5f0", "#1f8a4c", "#fbf6e9"] },
  { name: "Kaffee", theme: "light", tint: "sand", accent: "#9a5b2e", radius: "s", paperTone: "cream", dots: ["#f6f1e8", "#9a5b2e", "#fbf6e9"] },
  { name: "Rosé", theme: "light", tint: "rose", accent: "#db2777", radius: "l", paperTone: "white", dots: ["#f8eef1", "#db2777", "#ffffff"] },
  { name: "Nachtviolett", theme: "dark", tint: "lavender", accent: "#a855f7", radius: "l", paperTone: "auto", dots: ["#1c1b29", "#a855f7", "#272638"] },
  { name: "Klar und kantig", theme: "light", tint: "slate", accent: "#111827", radius: "s", paperTone: "white", dots: ["#eef0f3", "#111827", "#ffffff"] },
];
const PAPER_TONES = { auto: ["Wie Design", ""], white: ["Weiß", "#ffffff"], cream: ["Creme", "#fbf6e9"], gray: ["Hellgrau", "#f1f2f4"], dark: ["Dunkel", "#23252f"] };
const UI_FONTS = { system: ["Segoe UI (Standard)", '"Segoe UI Variable Text", "Segoe UI", system-ui, sans-serif'], calibri: ["Calibri", "Calibri, Carlito, sans-serif"], verdana: ["Verdana", "Verdana, sans-serif"], trebuchet: ["Trebuchet MS", '"Trebuchet MS", sans-serif'], georgia: ["Georgia", "Georgia, serif"], mono: ["Consolas", "Consolas, monospace"] };
const ACCENTS = ["#6c63d9", "#1d5fbf", "#0284c7", "#0f766e", "#1f8a4c", "#65a30d", "#d97706", "#ea580c", "#dc2626", "#db2777", "#9333ea", "#475569"];
const WIDGETS = { clock: "Uhr", calendar: "Kalender", next: "Nächste Termine", grades: "Noten", recent: "Zuletzt bearbeitet" };
const DEFAULT_LAYOUT = [
  { id: "clock", on: true, size: "s" }, { id: "calendar", on: true, size: "l" }, { id: "next", on: true, size: "s" },
  { id: "grades", on: true, size: "m" }, { id: "recent", on: true, size: "m" },
];
// Fehlende Widgets (aus neueren Versionen) hinten anfügen
const normalLayout = (list) => [...(list || []).filter((w) => WIDGETS[w.id]), ...DEFAULT_LAYOUT.filter((d) => !(list || []).some((w) => w.id === d.id))].map((w) => ({ ...w }));
const DEFAULTS = { theme: "light", accent: "", tint: "lavender", radius: "m", uiFont: "system", density: "normal", paperTone: "auto", side: 262, finger: "auto", idle: 5, penSeen: false, shapeSnap: false, smooth: 0, paper: "blank", rim: false, showDate: true, dateFormat: "short",
  online: true, netInfo: true, lang: "de", keys: { ...DEFAULT_KEYS }, layout: normalLayout(), font: "Calibri", size: 18, backupDays: 0, lastBackup: 0, seen: "" };
let settings = { ...DEFAULTS };
let agenda = { events: [], grades: [], subjects: [] };   // Termine und Noten der Übersicht
let homeView = "dash";
let stickerLib = { folders: [{ id: "own", name: "Eigene", items: [] }] };   // eigene Sticker in Ordnern
// Standardname mit Datum, z. B. „Notizbuch 10.12.2026“
const dateLabel = (iso) => (iso ? new Date(iso + "T00:00") : new Date()).toLocaleDateString("de-DE", { day: "2-digit", month: "2-digit", year: "numeric" });
// Fortlaufende Nummer je Ordner, Fach oder Fächerliste; die höchste vorhandene Nummer + 1
function autoName(kind, iso, siblings = []) {
  const re = new RegExp("^" + kind + " Nr\\. (\\d+)");
  const n = siblings.reduce((max, x) => Math.max(max, Number(re.exec(x.name || "")?.[1] || 0)), 0) + 1;
  return `${kind} Nr. ${n} – ${dateLabel(iso)}`;
}
const newPage = (n) => ({ name: autoName("Notizbuch"), items: [], undo: [], redo: [], template: settings.paper, margin: settings.rim });
const todayIso = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
const newSection = (n) => ({ name: autoName("Ordner"), list: [newPage(1)], date: todayIso() });
let books = [], book = null, section = null, page = null;
let tool = "pen", active = null, stroke = null, before = null, editor = null;
let db = null, timer = null;
