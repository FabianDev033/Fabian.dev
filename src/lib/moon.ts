// Luna de grabado: una esfera con el mapa real de la Luna (NASA / USGS), dibujada a trazos rectos
// en un shader. Los trazos quedan quietos en la pantalla y lo que gira es la superficie:
// cada línea se engrosa o se afina según la luz que le toca, como en una lámina grabada.
//
// El mismo shader dibuja las estrellas del fondo y el agujero negro escondido.

const VERT = `#version 300 es
in vec2 p; void main(){ gl_Position = vec4(p, 0., 1.); }`;

// Con FULL lleva también misiles, impactos y agujero negro. Las lunas chicas y el horizonte usan la versión corta,
// que compila mucho más rápido.
const frag = (full: boolean) => `#version 300 es
${full ? '#define FULL' : ''}
precision highp float;
uniform sampler2D uTex;
uniform vec2 uRes, uC, uGlow;
uniform vec3 uLight;
uniform vec4 uImp[4], uMis[4], uMisP[4];
uniform float uImpS[4];
uniform float uDpr, uR, uRot, uTilt, uPitch, uInk, uGlowR, uGlowA, uBH, uTime, uScroll, uLod, uAlpha;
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
#ifdef FULL
// Cuánto alumbra al punto P de la esfera una luz L suspendida cerca de la superficie (radio 1).
// Al salir de la normal, la mancha acompaña la curva y se apaga sola del otro lado.
float lamp(vec3 P, vec3 L, float reach){
  vec3 v = L - P; float d2 = dot(v, v);
  return max(0., dot(P, v)/sqrt(max(d2, 1e-6))) / (1. + d2/(reach*reach));
}
const float PI = 3.14159265;
// Puntitos en órbita: cada anillo del disco lleva los suyos y gira a su velocidad, con una cola corta detrás.
// Se miden en píxeles, así quedan redondos aunque el disco se vea de canto. Devuelve el punto y el hueco oscuro que lo recorta.
vec2 grains(vec2 h, float time, float outer){
  const float D = 2.4;                                   // anillos por unidad de radio
  float rh = length(h), a = atan(h.y, h.x);
  vec2 er = h/max(rh, 1e-3), ea = vec2(-er.y, er.x), hx = dFdx(h), hy = dFdy(h);
  float gr = length(vec2(dot(hx, er), dot(hy, er))), ga = length(vec2(dot(hx, ea), dot(hy, ea)));   // unidades por píxel
  if (rh < 2.7 || gr*uDpr > .12 || ga*uDpr > .3) return vec2(0.);
  float id = floor(rh*D), rc = (id + .5)/D, N = floor(rc*3.);
  float u = fract((a - time*1.5/pow(rc/3., 1.5))/(2.*PI) + h2(vec2(id, 7.1)))*N, cell = floor(u);
  float seed = h2(vec2(id + 1.7, cell + 3.3));
  if (seed < .35) return vec2(0.);
  vec2 q = vec2((fract(u) - .75)*2.*PI*rc/N, rh - rc - (h2(vec2(cell, id)) - .5)*.12);
  vec2 e = q/vec2(ga, gr)/uDpr;
  float rad = mix(1.1, 2.6, pow(h2(vec2(seed, id)), 2.)), l = length(e);
  float dot_ = 1. - smoothstep(rad - .5, rad + .5, l), tail = 0.;
  float hole = 1. - smoothstep(rad + 1., rad + 3.5, l);
  if (q.x < 0.) {
    float f = exp(q.x*6.);
    tail = f*(1. - smoothstep(.2, 1.1, abs(e.y)))*.65;
    hole = max(hole, .4*f*(1. - smoothstep(1.2, 3., abs(e.y))));
  }
  return vec2(max(dot_, tail), hole)*smoothstep(2.7, 3., rh)*(1. - smoothstep(outer*.75, outer, rh));
}
#endif
void main(){
  vec2 px = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y);   // origen arriba a la izquierda
  vec3 col = BG;

  // Estrellas quietas detrás de todo. Se corren apenas más lento que la página.
  {
    vec2 q = (px/uDpr + vec2(0., uScroll*.85))/92.; vec2 id = floor(q);
    float n = h2(id + 3.7);
    if (n > .5) {
      vec2 c = .12 + .76*vec2(h2(id + 11.3), h2(id + 27.1));
      float big = step(.94, n) * step(720., uRes.x/uDpr), rad = mix(.55, 1.05, big);
      float d = length((fract(q) - c)*92.);
      col = mix(col, INK, (1. - smoothstep(rad - .4, rad + .5, d)) * mix(.12 + .24*h2(id + 5.9), .6, big));
    }
  }

  float bh = uBH;
  float R = uR * mix(1., .52, smoothstep(0., .8, bh));
  vec2 d = px - uC; float r = length(d)/R;

  // Luna
  if (r < 1.01 && uR > 0.) {
    vec2 n = d/R; float z = sqrt(max(0., 1. - dot(n, n)));
    vec3 N = vec3(n.x, -n.y, z);
    float ct = cos(uTilt), st = sin(uTilt);
    vec3 S = vec3(N.x*cos(.16) - N.y*sin(.16), N.x*sin(.16) + N.y*cos(.16), N.z);
    S = vec3(S.x, S.y*ct - S.z*st, S.y*st + S.z*ct);
    float lon = atan(S.x, S.z) + uRot, rho = length(S.xz);
    vec3 B = vec3(rho*sin(lon), S.y, rho*cos(lon));      // el mismo punto, pegado al suelo lunar
    float lat = asin(clamp(S.y, -1., 1.));
    vec2 uv = vec2(lon/6.2831853 + .5, .5 - lat/3.1415927);
    // derivadas analíticas: evita la costura donde el mapa se une consigo mismo
    float fine = textureLod(uTex, uv, uLod).r, wide = textureLod(uTex, uv, uLod + 4.6).r;
    float lam = dot(N, normalize(uLight));
    float sh = pow(clamp((lam + .04)/.75, 0., 1.), .8);
    float alb = clamp((wide - .1)/.42, 0., 1.), det = (fine - wide)*1.75;
    float tone = clamp(sh*(.15 + .62*alb) + det*clamp(sh*1.6, 0., 1.), 0., 1.) * uInk * (1. - smoothstep(.2, .7, bh));
    float ink = engrave(px, tone, uPitch);
    // borde iluminado
    float edge = (1. - r)*R;
    ink = max(ink, (1. - smoothstep(0., 2.2*sh*uDpr, edge)) * step(.02, sh) * uInk * (1. - bh));
    float inside = clamp(edge, 0., 1.);
    vec3 m = mix(BG, INK, ink);
    // El lado oscuro, revelado en violeta
    vec2 g2 = (uGlow - uC)/R; float gr = length(g2);
    vec2 g1 = g2*min(1., .985/max(gr, 1e-4));
    vec3 G = vec3(g1.x, -g1.y, sqrt(max(0., 1. - dot(g1, g1))));
    float ga = 2.*asin(clamp(length(N - G)*.5, 0., 1.));   // distancia medida sobre la esfera
    float gl = uGlowA * (1. - bh) * uInk * pow(clamp(1. - ga*R/uGlowR, 0., 1.), 1.35) * (1. - smoothstep(1., 1.7, gr));
    if (gl > .004) {
      float zl = pow(clamp(z, 0., 1.), .5);
      float t2 = clamp(zl*(.15 + .6*alb) + det, 0., 1.) * (1. - smoothstep(.0, .5, sh));
      m = mix(m, VIO, engrave(px, t2, uPitch) * gl * (1. - ink));
    }
#ifdef FULL
    // Impactos y misiles alumbran la superficie en 3D. El impacto queda clavado al suelo y gira con la luna.
    if (bh < .3) for (int i = 0; i < 4; i++) {
      float age = uImp[i].w;
      if (age >= 0.) {
        vec3 I = uImp[i].xyz; float sz = uImpS[i];
        float fade = exp(-age*2.4)*smoothstep(0., .05, age);
        float f = lamp(B, I*(1. + sz*(.3 + .5*min(age*2., 1.))), sz*.62)*fade;
        float t3 = clamp((.35 + .9*alb + det*2.)*f*1.9, 0., 1.);
        m = mix(m, mix(VIO, INK, smoothstep(.2, .6, f)), engrave(px, t3, uPitch)*(1. - ink));
        // La onda corre por el suelo: vista de costado se aplasta contra el borde
        float th = 2.*asin(clamp(length(B - I)*.5, 0., 1.)), front = sz*1.25*(1. - exp(-age*2.8));
        float w = th - front, crest = w > 0. ? 1. - smoothstep(0., .008, w) : exp(w*38.);
        float t4 = clamp(crest*(.35 + det*1.5 + .4*alb)*fade*1.5, 0., 1.);
        m = mix(m, INK, engrave(px, t4, uPitch)*(1. - ink)*.9);
        m = mix(m, vec3(1.), (1. - smoothstep(.003, .011, th))*exp(-age*9.));
      }
      if (uMisP[i].w > 0.) {
        float f = lamp(N, uMisP[i].xyz, .16)*uMisP[i].w;
        float t5 = clamp((.35 + .9*alb + det*2.)*f*1.5, 0., 1.);
        m = mix(m, mix(VIO, INK, smoothstep(.25, .75, f)), engrave(px, t5, uPitch)*(1. - ink));
      }
    }
#endif
    col = mix(col, m, inside * uAlpha);
  }

#ifdef FULL
  // Misiles: un trazo que se afina hacia la cola
  for (int i = 0; i < 4; i++) {
    vec2 hd = uMis[i].xy, ab = hd - uMis[i].zw; float L2 = dot(ab, ab);
    if (L2 < 1.) continue;
    float h = clamp(dot(px - uMis[i].zw, ab)/L2, 0., 1.);
    float dd = length(px - uMis[i].zw - ab*h);
    float w = uDpr*mix(.1, 1., h);
    col = mix(col, INK, clamp(w - dd + .5, 0., 1.)*h*h);
    col = mix(col, vec3(1.), 1. - smoothstep(1.2*uDpr, 2.2*uDpr, length(px - hd)));
  }

  // Agujero negro, tan grande como la luna y visto de cerca: el disco se sale de la pantalla.
  // Cada rayo se dobla de verdad por la gravedad (geodésicas de Schwarzschild), por eso la parte
  // de atrás del disco se ve arqueada por arriba y por abajo. Va grabado con los mismos trazos que la luna.
  if (bh > .3) {
    float k = smoothstep(.4, 1., bh), S = uR*.2;               // px por radio de Schwarzschild
    vec2 b = vec2(d.x, -d.y)/S;
    float lb = length(b), outer = mix(3., 10., k), t1 = 0., t2 = 0., r1 = 0., r2 = 0.; vec2 p1 = vec2(0.), p2 = vec2(0.); bool fell = false;
    if (lb < 12.5) {
      const float roll = -.46, inc = .13;
      vec3 n = vec3(-sin(roll)*cos(inc), cos(roll)*cos(inc), -sin(inc));
      vec3 ux = normalize(cross(n, vec3(0., 0., 1.))), uy = cross(n, ux);
      vec3 V = normalize(vec3(b*.045, 1.)), P = vec3(b, 0.) - V*11.5;   // cámara cercana: lo de adelante se agranda
      vec3 cr = cross(P, V); float hh = dot(cr, cr), prev = dot(P, n);
      for (int i = 0; i < 80; i++) {
        float rr = length(P);
        if (rr < 1.02) { fell = true; break; }
        if (rr > 10.5 && dot(P, V) > 0.) break;
        float dt = clamp(rr*.13, .045, 1.1);
        V += -1.5*hh*P/pow(rr, 5.)*dt;
        vec3 Q = P + V*dt; float cur = dot(Q, n);
        if (cur*prev < 0.) {
          vec3 H = mix(P, Q, prev/(prev - cur)); float rh = length(H);
          if (rh > 2.5 && rh < outer) {
            vec3 vel = normalize(cross(n, H));
            float beam = pow(1. + .55*dot(vel, vec3(0., 0., -1.))/sqrt(rh*.5), 3.);
            // Todo gira, más rápido cuanto más cerca del borde (Kepler)
            float a0 = atan(dot(H, uy), dot(H, ux)), w = 1.5/pow(rh/3., 1.5), an = a0 - uTime*w;
            vec2 c = vec2(cos(an), sin(an));
            float v1 = vn(vec2(rh*3.1 + 1.1*c.x, 1.7*c.y) + 20.), v2 = vn(vec2(rh*11. + 2.*c.y, 2.6*c.x) + 47.);
            float puff = vn(c*rh*.95 + 63.);                       // nubes que se van enroscando
            float st = (.22 + 1.25*v1*v1 + .55*(v2 - .35))*(.5 + 1.*puff);
            // Un grumo más caliente da la vuelta entera
            float da = abs(mod(a0 - uTime*.95 - 2.2 + PI, 2.*PI) - PI);
            st += .6*exp(-da*da*7. - (rh - 3.9)*(rh - 3.9)*5.);
            float t = smoothstep(2.5, 2.9, rh)*pow(1. - smoothstep(outer*.35, outer, rh), 1.3)*st*beam*1.25*k;
            if (r1 == 0.) { r1 = rh; t1 = t; p1 = vec2(dot(H, ux), dot(H, uy)); } else if (r2 == 0.) { r2 = rh; t2 = t; p2 = vec2(dot(H, ux), dot(H, uy)); } else t2 = max(t2, t);
          }
        }
        prev = cur; P = Q;
      }
    }
    // Los trazos se afinan donde están el menú y el nombre: a la izquierda, o abajo en el celular
    float side = uRes.x/uDpr > 720. ? smoothstep(.27, .52, px.x/uRes.x) : 1. - .85*smoothstep(.46, .57, px.y/uRes.y); t1 *= side; t2 *= side;
    vec2 g1 = grains(p1, uTime, outer)*side*k, g2 = grains(p2, uTime, outer)*side*k;
    if (fell) col = mix(col, vec3(0.), k);
    vec3 c1 = mix(INK, VIO, smoothstep(3.3, 6., r1)), c2 = mix(INK, VIO, smoothstep(3.3, 6., r2));
    col = mix(col, c2, engrave(px, clamp(t2, 0., 1.), uPitch)*k);
    col = mix(mix(col, BG, g2.y*.85), vec3(1.), g2.x);
    col = mix(col, BG, clamp(t1*3., 0., .92)*k);               // lo de adelante tapa lo de atrás
    col = mix(col, c1, engrave(px, clamp(t1, 0., 1.), uPitch)*k);
    col = mix(mix(col, BG, g1.y*.85), vec3(1.), g1.x);
    // El anillo de luz que da vueltas pegado al borde
    float ring = abs(lb - 2.62)*S/uDpr;
    if (t1 < .06) col = mix(col, INK, (1. - smoothstep(.5, 1.7, ring))*(.5 + .35*b.x/lb + .3*pow(.5 + .5*cos(atan(b.y, b.x) + uTime*2.1), 6.))*k);
    // La onda que deja el colapso
    float sw = (bh - .35)/.6;
    if (sw > 0. && sw < 1.) col = mix(col, INK, (1. - smoothstep(.4, 1.8, abs(length(d) - uR*(.52 + 1.5*sw))/uDpr))*(1. - sw)*.7);
  }
#endif
  o = vec4(col, 1.);
}`;

export type Vec3 = [number, number, number];

/** Pasa una dirección vista desde la cámara (y hacia arriba, z hacia el que mira) al punto del suelo lunar que hay ahí. */
export function toGround([x, y, z]: Vec3, rot: number, tilt: number): Vec3 {
  const c = Math.cos(0.16), s = Math.sin(0.16), ct = Math.cos(tilt), st = Math.sin(tilt);
  const X = x * c - y * s, y1 = x * s + y * c, Y = y1 * ct - z * st, Z = y1 * st + z * ct;
  const lon = Math.atan2(X, Z) + rot, rho = Math.hypot(X, Z);
  return [rho * Math.sin(lon), Y, rho * Math.cos(lon)];
}

export type MoonFrame = {
  cx: number; cy: number; r: number;            // en px de CSS; r = 0 no dibuja la luna
  rot: number; tilt: number; light: [number, number, number];
  pitch: number; ink: number; alpha?: number;
  glow?: { x: number; y: number; r: number; a: number };
  bh?: number;
  impacts?: { at: Vec3; age: number; size: number }[];             // punto del suelo (ver toGround) y alcance en radianes
  missiles?: { x: number; y: number; tx: number; ty: number; pos: Vec3; light: number }[];   // punta y cola en px; posición en radios
  time?: number; scroll?: number;
};

export type MoonRenderer = {
  ready: () => boolean;
  resize: (w: number, h: number, dpr: number) => void;
  draw: (f: MoonFrame) => void;
  destroy: () => void;
};

/**
 * Una luna que gira sola en su propio canvas. Se arma recién al acercarse y solo dibuja mientras está a la vista.
 * `frame` recibe el tamaño y los segundos que lleva girando; con "reducir movimiento" queda en 0.
 */
export function engraveLive(cv: HTMLCanvasElement, texUrl: string, dpr: number, frame: (w: number, h: number, t: number) => MoonFrame, near = '600px'): () => void {
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const root = document.documentElement.classList, inCase = !!cv.closest('.cs');
  let moon: MoonRenderer | null = null, raf = 0, last = 0, t = 0, seen = false, drawnW = 0;
  const tick = (now: number) => {
    raf = still ? 0 : requestAnimationFrame(tick);
    if (now - last < 33 || (!inCase && root.contains('case-lock'))) return;   // ~30 por segundo alcanza para algo tan lento
    t += still || !last ? 0 : Math.min(100, now - last) / 1000; last = now;
    const w = cv.clientWidth, h = cv.clientHeight;
    if (!w || !h) return;
    moon?.resize(w, h, dpr); moon?.draw(frame(w, h, t)); drawnW = w;
  };
  const kick = () => { if (!raf && moon?.ready()) { last = 0; raf = requestAnimationFrame(tick); } };
  const build = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) return;
    build.disconnect();
    moon = createMoon(cv, texUrl, kick, false);
  }, { rootMargin: near });
  const view = new IntersectionObserver(([e]) => {
    seen = e.isIntersecting;
    if (seen) kick(); else { cancelAnimationFrame(raf); raf = 0; }
  });
  const onResize = () => { if (seen && still && cv.clientWidth !== drawnW) kick(); };
  build.observe(cv); view.observe(cv);
  window.addEventListener('resize', onResize);
  return () => {
    build.disconnect(); view.disconnect(); cancelAnimationFrame(raf); moon?.destroy();
    window.removeEventListener('resize', onResize);
  };
}

/** Devuelve null si el navegador no tiene WebGL2 (ahí queda la imagen fija de respaldo). */
export function createMoon(cv: HTMLCanvasElement, texUrl: string, onReady?: () => void, full = true): MoonRenderer | null {
  const gl = cv.getContext('webgl2', { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'low-power' });
  if (!gl) return null;

  const U = ['uTex', 'uRes', 'uC', 'uGlow', 'uLight', 'uDpr', 'uR', 'uRot', 'uTilt', 'uPitch', 'uInk', 'uGlowR', 'uGlowA', 'uBH', 'uTime', 'uScroll', 'uLod', 'uAlpha', 'uImp', 'uImpS', 'uMis', 'uMisP'] as const;
  let loc = {} as Record<(typeof U)[number], WebGLUniformLocation | null>;
  let tex: WebGLTexture | null = null, img: HTMLImageElement | null = null, texW = 0, ok = false, alive = true;

  const setup = (): boolean => {
    const prog = gl.createProgram()!;
    for (const [type, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, frag(full)]] as const) {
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
  // El mapa va en AVIF (pesa la mitad); si el navegador no lo lee, usa el mismo en WebP
  im.onerror = () => { im.onerror = null; im.src = texUrl.replace('.avif', '.webp'); };
  im.src = texUrl;

  // Si el sistema descarta el contexto (pasa en celulares), se rearma solo
  const lost = (e: Event) => { e.preventDefault(); ok = false; };
  const back = () => { if (setup()) upload(); };
  cv.addEventListener('webglcontextlost', lost);
  cv.addEventListener('webglcontextrestored', back);

  let dpr = 1;
  const buf = new Float32Array(16), buf2 = new Float32Array(16), buf3 = new Float32Array(16), size = new Float32Array(4);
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
      gl.uniform1f(loc.uScroll, f.scroll ?? 0);
      for (let i = 0; i < 4; i++) {
        const a = f.impacts?.[i], b = f.missiles?.[i];
        buf.set(a ? [...a.at, a.age] : [0, 0, 0, -1], i * 4); size[i] = a?.size ?? 1;
        buf3.set(b ? [...b.pos, b.light] : [0, 0, 0, 0], i * 4);
        buf2.set(b ? [b.x * dpr, b.y * dpr, b.tx * dpr, b.ty * dpr] : [0, 0, 0, 0], i * 4);
      }
      gl.uniform4fv(loc.uImp, buf); gl.uniform4fv(loc.uMis, buf2); gl.uniform4fv(loc.uMisP, buf3); gl.uniform1fv(loc.uImpS, size);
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
