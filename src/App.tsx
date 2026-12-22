import { useEffect, useRef, useState } from 'react';
import { content, LINKS, type Copy } from './content';
import { startScene } from './lib/scene';
import { warmMiniMoon } from './lib/miniMoon';
import { useLang, useNow } from './lib/hooks';
import { Header } from './components/Header';
import { Profile } from './components/Profile';
import { Projects } from './components/Projects';
import { Now } from './components/Now';
import { Contact } from './components/Contact';
import { CaseStudy } from './components/CaseStudy';

const CASE_PATH = '/proyectos/entre-hojas';
const isCasePath = () => location.pathname.replace(/\/$/, '') === CASE_PATH;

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
      setTimeout(warmMiniMoon, 2500);   // con el inicio ya quieto, para que abrir el caso sea instantáneo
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
      <h1>Fabian<br />Barzola</h1>
      <p className="hero-role">{t.hero.role}</p>
      <div className="hero-foot">
        <p className="hero-status">
          <span className="available">{t.about.status.replace(' · ', ', ')}</span>
          <span className="muted">{t.hero.place}, {clock}</span>
        </p>
        <div className="hero-cta">
          <a className="btn-solid" href="#work">{t.hero.see}</a>
          <a className="hero-cv" href={LINKS.cv} download="Fabian-Barzola-CV.pdf">{t.contact.cv}</a>
        </div>
      </div>
    </section>
  );
}

export default function App() {
  const [lang, setLang] = useLang();
  const t = content[lang];
  const [open, setOpen] = useState<string | null>(null);
  const toggle = (id: string) => setOpen((o) => (o === id ? null : id));

  // Página del proyecto: ruta propia (/proyectos/entre-hojas) que se abre encima del sitio
  const [caseOpen, setCaseOpen] = useState(isCasePath);
  const fromList = useRef(false);
  useEffect(() => {
    const onPop = () => setCaseOpen(isCasePath());
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);
  const openCase = () => {
    fromList.current = true;
    history.pushState({ case: true }, '', CASE_PATH);
    setCaseOpen(true);
  };
  const closeCase = () => {
    if ((history.state as { case?: boolean } | null)?.case) history.back();
    else { history.replaceState(null, '', '/#work'); setCaseOpen(false); }
  };
  const origin = () => (fromList.current ? document.querySelector<HTMLElement>('#work .case-title') : null);

  return (
    <>
      <Background />
      <span id="moon-hint" className="moon-hint" aria-hidden="true">{t.hero.hint}</span>
      <div className="page" inert={caseOpen}>
        <a className="skip" href="#about">{lang === 'es' ? 'Saltar al contenido' : 'Skip to content'}</a>
        <Header t={t} onToggleLang={() => setLang(lang === 'es' ? 'en' : 'es')} />
        <main>
          <Hero t={t} />
          <div className="wrap">
            <Profile t={t} />
            <Projects t={t} open={open} toggle={toggle} onOpenCase={openCase} />
            <Now t={t} />
            <Contact t={t} />
            <footer className="footer">
              <span>© {new Date().getFullYear()} Fabian Barzola</span>
              <span>{t.moonCredit}</span>
            </footer>
          </div>
          <div id="horizon" className="horizon" aria-hidden="true" />
        </main>
      </div>
      <CaseStudy t={t} open={caseOpen} onClose={closeCase} origin={origin} />
    </>
  );
}
