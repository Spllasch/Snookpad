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
