/** Sheets JSON API: one script for every portal. Each `sheet` param = one tab (auto-created).
 *  GET  ?sheet=Invoices[&id=..]&token=..          -> {ok, data:[rows]}
 *  POST {sheet, action:'upsert'|'delete', data:{id,...}|[...], token}  -> {ok, data}  */
const TOKEN = '';   // optional shared secret; must match API_TOKEN in the HTML CONFIG

function doGet(e) { return run_(() => {
  const p = e.parameter; auth_(p.token);
  const v = sheet_(p.sheet).getDataRange().getValues(); if (v.length < 2) return [];
  const h = v.shift(), tz = Session.getScriptTimeZone();
  const rows = v.map(r => Object.fromEntries(h.map((k, i) => [k, r[i] instanceof Date ? Utilities.formatDate(r[i], tz, 'yyyy-MM-dd') : r[i]])));
  return p.id ? rows.filter(r => String(r.id) === p.id) : rows;
}); }

function doPost(e) { return run_(() => {
  const b = JSON.parse(e.postData.contents); auth_(b.token);
  const lock = LockService.getScriptLock(); lock.waitLock(10000);
  try {
    const sh = sheet_(b.sheet), rows = [].concat(b.data || []);
    let h = sh.getLastColumn() ? sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0] : [];
    if (!h.includes('id')) h = ['id'].concat(h);
    rows.forEach(r => Object.keys(r).forEach(k => { if (!h.includes(k)) h.push(k); }));
    sh.getRange(1, 1, 1, h.length).setValues([h]).setFontWeight('bold'); sh.setFrozenRows(1);
    const ids = sh.getLastRow() > 1 ? sh.getRange(2, h.indexOf('id') + 1, sh.getLastRow() - 1).getValues().map(x => String(x[0])) : [];
    rows.forEach(r => {
      if (!r.id) r.id = Utilities.getUuid();
      const at = ids.indexOf(String(r.id));
      if (b.action === 'delete') { if (at > -1) { sh.deleteRow(at + 2); ids.splice(at, 1); } return; }
      const line = h.map(k => cell_(r[k]));
      if (at > -1) sh.getRange(at + 2, 1, 1, h.length).setValues([line]);
      else { sh.appendRow(line); ids.push(String(r.id)); }
    });
    return rows;
  } finally { lock.releaseLock(); }
}); }

function sheet_(name) {
  if (!/^[\w \-]{1,50}$/.test(name || '')) throw new Error('Invalid or missing sheet name');
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  return ss.getSheetByName(name) || ss.insertSheet(name);
}
function cell_(v) {                       // objects -> JSON; block formula injection
  if (v == null) return '';
  if (typeof v === 'object') v = JSON.stringify(v);
  return typeof v === 'string' && /^[=+\-@]/.test(v) ? "'" + v : v;
}
function auth_(t) { if (TOKEN && t !== TOKEN) throw new Error('Unauthorized'); }
function run_(fn) {
  let out; try { out = { ok: true, data: fn() }; } catch (err) { out = { ok: false, error: String(err.message || err) }; }
  return ContentService.createTextOutput(JSON.stringify(out)).setMimeType(ContentService.MimeType.JSON);
}
