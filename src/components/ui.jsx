import React from 'react';

/* Shared building blocks: buttons, section headings, small icons. */

const base =
  'inline-flex items-center justify-center gap-2 rounded-full font-medium no-underline transition-colors min-h-[44px] px-[22px] py-3 text-base disabled:cursor-not-allowed disabled:opacity-50';
const variants = {
  primary: 'bg-brand text-white border border-brand hover:bg-brand-hover',
  ghost: 'bg-transparent text-brand border border-brand hover:bg-brand/5',
  white: 'bg-white text-brand border border-brand hover:bg-brand/5',
  onDark: 'bg-transparent text-white border border-white/50 hover:bg-white/10',
};

export function Button({ variant = 'primary', className = '', ...props }) {
  return <button type="button" className={`${base} ${variants[variant]} ${className}`} {...props} />;
}

export function ButtonLink({ variant = 'primary', className = '', ...props }) {
  return <a className={`${base} ${variants[variant]} ${className}`} {...props} />;
}

export function SectionHead({ eyebrow, title, children, center = false, as: H = 'h2' }) {
  return (
    <div className={`mb-6 grid max-w-[44em] gap-2.5 sm:mb-9 ${center ? 'mx-auto text-center' : ''}`}>
      <p className="eyebrow">{eyebrow}</p>
      <H className="text-[clamp(2rem,4.4vw,3rem)] font-bold leading-[1.08]">{title}</H>
      {children && <p className={`max-w-[34em] text-[1.1rem] text-muted ${center ? 'mx-auto' : ''}`}>{children}</p>}
    </div>
  );
}

export function Check({ children }) {
  return (
    <li className="flex gap-2">
      <span aria-hidden="true" className="font-semibold text-brand">✓</span>
      <span>{children}</span>
    </li>
  );
}

const paths = {
  arrow: <path d="M3 8h10M9 4l4 4-4 4" />,
  phone: <path d="M3.5 2h2.5l1.2 3-1.6 1a8 8 0 0 0 4 4l1-1.6 3 1.2v2.5a1.5 1.5 0 0 1-1.6 1.5A11.5 11.5 0 0 1 2 3.6 1.5 1.5 0 0 1 3.5 2z" />,
  clock: <><circle cx="8" cy="8" r="6" /><path d="M8 4.5V8l2.4 1.6" /></>,
  check: <path d="M3 8.5l3.2 3.2L13 4.5" />,
  star: <path d="M8 1.8l1.9 3.9 4.2.6-3 3 .7 4.2L8 11.5l-3.8 2 .7-4.2-3-3 4.2-.6z" />,
  chat: <path d="M2.5 4h11v7H6.5l-3.2 2.4V11H2.5z" />,
  mail: <><rect x="1.8" y="3.5" width="12.4" height="9" rx="1.6" /><path d="M2.4 4.3L8 8.8l5.6-4.5" /></>,
  whatsapp: <path d="M8 1.8a6.2 6.2 0 0 0-5.4 9.2L1.8 14.2l3.3-.8A6.2 6.2 0 1 0 8 1.8z" />,
  upload: <><path d="M8 10.5V2.5M5 5.5l3-3 3 3" /><path d="M2.5 10v2.5a1 1 0 0 0 1 1h9a1 1 0 0 0 1-1V10" /></>,
};

export function Icon({ name, className = 'h-4 w-4' }) {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className}>
      {paths[name]}
    </svg>
  );
}
