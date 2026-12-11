// ---------- Cloud: Anmeldung mit 2FA und Abgleich mit dem Snookpad-Server ----------
// Die Datenbank auf dem Server ist das Original. Der Browser hält eine Kopie (schneller Start, offline arbeiten).
// Änderungen landen in einer Warteschlange (Outbox) und werden gesendet, sobald der Server erreichbar ist.
const cloudOn = () => !!SERVER_URL;
const store_ = {
  get: (k, fallback = null) => { try { const v = localStorage.getItem("snookpad-" + k); return v === null ? fallback : JSON.parse(v); } catch { return fallback; } },
  set: (k, v) => { try { localStorage.setItem("snookpad-" + k, JSON.stringify(v)); } catch {} },
  del: (k) => { try { localStorage.removeItem("snookpad-" + k); } catch {} },
};
const cloud = {
  token: store_.get("token"),
  email: store_.get("email"),            // Benutzer, dem die Kopie in diesem Browser gehört
  admin: store_.get("admin", false),     // darf Registrierungen freigeben
  outbox: store_.get("outbox", { state: false, put: {}, del: {} }),
  known: new Set(store_.get("known", [])),   // Notizbücher, die der Server kennt
  lastSync: store_.get("lastSync", 0),
  deleted: new Set(store_.get("deleted", [])),   // hier gelöschte Notizbücher, bis die Übersicht gesendet ist
  base: store_.get("base", {}),                  // Stand beim letzten Abgleich: Notizbuch-id -> [Fach, Ordner, Name]
  stateUpdated: store_.get("stateUpdated", 0),
  sent: new Map(),                        // Notizbuch-id -> zuletzt gesendeter bzw. geladener Inhalt
  stateJson: null,
  ready: false, busy: false, pulling: false, error: "", retry: 0, timer: null,
};
const allPages = () => books.flatMap((b) => b.list.flatMap((s) => s.list));
const pendingCount = () => Object.keys(cloud.outbox.put).length + Object.keys(cloud.outbox.del).length + (cloud.outbox.state ? 1 : 0);
// Stand des letzten Abgleichs merken, um beim Zusammenführen Umbenennungen zuordnen zu können
function setBase(data) {
  cloud.base = {};
  (data.books || []).forEach((b) => b.list.forEach((s) => s.list.forEach((p) => (cloud.base[p.id] = [b.name, s.name, p.name]))));
  store_.set("base", cloud.base);
}
function persistCloud() {
  store_.set("outbox", cloud.outbox);
  store_.set("known", [...cloud.known]);
  store_.set("deleted", [...cloud.deleted]);
  store_.set("lastSync", cloud.lastSync);
  store_.set("stateUpdated", cloud.stateUpdated);
}
// Übersicht ohne Notizbuch-Inhalte; Einstellungen, die nur dieses Gerät betreffen, bleiben hier
const DEVICE_SETTINGS = ["penSeen", "finger", "idle"];
function cloudSnapshot() {
  const data = snapshot(false);
  data.settings = Object.fromEntries(Object.entries(settings).filter(([key]) => !DEVICE_SETTINGS.includes(key)));
  delete data.dark;
  return data;
}

async function api(method, path, body) {
  let res;
  try {
    res = await fetch(SERVER_URL + path, {
      method,
      headers: { "Content-Type": "application/json", ...(cloud.token ? { Authorization: "Bearer " + cloud.token } : {}) },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch { throw Object.assign(new Error("Server nicht erreichbar"), { offline: true }); }
  const data = await res.json().catch(() => ({}));
  if (res.status === 401 && cloud.token && !["/api/login", "/api/code"].includes(path)) sessionLost();
  if (!res.ok) throw Object.assign(new Error(data.error || "Fehler " + res.status), { status: res.status });
  return data;
}

// ---------- Start, Warteschlange, Senden ----------
// Nach dem Laden der Kopie: was nicht in der Warteschlange steht, gilt als schon auf dem Server
function cloudStart() {
  if (!cloudOn()) return document.documentElement.classList.remove("locked", "boot");
  document.querySelectorAll(".netdot").forEach((d) => (d.hidden = false));
  if (!cloud.pinging) {   // Statuspunkt regelmäßig prüfen (nur einmal einrichten)
    cloud.pinging = true;
    setInterval(() => { if (document.visibilityState === "visible" && $("#auth")?.hidden !== false) ping(); }, 60e3);
    addEventListener("online", ping); addEventListener("offline", ping);
  }
  if (!cloud.token) return showLogin();
  ping();
  allPages().forEach((p) => { if (!cloud.outbox.put[p.id]) cloud.sent.set(p.id, p.items); });
  cloud.stateJson = cloud.outbox.state ? null : JSON.stringify(cloudSnapshot());
  cloud.ready = true;
  cloudStatus();
  flush().then(pull).then(checkAdmin);
}
// Admin-Rechte abfragen und auf wartende Registrierungen hinweisen
async function checkAdmin() {
  try {
    const me = await api("GET", "/api/me");
    cloud.admin = me.admin;
    store_.set("admin", me.admin);
    if (!me.admin) return;
    const n = (await api("GET", "/api/admin/users")).users.filter((u) => u.status === "pending").length;
    if (n) toast(`${n} ${n === 1 ? "Registrierung wartet" : "Registrierungen warten"} auf Freigabe: Einstellungen › Benutzer`);
  } catch {}
}
// Wird nach jedem Speichern im Browser aufgerufen: Änderungen für den Server vormerken
function cloudChanged() {
  if (!cloud.ready) return;
  const ids = new Set();
  allPages().forEach((p) => {
    ids.add(p.id);
    if (cloud.sent.get(p.id) !== p.items) { cloud.outbox.put[p.id] = 1; delete cloud.outbox.del[p.id]; }
  });
  cloud.known.forEach((id) => { if (!ids.has(id)) { cloud.outbox.del[id] = 1; cloud.deleted.add(id); delete cloud.outbox.put[id]; } });
  const json = JSON.stringify(cloudSnapshot());
  if (json !== cloud.stateJson) cloud.outbox.state = true;
  persistCloud();
  cloudStatus();
  clearTimeout(cloud.timer);
  cloud.timer = setTimeout(flush, 1200);
}
async function flush() {
  if (!cloud.ready || !cloud.token || cloud.busy || !pendingCount()) return cloudStatus();
  cloud.busy = true;
  cloudStatus();
  try {
    for (const id of Object.keys(cloud.outbox.del)) {
      await api("DELETE", "/api/notebooks/" + id);
      delete cloud.outbox.del[id];
      cloud.known.delete(id);
      persistCloud();
    }
    for (const id of Object.keys(cloud.outbox.put)) {
      const p = allPages().find((x) => x.id === id);
      if (!p) { delete cloud.outbox.put[id]; continue; }
      const items = p.items;
      await api("PUT", "/api/notebooks/" + id, { items });
      cloud.sent.set(id, items);
      cloud.known.add(id);
      if (p.items === items) delete cloud.outbox.put[id];   // währenddessen geändert: bleibt vorgemerkt
      persistCloud();
    }
    for (let tries = 0; cloud.outbox.state && tries < 3; tries++) {
      const data = cloudSnapshot(), json = JSON.stringify(data);
      cloud.outbox.state = false;
      try {
        cloud.stateUpdated = (await api("PUT", "/api/state", { data, base: cloud.stateUpdated })).updated;
        cloud.stateJson = json;
        setBase(data);
        cloud.deleted.clear();
      } catch (e) {
        cloud.outbox.state = true;
        if (e.status !== 409) throw e;
        await mergeRemote();   // anderes Gerät war schneller: zusammenführen, dann erneut senden
      }
      persistCloud();
    }
    cloud.error = "";
    cloud.retry = 0;
  } catch (e) {
    cloud.error = e.offline ? "" : e.message;
    cloud.retry = Math.min(120, (cloud.retry || 5) * 2);   // später erneut versuchen
    clearTimeout(cloud.timer);
    if (cloud.token) cloud.timer = setTimeout(flush, cloud.retry * 1000);
  } finally {
    cloud.busy = false;
    cloudStatus();
  }
  if (pendingCount() && !cloud.error && !cloud.timer) cloud.timer = setTimeout(flush, 1200);
}

// ---------- Änderungen von anderen Geräten holen ----------
const quiet = () => active === null && !editor && !$("#pick").open && !richSel && !document.querySelector(".context");
async function pull() {
  if (!cloud.ready || !cloud.token || cloud.pulling || cloud.busy) return;
  if (pendingCount()) { await flush(); if (pendingCount()) return; }   // eigene Änderungen gehen vor
  if (!quiet()) return setTimeout(pull, 5000);
  cloud.pulling = true;
  try {
    const [st, nb] = await Promise.all([api("GET", "/api/state"), api("GET", "/api/notebooks?since=" + cloud.lastSync)]);
    if (pendingCount() || !quiet()) return;   // inzwischen etwas geändert: beim nächsten Mal
    const fetched = new Map();
    let changed = false;
    nb.notebooks.forEach((n) => {
      if (n.deleted) { cloud.known.delete(n.id); return; }
      cloud.known.add(n.id);
      fetched.set(n.id, n.items);
      const p = allPages().find((x) => x.id === n.id);
      if (p && p.items !== n.items) { p.items = n.items; changed = true; }
      cloud.sent.set(n.id, n.items);
    });
    if (st.data && st.updated !== cloud.stateUpdated) {
      await applyRemote(st.data, fetched);
      cloud.stateUpdated = st.updated;
      setBase(st.data);
      changed = true;
    }
    cloud.lastSync = nb.time;
    if (changed) {
      cloud.stateJson = JSON.stringify(cloudSnapshot());
      persistCloud();
      await write();
      reloadView();
    }
    persistCloud();
    cloud.error = "";
  } catch (e) { cloud.error = e.offline ? "" : e.message; }
  finally { cloud.pulling = false; cloudStatus(); }
}
// Zusammenführen, wenn beide Geräte die Übersicht geändert haben: Die eigene Fassung bleibt die Grundlage,
// Fächer, Ordner und Notizbücher, die nur auf dem Server stehen, kommen dazu (außer hier gelöscht).
async function mergeRemote() {
  const remote = await api("GET", "/api/state");
  if (!remote.data) { cloud.stateUpdated = remote.updated; return; }
  const where = {};   // Notizbuch-id -> Fach, Ordner, Notizbuch auf dem Server
  remote.data.books.forEach((rb) => rb.list.forEach((rs) => rs.list.forEach((rp) => (where[rp.id] = { rb, rs, rp }))));
  // 1. Auf dem anderen Gerät umbenannt, hier unverändert: neuen Namen übernehmen
  books.forEach((lb) => lb.list.forEach((ls) => ls.list.forEach((lp) => {
    const r = where[lp.id], b = cloud.base[lp.id];
    if (!r || !b) return;
    if (lb.name === b[0] && r.rb.name !== b[0]) { lb.name = r.rb.name; lb.color = r.rb.color; }
    if (ls.name === b[1] && r.rs.name !== b[1]) { ls.name = r.rs.name; ls.color = r.rs.color; ls.date = r.rs.date; }
    if (lp.name === b[2] && r.rp.name !== b[2]) lp.name = r.rp.name;
  })));
  // 2. Nur auf dem Server vorhandene Fächer, Ordner und Notizbücher ergänzen (außer hier gelöscht)
  const have = new Set(allPages().map((p) => p.id)), added = [];
  const keep = (p) => !have.has(p.id) && !cloud.deleted.has(p.id);
  const stub = (p) => { added.push(p.id); return { ...p, items: [], undo: [], redo: [] }; };
  const idsOf = (x) => new Set(x.list.flatMap((s) => s.list ? s.list.map((p) => p.id) : [s.id]));
  remote.data.books.forEach((rb) => {
    const rIds = idsOf(rb);
    const lb = books.find((b) => b.list.some((s) => s.list.some((p) => rIds.has(p.id)))) || books.find((b) => b.name === rb.name);
    if (!lb) {
      const list = rb.list.map((s) => ({ ...s, list: s.list.filter(keep).map(stub) })).filter((s) => s.list.length || !s.list.length && !rb.list.some((x) => x.list.some((p) => cloud.deleted.has(p.id))));
      if (list.length || !rb.list.length) books.push({ ...rb, list });
      return;
    }
    rb.list.forEach((rs) => {
      const sIds = new Set(rs.list.map((p) => p.id));
      const ls = lb.list.find((s) => s.list.some((p) => sIds.has(p.id))) || lb.list.find((s) => s.name === rs.name);
      const pages = rs.list.filter(keep).map(stub);
      if (!ls) { if (pages.length || !rs.list.length) lb.list.push({ ...rs, list: pages }); }
      else ls.list.push(...pages);
    });
  });
  ["events", "grades", "subjects"].forEach((key) => {
    const ids = new Set((agenda[key] || []).map((x) => x.id));
    agenda[key] = [...(agenda[key] || []), ...((remote.data.agenda || {})[key] || []).filter((x) => !ids.has(x.id))];
  });
  if (added.length) {   // Inhalte der dazugekommenen Notizbücher laden
    const all = await api("GET", "/api/notebooks?since=0"), byId = new Map(all.notebooks.filter((n) => !n.deleted).map((n) => [n.id, n.items]));
    allPages().forEach((p) => { if (added.includes(p.id)) { p.items = byId.get(p.id) || []; cloud.sent.set(p.id, p.items); cloud.known.add(p.id); } });
  }
  cloud.stateUpdated = remote.updated;
  await write();
  reloadView();
}
// Übersicht vom Server übernehmen; Inhalte kommen aus dem Abgleich oder der vorhandenen Kopie
async function applyRemote(data, fetched) {
  const local = new Map(allPages().map((p) => [p.id, p.items]));
  const ids = data.books.flatMap((b) => b.list.flatMap((s) => s.list.map((p) => p.id)));
  if (ids.some((id) => !fetched.has(id) && !local.has(id))) {   // fehlende Inhalte vollständig nachladen
    (await api("GET", "/api/notebooks?since=0")).notebooks.forEach((n) => !n.deleted && fetched.set(n.id, n.items));
  }
  const keep = Object.fromEntries(DEVICE_SETTINGS.map((key) => [key, settings[key]]));
  applyData(data, (id) => fetched.get(id) ?? local.get(id) ?? []);
  Object.assign(settings, keep);
  allPages().forEach((p) => cloud.sent.set(p.id, p.items));
  applySettings();
}
// Ansicht nach dem Abgleich neu aufbauen, ohne den Benutzer aus seiner Seite zu werfen
function reloadView() {
  if (!$("#write").hidden && page) {
    const id = page.id;
    for (const b of books) for (const s of b.list) for (const p of s.list) if (p.id === id) { book = b; section = s; page = p; return refresh(); }
    return showHome();
  }
  if (!$("#settings").hidden) return;
  if (!$("#home").hidden) {
    if (foldersBook && !$("#homeBack").hidden) { const b = books.find((x) => x.name === foldersBook.name); return b ? showFolders(b) : showHome(); }
    showHome();
  }
}
function cloudStatus() {
  if (!cloudOn()) return;
  const n = pendingCount(), box = $("#state");
  let text;
  if (!cloud.token) text = "Nicht angemeldet";
  else if (cloud.busy) text = "Wird gespeichert …";
  else if (n && !navigator.onLine) text = `Offline · ${n} ${n === 1 ? "Änderung wartet" : "Änderungen warten"}`;
  else if (n && cloud.error) text = `Nicht gesendet (${n})`;
  else if (n) text = "Wird gespeichert …";
  else text = "In der Cloud gespeichert";
  box.textContent = text;
  box.title = cloud.error || (cloud.lastSync ? "Zuletzt abgeglichen: " + new Date(cloud.lastSync).toLocaleString("de-DE") : "");
  box.classList.toggle("warn", !!(n && (cloud.error || !navigator.onLine)));
}
addEventListener("online", () => { cloud.retry = 0; flush().then(pull); });
addEventListener("offline", cloudStatus);
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") flush().then(pull); });
setInterval(() => { if (document.visibilityState === "visible") pull(); }, 60e3);

// ---------- Anmeldung ----------
function sessionLost() {
  cloud.token = null;   // Warteschlange bleibt und wird nach dem neuen Login gesendet
  store_.del("token");
  showLogin("Deine Anmeldung ist abgelaufen. Bitte melde dich neu an. Nicht gesendete Änderungen bleiben erhalten.");
}
// Anmeldeseite: Katze im Hintergrund, Karte mit Anmelden / Registrieren, 2FA ist Pflicht
const authUI = { view: "", timer: null };
function showLogin(notice = "") {
  let box = $("#auth");
  if (!box) {
    box = el("div", "");
    box.id = "auth";
    box.innerHTML = `<canvas class="a-scene"></canvas><div class="a-ui"><div class="lcard"><div class="lhead"><img alt=""><div><b>Snookpad</b><span class="lsub"><i></i><span class="a-season">Frühling</span></span></div><span class="ldot" title="Verbindung wird geprüft …"></span></div><div class="lview"></div></div></div><div class="a-over"><b>Autsch!</b><br><small>Leertaste oder tippen: neue Runde</small></div><div class="a-hud" hidden><span class="a-fish"></span><span class="a-score"></span><span class="a-hi"></span></div>`;
    box.querySelector(".lhead img").src = document.querySelector(".brand .logo img")?.src || "bilder/logo.jpg";
    document.body.append(box);
  }
  box.hidden = false;
  document.documentElement.classList.add("locked");
  document.documentElement.classList.remove("boot");
  LoginScene.start(box);
  clearInterval(authUI.timer);
  authUI.timer = setInterval(ping, 15e3);
  loginView(notice);
  ping();
}
// Grüner Punkt: Server und Datenbank erreichbar; rot: nicht erreichbar (Antwortzeit beim Drüberfahren)
async function ping() {
  const t0 = performance.now();
  let ok = false;
  try { const r = await fetch(SERVER_URL + "/api/health", { cache: "no-store" }); ok = r.ok && (await r.json()).db !== false; } catch {}
  const ms = Math.round(performance.now() - t0);
  document.querySelectorAll(".ldot, .netdot").forEach((dot) => {
    dot.classList.toggle("off", !ok);
    dot.title = ok ? `Server und Datenbank verbunden · ${ms} ms` : "Keine Verbindung zu Server oder Datenbank";
  });
  if (!$("#auth")?.hidden) {
    if (!ok && ["login", "register"].includes(authUI.view)) offlineView();
    else if (ok && authUI.view === "offline") loginView();
  }
  return ok;
}
function authCard(name, ...children) {
  authUI.view = name;
  const view = $("#auth .lview"), form = el("form", "");
  form.append(...children);
  view.replaceChildren(form);
  return form;
}
const authInput = (placeholder, type, attrs = {}) => { const i = el("input", ""); Object.assign(i, { placeholder, type, required: true, ...attrs }); return i; };
const authMsg = (text = "") => { const m = el("p", text); m.className = "lmsg" + (text ? " info" : ""); return m; };
const authButton = (text) => { const b = el("button", text); b.className = "lgo"; return b; };
function authTabs(active) {
  const tabs = el("div", "");
  tabs.className = "ltabs";
  [["Anmelden", "login"], ["Registrieren", "register"]].forEach(([text, key]) => {
    const b = el("button", text, () => { if (key !== active) (key === "login" ? loginView : registerView)(); });
    b.type = "button";
    if (key === active) b.className = "on";
    tabs.append(b);
  });
  return tabs;
}
function authFail(form, msg, e) {
  msg.textContent = e.offline ? "Server nicht erreichbar." : e.message;
  msg.className = "lmsg";
  form.closest(".lcard").classList.remove("shake");
  void form.offsetWidth;
  form.closest(".lcard").classList.add("shake");
}
const authBusy = (form, on) => { form.querySelectorAll("button, input").forEach((x) => (x.disabled = on)); form.querySelector(".lgo")?.classList.toggle("busy", on); };
function loginView(notice = "") {
  const mail = authInput("E-Mail", "email", { autocomplete: "username", value: cloud.email || "" });
  const pw = authInput("Passwort", "password", { autocomplete: "current-password" });
  const msg = authMsg(notice);
  const form = authCard("login", authTabs("login"), mail, pw, msg, authButton("Anmelden"));
  form.onsubmit = async (e) => {
    e.preventDefault();
    authBusy(form, true);
    try {
      const r = await api("POST", "/api/login", { email: mail.value, password: pw.value });
      codeView(r, mail.value.trim().toLowerCase());
    } catch (err) { authBusy(form, false); authFail(form, msg, err); }
  };
  (cloud.email ? pw : mail).focus();
}
function registerView() {
  const mail = authInput("E-Mail", "email", { autocomplete: "username" });
  const pw = authInput("Passwort (mind. 10 Zeichen)", "password", { autocomplete: "new-password", minLength: 10 });
  const pw2 = authInput("Passwort wiederholen", "password", { autocomplete: "new-password", minLength: 10 });
  const msg = authMsg();
  const form = authCard("register", authTabs("register"), mail, pw, pw2, msg, authButton("Weiter"));
  form.onsubmit = async (e) => {
    e.preventDefault();
    if (pw.value !== pw2.value) return authFail(form, msg, new Error("Die Passwörter stimmen nicht überein."));
    authBusy(form, true);
    try {
      const r = await api("POST", "/api/register", { email: mail.value, password: pw.value });
      cloud.email = mail.value.trim().toLowerCase();
      codeView({ ...r, step: "setup" }, cloud.email, true);   // 2FA ist Pflicht und wird sofort eingerichtet
    } catch (err) { authBusy(form, false); authFail(form, msg, err); }
  };
  mail.focus();
}
// Code aus der Authenticator-App; beim ersten Mal mit QR-Code zum Einrichten
function codeView(r, email, registering = false) {
  const parts = [el("h2", r.step === "setup" ? "2FA einrichten" : "Code aus der Authenticator-App")];
  if (r.step === "setup") {
    const qr = QR.canvas(r.uri, 150);
    qr.className = "lqr";
    const hint = el("p", "Mit der Authenticator-App scannen · ");
    hint.className = "lhint";
    const link = el("a", "Auf diesem Gerät öffnen");
    link.href = r.uri;
    const key = el("button", "Schlüssel anzeigen", () => { key.replaceWith(el("code", r.secret.match(/.{1,4}/g).join(" "))); });
    key.type = "button";
    key.className = "llink";
    hint.append(link, " · ", key);
    parts.push(qr, hint);
  }
  const boxes = el("div", "");
  boxes.className = "lcode";
  const inputs = Array.from({ length: 6 }, () => authInput("", "text", { inputMode: "numeric", maxLength: 1, autocomplete: "one-time-code", ariaLabel: "Ziffer" }));
  boxes.append(...inputs);
  const msg = authMsg();
  const back = el("button", "Zurück", () => (registering ? registerView : loginView)());
  back.type = "button";
  back.className = "llink";
  const form = authCard(r.step === "setup" ? "setup" : "code", ...parts, boxes, msg, back);
  let sending = false;
  const submit = async () => {
    const code = inputs.map((i) => i.value).join("");
    if (code.length < 6 || sending) return;
    sending = true;
    authBusy(form, true);
    try {
      const done = await api("POST", "/api/code", { ticket: r.ticket, code });
      if (done.pending) return waitView();
      cloud.admin = !!done.admin;
      store_.set("admin", cloud.admin);
      await LoginScene.leave();
      await loggedIn(done.token, email);
    } catch (err) {
      authBusy(form, false);
      authFail(form, msg, err);
      inputs.forEach((i) => (i.value = ""));
      inputs[0].focus();
    } finally { sending = false; }
  };
  inputs.forEach((input, n) => {
    input.oninput = () => {
      const digits = input.value.replace(/\D/g, "");
      if (digits.length > 1) { digits.slice(0, 6).split("").forEach((d, i) => (inputs[i].value = d)); inputs[Math.min(5, digits.length - 1)].focus(); }   // eingefügter oder automatisch ausgefüllter Code
      else { input.value = digits; if (digits && inputs[n + 1]) inputs[n + 1].focus(); }
      submit();
    };
    input.onkeydown = (e) => { if (e.key === "Backspace" && !input.value && inputs[n - 1]) inputs[n - 1].focus(); };
    input.maxLength = n === 0 ? 6 : 1;   // ins erste Feld darf der ganze Code eingefügt werden
  });
  form.onsubmit = (e) => { e.preventDefault(); submit(); };
  inputs[0].focus();
}
function waitView() {
  const ok = authButton("Zur Anmeldung");
  ok.type = "button";
  ok.onclick = () => loginView();
  const info = el("p", "2FA ist eingerichtet. Sobald der Admin dein Konto freigibt, kannst du dich anmelden.");
  info.className = "lhint";
  authCard("wait", el("h2", "Wartet auf Freigabe"), info, ok);
}
function offlineView() {
  const again = authButton("Nochmal versuchen");
  again.type = "button";
  again.onclick = () => ping();
  const info = el("p", "Der Snookpad-Server ist gerade nicht erreichbar. Snookpad versucht es weiter.");
  info.className = "lhint";
  authCard("offline", el("h2", "Keine Verbindung"), info, again);
}
function hideLogin() {
  $("#auth")?.setAttribute("hidden", "");
  document.documentElement.classList.remove("locked", "boot");
  LoginScene.stop();
  clearInterval(authUI.timer);
}
// Nach erfolgreicher Anmeldung: Kopie im Browser mit dem Konto zusammenbringen
async function loggedIn(token, email) {
  cloud.token = token;
  store_.set("token", token);
  const previous = cloud.email;
  if (previous && previous !== email) await wipeLocal();   // Kopie eines anderen Benutzers verwerfen
  const remote = await api("GET", "/api/state");
  const hasLocal = books.length > 0 || agenda.events.length > 0 || agenda.grades.length > 0;
  cloud.email = email;
  store_.set("email", email);
  hideLogin();
  if (previous === email) {   // nur neu angemeldet: Warteschlange einfach weiter senden
    if (!cloud.ready) cloudStart(); else { cloudStatus(); flush().then(pull).then(checkAdmin); }
    return;
  }
  const localData = { books, agenda: structuredClone(agenda) };
  if (remote.data) {
    const all = await api("GET", "/api/notebooks?since=0"), fetched = new Map();
    all.notebooks.forEach((n) => { if (!n.deleted) { fetched.set(n.id, n.items); cloud.known.add(n.id); } });
    let merge = false;
    if (hasLocal) merge = await new Promise((done) => {
      ask("In diesem Browser gibt es Notizen, die noch nicht in deinem Konto sind. Sollen sie zum Konto hinzugefügt werden?", [["Hinzufügen", () => done(true)], ["Nicht übernehmen", () => done(false)]]);
      $("#pick").addEventListener("close", () => setTimeout(() => done(false)), { once: true });   // Abbrechen: nicht übernehmen
    });
    applyData(remote.data, (id) => fetched.get(id) ?? []);
    cloud.stateUpdated = remote.updated;
    setBase(remote.data);
    cloud.lastSync = all.time;
    allPages().forEach((p) => cloud.sent.set(p.id, p.items));
    cloud.stateJson = JSON.stringify(cloudSnapshot());
    if (merge) mergeLocal(localData);
    applySettings();
  }
  // Konto noch leer: die Notizen dieses Browsers werden hochgeladen
  cloud.outbox = { state: true, put: {}, del: {} };
  cloud.ready = true;
  persistCloud();
  await write();
  cloudChanged();
  showHome();
  flush().then(checkAdmin);
}
function mergeLocal({ books: localBooks, agenda: localAgenda }) {
  const ids = new Set(allPages().map((p) => p.id));
  localBooks.forEach((b) => { if (!b.list.some((s) => s.list.some((p) => ids.has(p.id)))) books.push(b); });
  ["events", "grades", "subjects"].forEach((key) => {
    const have = new Set((agenda[key] || []).map((x) => x.id));
    agenda[key] = [...(agenda[key] || []), ...(localAgenda[key] || []).filter((x) => !have.has(x.id))];
  });
}
async function wipeLocal() {
  try { await request(db.transaction("data", "readwrite").objectStore("data").clear()); } catch {}
  ["outbox", "known", "deleted", "base", "lastSync", "stateUpdated", "email", "admin"].forEach(store_.del);
  cloud.admin = false;
  cloud.base = {};
  cloud.deleted = new Set();
  cloud.outbox = { state: false, put: {}, del: {} };
  cloud.known = new Set();
  cloud.lastSync = cloud.stateUpdated = 0;
  cloud.sent.clear();
  books = []; book = section = page = null;
  agenda = { events: [], grades: [], subjects: [] };
  trash = []; recent = [];
  storedIds = new Set();
}
async function logout(everywhere = false) {
  const n = pendingCount();
  const go = async () => {
    try { await api("POST", everywhere ? "/api/logout-all" : "/api/logout"); } catch {}
    cloud.ready = false;
    await wipeLocal();
    store_.del("token");
    location.reload();
  };
  if (n) ask(`${n} ${n === 1 ? "Änderung ist" : "Änderungen sind"} noch nicht auf dem Server. Beim Abmelden gehen sie verloren. Trotzdem abmelden?`, [["Abmelden", go]]);
  else go();
}

// ---------- Einstellungen: Konto ----------
function accountPane(add) {
  const n = pendingCount(), status = el("small", "");
  status.textContent = n ? `${n} ${n === 1 ? "Änderung wartet" : "Änderungen warten"} auf das Senden` : "Alles ist auf dem Server";
  const syncNow = el("button", "Jetzt abgleichen", async () => { await flush(); await pull(); renderSettings("Konto"); });
  const last = cloud.lastSync ? new Date(cloud.lastSync).toLocaleString("de-DE") : "noch nie";
  const out = el("button", "Abmelden", () => logout(false));
  const outAll = el("button", "Auf allen Geräten abmelden", () => ask("Auf allen Geräten abmelden, auch auf diesem?", [["Abmelden", () => logout(true)]]));
  outAll.className = "danger";
  // Passwort ändern
  const pwBox = el("form", ""), oldPw = el("input", ""), newPw = el("input", ""), pwMsg = el("small", "");
  pwBox.className = "pwform";
  Object.assign(oldPw, { type: "password", placeholder: "Bisheriges Passwort", autocomplete: "current-password", required: true });
  Object.assign(newPw, { type: "password", placeholder: "Neues Passwort (mind. 10 Zeichen)", autocomplete: "new-password", required: true, minLength: 10 });
  const pwBtn = el("button", "Ändern");
  pwBtn.type = "submit";
  pwBox.append(oldPw, newPw, pwBtn, pwMsg);
  pwBox.onsubmit = async (e) => {
    e.preventDefault();
    try { await api("POST", "/api/password", { old: oldPw.value, new: newPw.value }); pwMsg.textContent = "Passwort geändert. Andere Geräte wurden abgemeldet."; oldPw.value = newPw.value = ""; }
    catch (err) { pwMsg.textContent = err.message; }
  };
  // Angemeldete Geräte: jedes einzeln abmelden
  const devices = el("div", "");
  devices.className = "devlist";
  devices.append(el("small", "Lädt …"));
  const loadDevices = async () => {
    let list;
    try { list = (await api("GET", "/api/sessions")).sessions; } catch (e) { devices.replaceChildren(el("small", e.offline ? "Server nicht erreichbar." : e.message)); return; }
    devices.replaceChildren(...list.map((d) => {
      const row = el("div", ""), text = el("div", "");
      row.className = "dev";
      const name = el("b", d.name);
      if (d.current) { const me = el("span", "dieses Gerät"); me.className = "upill me"; name.append(me); }
      text.append(name, el("small", `zuletzt aktiv ${new Date(d.used).toLocaleString("de-DE", { dateStyle: "short", timeStyle: "short" })} · angemeldet seit ${new Date(d.created).toLocaleDateString("de-DE")}${d.ip ? " · " + d.ip : ""}`));
      const btn = d.current ? el("button", "Abmelden", () => logout(false))
        : el("button", "Abmelden", () => ask(`${d.name} abmelden? Dort muss man sich danach neu anmelden.`, [["Abmelden", async () => { try { await api("DELETE", "/api/sessions/" + d.id); loadDevices(); } catch (e) { toast(e.message); } }]]));
      row.append(text, btn);
      return row;
    }));
  };
  loadDevices();
  add(setRow("Angemeldet als", cloud.email || "", el("span", "")),
    setRow("Angemeldete Geräte", "Alle Geräte, auf denen dein Konto gerade angemeldet ist", el("span", "")), devices,
    setRow("Abgleich", `${status.textContent} · zuletzt: ${last}`, syncNow),
    setRow("Passwort ändern", "Meldet alle anderen Geräte ab", pwBox),
    setRow("Abmelden", "Entfernt die Kopie der Notizen aus diesem Browser", out),
    setRow("Überall abmelden", "Zum Beispiel, wenn ein Gerät verloren gegangen ist", outAll),
    setRow("Server", SERVER_URL, el("span", "")));
}

// ---------- Einstellungen: Server (nur Admin) – Zustand und Anmeldeprotokoll ----------
async function serverPane(pane) {
  const box = el("div", "");
  box.className = "srvpane";
  box.append(el("p", "Lädt …"));
  pane.append(box);
  let st, log;
  try { [st, log] = await Promise.all([api("GET", "/api/admin/status"), api("GET", "/api/admin/log?limit=300")]); }
  catch (e) { box.replaceChildren(el("p", e.offline ? "Server nicht erreichbar." : e.message)); return; }
  const mb = (b) => (b / 1048576).toFixed(b < 1048576 ? 2 : 1) + " MB";
  const since = (t) => { const h = Math.floor((Date.now() - t) / 36e5); return h < 1 ? "unter 1 Stunde" : h < 48 ? `${h} Stunden` : `${Math.floor(h / 24)} Tagen`; };
  const tile = (title, value, sub = "", warn = false) => { const t = el("div", ""); t.className = "stile" + (warn ? " warn" : ""); t.append(el("small", title), el("b", String(value)), el("span", sub)); return t; };
  const backupAge = st.backups.lastTime ? Date.now() - st.backups.lastTime : Infinity;
  const tiles = el("div", "");
  tiles.className = "stiles";
  tiles.append(
    tile("Server", "Version " + st.version, `läuft seit ${since(st.started)} · Node ${st.node}`),
    tile("Datenbank", mb(st.dbBytes), `${st.notebooks} Notizbücher`),
    tile("Letztes Backup", st.backups.lastTime ? new Date(st.backups.lastTime).toLocaleString("de-DE", { dateStyle: "short", timeStyle: "short" }) : "keins", `${st.backups.count} von ${st.backups.keep} aufbewahrt · ${mb(st.backups.bytes)}`, backupAge > 26 * 36e5),
    tile("Benutzer", st.users.total, `${st.users.active} aktiv · ${st.users.pending} wartend · ${st.users.blocked} gesperrt`),
    tile("Ohne 2FA", st.users.no2fa, "aktive Konten, die 2FA noch nicht eingerichtet haben", st.users.no2fa > 0),
    tile("Angemeldete Geräte", st.devices, "über alle Konten"),
    tile("Fehlversuche (24 h)", st.failed24h, "falsches Passwort oder falscher Code", st.failed24h >= 10),
    st.updates ? tile("Automatische Updates", st.updates.on ? "an" : "aus", st.updates.on ? `alle ${st.updates.every} Min. · zuletzt: ${st.updates.lastCheck ? new Date(st.updates.lastCheck).toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit" }) + ", " + st.updates.result : "noch nicht geprüft"}` : "SERVER_SOURCE fehlt", !st.updates.on || /fehlerhaft|nicht erreichbar/.test(st.updates.result)) : "");
  // Anmeldeprotokoll mit Filter
  const filter = { show: "all" };
  const logBox = el("div", ""), bar = el("div", "");
  bar.className = "seg";
  const table = () => {
    const rows = log.log.filter((r) => filter.show === "all" || (filter.show === "fail" ? !r.ok : r.ok));
    const t = el("table", ""), head = el("tr", "");
    t.className = "utable";
    ["Zeit", "E-Mail", "Ergebnis", "Gerät", "IP"].forEach((h) => head.append(el("th", h)));
    const thead = el("thead", ""), tbody = el("tbody", "");
    thead.append(head);
    rows.forEach((r) => {
      const tr = el("tr", ""), res = el("span", r.event);
      res.className = "upill " + (r.ok ? "ok" : "bad");
      [el("span", new Date(r.time).toLocaleString("de-DE", { dateStyle: "short", timeStyle: "medium" })), el("span", r.email || "–"), res, el("span", r.device || "–"), el("span", r.ip || "–")]
        .forEach((c) => { const td = el("td", ""); td.append(c); tr.append(td); });
      tbody.append(tr);
    });
    if (!rows.length) { const tr = el("tr", ""), td = el("td", "Keine Einträge."); td.colSpan = 5; td.className = "uempty"; tr.append(td); tbody.append(tr); }
    t.append(thead, tbody);
    const wrap = el("div", "");
    wrap.className = "uwrap";
    wrap.append(t);
    logBox.replaceChildren(wrap);
    bar.querySelectorAll("button").forEach((b) => b.classList.toggle("active", b.dataset.k === filter.show));
  };
  [["Alle", "all"], ["Fehlgeschlagen", "fail"], ["Erfolgreich", "ok"]].forEach(([name, k]) => { const b = el("button", name, () => { filter.show = k; table(); }); b.dataset.k = k; bar.append(b); });
  const reload = el("button", "Aktualisieren", () => renderSettings("Server"));
  const head = el("div", "");
  head.className = "loghead";
  head.append(el("h3", "Anmeldeprotokoll"), bar, reload);
  box.replaceChildren(tiles, head, el("small", `Die letzten ${log.log.length} Einträge · Einträge werden nach 90 Tagen gelöscht`), logBox);
  table();
}

// ---------- Einstellungen: Benutzer (nur Admin) ----------
// Benutzerverwaltung als Tabelle: Filter, Sortierung per Spaltenkopf, Aktionen je Konto
const usersView = { filter: "all", sort: "status", dir: 1 };
async function usersPane(pane) {
  const box = el("div", "");
  box.className = "ulist";
  box.append(el("p", "Lädt …"));
  pane.append(box);
  let list;
  try { list = (await api("GET", "/api/admin/users")).users; }
  catch (e) { box.replaceChildren(el("p", e.offline ? "Server nicht erreichbar." : e.message)); return; }
  const label = { active: "aktiv", pending: "wartet", blocked: "gesperrt" };
  const run = (email, action) => async () => {
    try {
      const r = await api("POST", "/api/admin/user", { email, action });
      if (r.password) ask(`Neues Passwort für ${email}: ${r.password} – gib es der Person weiter. Alle ihre Geräte wurden abgemeldet.`, []);
      renderSettings("Benutzer");
    } catch (e) { toast(e.message); }
  };
  const confirmRun = (email, action, text) => text ? () => ask(text, [["Ja", run(email, action)]]) : run(email, action);
  const menu = (u) => {
    const c = [];
    c.push(u.status === "blocked" ? ["Entsperren", run(u.email, "unblock")] : ["Sperren", confirmRun(u.email, "block", `${u.email} sperren? Alle Geräte werden sofort abgemeldet.`)]);
    c.push(["Neues Passwort", confirmRun(u.email, "password", `Neues Passwort für ${u.email} erzeugen?`)]);
    if (u.tfa) c.push(["2FA zurücksetzen", confirmRun(u.email, "reset-2fa", `2FA für ${u.email} zurücksetzen? Beim nächsten Login wird sie neu eingerichtet.`)]);
    c.push(u.admin ? ["Admin entfernen", run(u.email, "unadmin")] : ["Zum Admin machen", run(u.email, "admin")]);
    c.push(["Löschen", confirmRun(u.email, "delete", `${u.email} mit allen Notizen endgültig löschen?`)]);
    ask(u.email, c);
  };
  const filters = {
    all: ["Alle", () => true],
    pending: ["Wartend", (u) => u.status === "pending"],
    no2fa: ["Ohne 2FA", (u) => !u.tfa && u.status !== "pending"],
    blocked: ["Gesperrt", (u) => u.status === "blocked"],
    admin: ["Admins", (u) => u.admin],
  };
  const order = { pending: 0, active: 1, blocked: 2 };
  const keyOf = {
    email: (u) => u.email, status: (u) => order[u.status], admin: (u) => (u.admin ? 0 : 1), tfa: (u) => (u.tfa ? 1 : 0),
    created: (u) => u.created || 0, seen: (u) => u.seen || 0, mb: (u) => u.mb,
  };
  const day = (t) => (t ? new Date(t).toLocaleDateString("de-DE") : "–");
  const pill = (text, kind) => { const x = el("span", text); x.className = "upill " + kind; return x; };
  const cell = (...content) => { const td = el("td", ""); td.append(...content); return td; };
  const draw = () => {
    const count = (f) => list.filter(filters[f][1]).length;
    const summary = el("p", `${list.length} ${list.length === 1 ? "Konto" : "Konten"} · ${count("pending")} wartend · ${count("no2fa")} ohne 2FA · ${count("blocked")} gesperrt · ${count("admin")} ${count("admin") === 1 ? "Admin" : "Admins"}`);
    summary.className = "usum";
    const bar = el("div", "");
    bar.className = "seg";
    Object.entries(filters).forEach(([key, [name]]) => {
      const b = el("button", `${name} (${count(key)})`, () => { usersView.filter = key; draw(); });
      if (usersView.filter === key) b.className = "active";
      bar.append(b);
    });
    const cols = [["Mail", "email"], ["Status", "status"], ["Rolle", "admin"], ["2FA", "tfa"], ["Registriert", "created"], ["Aktiv", "seen"], ["Speicher", "mb"], ["", null]];
    const head = el("tr", "");
    cols.forEach(([name, key]) => {
      const th = el("th", name + (key && usersView.sort === key ? (usersView.dir > 0 ? " ▲" : " ▼") : ""));
      if (key) { th.className = "sortable"; th.onclick = () => { usersView.dir = usersView.sort === key ? -usersView.dir : 1; usersView.sort = key; draw(); }; }
      head.append(th);
    });
    const k = keyOf[usersView.sort];
    const shown = list.filter(filters[usersView.filter][1])
      .sort((a, b) => (k(a) < k(b) ? -1 : k(a) > k(b) ? 1 : a.email.localeCompare(b.email)) * (k(a) === k(b) ? 1 : usersView.dir));
    const rows = shown.map((u) => {
      const tr = el("tr", "");
      const ctl = el("div", "");
      ctl.className = "uact";
      if (u.status === "pending") {
        const ok = el("button", "Freigeben", run(u.email, "approve"));
        ok.className = "primary";
        const no = el("button", "Ablehnen", confirmRun(u.email, "delete", `Registrierung von ${u.email} ablehnen und löschen?`));
        no.className = "danger";
        ctl.append(ok, no);
      } else if (!u.me) ctl.append(el("button", "Aktionen", () => menu(u)));
      const mail = cell(el("b", u.email));
      if (u.me) mail.append(pill("du", "me"));
      tr.append(mail,
        cell(pill(label[u.status], u.status)),
        cell(el("span", u.admin ? "Admin" : "Benutzer")),
        cell(u.tfa ? pill("✓ eingerichtet", "ok") : u.status === "pending" ? el("span", "–") : pill("✗ fehlt", "bad")),
        cell(el("span", day(u.created))),
        cell(el("span", u.seen ? day(u.seen) : "noch nie")),
        cell(el("span", u.mb + " MB")),
        cell(ctl));
      return tr;
    });
    const table = el("table", "");
    table.className = "utable";
    const thead = el("thead", ""), tbody = el("tbody", "");
    thead.append(head);
    tbody.append(...rows);
    if (!rows.length) { const tr = el("tr", ""), td = el("td", "Keine Konten in dieser Auswahl."); td.colSpan = cols.length; td.className = "uempty"; tr.append(td); tbody.append(tr); }
    table.append(thead, tbody);
    const wrap = el("div", "");
    wrap.className = "uwrap";
    wrap.append(table);
    box.replaceChildren(summary, bar, wrap);
  };
  draw();
}
