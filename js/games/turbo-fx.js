/* ══════════════════════════════════════════════════════════════════
   Prego a Fundo — elementos e efeitos (dez/2026)
   • bónus: escudo, íman, descarga elétrica, pontos a dobrar;
   • argolas que marcam o voo a seguir a cada rampa;
   • faixas turbo na estrada, com arco de luz;
   • sensação de velocidade: riscos de ar em 3D, rastos dos farolins,
     onda do nitro, postes refletores à beira da estrada;
   • qualidade automática (telemóveis lentos).
══════════════════════════════════════════════════════════════════ */
const TurboFX = (function () {
  'use strict';
  const TAU = Math.PI * 2, clamp = (v, a, b) => (v < a ? a : v > b ? b : v), lerp = (a, b, t) => a + (b - a) * t, damp = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * dt)), rand = (a, b) => a + Math.random() * (b - a);
  const wrapD = (M, a, b) => { let d = a - b; const L = M.L; if (d > L / 2) d -= L; if (d < -L / 2) d += L; return d; };
  const KIND = {
    sh: { n: 'ESCUDO', s: 'aguenta um despiste', c: '#3ad8ff', T: 14 },
    mag: { n: 'ÍMAN', s: 'puxa o nitro até ti', c: '#ff4a7a', T: 11 },
    emp: { n: 'DESCARGA', s: 'desliga quem está perto', c: '#ffe23a', T: 0 },
    x2: { n: 'A DOBRAR', s: 'pontos e nitro ×2', c: '#ffa62a', T: 12 },
  };
  const KEYS = Object.keys(KIND);

  /* ════════════ qualidade ════════════
     0 = computador · 1 = telemóvel · 2 = leve · 3 = mínimo */
  const QK = 'prego:q', savedQ = () => { try { return clamp(+localStorage.getItem(QK) || 0, 0, 3); } catch (e) { return 0; } }, saveQ = q => { try { localStorage.setItem(QK, q); } catch (e) {} };
  const startQ = () => Math.max(Arcade3D.coarse() ? 1 : 0, savedQ());
  function governor(q0) {
    const g = { q: q0, last: 0, slow: 0, bad: 0, n: 0, sum: 0, cnt: 0, wait: 0 };
    const RES = [1, .92, .66, .48]; g.apply = () => Arcade3D.resScale(RES[g.q]); g.apply();
    g.down = () => { if (g.q >= 3) return; g.q++; g.slow = g.bad = 0; g.wait = 20; saveQ(g.q); g.apply(); };
    /* mede o tempo real entre imagens (o dt do jogo vem limitado e esconde a lentidão) */
    g.tick = () => { const now = performance.now(), dt = now - g.last; g.last = now; if (document.hidden || dt > 4000 || !g.n++) { g.slow = 0; return; } g.sum += Math.min(dt, 400); g.cnt++; if (g.wait > 0) { g.wait--; return; } g.bad = dt > 110 ? g.bad + 1 : Math.max(0, g.bad - 1); g.slow = dt > 36 ? g.slow + 1 : Math.max(0, g.slow - 1.5); if (g.bad >= 4 || g.slow > 30) g.down(); };
    /* sessão folgada: da próxima vez tenta-se um nível acima */
    g.end = () => { if (g.cnt > 900 && g.sum / g.cnt < 18 && savedQ()) saveQ(Math.max(0, savedQ() - 1)); };
    return g;
  }

  /* reflexos dos candeeiros na chapa (uniforms partilhados por todos os carros) */
  const sweep = () => ({ uSwO: { value: new THREE.Vector4() }, uSwF: { value: new THREE.Vector3(1, 0, 0) }, uSwC: { value: new THREE.Color(0, 0, 0) } });

  function create(G) {
    const w = G.w, M = w.main, r3 = G.r3, scene = r3.scene, env = r3.env, W = SkyAceWorld, M4 = W.M4, night = r3.night, coarse = r3.coarse, R = W.rng(G.L.i * 7 + (G.chase ? 101 : 3)), q = {}, m4 = new THREE.Matrix4(), v3 = new THREE.Vector3(), v3b = new THREE.Vector3(), qt = new THREE.Quaternion(), eu = new THREE.Euler(), one = new THREE.Vector3(1, 1, 1), zero = new THREE.Matrix4().makeScale(0, 0, 0), col = new THREE.Color();
    const uT = { value: 0 }, near = (s, a, b) => M.gaps.some(g => wrapD(M, s, g.a) > -a && wrapD(M, s, g.b) < b), nearR = (s, a, b) => M.ramps.some(r => wrapD(M, s, r.a) > -a && wrapD(M, s, r.a + r.len) < b), tun = s => !!w.zoneAt(M.wrap(s), 'tunnel');
    const inst = (g, m, n) => { const im = new THREE.InstancedMesh(g, m, Math.max(1, n)); im.frustumCulled = false; im.instanceMatrix.setUsage(THREE.DynamicDrawUsage); for (let i = 0; i < im.count; i++) im.setMatrixAt(i, zero); scene.add(im); return im; };

    /* ── bónus ── */
    const ex = (pts, d) => { const s = new THREE.Shape(); pts.forEach((p, i) => (i ? s.lineTo(p[0], p[1]) : s.moveTo(p[0], p[1]))); const g = new THREE.ExtrudeGeometry(s, { depth: d || .16, bevelEnabled: true, bevelSize: .04, bevelThickness: .04, bevelSegments: 2 }); g.translate(0, 0, -(d || .16) / 2); return g; };
    const shield = [], star = []; for (let i = 0; i <= 10; i++) { const u = i / 10; shield.push([-.5 + u, .5 - Math.sin(u * Math.PI) * -.08]); } for (let i = 0; i <= 10; i++) { const u = i / 10; shield.push([.5 * (1 - Math.pow(u, 2.2)), .5 - u * 1.15]); } for (let i = 9; i >= 0; i--) { const u = i / 10; shield.push([-.5 * (1 - Math.pow(u, 2.2)), .5 - u * 1.15]); } for (let i = 0; i < 10; i++) { const a = i / 10 * TAU + Math.PI / 2, r = i % 2 ? .27 : .62; star.push([Math.cos(a) * r, Math.sin(a) * r]); }
    const arc = new THREE.TorusGeometry(.36, .13, 8, 20, Math.PI), ICON = {
      sh: W.mergeGeos([[ex(shield), KIND.sh.c, M4(0, 0, 0)], [ex([[-.09, .3], [.09, .3], [.09, -.3], [-.09, -.3]], .3), '#ffffff', M4(0, 0, 0)], [ex([[-.28, .16], [.28, .16], [.28, 0], [-.28, 0]], .3), '#ffffff', M4(0, 0, 0)]]),
      mag: W.mergeGeos([[arc, '#ff2a4a', M4(0, .08, 0)], [new THREE.CylinderGeometry(.13, .13, .3, 12), '#ff2a4a', M4(-.36, -.06, 0)], [new THREE.CylinderGeometry(.13, .13, .3, 12), '#ff2a4a', M4(.36, -.06, 0)], [new THREE.CylinderGeometry(.135, .135, .2, 12), '#f4f6fa', M4(-.36, -.3, 0)], [new THREE.CylinderGeometry(.135, .135, .2, 12), '#f4f6fa', M4(.36, -.3, 0)]]),
      emp: W.mergeGeos([[ex([[.12, .66], [-.36, -.06], [-.04, -.06], [-.14, -.66], [.36, .1], [.04, .1]]), KIND.emp.c, M4(0, 0, 0)]]),
      x2: W.mergeGeos([[ex(star), KIND.x2.c, M4(0, 0, 0)]]),
    };
    const items = [], N = Math.max(4, Math.round(M.L / 430)), off = Math.floor(R() * 4); for (let i = 0; i < N; i++) { let s = M.wrap(G.start + (i + .62) / N * M.L), k = 0; while ((near(s, 60, 50) || nearR(s, 30, 70)) && k++ < 20) s = M.wrap(s + 20); const kd = KEYS[(i + off) % 4], d = [-5.2, 0, 5.2][Math.floor(R() * 3)]; M.at(s, d, q); items.push({ k: kd, s, d, x: q.x, y: q.y + 1.35, z: q.z, off: 0 }); }
    const im = {}; KEYS.forEach(k => { const L = items.filter(o => o.k === k); L.forEach((o, i) => (o.i = i)); im[k] = inst(ICON[k], new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .25, metalness: .25, envMap: env, emissive: KIND[k].c, emissiveIntensity: .45 }), L.length); });
    const bubble = new THREE.ShaderMaterial({ uniforms: { t: uT }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexShader: 'varying vec3 c; varying float f; uniform float t; void main(){ vec4 p = instanceMatrix * vec4(position, 1.); vec4 mv = modelViewMatrix * p; vec3 n = normalize(mat3(modelViewMatrix) * mat3(instanceMatrix) * normal); f = pow(1. - abs(dot(n, normalize(-mv.xyz))), 2.2); c = instanceColor; gl_Position = projectionMatrix * mv; }', fragmentShader: 'varying vec3 c; varying float f; void main(){ gl_FragColor = vec4(c * (f * 1.5 + .07), 1.); }' });
    const beam = new THREE.ShaderMaterial({ uniforms: { t: uT }, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, vertexShader: 'varying vec3 c; varying float h; void main(){ c = instanceColor; h = uv.y; gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.); }', fragmentShader: 'varying vec3 c; varying float h; uniform float t; void main(){ gl_FragColor = vec4(c * pow(1. - h, 1.8) * (.34 + .08 * sin(t * 6. - h * 14.)), 1.); }' });
    const bub = inst(new THREE.SphereGeometry(1.05, 20, 14), bubble, items.length), bea = inst(new THREE.CylinderGeometry(.5, .85, 7, 16, 1, true).translate(0, 3.5, 0), beam, items.length); items.forEach((o, i) => { col.set(KIND[o.k].c); bub.setColorAt(i, col); bea.setColorAt(i, col); });

    /* ── argolas: seguem a trajetória prevista de quem vem lançado ── */
    const rings = [], ringG = new THREE.TorusGeometry(2.55, .13, 8, 36), ringM = new THREE.MeshStandardMaterial({ color: '#ffc83a', emissive: '#ff9a10', emissiveIntensity: 1.1, roughness: .25, metalness: .7, envMap: env });
    M.ramps.forEach((r, i) => { const d = r.full ? [-3.4, 3.4, 0][i % 3] : r.d; for (let k = 0; k < 3; k++) rings.push({ r, k, d, off: 0, s: 0, x: 0, y: 0, z: 0, yaw: 0, set: 0 }); }); const ringI = inst(ringG, ringM, rings.length);
    function arc3(r, v) { const e = r.a + r.len, y0 = M.surf(e - .05, r.d), sl = clamp((y0 - M.surf(e - 1.05, r.d)) / 1, .05, .5), vy = Math.min(17, sl * v), T = (vy + Math.sqrt(vy * vy + 2 * 17.5 * 2.2)) / 17.5; return { e, y0, vy, T }; }
    function ringPut(o, v, k) { const a = arc3(o.r, v), t = a.T * [.24, .5, .76][o.k], s = a.e + v * t; /* no ar o carro segue quase a direito: as argolas também */ M.at(a.e, o.d, q); const X0 = q.x + q.tx * v * t, Z0 = q.z + q.tz * v * t; M.at(s, o.d, q); q.x = lerp(X0, q.x, .36); q.z = lerp(Z0, q.z, .36); const y = a.y0 + a.vy * t - .5 * 17.5 * t * t + .75; if (!o.set || k >= 1) { o.x = q.x; o.y = y; o.z = q.z; o.s = M.wrap(s); o.set = 1; } else { o.x = lerp(o.x, q.x, k); o.y = lerp(o.y, y, k); o.z = lerp(o.z, q.z, k); o.s = M.wrap(s); } o.yaw = -Math.atan2(q.tz, q.tx) + Math.PI / 2; }
    rings.forEach(o => ringPut(o, G.P.spec.top, 1));

    /* ── faixas turbo ── */
    const pads = []; M.gaps.forEach(g => pads.push({ s: M.wrap(g.a - 175), d: 0, w: 7, len: 16 })); { const n = Math.round(M.L / 620); for (let i = 0; i < n; i++) { let s = M.wrap(G.start + (i + .3) / n * M.L), k = 0; while ((near(s, 260, 60) || nearR(s, 45, 60) || Math.abs(M.curv(s + 20)) > .0045 || items.some(o => Math.abs(wrapD(M, o.s, s)) < 25)) && k++ < 26) s = M.wrap(s + 18); if (k < 26) pads.push({ s, d: [-4.2, 4.2, 0][i % 3], w: 3.8, len: 14 }); } }
    { const P = [], U = [], I = []; pads.forEach(p => { const n = 8; for (let i = 0; i <= n; i++) for (const e of [-1, 1]) { M.at(p.s + p.len * i / n, p.d + e * p.w / 2, q); P.push(q.x, q.y + .05, q.z); U.push((e + 1) / 2 * p.w / 3.8, i / n * p.len); } const b = P.length / 3 - (n + 1) * 2; for (let i = 0; i < n; i++) { const a = b + i * 2; I.push(a, a + 1, a + 2, a + 2, a + 1, a + 3); } });
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: { t: uT }, transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4, vertexShader: 'varying vec2 u; void main(){ u = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'varying vec2 u; uniform float t; void main(){ float x = abs(fract(u.x) - .5) * 2.; float k = fract((u.y + x * 1.3) / 2.6 - t * 1.7); float a = smoothstep(.42, .5, k) * smoothstep(1., .92, k) * smoothstep(.95, .86, x); float e = smoothstep(.9, .95, x); vec3 c = mix(vec3(.05, .55, 1.), vec3(.6, 1., 1.), a); gl_FragColor = vec4(c * (.5 + a * 1.5 + e), .4 + a * .55 + e * .5); }' })); m.frustumCulled = false; m.renderOrder = 1; scene.add(m); }
    /* arco de luz por cima de cada faixa (fora dos túneis) */
    { const L = pads.filter(p => !tun(p.s) && !w.zoneAt(M.wrap(p.s), 'bridge')), g = W.mergeGeos([[new THREE.TorusGeometry(1, .017, 6, 40, Math.PI), '#ffffff', M4(0, 0, 0)]]), a = inst(g, new THREE.MeshBasicMaterial({ color: new THREE.Color('#38c8ff').multiplyScalar(night ? 1.6 : 1.25), toneMapped: false }), L.length * 2); L.forEach((p, i) => { for (const e of [0, 1]) { M.at(p.s + p.len * (.2 + e * .6), 0, q); const h = M.half(p.s) + 1.6; a.setMatrixAt(i * 2 + e, m4.compose(v3.set(q.x, q.y - .2, q.z), qt.setFromEuler(eu.set(0, -Math.atan2(q.tz, q.tx) + Math.PI / 2, 0)), v3b.set(h, h * .8, h))); } }); }

    /* ── postes refletores: o que mais dá noção de velocidade é o que passa perto ── */
    { const L = []; w.paths.forEach((p, pi) => { if (pi) return; const sk = w.openAt(pi), st = coarse ? 22 : 15; for (let s = 6; s < p.L; s += st) { if (tun(s) || near(s, 6, 6)) continue; for (const e of [-1, 1]) { p.at(s, 0, q); if (sk(s, q, p.half(s), e)) continue; p.at(s, e * (p.half(s) + .42), q); L.push([q.x, q.y, q.z, -Math.atan2(q.tz, q.tx), e]); } } });
      const g = W.mergeGeos([[new THREE.BoxGeometry(.07, 1.02, .13), '#eef0ee', M4(0, .51, 0)], [new THREE.BoxGeometry(.075, .2, .135), '#17191d', M4(0, .82, 0)]]), r = new THREE.BoxGeometry(.03, .13, .1); r.translate(-.05, .82, 0); const a = inst(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .6, envMap: env, envMapIntensity: .4 }), L.length), b = inst(r, new THREE.MeshBasicMaterial({ toneMapped: false }), L.length); L.forEach((o, i) => { m4.makeRotationY(o[3]).setPosition(o[0], o[1], o[2]); a.setMatrixAt(i, m4); b.setMatrixAt(i, m4); b.setColorAt(i, col.set(o[4] > 0 ? '#ffb02a' : '#ffffff').multiplyScalar(night ? 1.5 : 1)); }); a.receiveShadow = true; }

    /* ── riscos de ar ── */
    const wn = coarse ? 130 : 260, wP = [], wE = []; for (let i = 0; i < wn; i++) { const a = [Math.random(), Math.random(), Math.random()]; wP.push(...a, ...a); wE.push(0, 1); } const wg = new THREE.BufferGeometry(); wg.setAttribute('position', new THREE.Float32BufferAttribute(wP, 3)); wg.setAttribute('e', new THREE.Float32BufferAttribute(wE, 1)); const wu = { c: { value: new THREE.Vector3() }, f: { value: new THREE.Vector3(1, 0, 0) }, l: { value: 0 }, a: { value: 0 }, k: { value: new THREE.Color('#fff') } };
    const wind = new THREE.LineSegments(wg, new THREE.ShaderMaterial({ uniforms: wu, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexShader: 'attribute float e; uniform vec3 c, f; uniform float l, a; varying float v; void main(){ vec3 B = vec3(54., 15., 54.); vec3 p = mod(position * B - c, B) - B * .5; p.y += 5.5; vec3 r = p - f * dot(p, f); float d = length(r - vec3(0., .4, 0.)); p += c + f * e * l; v = a * smoothstep(2.4, 5., d) * smoothstep(27., 15., length(p - c)) * (e < .5 ? 0. : 1.); gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }', fragmentShader: 'varying float v; uniform vec3 k; void main(){ gl_FragColor = vec4(k * v, 1.); }' })); wind.frustumCulled = false; wind.renderOrder = 9; scene.add(wind);

    /* ── rastos dos farolins ── */
    const TN = 30, tp = new Float32Array(TN * 2 * 2 * 3), ta = new Float32Array(TN * 4), tg = new THREE.BufferGeometry(), ti = []; for (let s = 0; s < 2; s++) for (let i = 0; i < TN - 1; i++) { const b = (s * TN + i) * 2; ti.push(b, b + 1, b + 2, b + 2, b + 1, b + 3); } tg.setAttribute('position', new THREE.BufferAttribute(tp, 3).setUsage(THREE.DynamicDrawUsage)); tg.setAttribute('a', new THREE.BufferAttribute(ta, 1).setUsage(THREE.DynamicDrawUsage)); tg.setIndex(ti); const tu = { k: { value: new THREE.Color('#ff2436') } }, trail = new THREE.Mesh(tg, new THREE.ShaderMaterial({ uniforms: tu, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, vertexShader: 'attribute float a; varying float v; void main(){ v = a; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'varying float v; uniform vec3 k; void main(){ gl_FragColor = vec4(mix(k, vec3(1.), v * .35) * v, 1.); }' })); trail.frustumCulled = false; trail.renderOrder = 6; scene.add(trail); const hist = [[], []];

    /* ── ondas (nitro na vertical, descarga no chão) ── */
    const waves = [0, 1, 2].map(() => { const u = { k: { value: new THREE.Color('#fff') }, a: { value: 0 } }, o = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, vertexShader: 'varying vec2 u; void main(){ u = uv * 2. - 1.; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'varying vec2 u; uniform vec3 k; uniform float a; void main(){ float r = length(u); float w = smoothstep(.62, .9, r) * smoothstep(1., .93, r); gl_FragColor = vec4(k * (w * .85 + smoothstep(1., .2, r) * .08 * step(r, 1.)) * a, 1.); }' })); o.frustumCulled = false; o.renderOrder = 7; o.visible = false; scene.add(o); return { o, u, t: 9, T: 1, r: 1, v: null }; });
    function wave(x, y, z, yaw, flat, r, c, T, vel) { const e = waves.find(e => e.t >= e.T) || waves[0]; e.t = 0; e.T = T || .5; e.r = r; e.vel = vel; e.u.k.value.set(c); e.o.position.set(x, y, z); e.o.rotation.set(flat ? -Math.PI / 2 : 0, flat ? 0 : yaw, 0); e.o.visible = true; }

    /* ── bolha do escudo à volta do carro ── */
    const shu = { t: uT, a: { value: 0 } }, sph = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 18), new THREE.ShaderMaterial({ uniforms: shu, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexShader: 'varying float f; varying vec3 p; void main(){ p = position; vec4 mv = modelViewMatrix * vec4(position, 1.); f = 1. - abs(dot(normalize(normalMatrix * normal), normalize(-mv.xyz))); gl_Position = projectionMatrix * mv; }', fragmentShader: 'varying float f; varying vec3 p; uniform float t, a; void main(){ vec2 h = vec2(atan(p.z, p.x) * 5., p.y * 7.); h.x += step(.5, fract(h.y * .5)) * .5; vec2 g = abs(fract(h) - .5); float e = smoothstep(.42, .5, max(g.x, g.y)); float b = smoothstep(.12, 0., abs(fract(p.y * .5 + t * .7) - .5)); gl_FragColor = vec4(vec3(.15, .75, 1.) * (pow(f, 2.4) * 1.1 + e * .12 + b * .1) * a, 1.); }' })); sph.scale.set(2.9, 1.35, 1.65); sph.position.y = .62; sph.visible = false; sph.renderOrder = 8; G.P.g.userData.inner.add(sph);

    const fx = {
      items, rings, pads, KIND, wave,
      /* recolher bónus, argolas e faixas; devolve eventos ao jogo */
      step(dt, ev) {
        const P = G.P, t = uT.value = G.t, live = G.live && !G.done && P.crash <= 0;
        items.forEach((o, i) => {
          if (o.off > 0) o.off -= dt; const ds = P.path ? 999 : wrapD(M, o.s, P.s); if (o.off > 0 || Math.abs(ds) > 420) { if (o.vis !== 0) { o.vis = 0; im[o.k].setMatrixAt(o.i, zero); bub.setMatrixAt(i, zero); bea.setMatrixAt(i, zero); } return; } o.vis = 1;
          if (live && Math.abs(ds) < Math.max(2.6, P.v * dt) && Math.abs(o.d - P.d) < 2.2 && P.y - o.y < 2) { o.off = 20; ev.item(o.k, o); return; }
          const y = o.y + Math.sin(t * 2.4 + i) * .12; m4.makeRotationY(t * 2.2 + i).setPosition(o.x, y, o.z); im[o.k].setMatrixAt(o.i, m4); bub.setMatrixAt(i, m4.makeScale(1 + Math.sin(t * 5) * .03, 1 + Math.sin(t * 5) * .03, 1 + Math.sin(t * 5) * .03).setPosition(o.x, y, o.z)); bea.setMatrixAt(i, m4.makeTranslation(o.x, o.y - 1.3, o.z));
        }); KEYS.forEach(k => (im[k].instanceMatrix.needsUpdate = true)); bub.instanceMatrix.needsUpdate = bea.instanceMatrix.needsUpdate = true;
        rings.forEach((o, i) => {
          if (o.off > 0) { o.off -= dt; if (o.off > 0) { ringI.setMatrixAt(i, zero); return; } o.got = 0; }
          if (!P.air && !P.path) { const a = wrapD(M, o.r.a + o.r.len, P.s); if (a > 0 && a < 110) ringPut(o, Math.max(38, P.v), 1 - Math.exp(-6 * dt)); }
          const ds = P.path ? 999 : wrapD(M, o.s, P.s); if (live && P.air && Math.abs(ds) < Math.max(3, P.v * dt * 1.2) && Math.hypot(o.x - P.x, o.z - P.z, (o.y - P.y - .6) * 1.1) < Math.max(3.4, P.v * dt * 1.4)) { o.off = 14; const n = rings.filter(e => e.r === o.r && e.off > 0).length; ev.ring(n, o); ringI.setMatrixAt(i, zero); return; }
          if (Math.abs(ds) > 520) { ringI.setMatrixAt(i, zero); return; } ringI.setMatrixAt(i, m4.compose(v3.set(o.x, o.y, o.z), qt.setFromEuler(eu.set(0, o.yaw, 0)), v3b.setScalar(1 + Math.sin(t * 5 - o.k) * .035)));
        }); ringI.instanceMatrix.needsUpdate = true; ringM.emissiveIntensity = (night ? 1.3 : .9) + Math.sin(t * 6) * .25;
        for (const p of pads) { const on = (s, d) => { const u = wrapD(M, s, p.s); return u > -1 && u < p.len + 2 && Math.abs(d - p.d) < p.w / 2 + .5; }; if (live && !P.path && !P.air && on(P.s, P.d)) { if (!p.on) { p.on = 1; ev.pad(p); } } else p.on = 0; for (const e of G.cars) if (!e.off && !e.wr && e.kind === 'rival' && on(e.s, e.d) && !e.nit) e.nit = .7; }
      },
      look(dt, cam) {
        const P = G.P, q0 = G.gov.q, gl = P.nit ? ['', '#ff8a2a', '#3aa8ff', '#b06aff'][P.nitLv] : P.bst > 0 ? '#3ad8ff' : null, nit = P.nit ? .6 + P.nitLv * .2 : P.bst > 0 ? .6 : 0;
        fx.n = damp(fx.n || 0, nit, 6, dt); const sp = G.live && !G.done && P.crash <= 0 ? clamp((P.v - 44) / 46, 0, 1) : 0; wind.visible = !G.api.reduced && q0 < 3 && sp > .02; if (wind.visible) { wu.c.value.copy(cam.position); wu.f.value.set(Math.cos(P.dir), 0, Math.sin(P.dir)); wu.l.value = P.v * (.03 + fx.n * .05); wu.a.value = (sp * .16 + fx.n * .3) * (night ? .75 : 1); wu.k.value.set('#ffffff'); if (gl) wu.k.value.lerp(col.set(gl), .5); }
        /* rasto: os dois cantos da traseira, em coordenadas do mundo */
        const u = P.g.userData, inn = u.inner; P.g.updateMatrixWorld(true); const on = P.crash > 0 || P.g.visible === false ? 0 : Math.max(fx.n, night ? .32 : 0, P.drift ? .35 : 0); if (gl) tu.k.value.lerp(col.set(gl), .3); else tu.k.value.lerp(col.set('#ff2436'), .1);
        const up = v3b.set(0, 1, 0).transformDirection(inn.matrixWorld); for (let s = 0; s < 2; s++) { const h = hist[s], z = (s ? 1 : -1) * u.t.W * .4; v3.set(-u.X - .04, u.H * .56, z).applyMatrix4(inn.matrixWorld); if (h.length && Math.hypot(h[0][0] - v3.x, h[0][2] - v3.z) > 14) h.length = 0; h.unshift([v3.x, v3.y, v3.z, on, up.x, up.y, up.z]); if (h.length > TN) h.pop(); for (let i = 0; i < TN; i++) { const p = h[Math.min(i, h.length - 1)], k = 1 - i / (TN - 1), wd = .035 + .05 * fx.n, b = (s * TN + i) * 6; for (const e of [0, 1]) { const g = e ? wd : -wd; tp[b + e * 3] = p[0] + p[4] * g; tp[b + e * 3 + 1] = p[1] + p[5] * g; tp[b + e * 3 + 2] = p[2] + p[6] * g; ta[(s * TN + i) * 2 + e] = p[3] * k * k * .9; } } } tg.attributes.position.needsUpdate = tg.attributes.a.needsUpdate = true;
        for (const e of waves) { if (e.t >= e.T) { e.o.visible = false; continue; } e.t += dt; const k = clamp(e.t / e.T, 0, 1); e.o.scale.setScalar(e.r * (.15 + .85 * (1 - Math.pow(1 - k, 2.4)))); e.u.a.value = (1 - k) * (1 - k * .4); if (e.vel) { e.o.position.x += e.vel[0] * dt; e.o.position.z += e.vel[1] * dt; } }
        const sh = P.sh || 0; sph.visible = sh > 0; shu.a.value = sh < 2.5 && Math.sin(G.t * 18) < 0 ? .35 : 1;
        /* luzes da estrada a correr pela chapa */
        const S = G.sw, c = Math.cos(P.dir), s = Math.sin(P.dir), tn = tun(P.sm); S.uSwF.value.set(c, s, 0); S.uSwO.value.set(P.x, P.y + (tn ? 5.4 : 8), P.z, P.prog); fx.sw = damp(fx.sw || 0, tn ? 1 : night ? .55 : 0, 5, dt); S.uSwC.value.set(tn ? '#ffe2b0' : w.def.wet ? '#c8b4ff' : '#ffd8a0').multiplyScalar(fx.sw);
      },
      /* mostrar tudo durante o aquecimento dos shaders e esconder depois */
      hide() { sph.visible = false; wind.visible = false; },
    };
    return fx;
  }
  return { create, governor, startQ, savedQ, saveQ, sweep, KIND };
})();
