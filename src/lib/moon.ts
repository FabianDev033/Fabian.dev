// Luna de grabado: una esfera con el mapa real de la Luna (NASA / USGS), dibujada a trazos rectos
// en un shader. Los trazos quedan quietos en la pantalla y lo que gira es la superficie:
// cada línea se engrosa o se afina según la luz que le toca, como en una lámina grabada.
//
// El mismo shader dibuja las curvas de nivel del fondo y el agujero negro escondido.

const VERT = `#version 300 es
in vec2 p; void main(){ gl_Position = vec4(p, 0., 1.); }`;

const FRAG = `#version 300 es
precision highp float;
uniform sampler2D uTex;
uniform vec2 uRes, uC, uGlow;
uniform vec3 uLight;
uniform float uDpr, uR, uRot, uTilt, uPitch, uInk, uGlowR, uGlowA, uBH, uTime, uScroll, uTopo, uTopoY, uLod, uAlpha;
out vec4 o;
const vec3 BG = vec3(.0235, .0235, .0275), INK = vec3(.929, .922, .902), VIO = vec3(.655, .545, .98);

float hatch(vec2 p, float ang, float pitch, float t){
  float c = cos(ang), s = sin(ang);
  float d = abs(fract((p.x*c + p.y*s)/pitch) - .5) * pitch;
  float hw = clamp(t, 0., 1.) * pitch * .5;
  return clamp(hw - d + .5, 0., 1.) * step(.32, hw);
}
float engrave(vec2 p, float t, float pitch){
  float k = hatch(p, .7854, pitch, min(t*1.15, .86));
  k = max(k, hatch(p, -.349, pitch*1.12, clamp((t-.42)*1.3, 0., .7)));
  return max(k, hatch(p, 1.5708, pitch*.9, clamp((t-.72)*1.6, 0., .8)));
}
float h2(vec2 p){ p = fract(p*vec2(123.34, 456.21)); p += dot(p, p+45.32); return fract(p.x*p.y); }
float vn(vec2 p){
  vec2 i = floor(p), f = fract(p); f = f*f*f*(f*(f*6.-15.)+10.);
  return mix(mix(h2(i), h2(i+vec2(1,0)), f.x), mix(h2(i+vec2(0,1)), h2(i+vec2(1,1)), f.x), f.y);
}
void main(){
  vec2 px = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y);   // origen arriba a la izquierda
  vec3 col = BG;

  // Curvas de nivel, detrás de las secciones
  if (uTopo > 0.) {
    vec2 q = px/uDpr; float page = q.y + uScroll;
    float a = uTopo * smoothstep(uTopoY, uTopoY + 420., page);
    if (a > .001) {
      vec2 w = vec2(q.x, q.y + uScroll*.55)/390.;
      float f = vn(w + uTime*.012) + .45*vn(w*2.1 - uTime*.009 + 7.3);
      float l = f*13., g = max(fwidth(l), 1e-4);
      float line = 1. - smoothstep(.35, 1.25, abs(fract(l) - .5)/g);
      float major = step(.5, abs(mod(floor(l), 4.) - 1.5) - 1.);
      col = mix(col, INK, line * a * mix(.12, .2, major));
    }
  }

  float bh = uBH;
  float R = uR * mix(1., .2, bh);
  vec2 d = px - uC; float r = length(d)/R;

  // Luna
  if (r < 1.01 && uR > 0.) {
    vec2 n = d/R; float z = sqrt(max(0., 1. - dot(n, n)));
    vec3 N = vec3(n.x, -n.y, z);
    float ct = cos(uTilt), st = sin(uTilt);
    vec3 S = vec3(N.x*cos(.16) - N.y*sin(.16), N.x*sin(.16) + N.y*cos(.16), N.z);
    S = vec3(S.x, S.y*ct - S.z*st, S.y*st + S.z*ct);
    float lon = atan(S.x, S.z) + uRot, lat = asin(clamp(S.y, -1., 1.));
    vec2 uv = vec2(lon/6.2831853 + .5, .5 - lat/3.1415927);
    // derivadas analíticas: evita la costura donde el mapa se une consigo mismo
    float fine = textureLod(uTex, uv, uLod).r, wide = textureLod(uTex, uv, uLod + 4.6).r;
    float lam = dot(N, normalize(uLight));
    float sh = pow(clamp((lam + .04)/.75, 0., 1.), .8);
    float alb = clamp((wide - .1)/.42, 0., 1.), det = (fine - wide)*1.75;
    float tone = clamp(sh*(.15 + .62*alb) + det*clamp(sh*1.6, 0., 1.), 0., 1.) * uInk * (1. - bh);
    float ink = engrave(px, tone, uPitch);
    // borde iluminado
    float edge = (1. - r)*R;
    ink = max(ink, (1. - smoothstep(0., 2.2*sh*uDpr, edge)) * step(.02, sh) * uInk * (1. - bh));
    float inside = clamp(edge, 0., 1.);
    vec3 m = mix(BG, INK, ink);
    // El lado oscuro, revelado en violeta
    float gl = uGlowA * (1. - bh) * uInk * pow(clamp(1. - length(px - uGlow)/uGlowR, 0., 1.), 1.35);
    if (gl > .004) {
      float zl = pow(clamp(z, 0., 1.), .5);
      float t2 = clamp(zl*(.15 + .6*alb) + det, 0., 1.) * (1. - smoothstep(.0, .5, sh));
      m = mix(m, VIO, engrave(px, t2, uPitch) * gl * (1. - ink));
    }
    col = mix(col, m, inside * uAlpha);
  }

  // Agujero negro: disco de acreción a trazos, anillo de fotones y centro vacío
  if (bh > .001) {
    float a = -.3; vec2 e = vec2(d.x*cos(a) - d.y*sin(a), d.x*sin(a) + d.y*cos(a))/R;
    vec2 k = vec2(e.x, e.y/.24); float rr = length(k), an = atan(k.y, k.x);
    float streak = .55 + .75*vn(vec2(rr*7., 3.*sin(an - uTime*2.4/sqrt(max(rr, .4))) + 9.));
    float disc = smoothstep(1.25, 1.6, rr)*(1. - smoothstep(1.9, 3.5, rr))*streak*(1. + .45*sin(an + 2.6));
    float front = step(0., e.y);
    float rl = length(e), lens = smoothstep(1.02, 1.12, rl)*(1. - smoothstep(1.15, 1.75, rl))*(1. - front*.75)*streak;
    float hole = 1. - smoothstep(.98, 1.02, rl);
    float t = max(disc*mix(1. - hole, 1., front), lens);
    float ink = engrave(px, clamp(t, 0., 1.), uPitch*.8) * bh;
    col = mix(col, BG, hole*bh*(1. - front*step(.02, disc)));
    col = mix(col, mix(INK, VIO, smoothstep(1.7, 3., rr)*.9), ink);
    float ring = 1. - smoothstep(0., 1.6*uDpr, abs(rl - 1.05)*R);
    col = mix(col, INK, ring*bh*(1. - front*step(.3, disc)));
  }
  o = vec4(col, 1.);
}`;

export type MoonFrame = {
  cx: number; cy: number; r: number;            // en px de CSS; r = 0 no dibuja la luna
  rot: number; tilt: number; light: [number, number, number];
  pitch: number; ink: number; alpha?: number;
  glow?: { x: number; y: number; r: number; a: number };
  bh?: number; time?: number; scroll?: number; topo?: number; topoY?: number;
};

export type MoonRenderer = {
  ready: () => boolean;
  resize: (w: number, h: number, dpr: number) => void;
  draw: (f: MoonFrame) => void;
  destroy: () => void;
};

/** Devuelve null si el navegador no tiene WebGL2 (ahí queda la imagen fija de respaldo). */
export function createMoon(cv: HTMLCanvasElement, texUrl: string, onReady?: () => void): MoonRenderer | null {
  const gl = cv.getContext('webgl2', { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'low-power' });
  if (!gl) return null;

  const U = ['uTex', 'uRes', 'uC', 'uGlow', 'uLight', 'uDpr', 'uR', 'uRot', 'uTilt', 'uPitch', 'uInk', 'uGlowR', 'uGlowA', 'uBH', 'uTime', 'uScroll', 'uTopo', 'uTopoY', 'uLod', 'uAlpha'] as const;
  let loc = {} as Record<(typeof U)[number], WebGLUniformLocation | null>;
  let tex: WebGLTexture | null = null, img: HTMLImageElement | null = null, texW = 0, ok = false, alive = true;

  const setup = (): boolean => {
    const prog = gl.createProgram()!;
    for (const [type, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]] as const) {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(prog, s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) { console.error(gl.getShaderInfoLog(s)); return false; }
    }
    gl.linkProgram(prog); gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const p = gl.getAttribLocation(prog, 'p');
    gl.enableVertexAttribArray(p); gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0);
    loc = Object.fromEntries(U.map((u) => [u, gl.getUniformLocation(prog, u)])) as typeof loc;
    return true;
  };
  const upload = () => {
    if (!img || !alive) return;
    tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, gl.RED, gl.UNSIGNED_BYTE, img);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    texW = img.naturalWidth; ok = true; onReady?.();
  };
  if (!setup()) return null;

  const im = new Image();
  im.decoding = 'async';
  im.onload = () => { img = im; upload(); };
  im.src = texUrl;

  // Si el sistema descarta el contexto (pasa en celulares), se rearma solo
  const lost = (e: Event) => { e.preventDefault(); ok = false; };
  const back = () => { if (setup()) upload(); };
  cv.addEventListener('webglcontextlost', lost);
  cv.addEventListener('webglcontextrestored', back);

  let dpr = 1;
  return {
    ready: () => ok,
    resize(w, h, d) {
      dpr = d;
      const W = Math.round(w * d), H = Math.round(h * d);
      if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; gl.viewport(0, 0, W, H); }
    },
    draw(f) {
      if (gl.isContextLost()) return;
      gl.uniform2f(loc.uRes, cv.width, cv.height);
      gl.uniform1f(loc.uDpr, dpr);
      gl.uniform2f(loc.uC, f.cx * dpr, f.cy * dpr);
      gl.uniform1f(loc.uR, ok ? f.r * dpr : 0);
      gl.uniform1f(loc.uRot, f.rot); gl.uniform1f(loc.uTilt, f.tilt);
      gl.uniform3f(loc.uLight, ...f.light);
      gl.uniform1f(loc.uPitch, f.pitch * dpr); gl.uniform1f(loc.uInk, f.ink); gl.uniform1f(loc.uAlpha, f.alpha ?? 1);
      gl.uniform2f(loc.uGlow, (f.glow?.x ?? 0) * dpr, (f.glow?.y ?? 0) * dpr);
      gl.uniform1f(loc.uGlowR, (f.glow?.r ?? 1) * dpr); gl.uniform1f(loc.uGlowA, f.glow?.a ?? 0);
      gl.uniform1f(loc.uBH, f.bh ?? 0); gl.uniform1f(loc.uTime, f.time ?? 0);
      gl.uniform1f(loc.uScroll, f.scroll ?? 0); gl.uniform1f(loc.uTopo, f.topo ?? 0); gl.uniform1f(loc.uTopoY, f.topoY ?? 0);
      // Nivel de detalle: que un texel mida más o menos un tercio del ancho entre trazos
      gl.uniform1f(loc.uLod, Math.max(0, Math.log2((texW / (Math.PI * 2 * Math.max(1, f.r * dpr))) * f.pitch * dpr * 0.3)));
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    destroy() {
      alive = false;
      cv.removeEventListener('webglcontextlost', lost);
      cv.removeEventListener('webglcontextrestored', back);
      gl.deleteTexture(tex);
    },
  };
}
