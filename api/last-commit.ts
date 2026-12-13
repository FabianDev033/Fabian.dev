// Vercel Function: devuelve el último commit público de GitHub, cacheado en el CDN de Vercel.
// Así el sitio no gasta el límite de 60 req/h de la API de GitHub por cada visitante.
// Opcional: definir GITHUB_TOKEN (solo lectura de repos públicos) en las variables de entorno de Vercel.

const USER = 'FabianDev033';

export async function GET(): Promise<Response> {
  const headers: Record<string, string> = {
    Accept: 'application/vnd.github+json',
    'User-Agent': 'portfolio-last-commit',
  };
  if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;

  try {
    const r = await fetch(`https://api.github.com/users/${USER}/repos?sort=pushed&per_page=5`, { headers });
    if (!r.ok) throw new Error(`repos ${r.status}`);
    const repos = (await r.json()) as { name: string; full_name: string }[];

    // Se salta repos vacíos (la API responde 409) y sigue con el siguiente más reciente
    let found: { repo: { name: string }; cm: { html_url: string; commit: { message: string; author: { date: string } } } } | null = null;
    for (const repo of repos) {
      const c = await fetch(`https://api.github.com/repos/${repo.full_name}/commits?per_page=10`, { headers });
      if (!c.ok) continue;
      const list = await c.json();
      const cm = list.find((x: { commit: { message: string } }) => !x.commit.message.startsWith('Merge ')) ?? list[0];
      if (cm) { found = { repo, cm }; break; }
    }
    if (!found) throw new Error('no commits');
    const { repo, cm } = found;

    return Response.json(
      { repo: repo.name, msg: cm.commit.message.split('\n')[0], at: cm.commit.author.date, url: cm.html_url },
      // 10 min fresco en el CDN, y hasta 1 h sirviendo la versión vieja mientras se revalida
      { headers: { 'Cache-Control': 'public, s-maxage=600, stale-while-revalidate=3600' } },
    );
  } catch (e) {
    return Response.json({ error: String(e) }, { status: 502, headers: { 'Cache-Control': 'public, s-maxage=60' } });
  }
}
