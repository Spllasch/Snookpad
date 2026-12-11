// ---------- Sticker: eingebaute und eigene in Ordnern ----------
let stickerFolder = "net", stickerChoice = null;
function askText(title, value, done, label = "Speichern") {
  const input = el("input", ""), go = () => { if (!input.value.trim()) return input.focus(); $("#pick").close(); done(input.value.trim()); };
  input.value = value;
  input.onkeydown = (e) => { if (e.key === "Enter") { e.preventDefault(); go(); } };
  $("#pick").replaceChildren(el("p", title), input, el("button", label, go), el("button", "Abbrechen", () => $("#pick").close()));
  $("#pick").showModal();
  input.select();
}
// Bild verkleinern und als Sticker speichern (höchstens 256 px)
function readSticker(file) {
  return new Promise((ok, fail) => {
    const url = URL.createObjectURL(file), img = new Image();
    img.onload = () => {
      const w0 = img.naturalWidth || 150, h0 = img.naturalHeight || 150, scale = Math.min(1, 256 / Math.max(w0, h0));
      const c = document.createElement("canvas");
      c.width = Math.max(1, Math.round(w0 * scale));
      c.height = Math.max(1, Math.round(h0 * scale));
      c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      ok({ id: Date.now() + Math.random(), name: file.name.replace(/\.[^.]+$/, ""), src: c.toDataURL("image/png"), w: c.width, h: c.height });
    };
    img.onerror = () => { URL.revokeObjectURL(url); fail(new Error("Bild nicht lesbar")); };
    img.src = url;
  });
}
function buildStickers() {
  const box = $("#stickers"), chips = el("div", ""), grid = el("div", ""), folders = [{ id: "net", name: "Netzwerk" }, ...stickerLib.folders];
  if (!folders.some((x) => x.id === stickerFolder)) stickerFolder = "net";
  chips.className = "chips";
  grid.className = "grid";
  folders.forEach((folder) => {
    const chip = el("button", folder.name, () => { stickerFolder = folder.id; buildStickers(); });
    chip.className = folder.id === stickerFolder ? "active" : "";
    if (folder.id !== "net") {
      chip.title = "Rechtsklick: umbenennen oder löschen";
      chip.oncontextmenu = (e) => {
        e.preventDefault();
        menu("Stickerordner", folder, () => { stickerLib.folders = stickerLib.folders.filter((x) => x !== folder); stickerFolder = "net"; save(); buildStickers(); }, () => { save(); buildStickers(); });
      };
    }
    chips.append(chip);
  });
  chips.append(el("button", "+ Ordner", () => askText("Neuer Stickerordner", "", (name) => {
    const folder = { id: "f" + Date.now(), name, items: [] };
    stickerLib.folders.push(folder);
    stickerFolder = folder.id;
    save();
    buildStickers();
  }, "Anlegen")));
  if (stickerFolder === "net") {
    [...$("#sticker").options].slice(1).forEach((o) => {
      const tile = preview(o.value, 84, 66, () => paintSticker({ kind: o.value, x: 42, y: 33 }), () => { stickerChoice = null; $("#sticker").value = o.value; buildStickers(); });
      tile.classList.toggle("active", !stickerChoice && o.value === ($("#sticker").value || "PC"));
      grid.append(tile);
    });
  } else {
    const folder = stickerLib.folders.find((x) => x.id === stickerFolder);
    folder.items.forEach((item) => {
      const tile = el("button", "", () => { stickerChoice = item; buildStickers(); }), img = new Image();
      img.src = item.src;
      img.alt = item.name;
      tile.className = "stile" + (stickerChoice === item ? " active" : "");
      tile.title = item.name + " (Rechtsklick: löschen)";
      tile.oncontextmenu = (e) => {
        e.preventDefault();
        ask(`Sticker „${item.name}“ löschen?`, [["Löschen", () => { folder.items = folder.items.filter((x) => x !== item); if (stickerChoice === item) stickerChoice = null; save(); buildStickers(); }]]);
      };
      tile.append(img);
      grid.append(tile);
    });
    const pick = el("input", ""), upload = el("button", "+ Hochladen", () => pick.click());
    pick.type = "file";
    pick.accept = "image/*";
    pick.multiple = true;
    pick.hidden = true;
    pick.onchange = async () => {
      for (const file of pick.files) { try { folder.items.push(await readSticker(file)); } catch { /* ungültige Datei überspringen */ } }
      stickerChoice = folder.items.at(-1) || stickerChoice;
      save();
      buildStickers();
    };
    upload.className = "stile upload";
    grid.append(upload, pick);
    if (!folder.items.length) grid.prepend(el("span", "Noch keine Sticker in diesem Ordner."));
  }
  box.replaceChildren(chips, grid);
}
function openPanel(key) {
  const panel = $("#panel");
  if (key === "sheet" && !panel.hidden && panel.dataset.key === key) return closePanel();
  panel.classList.toggle("bar", key !== "sheet");
  closeEditor();
  panel.dataset.key = key;
  panel.querySelectorAll("[data-for]").forEach((p) => (p.style.display = p.dataset.for.split(" ").includes(key) ? "" : "none"));
  if (key === "sticker") buildStickers();
  if (key === "shape") buildShapes();
  if (key === "lasso") { swatches($("#penColors"), INKS, "", recolorSelection); updateLassoHint(); }
  if (key === "net") { $("#netInfo").checked = settings.netInfo !== false; buildNetDevices(); updateNetHint(); }
  const kind = key === "marker" ? "marker" : "pen";
  if (["pen", "line", "marker", "shape"].includes(key))
    swatches($("#penColors"), kind === "marker" ? MARKERS : INKS, chosen[kind], (c) => { chosen[kind] = c; markTools(); if (key === "line") updateCurve({ color: c }); if (key === "shape") updateShape({ color: c }); });
  panel.hidden = false;
}
// Schließt das Blatt-Menü; die Optionsleiste des Werkzeugs bleibt sichtbar
const BARS = ["pen", "marker", "line", "shape", "eraser", "lasso", "sticker", "net"];
function closePanel() {
  const panel = $("#panel");
  panel.hidden = true;
  if (BARS.includes(tool)) openPanel(tool);
}
canvas.addEventListener("pointerdown", () => { if ($("#panel").dataset.key === "sheet" && !$("#panel").hidden) closePanel(); });

// ---------- Mermaid-Diagramme ----------
const TEMPLATES = {
  "Ablauf mit Entscheidung": `flowchart TD
  A([Start]) --> B[Schritt 1]
  B --> C{Frage?}
  C -- ja --> D[Schritt 2]
  C -- nein --> E[Schritt 3]
  D --> F([Ende])
  E --> F`,
  "Leere Kästen": `flowchart TD
  A["&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;"] --> B["&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;"]
  B --> C["&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;"]`,
  "Sequenzdiagramm": `sequenceDiagram
  Client->>Server: Anfrage
  Server-->>Client: Antwort`,
  "Mindmap": `mindmap
  root((Thema))
    Punkt 1
    Punkt 2
    Punkt 3`,
};

let loading = null;
function loadMermaid() {
  return (loading ||= new Promise((ok, fail) => {
    const script = document.createElement("script");
    script.src = "https://cdn.jsdelivr.net/npm/mermaid@11.4.1/dist/mermaid.min.js";
    script.onload = () => {
      mermaid.initialize({ startOnLoad: false, securityLevel: "strict", theme: "neutral",
        suppressErrorRendering: true, htmlLabels: false, flowchart: { htmlLabels: false } });
      ok();
    };
    script.onerror = () => { loading = null; script.remove(); fail(new Error("Mermaid konnte nicht geladen werden. Internetverbindung prüfen.")); };
    document.head.append(script);
  }));
}

// Wandelt den Code in ein Bild um, das mit der Notiz gespeichert wird
async function toImage(code) {
  await loadMermaid();
  const { svg } = await mermaid.render("m" + Date.now(), code);
  const holder = document.createElement("div");
  holder.innerHTML = svg;
  const node = holder.querySelector("svg");
  const [, , w, h] = node.getAttribute("viewBox").split(/[ ,]+/).map(Number);
  node.setAttribute("width", w);
  node.setAttribute("height", h);
  node.style.maxWidth = "";
  return { w, h, src: "data:image/svg+xml;charset=utf-8," + encodeURIComponent(new XMLSerializer().serializeToString(node)) };
}

const images = new Map();
function paintPic(item) {
  let image = images.get(item.src);
  if (!image) {
    image = new Image();
    image.onload = () => render();
    image.src = item.src;
    images.set(item.src, image);
  }
  if (image.complete) ctx.drawImage(image, item.x, item.y, item.w, item.h);
}
function paintDiagram(item) {
  if (!item.src) return;
  let image = images.get(item.src);
  if (!image) {
    image = new Image();
    image.onload = () => render();
    image.src = item.src;
    images.set(item.src, image);
  }
  if (!image.complete) return;
  const x = item.x ?? (W - item.w) / 2;
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(x - 12, item.y, item.w + 24, item.h);
  ctx.drawImage(image, x, item.y, item.w, item.h);
}

// Setzt das Diagramm auf das Blatt in der Bildschirmmitte
function editDiagram() {
  closePanel();
  const target = page;
  const n = Math.max(0, Math.floor((sheet.scrollTop + sheet.clientHeight / 2) / k / STEP));
  const old = page.items.find((i) => i.type === "diagram" && Math.floor(i.y / STEP) === n);
  const choice = el("select", ""), input = el("textarea", "");
  input.spellcheck = false;
  const info = el("p", "Texte im Code durch eigene ersetzen.");
  Object.keys(TEMPLATES).forEach((name) => choice.add(new Option(name)));
  choice.onchange = () => (input.value = TEMPLATES[choice.value]);
  input.value = old ? old.code : TEMPLATES[choice.value];
  const done = (items) => {
    remember(page.items);
    page.items = [...items, ...page.items.filter((i) => i !== old)];   // unter der Handschrift
    $("#pick").close();
    render();
  };
  const create = async () => {
    info.textContent = "Wird erstellt …";
    try {
      const { w, h, src } = await toImage(input.value);
      if (page !== target || !$("#pick").open) return;
      const scale = Math.min(1.5, (W - 80) / w, (H - 90) / h);
      done([{ type: "diagram", code: input.value, src, w: w * scale, h: h * scale, y: n * STEP + 60, date: Date.now() }]);
    } catch (e) {
      info.textContent = e.message.slice(0, 200);
    }
  };
  $("#pick").replaceChildren(choice, input, info, el("button", "Erstellen", create),
    ...(old ? [el("button", "Diagramm entfernen", () => done([]))] : []),
    el("button", "Abbrechen", () => $("#pick").close()));
  $("#pick").showModal();
}
