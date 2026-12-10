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
