import React, { useId } from 'react';

/* Form fields shared by the homepage start card and the Quote page.
   Every field shows its own error under the box, linked with aria-describedby. */

export const WALL_CHOICES = ['Bookshelf wall', 'Plain wall', 'Not sure yet'];
export const CONTACT_APPS = ['WeChat', 'WhatsApp', 'iMessage', 'Email', 'Phone call'];

export function FieldError({ id, children }) {
  if (!children) return null;
  return <p id={id} role="alert" className="text-[0.85rem] font-medium text-red-700">{children}</p>;
}

export function TextField({ id, label, hint, error, className = '', ...input }) {
  const errId = `${id}-err`;
  return (
    <div className={`grid content-start gap-1.5 ${className}`}>
      <label htmlFor={id} className="text-[0.85rem] font-semibold">
        {label} {hint && <span className="font-normal text-muted">{hint}</span>}
      </label>
      <input id={id} className="field-input" aria-invalid={error ? 'true' : undefined} aria-describedby={error ? errId : undefined} {...input} />
      <FieldError id={errId}>{error}</FieldError>
    </div>
  );
}

export function Pills({ label, name, options, value, onChange, error }) {
  const groupId = useId();
  return (
    <fieldset className="grid gap-2 border-0 p-0" aria-describedby={error ? `${groupId}-err` : undefined}>
      <legend className="mb-2 text-[0.85rem] font-semibold">{label}</legend>
      <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
        {options.map((opt) => {
          const id = `${groupId}-${opt.replace(/\W+/g, '')}`;
          return (
            <span key={opt}>
              <input id={id} type="radio" name={name} value={opt} checked={value === opt} onChange={() => onChange(opt)} className="peer sr-only" />
              <label
                htmlFor={id}
                className="flex min-h-[44px] cursor-pointer items-center justify-center rounded-full border border-rule bg-white px-4 text-center text-[0.95rem] font-medium peer-checked:border-brand peer-checked:bg-brand/10 peer-checked:text-brand peer-focus-visible:outline peer-focus-visible:outline-[3px] peer-focus-visible:outline-offset-2 peer-focus-visible:outline-brand"
              >
                {opt}
              </label>
            </span>
          );
        })}
      </div>
      <FieldError id={`${groupId}-err`}>{error}</FieldError>
    </fieldset>
  );
}

export function Toggle({ id, checked, onChange, children }) {
  return (
    <label htmlFor={id} className="inline-flex min-h-[44px] cursor-pointer items-center gap-2.5 text-[0.95rem]">
      <input id={id} type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="h-5 w-5 accent-brand" />
      {children}
    </label>
  );
}
