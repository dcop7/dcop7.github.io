/* ══════════════════════════════════════════════════════════════════════
   Estúdio virtual — sujeito do retrato a partir de assets MakeHuman (CC0).

   Faz, sem a aplicação MakeHuman, o que ela faria ao exportar:
     1. malha base hm08 (corpo + geometria auxiliar) ← targets macro
     2. esqueleto: articulações = média dos vértices auxiliares "joint-*"
     3. pose: braços caídos ao longo do corpo (skinning linear com os pesos
        oficiais do rig por omissão)
     4. proxies .mhclo (roupa, cabelo, olhos, sobrancelhas, pestanas): cada
        vértice = combinação baricêntrica de 3 vértices do corpo + desvio
        escalado; pesos herdados dos mesmos 3 vértices → seguem a pose
     5. esconde o corpo por baixo da roupa (delete_verts)
     6. escreve um GLB só com geometria (os materiais são montados no
        browser) + texturas WebP redimensionadas

   uso: node fetch.mjs && node build-subject.mjs
   saída: assets/models/studio/subject.glb + assets/models/studio/tex/*.webp
   ══════════════════════════════════════════════════════════════════════ */
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import { Document, NodeIO } from '@gltf-transform/core';
import { KHRMeshQuantization, EXTMeshoptCompression } from '@gltf-transform/extensions';
import { MeshoptEncoder } from 'meshoptimizer';
import * as THREE from 'three';
import { MeshBVH } from 'three-mesh-bvh';

const SRC = path.resolve('_src');
const OUTB = path.resolve('../../assets/models/studio');
const M = p => path.join(SRC, 'main', p);
const S = p => path.join(SRC, 'sys', p);
const DM = 0.1;                       // MakeHuman trabalha em decímetros

/* ── leitura ─────────────────────────────────────────────────────────── */
function readObj(file) {
  const v = [], vt = [], faces = [];   // faces: {v:[...], t:[...], g}
  let g = '';
  for (const line of fs.readFileSync(file, 'utf8').split(/\r?\n/)) {
    if (line.startsWith('v ')) { const a = line.split(/\s+/); v.push([+a[1], +a[2], +a[3]]); }
    else if (line.startsWith('vt ')) { const a = line.split(/\s+/); vt.push([+a[1], +a[2]]); }
    else if (line.startsWith('g ')) g = line.slice(2).trim();
    else if (line.startsWith('f ')) {
      const fv = [], ft = [];
      for (const tok of line.slice(2).trim().split(/\s+/)) {
        const [a, b] = tok.split('/');
        fv.push(+a - 1); ft.push(b ? +b - 1 : -1);
      }
      faces.push({ v: fv, t: ft, g });
    }
  }
  return { v, vt, faces };
}

function readTarget(file) {
  const out = [];
  for (const line of fs.readFileSync(file, 'utf8').split(/\r?\n/)) {
    if (!line || line[0] === '#') continue;
    const a = line.trim().split(/\s+/);
    if (a.length === 4) out.push([+a[0], +a[1], +a[2], +a[3]]);
  }
  return out;
}

function readMhclo(file) {
  const txt = fs.readFileSync(file, 'utf8').split(/\r?\n/);
  const r = { refs: [], scale: {}, del: new Set(), obj: null };
  let mode = '';
  for (const raw of txt) {
    const line = raw.trim();
    if (!line || line[0] === '#') continue;
    const a = line.split(/\s+/);
    if (a[0] === 'verts') { mode = 'verts'; continue; }
    if (a[0] === 'delete_verts') { mode = 'del'; continue; }
    if (/^[a-z_]+$/i.test(a[0])) {         // palavras-chave podem surgir depois de "verts 0"
      if (a[0] === 'obj_file') r.obj = a[1];
      else if (/^[xyz]_scale$/.test(a[0])) r.scale[a[0][0]] = [+a[1], +a[2], +a[3]];
      continue;
    }
    if (mode === 'verts') {
      if (a.length === 1) r.refs.push({ i: [+a[0], +a[0], +a[0]], w: [1, 0, 0], d: [0, 0, 0] });
      else r.refs.push({ i: [+a[0], +a[1], +a[2]], w: [+a[3], +a[4], +a[5]], d: [+a[6], +a[7], +a[8]] });
    } else if (mode === 'del') {
      for (let k = 0; k < a.length; k++) {
        if (a[k + 1] === '-') { for (let n = +a[k]; n <= +a[k + 2]; n++) r.del.add(n); k += 2; }
        else r.del.add(+a[k]);
      }
    }
  }
  return r;
}

/* ── subdivisão Catmull-Clark (arestas de fronteira ficam no sítio) ────
   A malha hm08 é grosseira na cara e nos ombros: um nível tira as facetas
   da silhueta. As UV são interpoladas linearmente por canto. */
function catmull(obj, pos) {
  const F = obj.faces, V = pos, nV = [], nt = [], faces = [];
  const edges = new Map(), ek = (a, b) => (a < b ? a * 1e6 + b : b * 1e6 + a);
  const used = new Set(), fp = F.map(f => { const c = [0, 0, 0]; f.v.forEach(i => { used.add(i); for (let k = 0; k < 3; k++) c[k] += V[i][k] / f.v.length; }); return c; });
  F.forEach((f, fi) => f.v.forEach((a, k) => { const b = f.v[(k + 1) % f.v.length], key = ek(a, b); let e = edges.get(key); if (!e) edges.set(key, e = { a, b, f: [] }); e.f.push(fi); }));
  const vi = new Map(), acc = new Map();
  used.forEach(i => acc.set(i, { f: [0, 0, 0], nf: 0, e: [0, 0, 0], ne: 0, b: [0, 0, 0], nb: 0 }));
  F.forEach((f, fi) => f.v.forEach(i => { const o = acc.get(i); o.nf++; for (let k = 0; k < 3; k++) o.f[k] += fp[fi][k]; }));
  edges.forEach(e => { const m = [0, 1, 2].map(k => (V[e.a][k] + V[e.b][k]) / 2), bd = e.f.length !== 2;
    for (const i of [e.a, e.b]) { const o = acc.get(i); o.ne++; for (let k = 0; k < 3; k++) { o.e[k] += m[k]; if (bd) o.b[k] += m[k]; } if (bd) o.nb++; }
    e.i = nV.length; nV.push(bd ? m : [0, 1, 2].map(k => (V[e.a][k] + V[e.b][k] + fp[e.f[0]][k] + fp[e.f[1]][k]) / 4)); });
  used.forEach(i => { const o = acc.get(i), n = o.nf; vi.set(i, nV.length);
    nV.push(o.nb ? V[i].slice() : [0, 1, 2].map(k => (o.f[k] / n + 2 * o.e[k] / o.ne + (n - 3) * V[i][k]) / n)); });
  const tm = new Map(), T = (x, y, key) => { let i = tm.get(key); if (i === undefined) { tm.set(key, i = nt.length); nt.push([x, y]); } return i; };
  F.forEach((f, fi) => { const n = f.v.length, c = nV.length; nV.push(fp[fi]);
    const uv = f.t.map(t => (t >= 0 ? obj.vt[t] : [0, 0])), cu = uv.reduce((a, q) => [a[0] + q[0] / n, a[1] + q[1] / n], [0, 0]), tc = T(cu[0], cu[1], 'c' + fi);
    const em = k => { const a = f.t[k], b = f.t[(k + 1) % n], q = uv[k], r = uv[(k + 1) % n]; return T((q[0] + r[0]) / 2, (q[1] + r[1]) / 2, a < b ? a + '_' + b : b + '_' + a); };
    for (let k = 0; k < n; k++) { const pk = (k + n - 1) % n;
      faces.push({ g: f.g, v: [vi.get(f.v[k]), edges.get(ek(f.v[k], f.v[(k + 1) % n])).i, c, edges.get(ek(f.v[pk], f.v[k])).i], t: [T(uv[k][0], uv[k][1], 'v' + f.t[k]), em(k), tc, em(pk)] }); } });
  return { obj: { v: nV, vt: nt, faces }, pos: nV };
}

/* ── as três pessoas ─────────────────────────────────────────────────────
   Peles, idades e roupas diferentes pedem luz diferente: é isso que se
   treina no estúdio. */
const EX = 'targets/expression/', MA = 'targets/macrodetails/';
const SMILE = (k, slit, brow) => [['mouth-corner-puller', k], ['eye-left-slit', slit], ['eye-right-slit', slit], ['eyebrows-left-up', brow], ['eyebrows-right-up', brow]].map(([f, w]) => [EX + f + '.target', w]);
const PEOPLE = {
  ines: {
    targets: [[MA + 'universal-female-young-averagemuscle-averageweight.target', 1], [MA + 'caucasian-female-young.target', 1], [MA + 'proportions/female-young-averagemuscle-averageweight-idealproportions.target', 0.6], ...SMILE(0.42, 0.22, 0.12)],
    skin: 'young_caucasian_female/young_lightskinned_female_diffuse.png', hair: 'long01', hairTex: 'long01_diffuse.png', hairRGB: [66, 44, 32], brows: 'eyebrow010', lashes: 'eyelashes01',
    clothes: 'female_casualsuit01', shirt: [92, 112, 112], shoes: 'shoes06', feminine: true,
  },
  davi: {
    targets: [[MA + 'universal-male-young-averagemuscle-averageweight.target', 1], [MA + 'african-male-young.target', 1], ...SMILE(0.34, 0.12, 0.1)],
    skin: 'young_african_male/young_darkskinned_male_diffuse.png', hair: 'afro01', hairTex: 'afro_diffuse.png', fur: true, brows: 'eyebrow012', lashes: 'eyelashes02',
    clothes: 'male_casualsuit01', shoes: 'shoes01',
  },
  artur: {
    targets: [[MA + 'universal-male-old-averagemuscle-averageweight.target', 1], [MA + 'caucasian-male-old.target', 1], ...SMILE(0.3, 0.1, 0.1)],
    skin: 'old_caucasian_male/old_lightskinned_male_diffuse.png', hair: 'short02', hairTex: 'short02_diffuse.png', grey: 0.9, brows: 'eyebrow012', lashes: 'eyelashes02',
    clothes: 'male_elegantsuit01', shoes: 'shoes04',
  },
};

async function build(ID, SP) {
console.log('\n══', ID);
const OUT = path.join(OUTB, ID);
/* ── 1. corpo + targets ──────────────────────────────────────────────── */
const base = readObj(M('3dobjs/base.obj'));
const coords = base.v.map(p => p.slice());
for (const [file, w] of SP.targets) for (const [i, dx, dy, dz] of readTarget(M(file))) {
  coords[i][0] += w * dx; coords[i][1] += w * dy; coords[i][2] += w * dz;
}
const NV = coords.length;

/* ── 2. esqueleto ────────────────────────────────────────────────────── */
const skel = JSON.parse(fs.readFileSync(M('rigs/default.mhskel'), 'utf8'));
const jointPos = {};
for (const [name, ids] of Object.entries(skel.joints)) {
  const p = [0, 0, 0];
  for (const i of ids) { p[0] += coords[i][0]; p[1] += coords[i][1]; p[2] += coords[i][2]; }
  jointPos[name] = p.map(x => x / ids.length);
}
const bones = {};
for (const [name, b] of Object.entries(skel.bones)) bones[name] = { name, parent: b.parent, head: jointPos[b.head], tail: jointPos[b.tail] };

/* pesos do corpo: vértice → [[osso, peso]] (normalizados) */
const mhw = JSON.parse(fs.readFileSync(M('rigs/default_weights.mhw'), 'utf8'));
const vw = Array.from({ length: NV }, () => []);
for (const [bn, list] of Object.entries(mhw.weights)) for (const [i, w] of list) if (i < NV) vw[i].push([bn, w]);
for (const l of vw) { const s = l.reduce((a, x) => a + x[1], 0); if (s > 0) l.forEach(x => (x[1] /= s)); }

/* ── 3. pose ─────────────────────────────────────────────────────────── */
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const norm = a => { const l = Math.hypot(...a) || 1; return a.map(x => x / l); };
function axisAngle(ax, ang) {               // matriz 3×3 linha-a-linha
  const [x, y, z] = norm(ax), c = Math.cos(ang), s = Math.sin(ang), t = 1 - c;
  return [t * x * x + c, t * x * y - s * z, t * x * z + s * y,
          t * x * y + s * z, t * y * y + c, t * y * z - s * x,
          t * x * z - s * y, t * y * z + s * x, t * z * z + c];
}
const mul3 = (A, B) => { const R = new Array(9).fill(0); for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) for (let k = 0; k < 3; k++) R[r * 3 + c] += A[r * 3 + k] * B[k * 3 + c]; return R; };
const app3 = (A, v) => [A[0] * v[0] + A[1] * v[1] + A[2] * v[2], A[3] * v[0] + A[4] * v[1] + A[5] * v[2], A[6] * v[0] + A[7] * v[1] + A[8] * v[2]];

/* ângulo de repouso do braço (A-pose) medido, não assumido */
const ua = bones['upperarm01.L'], la = bones['lowerarm01.L'];
const armDir = norm(sub(bones['upperarm02.L'].tail, ua.head));
const restDeg = Math.atan2(-armDir[1], Math.abs(armDir[0])) * 180 / Math.PI;
console.log('braço em repouso: %s° abaixo da horizontal', restDeg.toFixed(1));

/* Pose por DIREÇÃO-ALVO: o rig em repouso tem o braço a ~48° e o antebraço
   já dobrado para a frente, por isso rotações relativas fixas não chegam.
   Para cada osso listado em AIM roda-se a direção atual (já com a pose dos
   pais) até coincidir com a direção pedida; os restantes herdam. */
const rotFromTo = (a, b) => {
  a = norm(a); b = norm(b);
  const ax = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const s = Math.hypot(...ax), c = a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  return s < 1e-8 ? [1, 0, 0, 0, 1, 0, 0, 0, 1] : axisAngle(ax, Math.atan2(s, c));
};
const AIM = {}, REL = {};
for (const s of ['L', 'R']) {
  const sx = Math.sign(bones['upperarm01.' + s].head[0]);
  REL['shoulder01.' + s] = axisAngle([0, 0, 1], -sx * 5 * Math.PI / 180);
  AIM['upperarm01.' + s] = [sx * 0.17, -1, -0.03];        // braço quase vertical, ligeiramente afastado
  AIM['lowerarm01.' + s] = [sx * 0.06, -1, 0.2];          // cotovelo levemente dobrado
}
const order = [], seen = new Set();
const visit = n => { if (seen.has(n)) return; const p = bones[n].parent; if (p) visit(p); seen.add(n); order.push(n); };
Object.keys(bones).forEach(visit);
const I3 = [1, 0, 0, 0, 1, 0, 0, 0, 1];
const G = {};                              // {R, t}: p' = R p + t
const apply = (g, p) => { const q = app3(g.R, p); return [q[0] + g.t[0], q[1] + g.t[1], q[2] + g.t[2]]; };
for (const n of order) {
  const b = bones[n];
  const P = b.parent ? G[b.parent] : { R: I3, t: [0, 0, 0] };
  const H = apply(P, b.head);                                 // cabeça do osso já posada
  let Rw = I3;                                                // rotação extra, em torno de H
  if (AIM[n]) Rw = rotFromTo(app3(P.R, sub(b.tail, b.head)), AIM[n]);
  else if (REL[n]) Rw = REL[n];
  /* G(p) = Rw (P(p) − H) + H */
  const R = mul3(Rw, P.R), t = sub(H, app3(Rw, H)), pt = app3(Rw, P.t);
  G[n] = { R, t: [pt[0] + t[0], pt[1] + t[1], pt[2] + t[2]] };
}
function skin(p, weights) {
  if (!weights.length) return p.slice();
  const o = [0, 0, 0];
  for (const [bn, w] of weights) {
    const g = G[bn]; if (!g) continue;
    const q = app3(g.R, p);
    o[0] += w * (q[0] + g.t[0]); o[1] += w * (q[1] + g.t[1]); o[2] += w * (q[2] + g.t[2]);
  }
  return o;
}

/* ── 4. proxies ──────────────────────────────────────────────────────── */
function fitProxy(clo) {
  const sc = {};
  for (const ax of ['x', 'y', 'z']) {
    const k = { x: 0, y: 1, z: 2 }[ax], [a, b, den] = clo.scale[ax];
    sc[ax] = Math.abs(coords[a][k] - coords[b][k]) / den;
  }
  return clo.refs.map(r => {
    const p = [0, 0, 0], wts = new Map();
    for (let j = 0; j < 3; j++) {
      const c = coords[r.i[j]], w = r.w[j];
      p[0] += w * c[0]; p[1] += w * c[1]; p[2] += w * c[2];
      for (const [bn, bw] of vw[r.i[j]]) wts.set(bn, (wts.get(bn) || 0) + bw * w);
    }
    p[0] += r.d[0] * sc.x; p[1] += r.d[1] * sc.y; p[2] += r.d[2] * sc.z;
    const wl = [...wts].filter(x => x[1] > 1e-4);
    const s = wl.reduce((a, x) => a + x[1], 0) || 1;
    return skin(p, wl.map(([bn, w]) => [bn, w / s]));
  });
}

/* ── geometria → buffers glTF (separa vértices por par v/vt) ─────────── */
function buildMesh(obj, positions, faceFilter = () => true, flip = false) {
  const map = new Map(), pos = [], uv = [], idx = [], src = [];
  const key = (vi, ti) => vi * 1e6 + ti + 1;
  const vert = (vi, ti) => {
    const k = key(vi, ti);
    let n = map.get(k);
    if (n === undefined) {
      n = pos.length / 3; map.set(k, n);
      const p = positions[vi]; pos.push(p[0] * DM, p[1] * DM, p[2] * DM);
      const t = ti >= 0 ? obj.vt[ti] : [0, 0]; uv.push(t[0], 1 - t[1]);
      src.push(vi);
    }
    return n;
  };
  for (const f of obj.faces) {
    if (!faceFilter(f)) continue;
    const ids = f.v.map((vi, k) => vert(vi, f.t[k]));
    for (let k = 1; k + 1 < ids.length; k++) flip ? idx.push(ids[0], ids[k + 1], ids[k]) : idx.push(ids[0], ids[k], ids[k + 1]);
  }
  /* normais suaves por POSIÇÃO de origem (sem costuras de UV visíveis) */
  const acc = new Map();
  for (let k = 0; k < idx.length; k += 3) {
    const [a, b, c] = [idx[k], idx[k + 1], idx[k + 2]];
    const pa = pos.slice(a * 3, a * 3 + 3), pb = pos.slice(b * 3, b * 3 + 3), pc = pos.slice(c * 3, c * 3 + 3);
    const u = sub(pb, pa), v = sub(pc, pa);
    const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
    for (const q of [a, b, c]) {
      const s = src[q], o = acc.get(s) || [0, 0, 0];
      o[0] += n[0]; o[1] += n[1]; o[2] += n[2]; acc.set(s, o);
    }
  }
  const nrm = [];
  for (let q = 0; q < src.length; q++) { const n = norm(acc.get(src[q]) || [0, 1, 0]); nrm.push(...n); }
  return { pos: new Float32Array(pos), nrm: new Float32Array(nrm), uv: new Float32Array(uv), idx: new Uint32Array(idx) };
}

/* ── montagem ────────────────────────────────────────────────────────── */
const posed = coords.map((p, i) => skin(p, vw[i]));
const PARTS = [];

const H = n => S(`hair/${n}/${n}.mhclo`);
const cloSpecs = [
  ['clothes', S(`clothes/${SP.clothes}/${SP.clothes}.mhclo`)],
  ['shoes', S(`clothes/${SP.shoes}/${SP.shoes}.mhclo`)],
  ['hair', H(SP.hair)],
  ['eyes', M('eyes/high-poly/high-poly.mhclo')],
  ['brows', S(`eyebrows/${SP.brows}/${SP.brows}.mhclo`)],
  ['lashes', S(`eyelashes/${SP.lashes}/${SP.lashes}.mhclo`)],
];
const hidden = new Set();
for (const [name, file] of cloSpecs) {
  const clo = readMhclo(file);
  clo.del.forEach(i => hidden.add(i));
  const obj = readObj(path.join(path.dirname(file), clo.obj));
  if (obj.v.length !== clo.refs.length) throw new Error(`${name}: ${obj.v.length} vértices vs ${clo.refs.length} refs`);
  const fitted = fitProxy(clo);
  if (name === 'eyes') {
    /* o olho MakeHuman = globo (círculos grandes do atlas) + córnea (círculo
       pequeno no canto, transparente na textura). Separadas: a córnea vira
       uma camada só de reflexo especular — é dela que vêm os catchlights */
    const isCornea = f => { const t = f.t.map(i => obj.vt[i]); const u = t.reduce((a, x) => a + x[0], 0) / t.length, v = t.reduce((a, x) => a + x[1], 0) / t.length; return u > 0.85 && v < 0.15; };
    PARTS.push(['eyes', buildMesh(obj, fitted, f => !isCornea(f))]);
    PARTS.push(['cornea', buildMesh(obj, fitted, isCornea)]);
  } else if (name === 'clothes' && obj.faces.length < 9000) { const c = catmull(obj, fitted); PARTS.push([name, buildMesh(c.obj, c.pos)]); }
  else PARTS.push([name, buildMesh(obj, fitted)]);
}
{
  const vis = { vt: base.vt, faces: base.faces.filter(f => f.g === 'body' && !f.v.some(i => hidden.has(i))) };
  const c = catmull(vis, posed);
  PARTS.unshift(['body', buildMesh(c.obj, c.pos)]);
}

/* couro cabeludo: onde o cabelo cobre a cabeça, a pele por baixo passa a
   castanho-escuro. Sem isto, as falhas entre as madeixas mostram pele
   clara e a linha do cabelo parece a borda de um capacete. Peso por
   vértice = proximidade ao cabelo (só acima das sobrancelhas). */
const scalpW = (() => {
  const body = PARTS.find(p => p[0] === 'body')[1], hair = PARTS.find(p => p[0] === 'hair')[1];
  const eyeY = skin(jointPos['eye.L____head'], [['eye.L', 1]])[1] * DM;
  const nb = body.pos.length / 3, w = new Float32Array(nb);
  /* um ponto da pele só conta como couro cabeludo se o cabelo lhe passar mesmo
     por cima: raios num cone à volta da normal. (Pela distância, a tinta
     escorria para a testa.) */
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(hair.pos, 3)); g.setIndex(new THREE.BufferAttribute(hair.idx.slice(), 1));
  const bvh = new MeshBVH(g), ray = new THREE.Ray(), n = new THREE.Vector3(), t = new THREE.Vector3(), b = new THREE.Vector3();
  for (let i = 0; i < nb; i++) {
    if (body.pos[i * 3 + 1] < eyeY + 0.02) continue;
    n.fromArray(body.nrm, i * 3); t.set(Math.abs(n.y) < 0.9 ? 0 : 1, Math.abs(n.y) < 0.9 ? 1 : 0, 0).cross(n).normalize(); b.crossVectors(n, t);
    let hit = 0; const N = 24;
    for (let k = 0; k < N; k++) {
      const r = Math.sqrt((k + 0.5) / N) * 0.75, a = k * 2.39996;
      ray.origin.fromArray(body.pos, i * 3).addScaledVector(n, -0.004); ray.direction.copy(n).addScaledVector(t, Math.cos(a) * r).addScaledVector(b, Math.sin(a) * r).normalize();
      const h = bvh.raycastFirst(ray, THREE.DoubleSide); if (h && h.distance < 0.06) hit++;
    }
    const x = Math.min(1, Math.max(0, (hit / N - (SP.fur ? 0.5 : 0.8)) / (SP.fur ? 0.45 : 0.2))); w[i] = x * x * (3 - 2 * x);
    /* visto de frente (e a 40° para cada lado e de baixo) o cabelo tem de tapar este ponto; se não tapar, é testa */
    if (!SP.fur && w[i] > 0) for (const [az, el] of [[0, 0], [0, -0.35], [0.7, 0], [-0.7, 0]]) {
      ray.direction.set(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)); if (ray.direction.dot(n) < 0.1) continue;
      let ok = 0; for (let k = 0; k < 9; k++) { const o = [(k % 3 - 1) * 0.005, (Math.floor(k / 3) - 1) * 0.005]; ray.origin.fromArray(body.pos, i * 3); ray.origin.x += o[0]; ray.origin.y += o[1]; if (bvh.raycastFirst(ray, THREE.DoubleSide)) ok++; }
      w[i] = Math.min(w[i], ok / 9);
    }
  }
  return w;
})();

/* cabelo crespo curto: desenhado no browser em camadas sobre o couro cabeludo;
   da malha de origem só se aproveita a linha do cabelo */
if (SP.fur) PARTS.splice(PARTS.findIndex(p => p[0] === 'hair'), 1);

/* pés no chão (y=0) e centrado em x/z pelo corpo */
let minY = Infinity, cx = 0, cz = 0, n = 0;
for (const [name, m] of PARTS) for (let k = 0; k < m.pos.length; k += 3) {
  minY = Math.min(minY, m.pos[k + 1]);
  if (name === 'body') { cx += m.pos[k]; cz += m.pos[k + 2]; n++; }
}
cx /= n; cz /= n;
for (const [, m] of PARTS) for (let k = 0; k < m.pos.length; k += 3) { m.pos[k] -= cx; m.pos[k + 1] -= minY; m.pos[k + 2] -= cz; }

/* pontos de referência úteis no browser (metros, já recentrados) */
const P = name => { const p = jointPos[name]; return [+(p[0] * DM - cx).toFixed(4), +(p[1] * DM - minY).toFixed(4), +(p[2] * DM - cz).toFixed(4)]; };
const eyeL = skin(jointPos['eye.L____head'], [['eye.L', 1]]), eyeR = skin(jointPos['eye.R____head'], [['eye.R', 1]]);
const ref = {
  eyeL: [eyeL[0] * DM - cx, eyeL[1] * DM - minY, eyeL[2] * DM - cz].map(x => +x.toFixed(4)),
  eyeR: [eyeR[0] * DM - cx, eyeR[1] * DM - minY, eyeR[2] * DM - cz].map(x => +x.toFixed(4)),
  head: P('head____head'), neck: P('neck01____head'),
};

/* ── luz que se pode calcular antes: oclusão por vértice (olheiras, narinas,
   debaixo do queixo, gola) e zonas da pele. Vai no atributo _AUX:
   x = oclusão, y = brilho (testa/nariz oleosos, lábios), z = finura (orelhas,
   nariz: deixam passar luz). */
const aux = {};
{
  const all = [], w = [];
  for (const [name, m] of PARTS) { if (name === 'cornea' || name === 'brows' || name === 'lashes') continue;
    for (const i of m.idx) { all.push(m.pos[i * 3], m.pos[i * 3 + 1], m.pos[i * 3 + 2]); } for (let k = 0; k < m.idx.length; k += 3) w.push(name === 'hair' ? 0.55 : 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(all, 3));
  g.setIndex([...Array(all.length / 3).keys()]);
  const order0 = g.index.array.slice(); const bvh = new MeshBVH(g); void order0;
  const ix = g.index.array, dirs = [], N = 40; for (let i = 0; i < N; i++) { const z = 1 - (i + 0.5) / N, r = Math.sqrt(1 - z * z), a = i * 2.39996; dirs.push([Math.cos(a) * r, Math.sin(a) * r, z]); }
  const ray = new THREE.Ray(), n = new THREE.Vector3(), t = new THREE.Vector3(), b = new THREE.Vector3(), o = new THREE.Vector3();
  const mid = ref.eyeL.map((v, k) => (v + ref.eyeR[k]) / 2);
  for (const [name, m] of PARTS) {
    if (name !== 'body' && name !== 'eyes' && name !== 'clothes') continue;
    const nv = m.pos.length / 3, A = new Float32Array(nv * 3);
    for (let i = 0; i < nv; i++) {
      n.set(m.nrm[i * 3], m.nrm[i * 3 + 1], m.nrm[i * 3 + 2]); o.set(m.pos[i * 3], m.pos[i * 3 + 1], m.pos[i * 3 + 2]);
      t.set(Math.abs(n.y) < 0.9 ? 0 : 1, Math.abs(n.y) < 0.9 ? 1 : 0, 0).cross(n).normalize(); b.crossVectors(n, t);
      let occ = 0, ws = 0;
      for (const d of dirs) { ray.origin.copy(o).addScaledVector(n, 0.0012); ray.direction.set(0, 0, 0).addScaledVector(t, d[0]).addScaledVector(b, d[1]).addScaledVector(n, d[2]).normalize();
        const h = bvh.raycastFirst(ray, THREE.DoubleSide); ws += d[2];
        if (h && h.distance < 0.12) occ += d[2] * (1 - h.distance / 0.12) * w[Math.floor(ix[h.faceIndex * 3] / 3)]; }
      const x = o.x - mid[0], y = o.y - mid[1], z = o.z - mid[2];
      const gs = (cx, cy, cz, sx, sy, sz) => Math.exp(-(((x - cx) / sx) ** 2 + ((y - cy) / sy) ** 2 + ((z - cz) / sz) ** 2));
      const front = Math.max(0, n.z);
      A[i * 3] = 1 - occ / ws;
      A[i * 3 + 1] = Math.min(1, front * (gs(0, 0.045, 0.02, 0.035, 0.022, 0.05) * 0.8 + gs(0, -0.03, 0.04, 0.012, 0.03, 0.04) + gs(0, -0.105, 0.02, 0.018, 0.012, 0.05) * 0.5) + front * gs(0, -0.068, 0.03, 0.024, 0.010, 0.04) * 0.9);
      A[i * 3 + 2] = Math.min(1, gs(0.075, -0.015, -0.085, 0.012, 0.035, 0.04) + gs(-0.075, -0.015, -0.085, 0.012, 0.035, 0.04) + gs(0, -0.04, 0.045, 0.018, 0.012, 0.02) * 0.6);
    }
    /* 4.º canal: couro cabeludo (0–1) */
    const A4 = new Float32Array(nv * 4); for (let i = 0; i < nv; i++) { for (let c = 0; c < 3; c++) A4[i * 4 + c] = A[i * 3 + c]; A4[i * 4 + 3] = name === 'body' ? scalpW[i] : 0; }
    aux[name] = A4;
  }
  g.dispose();
}
const q16 = a => Int16Array.from(a, v => Math.round(Math.max(-2.04, Math.min(2.04, v)) * 16000));
const doc = new Document();
doc.createExtension(KHRMeshQuantization).setRequired(true);
await MeshoptEncoder.ready;
doc.createExtension(EXTMeshoptCompression).setRequired(true).setEncoderOptions({ method: EXTMeshoptCompression.EncoderMethod.QUANTIZE });
const buf = doc.createBuffer();
const scene = doc.createScene('subject');
let tris = 0;
for (const [name, m] of PARTS) {
  const uvOk = m.uv.every(v => v >= 0 && v <= 1);
  const prim = doc.createPrimitive()
    .setAttribute('POSITION', doc.createAccessor().setType('VEC3').setArray(q16(m.pos)).setBuffer(buf))
    .setAttribute('NORMAL', doc.createAccessor().setType('VEC3').setNormalized(true).setArray(Int8Array.from(m.nrm, v => Math.round(v * 127))).setBuffer(buf))
    .setAttribute('TEXCOORD_0', doc.createAccessor().setType('VEC2').setNormalized(uvOk).setArray(uvOk ? Uint16Array.from(m.uv, v => Math.round(v * 65535)) : m.uv).setBuffer(buf))
    .setIndices(doc.createAccessor().setType('SCALAR').setArray(m.pos.length / 3 < 65535 ? Uint16Array.from(m.idx) : m.idx).setBuffer(buf));
  if (aux[name]) prim.setAttribute('_AUX', doc.createAccessor().setType('VEC4').setNormalized(true).setArray(Uint8Array.from(aux[name], v => Math.round(Math.max(0, Math.min(1, v)) * 255))).setBuffer(buf));
  scene.addChild(doc.createNode(name).setScale([1 / 16000, 1 / 16000, 1 / 16000]).setMesh(doc.createMesh(name).addPrimitive(prim)));
  tris += m.idx.length / 3;
  console.log(name.padEnd(8), (m.pos.length / 3) + ' v', (m.idx.length / 3) + ' t');
}
scene.setExtras({ ref });
fs.mkdirSync(path.join(OUT, 'tex'), { recursive: true });
await new NodeIO().registerExtensions([KHRMeshQuantization, EXTMeshoptCompression]).registerDependencies({ 'meshopt.encoder': MeshoptEncoder }).write(path.join(OUT, 'subject.glb'), doc);
console.log('subject.glb', (fs.statSync(path.join(OUT, 'subject.glb')).size / 1024).toFixed(0) + ' KB', tris + ' triângulos', JSON.stringify(ref));

/* ── texturas ────────────────────────────────────────────────────────── */
const CL = f => S(`clothes/${SP.clothes}/${SP.clothes}_${f}.png`);
const TEX = [
  ['hair', S(`hair/${SP.hair}/${SP.hairTex}`), 1024, 86, true],
  ['brows', S(`eyebrows/${SP.brows}/${SP.brows}.png`), 512, 90, true],
  ['lashes', S(`eyelashes/${SP.lashes}/${SP.lashes}.png`), 256, 90, true],
  ['clothes-n', CL('normal'), 1024, 88],
  ['clothes-ao', CL('ao'), 1024, 82],
  ['shoes', S(`clothes/${SP.shoes}/${SP.shoes}_diffuse.png`), 512, 85],
];
/* pele com o couro cabeludo pintado (rasteriza os triângulos do corpo no espaço UV) */
{
  const SZ = 2048;
  const { data } = await sharp(S('skins/' + SP.skin)).removeAlpha().resize(SZ, SZ).raw().toBuffer({ resolveWithObject: true });
  const hairRaw = await sharp(S(`hair/${SP.hair}/${SP.hairTex}`)).resize(256, 256).raw().toBuffer();
  let hr = 0, hg = 0, hb = 0, hn = 0;
  for (let i = 0; i < hairRaw.length; i += 4) if (hairRaw[i + 3] > 200) { hr += hairRaw[i]; hg += hairRaw[i + 1]; hb += hairRaw[i + 2]; hn++; }
  const HC = [hr / hn * 0.5, hg / hn * 0.5, hb / hn * 0.5];
  if (SP.grey) { const l = (HC[0] + HC[1] + HC[2]) / 3; HC.fill(Math.min(255, l * 2.6)); }
  const body = PARTS.find(p => p[0] === 'body')[1], o = Buffer.from(data);
  const wmap = new Float32Array(SZ * SZ);
  for (let k = 0; k < body.idx.length; k += 3) {
    const ids = [body.idx[k], body.idx[k + 1], body.idx[k + 2]];
    const ws = ids.map(i => scalpW[i]); if (Math.max(...ws) <= 0) continue;
    const P2 = ids.map(i => [body.uv[i * 2] * SZ, body.uv[i * 2 + 1] * SZ]);
    const x0 = Math.max(0, Math.floor(Math.min(...P2.map(p => p[0])))), x1 = Math.min(SZ - 1, Math.ceil(Math.max(...P2.map(p => p[0]))));
    const y0 = Math.max(0, Math.floor(Math.min(...P2.map(p => p[1])))), y1 = Math.min(SZ - 1, Math.ceil(Math.max(...P2.map(p => p[1]))));
    const [a, b, c] = P2, den = (b[1] - c[1]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[1] - c[1]);
    if (Math.abs(den) < 1e-9) continue;
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const px = x + 0.5, py = y + 0.5;
      const l1 = ((b[1] - c[1]) * (px - c[0]) + (c[0] - b[0]) * (py - c[1])) / den;
      const l2 = ((c[1] - a[1]) * (px - c[0]) + (a[0] - c[0]) * (py - c[1])) / den, l3 = 1 - l1 - l2;
      if (l1 < -0.02 || l2 < -0.02 || l3 < -0.02) continue;
      const w = Math.max(0, l1 * ws[0] + l2 * ws[1] + l3 * ws[2]);
      wmap[y * SZ + x] = Math.max(wmap[y * SZ + x], w);
    }
  }
  for (let i = 0; i < SZ * SZ; i++) { const w = wmap[i] * 0.92; if (w <= 0) continue; for (let c = 0; c < 3; c++) o[i * 3 + c] = o[i * 3 + c] * (1 - w) + HC[c] * w; }
  await sharp(o, { raw: { width: SZ, height: SZ, channels: 3 } }).webp({ quality: 86 }).toFile(path.join(OUT, 'tex', 'skin.webp'));
  /* relevo da pele tirado do próprio desenho: o que é mais escuro do que a
     vizinhança (poros, rugas, linhas dos lábios) fica mais fundo. Duas escalas. */
  const G0 = await sharp(data, { raw: { width: SZ, height: SZ, channels: 3 } }).greyscale().raw().toBuffer();
  const gb = async r => sharp(G0, { raw: { width: SZ, height: SZ, channels: 1 } }).blur(r).toColourspace('b-w').raw().toBuffer();
  const [b1, b2, b3] = [await gb(0.8), await gb(5), await gb(22)], h = new Float32Array(SZ * SZ);
  let sd = 0; for (let k = 0; k < h.length; k++) { const m = Math.max(24, b3[k]); h[k] = (b1[k] - b2[k]) / m + 0.55 * (b2[k] - b3[k]) / m; sd += h[k] * h[k]; }
  const lim = Math.sqrt(sd / h.length) * 5; for (let k = 0; k < h.length; k++) h[k] = lim * Math.tanh(h[k] / lim) * (1 - wmap[k]);
  const nm = Buffer.alloc(SZ * SZ * 3), at = (x, y) => h[Math.min(SZ - 1, Math.max(0, y)) * SZ + Math.min(SZ - 1, Math.max(0, x))];
  for (let y = 0; y < SZ; y++) for (let x = 0; x < SZ; x++) {
    const dx = (at(x + 1, y) - at(x - 1, y)) * 5, dy = (at(x, y + 1) - at(x, y - 1)) * 5, l = 1 / Math.hypot(dx, dy, 1), k = (y * SZ + x) * 3;
    nm[k] = 127.5 - dx * l * 127.5; nm[k + 1] = 127.5 + dy * l * 127.5; nm[k + 2] = 127.5 + l * 127.5;
  }
  await sharp(nm, { raw: { width: SZ, height: SZ, channels: 3 } }).webp({ quality: 80, smartSubsample: true }).toFile(path.join(OUT, 'tex', 'skin-n.webp'));
}
for (const [id, file, size, q, alpha] of TEX) {
  if (SP.fur && id === 'hair') continue;
  if (SP.grey && (id === 'hair' || id === 'brows')) {      /* cabelo grisalho: tira a cor e sobe os tons */
    const { data, info } = await sharp(file).ensureAlpha().resize(size, size).raw().toBuffer({ resolveWithObject: true });
    for (let k = 0; k < data.length; k += 4) { const l = (data[k] + data[k + 1] + data[k + 2]) / 3, v = Math.min(235, (id === 'hair' ? 70 : 60) + l * 1.35); for (let c = 0; c < 3; c++) data[k + c] = data[k + c] * (1 - SP.grey) + v * SP.grey * [1, 0.985, 0.96][c]; }
    await sharp(data, { raw: info }).webp({ quality: q, alphaQuality: 90 }).toFile(path.join(OUT, 'tex', id + '.webp')); continue;
  }
  if (!fs.existsSync(file)) {        /* o fato não traz mapa de normais: plano */
    await sharp({ create: { width: 8, height: 8, channels: 3, background: id === 'clothes-n' ? '#8080ff' : '#ffffff' } }).webp({ lossless: true }).toFile(path.join(OUT, 'tex', id + '.webp')); continue;
  }
  if (SP.hairRGB && id === 'hair') {      /* a textura traz brilhos pintados, raiz esverdeada e pontas vermelhas: fica só o desenho dos fios, o brilho é das luzes */
    const { data, info } = await sharp(file).ensureAlpha().resize(size, size).raw().toBuffer({ resolveWithObject: true });
    const L = Buffer.alloc(size * size); const A = Buffer.alloc(size * size); for (let k = 0; k < L.length; k++) { A[k] = data[k * 4 + 3]; L[k] = (data[k * 4] * 0.3 + data[k * 4 + 1] * 0.59 + data[k * 4 + 2] * 0.11) * A[k] / 255; }
    const bl = b => sharp(b, { raw: { width: size, height: size, channels: 1 } }).blur(9).toColourspace('b-w').raw().toBuffer(), B = await bl(L), BA = await bl(A);
    for (let k = 0; k < L.length; k++) { B[k] = Math.min(255, B[k] * 255 / Math.max(16, BA[k])); if (A[k] < 40) L[k] = B[k]; }
    for (let k = 0; k < L.length; k++) { const v = Math.min(1.45, Math.max(0.35, L[k] / Math.max(10, B[k]))) ** 1.3 * (0.86 + 0.14 * Math.min(1, B[k] / 60)); for (let c = 0; c < 3; c++) data[k * 4 + c] = Math.min(255, SP.hairRGB[c] * v); }
    await sharp(data, { raw: info }).webp({ quality: q, alphaQuality: 90 }).toFile(path.join(OUT, 'tex', id + '.webp')); continue;
  }
  await sharp(file).resize(size, size).webp({ quality: q, alphaQuality: alpha ? 90 : undefined }).toFile(path.join(OUT, 'tex', id + '.webp'));
}

/* olho: o branco do atlas é avermelhado de mais; aproxima-o de um branco quente */
{
  const { data, info } = await sharp(M('eyes/materials/brown_eye.png')).removeAlpha().resize(1024, 1024).raw().toBuffer({ resolveWithObject: true });
  for (let k = 0; k < data.length; k += 3) { const [r, g, b] = [data[k], data[k + 1], data[k + 2]], mn = Math.min(r, g, b); if (mn < 95) continue;
    const w = Math.min(1, (mn - 95) / 50), l = (r + g + b) / 3 * 0.96; data[k] = r + (l * 1.03 - r) * 0.75 * w; data[k + 1] = g + (l - g) * 0.75 * w; data[k + 2] = b + (l * 0.97 - b) * 0.75 * w; }
  await sharp(data, { raw: info }).webp({ quality: 88 }).toFile(path.join(OUT, 'tex', 'eye.webp'));
}
/* roupa. A t-shirt da Inês é repintada lisa: sai o logótipo MakeHuman (marca). */
if (SP.shirt) {
  const { data, info } = await sharp(CL('diffuse')).removeAlpha().resize(1024, 1024).raw().toBuffer({ resolveWithObject: true });
  const W = info.width, H = info.height, o = Buffer.from(data), C = SP.shirt;
  const isBg = (r, g, b) => Math.abs(r - g) < 14 && Math.abs(g - b) < 14 && r > 150;
  let seed = 7; const rnd = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (!(y < H * 0.46 || (x > W * 0.7 && y > H * 0.55 && y < H * 0.9))) continue;
    const k = (y * W + x) * 3; if (isBg(data[k], data[k + 1], data[k + 2])) continue;
    const e = (rnd() - 0.5) * 9; for (let c = 0; c < 3; c++) o[k + c] = Math.max(0, Math.min(255, C[c] + e));
  }
  await sharp(o, { raw: { width: W, height: H, channels: 3 } }).webp({ quality: 86 }).toFile(path.join(OUT, 'tex', 'clothes.webp'));
} else await sharp(CL('diffuse')).removeAlpha().resize(1024, 1024).webp({ quality: 86 }).toFile(path.join(OUT, 'tex', 'clothes.webp'));
console.log('texturas em', path.join(OUT, 'tex'));
}

const only = process.argv.slice(2);
for (const id of Object.keys(PEOPLE)) if (!only.length || only.includes(id)) await build(id, PEOPLE[id]);
