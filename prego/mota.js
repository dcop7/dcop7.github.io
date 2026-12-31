/* Prego a Fundo — motas: lê o modelo da oficina e anima mota e piloto.
   O piloto não tem animações gravadas: em cada imagem as mãos vão aos punhos, os pés aos poisa-pés, e a anca, o tronco e a cabeça
   respondem à inclinação, à travagem, à aceleração, aos saltos e às pancadas. */
import * as THREE from 'three'; import { clarao } from './policia.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), cl = (x, a, b) => x < a ? a : x > b ? b : x, damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt)), lerp = (a, b, t) => a + (b - a) * t;
const ax = V(1), ay = V(0, 1), az = V(0, 0, 1), Q = () => new THREE.Quaternion();
const DIR = V(0, .93, .46), RF = V(0, .32, .74), RT = V(0, .32, -.72), PV = V(0, .42, -.2), eixo = DIR.clone().sub(RF).normalize();
/* ficheiro da oficina: cabeçalho JSON e números inteiros, comprimido */
export const leBin = async u => {
  const r = await fetch(u); if (!r.ok) throw Error(u + ' ' + r.status); let b = await r.arrayBuffer(); const z = new Uint8Array(b);
  if (z[0] === 31 && z[1] === 139) b = await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  const n = new DataView(b).getUint32(0, true), H = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))), o = 4 + n;
  for (const p of H.partes) {
    const g = p.g = new THREE.BufferGeometry(), q = new Uint16Array(b, o + p.p, p.n * 3), P = new Float32Array(p.n * 3); for (let i = 0; i < P.length; i++) P[i] = q[i] * p.e + p.mn[i % 3];
    g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Int8Array(b, o + p.nn, p.n * 4), 4, true));
    for (const [k, a] of [['cor', 'cor'], ['mt', 'mt'], ['jw', 'skinWeight']]) if (p[k] != null) g.setAttribute(a, new THREE.BufferAttribute(new Uint8Array(b, o + p[k], p.n * 4), 4, true));
    if (p.uv != null) g.setAttribute('uv', new THREE.BufferAttribute(new Uint16Array(b, o + p.uv, p.n * 2), 2, true));
    if (p.uvf != null) { const f = new Uint16Array(b, o + p.uvf, p.n * 2), F = new Float32Array(p.n * 2); for (let i = 0; i < F.length; i++) F[i] = f[i] * p.ue + p.u0; g.setAttribute('uvf', new THREE.BufferAttribute(F, 2)); }
    if (p.ji != null) g.setAttribute('skinIndex', new THREE.BufferAttribute(new Uint8Array(b, o + p.ji, p.n * 4), 4));
    g.setIndex(new THREE.BufferAttribute(new (p.i32 ? Uint32Array : Uint16Array)(b, o + p.i, p.ni), 1)); g.computeBoundingSphere();
  }
  return H;
};
/* cor, rugosidade, metal e sombra de contacto vêm nos vértices; `color` do material pinta só onde o modelo o pede */
export const porVertice = m => {
  m.onBeforeCompile = s => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 cor;attribute vec4 mt;varying vec4 vCor;varying vec3 vMt;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvCor=vec4(pow(cor.rgb,vec3(2.2)),cor.a);vMt=mt.rgb;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec4 vCor;varying vec3 vMt;').replace('#include <color_fragment>', 'diffuseColor.rgb=mix(vCor.rgb,diffuse,vCor.a)*mix(.45,1.,vMt.z);')
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=max(vMt.x,.05);').replace('#include <metalnessmap_fragment>', 'float metalnessFactor=vMt.y;')
      .replace('#include <aomap_fragment>', 'reflectedLight.indirectDiffuse*=vMt.z;reflectedLight.indirectSpecular*=mix(vMt.z*vMt.z,1.,.12);\n#ifdef USE_CLEARCOAT\nclearcoatSpecularIndirect*=mix(vMt.z,1.,.2);\n#endif');
  }; m.customProgramCacheKey = () => 'vert' + m.type; return m;
};
export async function motas(u, env) {
  const H = await leBin(u), osso = H.ossos, idx = Object.fromEntries(osso.map((o, i) => [o[0], i]));
  const base = { mec: porVertice(new THREE.MeshStandardMaterial({ envMapIntensity: env })), tinta: porVertice(new THREE.MeshPhysicalMaterial({ clearcoat: 1, clearcoatRoughness: .04, envMapIntensity: env })), vidro: new THREE.MeshPhysicalMaterial({ color: '#18242e', roughness: .04, metalness: .1, transparent: true, opacity: .42, envMapIntensity: env * 1.4, side: THREE.DoubleSide, depthWrite: false }),
    farol: new THREE.MeshStandardMaterial({ color: '#fff', emissive: '#eef6ff', emissiveIntensity: 2.4 }), travao: new THREE.MeshStandardMaterial({ color: '#7a0a08', emissive: '#ff1408', emissiveIntensity: .5 }), laranja: new THREE.MeshStandardMaterial({ color: '#ff8a1a', roughness: .3 }), sirR: new THREE.MeshStandardMaterial({ color: '#8a0c0c', emissive: '#ff1010', emissiveIntensity: .1, roughness: .2 }), sirB: new THREE.MeshStandardMaterial({ color: '#0c2a9a', emissive: '#1550ff', emissiveIntensity: .1, roughness: .2 }) };
  const O = Object.fromEntries(osso.map(([n, a, b]) => [n, [V(...a), V(...b)]])), piv = { rf: RF, rt: RT, dir: DIR, garfo: DIR };
  const cria = cor => {
    const r = new THREE.Group(), N = {}, tom = cor ? new THREE.Color().setRGB(...cor) : new THREE.Color('#fff'), mt = {}, mat = k => mt[k] || (mt[k] = (() => { const m = base[k]; if (!/mec|tinta|travao|sir/.test(k)) return m; const c = m.clone(); c.onBeforeCompile = m.onBeforeCompile; c.customProgramCacheKey = m.customProgramCacheKey; if (/mec|tinta/.test(k)) c.color.copy(tom); return c; })());
    /* chassis: tudo o que a suspensão segura */
    const ch = new THREE.Group(); r.add(ch); const nos = { corpo: ch }; for (const n of ['dir', 'garfo', 'rf', 'rt', 'braco', 'piloto']) nos[n] = new THREE.Group();
    ch.add(nos.dir, nos.braco, nos.piloto); nos.dir.position.copy(DIR); nos.dir.add(nos.garfo); nos.garfo.add(nos.rf); nos.rf.position.copy(RF).sub(DIR); nos.braco.position.copy(PV); nos.braco.add(nos.rt); nos.rt.position.copy(RT).sub(PV);
    const ossos = osso.map(([n, a]) => { const b = new THREE.Bone(); b.position.set(...a); b.name = n; nos.piloto.add(b); return b; }), inv = osso.map(([, a]) => new THREE.Matrix4().makeTranslation(-a[0], -a[1], -a[2])), esq = new THREE.Skeleton(ossos, inv);
    for (const p of H.partes) {
      let m; const M = mat(p.mat); if (p.ji != null) { m = new THREE.SkinnedMesh(p.g, M); m.bind(esq, new THREE.Matrix4()); m.frustumCulled = false; } else m = new THREE.Mesh(p.g, M);
      m.castShadow = m.receiveShadow = p.mat !== 'vidro'; if (p.no === 'braco') m.position.copy(PV).negate(); m.renderOrder = p.mat === 'vidro' ? 2 : 0; nos[p.no].add(m);
    }
    return { r, ch, nos, ossos, mt, W: [], luz: [], sir: [], pil: nos.piloto, p: { lat: 0, trava: 0, acel: 0, pe: 0, olha: 0, zx: 0, sf: 0, vf: 0, st: 0, vt: 0, ab: 0, va: 0, ar: 0, t: Math.random() * 9 } };
  };
  /* referencial de um membro em repouso: direção do osso e lado para onde dobra */
  const m0 = new THREE.Matrix4(), base3 = (d, p, q) => { const z = d.clone().normalize(), x = p.clone().addScaledVector(z, -p.dot(z)).normalize(), y = z.clone().cross(x); m0.makeBasis(x, y, z); return q.setFromRotationMatrix(m0); };
  const REP = {}; for (const s of ['E', 'D']) for (const [a, b] of [['braco', 'ante'], ['coxa', 'perna']]) { const A = O[a + s], B = O[b + s], pol = A[1].clone().sub(A[0].clone().lerp(B[1], A[0].distanceTo(A[1]) / (A[0].distanceTo(A[1]) + B[0].distanceTo(B[1])))); REP[a + s] = { pol: pol.clone().normalize(), l1: A[0].distanceTo(A[1]), l2: B[0].distanceTo(B[1]), i1: base3(A[1].clone().sub(A[0]), pol, Q()).invert(), i2: base3(B[1].clone().sub(B[0]), pol, Q()).invert() }; }
  const tq = Q();
  const membro = (v, a, b, A, C, pol) => { /* dois ossos: da raiz A ao alvo C, a dobrar para pol */
    const R = REP[a], d = C.clone().sub(A), L0 = d.length(), L = Math.min(L0, (R.l1 + R.l2) * .998); d.divideScalar(L0 || 1); const x = (R.l1 ** 2 - R.l2 ** 2 + L * L) / (2 * L), h = Math.sqrt(Math.max(0, R.l1 ** 2 - x * x)), p = pol.clone().addScaledVector(d, -pol.dot(d)).normalize(), J = A.clone().addScaledVector(d, x).addScaledVector(p, h), F = A.clone().addScaledVector(d, L);
    const o1 = v.ossos[idx[a]], o2 = v.ossos[idx[b]]; o1.position.copy(A); o1.quaternion.copy(base3(J.clone().sub(A), p, tq)).multiply(R.i1); o2.position.copy(J); o2.quaternion.copy(base3(F.clone().sub(J), p, tq)).multiply(R.i2); return F;
  };
  const E3 = new THREE.Euler(), qa = Q(), qp = Q(), qc = Q(), qd = Q(), qn = Q();
  const anima = (v, c, dt, T) => {
    const p = v.p, N = v.nos, solto = v.solto, L = cl((c.lean ?? c.roll ?? 0), -1.1, 1.1), vel = c.v || 0; p.t += dt;
    /* sinais: travagem, aceleração, ar, pancadas */
    const dv = dt > 0 ? cl((vel - (p.v0 ?? vel)) / Math.max(dt, .004), -40, 40) : 0; p.v0 = vel; p.a = damp(p.a || 0, dv, 7, dt);
    const tr = cl((c.trava && vel > 6 ? .55 : 0) + cl(-p.a / 26, 0, .6), 0, 1), ac = c.nit || c.turbo > 0 ? 1 : cl(p.a / 16, 0, 1), rapido = cl((vel - 25) / 45, 0, 1);
    p.lat = damp(p.lat, cl(L / .8, -1.15, 1.15), 7, dt); p.trava = damp(p.trava, tr, tr > p.trava ? 9 : 5, dt); p.acel = damp(p.acel, ac, 6, dt); p.pe = damp(p.pe, c.ar || c.voo ? 1 : c.sobe ? .55 : 0, c.ar ? 9 : 6, dt); p.olha = damp(p.olha, cl((c.steer || 0) * .55 + L * .35, -.7, .7), 6, dt);
    /* pancada: velocidade lateral que muda de repente ou velocidade que cai a pique atira o corpo */
    const k = c.kx || 0; const dk = k - (p.k0 || 0); p.k0 = k; if (Math.abs(dk) > 1.2) p.vb = (p.vb || 0) - cl(dk, -8, 8) * .55; if (dv < -32) p.vf2 = (p.vf2 || 0) + 1.6;
    p.b = (p.b || 0) + (p.vb || 0) * dt; p.vb = ((p.vb || 0) - p.b * 130 * dt) * Math.exp(-9 * dt); p.f = (p.f || 0) + (p.vf2 || 0) * dt; p.vf2 = ((p.vf2 || 0) - p.f * 110 * dt) * Math.exp(-10 * dt); p.b = cl(p.b, -.35, .35); p.f = cl(p.f, -.2, .35);
    /* suspensão: molas à frente e atrás; a aterragem dá-lhes um empurrão */
    if (p.ar && !c.ar && !c.voo) { const f = cl((p.vy || 3) * .16, .35, 1.6); p.vf += f; p.vt += f; p.va += f * 1.6; } p.ar = c.ar ? 1 : 0; if (c.ar) p.vy = Math.max(p.vy || 0, -(c.vy || 0)); else p.vy = 0;
    const ondas = vel > 3 && !c.ar ? (Math.sin(p.t * 31) * .0016 + Math.sin(p.t * 47.3) * .0011) * rapido : 0, af = c.ar ? -.035 : .012 + p.trava * .05 - p.acel * .014 + Math.abs(p.lat) * .016 + ondas - (c.cav || 0) * .04, at = c.ar ? -.04 : .012 + p.acel * .022 - p.trava * .02 + Math.abs(p.lat) * .016 - ondas;
    const pas = Math.min(dt, .033); p.vf += ((af - p.sf) * 420 - p.vf * 24) * pas; p.sf = cl(p.sf + p.vf * pas, -.045, .085); p.vt += ((at - p.st) * 420 - p.vt * 24) * pas; p.st = cl(p.st + p.vt * pas, -.045, .075); p.va += (-p.ab * 150 - p.va * 15) * pas; p.ab = cl(p.ab + p.va * pas, -.05, .2);
    /* o chassis baixa e as rodas ficam no chão */
    const ay0 = -p.sf, at0 = -p.st, inc = Math.atan((at0 - ay0) / 1.46); v.ch.position.set(0, (ay0 * .72 + at0 * .74) / 1.46, 0); v.ch.rotation.x = inc;
    const gir = -(c.steer || 0) * .16 + (c.wob || 0) * Math.sin(p.t * 42) * .09; N.dir.quaternion.setFromAxisAngle(eixo, solto ? gir + .3 : gir); N.garfo.position.copy(eixo).multiplyScalar(p.sf); N.braco.rotation.x = p.st / .52; const sp = c.spin || 0; N.rf.quaternion.setFromAxisAngle(ax, sp); N.rt.quaternion.setFromAxisAngle(ax, sp);
    if (v.mt.travao) v.mt.travao.emissiveIntensity = c.trava ? 5 : 1; if (v.mt.sirR) { const [a, b] = c.sir ? clarao(T, c.id) : [0, 0]; v.mt.sirR.emissiveIntensity = .12 + a * 7; v.mt.sirB.emissiveIntensity = .12 + b * 7; }
    /* ─ piloto ─ */
    const B = v.ossos, O1 = (n, P, q) => { const b = B[idx[n]]; b.position.copy(P); b.quaternion.copy(q); }, lat = solto ? 0 : p.lat, pe = solto ? 0 : p.pe;
    const enc = cl(rapido * .55 + p.acel * .6 - p.trava * .9, -.9, 1), ag = p.ab; /* encaixado ↔ direito */
    qa.setFromEuler(E3.set(.1 * pe + ag * .5, -lat * .16, lat * .12, 'YXZ')); const A0 = O.anca[0].clone().add(V(-lat * .115 - p.b * .2, pe * .115 - ag * .45 - Math.abs(lat) * .012 + enc * -.006, pe * -.05 - enc * .035 + p.trava * .035)); O1('anca', A0, qa);
    const T0 = O.peito[0].clone().sub(O.anca[0]).applyQuaternion(qa).add(A0); qp.setFromEuler(E3.set(solto ? -.35 : .1 + Math.max(0, enc) * .58 + Math.min(0, enc) * .12 - p.trava * .16 + pe * .04 + ag * 1.5 + p.f * 1.3, -lat * .2, lat * .2 + p.b, 'YXZ')); O1('peito', T0, qp);
    const doT = (n, i = 0) => O[n][i].clone().sub(O.peito[0]).applyQuaternion(qp).add(T0);
    /* cabeça: olha para dentro da curva e mantém o horizonte */
    qc.setFromEuler(E3.set(solto ? .2 : -.1 - Math.max(0, enc) * .4 - pe * .08, -p.olha * .85, solto ? 0 : -L * .42 - p.b * .6, 'YXZ')); O1('cab', doT('cab'), qc);
    for (const s of ['E', 'D']) {
      const l = s === 'E' ? 1 : -1, om = doT('braco' + s), polb = V(l * .9, -.45 + enc * .1, -.35), co = O['coxa' + s][0].clone().sub(O.anca[0]).applyQuaternion(qa).add(A0);
      if (solto) { const w = Math.sin(p.t * 9 + l) * .1; const mao = om.clone().add(V(l * (.36 + w), .12 - w, .18 * l)); const F = membro(v, 'braco' + s, 'ante' + s, om, mao, polb); O1('mao' + s, F, Q()); const pf = co.clone().add(V(l * (.16 + w * .6), -.62, -.32 + w * l)); const G = membro(v, 'coxa' + s, 'perna' + s, co, pf, V(l * .3, 0, 1)); O1('pe' + s, G, Q()); continue; }
      /* a mão acompanha o punho */
      qd.copy(N.dir.quaternion); const pu = O['mao' + s][0].clone().sub(DIR).applyQuaternion(qd).add(DIR), F = membro(v, 'braco' + s, 'ante' + s, om, pu, polb); O1('mao' + s, pu, qd);
      /* joelho de dentro abre com a inclinação */
      const dentro = cl(-lat * l, 0, 1.1), polo = REP['coxa' + s].pol.clone().add(V(l * dentro * 1.25, -dentro * .25, 0)), cal = O['pe' + s][0].clone().add(V(0, 0, 0)); qn.setFromEuler(E3.set(pe * .12, l * dentro * .35, 0)); const G = membro(v, 'coxa' + s, 'perna' + s, co, cal, polo); O1('pe' + s, cal, qn);
    }
  };
  return { cria, anima };
}
