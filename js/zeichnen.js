// ---------- Zeichnen ----------
const css = (name) => getComputedStyle(document.documentElement).getPropertyValue(name);

function paint(item, from = 1) {
  if (item.type === "cable") return paintCable(item);
  if (item.type === "paper") return;
  if (item.type === "curve") return paintCurve(item);
  if (item.rot && item.type !== "note" && !item.points && !item.pts) {   // gedrehte Objekte um ihre Mitte zeichnen
    const f = frame(item);
    ctx.save();
    ctx.translate(f.cx, f.cy);
    ctx.rotate(item.rot * Math.PI / 180);
    ctx.translate(-f.cx, -f.cy);
    paint({ ...item, rot: 0 });
    ctx.restore();
    return;
  }
  if (item.type === "note") return paintNote(item);
  if (item.type === "shape") return paintShape(item);
  if (item.type === "diagram" || item.type === "image") return paintDiagram(item);
  if (item.type === "pic") return paintPic(item);
  if (item.type === "cell") return paintCell(item);
  if (item.type === "text") {
    const base = item.color || css("--sheetInk");
    ctx.save();
    ctx.lineCap = "round";
    layout(item).lines.forEach((line) => line.segs.forEach((sg) => {
      const p = sg.p, x = lineLeft(item, line) + sg.x, top = item.y + line.y, y = top + line.h / 2 + 0.32 * line.size;
      if (p.hl) { ctx.globalAlpha = 0.5; ctx.fillStyle = p.hl; ctx.fillRect(x - 1, top + 2, sg.w + 2, line.h - 4); ctx.globalAlpha = 1; }
      ctx.fillStyle = ctx.strokeStyle = p.color || base;
      ctx.font = fontOf(p);
      ctx.textBaseline = "alphabetic";
      ctx.fillText(sg.text, x, y);
      ctx.lineWidth = Math.max(1, p.size / 14);
      if (p.underline) line_(x, y + p.size * 0.12, x + sg.w);
      if (p.strike) line_(x, y - p.size * 0.28, x + sg.w);
    }));
    ctx.restore();
    return;
  }
  if (item.type === "sticker") return paintSticker(item);
  const p = item.points, size = item.size || 1, type = item.type;
  ctx.save();
  ctx.lineCap = ctx.lineJoin = "round";
  ctx.strokeStyle = item.color || (type === "marker" ? "#ffc400" : css("--sheetInk"));
  if (type === "marker") ctx.globalAlpha = 0.4;
  if (onePath(item)) {                 // ein Pfad: gleichmäßig und ohne Überlappung
    ctx.lineWidth = size * { marker: 18, pencil: 2, brush: 8, pen: 3 }[type];
    if (type === "pencil") ctx.globalAlpha = 0.6;
    if (item.dash) ctx.setLineDash([0.1, ctx.lineWidth * 2.5]);
    smoothPath(item.straight ? p : smoothPoints(p));
    ctx.stroke();
  } else {                             // Breite folgt dem Stiftdruck: als gefüllte, geglättete Form
    ctx.fillStyle = ctx.strokeStyle;
    fillInk(smoothPoints(p), (q) => size * (type === "brush" ? 10 * (0.1 + 1.8 * q.f) : 3 * (0.3 + 1.4 * q.f)));
  }
  ctx.restore();
}
const onePath = (i) => i.type === "marker" || i.type === "pencil" || i.dash || i.straight;

// ---------- Saubere Handschrift ----------
// Punkte leicht glätten (gleitender Mittelwert), Druck mit, Anfang und Ende bleiben
const smoothCache = new WeakMap();
function smoothPoints(p) {
  if (p.length < 3) return p;
  const hit_ = smoothCache.get(p);
  if (hit_ && hit_.n === p.length) return hit_.out;
  let out = p;
  for (let pass = 0; pass < 2; pass++) {
    out = out.map((q, i) => {
      if (i === 0 || i === out.length - 1) return q;
      const a = out[i - 1], b = out[i + 1];
      return { x: (a.x + 2 * q.x + b.x) / 4, y: (a.y + 2 * q.y + b.y) / 4, f: ((a.f ?? .5) + 2 * (q.f ?? .5) + (b.f ?? .5)) / 4 };
    });
  }
  smoothCache.set(p, { n: p.length, out });
  return out;
}
// Linie durch die Punkte mit weichen Kurven statt Ecken
function smoothPath(p) {
  ctx.beginPath();
  ctx.moveTo(p[0].x, p[0].y);
  if (p.length < 3) { p.forEach((q) => ctx.lineTo(q.x, q.y)); if (p.length === 1) ctx.lineTo(p[0].x + 0.01, p[0].y); return; }
  for (let i = 1; i < p.length - 1; i++) ctx.quadraticCurveTo(p[i].x, p[i].y, (p[i].x + p[i + 1].x) / 2, (p[i].y + p[i + 1].y) / 2);
  ctx.lineTo(p.at(-1).x, p.at(-1).y);
}
// Strich mit wechselnder Breite als eine geschlossene Fläche mit runden Enden
function fillInk(p, widthOf) {
  if (p.length === 1 || (p.length === 2 && Math.hypot(p[1].x - p[0].x, p[1].y - p[0].y) < 0.5)) {
    ctx.beginPath(); ctx.arc(p[0].x, p[0].y, widthOf(p[0]) / 2, 0, 7); ctx.fill(); return;
  }
  const left = [], right = [];
  p.forEach((q, i) => {
    const a = p[Math.max(0, i - 1)], b = p[Math.min(p.length - 1, i + 1)];
    let dx = b.x - a.x, dy = b.y - a.y;
    const len = Math.hypot(dx, dy) || 1, r = widthOf(q) / 2;
    dx /= len; dy /= len;
    left.push({ x: q.x - dy * r, y: q.y + dx * r });
    right.push({ x: q.x + dy * r, y: q.y - dx * r });
  });
  const curve = (pts) => {
    for (let i = 1; i < pts.length - 1; i++) ctx.quadraticCurveTo(pts[i].x, pts[i].y, (pts[i].x + pts[i + 1].x) / 2, (pts[i].y + pts[i + 1].y) / 2);
    ctx.lineTo(pts.at(-1).x, pts.at(-1).y);
  };
  const end = p.at(-1), start = p[0];
  ctx.beginPath();
  ctx.moveTo(left[0].x, left[0].y);
  curve(left);
  ctx.arc(end.x, end.y, widthOf(end) / 2, Math.atan2(left.at(-1).y - end.y, left.at(-1).x - end.x), Math.atan2(right.at(-1).y - end.y, right.at(-1).x - end.x), true);
  const back = [...right].reverse();
  ctx.lineTo(back[0].x, back[0].y);
  curve(back);
  ctx.arc(start.x, start.y, widthOf(start) / 2, Math.atan2(right[0].y - start.y, right[0].x - start.x), Math.atan2(left[0].y - start.y, left[0].x - start.x), true);
  ctx.closePath();
  ctx.fill();
}
// Neu zeichnen höchstens einmal pro Bild
let renderQueued = false;
function queueRender() {
  if (renderQueued) return;
  renderQueued = true;
  requestAnimationFrame(() => { renderQueued = false; render(); });
}

function paintSticker(item) {
  const { kind, x, y, s: zoom = 1, name } = item;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(zoom, zoom);
  ctx.strokeStyle = ctx.fillStyle = css("--sheetInk");
  ctx.lineWidth = 2;
  const box = (a, b, w, h) => ctx.strokeRect(a, b, w, h);
  const circle = (a, b, r, from = 0, to = 7) => { ctx.beginPath(); ctx.arc(a, b, r, from, to); ctx.stroke(); };
  if (kind === "Router") {
    circle(0, 0, 28);
    line(-18, 0, 18, 0); line(0, -18, 0, 18);
    line(12, -5, 18, 0); line(12, 5, 18, 0); line(-12, -5, -18, 0); line(-12, 5, -18, 0);
  }
  if (kind === "Switch") { box(-38, -16, 76, 32); for (let a = -30; a < 30; a += 12) box(a, -4, 8, 8); }
  if (kind === "PC") { box(-28, -28, 56, 38); line(0, 10, 0, 22); line(-16, 22, 16, 22); }
  if (kind === "Laptop") { box(-26, -22, 52, 34); line(-38, 22, 38, 22); line(-38, 22, -26, 12); line(38, 22, 26, 12); }
  if (kind === "Server") { box(-20, -30, 40, 60); [-18, -6, 6].forEach((b) => line(-12, b, 12, b)); circle(0, 20, 3); }
  if (kind === "Firewall") {
    box(-32, -24, 64, 48);
    [-8, 8].forEach((b) => line(-32, b, 32, b));
    line(0, -24, 0, -8); line(-16, -8, -16, 8); line(16, -8, 16, 8); line(0, 8, 0, 24);
  }
  if (kind === "Cloud") {
    ctx.beginPath();
    ctx.arc(-20, 6, 16, 1.57, 4.4); ctx.arc(-4, -8, 20, 3.4, 5.6); ctx.arc(20, 4, 18, 4.5, 1.57);
    ctx.closePath(); ctx.stroke();
  }
  if (kind === "Access Point") { box(-24, 8, 48, 16); line(0, 8, 0, -6); [10, 20].forEach((r) => circle(0, -8, r, 3.8, 5.6)); }
  if (kind === "Drucker") { box(-30, -6, 60, 26); box(-18, -28, 36, 22); box(-18, 10, 36, 20); }
  ctx.font = (name ? "600 " : "") + '14px "Segoe UI", sans-serif';
  ctx.textAlign = "center";
  ctx.textBaseline = "top";
  ctx.fillText(name || kind, 0, 34);
  ctx.font = '11px Consolas, "Courier New", monospace';
  ctx.globalAlpha = 0.85;
  infoLines(item).forEach((t, i) => ctx.fillText(t, 0, 53 + i * 13));
  ctx.restore();
}

function textStyle(i) {
  const size = i.size || 18;
  return { size, lh: Math.round(size * 1.33),
    font: `${i.italic ? "italic " : ""}${i.bold ? "bold " : ""}${size}px "${i.font || "Segoe UI"}", sans-serif` };
}

// Breite des Textkastens und Einzug einer Zeile je nach Ausrichtung
const layouts = new WeakMap();
const baseProps = (i) => ({ font: i.font || "Segoe UI", size: i.size || 18, bold: !!i.bold, italic: !!i.italic, underline: !!i.underline, strike: !!i.strike, color: "", hl: "" });
const fontOf = (p) => `${p.italic ? "italic " : ""}${p.bold ? "bold " : ""}${p.size}px "${p.font}", sans-serif`;
function propsAt(item, at) {
  const p = baseProps(item);
  (item.marks || []).forEach((m) => { if (at >= m.s && at < m.e) Object.assign(p, m.set); });
  return p;
}
// Zeilen und Abschnitte gleicher Formatierung samt Maßen
function layout(item) {
  if (layouts.has(item)) return layouts.get(item);
  paper.save();
  const lines = [];
  let at = 0, h = 0, w = 0;
  (item.text || "").split("\n").forEach((row) => {
    const segs = [], base = baseProps(item);
    let x = 0, size = row ? 0 : base.size;
    for (let i = 0; i < row.length;) {
      const p = propsAt(item, at + i), key = JSON.stringify(p);
      let j = i + 1;
      while (j < row.length && JSON.stringify(propsAt(item, at + j)) === key) j++;
      paper.font = fontOf(p);
      const width = paper.measureText(row.slice(i, j)).width;
      segs.push({ s: at + i, text: row.slice(i, j), p, x, w: width });
      x += width;
      size = Math.max(size, p.size);
      i = j;
    }
    lines.push({ start: at, segs, w: x, size, h: Math.round(size * 1.33), y: h });
    h += lines.at(-1).h;
    w = Math.max(w, x);
    at += row.length + 1;
  });
  paper.restore();
  const result = { lines, w, h };
  layouts.set(item, result);
  return result;
}
const boxWidth = (item) => Math.max(item.w || 0, layout(item).w);
const lineLeft = (item, line) => item.x + indent(item, boxWidth(item), line.w);

// Papier einer Seite: eigenes Papier oder das der letzten Seite davor, sonst das des Notizbuchs
const paperMaps = new WeakMap();
function specOf(p, n) {
  let map = paperMaps.get(p.items);
  if (!map) {
    map = {};
    p.items.forEach((i) => { if (i.type === "paper") map[Math.round(i.y / STEP)] = i; });
    paperMaps.set(p.items, map);
  }
  for (let m = n; m >= 0; m--) if (map[m]) return map[m];
  return p;
}
function setSheetPaper(n, template, margin) {
  remember(page.items);
  page.items = [...page.items.filter((i) => !(i.type === "paper" && Math.round(i.y / STEP) === n)), { type: "paper", y: n * STEP, template, margin }];
}

// Zeichenposition unter einem Punkt (unverdrehte Koordinaten) oder -1
function charIndexAt(item, pt) {
  const L = layout(item), line = L.lines.find((l) => pt.y >= item.y + l.y && pt.y < item.y + l.y + l.h);
  if (!line) return -1;
  paper.save();
  let x = lineLeft(item, line), found = -1;
  for (const sg of line.segs) {
    paper.font = fontOf(sg.p);
    for (let i = 0; i < sg.text.length && found < 0; i++) {
      const wide = paper.measureText(sg.text[i]).width;
      if (pt.x >= x && pt.x < x + wide) found = sg.s + i;
      x += wide;
    }
  }
  paper.restore();
  return found;
}
const wordAt = (item, idx) => {
  for (const m of item.text.matchAll(/\S+/g)) if (idx >= m.index && idx < m.index + m[0].length) return [m.index, m.index + m[0].length];
  return null;
};
// Rechtecke eines Zeichenbereichs (für Hervorhebung)
function spanRects(item, s, e) {
  const rects = [];
  paper.save();
  layout(item).lines.forEach((line) => line.segs.forEach((sg) => {
    const a = Math.max(s, sg.s), b = Math.min(e, sg.s + sg.text.length);
    if (a >= b) return;
    paper.font = fontOf(sg.p);
    const x0 = paper.measureText(sg.text.slice(0, a - sg.s)).width, x1 = paper.measureText(sg.text.slice(0, b - sg.s)).width;
    rects.push({ x: lineLeft(item, line) + sg.x + x0, y: item.y + line.y, w: x1 - x0, h: line.h });
  }));
  paper.restore();
  return rects;
}
const indent = (item, box, width) => item.align === "right" ? box - width : item.align === "center" ? (box - width) / 2 : 0;

// Blätter untereinander: W x H je Blatt, GAP Abstand
const SIDE = 200, W = 800, H = 1130, GAP = 20, STEP = H + GAP;
let k = 1, ox = 0, zoom = 1;
const cache = new WeakMap();
// Unverdrehter Rahmen eines Objekts: Mitte und Größe
function frame(item) {
  if (item.type === "text") {
    const w = boxWidth(item), h = layout(item).h;
    return { cx: item.x + w / 2, cy: item.y + h / 2, w, h };
  }
  if (item.type === "sticker") return { cx: item.x, cy: item.y, w: 90 * (item.s || 1), h: 90 * (item.s || 1) };
  const x = item.x ?? (W - item.w) / 2;
  return { cx: x + item.w / 2, cy: item.y + item.h / 2, w: item.w, h: item.h };
}
function unrotate(item, pt) {
  const f = frame(item), a = -item.rot * Math.PI / 180, dx = pt.x - f.cx, dy = pt.y - f.cy;
  return { x: f.cx + dx * Math.cos(a) - dy * Math.sin(a), y: f.cy + dx * Math.sin(a) + dy * Math.cos(a) };
}
function bounds(item) {
  if (item.type === "cable") {   // folgt den Geräten, daher nicht zwischenspeichern
    const e = cableEnds(item);
    return e ? [Math.min(e[0].y, e[1].y), Math.max(e[0].y, e[1].y)] : [-1e6, -1e6];
  }
  if (cache.has(item)) return cache.get(item);
  if (item.type === "paper") return [item.y, item.y + H];
  if (item.rot && item.type !== "note" && !item.points && !item.pts) {
    const f = frame(item), half = (item.rot % 180 ? f.w : f.h) / 2;
    return [f.cy - half, f.cy + half];
  }
  if (item.type === "note") return [item.y, item.y + item.h];
  if (item.type === "sticker") return [item.y - 35, item.y + 52 + infoLines(item).length * 13];
  if (item.type === "diagram" || item.type === "image" || item.type === "pic" || item.type === "shape" || item.type === "cell") return [item.y, item.y + item.h];
  const ys = item.points ? item.points.map((p) => p.y) : item.pts ? item.pts.map((p) => p.y) : [item.y, item.y + layout(item).h];
  const result = ys.reduce((r, y) => [Math.min(r[0], y), Math.max(r[1], y)], [Infinity, -Infinity]);
  if (item !== stroke && item !== curveDraft) cache.set(item, result);
  return result;
}

const line_ = (x1, y, x2) => line(x1, y, x2, y);
function line(x1, y1, x2, y2) {
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
}
function drawTemplate(top, spec = page) {
  const type = spec.template || "blank";
  ctx.save();
  ctx.translate(0, top);
  const tone = spec.tone || css("--line");   // Vorschau nutzt kräftigere Linien
  ctx.strokeStyle = tone;
  ctx.lineWidth = spec.tone ? (type === "grid" || type === "graph" ? 1.5 : 4) : 1;
  const rows = (gap, from = gap, to = H - 1) => { for (let y = from; y <= to; y += gap) line(0, y, W, y); };
  if (type === "lined") rows(32, 96);
  if (type === "grid") {
    rows(20);
    for (let x = 20; x < W; x += 20) line(x, 0, x, H);
  }
  if (type === "dots") {
    ctx.fillStyle = tone;
    for (let y = 24; y < H; y += 24) for (let x = 24; x < W; x += 24) ctx.fillRect(x - 1, y - 1, spec.tone ? 7 : 3, spec.tone ? 7 : 3);
  }
  if (type === "table") {
    for (let y = 80; y <= 1040; y += 48) line(40, y, 760, y);
    for (let x = 40; x <= 760; x += 180) line(x, 80, x, 1040);
  }
  if (type === "graph") {   // Koordinatensystem: 5-mm-Karos, Achsen mit Pfeil, Strich jeden Zentimeter
    const mm = W / 210, step = 5 * mm, cx = 21 * step, cy = 30 * step;   // A4: 210 mm breit; Achsen liegen auf Karolinien
    for (let x = cx % step; x < W; x += step) line(x, 0, x, H);
    for (let y = cy % step; y < H; y += step) line(0, y, W, y);
    ctx.strokeStyle = ctx.fillStyle = css("--sheetInk");
    ctx.lineWidth = spec.tone ? 6 : 1.6;
    line(30, cy, W - 24, cy);
    line(cx, H - 30, cx, 24);
    const head = (x, y, dx, dy) => {   // Pfeilspitze in Richtung (dx, dy)
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x - dx * 14 - dy * 6, y - dy * 14 - dx * 6);
      ctx.lineTo(x - dx * 14 + dy * 6, y - dy * 14 + dx * 6);
      ctx.closePath();
      ctx.fill();
    };
    head(W - 20, cy, 1, 0);
    head(cx, 20, 0, -1);
    if (!spec.tone) {
      ctx.lineWidth = 1.2;
      const cm = 10 * mm;
      for (let x = cx - cm; x > 40; x -= cm) line(x, cy - 5, x, cy + 5);
      for (let x = cx + cm; x < W - 40; x += cm) line(x, cy - 5, x, cy + 5);
      for (let y = cy - cm; y > 40; y -= cm) line(cx - 5, y, cx + 5, y);
      for (let y = cy + cm; y < H - 34; y += cm) line(cx - 5, y, cx + 5, y);
      ctx.font = "italic 17px Cambria, Georgia, serif";
      ctx.textBaseline = "top";
      ctx.textAlign = "right";
      ctx.fillText("x", W - 26, cy + 10);
      ctx.textAlign = "left";
      ctx.fillText("y", cx + 12, 18);
    }
  }
  if (type === "net") {
    ctx.fillStyle = tone;
    for (let y = 40; y < H; y += 40) for (let x = 40; x < W; x += 40) ctx.fillRect(x - 1, y - 1, spec.tone ? 7 : 3, spec.tone ? 7 : 3);
  }
  if (type === "mindmap") {
    const bubble = (x, y, rx, ry) => { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, 7); ctx.fillStyle = css("--sheet"); ctx.fill(); ctx.stroke(); };
    ctx.lineWidth = 2;
    const nodes = [[170, 250], [630, 250], [130, 565], [670, 565], [170, 880], [630, 880]];
    nodes.forEach(([x, y]) => line(400, 565, x, y));
    nodes.forEach(([x, y]) => bubble(x, y, 100, 55));
    bubble(400, 565, 140, 80);
  }
  if (spec.margin) {
    ctx.strokeStyle = "#d9534f";
    ctx.lineWidth = 1;
    line(80, 0, 80, H);
  }
  ctx.restore();
}

// Maßstab bei 100 %: Blatt mit Ablage passt in die Breite, auf dem Handy nur das Blatt
const fitScale = (w) => phone.matches ? (w - 16) / W : Math.min(1, w / (W + 2 * SIDE));
// Gezeichnet wird nur der sichtbare Ausschnitt, auch bei vielen Blättern
function render() {
  if (!page) return;
  const dpr = devicePixelRatio || 1, w = sheet.clientWidth, h = sheet.clientHeight;
  if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    canvas.style.height = h + "px";
  }
  k = fitScale(w) * zoom;
  // Nach dem letzten beschriebenen Blatt folgt immer ein leeres
  const count = sheetCount(page), contentW = (W + 2 * SIDE) * k;
  // Auf dem Handy füllt das Blatt die Breite; die Ablage daneben erreicht man erst nach dem Reinzoomen
  const wide = phone.matches ? zoom > 1.001 : contentW > w;
  $("#space").style.width = wide ? contentW + "px" : "0px";
  $("#space").style.height = Math.max(0, count * STEP * k - h) + "px";
  ox = wide ? SIDE * k - sheet.scrollLeft : (w - W * k) / 2;
  $("#zoomVal").textContent = Math.round(zoom * 100) + " %";
  const top = sheet.scrollTop / k, bottom = top + h / k;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(dpr * k, 0, 0, dpr * k, dpr * ox, -dpr * sheet.scrollTop);
  for (let n = Math.floor(top / STEP); n < count && n * STEP < bottom; n++) {
    ctx.fillStyle = css("--sheet");
    ctx.beginPath();
    ctx.roundRect(0, n * STEP, W, H, 6);
    ctx.shadowColor = "rgba(20,15,60,.3)";
    ctx.shadowBlur = 22 * dpr;
    ctx.shadowOffsetY = 5 * dpr;
    ctx.fill();
    ctx.shadowColor = "transparent";
    drawTemplate(n * STEP, specOf(page, n));
  }
  drawDates(top, bottom, count);
  cablesFirst(page.items).forEach((i) => {
    const [from, to] = bounds(i);
    if (i !== editor?.old && to >= top - 20 && from <= bottom + 20) paint(i);   // Text im Textfeld nicht doppelt zeichnen
  });
  drawNetOverlay();
  drawRichSel();
  if (tool === "line" && curveSel && page.items.includes(curveSel)) drawHandles(curveSel);
  if (tool === "shape" && shapeSel && page.items.includes(shapeSel)) drawShapeHandles(shapeSel);
  if (tool === "lasso") drawLasso();
  if (editor) placeEditor();   // Textfeld folgt Zoom und Scrollen
  if (cellEdit) placeCell();
}
sheet.onscroll = () => { render(); markPage(); };

// ---------- Zoom ----------
function setZoom(z, fx, fy) {
  z = Math.min(4, Math.max(0.5, z));
  if (Math.abs(z - zoom) < 0.001) return;
  const r = sheet.getBoundingClientRect();
  fx ??= r.width / 2;
  fy ??= r.height / 2;
  const lx = (fx - ox) / k, ly = (fy + sheet.scrollTop) / k;   // Punkt unter dem Zoom-Mittelpunkt bleibt stehen
  zoom = z;
  render();
  sheet.scrollTop = ly * k - fy;
  if (sheet.scrollWidth > sheet.clientWidth) sheet.scrollLeft = SIDE * k + lx * k - fx;
  render();
}
sheet.addEventListener("wheel", (e) => {
  if (!e.ctrlKey) return;
  e.preventDefault();
  const r = sheet.getBoundingClientRect();
  setZoom(zoom * Math.exp(-e.deltaY * 0.0015), e.clientX - r.left, e.clientY - r.top);
}, { passive: false });
// Zwei Finger: zoomen und verschieben
const touches = new Map();
let pinch = null;
canvas.addEventListener("pointerdown", (e) => {
  if (e.pointerType !== "touch") return;
  touches.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (touches.size === 2) {
    const [a, b] = [...touches.values()];
    pinch = { d: Math.hypot(a.x - b.x, a.y - b.y) || 1, z: zoom, mx: (a.x + b.x) / 2, my: (a.y + b.y) / 2 };
    cancelInput();
  }
});
canvas.addEventListener("pointermove", (e) => {
  if (!touches.has(e.pointerId)) return;
  touches.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (touches.size !== 2 || !pinch) return;
  const [a, b] = [...touches.values()], r = sheet.getBoundingClientRect(), mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
  setZoom(pinch.z * Math.hypot(a.x - b.x, a.y - b.y) / pinch.d, mx - r.left, my - r.top);
  sheet.scrollTop -= my - pinch.my;
  sheet.scrollLeft -= mx - pinch.mx;
  pinch.mx = mx;
  pinch.my = my;
});
const untouch = (e) => { touches.delete(e.pointerId); if (touches.size < 2) pinch = null; };
canvas.addEventListener("pointerup", untouch);
canvas.addEventListener("pointercancel", untouch);
