// ---------- Konfiguration ----------
// Adresse des Snookpad-Servers (ohne / am Ende). Leer lassen: Snookpad arbeitet ohne Anmeldung nur mit dem Speicher dieses Browsers.
// Nach einer Änderung hier immer auch die Version in grundlagen.js erhöhen, sonst behalten installierte Apps die alte Adresse.
const SERVER_URL = "https://aptoolvm.taile1381b.ts.net";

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

// ---------- Einstellungen ----------
function applySettings() {
  $("#snap").checked = !!settings.shapeSnap;   // Auto-Form in der Stift-Leiste
  const root = document.documentElement;
  const dark = settings.theme === "dark" || (settings.theme === "auto" && matchMedia("(prefers-color-scheme: dark)").matches);
  root.classList.toggle("dark", dark);
  if (settings.accent) {
    root.style.setProperty("--accent", settings.accent);
    root.style.setProperty("--soft", `color-mix(in srgb, ${settings.accent} 16%, var(--paper))`);
  } else { root.style.removeProperty("--accent"); root.style.removeProperty("--soft"); }
  const tint = TINTS[settings.tint]?.[dark ? "dark" : "light"];
  ["--bar", "--edge", "--desk", "--paper"].forEach((name, i) => (tint ? root.style.setProperty(name, tint[i]) : root.style.removeProperty(name)));
  root.style.setProperty("--line", tint ? tint[1] : "");
  if (!tint) root.style.removeProperty("--line");
  const sw = $("#dark");   // Mond im hellen, Sonne im dunklen Design
  if (sw) {
    sw.replaceChildren(icon(dark ? "sun" : "moon"));
    sw.title = (dark ? "Helles Design" : "Dunkles Design") + (settings.keys?.dark ? ` (${settings.keys.dark})` : "");
  }
  root.style.setProperty("--side", settings.side + "px");
  // Papierfarbe, Ecken, Schrift und Dichte
  const tone = PAPER_TONES[settings.paperTone]?.[1];
  if (tone) {
    root.style.setProperty("--sheet", tone);
    root.style.setProperty("--sheetInk", settings.paperTone === "dark" ? "#e8e9f0" : "#1f2230");
  } else { root.style.removeProperty("--sheet"); root.style.removeProperty("--sheetInk"); }
  ["s", "m", "l"].forEach((r) => root.classList.toggle("r-" + r, settings.radius === r));
  ["compact", "normal", "large"].forEach((d) => root.classList.toggle("d-" + d, settings.density === d));
  root.style.setProperty("--ui-font", (UI_FONTS[settings.uiFont] || UI_FONTS.system)[1]);
  $("#check").hidden = !settings.online;
  $("#lang").value = settings.lang;
  if (!editor) showFormat({ font: settings.font, size: settings.size });
  document.title = "Snookpad";
  showKeys();
  if (page && !$("#write").hidden) render();
  if (!$("#dash").hidden) renderDash();
}
matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () => { if (settings.theme === "auto") applySettings(); });

// ---------- Speichern (IndexedDB) ----------
const request = (r) => new Promise((ok, fail) => { r.onsuccess = () => ok(r.result); r.onerror = () => fail(r.error); });

function save() {
  if (!db) return;
  $("#state").textContent = "Speichert …";
  clearTimeout(timer);
  timer = setTimeout(write, 300);
}
function snapshot(withItems = true) {
  return {
    dark: document.documentElement.classList.contains("dark"),
    settings,
    stickers: stickerLib,
    trash,
    agenda,
    recent,
    books: books.map((b) => ({ ...b, list: b.list.map((s) => ({ ...s,
      list: s.list.map((p) => ({ id: p.id, name: p.name, ...(withItems ? { items: p.items } : {}), sheets: p.sheets, template: p.template, margin: p.margin, collapsed: p.collapsed, opened: p.opened })) })) })),
  };
}
// Jedes Notizbuch liegt als eigener Eintrag "page:<id>" in der Datenbank.
// Geschrieben werden nur Notizbücher, deren Inhalt sich geändert hat, und das gerade offene.
const savedItems = new WeakMap();
let storedIds = new Set();
const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
async function write() {
  clearTimeout(timer);
  if (!db) return;
  if (active !== null) return save();   // nie mitten in einem Strich speichern
  if (view === "pages" && !$("#write").hidden && active === null && !editor) refreshThumbs();
  const ids = new Set(), changed = [];
  books.forEach((b) => b.list.forEach((s) => s.list.forEach((p) => {
    if (!p.id || ids.has(p.id)) { p.id = newId(); savedItems.delete(p); }   // kopierte Notizbücher brauchen eine eigene id
    ids.add(p.id);
    if (p === page || savedItems.get(p) !== p.items) changed.push([p, p.items]);
  })));
  try {
    const tx = db.transaction("data", "readwrite"), data = tx.objectStore("data");
    changed.forEach(([p, items]) => data.put(items, "page:" + p.id));
    storedIds.forEach((id) => { if (!ids.has(id)) data.delete("page:" + id); });
    data.put(snapshot(false), "state");
    await new Promise((ok, fail) => { tx.oncomplete = ok; tx.onerror = tx.onabort = () => fail(tx.error); });
    changed.forEach(([p, items]) => savedItems.set(p, items));
    storedIds = ids;
    $("#state").textContent = "Gespeichert";
    cloudChanged();
  } catch { $("#state").textContent = "Speichern fehlgeschlagen"; }
}
// Gelesene Daten übernehmen, aus dem Browser oder vom Server. itemsOf liefert den Inhalt eines Notizbuchs.
function applyData(data, itemsOf) {
  books = data.books || [];
  books.forEach((b) => b.list.forEach((s) => s.list.forEach((p) => {
    if (!p.items) p.items = itemsOf(p.id) || [];   // ältere Speicherstände enthalten die Inhalte direkt
    p.undo = []; p.redo = [];
    if (p.template === "cornell") p.template = "graph";   // Cornell-Papier wurde durch das Koordinatensystem ersetzt
    if (p.items.some((i) => i.template === "cornell")) p.items = p.items.map((i) => i.template === "cornell" ? { ...i, template: "graph" } : i);
  })));
  settings = { ...DEFAULTS, ...(data.settings || { theme: data.dark ? "dark" : "light" }) };
  if (settings.paper === "cornell") settings.paper = "graph";
  if (typeof settings.finger === "boolean") settings.finger = settings.finger ? "on" : "auto";   // ältere Speicherstände
  settings.keys = { ...DEFAULT_KEYS, ...(settings.keys || {}) };
  settings.layout = normalLayout(settings.layout);
  recent = data.recent || [];
  stickerLib = data.stickers || stickerLib;
  trash = data.trash || [];
  purgeTrash();
  agenda = data.agenda || agenda;
  migrateGrades();
}
async function load() {
  let hadData = false;
  try {
    const open = indexedDB.open("notizen", 1);
    open.onupgradeneeded = () => open.result.createObjectStore("data");
    const opened = await request(open);
    const source = opened.transaction("data").objectStore("data");
    const [data, keys, values] = await Promise.all([request(source.get("state")), request(source.getAllKeys()), request(source.getAll())]);
    const stored = new Map(keys.map((key, n) => [key, values[n]]));
    if (data) {
      applyData(data, (id) => stored.get("page:" + id));
      allPages().forEach((p) => { if (stored.has("page:" + p.id)) { savedItems.set(p, p.items); storedIds.add(p.id); } });
      hadData = true;
    }
    db = opened;   // erst nach erfolgreichem Laden speichern
  } catch { alert("Speicher nicht verfügbar. Änderungen werden nicht gesichert."); }
  if (!hadData) settings.seen = APP_VERSION;   // frische Installation: kein Hinweis auf Neuerungen
  applySettings();
  showHome();
  cloudStart();   // mit Server: anmelden bzw. abgleichen
}

// ---------- Zeichnen ----------
const css = (name) => getComputedStyle(document.documentElement).getPropertyValue(name);

function paint(item, from = 1) {
  if (item.type === "cable") return paintCable(item);
  if (item.type === "paper") return;
  if (item.type === "curve") return paintCurve(item);
  if (item.rot && item.type !== "note" && !item.points && !item.pts) {   // gedrehte Objekte um ihre Mitte zeichnen
    const f = frame(item);
    ctx.save();
    ctx.translate(f.cx, f.cy);
    ctx.rotate(item.rot * Math.PI / 180);
    ctx.translate(-f.cx, -f.cy);
    paint({ ...item, rot: 0 });
    ctx.restore();
    return;
  }
  if (item.type === "note") return paintNote(item);
  if (item.type === "shape") return paintShape(item);
  if (item.type === "diagram" || item.type === "image") return paintDiagram(item);
  if (item.type === "pic") return paintPic(item);
  if (item.type === "cell") return paintCell(item);
  if (item.type === "text") {
    const base = item.color || css("--sheetInk");
    ctx.save();
    ctx.lineCap = "round";
    layout(item).lines.forEach((line) => line.segs.forEach((sg) => {
      const p = sg.p, x = lineLeft(item, line) + sg.x, top = item.y + line.y, y = top + line.h / 2 + 0.32 * line.size;
      if (p.hl) { ctx.globalAlpha = 0.5; ctx.fillStyle = p.hl; ctx.fillRect(x - 1, top + 2, sg.w + 2, line.h - 4); ctx.globalAlpha = 1; }
      ctx.fillStyle = ctx.strokeStyle = p.color || base;
      ctx.font = fontOf(p);
      ctx.textBaseline = "alphabetic";
      ctx.fillText(sg.text, x, y);
      ctx.lineWidth = Math.max(1, p.size / 14);
      if (p.underline) line_(x, y + p.size * 0.12, x + sg.w);
      if (p.strike) line_(x, y - p.size * 0.28, x + sg.w);
    }));
    ctx.restore();
    return;
  }
  if (item.type === "sticker") return paintSticker(item);
  const p = item.points, size = item.size || 1, type = item.type;
  ctx.save();
  ctx.lineCap = ctx.lineJoin = "round";
  ctx.strokeStyle = item.color || (type === "marker" ? "#ffc400" : css("--sheetInk"));
  if (type === "marker") ctx.globalAlpha = 0.4;
  if (onePath(item)) {                 // ein Pfad: gleichmäßig und ohne Überlappung
    ctx.lineWidth = size * { marker: 18, pencil: 2, brush: 8, pen: 3 }[type];
    if (type === "pencil") ctx.globalAlpha = 0.6;
    if (item.dash) ctx.setLineDash([0.1, ctx.lineWidth * 2.5]);
    smoothPath(item.straight ? p : smoothPoints(p));
    ctx.stroke();
  } else {                             // Breite folgt dem Stiftdruck: als gefüllte, geglättete Form
    ctx.fillStyle = ctx.strokeStyle;
    fillInk(smoothPoints(p), (q) => size * (type === "brush" ? 10 * (0.1 + 1.8 * q.f) : 3 * (0.3 + 1.4 * q.f)));
  }
  ctx.restore();
}
const onePath = (i) => i.type === "marker" || i.type === "pencil" || i.dash || i.straight;

// ---------- Saubere Handschrift ----------
// Punkte leicht glätten (gleitender Mittelwert), Druck mit, Anfang und Ende bleiben
const smoothCache = new WeakMap();
function smoothPoints(p) {
  if (p.length < 3) return p;
  const hit_ = smoothCache.get(p);
  if (hit_ && hit_.n === p.length) return hit_.out;
  let out = p;
  for (let pass = 0; pass < 2; pass++) {
    out = out.map((q, i) => {
      if (i === 0 || i === out.length - 1) return q;
      const a = out[i - 1], b = out[i + 1];
      return { x: (a.x + 2 * q.x + b.x) / 4, y: (a.y + 2 * q.y + b.y) / 4, f: ((a.f ?? .5) + 2 * (q.f ?? .5) + (b.f ?? .5)) / 4 };
    });
  }
  smoothCache.set(p, { n: p.length, out });
  return out;
}
// Linie durch die Punkte mit weichen Kurven statt Ecken
function smoothPath(p) {
  ctx.beginPath();
  ctx.moveTo(p[0].x, p[0].y);
  if (p.length < 3) { p.forEach((q) => ctx.lineTo(q.x, q.y)); if (p.length === 1) ctx.lineTo(p[0].x + 0.01, p[0].y); return; }
  for (let i = 1; i < p.length - 1; i++) ctx.quadraticCurveTo(p[i].x, p[i].y, (p[i].x + p[i + 1].x) / 2, (p[i].y + p[i + 1].y) / 2);
  ctx.lineTo(p.at(-1).x, p.at(-1).y);
}
// Strich mit wechselnder Breite als eine geschlossene Fläche mit runden Enden
function fillInk(p, widthOf) {
  if (p.length === 1 || (p.length === 2 && Math.hypot(p[1].x - p[0].x, p[1].y - p[0].y) < 0.5)) {
    ctx.beginPath(); ctx.arc(p[0].x, p[0].y, widthOf(p[0]) / 2, 0, 7); ctx.fill(); return;
  }
  const left = [], right = [];
  p.forEach((q, i) => {
    const a = p[Math.max(0, i - 1)], b = p[Math.min(p.length - 1, i + 1)];
    let dx = b.x - a.x, dy = b.y - a.y;
    const len = Math.hypot(dx, dy) || 1, r = widthOf(q) / 2;
    dx /= len; dy /= len;
    left.push({ x: q.x - dy * r, y: q.y + dx * r });
    right.push({ x: q.x + dy * r, y: q.y - dx * r });
  });
  const curve = (pts) => {
    for (let i = 1; i < pts.length - 1; i++) ctx.quadraticCurveTo(pts[i].x, pts[i].y, (pts[i].x + pts[i + 1].x) / 2, (pts[i].y + pts[i + 1].y) / 2);
    ctx.lineTo(pts.at(-1).x, pts.at(-1).y);
  };
  const end = p.at(-1), start = p[0];
  ctx.beginPath();
  ctx.moveTo(left[0].x, left[0].y);
  curve(left);
  ctx.arc(end.x, end.y, widthOf(end) / 2, Math.atan2(left.at(-1).y - end.y, left.at(-1).x - end.x), Math.atan2(right.at(-1).y - end.y, right.at(-1).x - end.x), true);
  const back = [...right].reverse();
  ctx.lineTo(back[0].x, back[0].y);
  curve(back);
  ctx.arc(start.x, start.y, widthOf(start) / 2, Math.atan2(right[0].y - start.y, right[0].x - start.x), Math.atan2(left[0].y - start.y, left[0].x - start.x), true);
  ctx.closePath();
  ctx.fill();
}
// Neu zeichnen höchstens einmal pro Bild
let renderQueued = false;
function queueRender() {
  if (renderQueued) return;
  renderQueued = true;
  requestAnimationFrame(() => { renderQueued = false; render(); });
}

function paintSticker(item) {
  const { kind, x, y, s: zoom = 1, name } = item;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(zoom, zoom);
  ctx.strokeStyle = ctx.fillStyle = css("--sheetInk");
  ctx.lineWidth = 2;
  const box = (a, b, w, h) => ctx.strokeRect(a, b, w, h);
  const circle = (a, b, r, from = 0, to = 7) => { ctx.beginPath(); ctx.arc(a, b, r, from, to); ctx.stroke(); };
  if (kind === "Router") {
    circle(0, 0, 28);
    line(-18, 0, 18, 0); line(0, -18, 0, 18);
    line(12, -5, 18, 0); line(12, 5, 18, 0); line(-12, -5, -18, 0); line(-12, 5, -18, 0);
  }
  if (kind === "Switch") { box(-38, -16, 76, 32); for (let a = -30; a < 30; a += 12) box(a, -4, 8, 8); }
  if (kind === "PC") { box(-28, -28, 56, 38); line(0, 10, 0, 22); line(-16, 22, 16, 22); }
  if (kind === "Laptop") { box(-26, -22, 52, 34); line(-38, 22, 38, 22); line(-38, 22, -26, 12); line(38, 22, 26, 12); }
  if (kind === "Server") { box(-20, -30, 40, 60); [-18, -6, 6].forEach((b) => line(-12, b, 12, b)); circle(0, 20, 3); }
  if (kind === "Firewall") {
    box(-32, -24, 64, 48);
    [-8, 8].forEach((b) => line(-32, b, 32, b));
    line(0, -24, 0, -8); line(-16, -8, -16, 8); line(16, -8, 16, 8); line(0, 8, 0, 24);
  }
  if (kind === "Cloud") {
    ctx.beginPath();
    ctx.arc(-20, 6, 16, 1.57, 4.4); ctx.arc(-4, -8, 20, 3.4, 5.6); ctx.arc(20, 4, 18, 4.5, 1.57);
    ctx.closePath(); ctx.stroke();
  }
  if (kind === "Access Point") { box(-24, 8, 48, 16); line(0, 8, 0, -6); [10, 20].forEach((r) => circle(0, -8, r, 3.8, 5.6)); }
  if (kind === "Drucker") { box(-30, -6, 60, 26); box(-18, -28, 36, 22); box(-18, 10, 36, 20); }
  ctx.font = (name ? "600 " : "") + '14px "Segoe UI", sans-serif';
  ctx.textAlign = "center";
  ctx.textBaseline = "top";
  ctx.fillText(name || kind, 0, 34);
  ctx.font = '11px Consolas, "Courier New", monospace';
  ctx.globalAlpha = 0.85;
  infoLines(item).forEach((t, i) => ctx.fillText(t, 0, 53 + i * 13));
  ctx.restore();
}

function textStyle(i) {
  const size = i.size || 18;
  return { size, lh: Math.round(size * 1.33),
    font: `${i.italic ? "italic " : ""}${i.bold ? "bold " : ""}${size}px "${i.font || "Segoe UI"}", sans-serif` };
}

// Breite des Textkastens und Einzug einer Zeile je nach Ausrichtung
const layouts = new WeakMap();
const baseProps = (i) => ({ font: i.font || "Segoe UI", size: i.size || 18, bold: !!i.bold, italic: !!i.italic, underline: !!i.underline, strike: !!i.strike, color: "", hl: "" });
const fontOf = (p) => `${p.italic ? "italic " : ""}${p.bold ? "bold " : ""}${p.size}px "${p.font}", sans-serif`;
function propsAt(item, at) {
  const p = baseProps(item);
  (item.marks || []).forEach((m) => { if (at >= m.s && at < m.e) Object.assign(p, m.set); });
  return p;
}
// Zeilen und Abschnitte gleicher Formatierung samt Maßen
function layout(item) {
  if (layouts.has(item)) return layouts.get(item);
  paper.save();
  const lines = [];
  let at = 0, h = 0, w = 0;
  (item.text || "").split("\n").forEach((row) => {
    const segs = [], base = baseProps(item);
    let x = 0, size = row ? 0 : base.size;
    for (let i = 0; i < row.length;) {
      const p = propsAt(item, at + i), key = JSON.stringify(p);
      let j = i + 1;
      while (j < row.length && JSON.stringify(propsAt(item, at + j)) === key) j++;
      paper.font = fontOf(p);
      const width = paper.measureText(row.slice(i, j)).width;
      segs.push({ s: at + i, text: row.slice(i, j), p, x, w: width });
      x += width;
      size = Math.max(size, p.size);
      i = j;
    }
    lines.push({ start: at, segs, w: x, size, h: Math.round(size * 1.33), y: h });
    h += lines.at(-1).h;
    w = Math.max(w, x);
    at += row.length + 1;
  });
  paper.restore();
  const result = { lines, w, h };
  layouts.set(item, result);
  return result;
}
const boxWidth = (item) => Math.max(item.w || 0, layout(item).w);
const lineLeft = (item, line) => item.x + indent(item, boxWidth(item), line.w);

// Papier einer Seite: eigenes Papier oder das der letzten Seite davor, sonst das des Notizbuchs
const paperMaps = new WeakMap();
function specOf(p, n) {
  let map = paperMaps.get(p.items);
  if (!map) {
    map = {};
    p.items.forEach((i) => { if (i.type === "paper") map[Math.round(i.y / STEP)] = i; });
    paperMaps.set(p.items, map);
  }
  for (let m = n; m >= 0; m--) if (map[m]) return map[m];
  return p;
}
function setSheetPaper(n, template, margin) {
  remember(page.items);
  page.items = [...page.items.filter((i) => !(i.type === "paper" && Math.round(i.y / STEP) === n)), { type: "paper", y: n * STEP, template, margin }];
}

// Zeichenposition unter einem Punkt (unverdrehte Koordinaten) oder -1
function charIndexAt(item, pt) {
  const L = layout(item), line = L.lines.find((l) => pt.y >= item.y + l.y && pt.y < item.y + l.y + l.h);
  if (!line) return -1;
  paper.save();
  let x = lineLeft(item, line), found = -1;
  for (const sg of line.segs) {
    paper.font = fontOf(sg.p);
    for (let i = 0; i < sg.text.length && found < 0; i++) {
      const wide = paper.measureText(sg.text[i]).width;
      if (pt.x >= x && pt.x < x + wide) found = sg.s + i;
      x += wide;
    }
  }
  paper.restore();
  return found;
}
const wordAt = (item, idx) => {
  for (const m of item.text.matchAll(/\S+/g)) if (idx >= m.index && idx < m.index + m[0].length) return [m.index, m.index + m[0].length];
  return null;
};
// Rechtecke eines Zeichenbereichs (für Hervorhebung)
function spanRects(item, s, e) {
  const rects = [];
  paper.save();
  layout(item).lines.forEach((line) => line.segs.forEach((sg) => {
    const a = Math.max(s, sg.s), b = Math.min(e, sg.s + sg.text.length);
    if (a >= b) return;
    paper.font = fontOf(sg.p);
    const x0 = paper.measureText(sg.text.slice(0, a - sg.s)).width, x1 = paper.measureText(sg.text.slice(0, b - sg.s)).width;
    rects.push({ x: lineLeft(item, line) + sg.x + x0, y: item.y + line.y, w: x1 - x0, h: line.h });
  }));
  paper.restore();
  return rects;
}
const indent = (item, box, width) => item.align === "right" ? box - width : item.align === "center" ? (box - width) / 2 : 0;

// Blätter untereinander: W x H je Blatt, GAP Abstand
const SIDE = 200, W = 800, H = 1130, GAP = 20, STEP = H + GAP;
let k = 1, ox = 0, zoom = 1;
const cache = new WeakMap();
// Unverdrehter Rahmen eines Objekts: Mitte und Größe
function frame(item) {
  if (item.type === "text") {
    const w = boxWidth(item), h = layout(item).h;
    return { cx: item.x + w / 2, cy: item.y + h / 2, w, h };
  }
  if (item.type === "sticker") return { cx: item.x, cy: item.y, w: 90 * (item.s || 1), h: 90 * (item.s || 1) };
  const x = item.x ?? (W - item.w) / 2;
  return { cx: x + item.w / 2, cy: item.y + item.h / 2, w: item.w, h: item.h };
}
function unrotate(item, pt) {
  const f = frame(item), a = -item.rot * Math.PI / 180, dx = pt.x - f.cx, dy = pt.y - f.cy;
  return { x: f.cx + dx * Math.cos(a) - dy * Math.sin(a), y: f.cy + dx * Math.sin(a) + dy * Math.cos(a) };
}
function bounds(item) {
  if (item.type === "cable") {   // folgt den Geräten, daher nicht zwischenspeichern
    const e = cableEnds(item);
    return e ? [Math.min(e[0].y, e[1].y), Math.max(e[0].y, e[1].y)] : [-1e6, -1e6];
  }
  if (cache.has(item)) return cache.get(item);
  if (item.type === "paper") return [item.y, item.y + H];
  if (item.rot && item.type !== "note" && !item.points && !item.pts) {
    const f = frame(item), half = (item.rot % 180 ? f.w : f.h) / 2;
    return [f.cy - half, f.cy + half];
  }
  if (item.type === "note") return [item.y, item.y + item.h];
  if (item.type === "sticker") return [item.y - 35, item.y + 52 + infoLines(item).length * 13];
  if (item.type === "diagram" || item.type === "image" || item.type === "pic" || item.type === "shape" || item.type === "cell") return [item.y, item.y + item.h];
  const ys = item.points ? item.points.map((p) => p.y) : item.pts ? item.pts.map((p) => p.y) : [item.y, item.y + layout(item).h];
  const result = ys.reduce((r, y) => [Math.min(r[0], y), Math.max(r[1], y)], [Infinity, -Infinity]);
  if (item !== stroke && item !== curveDraft) cache.set(item, result);
  return result;
}

const line_ = (x1, y, x2) => line(x1, y, x2, y);
function line(x1, y1, x2, y2) {
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
}
function drawTemplate(top, spec = page) {
  const type = spec.template || "blank";
  ctx.save();
  ctx.translate(0, top);
  const tone = spec.tone || css("--line");   // Vorschau nutzt kräftigere Linien
  ctx.strokeStyle = tone;
  ctx.lineWidth = spec.tone ? (type === "grid" || type === "graph" ? 1.5 : 4) : 1;
  const rows = (gap, from = gap, to = H - 1) => { for (let y = from; y <= to; y += gap) line(0, y, W, y); };
  if (type === "lined") rows(32, 96);
  if (type === "grid") {
    rows(20);
    for (let x = 20; x < W; x += 20) line(x, 0, x, H);
  }
  if (type === "dots") {
    ctx.fillStyle = tone;
    for (let y = 24; y < H; y += 24) for (let x = 24; x < W; x += 24) ctx.fillRect(x - 1, y - 1, spec.tone ? 7 : 3, spec.tone ? 7 : 3);
  }
  if (type === "table") {
    for (let y = 80; y <= 1040; y += 48) line(40, y, 760, y);
    for (let x = 40; x <= 760; x += 180) line(x, 80, x, 1040);
  }
  if (type === "graph") {   // Koordinatensystem: 5-mm-Karos, Achsen mit Pfeil, Strich jeden Zentimeter
    const mm = W / 210, step = 5 * mm, cx = 21 * step, cy = 30 * step;   // A4: 210 mm breit; Achsen liegen auf Karolinien
    for (let x = cx % step; x < W; x += step) line(x, 0, x, H);
    for (let y = cy % step; y < H; y += step) line(0, y, W, y);
    ctx.strokeStyle = ctx.fillStyle = css("--sheetInk");
    ctx.lineWidth = spec.tone ? 6 : 1.6;
    line(30, cy, W - 24, cy);
    line(cx, H - 30, cx, 24);
    const head = (x, y, dx, dy) => {   // Pfeilspitze in Richtung (dx, dy)
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x - dx * 14 - dy * 6, y - dy * 14 - dx * 6);
      ctx.lineTo(x - dx * 14 + dy * 6, y - dy * 14 + dx * 6);
      ctx.closePath();
      ctx.fill();
    };
    head(W - 20, cy, 1, 0);
    head(cx, 20, 0, -1);
    if (!spec.tone) {
      ctx.lineWidth = 1.2;
      const cm = 10 * mm;
      for (let x = cx - cm; x > 40; x -= cm) line(x, cy - 5, x, cy + 5);
      for (let x = cx + cm; x < W - 40; x += cm) line(x, cy - 5, x, cy + 5);
      for (let y = cy - cm; y > 40; y -= cm) line(cx - 5, y, cx + 5, y);
      for (let y = cy + cm; y < H - 34; y += cm) line(cx - 5, y, cx + 5, y);
      ctx.font = "italic 17px Cambria, Georgia, serif";
      ctx.textBaseline = "top";
      ctx.textAlign = "right";
      ctx.fillText("x", W - 26, cy + 10);
      ctx.textAlign = "left";
      ctx.fillText("y", cx + 12, 18);
    }
  }
  if (type === "net") {
    ctx.fillStyle = tone;
    for (let y = 40; y < H; y += 40) for (let x = 40; x < W; x += 40) ctx.fillRect(x - 1, y - 1, spec.tone ? 7 : 3, spec.tone ? 7 : 3);
  }
  if (type === "mindmap") {
    const bubble = (x, y, rx, ry) => { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, 7); ctx.fillStyle = css("--sheet"); ctx.fill(); ctx.stroke(); };
    ctx.lineWidth = 2;
    const nodes = [[170, 250], [630, 250], [130, 565], [670, 565], [170, 880], [630, 880]];
    nodes.forEach(([x, y]) => line(400, 565, x, y));
    nodes.forEach(([x, y]) => bubble(x, y, 100, 55));
    bubble(400, 565, 140, 80);
  }
  if (spec.margin) {
    ctx.strokeStyle = "#d9534f";
    ctx.lineWidth = 1;
    line(80, 0, 80, H);
  }
  ctx.restore();
}

// Maßstab bei 100 %: Blatt mit Ablage passt in die Breite, auf dem Handy nur das Blatt
const fitScale = (w) => phone.matches ? (w - 16) / W : Math.min(1, w / (W + 2 * SIDE));
// Gezeichnet wird nur der sichtbare Ausschnitt, auch bei vielen Blättern
function render() {
  if (!page) return;
  const dpr = devicePixelRatio || 1, w = sheet.clientWidth, h = sheet.clientHeight;
  if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    canvas.style.height = h + "px";
  }
  k = fitScale(w) * zoom;
  // Nach dem letzten beschriebenen Blatt folgt immer ein leeres
  const count = sheetCount(page), contentW = (W + 2 * SIDE) * k;
  // Auf dem Handy füllt das Blatt die Breite; die Ablage daneben erreicht man erst nach dem Reinzoomen
  const wide = phone.matches ? zoom > 1.001 : contentW > w;
  $("#space").style.width = wide ? contentW + "px" : "0px";
  $("#space").style.height = Math.max(0, count * STEP * k - h) + "px";
  ox = wide ? SIDE * k - sheet.scrollLeft : (w - W * k) / 2;
  $("#zoomVal").textContent = Math.round(zoom * 100) + " %";
  const top = sheet.scrollTop / k, bottom = top + h / k;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(dpr * k, 0, 0, dpr * k, dpr * ox, -dpr * sheet.scrollTop);
  for (let n = Math.floor(top / STEP); n < count && n * STEP < bottom; n++) {
    ctx.fillStyle = css("--sheet");
    ctx.beginPath();
    ctx.roundRect(0, n * STEP, W, H, 6);
    ctx.shadowColor = "rgba(20,15,60,.3)";
    ctx.shadowBlur = 22 * dpr;
    ctx.shadowOffsetY = 5 * dpr;
    ctx.fill();
    ctx.shadowColor = "transparent";
    drawTemplate(n * STEP, specOf(page, n));
  }
  drawDates(top, bottom, count);
  cablesFirst(page.items).forEach((i) => {
    const [from, to] = bounds(i);
    if (i !== editor?.old && to >= top - 20 && from <= bottom + 20) paint(i);   // Text im Textfeld nicht doppelt zeichnen
  });
  drawNetOverlay();
  drawRichSel();
  if (tool === "line" && curveSel && page.items.includes(curveSel)) drawHandles(curveSel);
  if (tool === "shape" && shapeSel && page.items.includes(shapeSel)) drawShapeHandles(shapeSel);
  if (tool === "lasso") drawLasso();
  if (editor) placeEditor();   // Textfeld folgt Zoom und Scrollen
  if (cellEdit) placeCell();
}
sheet.onscroll = () => { render(); markPage(); };

// ---------- Zoom ----------
function setZoom(z, fx, fy) {
  z = Math.min(4, Math.max(0.5, z));
  if (Math.abs(z - zoom) < 0.001) return;
  const r = sheet.getBoundingClientRect();
  fx ??= r.width / 2;
  fy ??= r.height / 2;
  const lx = (fx - ox) / k, ly = (fy + sheet.scrollTop) / k;   // Punkt unter dem Zoom-Mittelpunkt bleibt stehen
  zoom = z;
  render();
  sheet.scrollTop = ly * k - fy;
  if (sheet.scrollWidth > sheet.clientWidth) sheet.scrollLeft = SIDE * k + lx * k - fx;
  render();
}
sheet.addEventListener("wheel", (e) => {
  if (!e.ctrlKey) return;
  e.preventDefault();
  const r = sheet.getBoundingClientRect();
  setZoom(zoom * Math.exp(-e.deltaY * 0.0015), e.clientX - r.left, e.clientY - r.top);
}, { passive: false });
// Zwei Finger: zoomen und verschieben
const touches = new Map();
let pinch = null;
canvas.addEventListener("pointerdown", (e) => {
  if (e.pointerType !== "touch") return;
  touches.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (touches.size === 2) {
    const [a, b] = [...touches.values()];
    pinch = { d: Math.hypot(a.x - b.x, a.y - b.y) || 1, z: zoom, mx: (a.x + b.x) / 2, my: (a.y + b.y) / 2 };
    cancelInput();
  }
});
canvas.addEventListener("pointermove", (e) => {
  if (!touches.has(e.pointerId)) return;
  touches.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (touches.size !== 2 || !pinch) return;
  const [a, b] = [...touches.values()], r = sheet.getBoundingClientRect(), mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
  setZoom(pinch.z * Math.hypot(a.x - b.x, a.y - b.y) / pinch.d, mx - r.left, my - r.top);
  sheet.scrollTop -= my - pinch.my;
  sheet.scrollLeft -= mx - pinch.mx;
  pinch.mx = mx;
  pinch.my = my;
});
const untouch = (e) => { touches.delete(e.pointerId); if (touches.size < 2) pinch = null; };
canvas.addEventListener("pointerup", untouch);
canvas.addEventListener("pointercancel", untouch);

// ---------- Seitenübersicht ----------
// Nach Änderungen die Miniaturen neu aufbauen, ohne erneut zu speichern
function refreshThumbs() {
  const group = $("#side .group.current"), buttons = group ? group.querySelectorAll(".thumb") : [];
  if (!group || page.collapsed || buttons.length !== sheetCount(page)) return showSide();
  buttons.forEach((b) => observer.observe(b));   // sichtbare werden sofort, andere beim Hinscrollen neu gezeichnet
}
let view = "pages", observer = null;
function sheetCount(p) {
  // Post-its und was darauf steht erzeugen keine neuen Blätter
  const last = p.items.reduce((m, i) => i.type === "paper" || i.type === "note" || i.on ? m : Math.max(m, bounds(i)[1]), -1);
  return Math.max(last < 0 ? 1 : Math.floor(last / STEP) + 2, p.sheets || 1);
}
const currentSheet = () => Math.max(0, Math.floor((sheet.scrollTop + sheet.clientHeight / 2) / (k || 1) / STEP));

// Miniatur mit denselben Zeichenfunktionen wie das große Blatt
function drawThumb(canvas_, p, n) {
  const shown = page;
  page = p;
  ctx = canvas_.getContext("2d");
  const scale = canvas_.width / W;
  ctx.setTransform(scale, 0, 0, scale, 0, -n * STEP * scale);
  ctx.fillStyle = css("--sheet");
  ctx.fillRect(0, n * STEP, W, H);
  drawTemplate(n * STEP, specOf(p, n));
  cablesFirst(p.items).forEach((i) => {
    const [from, to] = bounds(i);
    if (to >= n * STEP && from <= n * STEP + H) paint(i);
  });
  ctx = paper;
  page = shown;
}
function goTo(i, j, n) {
  if (section.list[j] !== page) openAt(book, i, j);
  render();
  sheet.scrollTop = n * STEP * k;
  render();
  markPage();
}

// ---------- Seiten drehen, duplizieren, ausschneiden, leeren ----------
let clipboard = null;
const sheetOf = (i) => Math.floor((bounds(i)[0] + bounds(i)[1]) / 2 / STEP);
const onSheet = (n) => (i) => sheetOf(i) === n;
const moveY = (i, dy) => i.pts ? { ...i, pts: i.pts.map((p) => ({ ...p, y: p.y + dy })) } : i.points ? { ...i, points: i.points.map((p) => ({ ...p, y: p.y + dy })) } : { ...i, y: i.y + dy };

function turnSheet(n, angle) {
  const cx = W / 2, cy = n * STEP + H / 2;
  // Quer passt der Inhalt nur verkleinert aufs Blatt; hochkant ist er wieder in Originalgröße
  const fit = (deg) => deg % 180 ? W / H : 1;
  const spinBy = (zoom) => (p) => {
    const dx = p.x - cx, dy = p.y - cy, [rx, ry] = angle === 90 ? [-dy, dx] : [-dx, -dy];
    return { x: cx + zoom * rx, y: cy + zoom * ry };
  };
  const turn = (i) => {
    const rot = ((i.rot || 0) + angle) % 360, zoom = fit(rot) / fit(i.rot || 0), spin = spinBy(zoom);
    if (i.pts) return { ...i, rot, size: (i.size || 1) * zoom, pts: i.pts.map((p) => ({ ...p, ...spin(p) })) };
    if (i.points) return { ...i, rot, size: (i.size || 1) * zoom, points: i.points.map((p) => ({ ...p, ...spin(p) })) };
    const f = frame(i), c = spin({ x: f.cx, y: f.cy });
    if (i.type === "sticker") return { ...i, x: c.x, y: c.y, s: (i.s || 1) * zoom, rot };
    const w = f.w * zoom, h = f.h * zoom;
    if (i.type === "text") return { ...i, marks: i.marks?.map((m) => m.set.size ? { ...m, set: { ...m.set, size: m.set.size * zoom } } : m), size: (i.size || 18) * zoom, w, x: c.x - w / 2, y: c.y - h / 2, rot };
    return { ...i, w, h, x: c.x - w / 2, y: c.y - h / 2, rot };
  };
  remember(page.items);
  // Post-its samt Inhalt bleiben unverändert
  page.items = page.items.map((i) => onSheet(n)(i) && i.type !== "note" && i.type !== "paper" && !i.on ? turn(i) : i);
}

// Kopien einer Seite hinter Seite n einfügen; spätere Seiten rücken nach
function insertAfter(n, items, from) {
  const ids = new Map();
  items.forEach((i) => i.type === "note" && ids.set(i.id, Date.now() + ids.size));
  items.forEach((i) => i.type === "sticker" && i.id && ids.set(i.id, "d" + Date.now() + ids.size + Math.random()));
  const copies = items.map((i) => {
    const c = moveY(structuredClone(i), (n + 1 - from) * STEP);
    if (c.type === "note" || (c.type === "sticker" && c.id)) c.id = ids.get(i.id);
    if (c.type === "cable") { c.id = "c" + Date.now() + Math.random(); c.a = ids.get(c.a) || c.a; c.b = ids.get(c.b) || c.b; delete c.y; }
    if (c.on && ids.has(c.on)) c.on = ids.get(c.on);
    return c;
  });
  const count = sheetCount(page);
  remember(page.items);
  page.items = [...page.items.map((i) => sheetOf(i) > n ? moveY(i, STEP) : i), ...copies];
  page.sheets = Math.max(page.sheets || 1, count + 1);
}

function pageAction(i, j, n, run) {
  goTo(i, j, n);
  run();
  refresh();
}
function pageMenu(x, y, i, j, n, at) {
  document.querySelector(".context")?.remove();
  const sure = (text, run) => () => ask(text, [["Ja", run]]);
  const onSheetMenu = !!at;
  const entries = [
    ...(onSheetMenu ? [
      ["Einfügen aus Zwischenablage", () => pasteFromMenu(at), true],
      ["Papier dieser Seite ändern …", () => { goTo(i, j, n); $("#paperBtn").click(); }, true],
      ["Seite exportieren …", () => { goTo(i, j, n); exportDialog(); }, true],
      ["—"],
    ] : []),
    ["Um 90° drehen", () => turnSheet(n, 90)],
    ["Um 180° drehen", () => turnSheet(n, 180)],
    ["Duplizieren", () => insertAfter(n, page.items.filter(onSheet(n)), n)],
    ["Ausschneiden", () => {
      clipboard = { items: structuredClone(page.items.filter(onSheet(n))), from: n };
      deleteSheet(n);
    }],
    ...(clipboard ? [["Einfügen (danach)", () => insertAfter(n, clipboard.items, clipboard.from)]] : []),
    ["Inhalt löschen", sure("Den ganzen Inhalt dieser Seite löschen?", () => pageAction(i, j, n, () => {
      remember(page.items);
      page.items = page.items.filter((it) => it.type === "paper" || !onSheet(n)(it));
    }))],
    ["Seite löschen", sure("Diese Seite löschen?", () => pageAction(i, j, n, () => deleteSheet(n)))],
  ];
  const menu_ = el("div", "");
  menu_.className = "context";
  entries.forEach(([label, run, direct]) => menu_.append(label === "—" ? Object.assign(el("hr", ""), { className: "csep" }) : el("button", label, () => {
    if (direct) { menu_.remove(); return run(); }
    menu_.remove();
    if (label.includes("löschen")) run();
    else pageAction(i, j, n, run);
  })));
  document.body.append(menu_);
  menu_.style.left = Math.min(x, innerWidth - menu_.offsetWidth - 8) + "px";
  menu_.style.top = Math.min(y, innerHeight - menu_.offsetHeight - 8) + "px";
  const close = (e) => {
    if (e.type === "keydown" ? e.key !== "Escape" : menu_.contains(e.target)) return;
    menu_.remove();
    removeEventListener("pointerdown", close, true);
    removeEventListener("keydown", close, true);
  };
  addEventListener("pointerdown", close, true);
  addEventListener("keydown", close, true);
}

function markPage() {
  const key = section?.list.indexOf(page) + ":" + currentSheet();
  document.querySelectorAll(".thumb").forEach((t) => t.classList.toggle("active", t.dataset.key === key));
}
// Alle Notizbücher des aktuellen Ordners mit ihren Seiten
const sectionOf = (p) => section;
const PAPER_NAMES = { blank: "Blank", lined: "Liniert", grid: "Kariert", dots: "Gepunktet", table: "Tabelle", graph: "Koordinatensystem", mindmap: "Mindmap", net: "Netzplan" };
function pageList() {
  observer?.disconnect();
  observer = new IntersectionObserver((entries) => entries.forEach((e) => {
    if (!e.isIntersecting) return;
    observer.unobserve(e.target);
    e.target.draw();
  }), { root: $("#side"), rootMargin: "200px" });
  const i = book.list.indexOf(section);
  const parts = [];
  section.list.forEach((p, j) => {
    const grid = el("div", "");
    grid.className = "thumbs";
    const shown = p.collapsed ? 0 : sheetCount(p);
    for (let n = 0; n < shown; n++) {
      const tile = el("div", ""), button = el("button", "", () => goTo(i, j, n)), small = document.createElement("canvas");
      small.width = 200; small.height = Math.round(200 * H / W);
      button.className = "thumb";
      button.dataset.key = j + ":" + n;
      button.title = p.name + ", Seite " + (n + 1);
      button.draw = () => drawThumb(small, p, n);
      button.append(small);
      const more = el("button", "⋯", (e) => { const r = e.target.getBoundingClientRect(); pageMenu(r.left, r.bottom, i, j, n); });
      button.oncontextmenu = (e) => { e.preventDefault(); pageMenu(e.clientX, e.clientY, i, j, n); };
      more.className = "more";
      const label = el("div", String(n + 1));
      label.append(more);
      tile.append(button, label);
      grid.append(tile);
      observer.observe(button);
    }
    const add = el("button", "+ Seite", () => {
      const n = usedSheets(p), prev = specOf(p, n - 1);   // direkt nach der letzten genutzten Seite
      paperDialog({ title: "Neue Seite hinzufügen", template: prev.template || "blank", margin: !!prev.margin, label: "Hinzufügen", done: (r) => {
        p.sheets = n + 1;
        p.items = [...p.items, { type: "paper", y: n * STEP, template: r.template, margin: r.margin }];
        if (p !== page) openAt(book, i, j);
        refresh();
        goTo(i, j, n);
      } });
    });
    add.className = "addpage";
    grid.append(add);
    // Jedes Notizbuch als eigener Block mit Kopf: auf-/zuklappen, Name, Anzahl, Papier, Menü
    const total = sheetCount(p), group = el("section", ""), head = el("div", "");
    group.className = "group" + (p === page ? " current" : "");
    head.className = "ghead";
    const toggle = el("button", p.collapsed ? "▸" : "▾", () => { p.collapsed = !p.collapsed; save(); showSide(); });
    toggle.title = p.collapsed ? "Aufklappen" : "Zuklappen";
    const title = el("button", "", () => goTo(i, j, 0));
    title.className = "gtitle";
    title.append(el("b", p.name), el("small", `${total} ${total === 1 ? "Seite" : "Seiten"} · ${PAPER_NAMES[p.template || "blank"]}`));
    const menuButton = el("button", "⋯", () => { section = sectionOf(p); page = p; menu("Notizbuch", p, deleteNotebook); });
    menuButton.className = "more";
    head.append(toggle, title, menuButton);
    group.append(head);
    if (!p.collapsed) group.append(grid);
    parts.push(group);
  });
  const create = el("button", "+ Neues Notizbuch", addPage);
  create.className = "newbook";
  parts.push(create);
  return parts;
}
function showSide() {
  const side = $("#side"), top = side.scrollTop;
  side.replaceChildren(...pageList());
  side.scrollTop = top;
  markPage();
}

// Beschriebene Blätter behalten ihr Datum, leere zeigen das heutige
const firstDates = new WeakMap();
function drawDates(top, bottom, count) {
  if (!settings.showDate) return;
  let first = firstDates.get(page.items);
  if (!first) {
    first = {};
    page.items.forEach((i) => {
      const n = Math.floor(bounds(i)[0] / STEP);
      if (i.date) first[n] = Math.min(first[n] || i.date, i.date);
    });
    if (!stroke) firstDates.set(page.items, first);
  }
  ctx.save();
  ctx.fillStyle = css("--sheetInk");
  ctx.font = '15px "Segoe UI", sans-serif';
  ctx.textAlign = "right";
  ctx.textBaseline = "top";
  for (let n = Math.floor(top / STEP); n < count && n * STEP < bottom; n++) {
    const date = new Date(first[n] || Date.now());
    ctx.fillText(date.toLocaleDateString("de-DE", settings.dateFormat === "long" ? { day: "numeric", month: "long", year: "numeric" } : { day: "2-digit", month: "2-digit", year: "numeric" }), W - 24, n * STEP + 16);
  }
  ctx.restore();
}

// ---------- Verlauf ----------
function remember(old) { page.undo.push(old); page.redo = []; save(); }

function step(from, to) {
  closeEditor();
  if (!page[from].length) return;
  page[to].push(page.items);
  page.items = page[from].pop();
  save();
  render();
}

// ---------- Text ----------
const STYLES = ["bold", "italic", "underline", "strike"];
const styleButton = (n) => $(`[data-style=${n}]`);
function readFormat() {
  const format = { font: $("#font").value, size: Number($("#fsize").value), color: $("#color").value, align: $("#align").value };
  STYLES.forEach((n) => (format[n] = styleButton(n).classList.contains("active")));
  return format;
}
function showFormat(item) {
  $("#font").value = item.font || "Segoe UI";
  const size = $("#fsize"), value = item.size || 18;
  size.querySelector(".odd")?.remove();   // krumme Größen nach dem Drehen anzeigen können
  if (![...size.options].some((o) => Number(o.value) === value)) {
    const odd = new Option(Math.round(value * 10) / 10, value);
    odd.className = "odd";
    size.add(odd);
  }
  size.value = value;
  $("#font").style.fontFamily = `"${$("#font").value}"`;
  $("#color").value = item.color || "";
  $("#align").value = item.align || "";
  textColors();
  STYLES.forEach((n) => styleButton(n).classList.toggle("active", !!item[n]));
}
function applyFormat() {
  if (!editor) return;
  const format = readFormat(), t = textStyle(format), field = editor.field;
  field.style.font = t.font;
  field.style.lineHeight = t.lh + "px";
  field.style.color = format.color || "var(--ink)";
  field.style.textDecoration = [format.underline && "underline", format.strike && "line-through"].filter(Boolean).join(" ");
  field.style.width = editor.max ? editor.max + "px" : Math.max(260, t.size * 16, editor.old?.w || 0, parseFloat(field.style.width) || 0) + "px";
  field.style.textAlign = format.align || "left";
  field.style.height = Math.max(96, t.lh * 4) + "px";
  field.focus();
}
function remapMarks(marks, a, b) {
  if (!marks?.length || a === b) return marks;
  let p = 0, q = 0;
  while (p < a.length && p < b.length && a[p] === b[p]) p++;
  while (q < a.length - p && q < b.length - p && a[a.length - 1 - q] === b[b.length - 1 - q]) q++;
  const delta = b.length - a.length, end = a.length - q;
  return marks.flatMap((m) => m.e <= p ? [m] : m.s >= end ? [{ ...m, s: m.s + delta, e: m.e + delta }] : []);
}
function closeEditor() {
  if (!editor) return;
  const { field, frame, old, x, y, on } = editor;
  editor = null;
  const last = correction(field.value);   // auch das letzte Wort korrigieren
  if (last) field.value = field.value.slice(0, -last.word.length) + last.fix;
  $("#hints").replaceChildren();
  const text = field.value.trimEnd(), format = readFormat();
  const w = parseFloat(field.style.width);
  frame.remove();
  const changed = old
    ? text !== old.text || old.x !== x || old.y !== y || (old.w && old.w !== w) || Object.entries(format).some(([key, v]) => (old[key] || "") !== (v || ""))
    : !!text.trim();
  if (changed) {
    const rest = page.items.filter((i) => i !== old);
    remember(page.items);
    page.items = text.trim() ? [...rest, { type: "text", x, y, text, w, on, ...format, marks: remapMarks(old?.marks, old?.text, text), date: old?.date || Date.now() }] : rest;
  }
  render();
}

function openEditor(pt) {
  const old = page.items.find((i) => i.type === "text" && hit(i, pt));
  const x = old ? old.x : pt.x, y = old ? old.y : pt.y;
  if (old) showFormat(old);
  const field = document.createElement("textarea");
  field.value = old ? old.text : "";
  field.spellcheck = !!$("#lang").value;   // Rechtschreibprüfung des Browsers
  field.lang = $("#lang").value || "de";
  field.oninput = (e) => autocorrect(field, e);
  field.wrap = "off";
  // Rahmen um das Textfeld: am Rand anfassen und verschieben
  const frame = el("div", "");
  frame.className = "tframe";
  // Griff zum Verschieben, nur auf Touch-Geräten sichtbar (am Rand ist es mit dem Finger zu schmal)
  const grip = el("div", "");
  grip.className = "tgrip";
  grip.append(icon("grip"));
  frame.append(field, grip);
  const handle = (e) => e.target === frame || e.target.closest(".tgrip");
  frame.onmousedown = (e) => { if (handle(e)) e.preventDefault(); };   // Textfeld behält den Fokus
  frame.onpointerdown = (e) => {
    if (!handle(e)) return;
    frame.setPointerCapture(e.pointerId);
    const start = { cx: e.clientX, cy: e.clientY, x: editor.x, y: editor.y };
    frame.onpointermove = (m) => {
      editor.x = start.x + (m.clientX - start.cx) / k;
      editor.y = start.y + (m.clientY - start.cy) / k;
      placeEditor();
    };
    frame.onpointerup = frame.onpointercancel = () => { frame.onpointermove = null; field.focus(); };
  };
  field.onblur = (e) => { if (!$("#textbar").contains(e.relatedTarget) && !e.relatedTarget?.closest(".picker")) closeEditor(); };
  field.onkeydown = (e) => {
    const name = e.ctrlKey && { b: "bold", i: "italic", u: "underline" }[e.key.toLowerCase()];
    if (name) { e.preventDefault(); styleButton(name).click(); }
  };
  sheet.append(frame);
  const on = old ? old.on : area?.id;
  const host = page.items.find((i) => i.type === "note" && i.id === on);
  editor = { field, frame, old, x, y, on, max: host ? host.w - 20 : 0 };
  placeEditor();
  applyFormat();
  if (old) render();   // alten Text ausblenden, solange er bearbeitet wird
}
// Rahmen so setzen, dass der Text genau an seiner Stelle auf dem Blatt steht
const FRAME_EDGE = 9;   // Innenabstand + Randbreite des Rahmens
function placeEditor() {
  const { frame, x, y } = editor;
  frame.style.left = ox + sheet.scrollLeft + (x - FRAME_EDGE) * k + "px";
  frame.style.top = (y - FRAME_EDGE) * k + "px";
  frame.style.transform = `scale(${k})`;
  // Griff bleibt unabhängig vom Zoom gleich groß; oben am Blatt rutscht er unter das Textfeld
  const grip = frame.querySelector(".tgrip");
  grip.style.transform = `scale(${1 / k})`;
  grip.classList.toggle("below", (y - FRAME_EDGE) * k < 40);
}

// ---------- Radierer ----------
// Radius des Radierers in Seitenmaß (eingestellt wird in Bildschirmpunkten)
const eraserR = () => Number($("#eraserSize").value) / k;
function hit(item, pt, r = 0) {
  if (item.type === "note" || item.type === "paper") return false;
  if (item.type === "cable") { const e = cableEnds(item); return !!e && segDist(pt, e[0], e[1]) < 8 + r; }
  if (item.rot && item.type === "text") pt = unrotate(item, pt);
  if (item.type === "sticker") return Math.abs(pt.x - item.x) < 40 + r && Math.abs(pt.y - item.y) < 40 + r;
  if (item.type === "shape") return hitShape(item, pt, r);
  if (item.type === "pic" || item.type === "cell") return pt.x >= item.x - r && pt.x <= item.x + item.w + r && pt.y >= item.y - r && pt.y <= item.y + item.h + r;
  if (item.type === "diagram" || item.type === "image") return false;   // Radierer lässt Diagramme stehen
  if (item.type === "text") return pt.x >= item.x - r && pt.x <= item.x + boxWidth(item) + r && pt.y >= item.y - r && pt.y <= item.y + layout(item).h + r;
  const pts = poly(item);
  return pts.some((a, i) => {
    const b = pts[i + 1] || a, dx = b.x - a.x, dy = b.y - a.y;
    const t = Math.max(0, Math.min(1, ((pt.x - a.x) * dx + (pt.y - a.y) * dy) / (dx * dx + dy * dy || 1)));
    return Math.hypot(pt.x - a.x - t * dx, pt.y - a.y - t * dy) < (r || 10);
  });
}

// Entfernt nur den berührten Teil eines Strichs oder Textes
function cut(item, pt) {
  const r = eraserR();
  if (!hit(item, pt, r)) return [item];
  if (item.rot && item.type === "text") pt = unrotate(item, pt);
  if ($("#rubber").value === "all" || item.type === "sticker" || item.type === "cable" || item.type === "pic" || item.type === "cell" || item.type === "shape" || item.straight || item.pts) return [];
  if (item.type === "text") {
    const chars = new Set([-r, -r / 2, 0, r / 2, r].map((d) => charIndexAt(item, { x: pt.x + d, y: pt.y })));
    const text = [...item.text].map((c, i) => chars.has(i) && c !== " " && c !== "\n" ? " " : c).join("");
    if (text === item.text) return [item];
    return text.trim() ? [{ ...item, text }] : [];
  }
  const parts = [[]];
  item.points.forEach((p, i) => {
    const next = item.points[i + 1];
    if (Math.hypot(p.x - pt.x, p.y - pt.y) >= r) parts.at(-1).push(p);
    if (next && hit({ points: [p, next] }, pt, r)) parts.push([]);
  });
  return parts.filter((p) => p.length > 1).map((points) => ({ ...item, points }));
}
function erase(pt) {
  let rest = page.items.flatMap((i) => cut(i, pt));
  rest = dropLooseCables(rest);
  if (rest.length !== page.items.length || rest.some((x, i) => x !== page.items[i])) { page.items = rest; render(); }
}

// ---------- Löschen ----------
function ask(question, choices) {
  const buttons = choices.map(([label, run]) => el("button", label, () => { $("#pick").close(); run(); }));
  $("#pick").replaceChildren(el("p", question), ...buttons, el("button", "Abbrechen", () => $("#pick").close()));
  $("#pick").showModal();
}
function deleteSheet(n = currentSheet()) {
  if (page.sheets > 1) page.sheets--;
  const move = (i) => moveY(i, -STEP);
  remember(page.items);
  page.items = page.items.flatMap((i) => {
    const at = Math.floor((bounds(i)[0] + bounds(i)[1]) / 2 / STEP);
    return at === n ? [] : [at > n ? move(i) : i];
  });
  render();
}
function deleteNotebook() {
  toTrash("Notizbuch", page, { book: book.name, color: book.color, folder: section.name });
  section.list.splice(section.list.indexOf(page), 1);
  if (!section.list.length) section.list.push(newPage(1));
  openAt(book, book.list.indexOf(section), 0);
}
function menu(kind, item, destroy, after = refresh) {
  const rename = () => {
    const input = el("input", "");
    input.value = item.name;
    const done = () => { item.name = input.value.trim() || item.name; $("#pick").close(); after(); };
    input.onkeydown = (e) => { if (e.key === "Enter") { e.preventDefault(); done(); } };
    $("#pick").replaceChildren(input, el("button", "Speichern", done), el("button", "Abbrechen", () => $("#pick").close()));
    $("#pick").showModal();
    input.select();
  };
  ask(kind + " „" + item.name + "“", [
    ["Umbenennen", rename],
    ...(kind === "Fach" || kind === "Ordner" ? [["Name und Farbe ändern", () => askNamed(kind + " bearbeiten", item.color || "#1d5fbf", (n, c, d) => { item.name = n; item.color = c; if (kind === "Ordner" && d) item.date = d; after(); }, item.name, "Speichern", kind === "Ordner" ? item.date || todayIso() : undefined)]] : []),
    ["Löschen", () => ask(kind === "Fach" || kind === "Ordner" || kind === "Notizbuch" ? `${kind} in den Papierkorb legen? Du kannst es ${TRASH_DAYS} Tage lang wiederherstellen.` : kind + " samt Inhalt wirklich löschen?", [["Löschen", destroy]])],
  ]);
}

// Kleine Vorschau: zeichnet mit denselben Funktionen auf ein eigenes Canvas
function preview(label, w, h, draw, pick) {
  const small = document.createElement("canvas"), button = el("button", "", pick);
  small.width = w; small.height = h;
  small.style.cssText = `position:static;width:${w}px;height:${h}px`;
  ctx = small.getContext("2d");
  draw();
  ctx = paper;
  button.append(small, el("span", label));
  return button;
}

// ---------- Sticker: eingebaute und eigene in Ordnern ----------
let stickerFolder = "net", stickerChoice = null;
function askText(title, value, done, label = "Speichern") {
  const input = el("input", ""), go = () => { if (!input.value.trim()) return input.focus(); $("#pick").close(); done(input.value.trim()); };
  input.value = value;
  input.onkeydown = (e) => { if (e.key === "Enter") { e.preventDefault(); go(); } };
  $("#pick").replaceChildren(el("p", title), input, el("button", label, go), el("button", "Abbrechen", () => $("#pick").close()));
  $("#pick").showModal();
  input.select();
}
// Bild verkleinern und als Sticker speichern (höchstens 256 px)
function readSticker(file) {
  return new Promise((ok, fail) => {
    const url = URL.createObjectURL(file), img = new Image();
    img.onload = () => {
      const w0 = img.naturalWidth || 150, h0 = img.naturalHeight || 150, scale = Math.min(1, 256 / Math.max(w0, h0));
      const c = document.createElement("canvas");
      c.width = Math.max(1, Math.round(w0 * scale));
      c.height = Math.max(1, Math.round(h0 * scale));
      c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      ok({ id: Date.now() + Math.random(), name: file.name.replace(/\.[^.]+$/, ""), src: c.toDataURL("image/png"), w: c.width, h: c.height });
    };
    img.onerror = () => { URL.revokeObjectURL(url); fail(new Error("Bild nicht lesbar")); };
    img.src = url;
  });
}
function buildStickers() {
  const box = $("#stickers"), chips = el("div", ""), grid = el("div", ""), folders = [{ id: "net", name: "Netzwerk" }, ...stickerLib.folders];
  if (!folders.some((x) => x.id === stickerFolder)) stickerFolder = "net";
  chips.className = "chips";
  grid.className = "grid";
  folders.forEach((folder) => {
    const chip = el("button", folder.name, () => { stickerFolder = folder.id; buildStickers(); });
    chip.className = folder.id === stickerFolder ? "active" : "";
    if (folder.id !== "net") {
      chip.title = "Rechtsklick: umbenennen oder löschen";
      chip.oncontextmenu = (e) => {
        e.preventDefault();
        menu("Stickerordner", folder, () => { stickerLib.folders = stickerLib.folders.filter((x) => x !== folder); stickerFolder = "net"; save(); buildStickers(); }, () => { save(); buildStickers(); });
      };
    }
    chips.append(chip);
  });
  chips.append(el("button", "+ Ordner", () => askText("Neuer Stickerordner", "", (name) => {
    const folder = { id: "f" + Date.now(), name, items: [] };
    stickerLib.folders.push(folder);
    stickerFolder = folder.id;
    save();
    buildStickers();
  }, "Anlegen")));
  if (stickerFolder === "net") {
    [...$("#sticker").options].slice(1).forEach((o) => {
      const tile = preview(o.value, 84, 66, () => paintSticker({ kind: o.value, x: 42, y: 33 }), () => { stickerChoice = null; $("#sticker").value = o.value; buildStickers(); });
      tile.classList.toggle("active", !stickerChoice && o.value === ($("#sticker").value || "PC"));
      grid.append(tile);
    });
  } else {
    const folder = stickerLib.folders.find((x) => x.id === stickerFolder);
    folder.items.forEach((item) => {
      const tile = el("button", "", () => { stickerChoice = item; buildStickers(); }), img = new Image();
      img.src = item.src;
      img.alt = item.name;
      tile.className = "stile" + (stickerChoice === item ? " active" : "");
      tile.title = item.name + " (Rechtsklick: löschen)";
      tile.oncontextmenu = (e) => {
        e.preventDefault();
        ask(`Sticker „${item.name}“ löschen?`, [["Löschen", () => { folder.items = folder.items.filter((x) => x !== item); if (stickerChoice === item) stickerChoice = null; save(); buildStickers(); }]]);
      };
      tile.append(img);
      grid.append(tile);
    });
    const pick = el("input", ""), upload = el("button", "+ Hochladen", () => pick.click());
    pick.type = "file";
    pick.accept = "image/*";
    pick.multiple = true;
    pick.hidden = true;
    pick.onchange = async () => {
      for (const file of pick.files) { try { folder.items.push(await readSticker(file)); } catch { /* ungültige Datei überspringen */ } }
      stickerChoice = folder.items.at(-1) || stickerChoice;
      save();
      buildStickers();
    };
    upload.className = "stile upload";
    grid.append(upload, pick);
    if (!folder.items.length) grid.prepend(el("span", "Noch keine Sticker in diesem Ordner."));
  }
  box.replaceChildren(chips, grid);
}
function openPanel(key) {
  const panel = $("#panel");
  if (key === "sheet" && !panel.hidden && panel.dataset.key === key) return closePanel();
  panel.classList.toggle("bar", key !== "sheet");
  closeEditor();
  panel.dataset.key = key;
  panel.querySelectorAll("[data-for]").forEach((p) => (p.style.display = p.dataset.for.split(" ").includes(key) ? "" : "none"));
  if (key === "sticker") buildStickers();
  if (key === "shape") buildShapes();
  if (key === "lasso") { swatches($("#penColors"), INKS, "", recolorSelection); updateLassoHint(); }
  if (key === "net") { $("#netInfo").checked = settings.netInfo !== false; buildNetDevices(); updateNetHint(); }
  const kind = key === "marker" ? "marker" : "pen";
  if (["pen", "line", "marker", "shape"].includes(key))
    swatches($("#penColors"), kind === "marker" ? MARKERS : INKS, chosen[kind], (c) => { chosen[kind] = c; markTools(); if (key === "line") updateCurve({ color: c }); if (key === "shape") updateShape({ color: c }); });
  panel.hidden = false;
}
// Schließt das Blatt-Menü; die Optionsleiste des Werkzeugs bleibt sichtbar
const BARS = ["pen", "marker", "line", "shape", "eraser", "lasso", "sticker", "net"];
function closePanel() {
  const panel = $("#panel");
  panel.hidden = true;
  if (BARS.includes(tool)) openPanel(tool);
}
canvas.addEventListener("pointerdown", () => { if ($("#panel").dataset.key === "sheet" && !$("#panel").hidden) closePanel(); });

// ---------- Mermaid-Diagramme ----------
const TEMPLATES = {
  "Ablauf mit Entscheidung": `flowchart TD
  A([Start]) --> B[Schritt 1]
  B --> C{Frage?}
  C -- ja --> D[Schritt 2]
  C -- nein --> E[Schritt 3]
  D --> F([Ende])
  E --> F`,
  "Leere Kästen": `flowchart TD
  A["&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;"] --> B["&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;"]
  B --> C["&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;"]`,
  "Sequenzdiagramm": `sequenceDiagram
  Client->>Server: Anfrage
  Server-->>Client: Antwort`,
  "Mindmap": `mindmap
  root((Thema))
    Punkt 1
    Punkt 2
    Punkt 3`,
};

let loading = null;
function loadMermaid() {
  return (loading ||= new Promise((ok, fail) => {
    const script = document.createElement("script");
    script.src = "https://cdn.jsdelivr.net/npm/mermaid@11.4.1/dist/mermaid.min.js";
    script.onload = () => {
      mermaid.initialize({ startOnLoad: false, securityLevel: "strict", theme: "neutral",
        suppressErrorRendering: true, htmlLabels: false, flowchart: { htmlLabels: false } });
      ok();
    };
    script.onerror = () => { loading = null; script.remove(); fail(new Error("Mermaid konnte nicht geladen werden. Internetverbindung prüfen.")); };
    document.head.append(script);
  }));
}

// Wandelt den Code in ein Bild um, das mit der Notiz gespeichert wird
async function toImage(code) {
  await loadMermaid();
  const { svg } = await mermaid.render("m" + Date.now(), code);
  const holder = document.createElement("div");
  holder.innerHTML = svg;
  const node = holder.querySelector("svg");
  const [, , w, h] = node.getAttribute("viewBox").split(/[ ,]+/).map(Number);
  node.setAttribute("width", w);
  node.setAttribute("height", h);
  node.style.maxWidth = "";
  return { w, h, src: "data:image/svg+xml;charset=utf-8," + encodeURIComponent(new XMLSerializer().serializeToString(node)) };
}

const images = new Map();
function paintPic(item) {
  let image = images.get(item.src);
  if (!image) {
    image = new Image();
    image.onload = () => render();
    image.src = item.src;
    images.set(item.src, image);
  }
  if (image.complete) ctx.drawImage(image, item.x, item.y, item.w, item.h);
}
function paintDiagram(item) {
  if (!item.src) return;
  let image = images.get(item.src);
  if (!image) {
    image = new Image();
    image.onload = () => render();
    image.src = item.src;
    images.set(item.src, image);
  }
  if (!image.complete) return;
  const x = item.x ?? (W - item.w) / 2;
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(x - 12, item.y, item.w + 24, item.h);
  ctx.drawImage(image, x, item.y, item.w, item.h);
}

// Setzt das Diagramm auf das Blatt in der Bildschirmmitte
function editDiagram() {
  closePanel();
  const target = page;
  const n = Math.max(0, Math.floor((sheet.scrollTop + sheet.clientHeight / 2) / k / STEP));
  const old = page.items.find((i) => i.type === "diagram" && Math.floor(i.y / STEP) === n);
  const choice = el("select", ""), input = el("textarea", "");
  input.spellcheck = false;
  const info = el("p", "Texte im Code durch eigene ersetzen.");
  Object.keys(TEMPLATES).forEach((name) => choice.add(new Option(name)));
  choice.onchange = () => (input.value = TEMPLATES[choice.value]);
  input.value = old ? old.code : TEMPLATES[choice.value];
  const done = (items) => {
    remember(page.items);
    page.items = [...items, ...page.items.filter((i) => i !== old)];   // unter der Handschrift
    $("#pick").close();
    render();
  };
  const create = async () => {
    info.textContent = "Wird erstellt …";
    try {
      const { w, h, src } = await toImage(input.value);
      if (page !== target || !$("#pick").open) return;
      const scale = Math.min(1.5, (W - 80) / w, (H - 90) / h);
      done([{ type: "diagram", code: input.value, src, w: w * scale, h: h * scale, y: n * STEP + 60, date: Date.now() }]);
    } catch (e) {
      info.textContent = e.message.slice(0, 200);
    }
  };
  $("#pick").replaceChildren(choice, input, info, el("button", "Erstellen", create),
    ...(old ? [el("button", "Diagramm entfernen", () => done([]))] : []),
    el("button", "Abbrechen", () => $("#pick").close()));
  $("#pick").showModal();
}

// ---------- Farben ----------
const INKS = ["", "#6b7280", "#d9363e", "#d97706", "#1f8a4c", "#0f766e", "#1d5fbf", "#7c3aed", "#db2777"];
const MARKERS = ["#ffc400", "#7ddc5a", "#5ac8fa", "#ff7ab6", "#ff9f43", "#b39dff"];
const chosen = { pen: "", marker: "#ffc400" };

function swatches(box, colors, current, pick) {
  const choose = (color) => { pick(color); swatches(box, colors, color, pick); };
  const dots = colors.map((color) => {
    const dot = el("button", "", () => choose(color));
    dot.style.background = color || "var(--sheetInk)";
    dot.title = color || "Standardfarbe";
    dot.className = color === current ? "active" : "";
    dot.onmousedown = (e) => e.preventDefault();
    return dot;
  });
  const custom = current && !colors.includes(current);
  const own = el("button", "+", () => openPicker(own, current || "#2b2d42", (c) => { pick(c); swatches(box, colors, c, pick); }));
  own.className = "custom" + (custom ? " active" : "");
  own.title = "Eigene Farbe";
  if (custom) { own.style.background = current; own.textContent = ""; }
  own.onmousedown = (e) => e.preventDefault();
  box.replaceChildren(...dots, own);
}

// ---------- Farbwähler im Stil der App ----------
let recent = [];
const hex2hsv = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const max = Math.max(r, g, b), d = max - Math.min(r, g, b);
  const h = !d ? 0 : max === r ? ((g - b) / d + 6) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [h * 60, max ? d / max : 0, max];
};
const hsv2hex = (h, s_, v) => "#" + [5, 3, 1].map((n) => {
  const k_ = (n + h / 60) % 6, c = v - v * s_ * Math.max(0, Math.min(k_, 4 - k_, 1));
  return Math.round(c * 255).toString(16).padStart(2, "0");
}).join("");
const normalHex = (text) => {
  let t = text.trim().replace(/^#/, "").toLowerCase();
  if (/^[0-9a-f]{3}$/.test(t)) t = [...t].map((c) => c + c).join("");
  return /^[0-9a-f]{6}$/.test(t) ? "#" + t : null;
};

function openPicker(anchor, start, pick) {
  document.querySelector(".picker")?.remove();
  let [h, sat, val] = hex2hsv(normalHex(start) || "#2b2d42");
  const box = el("div", ""), area = el("div", ""), areaKnob = el("i", ""), hue = el("div", ""), hueKnob = el("i", "");
  box.className = "picker";
  area.className = "sv"; area.append(areaKnob);
  hue.className = "hue"; hue.append(hueKnob);
  const preview = el("span", ""), input = el("input", ""), eye = el("button", "Pipette"), recents = el("div", "");
  preview.className = "preview";
  input.spellcheck = false; input.maxLength = 7; input.setAttribute("aria-label", "Farbcode");
  recents.className = "swatches";
  const current = () => hsv2hex(h, sat, val);
  const paintUI = (fromInput) => {
    const hex = current();
    area.style.background = `linear-gradient(to top,#000,transparent),linear-gradient(to right,#fff,hsl(${h} 100% 50%))`;
    areaKnob.style.cssText = `left:${sat * 100}%;top:${(1 - val) * 100}%;background:${hex}`;
    hueKnob.style.cssText = `left:${h / 360 * 100}%;background:hsl(${h} 100% 50%)`;
    preview.style.background = hex;
    if (!fromInput) input.value = hex.toUpperCase();
  };
  const apply = () => { paintUI(); pick(current()); };
  const drag = (target, move) => {
    target.onpointerdown = (e) => {
      e.preventDefault();
      target.setPointerCapture(e.pointerId);
      const run = (ev) => {
        const r = target.getBoundingClientRect();
        move(Math.min(Math.max((ev.clientX - r.left) / r.width, 0), 1), Math.min(Math.max((ev.clientY - r.top) / r.height, 0), 1));
        apply();
      };
      run(e);
      target.onpointermove = run;
      target.onpointerup = () => (target.onpointermove = null);
    };
  };
  drag(area, (x, y) => { sat = x; val = 1 - y; });
  drag(hue, (x) => { h = x * 359.99; });
  const set = (hex) => { [h, sat, val] = hex2hsv(hex); apply(); };
  input.onchange = () => { const hex = normalHex(input.value); if (hex) set(hex); else paintUI(); };
  input.oninput = () => { const hex = normalHex(input.value); if (hex && input.value.trim().length >= 4) { [h, sat, val] = hex2hsv(hex); paintUI(true); pick(hex); } };
  input.onkeydown = (e) => { if (e.key === "Enter") input.blur(); e.stopPropagation(); };
  eye.className = "eye";
  eye.hidden = !window.EyeDropper;
  eye.onclick = () => new EyeDropper().open().then((r) => set(r.sRGBHex)).catch(() => {});
  const row_ = el("div", "");
  row_.className = "hexrow";
  row_.append(preview, input, eye);
  const list = () => recents.replaceChildren(...recent.map((c) => {
    const dot = el("button", "", () => set(c));
    dot.style.background = c;
    dot.title = c;
    return dot;
  }));
  list();
  box.append(area, hue, row_, ...(recent.length ? [el("small", "Zuletzt verwendet"), recents] : []));
  (document.querySelector("dialog[open]") || document.body).append(box);   // über einem offenen Dialog
  paintUI();
  const rect = anchor.getBoundingClientRect();
  box.style.left = Math.max(8, Math.min(rect.left - 100, innerWidth - box.offsetWidth - 8)) + "px";
  box.style.top = Math.min(rect.bottom + 8, innerHeight - box.offsetHeight - 8) + "px";
  const close = (e) => {
    if (e.type === "keydown" ? e.key !== "Escape" : box.contains(e.target) || anchor.contains(e.target)) return;
    recent = [current(), ...recent.filter((c) => c !== current())].slice(0, 8);
    save();
    box.remove();
    removeEventListener("pointerdown", close, true);
    removeEventListener("keydown", close, true);
    if (editor) editor.field.focus();
  };
  addEventListener("pointerdown", close, true);
  addEventListener("keydown", close, true);
}
function markTools() {
  ["pen", "line", "marker", "shape"].forEach((name) => {
    const color = chosen[name === "marker" ? "marker" : "pen"];
    $(`[data-tool=${name}]`).style.setProperty("--tc", color || "var(--sheetInk)");
  });
}
const textColors = () => swatches($("#textColors"), INKS, $("#color").value, (c) => { $("#color").value = c; applyFormat(); });

// ---------- Autokorrektur: häufige Tippfehler ----------
const FIXES = {
  de: { udn: "und", nich: "nicht", ncith: "nicht", dre: "der", ien: "ein", eien: "eine", ichh: "ich", dsas: "dass", nciht: "nicht", dei: "die", dsa: "das", acuh: "auch", abre: "aber", ncoh: "noch", shcon: "schon", fpr: "für", vieleicht: "vielleicht", wiederrum: "wiederum", standart: "Standard", vorraus: "voraus", seperat: "separat", netzwek: "Netzwerk" },
  en: { teh: "the", adn: "and", recieve: "receive", seperate: "separate", definately: "definitely", occured: "occurred", untill: "until", becuase: "because", doesnt: "doesn't", i: "I", adress: "address", netwrok: "network", wiht: "with", thier: "their" },
};
// Liefert die Korrektur für das letzte Wort in "text" oder null
function correction(text) {
  const lang = $("#lang").value, word = text.match(/[A-Za-zÄÖÜäöüß]+$/)?.[0];
  if (!lang || !word) return null;
  const before = text.slice(0, -word.length);
  let fix = FIXES[lang][word.toLowerCase()] || word;
  // Großschreibung am Satzanfang (Abkürzungen wie "z.B." bleiben unberührt)
  const start = !before.trim() || /\n\s*$|[a-zäöüß]{3}[.!?] +$/.test(before);
  if (start || word[0] !== word[0].toLowerCase()) fix = fix[0].toUpperCase() + fix.slice(1);
  return fix === word ? null : { word, fix };
}
function autocorrect(field, e) {
  $("#hints").replaceChildren();
  const done = e.inputType === "insertLineBreak" || (e.inputType === "insertText" && /^[ .,!?;:]$/.test(e.data));
  if (!done) return;
  const pos = field.selectionStart, found = correction(field.value.slice(0, pos - 1));
  if (!found) return;
  field.setSelectionRange(pos - 1 - found.word.length, pos - 1);
  document.execCommand("insertText", false, found.fix);   // bleibt mit Strg + Z rücknehmbar
  const after = pos - found.word.length + found.fix.length;
  field.setSelectionRange(after, after);
}

// Vollständige Prüfung über LanguageTool, nur auf Knopfdruck
async function checkText() {
  if (!settings.online) return $("#hints").replaceChildren(el("span", "Online-Prüfung ist in den Einstellungen ausgeschaltet."));
  const hints = $("#hints"), field = editor?.field;
  if (!field?.value.trim()) return hints.replaceChildren(el("span", "Zuerst ein Textfeld öffnen und schreiben."));
  const text = field.value;
  hints.replaceChildren(el("span", "Prüft …"));
  try {
    const response = await fetch("https://api.languagetool.org/v2/check", {
      method: "POST",
      body: new URLSearchParams({ text, language: $("#lang").value === "en" ? "en-US" : "de-DE" }),
    });
    if (!response.ok) throw new Error();
    const { matches } = await response.json();
    if (editor?.field !== field || field.value !== text) return hints.replaceChildren();
    showHints(field, matches);
  } catch {
    hints.replaceChildren(el("span", "Prüfung nicht erreichbar. Internetverbindung prüfen."));
  }
}
function showHints(field, matches) {
  const link = el("a", "Prüfung: LanguageTool");
  link.href = "https://languagetool.org";
  link.target = "_blank";
  const rows = matches.slice(0, 8).map((m) => {
    const row = el("span", "„" + field.value.substr(m.offset, m.length) + "“ → ");
    row.title = m.message;
    m.replacements.slice(0, 3).forEach(({ value }) => {
      const choose = el("button", value, () => {
        field.setRangeText(value, m.offset, m.offset + m.length);
        const rest = matches.filter((x) => x !== m);
        rest.forEach((x) => { if (x.offset > m.offset) x.offset += value.length - m.length; });
        showHints(field, rest);
        field.focus();
      });
      choose.onmousedown = (e) => e.preventDefault();
      row.append(choose);
    });
    if (!m.replacements.length) row.append(m.message);
    return row;
  });
  $("#hints").replaceChildren(...(rows.length ? rows : [el("span", "Keine Fehler gefunden.")]), link);
}

// ---------- Tastenkürzel ----------
// Tastenkombination als Text, z. B. "Strg+Z"; Umschalt zählt nur bei Buchstaben, Ziffern und Sondertasten
function comboOf(e) {
  let key = e.key;
  if (["Control", "Shift", "Alt", "Meta", "AltGraph"].includes(key)) return "";
  if (key === "=") key = "+";
  if (key === " ") key = "Leertaste";
  const plain = key.length === 1 && !/[a-z0-9äöü]/i.test(key);
  if (key.length === 1) key = key.toUpperCase();
  return [e.ctrlKey || e.metaKey ? "Strg" : "", e.altKey ? "Alt" : "", e.shiftKey && !plain ? "Umschalt" : "", key].filter(Boolean).join("+");
}
const KEY_RUN = {
  pen: () => setTool("pen"), marker: () => setTool("marker"), line: () => setTool("line"), shape: () => setTool("shape"), snap: () => toggleSnap(), eraser: () => setTool("eraser"), lasso: () => setTool("lasso"),
  text: () => setTool("text"), note: () => setTool("note"), sticker: () => setTool("sticker"), net: () => setTool("net"),
  newItem: () => (!$("#write").hidden ? addPage() : newNote()), dark: () => actions.dark(),
  undo: () => actions.undo(), redo: () => actions.redo(), sidebar: () => actions.toggle(),
  zoomIn: () => setZoom(zoom * 1.25), zoomOut: () => setZoom(zoom * 0.8), zoomReset: () => setZoom(1), settings: () => openSettings(), search: () => openPalette(),
};
const WRITING_ONLY = new Set(["pen", "marker", "line", "shape", "snap", "lasso", "eraser", "text", "note", "sticker", "net", "undo", "redo", "sidebar", "zoomIn", "zoomOut", "zoomReset"]);
let recording = null;   // Aktion, deren Kürzel gerade aufgenommen wird
addEventListener("keydown", (e) => {
  if (recording || $("#pick").open || !$("#settings").hidden) return;
  if (e.target.matches?.("input, textarea, select") || e.target.isContentEditable) {
    if (e.key === "Escape") e.target.blur();
    return;
  }
  const combo = comboOf(e);
  if (!combo) return;
  if (richSel && e.ctrlKey && ["B", "I", "U"].includes(e.key.toUpperCase())) return;   // Wortformat hat Vorrang
  const id = Object.keys(settings.keys).find((k) => settings.keys[k] && settings.keys[k] === combo);
  if (!id || (WRITING_ONLY.has(id) && $("#write").hidden)) return;
  e.preventDefault();
  KEY_RUN[id]();
});
// Kürzel in den Tooltips der Knöpfe anzeigen
function showKeys() {
  const hint = (id) => settings.keys[id] ? ` (${settings.keys[id].replaceAll("+", " + ").replace("+  + ", "+ +")})` : "";
  document.querySelectorAll("[data-tool]").forEach((b) => (b.title = b.getAttribute("aria-label") + hint(b.dataset.tool)));
  [["undo", "Rückgängig"], ["redo", "Wiederholen"], ["toggle", "Seitenleiste", "sidebar"], ["zoomIn", "Vergrößern"], ["zoomOut", "Verkleinern"]].forEach(([el_, label, id]) => ($("#" + el_).title = label + hint(id || el_)));
}

// ---------- Einstellungen: Seite, Sicherung, Hinweise ----------
let settingsReturn = "home", settingsTab = "Darstellung";
const TABS = ["Darstellung", "Schreiben", "Seiten", "Daten", "Papierkorb", "Datenschutz", "Tastenkürzel", "Versionen"];

function change(key, value) {
  settings[key] = value;
  applySettings();
  save();
  renderSettings(settingsTab);
}
function setRow(title, hint, control) {
  const row_ = el("div", ""), text = el("div", "");
  row_.className = "srow";
  text.className = "stext";
  text.append(el("b", title), el("small", hint || ""));
  row_.append(text, control);
  return row_;
}
function seg(key, options) {
  const box = el("div", "");
  box.className = "seg";
  options.forEach(([label, value]) => {
    const b = el("button", label, () => change(key, value));
    b.className = settings[key] === value ? "active" : "";
    box.append(b);
  });
  return box;
}
function toggle(key) {
  const label = el("label", ""), input = el("input", "");
  input.type = "checkbox";
  input.checked = !!settings[key];
  input.onchange = () => change(key, input.checked);
  label.className = "switch";
  label.append(input);
  return label;
}
function choice(key, options, number) {
  const select = el("select", "");
  options.forEach(([label, value]) => select.add(new Option(label, value)));
  select.value = settings[key];
  select.onchange = () => change(key, number ? Number(select.value) : select.value);
  return select;
}
const note = (text) => { const p = el("p", text); p.className = "snote"; return p; };

// Angemeldet: die Sicherung kommt direkt aus der Datenbank auf dem Server.
// Ohne Konto oder ohne Verbindung: die Kopie in diesem Browser.
async function exportAll() {
  let data = null;
  if (cloudOn() && cloud.token) {
    $("#state").textContent = "Sicherung wird vom Server geladen …";
    try {
      await flush();   // eigene, noch nicht gesendete Änderungen zuerst hochladen
      const [st, nb] = await Promise.all([api("GET", "/api/state"), api("GET", "/api/notebooks?since=0")]);
      if (st.data) {
        const items = new Map(nb.notebooks.filter((n) => !n.deleted).map((n) => [n.id, n.items]));
        data = { ...st.data, dark: document.documentElement.classList.contains("dark"),
          books: st.data.books.map((b) => ({ ...b, list: b.list.map((s) => ({ ...s, list: s.list.map((p) => ({ ...p, items: items.get(p.id) || [] })) })) })) };
      }
    } catch {}
    toast(data ? (pendingCount() ? "Aus der Datenbank exportiert. Einige Änderungen dieses Geräts warten noch auf den Upload." : "Aus der Datenbank exportiert")
      : "Server nicht erreichbar: Kopie aus diesem Browser exportiert");
    cloudStatus();
  }
  const blob = new Blob([JSON.stringify(data || snapshot())], { type: "application/json" });
  const link = el("a", "");
  link.href = URL.createObjectURL(blob);
  link.download = `snookpad-sicherung-${new Date().toISOString().slice(0, 10)}.json`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 4000);
  settings.lastBackup = Date.now();
  save();
  if (!$("#settings").hidden) renderSettings(settingsTab);
}
function importAll() {
  const pick = el("input", "");
  pick.type = "file";
  pick.accept = ".json,application/json";
  pick.onchange = async () => {
    try {
      const data = JSON.parse(await pick.files[0].text());
      if (!Array.isArray(data.books)) throw new Error();
      data.books.forEach((b) => b.list.forEach((s) => s.list.forEach((p) => { p.items ||= []; p.undo = []; p.redo = []; })));
      const finish = () => { save(); closeSettings(); };
      ask(`Die Sicherung enthält ${data.books.length} ${data.books.length === 1 ? "Fach" : "Fächer"}.`, [
        ["Zu vorhandenen hinzufügen", () => { books.push(...data.books); if (data.stickers) stickerLib.folders.push(...data.stickers.folders.filter((x) => !stickerLib.folders.some((l) => l.id === x.id))); finish(); }],
        ["Alles ersetzen", () => { books = data.books; recent = data.recent || recent; stickerLib = data.stickers || stickerLib; agenda = data.agenda || agenda; migrateGrades(); finish(); }],
      ]);
    } catch { ask("Die Datei ist keine gültige Sicherung.", []); }
  };
  pick.click();
}

// Aufnahme eines neuen Kürzels (läuft vor allen anderen Tasten-Handlern)
addEventListener("keydown", (e) => {
  if (!recording) return;
  e.preventDefault();
  e.stopImmediatePropagation();
  const id = recording;
  if (e.key === "Escape") { recording = null; return renderSettings("Tastenkürzel"); }
  if (e.key === "Delete" || e.key === "Backspace") settings.keys[id] = "";
  else {
    const combo = comboOf(e);
    if (!combo) return;   // nur Strg, Alt oder Umschalt gedrückt: weiter warten
    const taken = Object.keys(settings.keys).find((k) => k !== id && settings.keys[k] === combo);
    if (taken) settings.keys[taken] = "";   // doppelte Belegung auflösen
    settings.keys[id] = combo;
    if (taken) setTimeout(() => ask(`„${combo}“ war für „${KEY_ACTIONS.find((x) => x[0] === taken)[1]}“ belegt. Dort ist das Kürzel jetzt leer.`, []), 0);
  }
  recording = null;
  applySettings();
  save();
  renderSettings("Tastenkürzel");
}, true);
function renderSettings(tab) {
  if (tab !== "Tastenkürzel") recording = null;
  settingsTab = tab;
  const box = $("#settings"), old = box.querySelector(".spane")?.scrollTop || 0;
  const head = el("header", ""), nav_ = el("div", ""), pane = el("div", "");
  const back = el("button", "← Zurück", closeSettings), title = el("h1", "Einstellungen");
  head.append(back, title);
  nav_.className = "snav";
  (cloudOn() ? ["Konto", ...(cloud.admin ? ["Benutzer", "Server"] : []), ...TABS] : TABS).forEach((name) => { const b = el("button", name, () => renderSettings(name)); b.className = name === tab ? "active" : ""; nav_.append(b); });
  pane.className = "spane";
  pane.append(el("h2", tab));
  const add = (...rows) => pane.append(...rows);
  if (tab === "Konto") accountPane(add);
  if (tab === "Benutzer") usersPane(pane);
  if (tab === "Server") serverPane(pane);
  if (tab === "Darstellung") {
    const presets = el("div", "");
    presets.className = "presets";
    PRESETS.forEach((p) => {
      const card = el("button", "", () => {
        Object.assign(settings, { theme: p.theme, tint: p.tint, accent: p.accent, radius: p.radius, paperTone: p.paperTone });
        applySettings();
        save();
        renderSettings(tab);
      }), dots = el("span", "");
      dots.className = "pdots";
      p.dots.forEach((c) => { const d = el("i", ""); d.style.background = c; dots.append(d); });
      const on = settings.theme === p.theme && settings.tint === p.tint && settings.accent === p.accent && settings.radius === p.radius && settings.paperTone === p.paperTone;
      card.className = on ? "active" : "";
      card.append(dots, el("b", p.name));
      presets.append(card);
    });
    pane.append(el("h3", "Vorlagen"), presets);

    const colors = el("div", ""), reset = el("button", "Standard", () => change("accent", ""));
    colors.className = "swatches";
    swatches(colors, ACCENTS, settings.accent, (c) => { settings.accent = c; applySettings(); save(); });
    const accent = el("div", "");
    accent.className = "sctl";
    accent.append(colors, reset);
    const tints = el("div", "");
    tints.className = "tints";
    Object.entries(TINTS).forEach(([id, t]) => {
      const b = el("button", "", () => change("tint", id)), dot = el("span", "");
      dot.className = "chip";
      dot.style.background = t.chip;
      b.className = (settings.tint || "lavender") === id ? "active" : "";
      b.append(dot, t.name);
      tints.append(b);
    });
    const papers = el("div", "");
    papers.className = "tints";
    Object.entries(PAPER_TONES).forEach(([id, [label, color]]) => {
      const b = el("button", "", () => change("paperTone", id)), dot = el("span", "");
      dot.className = "chip";
      dot.style.background = color || "linear-gradient(135deg, #fff 50%, #272638 50%)";
      b.className = settings.paperTone === id ? "active" : "";
      b.append(dot, label);
      papers.append(b);
    });
    pane.append(el("h3", "Farben"));
    add(setRow("Design", "Automatisch folgt der Einstellung deines Geräts", seg("theme", [["Hell", "light"], ["Dunkel", "dark"], ["Automatisch", "auto"]])),
      setRow("Farbwelt", "Hintergrund, Leisten und Ränder", tints),
      setRow("Akzentfarbe", "Für Auswahl, Knöpfe und Markierungen; + für eine eigene Farbe", accent),
      setRow("Papierfarbe", "Farbe der Blätter, unabhängig vom Design", papers));
    pane.append(el("h3", "Form und Schrift"));
    add(setRow("Ecken", "Rundung von Knöpfen, Karten und Fenstern", seg("radius", [["Kantig", "s"], ["Normal", "m"], ["Rund", "l"]])),
      setRow("Schrift der Oberfläche", "Gilt für Menüs und Knöpfe, nicht für deine Notizen", choice("uiFont", Object.entries(UI_FONTS).map(([id, [label]]) => [label, id]))),
      setRow("Dichte", "Größe von Text und Knöpfen", seg("density", [["Kompakt", "compact"], ["Normal", "normal"], ["Groß", "large"]])),
      setRow("Seitenleiste", "Breite der Seitenübersicht", seg("side", [["Schmal", 220], ["Normal", 262], ["Breit", 330]])),
      setRow("Ruhemodus", "Bildschirmschoner mit schlafender Katze, wenn so lange nichts gedrückt wurde. Gilt nur für dieses Gerät.", (() => { const w = el("span", ""); w.className = "ctlrow"; w.append(seg("idle", [["Aus", 0], ["2 Min.", 2], ["5 Min.", 5], ["10 Min.", 10], ["30 Min.", 30]]), el("button", "Ansehen", () => Rest.start())); return w; })()));
    // Darstellung als Datei weitergeben, z. B. an Mitschüler
    const keys = ["theme", "tint", "accent", "radius", "uiFont", "density", "paperTone", "side"];
    const share = el("button", "Als Datei speichern", () => {
      const data = Object.fromEntries(keys.map((key) => [key, settings[key]]));
      download(new TextEncoder().encode(JSON.stringify({ snookpadDesign: 1, ...data }, null, 2)), "snookpad-design.json", "application/json");
    });
    const load = el("button", "Laden …", () => {
      const pickFile = el("input", "");
      pickFile.type = "file";
      pickFile.accept = ".json";
      pickFile.onchange = async () => {
        try {
          const data = JSON.parse(await pickFile.files[0].text());
          if (!data.snookpadDesign) throw new Error();
          keys.forEach((key) => { if (data[key] !== undefined) settings[key] = data[key]; });
          applySettings();
          save();
          renderSettings(tab);
        } catch { ask("Die Datei ist keine Snookpad-Darstellung.", []); }
      };
      pickFile.click();
    });
    const resetAll = el("button", "Zurücksetzen", () => { keys.forEach((key) => (settings[key] = DEFAULTS[key])); applySettings(); save(); renderSettings(tab); });
    const ctl = el("div", "");
    ctl.className = "sctl";
    ctl.append(share, load, resetAll);
    pane.append(el("h3", "Teilen"));
    add(setRow("Darstellung", "Eigene Einstellungen als Datei sichern oder eine Datei laden", ctl));
  }
  if (tab === "Schreiben") {
    add(setRow("Finger zeichnet", "Automatisch: Der Finger zeichnet, bis einmal ein Stift benutzt wurde. Danach scrollt der Finger nur (Schutz vor dem Handballen).", seg("finger", [["Automatisch", "auto"], ["Immer", "on"], ["Nie", "off"]])),
      setRow("Linienglättung", "Glättet zittrige Linien beim Zeichnen von Hand", seg("smooth", [["Aus", 0], ["Mittel", 1], ["Stark", 2]])),
      setRow("Standardschrift", "Für neue Textfelder", choice("font", [...$("#font").options].map((o) => [o.value, o.value]))),
      setRow("Standardgröße", "Für neue Textfelder", choice("size", [...$("#fsize").options].filter((o) => !o.className).map((o) => [o.value, o.value]), true)),
      setRow("Autokorrektur", "Sprache für Korrektur und Rechtschreibung", seg("lang", [["Deutsch", "de"], ["English", "en"], ["Aus", ""]])));
  }
  if (tab === "Seiten") {
    add(setRow("Standardpapier", "Vorauswahl für neue Notizbücher und Seiten", choice("paper", Object.entries(PAPER_NAMES).map(([v, l]) => [l, v]))),
      setRow("Rand links", "Vorauswahl für neue Notizbücher und Seiten", toggle("rim")),
      setRow("Datum auf der Seite", "Oben rechts auf jedem Blatt", toggle("showDate")),
      setRow("Datumsformat", "", seg("dateFormat", [["10.12.2026", "short"], ["10. Dezember 2026", "long"]])));
  }
  if (tab === "Daten") {
    const days = settings.lastBackup ? Math.floor((Date.now() - settings.lastBackup) / 864e5) : null;
    const usage = el("small", "");
    navigator.storage?.estimate?.().then(({ usage: used }) => { usage.textContent = (used / 1048576).toFixed(1) + " MB belegt"; });
    const wipe = el("button", "Alles löschen …", () => ask("Wirklich ALLE Notizen löschen? Das lässt sich nicht rückgängig machen.", [["Alles löschen", () => { books = []; settingsReturn = "home"; save(); closeSettings(); }]]));
    wipe.className = "danger";
    add(setRow("Sicherung exportieren", (cloudOn() && cloud.token ? "Alle Daten aus der Datenbank · " : "") + (days === null ? "Noch nie gesichert" : days === 0 ? "Zuletzt heute gesichert" : `Zuletzt vor ${days} Tagen gesichert`), el("button", "Exportieren", exportAll)),
      setRow("Sicherung importieren", "Aus einer exportierten Datei wiederherstellen", el("button", "Importieren …", importAll)),
      setRow("Erinnerung", "Hinweis auf der Startseite, wenn die letzte Sicherung zu lange her ist", seg("backupDays", [["Aus", 0], ["Wöchentlich", 7], ["Monatlich", 30]])),
      setRow("Speicher", "Belegter Platz im Browser", usage),
      setRow("Alle Notizen löschen", "Entfernt Fächer, Ordner, Notizbücher und Seiten", wipe));
  }
  if (tab === "Papierkorb") {
    pane.append(note(`Gelöschte Fächer, Ordner und Notizbücher bleiben ${TRASH_DAYS} Tage hier und werden danach endgültig entfernt.`));
    if (!trash.length) pane.append(el("p", "Der Papierkorb ist leer."));
    trash.forEach((t) => {
      const days = TRASH_DAYS - Math.floor((Date.now() - t.at) / 864e5), ctl = el("div", "");
      ctl.className = "sctl";
      const back = el("button", "Wiederherstellen", () => { restoreTrash(t); renderSettings(tab); });
      const gone = el("button", "Endgültig löschen", () => ask(`„${t.item.name}“ endgültig löschen?`, [["Löschen", () => { trash = trash.filter((x) => x !== t); save(); renderSettings(tab); }]]));
      gone.className = "danger";
      ctl.append(back, gone);
      const where = t.kind === "Fach" ? "" : t.kind === "Ordner" ? ` aus ${t.where.book}` : ` aus ${t.where.book} › ${t.where.folder}`;
      add(setRow(`${t.kind}: ${t.item.name}`, `Gelöscht am ${new Date(t.at).toLocaleDateString("de-DE")}${where} · noch ${days} ${days === 1 ? "Tag" : "Tage"}`, ctl));
    });
    if (trash.length) {
      const empty = el("button", "Papierkorb leeren", () => ask("Alle Einträge endgültig löschen?", [["Löschen", () => { trash = []; save(); renderSettings(tab); }]]));
      empty.className = "danger";
      pane.append(empty);
    }
  }
  if (tab === "Datenschutz") {
    add(setRow("Online-Prüfung (LanguageTool)", "Sendet beim Klick auf „Prüfen“ den Text an languagetool.org", toggle("online")),
      note((cloudOn() ? "Deine Notizen liegen auf deinem Snookpad-Server; dieser Browser hält nur eine Kopie für schnelles und Offline-Arbeiten. " : "Alle Notizen liegen nur in diesem Browser. ") + "Diese Funktionen brauchen Internet: die Online-Prüfung, das Erstellen von Mermaid-Diagrammen und der Import von PDF, Word, Excel und PowerPoint, weil dafür Bibliotheken nachgeladen werden. Fertige Seiten bleiben offline sichtbar."));
  }
  if (tab === "Tastenkürzel") {
    pane.append(note("Auf ein Kürzel klicken und die neue Taste oder Kombination drücken. Entf entfernt das Kürzel, Esc bricht ab."));
    KEY_ACTIONS.forEach(([id, label]) => {
      const key = el("button", settings.keys[id] || "—", () => {
        recording = id;
        key.textContent = "Taste drücken …";
        key.classList.add("recording");
      });
      key.className = "kbd";
      add(setRow(label, "", key));
    });
    const reset = el("button", "Alle zurücksetzen", () => { settings.keys = { ...DEFAULT_KEYS }; applySettings(); save(); renderSettings(tab); });
    pane.append(reset);
    const fixed = el("div", "");
    fixed.className = "keys";
    [["Strg + B / I / U", "Im Text: fett, kursiv, unterstrichen"], ["Entf", "Gewählte Linie, Form oder Auswahl löschen"], ["Strg + C / X / V / D", "Auswahl kopieren, ausschneiden, einfügen, duplizieren"], ["Umschalt beim Aufziehen", "Form gleich breit wie hoch"], ["Esc", "Menü, Auswahl oder Einstellungen schließen"], ["Strg + Mausrad", "Zoomen"], ["Rechtsklick auf Text", "Einzelne Wörter formatieren"], ["Rechtsklick auf Seite", "Drehen, duplizieren, ausschneiden, leeren"]]
      .forEach(([k, d]) => fixed.append(el("kbd", k), el("span", d)));
    pane.append(el("h3", "Feste Kürzel"), fixed);
  }
  if (tab === "Versionen") {
    pane.append(el("p", `Snookpad, installiert: Version ${APP_VERSION}`));
    CHANGELOG.forEach((entry, i) => {
      const block = el("section", "");
      block.className = "version";
      const head_ = el("h3", entry.v);
      head_.append(el("small", entry.date));
      if (i === 0) head_.append(el("em", "aktuell"));
      block.append(head_);
      [["neu", "Neu"], ["besser", "Verbessert"], ["behoben", "Behoben"], ["entfernt", "Entfernt"]].forEach(([key, label]) => {
        if (!entry[key]) return;
        const list = el("ul", "");
        entry[key].forEach((t) => list.append(el("li", t)));
        block.append(el("h4", label), list);
      });
      pane.append(block);
    });
    settings.seen = APP_VERSION;
    save();
  }
  const body = el("div", "");
  body.className = "sbody";
  body.append(nav_, pane);
  box.replaceChildren(head, body);
  pane.scrollTop = old;
}
function openSettings(tab) {
  closeEditor();
  closePanel();
  settingsReturn = !$("#write").hidden ? "write" : $("#homeBack").hidden ? "home" : "folders";
  $("#home").hidden = $("#write").hidden = true;
  $("#settings").hidden = false;
  renderSettings(tab || settingsTab);
}
function closeSettings() {
  $("#settings").hidden = true;
  if (settingsReturn === "write" && page) { $("#write").hidden = false; render(); }
  else if (settingsReturn === "folders" && foldersBook && books.includes(foldersBook)) showFolders(foldersBook);
  else showHome();
}
// Hinweise auf der Startseite: neue Version, fällige Sicherung
function renderNotice() {
  const notice = $("#notice"), parts = [];
  const bar = (text, ...buttons) => { const b = el("div", ""); b.className = "bar"; b.append(el("span", text), ...buttons); parts.push(b); };
  if (settings.seen !== APP_VERSION) bar(`Neu in Version ${APP_VERSION}`, el("button", "Ansehen", () => openSettings("Versionen")), el("button", "Schließen", () => { settings.seen = APP_VERSION; save(); renderNotice(); }));
  const due = settings.backupDays && Date.now() - settings.lastBackup > settings.backupDays * 864e5;
  if (due) bar(settings.lastBackup ? `Die letzte Sicherung ist über ${settings.backupDays === 7 ? "eine Woche" : "einen Monat"} her.` : "Es gibt noch keine Sicherung.", el("button", "Jetzt sichern", exportAll));
  notice.replaceChildren(...parts);
}
$("#settingsBtn").onclick = $("#settingsBtn2").onclick = () => openSettings();

// ---------- Übersicht (Dashboard) ----------
const pad = (n) => String(n).padStart(2, "0");
const isoDay = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const parseDay = (s_) => { const [y, m, d] = s_.split("-").map(Number); return new Date(y, m - 1, d); };
let calMonth = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
function weekNumber(d) {
  const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  t.setUTCDate(t.getUTCDate() + 4 - (t.getUTCDay() || 7));
  return Math.ceil(((t - Date.UTC(t.getUTCFullYear(), 0, 1)) / 864e5 + 1) / 7);
}
function relDay(s_) {
  const diff = Math.round((parseDay(s_) - parseDay(isoDay(new Date()))) / 864e5);
  if (diff === 0) return "heute";
  if (diff === 1) return "morgen";
  if (diff === -1) return "gestern";
  return diff > 0 ? `in ${diff} Tagen` : `vor ${-diff} Tagen`;
}
const subjectColor = (name) => books.find((b) => b.name === name)?.color || "var(--accent)";
function subjectSelect(value) {
  const select = el("select", "");
  select.add(new Option("Ohne Fach", ""));
  books.forEach((b) => select.add(new Option(b.name, b.name)));
  select.value = value || "";
  return select;
}
function widget(cls, title, ...extra) {
  const box = el("section", ""), head = el("div", "");
  box.className = "w " + cls;
  head.className = "whead";
  if (title) head.append(el("h3", title), ...extra);
  box.append(head);
  return box;
}

// Uhr: aktualisiert sich jede Sekunde, solange die Übersicht sichtbar ist
function tickClock() {
  const box = $("#dash .clock");
  if (!box || $("#dash").hidden) return;
  const now = new Date();
  box.querySelector(".hm").textContent = `${pad(now.getHours())}:${pad(now.getMinutes())}`;
  box.querySelector(".sec").textContent = pad(now.getSeconds());
  box.querySelector(".day").textContent = now.toLocaleDateString("de-DE", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
  box.querySelector(".kw").textContent = `Kalenderwoche ${weekNumber(now)}`;
  if (box.dataset.day !== isoDay(now)) { box.dataset.day = isoDay(now); if (box.dataset.ready) renderDash(); }
  box.dataset.ready = "1";
}
setInterval(tickClock, 1000);

function editEvent(day, ev) {
  const title = el("input", ""), date = el("input", ""), subject = subjectSelect(ev?.subject);
  title.placeholder = "Titel";
  title.value = ev?.title || "";
  date.type = "date";
  date.value = ev?.date || day;
  const go = () => {
    if (!title.value.trim()) return title.focus();
    const data = { id: ev?.id || Date.now(), title: title.value.trim(), date: date.value || day, subject: subject.value };
    agenda.events = [...agenda.events.filter((x) => x.id !== data.id), data];
    $("#pick").close();
    save();
    renderDash();
  };
  title.onkeydown = (e) => { if (e.key === "Enter") { e.preventDefault(); go(); } };
  const parts = [el("p", ev ? "Termin bearbeiten" : "Neuer Termin"), title, date, subject];
  if (ev) parts.push(el("button", "Löschen", () => { agenda.events = agenda.events.filter((x) => x.id !== ev.id); $("#pick").close(); save(); renderDash(); }));
  $("#pick").replaceChildren(...parts, el("button", "Abbrechen", () => $("#pick").close()), el("button", ev ? "Speichern" : "Anlegen", go));
  $("#pick").showModal();
  title.focus();
}

let openDay = null;
// Aufgeklappter Tag im Kalender: alle Einträge mit Bearbeiten, Abhaken und Hinzufügen
function dayPanel(day) {
  const box = el("div", ""), head = el("div", ""), list = el("div", "");
  box.className = "dayview";
  head.className = "dvhead";
  const addEvent = el("button", "Termin", () => editEvent(day));
  addEvent.prepend(icon("plus"));
  const close = el("button", "", () => { openDay = null; renderDash(); });
  close.className = "icon";
  close.title = "Zuklappen";
  close.append(icon("back"));
  close.classList.add("up");
  head.append(el("h4", parseDay(day).toLocaleDateString("de-DE", { weekday: "long", day: "numeric", month: "long" }) + ` · ${relDay(day)}`), addEvent, close);
  const events = agenda.events.filter((x) => x.date === day);
  if (!events.length) list.append(el("p", "Keine Einträge an diesem Tag."));
  events.forEach((ev) => {
    const row_ = el("button", "", () => editEvent(day, ev)), text = el("span", "");
    row_.className = "dvitem";
    row_.style.setProperty("--sc", subjectColor(ev.subject));
    text.append(el("b", ev.title), el("small", ["Termin", ev.subject].filter(Boolean).join(" · ")));
    row_.append(text);
    list.append(row_);
  });
  list.className = "dvlist";
  box.append(head, list);
  return box;
}

// ---------- Noten ----------
let gradeSel = null, editingDash = false;
const num = (v) => { const n = parseFloat(String(v).replace(",", ".")); return Number.isFinite(n) ? n : null; };
const fmt = (n, d = 2) => n == null ? "–" : n.toLocaleString("de-DE", { minimumFractionDigits: d, maximumFractionDigits: d });
const gradeTone = (g) => g == null ? "" : g <= 2.5 ? "good" : g <= 4 ? "mid" : "bad";
function average(list) {
  const valid = list.filter((g) => num(g.grade) != null);
  return valid.length ? valid.reduce((sum, g) => sum + num(g.grade), 0) / valid.length : null;
}
const spiegelCount = (sp) => (sp || []).reduce((a, b) => a + b, 0);
const spiegelAvg = (sp) => spiegelCount(sp) ? sp.reduce((sum, n, i) => sum + n * (i + 1), 0) / spiegelCount(sp) : null;
// Note als Text mit Tendenz, z. B. 1,7 → „2+“
function gradeLabel(v) {
  const n = Math.round(v), diff = Math.round((v - n) * 10) / 10;
  if (Math.abs(diff) === 0.3) return n + (diff < 0 ? "+" : "−");
  return fmt(v, v % 1 ? 1 : 0);
}
// Ältere Noten hingen am Namen eines Fachs: in Klassenfächer mit Kennung umwandeln
function migrateGrades() {
  agenda.grades ||= [];
  agenda.subjects ||= [];
  agenda.grades.forEach((g) => {
    if (g.sid) return;
    let sub = agenda.subjects.find((x) => x.name === (g.subject || "Ohne Fach"));
    if (!sub) {
      sub = { id: "g" + Date.now() + Math.random(), name: g.subject || "Ohne Fach", color: books.find((b) => b.name === g.subject)?.color || "#6c63d9" };
      agenda.subjects.push(sub);
    }
    g.sid = sub.id;
  });
}
const subOf = (id) => agenda.subjects.find((x) => x.id === id);
const gradesOf = (id) => agenda.grades.filter((g) => g.sid === id);
function overall() {
  const means = agenda.subjects.map((x) => average(gradesOf(x.id))).filter((x) => x != null);
  return means.length ? means.reduce((a, b) => a + b, 0) / means.length : null;
}
function badge(v, digits = 2) {
  const b = el("b", fmt(v, digits));
  b.className = "gbadge " + gradeTone(v);
  return b;
}
function spiegelChart(sp, own, big) {
  const chart = el("div", ""), max = Math.max(...sp, 1), mine = own ? Math.min(6, Math.max(1, Math.round(own))) : 0;
  chart.className = "spiegel" + (big ? " big" : "");
  sp.forEach((n, i) => {
    const col = el("div", ""), bar = el("i", "");
    bar.style.height = Math.max(3, (n / max) * (big ? 70 : 26)) + "px";
    col.className = i + 1 === mine ? "own" : "";
    col.append(el("small", String(n)), bar, el("span", String(i + 1)));
    chart.append(col);
  });
  return chart;
}

function addGradeSubject(done) {
  askNamed("Neues Fach", PALETTE[agenda.subjects.length % PALETTE.length], (name, color) => {
    const sub = { id: "g" + Date.now(), name, color };
    agenda.subjects.push(sub);
    gradeSel = sub.id;
    save();
    done ? done(sub) : renderGrades();
  });
}
function editGradeSubject(sub) {
  ask(`Fach „${sub.name}“`, [
    ["Name und Farbe ändern", () => askNamed("Fach bearbeiten", sub.color, (n, c) => { sub.name = n; sub.color = c; save(); renderGrades(); }, sub.name, "Speichern")],
    ["Löschen", () => ask(`„${sub.name}“ und alle ${gradesOf(sub.id).length} Noten löschen?`, [["Löschen", () => {
      agenda.subjects = agenda.subjects.filter((x) => x !== sub);
      agenda.grades = agenda.grades.filter((g) => g.sid !== sub.id);
      gradeSel = agenda.subjects[0]?.id || null;
      save();
      renderGrades();
    }]])],
  ]);
}

// Vorlage für eine Note: 1–6 mit Tendenz, Gewichtung, Notenspiegel
function editGrade(g, sid) {
  if (!agenda.subjects.length) return addGradeSubject((sub) => editGrade(null, sub.id));
  const state = { value: g ? num(g.grade) : null };
  const title = el("input", ""), subject = el("select", ""), date = el("input", ""), klass = el("input", "");
  agenda.subjects.forEach((x) => subject.add(new Option(x.name, x.id)));
  subject.value = g?.sid || sid || agenda.subjects[0].id;
  title.placeholder = "Titel (optional), z. B. Klausur";
  title.value = g?.title || "";
  date.type = "date";
  date.value = g?.date || isoDay(new Date());

  // Note 1–6 plus Tendenz: „+“ = 0,3 besser, „−“ = 0,3 schlechter (2+ = 1,7; 2− = 2,3)
  const picker = el("div", ""), tend = el("div", ""), shown = el("b", "–");
  picker.className = "gpick";
  tend.className = "seg gtend";
  const pick = { n: null, t: 0 };
  if (state.value != null) { pick.n = Math.round(state.value); const d = Math.round((state.value - pick.n) * 10) / 10; pick.t = Math.abs(d) === 0.3 ? d : 0; }
  const set = () => {
    state.value = pick.n == null ? null : Math.min(6, Math.max(0.7, Math.round((pick.n + pick.t) * 10) / 10));
    picker.querySelectorAll("button").forEach((b) => b.classList.toggle("active", Number(b.dataset.n) === pick.n));
    tend.querySelectorAll("button").forEach((b) => b.classList.toggle("active", Number(b.dataset.t) === pick.t));
    shown.textContent = state.value == null ? "–" : gradeLabel(state.value);
    shown.className = "gbadge big " + gradeTone(state.value);
    if (spBox.children.length) updateSp();
  };
  for (let n = 1; n <= 6; n++) {
    const b = el("button", String(n), () => { pick.n = n; set(); });
    b.dataset.n = n;
    b.className = "g" + n;
    picker.append(b);
  }
  [["+", -0.3], ["glatt", 0], ["−", 0.3]].forEach(([l, t]) => {
    const b = el("button", l, () => { pick.t = t; set(); });
    b.dataset.t = t;
    tend.append(b);
  });
  const noteRow = el("div", "");
  noteRow.className = "grow";
  noteRow.append(picker, tend, shown);

  // Notenspiegel mit Vorschau, Teilnehmerzahl und Klassenschnitt
  var spBox = el("div", ""), counts = [], spInfo = el("div", ""), spPreview = el("div", "");
  spBox.className = "spiegel-in";
  const updateSp = () => {
    const sp = counts.map((c) => Math.max(0, parseInt(c.value, 10) || 0));
    spPreview.replaceChildren(spiegelCount(sp) ? spiegelChart(sp, state.value, true) : el("small", "Noch kein Notenspiegel eingetragen."));
    spInfo.textContent = spiegelCount(sp) ? `${spiegelCount(sp)} Teilnehmer · Klassenschnitt ${fmt(spiegelAvg(sp))}` : "";
  };
  for (let i = 1; i <= 6; i++) {
    const field = el("label", ""), input = el("input", "");
    input.type = "number";
    input.min = "0";
    input.value = g?.spiegel?.[i - 1] || "";
    input.placeholder = "0";
    input.oninput = updateSp;
    field.append(el("span", "Note " + i), input);
    counts.push(input);
    spBox.append(field);
  }
  spInfo.className = "spinfo";
  spPreview.className = "sppreview";
  klass.placeholder = "Klassenschnitt (wenn kein Notenspiegel)";
  klass.inputMode = "decimal";
  klass.value = g?.klass != null ? fmt(g.klass) : "";
  const info = el("small", "");
  info.className = "hint";
  const section_ = (label) => { const h = el("h5", label); h.className = "dsec"; return h; };
  const go = () => {
    if (state.value == null) { info.textContent = "Bitte eine Note von 1 bis 6 wählen."; return; }
    const sp = counts.map((c) => Math.max(0, parseInt(c.value, 10) || 0));
    const data = { id: g?.id || Date.now(), sid: subject.value, title: title.value.trim(), date: date.value, grade: state.value, klass: num(klass.value), spiegel: sp.some(Boolean) ? sp : null };
    agenda.grades = g ? agenda.grades.map((x) => x.id === g.id ? data : x) : [...agenda.grades, data];
    gradeSel = data.sid;
    $("#pick").close();
    save();
    if (!$("#gradesPage").hidden) renderGrades();
    if (!$("#dash").hidden) renderDash();
  };
  title.onkeydown = (e) => { if (e.key === "Enter") { e.preventDefault(); go(); } };
  const parts = [el("p", g ? "Note bearbeiten" : "Note eintragen"), subject, section_("Note"), noteRow, title, date, section_("Notenspiegel (optional)"), spBox, spPreview, spInfo, klass, info];
  if (g) parts.push(el("button", "Löschen", () => { agenda.grades = agenda.grades.filter((x) => x.id !== g.id); $("#pick").close(); save(); renderGrades(); if (!$("#dash").hidden) renderDash(); }));
  $("#pick").replaceChildren(...parts, el("button", "Abbrechen", () => $("#pick").close()), el("button", g ? "Speichern" : "Eintragen", go));
  $("#pick").classList.add("wide");
  $("#pick").addEventListener("close", () => $("#pick").classList.remove("wide"), { once: true });
  set();
  updateSp();
  $("#pick").showModal();
  title.focus();
}

// Bereich „Noten“: links Klassenfächer, rechts die Noten des gewählten Fachs
function renderGrades() {
  const page_ = $("#gradesPage");
  if (!subOf(gradeSel)) gradeSel = agenda.subjects[0]?.id || null;
  const aside = el("aside", ""), main_ = el("section", "");
  aside.className = "gside";
  main_.className = "gmain";
  const head = el("div", "");
  head.className = "gshead";
  const add = el("button", "", () => addGradeSubject());
  add.className = "icon";
  add.title = "Fach hinzufügen";
  add.append(icon("plus"));
  head.append(el("h3", "Fächer"), add);
  aside.append(head);
  agenda.subjects.forEach((sub) => {
    const b = el("button", "", () => { gradeSel = sub.id; renderGrades(); }), text = el("span", "");
    b.className = "gsubject" + (sub.id === gradeSel ? " active" : "");
    b.style.setProperty("--sc", sub.color);
    const n = gradesOf(sub.id).length;
    text.append(el("b", sub.name), el("small", `${n} ${n === 1 ? "Note" : "Noten"}`));
    b.append(text, badge(average(gradesOf(sub.id))));
    aside.append(b);
  });
  if (!agenda.subjects.length) {
    aside.append(el("p", "Lege deine Fächer an, zum Beispiel Netzwerktechnik oder Deutsch."));
    const first = el("button", "Fach anlegen", () => addGradeSubject());
    first.className = "primary";
    aside.append(first);
  } else {
    const total = el("div", "");
    total.className = "gtotal";
    total.append(el("span", "Schnitt aller Fächer"), badge(overall()));
    aside.append(total);
  }

  const sub = subOf(gradeSel);
  if (!sub) {
    main_.append(el("p", "Wähle links ein Klassenfach oder lege eines an."));
  } else {
    const list = gradesOf(sub.id).sort((a, b) => (b.date || "").localeCompare(a.date || ""));
    const top = el("div", ""), title = el("div", ""), more = el("button", "", () => editGradeSubject(sub)), addG = el("button", "Note eintragen", () => editGrade(null, sub.id));
    top.className = "gtop";
    title.className = "gtitle";
    title.style.setProperty("--sc", sub.color);
    title.append(el("h2", sub.name), el("small", `${list.length} ${list.length === 1 ? "Note" : "Noten"}`));
    more.className = "icon";
    more.title = "Fach bearbeiten oder löschen";
    more.textContent = "⋯";
    addG.className = "primary";
    addG.prepend(icon("plus"));
    const avg = average(list), big = badge(avg);
    big.classList.add("big");
    top.append(title, big, more, addG);
    main_.append(top);
    if (!list.length) main_.append(el("p", "Noch keine Noten in diesem Fach."));
    else {
      const table = el("div", "");
      table.className = "gtable";
      ["Datum", "Titel", "Klassenschnitt", "Notenspiegel", "Note"].forEach((h) => { const c = el("span", h); c.className = "gth"; table.append(c); });
      list.forEach((g) => {
        const rowBtn = el("button", "", () => editGrade(g));
        rowBtn.className = "grow-item";
        const classAvg = g.klass != null ? g.klass : spiegelAvg(g.spiegel);
        const better = classAvg != null ? (g.grade < classAvg ? "besser" : g.grade > classAvg ? "schlechter" : "gleich") : "";
        const cAvg = el("span", classAvg != null ? fmt(classAvg) : "–");
        if (better) cAvg.title = `Deine Note ist ${better} als der Klassenschnitt`;
        rowBtn.append(
          el("span", g.date ? parseDay(g.date).toLocaleDateString("de-DE", { day: "2-digit", month: "2-digit", year: "numeric" }) : "–"),
          el("b", g.title || "–"),
          cAvg,
          g.spiegel ? spiegelChart(g.spiegel, g.grade) : el("span", "–"),
          (() => { const b = el("b", gradeLabel(g.grade)); b.className = "gbadge " + gradeTone(g.grade); b.title = fmt(g.grade, 1); return b; })(),
        );
        table.append(rowBtn);
      });
      main_.append(table);
    }
  }
  page_.replaceChildren(aside, main_);
}

// Kurzfassung für die Übersicht
function gradesWidget() {
  const open = el("button", "Alle Noten", () => { homeView = "grades"; showHome(); });
  open.className = "ghost";
  const box = widget("grades", "Noten", open);
  if (!agenda.subjects.length) {
    box.append(el("p", "Im Bereich „Noten“ legst du Fächer an und trägst Noten mit Notenspiegel ein."));
    return box;
  }
  const total = el("div", "");
  total.className = "gtotal";
  total.append(el("span", "Schnitt aller Fächer"), badge(overall()));
  box.append(total);
  agenda.subjects.forEach((sub) => {
    const row_ = el("button", "", () => { gradeSel = sub.id; homeView = "grades"; showHome(); }), label = el("span", "");
    row_.className = "gsub";
    row_.style.setProperty("--sc", sub.color);
    const n = gradesOf(sub.id).length;
    label.append(el("b", sub.name), el("small", `${n} ${n === 1 ? "Note" : "Noten"}`));
    row_.append(label, badge(average(gradesOf(sub.id))));
    box.append(row_);
  });
  return box;
}

// ---------- Übersicht: Widgets mit der Maus verschieben und Breite ziehen ----------
const SIZES = [["s", 4], ["m", 6], ["l", 8], ["xl", 12]];
function storeOrder() {
  const order = [...$("#dash").querySelectorAll(":scope > .w")].map((n) => n.dataset.wid);
  settings.layout = [...order.map((id) => settings.layout.find((w) => w.id === id)), ...settings.layout.filter((w) => !order.includes(w.id))];
  save();
}
function startMove(e, box) {
  if (e.button !== 0) return;
  e.preventDefault();
  const dash = $("#dash"), rect = box.getBoundingClientRect(), dx = e.clientX - rect.left, dy = e.clientY - rect.top;
  const ghost = box.cloneNode(true);
  ghost.classList.add("wghost");
  ghost.style.cssText = `width:${rect.width}px;height:${Math.min(rect.height, 320)}px;left:${rect.left}px;top:${rect.top}px`;
  document.body.append(ghost);
  box.classList.add("wplace");
  let scroll = 0;
  const timer = setInterval(() => { if (scroll) dash.scrollTop += scroll; }, 16);
  const move = (ev) => {
    ghost.style.left = ev.clientX - dx + "px";
    ghost.style.top = ev.clientY - dy + "px";
    const r = dash.getBoundingClientRect();
    scroll = ev.clientY < r.top + 50 ? -12 : ev.clientY > r.bottom - 50 ? 12 : 0;
    const target = document.elementsFromPoint(ev.clientX, ev.clientY).find((n) => n.parentNode === dash && n.classList.contains("w") && n !== box);
    if (!target) return;
    const t = target.getBoundingClientRect();
    // Erst tauschen, wenn der Zeiger in der inneren Hälfte des Ziels ist (verhindert Flackern)
    if (ev.clientX < t.left + t.width * 0.25 || ev.clientX > t.right - t.width * 0.25 || ev.clientY < t.top + t.height * 0.2 || ev.clientY > t.bottom - t.height * 0.2) return;
    if (box.compareDocumentPosition(target) & Node.DOCUMENT_POSITION_FOLLOWING) target.after(box); else target.before(box);
  };
  const up = () => {
    removeEventListener("pointermove", move);
    removeEventListener("pointerup", up);
    removeEventListener("pointercancel", up);
    clearInterval(timer);
    ghost.remove();
    box.classList.remove("wplace");
    storeOrder();
  };
  addEventListener("pointermove", move);
  addEventListener("pointerup", up);
  addEventListener("pointercancel", up);
}
function startResize(e, box, entry) {
  if (e.button !== 0) return;
  e.preventDefault();
  e.stopPropagation();
  const dash = $("#dash"), style = getComputedStyle(dash), gap = parseFloat(style.columnGap) || 18;
  const col = (dash.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight) - gap * 11) / 12;
  const startX = e.clientX, startW = box.getBoundingClientRect().width;
  box.classList.add("wsizing");
  const move = (ev) => {
    const cols = (startW + ev.clientX - startX + gap) / (col + gap);
    const [size] = SIZES.reduce((best, cur) => Math.abs(cur[1] - cols) < Math.abs(best[1] - cols) ? cur : best);
    if (size === entry.size) return;
    box.classList.remove("size-" + entry.size);
    entry.size = size;
    box.classList.add("size-" + size);
    box.dataset.size = SIZE_NAMES[size];
  };
  const up = () => {
    removeEventListener("pointermove", move);
    removeEventListener("pointerup", up);
    box.classList.remove("wsizing");
    save();
    renderDash();
  };
  addEventListener("pointermove", move);
  addEventListener("pointerup", up);
}
const SIZE_NAMES = { s: "Schmal", m: "Mittel", l: "Breit", xl: "Ganze Breite" };
function layoutChange(run) { run(); save(); renderDash(); }
function decorate(box, entry) {
  box.dataset.wid = entry.id;
  box.dataset.size = SIZE_NAMES[entry.size] || "Schmal";
  const grip = el("button", "");
  grip.className = "wgrip";
  grip.title = "Ziehen zum Verschieben";
  grip.setAttribute("aria-label", "Widget verschieben");
  grip.append(icon("grip"));
  grip.onpointerdown = (e) => { e.stopPropagation(); startMove(e, box); };
  const handle = el("span", "");
  handle.className = "wresize";
  handle.title = "Ziehen, um die Breite zu ändern";
  handle.onpointerdown = (e) => startResize(e, box, entry);
  box.append(grip, handle);
  if (editingDash) {
    box.onpointerdown = (e) => { if (!e.target.closest(".wedit, .wresize")) startMove(e, box); };
    const bar = el("div", "");
    bar.className = "wedit";
    bar.append(el("button", "Ausblenden", () => layoutChange(() => { entry.on = false; })));
    box.append(bar);
  }
}
function dashTools() {
  const tools = el("div", "");
  tools.className = "dtools";
  if (!editingDash) {
    const edit = el("button", "Widgets ein- und ausblenden", () => { editingDash = true; renderDash(); });
    edit.className = "ghost";
    edit.prepend(icon("sidebar"));
    tools.append(el("span", "Widgets am Griff oben links verschieben, an der Ecke unten rechts breiter ziehen."), edit);
    return tools;
  }
  const hidden = settings.layout.filter((w) => !w.on);
  tools.append(el("span", hidden.length ? "Ausgeblendet:" : "Alle Widgets sind sichtbar."));
  hidden.forEach((w) => {
    const b = el("button", WIDGETS[w.id], () => layoutChange(() => { w.on = true; }));
    b.prepend(icon("plus"));
    tools.append(b);
  });
  const spacer = el("span", "");
  spacer.className = "space";
  const reset = el("button", "Zurücksetzen", () => layoutChange(() => { settings.layout = normalLayout(); }));
  const done = el("button", "Fertig", () => { editingDash = false; renderDash(); });
  done.className = "primary";
  tools.append(spacer, reset, done);
  return tools;
}
function renderDash() {
  const dash = $("#dash"), today = isoDay(new Date());
  // Uhr
  const clock = widget("clock", "");
  const time = el("div", "");
  time.className = "time";
  time.append(el("span", ""), el("span", ""));
  time.children[0].className = "hm";
  time.children[1].className = "sec";
  const day = el("div", ""), kw = el("div", "");
  day.className = "day";
  kw.className = "kw";
  clock.append(time, day, kw);

  // Kalender
  const prev = el("button", "", () => { calMonth = new Date(calMonth.getFullYear(), calMonth.getMonth() - 1, 1); renderDash(); });
  const next = el("button", "", () => { calMonth = new Date(calMonth.getFullYear(), calMonth.getMonth() + 1, 1); renderDash(); });
  const now = el("button", "Heute", () => { calMonth = new Date(new Date().getFullYear(), new Date().getMonth(), 1); renderDash(); });
  prev.className = next.className = "icon";
  prev.append(icon("back"));
  next.append(icon("back"));
  next.classList.add("flip");
  prev.title = "Voriger Monat";
  next.title = "Nächster Monat";
  const nav_ = el("div", "");
  nav_.className = "grp";
  nav_.append(prev, now, next);
  const month = el("select", ""), year = el("select", ""), pickers = el("div", "");
  month.setAttribute("aria-label", "Monat");
  year.setAttribute("aria-label", "Jahr");
  for (let m = 0; m < 12; m++) month.add(new Option(new Date(2026, m, 1).toLocaleDateString("de-DE", { month: "long" }), m));
  const thisYear = new Date().getFullYear(), shownYear = calMonth.getFullYear();
  for (let y = Math.min(thisYear - 5, shownYear); y <= Math.max(thisYear + 5, shownYear); y++) year.add(new Option(y, y));
  month.value = calMonth.getMonth();
  year.value = shownYear;
  month.onchange = year.onchange = () => { calMonth = new Date(Number(year.value), Number(month.value), 1); openDay = null; renderDash(); };
  pickers.className = "calpick";
  pickers.append(month, year);
  const cal = widget("calendar", "", pickers, nav_);
  cal.querySelector(".whead").replaceChildren(pickers, nav_);
  const grid = el("div", "");
  grid.className = "cgrid";
  ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"].forEach((n) => { const h = el("span", n); h.className = "dow"; grid.append(h); });
  const first = (calMonth.getDay() + 6) % 7, start = new Date(calMonth.getFullYear(), calMonth.getMonth(), 1 - first);
  for (let i = 0; i < 42; i++) {
    const d = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i), key = isoDay(d);
    const cellBtn = el("button", "", () => { openDay = openDay === key ? null : key; renderDash(); }), dots = el("span", "");
    if (key === openDay) cellBtn.classList.add("open");
    cellBtn.className = "cday" + (d.getMonth() !== calMonth.getMonth() ? " other" : "") + (key === today ? " today" : "") + (d.getDay() % 6 === 0 ? " weekend" : "");
    cellBtn.append(el("b", String(d.getDate())), dots);
    dots.className = "dots";
    const items = agenda.events.filter((x) => x.date === key);
    // Bis zu zwei Einträge mit Titel, der Rest als „+ N weitere“
    items.slice(0, 2).forEach((x) => {
      const chip = el("i", x.title);
      chip.style.setProperty("--sc", subjectColor(x.subject));
      dots.append(chip);
    });
    if (items.length > 2) { const more = el("i", `+ ${items.length - 2} weitere`); more.className = "more"; dots.append(more); }
    if (items.length) cellBtn.classList.add("has");
    cellBtn.title = items.map((x) => x.title).join(", ") || "Tag öffnen";
    grid.append(cellBtn);
    // Am Ende der Woche den geöffneten Tag aufklappen
    if (i % 7 === 6 && openDay) {
      const weekStart = isoDay(new Date(d.getFullYear(), d.getMonth(), d.getDate() - 6));
      if (openDay >= weekStart && openDay <= key) grid.append(dayPanel(openDay));
    }
  }
  cal.append(grid);

  // Nächste Termine
  const upcoming = [
    ...agenda.events.filter((x) => x.date >= today).map((x) => ({ ...x, when: x.date, label: "Termin", open: () => editEvent(x.date, x) })),
  ].sort((a, b) => a.when.localeCompare(b.when)).slice(0, 6);
  const nextBox = widget("next", "Nächste Termine", (() => { const b = el("button", "", () => editEvent(today)); b.className = "icon"; b.title = "Termin eintragen"; b.append(icon("plus")); return b; })());
  if (!upcoming.length) nextBox.append(el("p", "Keine anstehenden Termine. Tippe auf einen Tag im Kalender, um einen einzutragen."));
  upcoming.forEach((x) => {
    const row_ = el("button", "", x.open), bar = el("i", ""), text = el("span", ""), when = el("small", relDay(x.when));
    row_.className = "item";
    bar.style.background = subjectColor(x.subject);
    text.append(el("b", x.title), el("small", [x.label, x.subject, parseDay(x.when).toLocaleDateString("de-DE", { weekday: "short", day: "numeric", month: "short" })].filter(Boolean).join(" · ")));
    when.className = x.when === today ? "soon" : "";
    row_.append(bar, text, when);
    nextBox.append(row_);
  });

  // Zuletzt bearbeitet
  const recentBox = widget("recent", "Zuletzt bearbeitet");
  const all = [];
  books.forEach((b) => b.list.forEach((sec, i) => sec.list.forEach((p, j) => { if (p.opened) all.push({ b, sec, p, i, j }); })));
  all.sort((a, b) => b.p.opened - a.p.opened);
  if (!all.length) recentBox.append(el("p", "Hier erscheinen die zuletzt geöffneten Notizbücher."));
  const list = el("div", "");
  list.className = "rlist";
  all.slice(0, 4).forEach(({ b, sec, p, i, j }) => {
    const tile = el("button", "", () => openAt(b, i, j)), small = document.createElement("canvas"), text = el("span", "");
    small.width = 120;
    small.height = Math.round(120 * H / W);
    drawThumb(small, p, 0);
    text.append(el("b", p.name), el("small", `${b.name} · ${sec.name}`));
    tile.style.setProperty("--sc", sec.color || b.color);
    tile.append(small, text);
    list.append(tile);
  });
  recentBox.append(list);

  const boxes = { clock, calendar: cal, next: nextBox, grades: gradesWidget(), recent: recentBox };
  const visible = settings.layout.filter((w) => w.on);
  const shown = visible.map((entry) => {
    const box = boxes[entry.id];
    box.classList.add("size-" + (entry.size || "s"));
    decorate(box, entry);
    return box;
  });
  dash.classList.toggle("editing", editingDash);
  dash.replaceChildren(dashTools(), ...shown);
  tickClock();
}
document.querySelectorAll("#homeTabs button").forEach((b) => (b.onclick = () => { homeView = b.dataset.view; $("#search").value = ""; showHome(); }));

// ---------- Netzplan: Geräte, Schnittstellen, Kabel, Ping ----------
const L2_KINDS = new Set(["Switch", "Access Point"]), ROUTER_KINDS = new Set(["Router", "Firewall"]);
const DEV_PREFIX = { Router: "R", Switch: "SW", PC: "PC", Laptop: "Laptop", Server: "Server", Firewall: "FW", Cloud: "Internet", "Access Point": "AP", Drucker: "Drucker" };
const DEV_IFACES = {
  Router: ["Gi0/0", "Gi0/1", "Gi0/2"], Switch: ["Fa0/1", "Fa0/2", "Fa0/3", "Fa0/4", "Fa0/5", "Fa0/6", "Fa0/7", "Fa0/8"],
  Firewall: ["wan", "lan", "dmz"], "Access Point": ["eth0", "wlan0"], Laptop: ["eth0", "wlan0"], Cloud: ["wan0"],
};
let netMode = "move", netDrag = null, pingSel = null, pingView = null, netPlace = null;

function newDevice(kind, items) {
  const same = items.filter((i) => i.type === "sticker" && i.kind === kind).length;
  const base = DEV_PREFIX[kind] || kind;
  return {
    id: "d" + Date.now() + Math.random().toString(36).slice(2, 6),
    name: kind === "Cloud" && !same ? "Internet" : base + (same + 1),
    ifaces: (DEV_IFACES[kind] || ["eth0"]).map((n) => ({ n, ip: "", p: "" })),
    gw: "",
  };
}
// Ältere Sticker ohne Geräte-Daten nachrüsten
function ensureDevices() {
  if (!page.items.some((i) => i.type === "sticker" && !i.id)) return;
  const items = [];
  page.items.forEach((i) => items.push(i.type === "sticker" && !i.id ? { ...i, ...newDevice(i.kind, items) } : i));
  page.items = items;
}
const devById = (id, items = page.items) => items.find((i) => i.type === "sticker" && i.id === id);
const cableOrder = new WeakMap();
function cablesFirst(items) {
  let list = cableOrder.get(items);
  if (!list) {
    list = items.some((i) => i.type === "cable") ? [...items.filter((i) => i.type === "cable"), ...items.filter((i) => i.type !== "cable")] : items;
    cableOrder.set(items, list);
  }
  return list;
}
function dropLooseCables(items) {
  const ids = new Set(items.filter((i) => i.type === "sticker" && i.id).map((i) => i.id));
  return items.filter((i) => i.type !== "cable" || (ids.has(i.a) && ids.has(i.b)));
}
function segDist(p, a, b) {
  const dx = b.x - a.x, dy = b.y - a.y, t = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / (dx * dx + dy * dy || 1)));
  return Math.hypot(p.x - a.x - t * dx, p.y - a.y - t * dy);
}

// --- IP-Rechnen ---
function parseIp(text) {
  const m = String(text || "").trim().match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
  if (!m) return null;
  const parts = m.slice(1).map(Number);
  return parts.some((v) => v > 255) ? null : ((parts[0] << 24) >>> 0) + (parts[1] << 16) + (parts[2] << 8) + parts[3];
}
const ipStr = (v) => [24, 16, 8, 0].map((sh) => (v >>> sh) & 255).join(".");
function parsePrefix(text) {
  const t = String(text || "").trim().replace(/^\//, "");
  if (/^\d{1,2}$/.test(t)) { const p = Number(t); return p <= 32 ? p : null; }
  const m = parseIp(t);
  if (m == null) return null;
  const bits = m.toString(2).padStart(32, "0");
  return /^1*0*$/.test(bits) ? bits.indexOf("0") === -1 ? 32 : bits.indexOf("0") : null;
}
const maskOf = (p) => (p === 0 ? 0 : (0xffffffff << (32 - p)) >>> 0);
function ipInfo(ipText, pText) {
  const ip = parseIp(ipText), p = parsePrefix(pText);
  if (ip == null || p == null) return null;
  const mask = maskOf(p), net = (ip & mask) >>> 0, bc = (net | (~mask >>> 0)) >>> 0;
  const hosts = p >= 31 ? 2 ** (32 - p) : 2 ** (32 - p) - 2;
  return { ip, p, mask, net, bc, first: p >= 31 ? net : net + 1, last: p >= 31 ? bc : bc - 1, hosts,
    warn: p < 31 && ip === net ? "Das ist die Netzadresse" : p < 31 && ip === bc ? "Das ist die Broadcast-Adresse" : "" };
}
const l3 = (dev) => (dev.ifaces || []).map((f) => ({ ...f, info: ipInfo(f.ip, f.p) })).filter((f) => f.info);
function infoLines(item) {
  if (!item.ifaces || settings.netInfo === false) return [];
  const lines = l3(item).map((f) => `${f.n} ${ipStr(f.info.ip)}/${f.info.p}`);
  if (item.gw && !L2_KINDS.has(item.kind)) lines.push(`GW ${item.gw}`);
  return lines;
}

// --- Kabel ---
function cableEnds(c) {
  const a = devById(c.a), b = devById(c.b);
  return a && b ? [{ x: a.x, y: a.y }, { x: b.x, y: b.y }] : null;
}
const MEDIUM_COLOR = { fiber: "#ea580c", wifi: "#0284c7" };
function paintCable(c, highlight) {
  const e = cableEnds(c);
  if (!e) return;
  const [a, b] = e, len = Math.hypot(b.x - a.x, b.y - a.y), r = 34;
  if (len < 2 * r + 4) return;
  const ux = (b.x - a.x) / len, uy = (b.y - a.y) / len;
  ctx.save();
  ctx.lineCap = "round";
  ctx.lineWidth = highlight ? 7 : 2.5;
  ctx.strokeStyle = highlight || MEDIUM_COLOR[c.medium] || css("--sheetInk");
  if (highlight) ctx.globalAlpha = 0.55;
  if (c.medium === "wifi" && !highlight) ctx.setLineDash([2, 7]);
  line(a.x + ux * r, a.y + uy * r, b.x - ux * r, b.y - uy * r);
  if (!highlight && settings.netInfo !== false && len > 150) {
    ctx.setLineDash([]);
    ctx.fillStyle = css("--sheetInk");
    ctx.globalAlpha = 0.7;
    ctx.font = '10px Consolas, "Courier New", monospace';
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(c.ai, a.x + ux * (r + 20) - uy * 10, a.y + uy * (r + 20) + ux * 10);
    ctx.fillText(c.bi, b.x - ux * (r + 20) - uy * 10, b.y - uy * (r + 20) + ux * 10);
  }
  ctx.restore();
}
function drawNetOverlay() {
  if (pingView) {
    pingView.cables.forEach((id) => { const c = page.items.find((i) => i.id === id); if (c) paintCable(c, pingView.ok ? "#1f8a4c" : "#dc2626"); });
    pingView.devs.forEach((id) => halo(devById(id), pingView.ok ? "#1f8a4c" : "#d97706"));
    if (pingView.bad) halo(devById(pingView.bad), "#dc2626");
  }
  if (pingSel) halo(devById(pingSel.id), css("--accent"));
  if (netDrag?.kind === "cable") {
    ctx.save();
    ctx.strokeStyle = css("--accent");
    ctx.lineWidth = 2.5;
    ctx.setLineDash([6, 6]);
    line(netDrag.from.x, netDrag.from.y, netDrag.to.x, netDrag.to.y);
    ctx.restore();
  }
}
function halo(dev, color) {
  if (!dev) return;
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 3;
  ctx.globalAlpha = 0.85;
  ctx.beginPath();
  ctx.arc(dev.x, dev.y, 40 * (dev.s || 1), 0, 7);
  ctx.stroke();
  ctx.restore();
}
const usedBy = (id, n, items = page.items) => items.filter((i) => i.type === "cable" && ((i.a === id && i.ai === n) || (i.b === id && i.bi === n)));
const isWifi = (n) => /wlan|wifi/i.test(n);
function freeIface(dev, medium) {
  const list = dev.ifaces || [];
  if (medium === "wifi") { const w = list.find((f) => isWifi(f.n)); if (w) return w.n; }
  return list.find((f) => !usedBy(dev.id, f.n).length && (medium === "wifi" || !isWifi(f.n)))?.n || list.find((f) => !usedBy(dev.id, f.n).length)?.n;
}
function nextIfaceName(dev) {
  const names = (dev.ifaces || []).map((f) => f.n), last = names.at(-1) || "eth0", m = last.match(/^(.*?)(\d+)$/);
  let i = m ? Number(m[2]) + 1 : names.length, name = m ? m[1] + i : "eth" + i;
  while (names.includes(name)) name = (m ? m[1] : "eth") + ++i;
  return name;
}
function netToast(text) {
  $("#state").textContent = text;
  clearTimeout(netToast.t);
  netToast.t = setTimeout(() => ($("#state").textContent = ""), 4000);
}
function createCable(A, B) {
  const medium = $("#medium").value, add = [];
  const end = (d) => {
    const n = freeIface(d, medium);
    if (n) return [d, n];
    const name = nextIfaceName(d), nd = { ...d, ifaces: [...(d.ifaces || []), { n: name, ip: "", p: "" }] };
    add.push([d, nd]);
    return [nd, name];
  };
  const [, ai] = end(A), [, bi] = end(B);
  remember(page.items);
  page.items = [...page.items.map((i) => add.find(([o]) => o === i)?.[1] || i), { type: "cable", id: "c" + Date.now(), a: A.id, ai, b: B.id, bi, medium }];
  netToast(`Kabel: ${A.name} ${ai} ↔ ${B.name} ${bi}`);
  render();
}
function editCable(c) {
  const A = devById(c.a), B = devById(c.b);
  const pickIface = (dev, current) => {
    const sel = el("select", "");
    (dev.ifaces || []).forEach((f) => {
      const busy = usedBy(dev.id, f.n).some((x) => x !== c);
      sel.add(new Option(f.n + (busy && !isWifi(f.n) ? " (belegt)" : ""), f.n));
    });
    sel.value = current;
    return sel;
  };
  const ai = pickIface(A, c.ai), bi = pickIface(B, c.bi), medium = el("select", "");
  [["Kupfer (LAN)", "copper"], ["Glasfaser", "fiber"], ["WLAN", "wifi"]].forEach(([l, v]) => medium.add(new Option(l, v)));
  medium.value = c.medium || "copper";
  const lab = (t) => { const s_ = el("small", t); return s_; };
  const commit = (items) => { remember(page.items); page.items = items; $("#pick").close(); render(); };
  $("#pick").replaceChildren(el("p", `Kabel ${A.name} ↔ ${B.name}`), lab(`Schnittstelle an ${A.name}`), ai, lab(`Schnittstelle an ${B.name}`), bi, lab("Kabelart"), medium,
    el("button", "Löschen", () => commit(page.items.filter((i) => i !== c))),
    el("button", "Abbrechen", () => $("#pick").close()),
    el("button", "Speichern", () => commit(page.items.map((i) => i === c ? { ...c, ai: ai.value, bi: bi.value, medium: medium.value } : i))));
  $("#pick").showModal();
}

// Eigenschaften eines Geräts: Name, Schnittstellen mit IP und Präfix, Gateway
function openDevice(dev) {
  const isL2 = L2_KINDS.has(dev.kind), isRouter = ROUTER_KINDS.has(dev.kind);
  const name = el("input", ""), rows = el("div", ""), gw = el("input", ""), list = (dev.ifaces || []).map((f) => ({ ...f, old: f.n }));
  name.value = dev.name || "";
  name.placeholder = "Gerätename";
  rows.className = "ifrows";
  gw.value = dev.gw || "";
  gw.placeholder = isRouter ? "Standardroute: Next Hop (optional), z. B. 10.0.0.1" : "Standard-Gateway, z. B. 192.168.1.1";
  const paintRows = () => {
    rows.replaceChildren();
    list.forEach((f, idx) => {
      const row_ = el("div", ""), n = el("input", ""), ip = el("input", ""), p = el("input", ""), del = el("button", "✕"), info = el("small", "");
      row_.className = "ifrow" + (isL2 ? " l2" : "");
      n.value = f.n; n.placeholder = "Name"; n.oninput = () => (f.n = n.value.trim());
      ip.value = f.ip; ip.placeholder = "IP-Adresse"; p.value = f.p; p.placeholder = "/24 oder Maske";
      const show = () => {
        if (!f.ip && !f.p) { info.textContent = ""; info.className = "ifinfo"; return; }
        const r = ipInfo(f.ip, f.p || "");
        if (!r) { info.textContent = parseIp(f.ip) == null ? "IP-Adresse ungültig" : "Präfix oder Subnetzmaske fehlt oder ist ungültig"; info.className = "ifinfo bad"; return; }
        info.className = "ifinfo" + (r.warn ? " bad" : "");
        info.textContent = (r.warn ? r.warn + " · " : "") + `Netz ${ipStr(r.net)}/${r.p} · Maske ${ipStr(r.mask)} · Broadcast ${ipStr(r.bc)} · Hosts ${ipStr(r.first)}–${ipStr(r.last)} (${r.hosts.toLocaleString("de-DE")})`;
      };
      ip.oninput = () => { f.ip = ip.value.trim(); show(); };
      p.oninput = () => { f.p = p.value.trim(); show(); };
      del.className = "icon";
      del.title = "Schnittstelle entfernen";
      del.onclick = () => { list.splice(idx, 1); paintRows(); };
      const used = f.old ? usedBy(dev.id, f.old) : [];
      const conn = el("small", used.length ? "↔ " + used.map((c) => { const other = devById(c.a === dev.id ? c.b : c.a); return `${other?.name} ${c.a === dev.id ? c.bi : c.ai}`; }).join(", ") : "frei");
      conn.className = "conn";
      row_.append(n, ...(isL2 ? [] : [ip, p]), conn, del);
      rows.append(row_);
      if (!isL2) { rows.append(info); show(); }
    });
    const addRow = el("button", "+ Schnittstelle", () => { list.push({ n: nextIfaceName({ ifaces: list }), ip: "", p: "" }); paintRows(); });
    addRow.className = "addif";
    rows.append(addRow);
  };
  paintRows();
  const error = el("small", "");
  error.className = "hint";
  const save_ = () => {
    const names = list.map((f) => f.n);
    if (names.some((n) => !n) || new Set(names).size !== names.length) { error.textContent = "Jede Schnittstelle braucht einen eindeutigen Namen."; return; }
    if (!isL2 && list.some((f) => (f.ip || f.p) && !ipInfo(f.ip, f.p))) { error.textContent = "Bitte die markierten IP-Angaben korrigieren."; return; }
    if (gw.value.trim() && parseIp(gw.value) == null) { error.textContent = "Gateway ist keine gültige IP-Adresse."; return; }
    const next = { ...dev, name: name.value.trim() || dev.name, gw: isL2 ? "" : gw.value.trim(), ifaces: list.map(({ n, ip, p }) => ({ n, ip: isL2 ? "" : ip, p: isL2 ? "" : p })) };
    const rename = new Map(list.filter((f) => f.old && f.old !== f.n).map((f) => [f.old, f.n])), kept = new Set(list.map((f) => f.old).filter(Boolean));
    remember(page.items);
    page.items = page.items.flatMap((i) => {
      if (i === dev) return [next];
      if (i.type !== "cable") return [i];
      let c = i;
      if (c.a === dev.id) { if (!kept.has(c.ai)) return []; c = { ...c, ai: rename.get(c.ai) || c.ai }; }
      if (c.b === dev.id) { if (!kept.has(c.bi)) return []; c = { ...c, bi: rename.get(c.bi) || c.bi }; }
      return [c];
    });
    $("#pick").close();
    render();
  };
  const sec = (t) => { const h = el("h5", t); h.className = "dsec"; return h; };
  $("#pick").replaceChildren(el("p", `${dev.kind} bearbeiten`), name, sec(isL2 ? "Ports" : "Schnittstellen"), rows,
    ...(isL2 ? [] : [sec(isRouter ? "Standardroute" : "Standard-Gateway"), gw]), error,
    el("button", "Löschen", () => { remember(page.items); page.items = dropLooseCables(page.items.filter((i) => i !== dev)); $("#pick").close(); render(); }),
    el("button", "Abbrechen", () => $("#pick").close()), el("button", "Speichern", save_));
  $("#pick").classList.add("wide");
  $("#pick").addEventListener("close", () => $("#pick").classList.remove("wide"), { once: true });
  $("#pick").showModal();
}

// --- Ping-Simulation ---
function netModel(items) {
  const key = (d, n) => d + "|" + n, adj = new Map();
  const add = (a, b, cable) => { if (!adj.has(a)) adj.set(a, []); adj.get(a).push([b, cable]); };
  items.filter((i) => i.type === "cable").forEach((c) => { add(key(c.a, c.ai), key(c.b, c.bi), c); add(key(c.b, c.bi), key(c.a, c.ai), c); });
  // Switch und Access Point verbinden alle eigenen Ports miteinander (Schicht 2)
  items.filter((i) => i.type === "sticker" && L2_KINDS.has(i.kind)).forEach((d) => {
    const ks = (d.ifaces || []).map((f) => key(d.id, f.n));
    ks.forEach((a) => ks.forEach((b) => a !== b && add(a, b, null)));
  });
  return { key, adj, items };
}
// Sucht im selben Segment (über Kabel, Switches, APs) eine Schnittstelle mit der Adresse ip
function findInSegment(model, start, ip, selfId) {
  const prev = new Map([[start, null]]), queue = [start];
  while (queue.length) {
    const node = queue.shift(), [devId, ifn] = node.split("|");
    if (devId !== selfId) {
      const dev = devById(devId, model.items), f = dev && l3(dev).find((x) => x.n === ifn);
      if (f && f.info.ip === ip) {
        const cables = [], l2 = new Set();
        for (let n = node; prev.get(n); n = prev.get(n)[0]) { const [, cable] = prev.get(n); if (cable) cables.push(cable.id); else l2.add(n.split("|")[0]); }
        return { dev, iface: ifn, cables, l2 };
      }
    }
    (model.adj.get(node) || []).forEach(([next, cable]) => { if (!prev.has(next)) { prev.set(next, [node, cable]); queue.push(next); } });
  }
  return null;
}
function trace(model, src, dst) {
  const hops = [], cables = new Set(), devs = new Set([src.id]);
  let dev = src, routers = 0, srcIp = null;
  for (let ttl = 0; ttl < 16; ttl++) {
    const ifs = l3(dev);
    if (ifs.some((f) => f.info.ip === dst)) return { ok: true, hops, cables, devs, routers, srcIp };
    let out = ifs.find((f) => ((dst & f.info.mask) >>> 0) === f.info.net), nextHop = dst;
    if (!out) {
      if (!dev.gw) return { ok: false, reason: ROUTER_KINDS.has(dev.kind) ? `${dev.name} kennt keinen Weg in das Netz von ${ipStr(dst)} (keine Standardroute).` : `${dev.name} hat kein Standard-Gateway eingetragen.`, bad: dev.id, hops, cables, devs, routers };
      nextHop = parseIp(dev.gw);
      out = ifs.find((f) => ((nextHop & f.info.mask) >>> 0) === f.info.net);
      if (!out) return { ok: false, reason: `Das Gateway ${dev.gw} von ${dev.name} liegt in keinem eigenen Netz.`, bad: dev.id, hops, cables, devs, routers };
    }
    srcIp ??= out.info.ip;
    if (!usedBy(dev.id, out.n, model.items).length) return { ok: false, reason: `${dev.name} ${out.n} hat kein Kabel.`, bad: dev.id, hops, cables, devs, routers };
    const found = findInSegment(model, model.key(dev.id, out.n), nextHop, dev.id);
    if (!found) return { ok: false, reason: `${ipStr(nextHop)} ist von ${dev.name} (${out.n}) aus nicht erreichbar. Kabel, IP-Adressen und Subnetz prüfen.`, bad: dev.id, hops, cables, devs, routers };
    found.cables.forEach((c) => cables.add(c));
    found.l2.forEach((d) => devs.add(d));
    devs.add(found.dev.id);
    hops.push({ from: dev, out: out.n, to: found.dev, in: found.iface, via: [...found.l2].map((id) => devById(id, model.items)?.name).filter(Boolean) });
    dev = found.dev;
    if (l3(dev).some((f) => f.info.ip === dst)) return { ok: true, hops, cables, devs, routers, srcIp };
    if (!ROUTER_KINDS.has(dev.kind)) return { ok: false, reason: `${dev.name} ist kein Router und leitet das Paket nicht weiter.`, bad: dev.id, hops, cables, devs, routers };
    routers++;
  }
  return { ok: false, reason: "Routing-Schleife: Die TTL ist abgelaufen.", hops, cables, devs, routers };
}
function pingClick(dev) {
  if (!pingSel) {
    if (!l3(dev).length) return netToast(`${dev.name} hat keine IP-Adresse.`);
    pingSel = dev;
    pingView = null;
    updateNetHint();
    return render();
  }
  if (dev.id === pingSel.id) { pingSel = null; updateNetHint(); return render(); }
  const targets = l3(dev);
  if (!targets.length) return netToast(`${dev.name} hat keine IP-Adresse.`);
  if (targets.length === 1) return runPing(pingSel, dev, targets[0]);
  ask(`Welche Adresse von ${dev.name} anpingen?`, targets.map((t) => [`${t.n}: ${ipStr(t.info.ip)}`, () => runPing(pingSel, dev, t)]));
}
function runPing(src, dstDev, target) {
  const model = netModel(page.items), dst = target.info.ip;
  const there = trace(model, src, dst);
  let back = null;
  if (there.ok) back = trace(model, dstDev, there.srcIp ?? l3(src)[0].info.ip);
  const ok = there.ok && back.ok, fail = !there.ok ? there : back;
  pingView = { ok, cables: new Set([...there.cables, ...(back?.cables || [])]), devs: new Set([...there.devs, ...(back?.devs || [])]), bad: ok ? null : fail.bad };
  pingSel = null;
  updateNetHint();
  render();
  const from = ipStr(there.srcIp ?? l3(src)[0].info.ip), ttl = 128 - (back?.routers ?? 0);
  const out = [`Ping wird ausgeführt für ${ipStr(dst)} mit 32 Bytes Daten:`];
  for (let i = 0; i < 4; i++) out.push(ok ? `Antwort von ${ipStr(dst)}: Bytes=32 Zeit<1ms TTL=${ttl}` : "Zeitüberschreitung der Anforderung.");
  out.push("", `Ping-Statistik für ${ipStr(dst)}:`, `    Pakete: Gesendet = 4, Empfangen = ${ok ? 4 : 0}, Verloren = ${ok ? 0 : 4} (${ok ? 0 : 100}% Verlust)`);
  const route = (t) => {
    const ol = el("ol", "");
    t.hops.forEach((h) => ol.append(el("li", `${h.from.name} (${h.out}) → ${h.via.length ? h.via.join(" → ") + " → " : ""}${h.to.name} (${h.in})`)));
    if (!t.hops.length) ol.append(el("li", "Das Paket hat das Gerät nicht verlassen."));
    return ol;
  };
  const status = el("div", ok ? "Erfolgreich: Antwort erhalten" : (there.ok ? "Hinweg klappt, aber die Antwort kommt nicht zurück: " : "Fehlgeschlagen: ") + fail.reason);
  status.className = "pstatus " + (ok ? "ok" : "bad");
  const pre = el("pre", out.join("\n"));
  pre.className = "pout";
  const sec = (t) => { const h = el("h5", t); h.className = "dsec"; return h; };
  $("#pick").replaceChildren(el("p", `Ping von ${src.name} (${from}) an ${dstDev.name} (${ipStr(dst)})`), status, sec("Hinweg"), route(there), ...(back ? [sec("Rückweg"), route(back)] : []), sec("Ausgabe"), pre, el("button", "Abbrechen", () => $("#pick").close()));
  $("#pick").classList.add("wide");
  $("#pick").addEventListener("close", () => $("#pick").classList.remove("wide"), { once: true });
  $("#pick").showModal();
}

// --- Zeiger im Netzplan-Werkzeug ---
// Gerätepalette im Netzplan-Werkzeug
function buildNetDevices() {
  const box = $("#netDevices");
  box.replaceChildren(...[...$("#sticker").options].slice(1).map((o) => {
    const tile = preview(o.value, 84, 66, () => paintSticker({ kind: o.value, x: 42, y: 33 }), () => {
      netPlace = netPlace === o.value ? null : o.value;
      netMode = netPlace ? "place" : "move";
      pingSel = null;
      pingView = null;
      buildNetDevices();
      updateNetHint();
      render();
    });
    tile.classList.toggle("active", netPlace === o.value);
    tile.title = o.value + " platzieren";
    return tile;
  }));
}
function updateNetHint() {
  const hint = $("#netHint");
  if (!hint) return;
  hint.textContent = netMode === "place" ? `${netPlace}: auf das Blatt klicken (mit Umschalt mehrere setzen)` : netMode === "move" ? "Gerät anklicken: Eigenschaften · ziehen: verschieben · Kabel anklicken: bearbeiten"
    : netMode === "cable" ? "Von einem Gerät zum anderen ziehen · Kabel anklicken: Schnittstellen ändern"
    : pingSel ? `Quelle ${pingSel.name}: jetzt das Ziel anklicken` : "Quelle anklicken, dann das Ziel";
  document.querySelectorAll("#netMode button").forEach((b) => b.classList.toggle("active", b.dataset.m === netMode));
}
function netDown(e, at) {
  ensureDevices();
  if (netMode === "place" && netPlace) {
    const zone = areaAt(at);
    if (!zone) return;
    remember(page.items);
    const spot = snap(at, e);
    page.items = [...page.items, { type: "sticker", on: zone.id, date: Date.now(), kind: netPlace, x: spot.x, y: spot.y, ...newDevice(netPlace, page.items) }];
    if (!e.shiftKey) { netPlace = null; netMode = "move"; buildNetDevices(); updateNetHint(); }
    return render();
  }
  const dev = [...page.items].reverse().find((i) => i.type === "sticker" && hit(i, at));
  const cable = !dev && [...page.items].reverse().find((i) => i.type === "cable" && hit(i, at));
  if (netMode === "ping") { if (dev) pingClick(dev); else { pingSel = null; pingView = null; updateNetHint(); render(); } return; }
  if (!dev) { if (cable) editCable(cable); else if (pingView) { pingView = null; render(); } return; }
  pingView = null;
  active = e.pointerId;
  canvas.setPointerCapture(active);
  before = page.items;
  netDrag = netMode === "cable" ? { kind: "cable", from: dev, to: at } : { kind: "move", dev, start: at, moved: false };
}
// Punktraster: 40 auf Netzplan-Papier, sonst 20; Alt schaltet das Einrasten ab
function snap(p, e) {
  if (e?.altKey) return p;
  const n = Math.max(0, Math.floor(p.y / STEP)), g = specOf(page, n).template === "net" ? 40 : 20, top = n * STEP;
  return { ...p, x: Math.round(p.x / g) * g, y: top + Math.round((p.y - top) / g) * g };
}
function netMove(e) {
  const p = point(e);
  if (netDrag.kind === "cable") { netDrag.to = p; return render(); }
  const dx = p.x - netDrag.start.x, dy = p.y - netDrag.start.y;
  if (!netDrag.moved && Math.hypot(dx, dy) < 5) return;
  netDrag.moved = true;
  const d = netDrag.dev, to = snap({ x: d.x + dx, y: d.y + dy }, e);
  page.items = before.map((i) => i === d ? { ...d, x: to.x, y: to.y } : i);
  render();
}
function netUp(d, e) {
  if (d.kind === "cable") {
    const p = point(e), target = [...page.items].reverse().find((i) => i.type === "sticker" && i !== d.from && hit(i, p));
    if (target) createCable(d.from, target);
    return render();
  }
  if (d.moved) { remember(before); return render(); }
  openDevice(d.dev);
}
document.querySelectorAll("#netMode button").forEach((b) => (b.onclick = () => { netMode = b.dataset.m; netPlace = null; buildNetDevices(); pingSel = null; pingView = null; updateNetHint(); render(); }));

// ---------- Schnellsuche (Strg + K) ----------
let palItems = [], palIndex = 0;
const norm = (t) => String(t || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
function paletteCommands() {
  const writing = !$("#write").hidden, list = [
    ["Neues Fach", () => askSubject()],
    ["Übersicht öffnen", () => { homeView = "dash"; showHome(); }],
    ["Fächer öffnen", () => { homeView = "subjects"; showHome(); }],
    ["Noten öffnen", () => { homeView = "grades"; showHome(); }],
    ["Note eintragen", () => editGrade(null, gradeSel)],
    ["Neuer Termin", () => editEvent(isoDay(new Date()))],
    ["Einstellungen", () => openSettings()],
    ["Sicherung exportieren", () => exportAll()],
    ["Papierkorb öffnen", () => openSettings("Papierkorb")],
    ["Hell / Dunkel umschalten", () => actions.dark()],
  ];
  if (writing) list.unshift(
    ["Neues Notizbuch", () => addPage()],
    ["Papier dieser Seite ändern", () => $("#paperBtn").click()],
    ["Seite exportieren (PDF oder Word)", () => exportDialog()],
    ["Datei importieren", () => $("#file").click()],
    ["Mermaid-Diagramm", () => editDiagram()],
    ["Netzplan-Werkzeug", () => setTool("net")],
  );
  return list.map(([label, run]) => ({ group: "Befehle", label, sub: "", run }));
}
function paletteResults(q) {
  const query = norm(q).trim(), out = [], hit_ = (t) => !query || norm(t).includes(query);
  paletteCommands().forEach((c) => hit_(c.label) && out.push(c));
  books.forEach((b) => {
    if (hit_(b.name)) out.push({ group: "Fächer", label: b.name, sub: `${b.list.length} Ordner`, color: b.color, run: () => showFolders(b) });
    b.list.forEach((sec, i) => {
      if (hit_(sec.name)) out.push({ group: "Ordner", label: sec.name, sub: b.name, color: sec.color || b.color, run: () => openAt(b, i, 0) });
      sec.list.forEach((p, j) => {
        if (hit_(p.name)) out.push({ group: "Notizbücher", label: p.name, sub: `${b.name} › ${sec.name}`, color: sec.color || b.color, run: () => openAt(b, i, j) });
        if (!query || query.length < 2) return;
        p.items.forEach((it) => {
          if ((it.type !== "text" && it.type !== "cell") || !norm(it.text).includes(query)) return;
          const at = norm(it.text).indexOf(query), snippet = it.text.slice(Math.max(0, at - 24), at + query.length + 36).replace(/\n/g, " ");
          const n = Math.floor(bounds(it)[0] / STEP);
          out.push({ group: "Text auf Seiten", label: "… " + snippet + " …", sub: `${p.name}, Seite ${n + 1} · ${b.name}`, color: sec.color || b.color, run: () => { openAt(b, i, j); goTo(i, j, n); } });
        });
      });
    });
  });
  if (query) {
    agenda.events.forEach((ev) => hit_(ev.title) && out.push({ group: "Termine", label: ev.title, sub: parseDay(ev.date).toLocaleDateString("de-DE", { weekday: "short", day: "numeric", month: "long", year: "numeric" }), run: () => { homeView = "dash"; calMonth = new Date(parseDay(ev.date).getFullYear(), parseDay(ev.date).getMonth(), 1); openDay = ev.date; showHome(); } }));
    agenda.subjects.forEach((sub) => hit_(sub.name) && out.push({ group: "Noten", label: sub.name, sub: `Schnitt ${fmt(average(gradesOf(sub.id)))}`, color: sub.color, run: () => { gradeSel = sub.id; homeView = "grades"; showHome(); } }));
  }
  return out.slice(0, 60);
}
function renderPalette() {
  palItems = paletteResults($("#pq").value);
  palIndex = Math.min(palIndex, Math.max(0, palItems.length - 1));
  const box = $("#pres"), parts = [];
  let group = "";
  palItems.forEach((it, idx) => {
    if (it.group !== group) { group = it.group; const h = el("h6", group); parts.push(h); }
    const b = el("button", "", () => runPalette(idx)), text = el("span", "");
    b.className = "pitem" + (idx === palIndex ? " active" : "");
    if (it.color) b.style.setProperty("--sc", it.color);
    text.append(el("b", it.label), ...(it.sub ? [el("small", it.sub)] : []));
    b.append(text);
    b.onmousemove = () => { if (palIndex !== idx) { palIndex = idx; renderPalette(); } };
    parts.push(b);
  });
  if (!palItems.length) parts.push(el("p", "Nichts gefunden."));
  box.replaceChildren(...parts);
  box.querySelector(".active")?.scrollIntoView({ block: "nearest" });
}
function openPalette() {
  closeEditor();
  closePanel();
  $("#palette").hidden = false;
  $("#pq").value = "";
  palIndex = 0;
  renderPalette();
  $("#pq").focus();
}
const closePalette = () => ($("#palette").hidden = true);
function runPalette(idx) {
  const it = palItems[idx];
  closePalette();
  if (!it) return;
  $("#settings").hidden = true;
  it.run();
}
$("#pq").oninput = () => { palIndex = 0; renderPalette(); };
$("#pq").onkeydown = (e) => {
  if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); palIndex = (palIndex + (e.key === "ArrowDown" ? 1 : -1) + palItems.length) % Math.max(1, palItems.length); renderPalette(); }
  else if (e.key === "Enter") { e.preventDefault(); runPalette(palIndex); }
  else if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); closePalette(); }
};
$("#palette").onpointerdown = (e) => { if (e.target.id === "palette") closePalette(); };
$("#searchBtn").onclick = $("#searchBtn2").onclick = openPalette;

// ---------- Einfügen mit Strg + V: Bilder und Text ----------
function pasteAt() {
  const n = currentSheet();
  return { x: W / 2, y: n * STEP + Math.min(H / 2, Math.max(120, (sheet.scrollTop + sheet.clientHeight / 2) / k - n * STEP)) };
}
function insertImage(src, w0, h0, at) {
  const scale = Math.min(1, 560 / w0, 700 / h0), w = w0 * scale, h = h0 * scale, zone = areaAt(at) || areaAt({ x: W / 2, y: at.y });
  remember(page.items);
  page.items = [...page.items, { type: "pic", on: zone?.id, date: Date.now(), src, w, h, x: at.x - w / 2, y: at.y - h / 2 }];
  render();
  netToast("Bild eingefügt");
}
function imageFromBlob(blob, at) {
  const url = URL.createObjectURL(blob), img = new Image();
  img.onload = () => {
    const c = document.createElement("canvas"), scale = Math.min(1, 1600 / Math.max(img.naturalWidth, img.naturalHeight));
    c.width = Math.round(img.naturalWidth * scale);
    c.height = Math.round(img.naturalHeight * scale);
    c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
    URL.revokeObjectURL(url);
    insertImage(c.toDataURL("image/jpeg", 0.88), c.width, c.height, at);
  };
  img.src = url;
}
function insertPlainText(text, at) {
  const t = text.replace(/\r/g, "").trim();
  if (!t) return;
  remember(page.items);
  page.items = [...page.items, { type: "text", x: Math.max(40, at.x - 300), y: at.y, text: t, w: 600, font: settings.font, size: settings.size, date: Date.now() }];
  render();
  netToast("Text eingefügt");
}
addEventListener("paste", (e) => {
  if ($("#write").hidden || e.target?.matches?.("input, textarea") || e.target?.isContentEditable || $("#pick").open || !$("#palette").hidden) return;
  const file = [...(e.clipboardData?.items || [])].find((i) => i.type.startsWith("image/"))?.getAsFile();
  const at = pasteAt();
  if (file) { e.preventDefault(); return imageFromBlob(file, at); }
  const text = e.clipboardData?.getData("text/plain");
  if (text) { e.preventDefault(); insertPlainText(text, at); }
});
async function pasteFromMenu(at) {
  try {
    const items = await navigator.clipboard.read();
    for (const it of items) {
      const type = it.types.find((t) => t.startsWith("image/"));
      if (type) return imageFromBlob(await it.getType(type), at);
    }
    const text = await navigator.clipboard.readText();
    if (text) return insertPlainText(text, at);
    netToast("Die Zwischenablage ist leer.");
  } catch {
    ask("Der Browser erlaubt hier keinen Zugriff auf die Zwischenablage. Drücke stattdessen Strg + V.", []);
  }
}

// ---------- Papierkorb ----------
let trash = [];
const TRASH_DAYS = 30;
function toTrash(kind, item, where) {
  const copy = JSON.parse(JSON.stringify(item, (key, v) => (key === "undo" || key === "redo" ? undefined : v)));   // ohne Verlauf
  trash.unshift({ id: "t" + Date.now() + Math.random(), kind, item: copy, where, at: Date.now() });
  netToast(`${kind} „${item.name}“ liegt im Papierkorb`);
  save();
}
function purgeTrash() { trash = trash.filter((t) => Date.now() - t.at < TRASH_DAYS * 864e5); }
function restoreTrash(t) {
  const pages = t.kind === "Notizbuch" ? [t.item] : t.kind === "Ordner" ? t.item.list : t.item.list.flatMap((sec) => sec.list);
  pages.forEach((p) => { p.undo = []; p.redo = []; });
  if (t.kind === "Fach") books.push(t.item);
  else {
    let b = books.find((x) => x.name === t.where.book);
    if (!b) { b = { name: t.where.book || "Wiederhergestellt", color: t.where.color || PALETTE[0], list: [], last: [0, 0] }; books.push(b); }
    if (t.kind === "Ordner") b.list.push(t.item);
    else {
      let sec = b.list.find((x) => x.name === t.where.folder);
      if (!sec) { sec = { ...newSection(1), name: t.where.folder || "Wiederhergestellt", list: [] }; b.list.push(sec); }
      sec.list.push(t.item);
    }
  }
  trash = trash.filter((x) => x !== t);
  save();
}

// ---------- Export: PDF und Word (.docx), ohne Internet ----------
const enc = new TextEncoder();
function b64bytes(dataUrl) {
  const bin = atob(dataUrl.split(",")[1]), out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}
function download(bytes, name, type) {
  const link = el("a", "");
  link.href = URL.createObjectURL(new Blob([bytes], { type }));
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 5000);
}
const safeName = (t) => (t || "Notizen").replace(/[^\p{L}\p{N} ._-]+/gu, "").trim() || "Notizen";
// Seiten mit Inhalt (leere Seite am Ende gehört nicht dazu)
function usedSheets(p) {
  let last = (p.sheets || 1) - 1;
  p.items.forEach((i) => { if (i.type !== "paper") last = Math.max(last, Math.floor(bounds(i)[0] / STEP)); });
  return last + 1;
}
// Bilder (PDF-Seiten, Diagramme, Sticker) vorher vollständig laden
function preload(p) {
  return Promise.all(p.items.filter((i) => i.src).map((i) => new Promise((ok) => {
    let img = images.get(i.src);
    if (!img) { img = new Image(); img.src = i.src; images.set(i.src, img); }
    if (img.complete) return ok();
    img.addEventListener("load", ok, { once: true });
    img.addEventListener("error", ok, { once: true });
  })));
}
// Seite als JPEG auf weißem Papier mit dunkler Schrift, unabhängig vom Design
async function sheetImages(p, sheets) {
  await preload(p);
  const root = document.documentElement, wasDark = root.classList.contains("dark");
  root.classList.remove("dark");
  root.style.setProperty("--sheet", "#ffffff");
  root.style.setProperty("--sheetInk", "#1a1c2a");
  const out = sheets.map((n) => {
    const c = document.createElement("canvas");
    c.width = 1600;
    c.height = Math.round(1600 * H / W);
    drawThumb(c, p, n);
    return { n, data: b64bytes(c.toDataURL("image/jpeg", 0.9)), w: c.width, h: c.height };
  });
  root.style.removeProperty("--sheetInk");
  root.style.removeProperty("--sheet");
  root.classList.toggle("dark", wasDark);
  applySettings();
  return out;
}

function buildPdf(pages) {
  const chunks = [], offsets = [];
  let size = 0;
  const push = (part) => { const b = typeof part === "string" ? enc.encode(part) : part; chunks.push(b); size += b.length; };
  const obj = (id, body, stream) => {
    offsets[id] = size;
    push(`${id} 0 obj\n${body}\n`);
    if (stream) { push("stream\n"); push(stream); push("\nendstream\n"); }
    push("endobj\n");
  };
  const PW = 595.28, PH = 841.89, kids = pages.map((_, i) => `${3 + i * 3} 0 R`).join(" ");
  push("%PDF-1.4\n%\xE2\xE3\xCF\xD3\n");
  obj(1, "<< /Type /Catalog /Pages 2 0 R >>");
  obj(2, `<< /Type /Pages /Kids [${kids}] /Count ${pages.length} >>`);
  pages.forEach((pg, i) => {
    const id = 3 + i * 3, draw = enc.encode(`q ${PW} 0 0 ${PH} 0 0 cm /Im0 Do Q`);
    obj(id, `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PW} ${PH}] /Resources << /XObject << /Im0 ${id + 2} 0 R >> >> /Contents ${id + 1} 0 R >>`);
    obj(id + 1, `<< /Length ${draw.length} >>`, draw);
    obj(id + 2, `<< /Type /XObject /Subtype /Image /Width ${pg.w} /Height ${pg.h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${pg.data.length} >>`, pg.data);
  });
  const xref = size, count = 3 + pages.length * 3;
  push(`xref\n0 ${count}\n0000000000 65535 f \n`);
  for (let i = 1; i < count; i++) push(String(offsets[i]).padStart(10, "0") + " 00000 n \n");
  push(`trailer\n<< /Size ${count} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`);
  const all = new Uint8Array(size);
  let at = 0;
  chunks.forEach((c) => { all.set(c, at); at += c.length; });
  return all;
}

// ZIP ohne Komprimierung (reicht für Word-Dateien)
const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
const crc32 = (b) => { let c = 0xffffffff; for (let i = 0; i < b.length; i++) c = CRC[(c ^ b[i]) & 0xff] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
function buildZip(files) {
  const parts = [], central = [];
  let offset = 0;
  const u16 = (v) => [v & 255, (v >> 8) & 255], u32 = (v) => [v & 255, (v >> 8) & 255, (v >> 16) & 255, (v >>> 24) & 255];
  files.forEach(({ name, data }) => {
    const bytes = typeof data === "string" ? enc.encode(data) : data, nm = enc.encode(name), crc = crc32(bytes);
    const head = [...u32(0x04034b50), ...u16(20), ...u16(0x0800), ...u16(0), ...u16(0), ...u16(0x21), ...u32(crc), ...u32(bytes.length), ...u32(bytes.length), ...u16(nm.length), ...u16(0)];
    parts.push(new Uint8Array(head), nm, bytes);
    central.push(new Uint8Array([...u32(0x02014b50), ...u16(20), ...u16(20), ...u16(0x0800), ...u16(0), ...u16(0), ...u16(0x21), ...u32(crc), ...u32(bytes.length), ...u32(bytes.length), ...u16(nm.length), ...u16(0), ...u16(0), ...u16(0), ...u16(0), ...u32(0), ...u32(offset)]), nm);
    offset += head.length + nm.length + bytes.length;
  });
  const cdSize = central.reduce((n, c) => n + c.length, 0);
  const end = new Uint8Array([...u32(0x06054b50), ...u16(0), ...u16(0), ...u16(files.length), ...u16(files.length), ...u32(cdSize), ...u32(offset), ...u16(0)]);
  const all = [...parts, ...central, end], out = new Uint8Array(all.reduce((n, c) => n + c.length, 0));
  let at = 0;
  all.forEach((c) => { out.set(c, at); at += c.length; });
  return out;
}
const xml = (t) => String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
function buildDocx(pages, p, withText, title) {
  const CX = 6840000, CY = Math.round(CX * H / W), body = [], rels = [];
  const para = (text, style) => `<w:p>${style ? `<w:pPr><w:pStyle w:val="${style}"/></w:pPr>` : ""}<w:r><w:t xml:space="preserve">${xml(text)}</w:t></w:r></w:p>`;
  body.push(para(title, "Title"));
  pages.forEach((pg, i) => {
    const rid = "rId" + (i + 10), id = i + 1;
    rels.push(`<Relationship Id="${rid}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/seite${id}.jpg"/>`);
    if (i) body.push('<w:p><w:r><w:br w:type="page"/></w:r></w:p>');
    body.push(`<w:p><w:pPr><w:jc w:val="center"/></w:pPr><w:r><w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0"><wp:extent cx="${CX}" cy="${CY}"/><wp:docPr id="${id}" name="Seite ${pg.n + 1}"/><a:graphic xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:nvPicPr><pic:cNvPr id="${id}" name="seite${id}.jpg"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="${rid}"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${CX}" cy="${CY}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r></w:p>`);
    if (withText) {
      // Getippter Text der Seite, von oben nach unten, als bearbeitbare Absätze
      const texts = p.items.filter((it) => it.type === "text" && Math.floor(bounds(it)[0] / STEP) === pg.n).sort((a, b) => a.y - b.y || a.x - b.x);
      if (texts.length) {
        body.push('<w:p><w:r><w:br w:type="page"/></w:r></w:p>', para(`Text von Seite ${pg.n + 1}`, "Heading2"));
        texts.forEach((it) => it.text.split("\n").forEach((line) => body.push(para(line))));
      }
    }
  });
  const ns = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing"';
  const doc = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document ${ns}><w:body>${body.join("")}<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="567" w:right="567" w:bottom="567" w:left="567" w:header="0" w:footer="0" w:gutter="0"/></w:sectPr></w:body></w:document>`;
  const styles = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri"/><w:sz w:val="22"/></w:rPr></w:rPrDefault></w:docDefaults><w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/></w:style><w:style w:type="paragraph" w:styleId="Title"><w:name w:val="Title"/><w:basedOn w:val="Normal"/><w:pPr><w:spacing w:after="200"/></w:pPr><w:rPr><w:b/><w:sz w:val="40"/></w:rPr></w:style><w:style w:type="paragraph" w:styleId="Heading2"><w:name w:val="heading 2"/><w:basedOn w:val="Normal"/><w:pPr><w:spacing w:before="120" w:after="120"/></w:pPr><w:rPr><w:b/><w:sz w:val="28"/></w:rPr></w:style></w:styles>`;
  return buildZip([
    { name: "[Content_Types].xml", data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="jpg" ContentType="image/jpeg"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/></Types>' },
    { name: "_rels/.rels", data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>' },
    { name: "word/document.xml", data: doc },
    { name: "word/styles.xml", data: styles },
    { name: "word/_rels/document.xml.rels", data: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>${rels.join("")}</Relationships>` },
    ...pages.map((pg, i) => ({ name: `word/media/seite${i + 1}.jpg`, data: pg.data })),
  ]);
}

function exportDialog() {
  closePanel();
  closeEditor();
  const p = page, current = Math.min(currentSheet(), usedSheets(p) - 1), state = { format: "pdf", scope: "page", text: true };
  const seg_ = (key, options) => {
    const box = el("div", "");
    box.className = "seg";
    options.forEach(([label, value]) => {
      const b = el("button", label, () => { state[key] = value; refreshDlg(); });
      b.dataset.v = value;
      box.append(b);
    });
    return box;
  };
  const format = seg_("format", [["PDF", "pdf"], ["Word (.docx)", "docx"]]);
  const scope = seg_("scope", [[`Diese Seite (${current + 1})`, "page"], [`Ganzes Notizbuch (${usedSheets(p)} Seiten)`, "all"]]);
  const textBox = el("label", ""), check = el("input", "");
  check.type = "checkbox";
  check.checked = true;
  check.onchange = () => (state.text = check.checked);
  textBox.className = "switch";
  textBox.append(check, el("span", "Getippten Text zusätzlich als bearbeitbaren Text einfügen"));
  const note_ = el("small", "");
  const refreshDlg = () => {
    [format, scope].forEach((box, i) => box.querySelectorAll("button").forEach((b) => b.classList.toggle("active", b.dataset.v === state[["format", "scope"][i]])));
    textBox.hidden = state.format !== "docx";
    note_.textContent = state.format === "pdf" ? "Jede Seite wird als Bild in A4 übernommen, so wie sie in Snookpad aussieht." : "Jede Seite kommt als Bild in A4 in das Word-Dokument. Handschrift bleibt ein Bild.";
  };
  const go = async () => {
    $("#pick").close();
    $("#state").textContent = "Exportiert …";
    const sheets = state.scope === "page" ? [current] : [...Array(usedSheets(p)).keys()];
    const pages = await sheetImages(p, sheets);
    const name = safeName(p.name) + (state.scope === "page" ? ` - Seite ${current + 1}` : "");
    if (state.format === "pdf") download(buildPdf(pages), name + ".pdf", "application/pdf");
    else download(buildDocx(pages, p, state.text, p.name), name + ".docx", "application/vnd.openxmlformats-officedocument.wordprocessingml.document");
    $("#state").textContent = "Exportiert";
    render();
  };
  const dsec = (t) => { const h = el("h5", t); h.className = "dsec"; return h; };
  $("#pick").replaceChildren(el("p", `„${p.name}“ exportieren`), dsec("Format"), format, dsec("Umfang"), scope, textBox, note_, el("button", "Abbrechen", () => $("#pick").close()), el("button", "Exportieren", go));
  refreshDlg();
  $("#pick").showModal();
}

// ---------- Dateiimport ----------
const CDN = "https://cdn.jsdelivr.net/npm/";
const scripts = {};
const library = (url) => (scripts[url] ||= new Promise((ok, fail) => {
  const tag = document.createElement("script");
  tag.src = url;
  tag.onload = ok;
  tag.onerror = () => { delete scripts[url]; tag.remove(); fail(new Error("Bibliothek nicht geladen. Internetverbindung prüfen.")); };
  document.head.append(tag);
}));

async function readPdf(data) {
  const base = CDN + "pdfjs-dist@6.2.108/legacy/build/";
  const pdfjs = await import(base + "pdf.min.mjs");
  pdfjs.GlobalWorkerOptions.workerSrc = base + "pdf.worker.min.mjs";
  const doc = await pdfjs.getDocument({ data }).promise;
  if (doc.numPages > 50) throw new Error("Höchstens 50 Seiten pro PDF.");
  const items = [];
  for (let n = 0; n < doc.numPages; n++) {
    const source = await doc.getPage(n + 1), one = source.getViewport({ scale: 1 });
    const scale = Math.min((W - 24) / one.width, (H - 24) / one.height);
    const view = source.getViewport({ scale: scale * 1.5 }), target = document.createElement("canvas");
    target.width = view.width;
    target.height = view.height;
    await source.render({ canvas: target, canvasContext: target.getContext("2d"), viewport: view }).promise;
    items.push({ type: "image", src: target.toDataURL("image/jpeg", 0.85), w: one.width * scale, h: one.height * scale, y: n * STEP + 12 });
  }
  return items;
}

// Word, Excel, PowerPoint: Inhalt als bearbeitbare Textfelder, ein Block je Abschnitt
function textItems(blocks, font, size) {
  const items = [], base = { type: "text", font, size, x: 40, w: 720 };
  const perSheet = Math.floor((H - 120) / textStyle(base).lh);
  paper.save();
  paper.font = textStyle(base).font;
  const wrap = (row) => {
    const out = [];
    while (paper.measureText(row).width > 720) {
      let end = row.length;
      while (paper.measureText(row.slice(0, end)).width > 720) end--;
      const space = row.lastIndexOf(" ", end);
      if (space > end / 2) end = space;
      out.push(row.slice(0, end));
      row = row.slice(end).trimStart();
    }
    return [...out, row];
  };
  let sheetNo = 0;
  blocks.forEach((block) => {
    const rows = block.trimEnd().split("\n").flatMap(wrap);
    for (let i = 0; i < rows.length; i += perSheet, sheetNo++) {
      const text = rows.slice(i, i + perSheet).join("\n");
      if (text.trim()) items.push({ ...base, text, y: sheetNo * STEP + 60, date: Date.now() });
    }
  });
  paper.restore();
  return items;
}

async function readFile(file) {
  const type = file.name.split(".").pop().toLowerCase(), data = await file.arrayBuffer();
  if (type === "pdf") return readPdf(data);
  if (type === "docx") {
    await library(CDN + "mammoth@1.11.0/mammoth.browser.min.js");
    const { value } = await mammoth.extractRawText({ arrayBuffer: data });
    return textItems([value.replace(/\n\n/g, "\n")], "Calibri", 16);
  }
  if (["xlsx", "xls", "csv"].includes(type)) {
    await library("https://cdn.sheetjs.com/xlsx-0.20.3/package/dist/xlsx.full.min.js");
    const workbook = XLSX.read(data);
    return textItems(workbook.SheetNames.map((name) => {
      const rows = XLSX.utils.sheet_to_json(workbook.Sheets[name], { header: 1, raw: false, defval: "" });
      const widths = [];
      rows.forEach((r) => r.forEach((c, i) => (widths[i] = Math.max(widths[i] || 0, String(c).length))));
      return name + "\n\n" + rows.map((r) => r.map((c, i) => String(c).padEnd(widths[i])).join(" | ")).join("\n");
    }), "Consolas", 12);
  }
  if (type === "pptx") {
    await library(CDN + "jszip@3.10.1/dist/jszip.min.js");
    const zip = await JSZip.loadAsync(data);
    const number = (name) => Number(name.match(/\d+/)[0]);
    const names = Object.keys(zip.files).filter((n) => /^ppt\/slides\/slide\d+\.xml$/.test(n)).sort((a, b) => number(a) - number(b));
    const slides = await Promise.all(names.map(async (name, i) => {
      const xml = new DOMParser().parseFromString(await zip.file(name).async("string"), "application/xml");
      const rows = [...xml.getElementsByTagName("a:p")].map((p) => [...p.getElementsByTagName("a:t")].map((t) => t.textContent).join(""));
      return "Folie " + (i + 1) + "\n\n" + rows.filter(Boolean).join("\n");
    }));
    return textItems(slides, "Calibri", 18);
  }
  throw new Error("Dieses Format wird nicht unterstützt (.doc und .ppt vorher neu speichern).");
}

// Jede Datei wird ein neues Notizbuch im aktuellen Ordner
async function importFile(file) {
  closeEditor();
  const folder = section, owner = book;
  $("#state").textContent = "Importiert …";
  try {
    const items = await readFile(file);
    if (!items.length) throw new Error("In der Datei wurde kein Inhalt gefunden.");
    folder.list.push({ ...newPage(1), name: file.name, items });
    openAt(owner, owner.list.indexOf(folder), folder.list.length - 1);
  } catch (e) {
    $("#state").textContent = "";
    ask("Import fehlgeschlagen: " + e.message.slice(0, 160), []);
  }
}

// ---------- Schreibfläche und Post-its ----------
let area = null, drag = null;
const noteAt = (p) => [...page.items].reverse().find((i) =>
  i.type === "note" && p.x >= i.x && p.x <= i.x + i.w && p.y >= i.y && p.y <= i.y + i.h);

// Geschrieben wird nur auf einem Post-it oder auf dem Papier
function areaAt(p) {
  const note = noteAt(p);
  if (note) return { id: note.id, x0: note.x, y0: note.y, x1: note.x + note.w, y1: note.y + note.h };
  const top = Math.floor(p.y / STEP) * STEP;
  if (p.x < 0 || p.x > W || p.y < 0 || p.y > top + H) return null;
  return { x0: 0, y0: top, x1: W, y1: top + H };
}
const inside = (p) => ({ ...p, x: Math.min(Math.max(p.x, area.x0), area.x1), y: Math.min(Math.max(p.y, area.y0), area.y1) });
const shift = (i, dx, dy) => i.pts
  ? { ...i, pts: i.pts.map((p) => ({ ...p, x: p.x + dx, y: p.y + dy })) }
  : i.points
  ? { ...i, points: i.points.map((p) => ({ ...p, x: p.x + dx, y: p.y + dy })) }
  : { ...i, x: i.x + dx, y: i.y + dy };

// Farben der Post-its: [hell, dunkel]
const NOTE_COLORS = {
  gelb: ["#fff1a8", "#5c5326"], rosa: ["#ffd9e2", "#5e3340"], blau: ["#d6e9ff", "#2b4262"],
  gruen: ["#d9f5d3", "#2f4f34"], lila: ["#e8ddff", "#403562"], orange: ["#ffe2bf", "#5e4228"],
};
const noteColor = (item) => (NOTE_COLORS[item.color] || NOTE_COLORS.gelb)[document.documentElement.classList.contains("dark") ? 1 : 0];
function paintNote(item) {
  const { x, y, w, h } = item, dark = document.documentElement.classList.contains("dark");
  const muted = dark ? "rgba(255,255,255,.5)" : "rgba(40,35,20,.38)";
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 10);
  ctx.fillStyle = noteColor(item);
  ctx.shadowColor = "rgba(20,15,60,.16)";   // weicher Schatten mit Abstand
  ctx.shadowBlur = 26;
  ctx.shadowOffsetY = 10;
  ctx.fill();
  ctx.shadowColor = "rgba(20,15,60,.2)";    // feiner Schatten direkt am Rand
  ctx.shadowBlur = 3;
  ctx.shadowOffsetY = 1;
  ctx.fill();
  ctx.shadowColor = "transparent";
  const shine = ctx.createLinearGradient(0, y, 0, y + h);   // leichter Glanz oben, etwas dunkler unten
  shine.addColorStop(0, dark ? "rgba(255,255,255,.06)" : "rgba(255,255,255,.45)");
  shine.addColorStop(0.35, "rgba(255,255,255,0)");
  shine.addColorStop(1, "rgba(0,0,0,.05)");
  ctx.fillStyle = shine;
  ctx.fill();
  ctx.clip();
  // Kopfzeile: Farbe links, Griff in der Mitte, Schließen rechts
  ctx.fillStyle = dark ? "rgba(255,255,255,.05)" : "rgba(60,50,10,.05)";
  ctx.fillRect(x, y, w, 30);
  ctx.fillStyle = dark ? "rgba(255,255,255,.08)" : "rgba(60,50,10,.08)";
  ctx.fillRect(x, y + 30, w, 1);
  ctx.fillStyle = muted;
  for (let a = -1; a <= 1; a++) for (let b = 0; b < 2; b++) {
    ctx.beginPath();
    ctx.arc(x + w / 2 + a * 7, y + 11.5 + b * 7, 1.6, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.beginPath();
  ctx.arc(x + 15, y + 15, 6.5, 0, Math.PI * 2);
  ctx.fillStyle = noteColor({ color: nextNoteColor(item) });
  ctx.fill();
  ctx.strokeStyle = muted;
  ctx.lineWidth = 1.2;
  ctx.stroke();
  ctx.lineWidth = 1.7;
  ctx.lineCap = "round";
  const cx = x + w - 15, cy = y + 15;
  line(cx - 4.5, cy - 4.5, cx + 4.5, cy + 4.5);
  line(cx + 4.5, cy - 4.5, cx - 4.5, cy + 4.5);
  // Ecke zum Größe ändern
  ctx.fillStyle = muted;
  [[6, 14], [10, 10], [14, 6], [10, 6], [6, 10], [6, 6]].forEach(([dx, dy]) => {
    ctx.beginPath();
    ctx.arc(x + w - dx, y + h - dy, 1.4, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.restore();
}
const nextNoteColor = (item) => { const names = Object.keys(NOTE_COLORS); return names[(names.indexOf(item.color || "gelb") + 1) % names.length]; };
function recolorNote(note) {
  remember(page.items);
  page.items = page.items.map((i) => i === note ? { ...note, color: nextNoteColor(note) } : i);
  render();
}

function deleteNote(note) {
  ask("Post-it samt Inhalt löschen?", [["Löschen", () => {
    remember(page.items);
    page.items = page.items.filter((i) => i !== note && i.on !== note.id);
    render();
  }]]);
}

// ---------- Kurven ----------
let curveSel = null, curveDraft = null, curveBase = null, curveEdit = null;
const bezier = (c, t) => {
  const u = 1 - t, [a, b, d, e] = c;
  return { x: u * u * u * a.x + 3 * u * u * t * b.x + 3 * u * t * t * d.x + t ** 3 * e.x, y: u * u * u * a.y + 3 * u * u * t * b.y + 3 * u * t * t * d.y + t ** 3 * e.y };
};
const poly = (item) => item.points || Array.from({ length: 25 }, (_, i) => bezier(item.pts, i / 24));
// Gleichmäßiger Bogen als Startform; die Anfasser machen daraus auch eine Welle
function arcControls(a, b) {
  const dx = b.x - a.x, dy = b.y - a.y, nx = -dy * 0.25, ny = dx * 0.25;
  return [{ x: a.x + dx / 3 + nx, y: a.y + dy / 3 + ny }, { x: a.x + 2 * dx / 3 + nx, y: a.y + 2 * dy / 3 + ny }];
}
const controls = (a, b, shape) => shape === "curve" ? arcControls(a, b)
  : [{ x: a.x + (b.x - a.x) / 3, y: a.y + (b.y - a.y) / 3 }, { x: a.x + 2 * (b.x - a.x) / 3, y: a.y + 2 * (b.y - a.y) / 3 }];
// Eigenschaften der gewählten Linie live ändern
function updateCurve(patch) {
  if (tool !== "line" || !curveSel || !page.items.includes(curveSel)) return;
  const next = { ...curveSel, ...patch };
  remember(page.items);
  page.items = page.items.map((i) => i === curveSel ? next : i);
  curveSel = next;
  render();
}
function paintCurve(item) {
  const [a, c1, c2, b] = item.pts, width = 3 * (item.size || 1);
  ctx.save();
  ctx.lineCap = ctx.lineJoin = "round";
  ctx.strokeStyle = item.color || css("--sheetInk");
  ctx.lineWidth = width;
  if (item.dash) ctx.setLineDash([0.1, width * 2.5]);
  ctx.beginPath();
  ctx.moveTo(a.x, a.y);
  ctx.bezierCurveTo(c1.x, c1.y, c2.x, c2.y, b.x, b.y);
  ctx.stroke();
  ctx.setLineDash([]);
  const head = (tip, from) => {   // abgerundete Pfeilspitze
    const angle = Math.atan2(tip.y - from.y, tip.x - from.x), size = 10 + width * 3;
    [-1, 1].forEach((side) => line(tip.x, tip.y, tip.x - size * Math.cos(angle + side * 0.5), tip.y - size * Math.sin(angle + side * 0.5)));
  };
  const far = (tip, list) => list.find((p) => Math.hypot(p.x - tip.x, p.y - tip.y) > 1) || tip;
  if (item.arrow) head(b, far(b, [c2, c1, a]));
  if (item.arrow === "both") head(a, far(a, [c1, c2, b]));
  ctx.restore();
}
function drawHandles(item) {
  const [a, c1, c2, b] = item.pts;
  ctx.save();
  ctx.strokeStyle = css("--accent");
  ctx.lineWidth = 1.5 / k;
  ctx.setLineDash([5 / k, 4 / k]);
  line(a.x, a.y, c1.x, c1.y);
  line(b.x, b.y, c2.x, c2.y);
  ctx.setLineDash([]);
  item.pts.forEach((p, i) => {
    ctx.beginPath();
    ctx.arc(p.x, p.y, 7 / k, 0, 7);
    ctx.fillStyle = i === 0 || i === 3 ? css("--accent") : "#fff";
    ctx.fill();
    ctx.stroke();
  });
  ctx.restore();
}

// ---------- Text per Rechtsklick bearbeiten ----------
let richSel = null;
const RICH_HL = ["#ffe14d", "#8ee06b", "#6fd0ff", "#ff8fc0", "#ffb066"];
function drawRichSel() {
  const item = richSel?.item;
  if (!item) return;
  if (!page.items.includes(item)) return richEnd();
  const f = frame(item);
  ctx.save();
  if (item.rot) { ctx.translate(f.cx, f.cy); ctx.rotate(item.rot * Math.PI / 180); ctx.translate(-f.cx, -f.cy); }
  ctx.strokeStyle = css("--accent");
  ctx.lineWidth = 1.5;
  ctx.setLineDash([6, 4]);
  ctx.strokeRect(item.x - 4, item.y - 4, f.w + 8, f.h + 8);
  ctx.setLineDash([]);
  ctx.fillStyle = "rgba(108,99,217,.30)";
  richSel.ranges.forEach(([s0, e0]) => spanRects(item, s0, e0).forEach((r) => ctx.fillRect(r.x - 1, r.y + 1, r.w + 2, r.h - 2)));
  ctx.restore();
}
function richEnd() {
  richSel = null;
  $("#rich").hidden = true;
  render();
}
const everyChar = (item, key, value) => richSel.ranges.length && richSel.ranges.every(([s0, e0]) => {
  for (let i = s0; i < e0; i++) if (!/\s/.test(item.text[i]) && propsAt(item, i)[key] !== value) return false;
  return true;
});
function applyRich(set) {
  if (!richSel.ranges.length) return;
  const item = richSel.item, next = { ...item, marks: [...(item.marks || []), ...richSel.ranges.map(([s0, e0]) => ({ s: s0, e: e0, set }))] };
  remember(page.items);
  page.items = page.items.map((i) => i === item ? next : i);
  richSel.item = next;
  syncRich();
  render();
}
function syncRich() {
  const item = richSel.item, first = richSel.ranges[0], p = first ? propsAt(item, first[0]) : baseProps(item);
  const font = $("#richFont"), size = $("#richSize");
  font.value = p.font;
  font.style.fontFamily = `"${p.font}"`;
  size.querySelector(".odd")?.remove();
  if (![...size.options].some((o) => Number(o.value) === p.size)) { const odd = new Option(Math.round(p.size * 10) / 10, p.size); odd.className = "odd"; size.add(odd); }
  size.value = p.size;
  STYLES.forEach((n) => $(`#rich [data-rs=${n}]`).classList.toggle("active", !!everyChar(item, n, true)));
  swatches($("#richColor"), INKS, p.color, (c) => applyRich({ color: c }));
  swatches($("#richHl"), RICH_HL, p.hl, (c) => applyRich({ hl: c }));
  $("#richInfo").textContent = richSel.ranges.length ? "" : "Wörter anklicken oder ziehen";
}
function openRich(x, y) {
  const box = $("#rich");
  if (!box.children.length) {
    const fonts = el("select", ""), sizes = el("select", "");
    fonts.id = "richFont"; sizes.id = "richSize";
    [...$("#font").options].forEach((o) => { const c = new Option(o.value, o.value); c.style.fontFamily = `"${o.value}"`; fonts.add(c); });
    [...$("#fsize").options].filter((o) => !o.className).forEach((o) => sizes.add(new Option(o.value, o.value)));
    fonts.onchange = () => applyRich({ font: fonts.value });
    sizes.onchange = () => applyRich({ size: Number(sizes.value) });
    const styles = [["bold", "F", "Fett"], ["italic", "K", "Kursiv"], ["underline", "U", "Unterstrichen"], ["strike", "D", "Durchgestrichen"]].map(([n, label, title]) => {
      const b = el("button", label, () => applyRich({ [n]: !everyChar(richSel.item, n, true) }));
      b.dataset.rs = n; b.title = title;
      b.style.cssText = n === "bold" ? "font-weight:700" : n === "italic" ? "font-style:italic" : n === "underline" ? "text-decoration:underline" : "text-decoration:line-through";
      return b;
    });
    const none = el("button", "ohne", () => applyRich({ hl: "" }));
    const reset = el("button", "Format entfernen", () => { const b = baseProps(richSel.item); applyRich({ ...b, hl: "", color: "" }); });
    const all = el("button", "Alle Wörter", () => { richSel.ranges = [...richSel.item.text.matchAll(/\S+/g)].map((m) => [m.index, m.index + m[0].length]); syncRich(); render(); });
    const edit = el("button", "Text ändern", () => { const item = richSel.item; richEnd(); setTool("text"); openEditor({ x: item.x + 1, y: item.y + 1 }); });
    const done = el("button", "Fertig", richEnd);
    done.className = "primary";
    const group = (label, ...c) => { const g = el("div", ""); g.className = "grp"; g.append(el("small", label), ...c); return g; };
    const colorBox = el("div", ""), hlBox = el("div", "");
    colorBox.id = "richColor"; hlBox.id = "richHl";
    colorBox.className = hlBox.className = "swatches";
    box.append(group("Schrift", fonts, sizes, ...styles), group("Farbe", colorBox), group("Markieren", hlBox, none), group("", all, reset, edit, done), el("small", ""));
    box.lastChild.id = "richInfo";
    box.onpointerdown = (e) => { if (e.target.closest("select,input")) return; e.preventDefault(); };
  }
  box.hidden = false;
  syncRich();
  const f = frame(richSel.item), r = canvas.getBoundingClientRect();
  const left = r.left + ox + (f.cx - f.w / 2) * k, above = r.top + (f.cy - f.h / 2) * k - sheet.scrollTop - box.offsetHeight - 14;
  box.style.left = Math.max(8, Math.min(left, innerWidth - box.offsetWidth - 8)) + "px";
  box.style.top = (above > 60 ? above : Math.min(r.top + (f.cy + f.h / 2) * k - sheet.scrollTop + 14, innerHeight - box.offsetHeight - 8)) + "px";
}

// ---------- Formen ----------
// Eine Form hat einen Rahmen (x, y, w, h) auf dem Blatt. Eckpunkte stehen relativ zum Rahmen (0 bis 1),
// dadurch lässt sich jede Form verschieben und in der Größe ändern.
function regular(count, start = -90, inner = 0) {
  const pts = Array.from({ length: count * (inner ? 2 : 1) }, (_, i) => {
    const a = (start + i * 360 / (count * (inner ? 2 : 1))) * Math.PI / 180, r = inner && i % 2 ? inner : 1;
    return [Math.cos(a) * r, Math.sin(a) * r];
  });
  const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
  const x0 = Math.min(...xs), y0 = Math.min(...ys), w = Math.max(...xs) - x0, h = Math.max(...ys) - y0;
  return pts.map(([x, y]) => [(x - x0) / w, (y - y0) / h]);
}
const SHAPES = {
  rect: { name: "Rechteck" },
  rrect: { name: "Abgerundetes Rechteck" },
  ellipse: { name: "Kreis / Ellipse", square: true },
  triangle: { name: "Dreieck", corners: [[0.5, 0], [1, 1], [0, 1]] },
  rtriangle: { name: "Rechtwinkliges Dreieck", corners: [[0, 0], [1, 1], [0, 1]] },
  diamond: { name: "Raute", corners: [[0.5, 0], [1, 0.5], [0.5, 1], [0, 0.5]] },
  pentagon: { name: "Fünfeck", corners: regular(5), square: true },
  hexagon: { name: "Sechseck", corners: regular(6, 0), square: true },
  star: { name: "Stern", corners: regular(5, -90, 0.45), square: true },
  arrow: { name: "Pfeil", corners: [[0, 0.3], [0.62, 0.3], [0.62, 0], [1, 0.5], [0.62, 1], [0.62, 0.7], [0, 0.7]] },
  darrow: { name: "Doppelpfeil", corners: [[0, 0.5], [0.25, 0], [0.25, 0.3], [0.75, 0.3], [0.75, 0], [1, 0.5], [0.75, 1], [0.75, 0.7], [0.25, 0.7], [0.25, 1]] },
  speech: { name: "Sprechblase" },
  cylinder: { name: "Zylinder (Datenbank)" },
  cloud: { name: "Wolke (Internet)" },
};
// Standardgröße beim einfachen Klicken
const shapeDefault = (kind) => SHAPES[kind]?.square ? [120, 120] : kind === "arrow" || kind === "darrow" ? [170, 80] : kind === "cylinder" ? [110, 140] : [160, 110];

let shapeKind = "rect", shapeSel = null, shapeDrag = null;
const shapeCache = new WeakMap();

// Umriss (zum Zeichnen der Linie) und Fläche (zum Füllen) als Path2D
function shapePaths(item) {
  if (shapeCache.has(item)) return shapeCache.get(item);
  const { x, y, w, h } = item, kind = item.kind, outline = new Path2D();
  let area = outline;
  const corners = item.corners || SHAPES[kind]?.corners;
  if (kind === "rect") outline.rect(x, y, w, h);
  else if (kind === "rrect") outline.roundRect(x, y, w, h, Math.min(w, h) * 0.2);
  else if (kind === "ellipse") outline.ellipse(x + w / 2, y + h / 2, w / 2, h / 2, 0, 0, Math.PI * 2);
  else if (kind === "speech") {
    const bh = h * 0.78, r = Math.min(w, bh) * 0.2, by = y + bh;
    outline.moveTo(x + r, y);
    outline.arcTo(x + w, y, x + w, by, r);
    outline.arcTo(x + w, by, x, by, r);
    outline.lineTo(x + 0.4 * w, by);
    outline.lineTo(x + 0.12 * w, y + h);
    outline.lineTo(x + 0.24 * w, by);
    outline.arcTo(x, by, x, y, r);
    outline.arcTo(x, y, x + w, y, r);
    outline.closePath();
  } else if (kind === "cylinder") {
    const ry = Math.min(h * 0.14, w * 0.3), cx = x + w / 2, rx = w / 2;
    outline.ellipse(cx, y + ry, rx, ry, 0, 0, Math.PI * 2);
    outline.moveTo(x, y + ry);
    outline.lineTo(x, y + h - ry);
    outline.ellipse(cx, y + h - ry, rx, ry, 0, Math.PI, 0, true);
    outline.lineTo(x + w, y + ry);
    area = new Path2D();
    area.moveTo(x, y + ry);
    area.ellipse(cx, y + ry, rx, ry, 0, Math.PI, Math.PI * 2);
    area.lineTo(x + w, y + h - ry);
    area.ellipse(cx, y + h - ry, rx, ry, 0, 0, Math.PI);
    area.closePath();
  } else if (kind === "cloud") {
    const P = (u, v) => [x + u * w, y + v * h];
    outline.moveTo(...P(0.2, 0.88));
    outline.bezierCurveTo(...P(-0.02, 0.88), ...P(-0.02, 0.5), ...P(0.18, 0.5));
    outline.bezierCurveTo(...P(0.14, 0.22), ...P(0.42, 0.08), ...P(0.5, 0.28));
    outline.bezierCurveTo(...P(0.58, 0.02), ...P(0.92, 0.08), ...P(0.85, 0.4));
    outline.bezierCurveTo(...P(1.04, 0.44), ...P(1.04, 0.88), ...P(0.8, 0.88));
    outline.closePath();
  } else if (corners) {
    corners.forEach(([u, v], i) => outline[i ? "lineTo" : "moveTo"](x + u * w, y + v * h));
    outline.closePath();
  }
  const paths = { outline, area };
  shapeCache.set(item, paths);
  return paths;
}
function paintShape(item, c = ctx) {
  const { outline, area } = shapePaths(item), color = item.color || css("--sheetInk");
  c.save();
  c.lineCap = c.lineJoin = "round";
  c.lineWidth = (item.size || 1) * 3;
  if (item.fill) {
    c.fillStyle = color;
    c.globalAlpha = item.fill === "soft" ? 0.18 : 1;
    c.fill(area);
    c.globalAlpha = 1;
  }
  if (item.dash) c.setLineDash([0.1, c.lineWidth * 2.5]);
  c.strokeStyle = color;
  c.stroke(outline);
  c.restore();
}
const hitCtx = document.createElement("canvas").getContext("2d");
function hitShape(item, pt, r = 0) {
  if (item.rot) pt = unrotate(item, pt);
  const { outline, area } = shapePaths(item);
  hitCtx.lineWidth = Math.max((item.size || 1) * 3, 2 * (r || 10));
  return hitCtx.isPointInStroke(outline, pt.x, pt.y) || (!!item.fill && hitCtx.isPointInPath(area, pt.x, pt.y));
}
// Zum Auswählen reicht ein Klick in den Rahmen (auch bei ungefüllten Formen)
function shapeAt(pt) {
  const pad = 6 / k;
  return [...page.items].reverse().find((i) => {
    if (i.type !== "shape") return false;
    const q = i.rot ? unrotate(i, pt) : pt;
    return q.x >= i.x - pad && q.x <= i.x + i.w + pad && q.y >= i.y - pad && q.y <= i.y + i.h + pad;
  });
}
const shapeCornersOf = (i) => [[i.x, i.y], [i.x + i.w, i.y], [i.x + i.w, i.y + i.h], [i.x, i.y + i.h]];

function shapeDown(e, at) {
  if (shapeSel && !page.items.includes(shapeSel)) shapeSel = null;
  before = page.items;
  const start = (mode, item, extra = {}) => {
    active = e.pointerId;
    canvas.setPointerCapture(active);
    shapeDrag = { mode, item, start: at, ...extra };
  };
  // Ecke der gewählten Form: Größe ändern (gegenüberliegende Ecke bleibt stehen)
  if (shapeSel && !shapeSel.rot) {
    const c = shapeCornersOf(shapeSel), n = c.findIndex(([x, y]) => Math.hypot(at.x - x, at.y - y) < 12 / k);
    if (n >= 0) return start("size", shapeSel, { anchor: c[(n + 2) % 4] });
  }
  const found = shapeAt(at);
  if (found) { shapeSel = found; render(); return start("move", found); }
  area = areaAt(at);
  if (!area) { shapeSel = null; return render(); }
  const draft = { type: "shape", kind: shapeKind, x: at.x, y: at.y, w: 0, h: 0, color: chosen.pen, size: Number($("#size").value), dash: !!$("#lineStyle").value, fill: $("#shapeFill").value, on: area.id, date: Date.now() };
  page.items = [...before, draft];
  shapeSel = draft;
  start("new", draft);
  render();
}
function shapeMove(e) {
  const p = point(e), d = shapeDrag, o = d.item;
  let next;
  if (d.mode === "move") next = { ...o, x: o.x + p.x - d.start.x, y: o.y + p.y - d.start.y };
  else {
    const from = d.mode === "new" ? d.start : { x: d.anchor[0], y: d.anchor[1] };
    let w = Math.abs(p.x - from.x), h = Math.abs(p.y - from.y);
    if (e.shiftKey || (d.mode === "new" && SHAPES[o.kind]?.square && e.altKey)) w = h = Math.max(w, h);   // Umschalttaste: gleich breit wie hoch
    if (d.mode === "size") { w = Math.max(w, 10); h = Math.max(h, 10); }
    next = { ...o, w, h, x: p.x < from.x ? from.x - w : from.x, y: p.y < from.y ? from.y - h : from.y };
  }
  page.items = before.map((i) => i === o ? next : i);
  if (!before.includes(o)) page.items = [...before, next];
  shapeSel = next;
  render();
}
function shapeUp() {
  const d = shapeDrag;
  shapeDrag = null;
  active = null;
  if (d.mode === "new" && shapeSel.w < 8 && shapeSel.h < 8) {   // nur geklickt: Form in Standardgröße
    const [w, h] = shapeDefault(shapeSel.kind), next = { ...shapeSel, w, h, x: d.start.x - w / 2, y: d.start.y - h / 2 };
    page.items = [...before, next];
    shapeSel = next;
  }
  if (page.items !== before) remember(before);
  render();
}
function drawShapeHandles(item) {
  ctx.save();
  if (item.rot) { const f = frame(item); ctx.translate(f.cx, f.cy); ctx.rotate(item.rot * Math.PI / 180); ctx.translate(-f.cx, -f.cy); }
  ctx.strokeStyle = css("--accent");
  ctx.lineWidth = 1.5 / k;
  ctx.setLineDash([5 / k, 4 / k]);
  ctx.strokeRect(item.x, item.y, item.w, item.h);
  ctx.setLineDash([]);
  if (!item.rot) shapeCornersOf(item).forEach(([x, y]) => {
    ctx.beginPath();
    ctx.arc(x, y, 7 / k, 0, Math.PI * 2);
    ctx.fillStyle = "#fff";
    ctx.fill();
    ctx.stroke();
  });
  ctx.restore();
}
// Änderungen in der Leiste gelten für die gewählte Form
function updateShape(patch) {
  if (tool !== "shape" || !shapeSel || !page.items.includes(shapeSel)) return;
  const next = { ...shapeSel, ...patch };
  remember(page.items);
  page.items = page.items.map((i) => i === shapeSel ? next : i);
  shapeSel = next;
  render();
}
function deleteShape() {
  if (!shapeSel || !page.items.includes(shapeSel)) return;
  remember(page.items);
  page.items = page.items.filter((i) => i !== shapeSel);
  shapeSel = null;
  render();
}
// Auswahl der Formen in der Optionsleiste, jede Form als kleine Vorschau
function buildShapes() {
  const box = $("#shapes");
  box.replaceChildren(...Object.entries(SHAPES).map(([kind, def]) => {
    const b = el("button", ""), c = document.createElement("canvas"), g = c.getContext("2d"), [w, h] = shapeDefault(kind), s = Math.min(36 / w, 26 / h);
    c.width = 88; c.height = 64;
    c.style.width = "44px"; c.style.height = "32px";
    g.setTransform(2 * s, 0, 0, 2 * s, 0, 0);   // Vorschau scharf und passend verkleinert
    paintShape({ type: "shape", kind, x: (44 / s - w) / 2, y: (32 / s - h) / 2, w, h, size: 0.6 / s, color: css("--ink") }, g);
    b.append(c);
    b.title = b.ariaLabel = def.name;
    b.className = kind === shapeKind ? "active" : "";
    b.onclick = () => {   // nächste Form wählen; die bisher gewählte bleibt unverändert
      shapeKind = kind;
      box.querySelectorAll("button").forEach((x) => x.classList.toggle("active", x === b));
      shapeSel = null;
      render();
    };
    return b;
  }));
}

// ---------- Formerkennung ----------
// Nach dem Zeichnen: fast gerade Linie wird gerade, Kreis, Dreieck, Viereck usw. werden zur sauberen Form
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
function rdp(pts, eps) {
  if (pts.length < 3) return pts;
  const a = pts[0], b = pts.at(-1);
  let far = 0, at = 0;
  for (let i = 1; i < pts.length - 1; i++) { const d = segDist(pts[i], a, b); if (d > far) { far = d; at = i; } }
  return far > eps ? [...rdp(pts.slice(0, at + 1), eps).slice(0, -1), ...rdp(pts.slice(at), eps)] : [a, b];
}
// Ecken eines geschlossenen Strichs
function cornersOf(p, eps, diag) {
  let far = 0;
  p.forEach((q, i) => { if (dist(q, p[0]) > dist(p[far], p[0])) far = i; });
  let v = [...rdp(p.slice(0, far + 1), eps).slice(0, -1), ...rdp(p.slice(far), eps)];
  v[0] = { x: (v[0].x + v.at(-1).x) / 2, y: (v[0].y + v.at(-1).y) / 2 };   // Ende und Anfang treffen sich
  v.pop();
  for (let changed = true; changed && v.length > 2;) {   // fast gerade oder zu dichte Ecken zusammenfassen
    changed = false;
    for (let i = 0; i < v.length; i++) {
      const a = v[(i - 1 + v.length) % v.length], b = v[i], c = v[(i + 1) % v.length];
      const turn = Math.abs(Math.atan2(c.y - b.y, c.x - b.x) - Math.atan2(b.y - a.y, b.x - a.x));
      const bend = Math.min(turn, 2 * Math.PI - turn);
      if (bend < 0.45 || dist(a, b) < diag * 0.12) { v.splice(i, 1); changed = true; break; }
    }
  }
  return v;
}
// Kanten, die fast waagerecht oder senkrecht sind, ganz gerade machen
function straighten(v) {
  v = v.map((q) => ({ ...q }));
  v.forEach((a, i) => {
    const b = v[(i + 1) % v.length], ang = Math.abs(Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI) % 180;
    if (ang < 9 || ang > 171) a.y = b.y = (a.y + b.y) / 2;
    else if (Math.abs(ang - 90) < 9) a.x = b.x = (a.x + b.x) / 2;
  });
  return v;
}
function recognize(s) {
  const p = s.points;
  if (!p || p.length < 6) return null;
  let len = 0;
  for (let i = 1; i < p.length; i++) len += dist(p[i - 1], p[i]);
  const xs = p.map((q) => q.x), ys = p.map((q) => q.y);
  const x0 = Math.min(...xs), y0 = Math.min(...ys), w = Math.max(...xs) - x0, h = Math.max(...ys) - y0, diag = Math.hypot(w, h);
  if (diag < 24) return null;
  const a = p[0], b = p.at(-1), chord = dist(a, b);
  // Linie: Weg kaum länger als die Strecke, wenig Abweichung
  if (chord > 0.9 * len && Math.max(...p.map((q) => segDist(q, a, b))) < Math.max(4, chord * 0.07)) {
    let ang = Math.atan2(b.y - a.y, b.x - a.x);
    const snap = Math.round(ang / (Math.PI / 4)) * (Math.PI / 4);   // waagerecht, senkrecht, 45°
    if (Math.abs(ang - snap) < 7 * Math.PI / 180) ang = snap;
    return { ...s, straight: true, points: [a, { ...b, x: a.x + Math.cos(ang) * chord, y: a.y + Math.sin(ang) * chord }] };
  }
  if (s.type === "marker" || chord > diag * 0.28 || Math.min(w, h) < 16) return null;   // Marker nur gerade; offene Striche bleiben
  const base = { type: "shape", color: s.color, size: s.size, dash: s.dash, fill: "", on: s.on, date: s.date };
  const err = p.reduce((sum, q) => sum + Math.abs(Math.hypot((q.x - x0 - w / 2) / (w / 2), (q.y - y0 - h / 2) / (h / 2)) - 1), 0) / p.length;
  const v = cornersOf(p, diag * 0.07, diag);
  if (err < 0.06 || (err < 0.1 && (v.length > 6 || v.length < 3))) {   // Kreis oder Ellipse
    if (w / h > 0.82 && w / h < 1.22) { const d = (w + h) / 2; return { ...base, kind: "ellipse", x: x0 + w / 2 - d / 2, y: y0 + h / 2 - d / 2, w: d, h: d }; }
    return { ...base, kind: "ellipse", x: x0, y: y0, w, h };
  }
  if (v.length < 3 || v.length > 6) return null;
  const s2 = straighten(v), vx = s2.map((q) => q.x), vy = s2.map((q) => q.y);
  const bx = Math.min(...vx), by = Math.min(...vy), bw = Math.max(...vx) - bx || 1, bh = Math.max(...vy) - by || 1;
  const box = { ...base, x: bx, y: by, w: bw, h: bh };
  if (s2.length === 4) {
    const near = (q, u, t) => Math.abs(q.x - bx - u * bw) < bw * 0.1 && Math.abs(q.y - by - t * bh) < bh * 0.1;
    const corner = (u, t) => s2.some((q) => near(q, u, t));
    if (corner(0, 0) && corner(1, 0) && corner(1, 1) && corner(0, 1)) return { ...box, kind: "rect" };   // achsengerades Rechteck
    if (corner(0.5, 0) && corner(1, 0.5) && corner(0.5, 1) && corner(0, 0.5)) return { ...box, kind: "diamond" };
  }
  return { ...box, kind: "poly", corners: s2.map((q) => [(q.x - bx) / bw, (q.y - by) / bh]) };
}

// ---------- Tabellen-Papier: echte Zellen zum Eintippen ----------
// Raster wie die Papiervorlage: 4 Spalten à 180, 20 Zeilen à 48 (erste Zeile = Kopfzeile, fett)
// Eine Zelle ist ein Eintrag { type: "cell", x, y, w, h, text } mit festem Platz im Raster.
const CELL = { x0: 40, y0: 80, w: 180, h: 48, cols: 4, rows: 20 };
let cellEdit = null;

// Zelle unter einem Punkt auf einem Tabellenblatt (oder null)
function cellAt(pt) {
  const n = Math.floor(pt.y / STEP);
  if (n < 0 || specOf(page, n).template !== "table") return null;
  const c = Math.floor((pt.x - CELL.x0) / CELL.w), r = Math.floor((pt.y - n * STEP - CELL.y0) / CELL.h);
  if (c < 0 || c >= CELL.cols || r < 0 || r >= CELL.rows) return null;
  return { n, r, c, x: CELL.x0 + c * CELL.w, y: n * STEP + CELL.y0 + r * CELL.h, w: CELL.w, h: CELL.h };
}
const cellItem = (cell) => page.items.find((i) => i.type === "cell" && i.x === cell.x && i.y === cell.y);
const isHeader = (item) => Math.round((item.y % STEP - CELL.y0) / CELL.h) === 0;

// Text in die Zelle umbrechen (höchstens 2 Zeilen, sonst mit … kürzen)
function cellLines(item) {
  ctx.font = `${isHeader(item) ? "600 " : ""}16px "Segoe UI", sans-serif`;
  const max = item.w - 14, words = item.text.split(/\s+/), lines = [""];
  for (const word of words) {
    const tryLine = lines.at(-1) ? lines.at(-1) + " " + word : word;
    if (ctx.measureText(tryLine).width <= max || !lines.at(-1)) lines[lines.length - 1] = tryLine;
    else lines.push(word);
  }
  if (lines.length > 2) { lines.length = 2; lines[1] += "…"; }
  return lines.map((l) => { while (ctx.measureText(l).width > max && l.length > 1) l = l.slice(0, -2) + "…"; return l; });
}
function paintCell(item) {
  if (cellEdit?.item === item) return;   // wird gerade bearbeitet
  ctx.save();
  if (isHeader(item)) { ctx.fillStyle = css("--line"); ctx.globalAlpha = 0.35; ctx.fillRect(item.x + 1, item.y + 1, item.w - 2, item.h - 2); ctx.globalAlpha = 1; }
  const lines = cellLines(item), lh = 19, top = item.y + item.h / 2 - (lines.length * lh) / 2 + lh * 0.72;
  ctx.fillStyle = item.color || css("--sheetInk");
  lines.forEach((l, i) => ctx.fillText(l, item.x + 7, top + i * lh));
  ctx.restore();
}

// Bearbeiten: Eingabefeld genau über der Zelle. Enter/Tab springen weiter wie in einer Tabelle.
function openCell(cell) {
  closeCell();
  const item = cellItem(cell);
  const field = el("input", "");
  field.className = "cellEdit" + (cell.r === 0 ? " head" : "");
  field.value = item ? item.text : "";
  field.spellcheck = !!$("#lang").value;
  cellEdit = { cell, item, field };
  sheet.append(field);
  placeCell();
  field.focus();
  field.select();
  render();
  field.onkeydown = (e) => {
    const go = (dr, dc) => {
      e.preventDefault();
      let r = cell.r + dr, c = cell.c + dc;
      if (c >= CELL.cols) { c = 0; r++; } else if (c < 0) { c = CELL.cols - 1; r--; }
      if (r >= 0 && r < CELL.rows) openCell({ ...cell, r, c, x: CELL.x0 + c * CELL.w, y: cell.n * STEP + CELL.y0 + r * CELL.h });
      else closeCell();
    };
    if (e.key === "Enter") go(e.shiftKey ? -1 : 1, 0);
    else if (e.key === "Tab") go(0, e.shiftKey ? -1 : 1);
    else if (e.key === "ArrowDown") go(1, 0);
    else if (e.key === "ArrowUp") go(-1, 0);
    else if (e.key === "Escape") { e.preventDefault(); cellEdit.field.value = cellEdit.item ? cellEdit.item.text : ""; closeCell(); }
    e.stopPropagation();   // Tastenkürzel der App nicht auslösen
  };
  field.onblur = () => setTimeout(() => { if (cellEdit?.field === field) closeCell(); });
}
function placeCell() {
  if (!cellEdit) return;
  const { cell, field } = cellEdit;
  Object.assign(field.style, {
    left: ox + sheet.scrollLeft + cell.x * k + "px", top: cell.y * k + "px",
    width: cell.w * k + "px", height: cell.h * k + "px", fontSize: 16 * k + "px", padding: `0 ${7 * k}px`,
  });
}
function saveCell() {
  if (!cellEdit) return;
  const { cell, item, field } = cellEdit, text = field.value.trim();
  if ((item ? item.text : "") === text) return;
  remember(page.items);
  const rest = page.items.filter((i) => i !== item && !(i.type === "cell" && i.x === cell.x && i.y === cell.y));
  const next = text ? { ...(item || {}), type: "cell", x: cell.x, y: cell.y, w: cell.w, h: cell.h, text, date: Date.now() } : null;
  page.items = next ? [...rest, next] : rest;
  cellEdit.item = next;   // zweimal speichern ändert nichts
}
function closeCell() {
  if (!cellEdit) return;
  saveCell();
  cellEdit.field.remove();
  cellEdit = null;
  render();
}

// ---------- Auswahl (Lasso) ----------
// Umkreisen oder antippen wählt Objekte aus. Danach: verschieben, an der Ecke vergrößern/verkleinern,
// Farbe ändern, duplizieren, kopieren, einfügen, löschen.
let lassoPath = null, selection = [], selDrag = null, selClip = null;

// Rahmen eines Objekts auf dem Blatt (links, oben, rechts, unten)
function itemBox(i) {
  if (i.points || i.pts) {
    const pts = poly(i), pad = (i.size || 1) * 3;
    const xs = pts.map((p) => p.x), ys = pts.map((p) => p.y);
    return [Math.min(...xs) - pad, Math.min(...ys) - pad, Math.max(...xs) + pad, Math.max(...ys) + pad];
  }
  if (i.type === "sticker") { const f = frame(i); return [f.cx - f.w / 2, f.cy - 40 * (i.s || 1), f.cx + f.w / 2, bounds(i)[1]]; }
  const f = frame(i);
  if (!i.rot) return [f.cx - f.w / 2, f.cy - f.h / 2, f.cx + f.w / 2, f.cy + f.h / 2];
  const a = i.rot * Math.PI / 180, c = Math.abs(Math.cos(a)), s = Math.abs(Math.sin(a));
  const hw = (f.w * c + f.h * s) / 2, hh = (f.w * s + f.h * c) / 2;
  return [f.cx - hw, f.cy - hh, f.cx + hw, f.cy + hh];
}
// Objekte, die das Lasso erfassen kann (Papier, Post-its und Kabel nicht: Kabel folgen ihren Geräten)
const selectable = (i) => !["paper", "note", "cable", "cell"].includes(i.type);
function selBox() {
  const boxes = selection.map(itemBox);
  return boxes.length ? [Math.min(...boxes.map((b) => b[0])), Math.min(...boxes.map((b) => b[1])), Math.max(...boxes.map((b) => b[2])), Math.max(...boxes.map((b) => b[3]))] : null;
}
function insidePath(pt, path) {
  let inside = false;
  for (let i = 0, j = path.length - 1; i < path.length; j = i++) {
    const a = path[i], b = path[j];
    if ((a.y > pt.y) !== (b.y > pt.y) && pt.x < (b.x - a.x) * (pt.y - a.y) / (b.y - a.y) + a.x) inside = !inside;
  }
  return inside;
}
// Ein Strich gilt als umkreist, wenn mindestens die Hälfte seiner Punkte im Lasso liegt; sonst zählt die Mitte
function caught(i, path) {
  if (i.points || i.pts) { const pts = poly(i); return pts.filter((p) => insidePath(p, path)).length >= pts.length / 2; }
  const b = itemBox(i);
  return insidePath({ x: (b[0] + b[2]) / 2, y: (b[1] + b[3]) / 2 }, path);
}
// Oberstes Objekt unter dem Finger bzw. der Maus
function itemAtPoint(pt) {
  return [...page.items].reverse().find((i) => {
    if (!selectable(i)) return false;
    if (i.type === "text" || i.type === "pic" || i.type === "diagram" || i.type === "image") { const b = itemBox(i); return pt.x >= b[0] && pt.x <= b[2] && pt.y >= b[1] && pt.y <= b[3]; }
    return hit(i, pt, 6 / k);
  });
}
const selCorners = (b) => [[b[0], b[1]], [b[2], b[1]], [b[2], b[3]], [b[0], b[3]]];

// Verschieben und Größe ändern für jede Objektart
function moveItem(i, dx, dy) {
  if (i.w && i.x == null) i = { ...i, x: (W - i.w) / 2 };   // Diagramme ohne x stehen mittig
  return shift(i, dx, dy);
}
function scaleItem(i, s, ax, ay) {
  const P = (x, y) => ({ x: ax + (x - ax) * s, y: ay + (y - ay) * s });
  if (i.points) return { ...i, size: (i.size || 1) * s, points: i.points.map((p) => ({ ...p, ...P(p.x, p.y) })) };
  if (i.pts) return { ...i, size: (i.size || 1) * s, pts: i.pts.map((p) => ({ ...p, ...P(p.x, p.y) })) };
  const f = frame(i), c = P(f.cx, f.cy);
  if (i.type === "sticker") return { ...i, ...c, s: (i.s || 1) * s };
  if (i.type === "text") {
    const marks = i.marks?.map((m) => m.set.size ? { ...m, set: { ...m.set, size: m.set.size * s } } : m);
    return { ...i, marks, size: (i.size || 18) * s, ...(i.w ? { w: i.w * s } : {}), x: c.x - f.w * s / 2, y: c.y - f.h * s / 2 };
  }
  return { ...i, w: i.w * s, h: i.h * s, x: c.x - i.w * s / 2, y: c.y - i.h * s / 2 };
}
// page.items mit geänderten Objekten ersetzen; die Auswahl zeigt danach auf die neuen Objekte
function applyToSelection(change, base = page.items) {
  const map = new Map(selection.map((i) => [i, change(i)]));
  page.items = base.map((i) => map.get(i) || i);
  selection = selection.map((i) => map.get(i));
}

function lassoDown(e, at) {
  before = page.items;
  const grab = (mode, extra = {}) => {
    active = e.pointerId;
    canvas.setPointerCapture(active);
    selDrag = { mode, start: at, items: selection, ...extra };
  };
  const box = selBox();
  if (box) {
    const c = selCorners(box), n = c.findIndex(([x, y]) => Math.hypot(at.x - x, at.y - y) < 14 / k);
    if (n >= 0) return grab("size", { anchor: c[(n + 2) % 4], corner: c[n] });
    const pad = 8 / k;
    if (at.x >= box[0] - pad && at.x <= box[2] + pad && at.y >= box[1] - pad && at.y <= box[3] + pad) return grab("move");
  }
  const found = itemAtPoint(at);
  if (found) { selection = [found]; render(); return grab("move"); }   // antippen und direkt ziehen
  selection = [];
  lassoPath = [at];
  active = e.pointerId;
  canvas.setPointerCapture(active);
  render();
}
function lassoMove(e) {
  const p = point(e);
  if (lassoPath) { lassoPath.push(p); return queueRender(); }
  const d = selDrag;
  selection = d.items;
  if (d.mode === "move") applyToSelection((i) => moveItem(i, p.x - d.start.x, p.y - d.start.y), before);
  else {   // gleichmäßig größer/kleiner, gegenüberliegende Ecke bleibt stehen
    const [ax, ay] = d.anchor, [cx, cy] = d.corner;
    const s = Math.max(0.1, Math.max((p.x - ax) / (cx - ax || 1), (p.y - ay) / (cy - ay || 1)));
    applyToSelection((i) => scaleItem(i, s, ax, ay), before);
  }
  render();
}
function lassoUp() {
  active = null;
  if (lassoPath) {
    const path = lassoPath;
    lassoPath = null;
    let len = 0;
    for (let i = 1; i < path.length; i++) len += Math.hypot(path[i].x - path[i - 1].x, path[i].y - path[i - 1].y);
    selection = len > 12 / k && path.length > 2 ? page.items.filter((i) => selectable(i) && caught(i, path)) : [];
  }
  selDrag = null;
  if (page.items !== before) remember(before);
  updateLassoHint();
  render();
}
function drawLasso() {
  ctx.save();
  ctx.strokeStyle = css("--accent");
  ctx.lineWidth = 1.5 / k;
  ctx.setLineDash([6 / k, 5 / k]);
  if (lassoPath?.length > 1) {
    ctx.beginPath();
    lassoPath.forEach((p, i) => ctx[i ? "lineTo" : "moveTo"](p.x, p.y));
    ctx.closePath();
    ctx.fillStyle = css("--accent");
    ctx.globalAlpha = 0.06;
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.stroke();
  }
  selection = selection.filter((i) => page.items.includes(i));
  const box = selBox();
  if (box) {
    const pad = 6 / k;
    ctx.strokeRect(box[0] - pad, box[1] - pad, box[2] - box[0] + 2 * pad, box[3] - box[1] + 2 * pad);
    ctx.setLineDash([]);
    selCorners(box).forEach(([x, y]) => {
      ctx.beginPath();
      ctx.arc(x, y, 7 / k, 0, Math.PI * 2);
      ctx.fillStyle = "#fff";
      ctx.fill();
      ctx.stroke();
    });
  }
  ctx.restore();
}

// Aktionen für die Auswahl (Optionsleiste und Tasten)
function recolorSelection(color) {
  if (!selection.length) return;
  remember(page.items);
  applyToSelection((i) => {
    if (i.type === "text") return { ...i, color, marks: i.marks?.map((m) => { const set = { ...m.set }; delete set.color; return { ...m, set }; }) };
    if (i.points || i.pts || i.type === "shape") return { ...i, color };
    return i;
  });
  render();
}
function deleteSelection() {
  if (!selection.length) return;
  const gone = new Set(selection), ids = new Set(selection.filter((i) => i.type === "sticker" && i.id).map((i) => i.id));
  remember(page.items);
  page.items = page.items.filter((i) => !gone.has(i) && !(i.type === "cable" && (ids.has(i.a) || ids.has(i.b))));   // Kabel gelöschter Geräte mit weg
  selection = [];
  updateLassoHint();
  render();
}
// Kopien mit neuen ids; Kabel werden mitkopiert, wenn beide Geräte dabei sind
function copiesOf(items, dx, dy) {
  const ids = new Map();
  items.forEach((i) => i.type === "sticker" && i.id && ids.set(i.id, "d" + Date.now() + ids.size + Math.random().toString(36).slice(2, 6)));
  const cables = page.items.filter((c) => c.type === "cable" && ids.has(c.a) && ids.has(c.b));
  return [
    ...items.map((i) => { const c = moveItem(structuredClone(i), dx, dy); if (ids.has(i.id)) c.id = ids.get(i.id); return c; }),
    ...cables.map((c) => ({ ...structuredClone(c), id: "c" + Date.now() + Math.random(), a: ids.get(c.a), b: ids.get(c.b) })),
  ];
}
function pasteItems(items) {
  if (!items?.length) return;
  remember(page.items);
  const copies = copiesOf(items, 24, 24);
  page.items = [...page.items, ...copies];
  selection = copies.filter(selectable);
  selClip = selection.map((i) => structuredClone(i));   // beim nächsten Einfügen wieder versetzt
  updateLassoHint();
  render();
}
const duplicateSelection = () => pasteItems(selection);
function copySelection(cut = false) {
  if (!selection.length) return;
  selClip = selection.map((i) => structuredClone(i));
  if (cut) deleteSelection();
  updateLassoHint();
}
function updateLassoHint() {
  const n = selection.length;
  $("#lassoHint").textContent = n
    ? `${n} ${n === 1 ? "Objekt" : "Objekte"} ausgewählt: ziehen verschiebt, Ecke ändert die Größe`
    : "Umkreisen oder antippen zum Auswählen";
  ["selDup", "selCopy", "selCut", "selDel"].forEach((id) => ($("#" + id).disabled = !n));
  $("#selPaste").disabled = !selClip;
}

// ---------- Eingabe
// Rechtsklick auf einen Text: einzelne Wörter markieren und formatieren
canvas.addEventListener("contextmenu", (e) => {
  e.preventDefault();
  closeEditor();
  const pt = point(e), item = [...page.items].reverse().find((i) => i.type === "text" && hit(i, pt));
  if (!item) {
    if (richSel) richEnd();
    if (tool === "net") return;
    const n = Math.max(0, Math.floor(pt.y / STEP));
    if (pt.x < -SIDE || pt.x > W + SIDE) return;
    return pageMenu(e.clientX, e.clientY, book.list.indexOf(section), section.list.indexOf(page), Math.min(n, usedSheets(page) - 1), pt);
  }
  const idx = charIndexAt(item, item.rot ? unrotate(item, pt) : pt), word = idx >= 0 ? wordAt(item, idx) : null;
  richSel = { item, ranges: word ? [word] : [] };
  openRich(e.clientX, e.clientY);
  render();
});
function point(e) {
  const r = canvas.getBoundingClientRect();
  return { x: (e.clientX - r.left - ox) / k, y: (e.clientY - r.top + sheet.scrollTop) / k, f: e.pointerType === "pen" ? e.pressure : 0.5 };
}

// Zeichnet der Finger? Automatisch: ja, bis auf diesem Gerät einmal ein Stift benutzt wurde
const fingerDraws = () => settings.finger === "on" || (settings.finger === "auto" && !settings.penSeen);
// Bedienelemente eines Post-its (Kopfzeile, Ecke) gehen auch mit dem Finger, wenn er sonst nur scrollt
function noteControlAt(at) {
  const n = noteAt(at);
  return !!n && (at.y < n.y + 30 || (at.x > n.x + n.w - 30 && at.y > n.y + n.h - 30));
}
const fingerScrolls = (e) => e.pointerType === "touch" && !fingerDraws() && !noteControlAt(point(e));

// Finger scrollt, aber nicht während der Stift schreibt (Handballen)
let finger = null, downType = "mouse", itemsAtDown = null;
canvas.addEventListener("pointerdown", (e) => {
  downType = e.pointerType;
  if (active === null) itemsAtDown = page.items;
  if (e.pointerType === "pen" && !settings.penSeen) { settings.penSeen = true; save(); }
  if (active === null && fingerScrolls(e)) finger = { id: e.pointerId, x: e.clientX, y: e.clientY };
});
canvas.addEventListener("pointermove", (e) => {
  if (!finger || e.pointerId !== finger.id || active !== null || touches.size > 1) return;
  sheet.scrollTop += finger.y - e.clientY;
  sheet.scrollLeft += finger.x - e.clientX;
  finger.x = e.clientX;
  finger.y = e.clientY;
});
const unfinger = (e) => { if (finger && e.pointerId === finger.id) finger = null; };
canvas.addEventListener("pointerup", unfinger);
canvas.addEventListener("pointercancel", unfinger);
// Zweiter Finger beim Zeichnen mit dem Finger: Strich verwerfen, stattdessen zoomen
function cancelInput() {
  if (active === null || downType !== "touch") return;
  try { canvas.releasePointerCapture(active); } catch {}
  if (itemsAtDown) page.items = itemsAtDown;
  pan = netDrag = drag = stroke = curveDraft = curveEdit = curveBase = shapeDrag = lassoPath = selDrag = null;
  if (richSel) richSel.drag = null;
  active = null;
  render();
}

canvas.onpointerdown = (e) => {
  if (fingerScrolls(e) || (e.pointerType === "touch" && touches.size > 1) || e.button !== 0 || active !== null) return;
  e.preventDefault();
  closeEditor();
  const at = point(e), note = noteAt(at);
  if (richSel) {   // Wörter auswählen
    const item = richSel.item, idx = charIndexAt(item, item.rot ? unrotate(item, at) : at), word = idx >= 0 ? wordAt(item, idx) : null;
    if (!word) return richEnd();
    const more = e.ctrlKey || e.shiftKey;
    richSel.drag = { word, base: more ? richSel.ranges : [] };
    richSel.ranges = [...richSel.drag.base, word];
    active = e.pointerId;
    canvas.setPointerCapture(active);
    before = page.items;
    syncRich();
    return render();
  }
  if (note) {   // Bedienelemente wirken mit jedem Werkzeug
    const right = at.x > note.x + note.w - 30, head = at.y < note.y + 30;
    if (right && head) return deleteNote(note);
    if (head && at.x < note.x + 30) return recolorNote(note);   // Farbpunkt: nächste Farbe
    const mode = right && at.y > note.y + note.h - 30 ? "size" : head || tool === "note" ? "move" : null;
    if (mode) {
      active = e.pointerId;
      canvas.setPointerCapture(active);
      before = page.items;
      drag = { note, start: at, mode };
      return;
    }
  }
  if (tool === "shape") return shapeDown(e, at);
  if (tool === "lasso") return lassoDown(e, at);
  if (tool === "none") {   // kein Werkzeug: Blatt mit gedrückter Maus verschieben
    active = e.pointerId;
    canvas.setPointerCapture(active);
    pan = { x: e.clientX, y: e.clientY, left: sheet.scrollLeft, top: sheet.scrollTop, at };
    canvas.style.cursor = "grabbing";
    return;
  }
  if (tool === "note") {
    const size = 240, box = noteBounds({ w: size, h: size });
    const x = Math.min(Math.max(at.x - size / 2, box.x0), box.x1), y = Math.min(Math.max(at.y - size / 2, box.y0), box.y1);
    remember(page.items);
    page.items = [...page.items, { type: "note", id: Date.now(), x, y, w: size, h: size }];
    setTool(["eraser", "none"].includes(lastTool) ? "pen" : lastTool);   // auf dem neuen Zettel direkt schreiben
    return render();
  }
  if (tool === "net") return netDown(e, at);
  if (tool === "line") {
    if (curveSel && !page.items.includes(curveSel)) curveSel = null;
    const near = curveSel ? curveSel.pts.findIndex((p) => Math.hypot(p.x - at.x, p.y - at.y) < 14 / k) : -1;
    if (near >= 0) {   // Anfasser ziehen
      area = areaAt(curveSel.pts[near]) || { x0: -1e5, y0: -1e5, x1: 1e5, y1: 1e5 };
      curveEdit = near; curveBase = curveSel;
    } else {
      const found = [...page.items].reverse().find((i) => i.type === "curve" && hit(i, at));
      if (found) { curveSel = found; return render(); }
      area = areaAt(at);
      if (!area) { curveSel = null; return render(); }
      curveDraft = { type: "curve", pts: [at, at, at, at], size: Number($("#size").value), dash: !!$("#lineStyle").value, arrow: $("#arrow").value, shape: $("#shape").value, color: chosen.pen, on: area.id, date: Date.now() };
      curveSel = curveDraft;
    }
    active = e.pointerId;
    canvas.setPointerCapture(active);
    before = page.items;
    if (curveDraft) page.items = [...page.items, curveDraft];
    return render();
  }
  if (tool === "text" && cellAt(at)) return openCell(cellAt(at));   // Tabellenblatt: in die Zelle schreiben
  area = areaAt(at);
  if (!area && tool !== "eraser") return;
  if (tool === "text") return openEditor(at);
  if (tool === "sticker") {
    const { x, y } = point(e);
    remember(page.items);
    const pic = stickerChoice, fit = pic && 120 / Math.max(pic.w, pic.h);
    page.items = [...page.items, pic
      ? { type: "pic", on: area.id, date: Date.now(), src: pic.src, w: pic.w * fit, h: pic.h * fit, x: x - pic.w * fit / 2, y: y - pic.h * fit / 2 }
      : { type: "sticker", on: area.id, date: Date.now(), kind: $("#sticker").value || "PC", x, y, ...newDevice($("#sticker").value || "PC", page.items) }];
    // Nach dem Platzieren zurück zum vorherigen Werkzeug; mit gedrückter Umschalttaste mehrere setzen
    if (!e.shiftKey) setTool(lastTool);
    return render();
  }
  active = e.pointerId;
  canvas.setPointerCapture(active);
  before = page.items;
  if (tool === "eraser") return erase(point(e));
  stroke = {
    date: Date.now(),
    on: area?.id,
    color: chosen[tool === "marker" ? "marker" : "pen"],
    type: tool === "marker" ? "marker" : $("#pentype").value,
    size: Number($("#size").value),
    dash: !!$("#lineStyle").value,
    straight: tool === "line",
    points: [point(e)],
  };
  page.items = [...page.items, stroke];
  paint(stroke);
};

let pan = null;
// Erlaubter Bereich für die linke obere Ecke eines Post-its
function noteBounds(note) {
  const bottom = sheetCount(page) * STEP - GAP;
  return { x0: -SIDE + 10, x1: W + SIDE - 10 - note.w, y0: 0, y1: Math.max(0, bottom - note.h) };
}
canvas.onpointermove = (e) => {
  if (e.pointerId !== active) return;
  if (pan) {
    sheet.scrollLeft = pan.left - (e.clientX - pan.x);
    sheet.scrollTop = pan.top - (e.clientY - pan.y);
    return;
  }
  if (netDrag) return netMove(e);
  if (shapeDrag) return shapeMove(e);
  if (lassoPath || selDrag) return lassoMove(e);
  if (richSel?.drag) {
    const item = richSel.item, p = point(e), idx = charIndexAt(item, item.rot ? unrotate(item, p) : p), word = idx >= 0 ? wordAt(item, idx) : null;
    if (word) { const a = richSel.drag.word; richSel.ranges = [...richSel.drag.base, [Math.min(a[0], word[0]), Math.max(a[1], word[1])]]; syncRich(); render(); }
    return;
  }
  if (curveDraft || curveEdit !== null) {
    const p = inside(point(e));
    if (curveDraft) { const a = curveDraft.pts[0]; curveDraft.pts = [a, ...controls(a, p, curveDraft.shape), p]; }
    else {
      const next = { ...curveBase, pts: curveBase.pts.map((q, i) => i === curveEdit ? p : q) };
      page.items = before.map((i) => i === curveBase ? next : i);
      curveSel = next;
    }
    return render();
  }
  if (drag) {
    const p = point(e), dx = p.x - drag.start.x, dy = p.y - drag.start.y;
    if (Math.hypot(dx, dy) < 4) return;
    const { note, mode } = drag, box = noteBounds(note), clamp = (v, a, b) => Math.min(Math.max(v, a), b);
    if (mode === "size") {   // höchstens bis zum Rand der Ablage bzw. zum Ende des letzten Blatts
      const w = clamp(note.w + dx, 100, Math.min(600, W + SIDE - 10 - note.x)), h = clamp(note.h + dy, 80, Math.min(600, box.y1 + note.h - note.y));
      page.items = before.map((i) => i === note ? { ...i, w, h } : i);
    } else {   // Post-it bleibt neben bzw. auf den vorhandenen Blättern
      const mx = clamp(note.x + dx, box.x0, box.x1) - note.x, my = clamp(note.y + dy, box.y0, box.y1) - note.y;
      page.items = before.map((i) => i === note || i.on === note.id ? shift(i, mx, my) : i);
    }
    return render();
  }
  if (tool === "eraser") return erase(point(e));
  if (!stroke) return;
  if (stroke.straight) { stroke.points[1] = inside(point(e)); return render(); }
  const events = e.getCoalescedEvents?.() ?? [];
  (events.length ? events : [e]).forEach((ev) => {
    const q = inside(point(ev)), last = stroke.points.at(-1), soft = [0, 0.35, 0.6][settings.smooth];
    stroke.points.push(soft ? { ...q, x: last.x + (q.x - last.x) * (1 - soft), y: last.y + (q.y - last.y) * (1 - soft) } : q);
  });
  queueRender();
};

canvas.onpointerup = canvas.onpointercancel = (e) => {
  if (e.pointerId !== active) return;
  if (pan) {
    // ohne Werkzeug: kurzer Klick in eine Tabellenzelle öffnet sie zum Schreiben
    const tap = Math.hypot(e.clientX - pan.x, e.clientY - pan.y) < 6, cell = tap && cellAt(pan.at);
    pan = null; active = null; canvas.style.cursor = tool === "none" ? "grab" : "";
    if (cell) openCell(cell);
    return;
  }
  if (netDrag) { const d = netDrag; netDrag = null; active = null; return netUp(d, e); }
  if (shapeDrag) return shapeUp();
  if (lassoPath || selDrag) return lassoUp();
  if (richSel?.drag) { richSel.drag = null; active = null; return; }
  if (curveDraft && Math.hypot(curveDraft.pts[3].x - curveDraft.pts[0].x, curveDraft.pts[3].y - curveDraft.pts[0].y) < 8) { page.items = before; curveSel = null; }
  curveDraft = curveEdit = curveBase = null;
  if (stroke && settings.shapeSnap && !stroke.straight) {   // Formerkennung: Strich durch saubere Linie oder Form ersetzen
    const better = recognize(stroke);
    if (better) page.items = page.items.map((i) => i === stroke ? better : i);
  }
  if (page.items !== before) remember(before);
  drag = null;
  active = stroke = null;
  render();
};

// ---------- Startseite ----------
function el(tag, text, onclick) {
  const e = document.createElement(tag);
  e.textContent = text;
  if (onclick) e.onclick = onclick;
  return e;
}
function cell(main, onMore) {
  const box = el("div", "");
  box.className = "cell";
  const more = el("button", "⋯", onMore);
  more.className = "more";
  more.title = "Umbenennen oder löschen";
  box.append(main, more);
  return box;
}
let foldersBook = null;
function leaveWriting(title, back) {
  $("#homeTabs").hidden = !!back;
  $("#dash").hidden = true;
  $("#gradesPage").hidden = true;
  $("#cards").hidden = false;
  $("#settings").hidden = true;
  closeEditor();
  $("#write").hidden = true;
  $("#home").hidden = false;
  $("#home h1").textContent = title;
  $("#homeBack").hidden = !back;
  $("#notice").replaceChildren();
  $("#search").hidden = !!back;
}
function showHome() {
  leaveWriting(homeView === "dash" ? "Übersicht" : "Meine Fächer", false);
  const query = $("#search").value.trim().toLowerCase();
  if (query) homeView = "subjects";
  document.querySelectorAll("#homeTabs button").forEach((b) => b.classList.toggle("active", b.dataset.view === homeView));
  if (homeView === "grades") {
    $("#home h1").textContent = "Noten";
    $("#cards").hidden = true;
    $("#gradesPage").hidden = false;
    $("#newLabel").textContent = "Note eintragen";
    $("#newNote").onclick = () => editGrade(null, gradeSel);
    renderGrades();
    return;
  }
  if (homeView === "dash") {
    $("#home h1").textContent = "Übersicht";
    $("#cards").hidden = true;
    $("#dash").hidden = false;
    $("#newLabel").textContent = "Neuer Termin";
    $("#newNote").onclick = () => editEvent(isoDay(new Date()));
    renderDash();
    renderNotice();
    return;
  }
  const cards = [];
  books.forEach((b) => {
    let hitAt = null;
    b.list.forEach((s, i) => s.list.forEach((p, j) => {
      const text = [s.name, p.name, ...p.items.map((x) => x.text || "")].join(" ").toLowerCase();
      if (query && !hitAt && text.includes(query)) hitAt = [i, j];
    }));
    if (query && !hitAt && !b.name.toLowerCase().includes(query)) return;
    const card = el("button", "", () => (hitAt ? openAt(b, ...hitAt) : showFolders(b)));
    card.style.borderTop = "14px solid " + b.color;
    const total = b.list.reduce((sum, s) => sum + s.list.length, 0);
    card.append(el("b", b.name), el("small", `${b.list.length} ${b.list.length === 1 ? "Ordner" : "Ordner"} · ${total} ${total === 1 ? "Notizbuch" : "Notizbücher"}`), el("span", hitAt ? "Treffer: " + b.list[hitAt[0]].list[hitAt[1]].name : ""));
    cards.push(cell(card, () => menu("Fach", b, () => { toTrash("Fach", b, {}); books.splice(books.indexOf(b), 1); save(); showHome(); }, () => { save(); showHome(); })));
  });
  const add = el("button", "", askSubject);
  add.append(el("b", "+ Neues Fach"));
  $("#newLabel").textContent = "Neues Fach";
  $("#newNote").onclick = askSubject;
  $("#cards").replaceChildren(...cards, add);
  renderNotice();
}
// Zweite Ebene: die Ordner eines Fachs, gleich aufgebaut wie die Fächerübersicht
function addFolder(b) {
  askNamed("Neuer Ordner", b.color, (name, color, date) => {
    b.list.push({ ...newSection(1), name, color, date: date || todayIso() });
    save();
    showFolders(b);
  }, "", "Anlegen", todayIso(), (d) => autoName("Ordner", d, b.list));
}
function showFolders(b) {
  foldersBook = b;
  leaveWriting(b.name, true);
  const cards = b.list.map((s, i) => {
    const card = el("button", "", () => openAt(b, i, 0));
    card.style.borderTop = "14px solid " + (s.color || b.color);
    const sheets = s.list.reduce((sum, p) => sum + sheetCount(p), 0);
    if (!s.date) {
      const first = Math.min(...s.list.flatMap((p) => p.items.map((it) => it.date || Infinity)));
      const d = Number.isFinite(first) ? new Date(first) : new Date();
      s.date = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
      save();
    }
    const stamp = el("span", new Date(s.date + "T00:00").toLocaleDateString("de-DE", { day: "2-digit", month: "2-digit", year: "numeric" }));
    stamp.className = "fdate";
    card.append(stamp, el("b", s.name), el("small", `${s.list.length} ${s.list.length === 1 ? "Notizbuch" : "Notizbücher"} · ${sheets} ${sheets === 1 ? "Seite" : "Seiten"}`));
    const gone = () => { toTrash("Ordner", s, { book: b.name, color: b.color }); b.list.splice(i, 1); if (!b.list.length) b.list.push(newSection(1)); save(); showFolders(b); };
    return cell(card, () => menu("Ordner", s, gone, () => { save(); showFolders(b); }));
  });
  const add = el("button", "", () => addFolder(b));
  $("#newLabel").textContent = "Neuer Ordner";
  $("#newNote").onclick = () => addFolder(b);
  add.append(el("b", "+ Neuer Ordner"));
  $("#cards").replaceChildren(...cards, add);
}
const PALETTE = ["#1d5fbf", "#0f766e", "#1f8a4c", "#d97706", "#c2410c", "#db2777", "#7c3aed", "#6b7280"];
// Dialog für Name und Farbe (Fach oder Ordner)
function askNamed(title, color, done, name = "", label = "Anlegen", date, fallback) {
  const input = el("input", ""), colors = el("div", ""), day = el("input", "");
  day.type = "date";
  day.value = date || "";
  input.placeholder = fallback ? fallback(date) + " (leer lassen für diesen Namen)" : "Name";
  input.value = name;
  day.oninput = () => { if (fallback) input.placeholder = fallback(day.value) + " (leer lassen für diesen Namen)"; };
  colors.className = "swatches";
  swatches(colors, PALETTE, color, (c) => { color = c; });
  const go = () => {
    if (!input.value.trim() && !fallback) return input.focus();
    $("#pick").close();
    done(input.value.trim() || fallback(day.value || date), color, day.value || date);
  };
  input.onkeydown = (e) => { if (e.key === "Enter") { e.preventDefault(); go(); } };
  $("#pick").replaceChildren(el("p", title), input, ...(date !== undefined ? [day] : []), colors, el("button", label, go), el("button", "Abbrechen", () => $("#pick").close()));
  $("#pick").showModal();
  input.focus();
}
function askSubject() {
  askNamed("Neues Fach", PALETTE[0], (name, color) => {
    const b = { name, color, list: [newSection(1)], last: [0, 0] };
    books.push(b);
    openAt(b, 0, 0);
  }, "", "Anlegen", undefined, () => autoName("Fach", undefined, books));
}
function newNote() {
  if (!books.length) return askSubject();
  const choices = books.map((b) => el("button", b.name, () => {
    const i = b.last[0], folder = b.list[i];
    paperDialog({ title: "Neues Notizbuch", name: "", fallback: autoName("Notizbuch", undefined, folder.list), done: (r) => {
      folder.list.push({ ...newPage(1), name: r.name, template: r.template, margin: r.margin });
      openAt(b, i, folder.list.length - 1);
    } });
  }));
  $("#pick").replaceChildren(el("p", "In welchem Fach?"), ...choices, el("button", "Abbrechen", () => $("#pick").close()));
  $("#pick").showModal();
}

// ---------- Schreibansicht ----------
function openAt(b, i, j) {
  if (richSel) richEnd();
  closeEditor();
  book = b; section = b.list[i]; page = section.list[j];
  page.opened = Date.now();
  section.closed = false;
  sheet.scrollTop = 0;
  sheet.scrollLeft = 0;
  $("#home").hidden = true;
  $("#write").hidden = false;
  if (phone.matches) $("#side").hidden = true;   // Handy: Seitenleiste nur auf Wunsch
  refresh();
}
function refresh() {
  book.last = [book.list.indexOf(section), section.list.indexOf(page)];
  $("#side").style.setProperty("--subject", section.color || book.color);
  $("#backLabel").textContent = book.name;
  const subject = el("button", book.name, () => showFolders(book));
  subject.className = "crumb";
  const all = el("button", "Fächer", () => { closePanel(); showHome(); });
  all.className = "crumb";
  $("#crumbs").replaceChildren(all, document.createTextNode(" › "), subject, document.createTextNode(` › ${section.name} › ${page.name}`));
  $("#template").value = page.template || "blank";
  $("#margin").checked = !!page.margin;
  showSide();
  save();
  render();
}

// ---------- Papierdialog: Notizbuch anlegen, Seite hinzufügen, Papier ändern ----------
const PAPER_GROUPS = [["Linien und Raster", ["blank", "lined", "grid", "dots"]], ["Vorlagen", ["table", "graph", "mindmap", "net"]]];
function paperDialog({ title, name, fallback, template = settings.paper, margin = settings.rim, scope = false, label = "Anlegen", done }) {
  const dialog = $("#pick");
  if (dialog.open) dialog.close();
  const state = { template, margin, all: false };
  const input = name == null ? null : el("input", "");
  if (input) { input.value = name; input.placeholder = fallback ? fallback + " (leer lassen für diesen Namen)" : "Name"; input.setAttribute("aria-label", "Name"); }
  const drawTile = (canvas_, key) => {
    const keep = ctx;
    ctx = canvas_.getContext("2d");
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, 96, 136);
    ctx.setTransform(0.12, 0, 0, 0.12, 0, 0);
    drawTemplate(0, { template: key, tone: "#8a86b5", margin: state.margin });
    ctx = keep;
  };
  const mark = () => dialog.querySelectorAll(".papers button").forEach((t) => t.classList.toggle("active", t.dataset.key === state.template));
  const groups = PAPER_GROUPS.flatMap(([heading, keys]) => {
    const grid = el("div", "");
    grid.className = "papers";
    keys.forEach((key) => {
      const tile = el("button", "", () => { state.template = key; mark(); }), preview_ = document.createElement("canvas");
      preview_.width = 96; preview_.height = 136;
      drawTile(preview_, key);
      tile.dataset.key = key;
      tile.append(preview_, el("span", PAPER_NAMES[key]));
      grid.append(tile);
    });
    return [el("h5", heading), grid];
  });
  const rim = el("input", ""), rimLabel = el("label", "");
  rim.type = "checkbox";
  rim.checked = margin;
  rim.onchange = () => { state.margin = rim.checked; dialog.querySelectorAll(".papers canvas").forEach((c) => drawTile(c, c.parentNode.dataset.key)); };
  rimLabel.className = "switch";
  rimLabel.append(rim, el("span", "Rand links"));
  const options = [rimLabel];
  if (scope) {
    const radio = (text, all) => {
      const l = el("label", ""), r = el("input", "");
      r.type = "radio"; r.name = "scope"; r.checked = !all;
      r.onchange = () => (state.all = all);
      l.className = "radio";
      l.append(r, el("span", text));
      return l;
    };
    options.push(radio("Nur dieses Blatt", false), radio("Ganzes Notizbuch", true));
  }
  const go = () => { dialog.close(); done({ name: input?.value.trim() || name || fallback, template: state.template, margin: state.margin, all: state.all }); };
  if (input) input.onkeydown = (e) => { if (e.key === "Enter") { e.preventDefault(); go(); } };
  const ok = el("button", label, go), cancel = el("button", "Abbrechen", () => dialog.close()), footer = el("div", "");
  ok.className = "primary";
  footer.className = "pdfoot";
  footer.append(cancel, ok);
  const box = el("div", "");
  box.className = "pd";
  const opts = el("div", "");
  opts.className = "pdopts";
  opts.append(...options);
  box.append(el("h3", title), ...(input ? [input] : []), ...groups, opts, footer);
  dialog.replaceChildren(box);
  mark();
  dialog.showModal();
  if (input) input.select();
}
function addPage() {
  closeEditor();
  const owner = book, folder = section;
  paperDialog({ title: "Neues Notizbuch", name: "", fallback: autoName("Notizbuch", undefined, folder.list), done: (r) => {
    folder.list.push({ ...newPage(1), name: r.name, template: r.template, margin: r.margin });
    openAt(owner, owner.list.indexOf(folder), folder.list.length - 1);
  } });
}

// ---------- QR-Code ----------
// Kleiner QR-Code-Erzeuger (Byte-Modus, Fehlerkorrektur M, Version 1 bis 10) für die 2FA-Einrichtung.
// Aufbau nach ISO/IEC 18004; Gliederung angelehnt an Nayukis QR-Code-Generator.
const QR = (() => {
  const ECC_PER_BLOCK = [0, 10, 16, 26, 18, 24, 16, 18, 22, 22, 26];   // Stufe M, Version 1–10
  const BLOCKS = [0, 1, 1, 1, 2, 2, 4, 4, 4, 5, 5];
  const rawModules = (v) => {
    let r = (16 * v + 128) * v + 64;
    if (v >= 2) { const n = Math.floor(v / 7) + 2; r -= (25 * n - 10) * n - 55; if (v >= 7) r -= 36; }
    return r;
  };
  const dataCodewords = (v) => Math.floor(rawModules(v) / 8) - ECC_PER_BLOCK[v] * BLOCKS[v];
  // Rechnen im Galois-Feld GF(256) mit dem Polynom 0x11D
  const mul = (x, y) => {
    let z = 0;
    for (let i = 7; i >= 0; i--) { z = (z << 1) ^ ((z >>> 7) * 0x11d); z ^= ((y >>> i) & 1) * x; }
    return z;
  };
  function divisor(degree) {
    const r = new Array(degree).fill(0);
    r[degree - 1] = 1;
    let root = 1;
    for (let i = 0; i < degree; i++) {
      for (let j = 0; j < r.length; j++) { r[j] = mul(r[j], root); if (j + 1 < r.length) r[j] ^= r[j + 1]; }
      root = mul(root, 0x02);
    }
    return r;
  }
  function remainder(data, div) {
    const r = div.map(() => 0);
    for (const b of data) {
      const f = b ^ r.shift();
      r.push(0);
      div.forEach((c, i) => (r[i] ^= mul(c, f)));
    }
    return r;
  }
  function encode(text) {
    const bytes = [...new TextEncoder().encode(text)];
    let v = 1;
    while (v <= 10 && 4 + (v < 10 ? 8 : 16) + bytes.length * 8 > dataCodewords(v) * 8) v++;
    if (v > 10) throw new Error("Text zu lang für den QR-Code");
    // Bitfolge: Modus Byte, Länge, Daten, Abschluss, Füllbytes
    const bits = [];
    const put = (val, len) => { for (let i = len - 1; i >= 0; i--) bits.push((val >>> i) & 1); };
    put(4, 4); put(bytes.length, v < 10 ? 8 : 16); bytes.forEach((b) => put(b, 8));
    const cap = dataCodewords(v) * 8;
    put(0, Math.min(4, cap - bits.length));
    put(0, (8 - bits.length % 8) % 8);
    for (let pad = 0xec; bits.length < cap; pad ^= 0xec ^ 0x11) put(pad, 8);
    const data = [];
    for (let i = 0; i < bits.length; i += 8) data.push(parseInt(bits.slice(i, i + 8).join(""), 2));
    // In Blöcke teilen, Fehlerkorrektur anhängen, verschränken
    const nBlocks = BLOCKS[v], ecc = ECC_PER_BLOCK[v], raw = Math.floor(rawModules(v) / 8);
    const shortCount = nBlocks - raw % nBlocks, shortLen = Math.floor(raw / nBlocks), div = divisor(ecc), blocks = [];
    for (let i = 0, k = 0; i < nBlocks; i++) {
      const dat = data.slice(k, k + shortLen - ecc + (i < shortCount ? 0 : 1));
      k += dat.length;
      const block = [...dat, ...remainder(dat, div)];
      if (i < shortCount) block.splice(shortLen - ecc, 0, null);   // Platzhalter, damit alle Blöcke gleich lang sind
      blocks.push(block);
    }
    const all = [];
    for (let i = 0; i < blocks[0].length; i++) blocks.forEach((b) => b[i] !== null && all.push(b[i]));
    return { v, all };
  }
  function build(text) {
    const { v, all } = encode(text), size = v * 4 + 17;
    const mod = Array.from({ length: size }, () => new Array(size).fill(false));
    const fn = Array.from({ length: size }, () => new Array(size).fill(false));
    const set = (x, y, dark) => { mod[y][x] = dark; fn[y][x] = true; };
    for (let i = 0; i < size; i++) { set(6, i, i % 2 === 0); set(i, 6, i % 2 === 0); }   // Taktlinien
    const finder = (cx, cy) => {
      for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) {
        const d = Math.max(Math.abs(dx), Math.abs(dy)), x = cx + dx, y = cy + dy;
        if (x >= 0 && x < size && y >= 0 && y < size) set(x, y, d !== 2 && d !== 4);
      }
    };
    finder(3, 3); finder(size - 4, 3); finder(3, size - 4);
    if (v > 1) {   // Ausrichtungsmuster
      const n = Math.floor(v / 7) + 2, step = Math.ceil((v * 4 + 4) / (n * 2 - 2)) * 2, pos = [6];
      for (let p = size - 7; pos.length < n; p -= step) pos.splice(1, 0, p);
      pos.forEach((a, i) => pos.forEach((b, j) => {
        if ((i === 0 && j === 0) || (i === 0 && j === n - 1) || (i === n - 1 && j === 0)) return;
        for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) set(a + dx, b + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1);
      }));
    }
    const format = (mask) => {   // Formatinformation: Stufe M (00) und Maske
      const d = mask;
      let r = d;
      for (let i = 0; i < 10; i++) r = (r << 1) ^ ((r >>> 9) * 0x537);
      const b = ((d << 10) | r) ^ 0x5412, bit = (i) => ((b >>> i) & 1) !== 0;
      for (let i = 0; i <= 5; i++) set(8, i, bit(i));
      set(8, 7, bit(6)); set(8, 8, bit(7)); set(7, 8, bit(8));
      for (let i = 9; i < 15; i++) set(14 - i, 8, bit(i));
      for (let i = 0; i < 8; i++) set(size - 1 - i, 8, bit(i));
      for (let i = 8; i < 15; i++) set(8, size - 15 + i, bit(i));
      set(8, size - 8, true);
    };
    format(0);   // Platz reservieren
    if (v >= 7) {
      let r = v;
      for (let i = 0; i < 12; i++) r = (r << 1) ^ ((r >>> 11) * 0x1f25);
      const b = (v << 12) | r;
      for (let i = 0; i < 18; i++) { const dark = ((b >>> i) & 1) !== 0, a = size - 11 + i % 3, c = Math.floor(i / 3); set(a, c, dark); set(c, a, dark); }
    }
    // Daten im Zickzack von unten rechts eintragen
    let i = 0;
    for (let right = size - 1; right >= 1; right -= 2) {
      if (right === 6) right = 5;
      for (let vert = 0; vert < size; vert++) for (let j = 0; j < 2; j++) {
        const x = right - j, up = ((right + 1) & 2) === 0, y = up ? size - 1 - vert : vert;
        if (!fn[y][x] && i < all.length * 8) { mod[y][x] = ((all[i >>> 3] >>> (7 - (i & 7))) & 1) !== 0; i++; }
      }
    }
    const masks = [
      (x, y) => (x + y) % 2 === 0, (x, y) => y % 2 === 0, (x) => x % 3 === 0, (x, y) => (x + y) % 3 === 0,
      (x, y) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0, (x, y) => x * y % 2 + x * y % 3 === 0,
      (x, y) => (x * y % 2 + x * y % 3) % 2 === 0, (x, y) => ((x + y) % 2 + x * y % 3) % 2 === 0,
    ];
    const apply = (m) => { for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) if (!fn[y][x] && masks[m](x, y)) mod[y][x] = !mod[y][x]; };
    const penalty = () => {   // vereinfachte Bewertung: lange Reihen, 2x2-Blöcke, Hell-Dunkel-Verhältnis
      let p = 0, dark = 0;
      for (let a = 0; a < size; a++) for (const row of [true, false]) {
        let run = 1;
        for (let b = 1; b < size; b++) {
          const cur = row ? mod[a][b] : mod[b][a], prev = row ? mod[a][b - 1] : mod[b - 1][a];
          if (cur === prev) { run++; if (run === 5) p += 3; else if (run > 5) p++; } else run = 1;
        }
      }
      for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
        if (mod[y][x]) dark++;
        if (x < size - 1 && y < size - 1 && mod[y][x] === mod[y][x + 1] && mod[y][x] === mod[y + 1][x] && mod[y][x] === mod[y + 1][x + 1]) p += 3;
      }
      return p + Math.floor(Math.abs(dark * 20 - size * size * 10) / (size * size)) * 10;
    };
    let best = 0, bestScore = Infinity;
    for (let m = 0; m < 8; m++) {
      apply(m); format(m);
      const s = penalty();
      if (s < bestScore) { best = m; bestScore = s; }
      apply(m);   // zurücknehmen
    }
    apply(best); format(best);
    return mod;
  }
  // Zeichnet den QR-Code mit Ruhezone auf ein neues Canvas
  function canvas(text, px = 220) {
    const mod = build(text), n = mod.length + 8, c = document.createElement("canvas"), scale = Math.max(2, Math.floor(px / n));
    c.width = c.height = n * scale;
    const g = c.getContext("2d");
    g.fillStyle = "#fff";
    g.fillRect(0, 0, c.width, c.height);
    g.fillStyle = "#000";
    mod.forEach((row, y) => row.forEach((dark, x) => dark && g.fillRect((x + 4) * scale, (y + 4) * scale, scale, scale)));
    return c;
  }
  return { build, canvas };
})();

// Anmeldeseite: Pixel-Katze (wie im Logo) läuft automatisch durch die Jahreszeiten.
// Alle 10 Sekunden die nächste Jahreszeit; mit Leertaste oder Tippen kann man selbst springen.
const LoginScene = (() => {
/* ================= Jahreszeiten ================= */
const SEASONS = [
  { name: "Frühling", sky: ["#a7d6e8", "#f2e4ea"], far: "#b3d3bb", mid: "#8cc48a", grass: "#76b55e", grassD: "#5f9a4b", soil: "#8a6a4c", accent: "#c96f93", accentD: "#9e4f70" },
  { name: "Sommer", sky: ["#72c1e6", "#d8eff0"], far: "#97c7a6", mid: "#64ab55", grass: "#58a343", grassD: "#468a35", soil: "#8a6a4c", accent: "#d99a2b", accentD: "#a8741c" },
  { name: "Herbst", sky: ["#e9c49c", "#f5e3c9"], far: "#c9a985", mid: "#b98049", grass: "#c3934a", grassD: "#a37638", soil: "#77523a", accent: "#c4602f", accentD: "#933f1a" },
  { name: "Winter", sky: ["#b6c6d6", "#e5ecf1"], far: "#c9d5df", mid: "#dde6ed", grass: "#f1f5f7", grassD: "#d4dee6", soil: "#aab8c4", accent: "#4f7fae", accentD: "#355e88" },
];
const SEASON_MS = 10000, BLEND_MS = 3000;   // alle 10 Sekunden die nächste Jahreszeit, 3 s Übergang
let clock = 0;
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, f) => { const x = hex(a), y = hex(b); return `rgb(${x.map((v, i) => Math.round(v + (y[i] - v) * f)).join(",")})`; };
function season() {
  const p = ((clock / SEASON_MS) % 4 + 4) % 4, i = Math.floor(p) % 4, rest = (p - i) * SEASON_MS, b = SEASON_MS - BLEND_MS;
  const x = rest > b ? (rest - b) / BLEND_MS : 0;
  return { i, n: (i + 1) % 4, f: x * x * (3 - 2 * x) };   // sanft ein- und auslaufend
}
const col = (s, key) => mix(SEASONS[s.i][key], SEASONS[s.n][key], s.f);

/* ================= Zeichenfläche: niedrige Auflösung, groß skaliert = Pixel-Look ================= */
let root = null, cv = null, out = null, running = false;
const low = document.createElement("canvas"), g = low.getContext("2d");
const fgC = document.createElement("canvas");
let f = fgC.getContext("2d");
// Hindernisse auf eigener Ebene, damit sie einen dunklen Rand bekommen und sich vom Hintergrund abheben
const obC = document.createElement("canvas"), ob = obC.getContext("2d"), siC = document.createElement("canvas"), si = siC.getContext("2d");
let W, H, P, ground;
function size() {
  P = 3;
  W = Math.ceil(innerWidth / P); H = Math.ceil(innerHeight / P);
  low.width = fgC.width = obC.width = siC.width = W; low.height = fgC.height = obC.height = siC.height = H;
  cv.width = W * P; cv.height = H * P; out.imageSmoothingEnabled = false;
  ground = Math.round(H * .8); cat.x = Math.max(22, Math.round(W * .14));
}

/* ================= Welt ================= */
let idle = 0, t = 0, dist = 0, speed = 1.5, mode = "auto", over = false, exit = 0, score = 0, hi = 0, spawnIn = 60, decoIn = 0;
const cat = { x: 0, y: 0, vy: 0, land: 0 };
let bumps = 0, obs = [], deco = [], parts = [], trees = [];
const rnd = (a, b) => a + Math.random() * (b - a);

function hills(base, amp, len, off, color) {
  g.fillStyle = color; g.beginPath(); g.moveTo(0, H);
  for (let x = 0; x <= W + 4; x += 2) g.lineTo(x, Math.round(base - amp * (Math.sin((x + off) / len) * .6 + Math.sin((x + off) / (len * .37)) * .4)));
  g.lineTo(W, H); g.fill();
}
function tree(ctx, x, y, s, k) {   // Baum je nach Jahreszeit
  ctx.fillStyle = "#6b4c36"; ctx.fillRect(x - 1, y - 14 * s, 3, 14 * s);
  ctx.fillRect(x - 4, y - 10 * s, 4, 1); ctx.fillRect(x + 1, y - 12 * s, 4, 1);
  if (k === 3) {   // Winter: kahl mit Schnee
    ctx.fillStyle = "#6b4c36"; ctx.fillRect(x - 6, y - 15 * s, 1, 4); ctx.fillRect(x + 5, y - 17 * s, 1, 5); ctx.fillRect(x - 3, y - 19 * s, 1, 5);
    ctx.fillStyle = "#f4f8fa"; ctx.fillRect(x - 6, y - 16 * s, 3, 1); ctx.fillRect(x + 4, y - 18 * s, 3, 1); ctx.fillRect(x - 4, y - 20 * s, 3, 1); ctx.fillRect(x - 1, y - 15 * s, 3, 1);
    return;
  }
  const c = [["#f2b8cc", "#e58fae", "#fbe0ea"], ["#4f9a40", "#3f8233", "#6cb455"], ["#e08a3c", "#c4602f", "#f0b45a"]][k];
  for (const [dx, dy, r, i] of [[0, -20, 7, 0], [-5, -16, 5, 1], [5, -16, 5, 1], [0, -15, 5, 0], [-2, -23, 4, 2], [3, -19, 3, 2]]) {
    ctx.fillStyle = c[i]; ctx.beginPath(); ctx.arc(x + dx * s, y + dy * s, r * s, 0, 7); ctx.fill();
  }
}

/* --- die Katze: getigert, runder Kopf, halb geschlossene grüne Augen, weißes Kinn, ein Ohr leicht geknickt --- */
const FUR = "#a08868", FUR2 = "#8a7252", STRIPE = "#3d342a", CREAM = "#ece3d2", EYE = "#9cb889", NOSE = "#c48a78";
function legDraw(x, y, a, len, back) {
  f.save(); f.translate(x, y); f.rotate(a);
  f.fillStyle = back ? FUR2 : FUR; f.fillRect(-2, 0, 4, len);
  f.fillStyle = STRIPE; f.fillRect(-2, Math.round(len * .35), 4, 1); f.fillRect(-2, Math.round(len * .65), 4, 1);
  f.fillStyle = CREAM; f.fillRect(-2, len - 1, 5, 2);
  f.restore();
}
function drawCat() {
  const air = cat.y < 0, ph = t * .32 * (speed / 1.5);
  const bob = air ? 0 : Math.round(Math.abs(Math.sin(ph)) * -1.5);
  const sq = cat.land > 0 ? cat.land * .15 : 0;
  // Schatten
  const sh = Math.max(.4, 1 + cat.y / 40);
  f.fillStyle = "rgba(40,35,30,.25)"; f.fillRect(Math.round(cat.x - 11 * sh), ground, Math.round(24 * sh), 1);
  f.save();
  f.translate(Math.round(cat.x), Math.round(ground - 10 + cat.y + bob));
  f.scale(1 + sq, 1 - sq);
  if (air) f.rotate(Math.max(-.22, Math.min(.18, cat.vy * .07)));
  // Schwanz mit Ringen
  const sw = Math.sin(t * .1) * 2;
  f.strokeStyle = FUR; f.lineWidth = 3; f.lineCap = "round";
  f.beginPath(); f.moveTo(-11, -3); f.quadraticCurveTo(-18, -3 + sw, -18 - sw * .5, -12); f.stroke();
  f.fillStyle = STRIPE; f.fillRect(-16, -5 + Math.round(sw * .5), 2, 2); f.fillRect(-18 - Math.round(sw * .5), -10, 2, 2); f.fillRect(-19 - Math.round(sw * .5), -13, 3, 2);
  // Beine hinten
  const A = air ? .9 : Math.sin(ph) * .75, B = air ? -.8 : Math.sin(ph + Math.PI) * .75;
  legDraw(-7, 2, air ? .7 : Math.sin(ph + .5) * .75, 8, true); legDraw(7, 2, air ? -.7 : Math.sin(ph + 3.6) * .75, 8, true);
  // Körper (kräftig, rund)
  f.fillStyle = FUR; f.beginPath(); f.ellipse(0, 0, 13, 7, 0, 0, 7); f.fill();
  f.fillStyle = CREAM; f.beginPath(); f.ellipse(2, 5, 10, 3, 0, 0, 7); f.fill();
  f.fillStyle = STRIPE;   // breite Streifen wie auf dem Foto
  for (const x of [-9, -5, -1, 3, 7]) { f.fillRect(x, -7, 2, 3); f.fillRect(x - 1, -4, 2, 2); }
  f.fillRect(-12, -2, 3, 1); f.fillRect(9, -3, 2, 1);
  // Beine vorne
  legDraw(-6, 3, A, 8, false); legDraw(8, 3, B, 8, false);
  // Kopf: rund, leicht zum Betrachter gedreht
  f.save(); f.translate(13, -6);
  f.fillStyle = FUR;
  f.beginPath(); f.moveTo(-6, -4); f.lineTo(-7, -11); f.lineTo(-1, -7); f.fill();     // hinteres Ohr, steht
  f.beginPath(); f.moveTo(2, -6); f.lineTo(8, -10); f.lineTo(7, -3); f.fill();        // vorderes Ohr, etwas abgeknickt
  f.fillStyle = "#c9a38f"; f.fillRect(-6, -8, 1, 2);
  f.fillStyle = FUR; f.beginPath(); f.ellipse(0, 0, 8, 7, 0, 0, 7); f.fill();
  f.fillStyle = STRIPE; f.fillRect(-3, -7, 1, 3); f.fillRect(-1, -7, 1, 3); f.fillRect(1, -7, 1, 3); f.fillRect(3, -6, 1, 2);   // „M“ auf der Stirn
  f.fillRect(4, 1, 3, 1); f.fillRect(-7, 1, 2, 1);   // Wangenstreifen
  f.fillStyle = CREAM; f.beginPath(); f.ellipse(2, 4, 5, 3, 0, 0, 7); f.fill();   // weißes Kinn
  // Augen: halb geschlossen, grün
  const blink = (t % 240) < 5;
  for (const ex of [-3, 3]) {
    f.fillStyle = blink ? STRIPE : EYE; f.fillRect(ex, -2, 3, blink ? 1 : 2);
    if (!blink) { f.fillStyle = STRIPE; f.fillRect(ex, -3, 3, 1); f.fillStyle = "#1c1a17"; f.fillRect(ex + 1, -1, 1, 1); }
  }
  f.fillStyle = NOSE; f.fillRect(1, 1, 2, 1); f.fillRect(1, 2, 1, 1);
  f.restore();
  f.restore();
}

/* --- Hindernisse je Jahreszeit (+ Karton immer) --- */
const OBST = [
  [{ w: 9, h: 10, d: (x) => { f.fillStyle = "#b5643f"; f.fillRect(x + 1, ground - 6, 7, 6); f.fillRect(x, ground - 7, 9, 2); f.fillStyle = "#e58fae"; f.fillRect(x + 2, ground - 10, 2, 2); f.fillRect(x + 5, ground - 11, 2, 2); f.fillStyle = "#5f9a4b"; f.fillRect(x + 4, ground - 9, 1, 2); f.fillRect(x + 3, ground - 8, 1, 1); } }],   // Blumentopf
  [{ w: 12, h: 9, d: (x) => { f.fillStyle = "#e6c98c"; f.fillRect(x, ground - 5, 12, 5); f.fillRect(x + 2, ground - 8, 8, 3); f.fillRect(x + 4, ground - 9, 2, 1); f.fillRect(x + 8, ground - 9, 1, 1); f.fillStyle = "#d1b06e"; f.fillRect(x + 3, ground - 3, 2, 3); f.fillStyle = "#d94f3f"; f.fillRect(x + 6, ground - 13, 1, 4); f.fillRect(x + 7, ground - 13, 2, 2); } }],   // Sandburg
  [{ w: 11, h: 8, d: (x) => { f.fillStyle = "#e0782f"; f.beginPath(); f.ellipse(x + 5.5, ground - 4, 6, 4, 0, 0, 7); f.fill(); f.fillStyle = "#c4602f"; f.fillRect(x + 3, ground - 7, 1, 6); f.fillRect(x + 7, ground - 7, 1, 6); f.fillStyle = "#5f7a35"; f.fillRect(x + 5, ground - 10, 2, 3); } }],   // Kürbis
  [{ w: 10, h: 14, d: (x) => { f.fillStyle = "#f4f8fa"; f.beginPath(); f.arc(x + 5, ground - 4, 5, 0, 7); f.fill(); f.beginPath(); f.arc(x + 5, ground - 11, 3.5, 0, 7); f.fill(); f.fillStyle = "#2e2a26"; f.fillRect(x + 4, ground - 12, 1, 1); f.fillRect(x + 6, ground - 12, 1, 1); f.fillStyle = "#e0782f"; f.fillRect(x + 7, ground - 11, 2, 1); f.fillStyle = "#c4473a"; f.fillRect(x + 2, ground - 8, 7, 1); } }],   // Schneemann
];
const BOX = { w: 10, h: 9, d: (x) => { f.fillStyle = "#c69a63"; f.fillRect(x, ground - 9, 10, 9); f.fillStyle = "#a97f4c"; f.fillRect(x, ground - 9, 10, 2); f.fillStyle = "#e9d4a8"; f.fillRect(x + 4, ground - 9, 2, 4); } };
function spawn() {
  const s0 = season(), s = { i: s0.f > .5 ? s0.n : s0.i }, k = Math.random() < .3 ? BOX : OBST[s.i][0];
  obs.push({ x: W + 10, ...k });
  spawnIn = Math.max(72, rnd(80, 150) - Math.min(15, score / 120));
}
function spawnDeco() {   // Bäume und Kleinigkeiten am Rand, passend zur Jahreszeit
  const s0 = season(), s = { i: s0.f > .3 ? s0.n : s0.i };
  trees.push({ x: W + 20, s: rnd(.8, 1.2), k: s.i, layer: Math.random() < .5 ? .5 : .75 });
  const small = [["tulip", "tulip", "daisy"], ["sunflower", "daisy", "butterfly"], ["mushroom", "leaves", "leaves"], ["snowpile", "pine", "snowpile"]][s.i];
  deco.push({ x: W + rnd(10, 60), k: small[Math.floor(Math.random() * 3)] });
  decoIn = rnd(25, 60);
}
function drawDeco(d) {
  const x = Math.round(d.x), y = ground;
  switch (d.k) {
    case "tulip": f.fillStyle = "#5f9a4b"; f.fillRect(x, y - 5, 1, 5); f.fillStyle = ["#e0566a", "#f2c14e", "#e58fae"][x % 3]; f.fillRect(x - 1, y - 7, 3, 2); f.fillRect(x - 1, y - 8, 1, 1); f.fillRect(x + 1, y - 8, 1, 1); break;
    case "daisy": f.fillStyle = "#fff"; f.fillRect(x - 1, y - 3, 3, 1); f.fillRect(x, y - 4, 1, 3); f.fillStyle = "#f2c14e"; f.fillRect(x, y - 3, 1, 1); break;
    case "sunflower": f.fillStyle = "#4f8a3a"; f.fillRect(x, y - 10, 1, 10); f.fillRect(x + 1, y - 6, 2, 1); f.fillStyle = "#f2c14e"; f.fillRect(x - 2, y - 13, 5, 5); f.fillStyle = "#6b4c36"; f.fillRect(x - 1, y - 12, 3, 3); break;
    case "mushroom": f.fillStyle = "#efe4d0"; f.fillRect(x, y - 3, 2, 3); f.fillStyle = "#c4473a"; f.fillRect(x - 2, y - 5, 6, 2); f.fillRect(x - 1, y - 6, 4, 1); f.fillStyle = "#fff"; f.fillRect(x, y - 5, 1, 1); break;
    case "leaves": for (let i = 0; i < 5; i++) { f.fillStyle = ["#e08a3c", "#c4602f", "#f0b45a"][i % 3]; f.fillRect(x + i * 2 - 4, y - 1 - (i % 2), 2, 1); } break;
    case "snowpile": f.fillStyle = "#f6f9fb"; f.beginPath(); f.ellipse(x, y, 6, 3, 0, Math.PI, 0); f.fill(); break;
    case "pine": f.fillStyle = "#3f6b52"; for (let i = 0; i < 3; i++) f.fillRect(x - 4 + i, y - 4 - i * 3, 9 - i * 2, 3); f.fillStyle = "#f4f8fa"; f.fillRect(x - 2, y - 10, 5, 1); f.fillRect(x - 3, y - 7, 2, 1); f.fillStyle = "#6b4c36"; f.fillRect(x, y - 2, 1, 2); break;
    case "butterfly": { const fy = y - 14 + Math.round(Math.sin(t * .15 + x) * 3), flap = Math.floor(t / 6) % 2; f.fillStyle = "#e9a23b"; f.fillRect(x - 2, fy - flap, 2, 2); f.fillRect(x + 1, fy - flap, 2, 2); f.fillStyle = "#2e2a26"; f.fillRect(x, fy, 1, 2); break; }
  }
}
function particles(s) {   // Blüten, Pollen, Blätter oder Schnee
  const want = [26, 10, 30, 60][s.i];
  if (parts.length < want && Math.random() < .5) parts.push({ x: rnd(0, W + 40), y: -4, vy: rnd(.15, .45), vx: rnd(-.4, -.1), p: rnd(0, 6), k: Math.random() < s.f ? s.n : s.i });
  for (const p of parts) { p.y += p.vy; p.x += p.vx - speed * .25 + Math.sin(t * .04 + p.p) * .2; }
  parts = parts.filter((p) => p.y < ground + 2 && p.x > -6);
  for (const p of parts) {
    const x = Math.round(p.x), y = Math.round(p.y);
    if (p.k === 0) { f.fillStyle = (x + y) % 2 ? "#f6c5d6" : "#fbe0ea"; f.fillRect(x, y, 2, 1); }
    else if (p.k === 1) { f.fillStyle = "rgba(255,240,170,.9)"; f.fillRect(x, y, 1, 1); }
    else if (p.k === 2) { f.fillStyle = ["#e08a3c", "#c4602f", "#f0b45a"][Math.floor(p.p) % 3]; f.fillRect(x, y, Math.floor(t / 10 + p.p) % 2 ? 2 : 1, Math.floor(t / 10 + p.p) % 2 ? 1 : 2); }
    else { f.fillStyle = "#fff"; f.fillRect(x, y, 1, 1); }
  }
}
/* ================= Spielablauf ================= */
function reset() { clearTimeout(restart); buffered = 0; obs = []; speed = 1.5; score = 0; over = false; cat.y = 0; cat.vy = 0; spawnIn = 60; root.querySelector(".a-over").classList.remove("on"); }
let buffered = 0, restart = 0;   // Sprung kurz vor der Landung gedrückt: wird bei der Landung ausgeführt
function jump() {
  if (over) return;
  if (cat.y === 0) { cat.vy = -4.2; buffered = 0; } else buffered = 8;
}
const catBox = () => ({ x: cat.x - 9, y: ground - 15 + cat.y, w: 22, h: 14 });
const hits = (o) => { const c = catBox(); return c.x < o.x + o.w - 2 && c.x + c.w > o.x + 2 && c.y + c.h > ground - o.h + 1; };
function step(dt) {
  t += dt; clock += dt * 16.67;
  // Wird nicht mehr gedrückt, übernimmt nach 2,5 Sekunden die Automatik, ohne die Runde neu zu starten
  if (mode === "play" && !over && (idle += dt) > 150) { mode = "auto"; root.querySelector(".a-hud").hidden = true; }
  if (over) return;
  speed = Math.min(2.6, speed + .00045 * dt); dist += speed * dt; score += .1 * dt * speed / 1.5;
  cat.vy += .22 * dt; cat.y = Math.min(0, cat.y + cat.vy * dt);
  if (cat.y === 0 && cat.vy > 0) { if (cat.vy > 1.5) cat.land = 1; cat.vy = 0; if (buffered > 0) jump(); }
  buffered = Math.max(0, buffered - dt);
  cat.land = Math.max(0, cat.land - .1 * dt);
  if ((spawnIn -= dt) <= 0) spawn();
  if ((decoIn -= dt) <= 0) spawnDeco();
  for (const o of obs) o.x -= speed * dt;
  for (const d of deco) d.x -= speed * dt;
  for (const tr of trees) tr.x -= speed * tr.layer * dt;
  obs = obs.filter((o) => o.x > -20); deco = deco.filter((d) => d.x > -10); trees = trees.filter((tr) => tr.x > -20);
  if (mode === "auto") {
    const n = obs.find((o) => o.x + o.w > cat.x - 8);
    if (n && cat.y === 0 && n.x - (cat.x + 14) < speed * 13) jump();
  }
  if (exit) cat.x += speed * 2 * dt;
  if (!exit && obs.some(hits)) {
    if (mode === "auto") { bumps++; obs = obs.filter((o) => !hits(o)); }
    else {
      over = true; hi = Math.max(hi, Math.floor(score)); root.querySelector(".a-over").classList.add("on");
      clearTimeout(restart); restart = setTimeout(() => { if (over) { mode = "auto"; reset(); root.querySelector(".a-hud").hidden = true; } }, 3000);   // nicht selbst neu gestartet: Automatik läuft weiter   // nach 3 Sekunden geht es von selbst weiter
    }
  }
}
let shown = -1;
function draw() {
  const s = season(), sc = s;
  // Himmel und Hügel (Hintergrund)
  const sky = g.createLinearGradient(0, 0, 0, ground);
  sky.addColorStop(0, mix(SEASONS[s.i].sky[0], SEASONS[s.n].sky[0], s.f)); sky.addColorStop(1, mix(SEASONS[s.i].sky[1], SEASONS[s.n].sky[1], s.f));
  g.fillStyle = sky; g.fillRect(0, 0, W, H);
  if (s.i === 1 || (s.i === 0 && s.f > 0)) { g.fillStyle = `rgba(255,236,160,${s.i === 1 ? 1 - s.f : s.f})`; g.beginPath(); g.arc(W * .8, H * .18, 9, 0, 7); g.fill(); }
  hills(ground - 22, 14, 70, dist * .2, col(s, "far"));
  hills(ground - 6, 9, 40, dist * .45, col(s, "mid"));
  // Vordergrund auf eigener Ebene (harte Kanten)
  f.clearRect(0, 0, W, H);
  for (const tr of trees.filter((tr) => tr.layer < .6)) tree(f, Math.round(tr.x), ground - 4, tr.s * .8, tr.k);
  for (const tr of trees.filter((tr) => tr.layer >= .6)) tree(f, Math.round(tr.x), ground, tr.s, tr.k);
  // Boden
  f.fillStyle = col(sc, "grass"); f.fillRect(0, ground, W, 3);
  f.fillStyle = col(sc, "soil"); f.fillRect(0, ground + 3, W, H - ground);
  f.fillStyle = col(sc, "grassD");
  for (let x = -Math.round(dist % 12); x < W; x += 12) { f.fillRect(x, ground - 1, 1, 1); f.fillRect(x + 5, ground + 5 + (x & 4 ? 3 : 0), 2, 1); }
  for (const d of deco) drawDeco(d);
  // Hindernisse: eigene Ebene, harte Kanten, dunkler Rand
  ob.clearRect(0, 0, W, H);
  const keep = f; f = ob;
  for (const o of obs) o.d(Math.round(o.x));
  f = keep;
  const oi = ob.getImageData(0, 0, W, H);
  for (let i = 3; i < oi.data.length; i += 4) oi.data[i] = oi.data[i] > 90 ? 255 : 0;
  ob.putImageData(oi, 0, 0);
  si.clearRect(0, 0, W, H); si.globalCompositeOperation = "source-over"; si.drawImage(obC, 0, 0);
  si.globalCompositeOperation = "source-in"; si.fillStyle = "#2e2a26"; si.fillRect(0, 0, W, H); si.globalCompositeOperation = "source-over";
  for (const [dx, dy] of [[1, 0], [-1, 0], [0, -1], [1, -1], [-1, -1]]) f.drawImage(siC, dx, dy);
  f.drawImage(obC, 0, 0);
  drawCat();
  particles(s);
  // harte Kanten: Halbtransparenz wegrechnen
  const img = f.getImageData(0, 0, W, H), a = img.data;
  for (let i = 3; i < a.length; i += 4) a[i] = a[i] > 90 ? 255 : 0;
  f.putImageData(img, 0, 0);
  g.drawImage(fgC, 0, 0);
  out.drawImage(low, 0, 0, W * P, H * P);
  // Karte passt sich der Jahreszeit an
  const now = s.f > .5 ? s.n : s.i;
  if (now !== shown) {
    shown = now;
    root.style.setProperty("--a-accent", SEASONS[now].accent);
    root.style.setProperty("--a-accent-d", SEASONS[now].accentD);
    const label = root.querySelector(".a-season");
    if (label) label.textContent = SEASONS[now].name;
  }
  if (mode === "play") {
    root.querySelector(".a-score").textContent = Math.floor(score);
    root.querySelector(".a-hi").textContent = "Rekord " + hi;
  }
}
let last = 0;
function loop(now) {
  if (!running) return;
  requestAnimationFrame(loop);   // zuerst: ein Fehler in einem Bild hält die Szene nicht an
  // Der Zeitstempel des ersten Bildes kann vor dem Start liegen: nie rückwärts laufen
  const dt = Math.max(0, Math.min(2.5, (now - last) / 16.67 || 1));
  last = now;
  step(dt);
  draw();
}
function play(e) {
  if (!running) return;
  if (e.type === "keydown" && ((e.code !== "Space" && e.code !== "ArrowUp") || e.target.closest?.("input, button, textarea"))) return;
  if (e.type === "pointerdown" && (e.target !== cv)) return;
  e.preventDefault();
  if (over) { reset(); idle = 0; return; }   // selbst neu gestartet: weiter selbst spielen
  if (mode === "auto") { mode = "play"; reset(); root.querySelector(".a-hud").hidden = false; }
  idle = 0;
  jump();
}
addEventListener("keydown", play); addEventListener("pointerdown", play); addEventListener("resize", () => { if (running) size(); });
function start(el) {
  root = el; cv = el.querySelector("canvas"); out = cv.getContext("2d");
  if (running) return;
  running = true; exit = 0; mode = "auto";
  size(); reset();
  trees = []; deco = []; parts = [];
  for (let i = 0; i < 8; i++) { spawnDeco(); trees[trees.length - 1].x = rnd(0, W); deco[deco.length - 1].x = rnd(0, W); }
  shown = -1; last = performance.now();
  requestAnimationFrame(loop);
}
const stop = () => { running = false; };
// Nach erfolgreicher Anmeldung: Katze rennt aus dem Bild
const leave = () => new Promise((done) => { exit = 1; mode = "auto"; setTimeout(done, 900); });
return { start, stop, leave, get bumps() { return bumps; } };
})();

// ---------- Cloud: Anmeldung mit 2FA und Abgleich mit dem Snookpad-Server ----------
// Die Datenbank auf dem Server ist das Original. Der Browser hält eine Kopie (schneller Start, offline arbeiten).
// Änderungen landen in einer Warteschlange (Outbox) und werden gesendet, sobald der Server erreichbar ist.
const cloudOn = () => !!SERVER_URL;
const store_ = {
  get: (k, fallback = null) => { try { const v = localStorage.getItem("snookpad-" + k); return v === null ? fallback : JSON.parse(v); } catch { return fallback; } },
  set: (k, v) => { try { localStorage.setItem("snookpad-" + k, JSON.stringify(v)); } catch {} },
  del: (k) => { try { localStorage.removeItem("snookpad-" + k); } catch {} },
};
const cloud = {
  token: store_.get("token"),
  email: store_.get("email"),            // Benutzer, dem die Kopie in diesem Browser gehört
  admin: store_.get("admin", false),     // darf Registrierungen freigeben
  outbox: store_.get("outbox", { state: false, put: {}, del: {} }),
  known: new Set(store_.get("known", [])),   // Notizbücher, die der Server kennt
  lastSync: store_.get("lastSync", 0),
  deleted: new Set(store_.get("deleted", [])),   // hier gelöschte Notizbücher, bis die Übersicht gesendet ist
  base: store_.get("base", {}),                  // Stand beim letzten Abgleich: Notizbuch-id -> [Fach, Ordner, Name]
  stateUpdated: store_.get("stateUpdated", 0),
  sent: new Map(),                        // Notizbuch-id -> zuletzt gesendeter bzw. geladener Inhalt
  stateJson: null,
  ready: false, busy: false, pulling: false, error: "", retry: 0, timer: null,
};
const allPages = () => books.flatMap((b) => b.list.flatMap((s) => s.list));
const pendingCount = () => Object.keys(cloud.outbox.put).length + Object.keys(cloud.outbox.del).length + (cloud.outbox.state ? 1 : 0);
// Stand des letzten Abgleichs merken, um beim Zusammenführen Umbenennungen zuordnen zu können
function setBase(data) {
  cloud.base = {};
  (data.books || []).forEach((b) => b.list.forEach((s) => s.list.forEach((p) => (cloud.base[p.id] = [b.name, s.name, p.name]))));
  store_.set("base", cloud.base);
}
function persistCloud() {
  store_.set("outbox", cloud.outbox);
  store_.set("known", [...cloud.known]);
  store_.set("deleted", [...cloud.deleted]);
  store_.set("lastSync", cloud.lastSync);
  store_.set("stateUpdated", cloud.stateUpdated);
}
// Übersicht ohne Notizbuch-Inhalte; Einstellungen, die nur dieses Gerät betreffen, bleiben hier
const DEVICE_SETTINGS = ["penSeen", "finger", "idle"];
function cloudSnapshot() {
  const data = snapshot(false);
  data.settings = Object.fromEntries(Object.entries(settings).filter(([key]) => !DEVICE_SETTINGS.includes(key)));
  delete data.dark;
  return data;
}

async function api(method, path, body) {
  let res;
  try {
    res = await fetch(SERVER_URL + path, {
      method,
      headers: { "Content-Type": "application/json", ...(cloud.token ? { Authorization: "Bearer " + cloud.token } : {}) },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch { throw Object.assign(new Error("Server nicht erreichbar"), { offline: true }); }
  const data = await res.json().catch(() => ({}));
  if (res.status === 401 && cloud.token && !["/api/login", "/api/code"].includes(path)) sessionLost();
  if (!res.ok) throw Object.assign(new Error(data.error || "Fehler " + res.status), { status: res.status });
  return data;
}

// ---------- Start, Warteschlange, Senden ----------
// Nach dem Laden der Kopie: was nicht in der Warteschlange steht, gilt als schon auf dem Server
function cloudStart() {
  if (!cloudOn()) return document.documentElement.classList.remove("locked", "boot");
  document.querySelectorAll(".netdot").forEach((d) => (d.hidden = false));
  if (!cloud.pinging) {   // Statuspunkt regelmäßig prüfen (nur einmal einrichten)
    cloud.pinging = true;
    setInterval(() => { if (document.visibilityState === "visible" && $("#auth")?.hidden !== false) ping(); }, 60e3);
    addEventListener("online", ping); addEventListener("offline", ping);
  }
  if (!cloud.token) return showLogin();
  ping();
  allPages().forEach((p) => { if (!cloud.outbox.put[p.id]) cloud.sent.set(p.id, p.items); });
  cloud.stateJson = cloud.outbox.state ? null : JSON.stringify(cloudSnapshot());
  cloud.ready = true;
  cloudStatus();
  flush().then(pull).then(checkAdmin);
}
// Admin-Rechte abfragen und auf wartende Registrierungen hinweisen
async function checkAdmin() {
  try {
    const me = await api("GET", "/api/me");
    cloud.admin = me.admin;
    store_.set("admin", me.admin);
    if (!me.admin) return;
    const n = (await api("GET", "/api/admin/users")).users.filter((u) => u.status === "pending").length;
    if (n) toast(`${n} ${n === 1 ? "Registrierung wartet" : "Registrierungen warten"} auf Freigabe: Einstellungen › Benutzer`);
  } catch {}
}
// Wird nach jedem Speichern im Browser aufgerufen: Änderungen für den Server vormerken
function cloudChanged() {
  if (!cloud.ready) return;
  const ids = new Set();
  allPages().forEach((p) => {
    ids.add(p.id);
    if (cloud.sent.get(p.id) !== p.items) { cloud.outbox.put[p.id] = 1; delete cloud.outbox.del[p.id]; }
  });
  cloud.known.forEach((id) => { if (!ids.has(id)) { cloud.outbox.del[id] = 1; cloud.deleted.add(id); delete cloud.outbox.put[id]; } });
  const json = JSON.stringify(cloudSnapshot());
  if (json !== cloud.stateJson) cloud.outbox.state = true;
  persistCloud();
  cloudStatus();
  clearTimeout(cloud.timer);
  cloud.timer = setTimeout(flush, 1200);
}
async function flush() {
  if (!cloud.ready || !cloud.token || cloud.busy || !pendingCount()) return cloudStatus();
  cloud.busy = true;
  cloudStatus();
  try {
    for (const id of Object.keys(cloud.outbox.del)) {
      await api("DELETE", "/api/notebooks/" + id);
      delete cloud.outbox.del[id];
      cloud.known.delete(id);
      persistCloud();
    }
    for (const id of Object.keys(cloud.outbox.put)) {
      const p = allPages().find((x) => x.id === id);
      if (!p) { delete cloud.outbox.put[id]; continue; }
      const items = p.items;
      await api("PUT", "/api/notebooks/" + id, { items });
      cloud.sent.set(id, items);
      cloud.known.add(id);
      if (p.items === items) delete cloud.outbox.put[id];   // währenddessen geändert: bleibt vorgemerkt
      persistCloud();
    }
    for (let tries = 0; cloud.outbox.state && tries < 3; tries++) {
      const data = cloudSnapshot(), json = JSON.stringify(data);
      cloud.outbox.state = false;
      try {
        cloud.stateUpdated = (await api("PUT", "/api/state", { data, base: cloud.stateUpdated })).updated;
        cloud.stateJson = json;
        setBase(data);
        cloud.deleted.clear();
      } catch (e) {
        cloud.outbox.state = true;
        if (e.status !== 409) throw e;
        await mergeRemote();   // anderes Gerät war schneller: zusammenführen, dann erneut senden
      }
      persistCloud();
    }
    cloud.error = "";
    cloud.retry = 0;
  } catch (e) {
    cloud.error = e.offline ? "" : e.message;
    cloud.retry = Math.min(120, (cloud.retry || 5) * 2);   // später erneut versuchen
    clearTimeout(cloud.timer);
    if (cloud.token) cloud.timer = setTimeout(flush, cloud.retry * 1000);
  } finally {
    cloud.busy = false;
    cloudStatus();
  }
  if (pendingCount() && !cloud.error && !cloud.timer) cloud.timer = setTimeout(flush, 1200);
}

// ---------- Änderungen von anderen Geräten holen ----------
const quiet = () => active === null && !editor && !$("#pick").open && !richSel && !document.querySelector(".context");
async function pull() {
  if (!cloud.ready || !cloud.token || cloud.pulling || cloud.busy) return;
  if (pendingCount()) { await flush(); if (pendingCount()) return; }   // eigene Änderungen gehen vor
  if (!quiet()) return setTimeout(pull, 5000);
  cloud.pulling = true;
  try {
    const [st, nb] = await Promise.all([api("GET", "/api/state"), api("GET", "/api/notebooks?since=" + cloud.lastSync)]);
    if (pendingCount() || !quiet()) return;   // inzwischen etwas geändert: beim nächsten Mal
    const fetched = new Map();
    let changed = false;
    nb.notebooks.forEach((n) => {
      if (n.deleted) { cloud.known.delete(n.id); return; }
      cloud.known.add(n.id);
      fetched.set(n.id, n.items);
      const p = allPages().find((x) => x.id === n.id);
      if (p && p.items !== n.items) { p.items = n.items; changed = true; }
      cloud.sent.set(n.id, n.items);
    });
    if (st.data && st.updated !== cloud.stateUpdated) {
      await applyRemote(st.data, fetched);
      cloud.stateUpdated = st.updated;
      setBase(st.data);
      changed = true;
    }
    cloud.lastSync = nb.time;
    if (changed) {
      cloud.stateJson = JSON.stringify(cloudSnapshot());
      persistCloud();
      await write();
      reloadView();
    }
    persistCloud();
    cloud.error = "";
  } catch (e) { cloud.error = e.offline ? "" : e.message; }
  finally { cloud.pulling = false; cloudStatus(); }
}
// Zusammenführen, wenn beide Geräte die Übersicht geändert haben: Die eigene Fassung bleibt die Grundlage,
// Fächer, Ordner und Notizbücher, die nur auf dem Server stehen, kommen dazu (außer hier gelöscht).
async function mergeRemote() {
  const remote = await api("GET", "/api/state");
  if (!remote.data) { cloud.stateUpdated = remote.updated; return; }
  const where = {};   // Notizbuch-id -> Fach, Ordner, Notizbuch auf dem Server
  remote.data.books.forEach((rb) => rb.list.forEach((rs) => rs.list.forEach((rp) => (where[rp.id] = { rb, rs, rp }))));
  // 1. Auf dem anderen Gerät umbenannt, hier unverändert: neuen Namen übernehmen
  books.forEach((lb) => lb.list.forEach((ls) => ls.list.forEach((lp) => {
    const r = where[lp.id], b = cloud.base[lp.id];
    if (!r || !b) return;
    if (lb.name === b[0] && r.rb.name !== b[0]) { lb.name = r.rb.name; lb.color = r.rb.color; }
    if (ls.name === b[1] && r.rs.name !== b[1]) { ls.name = r.rs.name; ls.color = r.rs.color; ls.date = r.rs.date; }
    if (lp.name === b[2] && r.rp.name !== b[2]) lp.name = r.rp.name;
  })));
  // 2. Nur auf dem Server vorhandene Fächer, Ordner und Notizbücher ergänzen (außer hier gelöscht)
  const have = new Set(allPages().map((p) => p.id)), added = [];
  const keep = (p) => !have.has(p.id) && !cloud.deleted.has(p.id);
  const stub = (p) => { added.push(p.id); return { ...p, items: [], undo: [], redo: [] }; };
  const idsOf = (x) => new Set(x.list.flatMap((s) => s.list ? s.list.map((p) => p.id) : [s.id]));
  remote.data.books.forEach((rb) => {
    const rIds = idsOf(rb);
    const lb = books.find((b) => b.list.some((s) => s.list.some((p) => rIds.has(p.id)))) || books.find((b) => b.name === rb.name);
    if (!lb) {
      const list = rb.list.map((s) => ({ ...s, list: s.list.filter(keep).map(stub) })).filter((s) => s.list.length || !s.list.length && !rb.list.some((x) => x.list.some((p) => cloud.deleted.has(p.id))));
      if (list.length || !rb.list.length) books.push({ ...rb, list });
      return;
    }
    rb.list.forEach((rs) => {
      const sIds = new Set(rs.list.map((p) => p.id));
      const ls = lb.list.find((s) => s.list.some((p) => sIds.has(p.id))) || lb.list.find((s) => s.name === rs.name);
      const pages = rs.list.filter(keep).map(stub);
      if (!ls) { if (pages.length || !rs.list.length) lb.list.push({ ...rs, list: pages }); }
      else ls.list.push(...pages);
    });
  });
  ["events", "grades", "subjects"].forEach((key) => {
    const ids = new Set((agenda[key] || []).map((x) => x.id));
    agenda[key] = [...(agenda[key] || []), ...((remote.data.agenda || {})[key] || []).filter((x) => !ids.has(x.id))];
  });
  if (added.length) {   // Inhalte der dazugekommenen Notizbücher laden
    const all = await api("GET", "/api/notebooks?since=0"), byId = new Map(all.notebooks.filter((n) => !n.deleted).map((n) => [n.id, n.items]));
    allPages().forEach((p) => { if (added.includes(p.id)) { p.items = byId.get(p.id) || []; cloud.sent.set(p.id, p.items); cloud.known.add(p.id); } });
  }
  cloud.stateUpdated = remote.updated;
  await write();
  reloadView();
}
// Übersicht vom Server übernehmen; Inhalte kommen aus dem Abgleich oder der vorhandenen Kopie
async function applyRemote(data, fetched) {
  const local = new Map(allPages().map((p) => [p.id, p.items]));
  const ids = data.books.flatMap((b) => b.list.flatMap((s) => s.list.map((p) => p.id)));
  if (ids.some((id) => !fetched.has(id) && !local.has(id))) {   // fehlende Inhalte vollständig nachladen
    (await api("GET", "/api/notebooks?since=0")).notebooks.forEach((n) => !n.deleted && fetched.set(n.id, n.items));
  }
  const keep = Object.fromEntries(DEVICE_SETTINGS.map((key) => [key, settings[key]]));
  applyData(data, (id) => fetched.get(id) ?? local.get(id) ?? []);
  Object.assign(settings, keep);
  allPages().forEach((p) => cloud.sent.set(p.id, p.items));
  applySettings();
}
// Ansicht nach dem Abgleich neu aufbauen, ohne den Benutzer aus seiner Seite zu werfen
function reloadView() {
  if (!$("#write").hidden && page) {
    const id = page.id;
    for (const b of books) for (const s of b.list) for (const p of s.list) if (p.id === id) { book = b; section = s; page = p; return refresh(); }
    return showHome();
  }
  if (!$("#settings").hidden) return;
  if (!$("#home").hidden) {
    if (foldersBook && !$("#homeBack").hidden) { const b = books.find((x) => x.name === foldersBook.name); return b ? showFolders(b) : showHome(); }
    showHome();
  }
}
function cloudStatus() {
  if (!cloudOn()) return;
  const n = pendingCount(), box = $("#state");
  let text;
  if (!cloud.token) text = "Nicht angemeldet";
  else if (cloud.busy) text = "Wird gespeichert …";
  else if (n && !navigator.onLine) text = `Offline · ${n} ${n === 1 ? "Änderung wartet" : "Änderungen warten"}`;
  else if (n && cloud.error) text = `Nicht gesendet (${n})`;
  else if (n) text = "Wird gespeichert …";
  else text = "In der Cloud gespeichert";
  box.textContent = text;
  box.title = cloud.error || (cloud.lastSync ? "Zuletzt abgeglichen: " + new Date(cloud.lastSync).toLocaleString("de-DE") : "");
  box.classList.toggle("warn", !!(n && (cloud.error || !navigator.onLine)));
}
addEventListener("online", () => { cloud.retry = 0; flush().then(pull); });
addEventListener("offline", cloudStatus);
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") flush().then(pull); });
setInterval(() => { if (document.visibilityState === "visible") pull(); }, 60e3);

// ---------- Anmeldung ----------
function sessionLost() {
  cloud.token = null;   // Warteschlange bleibt und wird nach dem neuen Login gesendet
  store_.del("token");
  showLogin("Deine Anmeldung ist abgelaufen. Bitte melde dich neu an. Nicht gesendete Änderungen bleiben erhalten.");
}
// Anmeldeseite: Katze im Hintergrund, Karte mit Anmelden / Registrieren, 2FA ist Pflicht
const authUI = { view: "", timer: null };
function showLogin(notice = "") {
  let box = $("#auth");
  if (!box) {
    box = el("div", "");
    box.id = "auth";
    box.innerHTML = `<canvas class="a-scene"></canvas><div class="a-ui"><div class="lcard"><div class="lhead"><img alt=""><div><b>Snookpad</b><span class="lsub"><i></i><span class="a-season">Frühling</span></span></div><span class="ldot" title="Verbindung wird geprüft …"></span></div><div class="lview"></div></div></div><div class="a-over"><b>Autsch!</b><br><small>Leertaste oder tippen: neue Runde</small></div><div class="a-hud" hidden><span class="a-score"></span><span class="a-hi"></span></div>`;
    box.querySelector(".lhead img").src = document.querySelector(".brand .logo img")?.src || "bilder/logo.jpg";
    document.body.append(box);
  }
  box.hidden = false;
  document.documentElement.classList.add("locked");
  document.documentElement.classList.remove("boot");
  LoginScene.start(box);
  clearInterval(authUI.timer);
  authUI.timer = setInterval(ping, 15e3);
  loginView(notice);
  ping();
}
// Grüner Punkt: Server und Datenbank erreichbar; rot: nicht erreichbar (Antwortzeit beim Drüberfahren)
async function ping() {
  const t0 = performance.now();
  let ok = false;
  try { const r = await fetch(SERVER_URL + "/api/health", { cache: "no-store" }); ok = r.ok && (await r.json()).db !== false; } catch {}
  const ms = Math.round(performance.now() - t0);
  document.querySelectorAll(".ldot, .netdot").forEach((dot) => {
    dot.classList.toggle("off", !ok);
    dot.title = ok ? `Server und Datenbank verbunden · ${ms} ms` : "Keine Verbindung zu Server oder Datenbank";
  });
  if (!$("#auth")?.hidden) {
    if (!ok && ["login", "register"].includes(authUI.view)) offlineView();
    else if (ok && authUI.view === "offline") loginView();
  }
  return ok;
}
function authCard(name, ...children) {
  authUI.view = name;
  const view = $("#auth .lview"), form = el("form", "");
  form.append(...children);
  view.replaceChildren(form);
  return form;
}
const authInput = (placeholder, type, attrs = {}) => { const i = el("input", ""); Object.assign(i, { placeholder, type, required: true, ...attrs }); return i; };
const authMsg = (text = "") => { const m = el("p", text); m.className = "lmsg" + (text ? " info" : ""); return m; };
const authButton = (text) => { const b = el("button", text); b.className = "lgo"; return b; };
function authTabs(active) {
  const tabs = el("div", "");
  tabs.className = "ltabs";
  [["Anmelden", "login"], ["Registrieren", "register"]].forEach(([text, key]) => {
    const b = el("button", text, () => { if (key !== active) (key === "login" ? loginView : registerView)(); });
    b.type = "button";
    if (key === active) b.className = "on";
    tabs.append(b);
  });
  return tabs;
}
function authFail(form, msg, e) {
  msg.textContent = e.offline ? "Server nicht erreichbar." : e.message;
  msg.className = "lmsg";
  form.closest(".lcard").classList.remove("shake");
  void form.offsetWidth;
  form.closest(".lcard").classList.add("shake");
}
const authBusy = (form, on) => { form.querySelectorAll("button, input").forEach((x) => (x.disabled = on)); form.querySelector(".lgo")?.classList.toggle("busy", on); };
function loginView(notice = "") {
  const mail = authInput("E-Mail", "email", { autocomplete: "username", value: cloud.email || "" });
  const pw = authInput("Passwort", "password", { autocomplete: "current-password" });
  const msg = authMsg(notice);
  const form = authCard("login", authTabs("login"), mail, pw, msg, authButton("Anmelden"));
  form.onsubmit = async (e) => {
    e.preventDefault();
    authBusy(form, true);
    try {
      const r = await api("POST", "/api/login", { email: mail.value, password: pw.value });
      codeView(r, mail.value.trim().toLowerCase());
    } catch (err) { authBusy(form, false); authFail(form, msg, err); }
  };
  (cloud.email ? pw : mail).focus();
}
function registerView() {
  const mail = authInput("E-Mail", "email", { autocomplete: "username" });
  const pw = authInput("Passwort (mind. 10 Zeichen)", "password", { autocomplete: "new-password", minLength: 10 });
  const pw2 = authInput("Passwort wiederholen", "password", { autocomplete: "new-password", minLength: 10 });
  const msg = authMsg();
  const form = authCard("register", authTabs("register"), mail, pw, pw2, msg, authButton("Weiter"));
  form.onsubmit = async (e) => {
    e.preventDefault();
    if (pw.value !== pw2.value) return authFail(form, msg, new Error("Die Passwörter stimmen nicht überein."));
    authBusy(form, true);
    try {
      const r = await api("POST", "/api/register", { email: mail.value, password: pw.value });
      cloud.email = mail.value.trim().toLowerCase();
      codeView({ ...r, step: "setup" }, cloud.email, true);   // 2FA ist Pflicht und wird sofort eingerichtet
    } catch (err) { authBusy(form, false); authFail(form, msg, err); }
  };
  mail.focus();
}
// Code aus der Authenticator-App; beim ersten Mal mit QR-Code zum Einrichten
function codeView(r, email, registering = false) {
  const parts = [el("h2", r.step === "setup" ? "2FA einrichten" : "Code aus der Authenticator-App")];
  if (r.step === "setup") {
    const qr = QR.canvas(r.uri, 150);
    qr.className = "lqr";
    const hint = el("p", "Mit der Authenticator-App scannen · ");
    hint.className = "lhint";
    const link = el("a", "Auf diesem Gerät öffnen");
    link.href = r.uri;
    const key = el("button", "Schlüssel anzeigen", () => { key.replaceWith(el("code", r.secret.match(/.{1,4}/g).join(" "))); });
    key.type = "button";
    key.className = "llink";
    hint.append(link, " · ", key);
    parts.push(qr, hint);
  }
  const boxes = el("div", "");
  boxes.className = "lcode";
  const inputs = Array.from({ length: 6 }, () => authInput("", "text", { inputMode: "numeric", maxLength: 1, autocomplete: "one-time-code", ariaLabel: "Ziffer" }));
  boxes.append(...inputs);
  const msg = authMsg();
  const back = el("button", "Zurück", () => (registering ? registerView : loginView)());
  back.type = "button";
  back.className = "llink";
  const form = authCard(r.step === "setup" ? "setup" : "code", ...parts, boxes, msg, back);
  let sending = false;
  const submit = async () => {
    const code = inputs.map((i) => i.value).join("");
    if (code.length < 6 || sending) return;
    sending = true;
    authBusy(form, true);
    try {
      const done = await api("POST", "/api/code", { ticket: r.ticket, code });
      if (done.pending) return waitView();
      cloud.admin = !!done.admin;
      store_.set("admin", cloud.admin);
      await LoginScene.leave();
      await loggedIn(done.token, email);
    } catch (err) {
      authBusy(form, false);
      authFail(form, msg, err);
      inputs.forEach((i) => (i.value = ""));
      inputs[0].focus();
    } finally { sending = false; }
  };
  inputs.forEach((input, n) => {
    input.oninput = () => {
      const digits = input.value.replace(/\D/g, "");
      if (digits.length > 1) { digits.slice(0, 6).split("").forEach((d, i) => (inputs[i].value = d)); inputs[Math.min(5, digits.length - 1)].focus(); }   // eingefügter oder automatisch ausgefüllter Code
      else { input.value = digits; if (digits && inputs[n + 1]) inputs[n + 1].focus(); }
      submit();
    };
    input.onkeydown = (e) => { if (e.key === "Backspace" && !input.value && inputs[n - 1]) inputs[n - 1].focus(); };
    input.maxLength = n === 0 ? 6 : 1;   // ins erste Feld darf der ganze Code eingefügt werden
  });
  form.onsubmit = (e) => { e.preventDefault(); submit(); };
  inputs[0].focus();
}
function waitView() {
  const ok = authButton("Zur Anmeldung");
  ok.type = "button";
  ok.onclick = () => loginView();
  const info = el("p", "2FA ist eingerichtet. Sobald der Admin dein Konto freigibt, kannst du dich anmelden.");
  info.className = "lhint";
  authCard("wait", el("h2", "Wartet auf Freigabe"), info, ok);
}
function offlineView() {
  const again = authButton("Nochmal versuchen");
  again.type = "button";
  again.onclick = () => ping();
  const info = el("p", "Der Snookpad-Server ist gerade nicht erreichbar. Snookpad versucht es weiter.");
  info.className = "lhint";
  authCard("offline", el("h2", "Keine Verbindung"), info, again);
}
function hideLogin() {
  $("#auth")?.setAttribute("hidden", "");
  document.documentElement.classList.remove("locked", "boot");
  LoginScene.stop();
  clearInterval(authUI.timer);
}
// Nach erfolgreicher Anmeldung: Kopie im Browser mit dem Konto zusammenbringen
async function loggedIn(token, email) {
  cloud.token = token;
  store_.set("token", token);
  const previous = cloud.email;
  if (previous && previous !== email) await wipeLocal();   // Kopie eines anderen Benutzers verwerfen
  const remote = await api("GET", "/api/state");
  const hasLocal = books.length > 0 || agenda.events.length > 0 || agenda.grades.length > 0;
  cloud.email = email;
  store_.set("email", email);
  hideLogin();
  if (previous === email) {   // nur neu angemeldet: Warteschlange einfach weiter senden
    if (!cloud.ready) cloudStart(); else { cloudStatus(); flush().then(pull).then(checkAdmin); }
    return;
  }
  const localData = { books, agenda: structuredClone(agenda) };
  if (remote.data) {
    const all = await api("GET", "/api/notebooks?since=0"), fetched = new Map();
    all.notebooks.forEach((n) => { if (!n.deleted) { fetched.set(n.id, n.items); cloud.known.add(n.id); } });
    let merge = false;
    if (hasLocal) merge = await new Promise((done) => {
      ask("In diesem Browser gibt es Notizen, die noch nicht in deinem Konto sind. Sollen sie zum Konto hinzugefügt werden?", [["Hinzufügen", () => done(true)], ["Nicht übernehmen", () => done(false)]]);
      $("#pick").addEventListener("close", () => setTimeout(() => done(false)), { once: true });   // Abbrechen: nicht übernehmen
    });
    applyData(remote.data, (id) => fetched.get(id) ?? []);
    cloud.stateUpdated = remote.updated;
    setBase(remote.data);
    cloud.lastSync = all.time;
    allPages().forEach((p) => cloud.sent.set(p.id, p.items));
    cloud.stateJson = JSON.stringify(cloudSnapshot());
    if (merge) mergeLocal(localData);
    applySettings();
  }
  // Konto noch leer: die Notizen dieses Browsers werden hochgeladen
  cloud.outbox = { state: true, put: {}, del: {} };
  cloud.ready = true;
  persistCloud();
  await write();
  cloudChanged();
  showHome();
  flush().then(checkAdmin);
}
function mergeLocal({ books: localBooks, agenda: localAgenda }) {
  const ids = new Set(allPages().map((p) => p.id));
  localBooks.forEach((b) => { if (!b.list.some((s) => s.list.some((p) => ids.has(p.id)))) books.push(b); });
  ["events", "grades", "subjects"].forEach((key) => {
    const have = new Set((agenda[key] || []).map((x) => x.id));
    agenda[key] = [...(agenda[key] || []), ...(localAgenda[key] || []).filter((x) => !have.has(x.id))];
  });
}
async function wipeLocal() {
  try { await request(db.transaction("data", "readwrite").objectStore("data").clear()); } catch {}
  ["outbox", "known", "deleted", "base", "lastSync", "stateUpdated", "email", "admin"].forEach(store_.del);
  cloud.admin = false;
  cloud.base = {};
  cloud.deleted = new Set();
  cloud.outbox = { state: false, put: {}, del: {} };
  cloud.known = new Set();
  cloud.lastSync = cloud.stateUpdated = 0;
  cloud.sent.clear();
  books = []; book = section = page = null;
  agenda = { events: [], grades: [], subjects: [] };
  trash = []; recent = [];
  storedIds = new Set();
}
async function logout(everywhere = false) {
  const n = pendingCount();
  const go = async () => {
    try { await api("POST", everywhere ? "/api/logout-all" : "/api/logout"); } catch {}
    cloud.ready = false;
    await wipeLocal();
    store_.del("token");
    location.reload();
  };
  if (n) ask(`${n} ${n === 1 ? "Änderung ist" : "Änderungen sind"} noch nicht auf dem Server. Beim Abmelden gehen sie verloren. Trotzdem abmelden?`, [["Abmelden", go]]);
  else go();
}

// ---------- Einstellungen: Konto ----------
function accountPane(add) {
  const n = pendingCount(), status = el("small", "");
  status.textContent = n ? `${n} ${n === 1 ? "Änderung wartet" : "Änderungen warten"} auf das Senden` : "Alles ist auf dem Server";
  const syncNow = el("button", "Jetzt abgleichen", async () => { await flush(); await pull(); renderSettings("Konto"); });
  const last = cloud.lastSync ? new Date(cloud.lastSync).toLocaleString("de-DE") : "noch nie";
  const out = el("button", "Abmelden", () => logout(false));
  const outAll = el("button", "Auf allen Geräten abmelden", () => ask("Auf allen Geräten abmelden, auch auf diesem?", [["Abmelden", () => logout(true)]]));
  outAll.className = "danger";
  // Passwort ändern
  const pwBox = el("form", ""), oldPw = el("input", ""), newPw = el("input", ""), pwMsg = el("small", "");
  pwBox.className = "pwform";
  Object.assign(oldPw, { type: "password", placeholder: "Bisheriges Passwort", autocomplete: "current-password", required: true });
  Object.assign(newPw, { type: "password", placeholder: "Neues Passwort (mind. 10 Zeichen)", autocomplete: "new-password", required: true, minLength: 10 });
  const pwBtn = el("button", "Ändern");
  pwBtn.type = "submit";
  pwBox.append(oldPw, newPw, pwBtn, pwMsg);
  pwBox.onsubmit = async (e) => {
    e.preventDefault();
    try { await api("POST", "/api/password", { old: oldPw.value, new: newPw.value }); pwMsg.textContent = "Passwort geändert. Andere Geräte wurden abgemeldet."; oldPw.value = newPw.value = ""; }
    catch (err) { pwMsg.textContent = err.message; }
  };
  // Angemeldete Geräte: jedes einzeln abmelden
  const devices = el("div", "");
  devices.className = "devlist";
  devices.append(el("small", "Lädt …"));
  const loadDevices = async () => {
    let list;
    try { list = (await api("GET", "/api/sessions")).sessions; } catch (e) { devices.replaceChildren(el("small", e.offline ? "Server nicht erreichbar." : e.message)); return; }
    devices.replaceChildren(...list.map((d) => {
      const row = el("div", ""), text = el("div", "");
      row.className = "dev";
      const name = el("b", d.name);
      if (d.current) { const me = el("span", "dieses Gerät"); me.className = "upill me"; name.append(me); }
      text.append(name, el("small", `zuletzt aktiv ${new Date(d.used).toLocaleString("de-DE", { dateStyle: "short", timeStyle: "short" })} · angemeldet seit ${new Date(d.created).toLocaleDateString("de-DE")}${d.ip ? " · " + d.ip : ""}`));
      const btn = d.current ? el("button", "Abmelden", () => logout(false))
        : el("button", "Abmelden", () => ask(`${d.name} abmelden? Dort muss man sich danach neu anmelden.`, [["Abmelden", async () => { try { await api("DELETE", "/api/sessions/" + d.id); loadDevices(); } catch (e) { toast(e.message); } }]]));
      row.append(text, btn);
      return row;
    }));
  };
  loadDevices();
  add(setRow("Angemeldet als", cloud.email || "", el("span", "")),
    setRow("Angemeldete Geräte", "Alle Geräte, auf denen dein Konto gerade angemeldet ist", el("span", "")), devices,
    setRow("Abgleich", `${status.textContent} · zuletzt: ${last}`, syncNow),
    setRow("Passwort ändern", "Meldet alle anderen Geräte ab", pwBox),
    setRow("Abmelden", "Entfernt die Kopie der Notizen aus diesem Browser", out),
    setRow("Überall abmelden", "Zum Beispiel, wenn ein Gerät verloren gegangen ist", outAll),
    setRow("Server", SERVER_URL, el("span", "")));
}

// ---------- Einstellungen: Server (nur Admin) – Zustand und Anmeldeprotokoll ----------
async function serverPane(pane) {
  const box = el("div", "");
  box.className = "srvpane";
  box.append(el("p", "Lädt …"));
  pane.append(box);
  let st, log;
  try { [st, log] = await Promise.all([api("GET", "/api/admin/status"), api("GET", "/api/admin/log?limit=300")]); }
  catch (e) { box.replaceChildren(el("p", e.offline ? "Server nicht erreichbar." : e.message)); return; }
  const mb = (b) => (b / 1048576).toFixed(b < 1048576 ? 2 : 1) + " MB";
  const since = (t) => { const h = Math.floor((Date.now() - t) / 36e5); return h < 1 ? "unter 1 Stunde" : h < 48 ? `${h} Stunden` : `${Math.floor(h / 24)} Tagen`; };
  const tile = (title, value, sub = "", warn = false) => { const t = el("div", ""); t.className = "stile" + (warn ? " warn" : ""); t.append(el("small", title), el("b", String(value)), el("span", sub)); return t; };
  const backupAge = st.backups.lastTime ? Date.now() - st.backups.lastTime : Infinity;
  const tiles = el("div", "");
  tiles.className = "stiles";
  tiles.append(
    tile("Server", "Version " + st.version, `läuft seit ${since(st.started)} · Node ${st.node}`),
    tile("Datenbank", mb(st.dbBytes), `${st.notebooks} Notizbücher`),
    tile("Letztes Backup", st.backups.lastTime ? new Date(st.backups.lastTime).toLocaleString("de-DE", { dateStyle: "short", timeStyle: "short" }) : "keins", `${st.backups.count} von ${st.backups.keep} aufbewahrt · ${mb(st.backups.bytes)}`, backupAge > 26 * 36e5),
    tile("Benutzer", st.users.total, `${st.users.active} aktiv · ${st.users.pending} wartend · ${st.users.blocked} gesperrt`),
    tile("Ohne 2FA", st.users.no2fa, "aktive Konten, die 2FA noch nicht eingerichtet haben", st.users.no2fa > 0),
    tile("Angemeldete Geräte", st.devices, "über alle Konten"),
    tile("Fehlversuche (24 h)", st.failed24h, "falsches Passwort oder falscher Code", st.failed24h >= 10),
    st.updates ? tile("Automatische Updates", st.updates.on ? "an" : "aus", st.updates.on ? `alle ${st.updates.every} Min. · zuletzt: ${st.updates.lastCheck ? new Date(st.updates.lastCheck).toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit" }) + ", " + st.updates.result : "noch nicht geprüft"}` : "SERVER_SOURCE fehlt", !st.updates.on || /fehlerhaft|nicht erreichbar/.test(st.updates.result)) : "");
  // Anmeldeprotokoll mit Filter
  const filter = { show: "all" };
  const logBox = el("div", ""), bar = el("div", "");
  bar.className = "seg";
  const table = () => {
    const rows = log.log.filter((r) => filter.show === "all" || (filter.show === "fail" ? !r.ok : r.ok));
    const t = el("table", ""), head = el("tr", "");
    t.className = "utable";
    ["Zeit", "E-Mail", "Ergebnis", "Gerät", "IP"].forEach((h) => head.append(el("th", h)));
    const thead = el("thead", ""), tbody = el("tbody", "");
    thead.append(head);
    rows.forEach((r) => {
      const tr = el("tr", ""), res = el("span", r.event);
      res.className = "upill " + (r.ok ? "ok" : "bad");
      [el("span", new Date(r.time).toLocaleString("de-DE", { dateStyle: "short", timeStyle: "medium" })), el("span", r.email || "–"), res, el("span", r.device || "–"), el("span", r.ip || "–")]
        .forEach((c) => { const td = el("td", ""); td.append(c); tr.append(td); });
      tbody.append(tr);
    });
    if (!rows.length) { const tr = el("tr", ""), td = el("td", "Keine Einträge."); td.colSpan = 5; td.className = "uempty"; tr.append(td); tbody.append(tr); }
    t.append(thead, tbody);
    const wrap = el("div", "");
    wrap.className = "uwrap";
    wrap.append(t);
    logBox.replaceChildren(wrap);
    bar.querySelectorAll("button").forEach((b) => b.classList.toggle("active", b.dataset.k === filter.show));
  };
  [["Alle", "all"], ["Fehlgeschlagen", "fail"], ["Erfolgreich", "ok"]].forEach(([name, k]) => { const b = el("button", name, () => { filter.show = k; table(); }); b.dataset.k = k; bar.append(b); });
  const reload = el("button", "Aktualisieren", () => renderSettings("Server"));
  const head = el("div", "");
  head.className = "loghead";
  head.append(el("h3", "Anmeldeprotokoll"), bar, reload);
  box.replaceChildren(tiles, head, el("small", `Die letzten ${log.log.length} Einträge · Einträge werden nach 90 Tagen gelöscht`), logBox);
  table();
}

// ---------- Einstellungen: Benutzer (nur Admin) ----------
// Benutzerverwaltung als Tabelle: Filter, Sortierung per Spaltenkopf, Aktionen je Konto
const usersView = { filter: "all", sort: "status", dir: 1 };
async function usersPane(pane) {
  const box = el("div", "");
  box.className = "ulist";
  box.append(el("p", "Lädt …"));
  pane.append(box);
  let list;
  try { list = (await api("GET", "/api/admin/users")).users; }
  catch (e) { box.replaceChildren(el("p", e.offline ? "Server nicht erreichbar." : e.message)); return; }
  const label = { active: "aktiv", pending: "wartet", blocked: "gesperrt" };
  const run = (email, action) => async () => {
    try {
      const r = await api("POST", "/api/admin/user", { email, action });
      if (r.password) ask(`Neues Passwort für ${email}: ${r.password} – gib es der Person weiter. Alle ihre Geräte wurden abgemeldet.`, []);
      renderSettings("Benutzer");
    } catch (e) { toast(e.message); }
  };
  const confirmRun = (email, action, text) => text ? () => ask(text, [["Ja", run(email, action)]]) : run(email, action);
  const menu = (u) => {
    const c = [];
    c.push(u.status === "blocked" ? ["Entsperren", run(u.email, "unblock")] : ["Sperren", confirmRun(u.email, "block", `${u.email} sperren? Alle Geräte werden sofort abgemeldet.`)]);
    c.push(["Neues Passwort", confirmRun(u.email, "password", `Neues Passwort für ${u.email} erzeugen?`)]);
    if (u.tfa) c.push(["2FA zurücksetzen", confirmRun(u.email, "reset-2fa", `2FA für ${u.email} zurücksetzen? Beim nächsten Login wird sie neu eingerichtet.`)]);
    c.push(u.admin ? ["Admin entfernen", run(u.email, "unadmin")] : ["Zum Admin machen", run(u.email, "admin")]);
    c.push(["Löschen", confirmRun(u.email, "delete", `${u.email} mit allen Notizen endgültig löschen?`)]);
    ask(u.email, c);
  };
  const filters = {
    all: ["Alle", () => true],
    pending: ["Wartend", (u) => u.status === "pending"],
    no2fa: ["Ohne 2FA", (u) => !u.tfa && u.status !== "pending"],
    blocked: ["Gesperrt", (u) => u.status === "blocked"],
    admin: ["Admins", (u) => u.admin],
  };
  const order = { pending: 0, active: 1, blocked: 2 };
  const keyOf = {
    email: (u) => u.email, status: (u) => order[u.status], admin: (u) => (u.admin ? 0 : 1), tfa: (u) => (u.tfa ? 1 : 0),
    created: (u) => u.created || 0, seen: (u) => u.seen || 0, mb: (u) => u.mb,
  };
  const day = (t) => (t ? new Date(t).toLocaleDateString("de-DE") : "–");
  const pill = (text, kind) => { const x = el("span", text); x.className = "upill " + kind; return x; };
  const cell = (...content) => { const td = el("td", ""); td.append(...content); return td; };
  const draw = () => {
    const count = (f) => list.filter(filters[f][1]).length;
    const summary = el("p", `${list.length} ${list.length === 1 ? "Konto" : "Konten"} · ${count("pending")} wartend · ${count("no2fa")} ohne 2FA · ${count("blocked")} gesperrt · ${count("admin")} ${count("admin") === 1 ? "Admin" : "Admins"}`);
    summary.className = "usum";
    const bar = el("div", "");
    bar.className = "seg";
    Object.entries(filters).forEach(([key, [name]]) => {
      const b = el("button", `${name} (${count(key)})`, () => { usersView.filter = key; draw(); });
      if (usersView.filter === key) b.className = "active";
      bar.append(b);
    });
    const cols = [["Mail", "email"], ["Status", "status"], ["Rolle", "admin"], ["2FA", "tfa"], ["Registriert", "created"], ["Aktiv", "seen"], ["Speicher", "mb"], ["", null]];
    const head = el("tr", "");
    cols.forEach(([name, key]) => {
      const th = el("th", name + (key && usersView.sort === key ? (usersView.dir > 0 ? " ▲" : " ▼") : ""));
      if (key) { th.className = "sortable"; th.onclick = () => { usersView.dir = usersView.sort === key ? -usersView.dir : 1; usersView.sort = key; draw(); }; }
      head.append(th);
    });
    const k = keyOf[usersView.sort];
    const shown = list.filter(filters[usersView.filter][1])
      .sort((a, b) => (k(a) < k(b) ? -1 : k(a) > k(b) ? 1 : a.email.localeCompare(b.email)) * (k(a) === k(b) ? 1 : usersView.dir));
    const rows = shown.map((u) => {
      const tr = el("tr", "");
      const ctl = el("div", "");
      ctl.className = "uact";
      if (u.status === "pending") {
        const ok = el("button", "Freigeben", run(u.email, "approve"));
        ok.className = "primary";
        const no = el("button", "Ablehnen", confirmRun(u.email, "delete", `Registrierung von ${u.email} ablehnen und löschen?`));
        no.className = "danger";
        ctl.append(ok, no);
      } else if (!u.me) ctl.append(el("button", "Aktionen", () => menu(u)));
      const mail = cell(el("b", u.email));
      if (u.me) mail.append(pill("du", "me"));
      tr.append(mail,
        cell(pill(label[u.status], u.status)),
        cell(el("span", u.admin ? "Admin" : "Benutzer")),
        cell(u.tfa ? pill("✓ eingerichtet", "ok") : u.status === "pending" ? el("span", "–") : pill("✗ fehlt", "bad")),
        cell(el("span", day(u.created))),
        cell(el("span", u.seen ? day(u.seen) : "noch nie")),
        cell(el("span", u.mb + " MB")),
        cell(ctl));
      return tr;
    });
    const table = el("table", "");
    table.className = "utable";
    const thead = el("thead", ""), tbody = el("tbody", "");
    thead.append(head);
    tbody.append(...rows);
    if (!rows.length) { const tr = el("tr", ""), td = el("td", "Keine Konten in dieser Auswahl."); td.colSpan = cols.length; td.className = "uempty"; tr.append(td); tbody.append(tr); }
    table.append(thead, tbody);
    const wrap = el("div", "");
    wrap.className = "uwrap";
    wrap.append(table);
    box.replaceChildren(summary, bar, wrap);
  };
  draw();
}

// ---------- Ruhemodus: Bildschirmschoner nach einigen Minuten ohne Eingabe ----------
// Die Katze schläft auf einem Kissen, darüber die Uhrzeit. Alles wandert sehr langsam, damit sich nichts einbrennt.
// Einstellung: Einstellungen › Darstellung › Ruhemodus (Aus oder nach 2–30 Minuten). Jede Taste oder Berührung beendet ihn.
const Rest = (() => {
  let lastInput = Date.now(), box = null, raf = 0;
  const poke = () => { lastInput = Date.now(); };
  ["pointerdown", "pointermove", "keydown", "wheel", "touchstart"].forEach((t) => addEventListener(t, poke, { passive: true, capture: true }));

  const FUR = "#a08868", STRIPE = "#3d342a", CREAM = "#ece3d2";
  function sleepingCat(g, x, y, t) {
    const breath = Math.sin(t / 900) * 0.6;
    g.fillStyle = "rgba(0,0,0,.18)"; g.fillRect(x - 20, y + 7, 40, 2);                   // Schatten
    g.fillStyle = "#c96f6f"; g.beginPath(); g.ellipse(x, y + 4, 22, 5, 0, 0, 7); g.fill();  // Kissen
    g.fillStyle = "#b25a5a"; g.fillRect(x - 21, y + 5, 42, 2);
    g.fillStyle = FUR; g.beginPath(); g.ellipse(x, y - 4, 15, 8 + breath, 0, 0, 7); g.fill();   // Körper, atmet
    g.fillStyle = STRIPE; for (const dx of [-8, -3, 2, 7]) g.fillRect(x + dx, y - 11 - Math.round(breath), 2, 3);
    g.strokeStyle = FUR; g.lineWidth = 3; g.lineCap = "round";                                // Schwanz um den Körper
    g.beginPath(); g.moveTo(x - 13, y - 1); g.quadraticCurveTo(x - 6, y + 5, x + 8, y + 2); g.stroke();
    g.fillStyle = STRIPE; g.fillRect(x - 6, y + 1, 2, 2); g.fillRect(x + 2, y + 2, 2, 2);
    g.fillStyle = FUR; g.beginPath(); g.ellipse(x + 11, y - 5, 7, 6, 0, 0, 7); g.fill();           // Kopf, liegt
    g.beginPath(); g.moveTo(x + 7, y - 9); g.lineTo(x + 7, y - 14); g.lineTo(x + 11, y - 10); g.fill();
    g.beginPath(); g.moveTo(x + 13, y - 10); g.lineTo(x + 17, y - 13); g.lineTo(x + 17, y - 7); g.fill();
    g.fillStyle = CREAM; g.beginPath(); g.ellipse(x + 13, y - 2, 4, 2.5, 0, 0, 7); g.fill();
    g.fillStyle = STRIPE; g.fillRect(x + 9, y - 6, 3, 1); g.fillRect(x + 14, y - 6, 3, 1);    // geschlossene Augen
    g.fillRect(x + 9, y - 10, 1, 2); g.fillRect(x + 11, y - 10, 1, 2);
    g.fillStyle = "#c48a78"; g.fillRect(x + 13, y - 3, 2, 1);
    // kleine „z“, die langsam aufsteigen
    g.fillStyle = "rgba(255,255,255,.85)"; g.font = "bold 7px monospace";
    for (let i = 0; i < 3; i++) {
      const p = ((t / 2600 + i / 3) % 1);
      g.globalAlpha = Math.sin(p * Math.PI);
      g.fillText("z", x + 18 + p * 8 + i * 2, y - 14 - p * 18);
    }
    g.globalAlpha = 1;
  }
  function start() {
    if (box) return;
    write();   // vorher speichern
    box = el("div", "");
    box.id = "rest";
    const cv = el("canvas", ""), clock = el("div", "");
    clock.className = "restclock";
    box.append(cv, clock);
    document.body.append(box);
    const g = cv.getContext("2d"), P = 4;
    const stop = (e) => { e.preventDefault(); e.stopPropagation(); end(); };
    box.addEventListener("pointerdown", stop);
    let first = null;
    box.addEventListener("pointermove", (e) => { first ||= [e.clientX, e.clientY]; if (Math.hypot(e.clientX - first[0], e.clientY - first[1]) > 12) end(); });
    addEventListener("keydown", keyStop, true);
    const t0 = performance.now();
    const frame = (now) => {
      if (!box) return;
      const W = Math.ceil(innerWidth / P), H = Math.ceil(innerHeight / P), t = now - t0;
      if (cv.width !== W) { cv.width = W; cv.height = H; }
      g.imageSmoothingEnabled = false;
      // ruhiger Himmel, Farbe wandert langsam durch die Jahreszeiten-Töne
      const hue = 215 + Math.sin(t / 40000) * 25;
      const sky = g.createLinearGradient(0, 0, 0, H);
      sky.addColorStop(0, `hsl(${hue}, 28%, 30%)`); sky.addColorStop(1, `hsl(${hue + 20}, 30%, 42%)`);
      g.fillStyle = sky; g.fillRect(0, 0, W, H);
      g.fillStyle = "rgba(255,255,255,.55)";
      for (let i = 0; i < 40; i++) {   // Sterne, funkeln leise
        const sx = (i * 97) % W, sy = (i * 53) % Math.floor(H * 0.6), a = 0.3 + 0.3 * Math.sin(t / 1500 + i);
        g.globalAlpha = a; g.fillRect(sx, sy, 1, 1);
      }
      g.globalAlpha = 1;
      // Gruppe wandert langsam (gegen Einbrennen)
      const cx = W / 2 + Math.sin(t / 23000) * W * 0.25, cy = H * 0.62 + Math.sin(t / 31000) * H * 0.12;
      sleepingCat(g, Math.round(cx), Math.round(cy), t);
      clock.textContent = new Date().toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit" });
      clock.style.left = cx * P + "px";
      clock.style.top = (cy - 40) * P + "px";
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
  }
  function keyStop(e) { e.preventDefault(); e.stopPropagation(); end(); }
  function end() {
    if (!box) return;
    cancelAnimationFrame(raf);
    removeEventListener("keydown", keyStop, true);
    box.remove();
    box = null;
    poke();
  }
  setInterval(() => {
    const minutes = Number(settings.idle) || 0;
    if (!minutes || box || document.visibilityState !== "visible") return;
    if ($("#auth") && !$("#auth").hidden) return;   // auf der Anmeldeseite läuft schon die Katze
    if (active !== null || editor || cellEdit) return;   // nicht mitten im Schreiben
    if (Date.now() - lastInput >= minutes * 60e3) start();
  }, 5e3);
  return { start, end };
})();

// ---------- Werkzeugleiste und Tasten ----------
function moveEraserCursor(e) {
  const c = $("#eraserCursor");
  c.hidden = tool !== "eraser" || e.pointerType === "touch";
  if (c.hidden) return;
  const d = Number($("#eraserSize").value) * 2;
  c.style.cssText = `width:${d}px;height:${d}px;left:${e.clientX}px;top:${e.clientY}px`;
}
canvas.addEventListener("pointermove", moveEraserCursor);
canvas.addEventListener("pointerenter", moveEraserCursor);
canvas.addEventListener("pointerleave", () => ($("#eraserCursor").hidden = true));
let lastTool = "pen";   // Werkzeug vor Sticker oder Post-it, danach geht es dorthin zurück
function setTool(name) {
  if (name !== "net") { pingSel = null; pingView = null; netPlace = null; if (netMode === "place") netMode = "move"; }
  if (!["sticker", "note"].includes(name) && name !== tool) lastTool = name;
  else if (!["sticker", "note"].includes(tool)) lastTool = tool;
  canvas.style.cursor = name === "eraser" ? "none" : name === "none" ? "grab" : "";
  $("#eraserCursor").hidden = true;
  $("#textbar").hidden = name !== "text";
  closeEditor();
  tool = name;
  closePanel();
  document.querySelectorAll("[data-tool]").forEach((b) => b.classList.toggle("active", b.dataset.tool === name));
}
const actions = {
  undo: () => step("undo", "redo"),
  redo: () => step("redo", "undo"),
  back: () => { closePanel(); showFolders(book); },
  newNote,
  toggle: () => ($("#side").hidden = !$("#side").hidden),
  dark: () => { settings.theme = document.documentElement.classList.contains("dark") ? "light" : "dark"; applySettings(); save(); },
};
// Nochmal auf das aktive Werkzeug klicken: kein Werkzeug mehr, Ziehen verschiebt dann nur das Blatt
document.querySelectorAll("[data-tool]").forEach((b) => (b.onclick = () => setTool(tool === b.dataset.tool ? "none" : b.dataset.tool)));
$("#diagram").onclick = editDiagram;
$("#netInfo").onchange = (e) => { settings.netInfo = e.target.checked; e.target.blur(); save(); render(); };
["medium"].forEach((id) => ($("#" + id).onchange = (e) => e.target.blur()));
$("#exportBtn").onclick = exportDialog;
$("#zoomIn").onclick = () => setZoom(zoom * 1.25);
$("#zoomOut").onclick = () => setZoom(zoom * 0.8);
$("#zoomVal").onclick = () => setZoom(1);
$("#zoomFit").onclick = () => setZoom(phone.matches ? 1 : (sheet.clientWidth - 40) / (W * fitScale(sheet.clientWidth)));
$("#eraserSize").oninput = () => ($("#eraserOut").textContent = $("#eraserSize").value + " px");
$("#paperBtn").onclick = () => {
  closePanel();
  const n = currentSheet(), now = specOf(page, n);
  paperDialog({ title: "Papier dieser Seite", template: now.template || "blank", margin: !!now.margin, scope: true, label: "Übernehmen", done: (r) => {
    if (r.all) {
      remember(page.items);
      page.items = page.items.filter((i) => i.type !== "paper");
      page.template = r.template;
      page.margin = r.margin;
    } else setSheetPaper(n, r.template, r.margin);
    refresh();
  } });
};
$("#arrow").addEventListener("change", () => updateCurve({ arrow: $("#arrow").value }));
$("#size").addEventListener("change", () => { updateCurve({ size: Number($("#size").value) }); updateShape({ size: Number($("#size").value) }); });
$("#lineStyle").addEventListener("change", () => { updateCurve({ dash: !!$("#lineStyle").value }); updateShape({ dash: !!$("#lineStyle").value }); });
$("#shapeFill").addEventListener("change", (e) => { updateShape({ fill: e.target.value }); e.target.blur(); });
// Auto-Form (Formerkennung) in der Stift-Leiste ein- und ausschalten, Taste G
function toggleSnap(on = !settings.shapeSnap) {
  settings.shapeSnap = on;
  $("#snap").checked = on;
  save();
}
$("#snap").onchange = (e) => { toggleSnap(e.target.checked); e.target.blur(); };
$("#shape").addEventListener("change", () => {
  if (curveSel) updateCurve({ shape: $("#shape").value, pts: [curveSel.pts[0], ...controls(curveSel.pts[0], curveSel.pts[3], $("#shape").value), curveSel.pts[3]] });
});
addEventListener("keydown", (e) => {   // Entf löscht die gewählte Linie, Strg + B/I/U formatiert gewählte Wörter
  if (e.target.matches?.("input, textarea, select") || e.target.isContentEditable) return;
  if ((e.key === "Delete" || e.key === "Backspace") && tool === "shape" && shapeSel) deleteShape();
  if (tool === "lasso" && !$("#write").hidden) {   // Auswahl: Entf, Strg + C / X / V / D
    const key = e.key.toLowerCase(), ctrl = e.ctrlKey || e.metaKey;
    if ((e.key === "Delete" || e.key === "Backspace") && selection.length) { e.preventDefault(); deleteSelection(); }
    else if (ctrl && key === "c" && selection.length) { e.preventDefault(); copySelection(); }
    else if (ctrl && key === "x" && selection.length) { e.preventDefault(); copySelection(true); }
    else if (ctrl && key === "v" && selClip) { e.preventDefault(); pasteItems(selClip); }
    else if (ctrl && key === "d" && selection.length) { e.preventDefault(); duplicateSelection(); }
  }
  if ((e.key === "Delete" || e.key === "Backspace") && tool === "line" && curveSel && page.items.includes(curveSel)) {
    remember(page.items);
    page.items = page.items.filter((i) => i !== curveSel);
    curveSel = null;
    render();
  }
  const style = e.ctrlKey && richSel && { b: "bold", i: "italic", u: "underline" }[e.key.toLowerCase()];
  if (style) { e.preventDefault(); $(`#rich [data-rs=${style}]`).click(); }
});
$("#homeBack").onclick = showHome;
$("#check").onmousedown = (e) => e.preventDefault();
$("#check").onclick = checkText;
$("#import").onclick = () => $("#file").click();
$("#file").onchange = (e) => {
  if (e.target.files[0]) importFile(e.target.files[0]);
  e.target.value = "";
};
[...$("#font").options].forEach((o) => (o.style.fontFamily = `"${o.value}"`));
$("#font").addEventListener("change", () => ($("#font").style.fontFamily = `"${$("#font").value}"`));
showFormat({ font: settings.font, size: settings.size });
markTools();
$("#lang").onchange = (e) => {
  e.target.blur();
  if (!editor) return;
  editor.field.lang = e.target.value || "de";
  editor.field.spellcheck = !!e.target.value;
  editor.field.focus();
};
["font", "fsize", "align"].forEach((id) => ($("#" + id).onchange = (e) => { e.target.blur(); applyFormat(); }));
document.querySelectorAll("[data-style]").forEach((b) => {
  b.onmousedown = (e) => e.preventDefault();   // Textfeld behält den Fokus
  b.onclick = () => { b.classList.toggle("active"); applyFormat(); };
});
$("#blatt").onclick = () => openPanel("sheet");
$("#delSheet").onclick = () => { closePanel(); ask("Das Blatt in der Bildschirmmitte löschen?", [["Löschen", deleteSheet]]); };
addEventListener("keydown", (e) => { if (e.key === "Escape") { if (recording) return; if (!$("#palette").hidden) return closePalette(); if (!$("#settings").hidden && !$("#pick").open) return closeSettings(); closePanel(); if (richSel) richEnd(); if (["sticker", "note"].includes(tool) && !$("#write").hidden) setTool(lastTool); if (shapeSel) { shapeSel = null; render(); } if (selection.length) { selection = []; updateLassoHint(); render(); } } });
Object.entries(actions).forEach(([id, run]) => ($("#" + id).onclick = run));
$("#search").oninput = showHome;
["pentype", "size", "lineStyle", "rubber", "arrow", "shape"].forEach((id) => ($("#" + id).onchange = (e) => e.target.blur()));
$("#sticker").onchange = (e) => {
  if (e.target.value) setTool("sticker");
  e.target.blur();
};
$("#template").onchange = $("#margin").onchange = (e) => {
  closeEditor();
  page.template = $("#template").value;
  page.margin = $("#margin").checked;
  e.target.blur();   // damit die Tastenkürzel wieder wirken
  save();
  render();
};

addEventListener("visibilitychange", () => { if (document.hidden) { closeEditor(); write(); } });

setTool("pen");
new ResizeObserver(() => { if (page && !$("#write").hidden) render(); }).observe(sheet);
// Handy: Seitenleiste liegt über dem Blatt und schließt nach der Auswahl einer Seite
$("#side").addEventListener("click", (e) => { if (phone.matches && e.target.closest(".thumb")) $("#side").hidden = true; });
$("#selDup").onclick = duplicateSelection;
$("#selCopy").onclick = () => copySelection();
$("#selCut").onclick = () => copySelection(true);
$("#selPaste").onclick = () => pasteItems(selClip);
$("#selDel").onclick = deleteSelection;
load();
// Als installierte App (PWA): offline verfügbar machen und Daten vor dem automatischen Löschen schützen
// Auto-Update: neue Version im Hintergrund laden und in einem ruhigen Moment übernehmen
// (direkt nach dem Start oder wenn die App in den Hintergrund geht; vorher wird immer gespeichert)
if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
  const started = Date.now(), hadWorker = !!navigator.serviceWorker.controller;
  let updateReady = false;
  const calm = () => active === null && !editor && !$("#pick").open;
  const takeUpdate = async () => { await write(); location.reload(); };
  navigator.serviceWorker.register("sw.js").then((reg) => {
    const check = () => reg.update().catch(() => {});
    setInterval(check, 30 * 60e3);
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "visible") check();
      else if (updateReady && calm()) takeUpdate();
    });
  }).catch(() => {});
  navigator.serviceWorker.addEventListener("controllerchange", () => {
    if (!hadWorker) return;   // erste Installation: nichts neu laden
    if (Date.now() - started < 15e3 && calm()) takeUpdate();
    else updateReady = true;
  });
  navigator.storage?.persist?.().catch(() => {});
}
// Kurzer Hinweis, wenn seit dem letzten Öffnen eine neue Version installiert wurde
function toast(text) {
  const t = el("div", text);
  t.className = "toast";
  document.body.append(t);
  setTimeout(() => { t.style.opacity = "0"; setTimeout(() => t.remove(), 500); }, 4500);
}
try {
  const before = localStorage.getItem("snookpad-version");
  if (before && before !== APP_VERSION) toast(`Snookpad wurde auf Version ${APP_VERSION} aktualisiert`);
  localStorage.setItem("snookpad-version", APP_VERSION);
} catch {}

// iPhone/iPad in Safari, noch nicht installiert: dezenter Hinweis, wie Snookpad offline verfügbar wird
// (✕ blendet ihn für immer aus; sonst verschwindet er nach 10 Sekunden und kommt höchstens einmal pro Woche)
(() => {
  const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  const installed = navigator.standalone || matchMedia("(display-mode: standalone)").matches;
  if (!ios || installed || !location.protocol.startsWith("http")) return;
  let last = 0;
  try { last = Number(localStorage.getItem("snookpad-ioshint") || 0); } catch {}
  if (last === -1 || Date.now() - last < 7 * 864e5) return;
  const remember = (v) => { try { localStorage.setItem("snookpad-ioshint", String(v)); } catch {} };
  setTimeout(() => {
    const bar = el("div", ""), close = el("button", "✕", () => { remember(-1); bar.remove(); });
    bar.className = "ioshint";
    close.setAttribute("aria-label", "Hinweis schließen");
    bar.innerHTML = `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12M8 7l4-4 4 4"/><path d="M6 11H5a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-8a1 1 0 0 0-1-1h-1"/></svg><span>Für Offline-Nutzung: <b>Teilen</b> → <b>Zum Home-Bildschirm</b></span>`;
    bar.append(close);
    document.body.append(bar);
    remember(Date.now());
    setTimeout(() => { bar.classList.add("out"); setTimeout(() => bar.remove(), 500); }, 10e3);
  }, 3e3);
})();
