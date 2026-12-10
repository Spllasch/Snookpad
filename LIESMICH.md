# Snookpad – Projektordner

## Starten
- Am PC: `index.html` doppelklicken (Windows, Linux, Mac).
- iPad, iPhone, Android: Ordner auf einen Webserver legen und die Adresse im Browser öffnen (siehe unten).

## Online stellen (kostenlos, z. B. Netlify oder Cloudflare Pages)
1. Kostenloses Konto anlegen.
2. Den ganzen Ordner `snookpad` hochladen (bei Netlify: per Drag & Drop).
3. Die erhaltene https-Adresse weitergeben.

## Als App installieren
- iPad/iPhone (Safari): Teilen → „Zum Home-Bildschirm“.
- Android/PC (Chrome, Edge): Menü → „App installieren“.
- Nach dem ersten Öffnen läuft Snookpad auch ohne Internet.
- Updates: neue Dateien hochladen. Die Geräte laden die neue Version beim Öffnen im Hintergrund und zeigen sie beim nächsten Start.

## Daten
- Die Notizen liegen auf dem jeweiligen Gerät (Browser-Datenbank „notizen“), nicht auf dem Webserver.
- Regelmäßig die Sicherung in den Einstellungen nutzen.

## Aufbau
- `index.html` – Grundgerüst, lädt CSS und JS in fester Reihenfolge
- `css/` – Aussehen, nach Bereichen (Reihenfolge der Nummern ist wichtig)
- `js/` – Programmlogik, nach Bereichen (01 = Grundlagen … 25 = Start der App)
- `bilder/` – Logo, Favicon und App-Symbole
- `manifest.webmanifest` – Name, Symbol und Farben der installierten App
- `sw.js` – sorgt dafür, dass die App offline läuft (wird automatisch erzeugt)

## Wichtig
- Die Dateien in `js/` teilen sich alle Variablen. Die Reihenfolge in `index.html` nicht ändern.
- `25-start.js` muss zuletzt geladen werden, dort startet die App.
- `snookpad.html` ist dieselbe App als Einzeldatei (ohne Installation/Offline-Funktion).
