// ---------- Export: PDF und Word (.docx), ohne Internet ----------
const enc = new TextEncoder();
function b64bytes(dataUrl) {
  const bin = atob(dataUrl.split(",")[1]), out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}
function download(bytes, name, type) {
  const link = el("a", "");
  link.href = URL.createObjectURL(new Blob([bytes], { type }));
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 5000);
}
const safeName = (t) => (t || "Notizen").replace(/[^\p{L}\p{N} ._-]+/gu, "").trim() || "Notizen";
// Seiten mit Inhalt (leere Seite am Ende gehört nicht dazu)
function usedSheets(p) {
  let last = (p.sheets || 1) - 1;
  p.items.forEach((i) => { if (i.type !== "paper") last = Math.max(last, Math.floor(bounds(i)[0] / STEP)); });
  return last + 1;
}
// Bilder (PDF-Seiten, Diagramme, Sticker) vorher vollständig laden
function preload(p) {
  return Promise.all(p.items.filter((i) => i.src).map((i) => new Promise((ok) => {
    let img = images.get(i.src);
    if (!img) { img = new Image(); img.src = i.src; images.set(i.src, img); }
    if (img.complete) return ok();
    img.addEventListener("load", ok, { once: true });
    img.addEventListener("error", ok, { once: true });
  })));
}
// Seite als JPEG auf weißem Papier mit dunkler Schrift, unabhängig vom Design
async function sheetImages(p, sheets) {
  await preload(p);
  const root = document.documentElement, wasDark = root.classList.contains("dark");
  root.classList.remove("dark");
  root.style.setProperty("--sheet", "#ffffff");
  root.style.setProperty("--sheetInk", "#1a1c2a");
  const out = sheets.map((n) => {
    const c = document.createElement("canvas");
    c.width = 1600;
    c.height = Math.round(1600 * H / W);
    drawThumb(c, p, n);
    return { n, data: b64bytes(c.toDataURL("image/jpeg", 0.9)), w: c.width, h: c.height };
  });
  root.style.removeProperty("--sheetInk");
  root.style.removeProperty("--sheet");
  root.classList.toggle("dark", wasDark);
  applySettings();
  return out;
}

function buildPdf(pages) {
  const chunks = [], offsets = [];
  let size = 0;
  const push = (part) => { const b = typeof part === "string" ? enc.encode(part) : part; chunks.push(b); size += b.length; };
  const obj = (id, body, stream) => {
    offsets[id] = size;
    push(`${id} 0 obj\n${body}\n`);
    if (stream) { push("stream\n"); push(stream); push("\nendstream\n"); }
    push("endobj\n");
  };
  const PW = 595.28, PH = 841.89, kids = pages.map((_, i) => `${3 + i * 3} 0 R`).join(" ");
  push("%PDF-1.4\n%\xE2\xE3\xCF\xD3\n");
  obj(1, "<< /Type /Catalog /Pages 2 0 R >>");
  obj(2, `<< /Type /Pages /Kids [${kids}] /Count ${pages.length} >>`);
  pages.forEach((pg, i) => {
    const id = 3 + i * 3, draw = enc.encode(`q ${PW} 0 0 ${PH} 0 0 cm /Im0 Do Q`);
    obj(id, `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PW} ${PH}] /Resources << /XObject << /Im0 ${id + 2} 0 R >> >> /Contents ${id + 1} 0 R >>`);
    obj(id + 1, `<< /Length ${draw.length} >>`, draw);
    obj(id + 2, `<< /Type /XObject /Subtype /Image /Width ${pg.w} /Height ${pg.h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${pg.data.length} >>`, pg.data);
  });
  const xref = size, count = 3 + pages.length * 3;
  push(`xref\n0 ${count}\n0000000000 65535 f \n`);
  for (let i = 1; i < count; i++) push(String(offsets[i]).padStart(10, "0") + " 00000 n \n");
  push(`trailer\n<< /Size ${count} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`);
  const all = new Uint8Array(size);
  let at = 0;
  chunks.forEach((c) => { all.set(c, at); at += c.length; });
  return all;
}

// ZIP ohne Komprimierung (reicht für Word-Dateien)
const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
const crc32 = (b) => { let c = 0xffffffff; for (let i = 0; i < b.length; i++) c = CRC[(c ^ b[i]) & 0xff] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
function buildZip(files) {
  const parts = [], central = [];
  let offset = 0;
  const u16 = (v) => [v & 255, (v >> 8) & 255], u32 = (v) => [v & 255, (v >> 8) & 255, (v >> 16) & 255, (v >>> 24) & 255];
  files.forEach(({ name, data }) => {
    const bytes = typeof data === "string" ? enc.encode(data) : data, nm = enc.encode(name), crc = crc32(bytes);
    const head = [...u32(0x04034b50), ...u16(20), ...u16(0x0800), ...u16(0), ...u16(0), ...u16(0x21), ...u32(crc), ...u32(bytes.length), ...u32(bytes.length), ...u16(nm.length), ...u16(0)];
    parts.push(new Uint8Array(head), nm, bytes);
    central.push(new Uint8Array([...u32(0x02014b50), ...u16(20), ...u16(20), ...u16(0x0800), ...u16(0), ...u16(0), ...u16(0x21), ...u32(crc), ...u32(bytes.length), ...u32(bytes.length), ...u16(nm.length), ...u16(0), ...u16(0), ...u16(0), ...u16(0), ...u32(0), ...u32(offset)]), nm);
    offset += head.length + nm.length + bytes.length;
  });
  const cdSize = central.reduce((n, c) => n + c.length, 0);
  const end = new Uint8Array([...u32(0x06054b50), ...u16(0), ...u16(0), ...u16(files.length), ...u16(files.length), ...u32(cdSize), ...u32(offset), ...u16(0)]);
  const all = [...parts, ...central, end], out = new Uint8Array(all.reduce((n, c) => n + c.length, 0));
  let at = 0;
  all.forEach((c) => { out.set(c, at); at += c.length; });
  return out;
}
const xml = (t) => String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
function buildDocx(pages, p, withText, title) {
  const CX = 6840000, CY = Math.round(CX * H / W), body = [], rels = [];
  const para = (text, style) => `<w:p>${style ? `<w:pPr><w:pStyle w:val="${style}"/></w:pPr>` : ""}<w:r><w:t xml:space="preserve">${xml(text)}</w:t></w:r></w:p>`;
  body.push(para(title, "Title"));
  pages.forEach((pg, i) => {
    const rid = "rId" + (i + 10), id = i + 1;
    rels.push(`<Relationship Id="${rid}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/seite${id}.jpg"/>`);
    if (i) body.push('<w:p><w:r><w:br w:type="page"/></w:r></w:p>');
    body.push(`<w:p><w:pPr><w:jc w:val="center"/></w:pPr><w:r><w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0"><wp:extent cx="${CX}" cy="${CY}"/><wp:docPr id="${id}" name="Seite ${pg.n + 1}"/><a:graphic xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:nvPicPr><pic:cNvPr id="${id}" name="seite${id}.jpg"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="${rid}"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${CX}" cy="${CY}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r></w:p>`);
    if (withText) {
      // Getippter Text der Seite, von oben nach unten, als bearbeitbare Absätze
      const texts = p.items.filter((it) => it.type === "text" && Math.floor(bounds(it)[0] / STEP) === pg.n).sort((a, b) => a.y - b.y || a.x - b.x);
      if (texts.length) {
        body.push('<w:p><w:r><w:br w:type="page"/></w:r></w:p>', para(`Text von Seite ${pg.n + 1}`, "Heading2"));
        texts.forEach((it) => it.text.split("\n").forEach((line) => body.push(para(line))));
      }
    }
  });
  const ns = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing"';
  const doc = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document ${ns}><w:body>${body.join("")}<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="567" w:right="567" w:bottom="567" w:left="567" w:header="0" w:footer="0" w:gutter="0"/></w:sectPr></w:body></w:document>`;
  const styles = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri"/><w:sz w:val="22"/></w:rPr></w:rPrDefault></w:docDefaults><w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/></w:style><w:style w:type="paragraph" w:styleId="Title"><w:name w:val="Title"/><w:basedOn w:val="Normal"/><w:pPr><w:spacing w:after="200"/></w:pPr><w:rPr><w:b/><w:sz w:val="40"/></w:rPr></w:style><w:style w:type="paragraph" w:styleId="Heading2"><w:name w:val="heading 2"/><w:basedOn w:val="Normal"/><w:pPr><w:spacing w:before="120" w:after="120"/></w:pPr><w:rPr><w:b/><w:sz w:val="28"/></w:rPr></w:style></w:styles>`;
  return buildZip([
    { name: "[Content_Types].xml", data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="jpg" ContentType="image/jpeg"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/></Types>' },
    { name: "_rels/.rels", data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>' },
    { name: "word/document.xml", data: doc },
    { name: "word/styles.xml", data: styles },
    { name: "word/_rels/document.xml.rels", data: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>${rels.join("")}</Relationships>` },
    ...pages.map((pg, i) => ({ name: `word/media/seite${i + 1}.jpg`, data: pg.data })),
  ]);
}

function exportDialog() {
  closePanel();
  closeEditor();
  const p = page, current = Math.min(currentSheet(), usedSheets(p) - 1), state = { format: "pdf", scope: "page", text: true };
  const seg_ = (key, options) => {
    const box = el("div", "");
    box.className = "seg";
    options.forEach(([label, value]) => {
      const b = el("button", label, () => { state[key] = value; refreshDlg(); });
      b.dataset.v = value;
      box.append(b);
    });
    return box;
  };
  const format = seg_("format", [["PDF", "pdf"], ["Word (.docx)", "docx"]]);
  const scope = seg_("scope", [[`Diese Seite (${current + 1})`, "page"], [`Ganzes Notizbuch (${usedSheets(p)} Seiten)`, "all"]]);
  const textBox = el("label", ""), check = el("input", "");
  check.type = "checkbox";
  check.checked = true;
  check.onchange = () => (state.text = check.checked);
  textBox.className = "switch";
  textBox.append(check, el("span", "Getippten Text zusätzlich als bearbeitbaren Text einfügen"));
  const note_ = el("small", "");
  const refreshDlg = () => {
    [format, scope].forEach((box, i) => box.querySelectorAll("button").forEach((b) => b.classList.toggle("active", b.dataset.v === state[["format", "scope"][i]])));
    textBox.hidden = state.format !== "docx";
    note_.textContent = state.format === "pdf" ? "Jede Seite wird als Bild in A4 übernommen, so wie sie in Snookpad aussieht." : "Jede Seite kommt als Bild in A4 in das Word-Dokument. Handschrift bleibt ein Bild.";
  };
  const go = async () => {
    $("#pick").close();
    $("#state").textContent = "Exportiert …";
    const sheets = state.scope === "page" ? [current] : [...Array(usedSheets(p)).keys()];
    const pages = await sheetImages(p, sheets);
    const name = safeName(p.name) + (state.scope === "page" ? ` - Seite ${current + 1}` : "");
    if (state.format === "pdf") download(buildPdf(pages), name + ".pdf", "application/pdf");
    else download(buildDocx(pages, p, state.text, p.name), name + ".docx", "application/vnd.openxmlformats-officedocument.wordprocessingml.document");
    $("#state").textContent = "Exportiert";
    render();
  };
  const dsec = (t) => { const h = el("h5", t); h.className = "dsec"; return h; };
  $("#pick").replaceChildren(el("p", `„${p.name}“ exportieren`), dsec("Format"), format, dsec("Umfang"), scope, textBox, note_, el("button", "Abbrechen", () => $("#pick").close()), el("button", "Exportieren", go));
  refreshDlg();
  $("#pick").showModal();
}
