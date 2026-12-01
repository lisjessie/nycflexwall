import React, { useState } from 'react';
import { Button } from './ui.jsx';
import { WALL_CHOICES, Pills } from './quote/fields.jsx';

/** Short first step on the homepage. Continue carries the answers to the Quote page. */
export default function QuoteStart({ draft, onContinue }) {
  const [wallType, setWallType] = useState(draft.wallType || 'Not sure yet');
  const [area, setArea] = useState(draft.area || '');

  return (
    <form
      className="grid gap-5 rounded-[20px] bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,.04)] sm:p-7"
      onSubmit={(e) => { e.preventDefault(); onContinue({ wallType, area: area.trim() }); }}
    >
      <div>
        <h2 className="text-[1.35rem] font-bold">Get your quote in about 2 minutes</h2>
        <p className="mt-1 text-muted">Start with two quick answers. We'll take it from there.</p>
      </div>
      <div className="grid gap-5 md:grid-cols-[1.4fr_1fr] md:items-end">
        <Pills label="Which wall?" name="start-wall" options={WALL_CHOICES} value={wallType} onChange={setWallType} />
        <div className="grid gap-1.5">
          <label htmlFor="start-area" className="text-[0.85rem] font-semibold">Neighborhood or zip code</label>
          <input id="start-area" className="field-input" value={area} onChange={(e) => setArea(e.target.value)} placeholder="e.g. Long Island City" autoComplete="postal-code" />
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
        <Button type="submit" className="w-full sm:w-auto">Continue</Button>
        <span className="text-[0.9rem] text-muted">Free, no commitment. We reply within 24 hours.</span>
      </div>
    </form>
  );
}
