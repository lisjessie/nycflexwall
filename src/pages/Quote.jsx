import React, { useEffect, useMemo, useRef, useState } from 'react';
import { CONTACT } from '../data/site.js';
import { Button, ButtonLink, Icon } from '../components/ui.jsx';
import { PHONE, OTHER_PHONE } from '../lib/lang.js';
import { submitQuote } from '../lib/submit.js';
import { WALL_CHOICES, CONTACT_APPS, Pills, TextField, Toggle, FieldError } from '../components/quote/fields.jsx';

const STEPS = ['Your wall', 'Your apartment', 'How to reach you'];
const MAX_FILE_MB = 10; // largest floor plan we accept, after shrinking
const SHRINK_OVER_MB = 1.5; // photos bigger than this are resized before upload
const MAX_EDGE_PX = 2400; // plenty to read a floor plan

/** Resizes a big photo to MAX_EDGE_PX as a JPEG. Returns the original if the browser can't read it (e.g. HEIC on Chrome). */
async function shrinkImage(file) {
  if (!file.type.startsWith('image/') || file.size <= SHRINK_OVER_MB * 1024 * 1024) return file;
  try {
    const bmp = await createImageBitmap(file);
    const scale = Math.min(1, MAX_EDGE_PX / Math.max(bmp.width, bmp.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(bmp.width * scale); canvas.height = Math.round(bmp.height * scale);
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(bmp, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise((res) => canvas.toBlob(res, 'image/jpeg', 0.85));
    if (!blob || blob.size >= file.size) return file;
    return new File([blob], file.name.replace(/\.[^.]+$/, '') + '.jpg', { type: 'image/jpeg' });
  } catch {
    return file;
  }
}
const STORE_KEY = 'nycflexwall-quote';

const EMPTY = {
  wallType: 'Not sure yet', notes: '',
  area: '', address: '', apt: '', date: '', dateUnsure: false,
  name: '', phone: '', app: 'WeChat', handle: '', email: '', ref: '', website: '',
};

// Short code the customer can mention on the phone so we find their request fast
/**
 * Customer code: initials + date + time in New York, e.g. JL-121326-1436 (Jack Lin, Dec 13 2026, 2:36 pm).
 * Names without English letters (e.g. 李明) start with FW instead.
 */
export function newRef(name, now = new Date()) {
  const words = name.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase().match(/[A-Z]+/g) || [];
  const initials = words.length ? words[0][0] + (words.length > 1 ? words.at(-1)[0] : '') : 'FW';
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/New_York', month: '2-digit', day: '2-digit', year: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
  }).formatToParts(now).map((x) => [x.type, x.value]));
  return `${initials}-${p.month}${p.day}${p.year}-${p.hour}${p.minute}`;
}

// Which extra ID each contact app needs
const HANDLE = {
  WeChat: { label: 'Your WeChat ID', hint: 'Optional. At the end you’ll add us on WeChat with your code.', type: 'text', key: 'WeChat ID', optional: true },
  WhatsApp: { label: 'WhatsApp number', hint: 'Leave blank if it’s the same as your phone.', type: 'tel', key: 'WhatsApp number', optional: true },
};

function loadSaved() {
  try { return JSON.parse(sessionStorage.getItem(STORE_KEY) || 'null'); } catch { return null; }
}

/** Returns { field: message } for the given step. Empty object = step is valid. */
export function validate(step, v, file) {
  const e = {};
  if (step === 0) {
    if (!v.date && !v.dateUnsure) e.date = 'Pick a date, or tick “Not sure yet”.';
  }
  if (step === 1) {
    if (!file) e.plan = 'Add your floor plan. A photo of a hand sketch works too.';
    if (!v.address.trim()) e.address = 'Add your street address.';
  }
  if (step === 2) {
    if (!v.name.trim()) e.name = 'Add your name.';
    if (v.phone.replace(/\D/g, '').length < 7) e.phone = 'Add a phone number we can call or text.';
    if (HANDLE[v.app] && !HANDLE[v.app].optional && !v.handle.trim()) e.handle = `Add ${HANDLE[v.app].label.replace('Your', 'your')}.`;
    if (!/^\S+@\S+\.\S+$/.test(v.email.trim())) e.email = 'Add a valid email, like name@example.com.';
  }
  return e;
}

export function summary(v, file) {
  const lines = [
    ['Reference', v.ref],
    ['Wall type', v.wallType],
    ['Floor plan', file ? `${file.name} (attached)` : 'Missing'],
    ['Notes', v.notes],
    ['Neighborhood / zip', v.area],
    ['Address', [v.address, v.apt && `Apt ${v.apt}`].filter(Boolean).join(', ')],
    ['Preferred date', v.dateUnsure ? 'Not sure yet' : v.date],
    ['Name', v.name],
    ['Phone', v.phone],
    ['Contact by', v.app],
    [HANDLE[v.app]?.key, HANDLE[v.app] ? (v.handle.trim() || (v.app === 'WhatsApp' ? 'Same as phone' : '')) : ''],
    ['Email', v.email],
  ];
  return lines.filter(([k, val]) => k && val && String(val).trim()).map(([k, val]) => `${k}: ${val}`).join('\n');
}

function Progress({ step }) {
  return (
    <div className="mb-6">
      <p className="mb-2 text-[0.9rem] text-muted" aria-live="polite">Step {step + 1} of {STEPS.length}: <b className="font-semibold text-ink">{STEPS[step]}</b></p>
      <ol className="grid grid-cols-3 gap-1.5" aria-hidden="true">
        {STEPS.map((s, i) => <li key={s} className={`h-1.5 rounded-full ${i <= step ? 'bg-brand' : 'bg-rule'}`} />)}
      </ol>
    </div>
  );
}

function PlanUpload({ file, setFile, error }) {
  const [fileError, setFileError] = useState('');
  const [busy, setBusy] = useState(false);
  const preview = useMemo(() => (file && file.type.startsWith('image/') ? URL.createObjectURL(file) : null), [file]);
  useEffect(() => () => preview && URL.revokeObjectURL(preview), [preview]);

  const onPick = async (e) => {
    const picked = e.target.files?.[0];
    e.target.value = ''; // lets the same file be picked again after Remove
    setFileError('');
    if (!picked) return;
    if (!(picked.type.startsWith('image/') || picked.type === 'application/pdf')) { setFileError('That file type won’t work. Use a photo, a screenshot or a PDF.'); return; }
    setBusy(true);
    const f = await shrinkImage(picked);
    setBusy(false);
    if (f.size > MAX_FILE_MB * 1024 * 1024) { setFileError(`That file is ${(f.size / 1048576).toFixed(1)} MB. The limit is ${MAX_FILE_MB} MB, so try a screenshot of the plan.`); return; }
    setFile(f);
  };

  return (
    <div className="grid gap-2">
      <span className="text-[0.85rem] font-semibold">Floor plan <span className="font-normal text-muted">Photo, screenshot or PDF, up to {MAX_FILE_MB} MB. Draw a line where you want the wall if you can.</span></span>
      <div className={`flex flex-wrap items-center gap-4 rounded-[14px] border-[1.5px] border-dashed bg-white p-4 ${error || fileError ? 'border-red-600' : 'border-rule'}`}>
        {file ? (
          <>
            {preview ? <img src={preview} alt="Preview of your floor plan" className="max-h-[120px] rounded-lg border border-rule" /> : <span className="rounded-lg bg-sheet px-3 py-2 text-[0.9rem]">{file.name}</span>}
            <div className="grid gap-1">
              <span className="text-[0.9rem] font-medium">{file.name}</span>
              <button type="button" onClick={() => setFile(null)} className="justify-self-start text-[0.9rem] font-medium text-brand hover:underline">Remove</button>
            </div>
          </>
        ) : (
          <label className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-full border border-brand/30 bg-brand/5 px-4 font-medium text-brand">
            <Icon name="upload" /> {busy ? 'Preparing…' : 'Choose a file'}
            <input type="file" accept="image/*,.pdf" onChange={onPick} disabled={busy} aria-describedby="plan-err" className="sr-only" />
          </label>
        )}
      </div>
      <FieldError id="plan-err">{fileError || error}</FieldError>
      {!file && <p className="text-[0.9rem] text-muted">Don’t have one? Check your apartment listing, or sketch the room on paper and take a photo.</p>}
    </div>
  );
}

function CopyButton({ text, label, variant = 'ghost' }) {
  const [msg, setMsg] = useState('');
  const copy = async () => {
    try { await navigator.clipboard.writeText(text); setMsg('Copied'); }
    catch { setMsg('Copy didn’t work, select the text instead'); }
    setTimeout(() => setMsg(''), 2500);
  };
  return <Button variant={variant} onClick={copy}>{msg || label}</Button>;
}

function WeChatAdd() {
  const { id, qr } = CONTACT.wechat;
  return (
    <div className="grid gap-2.5">
      {qr && <img src={qr} alt="NYC FlexWall WeChat QR code" width="176" height="176" className="h-44 w-44 rounded-lg border border-rule bg-white" />}
      {qr && <p className="text-[0.9rem] text-muted">On a laptop, scan it with WeChat. On this phone, save the picture, then in WeChat tap + → Scan → the photo icon. In WeChat's own browser, press and hold the code.</p>}
      {id && <p className="text-muted">WeChat ID: <b className="font-semibold text-ink">{id}</b></p>}
      <div className="flex flex-wrap gap-2.5">
        {qr && <ButtonLink href={qr.replace(/\.webp$/, '.png')} download="NYC-FlexWall-WeChat.png" variant="ghost">Save QR code</ButtonLink>}
        {id && <CopyButton text={id} label="Copy WeChat ID" />}
      </div>
    </div>
  );
}

function Step({ n, title, children }) {
  return (
    <li className="grid grid-cols-[32px_1fr] gap-3">
      <span className="grid h-8 w-8 place-items-center rounded-full bg-brand text-[0.95rem] font-bold text-white">{n}</span>
      <div className="grid gap-2.5 pt-0.5"><p className="font-semibold">{title}</p>{children}</div>
    </li>
  );
}

function SendScreen({ values, file, onEdit, sent, failed }) {
  const text = summary(values, file);
  const code = values.ref;
  const mail = `mailto:${CONTACT.email}?subject=${encodeURIComponent(`Quote request ${code}: ${values.name.trim()}`)}&body=${encodeURIComponent(text)}`;
  const whatsapp = `https://wa.me/${CONTACT.whatsapp.number}?text=${encodeURIComponent(`Hi NYC FlexWall, I'd like a quote.\n\n${text}`)}`;
  const ref = useRef(null);
  useEffect(() => { ref.current?.focus(); }, []);
  const attach = file && <> Attach your floor plan, <b className="font-semibold text-ink">{file.name}</b>, in the chat or email.</>;

  return (
    <div className="grid gap-6">
      <div ref={ref} tabIndex={-1} className="outline-none">
        <p className="mb-3 inline-flex flex-wrap items-baseline gap-2 rounded-[12px] bg-brand-tint px-4 py-2.5 text-[0.95rem]">Your code <b className="text-[1.35rem] font-bold tracking-wide text-brand">{code}</b> <span className="text-muted">This is how we find your request.</span></p>
        <h2 className="text-[1.6rem] font-bold leading-tight">{sent ? `Thanks${values.name.trim() ? `, ${values.name.trim().split(/\s+/)[0]}` : ''}! We got your request` : 'Last step: send it to us'}</h2>
      </div>

      {sent ? (
        <div className="grid gap-4">
          {values.app === 'WeChat' && (
            <ol className="grid gap-5">
              <Step n="1" title="Add us on WeChat">
                <WeChatAdd />
              </Step>
              <Step n="2" title={<>In the friend request note, write <span className="text-brand">{code}</span></>}>
                <p className="text-muted">We already have your answers. The code tells us it's you, so we can accept and send your price.</p>
                <div><CopyButton text={code} label="Copy code" /></div>
              </Step>
            </ol>
          )}
          {values.app === 'WhatsApp' && (
            <>
              <p className="text-muted">We'll message you on WhatsApp at <b className="font-semibold text-ink">{values.handle.trim() || values.phone}</b> within 24 hours. Nothing else to do.</p>
              <p className="text-[0.95rem] text-muted">Want to start the chat now? <a href={`https://wa.me/${CONTACT.whatsapp.number}?text=${encodeURIComponent(`Hi NYC FlexWall, my quote code is ${code}.`)}`} className="font-medium text-brand hover:underline">Open WhatsApp</a></p>
            </>
          )}
          {values.app === 'Phone call' && <p className="text-muted">We'll call you at <b className="font-semibold text-ink">{values.phone}</b> within 24 hours ({CONTACT.hours}). Nothing else to do.</p>}
          {values.app === 'Email' && <p className="text-muted">We'll email your price to <b className="font-semibold text-ink">{values.email}</b> within 24 hours. Nothing else to do.</p>}
        </div>
      ) : (
        <>
          {failed && <p role="alert" className="rounded-[12px] bg-red-50 px-4 py-3 text-[0.95rem] text-red-800">We couldn't send your request automatically. Your answers are safe. Please send them with one of the options below.</p>}
      {values.app === 'WeChat' && (
        <ol className="grid gap-5">
            <Step n="1" title="Add us on WeChat">
                <WeChatAdd />
              </Step>
          <Step n="2" title={<>In the friend request note, write <span className="text-brand">{code}</span></>}>
            <p className="text-muted">So we know it's you and can accept right away.</p>
            <div><CopyButton text={code} label="Copy code" /></div>
          </Step>
          <Step n="3" title="Once we accept, paste your details">
            <p className="text-muted">So everything is in the chat.{attach}</p>
            <div><CopyButton text={text} label="Copy my details" /></div>
          </Step>
        </ol>
      )}

      {values.app === 'WhatsApp' && (
        <div className="grid gap-3">
          <p className="text-muted">Tap below. WhatsApp opens with your code and answers already written, so just press send.{attach}</p>
          <div className="grid sm:flex"><ButtonLink href={whatsapp}><Icon name="whatsapp" /> Open WhatsApp and send</ButtonLink></div>
        </div>
      )}

      {(values.app === 'Email' || values.app === 'Phone call') && (
        <div className="grid gap-3">
          <p className="text-muted">
            Tap below. Your email app opens with everything written, so just press send.{attach}
            {values.app === 'Phone call' && <> We'll call you at <b className="font-semibold text-ink">{values.phone}</b> with a price.</>}
          </p>
          <div className="grid gap-2.5 sm:flex sm:flex-wrap sm:gap-3">
            <ButtonLink href={mail}><Icon name="mail" /> Send by email</ButtonLink>
            <ButtonLink href={whatsapp} variant="ghost"><Icon name="whatsapp" /> Send on WhatsApp instead</ButtonLink>
          </div>
        </div>
      )}

        </>
      )}

      <details className="rounded-[14px] bg-sheet p-4">
        <summary className="cursor-pointer font-medium">See what we'll get</summary>
        <pre className="mt-3 whitespace-pre-wrap font-sans text-[0.95rem] leading-relaxed">{text}</pre>
      </details>
      <p className="text-[0.9rem] text-muted">We reply within 24 hours. Can't send it? Call {PHONE.display} and say your code.</p>
      {sent ? (
        <p className="text-[0.95rem] text-muted">Need to change something? Message us or call <a href={`tel:${PHONE.tel}`} className="font-medium text-brand hover:underline">{PHONE.display}</a> and give your code <b className="font-semibold text-ink">{code}</b>.</p>
      ) : (
        <button type="button" onClick={onEdit} className="justify-self-start text-[0.95rem] font-medium text-brand hover:underline">← Edit my answers</button>
      )}
    </div>
  );
}

export default function Quote({ draft }) {
  const [values, setValues] = useState(() => {
    const v = { ...EMPTY, ...(loadSaved() || {}), ...Object.fromEntries(Object.entries(draft).filter(([, x]) => x)) };
    return CONTACT_APPS.includes(v.app) ? v : { ...v, app: EMPTY.app }; // e.g. an old saved "iMessage"
  });
  const [file, setFile] = useState(null);
  const [step, setStep] = useState(0);
  const [errors, setErrors] = useState({});
  const [done, setDone] = useState(false);
  const [sending, setSending] = useState(false);
  const [result, setResult] = useState(null); // 'sent' | 'failed' | null
  const formRef = useRef(null);

  useEffect(() => {
    if (result === 'sent') return;
    try { sessionStorage.setItem(STORE_KEY, JSON.stringify(values)); } catch { /* storage off: answers just won't survive a refresh */ }
  }, [values, result]);
  // Once we have the request, forget the draft so a new visit starts with a clean form
  useEffect(() => {
    if (result !== 'sent') return;
    try { sessionStorage.removeItem(STORE_KEY); } catch { /* ignore */ }
  }, [result]);

  const set = (k) => (val) => { setValues((v) => ({ ...v, [k]: val })); setErrors((e) => ({ ...e, [k]: undefined })); };
  const bind = (k) => ({ value: values[k], onChange: (e) => set(k)(e.target.value) });

  const next = async (e) => {
    e.preventDefault();
    const found = validate(step, values, file);
    setErrors(found);
    if (Object.keys(found).length) {
      requestAnimationFrame(() => {
        const field = formRef.current?.querySelector('[aria-invalid="true"]');
        if (field) field.focus();
        else formRef.current?.querySelector('[role="alert"]')?.scrollIntoView({ block: 'center', behavior: 'smooth' });
      });
      return;
    }
    if (step < STEPS.length - 1) { setStep(step + 1); window.scrollTo({ top: 0, behavior: 'smooth' }); }
    else {
      if (sending) return;
      const final = { ...values, ref: values.ref || newRef(values.name) };
      setValues(final);
      if (final.website) { setResult('sent'); setDone(true); return; } // filled by bots only
      if (CONTACT.formEndpoint && result !== 'sent') {
        setSending(true);
        const res = await submitQuote(final, file, summary(final, file));
        setSending(false);
        if (res.ok && res.ref && res.ref !== final.ref) setValues((v) => ({ ...v, ref: res.ref })); // the Sheet picked a new code
        setResult(res.ok ? 'sent' : 'failed');
      }
      setDone(true); window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };
  const back = () => { setErrors({}); setStep((s) => Math.max(0, s - 1)); };
  const today = new Date().toISOString().slice(0, 10);
  const handle = HANDLE[values.app];

  return (
    <section className="py-10 sm:py-16">
      <div className="wrap">
        <div className="mb-7 grid max-w-[44em] gap-2">
          <p className="eyebrow">Free quote</p>
          <h1 className="text-[clamp(2.2rem,5vw,3.2rem)] font-bold leading-[1.05]">Tell us about your room</h1>
          <p className="max-w-[34em] text-[1.1rem] text-muted">Fill this in first so we can come back with a price, without asking you the same questions again. Three short steps, about 2 minutes.</p>
        </div>

        <div className="grid max-w-[720px] gap-5">
          <div className="rounded-[20px] bg-white p-5 sm:p-7">
            {done ? (
              <SendScreen values={values} file={file} sent={result === 'sent'} failed={result === 'failed'} onEdit={() => { setDone(false); setStep(2); }} />
            ) : (
              <form ref={formRef} onSubmit={next} noValidate className="grid gap-6">
                <Progress step={step} />

                {step === 0 && (
                  <>
                    <Pills label="Which wall?" name="wallType" options={WALL_CHOICES} value={values.wallType} onChange={set('wallType')} />
                    <TextField id="q-area" label="Neighborhood or zip code" placeholder="e.g. Long Island City" autoComplete="postal-code" {...bind('area')} />
                    <div className="grid content-start gap-1.5">
                      <TextField id="q-date" label="Preferred build date" type="date" min={today} disabled={values.dateUnsure} error={errors.date} {...bind('date')} />
                      <Toggle id="q-date-unsure" checked={values.dateUnsure} onChange={(c) => { set('dateUnsure')(c); setErrors((e) => ({ ...e, date: undefined })); }}>Not sure yet</Toggle>
                      <p className="text-[0.9rem] text-muted">Book at least 1 week ahead; 2 weeks is better at the start and end of the semester.</p>
                    </div>
                  </>
                )}

                {step === 1 && (
                  <>
                    <PlanUpload file={file} setFile={(f) => { setFile(f); setErrors((e) => ({ ...e, plan: undefined })); }} error={errors.plan} />
                    <div className="grid gap-4 sm:grid-cols-[1fr_180px]">
                      <TextField id="q-address" label="Street address" hint="To check your building and plan the install." autoComplete="street-address" autoCorrect="off" spellCheck={false} error={errors.address} {...bind('address')} />
                      <TextField id="q-apt" label="Apartment number" autoCapitalize="characters" autoCorrect="off" spellCheck={false} {...bind('apt')} />
                    </div>
                    <div className="grid gap-1.5">
                      <label htmlFor="q-notes" className="text-[0.85rem] font-semibold">Anything else? <span className="font-normal text-muted">Optional. Door opens left or right, sliding door, closet, panel to the ceiling</span></label>
                      <textarea id="q-notes" rows={3} className="field-input resize-y" {...bind('notes')} />
                    </div>
                  </>
                )}

                {step === 2 && (
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div aria-hidden="true" className="absolute -left-[9999px]"><label htmlFor="q-website">Website</label><input id="q-website" tabIndex={-1} autoComplete="off" {...bind('website')} /></div>
                    <TextField id="q-name" label="Full name" autoComplete="name" autoCorrect="off" spellCheck={false} error={errors.name} {...bind('name')} />
                    <TextField id="q-phone" label="Phone" type="tel" autoComplete="tel" error={errors.phone} {...bind('phone')} />
                    <TextField id="q-email" label="Email" type="email" className="sm:col-span-2" autoComplete="email" autoCapitalize="off" autoCorrect="off" spellCheck={false} error={errors.email} {...bind('email')} />
                    <div className="grid gap-3 sm:col-span-2">
                      <Pills label="Best way to reach you" name="app" options={CONTACT_APPS} value={values.app} onChange={(a) => { set('app')(a); setErrors((e) => ({ ...e, handle: undefined })); }} />
                      {handle ? (
                        <TextField id="q-handle" label={handle.label} hint={handle.hint} type={handle.type} autoCapitalize="off" autoCorrect="off" spellCheck={false} error={errors.handle} {...bind('handle')} />
                      ) : (
                        <p className="flex items-center gap-2 rounded-[12px] bg-sheet px-4 py-3 text-[0.95rem]" aria-live="polite">
                          <Icon name={values.app === 'Email' ? 'mail' : 'phone'} />
                          {values.app === 'Email'
                            ? <span>We'll email your price to <b className="font-semibold">{values.email.trim() || 'the email above'}</b>.</span>
                            : <span>We'll call you at <b className="font-semibold">{values.phone.trim() || 'the phone number above'}</b>, {CONTACT.hours}.</span>}
                        </p>
                      )}
                    </div>
                  </div>
                )}

                <div className="flex flex-wrap items-center gap-3 border-t border-rule pt-5">
                  {step > 0 && <Button variant="ghost" onClick={back}>Back</Button>}
                  <Button type="submit" disabled={sending} aria-busy={sending} className="flex-1 sm:flex-none">{step < STEPS.length - 1 ? 'Continue' : sending ? 'Sending…' : CONTACT.formEndpoint ? 'Send my request' : 'Next: send it to us'}</Button>
                </div>
                {step === STEPS.length - 1 && <p className="text-[0.9rem] text-muted">We use your details to price and plan your wall. <a href="#privacy" className="font-medium text-brand hover:underline">Privacy</a></p>}
              </form>
            )}
          </div>
          <p className="px-1 text-[0.95rem] text-muted">
            Prefer to talk first? Call <a href={`tel:${PHONE.tel}`} className="font-medium text-brand hover:underline">{PHONE.display}</a>
            {' · '}<a href={`https://wa.me/${CONTACT.whatsapp.number}`} className="font-medium text-brand hover:underline">WhatsApp</a>
            {' · '}<a href={`tel:${OTHER_PHONE.tel}`} aria-label={`${OTHER_PHONE.label} ${OTHER_PHONE.display}`} className="font-medium text-brand hover:underline">{OTHER_PHONE.label}</a>
          </p>
        </div>
      </div>
    </section>
  );
}
