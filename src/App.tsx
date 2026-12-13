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
