// Luna de grabado: una esfera con el mapa real de la Luna (NASA / USGS), dibujada a trazos rectos
// en un shader. Los trazos quedan quietos en la pantalla y lo que gira es la superficie:
// cada línea se engrosa o se afina según la luz que le toca, como en una lámina grabada.
//
// El mismo shader dibuja las estrellas del fondo y el agujero negro escondido.

const VERT = `#version 300 es
in vec2 p; void main(){ gl_Position = vec4(p, 0., 1.); }`;

const FRAG = `#version 300 es
precision highp float;
uniform sampler2D uTex;
uniform vec2 uRes, uC, uGlow;
uniform vec3 uLight;
uniform vec4 uImp[4], uMis[4];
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
  float R = uR * mix(1., .195, smoothstep(0., .8, bh));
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
    float tone = clamp(sh*(.15 + .62*alb) + det*clamp(sh*1.6, 0., 1.), 0., 1.) * uInk * (1. - smoothstep(.2, .7, bh));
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
    // Impactos: cada uno alumbra la superficie un instante, blanco en el centro y violeta alrededor
    for (int i = 0; i < 4; i++) {
      float age = uImp[i].z; if (age < 0. || bh > .3) continue;
      float di = length(px - uImp[i].xy)/uDpr, sz = uImp[i].w;
      float fade = exp(-age*2.6)*smoothstep(0., .05, age), f = pow(max(0., 1. - di/(sz*(.75 + .5*min(age*3., 1.)))), 1.6)*fade;
      float t3 = clamp((.35 + .9*alb + det*1.6)*f*1.7, 0., 1.);
      m = mix(m, mix(VIO, INK, smoothstep(.18, .6, f)), engrave(px, t3, uPitch)*(1. - ink));
      float wave = 1. - smoothstep(.4, 1.5, abs(di - sz*(1. - exp(-age*3.2))*1.05));
      m = mix(m, INK, wave*fade*.55);
      m = mix(m, vec3(1.), (1. - smoothstep(1.5, 5., di))*exp(-age*9.));
    }
    col = mix(col, m, inside * uAlpha);
  }

  // Misiles: un trazo que se afina hacia la cola
  for (int i = 0; i < 4; i++) {
    vec2 hd = uMis[i].xy, ab = hd - uMis[i].zw; float L2 = dot(ab, ab);
    if (L2 < 1.) continue;
    float h = clamp(dot(px - uMis[i].zw, ab)/L2, 0., 1.);
    float dd = length(px - uMis[i].zw - ab*h);
    float w = uDpr*mix(.15, 1.15, h);
    col = mix(col, INK, clamp(w - dd + .5, 0., 1.)*h*h);
    col = mix(col, vec3(1.), 1. - smoothstep(1.2*uDpr, 2.2*uDpr, length(px - hd)));
  }

  // Agujero negro. Cada rayo se dobla de verdad por la gravedad (geodésicas de Schwarzschild),
  // por eso el disco de atrás se ve arqueado por arriba y por abajo. El disco va grabado en surcos.
  if (bh > .3) {
    float k = smoothstep(.45, 1., bh), S = uR*.075;            // px por radio de Schwarzschild
    vec2 b = vec2(d.x, -d.y)/S;
    float r1 = 0., r2h = 0., t1 = 0., t2h = 0., halo = 0.; bool fell = false;
    float lb = length(b);
    if (lb < 13.) {
      const float roll = -.3, inc = .17;
      vec3 n = vec3(-sin(roll)*cos(inc), cos(roll)*cos(inc), -sin(inc));
      vec3 P = vec3(b, -14.), V = vec3(0., 0., 1.);
      vec3 cr = cross(P, V); float hh = dot(cr, cr), prev = dot(P, n);
      float outer = mix(3.2, 9.2, k);
      for (int i = 0; i < 110; i++) {
        float rr = length(P);
        if (rr < 1.02) { fell = true; break; }
        if (rr > 15. && P.z > 0.) break;
        float dt = clamp(rr*.11, .05, .9);
        V += -1.5*hh*P/pow(rr, 5.)*dt;
        vec3 Q = P + V*dt; float cur = dot(Q, n);
        if (cur*prev < 0.) {
          vec3 H = mix(P, Q, prev/(prev - cur)); float rh = length(H);
          if (rh > 2.6 && rh < outer) {
            vec3 vel = normalize(cross(n, H));
            float beam = pow(1. + .5*dot(vel, vec3(0., 0., -1.))/sqrt(rh*.5), 3.);
            vec3 ux = normalize(cross(n, vec3(0., 0., 1.))), uy = cross(n, ux);
            float an = atan(dot(H, uy), dot(H, ux)) - uTime*3.4/pow(rh/3., 1.5);
            float st = .5 + .85*vn(vec2(rh*2.6, 0.) + 2.2*vec2(cos(an), sin(an)) + 20.)*vn(vec2(rh*6.3, 3.*sin(an + rh*.6)) + 40.)*1.6;
            float t = smoothstep(2.6, 3.1, rh)*(1. - smoothstep(outer*.5, outer, rh))*st*beam*1.05*k;
            if (r1 == 0.) { r1 = rh; t1 = t; } else if (r2h == 0.) { r2h = rh; t2h = t; } else halo += t*.6;
          }
        }
        prev = cur; P = Q;
      }
    }
    // Surcos concéntricos; donde se juntan demasiado para dibujarlos queda el tono liso
    float g = 3.4, f1 = fwidth(r1*g), f2 = fwidth(r2h*g);
    float l1 = clamp((min(t1, .92)*.5 - abs(fract(r1*g) - .5))/max(f1, .02) + .5, 0., 1.);
    float l2 = clamp((min(t2h, .92)*.5 - abs(fract(r2h*g) - .5))/max(f2, .02) + .5, 0., 1.);
    float i1 = mix(l1, clamp(t1, 0., 1.), smoothstep(.25, .55, f1))*step(.03, t1);
    float i2 = mix(l2, clamp(t2h, 0., 1.), smoothstep(.25, .55, f2))*step(.03, t2h);
    if (fell) col = mix(col, vec3(0.), k);
    vec3 c1 = mix(INK, VIO, smoothstep(3.6, 7.2, r1)), c2 = mix(INK, VIO, smoothstep(3.6, 7.2, r2h));
    col = mix(col, INK, clamp(halo, 0., 1.)*k);
    col = mix(col, c2, i2*k); col = mix(col, BG, clamp(t1*1.5, 0., .85)*k); col = mix(col, c1, i1*k);
    // La onda que deja el colapso
    float sw = (bh - .35)/.6;
    if (sw > 0. && sw < 1.) col = mix(col, INK, (1. - smoothstep(.4, 1.8, abs(length(d) - uR*(.2 + 1.5*sw))/uDpr))*(1. - sw)*.7);
  }
  o = vec4(col, 1.);
}`;

export type MoonFrame = {
  cx: number; cy: number; r: number;            // en px de CSS; r = 0 no dibuja la luna
  rot: number; tilt: number; light: [number, number, number];
  pitch: number; ink: number; alpha?: number;
  glow?: { x: number; y: number; r: number; a: number };
  bh?: number;
  impacts?: { x: number; y: number; age: number; size: number }[];
  missiles?: { x: number; y: number; tx: number; ty: number }[];   // punta y cola
  time?: number; scroll?: number;
};

export type MoonRenderer = {
  ready: () => boolean;
  resize: (w: number, h: number, dpr: number) => void;
  draw: (f: MoonFrame) => void;
  destroy: () => void;
};

/** Dibuja una luna quieta en un canvas 2D y suelta la placa de video. */
export function engraveOnce(cv: HTMLCanvasElement, texUrl: string, dpr: number, frame: (w: number, h: number) => MoonFrame): () => void {
  const tmp = document.createElement('canvas'), w = cv.clientWidth, h = cv.clientHeight;
  const moon = w && h ? createMoon(tmp, texUrl, () => {
    moon!.resize(w, h, dpr); moon!.draw(frame(w, h));
    cv.width = tmp.width; cv.height = tmp.height;
    cv.getContext('2d')?.drawImage(tmp, 0, 0);
    moon!.destroy();
    tmp.getContext('webgl2')?.getExtension('WEBGL_lose_context')?.loseContext();
  }) : null;
  return () => moon?.destroy();
}

/** Devuelve null si el navegador no tiene WebGL2 (ahí queda la imagen fija de respaldo). */
export function createMoon(cv: HTMLCanvasElement, texUrl: string, onReady?: () => void): MoonRenderer | null {
  const gl = cv.getContext('webgl2', { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'low-power' });
  if (!gl) return null;

  const U = ['uTex', 'uRes', 'uC', 'uGlow', 'uLight', 'uDpr', 'uR', 'uRot', 'uTilt', 'uPitch', 'uInk', 'uGlowR', 'uGlowA', 'uBH', 'uTime', 'uScroll', 'uLod', 'uAlpha', 'uImp', 'uMis'] as const;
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
  const buf = new Float32Array(16), buf2 = new Float32Array(16);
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
        buf.set(a ? [a.x * dpr, a.y * dpr, a.age, a.size] : [0, 0, -1, 1], i * 4);
        buf2.set(b ? [b.x * dpr, b.y * dpr, b.tx * dpr, b.ty * dpr] : [0, 0, 0, 0], i * 4);
      }
      gl.uniform4fv(loc.uImp, buf); gl.uniform4fv(loc.uMis, buf2);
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
