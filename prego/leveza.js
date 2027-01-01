/* Prego a Fundo — o que torna o jogo leve no telemóvel: junta peças, simplifica o que está longe, faz sombras com uma só peça
   e ajusta a qualidade à força do aparelho. */
import * as THREE from 'three';
import { porVertice } from './mota.js';

/* sombra de 4 leituras com transição suave, em vez de 17 */
export const sombraLeve = () => {
  const k = 'shadowmap_pars_fragment', s = THREE.ShaderChunk[k], a = s.indexOf('#if defined( SHADOWMAP_TYPE_PCF )'), b = s.indexOf('#elif defined( SHADOWMAP_TYPE_PCF_SOFT )', a); if (a < 0 || b < 0) return;
  THREE.ShaderChunk[k] = s.slice(0, a) + `#if defined( SHADOWMAP_TYPE_PCF )
    vec2 tx=1./shadowMapSize,q=shadowCoord.xy*shadowMapSize-.5,f=fract(q),o=(floor(q)+.5)*tx;
    shadow=mix(mix(texture2DCompare(shadowMap,o,shadowCoord.z),texture2DCompare(shadowMap,o+vec2(tx.x,0.),shadowCoord.z),f.x),mix(texture2DCompare(shadowMap,o+vec2(0.,tx.y),shadowCoord.z),texture2DCompare(shadowMap,o+tx,shadowCoord.z),f.x),f.y);
` + s.slice(b);
};

const v = new THREE.Vector3(), nm = new THREE.Matrix3(), mi = new THREE.Matrix4(), rel = new THREE.Matrix4();
const cru = m => m.geometry.attributes.cor && /^vert/.test(m.material.customProgramCacheKey());
const pinta = m => /^Paint 1/.test(m.material.name);
/* recolhe triângulos de várias malhas no referencial de `raiz`; cor, rugosidade e metal passam para os vértices */
const recolhe = (l, raiz) => {
  raiz.updateWorldMatrix(true, true); mi.copy(raiz.matrixWorld).invert(); const P = [], N = [], C = [], M = [], I = [];
  for (const m of l) {
    const g = m.geometry, a = g.attributes, n = a.position.count, b = P.length / 3; if (m.isSkinnedMesh) m.skeleton.update(); rel.multiplyMatrices(mi, m.matrixWorld); nm.getNormalMatrix(rel);
    const c = m.material.color, e = c && [c.r, c.g, c.b].map(x => Math.min(1, x) ** (1 / 2.2)), T = m.material.transparent, F = cru(m), R = [m.material.roughness ?? .6, m.material.metalness ?? 0];
    for (let i = 0; i < n; i++) {
      m.getVertexPosition(i, v).applyMatrix4(rel); P.push(v.x, v.y, v.z); v.fromBufferAttribute(a.normal, i).applyMatrix3(nm).normalize(); N.push(v.x, v.y, v.z);
      if (F) { C.push(a.cor.getX(i), a.cor.getY(i), a.cor.getZ(i), a.cor.getW(i)); M.push(a.mt.getX(i), a.mt.getY(i), a.mt.getZ(i), 1); }
      else { const k = a.color; C.push(...(T ? [.12, .15, .18] : k ? [k.getX(i), k.getY(i), k.getZ(i)].map((x, j) => (x * c.toArray()[j]) ** (1 / 2.2)) : e || [.5, .5, .5]), pinta(m) ? 1 : 0); M.push(T ? .08 : R[0], R[1], 1, 1); }
    }
    const x = g.index; if (x) for (let i = 0; i < x.count; i++) I.push(x.getX(i) + b); else for (let i = 0; i < n; i++) I.push(i + b);
  }
  return { position: [P, 3], normal: [N, 3], cor: [C, 4], mt: [M, 4], I };
};
const geo = (o, I = o.I) => { const g = new THREE.BufferGeometry(); for (const k in o) if (k !== 'I') g.setAttribute(k, new THREE.BufferAttribute(new Float32Array(o[k][0]), o[k][1])); g.setIndex(I); g.computeBoundingSphere(); return g; };
/* junta os vértices que caem na mesma célula (mesma face e mesma zona da textura) e deita fora os triângulos que ficam sem área */
const simples = (o, cel, so) => {
  const P = o.position[0], N = o.normal[0], U = o.uv && o.uv[0], n = P.length / 3, H = new Map(), novo = new Uint32Array(n), R = {}, I = []; for (const k in o) if (k !== 'I' && (!so || k === 'position' || k === 'normal')) R[k] = [[], o[k][1]]; let q = 0;
  for (let i = 0; i < n; i++) {
    const j = i * 3, ax = Math.abs(N[j]), ay = Math.abs(N[j + 1]), az = Math.abs(N[j + 2]), f = so ? 0 : ax > ay && ax > az ? N[j] > 0 ? 1 : 2 : ay > az ? N[j + 1] > 0 ? 3 : 4 : N[j + 2] > 0 ? 5 : 6;
    const k = Math.round(P[j] / cel) + ',' + Math.round(P[j + 1] / cel) + ',' + Math.round(P[j + 2] / cel) + ',' + f + (U && !so ? ',' + Math.floor(U[i * 2] * 14) + ',' + Math.floor(U[i * 2 + 1] * 14) : ''); let e = H.get(k);
    if (e === undefined) { H.set(k, e = q++); for (const c in R) { const w = R[c][1]; for (let z = 0; z < w; z++) R[c][0].push(o[c][0][i * w + z]); } } novo[i] = e;
  }
  const V = new Set(); for (let i = 0; i < o.I.length; i += 3) { const a = novo[o.I[i]], b = novo[o.I[i + 1]], c = novo[o.I[i + 2]]; if (a === b || b === c || a === c) continue; const k = [a, b, c].sort((x, y) => x - y).join(); if (V.has(k)) continue; V.add(k); I.push(a, b, c); }
  return geo({ ...R, I });
};
const EI = ['getX', 'getY', 'getZ', 'getW'];
const plano = g => { const o = { I: g.index ? Array.from(g.index.array) : Array.from({ length: g.attributes.position.count }, (_, i) => i) }; for (const k of ['position', 'normal', 'uv', 'uv1', 'color', 'cor', 'mt']) { const a = g.attributes[k]; if (!a) continue; const w = a.itemSize === 4 && k === 'normal' ? 3 : a.itemSize, A = []; for (let i = 0; i < a.count; i++) for (let c = 0; c < w; c++) A.push(a[EI[c]](i)); o[k] = [A, w]; } return o; };

/* modelo de perto com menos peças: cada roda passa a uma, e o que não muda na carroçaria também */
export const compacta = (r, mat) => {
  const grupos = []; r.traverse(n => { if (/^Wheel/.test(n.name) && !n.isMesh) grupos.push(n); });
  const pode = m => m.isMesh && !m.isSkinnedMesh && !m.children.length && !m.material.map && !m.material.transparent && !Array.isArray(m.material) && !/^(Paint|Panel|Glass|Headlight|Travao|Brakelight|Farolim|Sirene)/.test(m.material.name);
  const faz = (g, l) => { if (l.length < 2) return; const m = new THREE.Mesh(geo(recolhe(l, g)), mat); m.name = 'junto'; m.castShadow = m.receiveShadow = true; l.forEach(x => x.removeFromParent()); g.add(m); };
  for (const g of grupos) faz(g, g.children.filter(pode)); faz(r, r.children.filter(pode));
};
/* rodas do trânsito: muito detalhe para o tamanho que têm no ecrã */
export const alivia = (r, cel) => { const F = new Map(); r.traverse(m => { if (m.isMesh && /^Wheel/.test(m.parent.name)) { const g = m.geometry; if (!F.has(g)) F.set(g, simples(plano(g), cel / m.getWorldScale(v).x)); m.geometry = F.get(g); } }); };

/* silhueta de uma só peça, para o fantasma */
export const silhueta = (raiz, W) => { const l = []; raiz.traverse(m => { if (m.isMesh && !(m.material.transparent && !m.isSkinnedMesh)) l.push(m); }); return simples(recolhe(l, raiz), W, 1); };

/* versão de longe (duas ou três peças) e sombra (uma peça) para cada carro ou mota */
const GL = new WeakMap(), GJ = new Map();
export const longe = (c, chave, W, mMec, mSom) => {
  const raiz = c.ch || c.r, pos = raiz.position.clone(), qua = raiz.quaternion.clone(), perto = [], vivas = new Set([...c.luz, ...c.sir].map(x => x[0])); raiz.traverse(m => { if (m.isMesh) perto.push(m); });
  const propria = m => m.material.map || vivas.has(m.material) || m.material.userData.farda || !cru(m) && m.material.customProgramCacheKey !== THREE.Material.prototype.customProgramCacheKey && !/^(chapa|vidro)/.test(m.material.customProgramCacheKey());
  const jt = perto.filter(m => !propria(m) && !(m.material.transparent && c.ch)), pr = perto.filter(propria), L = [];
  for (const m of pr) { let g = GL.get(m.geometry); if (!g) { m.updateWorldMatrix(true, false); g = simples(plano(m.geometry), W / m.getWorldScale(v).x); GL.set(m.geometry, g); } const q = new THREE.Mesh(g, m.material); q.receiveShadow = true; q.visible = false; m.parent.add(q); q.position.copy(m.position); q.quaternion.copy(m.quaternion); q.scale.copy(m.scale); L.push(q); }
  let J = GJ.get(chave); if (!J) GJ.set(chave, J = { g: jt.length ? simples(recolhe(jt, raiz), W) : null, s: simples(recolhe(perto.filter(m => !m.material.transparent), raiz), W * .85, 1) });
  const cx = new THREE.Group(); cx.name = 'longe'; raiz.add(cx);
  if (J.g) { const t = jt.find(m => pinta(m)) || jt.find(m => cru(m) && m.material.isMeshPhysicalMaterial) || jt.find(m => cru(m)), mt = mMec.clone(); mt.onBeforeCompile = mMec.onBeforeCompile; mt.customProgramCacheKey = mMec.customProgramCacheKey; if (t) mt.color.copy(t.material.color); const q = new THREE.Mesh(J.g, mt); q.receiveShadow = true; q.visible = false; cx.add(q); L.push(q); }
  const s = new THREE.Mesh(J.s, mSom); s.castShadow = true; s.renderOrder = -1; cx.add(s); const cs = perto.map(m => m.castShadow); perto.forEach(m => { m.castShadow = false; }); raiz.position.copy(pos); raiz.quaternion.copy(qua);
  c.lod = { L, perto, s, cs, on: 0, solto: 0 };
};
export const troca = (c, d, solto) => { const o = c.lod; if (!o) return 0; const on = !solto && d > (o.on ? 22 : 26) ? 1 : 0; if (on !== o.on) { o.on = on; o.L.forEach(m => { m.visible = !!on; }); o.perto.forEach(m => { m.visible = !on; }); } solto = solto ? 1 : 0; if (solto !== o.solto) { o.solto = solto; o.s.castShadow = !solto; o.perto.forEach((m, i) => { m.castShadow = solto ? o.cs[i] : false; }); } return on; };
export const materiais = env => ({ mec: porVertice(new THREE.MeshStandardMaterial({ envMapIntensity: env })), som: new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false }) });

/* degraus de qualidade: [nitidez, distância do cenário, brilho] */
export const DEGRAUS = [[1.5, 1, .36], [1.25, .82, .36], [1.05, .66, .36], [.88, .52, .36], [.75, .42, 0]];
/* desce um degrau quando as imagens demoram de mais; se descer não adianta (telemóvel limitado a 30 imagens/s), volta ao que estava */
export const regulador = aplica => {
  const K = 'prego:qualidade', hoje = () => Math.floor(Date.now() / 864e5); let n = 0, u = [], pausa = 1500, soma = 0, antes = 0, inutil = 0, base = 0, preso = false;
  try { const g = JSON.parse(localStorage.getItem(K)); if (g) n = Math.max(0, Math.min(DEGRAUS.length - 1, g.d === hoje() ? g.n : g.n - 1)); } catch { /* sem registo */ }
  const guarda = () => { try { localStorage.setItem(K, JSON.stringify({ n, d: hoje() })); } catch { /* sem registo */ } }; aplica(n);
  return { get n() { return n; }, passo(dt) {
    if (preso || dt > 300) return; if (pausa > 0) { pausa -= dt; return; } u.push(dt); soma += dt; if (u.length < 50 && (soma < 1200 || u.length < 12)) return;
    const o = u.sort((a, b) => a - b), m = o.reduce((a, x) => a + x, 0) / o.length, certo = o[o.length * .84 | 0] - o[o.length * .14 | 0] < 3; u = []; soma = 0;
    if (antes) { if (m > antes * .94) { if (!inutil++) base = n - 1; if (inutil > 1 && certo) { n = base; aplica(n); guarda(); preso = true; return; } } else inutil = 0; antes = 0; }
    if (m > 20 && n < DEGRAUS.length - 1) { antes = m; n++; aplica(n); guarda(); pausa = 500; }
  } };
};
