import { useEffect, useRef, useState, type ImgHTMLAttributes } from 'react';

/** Imagen que aparece como la luna: la luz la va descubriendo de un lado al otro. */
export function Reveal({ className = '', ...img }: ImgHTMLAttributes<HTMLImageElement>) {
  const ref = useRef<HTMLImageElement>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      // Espera a que la imagen esté lista, así no se descubre un hueco
      const go = () => setSeen(true);
      if (el.complete) go(); else { el.addEventListener('load', go, { once: true }); el.addEventListener('error', go, { once: true }); }
    }, { threshold: 0.15 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return <img ref={ref} className={`reveal ${seen ? 'in' : ''} ${className}`} {...img} />;
}
