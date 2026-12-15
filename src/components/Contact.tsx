import { useRef, useState, type FormEvent } from 'react';
import { EMAIL, LINKS, type Copy } from '../content';
import { Section } from './Section';

// El ID de Formspree es público (viaja en el bundle igual), así que va por defecto en el código.
// VITE_FORMSPREE_ID lo puede pisar si algún día cambia el form.
const FORMSPREE_ID = (import.meta.env.VITE_FORMSPREE_ID as string | undefined) || 'mnpvvzwr';

export function Contact({ t }: { t: Copy }) {
  const c = t.contact;
  const [copied, setCopied] = useState(false);
  const [state, setState] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
  const timer = useRef(0);

  const copy = async () => {
    try { await navigator.clipboard.writeText(EMAIL); } catch { /* sin permiso */ }
    setCopied(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCopied(false), 1800);
  };

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    if (!FORMSPREE_ID) {
      // Sin Formspree configurado: abre el cliente de mail con el mensaje armado.
      const body = `${data.get('message') ?? ''}\n\n${data.get('name') ?? ''} · ${data.get('email') ?? ''}`;
      window.location.href = `mailto:${EMAIL}?subject=${encodeURIComponent('Portfolio')}&body=${encodeURIComponent(body)}`;
      return;
    }
    setState('sending');
    try {
      const r = await fetch(`https://formspree.io/f/${FORMSPREE_ID}`, {
        method: 'POST', body: data, headers: { Accept: 'application/json' },
      });
      if (!r.ok) throw new Error(String(r.status));
      form.reset();
      setState('sent');
    } catch {
      setState('error');
    }
  };

  return (
    <Section id="contact" label={c.label} className="last">
      <p className="mono soft status"><span className="ok" aria-hidden="true">●</span>&nbsp; {c.status}</p>
      <div className="mail-row">
        <a className="mail" href={`mailto:${EMAIL}`}>{EMAIL}</a>
        <button type="button" className="btn-outline mono" onClick={copy} aria-live="polite">{copied ? c.copied : c.copy}</button>
      </div>
      <p className="muted reply">{c.reply}</p>
      <div className="links mono socials">
        <a href={LINKS.whatsapp} target="_blank" rel="noopener">WhatsApp ↗</a>
        <a href={LINKS.linkedin} target="_blank" rel="noopener">LinkedIn ↗</a>
        <a href={LINKS.github} target="_blank" rel="noopener">GitHub ↗</a>
        <a href={LINKS.cv} download="Fabian-Barzola-CV.pdf">{c.cv}</a>
      </div>

      <div className="form-wrap">
        <h3 className="mono muted small">{c.formTitle}</h3>
        {state === 'sent' ? (
          <p className="thanks" role="status">{c.thanks}<span className="accent">.</span></p>
        ) : (
          <form onSubmit={submit}>
            <div className="form-row">
              <label><span className="sr">{c.name}</span><input name="name" type="text" placeholder={c.name} autoComplete="name" required /></label>
              <label><span className="sr">{c.mail}</span><input name="email" type="email" placeholder={c.mail} autoComplete="email" required /></label>
            </div>
            <label><span className="sr">{c.message}</span><textarea name="message" rows={3} placeholder={c.message} required /></label>
            <input type="text" name="_gotcha" tabIndex={-1} autoComplete="off" className="hp" aria-hidden="true" />
            <button type="submit" className="btn-solid mono" disabled={state === 'sending'}>
              {state === 'sending' ? c.sending : c.send}
            </button>
            {state === 'error' && <p className="muted form-error" role="alert">{c.error}</p>}
          </form>
        )}
      </div>
    </Section>
  );
}
