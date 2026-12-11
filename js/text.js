// ---------- Text ----------
const STYLES = ["bold", "italic", "underline", "strike"];
const styleButton = (n) => $(`[data-style=${n}]`);
function readFormat() {
  const format = { font: $("#font").value, size: Number($("#fsize").value), color: $("#color").value, align: $("#align").value };
  STYLES.forEach((n) => (format[n] = styleButton(n).classList.contains("active")));
  return format;
}
function showFormat(item) {
  $("#font").value = item.font || "Segoe UI";
  const size = $("#fsize"), value = item.size || 18;
  size.querySelector(".odd")?.remove();   // krumme Größen nach dem Drehen anzeigen können
  if (![...size.options].some((o) => Number(o.value) === value)) {
    const odd = new Option(Math.round(value * 10) / 10, value);
    odd.className = "odd";
    size.add(odd);
  }
  size.value = value;
  $("#font").style.fontFamily = `"${$("#font").value}"`;
  $("#color").value = item.color || "";
  $("#align").value = item.align || "";
  textColors();
  STYLES.forEach((n) => styleButton(n).classList.toggle("active", !!item[n]));
}
function applyFormat() {
  if (!editor) return;
  const format = readFormat(), t = textStyle(format), field = editor.field;
  field.style.font = t.font;
  field.style.lineHeight = t.lh + "px";
  field.style.color = format.color || "var(--ink)";
  field.style.textDecoration = [format.underline && "underline", format.strike && "line-through"].filter(Boolean).join(" ");
  field.style.width = editor.max ? editor.max + "px" : Math.max(260, t.size * 16, editor.old?.w || 0, parseFloat(field.style.width) || 0) + "px";
  field.style.textAlign = format.align || "left";
  field.style.height = Math.max(96, t.lh * 4) + "px";
  field.focus();
}
function remapMarks(marks, a, b) {
  if (!marks?.length || a === b) return marks;
  let p = 0, q = 0;
  while (p < a.length && p < b.length && a[p] === b[p]) p++;
  while (q < a.length - p && q < b.length - p && a[a.length - 1 - q] === b[b.length - 1 - q]) q++;
  const delta = b.length - a.length, end = a.length - q;
  return marks.flatMap((m) => m.e <= p ? [m] : m.s >= end ? [{ ...m, s: m.s + delta, e: m.e + delta }] : []);
}
function closeEditor() {
  if (!editor) return;
  const { field, frame, old, x, y, on } = editor;
  editor = null;
  const last = correction(field.value);   // auch das letzte Wort korrigieren
  if (last) field.value = field.value.slice(0, -last.word.length) + last.fix;
  $("#hints").replaceChildren();
  const text = field.value.trimEnd(), format = readFormat();
  const w = parseFloat(field.style.width);
  frame.remove();
  const changed = old
    ? text !== old.text || old.x !== x || old.y !== y || (old.w && old.w !== w) || Object.entries(format).some(([key, v]) => (old[key] || "") !== (v || ""))
    : !!text.trim();
  if (changed) {
    const rest = page.items.filter((i) => i !== old);
    remember(page.items);
    page.items = text.trim() ? [...rest, { type: "text", x, y, text, w, on, ...format, marks: remapMarks(old?.marks, old?.text, text), date: old?.date || Date.now() }] : rest;
  }
  render();
}

function openEditor(pt) {
  const old = page.items.find((i) => i.type === "text" && hit(i, pt));
  const x = old ? old.x : pt.x, y = old ? old.y : pt.y;
  if (old) showFormat(old);
  const field = document.createElement("textarea");
  field.value = old ? old.text : "";
  field.spellcheck = !!$("#lang").value;   // Rechtschreibprüfung des Browsers
  field.lang = $("#lang").value || "de";
  field.oninput = (e) => autocorrect(field, e);
  field.wrap = "off";
  // Rahmen um das Textfeld: am Rand anfassen und verschieben
  const frame = el("div", "");
  frame.className = "tframe";
  // Griff zum Verschieben, nur auf Touch-Geräten sichtbar (am Rand ist es mit dem Finger zu schmal)
  const grip = el("div", "");
  grip.className = "tgrip";
  grip.append(icon("grip"));
  frame.append(field, grip);
  const handle = (e) => e.target === frame || e.target.closest(".tgrip");
  frame.onmousedown = (e) => { if (handle(e)) e.preventDefault(); };   // Textfeld behält den Fokus
  frame.onpointerdown = (e) => {
    if (!handle(e)) return;
    frame.setPointerCapture(e.pointerId);
    const start = { cx: e.clientX, cy: e.clientY, x: editor.x, y: editor.y };
    frame.onpointermove = (m) => {
      editor.x = start.x + (m.clientX - start.cx) / k;
      editor.y = start.y + (m.clientY - start.cy) / k;
      placeEditor();
    };
    frame.onpointerup = frame.onpointercancel = () => { frame.onpointermove = null; field.focus(); };
  };
  field.onblur = (e) => { if (!$("#textbar").contains(e.relatedTarget) && !e.relatedTarget?.closest(".picker")) closeEditor(); };
  field.onkeydown = (e) => {
    const name = e.ctrlKey && { b: "bold", i: "italic", u: "underline" }[e.key.toLowerCase()];
    if (name) { e.preventDefault(); styleButton(name).click(); }
  };
  sheet.append(frame);
  const on = old ? old.on : area?.id;
  const host = page.items.find((i) => i.type === "note" && i.id === on);
  editor = { field, frame, old, x, y, on, max: host ? host.w - 20 : 0 };
  placeEditor();
  applyFormat();
  if (old) render();   // alten Text ausblenden, solange er bearbeitet wird
}
// Rahmen so setzen, dass der Text genau an seiner Stelle auf dem Blatt steht
const FRAME_EDGE = 9;   // Innenabstand + Randbreite des Rahmens
function placeEditor() {
  const { frame, x, y } = editor;
  frame.style.left = ox + sheet.scrollLeft + (x - FRAME_EDGE) * k + "px";
  frame.style.top = (y - FRAME_EDGE) * k + "px";
  frame.style.transform = `scale(${k})`;
  // Griff bleibt unabhängig vom Zoom gleich groß; oben am Blatt rutscht er unter das Textfeld
  const grip = frame.querySelector(".tgrip");
  grip.style.transform = `scale(${1 / k})`;
  grip.classList.toggle("below", (y - FRAME_EDGE) * k < 40);
}
