/* Prego a Fundo — pinturas: farda da polícia, cores, táxis e empresas do trânsito. Tudo desenhado aqui e projetado na carroçaria pelo sombreador */
import * as THREE from 'three';
const tela = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); f(x, w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
const FN = '900 1px "Arial Black",Arial,system-ui';
const letra = (x, t, X, Y, h, cor, larg, est = '') => { x.font = est + FN.replace('1px', h + 'px'); x.fillStyle = cor; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(t, X, Y, larg); };
/* a carroçaria vai de -2.4 a 2.4 no comprimento e de 0 a 2.4 na altura; a frente fica à direita */
const LX = 1024, LY = 512, px = z => (z + 2.4) / 4.8 * LX, py = y => (1 - y / 2.4) * LY;
const AZ = '#1443a8', AM = '#f4e21c';
const xadrez = (x, z0, z1, y0, y1, n) => { const w = (z1 - z0) / n, h = (y1 - y0) / 2; for (let i = 0; i < n; i++) for (let j = 0; j < 2; j++) { x.fillStyle = (i + j) % 2 ? AZ : AM; x.fillRect(px(z0 + i * w), py(y0 + (j + 1) * h), w / 4.8 * LX + 1, h / 2.4 * LY + 1); } };
let pol = null; const farda = () => pol || (pol = {
  lado: baixo => tela(LX, LY, x => { const y0 = .4 + baixo, y1 = .66 + baixo; xadrez(x, -2.3, -.62, y0, y1, 8); xadrez(x, .92, 2.3, y0, y1, 6); x.fillStyle = AZ; x.fillRect(px(-.62), py(y1 + .012), px(.92) - px(-.62), 3); x.fillRect(px(-.62), py(y0), px(.92) - px(-.62), 3); letra(x, 'POLÍCIA', px(.15), py((y0 + y1) / 2) + 2, 58, AZ, 300); x.fillStyle = AZ; x.fillRect(0, py(y0 - .035), LX, 7); }),
  topo: tela(512, LX, (x, w, h) => { /* v: frente em cima */ const f = z => (2.4 - z) / 4.8 * h; x.fillStyle = AZ; x.beginPath(); x.moveTo(w * .12, f(2.3)); x.lineTo(w * .5, f(1.75)); x.lineTo(w * .88, f(2.3)); x.lineTo(w * .88, f(2.02)); x.lineTo(w * .5, f(1.47)); x.lineTo(w * .12, f(2.02)); x.fill(); x.save(); x.translate(w / 2, f(1.2)); x.rotate(Math.PI); letra(x, 'POLÍCIA', 0, 0, 58, AZ, 300); x.restore(); letra(x, 'P 27', w / 2, f(-.62), 74, AZ, 240); }) });
const MARCAS = [
  null, null,
  { c: '#ffd400', f: x => { x.fillStyle = '#c8102e'; x.beginPath(); x.moveTo(px(-2.4), py(.95)); x.lineTo(px(.5), py(.95)); x.lineTo(px(.75), py(1.12)); x.lineTo(px(-2.4), py(1.12)); x.fill(); letra(x, 'VAI JÁ', px(-1), py(1.5), 84, '#c8102e', 420, 'italic '); letra(x, 'ENCOMENDAS', px(-1), py(1.03), 30, '#fff', 330); } },
  { c: '#f6f1e4', f: x => { x.fillStyle = '#8a4b20'; x.fillRect(0, py(.72), LX, 200); letra(x, 'Padaria', px(-1), py(1.55), 84, '#8a4b20', 420, 'italic '); letra(x, 'DO BAIRRO', px(-1), py(1.18), 36, '#d08a2c', 330); } },
  { c: '#1d62b8', f: x => { x.fillStyle = '#fff'; x.beginPath(); x.ellipse(px(-1), py(1.32), 178, 84, 0, 0, 7); x.fill(); letra(x, 'FRIO', px(-1), py(1.42), 80, '#1d62b8', 300); letra(x, 'PEIXE FRESCO', px(-1), py(1.1), 27, '#1d62b8', 250); } },
  { c: '#ff7f1f', f: x => { for (let i = 0; i < 24; i++) { x.fillStyle = i % 2 ? '#fff' : '#d11f1f'; x.beginPath(); const X = i * 46; x.moveTo(X, py(.62)); x.lineTo(X + 46, py(.62)); x.lineTo(X + 70, py(.8)); x.lineTo(X + 24, py(.8)); x.fill(); } letra(x, 'ESTRADAS', px(-1), py(1.4), 66, '#fff', 380); } },
  { c: '#2f8f4e', f: x => { x.fillStyle = '#e9f5e6'; x.fillRect(0, py(2.4), LX, py(1.75) - py(2.4)); letra(x, 'HORTA VIVA', px(-1), py(1.32), 60, '#fff', 390); } }];
const TINTAS = { sedan: ['#e9ebee', '#17191d', '#7d848b', '#b9c0c6', '#23477a', '#a3191f', '#2d4a3b', '#d9cfb8', '#5b2430'], suv: ['#f0efea', '#2b2f34', '#4f6d5b', '#8c949b', '#7a2a30', '#27456b', '#c9a46a', '#3d4148'], van: ['#f4f1e8', '#c9ced2', '#f4f1e8', '#5d6a75'] };
/* projeta desenho e cor na carroçaria. eixo: 'z' se o comprimento for z, 'x' se for x */
const projeta = (m, { eixo, lado, topo, cor, chave, tecto }) => {
  const ant = m.onBeforeCompile, U = { uLado: { value: lado || null }, uTopo: { value: topo || null }, uCor: { value: new THREE.Color(cor || '#fff') }, uChave: { value: new THREE.Color(chave || '#000') }, uTecto: { value: new THREE.Color(tecto || '#000') } };
  m.onBeforeCompile = (s, r) => {
    ant && ant.call(m, s, r); Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vQ,vQn;').replace('#include <begin_vertex>', `#include <begin_vertex>\nvQ=${eixo === 'x' ? 'vec3(-position.z,position.y,position.x)' : 'position'};vQn=${eixo === 'x' ? 'vec3(-normal.z,normal.y,normal.x)' : 'normal'};`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vQ,vQn;uniform sampler2D uLado,uTopo;uniform vec3 uCor,uChave,uTecto;')
      .replace('#include <color_fragment>', `#include <color_fragment>
{vec3 n=normalize(vQn);float pt=1.,lz=1.;${chave ? '/* quanto da tinta original há neste ponto (as juntas e a sombra escurecem-na) */float ka=dot(diffuseColor.rgb,uChave)/dot(uChave,uChave);pt=(1.-smoothstep(.02,.07,length(diffuseColor.rgb-ka*uChave)))*smoothstep(.12,.3,ka);lz=min(ka,1.1);diffuseColor.rgb=mix(diffuseColor.rgb,uCor*lz,pt);' : ''}
${tecto ? 'diffuseColor.rgb=mix(diffuseColor.rgb,uTecto*lz,pt*smoothstep(1.02,1.05,vQ.y));' : ''}
${lado ? 'if(abs(n.x)>.5){float s=sign(vQ.x);vec4 t=texture2D(uLado,vec2(.5+vQ.z/4.8*1.,vQ.y/2.4));vec4 t2=texture2D(uLado,vec2(.5+vQ.z/4.8,vQ.y/2.4));t=t2;diffuseColor.rgb=mix(diffuseColor.rgb,t.rgb*lz,t.a*pt);}' : ''}
${topo ? 'if(n.y>.6&&abs(n.x)<.6){vec4 t=texture2D(uTopo,vec2(.5-vQ.x/2.2,.5+vQ.z/4.8));diffuseColor.rgb=mix(diffuseColor.rgb,t.rgb*lz,t.a*pt);}' : ''}}`);
  };
  const k = (m.customProgramCacheKey ? m.customProgramCacheKey() : '') + eixo + !!lado + !!topo + !!chave + !!tecto; m.customProgramCacheKey = () => k; return m;
};
/* o texto lê-se dos dois lados: o lado direito usa o desenho virado */
const doisLados = m => { const ant = m.onBeforeCompile; m.onBeforeCompile = (s, r) => { ant.call(m, s, r); s.fragmentShader = s.fragmentShader.replace('vec4 t=texture2D(uLado,vec2(.5+vQ.z/4.8*1.,vQ.y/2.4));', 'vec4 t;').replace('vec4 t2=texture2D(uLado,vec2(.5+vQ.z/4.8,vQ.y/2.4));', 'float ce=uVira;vec2 q=vec2(.5+vQ.z/4.8,vQ.y/2.4);if(s>0.&&abs(vQ.z-ce)<uLarg)q.x=.5+(2.*ce-vQ.z)/4.8;vec4 t2=texture2D(uLado,q);').replace('uniform vec3 uCor', 'uniform float uVira,uLarg;uniform vec3 uCor'); s.uniforms.uVira = { value: m.userData.vira }; s.uniforms.uLarg = { value: m.userData.larg }; }; const k = m.customProgramCacheKey(); m.customProgramCacheKey = () => k + '2'; return m; };
const CHAVE = { sedan: '#d8dade', suv: '#29465f', van: '#eeece2' };
const nova = m => { const c = m.clone(); c.onBeforeCompile = m.onBeforeCompile; c.customProgramCacheKey = m.customProgramCacheKey; return c; };
const guarda = new Map(), uma = (k, f) => guarda.get(k) || (guarda.set(k, f()), guarda.get(k));
/* material de um carro de trânsito, conforme o número dele */
export const transito = (kind, n, m) => {
  const chave = new THREE.Color(CHAVE[kind]); if (kind === 'sedan' && n % 5 === 3) return uma('taxi', () => projeta(nova(m), { eixo: 'x', cor: '#14161a', chave, tecto: '#2fa57c' }));
  if (kind === 'van') { const M = MARCAS[n % MARCAS.length]; if (M) return uma('van' + n % MARCAS.length, () => { const k = nova(m); k.userData = { vira: -1, larg: 1.15 }; return doisLados(projeta(k, { eixo: 'x', cor: M.c, chave, lado: tela(LX, LY, M.f) })); }); }
  const t = TINTAS[kind], c = t[(n * 7 + 3) % t.length]; return uma(kind + c, () => projeta(nova(m), { eixo: 'x', cor: c, chave }));
};
export const eTaxi = (kind, n) => kind === 'sedan' && n % 5 === 3;
export const patrulha = m => uma('patrulha', () => { const k = nova(m); k.userData = { vira: .15, larg: .75 }; return doisLados(projeta(k, { eixo: 'x', cor: '#eef1f4', chave: new THREE.Color(CHAVE.sedan), lado: farda().lado(.02), topo: farda().topo })); });
export const interceptor = m => { m.userData = { ...m.userData, vira: .15, larg: .75 }; return doisLados(projeta(m, { eixo: 'z', lado: farda().lado(-.02), topo: farda().topo })); };
/* caixa do camião de distribuição */
const CAMIOES = [['#f3f4f2', '#c8102e', 'SOL & MAR', 'CONSERVAS'], ['#f3f4f2', '#0f6b4a', 'AZEITE NOBRE', 'DO ALENTEJO'], ['#ffcf2e', '#1b2430', 'LEVA TUDO', 'MUDANÇAS'], ['#2453a6', '#ffffff', 'ONDA FRIA', 'GELADOS']];
export const caixaCamiao = n => uma('cx' + n % 4, () => { const [a, b, t, u] = CAMIOES[n % 4], mp = tela(1024, 512, (x, w, h) => { x.fillStyle = a; x.fillRect(0, 0, w, h); x.fillStyle = b; x.beginPath(); x.moveTo(0, h * .82); x.bezierCurveTo(w * .3, h * .62, w * .6, h * .98, w, h * .72); x.lineTo(w, h); x.lineTo(0, h); x.fill(); letra(x, t, w / 2, h * .36, 128, b, w * .84, 'italic '); letra(x, u, w / 2, h * .6, 50, b, w * .6); x.strokeStyle = '#0002'; for (let i = 1; i < 8; i++) { x.beginPath(); x.moveTo(i * w / 8, 0); x.lineTo(i * w / 8, h); x.stroke(); } });
  const m = new THREE.MeshStandardMaterial({ map: mp, roughness: .5 }); m.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vQ,vQn;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvQ=position;vQn=normal;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vQ,vQn;').replace('#include <map_fragment>', 'vec2 q=abs(vQn.x)>.5?vec2(.5-sign(vQ.x)*(vQ.z+.72)/5.1,(vQ.y-.86)/2.28):vec2(.02,.95);if(vQn.z<-.5)q=vec2(.5-vQ.x/2.4,(vQ.y-.86)/2.28*.9+.05);diffuseColor.rgb*=texture2D(map,q).rgb;'); }; m.defines = { USE_UV: '' }; m.customProgramCacheKey = () => 'cxcam'; return m; });
