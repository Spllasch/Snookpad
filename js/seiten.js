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
