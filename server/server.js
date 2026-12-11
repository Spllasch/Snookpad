// Snookpad-Server: Anmeldung mit 2FA (Authenticator-App) und Speicherung der Notizen
// Läuft mit Node.js 22 ohne Zusatzpakete. Daten liegen in einer SQLite-Datei im Ordner DATA_DIR.
//
// Starten:            node server.js
// Benutzer anlegen:   node server.js user add <email> [passwort]
// Weitere Befehle:    node server.js help
"use strict";
const http = require("node:http");
const crypto = require("node:crypto");
const fs = require("node:fs");
const path = require("node:path");
const { DatabaseSync } = require("node:sqlite");

// ---------- Einstellungen (über Umgebungsvariablen) ----------
const PORT = Number(process.env.PORT || 8090);
const DATA_DIR = process.env.DATA_DIR || path.join(__dirname, "data");
const ORIGINS = (process.env.ALLOWED_ORIGINS || "https://spllasch.github.io").split(",").map((s) => s.trim()).filter(Boolean);
const SESSION_DAYS = Number(process.env.SESSION_DAYS || 365);   // wird bei jeder Nutzung verlängert
const KEEP_BACKUPS = Number(process.env.KEEP_BACKUPS || 14);
const MAX_BODY = 60 * 1024 * 1024;   // 60 MB je Anfrage (Bilder liegen in den Notizbüchern)
const MAX_PUBLIC_BODY = 10 * 1024;   // Anmeldung, Code, Registrierung: ohne Konto erreichbar, braucht nur wenige Bytes
const MAX_INFLIGHT = Number(process.env.MAX_INFLIGHT_MB || 300) * 1024 * 1024;   // alle gleichzeitig laufenden Uploads zusammen
let inflight = 0;   // Bytes, die gerade im Arbeitsspeicher auf Verarbeitung warten
const ISSUER = "Snookpad";
const VERSION = "1.3.2";
const STARTED = Date.now();
const LOG_DAYS = 90;   // Anmeldeprotokoll so lange aufheben
// Automatische Updates: neue server.js von GitHub holen und neu starten (Docker startet den Container wieder)
const SOURCE = process.env.SERVER_SOURCE || "";
const UPDATE_MIN = Number(process.env.AUTO_UPDATE_MIN ?? 15);   // 0 = aus
const updates = { on: !!SOURCE && UPDATE_MIN > 0, every: UPDATE_MIN, lastCheck: 0, result: "noch nicht geprüft" };
const MAX_PENDING = 10;   // höchstens so viele Registrierungen warten gleichzeitig auf Freigabe

fs.mkdirSync(path.join(DATA_DIR, "backups"), { recursive: true });
const db = new DatabaseSync(path.join(DATA_DIR, "snookpad.db"));
db.exec(`
  PRAGMA journal_mode = WAL;
  PRAGMA foreign_keys = ON;
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY, email TEXT UNIQUE NOT NULL, pw TEXT NOT NULL,
    totp TEXT, totp_pending TEXT, totp_last INTEGER DEFAULT 0, created INTEGER NOT NULL);
  CREATE TABLE IF NOT EXISTS sessions (
    hash TEXT PRIMARY KEY, user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    level INTEGER NOT NULL, created INTEGER NOT NULL, used INTEGER NOT NULL, expires INTEGER NOT NULL, device TEXT);
  CREATE TABLE IF NOT EXISTS state (
    user_id INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE, data TEXT NOT NULL, updated INTEGER NOT NULL);
  CREATE TABLE IF NOT EXISTS notebooks (
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE, id TEXT NOT NULL,
    items TEXT, updated INTEGER NOT NULL, deleted INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (user_id, id));
  CREATE INDEX IF NOT EXISTS notebooks_updated ON notebooks(user_id, updated);
`);
// Spalten, die mit Version 1.1 dazugekommen sind (Registrierung mit Freigabe, Admin)
const cols = db.prepare("PRAGMA table_info(users)").all().map((c) => c.name);
if (!cols.includes("status")) db.exec("ALTER TABLE users ADD COLUMN status TEXT NOT NULL DEFAULT 'active'");   // active, pending, blocked
if (!cols.includes("admin")) db.exec("ALTER TABLE users ADD COLUMN admin INTEGER NOT NULL DEFAULT 0");
if (!cols.includes("seen")) db.exec("ALTER TABLE users ADD COLUMN seen INTEGER");
// Version 1.2: Geräteliste (IP der Sitzung) und Anmeldeprotokoll
if (!db.prepare("PRAGMA table_info(sessions)").all().some((c) => c.name === "ip")) db.exec("ALTER TABLE sessions ADD COLUMN ip TEXT");
db.exec(`CREATE TABLE IF NOT EXISTS logins (
  id INTEGER PRIMARY KEY, time INTEGER NOT NULL, email TEXT, ok INTEGER NOT NULL, event TEXT NOT NULL, ip TEXT, device TEXT);
  CREATE INDEX IF NOT EXISTS logins_time ON logins(time);`);
const q = (sql) => db.prepare(sql);
// Zeitstempel in Millisekunden, streng steigend (zwei Speichervorgänge in derselben Millisekunde bleiben unterscheidbar)
let lastNow = 0;
const now = () => (lastNow = Math.max(Date.now(), lastNow + 1));

// ---------- Passwörter (scrypt) ----------
function hashPassword(pw) {
  const salt = crypto.randomBytes(16);
  return "s1:" + salt.toString("base64") + ":" + crypto.scryptSync(pw, salt, 64).toString("base64");
}
function checkPassword(pw, stored) {
  const [, salt, hash] = String(stored).split(":");
  if (!salt || !hash) return false;
  const a = crypto.scryptSync(pw, Buffer.from(salt, "base64"), 64), b = Buffer.from(hash, "base64");
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}
const DUMMY_HASH = hashPassword(crypto.randomBytes(12).toString("hex"));   // gleiche Rechenzeit bei unbekannter E-Mail

// ---------- TOTP (RFC 6238: 30 Sekunden, 6 Ziffern, SHA-1) ----------
const B32 = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
function base32(buf) {
  let bits = 0, value = 0, out = "";
  for (const byte of buf) {
    value = (value << 8) | byte; bits += 8;
    while (bits >= 5) { out += B32[(value >>> (bits - 5)) & 31]; bits -= 5; }
  }
  if (bits > 0) out += B32[(value << (5 - bits)) & 31];
  return out;
}
function unbase32(text) {
  let bits = 0, value = 0;
  const out = [];
  for (const ch of text.replace(/=+$/, "").toUpperCase()) {
    const v = B32.indexOf(ch);
    if (v < 0) continue;
    value = (value << 5) | v; bits += 5;
    if (bits >= 8) { out.push((value >>> (bits - 8)) & 255); bits -= 8; }
  }
  return Buffer.from(out);
}
function totpAt(secret, step) {
  const counter = Buffer.alloc(8);
  counter.writeBigUInt64BE(BigInt(step));
  const mac = crypto.createHmac("sha1", unbase32(secret)).update(counter).digest(), o = mac[19] & 15;
  return String((mac.readUInt32BE(o) & 0x7fffffff) % 1e6).padStart(6, "0");
}
// Prüft den Code (eine Stufe Toleranz für ungenaue Uhren); gibt die Zeitstufe zurück oder 0
function checkTotp(secret, code, notBefore = 0) {
  code = String(code || "").replace(/\s/g, "");
  if (!/^\d{6}$/.test(code)) return 0;
  const step = Math.floor(Date.now() / 30000);
  for (const s of [step, step - 1, step + 1]) {
    if (s > notBefore && crypto.timingSafeEqual(Buffer.from(totpAt(secret, s)), Buffer.from(code))) return s;
  }
  return 0;
}

// ---------- Geräte ----------
// Lesbarer Name aus dem User-Agent, z. B. "Chrome auf Windows" oder "Safari auf iPhone"
function deviceName(ua) {
  ua = String(ua || "");
  const os = /iPhone/.test(ua) ? "iPhone" : /iPad/.test(ua) || (/Macintosh/.test(ua) && /Mobile/.test(ua)) ? "iPad" : /Android/.test(ua) ? "Android"
    : /Windows/.test(ua) ? "Windows" : /Mac OS X|Macintosh/.test(ua) ? "Mac" : /CrOS/.test(ua) ? "Chromebook" : /Linux/.test(ua) ? "Linux" : "";
  const br = /Edg\//.test(ua) ? "Edge" : /SamsungBrowser/.test(ua) ? "Samsung Internet" : /OPR\//.test(ua) ? "Opera" : /Firefox|FxiOS/.test(ua) ? "Firefox"
    : /Chrome|CriOS/.test(ua) ? "Chrome" : /Safari/.test(ua) ? "Safari" : "";
  return br && os ? `${br} auf ${os}` : br || os || "Unbekanntes Gerät";
}
// Anmeldeprotokoll: jeder Versuch mit Ergebnis
function logEvent(req, email, ok, event) {
  const ip = ipOf(req), device = deviceName(req.headers["user-agent"]);
  q("INSERT INTO logins (time, email, ok, event, ip, device) VALUES (?, ?, ?, ?, ?, ?)").run(Date.now(), String(email || "").slice(0, 120), ok ? 1 : 0, event, ip, device);
  // auch im Container-Log (Dockhand › Logs), z. B. „✓ Angemeldet: lena@schule.de · Safari auf iPhone · 100.64.0.3“
  console.log(`${new Date().toLocaleString("de-DE")}  ${ok ? "✓" : "✗"} ${event}: ${email || "?"} · ${device} · ${ip}`);
}

// ---------- Sitzungen ----------
// level 1: Passwort richtig, 2FA steht noch aus (10 Minuten gültig); level 2: vollständig angemeldet
const tokenHash = (t) => crypto.createHash("sha256").update(String(t)).digest("hex");
function newSession(userId, level, req) {
  const token = crypto.randomBytes(32).toString("base64url"), t = now();
  const expires = level === 2 ? t + SESSION_DAYS * 864e5 : t + 10 * 60e3;
  q("INSERT INTO sessions (hash, user_id, level, created, used, expires, device, ip) VALUES (?, ?, ?, ?, ?, ?, ?, ?)").run(tokenHash(token), userId, level, t, t, expires, String(req.headers["user-agent"] || "").slice(0, 300), ipOf(req));
  return token;
}
function sessionOf(req, level = 2) {
  const token = (req.headers.authorization || "").replace(/^Bearer\s+/i, "");
  if (!token) return null;
  const s = q("SELECT * FROM sessions WHERE hash = ?").get(tokenHash(token));
  if (!s || s.expires < Date.now() || s.level !== level) return null;
  const user = q("SELECT id, email, totp, totp_pending, totp_last, status, admin FROM users WHERE id = ?").get(s.user_id);
  if (!user || user.status !== "active") return null;   // gesperrte Konten verlieren sofort den Zugang
  if (level === 2 && Date.now() - s.used > 36e5) {   // höchstens einmal pro Stunde verlängern
    q("UPDATE sessions SET used = ?, expires = ?, ip = ? WHERE hash = ?").run(Date.now(), Date.now() + SESSION_DAYS * 864e5, ipOf(req), s.hash);
    q("UPDATE users SET seen = ? WHERE id = ?").run(Date.now(), user.id);
  }
  return { ...s, user };
}

// ---------- Bremse gegen Passwort-Raten ----------
const fails = new Map();   // Schlüssel -> [Zeitpunkte der Fehlversuche]
const WINDOW = 15 * 60e3, LIMIT = 8;
function blocked(key) {
  const list = (fails.get(key) || []).filter((t) => Date.now() - t < WINDOW);
  fails.set(key, list);
  return list.length >= LIMIT;
}
const fail = (key) => fails.set(key, [...(fails.get(key) || []), Date.now()]);
setInterval(() => { for (const [key, list] of fails) if (!list.some((t) => Date.now() - t < WINDOW)) fails.delete(key); }, 60e3).unref();

// ---------- HTTP ----------
function send(res, status, body, req) {
  const origin = req?.headers.origin;
  const headers = {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff",
    "Referrer-Policy": "no-referrer",
    Vary: "Origin",
  };
  if (origin && ORIGINS.includes(origin)) {
    headers["Access-Control-Allow-Origin"] = origin;
    headers["Access-Control-Allow-Headers"] = "Authorization, Content-Type";
    headers["Access-Control-Allow-Methods"] = "GET, POST, PUT, DELETE, OPTIONS";
    headers["Access-Control-Max-Age"] = "86400";
  }
  res.writeHead(status, headers);
  res.end(body === undefined ? "" : JSON.stringify(body));
}
// Liest den JSON-Inhalt. Zu groß für diese Anfrage: Abbruch (413).
// Alle Uploads zusammen über MAX_INFLIGHT: Inhalt wird verworfen und mit 503 geantwortet; die App sendet später erneut.
function readBody(req, limit = MAX_BODY) {
  return new Promise((resolve, reject) => {
    const tooBig = () => Object.assign(new Error("Zu groß"), { status: 413 });
    if (Number(req.headers["content-length"]) > limit) { reject(tooBig()); req.resume(); return; }
    let chunks = [], size = 0, held = 0, busy = false, done = false;
    const release = () => { inflight -= held; held = 0; chunks = []; };
    const finish = (fn, v) => { if (done) return; done = true; release(); fn(v); };
    req.on("data", (c) => {
      if (done) return;
      size += c.length;
      if (size > limit) { finish(reject, tooBig()); req.destroy(); return; }
      if (busy) return;   // verwerfen, nur noch bis zum Ende mitlesen
      if (inflight + c.length > MAX_INFLIGHT) { busy = true; release(); return; }
      inflight += c.length; held += c.length; chunks.push(c);
    });
    req.on("end", () => {
      if (busy) return finish(reject, Object.assign(new Error("Server gerade ausgelastet, wird gleich erneut gesendet."), { status: 503 }));
      if (!size) return finish(resolve, {});
      let data;
      try { data = JSON.parse(Buffer.concat(chunks).toString("utf8")); }
      catch { return finish(reject, Object.assign(new Error("Ungültige Daten"), { status: 400 })); }
      finish(resolve, data);
    });
    req.on("error", (e) => finish(reject, e));
    req.on("close", () => { if (!done) finish(reject, Object.assign(new Error("Abgebrochen"), { status: 400 })); });
  });
}
const otpauth = (email, secret) => `otpauth://totp/${encodeURIComponent(ISSUER + ":" + email)}?secret=${secret}&issuer=${encodeURIComponent(ISSUER)}&algorithm=SHA1&digits=6&period=30`;
const ipOf = (req) => String(req.headers["x-forwarded-for"] || req.socket.remoteAddress || "").split(",")[0].trim();
// Hinter dem Tunnel kommen ohne weitergereichte Adresse alle Anfragen von 127.0.0.1: dann nur pro E-Mail bremsen
const ipKey = (req) => { const ip = ipOf(req); return /^(127\.|::1$|::ffff:127\.)/.test(ip) ? null : "ip:" + ip; };

const routes = {
  // Server und Datenbank erreichbar? (für den grünen/roten Punkt in Snookpad)
  "GET /api/health": () => {
    try { q("SELECT COUNT(*) AS n FROM users").get(); return [200, { ok: true, db: true, version: VERSION }]; }
    catch (e) { console.error("Datenbank nicht erreichbar:", e.message); return [503, { ok: false, db: false, version: VERSION }]; }
  },

  // Schritt 1: E-Mail und Passwort. Antwort: 2FA-Code nötig oder 2FA erst einrichten
  "POST /api/login": async (req, body) => {
    const email = String(body.email || "").trim().toLowerCase(), key = "login:" + ipOf(req) + ":" + email;
    const ipk = ipKey(req);
    if (blocked(key) || (ipk && blocked(ipk))) { logEvent(req, email, false, "Zu viele Versuche"); return [429, { error: "Zu viele Versuche. Bitte 15 Minuten warten." }]; }
    const user = q("SELECT * FROM users WHERE email = ?").get(email);
    const ok = checkPassword(String(body.password || ""), user ? user.pw : DUMMY_HASH);
    if (!user || !ok) { fail(key); if (ipk) fail(ipk); logEvent(req, email, false, user ? "Passwort falsch" : "Unbekannte E-Mail"); return [401, { error: "E-Mail oder Passwort falsch." }]; }
    if (user.status === "pending") { logEvent(req, email, false, "Wartet auf Freigabe"); return [403, { error: "Dein Konto wartet noch auf Freigabe. Bitte später erneut versuchen." }]; }
    if (user.status === "blocked") { logEvent(req, email, false, "Konto gesperrt"); return [403, { error: "Dieses Konto ist gesperrt." }]; }
    const ticket = newSession(user.id, 1, req);
    if (user.totp) return [200, { step: "code", ticket }];
    const secret = base32(crypto.randomBytes(20));
    q("UPDATE users SET totp_pending = ? WHERE id = ?").run(secret, user.id);
    return [200, { step: "setup", ticket, secret, uri: otpauth(user.email, secret) }];
  },
  // Schritt 2: Code aus der Authenticator-App (beim ersten Mal wird damit die 2FA eingerichtet)
  "POST /api/code": async (req, body) => {
    const token = String(body.ticket || ""), s = q("SELECT * FROM sessions WHERE hash = ?").get(tokenHash(token));
    if (!s || s.level !== 1 || s.expires < Date.now()) return [401, { error: "Anmeldung abgelaufen. Bitte neu anmelden." }];
    const user = q("SELECT * FROM users WHERE id = ?").get(s.user_id), key = "code:" + user?.id;
    // Neu registriert: 2FA wird schon jetzt eingerichtet, angemeldet wird erst nach der Freigabe
    const setupOnly = user?.status === "pending" && !user.totp;
    if (!user || (user.status !== "active" && !setupOnly)) return [403, { error: "Dieses Konto ist nicht freigegeben." }];
    if (blocked(key)) return [429, { error: "Zu viele falsche Codes. Bitte 15 Minuten warten." }];
    const secret = user.totp || user.totp_pending;
    const step = secret && checkTotp(secret, body.code, user.totp_last);
    if (!step) { fail(key); logEvent(req, user.email, false, "2FA-Code falsch"); return [401, { error: "Code falsch. Bitte den aktuellen Code aus der App eingeben." }]; }
    q("UPDATE users SET totp = ?, totp_pending = NULL, totp_last = ? WHERE id = ?").run(secret, step, user.id);
    q("DELETE FROM sessions WHERE hash = ?").run(s.hash);
    if (setupOnly) { logEvent(req, user.email, true, "2FA eingerichtet, wartet auf Freigabe"); return [200, { pending: true }]; }
    q("UPDATE users SET seen = ? WHERE id = ?").run(Date.now(), user.id);
    logEvent(req, user.email, true, "Angemeldet");
    return [200, { token: newSession(user.id, 2, req), email: user.email, admin: !!user.admin }];
  },
  // Registrierung: Konto entsteht gesperrt und wird erst von einem Admin freigegeben
  "POST /api/register": async (req, body) => {
    const email = String(body.email || "").trim().toLowerCase(), password = String(body.password || "");
    if (blocked("register") || blocked("register:" + email)) return [429, { error: "Zu viele Registrierungen. Bitte später erneut versuchen." }];
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 120) return [400, { error: "Bitte eine gültige E-Mail-Adresse eingeben." }];
    if (password.length < 10) return [400, { error: "Das Passwort braucht mindestens 10 Zeichen." }];
    fail("register"); fail("register:" + email);
    if (q("SELECT 1 FROM users WHERE email = ?").get(email)) return [409, { error: "Für diese E-Mail gibt es schon ein Konto." }];
    if (q("SELECT COUNT(*) AS n FROM users WHERE status = 'pending'").get().n >= MAX_PENDING) return [503, { error: "Zurzeit sind keine Registrierungen möglich. Bitte später erneut versuchen." }];
    const secret = base32(crypto.randomBytes(20));
    const id = q("INSERT INTO users (email, pw, created, status, totp_pending) VALUES (?, ?, ?, 'pending', ?)").run(email, hashPassword(password), Date.now(), secret).lastInsertRowid;
    logEvent(req, email, true, "Registriert");
    // Pflicht: direkt danach 2FA einrichten (mit diesem Ticket, 10 Minuten gültig)
    return [200, { ok: true, ticket: newSession(Number(id), 1, req), secret, uri: otpauth(email, secret) }];
  },
  // Admin: Benutzer verwalten
  "GET /api/admin/users": (req, body, s) => {
    if (!s.user.admin) return [403, { error: "Nur für Admins." }];
    const users = q("SELECT id, email, status, admin, totp IS NOT NULL AS tfa, created, seen FROM users ORDER BY status = 'pending' DESC, email").all();
    const size = q("SELECT user_id, SUM(LENGTH(items)) AS n FROM notebooks GROUP BY user_id").all().reduce((m, r) => ({ ...m, [r.user_id]: r.n }), {});
    return [200, { users: users.map((u) => ({ email: u.email, status: u.status, admin: !!u.admin, tfa: !!u.tfa, created: u.created, seen: u.seen, mb: Math.round((size[u.id] || 0) / 1e5) / 10, me: u.id === s.user.id })) }];
  },
  "POST /api/admin/user": async (req, body, s) => {
    if (!s.user.admin) return [403, { error: "Nur für Admins." }];
    const user = q("SELECT * FROM users WHERE email = ?").get(String(body.email || "").toLowerCase());
    if (!user) return [404, { error: "Benutzer nicht gefunden." }];
    if (user.id === s.user.id && ["block", "delete", "unadmin"].includes(body.action)) return [400, { error: "Das geht nicht mit dem eigenen Konto." }];
    const logoutAll = () => q("DELETE FROM sessions WHERE user_id = ?").run(user.id);
    switch (body.action) {
      case "approve": case "unblock": q("UPDATE users SET status = 'active' WHERE id = ?").run(user.id); return [200, { ok: true }];
      case "block": q("UPDATE users SET status = 'blocked' WHERE id = ?").run(user.id); logoutAll(); return [200, { ok: true }];
      case "reset-2fa": q("UPDATE users SET totp = NULL, totp_pending = NULL, totp_last = 0 WHERE id = ?").run(user.id); logoutAll(); return [200, { ok: true }];
      case "password": {
        const pw = crypto.randomBytes(9).toString("base64url");
        q("UPDATE users SET pw = ? WHERE id = ?").run(hashPassword(pw), user.id); logoutAll();
        return [200, { password: pw }];
      }
      case "admin": q("UPDATE users SET admin = 1 WHERE id = ?").run(user.id); return [200, { ok: true }];
      case "unadmin": q("UPDATE users SET admin = 0 WHERE id = ?").run(user.id); return [200, { ok: true }];
      case "delete": q("DELETE FROM users WHERE id = ?").run(user.id); return [200, { ok: true }];
    }
    return [400, { error: "Unbekannte Aktion." }];
  },
  // Angemeldete Geräte des eigenen Kontos
  "GET /api/sessions": (req, body, s) => {
    const rows = q("SELECT hash, created, used, device, ip FROM sessions WHERE user_id = ? AND level = 2 AND expires > ? ORDER BY used DESC").all(s.user.id, Date.now());
    return [200, { sessions: rows.map((r) => ({ id: r.hash.slice(0, 16), name: deviceName(r.device), created: r.created, used: r.used, ip: r.ip || "", current: r.hash === s.hash })) }];
  },
  "DELETE /api/sessions/:id": (req, body, s, url, id) => {
    const r = q("DELETE FROM sessions WHERE user_id = ? AND substr(hash, 1, 16) = ? AND level = 2").run(s.user.id, id);
    return r.changes ? [200, { ok: true, self: s.hash.startsWith(id) }] : [404, { error: "Gerät nicht gefunden." }];
  },
  // Admin: Zustand des Servers
  "GET /api/admin/status": (req, body, s) => {
    if (!s.user.admin) return [403, { error: "Nur für Admins." }];
    const file = (f) => { try { return fs.statSync(f).size; } catch { return 0; } };
    const dbFile = path.join(DATA_DIR, "snookpad.db"), dir = path.join(DATA_DIR, "backups");
    const backups = fs.readdirSync(dir).filter((f) => f.endsWith(".db")).sort();
    const lastB = backups.at(-1), count = (sql, ...a) => q(sql).get(...a).n;
    return [200, {
      version: VERSION, node: process.version, started: STARTED, time: Date.now(),
      dbBytes: file(dbFile) + file(dbFile + "-wal"),
      backups: { count: backups.length, keep: KEEP_BACKUPS, last: lastB || null, lastTime: lastB ? fs.statSync(path.join(dir, lastB)).mtimeMs : null, bytes: lastB ? file(path.join(dir, lastB)) : 0 },
      users: {
        total: count("SELECT COUNT(*) AS n FROM users"), active: count("SELECT COUNT(*) AS n FROM users WHERE status = 'active'"),
        pending: count("SELECT COUNT(*) AS n FROM users WHERE status = 'pending'"), blocked: count("SELECT COUNT(*) AS n FROM users WHERE status = 'blocked'"),
        admins: count("SELECT COUNT(*) AS n FROM users WHERE admin = 1"), no2fa: count("SELECT COUNT(*) AS n FROM users WHERE totp IS NULL AND status != 'pending'"),
      },
      devices: count("SELECT COUNT(*) AS n FROM sessions WHERE level = 2 AND expires > ?", Date.now()),
      notebooks: count("SELECT COUNT(*) AS n FROM notebooks WHERE deleted = 0"),
      failed24h: count("SELECT COUNT(*) AS n FROM logins WHERE ok = 0 AND time > ?", Date.now() - 864e5),
      updates,
    }];
  },
  // Admin: Anmeldeprotokoll (neueste zuerst)
  "GET /api/admin/log": (req, body, s, url) => {
    if (!s.user.admin) return [403, { error: "Nur für Admins." }];
    const limit = Math.min(500, Math.max(1, Number(url.searchParams.get("limit") || 200)));
    return [200, { log: q("SELECT time, email, ok, event, ip, device FROM logins ORDER BY time DESC, id DESC LIMIT ?").all(limit).map((r) => ({ ...r, ok: !!r.ok })) }];
  },
  "GET /api/me": (req, body, s) => [200, { email: s.user.email, admin: !!s.user.admin, sessions: q("SELECT COUNT(*) AS n FROM sessions WHERE user_id = ? AND level = 2").get(s.user.id).n, time: now() }],
  "POST /api/logout": (req, body, s) => { q("DELETE FROM sessions WHERE hash = ?").run(s.hash); return [200, { ok: true }]; },
  "POST /api/logout-all": (req, body, s) => { q("DELETE FROM sessions WHERE user_id = ?").run(s.user.id); return [200, { ok: true }]; },
  "POST /api/password": async (req, body, s) => {
    const user = q("SELECT * FROM users WHERE id = ?").get(s.user.id);
    if (!checkPassword(String(body.old || ""), user.pw)) return [401, { error: "Das bisherige Passwort stimmt nicht." }];
    if (String(body.new || "").length < 10) return [400, { error: "Das neue Passwort braucht mindestens 10 Zeichen." }];
    q("UPDATE users SET pw = ? WHERE id = ?").run(hashPassword(String(body.new)), user.id);
    q("DELETE FROM sessions WHERE user_id = ? AND hash != ?").run(user.id, s.hash);   // andere Geräte abmelden
    return [200, { ok: true }];
  },

  // Daten: Übersicht (Fächer, Ordner, Einstellungen, Termine, Noten …) und Notizbücher einzeln
  "GET /api/state": (req, body, s) => {
    const row = q("SELECT data, updated FROM state WHERE user_id = ?").get(s.user.id);
    return [200, row ? { data: JSON.parse(row.data), updated: row.updated } : { data: null, updated: 0 }];
  },
  "PUT /api/state": (req, body, s) => {
    if (!body.data || typeof body.data !== "object") return [400, { error: "Keine Daten." }];
    // Ein anderes Gerät hat die Übersicht inzwischen geändert: Gerät muss erst zusammenführen
    const row = q("SELECT updated FROM state WHERE user_id = ?").get(s.user.id);
    if (row && body.base !== undefined && body.base !== row.updated) return [409, { error: "Inzwischen auf einem anderen Gerät geändert.", updated: row.updated }];
    const t = now();
    q("INSERT INTO state (user_id, data, updated) VALUES (?, ?, ?) ON CONFLICT(user_id) DO UPDATE SET data = excluded.data, updated = excluded.updated").run(s.user.id, JSON.stringify(body.data), t);
    return [200, { updated: t }];
  },
  "GET /api/notebooks": (req, body, s, url) => {
    const since = Number(url.searchParams.get("since") || 0), t = now();
    const rows = q("SELECT id, items, updated, deleted FROM notebooks WHERE user_id = ? AND updated > ?").all(s.user.id, since);
    return [200, { time: t, notebooks: rows.map((r) => ({ id: r.id, updated: r.updated, deleted: !!r.deleted, items: r.deleted ? null : JSON.parse(r.items) })) }];
  },
  "PUT /api/notebooks/:id": (req, body, s, url, id) => {
    if (!Array.isArray(body.items)) return [400, { error: "Keine Einträge." }];
    const t = now();
    q("INSERT INTO notebooks (user_id, id, items, updated, deleted) VALUES (?, ?, ?, ?, 0) ON CONFLICT(user_id, id) DO UPDATE SET items = excluded.items, updated = excluded.updated, deleted = 0").run(s.user.id, id, JSON.stringify(body.items), t);
    return [200, { updated: t }];
  },
  "DELETE /api/notebooks/:id": (req, body, s, url, id) => {
    const t = now();
    q("INSERT INTO notebooks (user_id, id, items, updated, deleted) VALUES (?, ?, NULL, ?, 1) ON CONFLICT(user_id, id) DO UPDATE SET items = NULL, updated = excluded.updated, deleted = 1").run(s.user.id, id, t);
    return [200, { updated: t }];
  },
};
const PUBLIC = new Set(["GET /api/health", "POST /api/login", "POST /api/code", "POST /api/register"]);

const server = http.createServer(async (req, res) => {
  try {
    const origin = req.headers.origin;
    if (origin && !ORIGINS.includes(origin)) return send(res, 403, { error: "Herkunft nicht erlaubt." }, req);
    if (req.method === "OPTIONS") return send(res, 204, undefined, req);
    const url = new URL(req.url, "http://x");
    let key = req.method + " " + url.pathname, id = null;
    const m = url.pathname.match(/^\/api\/(notebooks|sessions)\/([\w.-]{1,80})$/);
    if (m) { key = `${req.method} /api/${m[1]}/:id`; id = m[2]; }
    const route = routes[key];
    if (!route) return send(res, 404, { error: "Nicht gefunden." }, req);
    let session = null;
    if (!PUBLIC.has(key)) {
      session = sessionOf(req);
      if (!session) return send(res, 401, { error: "Nicht angemeldet." }, req);
    }
    const body = ["POST", "PUT"].includes(req.method) ? await readBody(req, PUBLIC.has(key) ? MAX_PUBLIC_BODY : MAX_BODY) : {};
    const [status, result] = await route(req, body, session, url, id);
    send(res, status, result, req);
  } catch (e) {
    if (!e.status) console.error(new Date().toISOString(), e);
    send(res, e.status || 500, { error: e.status ? e.message : "Serverfehler." }, req);
  }
});

// ---------- Tägliche Sicherung der Datenbank ----------
function backup() {
  const day = new Date().toLocaleDateString("sv-SE"), file = path.join(DATA_DIR, "backups", `snookpad-${day}.db`);
  if (fs.existsSync(file)) return;
  try {
    db.exec(`VACUUM INTO '${file.replaceAll("'", "''")}'`);
    const old = fs.readdirSync(path.join(DATA_DIR, "backups")).filter((f) => f.endsWith(".db")).sort().slice(0, -KEEP_BACKUPS);
    old.forEach((f) => fs.unlinkSync(path.join(DATA_DIR, "backups", f)));
    console.log("Sicherung erstellt:", file);
  } catch (e) { console.error("Sicherung fehlgeschlagen:", e.message); }
}
function cleanup() {
  q("DELETE FROM sessions WHERE expires < ?").run(Date.now());
  q("DELETE FROM logins WHERE time < ?").run(Date.now() - LOG_DAYS * 864e5);
}

// ---------- Automatische Updates ----------
// Alle UPDATE_MIN Minuten: liegt auf GitHub eine andere server.js? Dann prüfen, ersetzen und neu starten.
// Eine fehlerhafte Datei wird nicht übernommen; die laufende Version bleibt.
async function checkUpdate() {
  updates.lastCheck = Date.now();
  try {
    const res = await fetch(SOURCE, { cache: "no-store", signal: AbortSignal.timeout(20e3) });
    if (!res.ok) { updates.result = "GitHub antwortet mit " + res.status; return; }
    const code = await res.text(), sha = (t) => crypto.createHash("sha256").update(t).digest("hex");
    if (sha(code) === sha(fs.readFileSync(__filename, "utf8"))) { updates.result = "aktuell"; return; }
    const tmp = path.join(path.dirname(__filename), "server.update.js");
    fs.writeFileSync(tmp, code);
    const check = require("node:child_process").spawnSync(process.execPath, ["--check", tmp], { encoding: "utf8" });
    if (check.status !== 0 || !/const VERSION = "/.test(code)) {
      fs.rmSync(tmp, { force: true });
      updates.result = "neue Version fehlerhaft, nicht übernommen";
      console.error("Update übersprungen, Datei fehlerhaft:", (check.stderr || "").split("\n")[0]);
      return;
    }
    fs.renameSync(tmp, __filename);
    const next = (code.match(/const VERSION = "([^"]+)"/) || [])[1] || "?";
    console.log(`Update ${VERSION} → ${next}: starte neu …`);
    server.close(() => process.exit(0));        // laufende Anfragen noch fertig beantworten
    setTimeout(() => process.exit(0), 8e3).unref();
  } catch (e) { updates.result = "GitHub nicht erreichbar"; console.error("Update-Prüfung fehlgeschlagen:", e.message); }
}

// ---------- Befehle für den Betreiber ----------
function cli(args) {
  const [area, action, email, password] = args, mail = String(email || "").trim().toLowerCase();
  const user = mail && q("SELECT * FROM users WHERE email = ?").get(mail);
  const newPw = () => password || crypto.randomBytes(9).toString("base64url");
  if (area === "user" && action === "add") {
    if (!mail.includes("@")) return console.log("Bitte eine E-Mail-Adresse angeben.");
    if (user) return console.log("Diesen Benutzer gibt es schon.");
    const pw = newPw();
    q("INSERT INTO users (email, pw, created) VALUES (?, ?, ?)").run(mail, hashPassword(pw), Date.now());
    return console.log(`Benutzer angelegt: ${mail}\nStartpasswort: ${pw}\nBeim ersten Login richtet Snookpad die 2FA ein.`);
  }
  if (area === "user" && action === "list") {
    const label = { active: "aktiv", pending: "wartet auf Freigabe", blocked: "gesperrt" };
    q("SELECT email, status, admin, totp IS NOT NULL AS tfa, created FROM users ORDER BY email").all()
      .forEach((u) => console.log(`${u.email}  ${label[u.status]}${u.admin ? ", Admin" : ""}  2FA: ${u.tfa ? "ja" : "noch nicht eingerichtet"}  seit ${new Date(u.created).toLocaleDateString("de-DE")}`));
    return;
  }
  if (!user) return console.log(area === "user" && action ? "Benutzer nicht gefunden." : HELP);
  if (action === "password") {
    const pw = newPw();
    q("UPDATE users SET pw = ? WHERE id = ?").run(hashPassword(pw), user.id);
    q("DELETE FROM sessions WHERE user_id = ?").run(user.id);
    return console.log(`Neues Passwort für ${mail}: ${pw}\nAlle Geräte wurden abgemeldet.`);
  }
  if (action === "reset-2fa") {
    q("UPDATE users SET totp = NULL, totp_pending = NULL, totp_last = 0 WHERE id = ?").run(user.id);
    q("DELETE FROM sessions WHERE user_id = ?").run(user.id);
    return console.log(`2FA für ${mail} zurückgesetzt. Beim nächsten Login wird sie neu eingerichtet.`);
  }
  if (action === "approve") { q("UPDATE users SET status = 'active' WHERE id = ?").run(user.id); return console.log(`${mail} ist freigegeben.`); }
  if (action === "block") { q("UPDATE users SET status = 'blocked' WHERE id = ?").run(user.id); q("DELETE FROM sessions WHERE user_id = ?").run(user.id); return console.log(`${mail} ist gesperrt.`); }
  if (action === "admin") { q("UPDATE users SET admin = 1, status = 'active' WHERE id = ?").run(user.id); return console.log(`${mail} ist jetzt Admin und kann in Snookpad unter Einstellungen › Benutzer Konten freigeben.`); }
  if (action === "logout") { q("DELETE FROM sessions WHERE user_id = ?").run(user.id); return console.log(`${mail} wurde auf allen Geräten abgemeldet.`); }
  if (action === "delete") { q("DELETE FROM users WHERE id = ?").run(user.id); return console.log(`${mail} samt allen Daten gelöscht.`); }
  console.log(HELP);
}
const HELP = `Snookpad-Server ${VERSION}
  node server.js                              Server starten
  node server.js user add <email> [passwort]  Benutzer anlegen (ohne Passwort wird eines erzeugt)
  node server.js user list                    Benutzer anzeigen
  node server.js user admin <email>           Zum Admin machen (Freigaben in Snookpad)
  node server.js user approve <email>         Registrierung freigeben
  node server.js user block <email>           Konto sperren
  node server.js user password <email> [pw]   Passwort neu setzen (meldet alle Geräte ab)
  node server.js user reset-2fa <email>       2FA zurücksetzen (z. B. Handy verloren)
  node server.js user logout <email>          Auf allen Geräten abmelden
  node server.js user delete <email>          Benutzer samt Daten löschen`;

if (process.argv.length > 2) {
  if (process.argv[2] === "help") console.log(HELP);
  else if (process.argv[2] === "selftest") {   // Prüfwerte aus RFC 6238 (SHA-1)
    const secret = base32(Buffer.from("12345678901234567890"));
    const ok = [[59, "287082"], [1111111109, "081804"], [1234567890, "005924"], [2000000000, "279037"]].every(([t, code]) => totpAt(secret, Math.floor(t / 30)) === code);
    console.log(ok ? "Selbsttest in Ordnung" : "Selbsttest FEHLGESCHLAGEN");
    process.exitCode = ok ? 0 : 1;
  }
  else cli(process.argv.slice(2));
} else {
  backup(); cleanup();
  setInterval(() => { backup(); cleanup(); }, 60 * 60e3).unref();
  server.listen(PORT, () => console.log(`Snookpad-Server ${VERSION} läuft auf Port ${PORT}. Erlaubte Seiten: ${ORIGINS.join(", ")}`));
  if (updates.on) {
    console.log(`Automatische Updates: alle ${UPDATE_MIN} Minuten von ${SOURCE}`);
    setTimeout(checkUpdate, Math.min(60e3, UPDATE_MIN * 60e3)).unref();
    setInterval(checkUpdate, UPDATE_MIN * 60e3).unref();
  }
}
