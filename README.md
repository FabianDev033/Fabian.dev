# Fabian.dev

Portfolio personal. Vite + React + TypeScript, pensado para desplegar en Vercel.

## Correr en local

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # chequeo de tipos + build de producción en dist/
```

## Dónde está cada cosa

| Qué | Archivo |
| --- | --- |
| Todo el texto (ES / EN), links de proyectos, fotos | `src/content.ts` |
| Luna dotwork, glow, estela y curvas de nivel | `src/lib/scene.ts` |
| Secciones | `src/components/` |
| Estilos | `src/styles.css` |
| Último commit (función de Vercel, cacheada 10 min) | `api/last-commit.ts` |

## Pendientes de contenido

- **CV:** poner el PDF en `public/cv.pdf`.
- **Fotos de proyectos:** guardarlas en `public/projects/...` y completar `src` en `src/content.ts`. Sin `src` se muestra un recuadro con la etiqueta.
- **Links en vivo / código:** completar `projectLinks` en `src/content.ts`. Los vacíos no se muestran.
- **Formulario:** crear un form en [Formspree](https://formspree.io) y definir `VITE_FORMSPREE_ID` (ver `.env.example`). Sin eso, el botón abre el cliente de mail con el mensaje armado.

## Deploy en Vercel

Importar el repo en Vercel (detecta Vite solo). Variables de entorno opcionales: `VITE_FORMSPREE_ID` y `GITHUB_TOKEN` (token de solo lectura para subir el límite de la API de GitHub).
