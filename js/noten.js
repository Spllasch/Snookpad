// ---------- Noten ----------
let gradeSel = null, editingDash = false;
const num = (v) => { const n = parseFloat(String(v).replace(",", ".")); return Number.isFinite(n) ? n : null; };
const fmt = (n, d = 2) => n == null ? "–" : n.toLocaleString("de-DE", { minimumFractionDigits: d, maximumFractionDigits: d });
const gradeTone = (g) => g == null ? "" : g <= 2.5 ? "good" : g <= 4 ? "mid" : "bad";
function average(list) {
  const valid = list.filter((g) => num(g.grade) != null);
  return valid.length ? valid.reduce((sum, g) => sum + num(g.grade), 0) / valid.length : null;
}
const spiegelCount = (sp) => (sp || []).reduce((a, b) => a + b, 0);
const spiegelAvg = (sp) => spiegelCount(sp) ? sp.reduce((sum, n, i) => sum + n * (i + 1), 0) / spiegelCount(sp) : null;
// Note als Text mit Tendenz, z. B. 1,7 → „2+“
function gradeLabel(v) {
  const n = Math.round(v), diff = Math.round((v - n) * 10) / 10;
  if (Math.abs(diff) === 0.3) return n + (diff < 0 ? "+" : "−");
  return fmt(v, v % 1 ? 1 : 0);
}
// Ältere Noten hingen am Namen eines Fachs: in Klassenfächer mit Kennung umwandeln
function migrateGrades() {
  agenda.grades ||= [];
  agenda.subjects ||= [];
  agenda.grades.forEach((g) => {
    if (g.sid) return;
    let sub = agenda.subjects.find((x) => x.name === (g.subject || "Ohne Fach"));
    if (!sub) {
      sub = { id: "g" + Date.now() + Math.random(), name: g.subject || "Ohne Fach", color: books.find((b) => b.name === g.subject)?.color || "#6c63d9" };
      agenda.subjects.push(sub);
    }
    g.sid = sub.id;
  });
}
const subOf = (id) => agenda.subjects.find((x) => x.id === id);
const gradesOf = (id) => agenda.grades.filter((g) => g.sid === id);
function overall() {
  const means = agenda.subjects.map((x) => average(gradesOf(x.id))).filter((x) => x != null);
  return means.length ? means.reduce((a, b) => a + b, 0) / means.length : null;
}
function badge(v, digits = 2) {
  const b = el("b", fmt(v, digits));
  b.className = "gbadge " + gradeTone(v);
  return b;
}
function spiegelChart(sp, own, big) {
  const chart = el("div", ""), max = Math.max(...sp, 1), mine = own ? Math.min(6, Math.max(1, Math.round(own))) : 0;
  chart.className = "spiegel" + (big ? " big" : "");
  sp.forEach((n, i) => {
    const col = el("div", ""), bar = el("i", "");
    bar.style.height = Math.max(3, (n / max) * (big ? 70 : 26)) + "px";
    col.className = i + 1 === mine ? "own" : "";
    col.append(el("small", String(n)), bar, el("span", String(i + 1)));
    chart.append(col);
  });
  return chart;
}

function addGradeSubject(done) {
  askNamed("Neues Fach", PALETTE[agenda.subjects.length % PALETTE.length], (name, color) => {
    const sub = { id: "g" + Date.now(), name, color };
    agenda.subjects.push(sub);
    gradeSel = sub.id;
    save();
    done ? done(sub) : renderGrades();
  });
}
function editGradeSubject(sub) {
  ask(`Fach „${sub.name}“`, [
    ["Name und Farbe ändern", () => askNamed("Fach bearbeiten", sub.color, (n, c) => { sub.name = n; sub.color = c; save(); renderGrades(); }, sub.name, "Speichern")],
    ["Löschen", () => ask(`„${sub.name}“ und alle ${gradesOf(sub.id).length} Noten löschen?`, [["Löschen", () => {
      agenda.subjects = agenda.subjects.filter((x) => x !== sub);
      agenda.grades = agenda.grades.filter((g) => g.sid !== sub.id);
      gradeSel = agenda.subjects[0]?.id || null;
      save();
      renderGrades();
    }]])],
  ]);
}

// Vorlage für eine Note: 1–6 mit Tendenz, Gewichtung, Notenspiegel
function editGrade(g, sid) {
  if (!agenda.subjects.length) return addGradeSubject((sub) => editGrade(null, sub.id));
  const state = { value: g ? num(g.grade) : null };
  const title = el("input", ""), subject = el("select", ""), date = el("input", ""), klass = el("input", "");
  agenda.subjects.forEach((x) => subject.add(new Option(x.name, x.id)));
  subject.value = g?.sid || sid || agenda.subjects[0].id;
  title.placeholder = "Titel (optional), z. B. Klausur";
  title.value = g?.title || "";
  date.type = "date";
  date.value = g?.date || isoDay(new Date());

  // Note 1–6 plus Tendenz: „+“ = 0,3 besser, „−“ = 0,3 schlechter (2+ = 1,7; 2− = 2,3)
  const picker = el("div", ""), tend = el("div", ""), shown = el("b", "–");
  picker.className = "gpick";
  tend.className = "seg gtend";
  const pick = { n: null, t: 0 };
  if (state.value != null) { pick.n = Math.round(state.value); const d = Math.round((state.value - pick.n) * 10) / 10; pick.t = Math.abs(d) === 0.3 ? d : 0; }
  const set = () => {
    state.value = pick.n == null ? null : Math.min(6, Math.max(0.7, Math.round((pick.n + pick.t) * 10) / 10));
    picker.querySelectorAll("button").forEach((b) => b.classList.toggle("active", Number(b.dataset.n) === pick.n));
    tend.querySelectorAll("button").forEach((b) => b.classList.toggle("active", Number(b.dataset.t) === pick.t));
    shown.textContent = state.value == null ? "–" : gradeLabel(state.value);
    shown.className = "gbadge big " + gradeTone(state.value);
    if (spBox.children.length) updateSp();
  };
  for (let n = 1; n <= 6; n++) {
    const b = el("button", String(n), () => { pick.n = n; set(); });
    b.dataset.n = n;
    b.className = "g" + n;
    picker.append(b);
  }
  [["+", -0.3], ["glatt", 0], ["−", 0.3]].forEach(([l, t]) => {
    const b = el("button", l, () => { pick.t = t; set(); });
    b.dataset.t = t;
    tend.append(b);
  });
  const noteRow = el("div", "");
  noteRow.className = "grow";
  noteRow.append(picker, tend, shown);

  // Notenspiegel mit Vorschau, Teilnehmerzahl und Klassenschnitt
  var spBox = el("div", ""), counts = [], spInfo = el("div", ""), spPreview = el("div", "");
  spBox.className = "spiegel-in";
  const updateSp = () => {
    const sp = counts.map((c) => Math.max(0, parseInt(c.value, 10) || 0));
    spPreview.replaceChildren(spiegelCount(sp) ? spiegelChart(sp, state.value, true) : el("small", "Noch kein Notenspiegel eingetragen."));
    spInfo.textContent = spiegelCount(sp) ? `${spiegelCount(sp)} Teilnehmer · Klassenschnitt ${fmt(spiegelAvg(sp))}` : "";
  };
  for (let i = 1; i <= 6; i++) {
    const field = el("label", ""), input = el("input", "");
    input.type = "number";
    input.min = "0";
    input.value = g?.spiegel?.[i - 1] || "";
    input.placeholder = "0";
    input.oninput = updateSp;
    field.append(el("span", "Note " + i), input);
    counts.push(input);
    spBox.append(field);
  }
  spInfo.className = "spinfo";
  spPreview.className = "sppreview";
  klass.placeholder = "Klassenschnitt (wenn kein Notenspiegel)";
  klass.inputMode = "decimal";
  klass.value = g?.klass != null ? fmt(g.klass) : "";
  const info = el("small", "");
  info.className = "hint";
  const section_ = (label) => { const h = el("h5", label); h.className = "dsec"; return h; };
  const go = () => {
    if (state.value == null) { info.textContent = "Bitte eine Note von 1 bis 6 wählen."; return; }
    const sp = counts.map((c) => Math.max(0, parseInt(c.value, 10) || 0));
    const data = { id: g?.id || Date.now(), sid: subject.value, title: title.value.trim(), date: date.value, grade: state.value, klass: num(klass.value), spiegel: sp.some(Boolean) ? sp : null };
    agenda.grades = g ? agenda.grades.map((x) => x.id === g.id ? data : x) : [...agenda.grades, data];
    gradeSel = data.sid;
    $("#pick").close();
    save();
    if (!$("#gradesPage").hidden) renderGrades();
    if (!$("#dash").hidden) renderDash();
  };
  title.onkeydown = (e) => { if (e.key === "Enter") { e.preventDefault(); go(); } };
  const parts = [el("p", g ? "Note bearbeiten" : "Note eintragen"), subject, section_("Note"), noteRow, title, date, section_("Notenspiegel (optional)"), spBox, spPreview, spInfo, klass, info];
  if (g) parts.push(el("button", "Löschen", () => { agenda.grades = agenda.grades.filter((x) => x.id !== g.id); $("#pick").close(); save(); renderGrades(); if (!$("#dash").hidden) renderDash(); }));
  $("#pick").replaceChildren(...parts, el("button", "Abbrechen", () => $("#pick").close()), el("button", g ? "Speichern" : "Eintragen", go));
  $("#pick").classList.add("wide");
  $("#pick").addEventListener("close", () => $("#pick").classList.remove("wide"), { once: true });
  set();
  updateSp();
  $("#pick").showModal();
  title.focus();
}

// Bereich „Noten“: links Klassenfächer, rechts die Noten des gewählten Fachs
function renderGrades() {
  const page_ = $("#gradesPage");
  if (!subOf(gradeSel)) gradeSel = agenda.subjects[0]?.id || null;
  const aside = el("aside", ""), main_ = el("section", "");
  aside.className = "gside";
  main_.className = "gmain";
  const head = el("div", "");
  head.className = "gshead";
  const add = el("button", "", () => addGradeSubject());
  add.className = "icon";
  add.title = "Fach hinzufügen";
  add.append(icon("plus"));
  head.append(el("h3", "Fächer"), add);
  aside.append(head);
  agenda.subjects.forEach((sub) => {
    const b = el("button", "", () => { gradeSel = sub.id; renderGrades(); }), text = el("span", "");
    b.className = "gsubject" + (sub.id === gradeSel ? " active" : "");
    b.style.setProperty("--sc", sub.color);
    const n = gradesOf(sub.id).length;
    text.append(el("b", sub.name), el("small", `${n} ${n === 1 ? "Note" : "Noten"}`));
    b.append(text, badge(average(gradesOf(sub.id))));
    aside.append(b);
  });
  if (!agenda.subjects.length) {
    aside.append(el("p", "Lege deine Fächer an, zum Beispiel Netzwerktechnik oder Deutsch."));
    const first = el("button", "Fach anlegen", () => addGradeSubject());
    first.className = "primary";
    aside.append(first);
  } else {
    const total = el("div", "");
    total.className = "gtotal";
    total.append(el("span", "Schnitt aller Fächer"), badge(overall()));
    aside.append(total);
  }

  const sub = subOf(gradeSel);
  if (!sub) {
    main_.append(el("p", "Wähle links ein Klassenfach oder lege eines an."));
  } else {
    const list = gradesOf(sub.id).sort((a, b) => (b.date || "").localeCompare(a.date || ""));
    const top = el("div", ""), title = el("div", ""), more = el("button", "", () => editGradeSubject(sub)), addG = el("button", "Note eintragen", () => editGrade(null, sub.id));
    top.className = "gtop";
    title.className = "gtitle";
    title.style.setProperty("--sc", sub.color);
    title.append(el("h2", sub.name), el("small", `${list.length} ${list.length === 1 ? "Note" : "Noten"}`));
    more.className = "icon";
    more.title = "Fach bearbeiten oder löschen";
    more.textContent = "⋯";
    addG.className = "primary";
    addG.prepend(icon("plus"));
    const avg = average(list), big = badge(avg);
    big.classList.add("big");
    top.append(title, big, more, addG);
    main_.append(top);
    if (!list.length) main_.append(el("p", "Noch keine Noten in diesem Fach."));
    else {
      const table = el("div", "");
      table.className = "gtable";
      ["Datum", "Titel", "Klassenschnitt", "Notenspiegel", "Note"].forEach((h) => { const c = el("span", h); c.className = "gth"; table.append(c); });
      list.forEach((g) => {
        const rowBtn = el("button", "", () => editGrade(g));
        rowBtn.className = "grow-item";
        const classAvg = g.klass != null ? g.klass : spiegelAvg(g.spiegel);
        const better = classAvg != null ? (g.grade < classAvg ? "besser" : g.grade > classAvg ? "schlechter" : "gleich") : "";
        const cAvg = el("span", classAvg != null ? fmt(classAvg) : "–");
        if (better) cAvg.title = `Deine Note ist ${better} als der Klassenschnitt`;
        rowBtn.append(
          el("span", g.date ? parseDay(g.date).toLocaleDateString("de-DE", { day: "2-digit", month: "2-digit", year: "numeric" }) : "–"),
          el("b", g.title || "–"),
          cAvg,
          g.spiegel ? spiegelChart(g.spiegel, g.grade) : el("span", "–"),
          (() => { const b = el("b", gradeLabel(g.grade)); b.className = "gbadge " + gradeTone(g.grade); b.title = fmt(g.grade, 1); return b; })(),
        );
        table.append(rowBtn);
      });
      main_.append(table);
    }
  }
  page_.replaceChildren(aside, main_);
}

// Kurzfassung für die Übersicht
function gradesWidget() {
  const open = el("button", "Alle Noten", () => { homeView = "grades"; showHome(); });
  open.className = "ghost";
  const box = widget("grades", "Noten", open);
  if (!agenda.subjects.length) {
    box.append(el("p", "Im Bereich „Noten“ legst du Fächer an und trägst Noten mit Notenspiegel ein."));
    return box;
  }
  const total = el("div", "");
  total.className = "gtotal";
  total.append(el("span", "Schnitt aller Fächer"), badge(overall()));
  box.append(total);
  agenda.subjects.forEach((sub) => {
    const row_ = el("button", "", () => { gradeSel = sub.id; homeView = "grades"; showHome(); }), label = el("span", "");
    row_.className = "gsub";
    row_.style.setProperty("--sc", sub.color);
    const n = gradesOf(sub.id).length;
    label.append(el("b", sub.name), el("small", `${n} ${n === 1 ? "Note" : "Noten"}`));
    row_.append(label, badge(average(gradesOf(sub.id))));
    box.append(row_);
  });
  return box;
}
