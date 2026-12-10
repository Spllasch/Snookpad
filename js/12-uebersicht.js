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
