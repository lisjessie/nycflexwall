import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CONTACT, PHOTOS } from '../data/site.js';
import { ClosingBand } from './Home.jsx';

const CATEGORIES = [['all', 'All'], ['shelf', 'Bookshelf walls'], ['plain', 'Plain walls'], ['door', 'Doors']];

function Lightbox({ photos, index, onClose, onMove }) {
  const closeRef = useRef(null);
  useEffect(() => {
    const prevFocus = document.activeElement;
    closeRef.current?.focus();
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft') onMove(-1);
      if (e.key === 'ArrowRight') onMove(1);
    };
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('keydown', onKey); prevFocus?.focus?.(); };
  }, [onClose, onMove]);
  const p = photos[index];
  const navBtn = 'absolute grid h-11 w-11 place-items-center rounded-full bg-white/15 text-2xl text-white hover:bg-white/25 bottom-6 sm:bottom-auto sm:top-1/2 sm:-translate-y-1/2';
  return (
    <div role="dialog" aria-modal="true" aria-label="Photo viewer" className="fixed inset-0 z-30 grid place-items-center bg-black/90 p-5" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <button ref={closeRef} type="button" aria-label="Close" onClick={onClose} className="absolute right-4 top-4 grid h-11 w-11 place-items-center rounded-full bg-white/15 text-2xl text-white hover:bg-white/25">×</button>
      {photos.length > 1 && <button type="button" aria-label="Previous photo" onClick={() => onMove(-1)} className={`${navBtn} left-4`}>‹</button>}
      <figure className="m-0 grid max-w-full justify-items-center gap-3">
        <img src={p.src} alt={p.alt} className="max-h-[78vh] max-w-[min(92vw,900px)] rounded-[10px] object-contain" />
        <figcaption className="text-center text-[0.95rem] text-page">{p.alt}</figcaption>
      </figure>
      {photos.length > 1 && <button type="button" aria-label="Next photo" onClick={() => onMove(1)} className={`${navBtn} right-4`}>›</button>}
    </div>
  );
}

export default function Gallery() {
  const [filter, setFilter] = useState('all');
  const [open, setOpen] = useState(null);
  const used = CATEGORIES.filter(([k]) => k === 'all' || PHOTOS.some((p) => p.cat === k));
  const shown = useMemo(() => PHOTOS.filter((p) => filter === 'all' || p.cat === filter), [filter]);
  const move = useCallback((d) => setOpen((i) => (i + d + shown.length) % shown.length), [shown.length]);
  const close = useCallback(() => setOpen(null), []);

  return (
    <>
      <section className="py-12 sm:py-20">
        <div className="wrap">
          <div className="mb-6 grid max-w-[44em] gap-2.5 sm:mb-9">
            <p className="eyebrow">Gallery</p>
            <h1 className="text-[clamp(2.4rem,5.5vw,3.6rem)] font-bold leading-[1.05]">Walls we've built</h1>
            <p className="max-w-[34em] text-[1.1rem] text-muted">Real jobs in NYC and Jersey City apartments. Tap a photo to see it larger.</p>
          </div>

          {used.length > 2 && (
            <div role="group" aria-label="Filter photos" className="mb-6 grid max-w-[560px] grid-cols-2 gap-1 rounded-[10px] bg-[#dcdce1] p-[3px] sm:flex">
              {used.map(([k, label]) => (
                <button key={k} type="button" aria-pressed={filter === k} onClick={() => setFilter(k)} className={`min-h-[44px] flex-1 rounded-lg px-3 text-[0.85rem] font-medium ${filter === k ? 'bg-white shadow-[0_1px_3px_rgba(0,0,0,.12)]' : ''}`}>{label}</button>
              ))}
            </div>
          )}

          {shown.length === 0 ? (
            <div className="grid max-w-[520px] gap-2 rounded-[18px] bg-white p-7">
              <h3 className="text-xl font-bold">New photos are on the way</h3>
              <p className="text-muted">We're reshooting our recent walls. In the meantime, see more on <a className="font-medium text-brand no-underline hover:underline" href={CONTACT.instagram.url}>Instagram</a>.</p>
            </div>
          ) : (
            <>
              <p className="mb-3 text-[0.9rem] text-muted">{shown.length} {shown.length === 1 ? 'photo' : 'photos'}</p>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 sm:gap-3">
                {shown.map((p, i) => (
                  <button key={p.src} type="button" aria-label={`Open photo: ${p.alt}`} onClick={() => setOpen(i)} className="group block cursor-zoom-in overflow-hidden rounded-[10px] bg-sheet sm:rounded-[14px]">
                    <img src={p.src} alt={p.alt} loading="lazy" className="block aspect-[4/3] w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]" />
                  </button>
                ))}
              </div>
            </>
          )}
        </div>
      </section>
      <ClosingBand />
      {open !== null && <Lightbox photos={shown} index={open} onClose={close} onMove={move} />}
    </>
  );
}
