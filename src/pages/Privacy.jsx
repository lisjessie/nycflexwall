import React from 'react';
import { CONTACT } from '../data/site.js';

const link = 'font-medium text-brand hover:underline';

/** Plain-language privacy note. Two answers change by themselves once CONTACT.formEndpoint is set. */
export default function Privacy() {
  const auto = Boolean(CONTACT.formEndpoint);
  const items = [
    ['What we ask for', 'Your name, phone, email, address, preferred build date, floor plan and any notes you add. If you choose WeChat or WhatsApp, you can also give your ID or number there.'],
    ['Why we need it', 'To work out your price, plan the install and get back to you.'],
    ['Where it goes', auto
      ? 'When you press send, your answers and floor plan are saved in our Google account and emailed to our team.'
      : 'The form itself doesn’t send us anything. At the end, you choose how to send your answers to us: WeChat, WhatsApp or email. That app’s own privacy rules apply too.'],
    ['What stays on your device', 'Your answers are kept in this browser tab so a refresh doesn’t erase them. They’re cleared when you close the tab. Your floor plan isn’t kept.'],
    ['Visiting this site', 'We don’t use ads or tracking cookies. The site is hosted by GitHub, which may log visitors’ IP addresses for security.'],
  ];
  return (
    <section className="py-10 sm:py-16">
      <div className="wrap">
        <div className="max-w-[44em]">
          <h1 className="text-[clamp(2.2rem,5vw,3.2rem)] font-bold leading-[1.05]">Your privacy</h1>
          <p className="mt-3 text-[1.1rem] text-muted">What happens to the details you give us for a quote.</p>
          <div className="mt-8 grid gap-6">
            {items.map(([title, text]) => (
              <div key={title}>
                <h2 className="text-[1.15rem] font-bold">{title}</h2>
                <p className="mt-1 text-muted">{text}</p>
              </div>
            ))}
            <div>
              <h2 className="text-[1.15rem] font-bold">See, fix or delete your details</h2>
              <p className="mt-1 text-muted">Email <a className={`break-all ${link}`} href={`mailto:${CONTACT.email}?subject=${encodeURIComponent('My details')}`}>{CONTACT.email}</a> and include your quote code if you have one.</p>
            </div>
          </div>
          <p className="mt-8 text-[0.9rem] text-muted">Last updated December 22, 2026</p>
        </div>
      </div>
    </section>
  );
}
