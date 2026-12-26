/* ══════════════════════════════════════════════════════════════════
   EARTH SURFACE — superfície, atmosfera e estrelas partilhadas pelos dois
   globos do Explorar ("Globo 3D" e "Terra em Tempo Real").
   Normais e Sol em espaço do MUNDO (globe.gl move a câmara, não o globo), por
   isso o terminador e o relevo não dependem do ponto de vista.
   As texturas são lidas e escritas tal como foram cozidas (sem sRGB).
   Relevo: assets/planets/earth-relief-*.jpg (ETOPO1, NOAA, domínio público) —
   R/G = inclinação leste/norte, B = terra (1) ou profundidade do mar (0–0,8).
══════════════════════════════════════════════════════════════════ */
const EarthSurface = (function () {
  'use strict';
  const TEX = {
    day:    { hi: 'assets/planets/earth-day-4k.jpg',    lo: 'assets/planets/earth-day-2k.jpg' },
    lights: { hi: 'assets/planets/earth-lights-4k.jpg', lo: 'assets/planets/earth-lights-2k.jpg' },
    relief: { hi: 'assets/planets/earth-relief-4k.jpg', lo: 'assets/planets/earth-relief-2k.jpg' },
  };
  const VERT = `
    varying vec3 vWorldNormal; varying vec3 vWorldPos; varying vec2 vUv;
    void main(){ vWorldNormal = normalize(mat3(modelMatrix) * normal); vUv = uv;
      vec4 wp = modelMatrix * vec4(position, 1.0); vWorldPos = wp.xyz;
      gl_Position = projectionMatrix * viewMatrix * wp; }`;
  const FRAG = `
    uniform sampler2D dayTexture; uniform sampler2D prevDayTexture;
    uniform sampler2D nightTexture; uniform sampler2D reliefTexture; uniform sampler2D baseTexture;
    uniform vec3 sunDirection; uniform vec3 axis; uniform float dayNight;
    uniform float dayGamma; uniform float prevGamma; uniform float texMix;
    uniform float clouds;                     /* 1 = a imagem do dia tem nuvens reais */
    varying vec3 vWorldNormal; varying vec3 vWorldPos; varying vec2 vUv;
    float h21(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
    float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f);
      return mix(mix(h21(i), h21(i+vec2(1,0)), f.x), mix(h21(i+vec2(0,1)), h21(i+vec2(1,1)), f.x), f.y); }
    void main(){
      vec3 n = normalize(vWorldNormal);
      vec3 L = normalize(sunDirection);
      vec3 toCam = cameraPosition - vWorldPos;
      vec3 V = normalize(toCam);
      float i = dot(n, L);
      vec3 dayNew = pow(texture2D(dayTexture, vUv).rgb, vec3(dayGamma));
      vec3 dayOld = pow(texture2D(prevDayTexture, vUv).rgb, vec3(prevGamma));
      vec3 day = mix(dayOld, dayNew, texMix);            /* trocas de imagem em transição, nunca de repente */
      /* faixas que o satélite ainda não fotografou vêm a preto: mostra a superfície */
      if (clouds > 0.5) day = mix(texture2D(baseTexture, vUv).rgb, day, smoothstep(0.015, 0.06, max(day.r, max(day.g, day.b))));

      vec3 rel = texture2D(reliefTexture, vUv).rgb;
      float land = smoothstep(0.84, 0.94, rel.b);
      float cover = clouds * smoothstep(0.34, 0.72, min(day.r, min(day.g, day.b)));   /* onde a nuvem tapa o chão */
      float bare = 1.0 - cover;

      /* mar: menos azul-elétrico; plataformas claras, fossas escuras */
      float depth = clamp(rel.b / 0.8, 0.0, 1.0);
      vec3 sea = mix(vec3(dot(day, vec3(0.25, 0.5, 0.25))), day, 0.80) * mix(0.92, 1.42, depth * depth);
      sea += vec3(0.0, 0.055, 0.06) * smoothstep(0.80, 0.97, depth);
      day = mix(day, sea, (1.0 - land) * (1.0 - clouds));

      /* relevo: a normal inclina-se com o terreno; de perto conta mais */
      vec3 E = normalize(cross(axis, n) + vec3(1e-5, 0.0, 0.0));
      vec3 N = cross(n, E);
      vec2 s = (rel.rg - 0.5) * 2.0;
      vec3 nb = normalize(n + (E * s.x + N * s.y) * 0.85 * bare);
      vec3 K = normalize(n + (N - E) * 0.75);             /* luz de atlas, de noroeste: lê-se o relevo mesmo ao meio-dia */
      float atlas = dot(nb, K) - dot(n, K);
      float sun = (dot(nb, L) - i) * smoothstep(-0.10, 0.12, i) * dayNight;
      float hill = 1.0 + atlas * 0.75 + sun * 1.15;

      /* reflexo do Sol no mar, partido por ondas */
      float dist = length(toCam);
      float w = mix(0.055, 0.02, smoothstep(40.0, 260.0, dist));
      vec2 q = vUv * vec2(1400.0, 700.0);
      vec3 nw = normalize(n + (E * (vn(q) - 0.5) + N * (vn(q + 31.7) - 0.5)) * w);
      vec3 H = normalize(L + V);
      float nh = max(dot(nw, H), 0.0);
      float fr = 0.35 + 0.65 * pow(1.0 - max(dot(n, V), 0.0), 3.0);
      float glint = (pow(nh, 260.0) * 0.55 + pow(nh, 46.0) * 0.16 + pow(nh, 12.0) * 0.045) * fr;
      vec3 glintC = mix(vec3(1.0, 0.55, 0.26), vec3(1.0, 0.95, 0.85), smoothstep(0.0, 0.42, i));

      float shade = mix(0.74, 1.10, smoothstep(-0.05, 0.80, i));
      float twilight = 1.0 - smoothstep(0.0, 0.24, abs(i - 0.02));
      vec3 dayLit = day * hill * mix(1.04, shade, dayNight) * mix(vec3(1.0), vec3(1.12, 0.93, 0.78), twilight * 0.75 * dayNight)
                  + glintC * glint * (1.0 - land) * bare * smoothstep(-0.02, 0.10, i) * dayNight;

      /* noite: Terra ao luar, luzes das cidades com halo */
      float lights = texture2D(nightTexture, vUv).r;
      float halo = texture2D(nightTexture, vUv, 3.0).r;
      vec3 night = day * hill * vec3(0.17, 0.22, 0.36)
                 + (vec3(1.0, 0.78, 0.48) * pow(lights, 0.85) * 1.6 + vec3(1.0, 0.52, 0.20) * halo * 0.45) * mix(1.0, 0.35, cover)
                 + vec3(0.006, 0.011, 0.026);

      float blend = mix(1.0, smoothstep(-0.14, 0.20, i), dayNight);
      vec3 col = mix(night, dayLit, blend);

      /* ar por cima da superfície: mais espesso junto ao limbo */
      float fres = pow(1.0 - max(dot(n, V), 0.0), 2.8);
      vec3 air = mix(vec3(0.95, 0.48, 0.24), vec3(0.36, 0.62, 1.0), smoothstep(-0.04, 0.26, mix(1.0, i, dayNight)));
      col = mix(col, air, fres * 0.55 * mix(1.0, mix(0.06, 1.0, blend), dayNight));
      gl_FragColor = vec4(col, 1.0);
    }`;

  /* casca da atmosfera: azul do lado do dia, laranja no terminador, quase nada de noite */
  const AIR_FRAG = `
    uniform vec3 sunDirection; uniform float dayNight; uniform float R; uniform float top;
    varying vec3 vWorldPos;
    void main(){
      vec3 D = normalize(vWorldPos - cameraPosition);
      float t = -dot(cameraPosition, D);
      vec3 P = cameraPosition + D * t; float b = length(P);          /* ponto do raio mais próximo do centro */
      float h = clamp((b - R) / (top - R), 0.0, 1.0);
      float a = exp(-h * 5.2) * (1.0 - h) * smoothstep(R * 0.985, R, b);
      float i = dot(P / b, normalize(sunDirection));
      float lit = mix(1.0, smoothstep(-0.22, 0.28, i), dayNight);
      vec3 c = mix(vec3(1.0, 0.46, 0.20), vec3(0.34, 0.60, 1.0), smoothstep(-0.10, 0.24, mix(1.0, i, dayNight)));
      gl_FragColor = vec4(c, a * (0.03 + lit * 0.95));   /* tela transparente: alfa = brilho, senão fica um anel preto */
    }`;

  const _none = () => {};
  function texture(T, url, aniso) {
    return new Promise(res => new T.TextureLoader().load(url, t => { t.anisotropy = aniso || 8; res(t); }, undefined, () => res(null)));
  }
  /* material + uniforms; as texturas entram com load() */
  function material(T, o) {
    const px = c => { const t = new T.DataTexture(new Uint8Array(c), 1, 1); t.needsUpdate = true; return t; };
    const blank = px([6, 12, 26, 255]);
    const u = {
      dayTexture: { value: blank }, prevDayTexture: { value: blank }, nightTexture: { value: px([0, 0, 0, 255]) }, baseTexture: { value: blank }, reliefTexture: { value: px([128, 128, 255, 255]) },
      prevGamma: { value: 1 }, dayGamma: { value: 1 }, texMix: { value: 1 }, clouds: { value: 0 },
      sunDirection: { value: new T.Vector3(1, 0, 0) }, axis: { value: new T.Vector3(0, 1, 0) }, dayNight: { value: o && o.dayNight != null ? o.dayNight : 1 },
    };
    return new T.ShaderMaterial({ uniforms: u, vertexShader: VERT, fragmentShader: FRAG });
  }
  /* dia, luzes e relevo (4k → 2k se falhar); devolve as texturas, sem as aplicar ao dia */
  async function load(T, hi, aniso) {
    const get = async k => (await texture(T, hi ? TEX[k].hi : TEX[k].lo, aniso)) || (hi ? texture(T, TEX[k].lo, aniso) : null);
    const [day, lights, relief] = await Promise.all([get('day'), get('lights'), get('relief')]);
    return { day, lights, relief };
  }
  function atmosphere(T, uniforms, R) {
    const top = R * 1.09;
    const m = new T.Mesh(new T.SphereGeometry(top, 72, 48), new T.ShaderMaterial({
      uniforms: { sunDirection: uniforms.sunDirection, dayNight: uniforms.dayNight, R: { value: R }, top: { value: top } },
      vertexShader: VERT, fragmentShader: AIR_FRAG, side: T.BackSide, transparent: true, depthWrite: false, blending: T.AdditiveBlending }));
    m.raycast = _none; return m;
  }
  /* estrelas em pontos redondos, longe do globo; q < .6 = telemóvel */
  function stars(T, q, glow) {
    const grp = new T.Group(), few = q < .6;
    for (const [N, size, alpha] of [[few ? 900 : 2200, 1.4, .5], [few ? 260 : 560, 2.2, .8], [few ? 50 : 120, 3.4, 1]]) {
      const pos = new Float32Array(N * 3), col = new Float32Array(N * 3);
      for (let i = 0; i < N; i++) {
        const z = Math.random() * 2 - 1, a = Math.random() * 6.2832, k = Math.sqrt(1 - z * z), r = 3200 + Math.random() * 2400;
        pos.set([Math.cos(a) * k * r, z * r, Math.sin(a) * k * r], i * 3);
        const t = Math.random(), b = .45 + Math.random() * .55, c = t < .2 ? [.75, .85, 1] : t > .85 ? [1, .88, .7] : [.92, .95, 1];
        col.set(c.map(v => v * b), i * 3);
      }
      const g = new T.BufferGeometry();
      g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('color', new T.BufferAttribute(col, 3));
      const p = new T.Points(g, new T.PointsMaterial({ size, sizeAttenuation: false, vertexColors: true, map: glow, transparent: true, opacity: alpha, depthWrite: false }));
      p.raycast = _none; grp.add(p);
    }
    return grp;
  }
  function glow(T) {
    const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, '#fff'); g.addColorStop(.3, 'rgba(255,255,255,.5)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64);
    return new T.CanvasTexture(c);
  }
  return { TEX, material, load, atmosphere, stars, glow };
})();
