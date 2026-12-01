import React, { useEffect, useRef, useState } from 'react';
import { PLANS } from '../data/site.js';
import { Icon } from './ui.jsx';

const BG = '#ebebef', LINE = '#1d1d1f', BLUE = '#0066cc', LABEL = '#626267';
const ORDER = Object.keys(PLANS);
const CYCLE_MS = 7000; // time each example stays on screen while it plays by itself

function useMedia(query) {
  const [match, setMatch] = useState(() => typeof window !== 'undefined' && window.matchMedia(query).matches);
  useEffect(() => {
    const mq = window.matchMedia(query);
    const onChange = () => setMatch(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, [query]);
  return match;
}

/** Splits a door path ("M hinge H|V open  M open A r r 0 0 s closed") into hinge, open end, swing angle and arc. */
function parseDoor(d) {
  const m = d.match(/^M([\d.]+) ([\d.]+)([HV])([\d.]+)(M.*)$/);
  const [hx, hy] = [Number(m[1]), Number(m[2])];
  const [ox, oy] = m[3] === 'H' ? [Number(m[4]), hy] : [hx, Number(m[4])];
  const end = m[5].trim().split(/[\s,A]+/).slice(-2).map(Number); // the door's closed position
  const deg = (x, y) => (Math.atan2(y - hy, x - hx) * 180) / Math.PI;
  let closed = deg(end[0], end[1]) - deg(ox, oy);
  if (closed > 180) closed -= 360;
  if (closed < -180) closed += 360;
  return { hx, hy, dx: ox - hx, dy: oy - hy, closed, arc: m[5] };
}

/** Hero animation: a floor plan draws itself, a FlexWall grows in, the door swings open. Loops through the examples. */
export default function FloorPlanDemo() {
  const [i, setI] = useState(0);
  const [run, setRun] = useState(0); // bumps to replay the animation
  const [auto, setAuto] = useState(true);
  const [onScreen, setOnScreen] = useState(true);
  const box = useRef(null);
  const phone = useMedia('(max-width: 600px)');
  const still = useMedia('(prefers-reduced-motion: reduce)');
  const key = ORDER[i];
  const p = PLANS[key];
  const door = parseDoor(p.door);
  const [rx, ry, rw, rh] = p.room;
  const inRoom = ([x, y]) => x > rx && x < rx + rw && y > ry && y < ry + rh;
  const replaced = p.labels.find(inRoom); // the old room name, swapped for NEW BEDROOM
  const at = replaced || p.at;
  const font = { fontFamily: '-apple-system, BlinkMacSystemFont, Helvetica, Arial, sans-serif', fontSize: phone ? 17 : 13, textAnchor: 'middle' };

  // Only play while the plan is on screen and the tab is visible
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setOnScreen(e.isIntersecting), { threshold: 0.3 });
    if (box.current) io.observe(box.current);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!auto || still || !onScreen) return undefined;
    const t = setTimeout(() => { if (!document.hidden) { setI((n) => (n + 1) % ORDER.length); setRun((r) => r + 1); } }, CYCLE_MS);
    return () => clearTimeout(t);
  }, [i, run, auto, still, onScreen]);

  const pick = (n) => { setAuto(false); setI(n); setRun((r) => r + 1); };

  return (
    <div ref={box} className="rounded-[18px] border border-rule bg-sheet p-3 sm:p-[18px]">
      <div role="group" aria-label="Choose an example" className="mb-3.5 grid grid-cols-3 gap-1 rounded-[10px] bg-[#dcdce1] p-[3px]">
        {ORDER.map((k, n) => (
          <button
            key={k}
            type="button"
            aria-pressed={n === i}
            onClick={() => pick(n)}
            className={`min-h-[44px] rounded-lg px-1 py-2 text-[0.8rem] font-medium leading-tight transition-colors sm:text-[0.85rem] ${n === i ? 'bg-white shadow-[0_1px_3px_rgba(0,0,0,.12)]' : ''}`}
          >
            {PLANS[k].label}
          </button>
        ))}
      </div>

      <div className="relative">
        <svg key={`${key}-${run}`} viewBox="0 0 560 420" role="img" aria-label={`Floor plan example: ${p.caption[0]}`} className="block h-auto w-full">
          <g transform={p.tf}>
            <path className="hp-draw" pathLength="1" d={p.walls} fill="none" stroke={LINE} strokeWidth="4" strokeLinejoin="miter" />
            <g className="hp-in">
              <path d={`${p.wins} ${p.cut}`} fill="none" stroke={BG} strokeWidth="6" />
              <path d={`${p.wins} ${p.thin}`} fill="none" stroke={LINE} strokeWidth="1.5" />
              <g fill={LABEL} style={font}>
                {p.labels.filter((l) => !(still && l === replaced)).map((l) => <text key={l[2] + l[0]} x={l[0]} y={l[1]} className={l === replaced ? 'hp-out' : undefined}>{l[2]}</text>)}
              </g>
            </g>

            <rect className="hp-tint" x={p.room[0]} y={p.room[1]} width={p.room[2]} height={p.room[3]} fill={BLUE} fillOpacity=".14" />
            {p.flex.map((d) => <path key={d} className="hp-wall" pathLength="1" d={d} stroke={BLUE} strokeWidth="7" fill="none" />)}
            <g transform={`translate(${door.hx} ${door.hy})`}>
              <line className="hp-door" style={{ '--closed': `${door.closed}deg` }} x1="0" y1="0" x2={door.dx} y2={door.dy} stroke={BLUE} strokeWidth="2.5" strokeLinecap="round" />
            </g>
            <path className="hp-arc" d={door.arc} fill="none" stroke={BLUE} strokeWidth="1.5" strokeDasharray="3 3" />
            <text className="hp-label" x={at[0]} y={at[1]} fill={BLUE} fontWeight="700" style={font}>NEW BEDROOM</text>
          </g>
        </svg>
      </div>

      <div className="mt-3 grid gap-2.5 text-[0.82rem] text-muted sm:text-[0.85rem]">
        <span><b className="font-semibold text-brand">{p.caption[0]}</b> · {p.caption[1]}</span>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span key={`badge-${run}`} className="hp-badge inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 font-semibold text-ink shadow-[0_1px_4px_rgba(0,0,0,.1)]">
            <Icon name="clock" className="h-4 w-4 text-brand" /> Built in 2–3 hours
          </span>
          <span>Based on real customer requests</span>
        </div>
      </div>
    </div>
  );
}
