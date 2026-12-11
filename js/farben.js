// ---------- Farben ----------
const INKS = ["", "#6b7280", "#d9363e", "#d97706", "#1f8a4c", "#0f766e", "#1d5fbf", "#7c3aed", "#db2777"];
const MARKERS = ["#ffc400", "#7ddc5a", "#5ac8fa", "#ff7ab6", "#ff9f43", "#b39dff"];
const chosen = { pen: "", marker: "#ffc400" };

function swatches(box, colors, current, pick) {
  const choose = (color) => { pick(color); swatches(box, colors, color, pick); };
  const dots = colors.map((color) => {
    const dot = el("button", "", () => choose(color));
    dot.style.background = color || "var(--sheetInk)";
    dot.title = color || "Standardfarbe";
    dot.className = color === current ? "active" : "";
    dot.onmousedown = (e) => e.preventDefault();
    return dot;
  });
  const custom = current && !colors.includes(current);
  const own = el("button", "+", () => openPicker(own, current || "#2b2d42", (c) => { pick(c); swatches(box, colors, c, pick); }));
  own.className = "custom" + (custom ? " active" : "");
  own.title = "Eigene Farbe";
  if (custom) { own.style.background = current; own.textContent = ""; }
  own.onmousedown = (e) => e.preventDefault();
  box.replaceChildren(...dots, own);
}

// ---------- Farbwähler im Stil der App ----------
let recent = [];
const hex2hsv = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const max = Math.max(r, g, b), d = max - Math.min(r, g, b);
  const h = !d ? 0 : max === r ? ((g - b) / d + 6) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [h * 60, max ? d / max : 0, max];
};
const hsv2hex = (h, s_, v) => "#" + [5, 3, 1].map((n) => {
  const k_ = (n + h / 60) % 6, c = v - v * s_ * Math.max(0, Math.min(k_, 4 - k_, 1));
  return Math.round(c * 255).toString(16).padStart(2, "0");
}).join("");
const normalHex = (text) => {
  let t = text.trim().replace(/^#/, "").toLowerCase();
  if (/^[0-9a-f]{3}$/.test(t)) t = [...t].map((c) => c + c).join("");
  return /^[0-9a-f]{6}$/.test(t) ? "#" + t : null;
};

function openPicker(anchor, start, pick) {
  document.querySelector(".picker")?.remove();
  let [h, sat, val] = hex2hsv(normalHex(start) || "#2b2d42");
  const box = el("div", ""), area = el("div", ""), areaKnob = el("i", ""), hue = el("div", ""), hueKnob = el("i", "");
  box.className = "picker";
  area.className = "sv"; area.append(areaKnob);
  hue.className = "hue"; hue.append(hueKnob);
  const preview = el("span", ""), input = el("input", ""), eye = el("button", "Pipette"), recents = el("div", "");
  preview.className = "preview";
  input.spellcheck = false; input.maxLength = 7; input.setAttribute("aria-label", "Farbcode");
  recents.className = "swatches";
  const current = () => hsv2hex(h, sat, val);
  const paintUI = (fromInput) => {
    const hex = current();
    area.style.background = `linear-gradient(to top,#000,transparent),linear-gradient(to right,#fff,hsl(${h} 100% 50%))`;
    areaKnob.style.cssText = `left:${sat * 100}%;top:${(1 - val) * 100}%;background:${hex}`;
    hueKnob.style.cssText = `left:${h / 360 * 100}%;background:hsl(${h} 100% 50%)`;
    preview.style.background = hex;
    if (!fromInput) input.value = hex.toUpperCase();
  };
  const apply = () => { paintUI(); pick(current()); };
  const drag = (target, move) => {
    target.onpointerdown = (e) => {
      e.preventDefault();
      target.setPointerCapture(e.pointerId);
      const run = (ev) => {
        const r = target.getBoundingClientRect();
        move(Math.min(Math.max((ev.clientX - r.left) / r.width, 0), 1), Math.min(Math.max((ev.clientY - r.top) / r.height, 0), 1));
        apply();
      };
      run(e);
      target.onpointermove = run;
      target.onpointerup = () => (target.onpointermove = null);
    };
  };
  drag(area, (x, y) => { sat = x; val = 1 - y; });
  drag(hue, (x) => { h = x * 359.99; });
  const set = (hex) => { [h, sat, val] = hex2hsv(hex); apply(); };
  input.onchange = () => { const hex = normalHex(input.value); if (hex) set(hex); else paintUI(); };
  input.oninput = () => { const hex = normalHex(input.value); if (hex && input.value.trim().length >= 4) { [h, sat, val] = hex2hsv(hex); paintUI(true); pick(hex); } };
  input.onkeydown = (e) => { if (e.key === "Enter") input.blur(); e.stopPropagation(); };
  eye.className = "eye";
  eye.hidden = !window.EyeDropper;
  eye.onclick = () => new EyeDropper().open().then((r) => set(r.sRGBHex)).catch(() => {});
  const row_ = el("div", "");
  row_.className = "hexrow";
  row_.append(preview, input, eye);
  const list = () => recents.replaceChildren(...recent.map((c) => {
    const dot = el("button", "", () => set(c));
    dot.style.background = c;
    dot.title = c;
    return dot;
  }));
  list();
  box.append(area, hue, row_, ...(recent.length ? [el("small", "Zuletzt verwendet"), recents] : []));
  (document.querySelector("dialog[open]") || document.body).append(box);   // über einem offenen Dialog
  paintUI();
  const rect = anchor.getBoundingClientRect();
  box.style.left = Math.max(8, Math.min(rect.left - 100, innerWidth - box.offsetWidth - 8)) + "px";
  box.style.top = Math.min(rect.bottom + 8, innerHeight - box.offsetHeight - 8) + "px";
  const close = (e) => {
    if (e.type === "keydown" ? e.key !== "Escape" : box.contains(e.target) || anchor.contains(e.target)) return;
    recent = [current(), ...recent.filter((c) => c !== current())].slice(0, 8);
    save();
    box.remove();
    removeEventListener("pointerdown", close, true);
    removeEventListener("keydown", close, true);
    if (editor) editor.field.focus();
  };
  addEventListener("pointerdown", close, true);
  addEventListener("keydown", close, true);
}
function markTools() {
  ["pen", "line", "marker", "shape"].forEach((name) => {
    const color = chosen[name === "marker" ? "marker" : "pen"];
    $(`[data-tool=${name}]`).style.setProperty("--tc", color || "var(--sheetInk)");
  });
}
const textColors = () => swatches($("#textColors"), INKS, $("#color").value, (c) => { $("#color").value = c; applyFormat(); });
