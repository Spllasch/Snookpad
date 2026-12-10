// ---------- Schreibfläche und Post-its ----------
let area = null, drag = null;
const noteAt = (p) => [...page.items].reverse().find((i) =>
  i.type === "note" && p.x >= i.x && p.x <= i.x + i.w && p.y >= i.y && p.y <= i.y + i.h);

// Geschrieben wird nur auf einem Post-it oder auf dem Papier
function areaAt(p) {
  const note = noteAt(p);
  if (note) return { id: note.id, x0: note.x, y0: note.y, x1: note.x + note.w, y1: note.y + note.h };
  const top = Math.floor(p.y / STEP) * STEP;
  if (p.x < 0 || p.x > W || p.y < 0 || p.y > top + H) return null;
  return { x0: 0, y0: top, x1: W, y1: top + H };
}
const inside = (p) => ({ ...p, x: Math.min(Math.max(p.x, area.x0), area.x1), y: Math.min(Math.max(p.y, area.y0), area.y1) });
const shift = (i, dx, dy) => i.pts
  ? { ...i, pts: i.pts.map((p) => ({ ...p, x: p.x + dx, y: p.y + dy })) }
  : i.points
  ? { ...i, points: i.points.map((p) => ({ ...p, x: p.x + dx, y: p.y + dy })) }
  : { ...i, x: i.x + dx, y: i.y + dy };

// Farben der Post-its: [hell, dunkel]
const NOTE_COLORS = {
  gelb: ["#fff1a8", "#5c5326"], rosa: ["#ffd9e2", "#5e3340"], blau: ["#d6e9ff", "#2b4262"],
  gruen: ["#d9f5d3", "#2f4f34"], lila: ["#e8ddff", "#403562"], orange: ["#ffe2bf", "#5e4228"],
};
const noteColor = (item) => (NOTE_COLORS[item.color] || NOTE_COLORS.gelb)[document.documentElement.classList.contains("dark") ? 1 : 0];
function paintNote(item) {
  const { x, y, w, h } = item, dark = document.documentElement.classList.contains("dark");
  const muted = dark ? "rgba(255,255,255,.5)" : "rgba(40,35,20,.38)";
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 10);
  ctx.fillStyle = noteColor(item);
  ctx.shadowColor = "rgba(20,15,60,.16)";   // weicher Schatten mit Abstand
  ctx.shadowBlur = 26;
  ctx.shadowOffsetY = 10;
  ctx.fill();
  ctx.shadowColor = "rgba(20,15,60,.2)";    // feiner Schatten direkt am Rand
  ctx.shadowBlur = 3;
  ctx.shadowOffsetY = 1;
  ctx.fill();
  ctx.shadowColor = "transparent";
  const shine = ctx.createLinearGradient(0, y, 0, y + h);   // leichter Glanz oben, etwas dunkler unten
  shine.addColorStop(0, dark ? "rgba(255,255,255,.06)" : "rgba(255,255,255,.45)");
  shine.addColorStop(0.35, "rgba(255,255,255,0)");
  shine.addColorStop(1, "rgba(0,0,0,.05)");
  ctx.fillStyle = shine;
  ctx.fill();
  ctx.clip();
  // Kopfzeile: Farbe links, Griff in der Mitte, Schließen rechts
  ctx.fillStyle = dark ? "rgba(255,255,255,.05)" : "rgba(60,50,10,.05)";
  ctx.fillRect(x, y, w, 30);
  ctx.fillStyle = dark ? "rgba(255,255,255,.08)" : "rgba(60,50,10,.08)";
  ctx.fillRect(x, y + 30, w, 1);
  ctx.fillStyle = muted;
  for (let a = -1; a <= 1; a++) for (let b = 0; b < 2; b++) {
    ctx.beginPath();
    ctx.arc(x + w / 2 + a * 7, y + 11.5 + b * 7, 1.6, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.beginPath();
  ctx.arc(x + 15, y + 15, 6.5, 0, Math.PI * 2);
  ctx.fillStyle = noteColor({ color: nextNoteColor(item) });
  ctx.fill();
  ctx.strokeStyle = muted;
  ctx.lineWidth = 1.2;
  ctx.stroke();
  ctx.lineWidth = 1.7;
  ctx.lineCap = "round";
  const cx = x + w - 15, cy = y + 15;
  line(cx - 4.5, cy - 4.5, cx + 4.5, cy + 4.5);
  line(cx + 4.5, cy - 4.5, cx - 4.5, cy + 4.5);
  // Ecke zum Größe ändern
  ctx.fillStyle = muted;
  [[6, 14], [10, 10], [14, 6], [10, 6], [6, 10], [6, 6]].forEach(([dx, dy]) => {
    ctx.beginPath();
    ctx.arc(x + w - dx, y + h - dy, 1.4, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.restore();
}
const nextNoteColor = (item) => { const names = Object.keys(NOTE_COLORS); return names[(names.indexOf(item.color || "gelb") + 1) % names.length]; };
function recolorNote(note) {
  remember(page.items);
  page.items = page.items.map((i) => i === note ? { ...note, color: nextNoteColor(note) } : i);
  render();
}

function deleteNote(note) {
  ask("Post-it samt Inhalt löschen?", [["Löschen", () => {
    remember(page.items);
    page.items = page.items.filter((i) => i !== note && i.on !== note.id);
    render();
  }]]);
}

// ---------- Kurven ----------
let curveSel = null, curveDraft = null, curveBase = null, curveEdit = null;
const bezier = (c, t) => {
  const u = 1 - t, [a, b, d, e] = c;
  return { x: u * u * u * a.x + 3 * u * u * t * b.x + 3 * u * t * t * d.x + t ** 3 * e.x, y: u * u * u * a.y + 3 * u * u * t * b.y + 3 * u * t * t * d.y + t ** 3 * e.y };
};
const poly = (item) => item.points || Array.from({ length: 25 }, (_, i) => bezier(item.pts, i / 24));
// Gleichmäßiger Bogen als Startform; die Anfasser machen daraus auch eine Welle
function arcControls(a, b) {
  const dx = b.x - a.x, dy = b.y - a.y, nx = -dy * 0.25, ny = dx * 0.25;
  return [{ x: a.x + dx / 3 + nx, y: a.y + dy / 3 + ny }, { x: a.x + 2 * dx / 3 + nx, y: a.y + 2 * dy / 3 + ny }];
}
const controls = (a, b, shape) => shape === "curve" ? arcControls(a, b)
  : [{ x: a.x + (b.x - a.x) / 3, y: a.y + (b.y - a.y) / 3 }, { x: a.x + 2 * (b.x - a.x) / 3, y: a.y + 2 * (b.y - a.y) / 3 }];
// Eigenschaften der gewählten Linie live ändern
function updateCurve(patch) {
  if (tool !== "line" || !curveSel || !page.items.includes(curveSel)) return;
  const next = { ...curveSel, ...patch };
  remember(page.items);
  page.items = page.items.map((i) => i === curveSel ? next : i);
  curveSel = next;
  render();
}
function paintCurve(item) {
  const [a, c1, c2, b] = item.pts, width = 3 * (item.size || 1);
  ctx.save();
  ctx.lineCap = ctx.lineJoin = "round";
  ctx.strokeStyle = item.color || css("--sheetInk");
  ctx.lineWidth = width;
  if (item.dash) ctx.setLineDash([0.1, width * 2.5]);
  ctx.beginPath();
  ctx.moveTo(a.x, a.y);
  ctx.bezierCurveTo(c1.x, c1.y, c2.x, c2.y, b.x, b.y);
  ctx.stroke();
  ctx.setLineDash([]);
  const head = (tip, from) => {   // abgerundete Pfeilspitze
    const angle = Math.atan2(tip.y - from.y, tip.x - from.x), size = 10 + width * 3;
    [-1, 1].forEach((side) => line(tip.x, tip.y, tip.x - size * Math.cos(angle + side * 0.5), tip.y - size * Math.sin(angle + side * 0.5)));
  };
  const far = (tip, list) => list.find((p) => Math.hypot(p.x - tip.x, p.y - tip.y) > 1) || tip;
  if (item.arrow) head(b, far(b, [c2, c1, a]));
  if (item.arrow === "both") head(a, far(a, [c1, c2, b]));
  ctx.restore();
}
function drawHandles(item) {
  const [a, c1, c2, b] = item.pts;
  ctx.save();
  ctx.strokeStyle = css("--accent");
  ctx.lineWidth = 1.5 / k;
  ctx.setLineDash([5 / k, 4 / k]);
  line(a.x, a.y, c1.x, c1.y);
  line(b.x, b.y, c2.x, c2.y);
  ctx.setLineDash([]);
  item.pts.forEach((p, i) => {
    ctx.beginPath();
    ctx.arc(p.x, p.y, 7 / k, 0, 7);
    ctx.fillStyle = i === 0 || i === 3 ? css("--accent") : "#fff";
    ctx.fill();
    ctx.stroke();
  });
  ctx.restore();
}

// ---------- Text per Rechtsklick bearbeiten ----------
let richSel = null;
const RICH_HL = ["#ffe14d", "#8ee06b", "#6fd0ff", "#ff8fc0", "#ffb066"];
function drawRichSel() {
  const item = richSel?.item;
  if (!item) return;
  if (!page.items.includes(item)) return richEnd();
  const f = frame(item);
  ctx.save();
  if (item.rot) { ctx.translate(f.cx, f.cy); ctx.rotate(item.rot * Math.PI / 180); ctx.translate(-f.cx, -f.cy); }
  ctx.strokeStyle = css("--accent");
  ctx.lineWidth = 1.5;
  ctx.setLineDash([6, 4]);
  ctx.strokeRect(item.x - 4, item.y - 4, f.w + 8, f.h + 8);
  ctx.setLineDash([]);
  ctx.fillStyle = "rgba(108,99,217,.30)";
  richSel.ranges.forEach(([s0, e0]) => spanRects(item, s0, e0).forEach((r) => ctx.fillRect(r.x - 1, r.y + 1, r.w + 2, r.h - 2)));
  ctx.restore();
}
function richEnd() {
  richSel = null;
  $("#rich").hidden = true;
  render();
}
const everyChar = (item, key, value) => richSel.ranges.length && richSel.ranges.every(([s0, e0]) => {
  for (let i = s0; i < e0; i++) if (!/\s/.test(item.text[i]) && propsAt(item, i)[key] !== value) return false;
  return true;
});
function applyRich(set) {
  if (!richSel.ranges.length) return;
  const item = richSel.item, next = { ...item, marks: [...(item.marks || []), ...richSel.ranges.map(([s0, e0]) => ({ s: s0, e: e0, set }))] };
  remember(page.items);
  page.items = page.items.map((i) => i === item ? next : i);
  richSel.item = next;
  syncRich();
  render();
}
function syncRich() {
  const item = richSel.item, first = richSel.ranges[0], p = first ? propsAt(item, first[0]) : baseProps(item);
  const font = $("#richFont"), size = $("#richSize");
  font.value = p.font;
  font.style.fontFamily = `"${p.font}"`;
  size.querySelector(".odd")?.remove();
  if (![...size.options].some((o) => Number(o.value) === p.size)) { const odd = new Option(Math.round(p.size * 10) / 10, p.size); odd.className = "odd"; size.add(odd); }
  size.value = p.size;
  STYLES.forEach((n) => $(`#rich [data-rs=${n}]`).classList.toggle("active", !!everyChar(item, n, true)));
  swatches($("#richColor"), INKS, p.color, (c) => applyRich({ color: c }));
  swatches($("#richHl"), RICH_HL, p.hl, (c) => applyRich({ hl: c }));
  $("#richInfo").textContent = richSel.ranges.length ? "" : "Wörter anklicken oder ziehen";
}
function openRich(x, y) {
  const box = $("#rich");
  if (!box.children.length) {
    const fonts = el("select", ""), sizes = el("select", "");
    fonts.id = "richFont"; sizes.id = "richSize";
    [...$("#font").options].forEach((o) => { const c = new Option(o.value, o.value); c.style.fontFamily = `"${o.value}"`; fonts.add(c); });
    [...$("#fsize").options].filter((o) => !o.className).forEach((o) => sizes.add(new Option(o.value, o.value)));
    fonts.onchange = () => applyRich({ font: fonts.value });
    sizes.onchange = () => applyRich({ size: Number(sizes.value) });
    const styles = [["bold", "F", "Fett"], ["italic", "K", "Kursiv"], ["underline", "U", "Unterstrichen"], ["strike", "D", "Durchgestrichen"]].map(([n, label, title]) => {
      const b = el("button", label, () => applyRich({ [n]: !everyChar(richSel.item, n, true) }));
      b.dataset.rs = n; b.title = title;
      b.style.cssText = n === "bold" ? "font-weight:700" : n === "italic" ? "font-style:italic" : n === "underline" ? "text-decoration:underline" : "text-decoration:line-through";
      return b;
    });
    const none = el("button", "ohne", () => applyRich({ hl: "" }));
    const reset = el("button", "Format entfernen", () => { const b = baseProps(richSel.item); applyRich({ ...b, hl: "", color: "" }); });
    const all = el("button", "Alle Wörter", () => { richSel.ranges = [...richSel.item.text.matchAll(/\S+/g)].map((m) => [m.index, m.index + m[0].length]); syncRich(); render(); });
    const edit = el("button", "Text ändern", () => { const item = richSel.item; richEnd(); setTool("text"); openEditor({ x: item.x + 1, y: item.y + 1 }); });
    const done = el("button", "Fertig", richEnd);
    done.className = "primary";
    const group = (label, ...c) => { const g = el("div", ""); g.className = "grp"; g.append(el("small", label), ...c); return g; };
    const colorBox = el("div", ""), hlBox = el("div", "");
    colorBox.id = "richColor"; hlBox.id = "richHl";
    colorBox.className = hlBox.className = "swatches";
    box.append(group("Schrift", fonts, sizes, ...styles), group("Farbe", colorBox), group("Markieren", hlBox, none), group("", all, reset, edit, done), el("small", ""));
    box.lastChild.id = "richInfo";
    box.onpointerdown = (e) => { if (e.target.closest("select,input")) return; e.preventDefault(); };
  }
  box.hidden = false;
  syncRich();
  const f = frame(richSel.item), r = canvas.getBoundingClientRect();
  const left = r.left + ox + (f.cx - f.w / 2) * k, above = r.top + (f.cy - f.h / 2) * k - sheet.scrollTop - box.offsetHeight - 14;
  box.style.left = Math.max(8, Math.min(left, innerWidth - box.offsetWidth - 8)) + "px";
  box.style.top = (above > 60 ? above : Math.min(r.top + (f.cy + f.h / 2) * k - sheet.scrollTop + 14, innerHeight - box.offsetHeight - 8)) + "px";
}
