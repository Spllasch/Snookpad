// ---------- Autokorrektur: häufige Tippfehler ----------
const FIXES = {
  de: { udn: "und", nich: "nicht", ncith: "nicht", dre: "der", ien: "ein", eien: "eine", ichh: "ich", dsas: "dass", nciht: "nicht", dei: "die", dsa: "das", acuh: "auch", abre: "aber", ncoh: "noch", shcon: "schon", fpr: "für", vieleicht: "vielleicht", wiederrum: "wiederum", standart: "Standard", vorraus: "voraus", seperat: "separat", netzwek: "Netzwerk" },
  en: { teh: "the", adn: "and", recieve: "receive", seperate: "separate", definately: "definitely", occured: "occurred", untill: "until", becuase: "because", doesnt: "doesn't", i: "I", adress: "address", netwrok: "network", wiht: "with", thier: "their" },
};
// Liefert die Korrektur für das letzte Wort in "text" oder null
function correction(text) {
  const lang = $("#lang").value, word = text.match(/[A-Za-zÄÖÜäöüß]+$/)?.[0];
  if (!lang || !word) return null;
  const before = text.slice(0, -word.length);
  let fix = FIXES[lang][word.toLowerCase()] || word;
  // Großschreibung am Satzanfang (Abkürzungen wie "z.B." bleiben unberührt)
  const start = !before.trim() || /\n\s*$|[a-zäöüß]{3}[.!?] +$/.test(before);
  if (start || word[0] !== word[0].toLowerCase()) fix = fix[0].toUpperCase() + fix.slice(1);
  return fix === word ? null : { word, fix };
}
function autocorrect(field, e) {
  $("#hints").replaceChildren();
  const done = e.inputType === "insertLineBreak" || (e.inputType === "insertText" && /^[ .,!?;:]$/.test(e.data));
  if (!done) return;
  const pos = field.selectionStart, found = correction(field.value.slice(0, pos - 1));
  if (!found) return;
  field.setSelectionRange(pos - 1 - found.word.length, pos - 1);
  document.execCommand("insertText", false, found.fix);   // bleibt mit Strg + Z rücknehmbar
  const after = pos - found.word.length + found.fix.length;
  field.setSelectionRange(after, after);
}

// Vollständige Prüfung über LanguageTool, nur auf Knopfdruck
async function checkText() {
  if (!settings.online) return $("#hints").replaceChildren(el("span", "Online-Prüfung ist in den Einstellungen ausgeschaltet."));
  const hints = $("#hints"), field = editor?.field;
  if (!field?.value.trim()) return hints.replaceChildren(el("span", "Zuerst ein Textfeld öffnen und schreiben."));
  const text = field.value;
  hints.replaceChildren(el("span", "Prüft …"));
  try {
    const response = await fetch("https://api.languagetool.org/v2/check", {
      method: "POST",
      body: new URLSearchParams({ text, language: $("#lang").value === "en" ? "en-US" : "de-DE" }),
    });
    if (!response.ok) throw new Error();
    const { matches } = await response.json();
    if (editor?.field !== field || field.value !== text) return hints.replaceChildren();
    showHints(field, matches);
  } catch {
    hints.replaceChildren(el("span", "Prüfung nicht erreichbar. Internetverbindung prüfen."));
  }
}
function showHints(field, matches) {
  const link = el("a", "Prüfung: LanguageTool");
  link.href = "https://languagetool.org";
  link.target = "_blank";
  const rows = matches.slice(0, 8).map((m) => {
    const row = el("span", "„" + field.value.substr(m.offset, m.length) + "“ → ");
    row.title = m.message;
    m.replacements.slice(0, 3).forEach(({ value }) => {
      const choose = el("button", value, () => {
        field.setRangeText(value, m.offset, m.offset + m.length);
        const rest = matches.filter((x) => x !== m);
        rest.forEach((x) => { if (x.offset > m.offset) x.offset += value.length - m.length; });
        showHints(field, rest);
        field.focus();
      });
      choose.onmousedown = (e) => e.preventDefault();
      row.append(choose);
    });
    if (!m.replacements.length) row.append(m.message);
    return row;
  });
  $("#hints").replaceChildren(...(rows.length ? rows : [el("span", "Keine Fehler gefunden.")]), link);
}
