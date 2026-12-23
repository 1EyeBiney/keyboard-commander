/**
 * Keyboard Commander feedback receiver. Runs in Brian's Google account, inside
 * the "Keyboard Commander feedback" Sheet (Extensions, Apps Script), published
 * as a web app. The game posts one report at a time; tools/feedback/feedback.py
 * reads new rows and marks them handled.
 *
 * Reading needs a key. Only its SHA-256 is here, so this file can be public.
 * @OnlyCurrentDoc
 */
var KEY_HASH = "433f8e5a0783abce6db5000dcace956ee650e5ac4ea8f5c3a23968147870c121";
var COLS = ["received", "status", "id", "who", "feedback", "where", "version", "deck", "mission", "level",
  "profile", "reader", "browser", "sent", "spoken", "keys", "screen"];
var MAX = { feedback: 4000, spoken: 3000, keys: 1500, screen: 2500 };
var DAY_LIMIT = 300;

function sheet_() {
  var book = SpreadsheetApp.getActiveSpreadsheet();
  var s = book.getSheetByName("Feedback");
  if (!s) { s = book.getSheets()[0]; s.setName("Feedback"); }
  if (s.getLastRow() === 0) { s.appendRow(COLS); s.setFrozenRows(1); }
  return s;
}

function out_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}

// Text only: a cell must never run as a formula.
function clean_(v, max) {
  var t = String(v === undefined || v === null ? "" : v).slice(0, max);
  return /^[=+\-@\t\r']/.test(t) ? "'" + t : t;
}

function keyOk_(key) {
  var d = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, String(key || ""));
  return d.map(function (b) { return ("0" + (b & 255).toString(16)).slice(-2); }).join("") === KEY_HASH;
}

function doGet() { return out_({ ok: true, about: "Keyboard Commander feedback" }); }

function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    var body = JSON.parse(e.postData.contents);
    lock.waitLock(20000);
    if (body.action === "list" || body.action === "handled") {
      if (!keyOk_(body.key)) return out_({ ok: false, error: "key" });
      return body.action === "list" ? list_(body.all) : handled_(body.ids || []);
    }
    return add_(body);
  } catch (err) {
    return out_({ ok: false, error: "failed" });
  } finally {
    lock.releaseLock();
  }
}

function add_(b) {
  if (!b.id || !String(b.feedback || "").trim()) return out_({ ok: false, error: "empty" });
  var s = sheet_(), last = s.getLastRow(), id = clean_(b.id, 60);
  if (last > 1) {
    var from = Math.max(2, last - DAY_LIMIT + 1);
    var recent = s.getRange(from, 1, last - from + 1, 3).getValues();
    if (recent.some(function (r) { return r[2] === id; })) return out_({ ok: true, again: true });
    var dayAgo = Date.now() - 864e5;
    if (recent.filter(function (r) { return new Date(r[0]).getTime() > dayAgo; }).length >= DAY_LIMIT) return out_({ ok: false, error: "full" });
  }
  var row = COLS.map(function (c) {
    if (c === "received") return new Date();
    if (c === "status") return "new";
    if (c === "id") return id;
    return clean_(b[c], MAX[c] || 200);
  });
  s.appendRow(row);
  return out_({ ok: true });
}

function list_(all) {
  var rows = sheet_().getDataRange().getValues(), head = rows.shift();
  var items = rows.map(function (r) {
    var o = {};
    head.forEach(function (h, i) { o[h] = r[i] instanceof Date ? r[i].toISOString() : r[i]; });
    return o;
  }).filter(function (o) { return all || o.status === "new"; });
  return out_({ ok: true, items: items });
}

function handled_(ids) {
  var s = sheet_(), n = 0;
  if (s.getLastRow() < 2) return out_({ ok: true, changed: 0 });
  s.getRange(2, 2, s.getLastRow() - 1, 2).getValues().forEach(function (r, i) {
    if (r[0] === "new" && ids.indexOf(r[1]) !== -1) { s.getRange(i + 2, 2).setValue("handled"); n++; }
  });
  return out_({ ok: true, changed: n });
}

// Run once from the editor: makes the heading row and asks Google for permission.
function setup() { sheet_(); }
