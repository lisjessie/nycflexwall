import React from 'react';
import { PHONE, OTHER_PHONE } from '../lib/lang.js';
import { CONTACT, TRUST } from '../data/site.js';
import { ButtonLink, Icon } from './ui.jsx';

const NAV = [
  ['#walls', 'Walls'],
  ['#how', 'How it works'],
  ['#gallery', 'Gallery'],
];

export function Logo({ className = 'h-6 sm:h-7' }) {
  return <img src="./img/logo.svg" alt="NYC FlexWall" width="164" height="28" className={`block w-auto ${className}`} />;
}

export function Header({ route }) {
  return (
    <header className="sticky top-0 z-20 border-b border-rule bg-page/90 backdrop-blur-xl backdrop-saturate-150">
      <div className="wrap flex flex-wrap items-center justify-between gap-x-4 gap-y-0 pt-2.5 sm:py-3">
        <a href="#top" className="flex items-center"><Logo /></a>
        <nav aria-label="Sections" className="order-3 flex w-full justify-between gap-4 overflow-x-auto whitespace-nowrap border-t border-rule text-[0.88rem] [scrollbar-width:none] md:order-none md:w-auto md:justify-start md:gap-7 md:border-0 md:text-[0.92rem]">
          {NAV.map(([href, label]) => (
            <a key={href} href={href} className={`inline-flex min-h-[44px] items-center no-underline hover:text-ink ${route === href.slice(1) ? 'text-ink' : 'text-muted'}`}>{label}</a>
          ))}
        </nav>
        <div className="flex items-center gap-4">
          <a href={`tel:${PHONE.tel}`} className="hidden text-[0.92rem] no-underline sm:inline">{PHONE.display}</a>
          {route !== 'quote' && <ButtonLink href="#quote" className="hidden !px-4 !py-2 text-[0.9rem] sm:inline-flex">Get a quote</ButtonLink>}
        </div>
      </div>
    </header>
  );
}

/** Bottom action bar on phones: the thumb zone. Hidden while typing so it never covers the keyboard. */
export function MobileBar({ hidden }) {
  return (
    <nav
      aria-label="Quick actions"
      className={`fixed inset-x-0 bottom-0 z-10 grid grid-cols-2 gap-2.5 border-t border-rule bg-page/95 px-4 pb-[calc(10px+env(safe-area-inset-bottom))] pt-2.5 backdrop-blur-xl transition-transform sm:hidden ${hidden ? 'translate-y-[110%]' : ''}`}
    >
      <ButtonLink href="#quote" className="min-h-[48px]">Get a quote</ButtonLink>
      <ButtonLink href={`tel:${PHONE.tel}`} variant="white" className="min-h-[48px]">Call</ButtonLink>
    </nav>
  );
}

/** Phone, WhatsApp, email and hours. Used beside the quote form. */
export function ContactCard({ title = 'Talk to us directly' }) {
  const rows = [
    { icon: 'phone', href: `tel:${CONTACT.phoneMain.tel}`, main: CONTACT.phoneMain.display, note: CONTACT.phoneMain.note },
    { icon: 'phone', href: `tel:${CONTACT.phoneChinese.tel}`, main: CONTACT.phoneChinese.display, note: CONTACT.phoneChinese.note },
    { icon: 'whatsapp', href: `https://wa.me/${CONTACT.whatsapp.number}`, main: CONTACT.whatsapp.display, note: CONTACT.whatsapp.note },
    { icon: 'mail', href: `mailto:${CONTACT.email}`, main: CONTACT.email, note: 'Email · send your floor plan here' },
    { icon: 'clock', main: CONTACT.hours, note: 'Open every day' },
  ];
  return (
    <aside aria-label={title} className="grid gap-4 rounded-[18px] bg-sheet p-5 sm:p-6 lg:sticky lg:top-24">
      <h3 className="text-[1.2rem] font-bold">{title}</h3>
      {rows.map((r) => (
        <div key={r.main} className="grid grid-cols-[40px_1fr] items-center gap-3">
          <span className="grid h-10 w-10 place-items-center rounded-[10px] bg-white text-brand"><Icon name={r.icon} className="h-5 w-5" /></span>
          <div className="min-w-0">
            {r.href ? <a href={r.href} className="block break-words font-semibold no-underline">{r.main}</a> : <b className="block font-semibold">{r.main}</b>}
            <small className="text-[0.85rem] text-muted">{r.note}</small>
          </div>
        </div>
      ))}
      <ul className="grid gap-1.5 border-t border-rule pt-4 text-[0.95rem]">
        {TRUST.map((t) => (
          <li key={t} className="flex gap-2"><span aria-hidden="true" className="font-semibold text-brand">✓</span>{t}</li>
        ))}
      </ul>
    </aside>
  );
}

export function Footer() {
  const site = [['#walls', 'Walls'], ['#how', 'How it works'], ['#work', 'Our work'], ['#gallery', 'Gallery'], ['#faq', 'Questions'], ['#quote', 'Get a quote']];
  return (
    <footer className="border-t border-rule bg-sheet text-[0.92rem] text-muted">
      <div className="wrap grid gap-6 py-9 sm:grid-cols-2 sm:gap-8 sm:py-12 lg:grid-cols-[1.4fr_1fr_1.2fr]">
        <div>
          <a href="#top" className="mb-3 inline-flex"><Logo className="h-6" /></a>
          <p>Freestanding walls with doors for apartments in all 5 NYC boroughs and Jersey City. Building since 2016.</p>
        </div>
        <div>
          <h4 className="mb-1 text-[0.8rem] font-semibold uppercase tracking-[0.06em]">Site</h4>
          <ul className="grid grid-cols-2 sm:grid-cols-1">
            {site.map(([h, l]) => <li key={h} className="flex min-h-[44px] items-center"><a href={h} className="text-ink no-underline hover:text-brand">{l}</a></li>)}
          </ul>
        </div>
        <div>
          <h4 className="mb-1 text-[0.8rem] font-semibold uppercase tracking-[0.06em]">Contact</h4>
          <ul>
            <li className="flex min-h-[44px] items-center"><a className="text-ink no-underline hover:text-brand" href={`tel:${PHONE.tel}`}>{PHONE.display}</a></li>
            <li className="flex min-h-[44px] items-center gap-4"><a className="text-ink no-underline hover:text-brand" href={`https://wa.me/${CONTACT.whatsapp.number}`}>WhatsApp</a><a className="text-ink no-underline hover:text-brand" href={`tel:${OTHER_PHONE.tel}`} aria-label={`${OTHER_PHONE.label} ${OTHER_PHONE.display}`}>{OTHER_PHONE.label}</a></li>
            <li className="flex min-h-[44px] items-center">{CONTACT.hours}</li>
            {CONTACT.wechat.qr && (
              <li className="flex items-center gap-3 py-2">
                <img src={CONTACT.wechat.qr} alt="NYC FlexWall WeChat QR code" width="88" height="88" loading="lazy" className="h-[88px] w-[88px] rounded-md border border-rule bg-white" />
                <span className="text-[0.9rem] text-muted">WeChat<br />扫码添加</span>
              </li>
            )}
            <li className="flex min-h-[44px] items-center"><a className="text-ink no-underline hover:text-brand" href={CONTACT.instagram.url}>Instagram {CONTACT.instagram.handle}</a></li>
            <li className="flex min-h-[44px] items-center"><a className="break-all text-ink no-underline hover:text-brand" href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a></li>
          </ul>
        </div>
      </div>
      <div className="wrap flex flex-col justify-between gap-2 border-t border-rule py-4 text-[0.82rem] sm:flex-row">
        <span>© {new Date().getFullYear()} NYC FlexWall</span>
        <a href="#privacy" className="-my-3 inline-flex min-h-[44px] items-center self-start text-muted no-underline hover:text-brand">Privacy</a>
      </div>
    </footer>
  );
}

/** Shown before calling the English line: nudges people to fill the form first so we don't repeat questions.
    The Chinese line is never intercepted. */
export function CallPrompt({ open, onClose, onCallAnyway }) {
  const first = React.useRef(null);
  React.useEffect(() => {
    if (!open) return undefined;
    const last = document.activeElement;
    first.current?.querySelector('a')?.focus();
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('keydown', onKey); last?.focus?.(); };
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-4 sm:items-center" onClick={onClose}>
      <div ref={first} role="dialog" aria-modal="true" aria-labelledby="call-title" onClick={(e) => e.stopPropagation()} className="w-full max-w-[420px] rounded-[20px] bg-white p-6 shadow-xl">
        <h2 id="call-title" className="text-[1.3rem] font-bold leading-tight">Have 2 minutes first?</h2>
        <p className="mt-2 text-muted">Fill in the quote form and we'll call you back with a price ready, so you don't have to explain your room twice.</p>
        <div className="mt-5 grid gap-2.5">
          <ButtonLink href="#quote" onClick={onClose}>Fill the form</ButtonLink>
          <ButtonLink href={`tel:${CONTACT.phoneMain.tel}`} variant="ghost" onClick={onCallAnyway}><Icon name="phone" /> Call {CONTACT.phoneMain.display} anyway</ButtonLink>
        </div>
      </div>
    </div>
  );
}
