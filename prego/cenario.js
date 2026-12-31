/* Prego a Fundo — cenário: plantas, casas, campos e o que se vê à beira da estrada.
   Os modelos são originais (forja/plantas.mjs e forja/casas.mjs); aqui escolhe-se o que cabe em cada mundo e compõe-se a paisagem por grupos. */
import * as THREE from 'three';
import { leBin } from './mota.js';
import { fbm, HW } from './tracos.js';
const cl = (x, a, b) => x < a ? a : x > b ? b : x, lerp = (a, b, t) => a + (b - a) * t, V = (x, y, z) => new THREE.Vector3(x, y, z), PI = Math.PI;
const RUID = `float hh(vec2 p){vec3 a=fract(vec3(p.xyx)*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
float hn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y);}`;

/* cores das casas por mundo: cada sítio tem a sua paleta */
const TINTA = {
  costa: ['#fbf8f0', '#fbf8f0', '#f6e3b4', '#f2c9a8', '#cfe3e6', '#f7efe0', '#efb9a0'], serra: ['#efe6d4', '#e6d6b8', '#f4efe4', '#dcc7a2', '#e9d9c4'],
  deserto: ['#d99a68', '#c98456', '#e6b483', '#d28d6a', '#e8c79c'], neve: ['#e9dcc3', '#d9b98c', '#c9a27c', '#dfe3dc', '#b8c4b0'], cidade: ['#2f6b5a', '#8a2f2a', '#2a4f7a', '#3a3f45'] };
const RISCA = ['#2f6fb0', '#c8402f', '#2f8a5a', '#e0a32c', '#4a4f8a'], AZUL = ['#9fc0d8', '#d8c58a', '#a9cdb4', '#d7dfe4', '#cf9f8a'], TOLDO = ['#c0392b', '#1f6f8a', '#d9942a', '#2f7a4a'];
const PAL = { riscas: RISCA, cafe: ['#2a8fa8', '#d9942a', '#c8402f'], predio: AZUL, bomba: ['#c23a30', '#1f6f8a', '#e0a02c'], deposito: ['#9a6a44', '#b7bcc0', '#8a4a34'], quiosque: ['#1f5a48', '#7a2430', '#24466e'] };

/* folhas: a normal vem da copa e não do cartão, por isso a luz modela a árvore inteira */
const folhagem = (map, E, uT, noite) => {
  const m = new THREE.MeshStandardMaterial({ map, alphaTest: .42, side: THREE.DoubleSide, roughness: .82, envMapIntensity: E.env * .8 });
  m.onBeforeCompile = s => {
    s.uniforms.uT = uT;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 cor;varying vec3 vF;varying float vNv;uniform float uT;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
vec3 oi=vec3(instanceMatrix[3].xyz);float hi=fract(oi.x*.173+oi.z*.291),hj=fract(oi.x*.071-oi.z*.113);vF=cor.rgb*1.992*mix(vec3(.84,.9,.82),vec3(1.14,1.06,.96),hi)*(.88+.26*hj);
vNv=smoothstep(.62,.95,min(cor.r,min(cor.g,cor.b)));{float a=cor.a,f=uT*1.7+oi.x*.09+oi.z*.07;transformed.x+=a*(sin(f)*.11+sin(f*2.7+position.y*2.)*.035);transformed.z+=a*cos(f*.83+position.x)*.07;}`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vF;varying float vNv;')
      .replace('#include <map_fragment>', `vec4 tx=texture2D(map,vMapUv);vec2 du=fwidth(vMapUv)*vec2(2048.,1536.);tx.a*=1.+clamp(log2(max(max(du.x,du.y),1.)),0.,5.)*.3;diffuseColor*=tx;diffuseColor.rgb=mix(diffuseColor.rgb*vF,vec3(.8,.86,.94)*(.75+.8*dot(tx.rgb,vec3(.6))),vNv);`)
      .replace('#include <normal_fragment_begin>', 'float faceDirection=1.;vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;')
      .replace('#include <emissivemap_fragment>', `totalEmissiveRadiance+=diffuseColor.rgb*${noite ? '.004' : '.07'};`);
  };
  m.customProgramCacheKey = () => 'folha' + noite; return m;
};
/* paredes e telhados: telha, reboco, pedra, tábua… desenhados na placa gráfica à escala verdadeira, sem texturas */
const construcao = (E, noite, id) => {
  const m = new THREE.MeshStandardMaterial({ roughness: .8, envMapIntensity: E.env });
  m.userData.cor = 1;
  m.onBeforeCompile = s => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 cor;attribute vec4 mt;attribute vec2 uvf;varying vec4 vCo;varying vec3 vPu;varying vec2 vYi;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvCo=vec4(pow(cor.rgb,vec3(2.2)),cor.a);vPu=vec3(uvf,mt.x*255.);vYi=vec2(position.y,fract(instanceMatrix[3].x*.137+instanceMatrix[3].z*.071));');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec4 vCo;varying vec3 vPu;varying vec2 vYi;float rg=.8,mtl=0.;vec3 gl=vec3(0.);vec2 inc=vec2(0.);' + RUID)
      .replace('#include <color_fragment>', `
#ifdef USE_COLOR
vec3 tn=vColor;
#else
vec3 tn=vec3(1.);
#endif
vec3 c=vCo.rgb*mix(vec3(1.),tn,vCo.a);vec2 u=vPu.xy;int k=int(vPu.z+.5);vec2 fw=fwidth(u);float lg=max(fw.x,fw.y);float mancha=hn(u*.55+vYi.y*40.);
if(k==1){vec2 q=vec2(u.x/.24,u.y/.36);float r=floor(q.y);vec2 f=fract(q);float v=1.-smoothstep(.25,.9,lg/.24);float on=abs(f.x-.5)*2.;float t=hh(vec2(floor(q.x),r)+vYi.y*31.);c*=mix(.86,(.62+.38*sqrt(max(0.,1.-on*on*.92)))*(.8+.32*t)*(1.-.4*smoothstep(.14,0.,f.y)),v)*(.8+.34*mancha);inc.x=(f.x-.5)*1.5*v;rg=.78;}
else if(k==2){float g=hn(u*3.)*.5+hn(u*11.)*.5;c*=.9+.08*mancha+.06*g;c*=mix(vec3(.74,.7,.64),vec3(1.),smoothstep(-.1,.9,vYi.x+mancha*.35));rg=.92;}
else if(k==3){float q=u.y/.19,r=floor(q),f=fract(q),v=1.-smoothstep(.3,1.,lg/.19);float t=hh(vec2(r,vYi.y*17.)),g=hn(vec2(u.x*1.6+t*20.,u.y*26.));c*=mix(.86,(.72+.36*t)*(.82+.3*g)*(1.-.55*smoothstep(.1,0.,f)),v);inc.y=(f-.5)*-.5*v;rg=.72;}
else if(k==4){float q=u.y/.34,r=floor(q),w=.5+.35*hh(vec2(r,3.)),x=u.x/w+hh(vec2(r,9.));vec2 f=vec2(fract(x),fract(q));float v=1.-smoothstep(.3,1.,lg/.34);float t=hh(vec2(floor(x),r)),b=smoothstep(0.,.07,min(f.x,1.-f.x)*w)*smoothstep(0.,.1,min(f.y,1.-f.y));c*=mix(.84,mix(.55,(.72+.42*t)*(.84+.3*hn(u*7.)),b),v);inc=(f-.5)*-.45*v;rg=.93;}
else if(k==5){vec2 f=vec2(mod(u.x,3.),u.y);float id2=floor(u.x/3.);bool jn=f.x<=1.001&&f.y<=1.001&&f.y>=-.001;float h=hh(vec2(id2,vYi.y*77.));vec3 v0=mix(vec3(.02,.035,.05),vec3(.10,.17,.23),smoothstep(0.,1.,f.y)*.8+.2*h);if(jn){float ct=step(.45,h)*smoothstep(.30,.27,abs(abs(f.x-.5)-.5));v0=mix(v0,vec3(.42,.39,.34),ct*.75);}c=v0;rg=.12;gl=vec3(1.,.66,.32)*step(.42,fract(h*7.3))*(.55+.5*h)*${noite ? '1.6' : '0.'};}
else if(k==6){float f=fract(u.x/.44),w=fw.x/.44;float a=smoothstep(.5-w,.5+w,f)-smoothstep(1.-w,1.,f);a=mix(a,.5,smoothstep(.4,1.,w));c=mix(vec3(.86,.85,.82),c,a);float q=fract(u.x/.22);c*=1.-.18*smoothstep(.08,0.,min(q,1.-q))*(1.-smoothstep(.3,1.,fw.x/.22));c*=.9+.12*mancha;rg=.7;}
else if(k==7){float f=u.x/.16,v=1.-smoothstep(.3,1.,fw.x/.16);c*=.86+.16*mancha+.12*sin(f*6.283)*v;inc.x=cos(f*6.283)*.5*v;rg=.45;mtl=.55;}
else if(k==8){vec2 q=u/.3,f=fract(q)-.5;float v=1.-smoothstep(.25,.9,lg/.3),d=abs(f.x)+abs(f.y),e=length(f);float p=smoothstep(.36,.33,d)-smoothstep(.22,.19,e)+smoothstep(.11,.08,e)+smoothstep(.62,.66,e);c=mix(mix(c,vec3(.86),.42),mix(vec3(.88),c*.62,clamp(p,0.,1.)),v);c*=1.-.25*v*smoothstep(.47,.5,max(abs(f.x),abs(f.y)));c*=.93+.09*mancha;rg=.28;}
else if(k==9){c=vec3(.80,.86,.94)*(.9+.12*hn(u*1.3));rg=.62;}
else if(k==11){gl=c*${noite ? '2.6' : '.7'};}
if(k!=5&&k!=11)c*=.72+.28*smoothstep(-.2,1.1,vYi.x);diffuseColor.rgb=c;`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=rg;').replace('#include <metalnessmap_fragment>', 'float metalnessFactor=mtl;')
      .replace('#include <normal_fragment_maps>', '{vec3 px=dFdx(-vViewPosition),py=dFdy(-vViewPosition);vec2 a=dFdx(vPu.xy),b=dFdy(vPu.xy);float dt=a.x*b.y-a.y*b.x;if(abs(dt)>1e-9){vec3 tu=normalize((px*b.y-py*a.y)/dt+1e-6),tv=normalize((py*a.x-px*b.x)/dt+1e-6);normal=normalize(normal+tu*inc.x*.55+tv*inc.y*.55);}}')
      .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance+=gl;');
  };
  m.customProgramCacheKey = () => 'casa' + noite; return m;
};

export async function cenario({ id, E, leve, noite, mat }) {
  const uT = { value: 0 }, [pl, cs, be, tx] = await Promise.all([leBin('plantas.bin'), leBin(`casas_${id}.bin`), leBin('beira.bin'), new THREE.TextureLoader().loadAsync('mundo/folhas.webp')]);
  tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = leve ? 2 : 4;
  const mf = folhagem(tx, E, uT, noite), mc = construcao(E, noite, id), GE = {}, TAM = {};
  const pequeno = /^(erva|espiga|ervaseca|ramos|piteira|urze|moita1|delineador|marco)$/;
  for (const [H, m] of [[pl, mf], [cs, mc], [be, mc]]) for (const p of H.partes) { p.g.computeBoundingBox(); const b = p.g.boundingBox; GE[p.nome] = [[p.g, m, pequeno.test(p.nome) ? 0 : 1]]; TAM[p.nome] = { x0: b.min.x, x1: b.max.x, z0: b.min.z, z1: b.max.z, r: Math.hypot(b.max.x - b.min.x, b.max.z - b.min.z) / 2 }; }
  return { GE, TAM, uT, mf, mc };
}

/* até onde vale a pena desenhar cada coisa pequena (m) e o tamanho da zona em que se junta */
export const ALCANCE = { erva: 150, espiga: 170, ervaseca: 150, ramos: 170, piteira: 230, urze: 260, moita1: 260, moita0: 420, giesta: 420, neveMoita: 300, delineador: 260, marco: 260, cerca: 480, muro: 480, sebe: 480, bancos: 320, caldeira: 260, bidoes: 300, paragem: 450, quiosque: 500, arbusto0: 380, arbusto1: 380 };

/* ═ composição ═ */
export function compoe(X) {
  const { id, L, M, T, st, at, R, RE, poe, mz, livre, ocupa, dE, fora, dentroDe, leve, noite, S, malha, mat, C: { TAM } } = X, me = leve ? .5 : 1;
  const e = {}, alt = RE.alt, escolhe = l => l[Math.floor(R(l.length - .001))], cor = (m, c) => (m.cor = c, m);
  const seco = (x, z, y) => !(RE.mar && y < 2.2) && !(T.lago && Math.hypot((x - T.lago[0]) / T.lago[2], (z - T.lago[1]) / T.lago[3]) < 1.22) && !RE.VA.some(v => Math.hypot(x - v.x, z - v.z) < v.m + 45);
  const incl = (x, z, r = 4) => Math.hypot(alt(x + r, z) - alt(x - r, z), alt(x, z + r) - alt(x, z - r)) / (2 * r);
  const rente = (s, y0, y) => !dentroDe(M.tuneis, s, 14, 14) && !dentroDe(M.pontes, s, 10, 10) && fora(s, 14) && Math.abs(y - y0) < 4.5;
  const n1 = {};
  /* põe uma planta num ponto, se couber */
  const planta = (k, x, z, t, r, o = {}) => { const y = alt(x, z); if (!seco(x, z, y) || incl(x, z) > (o.de || .7) || !livre(x, z, r) || M.dist(x, z, 40) < 9.5 + (o.copa || .6) * t) return false; ocupa(x, z, r); poe(k, mz(x, y - .12 * t, z, R(6.28), t, t * R(1.14, .9))); n1[k] = (n1[k] || 0) + 1; return true; };

  /* casa virada à estrada; devolve se coube */
  const casa = (k, s, d, o = {}) => {
    const t = TAM[k], r = Math.max(t.x1 - t.x0, t.z1 - t.z0) / 2 * .92, q = Math.sign(d); at(s, d, e); const { x, z, a } = e, y0 = e.y, c = Math.cos(a), n = Math.sin(a);
    if (dE(x, z) < HW + 5 + (t.z1 - t.z0) / 2 || M.dist(x, z, 50) < 10.5 + r || !livre(x, z, r)) return null;
    let mn = 1e9, mx = -1e9; for (const [i, j] of [[-1, -1], [1, -1], [1, 1], [-1, 1], [0, 0]]) { const X2 = x + (c * i - n * j) * r * .8, Z2 = z + (n * i + c * j) * r * .8, y = alt(X2, Z2); if (!seco(X2, Z2, y)) return null; mn = Math.min(mn, y); mx = Math.max(mx, y); }
    if (mx - mn > (o.de || 3) || mx > y0 + 11 || mx < y0 - 9) return null; ocupa(x, z, r);
    const yaw = -a + (q > 0 ? PI : 0) + R(.09, -.09), pal = PAL[k] || TINTA[id]; poe(k, cor(mz(x, mx - .12, z, yaw, 1), escolhe(pal))); n1[k] = (n1[k] || 0) + 1;
    return { x, z, y: mx, yaw, s, d, q, w: t.x1 - t.x0, dz: t.z1 };
  };
  /* ponto em volta de uma casa, nas medidas dela: u ao longo da frente, v para a frente */
  const junto = (h, u, v) => [h.x + Math.cos(h.yaw) * u + Math.sin(h.yaw) * v, h.z - Math.sin(h.yaw) * u + Math.cos(h.yaw) * v];
  /* peças de 4 m que seguem a estrada e o chão */
  const corre = (k, s0, s1, d, tinta) => { const p = {}, q = {}; for (let s = s0; s < s1; s += 4) { at(s, d, p); at(s + 4, d, q); const ya = alt(p.x, p.z), yb = alt(q.x, q.z), x = (p.x + q.x) / 2, z = (p.z + q.z) / 2; if (!rente(s, p.y, ya) || Math.abs(ya - yb) > 2.4 || M.dist(x, z, 24) < 10.2 || !seco(x, z, ya) || !livre(x, z, .4)) continue; const l = Math.hypot(q.x - p.x, q.z - p.z) / 4, w = Math.atan2(q.z - p.z, q.x - p.x), m = mz(x, (ya + yb) / 2 - .05, z, -w, l, 1, 1); m.elements[1] = (yb - ya) / 4; poe(k, cor(m, tinta || '#ffffff')); } };

  /* ─ povoações: um marco, casas de frente para a estrada, jardins, muros e sebes ─ */
  const VILA = {
    costa: { cada: 760, marco: ['capela', 'cafe', 'cafe'], casas: ['alentejo', 'sobrado', 'riscas', 'alentejo', 'predio', 'riscas'], arv: ['cipreste', 'palmeira', 'manso'], flor: ['buganvilia', 'buganvilia', 'moita0'], frente: ['muro', 'sebe'] },
    serra: { cada: 980, marco: ['igreja', 'celeiro', 'moinho'], casas: ['pedra', 'quinta', 'pedra'], arv: ['platano', 'cipreste', 'choupo'], flor: ['moita0', 'giesta'], frente: ['muro', 'cerca'] },
    deserto: { cada: 1200, marco: ['bomba', 'deposito', 'motel'], casas: ['adobe'], arv: ['palmeira', 'iuca', 'cacto2'], flor: ['figueira', 'piteira'], frente: ['cerca'] },
    neve: { cada: 860, marco: ['hotel', 'chale'], casas: ['chale', 'cabana', 'chale', 'cabana'], arv: ['neveA', 'neveB'], flor: ['neveMoita', 'ramos'], frente: ['cerca'] } }[id];
  const HA = [];
  if (VILA) for (let g = 0, G = Math.max(2, Math.round(L / VILA.cada)); g < G; g++) {
    /* o melhor sítio à volta de cada ponto: onde couberem mais casas */
    const lado = g % 2 ? 1 : -1; let melhor = null, nota = -1; for (let k = 0; k < 14; k++) { const s = (g + .15 + k * .055) / G * L; let v = 0; for (let i = -3; i <= 3; i++) for (const d of [24, 42]) for (const q of [lado, -lado]) { at(s + i * 16, q * d, e); const y = alt(e.x, e.z); if (seco(e.x, e.z, y) && rente(s + i * 16, e.y, y) && incl(e.x, e.z, 6) < .28) v += q === lado ? 1 : .6; } if (v > nota) { nota = v; melhor = s; } }
    if (nota < 5) continue; const s = melhor; let m = 0;
    for (const q of [lado, -lado]) {
      const fila = []; if (q === lado) { const k = VILA.marco[(g / 1 | 0) % VILA.marco.length], h = casa(k, s, q * (HW + 9 + TAM[k].z1)); if (h) fila.push(h); }
      for (const dir of [1, -1]) { let u = s + dir * (fila.length ? (TAM[VILA.marco[g % VILA.marco.length]].r + 5) : 4); const n = q === lado ? 4 : 2; for (let i = 0; i < n; i++) { const k = VILA.casas[(m++ * 5 + g * 3 + i) % VILA.casas.length], w = TAM[k].x1 - TAM[k].x0, h = casa(k, u + dir * w / 2, q * (HW + 10 + TAM[k].z1 + R(5))); if (h) fila.push(h); u += dir * (w + R(8, 4.5)); } }
      /* segunda fila, mais solta, a subir a encosta */
      if (q === lado) for (let i = 0; i < 5; i++) { const h = casa(escolhe(VILA.casas), s + (i - 2) * 23 + R(6), q * (HW + 34 + R(14))); if (h) fila.push(h); }
      for (const h of fila) { HA.push(h);
        for (const v of [-1, 1]) if (R() < .75) { const [x, z] = junto(h, v * (h.w / 2 + R(3, 1.6)), R(1, -3)); planta(escolhe(VILA.arv), x, z, id === 'neve' ? R(1, .7) : R(1.15, .8), 1.4, { copa: 2 }); }
        for (let i = 0; i < 3; i++) { const [x, z] = junto(h, R(h.w / 2, -h.w / 2), h.dz + R(2.6, .9)); planta(escolhe(VILA.flor), x, z, R(1.1, .7), .6, { copa: .8 }); }
        if (Math.abs(h.d) < HW + 24) { const f = VILA.frente[HA.length % VILA.frente.length]; corre(f, h.s - h.w / 2 - 3, h.s + h.w / 2 + 3, h.q * (HW + 5)); if (R() < .4) { at(h.s + h.w / 2 + 4, h.q * (HW + 4), e); if (rente(h.s, e.y, alt(e.x, e.z)) && livre(e.x, e.z, 1)) { ocupa(e.x, e.z, 1); poe('bidoes', cor(mz(e.x, alt(e.x, e.z), e.z, h.yaw, 1), '#ffffff')); } } } }
    }
  }
  /* sítios soltos: farol, moinhos, aeromotores, teleférico */
  const solto = (k, n, d0, d1, esp, o = {}) => { let f = 0; for (let i = 0; i < 90 && f < n; i++) { const s = ((f + .5) / n + R(.35, -.35) / n + 1) % 1 * L, q = o.lado || (R() < .5 ? -1 : 1); if (HA.some(h => Math.abs(M.rel(h.s, s)) < esp)) continue; at(s, q * R(d1, d0), e); const x = e.x, z = e.z, y = alt(x, z), r = TAM[k].r * .8; if (!seco(x, z, y) || incl(x, z, 6) > (o.de || .35) || M.dist(x, z, 60) < 11 + r || !livre(x, z, r) || o.alto && y < e.y - 4) continue; ocupa(x, z, r); poe(k, cor(mz(x, y - .1, z, -e.a + (q > 0 ? PI : 0) + R(.5, -.5), 1), escolhe(PAL[k] || TINTA[id]))); f++; n1[k] = (n1[k] || 0) + 1; } };
  if (id === 'costa') { solto('farol', 3, 26, 70, 60, { de: .6 }); solto('alentejo', 7, 45, 130, 90); solto('sobrado', 4, 45, 120, 90); }
  if (id === 'serra') { solto('moinho', 4, 30, 90, 70, { alto: 1, de: .45 }); solto('pedra', 7, 40, 140, 90); solto('celeiro', 4, 36, 100, 90); solto('quinta', 3, 45, 130, 90); }
  if (id === 'deserto') { solto('aeromotor', 7, 24, 70, 60); solto('adobe', 6, 40, 130, 90); solto('deposito', 3, 30, 80, 90); }
  if (id === 'neve') solto('cabana', 10, 32, 130, 60, { de: .45 });

  /* ─ campos cultivados: filas direitas ao longo da estrada ─ */
  const campo = (k, linhas, dl, passo, comp, t, o = {}) => { for (let tent = 0; tent < 14; tent++) { const s = R(L), q = R() < .5 ? -1 : 1, d0 = 19 + R(8); let ok = true; for (let u = 0; u <= comp && ok; u += comp / 4) for (const v of [0, linhas * dl]) { at(s + u, q * (d0 + v), e); const y = alt(e.x, e.z); if (!rente(s + u, e.y, y) && v === 0 || Math.abs(y - e.y) > 9 || !seco(e.x, e.z, y) || incl(e.x, e.z, 5) > .3 || !livre(e.x, e.z, 3) || M.dist(e.x, e.z, 50) < 13) { ok = false; break; } } if (!ok) continue;
      for (let i = 0; i < linhas; i++) for (let u = 0; u < comp; u += passo) { at(s + u, q * (d0 + i * dl), e); if (M.dist(e.x, e.z, 30) < 11.5 || !livre(e.x, e.z, .5)) continue; const x = e.x, z = e.z, y = alt(x, z); poe(typeof k === 'string' ? k : k[i % k.length], mz(x, y - .05, z, -e.a + PI / 2 * (o.vira ? 1 : 0) + (o.solto ? R(6) : 0), t * R(1.08, .92))); }
      for (let u = 6; u < comp; u += 11) for (let i = 4; i < linhas * dl; i += 10) { at(s + u, q * (d0 + i), e); ocupa(e.x, e.z, 5.5); }
      if (o.cerca) corre(o.cerca, s - 3, s + comp + 3, q * (d0 - 4.5)); return true; } return false; };
  const km = L / 1000;
  if (id === 'costa') for (let i = 0; i < km * .9; i++) campo('sobreiro', 4, 10, 9.5, 90, .62, { solto: 1, cerca: i % 2 ? 'muro' : 'cerca' });
  if (id === 'serra') { for (let i = 0; i < km * 1.1; i++) campo('sebe', 9, 3.1, 2.55, 90, 1, { vira: 1, cerca: 'cerca' }); for (let i = 0; i < km * .8; i++) campo('urze', 14, 1.9, 1.25, 70, 1.05, { solto: 1, cerca: 'muro' }); for (let i = 0; i < km * .6; i++) campo('espiga', 18, 1.15, .95, 60, 1.35, { solto: 1 }); }

  /* ─ arvoredo em manchas: cada espécie tem as suas, com clareiras pelo meio ─ */
  const BOSQUE = {
    costa: [['manso', 330, 15, 130, .95, 1.6, 2.4, 3], ['palmeira', 120, 12.5, 40, .85, 1.35, 1.6, 1.6], ['sobreiro', 220, 16, 150, .9, 1.4, 2.4, 2.8], ['cipreste', 70, 14, 90, .9, 1.4, 1.1, .8]],
    serra: [['abeto0', 620, 15, 170, 1, 1.8, 1.9, 2.1], ['abeto1', 620, 15, 190, 1, 1.9, 2.1, 2.3], ['platano', 380, 15, 110, 1, 1.7, 2.2, 2.5], ['choupo', 230, 14, 90, 1, 1.5, 1.4, 1.3], ['sobreiro', 80, 17, 90, 1, 1.4, 2.4, 2.8]],
    deserto: [['cacto0', 90, 12.5, 110, .8, 1.35, 1.2, 1.2], ['cacto1', 90, 12, 90, .7, 1.3, 1, 1], ['cacto2', 70, 14, 130, .8, 1.3, 1.4, 1.4], ['iuca', 110, 12, 80, .8, 1.4, .9, .8], ['figueira', 110, 11.6, 60, .7, 1.4, .8, .8], ['seca', 45, 14, 80, .8, 1.5, 1.6, 1.8]],
    neve: [['neveA', 700, 14, 170, .9, 1.8, 1.8, 2], ['neveB', 700, 15, 190, .9, 1.9, 2, 2.2], ['neveC', 260, 12.5, 90, .7, 1.3, 1.2, 1.4], ['seca', 40, 14, 80, .8, 1.3, 1.6, 1.8]],
    cidade: [['platano', 60, 17, 90, .9, 1.3, 2, 2.4]] }[id];
  BOSQUE.forEach(([k, n, a, b, t0, t1, r, copa], i) => { const N = Math.round(n * me * cl(L / 5200, .6, 1.5)); let f = 0; for (let j = 0; j < N * 9 && f < N; j++) { const s = R(L), d = (R() < .5 ? -1 : 1) * (a + (b - a) * R() ** 1.8); at(s, d, e); const x = e.x, z = e.z; if (fbm(x / 62 + i * 17, z / 62 + i * 5, 3) < .5 && R() > .12) continue; if (dE(x, z) < a - 3 || !k.startsWith('cacto') && !k.startsWith('neve') && !k.startsWith('abeto') && incl(x, z) > .6) continue; if (planta(k, x, z, R(t1, t0), r, { copa, de: /neve|abeto/.test(k) ? .95 : .7 })) f++; } });

  /* ─ rasteiras: moitas em grupos e erva junto à berma ─ */
  const BAIXO = { costa: [['moita0', 150], ['moita1', 190], ['buganvilia', 30], ['giesta', 60], ['piteira', 110]], serra: [['moita0', 170], ['moita1', 170], ['giesta', 90], ['urze', 160]], deserto: [['moita1', 60], ['piteira', 150], ['ramos', 150]], neve: [['neveMoita', 260], ['ramos', 130]], cidade: [] }[id];
  BAIXO.forEach(([k, n], i) => { const N = Math.round(n * me * cl(L / 5200, .6, 1.5)); for (let f = 0; f < N;) { const s = R(L), q = R() < .5 ? -1 : 1, d = 11.2 + 32 * R() ** 2, c = 2 + Math.floor(R(5)); for (let j = 0; j < c; j++) { at(s + R(5, -5), q * (d + R(4)), e); planta(k, e.x, e.z, R(1.5, .7), .7, { copa: .9, de: .8 }); } f += c; } });
  const ER = { costa: ['erva', 'erva', 'espiga', 'ervaseca'], serra: ['erva', 'erva', 'erva', 'espiga'], deserto: ['ervaseca', 'ervaseca', 'ramos'], neve: ['ramos'] }[id];
  if (ER) { const ps = id === 'neve' ? 5 : id === 'deserto' ? 1.6 : .62; for (const q of [-1, 1]) for (let s = 0; s < L; s += ps * R(1.6, .4) / me) { const d = 9.7 + 7 * R() ** 1.7; at(s, q * d, e); const x = e.x, z = e.z, y = alt(x, z); if (Math.abs(y - e.y) > 3.5 || fbm(x / 13, z / 13, 2) < .4 || !rente(s, e.y, y) || !seco(x, z, y) || M.dist(x, z, 20) < 9.5) continue; const k = ER[Math.floor(cl(fbm(x / 30 + 7, z / 30, 2) * 1.6 - .3, 0, .999) * ER.length)]; poe(k, mz(x, y - .03, z, R(6.28), R(1.35, .7))); } }

  /* ─ beira da estrada ─ */
  if (id !== 'cidade') {
    let k = 0; for (let s = 6; s < L - 4; s += 24) for (const d of [-8.95, 8.95]) { at(s, d, e); if (fora(s, 3) && !dentroDe(M.tuneis, s, 3, 3)) poe('delineador', cor(mz(e.x, e.y, e.z, -e.a, 1), '#ffffff')); }
    for (let s = 90; s < L - 40; s += 250) { at(s, 9.5, e); const y = alt(e.x, e.z); if (rente(s, e.y, y)) poe('marco', cor(mz(e.x, y, e.z, -e.a + PI / 2, 1), '#ffffff')); }
    for (let s = 330; s < L - 40; s += 880) { at(s, 10.2, e); const y = alt(e.x, e.z); if (rente(s, e.y, y)) poe('sos', cor(mz(e.x, y, e.z, -e.a + PI, 1), '#ffffff')); }
    /* muros e cercas de campo, em troços */
    for (let i = 0; i < km * 3; i++) { const s = R(L), q = R() < .5 ? -1 : 1; corre(id === 'costa' || id === 'serra' && R() < .6 ? 'muro' : 'cerca', s, s + R(150, 50), q * R(14.5, 12)); }
    /* linha elétrica com fios */
    if (id !== 'neve') { const q = 1, F = []; let ant = null; for (let s = 20; s < L - 20; s += 42) { const d = q * 14.5; at(s, d, e); const x = e.x, z = e.z, a = e.a, y = alt(x, z); if (!rente(s, e.y, y) || M.dist(x, z, 24) < 12 || !seco(x, z, y) || !livre(x, z, .5) || st.loops.some(o => Math.abs(M.rel(s, o)) < 45) || M.curvaMax(s, 30, 30) > 1 / 60) { ant = null; continue; } ocupa(x, z, .6); poe('poste', cor(mz(x, y, z, -a + PI / 2, 1), '#ffffff')); const topo = [-1, -.35, .35, 1].map(u => V(x - Math.sin(a) * -u, y + 8.2, z + Math.cos(a) * -u)); if (ant) topo.forEach((p, i) => { const b = ant[i]; for (let j = 0; j < 7; j++) for (const w of [j / 7, (j + 1) / 7]) F.push(lerp(b.x, p.x, w), lerp(b.y, p.y, w) - 1.1 * 4 * w * (1 - w), lerp(b.z, p.z, w)); }); ant = topo; }
      if (F.length) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(F, 3)); const l = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: '#22262a', transparent: true, opacity: .55 })); l.matrixAutoUpdate = false; l.name = 'fios'; S.add(l); } }
  }
  /* cartazes e placas de lugares, com desenho próprio */
  const tela = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return new THREE.MeshStandardMaterial({ map: t, roughness: .6, emissive: '#fff', emissiveMap: t, emissiveIntensity: noite ? .75 : .1, envMapIntensity: E0 }); }, E0 = .5;
  const texto = (x, t, px, py, sz, c, w, al = 'center', p = 800) => { x.font = `${p} ${sz}px system-ui,sans-serif`; x.textAlign = al; x.textBaseline = 'middle'; x.fillStyle = c; x.fillText(t, px, py, w); };
  const AN = { costa: [['GELADOS MARÉ', 'O verão numa bola', '#ff7a59', '#fff3d6', 0], ['HOTEL FAROL', 'Saída a 2 km', '#0f5f86', '#ffe08a', 1], ['PEIXE DO DIA', 'Grelhado à tua frente', '#13806f', '#fff', 2]], serra: [['QUEIJO DA SERRA', 'Direto da quinta', '#7a3b1e', '#ffe6b0', 2], ['MOINHO VELHO', 'Pão quente às 7', '#c7772a', '#fff6e0', 1], ['PNEUS LOBO', 'Agarram tudo', '#1d2a22', '#ffd21f', 0]], deserto: [['ÚLTIMA BOMBA', 'Daqui a 80 km', '#b7321f', '#ffe08a', 0], ['MOTEL CACTO', 'Ar condicionado!', '#17707a', '#ffd9a0', 1], ['ÁGUA FRESCA', 'Mesmo ali à frente', '#1f7fb8', '#fff', 2]], neve: [['CHOCOLATE QUENTE', 'Na próxima cabana', '#5a2a1e', '#ffe6cf', 2], ['ESQUI PICO ALTO', 'Pistas abertas', '#1b4f8a', '#fff', 1], ['CORRENTES JÁ', 'O gelo não avisa', '#20262b', '#ffb01f', 0]], cidade: [['RÁDIO NOTURNA', '98.4 FM', '#5a1fa8', '#ffe0ff', 0], ['PREGO CAFÉ', 'Aberto até tarde', '#b7321f', '#ffe8c0', 1], ['CINEMA LUA', 'Sessão da meia-noite', '#0f2a4a', '#ffd76a', 2]] }[id];
  AN.forEach(([a, b, f, c, v], i) => X.GE['anuncio' + i] = [...X.GE.cartaz, [new THREE.PlaneGeometry(7.6, 3.7).translate(0, 4.65, .15), tela(1024, 500, (x, w, h) => { x.fillStyle = f; x.fillRect(0, 0, w, h); x.globalAlpha = .16; x.fillStyle = c; if (v === 0) for (let k = -4; k < 14; k++) { x.beginPath(); x.moveTo(k * 100, h); x.lineTo(k * 100 + 50, h); x.lineTo(k * 100 + 250, 0); x.lineTo(k * 100 + 200, 0); x.fill(); } else if (v === 1) { for (let k = 0; k < 24; k++) if (k % 2) { x.beginPath(); x.moveTo(w, h); x.arc(w, h, 1300, PI + k * PI / 48, PI + (k + 1) * PI / 48); x.fill(); } } else { x.beginPath(); x.arc(w * .86, h * .3, 210, 0, 7); x.fill(); x.beginPath(); x.arc(w * .1, h * .95, 260, 0, 7); x.fill(); } x.globalAlpha = 1; texto(x, a, w / 2, h * .42, 150, c, w * .9, 'center', 900); texto(x, b, w / 2, h * .74, 70, '#fff', w * .8, 'center', 600); }), 0]]);
  { let i = 0; for (let s = 260; s < L - 120; s += 540) for (let t = 0; t < 8; t++) { const u = s + t * 26, d = (i % 2 ? -1 : 1) * 17.5; at(u, d, e); const x = e.x, z = e.z, y = alt(x, z); if (!rente(u, e.y, y) || !seco(x, z, y) || M.dist(x, z, 40) < 14 || !livre(x, z, 4.4)) continue; ocupa(x, z, 4.4); poe('anuncio' + i % AN.length, cor(mz(x, Math.max(y, e.y - 1.5), z, Math.atan2(-Math.cos(e.a), -Math.sin(e.a)) + (d > 0 ? -.28 : .28), 1), '#ffffff')); i++; break; } }
  if (id !== 'cidade') { const NO = { costa: ['Praia do Farol', 'Miradouro', 'Vila Branca', 'Porto Velho'], serra: ['Moinho Velho', 'Vale Fundo', 'Aldeia de Cima', 'Mata Real'], deserto: ['Poço Seco', 'Garganta', 'Pedra Furada', 'Vila do Sal'], neve: ['Pico Alto', 'Lago Gelado', 'Cabanas', 'Passo do Lobo'] }[id];
    NO.forEach((n, i) => X.GE['placa' + i] = [...X.GE.painel, [new THREE.PlaneGeometry(3.4, 1.85).translate(0, 3.075, .06), tela(512, 280, (x, w, h) => { x.fillStyle = id === 'serra' || id === 'neve' ? '#0d6b46' : '#1b4f9c'; x.fillRect(0, 0, w, h); x.strokeStyle = '#fff'; x.lineWidth = 8; x.strokeRect(12, 12, w - 24, h - 24); texto(x, n, 36, h * .34, 62, '#fff', 370, 'left', 700); texto(x, 1 + i * 2 + ' km', 36, h * .7, 54, '#fff', 200, 'left', 700); x.lineWidth = 16; x.beginPath(); x.moveTo(440, h * .82); x.lineTo(440, h * .32); x.moveTo(408, h * .48); x.lineTo(440, h * .28); x.lineTo(472, h * .48); x.stroke(); }), 0]]);
    let i = 0; for (let s = 120; s < L - 100; s += 690) for (let t = 0; t < 5; t++) { const u = s + t * 24; at(u, 11.6, e); const y = alt(e.x, e.z); if (!rente(u, e.y, y) || !livre(e.x, e.z, 1.6) || M.dist(e.x, e.z, 30) < 11) continue; ocupa(e.x, e.z, 1.6); poe('placa' + i++ % NO.length, cor(mz(e.x, e.y - .1, e.z, Math.atan2(-Math.cos(e.a), -Math.sin(e.a)) - .12, 1), '#ffffff')); break; } }
  return { n1, HA: HA.map(h => ({ s: h.s, d: h.d })) };
}
/* cidade: passeio com árvores, bancos, paragens e quiosques entre o muro e os prédios */
export function passeio(X) {
  const { L, M, at, R, RE, poe, mz, livre, ocupa, fora, dentroDe } = X, e = {}, cor = (m, c) => (m.cor = c, m); let i = 0;
  for (const q of [-1, 1]) for (let s = 14; s < L - 10; s += 13) {
    if (dentroDe(M.tuneis, s, 8, 8) || dentroDe(M.pontes, s, 8, 8) || !fora(s, 8) || M.cruz.some(o => Math.abs(M.rel(s, o.b)) < 24)) continue; at(s, q * 12.4, e); const { x, z, a } = e, y = RE.alt(x, z); if (Math.abs(y - e.y) > 1.6 || M.dist(x, z, 24) < 10.8 || !livre(x, z, 1.1)) continue; const v = i++ % 8, yaw = -a + (q > 0 ? PI : 0);
    if (v % 2 === 0) { ocupa(x, z, 1.1); poe('caldeira', cor(mz(x, e.y - .2, z, yaw, 1), '#ffffff')); poe('platano', mz(x, e.y + .1, z, R(6.28), R(.92, .74))); }
    else if (v === 1 || v === 5) { ocupa(x, z, 1.4); poe('bancos', cor(mz(x, e.y + .06, z, yaw, 1), '#ffffff')); } else if (v === 3) { ocupa(x, z, 2.2); poe('paragem', cor(mz(x, e.y + .06, z, yaw, 1), '#ffffff')); } else if (R() < .5) { ocupa(x, z, 2); poe('quiosque', cor(mz(x, e.y + .06, z, yaw, 1), PAL.quiosque[i % 3])); }
  }
}
/* calçada portuguesa: ondas de pedra escura em pedra clara, iluminada pelos candeeiros */
export function calcada({ L, M, at, malha, mat, fora, dentroDe, noite }) {
  const m = mat('#cfc8ba', { roughness: .8 }); m.defines = { USE_UV: '' };
  m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + RUID).replace('#include <color_fragment>', `{vec2 u=vUv;float lg=max(fwidth(u.x),fwidth(u.y));vec2 p=u/.12;vec2 f=fract(p);float t=hh(floor(p)),v=1.-smoothstep(.25,.9,lg/.12);float w=sin(u.y*.9+sin(u.x*1.1)*.5)*.55,o=abs(fract((u.x+w)/1.9)-.5),z=lg/1.9;float k=smoothstep(.17-z,.17+z,o);diffuseColor.rgb*=mix(vec3(.2,.21,.24),vec3(1.),k)*mix(.9,(.72+.42*t)*(.6+.4*smoothstep(0.,.12,min(min(f.x,1.-f.x),min(f.y,1.-f.y)))),v)*(.82+.3*hn(u*.4));if(u.x<9.15)diffuseColor.rgb=vec3(.42,.41,.39);}`).replace('#include <emissivemap_fragment>', `{float p=mod(vUv.y+18.,36.)-18.,a=vUv.x-9.;totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,.74,.45)*${noite ? '1.7' : '0.'}*exp(-p*p/70.-a*a/50.);}`); };
  for (const q of [-1, 1]) for (let a = 0; a < L; a += 240) { const P = [], U = [], I = [], e = {}, D = [8.72, 10.6, 12.6, 14.8, 17.4], ok = []; let r = 0;
    for (let s = a; s <= Math.min(L, a + 240) + .01; s += 3, r++) for (let j = 0; j < 5; j++) { at(s, q * D[j], e); P.push(e.x, e.y + .06, e.z); U.push(D[j], s); ok.push(M.dist(e.x, e.z, 26) > 8.5 + (j ? .5 : 0) - .3 && fora(s, 2) && !dentroDe(M.tuneis, s, 2, 2) && !dentroDe(M.pontes, s, 4, 4)); if (r && j) { const c = r * 5 + j, b = c - 5; if (ok[c] && ok[c - 1] && ok[b] && ok[b - 1]) q > 0 ? I.push(b - 1, b, c - 1, b, c, c - 1) : I.push(b - 1, c - 1, b, b, c - 1, c); } }
    if (!I.length) continue; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); malha(g, m, 'passeio', 0); }
}
