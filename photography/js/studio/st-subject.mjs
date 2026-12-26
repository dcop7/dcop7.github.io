/* ══════════════════════════════════════════════════════════════════════
   Sujeitos 3D (pessoas sintéticas MakeHuman, CC0 — ver assets/models/studio/
   CREDITS.md), partilhados pelo Estúdio e pelo Exterior.

   `wrap` recebe cada material com luz: o Estúdio passa studioMaterial (patch
   das sombras das luzes de área); o Exterior usa os materiais tal como estão.
   ══════════════════════════════════════════════════════════════════════ */
import { THREE, GLTFLoader, MeshoptDecoder, canvasTex, noiseField } from './st-core.mjs';

const BASE = '/assets/models/studio/';

/** Quem pode posar. `tip` diz porque interessa fotografar esta pessoa. */
export const PEOPLE = [
  { id: 'ines', name: 'Inês', sub: 'pele clara, cabelo comprido', tip: 'Pele clara reflete muita luz: vigia as altas luzes na testa e no nariz. O cabelo escuro pede uma luz de recorte para se separar do fundo.', skin: '#e2b79c', hair: '#4a3125' },
  { id: 'davi', name: 'Davi', sub: 'pele escura, camisa de ganga', tip: 'Em pele escura quem desenha a forma é o reflexo, não a sombra. Usa fontes grandes e de lado, e não subexponhas: mede no rosto.', skin: '#6b4030', hair: '#17120f' },
  { id: 'artur', name: 'Artur', sub: 'mais velho, de fato', tip: 'Luz dura e lateral marca cada ruga; uma fonte grande e perto suaviza. Decide se queres carácter ou suavidade antes de montar as luzes.', skin: '#cf9d80', hair: '#a9a59e' },
];
export const personOf = id => PEOPLE.find(p => p.id === id) || PEOPLE[0];

let _pores = null;
/* poros: mapa de normais procedural muito fino, repetido */
const poreTex = () => _pores || (_pores = canvasTex(256, 256, (c, w, h) => {
  const n = noiseField(w, h, 2, 77), m = noiseField(w, h, 6, 78);
  const im = c.createImageData(w, h);
  const H = (x, y) => n[((y + h) % h) * w + ((x + w) % w)] * 0.7 + m[((y + h) % h) * w + ((x + w) % w)] * 0.3;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const dx = H(x + 1, y) - H(x - 1, y), dy = H(x, y + 1) - H(x, y - 1), l = Math.hypot(dx * 2.2, dy * 2.2, 1);
    im.data.set([(-dx * 2.2 / l * 0.5 + 0.5) * 255, (-dy * 2.2 / l * 0.5 + 0.5) * 255, (1 / l * 0.5 + 0.5) * 255, 255], (y * w + x) * 4);
  }
  c.putImageData(im, 0, 0);
}, { srgb: false, repeat: [1, 1] }));

/* oclusão e zonas da pele calculadas no build (atributo _AUX: oclusão, brilho, finura) */
function useAux(mat, kind) {
  mat.onBeforeCompile = sh => {
    sh.uniforms.tPores = { value: kind === 'skin' ? poreTex() : null };
    sh.vertexShader = 'attribute vec4 _aux; varying vec3 vAux;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vAux = _aux.xyz;');
    let f = 'varying vec3 vAux; uniform sampler2D tPores; float stThin = 0.0;\n' + sh.fragmentShader;
    /* a oclusão mexe na cor difusa (também conta sob flash: olheiras, narinas, debaixo do queixo) e puxa para o vermelho na pele */
    f = f.replace('#include <map_fragment>', '#include <map_fragment>\n { float o = clamp(vAux.x, 0.0, 1.0);' + (kind === 'skin'
      ? 'diffuseColor.rgb *= mix(vec3(0.46, 0.27, 0.22), vec3(1.0), smoothstep(0.12, 0.92, o)); stThin = vAux.z; }'
      : 'diffuseColor.rgb *= mix(0.42, 1.0, smoothstep(0.1, 0.9, o)); }'));
    if (kind === 'skin') f = f
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n { vec3 pn = texture2D(tPores, vNormalMapUv * 26.0).xyz * 2.0 - 1.0; pn.xy *= 0.10; normal = normalize(tbn * normalize(vec3(mapN.xy + pn.xy, mapN.z))); }')
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n roughnessFactor = clamp(roughnessFactor + 0.05 - vAux.y * 0.20 + (1.0 - vAux.x) * 0.2, 0.2, 1.0);');
    sh.fragmentShader = f;
  };
  mat.customProgramCacheKey = () => 'aux-' + kind;
  return mat;
}

/* Cabelo crespo curto em camadas: a mesma pele do couro cabeludo repetida 20×,
   cada vez um pouco mais afastada, com fios recortados por ruído. Ao perto vê-se
   textura de cabelo, e a silhueta fica macia em vez de recortada. */
function furMesh(body, wrap) {
  const src = body.geometry, w = src.attributes._aux, ix = src.index, keep = [];
  for (let k = 0; k < ix.count; k += 3) { const [a, b, c] = [ix.getX(k), ix.getX(k + 1), ix.getX(k + 2)]; if (Math.max(w.getW(a), w.getW(b), w.getW(c)) > 0.08) keep.push(a, b, c); }
  const g = new THREE.BufferGeometry();
  for (const k of ['position', 'normal', '_aux']) g.setAttribute(k, src.attributes[k]);
  g.setIndex(keep);
  const N = 20;
  const mat = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.8, specularIntensity: 0.22, side: THREE.FrontSide, alphaTest: 0.5, envMapIntensity: 0 });
  mat.onBeforeCompile = sh => {
    sh.vertexShader = 'attribute vec4 _aux; varying vec3 vFur; varying vec2 vLay;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      float lay = (float(gl_InstanceID) + 0.5) / ${N}.0; vLay = vec2(lay, _aux.w); vFur = position / 16.0;
      transformed += normal * lay * mix(0.002, 0.012, smoothstep(0.1, 0.95, _aux.w)) * 16000.0;`);
    sh.fragmentShader = `varying vec3 vFur; varying vec2 vLay;
      vec3 fh(vec3 p){ p = fract(p * vec3(0.1031, 0.1030, 0.0973)); p += dot(p, p.yxz + 33.33); return fract((p.xxy + p.yxx) * p.zyx); }
      ` + sh.fragmentShader.replace('#include <map_fragment>', `
      { float h = vLay.x; vec3 p = vFur / 1.25;                         /* um fio a cada ~1,25 mm */
        p += 0.55 * sin(p.yzx * 0.9 + h * 5.0) * h;                      /* encaracola para a ponta */
        vec3 c0 = floor(p); float best = 9.0, id = 0.0;
        for (int i = 0; i < 8; i++) { vec3 c = c0 + vec3(float(i & 1), float((i >> 1) & 1), float((i >> 2) & 1)); vec3 r = fh(c); float d = length(p - c - (r - 0.5) * 0.7); if (d < best) { best = d; id = r.x; } }
        float len = 0.45 + 0.55 * id;
        if (h > len || best > mix(0.62, 0.30, h / len) || id * 0.8 > vLay.y * 1.3) discard;
        diffuseColor.rgb = mix(vec3(0.006, 0.005, 0.0045), vec3(0.034, 0.027, 0.023), h * (0.6 + 0.4 * id)); }`);
  };
  mat.customProgramCacheKey = () => 'fur';
  const m = new THREE.InstancedMesh(g, wrap(mat), N), I = new THREE.Matrix4();
  for (let i = 0; i < N; i++) m.setMatrixAt(i, I);
  m.name = 'fur'; m.frustumCulled = false; m.castShadow = false; m.receiveShadow = true; m.userData.subject = true;
  return m;
}

export async function loadSubject({ id = 'ines', wrap = m => m, onProgress } = {}) {
  const P = BASE + personOf(id).id + '/', dark = id === 'davi';
  const tl = new THREE.TextureLoader();
  const tex = (n, srgb = true) => new Promise(res => tl.load(P + 'tex/' + n + '.webp', t => {
    t.flipY = false; if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; onProgress?.(); res(t);
  }, undefined, () => res(null)));
  const loader = new GLTFLoader(); loader.setMeshoptDecoder(MeshoptDecoder);
  const [gltf, skin, skinN, eye, hair, brows, lashes, clothes, clothesN, clothesAO, shoes] = await Promise.all([
    loader.loadAsync(P + 'subject.glb'),
    tex('skin'), tex('skin-n', false), tex('eye'), dark ? null : tex('hair'), tex('brows'), tex('lashes'), tex('clothes'), tex('clothes-n', false), tex('clothes-ao', false), tex('shoes'),
  ]);
  const ex = gltf.scene.userData || {}, suit = id === 'artur', E0 = { envMapIntensity: 0 };
  const M = {
    body: wrap(useAux(new THREE.MeshPhysicalMaterial({ map: skin, roughness: dark ? 0.46 : 0.52, normalMap: skinN, normalScale: new THREE.Vector2(suit ? 0.85 : 0.6, suit ? 0.85 : 0.6),
      clearcoat: 0.18, clearcoatRoughness: 0.38, sheen: dark ? 0.12 : 0.25, sheenRoughness: 0.55, sheenColor: new THREE.Color(0.55, 0.38, 0.33), ...E0 }), 'skin'), { skin: true }),
    eyes: wrap(useAux(new THREE.MeshStandardMaterial({ map: eye, roughness: 0.35, ...E0 }), 'eye')),
    cornea: new THREE.MeshStandardMaterial({ color: 0x000000, roughness: 0.035, metalness: 0, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, ...E0 }),
    hair: wrap(new THREE.MeshPhysicalMaterial({ map: hair, alphaTest: 0.38, alphaToCoverage: true, side: THREE.DoubleSide, roughness: 0.5, specularIntensity: 0.55, specularColor: new THREE.Color(suit ? 0xffffff : 0xffd9b8), anisotropy: 0.7, anisotropyRotation: Math.PI / 2, ...E0 })),
    brows: wrap(new THREE.MeshStandardMaterial({ map: brows, transparent: true, depthWrite: false, roughness: 0.7, polygonOffset: true, polygonOffsetFactor: -2, ...E0 })),
    lashes: wrap(new THREE.MeshStandardMaterial({ map: lashes, transparent: true, depthWrite: false, side: THREE.DoubleSide, roughness: 0.7, ...E0 })),
    clothes: wrap(useAux(new THREE.MeshPhysicalMaterial({ map: clothes, normalMap: clothesN, aoMap: clothesAO, aoMapIntensity: 0.8, roughness: 0.88, sheen: 0.35, sheenRoughness: 0.6, sheenColor: new THREE.Color(0.35, 0.36, 0.38), ...E0 }), 'cloth')),
    shoes: wrap(new THREE.MeshStandardMaterial({ map: shoes, roughness: 0.55, ...E0 })),
  };
  /* a córnea só soma especular: shading normal mas sem sombra própria */
  wrap(M.cornea);
  gltf.scene.traverse(o => {
    if (!o.isMesh) return;
    o.material = M[o.name] || M.body;
    o.castShadow = !['cornea', 'brows', 'lashes'].includes(o.name);
    o.receiveShadow = true;
    o.userData.subject = true;
    if (o.name === 'brows' || o.name === 'lashes') o.renderOrder = 2;
    if (o.name === 'cornea') o.renderOrder = 3;
  });
  if (dark) { let body = null; gltf.scene.traverse(o => { if (o.name === 'body') body = o; }); const f = furMesh(body, wrap); M.fur = f.material; body.add(f); }
  const dispose = () => { gltf.scene.traverse(o => o.geometry?.dispose()); Object.values(M).forEach(m => { ['map', 'normalMap', 'aoMap'].forEach(k => m[k]?.dispose()); m.dispose(); }); };
  return { group: gltf.scene, mats: M, ref: ex.ref || null, id, dispose };
}
