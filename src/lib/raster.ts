// Dibujo directo a píxeles para las capas con miles de trazos (celular).
// Trazar miles de rectángulos o líneas como path es lo más caro de la escena; escribir
// los píxeles a mano da el mismo resultado visual en una fracción del tiempo.

export type Raster = {
  readonly w: number;
  readonly h: number;
  clear: () => void;
  /** Cuadradito de lado `s` con esquina en (x, y), en píxeles, con bordes suavizados. */
  dot: (x: number, y: number, s: number, rgb: number, alpha: number) => void;
  /** Línea fina de ancho `w`. Con `add` los cruces suman brillo; si no, queda el valor más alto. */
  line: (x0: number, y0: number, x1: number, y1: number, w: number, rgb: number, alpha: number, add: boolean) => void;
  put: (g: CanvasRenderingContext2D) => void;
};

/** Color en el orden de bytes que usa ImageData (little endian), sin alfa. */
export const pack = (r: number, g: number, b: number) => (b << 16) | (g << 8) | r;

export function createRaster(W: number, H = W): Raster {
  const img = new ImageData(W, H);
  const px = new Uint32Array(img.data.buffer);

  return {
    w: W,
    h: H,
    clear: () => { px.fill(0); },

    dot: (x, y, s, rgb, alpha) => {
      const x1 = x + s, y1 = y + s;
      const i0 = Math.max(0, Math.floor(x)), i1 = Math.min(W, Math.ceil(x1));
      const j0 = Math.max(0, Math.floor(y)), j1 = Math.min(H, Math.ceil(y1));
      for (let j = j0; j < j1; j++) {
        const cy = Math.min(j + 1, y1) - Math.max(j, y);
        for (let i = i0; i < i1; i++) {
          const a = alpha * cy * (Math.min(i + 1, x1) - Math.max(i, x));
          const k = j * W + i, prev = (px[k] >>> 24) / 255;
          px[k] = (((prev + a - prev * a) * 255 + 0.5) << 24) | rgb;
        }
      }
    },

    line: (x0, y0, x1, y1, w, rgb, alpha, add) => {
      const dx = x1 - x0, dy = y1 - y0, steep = Math.abs(dy) > Math.abs(dx);
      let a0 = steep ? y0 : x0, b0 = steep ? x0 : y0, a1 = steep ? y1 : x1, b1 = steep ? x1 : y1;
      if (a0 > a1) { let q = a0; a0 = a1; a1 = q; q = b0; b0 = b1; b1 = q; }
      const len = a1 - a0;
      if (len <= 0) return;
      const slope = (b1 - b0) / len, hw = (w * Math.sqrt(1 + slope * slope)) / 2;
      const m0 = Math.max(0, Math.floor(a0)), m1 = Math.min(steep ? H : W, Math.ceil(a1));
      for (let m = m0; m < m1; m++) {
        const end = Math.min(m + 1, a1) - Math.max(m, a0); // las puntas también van suavizadas
        const c = b0 + (m + 0.5 - a0) * slope, lo = c - hw, hi = c + hw;
        const n1 = Math.min(steep ? W : H, Math.ceil(hi));
        for (let n = Math.max(0, Math.floor(lo)); n < n1; n++) {
          const a = alpha * end * (Math.min(n + 1, hi) - Math.max(n, lo));
          const k = steep ? m * W + n : n * W + m, prev = (px[k] >>> 24) / 255;
          px[k] = (((add ? prev + a - prev * a : Math.max(prev, a)) * 255 + 0.5) << 24) | rgb;
        }
      }
    },

    put: (g) => { g.putImageData(img, 0, 0); },
  };
}
