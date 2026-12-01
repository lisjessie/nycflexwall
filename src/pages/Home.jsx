import React from 'react';
import { CONTACT, WALL_TYPES, PEOPLE, STEPS, PHOTOS, FAQ } from '../data/site.js';
import { ButtonLink, SectionHead, Check, Icon } from '../components/ui.jsx';
import FloorPlanDemo from '../components/FloorPlanDemo.jsx';
import QuoteStart from '../components/QuoteStart.jsx';
import Reviews from '../components/Reviews.jsx';

function Hero() {
  const facts = [
    ['clock', 'Built in about 2–3 hours'],
    ['star', '700+ walls built since 2016'],
    ['check', '100% freestanding'],
    ['chat', 'English and 中文 service'],
  ];
  return (
    <div className="pb-11 pt-7 sm:pb-16 sm:pt-14">
      <div className="wrap grid items-center gap-9 lg:grid-cols-[1fr_1.05fr] lg:gap-14">
        <div>
          <p className="eyebrow">Freestanding room dividers · NYC &amp; Jersey City</p>
          <h1 className="mt-1 text-[2.5rem] font-bold leading-[1.05] sm:text-[clamp(2.6rem,6.4vw,4.4rem)]">
            Add a room.<br /><em className="not-italic text-brand">Keep</em> the apartment.
          </h1>
          <p className="my-4 max-w-[32em] text-[1.05rem] text-muted sm:my-5 sm:text-[1.2rem]">
            We build a freestanding wall with a real door in your living room, so one apartment gets one more bedroom or office. No renovation, no move.
          </p>
          <div className="grid gap-2.5 sm:flex sm:flex-wrap sm:gap-3">
            <ButtonLink href="#quote">Get a free quote <Icon name="arrow" /></ButtonLink>
            <ButtonLink href={`tel:${CONTACT.phoneMain.tel}`} variant="ghost"><Icon name="phone" />{CONTACT.phoneMain.display}</ButtonLink>
          </div>
          <ul className="mt-6 grid gap-2.5 border-t border-rule pt-5 text-[0.95rem] sm:flex sm:flex-wrap sm:gap-x-6">
            {facts.map(([icon, text]) => (
              <li key={text} className="flex items-center gap-2"><Icon name={icon} className="h-[18px] w-[18px] shrink-0 text-brand" />{text}</li>
            ))}
          </ul>
        </div>
        <FloorPlanDemo />
      </div>
    </div>
  );
}

function PlainWallDrawing() {
  return (
    <svg viewBox="0 0 640 400" role="img" aria-label="Drawing of a smooth white panel wall with a door" className="block aspect-[16/10] w-full">
      <rect width="640" height="400" fill="#ebebef" />
      <path d="M0 330H640" stroke="#d2d2d7" strokeWidth="2" />
      <rect x="70" y="60" width="500" height="270" fill="#fff" stroke="#c7c7cc" strokeWidth="2" />
      <path d="M195 60V330M445 60V330" stroke="#e1e1e6" strokeWidth="2" />
      <rect x="280" y="120" width="82" height="210" fill="#f5f5f7" stroke="#c7c7cc" strokeWidth="2" />
      <circle cx="350" cy="232" r="5" fill="#8e8e93" />
      <text x="320" y="372" textAnchor="middle" fontSize="15" fill="#626267" fontFamily="-apple-system, Helvetica, Arial, sans-serif">Photos coming soon</text>
    </svg>
  );
}

function Walls() {
  return (
    <section id="walls" className="bg-sheet py-12 sm:py-20">
      <div className="wrap">
        <SectionHead eyebrow="What we build" title="Two kinds of wall">
          Every wall is made to measure for your room from quality wood, and both kinds come with a standard-size US door, knob and keys. Nothing is attached to your walls, floor or ceiling.
        </SectionHead>
        <div className="grid gap-5 sm:grid-cols-2">
          {WALL_TYPES.map((w) => (
            <article key={w.id} className="flex flex-col overflow-hidden rounded-[18px] border border-rule bg-white">
              {w.image ? <img src={w.image.src} alt={w.image.alt} className="block aspect-[16/10] w-full object-cover" /> : <PlainWallDrawing />}
              <div className="grid flex-1 content-start gap-2 p-[18px] sm:p-[22px]">
                <p className="eyebrow text-brand">{w.tag}</p>
                <h3 className="text-xl font-bold">{w.name}</h3>
                <p className="text-muted">{w.summary}</p>
                <ul className="mt-1 grid gap-1 text-[0.95rem]">{w.points.map((p) => <Check key={p}>{p}</Check>)}</ul>
              </div>
            </article>
          ))}
        </div>
        <p className="mt-5 rounded-xl bg-page px-[18px] py-3.5 text-[0.95rem] text-muted">Does your building ask for insurance? We can provide a certificate of insurance (COI) for your management office.</p>
      </div>
    </section>
  );
}

function Start({ draft, onContinue }) {
  return (
    <section id="start" aria-label="Start your quote" className="pb-12 sm:pb-20">
      <div className="wrap"><QuoteStart draft={draft} onContinue={onContinue} /></div>
    </section>
  );
}

function People() {
  return (
    <section id="who" className="py-12 sm:py-20">
      <div className="wrap">
        <SectionHead eyebrow="Who it's for" title="More room, without moving" />
        <div className="grid gap-5 md:grid-cols-3">
          {PEOPLE.map((p) => (
            <div key={p.title} className="grid content-start gap-2.5 rounded-[18px] bg-sheet p-[18px] sm:p-6">
              <h3 className="text-xl font-bold">{p.title}</h3>
              <p className="text-[0.98rem] text-muted">{p.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function How() {
  return (
    <section id="how" className="bg-sheet py-12 sm:py-20">
      <div className="wrap">
        <SectionHead eyebrow="How it works" title="From floor plan to new room" />
        <ol className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4 lg:gap-7">
          {STEPS.map((s, i) => (
            <li key={s.title} className="grid content-start gap-2 border-t-2 border-ink pt-4">
              <span className="text-[0.85rem] font-semibold text-brand">Step {i + 1}</span>
              <h3 className="text-xl font-bold">{s.title}</h3>
              <p className="text-[0.98rem] text-muted">{s.text}</p>
            </li>
          ))}
        </ol>
        <div className="mt-9 grid gap-2.5 sm:flex sm:gap-3">
          <ButtonLink href="#quote">Start my quote</ButtonLink>
          <ButtonLink href={`tel:${CONTACT.phoneChinese.tel}`} variant="ghost">中文 {CONTACT.phoneChinese.display}</ButtonLink>
        </div>
      </div>
    </section>
  );
}

function Work() {
  return (
    <section id="work" className="py-12 sm:py-20">
      <div className="wrap">
        <SectionHead eyebrow="Our work" title="Recent walls">
          Every photo here is a wall we built. We've built more than 700 across NYC and Jersey City since 2016.
        </SectionHead>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 sm:gap-3">
          {PHOTOS.map((p, i) => (
            <img key={p.src} src={p.src} alt={p.alt} loading="lazy" className={`aspect-[4/3] w-full rounded-[10px] bg-sheet object-cover sm:rounded-[14px] ${i === 0 ? 'col-span-2 sm:col-span-1' : ''}`} />
          ))}
        </div>
        <p className="mt-4 text-[0.95rem] text-muted">
          <a href="#gallery" className="font-medium text-brand no-underline hover:underline">See all photos →</a> · More on Instagram:{' '}
          <a href={CONTACT.instagram.url} className="font-medium text-brand no-underline hover:underline">{CONTACT.instagram.handle}</a>
        </p>
      </div>
    </section>
  );
}

function Faq() {
  return (
    <section id="faq" className="bg-sheet py-12 sm:py-20">
      <div className="wrap">
        <SectionHead eyebrow="Questions" title="Quick answers" center />
        <div className="mx-auto grid max-w-[780px] gap-2.5">
          {FAQ.map(([q, a]) => (
            <details key={q} className="group rounded-[14px] bg-white px-4 sm:px-5">
              <summary className="flex min-h-[44px] cursor-pointer list-none items-center justify-between gap-4 py-[15px] font-semibold [&::-webkit-details-marker]:hidden">
                {q}
                <span aria-hidden="true" className="text-[1.4rem] font-normal leading-none text-muted group-open:hidden">+</span>
                <span aria-hidden="true" className="hidden text-[1.4rem] font-normal leading-none text-muted group-open:inline">−</span>
              </summary>
              <p className="max-w-[60ch] pb-[18px] text-muted">{a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

export function ClosingBand() {
  return (
    <div className="bg-sheet py-[52px] text-center sm:py-[72px]">
      <div className="wrap">
        <h2 className="mb-3 text-[clamp(2rem,4.4vw,3rem)] font-bold leading-[1.08]">Ready for your own room?</h2>
        <p className="mb-6 text-[1.1rem] text-muted">Send your floor plan and we'll reply with a price within 24 hours.</p>
        <div className="mx-auto grid max-w-[340px] gap-2.5 sm:flex sm:max-w-none sm:justify-center sm:gap-3">
          <ButtonLink href="#quote">Get a free quote</ButtonLink>
          <ButtonLink href={`tel:${CONTACT.phoneMain.tel}`} variant="ghost">{CONTACT.phoneMain.display}</ButtonLink>
        </div>
      </div>
    </div>
  );
}

export default function Home({ draft, onStartQuote }) {
  return (
    <>
      <Hero />
      <Start draft={draft} onContinue={onStartQuote} />
      <Walls />
      <People />
      <How />
      <Work />
      <Reviews />
      <Faq />
      <ClosingBand />
    </>
  );
}
