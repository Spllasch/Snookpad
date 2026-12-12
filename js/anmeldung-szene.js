// Anmeldeseite: Pixel-Katze (wie im Logo) läuft automatisch durch die Jahreszeiten.
// Alle 10 Sekunden die nächste Jahreszeit; mit Leertaste oder Tippen kann man selbst springen.
const LoginScene = (() => {
/* ================= Jahreszeiten ================= */
const SEASONS = [
  { name: "Frühling", sky: ["#a7d6e8", "#f2e4ea"], far: "#b3d3bb", mid: "#8cc48a", grass: "#76b55e", grassD: "#5f9a4b", soil: "#8a6a4c", accent: "#c96f93", accentD: "#9e4f70" },
  { name: "Sommer", sky: ["#72c1e6", "#d8eff0"], far: "#97c7a6", mid: "#64ab55", grass: "#58a343", grassD: "#468a35", soil: "#8a6a4c", accent: "#d99a2b", accentD: "#a8741c" },
  { name: "Herbst", sky: ["#e9c49c", "#f5e3c9"], far: "#c9a985", mid: "#b98049", grass: "#c3934a", grassD: "#a37638", soil: "#77523a", accent: "#c4602f", accentD: "#933f1a" },
  { name: "Winter", sky: ["#b6c6d6", "#e5ecf1"], far: "#c9d5df", mid: "#dde6ed", grass: "#f1f5f7", grassD: "#d4dee6", soil: "#aab8c4", accent: "#4f7fae", accentD: "#355e88" },
];
const SEASON_MS = 10000, BLEND_MS = 3000;   // alle 10 Sekunden die nächste Jahreszeit, 3 s Übergang
let clock = 0;
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, f) => { const x = hex(a), y = hex(b); return `rgb(${x.map((v, i) => Math.round(v + (y[i] - v) * f)).join(",")})`; };
function season() {
  const p = ((clock / SEASON_MS) % 4 + 4) % 4, i = Math.floor(p) % 4, rest = (p - i) * SEASON_MS, b = SEASON_MS - BLEND_MS;
  const x = rest > b ? (rest - b) / BLEND_MS : 0;
  return { i, n: (i + 1) % 4, f: x * x * (3 - 2 * x) };   // sanft ein- und auslaufend
}
const col = (s, key) => mix(SEASONS[s.i][key], SEASONS[s.n][key], s.f);

/* ================= Zeichenfläche: niedrige Auflösung, groß skaliert = Pixel-Look ================= */
let root = null, cv = null, out = null, running = false;
const low = document.createElement("canvas"), g = low.getContext("2d");
const fgC = document.createElement("canvas");
let f = fgC.getContext("2d");
// Hindernisse auf eigener Ebene, damit sie einen dunklen Rand bekommen und sich vom Hintergrund abheben
const obC = document.createElement("canvas"), ob = obC.getContext("2d"), siC = document.createElement("canvas"), si = siC.getContext("2d");
let W, H, P, ground;
function size() {
  P = 3;
  W = Math.ceil(innerWidth / P); H = Math.ceil(innerHeight / P);
  low.width = fgC.width = obC.width = siC.width = W; low.height = fgC.height = obC.height = siC.height = H;
  cv.width = W * P; cv.height = H * P; out.imageSmoothingEnabled = false;
  ground = Math.round(H * .8); cat.x = Math.max(22, Math.round(W * .14));
}

/* ================= Welt ================= */
let idle = 0, t = 0, dist = 0, speed = 1.5, mode = "auto", over = false, exit = 0, score = 0, hi = 0, spawnIn = 60, decoIn = 0;
const cat = { x: 0, y: 0, vy: 0, land: 0 };
let bumps = 0, obs = [], deco = [], parts = [], trees = [];
const rnd = (a, b) => a + Math.random() * (b - a);

function hills(base, amp, len, off, color) {
  g.fillStyle = color; g.beginPath(); g.moveTo(0, H);
  for (let x = 0; x <= W + 4; x += 2) g.lineTo(x, Math.round(base - amp * (Math.sin((x + off) / len) * .6 + Math.sin((x + off) / (len * .37)) * .4)));
  g.lineTo(W, H); g.fill();
}
function tree(ctx, x, y, s, k) {   // Baum je nach Jahreszeit
  ctx.fillStyle = "#6b4c36"; ctx.fillRect(x - 1, y - 14 * s, 3, 14 * s);
  ctx.fillRect(x - 4, y - 10 * s, 4, 1); ctx.fillRect(x + 1, y - 12 * s, 4, 1);
  if (k === 3) {   // Winter: kahl mit Schnee
    ctx.fillStyle = "#6b4c36"; ctx.fillRect(x - 6, y - 15 * s, 1, 4); ctx.fillRect(x + 5, y - 17 * s, 1, 5); ctx.fillRect(x - 3, y - 19 * s, 1, 5);
    ctx.fillStyle = "#f4f8fa"; ctx.fillRect(x - 6, y - 16 * s, 3, 1); ctx.fillRect(x + 4, y - 18 * s, 3, 1); ctx.fillRect(x - 4, y - 20 * s, 3, 1); ctx.fillRect(x - 1, y - 15 * s, 3, 1);
    return;
  }
  const c = [["#f2b8cc", "#e58fae", "#fbe0ea"], ["#4f9a40", "#3f8233", "#6cb455"], ["#e08a3c", "#c4602f", "#f0b45a"]][k];
  for (const [dx, dy, r, i] of [[0, -20, 7, 0], [-5, -16, 5, 1], [5, -16, 5, 1], [0, -15, 5, 0], [-2, -23, 4, 2], [3, -19, 3, 2]]) {
    ctx.fillStyle = c[i]; ctx.beginPath(); ctx.arc(x + dx * s, y + dy * s, r * s, 0, 7); ctx.fill();
  }
}

/* --- die Katze: getigert, runder Kopf, halb geschlossene grüne Augen, weißes Kinn, ein Ohr leicht geknickt --- */
const FUR = "#a08868", FUR2 = "#8a7252", STRIPE = "#3d342a", CREAM = "#ece3d2", EYE = "#9cb889", NOSE = "#c48a78";
function legDraw(x, y, a, len, back) {
  f.save(); f.translate(x, y); f.rotate(a);
  f.fillStyle = back ? FUR2 : FUR; f.fillRect(-2, 0, 4, len);
  f.fillStyle = STRIPE; f.fillRect(-2, Math.round(len * .35), 4, 1); f.fillRect(-2, Math.round(len * .65), 4, 1);
  f.fillStyle = CREAM; f.fillRect(-2, len - 1, 5, 2);
  f.restore();
}
function drawCat() {
  const air = cat.y < 0, ph = t * .32 * (speed / 1.5);
  const bob = air ? 0 : Math.round(Math.abs(Math.sin(ph)) * -1.5);
  const sq = cat.land > 0 ? cat.land * .15 : 0;
  // Schatten
  const sh = Math.max(.4, 1 + cat.y / 40);
  f.fillStyle = "rgba(40,35,30,.25)"; f.fillRect(Math.round(cat.x - 11 * sh), ground, Math.round(24 * sh), 1);
  f.save();
  f.translate(Math.round(cat.x), Math.round(ground - 10 + cat.y + bob));
  f.scale(1 + sq, 1 - sq);
  if (air) f.rotate(Math.max(-.22, Math.min(.18, cat.vy * .07)));
  // Schwanz mit Ringen
  const sw = Math.sin(t * .1) * 2;
  f.strokeStyle = FUR; f.lineWidth = 3; f.lineCap = "round";
  f.beginPath(); f.moveTo(-11, -3); f.quadraticCurveTo(-18, -3 + sw, -18 - sw * .5, -12); f.stroke();
  f.fillStyle = STRIPE; f.fillRect(-16, -5 + Math.round(sw * .5), 2, 2); f.fillRect(-18 - Math.round(sw * .5), -10, 2, 2); f.fillRect(-19 - Math.round(sw * .5), -13, 3, 2);
  // Beine hinten
  const A = air ? .9 : Math.sin(ph) * .75, B = air ? -.8 : Math.sin(ph + Math.PI) * .75;
  legDraw(-7, 2, air ? .7 : Math.sin(ph + .5) * .75, 8, true); legDraw(7, 2, air ? -.7 : Math.sin(ph + 3.6) * .75, 8, true);
  // Körper (kräftig, rund)
  f.fillStyle = FUR; f.beginPath(); f.ellipse(0, 0, 13, 7, 0, 0, 7); f.fill();
  f.fillStyle = CREAM; f.beginPath(); f.ellipse(2, 5, 10, 3, 0, 0, 7); f.fill();
  f.fillStyle = STRIPE;   // breite Streifen wie auf dem Foto
  for (const x of [-9, -5, -1, 3, 7]) { f.fillRect(x, -7, 2, 3); f.fillRect(x - 1, -4, 2, 2); }
  f.fillRect(-12, -2, 3, 1); f.fillRect(9, -3, 2, 1);
  // Beine vorne
  legDraw(-6, 3, A, 8, false); legDraw(8, 3, B, 8, false);
  // Kopf: rund, leicht zum Betrachter gedreht
  f.save(); f.translate(13, -6);
  f.fillStyle = FUR;
  f.beginPath(); f.moveTo(-6, -4); f.lineTo(-7, -11); f.lineTo(-1, -7); f.fill();     // hinteres Ohr, steht
  f.beginPath(); f.moveTo(2, -6); f.lineTo(8, -10); f.lineTo(7, -3); f.fill();        // vorderes Ohr, etwas abgeknickt
  f.fillStyle = "#c9a38f"; f.fillRect(-6, -8, 1, 2);
  f.fillStyle = FUR; f.beginPath(); f.ellipse(0, 0, 8, 7, 0, 0, 7); f.fill();
  f.fillStyle = STRIPE; f.fillRect(-3, -7, 1, 3); f.fillRect(-1, -7, 1, 3); f.fillRect(1, -7, 1, 3); f.fillRect(3, -6, 1, 2);   // „M“ auf der Stirn
  f.fillRect(4, 1, 3, 1); f.fillRect(-7, 1, 2, 1);   // Wangenstreifen
  f.fillStyle = CREAM; f.beginPath(); f.ellipse(2, 4, 5, 3, 0, 0, 7); f.fill();   // weißes Kinn
  // Augen: halb geschlossen, grün
  const blink = (t % 240) < 5;
  for (const ex of [-3, 3]) {
    f.fillStyle = blink ? STRIPE : EYE; f.fillRect(ex, -2, 3, blink ? 1 : 2);
    if (!blink) { f.fillStyle = STRIPE; f.fillRect(ex, -3, 3, 1); f.fillStyle = "#1c1a17"; f.fillRect(ex + 1, -1, 1, 1); }
  }
  f.fillStyle = NOSE; f.fillRect(1, 1, 2, 1); f.fillRect(1, 2, 1, 1);
  f.restore();
  f.restore();
}

/* --- Hindernisse je Jahreszeit (+ Karton immer) --- */
const OBST = [
  [{ w: 9, h: 10, d: (x) => { f.fillStyle = "#b5643f"; f.fillRect(x + 1, ground - 6, 7, 6); f.fillRect(x, ground - 7, 9, 2); f.fillStyle = "#e58fae"; f.fillRect(x + 2, ground - 10, 2, 2); f.fillRect(x + 5, ground - 11, 2, 2); f.fillStyle = "#5f9a4b"; f.fillRect(x + 4, ground - 9, 1, 2); f.fillRect(x + 3, ground - 8, 1, 1); } }],   // Blumentopf
  [{ w: 12, h: 9, d: (x) => { f.fillStyle = "#e6c98c"; f.fillRect(x, ground - 5, 12, 5); f.fillRect(x + 2, ground - 8, 8, 3); f.fillRect(x + 4, ground - 9, 2, 1); f.fillRect(x + 8, ground - 9, 1, 1); f.fillStyle = "#d1b06e"; f.fillRect(x + 3, ground - 3, 2, 3); f.fillStyle = "#d94f3f"; f.fillRect(x + 6, ground - 13, 1, 4); f.fillRect(x + 7, ground - 13, 2, 2); } }],   // Sandburg
  [{ w: 11, h: 8, d: (x) => { f.fillStyle = "#e0782f"; f.beginPath(); f.ellipse(x + 5.5, ground - 4, 6, 4, 0, 0, 7); f.fill(); f.fillStyle = "#c4602f"; f.fillRect(x + 3, ground - 7, 1, 6); f.fillRect(x + 7, ground - 7, 1, 6); f.fillStyle = "#5f7a35"; f.fillRect(x + 5, ground - 10, 2, 3); } }],   // Kürbis
  [{ w: 10, h: 14, d: (x) => { f.fillStyle = "#f4f8fa"; f.beginPath(); f.arc(x + 5, ground - 4, 5, 0, 7); f.fill(); f.beginPath(); f.arc(x + 5, ground - 11, 3.5, 0, 7); f.fill(); f.fillStyle = "#2e2a26"; f.fillRect(x + 4, ground - 12, 1, 1); f.fillRect(x + 6, ground - 12, 1, 1); f.fillStyle = "#e0782f"; f.fillRect(x + 7, ground - 11, 2, 1); f.fillStyle = "#c4473a"; f.fillRect(x + 2, ground - 8, 7, 1); } }],   // Schneemann
];
const BOX = { w: 10, h: 9, d: (x) => { f.fillStyle = "#c69a63"; f.fillRect(x, ground - 9, 10, 9); f.fillStyle = "#a97f4c"; f.fillRect(x, ground - 9, 10, 2); f.fillStyle = "#e9d4a8"; f.fillRect(x + 4, ground - 9, 2, 4); } };
function spawn() {
  const s0 = season(), s = { i: s0.f > .5 ? s0.n : s0.i }, k = Math.random() < .3 ? BOX : OBST[s.i][0];
  obs.push({ x: W + 10, ...k });
  spawnIn = Math.max(72, rnd(80, 150) - Math.min(15, score / 120));
}
function spawnDeco() {   // Bäume und Kleinigkeiten am Rand, passend zur Jahreszeit
  const s0 = season(), s = { i: s0.f > .3 ? s0.n : s0.i };
  trees.push({ x: W + 20, s: rnd(.8, 1.2), k: s.i, layer: Math.random() < .5 ? .5 : .75 });
  const small = [["tulip", "tulip", "daisy"], ["sunflower", "daisy", "butterfly"], ["mushroom", "leaves", "leaves"], ["snowpile", "pine", "snowpile"]][s.i];
  deco.push({ x: W + rnd(10, 60), k: small[Math.floor(Math.random() * 3)] });
  decoIn = rnd(25, 60);
}
function drawDeco(d) {
  const x = Math.round(d.x), y = ground;
  switch (d.k) {
    case "tulip": f.fillStyle = "#5f9a4b"; f.fillRect(x, y - 5, 1, 5); f.fillStyle = ["#e0566a", "#f2c14e", "#e58fae"][x % 3]; f.fillRect(x - 1, y - 7, 3, 2); f.fillRect(x - 1, y - 8, 1, 1); f.fillRect(x + 1, y - 8, 1, 1); break;
    case "daisy": f.fillStyle = "#fff"; f.fillRect(x - 1, y - 3, 3, 1); f.fillRect(x, y - 4, 1, 3); f.fillStyle = "#f2c14e"; f.fillRect(x, y - 3, 1, 1); break;
    case "sunflower": f.fillStyle = "#4f8a3a"; f.fillRect(x, y - 10, 1, 10); f.fillRect(x + 1, y - 6, 2, 1); f.fillStyle = "#f2c14e"; f.fillRect(x - 2, y - 13, 5, 5); f.fillStyle = "#6b4c36"; f.fillRect(x - 1, y - 12, 3, 3); break;
    case "mushroom": f.fillStyle = "#efe4d0"; f.fillRect(x, y - 3, 2, 3); f.fillStyle = "#c4473a"; f.fillRect(x - 2, y - 5, 6, 2); f.fillRect(x - 1, y - 6, 4, 1); f.fillStyle = "#fff"; f.fillRect(x, y - 5, 1, 1); break;
    case "leaves": for (let i = 0; i < 5; i++) { f.fillStyle = ["#e08a3c", "#c4602f", "#f0b45a"][i % 3]; f.fillRect(x + i * 2 - 4, y - 1 - (i % 2), 2, 1); } break;
    case "snowpile": f.fillStyle = "#f6f9fb"; f.beginPath(); f.ellipse(x, y, 6, 3, 0, Math.PI, 0); f.fill(); break;
    case "pine": f.fillStyle = "#3f6b52"; for (let i = 0; i < 3; i++) f.fillRect(x - 4 + i, y - 4 - i * 3, 9 - i * 2, 3); f.fillStyle = "#f4f8fa"; f.fillRect(x - 2, y - 10, 5, 1); f.fillRect(x - 3, y - 7, 2, 1); f.fillStyle = "#6b4c36"; f.fillRect(x, y - 2, 1, 2); break;
    case "butterfly": { const fy = y - 14 + Math.round(Math.sin(t * .15 + x) * 3), flap = Math.floor(t / 6) % 2; f.fillStyle = "#e9a23b"; f.fillRect(x - 2, fy - flap, 2, 2); f.fillRect(x + 1, fy - flap, 2, 2); f.fillStyle = "#2e2a26"; f.fillRect(x, fy, 1, 2); break; }
  }
}
function particles(s) {   // Blüten, Pollen, Blätter oder Schnee
  const want = [26, 10, 30, 60][s.i];
  if (parts.length < want && Math.random() < .5) parts.push({ x: rnd(0, W + 40), y: -4, vy: rnd(.15, .45), vx: rnd(-.4, -.1), p: rnd(0, 6), k: Math.random() < s.f ? s.n : s.i });
  for (const p of parts) { p.y += p.vy; p.x += p.vx - speed * .25 + Math.sin(t * .04 + p.p) * .2; }
  parts = parts.filter((p) => p.y < ground + 2 && p.x > -6);
  for (const p of parts) {
    const x = Math.round(p.x), y = Math.round(p.y);
    if (p.k === 0) { f.fillStyle = (x + y) % 2 ? "#f6c5d6" : "#fbe0ea"; f.fillRect(x, y, 2, 1); }
    else if (p.k === 1) { f.fillStyle = "rgba(255,240,170,.9)"; f.fillRect(x, y, 1, 1); }
    else if (p.k === 2) { f.fillStyle = ["#e08a3c", "#c4602f", "#f0b45a"][Math.floor(p.p) % 3]; f.fillRect(x, y, Math.floor(t / 10 + p.p) % 2 ? 2 : 1, Math.floor(t / 10 + p.p) % 2 ? 1 : 2); }
    else { f.fillStyle = "#fff"; f.fillRect(x, y, 1, 1); }
  }
}
/* ================= Spielablauf ================= */
function reset() { clearTimeout(restart); buffered = 0; obs = []; speed = 1.5; score = 0; over = false; cat.y = 0; cat.vy = 0; spawnIn = 60; root.querySelector(".a-over").classList.remove("on"); }
let buffered = 0, restart = 0;   // Sprung kurz vor der Landung gedrückt: wird bei der Landung ausgeführt
function jump() {
  if (over) return;
  if (cat.y === 0) { cat.vy = -4.2; buffered = 0; } else buffered = 8;
}
const catBox = () => ({ x: cat.x - 9, y: ground - 15 + cat.y, w: 22, h: 14 });
const hits = (o) => { const c = catBox(); return c.x < o.x + o.w - 2 && c.x + c.w > o.x + 2 && c.y + c.h > ground - o.h + 1; };
function step(dt) {
  t += dt; clock += dt * 16.67;
  // Wird nicht mehr gedrückt, übernimmt nach 2,5 Sekunden die Automatik, ohne die Runde neu zu starten
  if (mode === "play" && !over && (idle += dt) > 150) { mode = "auto"; root.querySelector(".a-hud").hidden = true; }
  if (over) return;
  speed = Math.min(2.6, speed + .00045 * dt); dist += speed * dt; score += .1 * dt * speed / 1.5;
  cat.vy += .22 * dt; cat.y = Math.min(0, cat.y + cat.vy * dt);
  if (cat.y === 0 && cat.vy > 0) { if (cat.vy > 1.5) cat.land = 1; cat.vy = 0; if (buffered > 0) jump(); }
  buffered = Math.max(0, buffered - dt);
  cat.land = Math.max(0, cat.land - .1 * dt);
  if ((spawnIn -= dt) <= 0) spawn();
  if ((decoIn -= dt) <= 0) spawnDeco();
  for (const o of obs) o.x -= speed * dt;
  for (const d of deco) d.x -= speed * dt;
  for (const tr of trees) tr.x -= speed * tr.layer * dt;
  obs = obs.filter((o) => o.x > -20); deco = deco.filter((d) => d.x > -10); trees = trees.filter((tr) => tr.x > -20);
  if (mode === "auto") {
    const n = obs.find((o) => o.x + o.w > cat.x - 8);
    if (n && cat.y === 0 && n.x - (cat.x + 14) < speed * 13) jump();
  }
  if (exit) cat.x += speed * 2 * dt;
  if (!exit && obs.some(hits)) {
    if (mode === "auto") { bumps++; obs = obs.filter((o) => !hits(o)); }
    else {
      over = true; hi = Math.max(hi, Math.floor(score)); root.querySelector(".a-over").classList.add("on");
      clearTimeout(restart); restart = setTimeout(() => { if (over) { mode = "auto"; reset(); root.querySelector(".a-hud").hidden = true; } }, 3000);   // nicht selbst neu gestartet: Automatik läuft weiter   // nach 3 Sekunden geht es von selbst weiter
    }
  }
}
let shown = -1;
function draw() {
  const s = season(), sc = s;
  // Himmel und Hügel (Hintergrund)
  const sky = g.createLinearGradient(0, 0, 0, ground);
  sky.addColorStop(0, mix(SEASONS[s.i].sky[0], SEASONS[s.n].sky[0], s.f)); sky.addColorStop(1, mix(SEASONS[s.i].sky[1], SEASONS[s.n].sky[1], s.f));
  g.fillStyle = sky; g.fillRect(0, 0, W, H);
  if (s.i === 1 || (s.i === 0 && s.f > 0)) { g.fillStyle = `rgba(255,236,160,${s.i === 1 ? 1 - s.f : s.f})`; g.beginPath(); g.arc(W * .8, H * .18, 9, 0, 7); g.fill(); }
  hills(ground - 22, 14, 70, dist * .2, col(s, "far"));
  hills(ground - 6, 9, 40, dist * .45, col(s, "mid"));
  // Vordergrund auf eigener Ebene (harte Kanten)
  f.clearRect(0, 0, W, H);
  for (const tr of trees.filter((tr) => tr.layer < .6)) tree(f, Math.round(tr.x), ground - 4, tr.s * .8, tr.k);
  for (const tr of trees.filter((tr) => tr.layer >= .6)) tree(f, Math.round(tr.x), ground, tr.s, tr.k);
  // Boden
  f.fillStyle = col(sc, "grass"); f.fillRect(0, ground, W, 3);
  f.fillStyle = col(sc, "soil"); f.fillRect(0, ground + 3, W, H - ground);
  f.fillStyle = col(sc, "grassD");
  for (let x = -Math.round(dist % 12); x < W; x += 12) { f.fillRect(x, ground - 1, 1, 1); f.fillRect(x + 5, ground + 5 + (x & 4 ? 3 : 0), 2, 1); }
  for (const d of deco) drawDeco(d);
  // Hindernisse: eigene Ebene, harte Kanten, dunkler Rand
  ob.clearRect(0, 0, W, H);
  const keep = f; f = ob;
  for (const o of obs) o.d(Math.round(o.x));
  f = keep;
  const oi = ob.getImageData(0, 0, W, H);
  for (let i = 3; i < oi.data.length; i += 4) oi.data[i] = oi.data[i] > 90 ? 255 : 0;
  ob.putImageData(oi, 0, 0);
  si.clearRect(0, 0, W, H); si.globalCompositeOperation = "source-over"; si.drawImage(obC, 0, 0);
  si.globalCompositeOperation = "source-in"; si.fillStyle = "#2e2a26"; si.fillRect(0, 0, W, H); si.globalCompositeOperation = "source-over";
  for (const [dx, dy] of [[1, 0], [-1, 0], [0, -1], [1, -1], [-1, -1]]) f.drawImage(siC, dx, dy);
  f.drawImage(obC, 0, 0);
  drawCat();
  particles(s);
  // harte Kanten: Halbtransparenz wegrechnen
  const img = f.getImageData(0, 0, W, H), a = img.data;
  for (let i = 3; i < a.length; i += 4) a[i] = a[i] > 90 ? 255 : 0;
  f.putImageData(img, 0, 0);
  g.drawImage(fgC, 0, 0);
  out.drawImage(low, 0, 0, W * P, H * P);
  // Karte passt sich der Jahreszeit an
  const now = s.f > .5 ? s.n : s.i;
  if (now !== shown) {
    shown = now;
    root.style.setProperty("--a-accent", SEASONS[now].accent);
    root.style.setProperty("--a-accent-d", SEASONS[now].accentD);
    const label = root.querySelector(".a-season");
    if (label) label.textContent = SEASONS[now].name;
  }
  if (mode === "play") {
    root.querySelector(".a-score").textContent = Math.floor(score);
    root.querySelector(".a-hi").textContent = "Rekord " + hi;
  }
}
let last = 0;
function loop(now) {
  if (!running) return;
  requestAnimationFrame(loop);   // zuerst: ein Fehler in einem Bild hält die Szene nicht an
  // Der Zeitstempel des ersten Bildes kann vor dem Start liegen: nie rückwärts laufen
  const dt = Math.max(0, Math.min(2.5, (now - last) / 16.67 || 1));
  last = now;
  step(dt);
  draw();
}
function play(e) {
  if (!running) return;
  if (e.type === "keydown" && ((e.code !== "Space" && e.code !== "ArrowUp") || e.target.closest?.("input, button, textarea"))) return;
  if (e.type === "pointerdown" && (e.target !== cv)) return;
  e.preventDefault();
  if (over) { reset(); idle = 0; return; }   // selbst neu gestartet: weiter selbst spielen
  if (mode === "auto") { mode = "play"; reset(); root.querySelector(".a-hud").hidden = false; }
  idle = 0;
  jump();
}
addEventListener("keydown", play); addEventListener("pointerdown", play); addEventListener("resize", () => { if (running) size(); });
function start(el) {
  root = el; cv = el.querySelector("canvas"); out = cv.getContext("2d");
  if (running) return;
  running = true; exit = 0; mode = "auto";
  size(); reset();
  trees = []; deco = []; parts = [];
  for (let i = 0; i < 8; i++) { spawnDeco(); trees[trees.length - 1].x = rnd(0, W); deco[deco.length - 1].x = rnd(0, W); }
  shown = -1; last = performance.now();
  requestAnimationFrame(loop);
}
const stop = () => { running = false; };
// Nach erfolgreicher Anmeldung: Katze rennt aus dem Bild
const leave = () => new Promise((done) => { exit = 1; mode = "auto"; setTimeout(done, 900); });
return { start, stop, leave, get bumps() { return bumps; } };
})();
