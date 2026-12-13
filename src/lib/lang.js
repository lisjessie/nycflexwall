import { CONTACT } from '../data/site.js';

/**
 * The visitor's language: 'en' or 'zh'.
 * Order: ?lang=zh in the address (for testing) → a saved choice (the EN/中文 switch will save it) → the phone's own language.
 */
export function getLang() {
  try {
    const q = new URLSearchParams(window.location.search).get('lang');
    if (q === 'en' || q === 'zh') return q;
    const saved = localStorage.getItem('fw-lang');
    if (saved === 'en' || saved === 'zh') return saved;
  } catch { /* storage blocked: fall through */ }
  const first = (typeof navigator !== 'undefined' && (navigator.languages?.[0] || navigator.language)) || '';
  return /^zh/i.test(first) ? 'zh' : 'en';
}

export const LANG = getLang();

/** The one phone number the page shows: the Chinese line for Chinese readers, the main line for everyone else. */
export const PHONE = LANG === 'zh' ? CONTACT.phoneChinese : CONTACT.phoneMain;

/** The other line, offered as a small link without its number. */
export const OTHER_PHONE = LANG === 'zh'
  ? { ...CONTACT.phoneMain, label: 'English line' }
  : { ...CONTACT.phoneChinese, label: '中文专线' };
