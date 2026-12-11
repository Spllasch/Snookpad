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
