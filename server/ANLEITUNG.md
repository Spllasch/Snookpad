# Snookpad mit eigenem Server – Einrichtung

Ziel: Snookpad läuft über `https://spllasch.github.io/Snookpad/`, die Notizen liegen auf deiner Debian-VM.
Benutzer öffnen nur den Link und melden sich an. Sie installieren nichts.

Reihenfolge einhalten: erst GitHub, dann die VM.

---

## Schritt 1: Neue Version auf GitHub hochladen

1. Im Repository die Ordner `js` und `css` löschen (Ordner öffnen → `…` → **Delete directory** → **Commit changes**).
   Grund: Die Dateien haben neue Namen ohne Nummern.
2. `snookpad-fuer-github.zip` entpacken, den Ordner öffnen, **Strg + A**.
3. Auf GitHub **Add file → Upload files**, alles hineinziehen, **Commit changes**.
4. Kontrolle: Im Repository gibt es jetzt den Ordner `server` mit `server.js`.

---

## Schritt 2: Docker und Dockhand auf der Debian-VM

Im Terminal der VM (Proxmox-Konsole oder SSH):

```bash
sudo apt update && sudo apt install -y curl
curl -fsSL https://get.docker.com | sudo sh
sudo docker run -d --name dockhand --restart unless-stopped \
  -p 3000:3000 \
  -v /var/run/docker.sock:/var/run/docker.sock \
  -v dockhand_data:/app/data \
  fnsys/dockhand:latest
```

Danach im Browser `http://<IP-der-VM>:3000` öffnen und Dockhand einrichten.
Die IP zeigt der Befehl `hostname -I`.

---

## Schritt 3: Snookpad-Server als Stack starten

1. In Dockhand: **Stacks → Create**.
2. Name: `snookpad-server`.
3. Den Inhalt von `server/compose.yaml` einfügen und den Stack starten.
4. In den Logs des Containers muss stehen: `Snookpad-Server 1.0.0 läuft auf Port 8090`.
5. Test im Terminal der VM:

```bash
curl http://127.0.0.1:8090/api/health
```

Antwort: `{"ok":true,"version":"1.0.0"}`

---

## Schritt 4: Von außen erreichbar machen (Tailscale Funnel)

```bash
curl -fsSL https://tailscale.com/install.sh | sh
sudo tailscale up
```

Den angezeigten Link öffnen und mit deinem Tailscale-Konto anmelden (kostenlos).

```bash
sudo tailscale funnel --bg 8090
```

Erscheint ein Link: öffnen, Funnel bzw. HTTPS erlauben, Befehl noch einmal ausführen.

```bash
tailscale funnel status
```

Hier steht deine Adresse, z. B. `https://snookpad-vm.tail1234.ts.net`.
Test am Handy (mobile Daten, nicht WLAN): `https://…ts.net/api/health` muss `{"ok":true …}` zeigen.

---

## Schritt 5: Adresse in Snookpad eintragen

1. Auf GitHub die Datei `js/konfig.js` öffnen → Bleistift (Bearbeiten).
2. Die Zeile ändern auf deine Adresse, ohne `/` am Ende:

```js
const SERVER_URL = "https://snookpad-vm.tail1234.ts.net";
```

3. **Commit changes**. Nach ca. 1 Minute ist die Seite aktualisiert.

---

## Schritt 6: Dein Konto anlegen und zum Admin machen

Im Terminal der VM (oder in Dockhand in der Konsole des Containers):

```bash
sudo docker exec snookpad-server node /data/server.js user add deine@mail.de
sudo docker exec snookpad-server node /data/server.js user admin deine@mail.de
```

Der erste Befehl zeigt dein **Startpasswort** an. Der zweite macht dich zum Admin.

Andere Personen registrieren sich selbst in Snookpad über **„Noch kein Konto? Registrieren“**.
Ihr Konto ist erst nach deiner Freigabe aktiv: **Einstellungen › Benutzer › Freigeben**.
Wartet jemand, zeigt Snookpad dir das nach dem Öffnen kurz an.

Befehle für das Terminal (nach `sudo docker exec snookpad-server node /data/server.js`):

| Befehl | Wirkung |
|---|---|
| `user list` | Alle Benutzer mit Status anzeigen |
| `user approve <mail>` | Registrierung freigeben |
| `user block <mail>` | Konto sperren |
| `user admin <mail>` | Zum Admin machen |
| `user password <mail>` | Neues Passwort erzeugen, alle Geräte abmelden |
| `user reset-2fa <mail>` | 2FA zurücksetzen (z. B. Handy verloren) |
| `user logout <mail>` | Auf allen Geräten abmelden |
| `user delete <mail>` | Benutzer mit allen Daten löschen |

Das meiste davon geht auch in Snookpad unter **Einstellungen › Benutzer**.

---

## Schritt 7: Erste Anmeldung

1. `https://spllasch.github.io/Snookpad/` öffnen.
2. E-Mail und Startpasswort eingeben.
3. QR-Code mit einer Authenticator-App scannen (Google Authenticator, Microsoft Authenticator, 2FAS …), Code eingeben.
4. Gibt es im Browser schon Notizen: **Hinzufügen** wählen, dann landen sie im Konto.
5. **Einstellungen → Konto → Passwort ändern**: Startpasswort durch ein eigenes ersetzen.
6. Handy/iPad: Teilen → **Zum Home-Bildschirm**. PC: in Chrome/Edge **App installieren**.

---

## Updates

| Was | So geht's |
|---|---|
| App | Neue Dateien auf GitHub hochladen. Die Geräte aktualisieren sich selbst. |
| Server | Neue `server/server.js` auf GitHub hochladen. Der Server prüft alle 15 Minuten selbst, ob es eine neue Version gibt, und startet sich dann neu (dauert 2–3 Sekunden). Fehlerhafte Dateien werden nicht übernommen. Den Stand siehst du in Snookpad unter Einstellungen › Server. Sofort statt nach bis zu 15 Minuten: Stack in Dockhand neu starten. |

Die Datenbank bleibt bei Updates erhalten (Volume `snookpad_data`).

Automatische Updates abschalten oder den Abstand ändern: im Stack unter `environment` die Zeile `AUTO_UPDATE_MIN: "0"` (aus) bzw. z. B. `AUTO_UPDATE_MIN: "60"` ergänzen.

---

## Sicherung

- Der Server legt jeden Tag eine Kopie der Datenbank an und behält 14 Tage.
- Zusätzlich die VM mit dem **Proxmox-Backup** sichern, am besten auf ein anderes Laufwerk.
- Sicherungen aus dem Container auf die VM kopieren:

```bash
sudo docker cp snookpad-server:/data/backups ./snookpad-backups
```

---

## Wenn etwas nicht geht

| Problem | Prüfen |
|---|---|
| „Server nicht erreichbar“ | `tailscale funnel status`, in Dockhand: läuft der Container? Logs ansehen |
| „Herkunft nicht erlaubt“ | In `compose.yaml` muss `ALLOWED_ORIGINS` `https://spllasch.github.io` enthalten |
| Code wird nicht angenommen | Uhrzeit am Handy auf automatisch stellen; nächsten Code abwarten |
| Handy mit Authenticator verloren | `user reset-2fa <mail>`, beim nächsten Login neu einrichten |
| Zu viele Versuche | 15 Minuten warten |
