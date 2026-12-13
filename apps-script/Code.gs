/**
 * NYC FlexWall quote form → Google Sheet + email.
 *
 * Setup (once, signed in as the business Google account):
 * 1. Create a Google Sheet named "NYC FlexWall Quotes".
 * 2. Extensions → Apps Script. Delete what's there, paste this whole file, click Save.
 * 3. In the function menu at the top choose "setup", click Run, and allow the permissions.
 *    This builds the "Quotes" tab: headers, Status dropdown and colors.
 * 4. Deploy → New deployment → gear → Web app. Execute as: Me. Who has access: Anyone. Deploy.
 * 5. Copy the Web app URL (ends in /exec) into CONTACT.formEndpoint in src/data/site.js.
 *
 * After editing this script later: Deploy → Manage deployments → pencil → Version: New version → Deploy.
 * (The URL stays the same.)
 */

const NOTIFY_EMAIL = 'jackflexwall@gmail.com'; // who gets an email for each new quote
const SHEET_NAME = 'Quotes';
const FOLDER_NAME = 'NYC FlexWall floor plans'; // Drive folder for uploaded floor plans

// Column order in the Sheet. The last three are for staff and start empty (Status starts as "New").
const HEADERS = [
  'Received', 'Code', 'Status', 'Name', 'Phone', 'Contact by', 'WeChat ID / WhatsApp', 'Email',
  'Address', 'Apt', 'Neighborhood / zip', 'Preferred date', 'Wall type', 'Floor plan', 'Customer notes',
  'Quoted price', 'Staff notes',
];
const WIDTHS = [140, 80, 110, 150, 120, 100, 160, 200, 220, 60, 140, 120, 120, 200, 260, 110, 260];
const STATUSES = ['New', 'Contacted', 'Quoted', 'Booked', 'Built', 'Lost'];
const STATUS_COLORS = { New: '#dde8fb', Contacted: '#fff4d6', Quoted: '#fde7d4', Booked: '#d9f2e3', Built: '#c9ead6', Lost: '#eeeeee' };
const col = (name) => HEADERS.indexOf(name) + 1;

/** Run once from the editor: builds the Quotes tab with headers, dropdown and colors. Safe to run again. */
function setup() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName(SHEET_NAME) || ss.insertSheet(SHEET_NAME, 0);
  sheet.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS])
    .setFontWeight('bold').setFontColor('#ffffff').setBackground('#0f2942').setVerticalAlignment('middle');
  sheet.setRowHeight(1, 32);
  sheet.setFrozenRows(1);
  sheet.setFrozenColumns(3); // Received, Code and Status stay visible while scrolling right
  WIDTHS.forEach((w, i) => sheet.setColumnWidth(i + 1, w));

  const rows = sheet.getMaxRows() - 1;
  sheet.getRange(2, col('Received'), rows, 1).setNumberFormat('mmm d, yyyy h:mm am/pm');
  sheet.getRange(2, col('Customer notes'), rows, 1).setWrap(true);
  sheet.getRange(2, col('Staff notes'), rows, 1).setWrap(true);
  sheet.getRange(2, col('Quoted price'), rows, 1).setNumberFormat('$#,##0');

  const status = sheet.getRange(2, col('Status'), rows, 1);
  status.setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(STATUSES, true).setAllowInvalid(false).build());
  const letter = String.fromCharCode(64 + col('Status'));
  const rules = STATUSES.map((s) => SpreadsheetApp.newConditionalFormatRule()
    .whenFormulaSatisfied(`=$${letter}2="${s}"`)
    .setBackground(STATUS_COLORS[s])
    .setRanges([sheet.getRange(2, 1, rows, HEADERS.length)])
    .build());
  sheet.setConditionalFormatRules(rules);
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(20000);
    const d = JSON.parse(e.postData.contents);
    if (d.website) return reply({ ok: true }); // spam bot filled the hidden field

    const ss = SpreadsheetApp.getActiveSpreadsheet();
    let sheet = ss.getSheetByName(SHEET_NAME);
    if (!sheet) { setup(); sheet = ss.getSheetByName(SHEET_NAME); }

    const ref = uniqueRef(sheet, d.ref);

    let plan = 'Missing';
    if (d.file && d.file.data) {
      const blob = Utilities.newBlob(Utilities.base64Decode(d.file.data), d.file.type, `${ref} - ${d.file.name}`);
      plan = folder().createFile(blob).getUrl();
    }

    const handle = d.handle || (d.app === 'WhatsApp' ? 'Same as phone' : '');
    const row = {
      'Received': new Date(), 'Code': ref, 'Status': 'New', 'Name': d.name, 'Phone': d.phone,
      'Contact by': d.app, 'WeChat ID / WhatsApp': handle, 'Email': d.email,
      'Address': d.address, 'Apt': d.apt, 'Neighborhood / zip': d.area,
      'Preferred date': d.dateUnsure ? 'Not sure yet' : d.date, 'Wall type': d.wallType,
      'Floor plan': plan, 'Customer notes': d.notes, 'Quoted price': '', 'Staff notes': '',
    };
    sheet.appendRow(HEADERS.map((h) => safe(row[h])));

    const summary = String(d.summary || '').replace(d.ref, ref);
    MailApp.sendEmail({
      to: NOTIFY_EMAIL,
      replyTo: d.email || NOTIFY_EMAIL,
      subject: `New quote ${ref}: ${d.name} (${d.app})`,
      body: `${summary}\n\nFloor plan: ${plan}\n\nAll quotes: ${ss.getUrl()}`,
    });
    return reply({ ok: true, ref });
  } catch (err) {
    return reply({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}

/** Keeps the customer's code (e.g. JL-121326-1436) unless the Sheet already has it; then adds -2, -3 … */
function uniqueRef(sheet, wanted) {
  const last = sheet.getLastRow();
  const used = new Set(last > 1 ? sheet.getRange(2, col('Code'), last - 1, 1).getValues().map((r) => String(r[0])) : []);
  const base = /^[A-Z]{1,2}-\d{6}-\d{4}$/.test(wanted || '')
    ? wanted
    : `FW-${Utilities.formatDate(new Date(), 'America/New_York', 'MMddyy-HHmm')}`;
  let ref = base;
  for (let n = 2; used.has(ref); n++) ref = `${base}-${n}`;
  return ref;
}

// Stops typed text like "=SUM(...)" being run as a formula, and keeps phone numbers as text.
function safe(v) {
  if (v instanceof Date) return v;
  const s = v == null ? '' : String(v);
  return /^[=+\-@\d]/.test(s) ? `'${s}` : s;
}

function folder() {
  const found = DriveApp.getFoldersByName(FOLDER_NAME);
  return found.hasNext() ? found.next() : DriveApp.createFolder(FOLDER_NAME);
}

function reply(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
