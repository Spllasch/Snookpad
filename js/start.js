// ---------- Werkzeugleiste und Tasten ----------
function moveEraserCursor(e) {
  const c = $("#eraserCursor");
  c.hidden = tool !== "eraser" || e.pointerType === "touch";
  if (c.hidden) return;
  const d = Number($("#eraserSize").value) * 2;
  c.style.cssText = `width:${d}px;height:${d}px;left:${e.clientX}px;top:${e.clientY}px`;
}
canvas.addEventListener("pointermove", moveEraserCursor);
canvas.addEventListener("pointerenter", moveEraserCursor);
canvas.addEventListener("pointerleave", () => ($("#eraserCursor").hidden = true));
let lastTool = "pen";   // Werkzeug vor Sticker oder Post-it, danach geht es dorthin zurück
function setTool(name) {
  if (name !== "net") { pingSel = null; pingView = null; netPlace = null; if (netMode === "place") netMode = "move"; }
  if (!["sticker", "note"].includes(name) && name !== tool) lastTool = name;
  else if (!["sticker", "note"].includes(tool)) lastTool = tool;
  canvas.style.cursor = name === "eraser" ? "none" : name === "none" ? "grab" : "";
  $("#eraserCursor").hidden = true;
  $("#textbar").hidden = name !== "text";
  closeEditor();
  tool = name;
  closePanel();
  document.querySelectorAll("[data-tool]").forEach((b) => b.classList.toggle("active", b.dataset.tool === name));
}
const actions = {
  undo: () => step("undo", "redo"),
  redo: () => step("redo", "undo"),
  back: () => { closePanel(); showFolders(book); },
  newNote,
  toggle: () => ($("#side").hidden = !$("#side").hidden),
  dark: () => { settings.theme = document.documentElement.classList.contains("dark") ? "light" : "dark"; applySettings(); save(); },
};
// Nochmal auf das aktive Werkzeug klicken: kein Werkzeug mehr, Ziehen verschiebt dann nur das Blatt
document.querySelectorAll("[data-tool]").forEach((b) => (b.onclick = () => setTool(tool === b.dataset.tool ? "none" : b.dataset.tool)));
$("#diagram").onclick = editDiagram;
$("#netInfo").onchange = (e) => { settings.netInfo = e.target.checked; e.target.blur(); save(); render(); };
["medium"].forEach((id) => ($("#" + id).onchange = (e) => e.target.blur()));
$("#exportBtn").onclick = exportDialog;
$("#zoomIn").onclick = () => setZoom(zoom * 1.25);
$("#zoomOut").onclick = () => setZoom(zoom * 0.8);
$("#zoomVal").onclick = () => setZoom(1);
$("#zoomFit").onclick = () => setZoom(phone.matches ? 1 : (sheet.clientWidth - 40) / (W * fitScale(sheet.clientWidth)));
$("#eraserSize").oninput = () => ($("#eraserOut").textContent = $("#eraserSize").value + " px");
$("#paperBtn").onclick = () => {
  closePanel();
  const n = currentSheet(), now = specOf(page, n);
  paperDialog({ title: "Papier dieser Seite", template: now.template || "blank", margin: !!now.margin, scope: true, label: "Übernehmen", done: (r) => {
    if (r.all) {
      remember(page.items);
      page.items = page.items.filter((i) => i.type !== "paper");
      page.template = r.template;
      page.margin = r.margin;
    } else setSheetPaper(n, r.template, r.margin);
    refresh();
  } });
};
$("#arrow").addEventListener("change", () => updateCurve({ arrow: $("#arrow").value }));
$("#size").addEventListener("change", () => { updateCurve({ size: Number($("#size").value) }); updateShape({ size: Number($("#size").value) }); });
$("#lineStyle").addEventListener("change", () => { updateCurve({ dash: !!$("#lineStyle").value }); updateShape({ dash: !!$("#lineStyle").value }); });
$("#shapeFill").addEventListener("change", (e) => { updateShape({ fill: e.target.value }); e.target.blur(); });
// Auto-Form (Formerkennung) in der Stift-Leiste ein- und ausschalten, Taste G
function toggleSnap(on = !settings.shapeSnap) {
  settings.shapeSnap = on;
  $("#snap").checked = on;
  save();
}
$("#snap").onchange = (e) => { toggleSnap(e.target.checked); e.target.blur(); };
$("#shape").addEventListener("change", () => {
  if (curveSel) updateCurve({ shape: $("#shape").value, pts: [curveSel.pts[0], ...controls(curveSel.pts[0], curveSel.pts[3], $("#shape").value), curveSel.pts[3]] });
});
addEventListener("keydown", (e) => {   // Entf löscht die gewählte Linie, Strg + B/I/U formatiert gewählte Wörter
  if (e.target.matches?.("input, textarea, select") || e.target.isContentEditable) return;
  if ((e.key === "Delete" || e.key === "Backspace") && tool === "shape" && shapeSel) deleteShape();
  if (tool === "lasso" && !$("#write").hidden) {   // Auswahl: Entf, Strg + C / X / V / D
    const key = e.key.toLowerCase(), ctrl = e.ctrlKey || e.metaKey;
    if ((e.key === "Delete" || e.key === "Backspace") && selection.length) { e.preventDefault(); deleteSelection(); }
    else if (ctrl && key === "c" && selection.length) { e.preventDefault(); copySelection(); }
    else if (ctrl && key === "x" && selection.length) { e.preventDefault(); copySelection(true); }
    else if (ctrl && key === "v" && selClip) { e.preventDefault(); pasteItems(selClip); }
    else if (ctrl && key === "d" && selection.length) { e.preventDefault(); duplicateSelection(); }
  }
  if ((e.key === "Delete" || e.key === "Backspace") && tool === "line" && curveSel && page.items.includes(curveSel)) {
    remember(page.items);
    page.items = page.items.filter((i) => i !== curveSel);
    curveSel = null;
    render();
  }
  const style = e.ctrlKey && richSel && { b: "bold", i: "italic", u: "underline" }[e.key.toLowerCase()];
  if (style) { e.preventDefault(); $(`#rich [data-rs=${style}]`).click(); }
});
$("#homeBack").onclick = showHome;
$("#check").onmousedown = (e) => e.preventDefault();
$("#check").onclick = checkText;
$("#import").onclick = () => $("#file").click();
$("#file").onchange = (e) => {
  if (e.target.files[0]) importFile(e.target.files[0]);
  e.target.value = "";
};
[...$("#font").options].forEach((o) => (o.style.fontFamily = `"${o.value}"`));
$("#font").addEventListener("change", () => ($("#font").style.fontFamily = `"${$("#font").value}"`));
showFormat({ font: settings.font, size: settings.size });
markTools();
$("#lang").onchange = (e) => {
  e.target.blur();
  if (!editor) return;
  editor.field.lang = e.target.value || "de";
  editor.field.spellcheck = !!e.target.value;
  editor.field.focus();
};
["font", "fsize", "align"].forEach((id) => ($("#" + id).onchange = (e) => { e.target.blur(); applyFormat(); }));
document.querySelectorAll("[data-style]").forEach((b) => {
  b.onmousedown = (e) => e.preventDefault();   // Textfeld behält den Fokus
  b.onclick = () => { b.classList.toggle("active"); applyFormat(); };
});
$("#blatt").onclick = () => openPanel("sheet");
$("#delSheet").onclick = () => { closePanel(); ask("Das Blatt in der Bildschirmmitte löschen?", [["Löschen", deleteSheet]]); };
addEventListener("keydown", (e) => { if (e.key === "Escape") { if (recording) return; if (!$("#palette").hidden) return closePalette(); if (!$("#settings").hidden && !$("#pick").open) return closeSettings(); closePanel(); if (richSel) richEnd(); if (["sticker", "note"].includes(tool) && !$("#write").hidden) setTool(lastTool); if (shapeSel) { shapeSel = null; render(); } if (selection.length) { selection = []; updateLassoHint(); render(); } } });
Object.entries(actions).forEach(([id, run]) => ($("#" + id).onclick = run));
$("#search").oninput = showHome;
["pentype", "size", "lineStyle", "rubber", "arrow", "shape"].forEach((id) => ($("#" + id).onchange = (e) => e.target.blur()));
$("#sticker").onchange = (e) => {
  if (e.target.value) setTool("sticker");
  e.target.blur();
};
$("#template").onchange = $("#margin").onchange = (e) => {
  closeEditor();
  page.template = $("#template").value;
  page.margin = $("#margin").checked;
  e.target.blur();   // damit die Tastenkürzel wieder wirken
  save();
  render();
};

addEventListener("visibilitychange", () => { if (document.hidden) { closeEditor(); write(); } });

setTool("pen");
new ResizeObserver(() => { if (page && !$("#write").hidden) render(); }).observe(sheet);
// Handy: Seitenleiste liegt über dem Blatt und schließt nach der Auswahl einer Seite
$("#side").addEventListener("click", (e) => { if (phone.matches && e.target.closest(".thumb")) $("#side").hidden = true; });
$("#selDup").onclick = duplicateSelection;
$("#selCopy").onclick = () => copySelection();
$("#selCut").onclick = () => copySelection(true);
$("#selPaste").onclick = () => pasteItems(selClip);
$("#selDel").onclick = deleteSelection;
load();
// Als installierte App (PWA): offline verfügbar machen und Daten vor dem automatischen Löschen schützen
// Auto-Update: neue Version im Hintergrund laden und in einem ruhigen Moment übernehmen
// (direkt nach dem Start oder wenn die App in den Hintergrund geht; vorher wird immer gespeichert)
if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
  const started = Date.now(), hadWorker = !!navigator.serviceWorker.controller;
  let updateReady = false;
  const calm = () => active === null && !editor && !$("#pick").open;
  const takeUpdate = async () => { await write(); location.reload(); };
  navigator.serviceWorker.register("sw.js").then((reg) => {
    const check = () => reg.update().catch(() => {});
    setInterval(check, 30 * 60e3);
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "visible") check();
      else if (updateReady && calm()) takeUpdate();
    });
  }).catch(() => {});
  navigator.serviceWorker.addEventListener("controllerchange", () => {
    if (!hadWorker) return;   // erste Installation: nichts neu laden
    if (Date.now() - started < 15e3 && calm()) takeUpdate();
    else updateReady = true;
  });
  navigator.storage?.persist?.().catch(() => {});
}
// Kurzer Hinweis, wenn seit dem letzten Öffnen eine neue Version installiert wurde
function toast(text) {
  const t = el("div", text);
  t.className = "toast";
  document.body.append(t);
  setTimeout(() => { t.style.opacity = "0"; setTimeout(() => t.remove(), 500); }, 4500);
}
try {
  const before = localStorage.getItem("snookpad-version");
  if (before && before !== APP_VERSION) toast(`Snookpad wurde auf Version ${APP_VERSION} aktualisiert`);
  localStorage.setItem("snookpad-version", APP_VERSION);
} catch {}

// iPhone/iPad in Safari, noch nicht installiert: dezenter Hinweis, wie Snookpad offline verfügbar wird
// (✕ blendet ihn für immer aus; sonst verschwindet er nach 10 Sekunden und kommt höchstens einmal pro Woche)
(() => {
  const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  const installed = navigator.standalone || matchMedia("(display-mode: standalone)").matches;
  if (!ios || installed || !location.protocol.startsWith("http")) return;
  let last = 0;
  try { last = Number(localStorage.getItem("snookpad-ioshint") || 0); } catch {}
  if (last === -1 || Date.now() - last < 7 * 864e5) return;
  const remember = (v) => { try { localStorage.setItem("snookpad-ioshint", String(v)); } catch {} };
  setTimeout(() => {
    const bar = el("div", ""), close = el("button", "✕", () => { remember(-1); bar.remove(); });
    bar.className = "ioshint";
    close.setAttribute("aria-label", "Hinweis schließen");
    bar.innerHTML = `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12M8 7l4-4 4 4"/><path d="M6 11H5a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-8a1 1 0 0 0-1-1h-1"/></svg><span>Für Offline-Nutzung: <b>Teilen</b> → <b>Zum Home-Bildschirm</b></span>`;
    bar.append(close);
    document.body.append(bar);
    remember(Date.now());
    setTimeout(() => { bar.classList.add("out"); setTimeout(() => bar.remove(), 500); }, 10e3);
  }, 3e3);
})();
