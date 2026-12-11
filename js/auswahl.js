// ---------- Auswahl (Lasso) ----------
// Umkreisen oder antippen wählt Objekte aus. Danach: verschieben, an der Ecke vergrößern/verkleinern,
// Farbe ändern, duplizieren, kopieren, einfügen, löschen.
let lassoPath = null, selection = [], selDrag = null, selClip = null;

// Rahmen eines Objekts auf dem Blatt (links, oben, rechts, unten)
function itemBox(i) {
  if (i.points || i.pts) {
    const pts = poly(i), pad = (i.size || 1) * 3;
    const xs = pts.map((p) => p.x), ys = pts.map((p) => p.y);
    return [Math.min(...xs) - pad, Math.min(...ys) - pad, Math.max(...xs) + pad, Math.max(...ys) + pad];
  }
  if (i.type === "sticker") { const f = frame(i); return [f.cx - f.w / 2, f.cy - 40 * (i.s || 1), f.cx + f.w / 2, bounds(i)[1]]; }
  const f = frame(i);
  if (!i.rot) return [f.cx - f.w / 2, f.cy - f.h / 2, f.cx + f.w / 2, f.cy + f.h / 2];
  const a = i.rot * Math.PI / 180, c = Math.abs(Math.cos(a)), s = Math.abs(Math.sin(a));
  const hw = (f.w * c + f.h * s) / 2, hh = (f.w * s + f.h * c) / 2;
  return [f.cx - hw, f.cy - hh, f.cx + hw, f.cy + hh];
}
// Objekte, die das Lasso erfassen kann (Papier, Post-its und Kabel nicht: Kabel folgen ihren Geräten)
const selectable = (i) => !["paper", "note", "cable", "cell"].includes(i.type);
function selBox() {
  const boxes = selection.map(itemBox);
  return boxes.length ? [Math.min(...boxes.map((b) => b[0])), Math.min(...boxes.map((b) => b[1])), Math.max(...boxes.map((b) => b[2])), Math.max(...boxes.map((b) => b[3]))] : null;
}
function insidePath(pt, path) {
  let inside = false;
  for (let i = 0, j = path.length - 1; i < path.length; j = i++) {
    const a = path[i], b = path[j];
    if ((a.y > pt.y) !== (b.y > pt.y) && pt.x < (b.x - a.x) * (pt.y - a.y) / (b.y - a.y) + a.x) inside = !inside;
  }
  return inside;
}
// Ein Strich gilt als umkreist, wenn mindestens die Hälfte seiner Punkte im Lasso liegt; sonst zählt die Mitte
function caught(i, path) {
  if (i.points || i.pts) { const pts = poly(i); return pts.filter((p) => insidePath(p, path)).length >= pts.length / 2; }
  const b = itemBox(i);
  return insidePath({ x: (b[0] + b[2]) / 2, y: (b[1] + b[3]) / 2 }, path);
}
// Oberstes Objekt unter dem Finger bzw. der Maus
function itemAtPoint(pt) {
  return [...page.items].reverse().find((i) => {
    if (!selectable(i)) return false;
    if (i.type === "text" || i.type === "pic" || i.type === "diagram" || i.type === "image") { const b = itemBox(i); return pt.x >= b[0] && pt.x <= b[2] && pt.y >= b[1] && pt.y <= b[3]; }
    return hit(i, pt, 6 / k);
  });
}
const selCorners = (b) => [[b[0], b[1]], [b[2], b[1]], [b[2], b[3]], [b[0], b[3]]];

// Verschieben und Größe ändern für jede Objektart
function moveItem(i, dx, dy) {
  if (i.w && i.x == null) i = { ...i, x: (W - i.w) / 2 };   // Diagramme ohne x stehen mittig
  return shift(i, dx, dy);
}
function scaleItem(i, s, ax, ay) {
  const P = (x, y) => ({ x: ax + (x - ax) * s, y: ay + (y - ay) * s });
  if (i.points) return { ...i, size: (i.size || 1) * s, points: i.points.map((p) => ({ ...p, ...P(p.x, p.y) })) };
  if (i.pts) return { ...i, size: (i.size || 1) * s, pts: i.pts.map((p) => ({ ...p, ...P(p.x, p.y) })) };
  const f = frame(i), c = P(f.cx, f.cy);
  if (i.type === "sticker") return { ...i, ...c, s: (i.s || 1) * s };
  if (i.type === "text") {
    const marks = i.marks?.map((m) => m.set.size ? { ...m, set: { ...m.set, size: m.set.size * s } } : m);
    return { ...i, marks, size: (i.size || 18) * s, ...(i.w ? { w: i.w * s } : {}), x: c.x - f.w * s / 2, y: c.y - f.h * s / 2 };
  }
  return { ...i, w: i.w * s, h: i.h * s, x: c.x - i.w * s / 2, y: c.y - i.h * s / 2 };
}
// page.items mit geänderten Objekten ersetzen; die Auswahl zeigt danach auf die neuen Objekte
function applyToSelection(change, base = page.items) {
  const map = new Map(selection.map((i) => [i, change(i)]));
  page.items = base.map((i) => map.get(i) || i);
  selection = selection.map((i) => map.get(i));
}

function lassoDown(e, at) {
  before = page.items;
  const grab = (mode, extra = {}) => {
    active = e.pointerId;
    canvas.setPointerCapture(active);
    selDrag = { mode, start: at, items: selection, ...extra };
  };
  const box = selBox();
  if (box) {
    const c = selCorners(box), n = c.findIndex(([x, y]) => Math.hypot(at.x - x, at.y - y) < 14 / k);
    if (n >= 0) return grab("size", { anchor: c[(n + 2) % 4], corner: c[n] });
    const pad = 8 / k;
    if (at.x >= box[0] - pad && at.x <= box[2] + pad && at.y >= box[1] - pad && at.y <= box[3] + pad) return grab("move");
  }
  const found = itemAtPoint(at);
  if (found) { selection = [found]; render(); return grab("move"); }   // antippen und direkt ziehen
  selection = [];
  lassoPath = [at];
  active = e.pointerId;
  canvas.setPointerCapture(active);
  render();
}
function lassoMove(e) {
  const p = point(e);
  if (lassoPath) { lassoPath.push(p); return queueRender(); }
  const d = selDrag;
  selection = d.items;
  if (d.mode === "move") applyToSelection((i) => moveItem(i, p.x - d.start.x, p.y - d.start.y), before);
  else {   // gleichmäßig größer/kleiner, gegenüberliegende Ecke bleibt stehen
    const [ax, ay] = d.anchor, [cx, cy] = d.corner;
    const s = Math.max(0.1, Math.max((p.x - ax) / (cx - ax || 1), (p.y - ay) / (cy - ay || 1)));
    applyToSelection((i) => scaleItem(i, s, ax, ay), before);
  }
  render();
}
function lassoUp() {
  active = null;
  if (lassoPath) {
    const path = lassoPath;
    lassoPath = null;
    let len = 0;
    for (let i = 1; i < path.length; i++) len += Math.hypot(path[i].x - path[i - 1].x, path[i].y - path[i - 1].y);
    selection = len > 12 / k && path.length > 2 ? page.items.filter((i) => selectable(i) && caught(i, path)) : [];
  }
  selDrag = null;
  if (page.items !== before) remember(before);
  updateLassoHint();
  render();
}
function drawLasso() {
  ctx.save();
  ctx.strokeStyle = css("--accent");
  ctx.lineWidth = 1.5 / k;
  ctx.setLineDash([6 / k, 5 / k]);
  if (lassoPath?.length > 1) {
    ctx.beginPath();
    lassoPath.forEach((p, i) => ctx[i ? "lineTo" : "moveTo"](p.x, p.y));
    ctx.closePath();
    ctx.fillStyle = css("--accent");
    ctx.globalAlpha = 0.06;
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.stroke();
  }
  selection = selection.filter((i) => page.items.includes(i));
  const box = selBox();
  if (box) {
    const pad = 6 / k;
    ctx.strokeRect(box[0] - pad, box[1] - pad, box[2] - box[0] + 2 * pad, box[3] - box[1] + 2 * pad);
    ctx.setLineDash([]);
    selCorners(box).forEach(([x, y]) => {
      ctx.beginPath();
      ctx.arc(x, y, 7 / k, 0, Math.PI * 2);
      ctx.fillStyle = "#fff";
      ctx.fill();
      ctx.stroke();
    });
  }
  ctx.restore();
}

// Aktionen für die Auswahl (Optionsleiste und Tasten)
function recolorSelection(color) {
  if (!selection.length) return;
  remember(page.items);
  applyToSelection((i) => {
    if (i.type === "text") return { ...i, color, marks: i.marks?.map((m) => { const set = { ...m.set }; delete set.color; return { ...m, set }; }) };
    if (i.points || i.pts || i.type === "shape") return { ...i, color };
    return i;
  });
  render();
}
function deleteSelection() {
  if (!selection.length) return;
  const gone = new Set(selection), ids = new Set(selection.filter((i) => i.type === "sticker" && i.id).map((i) => i.id));
  remember(page.items);
  page.items = page.items.filter((i) => !gone.has(i) && !(i.type === "cable" && (ids.has(i.a) || ids.has(i.b))));   // Kabel gelöschter Geräte mit weg
  selection = [];
  updateLassoHint();
  render();
}
// Kopien mit neuen ids; Kabel werden mitkopiert, wenn beide Geräte dabei sind
function copiesOf(items, dx, dy) {
  const ids = new Map();
  items.forEach((i) => i.type === "sticker" && i.id && ids.set(i.id, "d" + Date.now() + ids.size + Math.random().toString(36).slice(2, 6)));
  const cables = page.items.filter((c) => c.type === "cable" && ids.has(c.a) && ids.has(c.b));
  return [
    ...items.map((i) => { const c = moveItem(structuredClone(i), dx, dy); if (ids.has(i.id)) c.id = ids.get(i.id); return c; }),
    ...cables.map((c) => ({ ...structuredClone(c), id: "c" + Date.now() + Math.random(), a: ids.get(c.a), b: ids.get(c.b) })),
  ];
}
function pasteItems(items) {
  if (!items?.length) return;
  remember(page.items);
  const copies = copiesOf(items, 24, 24);
  page.items = [...page.items, ...copies];
  selection = copies.filter(selectable);
  selClip = selection.map((i) => structuredClone(i));   // beim nächsten Einfügen wieder versetzt
  updateLassoHint();
  render();
}
const duplicateSelection = () => pasteItems(selection);
function copySelection(cut = false) {
  if (!selection.length) return;
  selClip = selection.map((i) => structuredClone(i));
  if (cut) deleteSelection();
  updateLassoHint();
}
function updateLassoHint() {
  const n = selection.length;
  $("#lassoHint").textContent = n
    ? `${n} ${n === 1 ? "Objekt" : "Objekte"} ausgewählt: ziehen verschiebt, Ecke ändert die Größe`
    : "Umkreisen oder antippen zum Auswählen";
  ["selDup", "selCopy", "selCut", "selDel"].forEach((id) => ($("#" + id).disabled = !n));
  $("#selPaste").disabled = !selClip;
}
