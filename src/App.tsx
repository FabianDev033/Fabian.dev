import { useEffect, useRef, useState } from 'react';
import { content, type Copy } from './content';
import { startScene } from './lib/scene';
import { closeLoader } from './lib/loader';
import { warmMiniMoon } from './lib/miniMoon';
import { useLang, useNow } from './lib/hooks';
import { Header } from './components/Header';
import { Profile } from './components/Profile';
import { Projects } from './components/Projects';
import { Now } from './components/Now';
import { Contact } from './components/Contact';
import { CaseStudy } from './components/CaseStudy';

const CASES = ['entre-hojas', ...content.es.work.others.flatMap((p) => p.mini?.slug ?? [])];
/** Qué caso pide la dirección, si es que pide uno que existe. */
const caseInPath = () => CASES.find((slug) => location.pathname.replace(/\/$/, '') === `/proyectos/${slug}`) ?? null;

function Background() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    if (!ref.current) return;
    let ready = () => {};
    const moonReady = new Promise<void>((r) => { ready = r; });
    const stopScene = startScene(ref.current, ready), stopLoader = closeLoader(moonReady);
    return () => { stopLoader(); stopScene(); };
  }, []);
  return <canvas ref={ref} className="scene" aria-hidden="true" />;
}

/** Al acercarse a los proyectos deja lista la luna chica, para que abrir un caso sea instantáneo. */
function useWarmMoon() {
  useEffect(() => {
    const work = document.getElementById('work');
    if (!work) return;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      warmMiniMoon();
    }, { rootMargin: '300px' });
    io.observe(work);
    return () => io.disconnect();
  }, []);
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
          <a className="hero-cv" href={t.contact.cvHref} download={t.contact.cvFile}>{t.contact.cv}</a>
        </div>
      </div>
    </section>
  );
}

export default function App() {
  const [lang, setLang] = useLang();
  useWarmMoon();
  const t = content[lang];

  // Página del proyecto: ruta propia (/proyectos/…) que se abre encima del sitio
  const [caseSlug, setCaseSlug] = useState(caseInPath);
  const fromList = useRef(false);
  useEffect(() => {
    const onPop = () => setCaseSlug(caseInPath());
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);
  // El título de la pestaña dice qué se está viendo. El que se comparte sale de vite.config.ts.
  const caseName = caseSlug && (t.work.others.find((p) => p.mini?.slug === caseSlug)?.name ?? t.work.main.name);
  useEffect(() => { document.title = caseName ? `${caseName} · Fabian Barzola` : t.title; }, [caseName, t.title]);
  const openCase = (slug: string) => {
    fromList.current = true;
    history.pushState({ case: true }, '', `/proyectos/${slug}`);
    setCaseSlug(slug);
  };
  const closeCase = () => {
    if ((history.state as { case?: boolean } | null)?.case) history.back();
    else { history.replaceState(null, '', '/#work'); setCaseSlug(null); }
  };
  const origin = (slug: string) => (fromList.current ? document.querySelector<HTMLElement>(`#work [data-case="${slug}"]`) : null);

  return (
    <>
      <Background />
      <span id="moon-hint" className="moon-hint" aria-hidden="true">{t.hero.hint}</span>
      <div className="page" inert={!!caseSlug}>
        <a className="skip" href="#about">{lang === 'es' ? 'Saltar al contenido' : 'Skip to content'}</a>
        <Header t={t} onToggleLang={() => setLang(lang === 'es' ? 'en' : 'es')} />
        <main>
          <Hero t={t} />
          <div className="wrap">
            <Profile t={t} />
            <Projects t={t} onOpenCase={openCase} />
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
      <CaseStudy t={t} slug={caseSlug} onClose={closeCase} origin={origin} />
    </>
  );
}
