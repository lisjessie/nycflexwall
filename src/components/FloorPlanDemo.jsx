import React, { useEffect, useState } from 'react';
import { PLANS } from '../data/site.js';

const BG = '#ebebef', LINE = '#1d1d1f', BLUE = '#0066cc', LABEL = '#626267';

function useIsPhone() {
  const query = '(max-width: 600px)';
  const [phone, setPhone] = useState(() => typeof window !== 'undefined' && window.matchMedia(query).matches);
  useEffect(() => {
    const mq = window.matchMedia(query);
    const onChange = () => setPhone(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);
  return phone;
}

/** Interactive example: pick a layout and watch the FlexWall draw itself in. */
export default function FloorPlanDemo() {
  const [key, setKey] = useState('close');
  const [animate, setAnimate] = useState(false);
  const phone = useIsPhone();
  const p = PLANS[key];
  const font = { fontFamily: '-apple-system, BlinkMacSystemFont, Helvetica, Arial, sans-serif', fontSize: phone ? 17 : 13, textAnchor: 'middle' };

  return (
    <div className="rounded-[18px] border border-rule bg-sheet p-3 sm:p-[18px]">
      <div role="group" aria-label="Choose an example" className="mb-3.5 grid grid-cols-3 gap-1 rounded-[10px] bg-[#dcdce1] p-[3px]">
        {Object.entries(PLANS).map(([k, plan]) => (
          <button
            key={k}
            type="button"
            aria-pressed={k === key}
            onClick={() => { setKey(k); setAnimate(true); }}
            className={`min-h-[44px] rounded-lg px-1 py-2 text-[0.8rem] font-medium leading-tight sm:text-[0.85rem] ${k === key ? 'bg-white shadow-[0_1px_3px_rgba(0,0,0,.12)]' : ''}`}
          >
            {plan.label}
          </button>
        ))}
      </div>

      <svg viewBox="0 0 560 420" role="img" aria-label={`Floor plan example: ${p.caption[0]}`} className="block h-auto w-full">
        <g transform={p.tf}>
          <path d={p.walls} fill="none" stroke={LINE} strokeWidth="4" strokeLinejoin="miter" />
          <path d={`${p.wins} ${p.cut}`} fill="none" stroke={BG} strokeWidth="6" />
          <path d={`${p.wins} ${p.thin}`} fill="none" stroke={LINE} strokeWidth="1.5" />
          <g fill={LABEL} style={font}>
            {p.labels.map(([x, y, t]) => <text key={t + x} x={x} y={y}>{t}</text>)}
          </g>
        </g>
        <g key={key} transform={p.tf} className={animate ? 'plan-draw' : ''}>
          <rect className="plan-fade" x={p.room[0]} y={p.room[1]} width={p.room[2]} height={p.room[3]} fill={BLUE} fillOpacity=".14" />
          {p.flex.map((d) => <path key={d} className="plan-wall" pathLength="1" d={d} stroke={BLUE} strokeWidth="7" fill="none" />)}
          <path className="plan-fade" d={p.door} fill="none" stroke={BLUE} strokeWidth="1.5" />
          <text className="plan-fade" x={p.at[0]} y={p.at[1]} fill={BLUE} fontWeight="600" style={font}>NEW BEDROOM</text>
        </g>
      </svg>

      <div className="mt-3 flex flex-wrap justify-between gap-3 text-[0.82rem] text-muted sm:text-[0.85rem]">
        <span><b className="font-semibold text-brand">{p.caption[0]}</b> · {p.caption[1]}</span>
        <span>Based on real customer requests</span>
      </div>
    </div>
  );
}
