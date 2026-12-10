// ---------- Einfügen mit Strg + V: Bilder und Text ----------
function pasteAt() {
  const n = currentSheet();
  return { x: W / 2, y: n * STEP + Math.min(H / 2, Math.max(120, (sheet.scrollTop + sheet.clientHeight / 2) / k - n * STEP)) };
}
function insertImage(src, w0, h0, at) {
  const scale = Math.min(1, 560 / w0, 700 / h0), w = w0 * scale, h = h0 * scale, zone = areaAt(at) || areaAt({ x: W / 2, y: at.y });
  remember(page.items);
  page.items = [...page.items, { type: "pic", on: zone?.id, date: Date.now(), src, w, h, x: at.x - w / 2, y: at.y - h / 2 }];
  render();
  netToast("Bild eingefügt");
}
function imageFromBlob(blob, at) {
  const url = URL.createObjectURL(blob), img = new Image();
  img.onload = () => {
    const c = document.createElement("canvas"), scale = Math.min(1, 1600 / Math.max(img.naturalWidth, img.naturalHeight));
    c.width = Math.round(img.naturalWidth * scale);
    c.height = Math.round(img.naturalHeight * scale);
    c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
    URL.revokeObjectURL(url);
    insertImage(c.toDataURL("image/jpeg", 0.88), c.width, c.height, at);
  };
  img.src = url;
}
function insertPlainText(text, at) {
  const t = text.replace(/\r/g, "").trim();
  if (!t) return;
  remember(page.items);
  page.items = [...page.items, { type: "text", x: Math.max(40, at.x - 300), y: at.y, text: t, w: 600, font: settings.font, size: settings.size, date: Date.now() }];
  render();
  netToast("Text eingefügt");
}
addEventListener("paste", (e) => {
  if ($("#write").hidden || e.target?.matches?.("input, textarea") || e.target?.isContentEditable || $("#pick").open || !$("#palette").hidden) return;
  const file = [...(e.clipboardData?.items || [])].find((i) => i.type.startsWith("image/"))?.getAsFile();
  const at = pasteAt();
  if (file) { e.preventDefault(); return imageFromBlob(file, at); }
  const text = e.clipboardData?.getData("text/plain");
  if (text) { e.preventDefault(); insertPlainText(text, at); }
});
async function pasteFromMenu(at) {
  try {
    const items = await navigator.clipboard.read();
    for (const it of items) {
      const type = it.types.find((t) => t.startsWith("image/"));
      if (type) return imageFromBlob(await it.getType(type), at);
    }
    const text = await navigator.clipboard.readText();
    if (text) return insertPlainText(text, at);
    netToast("Die Zwischenablage ist leer.");
  } catch {
    ask("Der Browser erlaubt hier keinen Zugriff auf die Zwischenablage. Drücke stattdessen Strg + V.", []);
  }
}
