import { readFileSync } from 'node:fs';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

// Lo que muestran WhatsApp, LinkedIn y Google al compartir cada página. No corren JavaScript,
// así que cada caso necesita su propio HTML ya armado. Las imágenes están en /public/og (1200 × 630).
const SITE = `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL ?? 'fabian-dev-azure.vercel.app'}`;
const HOME = {
  path: '/', image: 'inicio', title: 'Fabian Barzola, Desarrollador Full Stack',
  desc: 'Desarrollo y mantengo la tienda y el sistema de pedidos de un vivero. React, TypeScript y Node. Disponible full-time o freelance.',
};
const CASES = [
  { path: '/proyectos/entre-hojas', image: 'entre-hojas', title: 'Entre Hojas · Fabian Barzola', desc: 'Tienda online y panel de administración para un vivero, en producción, con unos 30 pedidos por semana.' },
  { path: '/proyectos/minimars', image: 'minimars', title: 'MiniMars · Fabian Barzola', desc: 'Un Marte en 3D para recorrer o para jugar, hecho con fotos, mapas y relieve de la NASA.' },
  { path: '/proyectos/la-boludez-del-dia', image: 'la-boludez-del-dia', title: 'La Boludez del Día · Fabian Barzola', desc: 'Un juego diario para adivinar una palabra argentina en seis intentos.' },
];

const head = (p: typeof HOME) => `<title>${p.title}</title>
    <meta name="description" content="${p.desc}" />
    <link rel="canonical" href="${SITE}${p.path}" />
    <meta property="og:type" content="website" />
    <meta property="og:site_name" content="Fabian Barzola" />
    <meta property="og:locale" content="es_AR" />
    <meta property="og:title" content="${p.title}" />
    <meta property="og:description" content="${p.desc}" />
    <meta property="og:url" content="${SITE}${p.path}" />
    <meta property="og:image" content="${SITE}/og/${p.image}.jpg" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta name="twitter:card" content="summary_large_image" />`;

const sharePreview = (): Plugin => ({
  name: 'vista-previa',
  transformIndexHtml: { order: 'pre', handler: (html) => html.replace('<!-- vista-previa -->', head(HOME)) },
  generateBundle: {
    order: 'post',
    handler(_, bundle) {
      const index = bundle['index.html'];
      if (index?.type !== 'asset') return;
      for (const c of CASES) {
        this.emitFile({ type: 'asset', fileName: `${c.path.slice(1)}/index.html`, source: String(index.source).replace(head(HOME), head(c)) });
      }
    },
  },
});

/** La luna del loader viaja dentro del HTML: así está desde el primer instante. */
const loaderMoon = (): Plugin => ({
  name: 'luna-del-loader',
  transformIndexHtml: (html) => html.replace('%LUNA%', `data:image/webp;base64,${readFileSync('src/assets/luna-loader.webp', 'base64')}`),
});

export default defineConfig({
  plugins: [react(), sharePreview(), loaderMoon()],
});
