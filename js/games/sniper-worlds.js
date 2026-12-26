/* ══════════════════════════════════════════════════════════════════
   Operação Soneca — arranjo dos cenários (dez/2026)
   Cada mundo é revisto como lugar a sério: por onde se entra, onde
   acaba o terreno de cada um, quem lá vive. dress[mundo](B, G, L) corre
   depois do build (e só usa o seu próprio aleatório, para não mudar a
   gente nem os percursos das missões).
══════════════════════════════════════════════════════════════════ */
const SniperWorlds = (function () {
  'use strict';
  const TAU = Math.PI * 2, clamp = (v, a, b) => (v < a ? a : v > b ? b : v), lerp = (a, b, t) => a + (b - a) * t;
  const CC = ['#c83a2a', '#2a64b8', '#3a8a4a', '#e8a020', '#8a3ab0', '#d8d8d0', '#2a8a8a', '#b8582a'];
  const CARC = ['#b8322a', '#2a5aa8', '#e8e8e6', '#26282c', '#8a9096', '#d8a030', '#3a7a58', '#5a6a80'];
  /* mata em manchas: junta árvores onde o "ruído" é alto, deixa clareiras */
  function woods(L, R, n, x0, x1, z0, z1, ok, kinds, s0, s1) {
    const f = (x, z) => Math.sin(x * .011 + 1.3) * Math.cos(z * .013 - .7) + .6 * Math.sin(x * .027 - z * .021 + 2.1) + .35 * Math.sin(x * .061 + z * .049);
    for (let i = 0, g = 0; i < n && g < n * 6; g++) { const x = lerp(x0, x1, R()), z = lerp(z0, z1, R()); if (f(x, z) < .25 + R() * .5 || (ok && !ok(x, z))) continue; L.push({ x, z, k: kinds[Math.floor(R() * kinds.length)], s: lerp(s0 || .7, s1 || 1.25, R()) }); i++; }
  }
  /* corredor de vista do ninho até à zona da missão: nada de árvores altas no meio */
  const sight = (nx, nz, tx, tz, w) => { const dx = tx - nx, dz = tz - nz, l = Math.hypot(dx, dz), ux = dx / l, uz = dz / l; return (x, z) => { const a = (x - nx) * ux + (z - nz) * uz, b = Math.abs((x - nx) * uz - (z - nz) * ux); return a < -12 || a > l + 40 || b > 18 + (w + 18) * clamp(a / l, 0, 1); }; };

  /* carro estacionado: o mesmo modelo dos que andam, metido no lote (não custa chamadas de desenho) */
  function parked(B, x, z, yaw, type, color, y) { const F = B.frame(x, z, yaw - Math.PI / 2, y); B.lot.push({ x: F.x, y: F.y + .02, z: F.z, yaw: F.yaw, type, color, near: B.hd(x, z) }); B.collider(B.frame(x, z, yaw, y), 1.8, type === 'van' ? 2 : 1.45, 4.3, 0, 0, 0, 'car'); }
  function carRow(B, R, x0, z, n, step, yaw, y, skip) { for (let i = 0; i < n; i++) if (R() > (skip == null ? .25 : skip)) parked(B, x0 + i * step, z, yaw + (R() < .5 ? Math.PI : 0), ['sedan', 'hatch', 'suv', 'van', 'hatch'][Math.floor(R() * 5)], CARC[Math.floor(R() * CARC.length)], y); }
  function bays(B, x0, z, n, step, d, y) { for (let i = 0; i <= n; i++) B.ground('plain', x0 + (i - .5) * step, z, .12, d, 0, y + .01, '#f2f0e8'); }
  /* quintal: vedação, horta, estendal, galinhas */
  function yard(B, G, R, x, z, w, d, y, o) {
    o = o || {}; const a = w / 2, b = d / 2, P = [[x - a, z - b], [x + a, z - b], [x + a, z + b], [x - a, z + b], [x - a, z - b]];
    if (o.k === 'wall') B.wall(P, 1.1, 'rubble'); else B.rail(P, o.k || 'picket', o.c);
    if (o.crop) B.crops(x, z, w * .72, d * .5, 0, o.crop);
    if (o.line) { const F = B.frame(x, z + b - 1.4, 0, y); for (const s of [-2, 2]) B.box(F, 'metal', .06, 1.9, .06, s, 0, 0, '#8d959c'); for (let i = 0; i < 5; i++) B.anim.push({ k: 'cloth', p: F.at(-1.5 + i * .75, 1.8, 0), yaw: 0, c: ['#e8e4dc', '#5a8ad8', '#e05a5a', '#f2d24a', '#7ac08a'][i], w: .55, h: .75 }); }
    if (o.pet) (G.herd = G.herd || []).push(Object.assign({ x, z, r: Math.min(a, b) * .7, y }, o.pet));
  }
  const D = {};

  /* ── Cais: porto fechado, com rede, portaria, parque, linhas de grua, parques de contentores e a cidade do lado de cá ── */
  D.cais = (B, G, L, R) => {
    const y = 3.5, T = G.treeList;
    B.ground('paving', 0, -61.5, 520, 40, 0, y, '#e6ddcb', 2.4); B.ground('paving', 0, -101, 520, 7.6, 0, y, '#dcd4c4', 2.4);
    for (const s of [-1, 1]) B.road([[s * 258, -90], [s * 420, -88], [s * 640, -74], [s * 980, -80]], 11, { walk: 3 });
    B.mesh([[-236, -105], [-87, -105]], 2.8, { barb: 1 }); B.mesh([[-73, -105], [236, -105]], 2.8, { barb: 1 }); for (const s of [-1, 1]) B.mesh([[s * 236, -105], [s * 236, -303]], 2.8, { barb: 1 });
    /* portaria */
    for (const s of [-87, -73]) B.box(B.frame(s, -105, 0, y), 'rubble', .8, 6, .8, 0, 0, 0, '#ffffff', { uv: 1.6, col: 'pole' }); B.box(B.frame(-80, -105, 0, y), 'paint', 15.4, 1.3, .3, 0, 5.4, 0, '#24425e'); B.sign(-80, y + 6.05, -104.8, 0, 'PORTO DE VILA BIGODE', '#24425e', '#fff3d6', 13, 1.1); B.sign(-80, y + 6.05, -105.2, Math.PI, 'BOA VIAGEM', '#24425e', '#fff3d6', 13, 1.1);
    B.booth(-69.5, -109, 0, y); B.barrier(-83.4, -107, 0, 6, y); B.crossing(-80, -90, 0, y, 9); B.sign2(-88.6, -99.5, 0, 'stop', y); B.sign2(-60, -99.5, 0, 'x', y); B.sign2(24, -110, 0, 'park', y);
    B.ground('asphalt', -80, -114, 13, 18, 0, y + .01, '#ffffff', 6);
    /* parque de estacionamento e escritórios da capitania */
    B.ground('asphalt', 5, -115, 96, 15, 0, y, '#ffffff', 6); bays(B, -38, -111, 30, 2.9, 5, y); carRow(B, R, -38, -111, 30, 2.9, 0, y, .32);
    B.house({ x: 66, z: -121, yaw: 0, w: 24, d: 11, floors: 2, y, wall: '#eef0ec', roof: 'flat', noLaundry: true, shop: { c: '#24425e', t: 'CAPITANIA' } }); B.flag(51, -113, y, 9, ['#2a7a3a', '#2a7a3a', '#d83a2a', '#d83a2a', '#d83a2a']);
    /* carris das gruas, parques de contentores laterais, linhas de circulação */
    for (const z of [-288, -278]) { B.box(B.frame(0, z, 0, y), 'metal', 466, .05, .14, 0, .02, 0, '#7d858c'); B.ground('plain', 0, z, 466, .9, 0, y, '#8e8a82'); }
    for (const s of [-1, 1]) for (let i = 0; i < 6; i++) for (let j = 0; j < 2; j++) { const n = 2 + Math.floor(R() * 3); for (let k = 0; k < n; k++) B.container(s * (199 + j * 14), -133 - i * 23 - (i > 2 ? 4 : 0), 0, y + k * 2.62, CC[Math.floor(R() * CC.length)]); }
    for (const z of [-152, -190, -258]) { for (let x = -180; x <= 180; x += 9) B.ground('plain', x, z, 4, .16, 0, y + .01, '#e9e4d2'); } for (const x of [-174, 174]) for (let z = -270; z < -140; z += 9) B.ground('plain', x, z, .16, 4, 0, y + .01, '#e9e4d2');
    /* talhões pintados com número por baixo dos contentores, e o que há sempre num cais a sério: paletes, bidões, bobinas, cones, separadores */
    const box = (x, z, w, d, c) => { for (const s of [-1, 1]) { B.ground('plain', x, z + s * d / 2, w, .16, 0, y + .012, c); B.ground('plain', x + s * w / 2, z, .16, d, 0, y + .012, c); } };
    for (const x of [-50, 10, 45, 80]) for (const z of [-205, -215, -225, -235]) box(x, z, 13.6, 8.6, '#e8c23a'); for (const x of [-150, -125, 100, 125, 150]) for (const z of [-200, -222, -244]) box(x, z, 14, 9, '#e8c23a');
    for (let i = 0; i < 11; i++) { const x = -62 + i * 14; if (Math.abs(x + 80) < 14) continue; const F = B.frame(x, -146.5, 0, y); B.box(F, 'concrete', 6, .3, .7, 0, 0, 0, '#e4e0d6'); B.box(F, 'concrete', 6, .55, .34, 0, .3, 0, '#e4e0d6', { col: 'low' }); B.box(F, 'paint', 1.4, .3, .36, i % 2 ? 1.6 : -1.6, .42, 0, '#d8322a'); }
    [[-39, -210, 'barrels'], [-39, -229, 'rope'], [21, -221, 'barrels'], [57, -214, 'fish'], [57, -236, 'barrels'], [91, -225, 'fish'], [-66, -240, 'nets'], [-104, -214, 'barrels'], [24, -246, 'fish'], [114, -262, 'nets'], [-140, -262, 'rope'], [70, -252, 'buoys']].forEach(([x, z, k]) => B.clutter(x, z, y, k));
    for (const [x, z, a] of [[-64, -213, 0], [-23, -246, .4], [33, -196, 0], [96, -196, 0], [-116, -190, .3]]) { const F = B.frame(x, z, a, y); for (let i = 0; i < 3; i++) { B.geo(F, 'wood', new THREE.CylinderGeometry(.95, .95, .1, 24), i * 1.5, .95, .42, '#b08a5a', 0, Math.PI / 2); B.geo(F, 'wood', new THREE.CylinderGeometry(.95, .95, .1, 24), i * 1.5, .95, -.42, '#b08a5a', 0, Math.PI / 2); B.geo(F, 'plain', new THREE.CylinderGeometry(.66, .66, .78, 24), i * 1.5, .95, 0, ['#22252b', '#c8641a', '#2a4a7a'][i], 0, Math.PI / 2); } B.collider(F, 5, 1.8, 1, 1.5, 0, 0, 'low'); }
    for (let i = 0; i < 26; i++) { const F = B.frame(-172 + i * 14, i % 2 ? -194 : -186.4, 0, y); B.box(F, 'plain', .42, .04, .42, 0, 0, 0, '#22252b'); B.geo(F, 'paint', new THREE.ConeGeometry(.16, .62, 14), 0, .34, 0, '#ff5a1a'); B.geo(F, 'paint', new THREE.CylinderGeometry(.085, .115, .12, 14), 0, .38, 0, '#fbf8f0'); }
    for (let i = 0; i < 12; i++) { const s = i % 2 ? 1 : -1; B.dumpster(s * (186 - (i >> 1) * .1), -140 - (i >> 1) * 22, Math.PI / 2, y, i % 3 ? '#2f7a4a' : '#2a5a9a'); }
    /* escadas de ferro e boias de salvação na muralha */
    for (let i = 0; i < 8; i++) { const F = B.frame(-205 + i * 58, -305.7, 0, 0); for (const s of [-.25, .25]) B.box(F, 'metal', .05, 4.6, .05, s, -.6, 0, '#c8a030'); for (let k = 0; k < 10; k++) B.box(F, 'metal', .5, .04, .04, 0, -.4 + k * .42, 0, '#c8a030'); const Q = B.frame(-198 + i * 58, -302.4, 0, y); B.box(Q, 'paint', .12, 1.5, .12, 0, 0, 0, '#f4f1ea'); B.geo(Q, 'paint', new THREE.TorusGeometry(.32, .085, 10, 24), 0, 1.25, .1, '#ff6a1a'); }
    /* nada de pinheiros à frente do ninho */
    for (let i = T.length - 1; i >= 0; i--) if (T[i].y == null && T[i].z < 60 && Math.abs(T[i].x) < 70) T.splice(i, 1);
    /* a cidade do lado de cá: mais casas, árvores no passeio, postes, bancos */
    for (let i = 0; i < 7; i++) for (const s of [-1, 1]) { const x = s * (262 + i * 21), z = -50 + (i % 2) * 2; B.house({ x, z, yaw: 0, w: 15, d: 12, floors: 2 + (i + (s > 0 ? 1 : 0)) % 3, y: B.hAt(x, z), smoke: i % 3 === 0 }); }
    for (let i = 0; i < 9; i++) for (const s of [-1, 1]) { const x = s * (150 + i * 24), z = -14 + (i % 3) * 4; B.house({ x, z, yaw: 0, w: 13, d: 11, floors: 2 + (i % 3), y: B.hAt(x, z) - .3 }); }
    for (let x = -240; x <= 240; x += 20) if (x < -160 || x > -128) T.push({ x, z: -70.5, y, k: 'leaf', s: .42 + R() * .08 });
    for (let i = 0; i < 12; i++) { const x = -110 + i * 21; B.bench(x, -80.4, Math.PI, y); if (i % 2) B.bin(x + 1.6, -80.4, y); if (i % 3 === 0) B.planter(x - 4, -58, y, 3); }
    B.wall([[-118, -44], [148, -44]], 1.05, 'plaster', '#f1e6cf', { pil: 1 }); carRow(B, R, -100, -95.2, 5, 6.4, Math.PI / 2, y, .2); carRow(B, R, 60, -95.2, 22, 6.2, Math.PI / 2, y, .45);
    woods(T, R, 420, -1200, 1200, 40, 900, null, ['pine', 'leaf', 'leaf'], .7, 1.2); woods(T, R, 240, -2000, 2000, -2700, -1650, null, ['pine'], 1, 1.8);
    G.herd = [{ k: 'gull', x: -70, z: -298, r: 9, n: 7, y }, { k: 'gull', x: 40, z: -268, r: 10, n: 5, y }, { k: 'dog', x: -132, z: -62, r: 7, n: 1, y }, { k: 'cat', x: 98, z: -152, r: 5, n: 2, y }, { k: 'pigeon', x: -60, z: -64, r: 6, n: 10, y }];
    G.grass = [{ x: 0, z: -24, w: 230, d: 36, n: 11000 }];
  };

  /* ── Aldeia: estrada municipal com passeio, largo com muro, quintais atrás das casas, adro, campos e rebanho ── */
  D.aldeia = (B, G, L, R) => {
    const y = 20, cz = -222, T = G.treeList, H = G.herd = [];
    /* estrada que passa por baixo do largo e as duas ruas que lá vão ter */
    B.road([[-620, -40], [-380, -96], [-200, -140], [-95, -166], [0, -172], [95, -166], [200, -138], [380, -92], [620, -30]], 6.6, { walk: 1.7 });
    B.crossing(0, -172, 0, y, 7); B.sign2(8.4, -166.6, Math.PI, 'yield', y); B.sign2(-10, -177.6, 0, 'x', y);
    B.road([[108, cz], [165, cz + 4], [240, cz - 12], [360, cz - 60], [560, cz - 90]], 5.6, { walk: 1.3 }); B.road([[-108, cz + 6], [-160, cz + 12], [-250, cz - 4], [-420, cz - 60]], 5.6, { walk: 1.3 });
    for (const s of [-1, 1]) for (const e of [-1, 1]) B.ground('paving', s * 70, (s > 0 ? cz : cz + 6) + e * 5.4, 78, 1.9, 0, y + .01, '#e4dccb', 2.4);
    /* o largo continua até ao miradouro, com muro caiado e vista para o vale */
    B.ground('paving', 0, cz + 29.5, 76, 13.4, 0, y, '#eae0cc', 2.4); B.wall([[-38, cz + 36.6], [-6.5, cz + 36.6]], .75, 'plaster', '#f6f1e4', { pil: 1 }); B.wall([[6.5, cz + 36.6], [38, cz + 36.6]], .75, 'plaster', '#f6f1e4', { pil: 1 });
    for (const x of [-20, -8, 9, 21]) B.planter(x, cz + 35.4, y, 2.4); for (const x of [-34, 34]) { T.push({ x, z: cz + 33, y, k: 'leaf', s: .55 }); B.bin(x * .94, cz + 31, y); }
    B.ground('cobble', -47, cz - 6, 32, 32, 0, y, '#dfd6c4', 3); B.wall([[-36, cz + 11.5], [-62, cz + 11.5], [-62, cz - 22]], .8, 'rubble');
    /* quintais: atrás da fila de cima, ao lado da rua, e do lado de baixo */
    for (let i = 0; i < 6; i++) { const x = -28 + i * 10; yard(B, G, R, x, cz - 46.5, 9.4, 13, y, { k: i % 2 ? 'wall' : 'wood', crop: ['cabbage', null, 'sun', 'corn', null, 'cabbage'][i], line: i === 1 || i === 4, pet: i === 1 ? { k: 'hen', n: 5 } : i === 4 ? { k: 'cat', n: 1 } : null }); }
    for (let i = 0; i < 7; i++) { const x = 60 + i * 13; yard(B, G, R, x, cz + 26, 12.4, 13.4, y, { k: ['picket', 'wall', 'wood'][i % 3], crop: ['cabbage', 'sun', null, 'corn', 'cabbage', null, 'vine'][i], line: i === 2 || i === 5, pet: i === 2 ? { k: 'hen', n: 6 } : i === 5 ? { k: 'dog2', n: 1 } : null }); yard(B, G, R, x, cz - 24, 12.4, 14, y, { k: i % 2 ? 'wood' : 'wall', crop: i % 2 ? 'vine' : null, line: !(i % 2) }); }
    for (let i = 0; i < 5; i++) yard(B, G, R, -84 - (i % 2) * 2, cz - 40 + i * 13, 14, 12, y, { k: i % 2 ? 'wood' : 'wall', crop: ['vine', 'cabbage', null, 'corn', 'cabbage'][i] });
    B.well(-24, cz + 26.5, y); B.logs(47.6, cz - 27, Math.PI / 2, y); B.logs(-64.4, cz - 47, Math.PI / 2, y);
    carRow(B, R, 60, cz - 5.4 + 1.5, 6, 7.5, Math.PI / 2, y, .35); parked(B, -92, cz + 9.6, Math.PI / 2, 'van', '#e8e8e6', y); B.tractor(-120, cz + 1.5, 1.4);
    B.wires([[-240, -158], [-180, -170], [-120, -182], [-66, -186], [-4, -187.5].map((v, i) => v - (i ? -1 : 8)), [60, -184], [118, -180], [180, -158], [240, -142]], null, 7.6);
    /* campos à volta: ovelhas, vacas, vinha, girassóis, palheiro */
    B.rail([[-168, -196], [-116, -190], [-112, -204 - 6], [-124, -250], [-176, -250], [-168, -196]], 'wood'); H.push({ k: 'sheep', x: -146, z: -224, r: 18, n: 11 }); B.trough(-128, -238, .4);
    B.rail([[120, -152], [172, -132], [186, -92], [128, -104], [120, -152]], 'wood'); H.push({ k: 'cow', x: 152, z: -122, r: 16, n: 6 }); B.trough(140, -112, .3);
    B.crops(-96, -128, 74, 34, -.28, 'vine'); B.crops(80, -120, 56, 30, .28, 'sun'); for (let i = 0; i < 9; i++) B.bale(-210 + (i % 3) * 7 + R() * 2, -120 + Math.floor(i / 3) * 8, null, R() * 3); B.scarecrow(60, -122); B.scarecrow(-78, -132);
    B.barn({ x: -205, z: -196, yaw: 1.1, w: 11, d: 16, h: 4.2, c: '#8a5a3c', roof: '#b06a4a' });
    B.path([[0, -40], [18, -70], [-10, -110], [-4, -150], [0, -168]], 2.2, 'gravel');
    const ok0 = sight(0, 0, 0, cz, 105), ok = (x, z) => ok0(x, z) && !(Math.abs(x) < 190 && z > -280 && z < -90) && Math.abs(z + 172 - Math.abs(x) * .19) > 12; G.treeList = T.filter(t => t.s < .3 || t.y != null || ok(t.x, t.z)); woods(G.treeList, R, 1100, -1500, 1500, -1700, 700, ok, ['leaf', 'leaf', 'leaf', 'cypress', 'pine'], .7, 1.2);
    H.push({ k: 'dog', x: 14, z: cz + 30, r: 6, n: 1, y }, { k: 'dog2', x: -20, z: cz + 14, r: 8, n: 1, y }, { k: 'pigeon', x: 4, z: cz + 14, r: 9, n: 12, y }, { k: 'cat', x: 36, z: cz + 31, r: 3, n: 1, y });
    G.grass = [{ x: 0, z: -150, w: 210, d: 60, n: 26000 }, { x: 0, z: cz, w: 230, d: 130, n: 30000 }, { x: -146, z: -222, w: 66, d: 62, n: 7000 }, { x: 0, z: -22, w: 90, d: 46, n: 9000, s: 1.3 }];
  };

  /* ── Telhados: ruas com carros estacionados, semáforos, pátios, praça com jardim ── */
  D.telhados = (B, G, L, R) => {
    const y = 2, ZS = [-40, -110, -190, -260, -345, -420, -500], XS = [-330, -230, -130, -45, 45, 130, 230, 330];
    for (let i = 0; i < ZS.length - 1; i++) for (let j = 0; j < XS.length - 1; j++) { const x = (XS[j] + XS[j + 1]) / 2, z = (ZS[i] + ZS[i + 1]) / 2; B.ground('paving', x, z, XS[j + 1] - XS[j] - 13.2, ZS[i] - ZS[i + 1] - 13.2, 0, y, '#d9d2c4', 2.4); }
    for (const z of ZS.slice(0, 6)) for (let j = 0; j < XS.length - 1; j++) for (const s of [-1, 1]) { if (Math.abs(XS[j]) > 240) continue; const n = Math.floor((XS[j + 1] - XS[j] - 34) / 6.2); if (z < -100) carRow(B, R, XS[j] + 20, z + s * 5.4, n, 6.2, Math.PI / 2, y, .5); }
    /* semáforos e caixotes nos cruzamentos do meio */
    for (const x of XS.slice(2, 6)) for (const z of ZS.slice(1, 5)) for (const s of [-1, 1]) { const F = B.frame(x + s * 7.6, z + s * 7.6, s > 0 ? 0 : Math.PI, y); B.geo(F, 'metal', new THREE.CylinderGeometry(.06, .08, 3.4, 8), 0, 1.7, 0, '#2c3136'); B.box(F, 'plain', .3, .86, .24, 0, 2.7, .08, '#1c1f22'); ['#e8342a', '#4a3a10', '#143a1c'].forEach((c, i) => B.geo(F, i ? 'plain' : 'glow', new THREE.CircleGeometry(.09, 14), 0, 3.4 - i * .26, .21, c)); if (s > 0) B.dumpster(x + 14, z + 8.9, 0, y, R() < .5 ? '#2f7a4a' : '#d8a020'); }
    /* praça ajardinada em frente à torre do ninho */
    B.ground('paving', 0, -75, 74, 52, 0, y + .01, '#efe6d4', 2.4); B.ground('grass', -18, -75, 24, 34, 0, y + .02, '#a8c878', 3); B.ground('grass', 18, -75, 24, 34, 0, y + .02, '#a8c878', 3); B.fountain({ x: 0, z: -75, y });
    for (const x of [-28, -10, 10, 28]) for (const z of [-90, -60]) { G.treeList.push({ x, z, y, k: 'leaf', s: .5 }); B.bench(x * .82, z + (z < -75 ? 5 : -5), z < -75 ? 0 : Math.PI, y); } for (const x of [-18, 18]) for (const z of [-94.5, -55.5]) B.planter(x, z, y, 5);
    G.herd = [{ k: 'pigeon', x: 0, z: -66, r: 9, n: 14, y }, { k: 'dog2', x: -20, z: -74, r: 7, n: 1, y }]; woods(G.treeList, R, 900, -1800, 1800, -2200, 900, (x, z) => Math.hypot(x, z + 230) > 720, ['leaf', 'pine'], .9, 1.5);
  };

  /* ── Vila do Barão: propriedade murada com portão, entrada de gravilha, estrada de montanha sem cortes, jardim e vinha ── */
  D.vila = (B, G, L, R) => {
    const y = 95, T = G.treeList, H = G.herd = [];
    B.box(B.frame(0, 1.2, 0, 150.05), 'wood', 5.4, .16, 6.4, 0, 0, 0, '#d8b890', { uv: 1.4 }); for (const s of [-1, 1]) { B.box(B.frame(0, 1.2, 0, 148), 'wood', .24, 2.1, .24, s * 2.4, 0, -2.9, '#8a6a4a'); B.box(B.frame(0, 1.2, 0, 148), 'wood', .1, 1, 6.2, s * 2.62, 2.2, 0, '#8a6a4a'); }
    /* muro de pedra dos lados e atrás; à frente gradeamento baixo que deixa ver o jardim */
    const E = 59.4; B.wall([[-E, -489.6], [-E, -559.4], [E, -559.4], [E, -489.6]], 2.1, 'rubble', '#ffffff', { pil: 1 });
    for (const [a, b] of [[-E, -51], [-42, -31.8], [-28.2, E]]) { B.wall([[a, -489.6], [b, -489.6]], .55, 'rubble', '#ffffff', { col: false }); const F = B.frame(0, 0); for (let x = a + .1; x < b; x += .2) B.box(B.frame(x, -489.6, 0, y), 'metal', .025, .95, .025, 0, .62, 0, '#23272c'); B.box(B.frame((a + b) / 2, -489.6, 0, y), 'metal', b - a, .05, .04, 0, 1.45, 0, '#23272c'); }
    B.gate(-46.5, -489.6, 0, 7.6, { y, h: 2.6, open: 1, c: '#efe7d6' }); B.sign(-39.6, y + 1.7, -489.1, 0, 'VILA BIGODES', '#3a2a1a', '#f2d890', 2.6, .5);
    B.road([[-46.5, -490], [-46.5, -472], [-70, -448], [-118, -430], [-128, -404], [-84, -386], [-20, -382], [44, -372], [62, -350], [20, -334], [-60, -326], [-150, -312], [-320, -304], [-620, -300], [-900, -296]], 5.4, { noMid: 1 });
    B.path([[-46.5, -491], [-46.5, -512], [-46, -528]], 6.4, 'gravel', '#efe2c4'); B.ground('gravel', -44, -528.5, 22, 13, 0, y, '#efe2c4', 3); B.path([[-33, -528], [-22, -526], [-11, -531]], 2.2, 'paving'); B.path([[30, -524], [18, -527], [9, -531]], 2.2, 'paving');
    /* terraço da piscina, canteiros, buxos, estátuas, mesa posta */
    B.ground('paving', 0, -517, 27, 22, 0, y, '#f0e6d2', 2.4); for (const [x, z, w] of [[-17, -497, 9], [17, -497, 9], [-17, -536, 3], [17, -536, 3], [28, -512, 7], [-29, -512, 5]]) B.planter(x, z, y, w);
    for (const x of [-12, 12]) { const F = B.frame(x, -500, 0, y); B.box(F, 'stone', .8, 1, .8, 0, 0, 0, '#e2dccf'); B.geo(F, 'stone', new THREE.SphereGeometry(.42, 20, 14), 0, 1.4, 0, '#e8e2d4'); }
    B.path([[0, -505], [0, -490.6]], 2.4, 'gravel', '#efe2c4'); B.cafeTable(12.5, -506.5, y); B.chair(11.4, -506.5, Math.PI / 2, y); B.chair(13.6, -506.5, -Math.PI / 2, y);
    /* vinha em socalcos, casa do caseiro, ovelhas na encosta */
    for (let i = 0; i < 5; i++) B.crops(96 + i * 3, -500 - i * 11, 50, 5.6, -.1, 'vine'); H.push({ k: 'sheep', x: -112, z: -500, r: 22, n: 12 }, { k: 'sheep', x: 90, z: -430, r: 20, n: 8 }, { k: 'dog', x: -24, z: -500, r: 7, n: 2, y }, { k: 'cat', x: 21, z: -520, r: 5, n: 1, y });
    B.house({ x: -100, z: -540, yaw: .4, w: 11, d: 9, floors: 1, y: B.hAt(-100, -540) - .4, wall: '#f0e2c4', smoke: 1 });
    const ok = sight(0, 0, 0, -525, 70), ok2 = (x, z) => ok(x, z) && Math.abs(z + 260) > 42 && !(Math.abs(x) < 180 && z < -285 && z > -580); G.treeList = T.filter(t => t.y != null || ok2(t.x, t.z)); woods(G.treeList, R, 1700, -1700, 1700, -1250, 700, ok2, ['pine', 'pine', 'leaf'], .75, 1.35);
    G.grass = [{ x: 0, z: -524, w: 116, d: 66, n: 32000, fl: .02 }, { x: 0, z: -470, w: 170, d: 40, n: 12000, s: 1.3 }, { x: 0, z: -24, w: 60, d: 50, n: 8000, s: 1.2 }];
  };

  /* ── Estação: ruas a sério, passagem de nível, largo da estação, vedação da linha, quintais ── */
  D.estacao = (B, G, L, R) => {
    const y = 2, T = G.treeList;
    for (const s of [-1, 1]) B.ground('paving', 0, -170 + s * 7.2, 900, 2.6, 0, y, '#cfc8ba', 2.4);
    B.road([[-430, -134], [430, -134]], 6.4, { walk: 1.8 }); B.road([[-300, -245], [300, -245]], 6, { walk: 1.6 });
    for (const x of [-140, 140]) { B.road([[x, -134], [x, -164]], 6, { walk: 1.5 }); B.road([[x, -176], [x, -192]], 6, { walk: 1.5 }); B.road([[x, -209.5], [x, -245]], 6, { walk: 1.5 }); B.box(B.frame(x, -201, 0, y), 'asphalt', 6.6, .46, 17, 0, .02, 0, '#e8e8e8', { uv: 5 }); for (const s of [-1, 1]) { const F = B.frame(x + s * 4.4, -201 + s * 9.6, s > 0 ? 0 : Math.PI, y); B.box(F, 'paint', .14, 3.2, .14, 0, 0, 0, '#f4f1ea'); for (const r of [-.6, .6]) B.box(F, 'paint', 1.5, .2, .04, 0, 2.8, .1, '#f4f1ea', { rz: r }); B.geo(F, 'glow', new THREE.CircleGeometry(.13, 16), 0, 2.2, .1, '#ff3a2a'); B.barrier(x, -201 + s * 10.4, s > 0 ? 0 : Math.PI, 7, y); } }
    /* vedação entre a rua e a linha, com o acesso às plataformas */
    B.mesh([[-430, -185], [-145, -185]], 1.7); B.mesh([[-135, -185], [-114, -185]], 1.7); B.mesh([[114, -185], [135, -185]], 1.7); B.mesh([[145, -185], [430, -185]], 1.7); B.rail([[-110, -186.2], [-12, -186.2]], 'iron'); B.rail([[12, -186.2], [110, -186.2]], 'iron');
    B.ground('paving', 0, -181, 220, 9, 0, y, '#d6cfc0', 2.4); { const F = B.frame(0, -186, 0, y); for (let k = 0; k < 4; k++) B.box(F, 'concrete', 12, .25 * (k + 1), .4, 0, 0, 1.4 - k * .4, '#c8c2b6'); }
    carRow(B, R, -100, -180.5, 30, 2.9, 0, y, .5); carRow(B, R, 24, -180.5, 28, 2.9, 0, y, .5);
    /* quintais das casas da frente e árvores de rua */
    for (let i = 0; i < 16; i++) { const x = -300 + i * 40; if (Math.abs(x) < 60 || Math.abs(Math.abs(x) - 140) < 18) continue; yard(B, G, R, x + 15.5, -150, 14, 12, y, { k: ['picket', 'wall', 'wood'][i % 3], crop: ['cabbage', null, 'sun'][i % 3], line: i % 3 === 1 }); }
    for (let x = -390; x <= 390; x += 26) if (Math.abs(x) > 50) T.push({ x, z: -129.2, y, k: 'leaf', s: .42 });
    for (let i = 0; i < 13; i++) for (const z of [-118]) { const x = -330 + i * 55; if (Math.abs(x) < 95) continue; B.house({ x, z, yaw: Math.PI, w: 13, d: 11, floors: 1 + i % 2, y: B.hAt(x, z) - .1 }); }
    /* depósito de água, oficinas e vagões parados */
    { const F = B.frame(-126, -216, 0, y); for (const a of [-1.4, 1.4]) for (const b of [-1.4, 1.4]) B.box(F, 'metal', .22, 6, .22, a, 0, b, '#4a5560'); B.geo(F, 'boards', B.uvCyl(2.4, 2.4, 3.2, 20, 1.6), 0, 7.6, 0, '#a8744a'); B.geo(F, 'metal', new THREE.ConeGeometry(2.7, 1, 20), 0, 9.7, 0, '#5a6670'); B.collider(F, 4, 9, 4, 0, 0, 0, 'tank'); }
    const q = R; for (let i = 0; i < 3; i++) { const F = B.frame(168 + i * 13, -205, 0, y + .55); B.box(F, 'boards', 11.4, 2.6, 2.7, 0, .7, 0, ['#8a3a2a', '#5a6a4a', '#7a5a3a'][i], { uv: 2, col: 'container' }); B.box(F, 'plain', 11.8, .3, 2.5, 0, .4, 0, '#22262a'); B.box(F, 'metal', 11.8, .2, 2.9, 0, 3.3, 0, '#4a5058'); for (const wx of [-4, 4]) for (const s of [-1, 1]) B.geo(F, 'plain', new THREE.CylinderGeometry(.42, .42, .16, 16), wx, .42, s * .75, '#1a1a1a', 0, Math.PI / 2); }
    const ok = sight(0, 0, 0, -200, 150); G.treeList = T.filter(t => t.y != null || ok(t.x, t.z)); woods(G.treeList, R, 900, -1500, 1500, -1500, 600, (x, z) => ok(x, z) && !(z > -290 && z < -105 && Math.abs(x) < 480), ['pine', 'leaf'], .7, 1.2);
    G.herd = [{ k: 'cat', x: 60, z: -181, r: 6, n: 2, y }, { k: 'dog2', x: -60, z: -181, r: 7, n: 1, y }]; G.grass = [{ x: 0, z: -158, w: 420, d: 22, n: 15000 }, { x: 0, z: -110, w: 300, d: 36, n: 11000 }, { x: 0, z: -30, w: 90, d: 60, n: 7000, s: 1.2 }];
  };

  /* ── Praia: passadiços, dunas com vedação, duches, barracas às riscas, falésias com mato ── */
  D.praia = (B, G, L, R) => {
    const hy = B.hAt, T = G.treeList;
    for (const x of [-205, -40, 60, 135, 228]) { const F = B.frame(x, -84, 0, 0), z1 = -94; for (let k = 0; k < 26; k++) { const z = -74.6 - k * .8; B.box(B.frame(x, z, 0, hy(x, z)), 'boards', 2, .07, .7, 0, .03, 0, '#d8c09a', { uv: 1.4 }); } const Q = B.frame(x + 2.2, -76, 0, hy(x + 2.2, -76)); B.geo(Q, 'metal', new THREE.CylinderGeometry(.05, .06, 2.4, 10), 0, 1.2, 0, '#d8dde2'); B.box(Q, 'metal', .06, .06, .5, 0, 2.35, -.22, '#d8dde2'); B.geo(Q, 'metal', new THREE.CylinderGeometry(.14, .09, .06, 14), 0, 2.3, -.46, '#d8dde2'); B.box(Q, 'boards', 1.3, .08, 1.3, 0, 0, -.5, '#d8c09a'); }
    /* barracas de praia às riscas */
    for (let i = 0; i < 14; i++) { const x = -34 + i * 6.4 - (i > 6 ? -12 : 0), z = -80.5; if (Math.abs(x + 40) < 4 || Math.abs(x - 60) < 4) continue; const c = ['#2a8ae8', '#e83a4a', '#f2c230', '#3aa86a'][i % 4], F = B.frame(x, z, Math.PI, hy(x, z)); for (let k = 0; k < 8; k++) B.box(F, 'boards', .28, 2.1, 1.9, -.98 + k * .28, 0, 0, k % 2 ? '#f8f5ec' : c, { uv: 1.2 }); B.geo(F, 'boards', SniperKit.gable ? SniperKit.gable(2.3, 2, .7, .12) : new THREE.ConeGeometry(1.65, .7, 4), 0, SniperKit.gable ? 2.1 : 2.45, 0, c, SniperKit.gable ? Math.PI / 2 : Math.PI / 4); B.box(F, 'boards', .8, 1.75, .04, 0, .1, .97, '#fffdf6', { uv: 1 }); B.collider(F, 2.2, 2.4, 1.9, 0, 0, 0, 'solid'); }
    /* dunas: vedação de estacas e tufos altos junto ao paredão, nas pontas da praia */
    for (const s of [-1, 1]) B.rail([[s * 262, -78], [s * 262, -108], [s * 300, -122], [s * 372, -120]], 'wood', '#c8a878');
    B.rail([[-500, -30.4], [500, -30.4]].map(p => p), 'iron', '#e9ebee'); carRow(B, R, -300, -33.4, 90, 6.6, Math.PI / 2, 4.2, .55);
    for (const x of [-150, 0, 150, 300, -300]) B.crossing(x, -38, 0, 4.2, 10); for (let i = 0; i < 18; i++) { B.bin(-240 + i * 28, -70.4, 4.2, '#2a6a9a'); B.planter(-250 + i * 29.5, -49, 4.2, 4); }
    for (let i = 0; i < 80; i++) { const s = R() < .5 ? -1 : 1, x = s * (392 + R() * 160), z = lerp(-420, -90, R()); B.rock(x, z, 2 + R() * 7, hy(x, z) - 1); }
    G.treeList = T.filter(t => t.y != null || t.z > 60); woods(G.treeList, R, 900, -1500, 1500, 60, 900, null, ['pine', 'pine', 'leaf'], .7, 1.2); woods(G.treeList, R, 500, 420, 1300, -500, 60, null, ['pine', 'bush', 'bush'], .5, 1); woods(G.treeList, R, 500, -1300, -420, -500, 60, null, ['pine', 'bush', 'bush'], .5, 1);
    G.herd = [{ k: 'dog', x: -30, z: -178, r: 14, n: 2 }, { k: 'gull', x: 60, z: -188, r: 12, n: 9 }, { k: 'gull', x: -120, z: -190, r: 12, n: 7 }, { k: 'dog2', x: 20, z: -60, r: 8, n: 1, y: 4.2 }, { k: 'pigeon', x: -78, z: -60, r: 5, n: 8, y: 4.2 }];
    G.grass = [{ x: -330, z: -100, w: 130, d: 50, n: 6000, s: 2.4, fl: 0 }, { x: 330, z: -100, w: 130, d: 50, n: 6000, s: 2.4, fl: 0 }, { x: 0, z: -14, w: 300, d: 26, n: 8000 }];
  };

  /* ── Neve: estrada limpa com muros de neve, redes da pista, cercas, lenha, carros, luzes ── */
  D.neve = (B, G, L, R) => {
    const y = 60, S = '#f6f9fd', hy = B.hAt;
    B.road([[-560, -540], [-300, -522], [-190, -510], [-110, -478], [-70, -453], [0, -452], [80, -452], [190, -448], [260, -440], [420, -420], [640, -400]], 7, { walk: 0 });
    const bank = (x, z, s) => B.geo(B.frame(x, z, R() * 6), 'plain', new THREE.SphereGeometry(1, 14, 9), 0, 0, 0, S, 0, 0, 0, s * (1.4 + R() * .5), s * .55, s);
    for (let i = 0; i < 60; i++) { const x = -60 + i * 4.2, z = -452 + Math.max(0, x - 80) * .038; for (const s of [-1, 1]) if (R() < .8 && !(s > 0 && Math.abs(x) < 26)) bank(x, z + s * 5.4, .6 + R() * .6); } for (let i = 0; i < 16; i++) bank(-24 + i * 3.2, -402.6, .5 + R() * .4);
    /* pista de esqui: redes laranja, estacas e portas */
    for (const s of [-1, 1]) { const P = [[s * 52, -335], [s * 50, -290], [s * 48, -245], [s * 40, -200]]; for (let i = 0; i < 3; i++) { const [ax, az] = P[i], [bx, bz] = P[i + 1], n = 12; for (let k = 0; k < n; k++) { const t = (k + .5) / n, x = lerp(ax, bx, t), z = lerp(az, bz, t), yaw = Math.atan2(bx - ax, bz - az) - Math.PI / 2, F = B.frame(x, z, yaw, hy(x, z)); B.geo(F, 'wire', SniperKit.planeGeo(4, 1.2, 9, 2.6), 0, .75, 0, '#ff6a1a', 0, 0, Math.atan2(hy(lerp(ax, bx, k / n), lerp(az, bz, k / n)) - hy(lerp(ax, bx, (k + 1) / n), lerp(az, bz, (k + 1) / n)), 3.9) * -1); B.box(F, 'wood', .06, 1.6, .06, -1.95, 0, 0, '#e8b84a'); } } }
    for (let i = 0; i < 9; i++) for (const s of [-1.6, 1.6]) { const x = Math.sin(i * 1.7) * 14 + s, z = -190 - i * 15, F = B.frame(x, z, 0, hy(x, z)); B.geo(F, 'paint', new THREE.CylinderGeometry(.025, .025, 1.9, 6), 0, .95, 0, i % 2 ? '#d8241c' : '#1f5fb8'); B.box(F, 'cloth', .55, .4, .02, .28 * Math.sign(-s), 1.35, 0, i % 2 ? '#e8342a' : '#2a70d0'); }
    for (const [x, z, a] of [[-46, -432, 0], [-46, -443, 0], [43, -409, 0], [43, -431, 0]]) { B.logs(x, z, Math.PI / 2, y); } B.rail([[40, -402], [58, -402], [58, -436]], 'wood', '#8a6a4a'); B.rail([[-42, -402], [-60, -402], [-60, -424]], 'wood', '#8a6a4a');
    carRow(B, R, 88, -462, 8, 3, 0, y, .2); for (let i = 0; i < 8; i++) B.geo(B.frame(88 + i * 3, -462, 0, y), 'plain', new THREE.SphereGeometry(1, 12, 6, 0, TAU, 0, Math.PI / 2), 0, 1.36, 0, S, 0, 0, 0, .7, .12, 1.1);
    B.wires([[-70, -468], [-30, -466], [16, -463.5], [84, -458.5].map((v, i) => i ? -443 : v), [132, -434], [190, -420]], null, 7.4); G.herd = [{ k: 'dog', x: 0, z: -408, r: 7, n: 2, y }, { k: 'cat', x: 34, z: -404, r: 3, n: 1, y }];
    G.treeList = G.treeList.filter(t => Math.abs(t.x) > 64 || t.z < -520); woods(G.treeList, R, 1300, -1500, 1500, -1300, 400, (x, z) => !(Math.abs(x) < 215 && z < -325 && z > -530) && Math.abs(x) > 75, ['snowpine'], .8, 1.5);
  };

  function dress(B, G, L) { const k = L.world || L.id, f = D[k]; if (f) f(B, G, L, SniperKit.rng(4021)); }
  return { dress, D, woods, sight, parked, carRow, bays, yard, CC, CARC };
})();
