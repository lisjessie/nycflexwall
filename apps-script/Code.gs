/**
 * NYC FlexWall quote form → Google Sheet + email.
 *
 * Setup (once):
 * 1. In the Google account that should own the quotes, create a Google Sheet.
 * 2. Extensions → Apps Script. Delete what's there, paste this whole file, Save.
 * 3. Deploy → New deployment → type "Web app".
 *    Execute as: Me. Who has access: Anyone. Click Deploy and allow the permissions.
 * 4. Copy the Web app URL into CONTACT.formEndpoint in src/data/site.js.
 *
 * After editing this script later: Deploy → Manage deployments → edit (pencil) → Version: New version → Deploy.
 */

const NOTIFY_EMAIL = 'jackflexwall@gmail.com'; // who gets an email for each new quote
const SHEET_NAME = 'Quotes';
const FOLDER_NAME = 'NYC FlexWall floor plans'; // Drive folder for uploaded floor plans

const HEADERS = [
  'Received', 'Code', 'Name', 'Phone', 'Email', 'Contact by', 'WeChat ID / WhatsApp',
  'Wall type', 'Floor plan', 'Notes', 'Neighborhood / zip', 'Address', 'Apt', 'Preferred date', 'Status',
];

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(20000);
    const d = JSON.parse(e.postData.contents);
    if (d.website) return reply({ ok: true }); // spam bot filled the hidden field

    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sheet = ss.getSheetByName(SHEET_NAME) || ss.insertSheet(SHEET_NAME);
    if (sheet.getLastRow() === 0) {
      sheet.appendRow(HEADERS);
      sheet.setFrozenRows(1);
      sheet.getRange(1, 1, 1, HEADERS.length).setFontWeight('bold');
    }

    let plan = 'Will send later';
    if (d.file && d.file.data) {
      const blob = Utilities.newBlob(Utilities.base64Decode(d.file.data), d.file.type, `${d.ref} - ${d.file.name}`);
      plan = folder().createFile(blob).getUrl();
    }

    const handle = d.handle || (d.app === 'WhatsApp' ? 'Same as phone' : '');
    sheet.appendRow([
      new Date(), d.ref, d.name, d.phone, d.email, d.app, handle,
      d.wallType, plan, d.notes, d.area, d.address, d.apt,
      d.dateUnsure ? 'Not sure yet' : d.date, 'New',
    ].map(safe));

    MailApp.sendEmail({
      to: NOTIFY_EMAIL,
      replyTo: d.email || NOTIFY_EMAIL,
      subject: `New quote ${d.ref}: ${d.name} (${d.app})`,
      body: `${d.summary}\n\nFloor plan: ${plan}\n\nAll quotes: ${ss.getUrl()}`,
    });
    return reply({ ok: true });
  } catch (err) {
    return reply({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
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
