// ---------- Tabellen-Papier: echte Zellen zum Eintippen ----------
// Raster wie die Papiervorlage: 4 Spalten à 180, 20 Zeilen à 48 (erste Zeile = Kopfzeile, fett)
// Eine Zelle ist ein Eintrag { type: "cell", x, y, w, h, text } mit festem Platz im Raster.
const CELL = { x0: 40, y0: 80, w: 180, h: 48, cols: 4, rows: 20 };
let cellEdit = null;

// Zelle unter einem Punkt auf einem Tabellenblatt (oder null)
function cellAt(pt) {
  const n = Math.floor(pt.y / STEP);
  if (n < 0 || specOf(page, n).template !== "table") return null;
  const c = Math.floor((pt.x - CELL.x0) / CELL.w), r = Math.floor((pt.y - n * STEP - CELL.y0) / CELL.h);
  if (c < 0 || c >= CELL.cols || r < 0 || r >= CELL.rows) return null;
  return { n, r, c, x: CELL.x0 + c * CELL.w, y: n * STEP + CELL.y0 + r * CELL.h, w: CELL.w, h: CELL.h };
}
const cellItem = (cell) => page.items.find((i) => i.type === "cell" && i.x === cell.x && i.y === cell.y);
const isHeader = (item) => Math.round((item.y % STEP - CELL.y0) / CELL.h) === 0;

// Text in die Zelle umbrechen (höchstens 2 Zeilen, sonst mit … kürzen)
function cellLines(item) {
  ctx.font = `${isHeader(item) ? "600 " : ""}16px "Segoe UI", sans-serif`;
  const max = item.w - 14, words = item.text.split(/\s+/), lines = [""];
  for (const word of words) {
    const tryLine = lines.at(-1) ? lines.at(-1) + " " + word : word;
    if (ctx.measureText(tryLine).width <= max || !lines.at(-1)) lines[lines.length - 1] = tryLine;
    else lines.push(word);
  }
  if (lines.length > 2) { lines.length = 2; lines[1] += "…"; }
  return lines.map((l) => { while (ctx.measureText(l).width > max && l.length > 1) l = l.slice(0, -2) + "…"; return l; });
}
function paintCell(item) {
  if (cellEdit?.item === item) return;   // wird gerade bearbeitet
  ctx.save();
  if (isHeader(item)) { ctx.fillStyle = css("--line"); ctx.globalAlpha = 0.35; ctx.fillRect(item.x + 1, item.y + 1, item.w - 2, item.h - 2); ctx.globalAlpha = 1; }
  const lines = cellLines(item), lh = 19, top = item.y + item.h / 2 - (lines.length * lh) / 2 + lh * 0.72;
  ctx.fillStyle = item.color || css("--sheetInk");
  lines.forEach((l, i) => ctx.fillText(l, item.x + 7, top + i * lh));
  ctx.restore();
}

// Bearbeiten: Eingabefeld genau über der Zelle. Enter/Tab springen weiter wie in einer Tabelle.
function openCell(cell) {
  closeCell();
  const item = cellItem(cell);
  const field = el("input", "");
  field.className = "cellEdit" + (cell.r === 0 ? " head" : "");
  field.value = item ? item.text : "";
  field.spellcheck = !!$("#lang").value;
  cellEdit = { cell, item, field };
  sheet.append(field);
  placeCell();
  field.focus();
  field.select();
  render();
  field.onkeydown = (e) => {
    const go = (dr, dc) => {
      e.preventDefault();
      let r = cell.r + dr, c = cell.c + dc;
      if (c >= CELL.cols) { c = 0; r++; } else if (c < 0) { c = CELL.cols - 1; r--; }
      if (r >= 0 && r < CELL.rows) openCell({ ...cell, r, c, x: CELL.x0 + c * CELL.w, y: cell.n * STEP + CELL.y0 + r * CELL.h });
      else closeCell();
    };
    if (e.key === "Enter") go(e.shiftKey ? -1 : 1, 0);
    else if (e.key === "Tab") go(0, e.shiftKey ? -1 : 1);
    else if (e.key === "ArrowDown") go(1, 0);
    else if (e.key === "ArrowUp") go(-1, 0);
    else if (e.key === "Escape") { e.preventDefault(); cellEdit.field.value = cellEdit.item ? cellEdit.item.text : ""; closeCell(); }
    e.stopPropagation();   // Tastenkürzel der App nicht auslösen
  };
  field.onblur = () => setTimeout(() => { if (cellEdit?.field === field) closeCell(); });
}
function placeCell() {
  if (!cellEdit) return;
  const { cell, field } = cellEdit;
  Object.assign(field.style, {
    left: ox + sheet.scrollLeft + cell.x * k + "px", top: cell.y * k + "px",
    width: cell.w * k + "px", height: cell.h * k + "px", fontSize: 16 * k + "px", padding: `0 ${7 * k}px`,
  });
}
function saveCell() {
  if (!cellEdit) return;
  const { cell, item, field } = cellEdit, text = field.value.trim();
  if ((item ? item.text : "") === text) return;
  remember(page.items);
  const rest = page.items.filter((i) => i !== item && !(i.type === "cell" && i.x === cell.x && i.y === cell.y));
  const next = text ? { ...(item || {}), type: "cell", x: cell.x, y: cell.y, w: cell.w, h: cell.h, text, date: Date.now() } : null;
  page.items = next ? [...rest, next] : rest;
  cellEdit.item = next;   // zweimal speichern ändert nichts
}
function closeCell() {
  if (!cellEdit) return;
  saveCell();
  cellEdit.field.remove();
  cellEdit = null;
  render();
}
