import { CONTACT } from '../data/site.js';

const readFile = (file) => new Promise((resolve, reject) => {
  const r = new FileReader();
  r.onload = () => resolve(String(r.result).split(',')[1]);
  r.onerror = () => reject(r.error);
  r.readAsDataURL(file);
});

/** Sends the quote to the Google Sheet. Resolves { ok, ref } — ref is the code the Sheet saved it under. */
export async function submitQuote(values, file, summaryText) {
  if (!CONTACT.formEndpoint) return { ok: false };
  try {
    const payload = { ...values, summary: summaryText };
    if (file) payload.file = { name: file.name, type: file.type, data: await readFile(file) };
    // text/plain keeps this a "simple" request, which Google Apps Script accepts from any site
    const res = await fetch(CONTACT.formEndpoint, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(payload) });
    const data = await res.json();
    return { ok: Boolean(data.ok), ref: data.ref };
  } catch {
    return { ok: false };
  }
}
