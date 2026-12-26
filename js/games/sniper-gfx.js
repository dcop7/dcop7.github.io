/* ══════════════════════════════════════════════════════════════════
   Operação Soneca — motor gráfico (dez/2026)
   • luz por hora do dia, com o sol atrás ou ao lado da Coruja;
   • céu com nuvens iluminadas, sol, lua e estrelas (tudo no shader);
   • sombras em dois níveis: uma caixa fixa que cobre o mundo todo (as
     casas nunca ficam sem sombra) e uma fina que segue a mira;
   • árvores com folhas a sério (cartões recortados com normais de copa),
     relva e flores instanciadas que ondulam ao vento;
   • animais esculpidos (tools/soneca) animados na placa gráfica;
   • espingarda na primeira pessoa;
   • peças de cenário: estradas, muros, redes, portões, guaritas, quintais.
══════════════════════════════════════════════════════════════════ */
const SniperGfx = (function () {
  'use strict';
  const TAU = Math.PI * 2, clamp = (v, a, b) => (v < a ? a : v > b ? b : v), lerp = (a, b, t) => a + (b - a) * t;
  const K = () => SniperKit, W = () => SkyAceWorld;
  const rng = s => K().rng(s);

  /* ════════════════════════ luz ════════════════════════ */
  const LIGHT = {
    morning: { sunDir: [-.66, .42, .5], sunI: 3.1, sun: '#ffe3bd', top: '#3f7fcf', hor: '#e6dcd0', bot: '#a9b7c2', hemiSky: '#cfe0f6', hemiGnd: '#8b7c68', hemi: 1.45, exp: 1.02, cov: .46, cl: '#fff4e6', cs: '#a7b3c6' },
    noon: { sunDir: [.46, .8, .4], sunI: 3.2, sun: '#fff5e4', top: '#2467c8', hor: '#cfe1f0', bot: '#9db3c6', hemiSky: '#d3e4fa', hemiGnd: '#857e68', hemi: 1.45, exp: .95, cov: .42, cl: '#ffffff', cs: '#aebccd' },
    afternoon: { sunDir: [-.55, .48, .56], sunI: 3.1, sun: '#ffe0b4', top: '#3272c4', hor: '#efdcc0', bot: '#b3a690', hemiSky: '#dcdcd6', hemiGnd: '#8a6c50', hemi: 1.4, exp: .98, cov: .44, cl: '#fff2de', cs: '#b9ac9c' },
    sunset: { sunDir: [-.84, .27, .3], sunI: 3.3, sun: '#ffcb98', top: '#4560a6', hor: '#f3c6a4', bot: '#8f7c84', hemiSky: '#d8cbe0', hemiGnd: '#7c6a66', hemi: 1.75, exp: 1.12, cov: .5, cl: '#ffcfa4', cs: '#8d6a86' },
    overcast: { sunDir: [-.3, .74, .5], sunI: 1.5, sun: '#eef2f6', top: '#8291a2', hor: '#c6ced5', bot: '#9aa4ac', hemiSky: '#d7e0e8', hemiGnd: '#70716c', hemi: 2, exp: 1.04, cov: .86, cl: '#dfe5ea', cs: '#8e99a6' },
    night: { sunDir: [-.42, .56, .62], sunI: 1.35, sun: '#a9c2ff', top: '#0a1230', hor: '#23406e', bot: '#121f38', hemiSky: '#6f8fd2', hemiGnd: '#2a3448', hemi: 1.5, exp: 1.3, cov: .34, cl: '#5a6e98', cs: '#1c2744', stars: 1, moon: 1 },
  };
  function lighting(tod, over) { const s = Object.assign({}, W().SKIES[tod], LIGHT[tod] || {}, over || {}); s.fog = s.hor; return s; }

  /* ════════════════════════ céu ════════════════════════ */
  const SKY_VS = 'varying vec3 vD; void main() { vD = position; vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.); gl_Position = p.xyww; }';
  const SKY_FS = `
    precision highp float; varying vec3 vD; uniform vec3 uTop, uHor, uBot, uSun, uSunDir, uCl, uCs; uniform float uTime, uCov, uNight;
    float h2(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
    float n2(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * f * (f * (f * 6. - 15.) + 10.); return mix(mix(h2(i), h2(i + vec2(1, 0)), f.x), mix(h2(i + vec2(0, 1)), h2(i + vec2(1, 1)), f.x), f.y); }
    float fbm(vec2 p) { float s = 0., a = .5; mat2 m = mat2(1.6, 1.2, -1.2, 1.6); for (int i = 0; i < 6; i++) { s += a * n2(p); p = m * p; a *= .5; } return s; }
    float dens(vec2 p) { float b = fbm(p), w = fbm(p * .33 + 4.7); return smoothstep(1. - uCov * 1.12, 1.3 - uCov * .8, b * .72 + w * .62); }
    void main() {
      vec3 d = normalize(vD), s = normalize(uSunDir); float h = d.y, sd = max(0., dot(d, s));
      vec3 c = mix(uHor, uTop, 1. - exp(-max(0., h) * 3.4)); c = mix(c, uBot, smoothstep(0., -.18, h));
      c += uSun * (pow(sd, 6.) * .12 + pow(sd, 60.) * .22) * (1. - uNight * .75) * smoothstep(-.1, .1, h);
      if (uNight > .5) {
        vec3 q = d * 190., id = floor(q); float r = h2(id.xy + id.z * 17.3), g = length(fract(q) - .5); float st = step(.985, r) * smoothstep(.34, .0, g); c += vec3(.8, .88, 1.) * st * (.4 + .6 * h2(id.yz + 3.1)) * (.75 + .25 * sin(uTime * 2.4 + r * 900.)) * smoothstep(.02, .25, h);
        vec3 u = normalize(cross(s, vec3(0., 1., 0.))), v = cross(u, s); vec2 m = vec2(dot(d, u), dot(d, v)) / .034; float mr = length(m); if (dot(d, s) > 0.) { float disc = smoothstep(1.04, .96, mr); float cr = n2(m * 2.6 + 3.) * .6 + n2(m * 6.) * .4; c = mix(c, vec3(.92, .94, 1.) * (.72 + .45 * cr), disc); c += vec3(.35, .45, .7) * exp(-mr * .55) * .5; }
      } else { float disc = smoothstep(.99955, .99975, sd); c = mix(c, uSun * 3.2 + .6, disc); }
      if (h > .012) {
        vec2 p = d.xz / (h + .11) * 1.15 + vec2(uTime * .0035, uTime * .0012); float a = dens(p);
        if (a > .003) { vec2 l = normalize(s.xz + 1e-4) * .085; float o = dens(p + l) * .6 + dens(p + l * 2.6) * .4; vec3 cc = mix(uCl, uCs, clamp(o * .95 + a * .25 - .12, 0., 1.)); cc += uSun * pow(sd, 9.) * (1. - a) * .55 * (1. - uNight * .6); c = mix(c, mix(uHor, cc, smoothstep(.0, .2, h)), a * smoothstep(.012, .13, h) * .96); }
      }
      gl_FragColor = vec4(c, 1.);
      #include <colorspace_fragment>
    }`;
  function skyMesh(s) {
    const C = v => ({ value: new THREE.Color(v) });
    const m = new THREE.Mesh(new THREE.SphereGeometry(1000, 32, 20), new THREE.ShaderMaterial({ uniforms: { uTop: C(s.top), uHor: C(s.hor), uBot: C(s.bot), uSun: C(s.sun), uCl: C(s.cl), uCs: C(s.cs), uSunDir: { value: new THREE.Vector3(...s.sunDir).normalize() }, uTime: { value: 0 }, uCov: { value: s.cov }, uNight: { value: s.stars ? 1 : 0 } }, vertexShader: SKY_VS, fragmentShader: SKY_FS, side: THREE.BackSide, depthWrite: false, fog: false, toneMapped: false }));
    m.renderOrder = -10; m.frustumCulled = false; return m;
  }

  /* ════════════════════════ sombras em dois níveis ════════════════════════
     luz 0 = sol com a caixa fina (segue a mira); luz 1 = só mapa de sombras, caixa fixa.
     O remendo do bloco de luzes só atua quando há exatamente 2 mapas direcionais. */
  function patchShadows() {
    const C = THREE.ShaderChunk; if (C._soneca) return; C._soneca = 1;
    const o = C.lights_fragment_begin, a = o.indexOf('#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )'), b = o.indexOf('#if ( NUM_RECT_AREA_LIGHTS > 0 )');
    if (a < 0 || b < 0) return;
    C.lights_fragment_begin = o.slice(0, a) + `
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct ) && defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS == 2
	{
		getDirectionalLightInfo( directionalLights[ 0 ], directLight );
		if ( receiveShadow ) {
			vec3 cA = vDirectionalShadowCoord[ 0 ].xyz / vDirectionalShadowCoord[ 0 ].w;
			vec2 eA = abs( cA.xy - .5 ) * 2.; float kA = smoothstep( .84, .98, max( eA.x, eA.y ) );
			float sA = kA < 1. ? getShadow( directionalShadowMap[ 0 ], directionalLightShadows[ 0 ].shadowMapSize, directionalLightShadows[ 0 ].shadowBias, directionalLightShadows[ 0 ].shadowRadius, vDirectionalShadowCoord[ 0 ] ) : 1.;
			float sB = kA > 0. ? getShadow( directionalShadowMap[ 1 ], directionalLightShadows[ 1 ].shadowMapSize, directionalLightShadows[ 1 ].shadowBias, directionalLightShadows[ 1 ].shadowRadius, vDirectionalShadowCoord[ 1 ] ) : 1.;
			directLight.color *= mix( sA, sB, kA );
		}
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
#else
` + o.slice(a, b) + '#endif\n' + o.slice(b);
  }
  /* c = centro da zona de jogo, half = meia largura da caixa fixa */
  function shadows(scene, sky, coarse, c, half) {
    patchShadows();
    const sun = new THREE.DirectionalLight(sky.sun, sky.sunI), far = new THREE.DirectionalLight(sky.sun, 0), dir = new THREE.Vector3(...sky.sunDir).normalize();
    for (const [l, s] of [[sun, coarse ? 1536 : 3072], [far, coarse ? 2048 : 4096]]) { l.castShadow = true; l.shadow.mapSize.set(s, s); scene.add(l, l.target); }
    far.target.position.set(c[0], 0, c[1]); far.position.copy(far.target.position).addScaledVector(dir, 900);
    const sc = far.shadow.camera; sc.left = sc.bottom = -half; sc.right = sc.top = half; sc.near = 50; sc.far = 2200; sc.updateProjectionMatrix();
    const tx = half * 2 / far.shadow.mapSize.x; far.shadow.normalBias = tx * 1.1; far.shadow.bias = -.0004; far.shadow.radius = 1; far.shadow.autoUpdate = false; far.shadow.needsUpdate = true;
    return { sun, far, dir };
  }

  /* ════════════════════════ texturas ════════════════════════ */
  /* mapa de normais a partir do desenho (claro = alto) */
  function nrm(tex, k, size) {
    const S = size || 512, c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(tex.image, 0, 0, S, S);
    const I = x.getImageData(0, 0, S, S), d = I.data, H = new Float32Array(S * S); for (let i = 0; i < S * S; i++) H[i] = (d[i * 4] * .3 + d[i * 4 + 1] * .59 + d[i * 4 + 2] * .11) / 255;
    const m = S - 1; for (let y = 0; y < S; y++) for (let q = 0; q < S; q++) { const i = y * S + q, dx = (H[y * S + ((q + 1) & m)] - H[y * S + ((q - 1) & m)]) * k, dy = (H[((y + 1) & m) * S + q] - H[((y - 1) & m) * S + q]) * k, l = 1 / Math.sqrt(dx * dx + dy * dy + 1); d[i * 4] = (-dx * l * .5 + .5) * 255; d[i * 4 + 1] = (dy * l * .5 + .5) * 255; d[i * 4 + 2] = (l * .5 + .5) * 255; d[i * 4 + 3] = 255; }
    x.putImageData(I, 0, 0); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t;
  }
  let _tx = null;
  function cardTex() {
    if (_tx) return _tx; const R = rng(5);
    const mk = (S, draw) => { const a = document.createElement('canvas'), b = document.createElement('canvas'); a.width = a.height = b.width = b.height = S; const c = a.getContext('2d'), m = b.getContext('2d'); c.fillStyle = '#9a9a92'; c.fillRect(0, 0, S, S); m.fillStyle = '#000'; m.fillRect(0, 0, S, S); draw(c, m, S); const t = new THREE.CanvasTexture(a), u = new THREE.CanvasTexture(b); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = u.anisotropy = 4; return { map: t, alphaMap: u }; };
    const leaf = (c, m, x, y, l, w, a, v) => { for (const g of [m, c]) { g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(w, l * .45, 0, l); g.quadraticCurveTo(-w, l * .45, 0, 0); if (g === m) g.fillStyle = '#fff'; else { const q = c.createLinearGradient(-w, 0, w, 0); q.addColorStop(0, `rgb(${v},${v},${v * .86})`); q.addColorStop(.5, `rgb(${v * .84},${v * .86},${v * .72})`); q.addColorStop(1, `rgb(${v * .94},${v * .96},${v * .8})`); g.fillStyle = q; } g.fill(); g.restore(); } };
    const twig = (c, m, x0, y0, x1, y1, w) => { for (const g of [m, c]) { g.strokeStyle = g === m ? '#fff' : '#6a5a48'; g.lineWidth = w; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); } };
    _tx = {
      leaf: mk(512, (c, m, S) => { const h = S / 2; for (let i = 0; i < 9; i++) { const a = R() * TAU; twig(c, m, h, h, h + Math.cos(a) * h * .8, h + Math.sin(a) * h * .8, 3); } for (let i = 0; i < 420; i++) { const a = R() * TAU, r = Math.pow(R(), .62) * h * .84, v = 120 + R() * 135 * (.6 + .4 * (1 - i / 420)) + i * .08; leaf(c, m, h + Math.cos(a) * r, h + Math.sin(a) * r, 26 + R() * 22, 9 + R() * 6, a - Math.PI / 2 + (R() - .5) * 2.2, Math.min(255, v)); } }),
      bough: mk(512, (c, m, S) => { const h = S / 2; twig(c, m, h, 0, h, S * .94, 7); for (let i = 0; i < 26; i++) for (const s of [-1, 1]) { const y = 14 + i * 17.5, l = (h * .93) * (1 - Math.pow(i / 26, 1.7) * .9) * (.8 + R() * .25), a = .62 + R() * .2, x1 = h + s * Math.cos(a - .1) * l, y1 = y + Math.sin(a) * l * .85; twig(c, m, h, y, x1, y1, 3); const n = Math.floor(l / 5); for (let k = 0; k < n; k++) { const t = (k + .5) / n, px = lerp(h, x1, t), py = lerp(y, y1, t), v = 120 + R() * 110 + t * 25; for (const q of [-1, 1]) leaf(c, m, px, py, 17 + R() * 8, 2.6, -s * (Math.PI / 2 - a) + q * (.75 + R() * .3), v); } } }),
      frond: mk(512, (c, m, S) => { const h = S / 2; twig(c, m, h, 0, h, S, 9); for (let i = 0; i < 44; i++) for (const s of [-1, 1]) { const y = 6 + i * 11.2, l = h * .96 * Math.sin(Math.min(1, .28 + i / 26) * Math.PI / 2) * (1 - Math.pow(i / 46, 4) * .7); leaf(c, m, h, y, l, 9, -s * (1.12 - i * .008), 150 + R() * 100); } }),
      wire: (() => { const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); x.strokeStyle = '#d4dade'; x.lineWidth = 6; for (let i = -4; i <= 8; i++) { x.beginPath(); x.moveTo(i * 64, 0); x.lineTo(i * 64 + 256, 256); x.moveTo(i * 64 + 256, 0); x.lineTo(i * 64, 256); x.stroke(); } const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; t.colorSpace = THREE.SRGBColorSpace; return t; })(),
    };
    return _tx;
  }

  /* ════════════════════════ árvores ════════════════════════ */
  function cardSet() {
    const P = [], N = [], U = [], C = [], I = [];
    /* cartão: centro, eixos (metade), normal de copa, luz */
    const add = (c, ax, ay, n, l, uv) => { const b = P.length / 3; for (const [s, t] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { P.push(c[0] + ax[0] * s + ay[0] * t, c[1] + ax[1] * s + ay[1] * t, c[2] + ax[2] * s + ay[2] * t); N.push(n[0], n[1], n[2]); U.push((s + 1) / 2, uv ? (1 - t) / 2 : (t + 1) / 2); C.push(l, l, l); } I.push(b, b + 1, b + 2, b, b + 2, b + 3); };
    const geo = () => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); return g; };
    return { add, geo, P, N, U, C, I };
  }
  const nz = v => { const l = Math.hypot(...v) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }, cr = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  /* tronco/ramo: tubo afilado ao longo de pontos */
  function limb(L, pts, r0, r1, seg) {
    const v = pts.map(p => new THREE.Vector3(...p)), cu = new THREE.CatmullRomCurve3(v), n = Math.max(2, pts.length * 2), g = new THREE.TubeGeometry(cu, n, 1, seg, false), p = g.attributes.position, c = new THREE.Vector3();
    for (let i = 0; i <= n; i++) { cu.getPointAt(i / n, c); const r = lerp(r0, r1, i / n) * (i ? 1 : 1.25); for (let j = 0; j <= seg; j++) { const k = i * (seg + 1) + j, q = 1 + Math.sin(j * 2.4 + i * .7) * .07; p.setXYZ(k, c.x + (p.getX(k) - c.x) * r * q, c.y + (p.getY(k) - c.y) * r * q, c.z + (p.getZ(k) - c.z) * r * q); } }
    g.computeVertexNormals(); L.push([g, '#ffffff', null]);
  }
  const _tg = {};
  function treeGeo(k, lod) {
    const key = k + lod; if (_tg[key]) return _tg[key];
    const R = rng(k.length * 131 + 9), S = cardSet(), L = []; let tex = 'leaf';
    /* tufos de folhas espalhados pela casca de um elipsoide */
    const puff = (c, r, n, sz, y0, y1, cc) => { for (let i = 0; i < n; i++) { const v = nz([R() - .5, R() - .42, R() - .5]), q = .55 + R() * .5, p = [c[0] + v[0] * r[0] * q, c[1] + v[1] * r[1] * q, c[2] + v[2] * r[2] * q], o = nz([p[0] - cc[0], (p[1] - cc[1]) * .9 + .6, p[2] - cc[2]]), t = nz([R() - .5, R() - .5, R() - .5]), a = nz(cr(v[1] > .95 ? [1, 0, 0] : t, nz([v[0] + t[0] * .9, v[1] + t[1] * .9, v[2] + t[2] * .9]))), b = nz(cr(a, nz([v[0] + t[0] * .9, v[1] + t[1] * .9, v[2] + t[2] * .9]))), s = sz * (.8 + R() * .45), h = clamp((p[1] - y0) / (y1 - y0), 0, 1); S.add(p, a.map(x => x * s), b.map(x => x * s), o, (.46 + .62 * Math.pow(h, .8)) * (.6 + .42 * q) * (.92 + R() * .16)); } };
    if (k === 'pine' || k === 'snowpine') {
      tex = 'bough'; const T = lod ? 11 : 18;
      for (let i = 0; i < T; i++) { const f = i / (T - 1), y = lerp(2.6, 15.6, Math.pow(f, .92)), r = lerp(4.1, .7, Math.pow(f, .85)) * (.92 + R() * .16), n = lod ? 6 : Math.round(lerp(10, 6, f));
        for (let j = 0; j < n; j++) { const a = j / n * TAU + i * 2.1 + R() * .3, dr = lerp(.42, -.25, f) + R() * .12, d = [Math.cos(a) * Math.cos(dr), -Math.sin(dr), Math.sin(a) * Math.cos(dr)], sd = [-Math.sin(a), 0, Math.cos(a)], c = [d[0] * r * .5, y + d[1] * r * .5, d[2] * r * .5], w = r * (lod ? .66 : .5), o = nz([d[0], .75, d[2]]), li = (.55 + .5 * f) * (.9 + R() * .2);
          for (const roll of lod ? [.35] : [.5, -.5]) { const ax = [sd[0] * Math.cos(roll) * w, Math.sin(roll) * w, sd[2] * Math.cos(roll) * w]; S.add(c, ax, [d[0] * r * .55, d[1] * r * .55, d[2] * r * .55], o, li, 0); } } }
      for (let j = 0; j < 3; j++) { const a = j * 1.05; S.add([0, 16.4, 0], [Math.cos(a) * .55, 0, Math.sin(a) * .55], [0, 1.2, 0], [0, 1, 0], 1.1); }
      limb(L, [[0, -.3, 0], [.05, 5, .05], [0, 10, 0], [0, 16, 0]], .36, .05, lod ? 5 : 8);
      if (k === 'snowpine') { const g0 = new THREE.Color('#355f3a'), w = new THREE.Color('#eef4fb'), q = new THREE.Color(); for (let i = 0; i < S.C.length / 3; i++) { const u = clamp(Math.sin(Math.floor(i / 4) * 12.9) * .5 + .72, 0, 1), l = S.C[i * 3], out = S.U[i * 2 + 1]; q.copy(g0).multiplyScalar(l * 1.25).lerp(w, clamp(u * (.35 + out * .55), 0, .92)); S.C[i * 3] = q.r; S.C[i * 3 + 1] = q.g; S.C[i * 3 + 2] = q.b; } }
    } else if (k === 'cypress') {
      const n = lod ? 60 : 210; for (let i = 0; i < n; i++) { const f = (i + .5) / n, y = 1 + f * 12.4, r = Math.max(.12, Math.sin(Math.pow(f, .7) * Math.PI) * 1.55 * (1 - f * .3)), a = i * 2.39996, d = [Math.cos(a), 0, Math.sin(a)], s = (lod ? 1.5 : .95) * (.8 + R() * .4), t = R() * .8 - .4, sd = nz([-d[2] + d[0] * t, 0, d[0] + d[2] * t]); S.add([d[0] * r * .78, y, d[2] * r * .78], sd.map(x => x * s * .6), [d[0] * .22 * s, s * 1.15, d[2] * .22 * s], nz([d[0], .35, d[2]]), (.5 + .55 * f) * (.85 + R() * .25)); }
      limb(L, [[0, -.3, 0], [0, 2, 0], [0, 4, 0]], .28, .16, 6);
    } else if (k === 'palm') {
      tex = 'frond'; const pts = [[0, -.3, 0], [.12, 3, 0], [.5, 6.5, 0], [1.15, 9.8, 0]]; limb(L, pts, .34, .2, lod ? 6 : 10);
      const nf = lod ? 10 : 19, x0 = 1.15, y0 = 9.8;
      for (let i = 0; i < nf; i++) { const a = i * 2.39996, up = lerp(1.15, -.35, i / nf), ns = lod ? 4 : 7, len = 4.6 * (.88 + R() * .24), sd = [-Math.sin(a), 0, Math.cos(a)]; let p = [x0, y0, 0], e = up, pr = null; const b0 = S.P.length / 3;
        for (let s = 0; s <= ns; s++) { const w = 1.05 * Math.sin(Math.min(1, .25 + s / ns * 1.1) * Math.PI * .72 + .3), nn = nz([-Math.sin(e) * Math.cos(a) * .6 + Math.cos(a) * .2, Math.cos(e), -Math.sin(e) * Math.sin(a) * .6 + Math.sin(a) * .2]); for (const [q, u] of [[-1, 0], [0, .5], [1, 1]]) { S.P.push(p[0] + sd[0] * w * q, p[1] - Math.abs(q) * w * .42, p[2] + sd[2] * w * q); S.N.push(...nn); S.U.push(u, 1 - s / ns); const l = (.6 + .5 * clamp(e + .5, 0, 1)) * (q ? 1 : .85); S.C.push(l, l, l); } if (s) { const b = b0 + (s - 1) * 3; S.I.push(b, b + 1, b + 4, b, b + 4, b + 3, b + 1, b + 2, b + 5, b + 1, b + 5, b + 4); } const st = len / ns; p = [p[0] + Math.cos(a) * Math.cos(e) * st, p[1] + Math.sin(e) * st, p[2] + Math.sin(a) * Math.cos(e) * st]; e -= (1.5 + R() * .3) / ns; pr = p; } }
      if (!lod) for (let i = 0; i < 6; i++) L.push([new THREE.SphereGeometry(.16, 7, 5), '#8a5a2a', W().M4(x0 + Math.cos(i) * .28, y0 - .3, Math.sin(i) * .28)]);
    } else if (k === 'bush') {
      puff([0, 1.7, 0], [2.3, 1.7, 2.3], lod ? 26 : 60, lod ? 1.2 : .85, 0, 3.6, [0, .8, 0]);
    } else {
      const cc = [0, 7.6, 0], n = lod ? 1 : 1, B0 = [[0, 9.2, 0, 2.6]]; for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + R() * .6; B0.push([Math.cos(a) * 2.3, 6.5 + R() * 2.6, Math.sin(a) * 2.3, 1.9 + R() * .7]); }
      B0.forEach(([x, y, z, r]) => puff([x, y, z], [r, r * .85, r], lod ? 9 : 40, lod ? 1.75 : 1.02, 4.6, 11.6, cc));
      limb(L, [[0, -.4, 0], [.12, 2.4, .06], [-.08, 5, 0], [.05, 8.6, 0]], .5, .12, lod ? 6 : 10);
      if (!lod) B0.slice(1).forEach(([x, y, z], i) => limb(L, [[0, 2.7 + i * .35, 0], [x * .35, 3.9 + i * .3, z * .35], [x * .9, y - .2, z * .9]], .2, .05, 6)); else for (let i = 1; i < 4; i++) limb(L, [[0, 3.4, 0], [B0[i][0] * .9, B0[i][1], B0[i][2] * .9]], .16, .05, 4);
    }
    return (_tg[key] = { c: S.geo(), t: L.length ? W().mergeGeos(L) : null, tex });
  }
  const SWAY = `#include <begin_vertex>
    #ifdef USE_INSTANCING
      float ph = instanceMatrix[3].x * .21 + instanceMatrix[3].z * .17, wl = length(uWind), kk = max(0., position.y - uB0) * uB1;
      transformed.x += (uWind.x * .4 * (.6 + .4 * sin(uTime * .9 + ph * .3)) + sin(uTime * 1.9 + ph) * .1 * wl) * kk;
      transformed.z += (uWind.y * .4 * (.6 + .4 * sin(uTime * .8 + ph * .3)) + cos(uTime * 1.6 + ph) * .1 * wl) * kk;
      transformed += normal * sin(uTime * 4.3 + ph * 3. + dot(position, vec3(2.3, 1.7, 2.9))) * .012 * (1. + wl) * min(1., kk * 40.);
    #endif`;
  /* copa: normais da copa (não viram nas costas do cartão) e luz que atravessa as folhas */
  function foliageMat(env, tex, uWind, uTime, o) {
    o = o || {}; const t = tex ? cardTex()[tex] : {};
    const m = new THREE.MeshStandardMaterial(Object.assign({ vertexColors: true, roughness: .78, envMap: env, envMapIntensity: .28, side: THREE.DoubleSide }, tex ? { map: t.map, alphaMap: t.alphaMap, alphaTest: .36 } : {}));
    m.onBeforeCompile = sh => {
      sh.uniforms.uWind = uWind; sh.uniforms.uTime = uTime; sh.uniforms.uB0 = { value: o.b0 != null ? o.b0 : 2.5 }; sh.uniforms.uB1 = { value: o.b1 != null ? o.b1 : .013 };
      sh.vertexShader = 'uniform vec2 uWind; uniform float uTime, uB0, uB1;\n' + sh.vertexShader.replace('#include <begin_vertex>', SWAY);
      sh.fragmentShader = sh.fragmentShader.replace('#include <normal_fragment_begin>', 'float faceDirection = 1.; vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal;')
        .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
          #if NUM_DIR_LIGHTS > 0
            { float bk = max(0., dot(-normal, directionalLights[0].direction)) * .35 + .06; reflectedLight.directDiffuse += directLight.color * diffuseColor.rgb * vec3(.9, 1.05, .45) * bk * .32; }
          #endif`);
    };
    m.customProgramCacheKey = () => 'snFol' + (tex ? 1 : 0); return m;
  }

  /* ════════════════════════ relva e flores ════════════════════════ */
  let _gg = null;
  function tuftGeo() {
    if (_gg) return _gg; const R = rng(3), P = [], N = [], C = [], I = [];
    for (let i = 0; i < 11; i++) { const a = R() * TAU, r = R() * .16, x = Math.cos(a) * r, z = Math.sin(a) * r, h = .16 + R() * .2, w = .011 + R() * .008, b = R() * TAU, bx = Math.cos(b), bz = Math.sin(b), ln = .05 + R() * .12, k = P.length / 3; for (const [t, ww] of [[0, 1], [.55, .8]]) for (const s of [-1, 1]) { P.push(x - bz * w * ww * s + bx * ln * t * t, h * t, z + bx * w * ww * s + bz * ln * t * t); C.push(...Array(3).fill(.45 + t * .5)); } P.push(x + bx * ln, h, z + bz * ln); C.push(1.15, 1.15, 1); for (let q = 0; q < 5; q++) N.push(bx * .25, 1, bz * .25); I.push(k, k + 1, k + 3, k, k + 3, k + 2, k + 2, k + 3, k + 4); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); return (_gg = g);
  }
  let _fg = null;
  function flowerGeo() { if (_fg) return _fg; const L = [], M4 = W().M4, G0 = '#ffffff'; for (let k = 0; k < 4; k++) { const x = Math.cos(k * 1.7) * .1, z = Math.sin(k * 1.7) * .1, h = .2 + k * .03; for (let p = 0; p < 5; p++) { const a = p / 5 * TAU; L.push([new THREE.CircleGeometry(.022, 5), G0, M4(x + Math.cos(a) * .024, h, z + Math.sin(a) * .024, -Math.PI / 2 + .2, 0, 0)]); } L.push([new THREE.SphereGeometry(.012, 5, 4), '#f2c22e', M4(x, h + .004, z)]); L.push([new THREE.BoxGeometry(.006, h, .006), '#5a7a3a', M4(x, h / 2, z)]); } return (_fg = W().mergeGeos(L)); }
  /* areas: [{x, z, w, d, n}], ok(x, z) diz se ali há relva */
  function grass(scene, env, U, areas, ok, hAt, colAt, seed, k) {
    const R = rng(seed || 4), L = [], F = []; areas.forEach(a => { for (let i = 0; i < a.n * k; i++) { const x = a.x + (R() - .5) * a.w, z = a.z + (R() - .5) * a.d; if (!ok(x, z)) continue; (R() < (a.fl == null ? .035 : a.fl) ? F : L).push([x, z, a.s || 1]); } });
    const c = new THREE.Color(), out = [], put = (list, geo, mat, flower) => { if (!list.length) return; const im = new THREE.InstancedMesh(geo, mat, list.length); list.forEach(([x, z, sc], i) => { const s = (flower ? 1.1 : 1) * sc * (.75 + R() * .7); im.setMatrixAt(i, K().MX(x, hAt(x, z) - .01, z, R() * TAU, 0, 0, s * 1.25, s, s * 1.25)); if (flower) c.set(['#ffffff', '#f6d23a', '#e85a7a', '#b07ae0', '#ffffff', '#f08a3a'][Math.floor(R() * 6)]); else { colAt(x, z, c); c.offsetHSL((R() - .5) * .03, .04, .02 + (R() - .5) * .07); } im.setColorAt(i, c); }); im.receiveShadow = true; im.castShadow = false; im.computeBoundingSphere(); scene.add(im); out.push(im); };
    const m = foliageMat(env, null, U.w, U.t, { b0: 0, b1: .1 }); put(L, tuftGeo(), m); put(F, flowerGeo(), m, 1); return out;
  }

  /* hortas: couves, milho, videiras, girassóis */
  function crops(scene, env, U, list, hAt) {
    if (!list.length) return; const R = rng(6), M4 = W().M4, by = {}; list.forEach(c => { (by[c[2]] = by[c[2]] || []).push(c); });
    const leafQ = (l, w, bend) => { const g = new THREE.PlaneGeometry(w, l, 2, 4), p = g.attributes.position; g.translate(0, l / 2, 0); for (let i = 0; i < p.count; i++) { const t = p.getY(i) / l; p.setX(i, p.getX(i) * Math.sin(Math.min(1, t * 1.05 + .12) * Math.PI) * 1.1); p.setZ(i, bend * t * t + Math.abs(p.getX(i)) * .4); p.setY(i, p.getY(i) * (1 - t * bend * .35)); } g.computeVertexNormals(); return g; };
    const G = { cabbage: () => { const L = [[new THREE.IcosahedronGeometry(.13, 1), '#a9cc78', M4(0, .16, 0)]]; for (let i = 0; i < 9; i++) L.push([leafQ(.3, .24, .16), i % 2 ? '#6f9f58' : '#7fae62', M4(Math.sin(i * .7) * .05, .03, Math.cos(i * .7) * .05, .85 - i % 3 * .15, i * .7, 0)]); return W().mergeGeos(L); },
      corn: () => { const L = [[new THREE.CylinderGeometry(.014, .022, 2, 6), '#9ab45a', M4(0, 1, 0)], [new THREE.ConeGeometry(.05, .3, 6), '#d8b860', M4(0, 2.1, 0)], [new THREE.CylinderGeometry(.035, .045, .24, 8), '#c8d07a', M4(.05, 1.1, .02, 0, 0, -.3)]]; for (let i = 0; i < 8; i++) L.push([leafQ(.85, .1, .55), i % 2 ? '#6f9a3e' : '#82ab48', M4(0, .3 + i * .2, 0, .45, i * 2.4, 0)]); return W().mergeGeos(L); },
      sun: () => { const L = [[new THREE.CylinderGeometry(.016, .024, 1.6, 6), '#7a9a48', M4(0, .8, 0)], [new THREE.CylinderGeometry(.11, .11, .04, 16), '#4a2f18', M4(0, 1.62, .06, Math.PI / 2 - .25)]]; for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; L.push([leafQ(.17, .075, .03), '#f6c21e', M4(Math.sin(a) * .1, 1.62 + Math.cos(a) * .1, .06, 0, 0, -a)]); } for (let i = 0; i < 6; i++) L.push([leafQ(.3, .24, .1), '#6f9a3e', M4(0, .3 + i * .2, 0, .9, i * 2.2, 0)]); return W().mergeGeos(L); },
      vine: () => { const L = [[new THREE.CylinderGeometry(.025, .04, .9, 6), '#6a5038', M4(0, .45, 0)], [new THREE.BoxGeometry(.05, 1.3, .05), '#9a7a58', M4(.2, .65, 0)]]; for (let i = 0; i < 26; i++) L.push([leafQ(.2, .2, .06), i % 3 ? '#6f9a3c' : '#93b04a', M4((R() - .5) * .75, .5 + R() * .75, (R() - .5) * .35, R() * 2 - .5, R() * 6, 0)]); for (let i = 0; i < 4; i++) L.push([new THREE.SphereGeometry(.055, 7, 6), '#4a2a5a', M4((R() - .5) * .5, .55 + R() * .2, .14, 0, 0, 0, 1, 1.5, 1)]); return W().mergeGeos(L); } };
    const mt = foliageMat(env, null, U.w, U.t, { b0: .1, b1: .02 }), c = new THREE.Color();
    for (const k in by) { const im = new THREE.InstancedMesh(G[k](), mt, by[k].length); by[k].forEach(([x, z], i) => { const s = .85 + R() * .3; im.setMatrixAt(i, K().MX(x + (R() - .5) * .08, hAt(x, z) + .1, z + (R() - .5) * .08, k === 'sun' ? (R() - .5) * .5 : R() * TAU, 0, 0, s, s, s)); im.setColorAt(i, c.setScalar(.88 + R() * .22)); }); im.castShadow = im.receiveShadow = true; im.computeBoundingSphere(); scene.add(im); }
  }

  /* ════════════════════════ animais ════════════════════════
     um InstancedMesh por espécie; o andar, a cabeça, a cauda e as asas mexem no shader.
     aAn = (fase, passo 0–1, cabeça para baixo rad, asas abertas 0–1), aAn2 = (bater de asas rad, —) */
  const BIRDS = { gull: 1, pigeon: 1, duck: 1, hen: 1 };
  const FAUNA_VS = bird => `
    attribute float aB, aAO; attribute vec4 aAn; attribute float aFl; uniform vec3 uPv[7];
    vec3 rX(vec3 p, float a) { float c = cos(a), s = sin(a); return vec3(p.x, c * p.y - s * p.z, s * p.y + c * p.z); }
    vec3 rY(vec3 p, float a) { float c = cos(a), s = sin(a); return vec3(c * p.x + s * p.z, p.y, -s * p.x + c * p.z); }
    vec3 rZ(vec3 p, float a) { float c = cos(a), s = sin(a); return vec3(c * p.x - s * p.y, s * p.x + c * p.y, p.z); }
    void beast(inout vec3 p, inout vec3 n) {
      int b = int(aB + .5); float ph = aAn.x; vec3 v = uPv[b];
      ${bird ? `
      if (b == 1) { p = rX(p - v, aAn.z) + v; n = rX(n, aAn.z); p.z += sin(ph * 2.) * .012 * aAn.y; }
      else if (b == 2 || b == 3) { float s = b == 3 ? 1. : -1., o = aAn.w; vec3 q = p - v; q = rY(q, -s * 1.45 * o); n = rY(n, -s * 1.45 * o); q.x *= 1. + 2.1 * o; q.z *= 1. + .5 * o; q.y *= 1. - .62 * o; q.y += abs(q.x) * .12 * o; q = rZ(q, s * aFl * o); n = rZ(n, s * aFl * o); p = q + v; }
      else if (b == 4) { p.y = mix(p.y, v.y + .02, aAn.w); float s = sign(p.x); p.z += sin(ph + (s > 0. ? 0. : 3.14)) * .05 * aAn.y * (1. - aAn.w); p.y += max(0., cos(ph + (s > 0. ? 0. : 3.14))) * .03 * aAn.y; }
      ` : `
      if (b == 1) { p = rX(p - v, aAn.z + sin(ph) * .04 * aAn.y) + v; n = rX(n, aAn.z); }
      else if (b > 1 && b < 6) { float o = (b == 2 || b == 5) ? 0. : 3.14159, a = sin(ph + o) * .5 * aAn.y; vec3 q = p - v; float kn = max(0., cos(ph + o)) * .55 * aAn.y * smoothstep(0., 1., -q.y / v.y); q = rX(q, a); q.y += kn * .09 * v.y; q.z -= kn * .16 * v.y; p = q + v; n = rX(n, a); }
      else if (b == 6) { float a = sin(ph * 1.7 + uv0()) * .35; p = rY(p - v, a) + v; n = rY(n, a); }
      p.y += abs(sin(ph)) * .015 * aAn.y;`}
    }`;
  function fauna(scene, env, kind, cap) {
    const S = SniperPeople.sculpt('a_' + kind), g = new THREE.BufferGeometry(), bird = !!BIRDS[kind]; for (const a in S.A) g.setAttribute(a, S.A[a]); g.setIndex(S.L[0]);
    const an = new THREE.InstancedBufferAttribute(new Float32Array(cap * 4), 4), fl = new THREE.InstancedBufferAttribute(new Float32Array(cap), 1); an.setUsage(THREE.DynamicDrawUsage); fl.setUsage(THREE.DynamicDrawUsage); g.setAttribute('aAn', an); g.setAttribute('aFl', fl);
    const pv = S.piv.map(p => new THREE.Vector3(...p)); while (pv.length < 7) pv.push(new THREE.Vector3());
    const patch = (m, key, fr) => { m.onBeforeCompile = sh => { sh.uniforms.uPv = { value: pv }; sh.vertexShader = sh.vertexShader.replace('void main() {', 'float uv0() { return instanceMatrix[3].x; }\nvarying float vAO2;\n' + FAUNA_VS(bird) + '\nvoid main() { vec3 fP = position, fN = normal; beast(fP, fN); vAO2 = aAO;').replace('#include <beginnormal_vertex>', 'vec3 objectNormal = fN;').replace('#include <begin_vertex>', 'vec3 transformed = fP;'); if (fr) sh.fragmentShader = sh.fragmentShader.replace('void main() {', 'varying float vAO2;\nvoid main() {').replace('#include <color_fragment>', '#include <color_fragment>\n diffuseColor.rgb *= mix(.55, 1., vAO2);'); }; m.customProgramCacheKey = () => key + (bird ? 'b' : 'q'); return m; };
    const mt = patch(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .82, envMap: env, envMapIntensity: .35 }), 'snFa', 1), md = patch(new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }), 'snFd');
    const im = new THREE.InstancedMesh(g, mt, cap); im.customDepthMaterial = md; im.castShadow = im.receiveShadow = true; im.frustumCulled = false; im.count = 0; scene.add(im);
    return { im, kind, bird, cap, n: 0,
      set(i, m, ph, st, hd, op, flap) { im.setMatrixAt(i, m); const o = i * 4; an.array[o] = ph; an.array[o + 1] = st; an.array[o + 2] = hd; an.array[o + 3] = op || 0; fl.array[i] = flap || 0; if (i >= im.count) im.count = i + 1; },
      flush() { im.instanceMatrix.needsUpdate = an.needsUpdate = fl.needsUpdate = true; } };
  }
  /* rebanhos e bichos soltos: pastam, passeiam, deitam a cabeça; fogem se um dardo cair perto */
  const PET = { dog: [1.15, 2.4, .2], dog2: [1.1, 2.6, .35], cat: [.6, 4, .15], cow: [.55, .8, .95], sheep: [.5, 1.1, .85], hen: [.4, 4.5, .9], duck: [.45, 4, .5], pigeon: [.3, 6, .9], gull: [.35, 5, .5] };
  function herds(G, list) {
    const by = {}; list.forEach(h => { (by[h.k] = by[h.k] || []).push(h); });
    const all = []; Object.keys(by).forEach(k => { const cap = by[k].reduce((a, h) => a + h.n, 0), F = fauna(G.r3.scene, G.r3.env, k, cap); let i = 0; by[k].forEach(h => { for (let q = 0; q < h.n; q++) { const a = Math.random() * TAU, r = Math.sqrt(Math.random()) * h.r; all.push({ F, i: i++, h, k, x: h.x + Math.cos(a) * r, z: h.z + Math.sin(a) * r, y: h.y, yaw: Math.random() * TAU, ph: Math.random() * 6, st: 0, w: Math.random() * 6, hd: 0, s: (h.s || 1) * (k === 'dog' ? .95 : 1) * (.9 + Math.random() * .2) }); } }); });
    G.pets = all; G.petsF = [...new Set(all.map(p => p.F))]; petsUpdate(G, .01, true);
  }
  let _m = null;
  function petsUpdate(G, dt, force) {
    if (!G.pets) return; if (!_m) _m = { m: new THREE.Matrix4(), q: new THREE.Quaternion(), e: new THREE.Euler(), p: new THREE.Vector3(), s: new THREE.Vector3() };
    for (const b of G.pets) {
      const [sp, step, gz] = PET[b.k], run = b.scare > 0; if (run) b.scare -= dt; b.w -= dt;
      if (b.w < 0) { b.go = !b.go; b.w = b.go ? 2 + Math.random() * 4 : 4 + Math.random() * 10; if (b.go) { const a = Math.random() * TAU, r = Math.sqrt(Math.random()) * b.h.r; b.tx = b.h.x + Math.cos(a) * r; b.tz = b.h.z + Math.sin(a) * r; } b.gz = Math.random() < (b.k === 'dog' || b.k === 'cat' ? .15 : .75); }
      let v = 0; if ((b.go || run) && b.tx != null && !b.h.still) { const dx = b.tx - b.x, dz = b.tz - b.z, d = Math.hypot(dx, dz); if (d > .3) { const t = Math.atan2(dx, dz); let da = t - b.yaw; da = Math.atan2(Math.sin(da), Math.cos(da)); b.yaw += da * Math.min(1, dt * 4); v = sp * (run ? 3.2 : 1) * Math.max(.1, Math.cos(da)); b.x += Math.sin(b.yaw) * v * dt; b.z += Math.cos(b.yaw) * v * dt; } else b.go = false; }
      b.st = lerp(b.st, v > .05 ? (run ? 1.3 : 1) : 0, Math.min(1, dt * 6)); b.ph += dt * (v > .05 ? step * 2.6 * (run ? 1.8 : 1) : 1.2); b.hd = lerp(b.hd, v < .05 && b.gz ? gz * (BIRDS[b.k] ? .5 + .5 * Math.sin(b.ph * 3) : 1) : 0, Math.min(1, dt * 2.5));
      const y = b.y != null ? b.y : G.hAt(b.x, b.z), M = _m; M.e.set(0, b.yaw, 0); M.q.setFromEuler(M.e); M.m.compose(M.p.set(b.x, y + (b.h.swim ? -.03 + Math.sin(b.ph) * .02 : 0), b.z), M.q, M.s.setScalar(b.s)); b.F.set(b.i, M.m, b.ph, b.h.swim ? 0 : b.st, b.hd, 0, 0);
    }
    G.petsF.forEach(F => F.flush());
  }
  function petsScare(G, x, z) { (G.pets || []).forEach(b => { if (Math.hypot(b.x - x, b.z - z) < 14) { b.scare = 3; b.go = true; b.w = 3; const a = Math.atan2(b.x - x, b.z - z) + (Math.random() - .5); b.tx = clamp(b.x + Math.sin(a) * 12, b.h.x - b.h.r * 1.2, b.h.x + b.h.r * 1.2); b.tz = clamp(b.z + Math.cos(a) * 12, b.h.z - b.h.r * 1.2, b.h.z + b.h.r * 1.2); } }); }

  /* ════════════════════════ espingarda ════════════════════════ */
  function rifle(env, sky) {
    const sc = new THREE.Scene(), cam = new THREE.PerspectiveCamera(48, 1, .02, 10); sc.environment = env;
    const nt = sky.stars ? .55 : 1; sc.add(new THREE.HemisphereLight(sky.hemiSky, sky.hemiGnd, 1.5 * nt + .25)); const dl = new THREE.DirectionalLight(sky.sun, 2.4 * nt + .3); dl.position.set(-.9, 1.6, .8); sc.add(dl);
    const g = new THREE.Group(), M = (c, r, m, x) => new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: r, metalness: m, envMap: env, envMapIntensity: 1 }, x || {}));
    const grain = W().canvasTex(256, 256, x => { x.fillStyle = '#808080'; x.fillRect(0, 0, 256, 256); for (let i = 0; i < 9000; i++) { const v = 90 + Math.random() * 90; x.fillStyle = `rgb(${v},${v},${v})`; x.fillRect(Math.random() * 256, Math.random() * 256, 1.6, 1.6); } }); grain.wrapS = grain.wrapT = THREE.RepeatWrapping; grain.repeat.set(9, 9);
    const camo = W().canvasTex(512, 512, x => { x.fillStyle = '#59684a'; x.fillRect(0, 0, 512, 512); const R = rng(8); for (const c of ['#465338', '#6d7a56', '#3a4430', '#7d8562']) for (let i = 0; i < 15; i++) { x.fillStyle = c; const X = R() * 512, Y = R() * 512; for (const ox of [-512, 0, 512]) for (const oy of [-512, 0, 512]) { x.beginPath(); for (let k = 0; k < 9; k++) { const a = k / 9 * TAU, r = 18 + ((Math.sin(k * 3.1 + i) + 1) * 20); x.lineTo(X + ox + Math.cos(a) * r * 1.6, Y + oy + Math.sin(a) * r * .8); } x.fill(); } } }, true); camo.wrapS = camo.wrapT = THREE.RepeatWrapping; camo.repeat.set(5, 5);
    const steel = M('#5a616b', .36, .7), blk = M('#33373e', .46, .45), poly = M('#ffffff', .72, .02, { map: camo, bumpMap: grain, bumpScale: .6 }), rub = M('#121315', .92, 0), org = M('#ff7a1a', .45, .1), wood = M('#7a4e2c', .5, 0), brass = M('#d8a94a', .28, .95), lens = new THREE.MeshPhysicalMaterial({ color: '#1a2350', roughness: .03, metalness: .2, clearcoat: 1, envMap: env, envMapIntensity: 2.2, emissive: '#2a1a4a', emissiveIntensity: .35 }), clear = M('#ffd8ea', .1, 0, { transparent: true, opacity: .38 }), pink = M('#ff4f93', .5, 0), glove = M('#3b4032', .88, 0, { bumpMap: grain, bumpScale: .8 }), strap = M('#4a3b28', .85, 0);
    const add = (geo, mat, x, y, z, rx, ry, rz, par) => { const m = new THREE.Mesh(geo, mat); m.position.set(x || 0, y || 0, z || 0); m.rotation.set(rx || 0, ry || 0, rz || 0); (par || g).add(m); return m; };
    const lat = (pts, n) => { const q = new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(p[1], p[0])), n || 28); q.rotateX(-Math.PI / 2); return q; };   /* perfil [avanço para −z, raio] */
    const rb = (w, h, d, r) => { const s = new THREE.Shape(), a = w / 2 - r, b = h / 2 - r; s.absarc(a, b, r, 0, Math.PI / 2); s.absarc(-a, b, r, Math.PI / 2, Math.PI); s.absarc(-a, -b, r, Math.PI, Math.PI * 1.5); s.absarc(a, -b, r, Math.PI * 1.5, TAU); const q = new THREE.ExtrudeGeometry(s, { depth: d - r, bevelEnabled: true, bevelThickness: r / 2, bevelSize: r / 3, bevelSegments: 2, curveSegments: 5 }); q.translate(0, 0, -d / 2 + r / 2); return q; };
    /* coronha: silhueta lateral [z, y] com apoio de face, punho de pistola e fuste */
    const side = (pts, w, bev) => { const s = new THREE.Shape(); pts.forEach((p, i) => p.length === 4 ? s.quadraticCurveTo(p[0], p[1], p[2], p[3]) : i ? s.lineTo(p[0], p[1]) : s.moveTo(p[0], p[1])); const q = new THREE.ExtrudeGeometry(s, { depth: w - bev * 2, bevelEnabled: true, bevelThickness: bev, bevelSize: bev, bevelSegments: 4, curveSegments: 10 }); q.translate(0, 0, -w / 2 + bev); q.rotateY(-Math.PI / 2); return q; };
    add(side([[.62, .005], [.62, -.115], [.6, -.13], [.44, -.1, .3, -.052], [.25, -.045, .235, -.075], [.215, -.17], [.2, -.185, .175, -.172], [.16, -.165, .165, -.14], [.17, -.06, .13, -.045], [-.05, -.045], [-.12, -.06, -.3, -.045], [-.47, -.03], [-.485, -.02, -.48, .004], [.1, .004], [.17, .002, .22, -.004], [.3, -.012, .36, .004], [.45, .012, .62, .005]], .056, .012), poly);
    add(side([[.58, .0], [.36, .0], [.34, .022, .38, .034], [.55, .034], [.585, .03, .58, .0]], .044, .01), poly);
    add(rb(.052, .142, .026, .012), rub, 0, -.055, .634); for (let i = 0; i < 5; i++) add(new THREE.BoxGeometry(.053, .004, .012), blk, 0, -.1 + i * .022, .643);
    for (let i = 0; i < 4; i++) for (const s of [-1, 1]) add(rb(.004, .012, .05, .0015), blk, s * .0275, -.022, -.42 + i * .072);
    /* caixa da culatra, calha com dentes, janela */
    add(rb(.05, .056, .36, .012), steel, 0, .024, -.02); add(new THREE.BoxGeometry(.004, .024, .1), blk, .0262, .03, -.05); add(new THREE.BoxGeometry(.026, .008, .4), blk, 0, .056, -.03); for (let i = 0; i < 20; i++) add(new THREE.BoxGeometry(.03, .006, .011), blk, 0, .062, -.22 + i * .02);
    for (const z of [-.16, -.02, .1]) for (const s of [-1, 1]) add(new THREE.CylinderGeometry(.005, .005, .004, 6), brass, s * .0258, .012, z, 0, 0, Math.PI / 2);
    /* cano canelado, abafador perfurado e ponta laranja (é uma arma de dardos) */
    { const q = new THREE.CylinderGeometry(.0165, .021, .56, 36, 24), p = q.attributes.position; for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getZ(i), p.getX(i)), y = p.getY(i), k = Math.abs(y) < .21 ? 1 - .15 * Math.max(0, Math.cos(a * 6)) : 1; p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); } q.rotateX(-Math.PI / 2); q.computeVertexNormals(); add(q, steel, 0, .028, -.47); }
    add(lat([[0, .0], [0, .021], [.012, .027], [.15, .027], [.162, .022], [.162, .012]]), blk, 0, .028, -.74); for (let r = 0; r < 4; r++) for (let a = 0; a < 6; a++) add(new THREE.CylinderGeometry(.0045, .0045, .004, 8), steel, Math.cos(a / 6 * TAU + r % 2 * .5) * .0272, .028 + Math.sin(a / 6 * TAU + r % 2 * .5) * .0272, -.775 - r * .028, 0, 0, a / 6 * TAU + r % 2 * .5 + Math.PI / 2);
    add(lat([[0, .0225], [.004, .0265], [.04, .025], [.046, .02], [.046, .012], [.01, .011]]), org, 0, .028, -.902);
    /* luneta: tubo, sinos, anéis, torres serrilhadas, lentes */
    const sy = .118; add(lat([[-.2, .0], [-.2, .017], [-.19, .0225], [-.15, .0225], [-.12, .0155], [.09, .0155], [.15, .0275], [.25, .0275], [.256, .0265], [.256, .0235], [.235, .023]], 36), blk, 0, sy, -.02);
    add(new THREE.CircleGeometry(.0235, 32), lens, 0, sy, -.258, 0, Math.PI); add(new THREE.CircleGeometry(.0165, 28), lens, 0, sy, .1805); add(lat([[-.215, .021], [-.215, .0245], [-.185, .0245], [-.185, .02]]), rub, 0, sy, -.02); add(lat([[.256, .0265], [.256, .0285], [.262, .0285], [.262, .024]]), org, 0, sy, -.02);
    const kn = (r, h) => { const q = new THREE.CylinderGeometry(r, r, h, 40, 1), p = q.attributes.position; for (let i = 0; i < p.count; i++) { const k = i % 2 ? 1 : .93; p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); } q.computeVertexNormals(); return q; };
    add(kn(.0145, .026), steel, 0, sy + .03, -.03); add(new THREE.CylinderGeometry(.0125, .0145, .004, 24), blk, 0, sy + .045, -.03); add(kn(.0135, .022), steel, .028, sy, -.03, 0, 0, Math.PI / 2); add(kn(.0135, .018), steel, -.026, sy, -.03, 0, 0, Math.PI / 2);
    for (const z of [-.1, .055]) { add(lat([[-.011, .0155], [-.011, .0205], [.011, .0205], [.011, .0155]]), steel, 0, sy, z); add(rb(.026, .036, .022, .004), steel, 0, sy - .036, z); for (const s of [-1, 1]) add(new THREE.CylinderGeometry(.0038, .0038, .008, 6), brass, s * .0145, sy + .017, z); }
    /* carregador transparente com os dardos cor-de-rosa à vista */
    const mag = new THREE.Group(); g.add(mag); add(rb(.034, .1, .072, .008), clear, 0, -.075, -.075, .1, 0, 0, mag); add(rb(.038, .012, .078, .004), blk, 0, -.126, -.08, .1, 0, 0, mag); for (let i = 0; i < 5; i++) { add(new THREE.CylinderGeometry(.006, .006, .036, 10), brass, 0, -.042 - i * .0165, -.08 - i * .0016, Math.PI / 2, 0, 0, mag); add(new THREE.ConeGeometry(.0085, .018, 10), pink, 0, -.042 - i * .0165, -.052 - i * .0016, -Math.PI / 2, 0, 0, mag); }
    add(new THREE.TorusGeometry(.024, .0035, 8, 20, Math.PI), steel, 0, -.044, .098, 0, Math.PI / 2, Math.PI); add(new THREE.TorusGeometry(.012, .003, 8, 12, 2), brass, 0, -.052, .104, 0, -Math.PI / 2, 2.4);
    /* ferrolho */
    const bolt = new THREE.Group(); bolt.position.set(0, .03, .13); g.add(bolt); add(new THREE.CylinderGeometry(.0125, .0125, .09, 20), M('#c4c9cf', .2, 1), 0, 0, 0, Math.PI / 2, 0, 0, bolt); add(new THREE.CylinderGeometry(.0052, .0062, .06, 12), M('#c4c9cf', .2, 1), .034, -.012, -.006, 0, 0, Math.PI / 2 - .42, bolt); add(new THREE.SphereGeometry(.0125, 20, 14), rub, .065, -.026, -.006, 0, 0, 0, bolt);
    /* bipé recolhido, zarelhos e bandoleira */
    for (const s of [-1, 1]) { add(new THREE.CylinderGeometry(.0055, .0055, .2, 10), steel, s * .021, -.057, -.33, Math.PI / 2 - .06); add(new THREE.CylinderGeometry(.0042, .0042, .1, 10), M('#c4c9cf', .2, 1), s * .021, -.05, -.21, Math.PI / 2 - .06); add(new THREE.SphereGeometry(.009, 10, 8), rub, s * .021, -.047, -.16); } add(rb(.056, .02, .026, .004), blk, 0, -.052, -.43);
    { const cu = new THREE.CatmullRomCurve3([[-.034, -.04, -.4], [-.05, -.13, -.25], [-.055, -.2, .05], [-.045, -.17, .35], [-.034, -.09, .54]].map(p => new THREE.Vector3(...p))), s = new THREE.Shape(); s.moveTo(-.0015, -.014); s.lineTo(.0015, -.014); s.lineTo(.0015, .014); s.lineTo(-.0015, .014); add(new THREE.ExtrudeGeometry(s, { steps: 40, extrudePath: cu, bevelEnabled: false }), strap); }
    /* emblema da Coruja */
    const bd = W().canvasTex(128, 128, x => { x.fillStyle = '#22324a'; x.beginPath(); x.arc(64, 64, 62, 0, TAU); x.fill(); x.strokeStyle = '#f2c230'; x.lineWidth = 6; x.stroke(); x.fillStyle = '#e9dcc0'; x.beginPath(); x.ellipse(64, 72, 28, 34, 0, 0, TAU); x.fill(); x.beginPath(); x.moveTo(38, 52); x.lineTo(34, 26); x.lineTo(58, 42); x.moveTo(90, 52); x.lineTo(94, 26); x.lineTo(70, 42); x.fill(); for (const s of [-1, 1]) { x.fillStyle = '#fff'; x.beginPath(); x.arc(64 + s * 13, 60, 12, 0, TAU); x.fill(); x.fillStyle = '#1a1a1a'; x.beginPath(); x.arc(64 + s * 12, 61, 6, 0, TAU); x.fill(); } x.fillStyle = '#f2a020'; x.beginPath(); x.moveTo(58, 70); x.lineTo(70, 70); x.lineTo(64, 82); x.fill(); }, true); add(new THREE.CircleGeometry(.021, 28), M('#ffffff', .6, 0, { map: bd }), -.0292, -.058, .45, 0, -Math.PI / 2);
    /* mãos enluvadas: a direita no punho, a esquerda a segurar o fuste */
    const hR = add(SniperPeople.sculptGeo('gloveR'), glove, .012, -.035, .235, .62, Math.PI, .1); hR.scale.setScalar(.92); const hL = add(SniperPeople.sculptGeo('gloveL'), glove, -.045, -.1, -.25, 2.2, -1.35, .4); hL.scale.setScalar(.95);
    g.scale.setScalar(.66); sc.add(g); g.position.set(.24, -.2, -.5);
    return { scene: sc, cam, g, bolt, mag, hL, hR };
  }

  /* ════════════════════════ janelas a sério ════════════════════════ */
  function windowGeos() {
    const M4 = W().M4, b = (w, h, d, x, y, z, c) => [new THREE.BoxGeometry(w, h, d), c, M4(x, y, z)], WH = '#f3f0e8', ST = '#ddd6c8';
    const fr = [b(1.36, .12, .1, 0, .93, .04, ST), b(1.44, .09, .2, 0, -.94, .09, ST), b(.12, 1.8, .08, -.62, 0, .03, ST), b(.12, 1.8, .08, .62, 0, .03, ST), b(.07, 1.74, .06, -.53, 0, .025, WH), b(.07, 1.74, .06, .53, 0, .025, WH), b(1.1, .07, .06, 0, .84, .025, WH), b(1.1, .07, .06, 0, -.84, .025, WH), b(.06, 1.7, .07, 0, 0, .025, WH), b(1.05, .045, .05, 0, .32, .022, WH), b(.035, 1.7, .04, -.26, 0, .018, WH), b(.035, 1.7, .04, .26, 0, .018, WH)];
    const gl = new THREE.PlaneGeometry(1.06, 1.7); gl.translate(0, 0, .012);
    const cu = [[new THREE.PlaneGeometry(.3, 1.66), '#efe6d2', M4(-.36, 0, .014)], [new THREE.PlaneGeometry(.3, 1.66), '#efe6d2', M4(.36, 0, .014)]];
    const sh = []; for (const s of [-1, 1]) { sh.push(b(.52, .06, .045, s * .97, .85, .05, '#ffffff'), b(.52, .06, .045, s * .97, -.85, .05, '#ffffff'), b(.52, .05, .045, s * .97, 0, .05, '#ffffff'), b(.05, 1.76, .045, s * .73, 0, .05, '#ffffff'), b(.05, 1.76, .045, s * 1.21, 0, .05, '#ffffff'), b(.44, 1.7, .015, s * .97, 0, .035, '#8c8c8c')); for (let i = 0; i < 17; i++) if (i !== 8) sh.push([new THREE.BoxGeometry(.43, .05, .012), '#f2f2f2', M4(s * .97, -.78 + i * .0975, .052, .6)]); }
    return { fr: W().mergeGeos(fr), gl, cu: W().mergeGeos(cu), sh: W().mergeGeos(sh) };
  }
  /* list: [{x,y,z,yaw,w,h,lit,shut}] */
  function windows(scene, env, MT, list, night) {
    if (!list.length) return []; const Gw = windowGeos(), c = new THREE.Color(), out = [];
    const put = (geo, mat, L, col, shadow) => { if (!L.length) return; const im = new THREE.InstancedMesh(geo, mat, L.length); L.forEach((w, i) => { im.setMatrixAt(i, K().MX(w.x, w.y, w.z, w.yaw, 0, 0, w.w || 1, w.h || 1, 1)); im.setColorAt(i, c.set(col(w, i))); }); im.castShadow = !!shadow; im.receiveShadow = true; im.computeBoundingSphere(); scene.add(im); out.push(im); };
    const std = o => new THREE.MeshStandardMaterial(Object.assign({ envMap: env, roughness: .7, envMapIntensity: .35 }, o));
    put(Gw.fr, std({ vertexColors: true }), list, () => '#ffffff', 1);
    put(Gw.gl, std({ roughness: .06, metalness: .35, envMapIntensity: 1.25 }), list.filter(w => !(night && w.lit)), (w, i) => ['#33465c', '#2a3a4c', '#3c5064', '#253443'][i % 4]);
    if (night) put(Gw.gl, new THREE.MeshBasicMaterial({ color: '#ffffff' }), list.filter(w => w.lit), (w, i) => ['#ffce86', '#ffdca4', '#f6b566'][i % 3]);
    put(Gw.cu, std({ vertexColors: true, roughness: .95 }), list.filter((w, i) => (i * 7) % 5 < 3), () => '#ffffff');
    put(Gw.sh, std({ vertexColors: true, roughness: .75 }), list.filter(w => w.shut), w => w.shut, 1);
    return out;
  }

  /* ════════════════════════ peças de cenário ════════════════════════ */
  function extend(B) {
    const { box, geo, frame, collider, MT, hAt, add, R, pick, env } = B, MX = K().MX;
    if (!MT.wire) {
      MT.wire = new THREE.MeshStandardMaterial({ map: cardTex().wire, vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide, roughness: .5, metalness: .5, envMap: env, envMapIntensity: .5 });
    }
    /* fita que segue o terreno ao longo de pontos: estrada, passeio, caminho */
    const ribbon = (mat, pts, w, off, up, color, uv, layer) => {
      const cu = pts.length > 2 ? new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(p[0], 0, p[1])), false, 'catmullrom', .35) : new THREE.LineCurve3(new THREE.Vector3(pts[0][0], 0, pts[0][1]), new THREE.Vector3(pts[1][0], 0, pts[1][1])), L = cu.getLength(), n = Math.max(2, Math.ceil(L / 3)), P = [], N = [], U = [], I = [], m = Math.max(1, Math.ceil(w / 3));
      for (let i = 0; i <= n; i++) { const p = cu.getPointAt(i / n), t = cu.getTangentAt(i / n), nx = -t.z, nz2 = t.x; for (let j = 0; j <= m; j++) { const o = off + (j / m - .5) * w, x = p.x + nx * o, z = p.z + nz2 * o; P.push(x, hAt(x, z) + up, z); N.push(0, 1, 0); U.push(o / uv, i / n * L / uv); if (i && j) { const a = (i - 1) * (m + 1) + j - 1, b = a + 1, c = a + m + 1, d = c + 1; I.push(a, b, c, b, d, c); } } }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); add(B.decal(mat, layer), g, null, color); return { cu, L };
    };
    const E = {};
    /* estrada: faixa de rodagem, linhas, bermas ou passeios com lancil */
    E.road = (pts, w, o) => {
      o = o || {}; w = w || 7; const r = ribbon(o.mat || 'asphalt', pts, w, 0, .045, o.c || '#ffffff', o.uv || 6, 1); B.pave(pts, w / 2 + (o.walk || .6));
      if (!o.dirt) { for (const s of [-1, 1]) ribbon('plain', pts, .12, s * (w / 2 - .28), .06, '#ecebe2', 4, 3); const n = Math.floor(r.L / 6); if (!o.noMid) for (let i = 0; i < n; i++) { const t = (i + .5) / n, p = r.cu.getPointAt(t), d = r.cu.getTangentAt(t), g = new THREE.PlaneGeometry(.13, 2.6); g.rotateX(-Math.PI / 2); add(B.decal('plain', 3), g, MX(p.x, hAt(p.x, p.z) + .07, p.z, Math.atan2(d.x, d.z)), '#f2f0e6'); } }
      if (o.walk) for (const s of [-1, 1]) { ribbon('paving', pts, o.walk, s * (w / 2 + o.walk / 2 + .08), .15, o.walkC || '#e2dccf', 2.4, 1); ribbon('plain', pts, .16, s * (w / 2 + .02), .16, '#b9b4a8', 2, 2); }
      return r;
    };
    E.path = (pts, w, mat, c) => { ribbon(mat || 'gravel', pts, w || 2, 0, .04, c || '#ffffff', 3, 1); B.pave(pts, (w || 2) / 2 + .1); };
    /* percorre os lados de uma linha quebrada em troços curtos que assentam no chão */
    const run = (pts, step, fn) => { for (let i = 0; i < pts.length - 1; i++) { const [ax, az] = pts[i], [bx, bz] = pts[i + 1], L = Math.hypot(bx - ax, bz - az); if (L < .05) continue; const n = Math.max(1, Math.round(L / step)), yaw = Math.atan2(bx - ax, bz - az) - Math.PI / 2; for (let k = 0; k < n; k++) { const t = (k + .5) / n, x = lerp(ax, bx, t), z = lerp(az, bz, t); fn(frame(x, z, yaw, Math.min(hAt(x, z), hAt(lerp(ax, bx, k / n), lerp(az, bz, k / n)), hAt(lerp(ax, bx, (k + 1) / n), lerp(az, bz, (k + 1) / n)))), L / n, k, n); } } };
    /* muro com capeado; mat: 'plaster' (caiado), 'rubble' (pedra), 'brick' */
    E.wall = (pts, h, mat, c, o) => { o = o || {}; const t = o.t || .32; run(pts, 7, (F, L) => { box(F, mat || 'rubble', L + .02, h + .4, t, 0, -.4, 0, c || '#ffffff', { uv: mat === 'plaster' ? 3 : 1.6 }); box(F, o.capM || 'stone', L + .02, .1, t + .14, 0, h, 0, o.cap || '#cfc8ba', { uv: 1.5 }); if (o.col !== false) collider(F, L, h + .1, t, 0, 0, 0, h > 1.5 ? 'wall2' : 'low'); }); if (o.pil) pts.forEach(([x, z]) => { const F = frame(x, z, 0); box(F, mat || 'rubble', t + .24, h + .75, t + .24, 0, -.4, 0, c || '#ffffff', { uv: mat === 'plaster' ? 3 : 1.6 }); box(F, 'stone', t + .4, .12, t + .4, 0, h + .35, 0, o.cap || '#cfc8ba'); }); };
    /* rede metálica com postes e arame farpado (o dardo passa pela rede) */
    E.mesh = (pts, h, o) => { o = o || {}; h = h || 2.6; run(pts, 3, (F, L, k, n) => { const g = K().planeGeo(L, h, L / .5, h / .5); geo(F, 'wire', g, 0, h / 2 + .08, 0, o.c || '#c4ccd2'); geo(F, 'metal', new THREE.CylinderGeometry(.035, .035, h + .2, 7), -L / 2, h / 2, 0, '#8d959c'); box(F, 'metal', L, .035, .035, 0, h + .06, 0, '#8d959c'); box(F, 'concrete', .22, .2, .22, -L / 2, -.06, 0, '#b8b2a6'); if (o.barb) { box(F, 'metal', .03, .42, .03, -L / 2, h + .1, .12, '#8d959c', { rx: .55 }); for (let j = 0; j < 3; j++) box(F, 'metal', L, .012, .012, 0, h + .2 + j * .11, .04 + j * .075, '#a8b0b6'); } if (k === n - 1) geo(F, 'metal', new THREE.CylinderGeometry(.035, .035, h + .2, 7), L / 2, h / 2, 0, '#8d959c'); }); };
    /* vedação de madeira / de campo / gradeamento de ferro */
    E.rail = (pts, kind, c) => run(pts, kind === 'iron' ? 2.4 : 2.6, (F, L, k, n) => {
      if (kind === 'iron') { for (let j = 0; j < 14; j++) { box(F, 'metal', .022, 1.35, .022, -L / 2 + (j + .5) * L / 14, .06, 0, c || '#23272c'); geo(F, 'metal', new THREE.ConeGeometry(.026, .09, 4), -L / 2 + (j + .5) * L / 14, 1.45, 0, c || '#23272c'); } box(F, 'metal', L, .04, .03, 0, .14, 0, c || '#23272c'); box(F, 'metal', L, .04, .03, 0, 1.24, 0, c || '#23272c'); box(F, 'metal', .07, 1.6, .07, -L / 2, 0, 0, c || '#23272c'); }
      else if (kind === 'picket') { for (let j = 0; j < 13; j++) box(F, 'wood', .1, .85 + (j % 2) * .04, .025, -L / 2 + (j + .5) * L / 13, .08, .03, c || '#f6f3ea', { uv: 1 }); box(F, 'wood', L, .07, .03, 0, .24, 0, c || '#f6f3ea'); box(F, 'wood', L, .07, .03, 0, .68, 0, c || '#f6f3ea'); box(F, 'wood', .1, 1.1, .1, -L / 2, 0, 0, c || '#f6f3ea'); }
      else { box(F, 'wood', .14, 1.25, .14, -L / 2, 0, 0, c || '#a58058', { uv: 1 }); for (const y of [.35, .7, 1.05]) box(F, 'wood', L + .05, .11, .05, 0, y - .05, .06, c || '#b08a60', { uv: 1.2 }); if (k === n - 1) box(F, 'wood', .14, 1.25, .14, L / 2, 0, 0, c || '#a58058', { uv: 1 }); }
    });
    /* portão de barras com pilares; aberto roda as folhas */
    E.gate = (x, z, yaw, w, o) => { o = o || {}; const F = frame(x, z, yaw, o.y), h = o.h || 2.4; for (const s of [-1, 1]) { box(F, o.mat || 'plaster', .7, h + .5, .7, s * (w / 2 + .35), 0, 0, o.c || '#eee8da', { uv: 3, col: 'wall2' }); box(F, 'stone', .9, .16, .9, s * (w / 2 + .35), h + .5, 0, '#cfc8ba'); geo(F, 'stone', new THREE.SphereGeometry(.22, 14, 10), s * (w / 2 + .35), h + .85, 0, '#cfc8ba'); const a = o.open ? 1.35 : 0, lw = w / 2 - .06, n = Math.round(lw / .16), cx = Math.cos(a), sx = Math.sin(a); for (let j = 0; j <= n; j++) { const d = j / n * lw; box(F, 'metal', .03, h - .1 + Math.sin(j / n * Math.PI / 2) * .25, .03, s * (w / 2 - d * cx), .08, -d * sx, o.gc || '#2a2f35'); } for (const y of [.2, h * .55, h - .1]) box(F, 'metal', lw, .05, .045, s * (w / 2 - lw / 2 * cx), y, -lw / 2 * sx, o.gc || '#2a2f35', { ry: s * a }); } };
    /* cancela e guarita */
    E.barrier = (x, z, yaw, L, y) => { const F = frame(x, z, yaw, y); box(F, 'paint', .34, 1.05, .34, -L / 2, 0, 0, '#f2c230'); for (let i = 0; i < 8; i++) box(F, 'paint', L / 8, .1, .06, -L / 2 + (i + .5) * L / 8, 1, 0, i % 2 ? '#d8322a' : '#f6f4ee'); box(F, 'metal', .08, 1, .08, L / 2, 0, 0, '#8d959c'); };
    E.booth = (x, z, yaw, y, c) => { const F = frame(x, z, yaw, y); box(F, 'concrete', 3, .15, 2.8, 0, 0, 0, '#b8b2a6'); box(F, 'plaster', 2.5, 1.05, 2.3, 0, .15, 0, c || '#e9e4d8', { uv: 3 }); box(F, 'glassS', 2.42, 1, 2.22, 0, 1.2, 0, '#48657e'); for (const a of [-1.21, 1.21]) for (const b of [-1.11, 1.11]) box(F, 'plain', .1, 1.05, .1, a, 1.2, b, '#f2efe8'); box(F, 'plain', 3, .18, 2.8, 0, 2.25, 0, '#3f5468'); box(F, 'plain', 2.6, .1, 2.4, 0, 2.43, 0, '#d8d4ca'); box(F, 'wood', .85, 2, .06, .6, .15, -1.17, '#5a7890'); collider(F, 2.5, 2.5, 2.3, 0, 0, 0, 'solid'); };
    E.sign2 = (x, z, yaw, kind, y) => { const F = frame(x, z, yaw, y); geo(F, 'metal', new THREE.CylinderGeometry(.035, .035, 2.6, 8), 0, 1.3, 0, '#9aa2a9'); if (kind === 'stop') { geo(F, 'paint', new THREE.CylinderGeometry(.36, .36, .03, 8), 0, 2.4, .05, '#c8241c', 0, Math.PI / 2, 0); box(F, 'plain', .44, .09, .01, 0, 2.355, .07, '#ffffff'); } else if (kind === 'yield') { geo(F, 'paint', new THREE.CylinderGeometry(.42, .42, .03, 3), 0, 2.4, .05, '#d8322a', 0, Math.PI / 2, 0); geo(F, 'plain', new THREE.CylinderGeometry(.27, .27, .035, 3), 0, 2.4, .052, '#ffffff', 0, Math.PI / 2, 0); } else { geo(F, 'paint', new THREE.CylinderGeometry(.34, .34, .03, 28), 0, 2.4, .05, kind === 'park' ? '#1f5fb8' : '#d8322a', 0, Math.PI / 2, 0); geo(F, 'plain', new THREE.CylinderGeometry(.25, .25, .035, 28), 0, 2.4, .052, kind === 'park' ? '#2a70d0' : '#ffffff', 0, Math.PI / 2, 0); box(F, 'plain', .07, .26, .012, -.05, 2.27, .075, kind === 'park' ? '#ffffff' : '#1a1a1a'); } };
    E.bin = (x, z, y, c) => { const F = frame(x, z, R() * 6, y); geo(F, 'paint', new THREE.CylinderGeometry(.24, .2, .8, 16), 0, .42, 0, c || '#2f6a48'); geo(F, 'metal', new THREE.TorusGeometry(.245, .02, 6, 20), 0, .82, 0, '#2a2f35', 0, Math.PI / 2); };
    E.dumpster = (x, z, yaw, y, c) => { const F = frame(x, z, yaw, y); box(F, 'paint', 1.7, 1.05, .95, 0, .18, 0, c || '#2f7a4a', { col: 'low' }); box(F, 'plain', 1.75, .08, 1, 0, 1.24, 0, '#1f4a30', { rx: -.05 }); for (const a of [-.7, .7]) for (const b of [-.35, .35]) geo(F, 'plain', new THREE.CylinderGeometry(.09, .09, .06, 10), a, .09, b, '#1a1a1a', 0, 0, Math.PI / 2); };
    E.planter = (x, z, y, w, c) => { const F = frame(x, z, 0, y); box(F, 'stone', w || 1.6, .55, .7, 0, 0, 0, '#d8d2c4', { uv: 1 }); box(F, 'plain', (w || 1.6) - .14, .02, .56, 0, .53, 0, '#4a3628'); for (let i = 0; i < (w || 1.6) * 7; i++) geo(F, 'leafy', new THREE.IcosahedronGeometry(.1 + R() * .07, 1), (R() - .5) * ((w || 1.6) - .3), .62 + R() * .1, (R() - .5) * .4, pick(c || ['#e2445c', '#f4a8c0', '#ffd34d', '#4f8f42', '#5f9f4a', '#ffffff'])); };
    E.pole = (x, z, y, h) => { const F = frame(x, z, 0, y); geo(F, 'wood', new THREE.CylinderGeometry(.1, .15, h || 8, 9), 0, (h || 8) / 2, 0, '#8a6a4c'); box(F, 'wood', 1.8, .1, .1, 0, (h || 8) - .7, 0, '#8a6a4c'); for (const s of [-.8, 0, .8]) geo(F, 'glassS', new THREE.CylinderGeometry(.05, .06, .14, 8), s, (h || 8) - .53, 0, '#cfe0e0'); return F.at(0, (h || 8) - .45, 0); };
    /* linha de postes com fios em catenária */
    E.wires = (pts, y, h) => { const T = pts.map(p => E.pole(p[0], p[1], y, h)); for (let i = 0; i < T.length - 1; i++) for (const s of [-.8, 0, .8]) { const a = T[i], b = T[i + 1], q = []; for (let k = 0; k <= 10; k++) { const t = k / 10; q.push(new THREE.Vector3(lerp(a[0], b[0], t) + s, lerp(a[1], b[1], t) - Math.sin(t * Math.PI) * .7, lerp(a[2], b[2], t))); } add('plain', new THREE.TubeGeometry(new THREE.CatmullRomCurve3(q), 10, .014, 3), null, '#1c1e20'); } };
    /* ── quinta ── */
    E.bale = (x, z, y, yaw) => { const F = frame(x, z, yaw || 0, y); geo(F, 'straw', new THREE.CylinderGeometry(.75, .75, 1.25, 22), 0, .73, 0, '#ffffff', 0, 0, Math.PI / 2); collider(F, 1.25, 1.4, 1.4, 0, 0, 0, 'low'); };
    E.barn = o => { const F = frame(o.x, o.z, o.yaw, o.y), w = o.w || 14, d = o.d || 20, h = o.h || 5, c = o.c || '#a83a2a'; box(F, 'rubble', w + .3, .8, d + .3, 0, -.3, 0, '#ffffff', { uv: 1.6 }); box(F, 'boards', w, h, d, 0, 0, 0, c, { uv: 2 }); collider(F, w, h, d, 0, 0, 0, 'wall'); geo(F, 'corr', K().gableGeo(d, w, 4.2, .7), 0, h, 0, o.roof || '#8d949a', Math.PI / 2); geo(F, 'boards', K().gableEndGeo(d, w, 4.2), 0, h, 0, c, Math.PI / 2); collider(F, w * .6, 3, d, 0, h, 0, 'wall'); for (const s of [-1, 1]) { box(F, 'boards', 2, 3.6, .1, s * 1.02, 0, d / 2 + .06, '#7a2a1e', { uv: 2 }); box(F, 'plain', 2, .14, .13, s * 1.02, .1, d / 2 + .08, '#f2ece0'); box(F, 'plain', 2, .14, .13, s * 1.02, 3.4, d / 2 + .08, '#f2ece0'); box(F, 'plain', .14, 3.95, .12, s * 1.02, -.02, d / 2 + .08, '#f2ece0', { rz: s * .52 }); for (let i = 0; i < 4; i++) { box(F, 'glassS', .08, 1, 1.1, s * (w / 2 + .02), 2.2, -d / 2 + 3 + i * (d - 6) / 3, '#3a5064'); box(F, 'plain', .12, .1, 1.4, s * (w / 2 + .03), 2.1, -d / 2 + 3 + i * (d - 6) / 3, '#f2ece0'); box(F, 'plain', .12, .1, 1.4, s * (w / 2 + .03), 3.2, -d / 2 + 3 + i * (d - 6) / 3, '#f2ece0'); } } box(F, 'plain', 1.7, 1.7, .1, 0, h + .5, d / 2 + .06, '#f2ece0'); box(F, 'plain', 1.4, 1.4, .1, 0, h + .65, d / 2 + .09, '#3a2018'); return F; };
    E.silo = (x, z, y, h, c) => { const F = frame(x, z, 0, y); h = h || 13; geo(F, 'corr', new THREE.CylinderGeometry(2.6, 2.6, h, 28), 0, h / 2, 0, c || '#c9d0d6'); for (let i = 0; i < h / 1.6; i++) geo(F, 'metal', new THREE.TorusGeometry(2.62, .04, 6, 32), 0, .8 + i * 1.6, 0, '#a4acb3', 0, Math.PI / 2); geo(F, 'metal', new THREE.SphereGeometry(2.62, 24, 10, 0, TAU, 0, Math.PI / 2), 0, h, 0, '#b4bcc3', 0, 0, 0, 1, .6, 1); for (let i = 0; i < h / .4; i++) box(F, 'metal', .45, .03, .03, 0, .4 + i * .4, 2.72, '#6a7278'); for (const s of [-.24, .24]) box(F, 'metal', .035, h, .035, s, 0, 2.72, '#6a7278'); collider(F, 4.8, h + 1.4, 4.8, 0, 0, 0, 'wall'); };
    E.tractor = (x, z, yaw, y, c) => { const F = frame(x, z, yaw, y), P = c || '#2f8a3a'; box(F, 'paint', .8, .75, 1.7, 0, .75, .95, P); box(F, 'paint', .74, .12, 1.6, 0, 1.5, .95, P); box(F, 'plain', .7, .6, .05, 0, .82, 1.82, '#22262a'); for (const s of [-1, 1]) { box(F, 'glow', .16, .14, .03, s * .24, 1.2, 1.85, '#fff4d0'); geo(F, 'plain', new THREE.CylinderGeometry(.8, .8, .42, 26), s * .85, .8, -.55, '#1b1b1c', 0, 0, Math.PI / 2); geo(F, 'paint', new THREE.CylinderGeometry(.45, .45, .44, 18), s * .85, .8, -.55, '#f2c230', 0, 0, Math.PI / 2); geo(F, 'plain', new THREE.CylinderGeometry(.42, .42, .26, 20), s * .62, .42, 1.4, '#1b1b1c', 0, 0, Math.PI / 2); geo(F, 'paint', new THREE.CylinderGeometry(.23, .23, .28, 14), s * .62, .42, 1.4, '#f2c230', 0, 0, Math.PI / 2); for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; box(F, 'plain', .42, .08, .1, s * .85, .76 + Math.cos(a) * .8, -.55 + Math.sin(a) * .8, '#151516', { rx: a }); } geo(F, 'paint', new THREE.TorusGeometry(.88, .09, 6, 16, 2.4), s * .85, .85, -.55, P, Math.PI / 2, 0, .4); for (const b of [-.95, .05]) box(F, 'plain', .06, 1.2, .06, s * .5, 1.5, b, '#1d2125'); } box(F, 'paint', 1.25, .09, 1.35, 0, 2.7, -.45, P); box(F, 'glass', 1, 1.1, .03, 0, 1.55, .07, '#bcd4e0'); box(F, 'plain', .5, .12, .45, 0, 1.25, -.55, '#1a1a1a'); box(F, 'plain', .5, .5, .1, 0, 1.35, -.8, '#1a1a1a'); geo(F, 'metal', new THREE.CylinderGeometry(.04, .04, .9, 10), .3, 2, 1.1, '#2a2a2a'); collider(F, 1.9, 2.6, 3.4, 0, 0, .3, 'car'); };
    E.trough = (x, z, yaw, y) => { const F = frame(x, z, yaw, y); box(F, 'stone', 2.4, .55, .8, 0, 0, 0, '#c8c2b4', { uv: 1.2 }); box(F, 'glassS', 2.1, .02, .55, 0, .5, 0, '#4a88a0'); };
    E.crops = (x, z, w, d, yaw, kind) => { const F = frame(x, z, yaw || 0, 0), n = Math.round(d / 1.1); B.pave([[...F.at(-w / 2, 0, 0)].filter((_, i) => i !== 1), [...F.at(w / 2, 0, 0)].filter((_, i) => i !== 1)], d / 2); for (let i = 0; i < n; i++) { const lz = -d / 2 + (i + .5) * d / n, m = Math.ceil(w / 5); for (let k = 0; k < m; k++) { const lx = -w / 2 + (k + .5) * w / m, p = F.at(lx, 0, lz), G2 = frame(p[0], p[2], yaw || 0); box(G2, 'soil', w / m, .16, .62, 0, -.04, 0, '#ffffff', { uv: 1.5 }); } const L = Math.floor(w / (kind === 'corn' ? .42 : .55)); for (let k = 0; k < L; k++) { const p = F.at(-w / 2 + (k + .5) * w / L, 0, lz); B.crop.push([p[0], p[2], kind || 'cabbage']); } } };
    /* poço, espantalho, lenha */
    E.well = (x, z, y) => { const F = frame(x, z, 0, y); geo(F, 'rubble', new THREE.CylinderGeometry(1, 1.05, .95, 18, 1, true), 0, .47, 0, '#ffffff', 0, 0, 0); geo(F, 'stone', new THREE.TorusGeometry(1, .13, 8, 22), 0, .95, 0, '#cfc8ba', 0, Math.PI / 2); geo(F, 'glassS', new THREE.CircleGeometry(.95, 20), 0, .5, 0, '#22404c', 0, -Math.PI / 2); for (const s of [-1, 1]) box(F, 'wood', .13, 2.3, .13, s * .95, 0, 0, '#8a6a4a', { uv: 1 }); geo(F, 'tiles', K().gableGeo(2.6, 1.8, .7, .1), 0, 2.3, 0, '#b8583a'); geo(F, 'wood', new THREE.CylinderGeometry(.09, .09, 1.9, 10), 0, 1.8, 0, '#a07a50', 0, 0, Math.PI / 2); geo(F, 'metal', new THREE.CylinderGeometry(.16, .13, .28, 12), 0, 1.25, 0, '#8d959c'); collider(F, 2, 1, 2, 0, 0, 0, 'low'); };
    E.logs = (x, z, yaw, y) => { const F = frame(x, z, yaw, y); for (let r = 0; r < 4; r++) for (let i = 0; i < 9 - r; i++) { geo(F, 'bark', new THREE.CylinderGeometry(.12, .12, .55, 10), -1.05 + i * .25 + r * .125, .13 + r * .215, 0, pick(['#8a6444', '#7a5638', '#9a7250']), 0, Math.PI / 2, 0); geo(F, 'plain', new THREE.CircleGeometry(.105, 10), -1.05 + i * .25 + r * .125, .13 + r * .215, .277, '#d8b888'); } };
    E.scarecrow = (x, z, y) => { const F = frame(x, z, R() * 6, y); box(F, 'wood', .07, 1.9, .07, 0, 0, 0, '#8a6a4a'); box(F, 'wood', 1.5, .06, .06, 0, 1.35, 0, '#8a6a4a'); box(F, 'cloth', .5, .65, .2, 0, .8, 0, '#b8402e'); for (const s of [-1, 1]) box(F, 'cloth', .5, .16, .14, s * .45, 1.29, 0, '#b8402e'); geo(F, 'straw', new THREE.SphereGeometry(.17, 12, 9), 0, 1.68, 0, '#ffffff'); geo(F, 'straw', new THREE.CylinderGeometry(.32, .32, .02, 16), 0, 1.8, 0, '#e8c868'); geo(F, 'straw', new THREE.ConeGeometry(.17, .28, 12), 0, 1.93, 0, '#e8c868'); };
    /* ── castelo ── */
    E.tower = (x, z, r, h, y, o) => { o = o || {}; const F = frame(x, z, 0, y); geo(F, 'rubble', B.uvCyl(r, r * 1.12, h, 24, 1.7), 0, h / 2 - .4, 0, o.c || '#ffffff'); geo(F, 'rubble', B.uvCyl(r * 1.16, r * 1.04, 1.1, 24, 1.7), 0, h + .2, 0, o.c || '#ffffff'); geo(F, 'stone', new THREE.CylinderGeometry(r * 1.1, r * 1.1, .15, 24), 0, h + .72, 0, '#c4bcac'); const n = Math.round(r * 3.4); for (let i = 0; i < n; i++) { const a = i / n * TAU; box(F, 'rubble', r * 1.16 * TAU / n * .56, 1.1, .45, Math.sin(a) * r * 1.06, h + .75, Math.cos(a) * r * 1.06, o.c || '#ffffff', { ry: a, uv: 1.7 }); } for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + .4; box(F, 'plain', .16, 1.3, .12, Math.sin(a) * r * 1.05, h * (.35 + (i % 3) * .2), Math.cos(a) * r * 1.05, '#16161a', { ry: a }); } if (o.roof) { geo(F, 'tiles', new THREE.ConeGeometry(r * 1.32, r * 2, 24), 0, h + 2.6 + r, 0, o.roof); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; box(F, 'wood', .16, 2, .16, Math.sin(a) * r * .98, h + .7, Math.cos(a) * r * .98, '#6a4a32'); } } collider(F, r * 1.9, h + .7, r * 1.9, 0, 0, 0, 'wall'); if (o.roof) collider(F, r * 1.6, r * 1.7, r * 1.6, 0, h + 2.6, 0, 'wall'); };
    E.rampart = (pts, h, t, y, o) => { o = o || {}; for (let i = 0; i < pts.length - 1; i++) { const [ax, az] = pts[i], [bx, bz] = pts[i + 1], L = Math.hypot(bx - ax, bz - az), yaw = Math.atan2(bx - ax, bz - az) - Math.PI / 2, F = frame((ax + bx) / 2, (az + bz) / 2, yaw, y); box(F, 'rubble', L, h + 1.5, t, 0, -1.5, 0, o.c || '#ffffff', { uv: 1.7 }); box(F, 'stone', L, .16, t + .3, 0, h, 0, '#c4bcac', { uv: 2 }); collider(F, L, h + 1.5, t, 0, -1.5, 0, 'wall2'); const n = Math.round(L / 1.9); for (const s of o.both ? [-1, 1] : [o.out || 1]) for (let k = 0; k < n; k++) box(F, 'rubble', L / n * .58, 1, .42, -L / 2 + (k + .5) * L / n, h + .16, s * (t / 2 - .1), o.c || '#ffffff', { uv: 1.7 }); if (o.both !== false && !o.both) box(F, 'wood', L, .06, .06, 0, h + .9, -(o.out || 1) * (t / 2 - .1), '#7a5a3c'); } };
    return E;
  }

  return { lighting, skyMesh, shadows, nrm, cardTex, treeGeo, foliageMat, grass, crops, fauna, herds, petsUpdate, petsScare, BIRDS, rifle, windows, extend, limb };
})();
