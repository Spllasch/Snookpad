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
