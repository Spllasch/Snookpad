// ---------- Formen ----------
// Eine Form hat einen Rahmen (x, y, w, h) auf dem Blatt. Eckpunkte stehen relativ zum Rahmen (0 bis 1),
// dadurch lässt sich jede Form verschieben und in der Größe ändern.
function regular(count, start = -90, inner = 0) {
  const pts = Array.from({ length: count * (inner ? 2 : 1) }, (_, i) => {
    const a = (start + i * 360 / (count * (inner ? 2 : 1))) * Math.PI / 180, r = inner && i % 2 ? inner : 1;
    return [Math.cos(a) * r, Math.sin(a) * r];
  });
  const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
  const x0 = Math.min(...xs), y0 = Math.min(...ys), w = Math.max(...xs) - x0, h = Math.max(...ys) - y0;
  return pts.map(([x, y]) => [(x - x0) / w, (y - y0) / h]);
}
const SHAPES = {
  rect: { name: "Rechteck" },
  rrect: { name: "Abgerundetes Rechteck" },
  ellipse: { name: "Kreis / Ellipse", square: true },
  triangle: { name: "Dreieck", corners: [[0.5, 0], [1, 1], [0, 1]] },
  rtriangle: { name: "Rechtwinkliges Dreieck", corners: [[0, 0], [1, 1], [0, 1]] },
  diamond: { name: "Raute", corners: [[0.5, 0], [1, 0.5], [0.5, 1], [0, 0.5]] },
  pentagon: { name: "Fünfeck", corners: regular(5), square: true },
  hexagon: { name: "Sechseck", corners: regular(6, 0), square: true },
  star: { name: "Stern", corners: regular(5, -90, 0.45), square: true },
  arrow: { name: "Pfeil", corners: [[0, 0.3], [0.62, 0.3], [0.62, 0], [1, 0.5], [0.62, 1], [0.62, 0.7], [0, 0.7]] },
  darrow: { name: "Doppelpfeil", corners: [[0, 0.5], [0.25, 0], [0.25, 0.3], [0.75, 0.3], [0.75, 0], [1, 0.5], [0.75, 1], [0.75, 0.7], [0.25, 0.7], [0.25, 1]] },
  speech: { name: "Sprechblase" },
  cylinder: { name: "Zylinder (Datenbank)" },
  cloud: { name: "Wolke (Internet)" },
};
// Standardgröße beim einfachen Klicken
const shapeDefault = (kind) => SHAPES[kind]?.square ? [120, 120] : kind === "arrow" || kind === "darrow" ? [170, 80] : kind === "cylinder" ? [110, 140] : [160, 110];

let shapeKind = "rect", shapeSel = null, shapeDrag = null;
const shapeCache = new WeakMap();

// Umriss (zum Zeichnen der Linie) und Fläche (zum Füllen) als Path2D
function shapePaths(item) {
  if (shapeCache.has(item)) return shapeCache.get(item);
  const { x, y, w, h } = item, kind = item.kind, outline = new Path2D();
  let area = outline;
  const corners = item.corners || SHAPES[kind]?.corners;
  if (kind === "rect") outline.rect(x, y, w, h);
  else if (kind === "rrect") outline.roundRect(x, y, w, h, Math.min(w, h) * 0.2);
  else if (kind === "ellipse") outline.ellipse(x + w / 2, y + h / 2, w / 2, h / 2, 0, 0, Math.PI * 2);
  else if (kind === "speech") {
    const bh = h * 0.78, r = Math.min(w, bh) * 0.2, by = y + bh;
    outline.moveTo(x + r, y);
    outline.arcTo(x + w, y, x + w, by, r);
    outline.arcTo(x + w, by, x, by, r);
    outline.lineTo(x + 0.4 * w, by);
    outline.lineTo(x + 0.12 * w, y + h);
    outline.lineTo(x + 0.24 * w, by);
    outline.arcTo(x, by, x, y, r);
    outline.arcTo(x, y, x + w, y, r);
    outline.closePath();
  } else if (kind === "cylinder") {
    const ry = Math.min(h * 0.14, w * 0.3), cx = x + w / 2, rx = w / 2;
    outline.ellipse(cx, y + ry, rx, ry, 0, 0, Math.PI * 2);
    outline.moveTo(x, y + ry);
    outline.lineTo(x, y + h - ry);
    outline.ellipse(cx, y + h - ry, rx, ry, 0, Math.PI, 0, true);
    outline.lineTo(x + w, y + ry);
    area = new Path2D();
    area.moveTo(x, y + ry);
    area.ellipse(cx, y + ry, rx, ry, 0, Math.PI, Math.PI * 2);
    area.lineTo(x + w, y + h - ry);
    area.ellipse(cx, y + h - ry, rx, ry, 0, 0, Math.PI);
    area.closePath();
  } else if (kind === "cloud") {
    const P = (u, v) => [x + u * w, y + v * h];
    outline.moveTo(...P(0.2, 0.88));
    outline.bezierCurveTo(...P(-0.02, 0.88), ...P(-0.02, 0.5), ...P(0.18, 0.5));
    outline.bezierCurveTo(...P(0.14, 0.22), ...P(0.42, 0.08), ...P(0.5, 0.28));
    outline.bezierCurveTo(...P(0.58, 0.02), ...P(0.92, 0.08), ...P(0.85, 0.4));
    outline.bezierCurveTo(...P(1.04, 0.44), ...P(1.04, 0.88), ...P(0.8, 0.88));
    outline.closePath();
  } else if (corners) {
    corners.forEach(([u, v], i) => outline[i ? "lineTo" : "moveTo"](x + u * w, y + v * h));
    outline.closePath();
  }
  const paths = { outline, area };
  shapeCache.set(item, paths);
  return paths;
}
function paintShape(item, c = ctx) {
  const { outline, area } = shapePaths(item), color = item.color || css("--sheetInk");
  c.save();
  c.lineCap = c.lineJoin = "round";
  c.lineWidth = (item.size || 1) * 3;
  if (item.fill) {
    c.fillStyle = color;
    c.globalAlpha = item.fill === "soft" ? 0.18 : 1;
    c.fill(area);
    c.globalAlpha = 1;
  }
  if (item.dash) c.setLineDash([0.1, c.lineWidth * 2.5]);
  c.strokeStyle = color;
  c.stroke(outline);
  c.restore();
}
const hitCtx = document.createElement("canvas").getContext("2d");
function hitShape(item, pt, r = 0) {
  if (item.rot) pt = unrotate(item, pt);
  const { outline, area } = shapePaths(item);
  hitCtx.lineWidth = Math.max((item.size || 1) * 3, 2 * (r || 10));
  return hitCtx.isPointInStroke(outline, pt.x, pt.y) || (!!item.fill && hitCtx.isPointInPath(area, pt.x, pt.y));
}
// Zum Auswählen reicht ein Klick in den Rahmen (auch bei ungefüllten Formen)
function shapeAt(pt) {
  const pad = 6 / k;
  return [...page.items].reverse().find((i) => {
    if (i.type !== "shape") return false;
    const q = i.rot ? unrotate(i, pt) : pt;
    return q.x >= i.x - pad && q.x <= i.x + i.w + pad && q.y >= i.y - pad && q.y <= i.y + i.h + pad;
  });
}
const shapeCornersOf = (i) => [[i.x, i.y], [i.x + i.w, i.y], [i.x + i.w, i.y + i.h], [i.x, i.y + i.h]];

function shapeDown(e, at) {
  if (shapeSel && !page.items.includes(shapeSel)) shapeSel = null;
  before = page.items;
  const start = (mode, item, extra = {}) => {
    active = e.pointerId;
    canvas.setPointerCapture(active);
    shapeDrag = { mode, item, start: at, ...extra };
  };
  // Ecke der gewählten Form: Größe ändern (gegenüberliegende Ecke bleibt stehen)
  if (shapeSel && !shapeSel.rot) {
    const c = shapeCornersOf(shapeSel), n = c.findIndex(([x, y]) => Math.hypot(at.x - x, at.y - y) < 12 / k);
    if (n >= 0) return start("size", shapeSel, { anchor: c[(n + 2) % 4] });
  }
  const found = shapeAt(at);
  if (found) { shapeSel = found; render(); return start("move", found); }
  area = areaAt(at);
  if (!area) { shapeSel = null; return render(); }
  const draft = { type: "shape", kind: shapeKind, x: at.x, y: at.y, w: 0, h: 0, color: chosen.pen, size: Number($("#size").value), dash: !!$("#lineStyle").value, fill: $("#shapeFill").value, on: area.id, date: Date.now() };
  page.items = [...before, draft];
  shapeSel = draft;
  start("new", draft);
  render();
}
function shapeMove(e) {
  const p = point(e), d = shapeDrag, o = d.item;
  let next;
  if (d.mode === "move") next = { ...o, x: o.x + p.x - d.start.x, y: o.y + p.y - d.start.y };
  else {
    const from = d.mode === "new" ? d.start : { x: d.anchor[0], y: d.anchor[1] };
    let w = Math.abs(p.x - from.x), h = Math.abs(p.y - from.y);
    if (e.shiftKey || (d.mode === "new" && SHAPES[o.kind]?.square && e.altKey)) w = h = Math.max(w, h);   // Umschalttaste: gleich breit wie hoch
    if (d.mode === "size") { w = Math.max(w, 10); h = Math.max(h, 10); }
    next = { ...o, w, h, x: p.x < from.x ? from.x - w : from.x, y: p.y < from.y ? from.y - h : from.y };
  }
  page.items = before.map((i) => i === o ? next : i);
  if (!before.includes(o)) page.items = [...before, next];
  shapeSel = next;
  render();
}
function shapeUp() {
  const d = shapeDrag;
  shapeDrag = null;
  active = null;
  if (d.mode === "new" && shapeSel.w < 8 && shapeSel.h < 8) {   // nur geklickt: Form in Standardgröße
    const [w, h] = shapeDefault(shapeSel.kind), next = { ...shapeSel, w, h, x: d.start.x - w / 2, y: d.start.y - h / 2 };
    page.items = [...before, next];
    shapeSel = next;
  }
  if (page.items !== before) remember(before);
  render();
}
function drawShapeHandles(item) {
  ctx.save();
  if (item.rot) { const f = frame(item); ctx.translate(f.cx, f.cy); ctx.rotate(item.rot * Math.PI / 180); ctx.translate(-f.cx, -f.cy); }
  ctx.strokeStyle = css("--accent");
  ctx.lineWidth = 1.5 / k;
  ctx.setLineDash([5 / k, 4 / k]);
  ctx.strokeRect(item.x, item.y, item.w, item.h);
  ctx.setLineDash([]);
  if (!item.rot) shapeCornersOf(item).forEach(([x, y]) => {
    ctx.beginPath();
    ctx.arc(x, y, 7 / k, 0, Math.PI * 2);
    ctx.fillStyle = "#fff";
    ctx.fill();
    ctx.stroke();
  });
  ctx.restore();
}
// Änderungen in der Leiste gelten für die gewählte Form
function updateShape(patch) {
  if (tool !== "shape" || !shapeSel || !page.items.includes(shapeSel)) return;
  const next = { ...shapeSel, ...patch };
  remember(page.items);
  page.items = page.items.map((i) => i === shapeSel ? next : i);
  shapeSel = next;
  render();
}
function deleteShape() {
  if (!shapeSel || !page.items.includes(shapeSel)) return;
  remember(page.items);
  page.items = page.items.filter((i) => i !== shapeSel);
  shapeSel = null;
  render();
}
// Auswahl der Formen in der Optionsleiste, jede Form als kleine Vorschau
function buildShapes() {
  const box = $("#shapes");
  box.replaceChildren(...Object.entries(SHAPES).map(([kind, def]) => {
    const b = el("button", ""), c = document.createElement("canvas"), g = c.getContext("2d"), [w, h] = shapeDefault(kind), s = Math.min(36 / w, 26 / h);
    c.width = 88; c.height = 64;
    c.style.width = "44px"; c.style.height = "32px";
    g.setTransform(2 * s, 0, 0, 2 * s, 0, 0);   // Vorschau scharf und passend verkleinert
    paintShape({ type: "shape", kind, x: (44 / s - w) / 2, y: (32 / s - h) / 2, w, h, size: 0.6 / s, color: css("--ink") }, g);
    b.append(c);
    b.title = b.ariaLabel = def.name;
    b.className = kind === shapeKind ? "active" : "";
    b.onclick = () => {   // nächste Form wählen; die bisher gewählte bleibt unverändert
      shapeKind = kind;
      box.querySelectorAll("button").forEach((x) => x.classList.toggle("active", x === b));
      shapeSel = null;
      render();
    };
    return b;
  }));
}

// ---------- Formerkennung ----------
// Nach dem Zeichnen: fast gerade Linie wird gerade, Kreis, Dreieck, Viereck usw. werden zur sauberen Form
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
function rdp(pts, eps) {
  if (pts.length < 3) return pts;
  const a = pts[0], b = pts.at(-1);
  let far = 0, at = 0;
  for (let i = 1; i < pts.length - 1; i++) { const d = segDist(pts[i], a, b); if (d > far) { far = d; at = i; } }
  return far > eps ? [...rdp(pts.slice(0, at + 1), eps).slice(0, -1), ...rdp(pts.slice(at), eps)] : [a, b];
}
// Ecken eines geschlossenen Strichs
function cornersOf(p, eps, diag) {
  let far = 0;
  p.forEach((q, i) => { if (dist(q, p[0]) > dist(p[far], p[0])) far = i; });
  let v = [...rdp(p.slice(0, far + 1), eps).slice(0, -1), ...rdp(p.slice(far), eps)];
  v[0] = { x: (v[0].x + v.at(-1).x) / 2, y: (v[0].y + v.at(-1).y) / 2 };   // Ende und Anfang treffen sich
  v.pop();
  for (let changed = true; changed && v.length > 2;) {   // fast gerade oder zu dichte Ecken zusammenfassen
    changed = false;
    for (let i = 0; i < v.length; i++) {
      const a = v[(i - 1 + v.length) % v.length], b = v[i], c = v[(i + 1) % v.length];
      const turn = Math.abs(Math.atan2(c.y - b.y, c.x - b.x) - Math.atan2(b.y - a.y, b.x - a.x));
      const bend = Math.min(turn, 2 * Math.PI - turn);
      if (bend < 0.45 || dist(a, b) < diag * 0.12) { v.splice(i, 1); changed = true; break; }
    }
  }
  return v;
}
// Kanten, die fast waagerecht oder senkrecht sind, ganz gerade machen
function straighten(v) {
  v = v.map((q) => ({ ...q }));
  v.forEach((a, i) => {
    const b = v[(i + 1) % v.length], ang = Math.abs(Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI) % 180;
    if (ang < 9 || ang > 171) a.y = b.y = (a.y + b.y) / 2;
    else if (Math.abs(ang - 90) < 9) a.x = b.x = (a.x + b.x) / 2;
  });
  return v;
}
function recognize(s) {
  const p = s.points;
  if (!p || p.length < 6) return null;
  let len = 0;
  for (let i = 1; i < p.length; i++) len += dist(p[i - 1], p[i]);
  const xs = p.map((q) => q.x), ys = p.map((q) => q.y);
  const x0 = Math.min(...xs), y0 = Math.min(...ys), w = Math.max(...xs) - x0, h = Math.max(...ys) - y0, diag = Math.hypot(w, h);
  if (diag < 24) return null;
  const a = p[0], b = p.at(-1), chord = dist(a, b);
  // Linie: Weg kaum länger als die Strecke, wenig Abweichung
  if (chord > 0.9 * len && Math.max(...p.map((q) => segDist(q, a, b))) < Math.max(4, chord * 0.07)) {
    let ang = Math.atan2(b.y - a.y, b.x - a.x);
    const snap = Math.round(ang / (Math.PI / 4)) * (Math.PI / 4);   // waagerecht, senkrecht, 45°
    if (Math.abs(ang - snap) < 7 * Math.PI / 180) ang = snap;
    return { ...s, straight: true, points: [a, { ...b, x: a.x + Math.cos(ang) * chord, y: a.y + Math.sin(ang) * chord }] };
  }
  if (s.type === "marker" || chord > diag * 0.28 || Math.min(w, h) < 16) return null;   // Marker nur gerade; offene Striche bleiben
  const base = { type: "shape", color: s.color, size: s.size, dash: s.dash, fill: "", on: s.on, date: s.date };
  const err = p.reduce((sum, q) => sum + Math.abs(Math.hypot((q.x - x0 - w / 2) / (w / 2), (q.y - y0 - h / 2) / (h / 2)) - 1), 0) / p.length;
  const v = cornersOf(p, diag * 0.07, diag);
  if (err < 0.06 || (err < 0.1 && (v.length > 6 || v.length < 3))) {   // Kreis oder Ellipse
    if (w / h > 0.82 && w / h < 1.22) { const d = (w + h) / 2; return { ...base, kind: "ellipse", x: x0 + w / 2 - d / 2, y: y0 + h / 2 - d / 2, w: d, h: d }; }
    return { ...base, kind: "ellipse", x: x0, y: y0, w, h };
  }
  if (v.length < 3 || v.length > 6) return null;
  const s2 = straighten(v), vx = s2.map((q) => q.x), vy = s2.map((q) => q.y);
  const bx = Math.min(...vx), by = Math.min(...vy), bw = Math.max(...vx) - bx || 1, bh = Math.max(...vy) - by || 1;
  const box = { ...base, x: bx, y: by, w: bw, h: bh };
  if (s2.length === 4) {
    const near = (q, u, t) => Math.abs(q.x - bx - u * bw) < bw * 0.1 && Math.abs(q.y - by - t * bh) < bh * 0.1;
    const corner = (u, t) => s2.some((q) => near(q, u, t));
    if (corner(0, 0) && corner(1, 0) && corner(1, 1) && corner(0, 1)) return { ...box, kind: "rect" };   // achsengerades Rechteck
    if (corner(0.5, 0) && corner(1, 0.5) && corner(0.5, 1) && corner(0, 0.5)) return { ...box, kind: "diamond" };
  }
  return { ...box, kind: "poly", corners: s2.map((q) => [(q.x - bx) / bw, (q.y - by) / bh]) };
}
