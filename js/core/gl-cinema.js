/* ══════════════════════════════════════════════════════════════════
   GLCinema — acabamento de imagem comum às cenas 3D do site (dez/2026):
   oclusão ambiente (as coisas assentam no chão, os recantos escurecem),
   brilho à volta das luzes e uma correção de cor discreta.

     const c = GLCinema.create(THREE, renderer, draw?, { stencil }?);
     c.render(scene, cam, { ao, bloom, thr, vig, sat, con });

   · Funciona com a three.js global dos jogos (r160 UMD) e com a dos
     exploradores (r160 ESM): quem chama passa a sua.
   · A cena é desenhada num alvo com MSAA marcado como XR: no r160 esse alvo
     usa a mesma curva de tons e o mesmo sRGB do ecrã, por isso NÃO compila
     uma segunda versão de cada shader.
   · O raio da oclusão é uma fração do ecrã, não metros: os jogos têm escalas
     muito diferentes (uns em píxeis, outros em metros).
   · O fundo transparente (gradiente CSS atrás do canvas) é preservado.
   · Qualidade 2 = tudo · 1 = só brilho e cor · 0 = desligado. Começa em 1 nos
     ecrãs táteis e desce sozinha se os frames ficarem lentos.
══════════════════════════════════════════════════════════════════ */
const GLCinema = (function () {
  'use strict';
  const VERT = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';
  const LIN = `
    uniform float near, far, ortho; uniform vec2 pxy;
    float vz(float d){ return ortho > 0.5 ? near + d * (far - near) : near * far / (far - d * (far - near)); }
    vec3 vpos(vec2 uv, float z){ vec2 n = (uv * 2.0 - 1.0) * pxy; return vec3(ortho > 0.5 ? n : n * z, -z); }`;
  const DEC = `
    vec3 dec(vec3 c){ return mix(c / 12.92, pow((c + 0.055) / 1.055, vec3(2.4)), step(0.04045, c)); }
    vec3 enc(vec3 c){ return mix(c * 12.92, 1.055 * pow(max(c, vec3(0.0)), vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c)); }`;

  const coarse = () => !!(typeof matchMedia !== 'undefined' && matchMedia('(pointer: coarse)').matches);
  const DEF = { ao: 1, aoR: .035, aoFar: 0, bloom: .35, thr: .82, vig: .16, sat: 1.05, con: 1.04 };

  function create(THREE, ren, draw, o4) {
    const stencil = !!(o4 && o4.stencil);          /* cenas que recortam com o stencil (Buraco) */
    draw = draw || ren.render.bind(ren);
    const mk = (uniforms, frag, defines) => new THREE.ShaderMaterial({ uniforms, vertexShader: VERT, fragmentShader: frag, defines: defines || {}, depthTest: false, depthWrite: false, toneMapped: false, blending: THREE.NoBlending });
    const U = v => ({ value: v });
    const cam3 = () => ({ near: U(1), far: U(100), ortho: U(0), pxy: U(new THREE.Vector2()) });

    const aoMat = mk({ ...cam3(), tDepth: U(null), res: U(new THREE.Vector2()), rad: U(.03), fadeZ: U(1e9) }, `
      uniform sampler2D tDepth; uniform vec2 res; uniform float rad, fadeZ; varying vec2 vUv; ${LIN}
      vec3 at(vec2 uv){ return vpos(uv, vz(texture2D(tDepth, uv).x)); }
      void main(){
        float d = texture2D(tDepth, vUv).x;
        if (d >= 0.99999) { gl_FragColor = vec4(1.0, 60000.0, 0.0, 1.0); return; }
        float z = vz(d); vec3 p = vpos(vUv, z); vec2 px = 1.0 / res;
        /* normal a partir da profundidade: de cada lado escolhe o vizinho mais próximo, para não dobrar nas arestas */
        vec3 r = at(vUv + vec2(px.x, 0.0)) - p, l = p - at(vUv - vec2(px.x, 0.0));
        vec3 t = at(vUv + vec2(0.0, px.y)) - p, b = p - at(vUv - vec2(0.0, px.y));
        vec3 n = normalize(cross(abs(r.z) < abs(l.z) ? r : l, abs(t.z) < abs(b.z) ? t : b));
        float R = rad * (ortho > 0.5 ? pxy.y * 2.0 : z * pxy.y * 2.0), asp = res.y / res.x;
        /* padrão 4×4 desfeito pela média 4×4 da composição */
        vec2 g = mod(floor(gl_FragCoord.xy), 4.0);
        float k = mod(g.x * 5.0 + g.y * 7.0 + g.x * g.y * 3.0, 16.0) / 16.0, a0 = k * 6.2831853, occ = 0.0;
        for (int i = 0; i < NS; i++) {
          float f = (float(i) + 0.35 + k * 0.6) / float(NS), a = a0 + float(i) * 2.39996323;
          vec2 uv = vUv + vec2(cos(a) * asp, sin(a)) * f * f * rad * 1.35;
          vec3 v = at(uv) - p; float vv = dot(v, v), vn = dot(v, n) - 0.0022 * z - 0.02 * R;
          float w = max(0.0, 1.0 - vv / (R * R * 2.4));
          occ += w * max(0.0, vn) / (sqrt(vv) + R * 0.02);
        }
        occ = occ / float(NS) * 2.6 * (1.0 - smoothstep(fadeZ * 0.45, fadeZ, z));
        gl_FragColor = vec4(clamp(1.0 - occ, 0.0, 1.0), min(z, 60000.0), 0.0, 1.0);
      }`, { NS: 12 });

    const brightMat = mk({ tColor: U(null), px: U(new THREE.Vector2()), thr: U(.8) }, `
      uniform sampler2D tColor; uniform vec2 px; uniform float thr; varying vec2 vUv; ${DEC}
      vec3 s(vec2 o){ vec3 c = dec(texture2D(tColor, vUv + o * px).rgb); float m = max(c.r, max(c.g, c.b)); return c * smoothstep(thr, 1.0, m); }
      void main(){ gl_FragColor = vec4((s(vec2(-1.0, -1.0)) + s(vec2(1.0, -1.0)) + s(vec2(-1.0, 1.0)) + s(vec2(1.0, 1.0))) * 0.25, 1.0); }`);
    const downMat = mk({ t: U(null), px: U(new THREE.Vector2()) }, `
      uniform sampler2D t; uniform vec2 px; varying vec2 vUv;
      void main(){ vec3 c = texture2D(t, vUv).rgb * 4.0; c += texture2D(t, vUv - px).rgb + texture2D(t, vUv + px).rgb + texture2D(t, vUv + vec2(px.x, -px.y)).rgb + texture2D(t, vUv - vec2(px.x, -px.y)).rgb; gl_FragColor = vec4(c / 8.0, 1.0); }`);
    const upMat = mk({ t: U(null), add: U(null), px: U(new THREE.Vector2()) }, `
      uniform sampler2D t, add; uniform vec2 px; varying vec2 vUv;
      void main(){ vec2 h = px * 0.5; vec3 c = texture2D(t, vUv + vec2(-px.x, 0.0)).rgb + texture2D(t, vUv + vec2(px.x, 0.0)).rgb + texture2D(t, vUv + vec2(0.0, px.y)).rgb + texture2D(t, vUv - vec2(0.0, px.y)).rgb;
        c += (texture2D(t, vUv + vec2(-h.x, h.y)).rgb + texture2D(t, vUv + h).rgb + texture2D(t, vUv + vec2(h.x, -h.y)).rgb + texture2D(t, vUv - h).rgb) * 2.0; gl_FragColor = vec4(c / 12.0 + texture2D(add, vUv).rgb, 1.0); }`);

    const outMat = mk({ ...cam3(), tColor: U(null), tDepth: U(null), tAO: U(null), tBloom: U(null), aoPx: U(new THREE.Vector2()), aoK: U(1), blK: U(.3), vig: U(0), sat: U(1), con: U(1), rb: U(0) }, `
      uniform sampler2D tColor, tDepth, tAO, tBloom; uniform vec2 aoPx; uniform float aoK, blK, vig, sat, con, rb; varying vec2 vUv; ${LIN} ${DEC}
      void main(){
        vec4 src = texture2D(tColor, vUv);
        /* rasto radial de velocidade (jogos de corridas): só nas margens da imagem */
        if (rb > 0.0) {
          vec2 dr = vUv - vec2(0.5, 0.46); float am = rb * smoothstep(0.12, 0.62, length(dr)); vec3 acc = src.rgb, ws3 = vec3(1.0);
          float jt = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453);
          /* cada cor pesa mais numa ponta do rasto: franja cromática de lente, sem amostras extra */
          for (int i = 1; i < 9; i++) { float q = (float(i) - jt) / 8.0; vec3 w3 = mix(vec3(1.5, 1.0, 0.5), vec3(0.5, 1.0, 1.5), q); acc += textureLod(tColor, vUv - dr * am * q, 0.).rgb * w3; ws3 += w3; }
          src.rgb = acc / ws3;
        }
        vec3 c = dec(src.rgb);
        if (aoK > 0.0) {
          float z = vz(texture2D(tDepth, vUv).x), a = 0.0, ws = 0.0001;
          for (int i = 0; i < 4; i++) for (int j = 0; j < 4; j++) {
            vec2 s = texture2D(tAO, vUv + (vec2(float(i), float(j)) - 1.5) * aoPx).rg;
            float w = max(0.002, 1.0 - abs(s.g - z) / (z * 0.03 + 0.0001)); a += s.r * w; ws += w;
          }
          a = mix(1.0, a / ws, aoK);
          /* os recantos aquecem um pouco em vez de ficarem cinzentos; o que já brilha não escurece */
          float lum = dot(c, vec3(0.2126, 0.7152, 0.0722));
          a = mix(a, 1.0, smoothstep(0.75, 1.0, lum) * 0.6);
          c *= mix(vec3(a), vec3(1.0), (1.0 - a) * vec3(0.10, 0.05, 0.03));
        }
        c += texture2D(tBloom, vUv).rgb * blK;
        c = enc(c);
        float l = dot(c, vec3(0.299, 0.587, 0.114));
        vec3 g = mix(vec3(l), c, sat); g = (g - 0.5) * con + 0.5;
        vec2 q = vUv - 0.5; g *= 1.0 - vig * smoothstep(0.18, 0.62, dot(q, q) * 1.6);
        gl_FragColor = vec4(mix(c, g, src.a), src.a);
      }`);

    const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), outMat); quad.frustumCulled = false;
    const qs = new THREE.Scene(); qs.add(quad);
    const qc = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const pass = (mat, target) => { quad.material = mat; ren.setRenderTarget(target); draw(qs, qc); };

    const sz = new THREE.Vector2(), LV = 4;
    let W = 0, H = 0, rt = null, aoT = null, dn = [], up = [], black = null;
    let q = coarse() ? 1 : 2, locked = false, last = 0, slow = 0, n = 0, jam = 0;
    const okFloat = ren.extensions.get('EXT_color_buffer_float') || ren.extensions.get('EXT_color_buffer_half_float');
    if (!ren.capabilities.isWebGL2 || !okFloat) q = 0;

    function free() { if (rt) { rt.depthTexture.dispose(); rt.dispose(); } if (aoT) aoT.dispose(); dn.concat(up).forEach(t => t.dispose()); rt = aoT = null; dn = []; up = []; W = H = 0; }
    function size(w, h) {
      if (w === W && h === H) return; free(); W = w; H = h;
      const depth = new THREE.DepthTexture(w, h); depth.type = THREE.UnsignedIntType;
      if (stencil) { depth.format = THREE.DepthStencilFormat; depth.type = THREE.UnsignedInt248Type; }
      rt = new THREE.WebGLRenderTarget(w, h, { samples: 4, stencilBuffer: stencil, depthTexture: depth, colorSpace: THREE.SRGBColorSpace });
      rt.texture.internalFormat = 'RGBA8'; rt.isXRRenderTarget = true;
      const o = { type: THREE.HalfFloatType, depthBuffer: false, generateMipmaps: false };
      const t = k => new THREE.WebGLRenderTarget(Math.max(2, Math.ceil(w / k)), Math.max(2, Math.ceil(h / k)), o);
      aoT = t(2); aoT.texture.minFilter = aoT.texture.magFilter = THREE.NearestFilter;
      for (let i = 0; i < LV; i++) { dn.push(t(2 << i)); if (i < LV - 1) up.push(t(2 << i)); }
    }
    function camU(u, cam) {
      u.near.value = cam.near; u.far.value = cam.far; u.ortho.value = cam.isOrthographicCamera ? 1 : 0;
      const e = cam.projectionMatrixInverse.elements; u.pxy.value.set(Math.abs(e[0]), Math.abs(e[5]));
    }
    /* desce a qualidade se, durante ~1,5 s seguidos, os frames passarem de 24 ms */
    function watch() {
      const now = performance.now(), dt = now - last; last = now;
      if (locked || !q || document.hidden || dt > 4000) { slow = jam = 0; return; }
      /* muito lento (menos de 4 imagens/s): vários frames seguidos assim não são um soluço, é a placa que não aguenta */
      if (dt > 250) { slow = 0; if (++jam > 14) { q = 0; jam = 0; free(); } return; }
      jam = 0;
      if (++n < 90) return;                       /* o arranque do jogo não conta */
      slow = dt > 24 ? slow + 1 : Math.max(0, slow - 2);
      if (slow > 55) { q--; slow = 0; n = 0; if (!q) free(); }
    }

    /* o recorte da cena já desenhada: rt → ecrã com acabamento */
    function finish(cam, o) {
      const ao = q > 1 ? o.ao : 0, blo = o.bloom;
      if (ao > 0) {
        const u = aoMat.uniforms; camU(u, cam); u.tDepth.value = rt.depthTexture; u.res.value.set(aoT.width, aoT.height); u.rad.value = o.aoR; u.fadeZ.value = o.aoFar || cam.far * .8;
        pass(aoMat, aoT);
      }
      if (blo > 0) {
        let u = brightMat.uniforms; u.tColor.value = rt.texture; u.px.value.set(.5 / dn[0].width, .5 / dn[0].height); u.thr.value = o.thr; pass(brightMat, dn[0]);
        u = downMat.uniforms; for (let i = 1; i < LV; i++) { u.t.value = dn[i - 1].texture; u.px.value.set(1 / dn[i - 1].width, 1 / dn[i - 1].height); pass(downMat, dn[i]); }
        u = upMat.uniforms; let src = dn[LV - 1]; for (let i = LV - 2; i >= 0; i--) { u.t.value = src.texture; u.add.value = dn[i].texture; u.px.value.set(1 / src.width, 1 / src.height); pass(upMat, up[i]); src = up[i]; }
      }
      const u = outMat.uniforms; camU(u, cam);
      u.tColor.value = rt.texture; u.tDepth.value = rt.depthTexture; u.tAO.value = aoT.texture; u.aoPx.value.set(1 / aoT.width, 1 / aoT.height); u.aoK.value = Math.max(0, ao);
      if (!black) { black = new THREE.DataTexture(new Uint8Array(4), 1, 1); black.needsUpdate = true; }
      u.tBloom.value = blo > 0 ? up[0].texture : black; u.blK.value = blo / LV * 1.6;
      u.rb.value = o.rb || 0; u.vig.value = o.vig; u.sat.value = o.sat; u.con.value = o.con;
      pass(outMat, null);
    }

    const api = {
      get q() { return q; }, set q(v) { q = v; locked = true; if (!q) free(); },
      get active() { return q > 0; },
      watch,
      /* prepara o alvo e devolve-o: a cena é desenhada lá por quem chama */
      begin() { ren.getDrawingBufferSize(sz); size(sz.x, sz.y); return rt; },
      finish(cam, o) { const ac = ren.autoClear, sa = ren.shadowMap.autoUpdate; ren.autoClear = true; ren.shadowMap.autoUpdate = false; finish(cam, Object.assign({}, DEF, o)); ren.autoClear = ac; ren.shadowMap.autoUpdate = sa; },
      render(scene, cam, o) {
        watch();
        if (!q) { ren.setRenderTarget(null); return draw(scene, cam); }
        ren.setRenderTarget(api.begin()); draw(scene, cam); api.finish(cam, o);
      },
      dispose() { free(); [aoMat, brightMat, downMat, upMat, outMat].forEach(m => m.dispose()); quad.geometry.dispose(); if (black) black.dispose(); },
    };
    return api;
  }
  return { create, DEF };
})();
if (typeof window !== 'undefined') window.GLCinema = GLCinema;
