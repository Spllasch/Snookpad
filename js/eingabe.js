// ---------- Eingabe
// Rechtsklick auf einen Text: einzelne Wörter markieren und formatieren
canvas.addEventListener("contextmenu", (e) => {
  e.preventDefault();
  closeEditor();
  const pt = point(e), item = [...page.items].reverse().find((i) => i.type === "text" && hit(i, pt));
  if (!item) {
    if (richSel) richEnd();
    if (tool === "net") return;
    const n = Math.max(0, Math.floor(pt.y / STEP));
    if (pt.x < -SIDE || pt.x > W + SIDE) return;
    return pageMenu(e.clientX, e.clientY, book.list.indexOf(section), section.list.indexOf(page), Math.min(n, usedSheets(page) - 1), pt);
  }
  const idx = charIndexAt(item, item.rot ? unrotate(item, pt) : pt), word = idx >= 0 ? wordAt(item, idx) : null;
  richSel = { item, ranges: word ? [word] : [] };
  openRich(e.clientX, e.clientY);
  render();
});
function point(e) {
  const r = canvas.getBoundingClientRect();
  return { x: (e.clientX - r.left - ox) / k, y: (e.clientY - r.top + sheet.scrollTop) / k, f: e.pointerType === "pen" ? e.pressure : 0.5 };
}

// Zeichnet der Finger? Automatisch: ja, bis auf diesem Gerät einmal ein Stift benutzt wurde
const fingerDraws = () => settings.finger === "on" || (settings.finger === "auto" && !settings.penSeen);
// Bedienelemente eines Post-its (Kopfzeile, Ecke) gehen auch mit dem Finger, wenn er sonst nur scrollt
function noteControlAt(at) {
  const n = noteAt(at);
  return !!n && (at.y < n.y + 30 || (at.x > n.x + n.w - 30 && at.y > n.y + n.h - 30));
}
const fingerScrolls = (e) => e.pointerType === "touch" && !fingerDraws() && !noteControlAt(point(e));

// Finger scrollt, aber nicht während der Stift schreibt (Handballen)
let finger = null, downType = "mouse", itemsAtDown = null;
canvas.addEventListener("pointerdown", (e) => {
  downType = e.pointerType;
  if (active === null) itemsAtDown = page.items;
  if (e.pointerType === "pen" && !settings.penSeen) { settings.penSeen = true; save(); }
  if (active === null && fingerScrolls(e)) finger = { id: e.pointerId, x: e.clientX, y: e.clientY };
});
canvas.addEventListener("pointermove", (e) => {
  if (!finger || e.pointerId !== finger.id || active !== null || touches.size > 1) return;
  sheet.scrollTop += finger.y - e.clientY;
  sheet.scrollLeft += finger.x - e.clientX;
  finger.x = e.clientX;
  finger.y = e.clientY;
});
const unfinger = (e) => { if (finger && e.pointerId === finger.id) finger = null; };
canvas.addEventListener("pointerup", unfinger);
canvas.addEventListener("pointercancel", unfinger);
// Zweiter Finger beim Zeichnen mit dem Finger: Strich verwerfen, stattdessen zoomen
function cancelInput() {
  if (active === null || downType !== "touch") return;
  try { canvas.releasePointerCapture(active); } catch {}
  if (itemsAtDown) page.items = itemsAtDown;
  pan = netDrag = drag = stroke = curveDraft = curveEdit = curveBase = shapeDrag = lassoPath = selDrag = null;
  if (richSel) richSel.drag = null;
  active = null;
  render();
}

canvas.onpointerdown = (e) => {
  if (fingerScrolls(e) || (e.pointerType === "touch" && touches.size > 1) || e.button !== 0 || active !== null) return;
  e.preventDefault();
  closeEditor();
  const at = point(e), note = noteAt(at);
  if (richSel) {   // Wörter auswählen
    const item = richSel.item, idx = charIndexAt(item, item.rot ? unrotate(item, at) : at), word = idx >= 0 ? wordAt(item, idx) : null;
    if (!word) return richEnd();
    const more = e.ctrlKey || e.shiftKey;
    richSel.drag = { word, base: more ? richSel.ranges : [] };
    richSel.ranges = [...richSel.drag.base, word];
    active = e.pointerId;
    canvas.setPointerCapture(active);
    before = page.items;
    syncRich();
    return render();
  }
  if (note) {   // Bedienelemente wirken mit jedem Werkzeug
    const right = at.x > note.x + note.w - 30, head = at.y < note.y + 30;
    if (right && head) return deleteNote(note);
    if (head && at.x < note.x + 30) return recolorNote(note);   // Farbpunkt: nächste Farbe
    const mode = right && at.y > note.y + note.h - 30 ? "size" : head || tool === "note" ? "move" : null;
    if (mode) {
      active = e.pointerId;
      canvas.setPointerCapture(active);
      before = page.items;
      drag = { note, start: at, mode };
      return;
    }
  }
  if (tool === "shape") return shapeDown(e, at);
  if (tool === "lasso") return lassoDown(e, at);
  if (tool === "none") {   // kein Werkzeug: Blatt mit gedrückter Maus verschieben
    active = e.pointerId;
    canvas.setPointerCapture(active);
    pan = { x: e.clientX, y: e.clientY, left: sheet.scrollLeft, top: sheet.scrollTop, at };
    canvas.style.cursor = "grabbing";
    return;
  }
  if (tool === "note") {
    const size = 240, box = noteBounds({ w: size, h: size });
    const x = Math.min(Math.max(at.x - size / 2, box.x0), box.x1), y = Math.min(Math.max(at.y - size / 2, box.y0), box.y1);
    remember(page.items);
    page.items = [...page.items, { type: "note", id: Date.now(), x, y, w: size, h: size }];
    setTool(["eraser", "none"].includes(lastTool) ? "pen" : lastTool);   // auf dem neuen Zettel direkt schreiben
    return render();
  }
  if (tool === "net") return netDown(e, at);
  if (tool === "line") {
    if (curveSel && !page.items.includes(curveSel)) curveSel = null;
    const near = curveSel ? curveSel.pts.findIndex((p) => Math.hypot(p.x - at.x, p.y - at.y) < 14 / k) : -1;
    if (near >= 0) {   // Anfasser ziehen
      area = areaAt(curveSel.pts[near]) || { x0: -1e5, y0: -1e5, x1: 1e5, y1: 1e5 };
      curveEdit = near; curveBase = curveSel;
    } else {
      const found = [...page.items].reverse().find((i) => i.type === "curve" && hit(i, at));
      if (found) { curveSel = found; return render(); }
      area = areaAt(at);
      if (!area) { curveSel = null; return render(); }
      curveDraft = { type: "curve", pts: [at, at, at, at], size: Number($("#size").value), dash: !!$("#lineStyle").value, arrow: $("#arrow").value, shape: $("#shape").value, color: chosen.pen, on: area.id, date: Date.now() };
      curveSel = curveDraft;
    }
    active = e.pointerId;
    canvas.setPointerCapture(active);
    before = page.items;
    if (curveDraft) page.items = [...page.items, curveDraft];
    return render();
  }
  if (tool === "text" && cellAt(at)) return openCell(cellAt(at));   // Tabellenblatt: in die Zelle schreiben
  area = areaAt(at);
  if (!area && tool !== "eraser") return;
  if (tool === "text") return openEditor(at);
  if (tool === "sticker") {
    const { x, y } = point(e);
    remember(page.items);
    const pic = stickerChoice, fit = pic && 120 / Math.max(pic.w, pic.h);
    page.items = [...page.items, pic
      ? { type: "pic", on: area.id, date: Date.now(), src: pic.src, w: pic.w * fit, h: pic.h * fit, x: x - pic.w * fit / 2, y: y - pic.h * fit / 2 }
      : { type: "sticker", on: area.id, date: Date.now(), kind: $("#sticker").value || "PC", x, y, ...newDevice($("#sticker").value || "PC", page.items) }];
    // Nach dem Platzieren zurück zum vorherigen Werkzeug; mit gedrückter Umschalttaste mehrere setzen
    if (!e.shiftKey) setTool(lastTool);
    return render();
  }
  active = e.pointerId;
  canvas.setPointerCapture(active);
  before = page.items;
  if (tool === "eraser") return erase(point(e));
  stroke = {
    date: Date.now(),
    on: area?.id,
    color: chosen[tool === "marker" ? "marker" : "pen"],
    type: tool === "marker" ? "marker" : $("#pentype").value,
    size: Number($("#size").value),
    dash: !!$("#lineStyle").value,
    straight: tool === "line",
    points: [point(e)],
  };
  page.items = [...page.items, stroke];
  paint(stroke);
};

let pan = null;
// Erlaubter Bereich für die linke obere Ecke eines Post-its
function noteBounds(note) {
  const bottom = sheetCount(page) * STEP - GAP;
  return { x0: -SIDE + 10, x1: W + SIDE - 10 - note.w, y0: 0, y1: Math.max(0, bottom - note.h) };
}
canvas.onpointermove = (e) => {
  if (e.pointerId !== active) return;
  if (pan) {
    sheet.scrollLeft = pan.left - (e.clientX - pan.x);
    sheet.scrollTop = pan.top - (e.clientY - pan.y);
    return;
  }
  if (netDrag) return netMove(e);
  if (shapeDrag) return shapeMove(e);
  if (lassoPath || selDrag) return lassoMove(e);
  if (richSel?.drag) {
    const item = richSel.item, p = point(e), idx = charIndexAt(item, item.rot ? unrotate(item, p) : p), word = idx >= 0 ? wordAt(item, idx) : null;
    if (word) { const a = richSel.drag.word; richSel.ranges = [...richSel.drag.base, [Math.min(a[0], word[0]), Math.max(a[1], word[1])]]; syncRich(); render(); }
    return;
  }
  if (curveDraft || curveEdit !== null) {
    const p = inside(point(e));
    if (curveDraft) { const a = curveDraft.pts[0]; curveDraft.pts = [a, ...controls(a, p, curveDraft.shape), p]; }
    else {
      const next = { ...curveBase, pts: curveBase.pts.map((q, i) => i === curveEdit ? p : q) };
      page.items = before.map((i) => i === curveBase ? next : i);
      curveSel = next;
    }
    return render();
  }
  if (drag) {
    const p = point(e), dx = p.x - drag.start.x, dy = p.y - drag.start.y;
    if (Math.hypot(dx, dy) < 4) return;
    const { note, mode } = drag, box = noteBounds(note), clamp = (v, a, b) => Math.min(Math.max(v, a), b);
    if (mode === "size") {   // höchstens bis zum Rand der Ablage bzw. zum Ende des letzten Blatts
      const w = clamp(note.w + dx, 100, Math.min(600, W + SIDE - 10 - note.x)), h = clamp(note.h + dy, 80, Math.min(600, box.y1 + note.h - note.y));
      page.items = before.map((i) => i === note ? { ...i, w, h } : i);
    } else {   // Post-it bleibt neben bzw. auf den vorhandenen Blättern
      const mx = clamp(note.x + dx, box.x0, box.x1) - note.x, my = clamp(note.y + dy, box.y0, box.y1) - note.y;
      page.items = before.map((i) => i === note || i.on === note.id ? shift(i, mx, my) : i);
    }
    return render();
  }
  if (tool === "eraser") return erase(point(e));
  if (!stroke) return;
  if (stroke.straight) { stroke.points[1] = inside(point(e)); return render(); }
  const events = e.getCoalescedEvents?.() ?? [];
  (events.length ? events : [e]).forEach((ev) => {
    const q = inside(point(ev)), last = stroke.points.at(-1), soft = [0, 0.35, 0.6][settings.smooth];
    stroke.points.push(soft ? { ...q, x: last.x + (q.x - last.x) * (1 - soft), y: last.y + (q.y - last.y) * (1 - soft) } : q);
  });
  queueRender();
};

canvas.onpointerup = canvas.onpointercancel = (e) => {
  if (e.pointerId !== active) return;
  if (pan) {
    // ohne Werkzeug: kurzer Klick in eine Tabellenzelle öffnet sie zum Schreiben
    const tap = Math.hypot(e.clientX - pan.x, e.clientY - pan.y) < 6, cell = tap && cellAt(pan.at);
    pan = null; active = null; canvas.style.cursor = tool === "none" ? "grab" : "";
    if (cell) openCell(cell);
    return;
  }
  if (netDrag) { const d = netDrag; netDrag = null; active = null; return netUp(d, e); }
  if (shapeDrag) return shapeUp();
  if (lassoPath || selDrag) return lassoUp();
  if (richSel?.drag) { richSel.drag = null; active = null; return; }
  if (curveDraft && Math.hypot(curveDraft.pts[3].x - curveDraft.pts[0].x, curveDraft.pts[3].y - curveDraft.pts[0].y) < 8) { page.items = before; curveSel = null; }
  curveDraft = curveEdit = curveBase = null;
  if (stroke && settings.shapeSnap && !stroke.straight) {   // Formerkennung: Strich durch saubere Linie oder Form ersetzen
    const better = recognize(stroke);
    if (better) page.items = page.items.map((i) => i === stroke ? better : i);
  }
  if (page.items !== before) remember(before);
  drag = null;
  active = stroke = null;
  render();
};
