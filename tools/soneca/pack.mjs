/* Operação Soneca — junta as esculturas de sculpt.py num só ficheiro, simplificadas em 2 níveis de pormenor.
   node tools/soneca/pack.mjs <pasta-temporária> assets/models/soneca/people.bin
   Formato: "SNC1" · u32 tamanho do JSON · JSON · dados (posições i16 pela caixa, normais i8 + oclusão u8, ossos/pesos u8, cor u8, índices u16) */
import { createRequire } from 'module';
const MS = createRequire(new URL('../studio/package.json', import.meta.url))('meshoptimizer').MeshoptSimplifier;   /* npm i em tools/studio */
import fs from 'fs';
await MS.ready; MS.useExperimentalFeatures = true;
const [dir, out] = process.argv.slice(2);
/* triângulos por nível: [perto, longe] */
const TGT = { man: [9800, 1900], woman: [9800, 1900], h_short: [1700, 260], h_bald: [500, 120], h_long: [2100, 320], h_bun: [1500, 260], h_pony: [1700, 280], h_curly: [2100, 300], h_mustache: [420, 90], h_beard: [900, 160], gloveR: [6500], gloveL: [6500], a_dog: [3000, 500], a_dog2: [2600, 420], a_cat: [2600, 420], a_cow: [4200, 700], a_sheep: [3600, 560], a_gull: [1300, 260], a_pigeon: [1300, 260], a_duck: [1500, 300], a_hen: [1600, 320] };
const hdr = {}, blobs = []; let off = 0;
const put = a => { const b = Buffer.from(a.buffer, a.byteOffset, a.byteLength), pad = (4 - b.length % 4) % 4; const o = off; blobs.push(b, Buffer.alloc(pad)); off += b.length + pad; return o; };
const rd = (n, k, T) => { const b = fs.readFileSync(`${dir}/${n}.${k}`); return new T(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); };
const seen = Object.keys(TGT).filter(n => fs.existsSync(`${dir}/${n}.json`));
for (const n of seen) {
  const m = JSON.parse(fs.readFileSync(`${dir}/${n}.json`)), P = rd(n, 'P', Float32Array), N = rd(n, 'N', Float32Array), ao = rd(n, 'ao', Float32Array), T = rd(n, 'T', Uint32Array);
  const I = m.skin && rd(n, 'I', Uint8Array), W = m.skin && rd(n, 'W', Float32Array), R = m.skin && rd(n, 'R', Float32Array), C = m.col && rd(n, 'C', Float32Array), B = m.col && rd(n, 'B', Uint8Array);
  /* atributos a respeitar ao simplificar: normal e, nos animais, a cor (senão as manchas esborratam) */
  const na = C ? 6 : 3, at = new Float32Array(m.n * na); for (let i = 0; i < m.n; i++) { for (let k = 0; k < 3; k++) at[i * na + k] = N[i * 3 + k]; if (C) for (let k = 0; k < 3; k++) at[i * na + 3 + k] = C[i * 3 + k]; }
  const wt = C ? [.35, .35, .35, .8, .8, .8] : [.4, .4, .4];
  /* cara e mãos: mais densas do que o tronco (o olho vai lá parar) */
  let parts = [T];
  if (R) { const g = [[], [], [], []]; for (let i = 0; i < T.length; i += 3) g[R[T[i]]].push(T[i], T[i + 1], T[i + 2]); parts = g.map(a => new Uint32Array(a)); }
  const share = R ? [.42, .08, .17, .33] : [1];
  const lods = TGT[n].map((tg, l) => { const r = []; parts.forEach((p, i) => { const [x] = MS.simplifyWithAttributes(p, P, 3, at, na, wt, null, Math.min(p.length, Math.round(tg * share[i]) * 3), l ? .2 : .05, []); for (const v of x) r.push(v); }); return new Uint32Array(r); });
  /* só os vértices usados */
  const map = new Int32Array(m.n).fill(-1), use = []; const idx = lods.map(L => L.map(v => (map[v] < 0 ? (map[v] = use.push(v) - 1) : map[v]))); const nv = use.length;
  const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; use.forEach(v => { for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], P[v * 3 + k]); hi[k] = Math.max(hi[k], P[v * 3 + k]); } });
  const p = new Uint16Array(nv * 3), q = new Int8Array(nv * 4); use.forEach((v, i) => { for (let k = 0; k < 3; k++) { p[i * 3 + k] = Math.round((P[v * 3 + k] - lo[k]) / (hi[k] - lo[k]) * 65535); q[i * 4 + k] = Math.round(N[v * 3 + k] * 127); } q[i * 4 + 3] = Math.round(ao[v] * 127); });
  const h = hdr[n] = { n: nv, lo, hi, p: put(p), q: put(q), lod: idx.map(L => { const u = nv < 65536 ? Uint16Array.from(L) : L; return [put(u), u.length]; }) };
  if (R) { const a = new Uint8Array(nv * 4), b = new Uint8Array(nv * 4), r = new Uint8Array(nv); use.forEach((v, i) => { let s = 0; for (let k = 0; k < 4; k++) { a[i * 4 + k] = I[v * 4 + k]; b[i * 4 + k] = Math.round(W[v * 4 + k] * 255); s += b[i * 4 + k]; } b[i * 4] += 255 - s; r[i] = R[v]; }); h.i = put(a); h.w = put(b); h.r = put(r); }
  if (C) { const c = new Uint8Array(nv * 4); use.forEach((v, i) => { for (let k = 0; k < 3; k++) c[i * 4 + k] = Math.round(Math.min(1, C[v * 3 + k]) * 255); c[i * 4 + 3] = B[v]; }); h.c = put(c); h.piv = m.piv; }
  console.log(n, nv, 'vértices', idx.map(L => L.length / 3).join(' / '), 'triângulos');
}
const js = Buffer.from(JSON.stringify(hdr)), pad = (4 - js.length % 4) % 4, H = Buffer.alloc(8); H.write('SNC1'); H.writeUInt32LE(js.length + pad, 4);
fs.writeFileSync(out, Buffer.concat([H, js, Buffer.alloc(pad, 32), ...blobs])); console.log(out, (fs.statSync(out).size / 1024).toFixed(0), 'KB');
