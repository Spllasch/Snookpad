// ---------- Ruhemodus: Bildschirmschoner nach einigen Minuten ohne Eingabe ----------
// Die Katze schläft auf einem Kissen, darüber die Uhrzeit. Alles wandert sehr langsam, damit sich nichts einbrennt.
// Einstellung: Einstellungen › Darstellung › Ruhemodus (Aus oder nach 2–30 Minuten). Jede Taste oder Berührung beendet ihn.
const Rest = (() => {
  let lastInput = Date.now(), box = null, raf = 0;
  const poke = () => { lastInput = Date.now(); };
  ["pointerdown", "pointermove", "keydown", "wheel", "touchstart"].forEach((t) => addEventListener(t, poke, { passive: true, capture: true }));

  const FUR = "#a08868", STRIPE = "#3d342a", CREAM = "#ece3d2";
  function sleepingCat(g, x, y, t) {
    const breath = Math.sin(t / 900) * 0.6;
    g.fillStyle = "rgba(0,0,0,.18)"; g.fillRect(x - 20, y + 7, 40, 2);                   // Schatten
    g.fillStyle = "#c96f6f"; g.beginPath(); g.ellipse(x, y + 4, 22, 5, 0, 0, 7); g.fill();  // Kissen
    g.fillStyle = "#b25a5a"; g.fillRect(x - 21, y + 5, 42, 2);
    g.fillStyle = FUR; g.beginPath(); g.ellipse(x, y - 4, 15, 8 + breath, 0, 0, 7); g.fill();   // Körper, atmet
    g.fillStyle = STRIPE; for (const dx of [-8, -3, 2, 7]) g.fillRect(x + dx, y - 11 - Math.round(breath), 2, 3);
    g.strokeStyle = FUR; g.lineWidth = 3; g.lineCap = "round";                                // Schwanz um den Körper
    g.beginPath(); g.moveTo(x - 13, y - 1); g.quadraticCurveTo(x - 6, y + 5, x + 8, y + 2); g.stroke();
    g.fillStyle = STRIPE; g.fillRect(x - 6, y + 1, 2, 2); g.fillRect(x + 2, y + 2, 2, 2);
    g.fillStyle = FUR; g.beginPath(); g.ellipse(x + 11, y - 5, 7, 6, 0, 0, 7); g.fill();           // Kopf, liegt
    g.beginPath(); g.moveTo(x + 7, y - 9); g.lineTo(x + 7, y - 14); g.lineTo(x + 11, y - 10); g.fill();
    g.beginPath(); g.moveTo(x + 13, y - 10); g.lineTo(x + 17, y - 13); g.lineTo(x + 17, y - 7); g.fill();
    g.fillStyle = CREAM; g.beginPath(); g.ellipse(x + 13, y - 2, 4, 2.5, 0, 0, 7); g.fill();
    g.fillStyle = STRIPE; g.fillRect(x + 9, y - 6, 3, 1); g.fillRect(x + 14, y - 6, 3, 1);    // geschlossene Augen
    g.fillRect(x + 9, y - 10, 1, 2); g.fillRect(x + 11, y - 10, 1, 2);
    g.fillStyle = "#c48a78"; g.fillRect(x + 13, y - 3, 2, 1);
    // kleine „z“, die langsam aufsteigen
    g.fillStyle = "rgba(255,255,255,.85)"; g.font = "bold 7px monospace";
    for (let i = 0; i < 3; i++) {
      const p = ((t / 2600 + i / 3) % 1);
      g.globalAlpha = Math.sin(p * Math.PI);
      g.fillText("z", x + 18 + p * 8 + i * 2, y - 14 - p * 18);
    }
    g.globalAlpha = 1;
  }
  function start() {
    if (box) return;
    write();   // vorher speichern
    box = el("div", "");
    box.id = "rest";
    const cv = el("canvas", ""), clock = el("div", "");
    clock.className = "restclock";
    box.append(cv, clock);
    document.body.append(box);
    const g = cv.getContext("2d"), P = 4;
    const stop = (e) => { e.preventDefault(); e.stopPropagation(); end(); };
    box.addEventListener("pointerdown", stop);
    let first = null;
    box.addEventListener("pointermove", (e) => { first ||= [e.clientX, e.clientY]; if (Math.hypot(e.clientX - first[0], e.clientY - first[1]) > 12) end(); });
    addEventListener("keydown", keyStop, true);
    const t0 = performance.now();
    const frame = (now) => {
      if (!box) return;
      const W = Math.ceil(innerWidth / P), H = Math.ceil(innerHeight / P), t = now - t0;
      if (cv.width !== W) { cv.width = W; cv.height = H; }
      g.imageSmoothingEnabled = false;
      // ruhiger Himmel, Farbe wandert langsam durch die Jahreszeiten-Töne
      const hue = 215 + Math.sin(t / 40000) * 25;
      const sky = g.createLinearGradient(0, 0, 0, H);
      sky.addColorStop(0, `hsl(${hue}, 28%, 30%)`); sky.addColorStop(1, `hsl(${hue + 20}, 30%, 42%)`);
      g.fillStyle = sky; g.fillRect(0, 0, W, H);
      g.fillStyle = "rgba(255,255,255,.55)";
      for (let i = 0; i < 40; i++) {   // Sterne, funkeln leise
        const sx = (i * 97) % W, sy = (i * 53) % Math.floor(H * 0.6), a = 0.3 + 0.3 * Math.sin(t / 1500 + i);
        g.globalAlpha = a; g.fillRect(sx, sy, 1, 1);
      }
      g.globalAlpha = 1;
      // Gruppe wandert langsam (gegen Einbrennen)
      const cx = W / 2 + Math.sin(t / 23000) * W * 0.25, cy = H * 0.62 + Math.sin(t / 31000) * H * 0.12;
      sleepingCat(g, Math.round(cx), Math.round(cy), t);
      clock.textContent = new Date().toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit" });
      clock.style.left = cx * P + "px";
      clock.style.top = (cy - 40) * P + "px";
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
  }
  function keyStop(e) { e.preventDefault(); e.stopPropagation(); end(); }
  function end() {
    if (!box) return;
    cancelAnimationFrame(raf);
    removeEventListener("keydown", keyStop, true);
    box.remove();
    box = null;
    poke();
  }
  setInterval(() => {
    const minutes = Number(settings.idle) || 0;
    if (!minutes || box || document.visibilityState !== "visible") return;
    if ($("#auth") && !$("#auth").hidden) return;   // auf der Anmeldeseite läuft schon die Katze
    if (active !== null || editor || cellEdit) return;   // nicht mitten im Schreiben
    if (Date.now() - lastInput >= minutes * 60e3) start();
  }, 5e3);
  return { start, end };
})();
