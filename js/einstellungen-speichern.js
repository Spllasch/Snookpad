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
