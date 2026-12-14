import { useEffect, useRef, useState } from 'react';
import { content, type Copy } from './content';
import { startScene } from './lib/scene';
import { useLang, useNow } from './lib/hooks';
import { Header } from './components/Header';
import { Profile } from './components/Profile';
import { Projects } from './components/Projects';
import { Now } from './components/Now';
import { Contact } from './components/Contact';

function Background() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => (ref.current ? startScene(ref.current) : undefined), []);
  useEffect(() => {
    // Saca el loader cuando están las fuentes y la escena ya dibujó (mínimo ~0.5 s para que no parpadee)
    const el = document.getElementById('loader');
    if (!el) return;
    let alive = true;
    const minDelay = new Promise((r) => setTimeout(r, Math.max(0, 500 - performance.now())));
    const twoFrames = Promise.race([
      new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))),
      new Promise((r) => setTimeout(r, 1500)), // por si la pestaña está en segundo plano
    ]);
    const fonts = Promise.race([document.fonts?.ready ?? Promise.resolve(), new Promise((r) => setTimeout(r, 2500))]);
    Promise.all([minDelay, twoFrames, fonts]).then(() => {
      if (!alive) return;
      el.classList.add('done');
      setTimeout(() => el.remove(), 700);
    });
    return () => { alive = false; };
  }, []);
  return <canvas ref={ref} className="scene" aria-hidden="true" />;
}

function Hero({ t }: { t: Copy }) {
  useNow(15000);
  let clock = '--:--';
  try {
    clock = new Date().toLocaleTimeString('es-AR', {
      timeZone: 'America/Argentina/Buenos_Aires', hour: '2-digit', minute: '2-digit', hour12: false,
    });
  } catch { /* sin Intl */ }
  return (
    <section id="top" className="hero">
      <p className="mono muted hero-meta">{clock} · {t.hero.place}</p>
      <h1>Fabian<br />Barzola</h1>
      <p className="hero-role">{t.hero.role}</p>
    </section>
  );
}

export default function App() {
  const [lang, setLang] = useLang();
  const t = content[lang];
  const [open, setOpen] = useState<string | null>(null);
  const toggle = (id: string) => setOpen((o) => (o === id ? null : id));

  return (
    <>
      <Background />
      <div className="page">
        <a className="skip" href="#about">{lang === 'es' ? 'Saltar al contenido' : 'Skip to content'}</a>
        <Header t={t} onToggleLang={() => setLang(lang === 'es' ? 'en' : 'es')} />
        <main>
          <Hero t={t} />
          <div className="wrap">
            <Profile t={t} />
            <Projects t={t} open={open} toggle={toggle} />
            <Now t={t} />
            <Contact t={t} />
            <footer className="footer mono">
              <span>© {new Date().getFullYear()} FABIAN BARZOLA</span>
              <span>{t.footer.made}</span>
            </footer>
          </div>
        </main>
      </div>
    </>
  );
}
