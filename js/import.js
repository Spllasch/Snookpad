// ---------- Dateiimport ----------
const CDN = "https://cdn.jsdelivr.net/npm/";
const scripts = {};
const library = (url) => (scripts[url] ||= new Promise((ok, fail) => {
  const tag = document.createElement("script");
  tag.src = url;
  tag.onload = ok;
  tag.onerror = () => { delete scripts[url]; tag.remove(); fail(new Error("Bibliothek nicht geladen. Internetverbindung prüfen.")); };
  document.head.append(tag);
}));

async function readPdf(data) {
  const base = CDN + "pdfjs-dist@6.2.108/legacy/build/";
  const pdfjs = await import(base + "pdf.min.mjs");
  pdfjs.GlobalWorkerOptions.workerSrc = base + "pdf.worker.min.mjs";
  const doc = await pdfjs.getDocument({ data }).promise;
  if (doc.numPages > 50) throw new Error("Höchstens 50 Seiten pro PDF.");
  const items = [];
  for (let n = 0; n < doc.numPages; n++) {
    const source = await doc.getPage(n + 1), one = source.getViewport({ scale: 1 });
    const scale = Math.min((W - 24) / one.width, (H - 24) / one.height);
    const view = source.getViewport({ scale: scale * 1.5 }), target = document.createElement("canvas");
    target.width = view.width;
    target.height = view.height;
    await source.render({ canvas: target, canvasContext: target.getContext("2d"), viewport: view }).promise;
    items.push({ type: "image", src: target.toDataURL("image/jpeg", 0.85), w: one.width * scale, h: one.height * scale, y: n * STEP + 12 });
  }
  return items;
}

// Word, Excel, PowerPoint: Inhalt als bearbeitbare Textfelder, ein Block je Abschnitt
function textItems(blocks, font, size) {
  const items = [], base = { type: "text", font, size, x: 40, w: 720 };
  const perSheet = Math.floor((H - 120) / textStyle(base).lh);
  paper.save();
  paper.font = textStyle(base).font;
  const wrap = (row) => {
    const out = [];
    while (paper.measureText(row).width > 720) {
      let end = row.length;
      while (paper.measureText(row.slice(0, end)).width > 720) end--;
      const space = row.lastIndexOf(" ", end);
      if (space > end / 2) end = space;
      out.push(row.slice(0, end));
      row = row.slice(end).trimStart();
    }
    return [...out, row];
  };
  let sheetNo = 0;
  blocks.forEach((block) => {
    const rows = block.trimEnd().split("\n").flatMap(wrap);
    for (let i = 0; i < rows.length; i += perSheet, sheetNo++) {
      const text = rows.slice(i, i + perSheet).join("\n");
      if (text.trim()) items.push({ ...base, text, y: sheetNo * STEP + 60, date: Date.now() });
    }
  });
  paper.restore();
  return items;
}

async function readFile(file) {
  const type = file.name.split(".").pop().toLowerCase(), data = await file.arrayBuffer();
  if (type === "pdf") return readPdf(data);
  if (type === "docx") {
    await library(CDN + "mammoth@1.11.0/mammoth.browser.min.js");
    const { value } = await mammoth.extractRawText({ arrayBuffer: data });
    return textItems([value.replace(/\n\n/g, "\n")], "Calibri", 16);
  }
  if (["xlsx", "xls", "csv"].includes(type)) {
    await library("https://cdn.sheetjs.com/xlsx-0.20.3/package/dist/xlsx.full.min.js");
    const workbook = XLSX.read(data);
    return textItems(workbook.SheetNames.map((name) => {
      const rows = XLSX.utils.sheet_to_json(workbook.Sheets[name], { header: 1, raw: false, defval: "" });
      const widths = [];
      rows.forEach((r) => r.forEach((c, i) => (widths[i] = Math.max(widths[i] || 0, String(c).length))));
      return name + "\n\n" + rows.map((r) => r.map((c, i) => String(c).padEnd(widths[i])).join(" | ")).join("\n");
    }), "Consolas", 12);
  }
  if (type === "pptx") {
    await library(CDN + "jszip@3.10.1/dist/jszip.min.js");
    const zip = await JSZip.loadAsync(data);
    const number = (name) => Number(name.match(/\d+/)[0]);
    const names = Object.keys(zip.files).filter((n) => /^ppt\/slides\/slide\d+\.xml$/.test(n)).sort((a, b) => number(a) - number(b));
    const slides = await Promise.all(names.map(async (name, i) => {
      const xml = new DOMParser().parseFromString(await zip.file(name).async("string"), "application/xml");
      const rows = [...xml.getElementsByTagName("a:p")].map((p) => [...p.getElementsByTagName("a:t")].map((t) => t.textContent).join(""));
      return "Folie " + (i + 1) + "\n\n" + rows.filter(Boolean).join("\n");
    }));
    return textItems(slides, "Calibri", 18);
  }
  throw new Error("Dieses Format wird nicht unterstützt (.doc und .ppt vorher neu speichern).");
}

// Jede Datei wird ein neues Notizbuch im aktuellen Ordner
async function importFile(file) {
  closeEditor();
  const folder = section, owner = book;
  $("#state").textContent = "Importiert …";
  try {
    const items = await readFile(file);
    if (!items.length) throw new Error("In der Datei wurde kein Inhalt gefunden.");
    folder.list.push({ ...newPage(1), name: file.name, items });
    openAt(owner, owner.list.indexOf(folder), folder.list.length - 1);
  } catch (e) {
    $("#state").textContent = "";
    ask("Import fehlgeschlagen: " + e.message.slice(0, 160), []);
  }
}
