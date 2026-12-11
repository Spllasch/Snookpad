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
