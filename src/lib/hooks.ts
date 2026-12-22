import { useEffect, useState, type RefObject } from 'react';
import { GITHUB_USER, type Lang } from '../content';

export function useLang(): [Lang, (l: Lang) => void] {
  const [lang, setLang] = useState<Lang>(() => {
    try {
      const saved = localStorage.getItem('lang');
      if (saved === 'es' || saved === 'en') return saved;
    } catch { /* sin storage */ }
    // Primera visita: español, salvo que el navegador no lo tenga entre sus idiomas
    return navigator.languages.some((l) => l.toLowerCase().startsWith('es')) ? 'es' : 'en';
  });
  useEffect(() => {
    document.documentElement.lang = lang;
    try { localStorage.setItem('lang', lang); } catch { /* sin storage */ }
  }, [lang]);
  return [lang, setLang];
}

/** Pasa a true cuando el elemento está por entrar en pantalla, y ahí queda. */
export function useNear(ref: RefObject<Element | null>, margin = '800px') {
  const [near, setNear] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      setNear(true);
    }, { rootMargin: margin });
    io.observe(el);
    return () => io.disconnect();
  }, [ref, margin]);
  return near;
}

/** Re-renderiza cada `ms` (para el reloj y el "hace X min"). */
export function useNow(ms = 15000) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), ms);
    return () => window.clearInterval(id);
  }, [ms]);
  return now;
}

export type Commit = { repo: string; msg: string; at: string | null; url: string };

async function fromApi(): Promise<Commit> {
  const r = await fetch('/api/last-commit');
  if (!r.ok || !(r.headers.get('content-type') || '').includes('application/json')) throw new Error('api');
  return r.json();
}

// Fallback directo a GitHub (para `npm run dev`, donde no corre la función de Vercel)
async function fromGitHub(): Promise<Commit> {
  const r = await fetch(`https://api.github.com/users/${GITHUB_USER}/repos?sort=pushed&per_page=5`);
  if (!r.ok) throw new Error('github');
  const repos = (await r.json()) as { name: string; full_name: string }[];
  // Se salta repos vacíos (la API responde 409) y sigue con el siguiente más reciente
  for (const repo of repos) {
    const c = await fetch(`https://api.github.com/repos/${repo.full_name}/commits?per_page=10`);
    if (!c.ok) continue;
    const list = (await c.json()) as { html_url: string; commit: { message: string; author: { date: string } } }[];
    const cm = list.find((x) => !x.commit.message.startsWith('Merge ')) ?? list[0];
    if (cm) return { repo: repo.name, msg: cm.commit.message.split('\n')[0], at: cm.commit.author.date, url: cm.html_url };
  }
  throw new Error('none');
}

export function useLastCommit() {
  const [state, setState] = useState<{ status: 'loading' | 'ok' | 'error'; commit?: Commit }>({ status: 'loading' });
  useEffect(() => {
    let alive = true;
    fromApi()
      .catch(fromGitHub)
      .then((commit) => alive && setState({ status: 'ok', commit }))
      .catch(() => alive && setState({ status: 'error' }));
    return () => { alive = false; };
  }, []);
  return state;
}
