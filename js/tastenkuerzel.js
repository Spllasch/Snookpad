// ---------- Tastenkürzel ----------
// Tastenkombination als Text, z. B. "Strg+Z"; Umschalt zählt nur bei Buchstaben, Ziffern und Sondertasten
function comboOf(e) {
  let key = e.key;
  if (["Control", "Shift", "Alt", "Meta", "AltGraph"].includes(key)) return "";
  if (key === "=") key = "+";
  if (key === " ") key = "Leertaste";
  const plain = key.length === 1 && !/[a-z0-9äöü]/i.test(key);
  if (key.length === 1) key = key.toUpperCase();
  return [e.ctrlKey || e.metaKey ? "Strg" : "", e.altKey ? "Alt" : "", e.shiftKey && !plain ? "Umschalt" : "", key].filter(Boolean).join("+");
}
const KEY_RUN = {
  pen: () => setTool("pen"), marker: () => setTool("marker"), line: () => setTool("line"), shape: () => setTool("shape"), snap: () => toggleSnap(), eraser: () => setTool("eraser"), lasso: () => setTool("lasso"),
  text: () => setTool("text"), note: () => setTool("note"), sticker: () => setTool("sticker"), net: () => setTool("net"),
  newItem: () => (!$("#write").hidden ? addPage() : newNote()), dark: () => actions.dark(),
  undo: () => actions.undo(), redo: () => actions.redo(), sidebar: () => actions.toggle(),
  zoomIn: () => setZoom(zoom * 1.25), zoomOut: () => setZoom(zoom * 0.8), zoomReset: () => setZoom(1), settings: () => openSettings(), search: () => openPalette(),
};
const WRITING_ONLY = new Set(["pen", "marker", "line", "shape", "snap", "lasso", "eraser", "text", "note", "sticker", "net", "undo", "redo", "sidebar", "zoomIn", "zoomOut", "zoomReset"]);
let recording = null;   // Aktion, deren Kürzel gerade aufgenommen wird
addEventListener("keydown", (e) => {
  if (recording || $("#pick").open || !$("#settings").hidden) return;
  if (e.target.matches?.("input, textarea, select") || e.target.isContentEditable) {
    if (e.key === "Escape") e.target.blur();
    return;
  }
  const combo = comboOf(e);
  if (!combo) return;
  if (richSel && e.ctrlKey && ["B", "I", "U"].includes(e.key.toUpperCase())) return;   // Wortformat hat Vorrang
  const id = Object.keys(settings.keys).find((k) => settings.keys[k] && settings.keys[k] === combo);
  if (!id || (WRITING_ONLY.has(id) && $("#write").hidden)) return;
  e.preventDefault();
  KEY_RUN[id]();
});
// Kürzel in den Tooltips der Knöpfe anzeigen
function showKeys() {
  const hint = (id) => settings.keys[id] ? ` (${settings.keys[id].replaceAll("+", " + ").replace("+  + ", "+ +")})` : "";
  document.querySelectorAll("[data-tool]").forEach((b) => (b.title = b.getAttribute("aria-label") + hint(b.dataset.tool)));
  [["undo", "Rückgängig"], ["redo", "Wiederholen"], ["toggle", "Seitenleiste", "sidebar"], ["zoomIn", "Vergrößern"], ["zoomOut", "Verkleinern"]].forEach(([el_, label, id]) => ($("#" + el_).title = label + hint(id || el_)));
}
