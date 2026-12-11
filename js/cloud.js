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
const DEVICE_SETTINGS = ["penSeen", "finger"];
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
  if (!cloud.token) return showLogin();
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
function showLogin(notice = "") {
  let box = $("#auth");
  if (!box) { box = el("div", ""); box.id = "auth"; document.body.append(box); }
  box.hidden = false;
  document.documentElement.classList.add("locked");
  document.documentElement.classList.remove("boot");
  const card = el("form", ""), logo = document.querySelector(".brand .logo img")?.cloneNode();
  card.className = "acard";
  const head = el("div", "");
  head.className = "ahead";
  if (logo) head.append(logo);
  head.append(el("h1", "Snookpad"));
  const msg = el("p", notice);
  msg.className = "amsg";
  const field = (label, type, name, attrs = {}) => {
    const wrap = el("label", ""), input = el("input", "");
    Object.assign(input, { type, name, required: true, ...attrs });
    wrap.append(el("span", label), input);
    return [wrap, input];
  };
  const button = (text) => { const b = el("button", text); b.type = "submit"; b.className = "primary"; return b; };
  const busy = (form, on) => form.querySelectorAll("button, input").forEach((x) => (x.disabled = on));
  const fail = (e) => { msg.textContent = e.offline ? "Server nicht erreichbar. Bitte Internetverbindung prüfen." : e.message; msg.className = "amsg error"; };

  // Schritt 1: E-Mail und Passwort
  const [mailRow, mail] = field("E-Mail", "email", "email", { autocomplete: "username", value: cloud.email || "" });
  const [pwRow, pw] = field("Passwort", "password", "password", { autocomplete: "current-password" });
  const toRegister = el("button", "Noch kein Konto? Registrieren", () => registerStep());
  toRegister.type = "button";
  toRegister.className = "alink plain";
  card.append(head, msg, mailRow, pwRow, button("Anmelden"), toRegister);
  card.onsubmit = async (e) => {
    e.preventDefault();
    busy(card, true);
    try {
      const r = await api("POST", "/api/login", { email: mail.value, password: pw.value });
      codeStep(r, mail.value.trim().toLowerCase());
    } catch (err) { fail(err); busy(card, false); }
  };
  box.replaceChildren(card);
  (cloud.email ? pw : mail).focus();

  // Registrierung: das Konto wartet danach auf Freigabe durch einen Admin
  function registerStep() {
    const form = el("form", ""), info = el("p", "");
    form.className = "acard";
    info.className = "amsg";
    const [rMailRow, rMail] = field("E-Mail", "email", "email", { autocomplete: "username" });
    const [rPwRow, rPw] = field("Passwort (mindestens 10 Zeichen)", "password", "password", { autocomplete: "new-password", minLength: 10 });
    const [rPw2Row, rPw2] = field("Passwort wiederholen", "password", "password2", { autocomplete: "new-password", minLength: 10 });
    const back = el("button", "Zurück", () => showLogin());
    back.type = "button";
    const row = el("div", "");
    row.className = "arow";
    row.append(back, button("Registrieren"));
    form.append(head, el("h2", "Konto anlegen"), el("p", "Nach der Registrierung muss dein Konto erst freigegeben werden. Danach kannst du dich anmelden und richtest die Zwei-Faktor-Anmeldung ein."), info, rMailRow, rPwRow, rPw2Row, row);
    form.onsubmit = async (e) => {
      e.preventDefault();
      if (rPw.value !== rPw2.value) { info.textContent = "Die Passwörter stimmen nicht überein."; info.className = "amsg error"; return; }
      busy(form, true);
      try {
        await api("POST", "/api/register", { email: rMail.value, password: rPw.value });
        const done = el("div", "");
        done.className = "acard";
        const ok = el("button", "Zur Anmeldung", () => showLogin());
        ok.className = "primary";
        done.append(head, el("h2", "Registrierung eingegangen"), el("p", "Sobald dein Konto freigegeben ist, kannst du dich mit deiner E-Mail und deinem Passwort anmelden."), ok);
        cloud.email = rMail.value.trim().toLowerCase();
        box.replaceChildren(done);
      } catch (err) { info.textContent = err.offline ? "Server nicht erreichbar." : err.message; info.className = "amsg error"; busy(form, false); }
    };
    box.replaceChildren(form);
    rMail.focus();
  }

  // Schritt 2: Code aus der Authenticator-App (beim ersten Mal vorher einrichten)
  function codeStep(r, email) {
    const form = el("form", "");
    form.className = "acard";
    const info = el("p", "");
    info.className = "amsg";
    form.append(head);
    if (r.step === "setup") {
      form.append(el("h2", "Zwei-Faktor-Anmeldung einrichten"),
        el("p", "Scanne den QR-Code mit einer Authenticator-App, z. B. Google Authenticator, Microsoft Authenticator oder 2FAS. Danach den angezeigten 6-stelligen Code eingeben."));
      const qr = QR.canvas(r.uri, 220);
      qr.className = "aqr";
      const key = el("code", r.secret.match(/.{1,4}/g).join(" "));
      const link = el("a", "Auf diesem Gerät in der Authenticator-App öffnen");
      link.href = r.uri;
      link.className = "alink";
      const keyRow = el("p", "Oder den Schlüssel von Hand eintragen: ");
      keyRow.className = "akey";
      keyRow.append(key);
      form.append(qr, link, keyRow);
    } else form.append(el("p", "Gib den aktuellen 6-stelligen Code aus deiner Authenticator-App ein."));
    const [codeRow, code] = field("Code", "text", "code", { inputMode: "numeric", autocomplete: "one-time-code", pattern: "[0-9 ]{6,7}", maxLength: 7 });
    const back = el("button", "Zurück", () => showLogin());
    back.type = "button";
    const row = el("div", "");
    row.className = "arow";
    row.append(back, button(r.step === "setup" ? "Einrichten und anmelden" : "Bestätigen"));
    form.append(info, codeRow, row);
    form.onsubmit = async (e) => {
      e.preventDefault();
      busy(form, true);
      try {
        const done = await api("POST", "/api/code", { ticket: r.ticket, code: code.value });
        cloud.admin = !!done.admin;
        store_.set("admin", cloud.admin);
        await loggedIn(done.token, email);
      } catch (err) { info.textContent = err.offline ? "Server nicht erreichbar." : err.message; info.className = "amsg error"; busy(form, false); code.select(); }
    };
    box.replaceChildren(form);
    code.focus();
  }
}
function hideLogin() {
  $("#auth")?.setAttribute("hidden", "");
  document.documentElement.classList.remove("locked", "boot");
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
  add(setRow("Angemeldet als", cloud.email || "", el("span", "")),
    setRow("Abgleich", `${status.textContent} · zuletzt: ${last}`, syncNow),
    setRow("Passwort ändern", "Meldet alle anderen Geräte ab", pwBox),
    setRow("Abmelden", "Entfernt die Kopie der Notizen aus diesem Browser", out),
    setRow("Überall abmelden", "Zum Beispiel, wenn ein Gerät verloren gegangen ist", outAll),
    setRow("Server", SERVER_URL, el("span", "")));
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
        cell(u.status === "pending" ? el("span", "–") : u.tfa ? pill("✓ eingerichtet", "ok") : pill("✗ fehlt", "bad")),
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
