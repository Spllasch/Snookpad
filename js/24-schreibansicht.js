// ---------- Schreibansicht ----------
function openAt(b, i, j) {
  if (richSel) richEnd();
  closeEditor();
  book = b; section = b.list[i]; page = section.list[j];
  page.opened = Date.now();
  section.closed = false;
  sheet.scrollTop = 0;
  sheet.scrollLeft = 0;
  $("#home").hidden = true;
  $("#write").hidden = false;
  if (phone.matches) $("#side").hidden = true;   // Handy: Seitenleiste nur auf Wunsch
  refresh();
}
function refresh() {
  book.last = [book.list.indexOf(section), section.list.indexOf(page)];
  $("#side").style.setProperty("--subject", section.color || book.color);
  $("#backLabel").textContent = book.name;
  const subject = el("button", book.name, () => showFolders(book));
  subject.className = "crumb";
  const all = el("button", "Fächer", () => { closePanel(); showHome(); });
  all.className = "crumb";
  $("#crumbs").replaceChildren(all, document.createTextNode(" › "), subject, document.createTextNode(` › ${section.name} › ${page.name}`));
  $("#template").value = page.template || "blank";
  $("#margin").checked = !!page.margin;
  showSide();
  save();
  render();
}

// ---------- Papierdialog: Notizbuch anlegen, Seite hinzufügen, Papier ändern ----------
const PAPER_GROUPS = [["Linien und Raster", ["blank", "lined", "grid", "dots"]], ["Vorlagen", ["table", "cornell", "mindmap", "net"]]];
function paperDialog({ title, name, fallback, template = settings.paper, margin = settings.rim, scope = false, label = "Anlegen", done }) {
  const dialog = $("#pick");
  if (dialog.open) dialog.close();
  const state = { template, margin, all: false };
  const input = name == null ? null : el("input", "");
  if (input) { input.value = name; input.placeholder = fallback ? fallback + " (leer lassen für diesen Namen)" : "Name"; input.setAttribute("aria-label", "Name"); }
  const drawTile = (canvas_, key) => {
    const keep = ctx;
    ctx = canvas_.getContext("2d");
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, 96, 136);
    ctx.setTransform(0.12, 0, 0, 0.12, 0, 0);
    drawTemplate(0, { template: key, tone: "#8a86b5", margin: state.margin });
    ctx = keep;
  };
  const mark = () => dialog.querySelectorAll(".papers button").forEach((t) => t.classList.toggle("active", t.dataset.key === state.template));
  const groups = PAPER_GROUPS.flatMap(([heading, keys]) => {
    const grid = el("div", "");
    grid.className = "papers";
    keys.forEach((key) => {
      const tile = el("button", "", () => { state.template = key; mark(); }), preview_ = document.createElement("canvas");
      preview_.width = 96; preview_.height = 136;
      drawTile(preview_, key);
      tile.dataset.key = key;
      tile.append(preview_, el("span", PAPER_NAMES[key]));
      grid.append(tile);
    });
    return [el("h5", heading), grid];
  });
  const rim = el("input", ""), rimLabel = el("label", "");
  rim.type = "checkbox";
  rim.checked = margin;
  rim.onchange = () => { state.margin = rim.checked; dialog.querySelectorAll(".papers canvas").forEach((c) => drawTile(c, c.parentNode.dataset.key)); };
  rimLabel.className = "switch";
  rimLabel.append(rim, el("span", "Rand links"));
  const options = [rimLabel];
  if (scope) {
    const radio = (text, all) => {
      const l = el("label", ""), r = el("input", "");
      r.type = "radio"; r.name = "scope"; r.checked = !all;
      r.onchange = () => (state.all = all);
      l.className = "radio";
      l.append(r, el("span", text));
      return l;
    };
    options.push(radio("Nur dieses Blatt", false), radio("Ganzes Notizbuch", true));
  }
  const go = () => { dialog.close(); done({ name: input?.value.trim() || name || fallback, template: state.template, margin: state.margin, all: state.all }); };
  if (input) input.onkeydown = (e) => { if (e.key === "Enter") { e.preventDefault(); go(); } };
  const ok = el("button", label, go), cancel = el("button", "Abbrechen", () => dialog.close()), footer = el("div", "");
  ok.className = "primary";
  footer.className = "pdfoot";
  footer.append(cancel, ok);
  const box = el("div", "");
  box.className = "pd";
  const opts = el("div", "");
  opts.className = "pdopts";
  opts.append(...options);
  box.append(el("h3", title), ...(input ? [input] : []), ...groups, opts, footer);
  dialog.replaceChildren(box);
  mark();
  dialog.showModal();
  if (input) input.select();
}
function addPage() {
  closeEditor();
  const owner = book, folder = section;
  paperDialog({ title: "Neues Notizbuch", name: "", fallback: autoName("Notizbuch", undefined, folder.list), done: (r) => {
    folder.list.push({ ...newPage(1), name: r.name, template: r.template, margin: r.margin });
    openAt(owner, owner.list.indexOf(folder), folder.list.length - 1);
  } });
}
