import React from 'react';
import { REVIEWS, REVIEW_LINK } from '../data/site.js';
import { ButtonLink, SectionHead } from './ui.jsx';

// Layout preview only: open the site with ?reviews=example to see the section with placeholder text.
const EXAMPLE = [1, 2, 3].map((n) => ({
  quote: `[Review ${n}: the customer's own words go here. One to three sentences reads best on a phone.]`,
  original: n === 2 ? '[如果是中文评价，原文显示在这里]' : '',
  name: '[First name + initial]', area: '[Neighborhood]', wall: n === 2 ? 'Plain wall' : 'Bookshelf wall', stars: 5, source: n === 1 ? 'Google' : '',
}));

function Stars({ n = 5 }) {
  return (
    <p className="flex gap-0.5 text-[#b25e00]" aria-label={`${n} out of 5 stars`}>
      {Array.from({ length: 5 }, (_, i) => (
        <svg key={i} viewBox="0 0 20 20" className={`h-4 w-4 ${i < n ? 'fill-current' : 'fill-rule'}`} aria-hidden="true"><path d="M10 1.5l2.6 5.4 5.9.8-4.3 4.1 1 5.8L10 14.8l-5.2 2.8 1-5.8L1.5 7.7l5.9-.8z" /></svg>
      ))}
    </p>
  );
}

function ReviewCard({ r }) {
  return (
    <figure className="flex w-[85%] shrink-0 snap-start flex-col gap-3 rounded-[18px] bg-white p-5 sm:w-auto sm:p-6">
      {r.stars ? <Stars n={r.stars} /> : null}
      <blockquote className="text-[1.05rem] leading-relaxed">“{r.quote}”</blockquote>
      {r.original && <p lang="zh-Hans" className="text-[0.95rem] text-muted">{r.original}</p>}
      <figcaption className="mt-auto border-t border-rule pt-3 text-[0.9rem]">
        <b className="block font-semibold">{r.name}</b>
        <span className="text-muted">{[r.area, r.wall, r.source && `via ${r.source}`].filter(Boolean).join(' · ')}</span>
      </figcaption>
    </figure>
  );
}

export default function Reviews() {
  let example = false;
  try { example = new URLSearchParams(window.location.search).get('reviews') === 'example'; } catch { /* ignore */ }
  const list = REVIEWS.length ? REVIEWS : example ? EXAMPLE : [];
  if (!list.length) return null;

  return (
    <section id="reviews" className="bg-sheet py-12 sm:py-20">
      <div className="wrap">
        {example && !REVIEWS.length && <p className="mb-4 inline-block rounded-full bg-white px-3 py-1 text-[0.85rem] font-semibold text-brand">Example layout · not shown on the live site</p>}
        <SectionHead eyebrow="Reviews" title="What customers say" />
        <div className="-mx-5 flex snap-x snap-mandatory scroll-px-5 gap-3 overflow-x-auto px-5 pb-2 sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-4 sm:overflow-visible sm:px-0 lg:grid-cols-3">
          {list.map((r, i) => <ReviewCard key={i} r={r} />)}
        </div>
        {REVIEW_LINK && <div className="mt-6"><ButtonLink href={REVIEW_LINK} variant="ghost">Had a wall built? Leave a review</ButtonLink></div>}
      </div>
    </section>
  );
}
