import { useEffect, useRef, useState, type ImgHTMLAttributes } from 'react';

/** Imagen que se "graba" al aparecer: trazos rectos que se engrosan hasta llenarla, como la luna del hero. */
export function Engraved({ className = '', ...img }: ImgHTMLAttributes<HTMLImageElement>) {
  const ref = useRef<HTMLImageElement>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      // Espera a que la imagen esté lista, así no se graba un hueco
      const go = () => setSeen(true);
      if (el.complete) go(); else { el.addEventListener('load', go, { once: true }); el.addEventListener('error', go, { once: true }); }
    }, { threshold: 0.15 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return <img ref={ref} className={`engraved ${seen ? 'in' : ''} ${className}`} {...img} />;
}
