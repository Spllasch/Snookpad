// ---------- Netzplan: Geräte, Schnittstellen, Kabel, Ping ----------
const L2_KINDS = new Set(["Switch", "Access Point"]), ROUTER_KINDS = new Set(["Router", "Firewall"]);
const DEV_PREFIX = { Router: "R", Switch: "SW", PC: "PC", Laptop: "Laptop", Server: "Server", Firewall: "FW", Cloud: "Internet", "Access Point": "AP", Drucker: "Drucker" };
const DEV_IFACES = {
  Router: ["Gi0/0", "Gi0/1", "Gi0/2"], Switch: ["Fa0/1", "Fa0/2", "Fa0/3", "Fa0/4", "Fa0/5", "Fa0/6", "Fa0/7", "Fa0/8"],
  Firewall: ["wan", "lan", "dmz"], "Access Point": ["eth0", "wlan0"], Laptop: ["eth0", "wlan0"], Cloud: ["wan0"],
};
let netMode = "move", netDrag = null, pingSel = null, pingView = null, netPlace = null;

function newDevice(kind, items) {
  const same = items.filter((i) => i.type === "sticker" && i.kind === kind).length;
  const base = DEV_PREFIX[kind] || kind;
  return {
    id: "d" + Date.now() + Math.random().toString(36).slice(2, 6),
    name: kind === "Cloud" && !same ? "Internet" : base + (same + 1),
    ifaces: (DEV_IFACES[kind] || ["eth0"]).map((n) => ({ n, ip: "", p: "" })),
    gw: "",
  };
}
// Ältere Sticker ohne Geräte-Daten nachrüsten
function ensureDevices() {
  if (!page.items.some((i) => i.type === "sticker" && !i.id)) return;
  const items = [];
  page.items.forEach((i) => items.push(i.type === "sticker" && !i.id ? { ...i, ...newDevice(i.kind, items) } : i));
  page.items = items;
}
const devById = (id, items = page.items) => items.find((i) => i.type === "sticker" && i.id === id);
const cableOrder = new WeakMap();
function cablesFirst(items) {
  let list = cableOrder.get(items);
  if (!list) {
    list = items.some((i) => i.type === "cable") ? [...items.filter((i) => i.type === "cable"), ...items.filter((i) => i.type !== "cable")] : items;
    cableOrder.set(items, list);
  }
  return list;
}
function dropLooseCables(items) {
  const ids = new Set(items.filter((i) => i.type === "sticker" && i.id).map((i) => i.id));
  return items.filter((i) => i.type !== "cable" || (ids.has(i.a) && ids.has(i.b)));
}
function segDist(p, a, b) {
  const dx = b.x - a.x, dy = b.y - a.y, t = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / (dx * dx + dy * dy || 1)));
  return Math.hypot(p.x - a.x - t * dx, p.y - a.y - t * dy);
}

// --- IP-Rechnen ---
function parseIp(text) {
  const m = String(text || "").trim().match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
  if (!m) return null;
  const parts = m.slice(1).map(Number);
  return parts.some((v) => v > 255) ? null : ((parts[0] << 24) >>> 0) + (parts[1] << 16) + (parts[2] << 8) + parts[3];
}
const ipStr = (v) => [24, 16, 8, 0].map((sh) => (v >>> sh) & 255).join(".");
function parsePrefix(text) {
  const t = String(text || "").trim().replace(/^\//, "");
  if (/^\d{1,2}$/.test(t)) { const p = Number(t); return p <= 32 ? p : null; }
  const m = parseIp(t);
  if (m == null) return null;
  const bits = m.toString(2).padStart(32, "0");
  return /^1*0*$/.test(bits) ? bits.indexOf("0") === -1 ? 32 : bits.indexOf("0") : null;
}
const maskOf = (p) => (p === 0 ? 0 : (0xffffffff << (32 - p)) >>> 0);
function ipInfo(ipText, pText) {
  const ip = parseIp(ipText), p = parsePrefix(pText);
  if (ip == null || p == null) return null;
  const mask = maskOf(p), net = (ip & mask) >>> 0, bc = (net | (~mask >>> 0)) >>> 0;
  const hosts = p >= 31 ? 2 ** (32 - p) : 2 ** (32 - p) - 2;
  return { ip, p, mask, net, bc, first: p >= 31 ? net : net + 1, last: p >= 31 ? bc : bc - 1, hosts,
    warn: p < 31 && ip === net ? "Das ist die Netzadresse" : p < 31 && ip === bc ? "Das ist die Broadcast-Adresse" : "" };
}
const l3 = (dev) => (dev.ifaces || []).map((f) => ({ ...f, info: ipInfo(f.ip, f.p) })).filter((f) => f.info);
function infoLines(item) {
  if (!item.ifaces || settings.netInfo === false) return [];
  const lines = l3(item).map((f) => `${f.n} ${ipStr(f.info.ip)}/${f.info.p}`);
  if (item.gw && !L2_KINDS.has(item.kind)) lines.push(`GW ${item.gw}`);
  return lines;
}

// --- Kabel ---
function cableEnds(c) {
  const a = devById(c.a), b = devById(c.b);
  return a && b ? [{ x: a.x, y: a.y }, { x: b.x, y: b.y }] : null;
}
const MEDIUM_COLOR = { fiber: "#ea580c", wifi: "#0284c7" };
function paintCable(c, highlight) {
  const e = cableEnds(c);
  if (!e) return;
  const [a, b] = e, len = Math.hypot(b.x - a.x, b.y - a.y), r = 34;
  if (len < 2 * r + 4) return;
  const ux = (b.x - a.x) / len, uy = (b.y - a.y) / len;
  ctx.save();
  ctx.lineCap = "round";
  ctx.lineWidth = highlight ? 7 : 2.5;
  ctx.strokeStyle = highlight || MEDIUM_COLOR[c.medium] || css("--sheetInk");
  if (highlight) ctx.globalAlpha = 0.55;
  if (c.medium === "wifi" && !highlight) ctx.setLineDash([2, 7]);
  line(a.x + ux * r, a.y + uy * r, b.x - ux * r, b.y - uy * r);
  if (!highlight && settings.netInfo !== false && len > 150) {
    ctx.setLineDash([]);
    ctx.fillStyle = css("--sheetInk");
    ctx.globalAlpha = 0.7;
    ctx.font = '10px Consolas, "Courier New", monospace';
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(c.ai, a.x + ux * (r + 20) - uy * 10, a.y + uy * (r + 20) + ux * 10);
    ctx.fillText(c.bi, b.x - ux * (r + 20) - uy * 10, b.y - uy * (r + 20) + ux * 10);
  }
  ctx.restore();
}
function drawNetOverlay() {
  if (pingView) {
    pingView.cables.forEach((id) => { const c = page.items.find((i) => i.id === id); if (c) paintCable(c, pingView.ok ? "#1f8a4c" : "#dc2626"); });
    pingView.devs.forEach((id) => halo(devById(id), pingView.ok ? "#1f8a4c" : "#d97706"));
    if (pingView.bad) halo(devById(pingView.bad), "#dc2626");
  }
  if (pingSel) halo(devById(pingSel.id), css("--accent"));
  if (netDrag?.kind === "cable") {
    ctx.save();
    ctx.strokeStyle = css("--accent");
    ctx.lineWidth = 2.5;
    ctx.setLineDash([6, 6]);
    line(netDrag.from.x, netDrag.from.y, netDrag.to.x, netDrag.to.y);
    ctx.restore();
  }
}
function halo(dev, color) {
  if (!dev) return;
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 3;
  ctx.globalAlpha = 0.85;
  ctx.beginPath();
  ctx.arc(dev.x, dev.y, 40 * (dev.s || 1), 0, 7);
  ctx.stroke();
  ctx.restore();
}
const usedBy = (id, n, items = page.items) => items.filter((i) => i.type === "cable" && ((i.a === id && i.ai === n) || (i.b === id && i.bi === n)));
const isWifi = (n) => /wlan|wifi/i.test(n);
function freeIface(dev, medium) {
  const list = dev.ifaces || [];
  if (medium === "wifi") { const w = list.find((f) => isWifi(f.n)); if (w) return w.n; }
  return list.find((f) => !usedBy(dev.id, f.n).length && (medium === "wifi" || !isWifi(f.n)))?.n || list.find((f) => !usedBy(dev.id, f.n).length)?.n;
}
function nextIfaceName(dev) {
  const names = (dev.ifaces || []).map((f) => f.n), last = names.at(-1) || "eth0", m = last.match(/^(.*?)(\d+)$/);
  let i = m ? Number(m[2]) + 1 : names.length, name = m ? m[1] + i : "eth" + i;
  while (names.includes(name)) name = (m ? m[1] : "eth") + ++i;
  return name;
}
function netToast(text) {
  $("#state").textContent = text;
  clearTimeout(netToast.t);
  netToast.t = setTimeout(() => ($("#state").textContent = ""), 4000);
}
function createCable(A, B) {
  const medium = $("#medium").value, add = [];
  const end = (d) => {
    const n = freeIface(d, medium);
    if (n) return [d, n];
    const name = nextIfaceName(d), nd = { ...d, ifaces: [...(d.ifaces || []), { n: name, ip: "", p: "" }] };
    add.push([d, nd]);
    return [nd, name];
  };
  const [, ai] = end(A), [, bi] = end(B);
  remember(page.items);
  page.items = [...page.items.map((i) => add.find(([o]) => o === i)?.[1] || i), { type: "cable", id: "c" + Date.now(), a: A.id, ai, b: B.id, bi, medium }];
  netToast(`Kabel: ${A.name} ${ai} ↔ ${B.name} ${bi}`);
  render();
}
function editCable(c) {
  const A = devById(c.a), B = devById(c.b);
  const pickIface = (dev, current) => {
    const sel = el("select", "");
    (dev.ifaces || []).forEach((f) => {
      const busy = usedBy(dev.id, f.n).some((x) => x !== c);
      sel.add(new Option(f.n + (busy && !isWifi(f.n) ? " (belegt)" : ""), f.n));
    });
    sel.value = current;
    return sel;
  };
  const ai = pickIface(A, c.ai), bi = pickIface(B, c.bi), medium = el("select", "");
  [["Kupfer (LAN)", "copper"], ["Glasfaser", "fiber"], ["WLAN", "wifi"]].forEach(([l, v]) => medium.add(new Option(l, v)));
  medium.value = c.medium || "copper";
  const lab = (t) => { const s_ = el("small", t); return s_; };
  const commit = (items) => { remember(page.items); page.items = items; $("#pick").close(); render(); };
  $("#pick").replaceChildren(el("p", `Kabel ${A.name} ↔ ${B.name}`), lab(`Schnittstelle an ${A.name}`), ai, lab(`Schnittstelle an ${B.name}`), bi, lab("Kabelart"), medium,
    el("button", "Löschen", () => commit(page.items.filter((i) => i !== c))),
    el("button", "Abbrechen", () => $("#pick").close()),
    el("button", "Speichern", () => commit(page.items.map((i) => i === c ? { ...c, ai: ai.value, bi: bi.value, medium: medium.value } : i))));
  $("#pick").showModal();
}

// Eigenschaften eines Geräts: Name, Schnittstellen mit IP und Präfix, Gateway
function openDevice(dev) {
  const isL2 = L2_KINDS.has(dev.kind), isRouter = ROUTER_KINDS.has(dev.kind);
  const name = el("input", ""), rows = el("div", ""), gw = el("input", ""), list = (dev.ifaces || []).map((f) => ({ ...f, old: f.n }));
  name.value = dev.name || "";
  name.placeholder = "Gerätename";
  rows.className = "ifrows";
  gw.value = dev.gw || "";
  gw.placeholder = isRouter ? "Standardroute: Next Hop (optional), z. B. 10.0.0.1" : "Standard-Gateway, z. B. 192.168.1.1";
  const paintRows = () => {
    rows.replaceChildren();
    list.forEach((f, idx) => {
      const row_ = el("div", ""), n = el("input", ""), ip = el("input", ""), p = el("input", ""), del = el("button", "✕"), info = el("small", "");
      row_.className = "ifrow" + (isL2 ? " l2" : "");
      n.value = f.n; n.placeholder = "Name"; n.oninput = () => (f.n = n.value.trim());
      ip.value = f.ip; ip.placeholder = "IP-Adresse"; p.value = f.p; p.placeholder = "/24 oder Maske";
      const show = () => {
        if (!f.ip && !f.p) { info.textContent = ""; info.className = "ifinfo"; return; }
        const r = ipInfo(f.ip, f.p || "");
        if (!r) { info.textContent = parseIp(f.ip) == null ? "IP-Adresse ungültig" : "Präfix oder Subnetzmaske fehlt oder ist ungültig"; info.className = "ifinfo bad"; return; }
        info.className = "ifinfo" + (r.warn ? " bad" : "");
        info.textContent = (r.warn ? r.warn + " · " : "") + `Netz ${ipStr(r.net)}/${r.p} · Maske ${ipStr(r.mask)} · Broadcast ${ipStr(r.bc)} · Hosts ${ipStr(r.first)}–${ipStr(r.last)} (${r.hosts.toLocaleString("de-DE")})`;
      };
      ip.oninput = () => { f.ip = ip.value.trim(); show(); };
      p.oninput = () => { f.p = p.value.trim(); show(); };
      del.className = "icon";
      del.title = "Schnittstelle entfernen";
      del.onclick = () => { list.splice(idx, 1); paintRows(); };
      const used = f.old ? usedBy(dev.id, f.old) : [];
      const conn = el("small", used.length ? "↔ " + used.map((c) => { const other = devById(c.a === dev.id ? c.b : c.a); return `${other?.name} ${c.a === dev.id ? c.bi : c.ai}`; }).join(", ") : "frei");
      conn.className = "conn";
      row_.append(n, ...(isL2 ? [] : [ip, p]), conn, del);
      rows.append(row_);
      if (!isL2) { rows.append(info); show(); }
    });
    const addRow = el("button", "+ Schnittstelle", () => { list.push({ n: nextIfaceName({ ifaces: list }), ip: "", p: "" }); paintRows(); });
    addRow.className = "addif";
    rows.append(addRow);
  };
  paintRows();
  const error = el("small", "");
  error.className = "hint";
  const save_ = () => {
    const names = list.map((f) => f.n);
    if (names.some((n) => !n) || new Set(names).size !== names.length) { error.textContent = "Jede Schnittstelle braucht einen eindeutigen Namen."; return; }
    if (!isL2 && list.some((f) => (f.ip || f.p) && !ipInfo(f.ip, f.p))) { error.textContent = "Bitte die markierten IP-Angaben korrigieren."; return; }
    if (gw.value.trim() && parseIp(gw.value) == null) { error.textContent = "Gateway ist keine gültige IP-Adresse."; return; }
    const next = { ...dev, name: name.value.trim() || dev.name, gw: isL2 ? "" : gw.value.trim(), ifaces: list.map(({ n, ip, p }) => ({ n, ip: isL2 ? "" : ip, p: isL2 ? "" : p })) };
    const rename = new Map(list.filter((f) => f.old && f.old !== f.n).map((f) => [f.old, f.n])), kept = new Set(list.map((f) => f.old).filter(Boolean));
    remember(page.items);
    page.items = page.items.flatMap((i) => {
      if (i === dev) return [next];
      if (i.type !== "cable") return [i];
      let c = i;
      if (c.a === dev.id) { if (!kept.has(c.ai)) return []; c = { ...c, ai: rename.get(c.ai) || c.ai }; }
      if (c.b === dev.id) { if (!kept.has(c.bi)) return []; c = { ...c, bi: rename.get(c.bi) || c.bi }; }
      return [c];
    });
    $("#pick").close();
    render();
  };
  const sec = (t) => { const h = el("h5", t); h.className = "dsec"; return h; };
  $("#pick").replaceChildren(el("p", `${dev.kind} bearbeiten`), name, sec(isL2 ? "Ports" : "Schnittstellen"), rows,
    ...(isL2 ? [] : [sec(isRouter ? "Standardroute" : "Standard-Gateway"), gw]), error,
    el("button", "Löschen", () => { remember(page.items); page.items = dropLooseCables(page.items.filter((i) => i !== dev)); $("#pick").close(); render(); }),
    el("button", "Abbrechen", () => $("#pick").close()), el("button", "Speichern", save_));
  $("#pick").classList.add("wide");
  $("#pick").addEventListener("close", () => $("#pick").classList.remove("wide"), { once: true });
  $("#pick").showModal();
}

// --- Ping-Simulation ---
function netModel(items) {
  const key = (d, n) => d + "|" + n, adj = new Map();
  const add = (a, b, cable) => { if (!adj.has(a)) adj.set(a, []); adj.get(a).push([b, cable]); };
  items.filter((i) => i.type === "cable").forEach((c) => { add(key(c.a, c.ai), key(c.b, c.bi), c); add(key(c.b, c.bi), key(c.a, c.ai), c); });
  // Switch und Access Point verbinden alle eigenen Ports miteinander (Schicht 2)
  items.filter((i) => i.type === "sticker" && L2_KINDS.has(i.kind)).forEach((d) => {
    const ks = (d.ifaces || []).map((f) => key(d.id, f.n));
    ks.forEach((a) => ks.forEach((b) => a !== b && add(a, b, null)));
  });
  return { key, adj, items };
}
// Sucht im selben Segment (über Kabel, Switches, APs) eine Schnittstelle mit der Adresse ip
function findInSegment(model, start, ip, selfId) {
  const prev = new Map([[start, null]]), queue = [start];
  while (queue.length) {
    const node = queue.shift(), [devId, ifn] = node.split("|");
    if (devId !== selfId) {
      const dev = devById(devId, model.items), f = dev && l3(dev).find((x) => x.n === ifn);
      if (f && f.info.ip === ip) {
        const cables = [], l2 = new Set();
        for (let n = node; prev.get(n); n = prev.get(n)[0]) { const [, cable] = prev.get(n); if (cable) cables.push(cable.id); else l2.add(n.split("|")[0]); }
        return { dev, iface: ifn, cables, l2 };
      }
    }
    (model.adj.get(node) || []).forEach(([next, cable]) => { if (!prev.has(next)) { prev.set(next, [node, cable]); queue.push(next); } });
  }
  return null;
}
function trace(model, src, dst) {
  const hops = [], cables = new Set(), devs = new Set([src.id]);
  let dev = src, routers = 0, srcIp = null;
  for (let ttl = 0; ttl < 16; ttl++) {
    const ifs = l3(dev);
    if (ifs.some((f) => f.info.ip === dst)) return { ok: true, hops, cables, devs, routers, srcIp };
    let out = ifs.find((f) => ((dst & f.info.mask) >>> 0) === f.info.net), nextHop = dst;
    if (!out) {
      if (!dev.gw) return { ok: false, reason: ROUTER_KINDS.has(dev.kind) ? `${dev.name} kennt keinen Weg in das Netz von ${ipStr(dst)} (keine Standardroute).` : `${dev.name} hat kein Standard-Gateway eingetragen.`, bad: dev.id, hops, cables, devs, routers };
      nextHop = parseIp(dev.gw);
      out = ifs.find((f) => ((nextHop & f.info.mask) >>> 0) === f.info.net);
      if (!out) return { ok: false, reason: `Das Gateway ${dev.gw} von ${dev.name} liegt in keinem eigenen Netz.`, bad: dev.id, hops, cables, devs, routers };
    }
    srcIp ??= out.info.ip;
    if (!usedBy(dev.id, out.n, model.items).length) return { ok: false, reason: `${dev.name} ${out.n} hat kein Kabel.`, bad: dev.id, hops, cables, devs, routers };
    const found = findInSegment(model, model.key(dev.id, out.n), nextHop, dev.id);
    if (!found) return { ok: false, reason: `${ipStr(nextHop)} ist von ${dev.name} (${out.n}) aus nicht erreichbar. Kabel, IP-Adressen und Subnetz prüfen.`, bad: dev.id, hops, cables, devs, routers };
    found.cables.forEach((c) => cables.add(c));
    found.l2.forEach((d) => devs.add(d));
    devs.add(found.dev.id);
    hops.push({ from: dev, out: out.n, to: found.dev, in: found.iface, via: [...found.l2].map((id) => devById(id, model.items)?.name).filter(Boolean) });
    dev = found.dev;
    if (l3(dev).some((f) => f.info.ip === dst)) return { ok: true, hops, cables, devs, routers, srcIp };
    if (!ROUTER_KINDS.has(dev.kind)) return { ok: false, reason: `${dev.name} ist kein Router und leitet das Paket nicht weiter.`, bad: dev.id, hops, cables, devs, routers };
    routers++;
  }
  return { ok: false, reason: "Routing-Schleife: Die TTL ist abgelaufen.", hops, cables, devs, routers };
}
function pingClick(dev) {
  if (!pingSel) {
    if (!l3(dev).length) return netToast(`${dev.name} hat keine IP-Adresse.`);
    pingSel = dev;
    pingView = null;
    updateNetHint();
    return render();
  }
  if (dev.id === pingSel.id) { pingSel = null; updateNetHint(); return render(); }
  const targets = l3(dev);
  if (!targets.length) return netToast(`${dev.name} hat keine IP-Adresse.`);
  if (targets.length === 1) return runPing(pingSel, dev, targets[0]);
  ask(`Welche Adresse von ${dev.name} anpingen?`, targets.map((t) => [`${t.n}: ${ipStr(t.info.ip)}`, () => runPing(pingSel, dev, t)]));
}
function runPing(src, dstDev, target) {
  const model = netModel(page.items), dst = target.info.ip;
  const there = trace(model, src, dst);
  let back = null;
  if (there.ok) back = trace(model, dstDev, there.srcIp ?? l3(src)[0].info.ip);
  const ok = there.ok && back.ok, fail = !there.ok ? there : back;
  pingView = { ok, cables: new Set([...there.cables, ...(back?.cables || [])]), devs: new Set([...there.devs, ...(back?.devs || [])]), bad: ok ? null : fail.bad };
  pingSel = null;
  updateNetHint();
  render();
  const from = ipStr(there.srcIp ?? l3(src)[0].info.ip), ttl = 128 - (back?.routers ?? 0);
  const out = [`Ping wird ausgeführt für ${ipStr(dst)} mit 32 Bytes Daten:`];
  for (let i = 0; i < 4; i++) out.push(ok ? `Antwort von ${ipStr(dst)}: Bytes=32 Zeit<1ms TTL=${ttl}` : "Zeitüberschreitung der Anforderung.");
  out.push("", `Ping-Statistik für ${ipStr(dst)}:`, `    Pakete: Gesendet = 4, Empfangen = ${ok ? 4 : 0}, Verloren = ${ok ? 0 : 4} (${ok ? 0 : 100}% Verlust)`);
  const route = (t) => {
    const ol = el("ol", "");
    t.hops.forEach((h) => ol.append(el("li", `${h.from.name} (${h.out}) → ${h.via.length ? h.via.join(" → ") + " → " : ""}${h.to.name} (${h.in})`)));
    if (!t.hops.length) ol.append(el("li", "Das Paket hat das Gerät nicht verlassen."));
    return ol;
  };
  const status = el("div", ok ? "Erfolgreich: Antwort erhalten" : (there.ok ? "Hinweg klappt, aber die Antwort kommt nicht zurück: " : "Fehlgeschlagen: ") + fail.reason);
  status.className = "pstatus " + (ok ? "ok" : "bad");
  const pre = el("pre", out.join("\n"));
  pre.className = "pout";
  const sec = (t) => { const h = el("h5", t); h.className = "dsec"; return h; };
  $("#pick").replaceChildren(el("p", `Ping von ${src.name} (${from}) an ${dstDev.name} (${ipStr(dst)})`), status, sec("Hinweg"), route(there), ...(back ? [sec("Rückweg"), route(back)] : []), sec("Ausgabe"), pre, el("button", "Abbrechen", () => $("#pick").close()));
  $("#pick").classList.add("wide");
  $("#pick").addEventListener("close", () => $("#pick").classList.remove("wide"), { once: true });
  $("#pick").showModal();
}

// --- Zeiger im Netzplan-Werkzeug ---
// Gerätepalette im Netzplan-Werkzeug
function buildNetDevices() {
  const box = $("#netDevices");
  box.replaceChildren(...[...$("#sticker").options].slice(1).map((o) => {
    const tile = preview(o.value, 84, 66, () => paintSticker({ kind: o.value, x: 42, y: 33 }), () => {
      netPlace = netPlace === o.value ? null : o.value;
      netMode = netPlace ? "place" : "move";
      pingSel = null;
      pingView = null;
      buildNetDevices();
      updateNetHint();
      render();
    });
    tile.classList.toggle("active", netPlace === o.value);
    tile.title = o.value + " platzieren";
    return tile;
  }));
}
function updateNetHint() {
  const hint = $("#netHint");
  if (!hint) return;
  hint.textContent = netMode === "place" ? `${netPlace}: auf das Blatt klicken (mit Umschalt mehrere setzen)` : netMode === "move" ? "Gerät anklicken: Eigenschaften · ziehen: verschieben · Kabel anklicken: bearbeiten"
    : netMode === "cable" ? "Von einem Gerät zum anderen ziehen · Kabel anklicken: Schnittstellen ändern"
    : pingSel ? `Quelle ${pingSel.name}: jetzt das Ziel anklicken` : "Quelle anklicken, dann das Ziel";
  document.querySelectorAll("#netMode button").forEach((b) => b.classList.toggle("active", b.dataset.m === netMode));
}
function netDown(e, at) {
  ensureDevices();
  if (netMode === "place" && netPlace) {
    const zone = areaAt(at);
    if (!zone) return;
    remember(page.items);
    const spot = snap(at, e);
    page.items = [...page.items, { type: "sticker", on: zone.id, date: Date.now(), kind: netPlace, x: spot.x, y: spot.y, ...newDevice(netPlace, page.items) }];
    if (!e.shiftKey) { netPlace = null; netMode = "move"; buildNetDevices(); updateNetHint(); }
    return render();
  }
  const dev = [...page.items].reverse().find((i) => i.type === "sticker" && hit(i, at));
  const cable = !dev && [...page.items].reverse().find((i) => i.type === "cable" && hit(i, at));
  if (netMode === "ping") { if (dev) pingClick(dev); else { pingSel = null; pingView = null; updateNetHint(); render(); } return; }
  if (!dev) { if (cable) editCable(cable); else if (pingView) { pingView = null; render(); } return; }
  pingView = null;
  active = e.pointerId;
  canvas.setPointerCapture(active);
  before = page.items;
  netDrag = netMode === "cable" ? { kind: "cable", from: dev, to: at } : { kind: "move", dev, start: at, moved: false };
}
// Punktraster: 40 auf Netzplan-Papier, sonst 20; Alt schaltet das Einrasten ab
function snap(p, e) {
  if (e?.altKey) return p;
  const n = Math.max(0, Math.floor(p.y / STEP)), g = specOf(page, n).template === "net" ? 40 : 20, top = n * STEP;
  return { ...p, x: Math.round(p.x / g) * g, y: top + Math.round((p.y - top) / g) * g };
}
function netMove(e) {
  const p = point(e);
  if (netDrag.kind === "cable") { netDrag.to = p; return render(); }
  const dx = p.x - netDrag.start.x, dy = p.y - netDrag.start.y;
  if (!netDrag.moved && Math.hypot(dx, dy) < 5) return;
  netDrag.moved = true;
  const d = netDrag.dev, to = snap({ x: d.x + dx, y: d.y + dy }, e);
  page.items = before.map((i) => i === d ? { ...d, x: to.x, y: to.y } : i);
  render();
}
function netUp(d, e) {
  if (d.kind === "cable") {
    const p = point(e), target = [...page.items].reverse().find((i) => i.type === "sticker" && i !== d.from && hit(i, p));
    if (target) createCable(d.from, target);
    return render();
  }
  if (d.moved) { remember(before); return render(); }
  openDevice(d.dev);
}
document.querySelectorAll("#netMode button").forEach((b) => (b.onclick = () => { netMode = b.dataset.m; netPlace = null; buildNetDevices(); pingSel = null; pingView = null; updateNetHint(); render(); }));
