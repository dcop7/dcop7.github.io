/* ══════════════════════════════════════════════════════════════════════
   Estúdio virtual — equipamento procedural (original, sem assets externos).

   Convenção: cada cabeça de luz é um Group cujo +Z aponta para o alvo; a
   origem do grupo é o CENTRO DA FACE QUE EMITE (difusor, boca do
   refletor, abertura da sombrinha). O corpo do flash fica atrás (−Z).
   Medidas em metros.
   ══════════════════════════════════════════════════════════════════════ */
import { THREE, RoundedBoxGeometry, studioMaterial, canvasTex, noiseField, DEG } from './st-core.mjs';

/* ── materiais partilhados ──────────────────────────────────────────── */
const std = (o, skin) => studioMaterial(new THREE.MeshStandardMaterial(o), { skin });
export const MAT = {};
export function initMaterials() {
  if (MAT.ready) return MAT;
  const brushed = canvasTex(256, 64, (g, w, h) => {
    const n = noiseField(w, h, 2, 9);
    const im = g.createImageData(w, h);
    for (let i = 0; i < w * h; i++) { const v = 150 + n[i] * 40; im.data.set([v, v, v, 255], i * 4); }
    g.putImageData(im, 0, 0);
  }, { srgb: false, repeat: [1, 8] });
  Object.assign(MAT, {
    ready: true,
    powder: std({ color: 0x18191b, roughness: 0.55, metalness: 0.35 }),           // pintura epóxi preta
    alu: std({ color: 0xb9bcc0, roughness: 0.32, metalness: 1, roughnessMap: brushed }),
    chrome: std({ color: 0xdfe3e8, roughness: 0.12, metalness: 1 }),
    rubber: std({ color: 0x0c0c0d, roughness: 0.92, metalness: 0 }),
    plastic: std({ color: 0x232427, roughness: 0.48, metalness: 0 }),
    plasticLite: std({ color: 0x3a3c41, roughness: 0.42, metalness: 0 }),
    fabric: std({ color: 0x1c1d20, roughness: 0.9, metalness: 0, side: THREE.DoubleSide }),
    silver: std({ color: 0xcfd3d8, roughness: 0.28, metalness: 0.95, side: THREE.DoubleSide }),
    whiteIn: std({ color: 0xeeeeea, roughness: 0.75, metalness: 0, side: THREE.DoubleSide }),
    gold: std({ color: 0xd9a441, roughness: 0.3, metalness: 1, side: THREE.DoubleSide }),
    knob: std({ color: 0x9a1b1b, roughness: 0.5, metalness: 0.1 }),               // manípulos vermelhos de tripé
    glass: std({ color: 0x05070a, roughness: 0.05, metalness: 0.2 }),
    label: std({ color: 0xd8dade, roughness: 0.5, metalness: 0 }),
  });
  return MAT;
}

/** Material da face que emite: cor HDR atualizada a cada frame. */
export function emitMaterial() {
  return new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide, toneMapped: true });
}

const mesh = (geo, mat, cast = true) => { const m = new THREE.Mesh(geo, mat); m.castShadow = cast; m.receiveShadow = true; return m; };
const tube = (r, h, mat, seg = 16) => mesh(new THREE.CylinderGeometry(r, r, h, seg), mat);
/** cilindro entre dois pontos */
function rod(a, b, r, mat, seg = 12) {
  const d = new THREE.Vector3().subVectors(b, a), m = tube(r, d.length(), mat, seg);
  m.position.copy(a).addScaledVector(d, 0.5);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
  return m;
}

/* ══ TRIPÉ DE LUZ (com girafa opcional) ════════════════════════════════ */
export class LightStand {
  constructor() {
    initMaterials();
    this.group = new THREE.Group();
    this.group.name = 'stand';
    const g = this.group;
    /* base: cubo central, 3 pernas, 3 braçadeiras */
    this.hubY = 0.62;
    const hub = mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.1, 16), MAT.powder);
    hub.position.y = this.hubY; g.add(hub);
    const collar = mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.05, 16), MAT.powder);
    collar.position.y = 0.36; g.add(collar);
    for (let k = 0; k < 3; k++) {
      const a = k * 2 * Math.PI / 3 + Math.PI / 6;
      const foot = new THREE.Vector3(Math.cos(a) * 0.52, 0.012, Math.sin(a) * 0.52);
      const top = new THREE.Vector3(Math.cos(a) * 0.03, this.hubY, Math.sin(a) * 0.03);
      g.add(rod(top, foot, 0.011, MAT.powder));
      const mid = top.clone().lerp(foot, 0.5);
      g.add(rod(new THREE.Vector3(Math.cos(a) * 0.025, 0.36, Math.sin(a) * 0.025), mid, 0.006, MAT.powder));
      const pad = mesh(new THREE.CylinderGeometry(0.02, 0.022, 0.024, 12), MAT.rubber);
      pad.position.copy(foot); pad.position.y = 0.012; g.add(pad);
    }
    /* coluna telescópica: 3 secções */
    this.sections = [0.0165, 0.0135, 0.0108].map((r, i) => {
      const m = mesh(new THREE.CylinderGeometry(r, r, 1, 16), i === 0 ? MAT.powder : MAT.alu);
      g.add(m);
      const lock = mesh(new THREE.CylinderGeometry(r + 0.006, r + 0.006, 0.035, 14), MAT.plastic);
      const knob = mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.03, 10), MAT.knob);
      knob.rotation.z = Math.PI / 2;
      g.add(lock, knob);
      return { m, lock, knob, r };
    });
    this.spigot = mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.06, 10), MAT.chrome);
    g.add(this.spigot);
    /* girafa */
    this.boom = new THREE.Group();
    this.boomBar = tube(0.014, 1, MAT.alu);
    this.boomBar.rotation.z = Math.PI / 2;
    this.weight = mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.12, 18), MAT.powder);
    this.weight.rotation.z = Math.PI / 2;
    const clamp = mesh(new RoundedBoxGeometry(0.06, 0.06, 0.06, 2, 0.01), MAT.plastic);
    this.boom.add(this.boomBar, this.weight, clamp);
    g.add(this.boom);
  }

  /** topo do tripé (ponto onde encaixa a cabeça ou a girafa) e alcance da girafa */
  set(top, boomReach = 0, boomDir = 0) {
    const H = Math.max(this.hubY + 0.25, top);
    const parts = this.sections.length, h0 = this.hubY - 0.05;
    const span = H - h0, seg = span / parts + 0.08;
    this.sections.forEach((s, i) => {
      const y0 = h0 + i * (span / parts) - (i ? 0.08 : 0);
      s.m.scale.y = seg; s.m.position.y = y0 + seg / 2;
      s.lock.position.y = y0 + seg - 0.02; s.knob.position.set(s.r + 0.012, y0 + seg - 0.02, 0);
    });
    this.spigot.position.y = H + 0.03;
    const on = boomReach > 0.05;
    this.boom.visible = on;
    if (on) {
      const back = 0.45;
      this.boom.position.y = H + 0.04;
      this.boom.rotation.y = boomDir;
      this.boomBar.scale.y = boomReach + back;
      this.boomBar.position.x = (boomReach - back) / 2;
      this.weight.position.x = -back + 0.06;
    }
    this.top = H;
  }
}

/* ══ CABEÇA DE FLASH (monobloco) ═══════════════════════════════════════ */
function strobeBody() {
  const g = new THREE.Group();
  const body = mesh(new THREE.CylinderGeometry(0.062, 0.066, 0.24, 28), MAT.plastic);
  body.rotation.x = Math.PI / 2; body.position.z = -0.14; g.add(body);
  /* aletas de ventilação */
  for (let i = 0; i < 6; i++) {
    const f = mesh(new THREE.TorusGeometry(0.066, 0.0035, 6, 28), MAT.plasticLite, false);
    f.position.z = -0.2 + i * 0.016; g.add(f);
  }
  const back = mesh(new THREE.CylinderGeometry(0.066, 0.062, 0.025, 28), MAT.plasticLite);
  back.rotation.x = Math.PI / 2; back.position.z = -0.27; g.add(back);
  const panel = mesh(new THREE.PlaneGeometry(0.07, 0.045), new THREE.MeshBasicMaterial({ color: 0x223a4a }), false);
  panel.position.z = -0.2835; panel.rotation.y = Math.PI; g.add(panel);
  /* baioneta frontal + tubo de flash */
  const mount = mesh(new THREE.CylinderGeometry(0.075, 0.07, 0.03, 28), MAT.alu);
  mount.rotation.x = Math.PI / 2; mount.position.z = -0.015; g.add(mount);
  const handle = mesh(new THREE.TorusGeometry(0.05, 0.008, 8, 16, Math.PI), MAT.plastic);
  handle.position.set(0, 0.07, -0.15); handle.rotation.y = Math.PI / 2; g.add(handle);
  /* forquilha de montagem */
  const yoke = new THREE.Group();
  for (const s of [-1, 1]) {
    const arm = mesh(new RoundedBoxGeometry(0.012, 0.12, 0.04, 2, 0.004), MAT.powder);
    arm.position.set(s * 0.078, -0.05, 0); yoke.add(arm);
    const knob = mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.02, 14), MAT.knob);
    knob.rotation.z = Math.PI / 2; knob.position.set(s * 0.094, 0, 0); yoke.add(knob);
  }
  const bar = mesh(new RoundedBoxGeometry(0.168, 0.016, 0.04, 2, 0.004), MAT.powder);
  bar.position.y = -0.11; yoke.add(bar);
  yoke.position.z = -0.15;
  g.add(yoke);
  g.userData.yoke = yoke;
  return g;
}

/* ── geometrias de modificadores ─────────────────────────────────────── */
/** Tronco de pirâmide de N lados: boca de trás r0 (circunscrito) → frente (w,h) */
function frustum(n, back, front, depth, rot = 0) {
  const pos = [], idx = [];
  const ring = (z, rx, ry) => {
    for (let i = 0; i < n; i++) {
      const a = rot + i / n * Math.PI * 2;
      pos.push(Math.cos(a) * rx, Math.sin(a) * ry, z);
    }
  };
  ring(-depth, back[0], back[1]); ring(0, front[0], front[1]);
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    idx.push(i, j, n + j, i, n + j, n + i);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx); g.computeVertexNormals();
  return g;
}
function polygon(n, rx, ry, rot = 0) {
  const s = new THREE.Shape();
  for (let i = 0; i < n; i++) {
    const a = rot + i / n * Math.PI * 2;
    i ? s.lineTo(Math.cos(a) * rx, Math.sin(a) * ry) : s.moveTo(Math.cos(a) * rx, Math.sin(a) * ry);
  }
  return new THREE.ShapeGeometry(s);
}
/** costura/aro à volta da boca */
function rim(n, rx, ry, mat, rot = 0, r = 0.01) {
  const pts = [];
  for (let i = 0; i <= n; i++) { const a = rot + i / n * Math.PI * 2; pts.push(new THREE.Vector3(Math.cos(a) * rx, Math.sin(a) * ry, 0)); }
  return mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0), n * 4, r, 6, false), mat);
}

function softboxGeo(n, w, h, depth, rot) {
  const g = new THREE.Group();
  /* para um retângulo os cantos estão a 45°; o raio circunscrito é w/√2 */
  const k = n === 4 ? Math.SQRT2 : 1 / Math.cos(Math.PI / n);
  const front = [w / 2 * k, h / 2 * k], back = [0.085 * k, 0.085 * k];
  const shell = mesh(frustum(n, back, front, depth, rot), MAT.fabric);
  const inner = mesh(frustum(n, back.map(x => x * 0.97), front.map(x => x * 0.97), depth * 0.98, rot), MAT.silver, false);
  inner.position.z = -0.004;
  const diff = mesh(polygon(n, front[0] * 0.985, front[1] * 0.985, rot), emitMaterial(), false);
  diff.position.z = 0.002; diff.name = 'emit';
  const lip = rim(n, front[0], front[1], MAT.fabric, rot, 0.012);
  /* varetas (visíveis por fora) */
  for (let i = 0; i < n; i++) {
    const a = rot + i / n * Math.PI * 2;
    g.add(rod(new THREE.Vector3(Math.cos(a) * back[0], Math.sin(a) * back[1], -depth), new THREE.Vector3(Math.cos(a) * front[0], Math.sin(a) * front[1], 0), 0.005, MAT.fabric, 6));
  }
  const ring = mesh(new THREE.CylinderGeometry(0.095, 0.095, 0.03, n === 4 ? 4 : 24, 1, true), MAT.powder);
  ring.rotation.x = Math.PI / 2; ring.rotation.y = n === 4 ? Math.PI / 4 : 0; ring.position.z = -depth;
  g.add(shell, inner, diff, lip, ring);
  g.userData.backZ = -depth;
  return g;
}

function dishGeo(radius, depth, interior, withDeflector) {
  const g = new THREE.Group();
  const prof = [];
  for (let i = 0; i <= 12; i++) {
    const t = i / 12;
    prof.push(new THREE.Vector2(0.07 + (radius - 0.07) * t, -depth * (1 - t * t * 0.15) * (1 - t)));
  }
  const lathe = new THREE.LatheGeometry(prof, 48);
  /* a lathe gira à volta de Y com a boca em y=0 e o fundo em y=−depth;
     +90° em X leva y→z: fundo atrás (−Z), boca virada ao sujeito */
  const outer = mesh(lathe, interior === 'silver' ? MAT.alu : MAT.plasticLite);
  outer.rotation.x = Math.PI / 2;
  /* o interior é a superfície que brilha quando o flash dispara */
  const inner = mesh(lathe.clone().scale(0.995, 1, 0.995), emitMaterial(), false);
  inner.name = 'emit-soft'; inner.rotation.x = Math.PI / 2; inner.position.z = 0.002;
  const lip = mesh(new THREE.TorusGeometry(radius, 0.008, 8, 48), MAT.alu);
  g.add(outer, inner, lip);
  const emit = mesh(new THREE.CircleGeometry(radius * 0.99, 48), emitMaterial(), false);
  emit.name = 'emit'; emit.position.z = -0.01;
  emit.material.transparent = true; emit.material.opacity = 0.0;   // boca aberta: brilha só via a luz e o interior
  g.add(emit);
  if (withDeflector) {
    const defl = mesh(new THREE.CylinderGeometry(radius * 0.26, radius * 0.26, 0.006, 32), MAT.silver);
    defl.rotation.x = Math.PI / 2; defl.position.z = -depth * 0.35; g.add(defl);
    for (let i = 0; i < 3; i++) {
      const a = i * 2 * Math.PI / 3;
      g.add(rod(new THREE.Vector3(Math.cos(a) * radius * 0.2, Math.sin(a) * radius * 0.2, -depth * 0.35), new THREE.Vector3(Math.cos(a) * 0.06, Math.sin(a) * 0.06, -depth * 0.85), 0.003, MAT.chrome, 6));
    }
  }
  /* tubo de flash visível no fundo */
  const tubeM = mesh(new THREE.TorusGeometry(0.03, 0.006, 8, 24), emitMaterial(), false);
  tubeM.name = 'emit-core'; tubeM.position.z = -depth * 0.9;
  g.add(tubeM);
  g.userData.backZ = -depth;
  return g;
}

function umbrellaGeo(radius, kind) {
  /* refletora: a copa abre PARA o sujeito, o flash dispara para dentro dela;
     de transparência: a copa abre para o flash e a luz atravessa o tecido */
  const g = new THREE.Group();
  const ribs = 16, depth = radius * 0.42;
  const prof = [];
  for (let i = 0; i <= 14; i++) { const t = i / 14; prof.push(new THREE.Vector2(radius * t, -depth * (1 - t * t))); }
  const geo = new THREE.LatheGeometry(prof, ribs * 3);
  /* festões entre varetas */
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i), r = Math.hypot(x, z), a = Math.atan2(z, x);
    const sc = Math.abs(Math.cos(a * ribs / 2));
    p.setY(i, p.getY(i) + (1 - sc) * 0.03 * (r / radius) * (kind === 'through' ? -1 : 1));
  }
  geo.computeVertexNormals();
  const shoot = kind === 'through';
  /* na de transparência é o próprio tecido que brilha */
  const canopy = mesh(geo, shoot ? emitMaterial() : MAT.fabric);
  if (shoot) canopy.name = 'emit';
  canopy.rotation.x = shoot ? -Math.PI / 2 : Math.PI / 2;     // refletora: côncava para o sujeito; transparência: cúpula para o sujeito
  g.add(canopy);
  if (!shoot) {
    const lining = mesh(geo.clone().scale(0.99, 0.99, 0.99), emitMaterial(), false);
    lining.name = 'emit'; lining.rotation.x = Math.PI / 2; lining.position.z = 0.004; g.add(lining);
  }
  for (let i = 0; i < ribs; i++) {
    const a = i / ribs * Math.PI * 2;
    const pts = [];
    for (let k = 0; k <= 6; k++) { const t = k / 6, r = radius * t, y = -depth * (1 - t * t); pts.push(new THREE.Vector3(Math.cos(a) * r, Math.sin(a) * r, shoot ? -y : y)); }
    g.add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 12, 0.0035, 5), MAT.powder));
  }
  const shaft = rod(new THREE.Vector3(0, 0, shoot ? depth + 0.05 : -depth - 0.02), new THREE.Vector3(0, 0, shoot ? -0.55 : 0.18), 0.004, MAT.chrome, 8);
  g.add(shaft);

  /* o flash fica atrás (de transparência) ou de costas, no foco (refletora) */
  g.userData.bodyZ = shoot ? -0.55 : -depth * 0.25;
  g.userData.bodyFlip = !shoot;
  g.userData.backZ = shoot ? -0.55 : -depth;
  return g;
}

function bareGeo(kind) {
  const g = new THREE.Group();
  const r = 0.09, depth = 0.13;
  const prof = [new THREE.Vector2(0.075, -depth), new THREE.Vector2(0.08, -depth * 0.8), new THREE.Vector2(r, 0)];
  const lathe = new THREE.LatheGeometry(prof, 32);
  const shell = mesh(lathe, MAT.alu); shell.rotation.x = Math.PI / 2;
  const inner = mesh(lathe.clone().scale(0.985, 1, 0.985), emitMaterial(), false); inner.rotation.x = Math.PI / 2; inner.name = 'emit-soft';
  g.add(shell, inner);
  const core = mesh(new THREE.SphereGeometry(0.03, 16, 12), emitMaterial(), false);
  core.name = 'emit-core'; core.position.z = -depth * 0.75; g.add(core);
  if (kind === 'grid') {
    const hex = canvasTex(256, 256, (c, w, h) => {
      c.fillStyle = '#000'; c.fillRect(0, 0, w, h);
      c.strokeStyle = '#2a2a2c'; c.lineWidth = 3;
      const s = 16;
      for (let y = 0; y < h + s; y += s * 1.5) for (let x = 0; x < w + s; x += s * Math.sqrt(3)) {
        const ox = ((y / (s * 1.5)) % 2) * s * Math.sqrt(3) / 2;
        c.beginPath();
        for (let i = 0; i < 6; i++) { const a = Math.PI / 6 + i * Math.PI / 3; c.lineTo(x + ox + Math.cos(a) * s, y + Math.sin(a) * s); }
        c.closePath(); c.stroke();
      }
    });
    const grid = mesh(new THREE.CircleGeometry(r, 32), new THREE.MeshStandardMaterial({ map: hex, roughness: 0.6, metalness: 0.5 }), false);
    grid.position.z = 0.003; g.add(grid);
    g.add(rim(32, r, r, MAT.powder, 0, 0.008));
  }
  if (kind === 'snoot') {
    const sn = mesh(new THREE.CylinderGeometry(0.03, r * 0.95, 0.22, 24, 1, true), MAT.powder);
    sn.rotation.x = Math.PI / 2; sn.position.z = 0.11; g.add(sn);
    g.userData.frontZ = 0.22;
  }
  g.userData.backZ = -depth;
  return g;
}

/* ══ CATÁLOGO DE MODIFICADORES ═════════════════════════════════════════
   size: lado/diâmetro do difusor (m) · share: fração da energia na luz de
   área · eff: eficiência relativa ao refletor nu · beam: semi-ângulo do
   feixe da componente dura (°) · pen: penumbra do cone · soft: raio do
   filtro de sombra por metro de tamanho aparente.
   Valores escolhidos para dar ordens de grandeza plausíveis, não medidos
   em equipamento real. */
export const MODIFIERS = {
  softbox:  { name: 'Softbox 60×90', short: 'Softbox', w: 0.6, h: 0.9, share: 0.9, eff: 0.32, beam: 70, pen: 1, build: () => softboxGeo(4, 0.6, 0.9, 0.38, Math.PI / 4) },
  octa:     { name: 'Octabox Ø120', short: 'Octabox', w: 1.2, h: 1.2, share: 0.92, eff: 0.26, beam: 75, pen: 1, round: true, build: () => softboxGeo(8, 1.2, 1.2, 0.5, Math.PI / 8) },
  strip:    { name: 'Stripbox 30×120', short: 'Stripbox', w: 0.3, h: 1.2, share: 0.88, eff: 0.27, beam: 70, pen: 1, build: () => softboxGeo(4, 0.3, 1.2, 0.3, Math.PI / 4) },
  umbrella: { name: 'Sombrinha refletora prateada Ø105', short: 'Sombrinha', w: 1.05, h: 1.05, share: 0.7, eff: 0.42, beam: 62, pen: 0.9, round: true, build: () => umbrellaGeo(0.525, 'silver') },
  through:  { name: 'Sombrinha de transparência Ø105', short: 'Transparência', w: 1.05, h: 1.05, share: 0.85, eff: 0.34, beam: 85, pen: 1, round: true, spill: true, build: () => umbrellaGeo(0.525, 'through') },
  dish:     { name: 'Beauty dish Ø55', short: 'Beauty dish', w: 0.55, h: 0.55, share: 0.45, eff: 0.55, beam: 42, pen: 0.7, round: true, build: () => dishGeo(0.275, 0.13, 'silver', true) },
  bare:     { name: 'Refletor standard 18 cm', short: 'Refletor nu', w: 0.18, h: 0.18, share: 0, eff: 1, beam: 38, pen: 0.45, round: true, build: () => bareGeo('bare') },
  grid:     { name: 'Refletor + grelha 20°', short: 'Grelha', w: 0.18, h: 0.18, share: 0, eff: 0.7, beam: 14, pen: 0.55, round: true, build: () => bareGeo('grid') },
  snoot:    { name: 'Snoot', short: 'Snoot', w: 0.06, h: 0.06, share: 0, eff: 0.55, beam: 7, pen: 0.5, round: true, build: () => bareGeo('snoot') },
};

/** Monta a cabeça completa (modificador + corpo do flash) para um id. */
export function buildHead(modId) {
  initMaterials();
  const def = MODIFIERS[modId];
  const g = new THREE.Group();
  const mod = def.build();
  g.add(mod);
  const body = strobeBody();
  const bz = mod.userData.bodyZ ?? mod.userData.backZ ?? -0.1;
  body.position.z = bz + (mod.userData.bodyFlip ? 0.0 : 0);
  if (mod.userData.bodyFlip) { body.rotation.y = Math.PI; body.position.z = bz - 0.04; }
  g.add(body);
  g.userData.pivotZ = bz + (mod.userData.bodyFlip ? 0.11 : -0.15);   // onde a forquilha agarra
  /* No three r160 o mapa de sombras testa as camadas da câmara de VISTA,
     não as da câmara de sombra — não dá para excluir a cabeça só da sua
     própria luz. Sem isto, uma sombrinha tapava o próprio flash. As
     cabeças não projetam sombra; os tripés e girafas continuam a projetar. */
  g.traverse(o => { if (o.isMesh) o.castShadow = false; });
  g.userData.emit = [];
  g.traverse(o => { if (o.name.startsWith('emit')) g.userData.emit.push(o); });
  return g;
}

/* ══ REFLETOR 5-EM-1 (rebatedor passivo) ═══════════════════════════════ */
export const SURFACES = {
  white:  { name: 'Branco', rho: 0.8, tint: [1, 1, 1], gloss: 0, mat: () => MAT.whiteIn },
  silver: { name: 'Prateado', rho: 0.9, tint: [1, 1, 1], gloss: 1, mat: () => MAT.silver },
  gold:   { name: 'Dourado', rho: 0.8, tint: [1.0, 0.78, 0.45], gloss: 1, mat: () => MAT.gold },
};
export function buildReflector(surface = 'silver') {
  initMaterials();
  const g = new THREE.Group();
  const disc = mesh(new THREE.CircleGeometry(0.4, 48), SURFACES[surface].mat(), false);
  disc.name = 'surface';
  const back = mesh(new THREE.CircleGeometry(0.4, 48), MAT.fabric);
  back.rotation.y = Math.PI; back.position.z = -0.003;
  const hoop = mesh(new THREE.TorusGeometry(0.4, 0.008, 8, 48), MAT.fabric);
  /* braço de suporte: agarra o aro em dois pontos */
  const arm = rod(new THREE.Vector3(-0.42, 0, -0.03), new THREE.Vector3(0.42, 0, -0.03), 0.006, MAT.alu);
  g.add(disc, back, hoop, arm);
  g.userData.pivotZ = -0.05;
  g.userData.emit = [];
  g.traverse(o => { if (o.isMesh) o.castShadow = false; });
  return g;
}

/* ══ CÂMARA + TRIPÉ ════════════════════════════════════════════════════ */
export function buildCamera() {
  initMaterials();
  const rig = new THREE.Group();          // posição = sensor; +Z aponta para o sujeito
  const cam = new THREE.Group();
  const body = mesh(new RoundedBoxGeometry(0.134, 0.098, 0.068, 4, 0.012), MAT.plastic);
  body.position.z = -0.01; cam.add(body);
  const grip = mesh(new RoundedBoxGeometry(0.034, 0.088, 0.052, 4, 0.014), MAT.rubber);
  grip.position.set(-0.055, -0.004, 0.012); cam.add(grip);
  const hump = mesh(new RoundedBoxGeometry(0.06, 0.04, 0.06, 3, 0.01), MAT.plastic);
  hump.position.set(0, 0.06, -0.012); cam.add(hump);
  const shoe = mesh(new THREE.BoxGeometry(0.022, 0.006, 0.02), MAT.alu);
  shoe.position.set(0, 0.083, -0.012); cam.add(shoe);
  const dial = mesh(new THREE.CylinderGeometry(0.013, 0.013, 0.01, 18), MAT.plasticLite);
  dial.position.set(0.042, 0.054, -0.01); cam.add(dial);
  const screen = mesh(new THREE.PlaneGeometry(0.075, 0.05), MAT.glass, false);
  screen.position.set(0.008, -0.004, -0.0445); screen.rotation.y = Math.PI; cam.add(screen);
  /* objetiva: só o corpo; o comprimento cresce com a focal (setFocal) */
  const lens = new THREE.Group();
  const mount = mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.012, 32), MAT.alu);
  mount.rotation.x = Math.PI / 2; mount.position.z = 0.03; lens.add(mount);
  const barrel = mesh(new THREE.CylinderGeometry(0.036, 0.034, 1, 32), MAT.plastic);
  barrel.rotation.x = Math.PI / 2; lens.add(barrel);
  const ring = mesh(new THREE.CylinderGeometry(0.0375, 0.0375, 1, 48), MAT.rubber);
  ring.rotation.x = Math.PI / 2; lens.add(ring);
  const hood = mesh(new THREE.CylinderGeometry(0.046, 0.04, 0.04, 32, 1, true), MAT.plastic);
  hood.rotation.x = Math.PI / 2; lens.add(hood);
  const glass = mesh(new THREE.CircleGeometry(0.03, 32), MAT.glass, false);
  lens.add(glass);
  const band = mesh(new THREE.CylinderGeometry(0.0362, 0.0362, 0.003, 32), MAT.knob);
  band.rotation.x = Math.PI / 2; lens.add(band);
  cam.add(lens);
  cam.userData.setFocal = f => {
    const L = 0.05 + Math.min(0.17, (f - 24) / 176 * 0.15);
    barrel.scale.y = L; barrel.position.z = 0.036 + L / 2;
    ring.scale.y = L * 0.35; ring.position.z = 0.036 + L * 0.55;
    hood.position.z = 0.036 + L + 0.02; glass.position.z = 0.036 + L - 0.002;
    band.position.z = 0.036 + L * 0.9;
  };
  cam.userData.setFocal(85);
  rig.add(cam);

  /* tripé: cabeça de rótula + coluna + 3 pernas de 3 secções */
  const tri = new THREE.Group();
  const head = mesh(new THREE.SphereGeometry(0.028, 18, 14), MAT.alu); tri.add(head);
  const plate = mesh(new RoundedBoxGeometry(0.06, 0.012, 0.07, 2, 0.003), MAT.powder);
  plate.position.y = 0.03; tri.add(plate);
  const col = tube(0.013, 1, MAT.alu); tri.add(col);
  const apex = mesh(new THREE.CylinderGeometry(0.045, 0.035, 0.05, 18), MAT.powder); tri.add(apex);
  const legs = [0, 1, 2].map(k => {
    const a = k * 2 * Math.PI / 3 + Math.PI / 2;
    const segs = [0.014, 0.011, 0.0085].map((r, i) => tube(r, 1, i ? MAT.alu : MAT.powder, 10));
    segs.forEach(s => tri.add(s));
    return { a, segs };
  });
  rig.add(tri);
  rig.userData.cam = cam;
  /** h = altura do sensor; pitch em rad */
  rig.userData.setPose = (h, pitch) => {
    cam.rotation.x = -pitch;
    tri.position.y = -0.075;                     // a rótula fica por baixo da câmara
    head.position.y = 0;
    const apexY = -Math.max(0.15, h - 0.075 - 0.62) * 0.45 - 0.08;
    col.scale.y = -apexY; col.position.y = apexY / 2;
    apex.position.y = apexY;
    const legTop = h - 0.075 + apexY;           // altura absoluta do topo das pernas
    for (const L of legs) {
      const spread = Math.min(0.75, legTop * 0.42);
      const top = new THREE.Vector3(Math.cos(L.a) * 0.035, apexY, Math.sin(L.a) * 0.035);
      const foot = new THREE.Vector3(Math.cos(L.a) * spread, -(h - 0.075), Math.sin(L.a) * spread);
      L.segs.forEach((s, i) => {
        const a = top.clone().lerp(foot, i / 3 - (i ? 0.02 : 0)), b = top.clone().lerp(foot, (i + 1) / 3);
        const d = new THREE.Vector3().subVectors(b, a);
        s.scale.y = d.length(); s.position.copy(a).addScaledVector(d, 0.5);
        s.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
      });
    }
  };
  rig.userData.setPose(1.5, 0);
  return rig;
}

/* ══ FUNDO DE PAPEL + SALA ═════════════════════════════════════════════ */
export const PAPERS = {
  white:    { name: 'Branco', hex: '#f1f0ec' },
  grey:     { name: 'Cinzento médio', hex: '#7b7d80' },
  charcoal: { name: 'Antracite', hex: '#2c2d30' },
  black:    { name: 'Preto', hex: '#0d0d0e' },
  teal:     { name: 'Azul petróleo', hex: '#24535a' },
  wine:     { name: 'Bordô', hex: '#5a2029' },
  sand:     { name: 'Areia', hex: '#b8a68a' },
};

export function buildBackdrop() {
  initMaterials();
  const g = new THREE.Group();
  const W = 2.72, H = 2.75, R = 0.75, run = 1.4;
  /* perfil: topo → vertical → curva → chão (Shape extrudida ao longo de X) */
  const pts = [];
  const N = 40;
  pts.push([0, H]);
  pts.push([0, R]);
  for (let i = 1; i <= N; i++) { const a = (i / N) * Math.PI / 2; pts.push([R - Math.cos(a) * R, R - Math.sin(a) * R]); }
  pts.push([R + run, 0]);
  const pos = [], uv = [], idx = [];
  let acc = 0;
  for (let i = 0; i < pts.length; i++) {
    if (i) acc += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    for (const x of [-W / 2, W / 2]) { pos.push(x, pts[i][1] + 0.002, pts[i][0]); uv.push(x / W + 0.5, acc / 3); }
  }
  for (let i = 0; i < pts.length - 1; i++) { const a = i * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.setIndex(idx); geo.computeVertexNormals();
  const tex = canvasTex(512, 512, (c, w, h) => {
    const n = noiseField(w, h, 64, 3), f = noiseField(w, h, 3, 4);
    const im = c.createImageData(w, h);
    for (let i = 0; i < w * h; i++) { const v = 236 + n[i] * 14 + f[i] * 5; im.data.set([v, v, v, 255], i * 4); }
    c.putImageData(im, 0, 0);
  }, { repeat: [1, 1] });
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  const paperMat = studioMaterial(new THREE.MeshStandardMaterial({ color: 0xffffff, map: tex, roughness: 0.93, metalness: 0, side: THREE.DoubleSide }));
  const paper = mesh(geo, paperMat, false);
  paper.receiveShadow = true;
  g.add(paper);
  /* rolo + suportes */
  const roll = mesh(new THREE.CylinderGeometry(0.055, 0.055, W, 32), paperMat);
  roll.rotation.z = Math.PI / 2; roll.position.set(0, H + 0.03, 0.02); g.add(roll);
  const bar = tube(0.014, W + 0.5, MAT.alu); bar.rotation.z = Math.PI / 2; bar.position.set(0, H + 0.03, 0.02); g.add(bar);
  for (const s of [-1, 1]) {
    const st = new LightStand(); st.set(H + 0.02); st.group.position.set(s * (W / 2 + 0.2), 0, 0.02); g.add(st.group);
  }
  g.userData.paper = paperMat;
  g.userData.setColor = hex => { paperMat.color.set(hex); };
  return g;
}

/* mapa de normais a partir de um campo de alturas (0–1) repetível */
function normalFrom(h, w, H, k) {
  return canvasTex(w, H, c => {
    const im = c.createImageData(w, H), at = (x, y) => h[((y + H) % H) * w + ((x + w) % w)];
    for (let y = 0; y < H; y++) for (let x = 0; x < w; x++) {
      const dx = (at(x + 1, y) - at(x - 1, y)) * k, dy = (at(x, y + 1) - at(x, y - 1)) * k, l = 1 / Math.hypot(dx, dy, 1);
      im.data.set([127.5 - dx * l * 127.5, 127.5 + dy * l * 127.5, 127.5 + l * 127.5, 255], (y * w + x) * 4);
    }
    c.putImageData(im, 0, 0);
  }, { srgb: false, repeat: [1, 1] });
}

/* Sala: um loft de fotógrafo. Soalho claro, parede de tijolo caiado, janela
   industrial à direita, carrinho com portátil ligado à câmara, rolos de papel,
   cubos de madeira, placas de esferovite e uma planta. */
export const ROOM = { x: 5.2, z0: -5.6, z1: 7.4, h: 4.1 };
export function buildRoom() {
  initMaterials();
  const g = new THREE.Group(), { x: X, z0, z1, h: H } = ROOM, D = z1 - z0, zc = (z0 + z1) / 2;
  const mats = [], lam = (o, env = 0.5) => { const m = studioMaterial(new THREE.MeshStandardMaterial({ roughness: 0.9, metalness: 0, ...o })); m.userData.env = env; mats.push(m); return m; };

  /* soalho de carvalho: tábuas de 14 cm, topo desencontrado */
  const S = 1024, P = 7, nA = noiseField(S, S, 90, 5), nB = noiseField(S, S, 3, 6), hF = new Float32Array(S * S);
  const wood = canvasTex(S, S, c => {
    const im = c.createImageData(S, S);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const px = x / S * P, pi = Math.floor(px), fx = px - pi, off = (pi * 0.37) % 1, py = (y / S * 1.0 + off) % 1, pj = Math.floor(py * 2), fy = py * 2 - pj;
      const r = Math.abs(Math.sin(pi * 91.7 + pj * 37.1) * 43758.5) % 1;
      const warp = nA[y * S + x] * 6, gr = 0.5 + 0.5 * Math.sin((fx * 9 + warp + r * 20) * 3.1), fine = nB[(y >> 3) * S + x];
      const joint = Math.min(fx, 1 - fx) * 146 < 1.1 || Math.min(fy, 1 - fy) * 512 < 1.3 ? 0.42 : 1;
      const v = (0.80 + r * 0.22 - gr * 0.07 - fine * 0.09) * joint;
      hF[y * S + x] = (joint < 1 ? 0 : 1) + gr * 0.05 + fine * 0.05;
      im.data.set([176 * v, 140 * v, 104 * v, 255], (y * S + x) * 4);
    }
    c.putImageData(im, 0, 0);
  }, { repeat: [1, 1] });
  const woodN = normalFrom(hF, S, S, 1.2);

  /* tijolo pintado de branco */
  const BW = 512, hB = new Float32Array(BW * BW), nC = noiseField(BW, BW, 5, 31), nD = noiseField(BW, BW, 60, 32);
  for (let y = 0; y < BW; y++) for (let x = 0; x < BW; x++) {
    const ry = y / BW * 12, row = Math.floor(ry), rx = x / BW * 4 + (row % 2) * 0.5, fx = rx - Math.floor(rx), fy = ry - row;
    const e = Math.min(Math.min(fx, 1 - fx) * 128, Math.min(fy, 1 - fy) * 42.7), k = Math.min(1, Math.max(0, (e - 1.2) / 3.2));
    hB[y * BW + x] = k * (0.8 + 0.2 * (Math.abs(Math.sin(Math.floor(rx) * 12.9 + row * 78.2) * 43758) % 1)) + nC[y * BW + x] * 0.22;
  }
  const brick = canvasTex(BW, BW, c => {
    const im = c.createImageData(BW, BW);
    for (let i = 0; i < BW * BW; i++) { const v = 0.66 + Math.min(1, hB[i]) * 0.26 + nD[i] * 0.08; im.data.set([222 * v, 217 * v, 208 * v, 255], i * 4); }
    c.putImageData(im, 0, 0);
  }, { repeat: [1, 1] });
  const brickN = normalFrom(hB, BW, BW, 2.4);

  /* planos com luz "assada" por vértice: recantos escuros e claridade da janela */
  const winC = new THREE.Vector3(X, 2.15, 0.6);
  const plane = (w, h, mat, pos, rot, uvm) => {
    const geo = new THREE.PlaneGeometry(w, h, Math.ceil(w * 3), Math.ceil(h * 3)), m = new THREE.Mesh(geo, mat);
    m.position.set(...pos); m.rotation.set(...rot); m.updateMatrix(); m.receiveShadow = true;
    const p = geo.attributes.position, uv = geo.attributes.uv, col = new Float32Array(p.count * 3), v = new THREE.Vector3(), n = new THREE.Vector3(0, 0, 1).applyEuler(m.rotation), d = new THREE.Vector3();
    for (let i = 0; i < p.count; i++) {
      uv.setXY(i, p.getX(i) / uvm, p.getY(i) / uvm);
      v.fromBufferAttribute(p, i).applyMatrix4(m.matrix); d.subVectors(winC, v);
      const L = d.length(); d.divideScalar(L);
      const win = Math.max(0, n.dot(d)) * Math.max(0, d.x) * 7 / (L * L + 3);
      const e = [X - Math.abs(v.x), v.y, H - v.y, v.z - z0, z1 - v.z].sort((a, b) => a - b)[1];   /* [0] é o próprio plano */
      const c = (0.62 + Math.min(1.1, win)) * (0.55 + 0.45 * Math.min(1, e / 1.1));
      col[i * 3] = c; col[i * 3 + 1] = c * 0.985; col[i * 3 + 2] = c * 0.965;
    }
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.add(m); return m;
  };
  const brickM = lam({ map: brick, normalMap: brickN, vertexColors: true, roughness: 0.82 });
  const plaster = lam({ color: 0xc9c5bd, vertexColors: true, roughness: 0.95 });
  plane(X * 2, D, lam({ map: wood, normalMap: woodN, normalScale: new THREE.Vector2(0.5, 0.5), vertexColors: true, roughness: 0.5 }, 0.8), [0, 0, zc], [-Math.PI / 2, 0, 0], 1.05);
  plane(X * 2, H, brickM, [0, H / 2, z0], [0, 0, 0], 0.92);
  plane(D, H, brickM, [-X, H / 2, zc], [0, Math.PI / 2, 0], 0.92);
  plane(D, H, plaster, [X, H / 2, zc], [0, -Math.PI / 2, 0], 1);
  plane(X * 2, H, plaster, [0, H / 2, z1], [0, Math.PI, 0], 1);
  plane(X * 2, D, lam({ color: 0x8f8b85, vertexColors: true, roughness: 0.95 }), [0, H, zc], [Math.PI / 2, 0, 0], 1);

  const box = (w, h, d, mat, x, y, z, r = 0.006) => { const m = mesh(new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 3, h / 3, d / 3)), mat); m.position.set(x, y, z); return m; };
  const put = (o, x, z, ry = 0) => { o.position.x = x; o.position.z = z; o.rotation.y = ry; g.add(o); return o; };
  const beamM = lam({ color: 0x2a2a2c, roughness: 0.6 }), oakM = lam({ color: 0xb98d5e, roughness: 0.6 }), whiteM = lam({ color: 0xe9e6df, roughness: 0.85 }), blackM = lam({ color: 0x141415, roughness: 0.9 });
  /* vigas, calhas e rodapé */
  for (const z of [-3.6, -0.6, 2.4, 5.4]) g.add(box(X * 2, 0.24, 0.14, beamM, 0, H - 0.13, z));
  for (const x of [-1.7, 1.7]) { const r = tube(0.022, D, MAT.powder); r.rotation.x = Math.PI / 2; r.position.set(x, H - 0.34, zc); g.add(r); }
  g.add(box(X * 2, 0.12, 0.02, whiteM, 0, 0.06, z0 + 0.012)); g.add(box(0.02, 0.12, D, whiteM, -X + 0.012, 0.06, zc)); g.add(box(0.02, 0.12, D, whiteM, X - 0.012, 0.06, zc));

  /* janela industrial (céu baço) e a mancha de luz que deixa no chão */
  const W = 4.6, WH = 2.5, glow = [];
  const skyT = canvasTex(64, 128, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#dfe9f4'); gr.addColorStop(0.62, '#f3f5f5'); gr.addColorStop(0.8, '#c9d0d0'); gr.addColorStop(1, '#9aa39f'); c.fillStyle = gr; c.fillRect(0, 0, w, h); });
  const skyM = new THREE.MeshBasicMaterial({ map: skyT }); glow.push([skyM, 2.1]);
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(W, WH), skyM); sky.rotation.y = -Math.PI / 2; sky.position.set(X - 0.01, winC.y, winC.z); g.add(sky);
  for (let i = 0; i <= 5; i++) g.add(box(0.07, WH + 0.08, i % 5 ? 0.035 : 0.08, beamM, X - 0.04, winC.y, winC.z - W / 2 + W * i / 5));
  for (let i = 0; i <= 4; i++) g.add(box(0.07, i % 4 ? 0.035 : 0.08, W, beamM, X - 0.04, winC.y - WH / 2 + WH * i / 4, winC.z));
  g.add(box(0.24, 0.05, W + 0.24, whiteM, X - 0.1, winC.y - WH / 2 - 0.05, winC.z));
  const patchT = canvasTex(256, 256, (c, w, h) => {
    c.fillStyle = '#000'; c.fillRect(0, 0, w, h); c.filter = 'blur(5px)'; c.fillStyle = '#fff';
    for (let i = 0; i < 5; i++) for (let j = 0; j < 4; j++) c.fillRect(22 + i * 43, 26 + j * 52, 37, 45);
  });
  const patchM = new THREE.MeshBasicMaterial({ map: patchT, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false }); glow.push([patchM, 0.16]);
  const pg = new THREE.PlaneGeometry(1, 1), pp = pg.attributes.position;
  [[X - 2.9, winC.z - 2.9], [X - 2.9, winC.z + 1.4], [X - 0.5, winC.z - 2.2], [X - 0.5, winC.z + 2.1]].forEach(([x, z], i) => pp.setXYZ(i, x, 0.004, z)); pg.computeVertexNormals();
  patchM.side = THREE.DoubleSide; g.add(new THREE.Mesh(pg, patchM));
  /* dois candeeiros de trabalho */
  for (const z of [-2.1, 3.9]) { const L = new THREE.Group(); const sh = mesh(new THREE.CylinderGeometry(0.06, 0.23, 0.2, 40, 1, true), MAT.fabric, false); L.add(sh);
    const bm = new THREE.MeshBasicMaterial({ color: 0xffe2b8 }); glow.push([bm, 2.6]); const b = new THREE.Mesh(new THREE.SphereGeometry(0.055, 20, 14), bm); b.position.y = -0.05; L.add(b);
    const c = tube(0.004, 0.9, MAT.rubber, 6); c.position.y = 0.55; L.add(c); L.position.set(-3.6, H - 1.05, z); g.add(L); }

  /* carrinho com portátil: mostra a última fotografia, como em captura ligada */
  { const c = new THREE.Group();
    c.add(box(0.86, 0.04, 0.52, blackM, 0, 0.86, 0), box(0.86, 0.04, 0.52, blackM, 0, 0.34, 0));
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const l = tube(0.014, 0.84, MAT.alu, 10); l.position.set(sx * 0.4, 0.46, sz * 0.23); c.add(l); const w = mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.025, 18), MAT.rubber); w.rotation.x = Math.PI / 2; w.position.set(sx * 0.4, 0.04, sz * 0.23); c.add(w); }
    c.add(box(0.38, 0.016, 0.26, MAT.alu, 0.05, 0.889, 0.02, 0.004)); c.add(box(0.33, 0.003, 0.11, MAT.rubber, 0.05, 0.8985, -0.02, 0.001));
    const lid = new THREE.Group(); lid.position.set(0.05, 0.9, -0.11); lid.rotation.x = -0.32; lid.add(box(0.38, 0.25, 0.008, MAT.alu, 0, 0.125, 0, 0.003));
    const scr = new THREE.ShaderMaterial({ uniforms: { t: { value: null }, on: { value: 0 }, asp: { value: 0.667 } }, toneMapped: false,
      vertexShader: 'varying vec2 v; void main(){ v = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: `uniform sampler2D t; uniform float on, asp; varying vec2 v;
        void main(){ vec3 c = vec3(0.075, 0.08, 0.09); if (v.x < 0.14) c = vec3(0.11, 0.115, 0.125);
          float h = 0.9, w = h * asp * 0.235 / 0.365; if (w > 0.82) { h *= 0.82 / w; w = 0.82; }
          vec2 q = (v - vec2(0.57, 0.5)) / vec2(w, h) + 0.5; if (on > 0.5 && all(greaterThan(q, vec2(0.0))) && all(lessThan(q, vec2(1.0)))) c = texture2D(t, q).rgb;
          gl_FragColor = vec4(c, 1.0); }` });
    const sm = new THREE.Mesh(new THREE.PlaneGeometry(0.365, 0.235), scr); sm.position.set(0, 0.127, 0.0055); lid.add(sm); c.add(lid); g.userData.scr = scr;
    c.add(box(0.3, 0.16, 0.34, MAT.plastic, -0.2, 0.44, 0, 0.02), box(0.24, 0.11, 0.3, MAT.plasticLite, 0.2, 0.415, 0, 0.02));
    const mug = mesh(new THREE.CylinderGeometry(0.038, 0.034, 0.09, 24), whiteM); mug.position.set(-0.3, 0.925, 0.1); c.add(mug);
    put(c, 2.35, 1.0, -0.75); }
  /* rolos de papel encostados à parede */
  { const cols = [0xece9e2, 0x8c8f94, 0xc7a27c, 0x3f6a6c, 0x7a2f36, 0x2b2c30];
    cols.forEach((c, i) => { const r = mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.72, 24), lam({ color: c, roughness: 0.92 })); r.position.set(-4.72 + i * 0.17, 1.35, z0 + 0.36); r.rotation.x = -0.14; r.rotation.z = (i % 2 ? 0.015 : -0.012); g.add(r); }); }
  /* cubos de madeira e banco alto */
  { let y = 0; for (const [h, r] of [[0.2, 0.05], [0.1, -0.12], [0.05, 0.08]]) { const b = box(0.5, h - 0.004, 0.3, oakM, 0, y + h / 2, 0, 0.008); b.rotation.y = r; const s = new THREE.Group(); s.add(b); put(s, 2.15, -1.7, 0.4); y += h; } }
  { const c = new THREE.Group(), seat = mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.035, 36), oakM); seat.position.y = 0.66; c.add(seat);
    for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + 0.78; c.add(rod(new THREE.Vector3(Math.cos(a) * 0.11, 0.645, Math.sin(a) * 0.11), new THREE.Vector3(Math.cos(a) * 0.19, 0, Math.sin(a) * 0.19), 0.011, MAT.powder)); }
    const ring = mesh(new THREE.TorusGeometry(0.165, 0.007, 8, 40), MAT.powder); ring.rotation.x = Math.PI / 2; ring.position.y = 0.24; c.add(ring); put(c, 3.1, -1.1); }
  /* placas de esferovite em V (branco de um lado, preto do outro) */
  { const c = new THREE.Group(); for (const s of [-1, 1]) { const p = new THREE.Group(); p.add(box(1.1, 2.2, 0.03, whiteM, s * 0.55, 1.1, 0.016, 0.003), box(1.1, 2.2, 0.03, blackM, s * 0.55, 1.1, -0.016, 0.003)); p.rotation.y = s * -0.5; c.add(p); } put(c, 3.7, -3.7, -0.55); }
  /* planta */
  { const c = new THREE.Group(), pot = mesh(new THREE.CylinderGeometry(0.2, 0.15, 0.34, 32), whiteM); pot.position.y = 0.17; c.add(pot);
    const soil = mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.02, 24), blackM); soil.position.y = 0.33; c.add(soil);
    const leafM = lam({ color: 0x3f6b3c, roughness: 0.5, side: THREE.DoubleSide }), lg = new THREE.PlaneGeometry(0.24, 0.46, 6, 10), lp = lg.attributes.position;
    for (let i = 0; i < lp.count; i++) { const t = lp.getY(i) / 0.46 + 0.5, x = lp.getX(i) / 0.12; lp.setXYZ(i, x * 0.12 * Math.pow(Math.sin(Math.PI * Math.min(1, t * 0.93 + 0.05)), 0.7), t * 0.46, -0.16 * t * t + Math.abs(x) * 0.03); } lg.computeVertexNormals();
    for (let i = 0; i < 15; i++) { const a = i * 2.4, y = 0.55 + i * 0.075, tilt = 1.15 - i * 0.055, b = new THREE.Vector3(Math.sin(a) * 0.12, y, Math.cos(a) * 0.12); c.add(rod(new THREE.Vector3(0, 0.33, 0), b, 0.006, leafM, 6));
      const l = mesh(lg, leafM); l.position.copy(b); l.rotation.order = 'YXZ'; l.rotation.set(tilt, a, 0); const s = 0.8 + (i * 7 % 5) * 0.09; l.scale.setScalar(s); c.add(l); }
    put(c, 4.45, 3.6); }
  /* marca de fita no chão, onde o sujeito fica */
  for (const r of [0.785, -0.785]) { const t = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.04), lam({ color: 0xd8b24a, roughness: 0.7 })); t.rotation.set(-Math.PI / 2, 0, r); t.position.set(0, 0.0045, 0.36); t.receiveShadow = true; g.add(t); }

  /* a mobília é muita e parada: não precisa de projetar sombra dos flashes */
  g.traverse(o => { if (o.isMesh) o.castShadow = false; });
  const tint = new THREE.Color();
  g.userData.setAmbient = (amb, envI, photo) => {
    for (const m of mats) m.envMapIntensity = envI * m.userData.env;
    for (const [m, k] of glow) { if (!m.userData.c) m.userData.c = m.color.clone(); m.color.copy(tint.copy(m.userData.c)).multiplyScalar(amb / Math.PI * k * (photo ? 1.4 : 2)); }
  };
  g.userData.setScreen = rt => { const u = g.userData.scr.uniforms; u.on.value = rt ? 1 : 0; if (rt) { u.t.value = rt.texture; u.asp.value = rt.width / rt.height; } };
  return g;
}
