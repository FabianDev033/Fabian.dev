# Fabian.dev

Portfolio personal. Vite + React + TypeScript, pensado para desplegar en Vercel.

## Correr en local

```bash
pnpm install
pnpm dev        # http://localhost:5173
pnpm build      # chequeo de tipos + build de producción en dist/
```

## Dónde está cada cosa

| Qué | Archivo |
| --- | --- |
| Todo el texto (ES / EN), links de proyectos, fotos | `src/content.ts` |
| Luna (shader), misiles y agujero negro | `src/lib/moon.ts` y `src/lib/scene.ts` |
| Loader y su paso a la luna del inicio | `index.html` y `src/lib/loader.ts` |
| Secciones | `src/components/` |
| Estilos | `src/styles.css` |
| Título y vista previa al compartir cada página | `vite.config.ts` |
| Último commit (función de Vercel, cacheada 10 min) | `api/last-commit.ts` |

## Pendientes de contenido

- **CV:** las fuentes son `cv/cv.html` y `cv/cv.en.html`; se imprimen como PDF en `public/cv.pdf` y `public/cv-en.pdf`.
- **Fotos de proyectos:** están en `public/projects/` (4:3, webp) y se referencian con `src` en `src/content.ts`.
- **Links en vivo / código:** en `projectLinks` de `src/content.ts`. Los vacíos no se muestran.
- **Formulario:** manda a [Formspree](https://formspree.io) (form `mnpvvzwr`, por defecto en `src/components/Contact.tsx`). `VITE_FORMSPREE_ID` lo pisa si hace falta otro form.

## Deploy en Vercel

Importar el repo en Vercel (detecta Vite solo). Variables de entorno opcionales: `VITE_FORMSPREE_ID` (solo para cambiar de form) y `GITHUB_TOKEN` (token de solo lectura para subir el límite de la API de GitHub).
