// ---------- Papierkorb ----------
let trash = [];
const TRASH_DAYS = 30;
function toTrash(kind, item, where) {
  const copy = JSON.parse(JSON.stringify(item, (key, v) => (key === "undo" || key === "redo" ? undefined : v)));   // ohne Verlauf
  trash.unshift({ id: "t" + Date.now() + Math.random(), kind, item: copy, where, at: Date.now() });
  netToast(`${kind} „${item.name}“ liegt im Papierkorb`);
  save();
}
function purgeTrash() { trash = trash.filter((t) => Date.now() - t.at < TRASH_DAYS * 864e5); }
function restoreTrash(t) {
  const pages = t.kind === "Notizbuch" ? [t.item] : t.kind === "Ordner" ? t.item.list : t.item.list.flatMap((sec) => sec.list);
  pages.forEach((p) => { p.undo = []; p.redo = []; });
  if (t.kind === "Fach") books.push(t.item);
  else {
    let b = books.find((x) => x.name === t.where.book);
    if (!b) { b = { name: t.where.book || "Wiederhergestellt", color: t.where.color || PALETTE[0], list: [], last: [0, 0] }; books.push(b); }
    if (t.kind === "Ordner") b.list.push(t.item);
    else {
      let sec = b.list.find((x) => x.name === t.where.folder);
      if (!sec) { sec = { ...newSection(1), name: t.where.folder || "Wiederhergestellt", list: [] }; b.list.push(sec); }
      sec.list.push(t.item);
    }
  }
  trash = trash.filter((x) => x !== t);
  save();
}
