import React, { useCallback, useEffect, useState } from 'react';
import { Header, Footer, MobileBar, CallPrompt } from './components/Layout.jsx';
import Home from './pages/Home.jsx';
import Gallery from './pages/Gallery.jsx';
import Quote from './pages/Quote.jsx';
import Privacy from './pages/Privacy.jsx';
import { CONTACT } from './data/site.js';

/* Pages live on the URL hash (#gallery, #quote, #privacy) so the site works as one static file.
   Any other hash (#walls, #faq…) is a section of the home page. */
const PAGES = { gallery: 'Gallery · NYC FlexWall', quote: 'Get a free quote · NYC FlexWall', privacy: 'Privacy · NYC FlexWall' };
const readRoute = () => decodeURIComponent(window.location.hash.slice(1));

export default function App() {
  const [hash, setHash] = useState(readRoute);
  const [draft, setDraft] = useState({ wallType: '', area: '' });
  const [typing, setTyping] = useState(false);
  const [callPrompt, setCallPrompt] = useState(false);
  const page = PAGES[hash] ? hash : 'home';

  useEffect(() => {
    const onHash = () => setHash(readRoute());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  // Page title + scroll position on every route change
  useEffect(() => {
    document.title = PAGES[page] || 'NYC FlexWall';
    if (page !== 'home') { window.scrollTo(0, 0); return; }
    const target = hash && document.getElementById(hash);
    if (target) requestAnimationFrame(() => target.scrollIntoView());
  }, [hash, page]);

  // Hide the phone action bar while a form field has focus
  useEffect(() => {
    const isField = (el) => el?.matches?.('input:not([type=radio]):not([type=checkbox]), textarea, select');
    const onIn = (e) => setTyping(isField(e.target));
    const onOut = () => setTyping(false);
    document.addEventListener('focusin', onIn);
    document.addEventListener('focusout', onOut);
    return () => { document.removeEventListener('focusin', onIn); document.removeEventListener('focusout', onOut); };
  }, []);

  // Before calling the English line (not on the quote page), suggest the form first. Once per visit.
  useEffect(() => {
    const onClick = (e) => {
      const link = e.target.closest?.(`a[href="tel:${CONTACT.phoneMain.tel}"]`);
      if (!link || page === 'quote' || link.closest('[role="dialog"]')) return;
      try { if (sessionStorage.getItem('fw-call-ok')) return; } catch { /* no storage: still ask */ }
      e.preventDefault();
      setCallPrompt(true);
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, [page]);
  const closeCall = useCallback(() => setCallPrompt(false), []);
  const callAnyway = useCallback(() => { try { sessionStorage.setItem('fw-call-ok', '1'); } catch { /* ignore */ } setCallPrompt(false); }, []);

  const startQuote = useCallback((answers) => { setDraft(answers); window.location.hash = 'quote'; }, []);

  return (
    <div className="pb-[76px] sm:pb-0">
      <a href="#main" onClick={(e) => { e.preventDefault(); document.getElementById('main')?.focus(); }} className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-white focus:px-4 focus:py-2">Skip to content</a>
      <Header route={page} />
      <main id="main" tabIndex={-1} className="outline-none">
        <span id="top" />
        {page === 'home' && <Home draft={draft} onStartQuote={startQuote} />}
        {page === 'gallery' && <Gallery />}
        {page === 'privacy' && <Privacy />}
        {page === 'quote' && <Quote key={JSON.stringify(draft)} draft={draft} />}
      </main>
      <Footer />
      {page !== 'quote' && <MobileBar hidden={typing} />}
      <CallPrompt open={callPrompt} onClose={closeCall} onCallAnyway={callAnyway} />
    </div>
  );
}
