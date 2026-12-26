/* ══════════════════════════════════════════════════════════════════
   Operação Soneca — missões 31 a 50 (dez/2026)
   Três mundos novos — Quinta do Bigode, Bigodelândia (parque de
   diversões, com roda gigante, carrossel, montanha-russa e chávenas a
   andar) e o Castelo — e um capítulo final com alvos em sítios novos:
   submarino, balão de ar quente, carro alegórico e mota de água.
   Mesmo formato de sniper-missions.js (cast/more/post/script).
══════════════════════════════════════════════════════════════════ */
const SniperMissions2 = (function () {
  'use strict';
  return function (A) {
    const { worlds: BW, outfit, hint, setPip, reveal, fail, takeCar, isAwake, rand, clamp, lerp, TAU } = A;
    const LV = [], PI = Math.PI;
    const VAR = { cast: null, more: null, post: null, onAlarm: null, onTimer: null, timer: 0, stealth: false, snow: 0, timeoutMsg: null, tags: null };
    const V = (base, o) => Object.assign({}, base, VAR, base.world ? null : { script: null }, { world: base.world || base.id }, o);
    const zz = (G, tag) => G.people.filter(p => p.tag === tag && p.sleep).length, who = (G, tag) => G.people.find(p => p.tag === tag);
    const objN = (id, tag, k, text, o) => Object.assign({ id, text, check: G => zz(G, tag) >= k, prog: G => Math.min(k, zz(G, tag)) + '/' + k }, o);
    const obj1 = (tag, text, o) => Object.assign({ id: tag, text, check: G => G.people.some(p => p.tag === tag && p.sleep) }, o);
    const objC = (k, text) => ({ id: 'collect', text, opt: true, check: G => G.got >= k, prog: G => G.got + '/' + k });
    const objMark = (tag, text) => ({ id: 'find', text, check: G => G.people.some(p => p.tag === tag && (p.marked || p.sleep)) });
    const objT = { id: 'tires', text: 'Se fugir de carro, fura-lhe 2 pneus', opt: true, check: G => { const c = G.cars.find(c => c.tag === 'escape'); return c && c.flat >= 2; } };
    const guard = (R, beh, o) => Object.assign({ role: 'guard', tag: 'guard', name: 'Guarda', look: outfit(R, 'henchman'), beh, aware: true, range: 32 }, o);
    const pat = (R, pts, y) => ({ type: 'patrol', y, path: pts.map(p => [p[0], p[1], 3 + R() * 3, ['look', 'arms', 'radio', 'bino'][Math.floor(R() * 4)]]) });
    const civ = (look, beh, o) => Object.assign({ role: 'civ', tag: 'civ', name: 'Visitante', look, beh }, o);
    const lampG = (R, o) => outfit(R, 'henchman', Object.assign({ prop: 'light', propC: '#3a3a3a' }, o));
    function nightLights(G, pts, c, I, R) { pts.forEach(p => { const l = new THREE.PointLight(c || '#ffcf90', I || 60, R || 36, 1.4); l.position.set(p[0], p[1], p[2]); G.r3.scene.add(l); }); G.r3.hemi.intensity *= 1.3; }
    /* peça que se mexe: monta-se com as mesmas peças do cenário, mas dentro de um grupo próprio */
    function mob(B, fn) { const g = new THREE.Group(), q = SniperKit.Builder(g, B.env, () => 0, 5); fn(q, q.frame(0, 0, 0, 0)); q.finish(); B.scene.add(g); return g; }
    const twin = (B, g) => { const c = g.clone(); B.scene.add(c); return c; };
    const pathLen = P => { let L = 0; for (let i = 1; i < P.length; i++) L += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); return L; };
    const pathAt = (P, s) => { for (let i = 1; i < P.length; i++) { const l = Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); if (s <= l || i === P.length - 1) { const k = clamp(s / l, 0, 1); return [lerp(P[i - 1][0], P[i][0], k), lerp(P[i - 1][1], P[i][1], k), Math.atan2(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])]; } s -= l; } };
    const turn = (g, want, k) => { g.rotation.y += Math.atan2(Math.sin(want - g.rotation.y), Math.cos(want - g.rotation.y)) * Math.min(1, k); };
    /* foge para o carro estacionado e arranca */
    const toCar = (path, msg, run) => (G, P) => { const car = G.cars.find(c => c.tag === 'escape'); if (!car || !isAwake(P)) return; takeCar(G, P, car, msg, run); hint(G, `${P.name} arrancou de carro — fura 2 pneus!`, 3, true); setPip(G, P, `${P.name} vai fugir de carro!`, 4, 3); };
    const nestTower = (B, x, z, y, h) => { const N = B.frame(x, z, 0, y); for (const [a, b] of [[-2.4, -2.4], [2.4, -2.4], [-2.4, 2.4], [2.4, 2.4]]) B.box(N, 'wood', .34, h, .34, a, 0, b, '#8a6a4a', { uv: 1.4 }); for (let k = 1; k < h / 3; k++) for (const s of [-1, 1]) { B.box(N, 'wood', 6.2, .12, .1, 0, k * 3 - 1.4, s * 2.4, '#7a5a3c', { rz: s * (k % 2 ? .45 : -.45) }); } B.box(N, 'wood', 5.8, .2, 5.8, 0, h, 0, '#ffffff', { uv: 1.2 }); B.box(N, 'wood', 5.8, .06, .08, 0, h + .6, -2.8, '#8a6a4a'); for (const s of [-2.8, 0, 2.8]) B.box(N, 'wood', .09, .62, .09, s, h, -2.8, '#8a6a4a'); };

    /* ════════════════════════════════════════════════════════════════
       CAPÍTULO 8 — Quinta do Bigode
       Casa de lavoura, celeiro vermelho, silos, estábulo, telheiro das
       máquinas, hortas, pomar, vinha, lago dos patos, vacas e ovelhas;
       estrada municipal à frente, portão e caminho de terra.
    ════════════════════════════════════════════════════════════════ */
    const QY = 14, TRK = [[-76, -141], [-4.5, -141], [-4.5, -181], [-76, -181], [-76, -141]];
    const QUINTA = {
      id: 'quinta', world: 'quinta', bseed: 401, pseed: 501, chapter: 7, name: 'Quinta do Bigode', icon: '🚜', tod: 'morning', grad: ['#ffd890', '#5a8a3a'], light: { cov: .4 },
      wind: [1.5, 3], windDir: .8, darts: 16, play: [0, -205], hd: 130,
      nest: { x: 0, y: 46, z: -1.4, yaw: 0, yawR: 1.15, pMin: -.6, pMax: .2, look: [0, 13, -220] }, fog: [420, 3600],
      terrain: { seed: 31, hills: 20, base: 16, size: 3800, n: 250, pal: { grass: '#7c9c46', grass2: '#98ac56', dirt: '#a8855a' }, fields: { x: 0, z: -215, r0: 175 },
        flats: [{ x: 0, z: -212, w: 330, d: 200, h: QY, f: 80 }, { x: 0, z: 0, w: 18, d: 18, h: 28, f: 64 }] },
      build(B, G) {
        const P = [], R = B.R, y = QY, T = G.treeList = [];
        nestTower(B, 0, 0, 28, 16.2);
        /* estrada, portão, caminho de terra e pátio de gravilha */
        B.road([[-760, -60], [-420, -104], [-180, -119], [0, -120], [180, -119], [420, -98], [760, -50]], 6.4);
        B.path([[0, -121], [0, -150], [1, -190]], 4.4, 'gravel', '#e8d2a6'); B.ground('gravel', 0, -216, 74, 54, 0, y, '#ead8b2', 3); B.ground('gravel', -52, -222, 36, 30, 0, y, '#ead8b2', 3); B.ground('gravel', 60, -222, 50, 24, 0, y, '#ead8b2', 3);
        B.gate(0, -128, 0, 5.4, { y, h: 1.5, open: 1, c: '#f4efe2' }); B.sign(-7.4, y + 1.35, -126.8, 0, 'QUINTA DO BIGODE', '#5a3a1e', '#ffe9b8', 4.2, .75); for (const s of [-9.2, -5.6]) B.box(B.frame(s, -126.9, 0, y), 'wood', .14, 1.7, .14, 0, 0, 0, '#6a4a2e');
        B.rail([[-152, -302], [-152, -128], [-4, -128]], 'wood'); B.rail([[4, -128], [152, -128], [152, -302]], 'wood');
        B.wires([[-300, -110.5], [-240, -111.5], [-180, -113], [-120, -113.6], [-60, -114], [0, -114], [60, -114], [120, -113.6], [180, -113], [240, -109]], null, 7.6);
        /* edifícios */
        B.house({ x: -37, z: -254, yaw: 0, w: 21, d: 11, floors: 2, y, wall: '#f6ecd6', smoke: true }); B.house({ x: -20.5, z: -256, yaw: 0, w: 12, d: 9, floors: 1, y, wall: '#f6ecd6' });
        B.barn({ x: 24, z: -257, yaw: 0, y, w: 15, d: 21, h: 5.4 }); B.silo(38, -258, y, 14); B.silo(45.4, -262, y, 11.5, '#d8d2c0');
        B.barn({ x: -78, z: -224, yaw: PI / 2, y, w: 9, d: 27, h: 3.3, c: '#96683f', roof: '#b46a48' });
        B.canopy(66, -228, 26, 9, y, 4.2, '#8a5a3a'); B.tractor(58, -228, .1, y); B.tractor(71, -228.4, -.1, y, '#b8322a');
        for (let i = 0; i < 7; i++) B.bale(50 + (i % 4) * 2, -216 + (i > 3 ? 2 : 0), y, PI / 2); for (let i = 0; i < 6; i++) B.bale(92 + (i % 3) * 9, -168 - (i > 2 ? 9 : 0), y, R() * 3); B.logs(-22, -249.4, 0, y); B.logs(-51.4, -250, PI / 2, y); B.well(9, -214, y); B.trough(-62, -210, 0, y); B.planter(-45, -247.2, y, 3); B.planter(-29, -247.2, y, 3); B.bench(-31.4, -246.8, 0, y);
        for (const [x, z] of [[14, -243], [15.4, -243.4], [-60.6, -236]]) B.crate(x, z, R(), y, .9);
        /* hortas, vinha, girassóis, milho e pomar */
        B.crops(-40, -161, 58, 25, 0, 'cabbage'); B.crops(44, -152, 62, 27, 0, 'sun'); B.crops(4, -292, 118, 20, 0, 'corn'); B.crops(-112, -276, 56, 30, 0, 'vine');
        for (const [x, z] of [[-58, -154], [30, -146], [62, -158]]) B.scarecrow(x, z, y + (x > 0 ? 1.1 : 0));
        for (let i = 0; i < 5; i++) for (let j = 0; j < 4; j++) T.push({ x: 88 + i * 11, z: -254 - j * 12, y, k: 'leaf', s: .4 + R() * .06 });
        /* cercados e lago */
        B.rail([[-142, -208], [-96, -208], [-96, -146], [-142, -146], [-142, -208]], 'wood'); B.rail([[98, -240], [144, -240], [144, -186], [98, -186], [98, -240]], 'wood'); B.trough(-102, -190, PI / 2, y); B.trough(104, -214, PI / 2, y);
        { const F = B.frame(66, -190, 0, y); B.geo(F, 'soil', new THREE.CircleGeometry(12.6, 40), 0, .045, 0, '#d8c49a', 0, -PI / 2, 0, 1.25, 1, 1); B.geo(F, 'glassS', new THREE.CircleGeometry(11, 40), 0, .08, 0, '#5a98a8', 0, -PI / 2, 0, 1.25, 1, 1); B.pave([[52, -190], [80, -190]], 12.4); for (let i = 0; i < 22; i++) { const a = i / 22 * TAU; if (i % 7) B.rock(66 + Math.cos(a) * 14.6, -190 + Math.sin(a) * 11.6, .3 + R() * .5, y); } for (let i = 0; i < 7; i++) T.push({ x: 66 + Math.cos(i * .9) * 17, z: -190 + Math.sin(i * .9) * 14, y, k: 'bush', s: .18 + R() * .1 }); }
        G.herd = [{ k: 'cow', x: -119, z: -178, r: 19, n: 9, y }, { k: 'sheep', x: 121, z: -212, r: 20, n: 13, y }, { k: 'hen', x: -8, z: -238, r: 8, n: 12, y }, { k: 'duck', x: 66, z: -190, r: 8, n: 8, y: y + .02, swim: 1 }, { k: 'dog', x: -14, z: -222, r: 10, n: 2, y }, { k: 'cat', x: 14, z: -238, r: 4, n: 1, y }];
        /* moinho branco ao fundo com velas a rodar */
        { const x = -196, z = -330, h = B.hAt(x, z); B.geo(B.frame(x, z, 0, h), 'plaster', B.uvCyl(3.2, 4.2, 11, 24, 3), 0, 5, 0, '#fbf8f0'); B.geo(B.frame(x, z, 0, h), 'boards', new THREE.ConeGeometry(3.9, 3.4, 24), 0, 12.2, 0, '#6a5a4c'); G.sails = mob(B, (q, F) => { for (let i = 0; i < 4; i++) { q.box(F, 'wood', .16, 8, .16, 0, 0, 0, '#6a5038', { rz: 0 }); } for (let i = 0; i < 4; i++) { const a = i * PI / 2; q.geo(F, 'wood', new THREE.BoxGeometry(.16, 8, .16), Math.sin(a) * 4, Math.cos(a) * 4, 0, '#6a5038', 0, 0, -a); q.geo(F, 'cloth', new THREE.PlaneGeometry(1.7, 6), Math.sin(a) * 4.6 + Math.cos(a) * .9, Math.cos(a) * 4.6 - Math.sin(a) * .9, .05, '#fbf6ea', 0, 0, -a); } }); G.sails.position.set(x, h + 10.6, z + 4.2); }
        /* mato e árvores: o vale à frente do ninho fica limpo */
        const S = SniperWorlds, ok0 = S.sight(0, 0, 0, -215, 150), ok = (x, z) => ok0(x, z) && !(Math.abs(x) < 172 && z > -325 && z < -95) && Math.hypot(x, z) > 26 && Math.abs(z + 120 - Math.abs(x) * .05) > 13; S.woods(T, B.R, 1300, -1500, 1500, -1500, 700, ok, ['leaf', 'leaf', 'leaf', 'pine', 'cypress'], .7, 1.25);
        for (const x of [-168, 168]) for (let i = 0; i < 13; i++) T.push({ x: x + R() * 3, z: -140 - i * 14, k: 'cypress', s: .6 + R() * .15 });
        G.grass = [{ x: 0, z: -208, w: 300, d: 178, n: 42000 }, { x: 0, z: -14, w: 80, d: 60, n: 9000, s: 1.2 }];
        /* gente da quinta */
        const F = (o) => outfit(R, 'villager', Object.assign({ hat: 'straw', hatC: '#e0c880', long: true }, o));
        for (let i = 0; i < 5; i++) P.push(civ(F(), { type: 'kneel', x: -60 + i * 10.4, z: -151 - (i % 3) * 6.6, yaw: R() * 6, act: 'dig' }, { name: 'Agricultor' }));
        for (let i = 0; i < 4; i++) P.push(civ(F({ prop: 'broom' }), { type: 'seq', steps: [{ go: [-26 + i * 14, -232 + (i % 2) * 18] }, { do: 'sweep', d: 14 }, { go: [-20 + i * 12, -210] }, { do: 'hips', d: 7 }] }, { name: 'Agricultor' }));
        for (let i = 0; i < 6; i++) P.push(civ(outfit(R, i % 3 ? 'villager' : 'kid'), { type: 'wander', area: [-30, -236, 32, -200], acts: ['talk', 'look', 'cup', 'point', 'hips'] }, { name: 'Visita', s: i % 3 ? undefined : .64 }));
        P.push(civ(F({ prop: 'case', propC: '#c8a060' }), { type: 'path', path: [[-62, -214], [-30, -214], [10, -240], [48, -218]], loop: 'ping', speed: 1.1 }, { name: 'Leiteiro' }), civ(outfit(R, 'villager'), { type: 'sit', bench: 1, x: -31.4, z: -246.7, yaw: 0, y, act: 'cup' }, { name: 'Avó' }));
        G.carsDef = [{ path: [[-420, -104], [-180, -119], [0, -120], [180, -119], [420, -98]], loop: 'ping', n: 3, speed: 11, lane: 1.6 }];
        S.parked(B, -56, -214, PI / 2, 'suv', '#5a6a4a', y);
        G.birds = { n: 16, kind: 'pigeon', centers: [[0, y, -224], [24, 34, -257]] };
        G.collect = { kind: 'pumpkin', name: 'abóboras', list: [[-34, y + .35, -157.6], [50, y + 1.85, -216], [-24.4, y + .35, -243], [94, y + .35, -160]] };
        G.escapePath = P => [[P.x, P.z], [-58, -224]]; G.escapeEnd = (G, P) => { P.hidden = true; fail(G, `${P.name} trancou-se no estábulo!`); };
        return P;
      },
      script(G, dt) { if (G.sails) G.sails.rotation.z -= dt * .5; },
    };
    const FEITOR = (R, o) => outfit(R, 'guard', Object.assign({ shirt: '#7a3a2a', pants: '#3a3226', over: 'lapel', overC: '#f0dca8', hat: 'fedora', hatC: '#5a3a22', face: 'mustache', hairC: '#3a2a1a', glasses: null, build: 1.14, belly: 1.3 }, o));
    /* ── 31 ── */
    LV.push(V(QUINTA, {
      id: 'quinta', name: 'Quinta do Bigode', tags: 'mundo novo',
      brief: 'O Feitor Bigodes transformou uma quinta sossegada no armazém secreto da Liga. Adormece os cinco capangas que andam por lá; quando o Feitor sair do celeiro a caminho da carrinha, é a tua oportunidade.',
      cast(P, B, G) {
        const R = B.R; [[[-30, -206], [30, -206]], [[34, -240], [34, -206], [52, -206]], [[-52, -210], [-52, -238]], [[-2, -136], [-2, -186]], [[-8, -246], [12, -246]]].forEach(p => P.push(guard(R, pat(R, p))));
        P.push({ role: 'boss', tag: 'feitor', name: 'Feitor Bigodes', hidden: true, vip: true, aware: true, range: 30, look: FEITOR(R, { prop: 'case', propC: '#d8a040' }), beh: { type: 'path', speed: 1.2, path: [[24, -245], [20, -232], [10, -222], [6.8, -203]], end: toCar(null, 'O Feitor Bigodes fugiu pela estrada!', C => [[C.x + 14, C.z - 6], [C.x + 30, C.z - 20]]) } });
        G.carsDef = G.carsDef.concat([{ path: [[3, -200], [1, -180], [0, -150], [0, -126], [14, -120], [180, -119], [420, -98]], n: 1, parked: true, at: 0, tag: 'escape', type: 'van', color: '#e6e2d6', speed: 9 }]); return P;
      },
      objectives: [objN('guards', 'guard', 5, 'Adormece os 5 capangas da quinta'), obj1('feitor', 'Adormece o Feitor Bigodes', { after: 'guards', onShow: G => reveal(G, 'feitor', 'O Feitor saiu do celeiro!') }), objT, objC(4, 'Acerta em 4 abóboras')],
      bot: ['guard', 'feitor'],
    }));
    /* ── 32. um dos espantalhos respira ── */
    LV.push(V(QUINTA, {
      id: 'quinta-espantalho', name: 'O Espantalho Falso', icon: '🌾', tod: 'afternoon', grad: ['#f2c060', '#7a5a2a'], tags: 'sósias · observação', timer: 260, timeoutMsg: 'O espião desceu do poste e fugiu pelo milho.',
      brief: 'Um espião da Liga está de braços abertos no meio das hortas, a fingir que é um espantalho. Os espantalhos a sério são de palha; ele tem bigode, pestaneja e de vez em quando olha à volta. Marca-o com os binóculos e adormece-o.',
      wind: [2, 4], windDir: -.9, darts: 10,
      cast(P, B, G) {
        const R = B.R, y = QY; for (const [x, z] of [[-48, -166], [-24, -153], [-14, -168], [16, -158], [38, -160], [72, -146], [-30, -288], [22, -290]]) B.scarecrow(x, z, y + (x > 12 || z < -280 ? 1.1 : 0));
        const S = [[-36, -162], [-57, -167], [-19, -160], [-45, -152.5]], s = S[Math.floor(R() * S.length)];
        P.push({ role: 'boss', tag: 'espant', name: 'Falso Espantalho', vip: true, look: outfit(R, 'villager', { fem: false, hair: 'short', skirt: null, hat: 'straw', hatC: '#d8b860', shirt: '#b8402e', pants: '#6a5a3a', long: true, face: 'mustache', hairC: '#3a2a1a', glasses: null, shoes: '#5a3a26' }), beh: { type: 'stand', x: s[0], z: s[1], yaw: rand(-.4, .4), act: 'scare' } });
        [[[-30, -206], [30, -206]], [[80, -140], [80, -168]], [[-72, -148], [-72, -176]]].forEach(p => P.push(guard(R, pat(R, p)))); return P;
      },
      objectives: [objMark('espant', 'Descobre o espantalho que é uma pessoa'), obj1('espant', 'Adormece o falso espantalho', { timer: true }), objN('guards', 'guard', 3, 'Adormece os 3 capangas', { opt: true }), objC(4, 'Acerta em 4 abóboras')],
      bot: ['espant'],
    }));
    /* ── 33. trator em andamento ── */
    LV.push(V(QUINTA, {
      id: 'quinta-trator', name: 'Tratorada', icon: '🚜', tod: 'noon', grad: ['#8ad0f0', '#4a8a3a'], tags: 'alvo em movimento', timer: 220, timeoutMsg: 'O Feitor arrumou o trator e desapareceu.',
      brief: 'O Feitor Bigodes anda às voltas à horta no trator azul, à espera do sinal para levar a mercadoria. Vai sentado ao ar livre: adianta a mira ao trator e adormece-o. O trator para sozinho.',
      wind: [1.5, 3], windDir: 1.6, darts: 14,
      cast(P, B, G) {
        const R = B.R; G.tr = { s: 20, v: 2.6, L: pathLen(TRK), g: mob(B, q => { q.tractor(0, 0, 0, 0, '#2a62b0'); q.box(q.frame(0, 0, 0, 0), 'boards', 1.9, .1, 3, 0, .7, -3.6, '#a07a50'); for (const s of [-1, 1]) q.geo(q.frame(0, 0, 0, 0), 'plain', new THREE.CylinderGeometry(.42, .42, .2, 20), s * .95, .42, -3.8, '#1b1b1c', 0, 0, PI / 2); for (let i = 0; i < 3; i++) q.geo(q.frame(0, 0, 0, 0), 'straw', new THREE.CylinderGeometry(.5, .5, 1.7, 18), 0, 1.25, -2.7 - i * .95, '#ffffff', 0, 0, PI / 2); }) };
        B.path(TRK, 3.4, 'soil', '#d8b890');
        P.push({ role: 'boss', tag: 'feitor', name: 'Feitor Bigodes', vip: true, marked: true, look: FEITOR(R, { hat: 'straw', hatC: '#e0c880' }), beh: { type: 'ride', obj: G.tr.g, seat: [0, 1.42, -.52], rot: 0, act: 'drive' } });
        [[[8, -140], [8, -186]], [[-30, -206], [30, -206]], [[-84, -140], [-84, -184]]].forEach(p => P.push(guard(R, pat(R, p)))); return P;
      },
      script(G, dt) { QUINTA.script(G, dt); const T = G.tr, F = who(G, 'feitor'); if (!T) return; T.v = lerp(T.v, F && F.sleep ? 0 : 2.6, Math.min(1, dt * 1.5)); T.s = (T.s + T.v * dt) % T.L; const [x, z, a] = pathAt(TRK, T.s); if (!T.on) { T.on = 1; T.g.rotation.y = a; } T.g.position.set(x, G.hAt(x, z) + .05, z); turn(T.g, a, dt * 2.2); if (T.v > .5 && Math.random() < dt * 9) G.r3.smoke.spawn({ x: x + Math.sin(T.g.rotation.y) * 1.1, y: QY + 2.6, z: z + Math.cos(T.g.rotation.y) * 1.1, vx: rand(-.2, .2), vy: 1.4, vz: rand(-.2, .2), life: 1.4, s0: .15, s1: .9, c0: '#5a5a5a', a: .35, drag: .5 }); },
      objectives: [obj1('feitor', 'Adormece o Feitor em cima do trator', { timer: true }), objN('guards', 'guard', 3, 'Adormece os 3 capangas', { opt: true }), objC(4, 'Acerta em 4 abóboras')],
      bot: ['feitor'],
    }));
    /* ── 34. ladrões de galinhas, de noite ── */
    LV.push(V(QUINTA, {
      id: 'quinta-noite', name: 'Ladrões de Galinhas', icon: '🐔', tod: 'night', grad: ['#2a3a5a', '#0e1420'], tags: 'noite · silenciosa', stealth: true,
      brief: 'De noite, seis capangas de lanterna vieram roubar as galinhas da quinta. Adormece-os sem que nenhum dê pelo colega a dormir (visão noturna com N). Depois, o chefe deles — o Raposa — sai do estábulo com o saco.',
      wind: [.5, 2], windDir: .4, darts: 16, fog: [300, 2600],
      cast(P, B, G) {
        const R = B.R; P = P.filter((p, i) => p.name === 'Avó'); const v = (x, z, yaw) => P.push(guard(R, { type: 'stand', x, z, yaw, act: 'light', turn: 1 }, { name: 'Ladrão', look: lampG(R, { hat: 'beanie', hatC: '#1a1a22' }), range: 24 }));
        v(-14, -240, .4); v(6, -204, 2.6); v(36, -238, -1); v(-54, -208, 1.2); P.push(guard(R, { type: 'patrol', speed: .9, path: [[-34, -224, 5, 'light'], [-18, -216, 5, 'light']] }, { name: 'Ladrão', look: lampG(R, { hat: 'beanie', hatC: '#1a1a22' }), range: 24 }), guard(R, { type: 'patrol', speed: .9, path: [[62, -212, 5, 'light'], [48, -204, 5, 'light']] }, { name: 'Ladrão', look: lampG(R, { hat: 'beanie', hatC: '#1a1a22' }), range: 24 }));
        P.push({ role: 'boss', tag: 'raposa', name: 'O Raposa', hidden: true, vip: true, aware: true, range: 26, look: outfit(R, 'guard', { shirt: '#c8642a', pants: '#2a2420', over: 'lapel', overC: '#fff4e0', hat: 'beret', hatC: '#c8642a', hairC: '#b8582a', face: 'beard', glasses: null, prop: 'case', propC: '#c8b080' }), beh: { type: 'path', speed: 1.15, path: [[-62, -224], [-44, -220], [-12, -208], [0, -186], [0, -132]], end: (G, P) => { P.hidden = true; fail(G, 'O Raposa fugiu com as galinhas!'); } } }); return P;
      },
      post(G) { nightLights(G, [[-37, 20, -244], [24, 20, -243], [-58, 18, -224], [4, 20, -210], [62, 18, -224]], '#ffcf90', 70, 40); },
      objectives: [objN('guards', 'guard', 6, 'Adormece os 6 ladrões sem alarme'), obj1('raposa', 'Adormece o Raposa antes de chegar ao portão', { after: 'guards', onShow: G => reveal(G, 'raposa', 'O Raposa saiu do estábulo!') }), objC(4, 'Acerta em 4 abóboras')],
      bot: ['guard', 'raposa'],
    }));
    /* ── 35. dois alvos ── */
    LV.push(V(QUINTA, {
      id: 'quinta-negocio', name: 'Negócio no Pátio', icon: '🤝', tod: 'sunset', grad: ['#ffa860', '#5a3a4a'], tags: 'dois alvos', timer: 240, timeoutMsg: 'O negócio fez-se e cada um foi à sua vida.',
      brief: 'O Feitor e a Baronesa do Queijo vão fechar negócio junto ao poço, com quatro vigias à volta. Se um cair e o outro der por isso, foge logo: adormece os dois de seguida.',
      wind: [2, 4], windDir: -1.4, darts: 16,
      cast(P, B, G) {
        const R = B.R; P.push({ role: 'boss', tag: 'negocio', name: 'Feitor Bigodes', vip: true, aware: true, range: 14, look: FEITOR(R), beh: { type: 'stand', x: 5.6, z: -219, yaw: PI / 2, act: 'talk' } }, { role: 'boss', tag: 'negocio', name: 'Baronesa do Queijo', vip: true, aware: true, range: 14, look: outfit(R, 'tourist', { fem: true, face: null, hair: 'bun', hairC: '#d8c8a0', shirt: '#e8b030', skirt: 'a', skirtC: '#7a2a5a', over: null, shorts: false, long: true, hat: 'beret', hatC: '#7a2a5a', glasses: 'sun', prop: 'case', propC: '#f2d060' }), beh: { type: 'stand', x: 7.6, z: -219, yaw: -PI / 2, act: 'listen' } });
        [[-26, -204, .3], [34, -204, -.4], [-24, -240, 2], [34, -240, -2]].forEach(([x, z, yaw]) => P.push(guard(R, { type: 'stand', x, z, yaw, act: 'bino', turn: 1 }, { range: 30, name: 'Vigia' }))); return P;
      },
      objectives: [objN('negocio', 'negocio', 2, 'Adormece o Feitor e a Baronesa do Queijo', { timer: true }), objN('guards', 'guard', 4, 'Adormece os 4 vigias', { opt: true }), objC(4, 'Acerta em 4 abóboras')],
      bot: ['guard', 'negocio'],
    }));

    /* ════════════════════════════════════════════════════════════════
       CAPÍTULO 9 — Bigodelândia
    ════════════════════════════════════════════════════════════════ */
    const PY = 4, FW = { x: -62, z: -286, R: 24, y: PY + 27 }, CR = { x: 34, z: -206, r: 5.6 }, CP = { x: -30, z: -226, r: 5 };
    const TRACK = [[58, 7, -236], [70, 7, -234], [84, 8, -234], [100, 14, -238], [112, 23, -250], [114, 25, -266], [106, 15, -280], [92, 8, -288], [80, 13, -296], [66, 19, -298], [54, 14, -290], [52, 8, -276], [62, 7, -264], [76, 11, -262], [86, 12, -268], [80, 9, -278], [66, 8, -274], [48, 9, -262], [46, 8, -246]];
    const PARQUE = {
      id: 'parque', world: 'parque', bseed: 411, pseed: 511, chapter: 8, name: 'Bigodelândia', icon: '🎡', tod: 'afternoon', grad: ['#ff9ac0', '#5a4ab0'],
      wind: [1.5, 3], windDir: 1.1, darts: 16, play: [0, -215], hd: 120,
      nest: { x: 0, y: 36, z: 13.3, yaw: 0, yawR: 1.15, pMin: -.6, pMax: .25, look: [0, 6, -220] }, fog: [460, 3800],
      terrain: { seed: 47, hills: 14, base: 5, size: 3800, n: 250, pal: { grass: '#74984a', grass2: '#90a858' }, fields: { x: 0, z: -200, r0: 420 }, flats: [{ x: 0, z: -190, w: 420, d: 300, h: PY, f: 90 }, { x: 0, z: -38, w: 1600, d: 26, h: PY, f: 60 }, { x: 0, z: 20, w: 420, d: 70, h: PY, f: 60 }] },
      build(B, G) {
        const P = [], R = B.R, y = PY, T = G.treeList = [], S = SniperWorlds, WL = B.WALLS;
        /* hotel do ninho, rua, estacionamento */
        B.house({ x: 0, z: 22, yaw: PI, w: 26, d: 18, floors: 10, y, roof: 'flat', wall: '#f2ead8', allBalc: true, noLaundry: true, shop: { c: '#7a4ab0', t: 'HOTEL CARROSSEL' } });
        for (let i = 0; i < 9; i++) for (const s of [-1, 1]) { const x = s * (30 + i * 21); B.house({ x, z: 20 + (i % 3) * 3, yaw: PI, w: 16, d: 12, floors: 2 + (i + (s > 0 ? 1 : 0)) % 4, y, wall: WL[(i * 2 + (s > 0 ? 1 : 0)) % WL.length], shop: i % 2 ? null : { c: ['#c83a3a', '#2a64b8', '#2a8a4a'][i % 3], t: ['CAFÉ', 'PASTELARIA', 'TASCA', 'LIVRARIA', 'TALHO'][i % 5] } }); }
        B.road([[-800, -38], [800, -38]], 8, { walk: 3 }); B.crossing(0, -38, 0, y, 8); B.ground('paving', 0, 5, 400, 14, 0, y, '#dcd4c4', 2.4);
        for (const s of [-1, 1]) { B.ground('asphalt', s * 72, -76, 112, 50, 0, y, '#ffffff', 6); for (let r = 0; r < 4; r++) { const z = -58 - r * 12; S.bays(B, s * 72 - 48, z, 34, 2.9, 5, y); S.carRow(B, R, s * 72 - 48, z, 34, 2.9, 0, y, .3 + r * .12); } B.sign2(s * 13.6, -50, 0, 'park', y); }
        B.ground('paving', 0, -80, 20, 76, 0, y, '#e8dcc6', 2.4); for (const x of [-8.6, 8.6]) for (let i = 0; i < 6; i++) { T.push({ x, z: -52 - i * 11, y, k: 'leaf', s: .4 }); if (i % 2) B.bench(x * .86, -57 - i * 11, x < 0 ? PI / 2 : -PI / 2, y); }
        /* entrada com arco e bilheteiras; gradeamento à volta */
        /* relvado com avenidas, praças redondas à volta das diversões e sebes */
        const pav = (x, z, w, d) => B.ground('paving', x, z, w, d, 0, y, '#e8dcc6', 2.4), disc = (x, z, r) => { const F = B.frame(x, z, 0, y), g = new THREE.CircleGeometry(r, 48), u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * r / 1.2, u.getY(i) * r / 1.2); g.rotateX(-PI / 2); B.add(B.decal('paving', 1), g, SniperKit.MX(x, y + .05, z, 0), '#efe2cc'); B.pave([[x - r * .7, z], [x + r * .7, z]], r * .8); };
        pav(0, -190, 22, 144); pav(0, -160, 236, 13); pav(0, -214, 236, 11); pav(-62, -272, 24, 30); pav(-104, -188, 11, 60); pav(70, -226, 40, 14); pav(97, -192, 14, 50); pav(0, -254, 34, 22); pav(77, -181, 34, 24); pav(-34, -262, 34, 9);
        disc(CR.x, CR.z, 13); disc(CP.x, CP.z, 12.5); disc(0, -188, 15); disc(-66, -188, 10); disc(-100, -262, 12);
        const LAWN = [[-52, -140, 60, 24], [52, -140, 60, 24], [-60, -187, 70, 36], [30, -240, 26, 30], [-104, -236, 34, 26], [12, -290, 70, 26]];
        for (const s of [-1, 1]) { for (let i = 0; i < 4; i++) B.hedge(s * (24 + i * 24), -152, 17, .9, .85, 0, y); for (let i = 0; i < 3; i++) B.hedge(s * 12.6, -128 - i * 10, .9, 7, .85, 0, y); }
        for (const [x, z] of [[-70, -141], [70, -141], [-58, -176], [28, -240]]) { const F = B.frame(x, z, 0, y); for (let r = 0; r < 3; r++) for (let i = 0; i < 10 + r * 7; i++) { const a = i / (10 + r * 7) * TAU; B.geo(F, 'leafy', new THREE.IcosahedronGeometry(.16, 1), Math.sin(a) * (1 + r * .85), .2, Math.cos(a) * (1 + r * .85), i % 2 ? ['#ff5a8a', '#ffd24a', '#b06aff'][r] : '#5a8a3a'); } B.geo(F, 'soil', new THREE.CircleGeometry(3.2, 28), 0, .05, 0, '#b89070', 0, -PI / 2); }
        /* escorrega em caracol, castelo insuflável e carrinhos de choque */
        { const F = B.frame(-66, -188, 0, y); for (let i = 0; i < 9; i++) B.geo(F, 'boards', new THREE.CylinderGeometry(2.3 - i * .1, 2.4 - i * .1, 1.35, 24), 0, .68 + i * 1.35, 0, i % 2 ? '#fff4e0' : '#e8364a'); B.geo(F, 'paint', new THREE.ConeGeometry(2.3, 3, 24), 0, 14.4, 0, '#6a3ab0'); const pts = []; for (let i = 0; i <= 70; i++) { const a = i / 70 * TAU * 3; pts.push(new THREE.Vector3(Math.sin(a) * 3.1, .5 + (1 - i / 70) * 10.6, Math.cos(a) * 3.1)); } const c = new THREE.CatmullRomCurve3(pts); B.geo(F, 'paint', new THREE.TubeGeometry(c, 210, .62, 12), 0, 0, 0, '#f2b820', 0, 0, 0, 1, 1, 1); B.collider(F, 4.6, 14, 4.6, 0, 0, 0, 'solid'); }
        { const F = B.frame(-100, -262, .5, y); B.box(F, 'paint', 9, .8, 9, 0, 0, 0, '#2a8ae8'); for (const a of [-4, 4]) for (const b of [-4, 4]) { B.geo(F, 'paint', new THREE.CapsuleGeometry(.85, 3.4, 8, 20), a, 2.3, b, '#f2c230'); B.geo(F, 'paint', new THREE.ConeGeometry(1.1, 1.7, 20), a, 5.4, b, '#e8364a'); } for (const s of [-1, 1]) { B.geo(F, 'paint', new THREE.CapsuleGeometry(.6, 6.4, 8, 18), s * 4, 1.6, 0, '#e8364a', 0, PI / 2); } B.geo(F, 'paint', new THREE.CapsuleGeometry(.6, 6.4, 8, 18), 0, 1.6, -4, '#e8364a', 0, 0, PI / 2); B.geo(F, 'paint', new THREE.CapsuleGeometry(.6, 6.4, 8, 18), 0, 2.8, -4, '#fff4e0', 0, 0, PI / 2); B.collider(F, 9, 2, 9, 0, 0, 0, 'low'); }
        { B.canopy(-96, -204, 18, 13, y, 4.4, '#6a3ab0'); const F = B.frame(-96, -204, 0, y); B.box(F, 'metal', 17, .25, 12, 0, 0, 0, '#5a6068'); for (const s of [-1, 1]) { B.box(F, 'paint', 17.4, .5, .4, 0, .1, s * 6, '#e8364a'); B.box(F, 'paint', .4, .5, 12.4, s * 8.6, .1, 0, '#e8364a'); } for (let i = 0; i < 9; i++) { const Q = B.frame(-102.6 + (i % 3) * 6 + R() * 2, -208 + Math.floor(i / 3) * 3.8, R() * 6, y + .25); const c = ['#2a8ae8', '#f2b820', '#3ab06a', '#ff6ab0'][i % 4]; B.geo(Q, 'plain', new THREE.CapsuleGeometry(.62, .7, 8, 20), 0, .3, 0, '#1d2025', 0, PI / 2, 0, 1, 1, .4); B.geo(Q, 'paint', new THREE.CapsuleGeometry(.5, .6, 8, 20), 0, .55, .1, c, 0, PI / 2, 0, 1, 1, .7); B.box(Q, 'plain', .7, .5, .14, 0, .6, -.45, '#2a2d33'); B.geo(Q, 'metal', new THREE.CylinderGeometry(.02, .02, 3.4, 6), 0, 2.3, -.6, '#c8ccd0'); } B.sign(-96, y + 4.9, -197.3, 0, 'CARRINHOS DE CHOQUE', '#6a3ab0', '#ffe26a', 11, .9); }
        for (const s of [-1, 1]) { const F = B.frame(s * 9, -118, 0, y); B.box(F, 'plaster', 3, 8.4, 3, 0, 0, 0, '#f4c2d0', { uv: 3, col: 'wall2' }); B.geo(F, 'paint', new THREE.ConeGeometry(2.6, 4, 20), 0, 10.4, 0, '#6a3ab0'); B.geo(F, 'paint', new THREE.SphereGeometry(.4, 16, 12), 0, 12.5, 0, '#f2c230'); B.kiosk(s * 16, -117, 0, y, 'BILHETES', s > 0 ? '#c83a6a' : '#6a3ab0'); }
        B.box(B.frame(0, -118, 0, y), 'paint', 15.4, 2, .6, 0, 6, 0, '#6a3ab0'); B.sign(0, y + 7, -117.6, 0, 'BIGODELÂNDIA', '#6a3ab0', '#ffe26a', 13, 1.7);
        B.rail([[-127, -311], [-127, -118], [-18, -118]], 'iron', '#5a4a8a'); B.rail([[18, -118], [127, -118], [127, -311]], 'iron', '#5a4a8a'); B.rail([[-127, -311], [127, -311]], 'iron', '#5a4a8a');
        /* ilhas de relva com árvores e flores */
        for (const [x, z, w, d] of LAWN) { const n = Math.round(w * d / 190); for (let i = 0; i < n; i++) T.push({ x: x + (R() - .5) * (w - 6), z: z + (R() - .5) * (d - 6), y, k: 'leaf', s: .4 + R() * .15 }); }
        B.fountain({ x: 0, z: -188, y }); B.stage({ x: 0, z: -258, yaw: 0, y, t: 'BIGODELÂNDIA' });
        /* bancas, quiosques e esplanada */
        [[-112, -164], [-112, -172], [-112, -180], [-112, -188]].forEach(([x, z]) => B.stall({ x, z, yaw: PI / 2, y })); B.kiosk(-46, -166, 0, y, 'ALGODÃO DOCE', '#e86aa0'); B.kiosk(-34, -166, 0, y, 'PIPOCAS', '#c83a3a'); B.kiosk(46, -166, 0, y, 'GELADOS', '#2a8ae8'); B.kiosk(58, -166, 0, y, 'FARTURAS', '#e8a020');
        const TB = []; for (let i = 0; i < 6; i++) { const x = 70 + (i % 3) * 7, z = -178 - (i > 2 ? 7 : 0); B.cafeTable(x, z, y); B.umbrella(x, z, y, ['#e85a8a', '#6a3ab0', '#f2c230'][i % 3]); TB.push([x, z]); }
        /* casa assombrada */
        B.house({ x: 104, z: -194, yaw: -PI / 2, w: 18, d: 13, floors: 2, y, wall: '#5a4a78', roofC: '#3a3048', noLaundry: true, balc: false, shop: { c: '#2a1a3a', t: 'CASA ASSOMBRADA' } });
        for (let i = 0; i < 12; i++) B.lamp(-110 + i * 20, -152, PI, y); for (let i = 0; i < 8; i++) { B.lamp(i % 2 ? 22 : -22, -170 - i * 16, i % 2 ? -PI / 2 : PI / 2, y); B.bin(-70 + i * 20, -158, y, '#c83a6a'); B.planter(-60 + i * 17, -154.6, y, 3); }
        for (let i = 0; i < 6; i++) B.bunting([[-60 + i * 20, y + 6.4, -152], [-50 + i * 20, y + 5.4, -170], [-40 + i * 20, y + 6.4, -188]]);
        for (const [x, c] of [[-30, ['#e83a5a', '#f2c230']], [30, ['#6a3ab0', '#5ad0f0']], [-100, ['#3ac07a', '#f4f4f4']], [100, ['#ff8a3a', '#f4f4f4']]]) B.flag(x, -122, y, 9, c);

        /* ── roda gigante ── */
        const COLS = ['#e8364a', '#f2b820', '#2a8ae8', '#3ab06a', '#a04ac8', '#ff7a2a'];
        for (const zz2 of [-2.7, 2.7]) { const F = B.frame(FW.x, FW.z + zz2, 0, y); for (const s of [-1, 1]) B.geo(F, 'paint', new THREE.CylinderGeometry(.32, .45, 28.6, 14), s * 5.4, 13.4, 0, '#f6f3ee', 0, 0, s * .39); B.box(F, 'paint', 8, .35, .35, 0, 9, 0, '#f6f3ee'); } B.box(B.frame(FW.x, FW.z, 0, y), 'boards', 16, .9, 7.4, 0, 0, 0, '#c89a6a', { uv: 1.4, col: 'low' }); for (let k = 0; k < 4; k++) B.box(B.frame(FW.x, FW.z + 4.2 + k * .34, 0, y), 'boards', 5, .8 - k * .2, .36, 0, 0, 0, '#b08858'); B.collider(B.frame(FW.x, FW.z, 0, y), 1.6, 28, 3, 0, 0, 0, 'pole');
        const N = 16; G.fw = { a: 0, w: .075, wheel: mob(B, (q, F) => { for (const s of [-1.5, 1.5]) { q.geo(F, 'paint', new THREE.TorusGeometry(FW.R, .16, 8, 72), 0, 0, s, '#f6f3ee'); q.geo(F, 'paint', new THREE.TorusGeometry(FW.R * .82, .09, 6, 60), 0, 0, s, '#e86aa0'); for (let i = 0; i < N; i++) { const a = i / N * TAU; q.geo(F, 'metal', new THREE.CylinderGeometry(.06, .08, FW.R, 6), Math.cos(a) * FW.R / 2, Math.sin(a) * FW.R / 2, s, '#dfe4ea', 0, 0, a - PI / 2); const b = a + PI / N; q.geo(F, 'glow', new THREE.SphereGeometry(.17, 8, 6), Math.cos(b) * FW.R, Math.sin(b) * FW.R, s * 1.12, COLS[i % 6]); q.geo(F, 'glow', new THREE.SphereGeometry(.17, 8, 6), Math.cos(a) * FW.R * .82, Math.sin(a) * FW.R * .82, s * 1.08, '#fff2c0'); } } for (let i = 0; i < N; i++) { const a = i / N * TAU; q.geo(F, 'metal', new THREE.CylinderGeometry(.07, .07, 3.2, 8), Math.cos(a) * FW.R, Math.sin(a) * FW.R, 0, '#cfd4da', 0, PI / 2); } q.geo(F, 'paint', new THREE.CylinderGeometry(1.1, 1.1, 6.2, 24), 0, 0, 0, '#e8364a', 0, PI / 2); for (const s of [-1, 1]) q.geo(F, 'paint', new THREE.CylinderGeometry(1.7, 1.7, .2, 24), 0, 0, s * 1.75, '#f2b820', 0, PI / 2); }), cab: [] };
        G.fw.wheel.position.set(FW.x, FW.y, FW.z);
        const cabs = COLS.map(c => mob(B, (q, F) => { q.geo(F, 'paint', new THREE.CylinderGeometry(1.15, 1, .85, 20, 1, true), 0, -2, 0, c); q.geo(F, 'paint', new THREE.CylinderGeometry(1.19, 1.19, .09, 20), 0, -1.56, 0, '#fff8ee', 0, 0, 0, 1, .4, 1); q.geo(F, 'boards', new THREE.CylinderGeometry(1, 1, .08, 20), 0, -2.42, 0, '#b08a60'); q.geo(F, 'paint', new THREE.ConeGeometry(1.42, .62, 20), 0, -.02, 0, c); q.geo(F, 'paint', new THREE.CylinderGeometry(1.42, 1.42, .08, 20), 0, -.34, 0, '#fff8ee'); for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + .78; q.geo(F, 'metal', new THREE.CylinderGeometry(.03, .03, 1.3, 6), Math.cos(a) * 1.08, -.95, Math.sin(a) * 1.08, '#eef0f2'); } }));
        for (let i = 0; i < N; i++) G.fw.cab.push(i < 6 ? cabs[i] : twin(B, cabs[i % 6]));
        /* ── carrossel ── */
        { const F = B.frame(CR.x, CR.z, 0, y); B.geo(F, 'boards', new THREE.CylinderGeometry(7.6, 7.8, .35, 40), 0, .17, 0, '#c89a6a'); B.collider(F, 2.4, 6, 2.4, 0, 0, 0, 'pole'); G.cr = { a: 0, w: .32, horses: [], top: mob(B, (q, Fq) => { q.geo(Fq, 'boards', new THREE.CylinderGeometry(7, 7, .14, 40), 0, .42, 0, '#e8c890'); q.geo(Fq, 'paint', new THREE.CylinderGeometry(1.1, 1.3, 4.8, 24), 0, 2.8, 0, '#fff4e0'); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; const g = new THREE.CylinderGeometry(.5, 7.4, 2.1, 6, 1, true, a, TAU / 12); q.geo(Fq, 'cloth', g, 0, 6.1, 0, i % 2 ? '#fff6ea' : '#e8364a'); q.geo(Fq, 'paint', new THREE.BoxGeometry(3.8, .75, .08), Math.sin(a + TAU / 24) * 7.12, 4.75, Math.cos(a + TAU / 24) * 7.12, i % 2 ? '#f2b820' : '#6a3ab0', a + TAU / 24); q.geo(Fq, 'glow', new THREE.SphereGeometry(.12, 8, 6), Math.sin(a) * 7.3, 4.75, Math.cos(a) * 7.3, '#fff0b0'); q.geo(Fq, 'glassS', new THREE.BoxGeometry(.5, 1.6, .05), Math.sin(a) * 1.25, 3, Math.cos(a) * 1.25, '#9ac0d8', a); } q.geo(Fq, 'paint', new THREE.SphereGeometry(.45, 16, 12), 0, 7.4, 0, '#f2b820'); }) }; G.cr.top.position.set(CR.x, y, CR.z); }
        const horse = c => mob(B, (q, F) => { const g = (m, ge, x, yy, z, col, rx, sx, sy, sz) => q.geo(F, m, ge, x, yy, z, col, 0, rx || 0, 0, sx || 1, sy || 1, sz || 1), m = c === '#fbf8f2' ? '#d8a83a' : '#fbf8f2'; g('paint', new THREE.CapsuleGeometry(.24, .62, 8, 18), 0, .95, 0, c, PI / 2, 1, 1, 1.12); g('paint', new THREE.CapsuleGeometry(.13, .46, 6, 14), 0, 1.36, .5, c, .55, 1, 1, 1.25); g('paint', new THREE.CapsuleGeometry(.1, .24, 6, 14), 0, 1.62, .78, c, 1.95); for (const s of [-.06, .06]) g('paint', new THREE.ConeGeometry(.035, .12, 8), s, 1.79, .66, c); for (const [x, z, r] of [[-.13, .36, -.75], [.13, .4, -.35], [-.13, -.38, .75], [.13, -.42, .4]]) { g('paint', new THREE.CapsuleGeometry(.055, .5, 4, 10), x, .56, z - Math.sin(r) * .18, c, r); g('plain', new THREE.CylinderGeometry(.06, .07, .09, 10), x, .3, z - Math.sin(r) * .36, '#2a2220', r); } for (let i = 0; i < 6; i++) g('paint', new THREE.SphereGeometry(.075, 8, 6), 0, 1.72 - i * .11, .52 - i * .075, m); for (let i = 0; i < 5; i++) g('paint', new THREE.SphereGeometry(.07 - i * .007, 8, 6), 0, 1.05 - i * .1, -.62 - i * .05, m); g('paint', new THREE.CapsuleGeometry(.2, .16, 6, 14), 0, 1.13, -.02, '#c8283a', PI / 2, 1.16, 1, .55); g('metal', new THREE.CylinderGeometry(.025, .025, 4.4, 10), 0, 2.3, .06, '#e8c050'); });
        const hs = ['#fbf8f2', '#a86a3a', '#4a3a34'].map(horse); for (let i = 0; i < 10; i++) G.cr.horses.push(i < 3 ? hs[i] : twin(B, hs[i % 3]));
        /* ── chávenas ── */
        { const F = B.frame(CP.x, CP.z, 0, y); B.geo(F, 'paint', new THREE.CylinderGeometry(8, 8.1, .3, 44), 0, .15, 0, '#8ad0e8'); G.cp = { a: 0, cups: [] }; const cups = ['#ff8ab0', '#ffd24a', '#8ae0b0'].map(c => mob(B, (q, Fq) => { q.geo(Fq, 'paint', new THREE.LatheGeometry([[.5, 0], [.95, .12], [1.25, .5], [1.38, 1.05], [1.42, 1.08], [1.34, 1.08], [1.18, .5], [.9, .22], [0, .2]].map(p => new THREE.Vector2(p[0], p[1])), 32), 0, 0, 0, c); q.geo(Fq, 'paint', new THREE.TorusGeometry(.3, .07, 8, 20), 1.55, .62, 0, c); q.geo(Fq, 'paint', new THREE.CylinderGeometry(1.7, 1.75, .06, 32), 0, .02, 0, '#fffaf0'); q.geo(Fq, 'metal', new THREE.CylinderGeometry(.3, .3, .05, 18), 0, 1, 0, '#e8c050'); q.geo(Fq, 'metal', new THREE.CylinderGeometry(.05, .05, .8, 8), 0, .6, 0, '#e8c050'); })); for (let i = 0; i < 6; i++) G.cp.cups.push(i < 3 ? cups[i] : twin(B, cups[i % 3])); }
        /* ── montanha-russa ── */
        const cu = new THREE.CatmullRomCurve3(TRACK.map(p => new THREE.Vector3(p[0], p[1], p[2])), true, 'catmullrom', .5), n = 200, Lp = [], Rp = [], up = new THREE.Vector3(0, 1, 0);
        for (let i = 0; i < n; i++) { const p = cu.getPointAt(i / n), t = cu.getTangentAt(i / n), sd = new THREE.Vector3().crossVectors(t, up).normalize(); Lp.push(p.clone().addScaledVector(sd, .55)); Rp.push(p.clone().addScaledVector(sd, -.55)); const F = B.frame(p.x, p.z, Math.atan2(t.x, t.z), p.y); B.box(F, 'metal', 1.2, .08, .1, 0, -.1, 0, '#f2b820'); if (i % 10 === 0) { const h = p.y - y; B.geo(F, 'paint', new THREE.CylinderGeometry(.13, .18, h, 10), 0, -h / 2 - .25, 0, '#f6f3ee'); B.box(F, 'concrete', .7, .3, .7, 0, -h, 0, '#b8b2a6'); if (h > 7) for (const s of [-1, 1]) B.geo(F, 'paint', new THREE.CylinderGeometry(.08, .1, h * 1.02, 8), s * h * .1, -h / 2 - .25, 0, '#f6f3ee', 0, 0, s * .2); } }
        for (const L of [Lp, Rp]) B.geo(B.frame(0, 0, 0, 0), 'paint', new THREE.TubeGeometry(new THREE.CatmullRomCurve3(L, true), 400, .07, 7, true), 0, 0, 0, '#e8364a'); B.geo(B.frame(0, 0, 0, 0), 'paint', new THREE.TubeGeometry(cu, 300, .13, 8, true), 0, -.32, 0, '#c82a3e');
        { const F = B.frame(70, -234, 0, y); B.box(F, 'boards', 20, 2.3, 2.6, 0, 0, 2.6, '#c89a6a', { uv: 1.4, col: 'low' }); for (const x of [-9, 0, 9]) B.geo(F, 'metal', new THREE.CylinderGeometry(.09, .09, 5.6, 8), x, 2.8, -2.2, '#6a3ab0'); B.box(F, 'paint', 21, .2, 3, 0, 5.6, -2, '#6a3ab0'); B.sign(70, y + 1.25, -230, 0, 'EXPRESSO BIGODE', '#e8364a', '#fff3d0', 12, 1.2); B.collider(F, 20, .3, 3, 0, 5.6, -2, 'roof'); }
        const cart = c => mob(B, (q, F) => { q.box(F, 'paint', 1.2, .5, 2.1, 0, .1, 0, c); q.geo(F, 'paint', new THREE.CapsuleGeometry(.3, .56, 6, 16), 0, .36, 1, c, 0, 0, PI / 2, .9, 1, 1); q.box(F, 'plain', 1, .5, .12, 0, .55, -.62, '#22242a'); q.box(F, 'plain', 1, .1, .8, 0, .56, -.2, '#22242a'); q.geo(F, 'metal', new THREE.TorusGeometry(.42, .035, 6, 18, PI), 0, .7, .35, '#e8c050', 0, 0, 0); for (const s of [-1, 1]) for (const z of [-.7, .7]) q.geo(F, 'metal', new THREE.CylinderGeometry(.13, .13, .1, 12), s * .55, .1, z, '#2a2d31', 0, 0, PI / 2); });
        const c0 = cart('#6a3ab0'), c1 = cart('#e8364a'); G.co = { cu, L: cu.getLength(), s: 14, v: 0, wait: 6, carts: [c0, c1, twin(B, c1), twin(B, c1)] };
        /* ── gente ── */
        const vis = (o) => outfit(R, B.pick(['tourist', 'tourist', 'villager', 'kid']), o), sz = L => L.build === .85 ? .64 : undefined, add = (beh, o) => { const L = vis(); P.push(civ(L, beh, Object.assign({ s: sz(L) }, o))); };
        for (let i = 0; i < N; i++) if (i % 4 !== 1) add({ type: 'ride', obj: G.fw.cab[i], seat: [0, -1.72, .2], rot: 0, act: ['wave', 'listen', 'phone', 'talk'][i % 4] }, { cab: i });
        for (let i = 0; i < 10; i++) if (i % 3) add({ type: 'ride', obj: G.cr.horses[i], seat: [0, 1.36, -.02], rot: 0, act: 'drive' }, { hs: i });
        for (let i = 0; i < 6; i++) if (i % 3 !== 2) for (const s of [-.62, .62]) add({ type: 'ride', obj: G.cp.cups[i], seat: [s, .72, 0], rot: s > 0 ? -PI / 2 : PI / 2, act: 'cheer' });
        for (let i = 1; i < 8; i++) add({ type: 'ride', obj: G.co.carts[i >> 1], seat: [i % 2 ? .28 : -.28, .72, -.2], rot: 0, act: 'cheer' }, { ct: i });
        for (let i = 0; i < 26; i++) add({ type: 'wander', area: i % 2 ? [-80, -218, 14, -156] : [14, -200, 90, -156], acts: ['talk', 'look', 'ice', 'phone', 'point', 'clap', 'cheer'] });
        for (let i = 0; i < 12; i++) add({ type: 'path', path: i % 2 ? [[-4 + i * .7, -56], [-4 + i * .7, -150]] : [[-4 + i * .7, -150], [-4 + i * .7, -56]], loop: 'ping', speed: rand(1, 1.4) });
        for (let i = 0; i < 8; i++) { const [x, z] = TB[i % 6]; add({ type: 'sit', x: x + (i < 6 ? -.78 : .78), z, y, yaw: i < 6 ? PI / 2 : -PI / 2, act: ['cup', 'ice', 'talk'][i % 3] }, { s: undefined }); }
        [[-46, -164.4], [-34, -164.4], [46, -164.4], [58, -164.4], [-16, -115.4], [16, -115.4]].forEach(([x, z]) => P.push(civ(outfit(R, 'vendor'), { type: 'stand', x, z: z + .2, yaw: 0, act: 'vendor' }, { name: 'Vendedor', tag: 'vendor' }))); P.push(civ(outfit(R, 'vendor', { prop: 'balloon', propC: '#ff3a5a' }), { type: 'stand', x: -8, z: -164, yaw: 0, act: 'look' }, { name: 'Vendedor de balões' }));
        ['sing', 'guitar', 'drum'].forEach((a, i) => P.push(civ(outfit(R, 'villager', { prop: a === 'guitar' ? 'guitar' : null }), { type: 'stand', x: -2.6 + i * 2.6, z: -258, y: y + 1.2, yaw: 0, act: a }, { name: 'Músico' })));
        G.carsDef = [{ path: [[-700, -38], [700, -38]], loop: 'ping', n: 7, speed: 10, lane: 2 }]; G.herd = [{ k: 'pigeon', x: 0, z: -176, r: 12, n: 14, y }, { k: 'dog2', x: 30, z: -158, r: 9, n: 1, y }];
        G.birds = { n: 12, kind: 'pigeon', centers: [[0, y, -200], [0, y, -80]] };
        G.collect = { kind: 'bear', name: 'ursinhos', list: [[-46, y + 2.85, -166], [58, y + 2.85, -166], [-8.9, y + 2.75 + 1.2, -190], [16, y + 2.85, -117]] };
        S.woods(T, R, 1300, -1500, 1500, -1600, 800, (x, z) => !(Math.abs(x) < 230 && z < 60 && z > -330) && Math.abs(z + 38) > 18, ['leaf', 'leaf', 'pine'], .75, 1.3); for (let i = 0; i < 40; i++) T.push({ x: -125 + i * 6.4, z: -317 - (i % 2) * 4, y, k: 'leaf', s: .55 + R() * .2 });
        G.grass = [{ x: 0, z: -214, w: 250, d: 190, n: 26000 }, { x: 0, z: -330, w: 300, d: 36, n: 9000 }, { x: -160, z: -210, w: 60, d: 200, n: 9000 }, { x: 160, z: -210, w: 60, d: 200, n: 9000 }];
        G.escapePath = P => [[P.x, P.z], [0, -160], [0, -119]]; G.escapeEnd = (G, P) => { P.hidden = true; fail(G, `${P.name} saiu do parque no meio da multidão!`); };
        rides(G, 0); return P;
      },
      script(G, dt) { rides(G, dt); },
    };
    /* anda tudo: roda (cabines sempre direitas), cavalos a subir e descer, chávenas, carrinhos por energia */
    const _p = {}; function rides(G, dt) {
      const F = G.fw, C = G.cr, U = G.cp, O = G.co, t = G.gt || 0; if (!F) return;
      F.a += F.w * dt; F.wheel.rotation.z = F.a; F.cab.forEach((g, i) => { const a = F.a + i / F.cab.length * TAU; g.position.set(FW.x + Math.cos(a) * FW.R, FW.y + Math.sin(a) * FW.R, FW.z); g.rotation.z = Math.sin(t * .9 + i) * .025; });
      C.a += C.w * dt; C.top.rotation.y = C.a; C.horses.forEach((g, i) => { const a = C.a + i / C.horses.length * TAU; g.position.set(CR.x + Math.sin(a) * CR.r, PY + .42 + .28 * (1 + Math.sin(C.a * 7 + i * 2.1)), CR.z + Math.cos(a) * CR.r); g.rotation.y = a + PI / 2; });
      U.a += dt * .45; U.cups.forEach((g, i) => { const a = U.a + i / 6 * TAU; g.position.set(CP.x + Math.sin(a) * CP.r, PY + .3, CP.z + Math.cos(a) * CP.r); g.rotation.y = -t * (.7 + (i % 3) * .25) + i; });
      if (O.wait > 0) { O.wait -= dt; O.v = 0; } else { const h = O.cu.getPointAt((O.s % O.L) / O.L).y; O.v = lerp(O.v, clamp(Math.sqrt(Math.max(0, 2 * 5 * (28 - h))), 4.2, 13), Math.min(1, dt * 1.4)); const s0 = O.s; O.s += O.v * dt; if (Math.floor((s0 - 14) / O.L) !== Math.floor((O.s - 14) / O.L)) { O.wait = 9; O.lap = (O.lap || 0) + 1; } }
      O.carts.forEach((g, i) => { const u = (((O.s - i * 2.5) % O.L) + O.L) % O.L / O.L, p = O.cu.getPointAt(u, _p.a || (_p.a = new THREE.Vector3())), q = O.cu.getTangentAt(u, _p.b || (_p.b = new THREE.Vector3())); g.rotation.order = 'YXZ'; g.position.copy(p); g.rotation.set(-Math.asin(clamp(q.y, -1, 1)), Math.atan2(q.x, q.z), 0); });
    }
    /* ── 36 ── */
    const MAGNATA = (R, o) => outfit(R, 'guard', Object.assign({ shirt: '#d83a6a', pants: '#3a1a3a', over: 'lapel', overC: '#ffffff', hat: 'top', hatC: '#6a3ab0', face: 'mustache', hairC: '#2a1a1a', glasses: null, build: 1.1, belly: 1.3 }, o));
    LV.push(V(PARQUE, {
      id: 'parque', name: 'Bigodelândia', tags: 'mundo novo · roda gigante',
      brief: 'O Magnata Bigodes, dono do parque, dirige a Liga de uma cabine da roda gigante, onde ninguém o ouve. Adormece-o lá em cima — a cabine anda devagar, mas anda. Quatro capangas vigiam cá em baixo.',
      cast(P, B, G) {
        const R = B.R; P.push({ role: 'boss', tag: 'magnata', name: 'Magnata Bigodes', vip: true, marked: true, look: MAGNATA(R), beh: { type: 'ride', obj: G.fw.cab[5], seat: [0, -1.72, .2], rot: 0, act: 'phone' } });
        [[[-62, -262], [-40, -262]], [[-20, -204], [18, -204]], [[-10, -158], [40, -158]], [[-90, -162], [-62, -162]]].forEach(p => P.push(guard(R, pat(R, p)))); return P;
      },
      objectives: [obj1('magnata', 'Adormece o Magnata na roda gigante'), objN('guards', 'guard', 4, 'Adormece os 4 capangas', { opt: true }), objC(4, 'Acerta em 4 ursinhos')], bot: ['magnata'],
    }));
    /* ── 37 ── */
    LV.push(V(PARQUE, {
      id: 'parque-carrossel', name: 'Cavalinhos de Pau', icon: '🎠', tod: 'noon', grad: ['#ffd06a', '#c83a6a'], tags: 'alvos em movimento', timer: 210, timeoutMsg: 'A volta acabou e os espiões misturaram-se na multidão.',
      brief: 'Três espiões de braçadeira vermelha trocam mensagens montados nos cavalos do carrossel, no meio de crianças. Sobem, descem e dão a volta: espera que passem à tua frente e dispara com calma.',
      wind: [1, 2.5], windDir: -.8, darts: 14,
      cast(P, B, G) { const R = B.R; [0, 3, 6].forEach(i => P.push({ role: 'guard', tag: 'espiao', name: 'Espião da Liga', aware: false, look: outfit(R, 'guard', { shirt: '#3a4a66', over: 'uniform', overC: '#3a4a66', band: 'red', bandC: '#e0342c', hat: 'fedora', hatC: '#2a2a32', face: 'mustache', glasses: 'sun' }), beh: { type: 'ride', obj: G.cr.horses[i], seat: [0, 1.36, -.02], rot: 0, act: 'drive' } })); return P; },
      objectives: [objN('espiao', 'espiao', 3, 'Adormece os 3 espiões do carrossel', { timer: true }), objC(4, 'Acerta em 4 ursinhos')], bot: ['espiao'],
    }));
    /* ── 38 ── */
    LV.push(V(PARQUE, {
      id: 'parque-russa', name: 'Expresso Bigode', icon: '🎢', tod: 'morning', grad: ['#ff7a6a', '#3a6ac8'], tags: 'alvo muito rápido', timer: 240, timeoutMsg: 'O Conde Veloz enjoou e foi-se embora.',
      brief: 'O Conde Veloz não sai do carrinho da frente da montanha-russa: acha que a 40 à hora ninguém lhe acerta. Entre voltas o comboio para nove segundos na estação — ou adormece-o em andamento e ganha uma estrela.',
      wind: [1, 2.5], windDir: 2, darts: 16,
      cast(P, B, G) {
        const R = B.R; P.push({ role: 'boss', tag: 'veloz', name: 'Conde Veloz', vip: true, marked: true, look: outfit(R, 'guard', { shirt: '#f2b820', pants: '#1a1a22', over: 'stripes', overC: '#1a1a22', hat: 'cap', hatC: '#e8364a', face: 'mustache', glasses: 'sun', build: 1 }), beh: { type: 'ride', obj: G.co.carts[0], seat: [-.28, .72, -.2], rot: 0, act: 'cheer' } });
        [[[50, -222], [90, -222]], [[-20, -200], [20, -200]], [[96, -176], [70, -160]]].forEach(p => P.push(guard(R, pat(R, p)))); return P;
      },
      script(G, dt) { rides(G, dt); const c = who(G, 'veloz'); if (c && c.sleep && !c.rk) { c.rk = 1; if (G.co.v > 3) { G.fastSleep = true; hint(G, '🎢 Em andamento! Que pontaria!', 3, true); } } },
      objectives: [obj1('veloz', 'Adormece o Conde Veloz', { timer: true }), { id: 'fast', text: 'Adormece-o com o carrinho a andar', opt: true, check: G => !!G.fastSleep }, objN('guards', 'guard', 3, 'Adormece os 3 capangas', { opt: true }), objC(4, 'Acerta em 4 ursinhos')], bot: ['veloz'],
    }));
    /* ── 39 ── */
    LV.push(V(PARQUE, {
      id: 'parque-fotografos', name: 'Quem é o Diretor?', icon: '🕵️', tod: 'sunset', grad: ['#ffb07a', '#5a2a6a'], tags: 'sósias', timer: 260, timeoutMsg: 'O Diretor acabou a ronda e fechou-se no escritório.',
      brief: 'Cinco funcionários de cartola roxa passeiam pelo parque. Só um é o Diretor Bigodes: casaco cor-de-rosa, bigode E mala dourada. Os outros têm uma coisa ou duas, nunca as três. Marca-o antes de disparar.',
      wind: [1.5, 3], windDir: .5, darts: 12,
      cast(P, B, G) {
        const R = B.R, areas = [[-70, -200, -20, -160], [-20, -240, 24, -196], [20, -196, 60, -170], [-20, -182, 30, -158], [40, -226, 92, -196]], ty = [[1, 1, 1], [1, 1, 0], [1, 0, 1], [0, 1, 1], [0, 1, 0]], o = [0, 1, 2, 3, 4].sort(() => R() - .5);
        ty.forEach(([pk, mu, ca], i) => P.push(Object.assign({ role: i ? 'civ' : 'boss', tag: i ? 'twin' : 'diretor', name: i ? 'Funcionário' : 'Diretor Bigodes', look: MAGNATA(R, { shirt: pk ? '#e85a8a' : '#3a6ab0', face: mu ? 'mustache' : null, prop: ca ? 'case' : null, propC: '#e8c050', build: 1.05, belly: 1.1 }), beh: { type: 'wander', area: areas[o[i]], acts: ['look', 'talk', 'point', 'hips'], speed: 1 } }, i ? {} : { vip: true, aware: true, range: 26 }))); return P;
      },
      objectives: [objMark('diretor', 'Descobre o Diretor (casaco rosa, bigode e mala dourada)'), obj1('diretor', 'Adormece o Diretor Bigodes', { timer: true }), objC(4, 'Acerta em 4 ursinhos')], bot: ['diretor'],
    }));
    /* ── 40 ── */
    LV.push(V(PARQUE, {
      id: 'parque-noite', name: 'Noite de Luzes', icon: '🎆', tod: 'night', grad: ['#6a3ab0', '#0e0a22'], tags: 'noite · silenciosa', stealth: true,
      brief: 'O parque está todo iluminado e a Liga reúne-se na Casa Assombrada. Adormece os seis seguranças de lanterna sem alarmes; o Magnata e a Vidente saem depois para o fogo de artifício.',
      wind: [1, 2.5], windDir: 1.1, darts: 18, fog: [360, 3000],
      cast(P, B, G) {
        const R = B.R, v = (x, z, yaw) => P.push(guard(R, { type: 'stand', x, z, yaw, act: 'light', turn: 1 }, { name: 'Segurança', look: lampG(R), range: 24 })); v(-72, -160, .5); v(-10, -206, 2.4); v(24, -186, -.6); v(64, -196, 1); v(92, -168, -.5); P.push(guard(R, { type: 'patrol', speed: .9, path: [[-50, -200, 5, 'light'], [-38, -186, 5, 'light']] }, { name: 'Segurança', look: lampG(R), range: 24 }));
        P.push({ role: 'boss', tag: 'par', name: 'Magnata Bigodes', hidden: true, vip: true, aware: true, range: 18, look: MAGNATA(R), beh: { type: 'seq', speed: 1.1, steps: [{ go: [94, -194] }, { go: [66, -190] }, { go: [34, -192] }, { do: 'look', d: 1e9, yaw: 0 }] } }, { role: 'boss', tag: 'par', name: 'Vidente Bigodina', hidden: true, vip: true, aware: true, range: 18, look: outfit(R, 'tourist', { fem: true, face: null, hair: 'long', hairC: '#1a1a1a', shirt: '#6a3ab0', skirt: 'a', skirtC: '#e8b030', shorts: false, over: null, long: true, hat: 'beret', hatC: '#e8b030', glasses: null }), beh: { type: 'seq', speed: 1.1, steps: [{ go: [95.4, -196] }, { go: [64, -192] }, { go: [31, -194] }, { do: 'clap', d: 1e9, yaw: 0 }] } }); return P;
      },
      post(G) { nightLights(G, [[-62, 12, -276], [34, 10, -198], [0, 10, -170], [-40, 9, -160], [60, 9, -170], [70, 14, -230], [0, 10, -124]], '#ffc0a0', 80, 46); },
      script(G, dt) { rides(G, dt); G.fwT = (G.fwT || 0) - dt; if (G.fwT < 0) { G.fwT = rand(.9, 2.4); const x = rand(-90, 90), y = rand(60, 95), z = rand(-420, -360), c = ['#ff5a7a', '#ffd24a', '#6ad0ff', '#8aff9a', '#d08aff'][Math.floor(Math.random() * 5)]; for (let i = 0; i < 90; i++) { const a = Math.random() * TAU, b = Math.acos(rand(-1, 1)), v = rand(13, 17); G.r3.spark.spawn({ x, y, z, vx: Math.sin(b) * Math.cos(a) * v, vy: Math.cos(b) * v, vz: Math.sin(b) * Math.sin(a) * v, life: rand(1, 1.9), s0: .9, s1: .1, c0: c, a: 1, grav: 5, drag: .9 }); } } },
      objectives: [objN('guards', 'guard', 6, 'Adormece os 6 seguranças sem alarme'), { id: 'par', text: 'Adormece o Magnata e a Vidente', after: 'guards', onShow: G => reveal(G, 'par', 'Saíram da Casa Assombrada!'), check: G => zz(G, 'par') >= 2, prog: G => zz(G, 'par') + '/2' }, objC(4, 'Acerta em 4 ursinhos')], bot: ['guard', 'par'],
    }));

    /* ════════════════════════════════════════════════════════════════
       CAPÍTULO 10 — O Castelo
       Castelo no alto da colina com muralha, torres, barbacã, torre de
       menagem, capela e feira medieval no pátio; aldeia no sopé.
    ════════════════════════════════════════════════════════════════ */
    const KY = 40, WH = 5;
    const CASTELO = {
      id: 'castelo', world: 'castelo', bseed: 421, pseed: 521, chapter: 9, name: 'O Castelo', icon: '🏰', tod: 'afternoon', grad: ['#e8c890', '#5a4a3a'],
      wind: [3, 5], windDir: -1.1, darts: 16, play: [0, -255], hd: 110, shadowR: 260,
      nest: { x: 0, y: 101.6, z: -1.6, yaw: 0, yawR: 1.15, pMin: -.65, pMax: .2, look: [0, 40, -262] }, fog: [520, 4200],
      terrain: { seed: 63, hills: 26, base: 20, size: 4000, n: 270, pal: { grass: '#7a9450', grass2: '#a0a662', rock: '#8a8274' }, fields: { x: 0, z: -200, r0: 330 },
        fn: (x, z, h) => h + 66 * Math.exp(-(x * x + (z - 14) * (z - 14)) / 9000) + Math.max(0, Math.hypot(x, z + 200) - 900) * .09, flats: [{ x: 0, z: -262, w: 116, d: 100, h: KY, f: 78 }, { x: 0, z: 4, w: 16, d: 16, h: 84, f: 40 }] },
      build(B, G) {
        const P = [], R = B.R, y = KY, T = G.treeList = [], S = SniperWorlds, hy = B.hAt;
        B.tower(0, 4, 5, 15.2, 84);
        /* estrada de terra da aldeia até à porta */
        B.path([[-420, -60], [-250, -104], [-130, -118], [-40, -128], [44, -140], [74, -164], [44, -184], [8, -194], [0, -208], [0, -224]], 4.6, 'gravel', '#e4d0a8');
        for (let i = 0; i < 12; i++) { const x = -230 + i * 24, z = -84 - (i % 2) * 6 - Math.max(0, i - 5) * 4; if (Math.abs(x) < 42) continue; B.house({ x, z, yaw: PI, w: 11 + (i % 3) * 2, d: 9, floors: 1 + i % 2, y: hy(x, z) - .5, smoke: i % 3 === 0 }); }
        for (let i = 0; i < 7; i++) { const x = -250 + i * 27, z = -134 - (i % 2) * 7; B.house({ x, z, yaw: 0, w: 12, d: 9, floors: 1 + (i + 1) % 2, y: hy(x, z) - .5, smoke: i % 2 === 0 }); }
        /* muralha: a da frente é mais baixa e tem a barbacã ao meio */
        B.ground('cobble', 0, -262, 104, 88, 0, y, '#e6dcc8', 3);
        B.rampart([[-52, -218], [-8, -218]], WH, 2.6, y); B.rampart([[8, -218], [52, -218]], WH, 2.6, y); B.rampart([[52, -218], [52, -306]], 6.5, 2.6, y); B.rampart([[52, -306], [-52, -306]], 8, 2.6, y); B.rampart([[-52, -306], [-52, -218]], 6.5, 2.6, y);
        for (const s of [-1, 1]) { B.tower(s * 52, -218, 4.4, 8, y); B.tower(s * 52, -306, 5, 12.5, y, { roof: '#a8503a' }); B.tower(s * 6.4, -217.4, 2.7, 8.4, y); }
        { const F = B.frame(0, -218, 0, y); B.box(F, 'rubble', 8.4, 3, 3, 0, 4.2, 0, '#ffffff', { uv: 1.7, col: 'wall2' }); for (let i = 0; i < 4; i++) B.box(F, 'rubble', 1.1, 1, .5, -2.9 + i * 1.95, 7.2, 1.2, '#ffffff', { uv: 1.7 }); for (let i = 0; i < 9; i++) B.box(F, 'metal', .09, 1.6, .09, -3 + i * .75, 2.8, .4, '#3a3632'); for (const s of [-1, 1]) B.box(F, 'boards', .2, 4.1, 3, s * 3.5, 0, -2.6, '#7a4a2a', { uv: 1.2 }); for (const s of [-1, 1]) { B.box(F, 'cloth', 1.2, 3.4, .06, s * 6.4, 4, 3.55, '#b8242e'); B.geo(F, 'paint', new THREE.CylinderGeometry(.36, .36, .03, 24), s * 6.4, 6, 3.6, '#f2c230', 0, PI / 2); } }
        /* torre de menagem com bandeira, janelas e escada */
        { const F = B.frame(0, -294, 0, y), w = 25, d = 14, h = 17; B.box(F, 'rubble', w, h, d, 0, 0, 0, '#ffffff', { uv: 1.7, col: 'wall' }); B.box(F, 'rubble', w + 1, 1.2, d + 1, 0, h - .2, 0, '#f2ece0', { uv: 1.7 }); B.box(F, 'rubble', w + .8, 1.4, d + .8, 0, -.4, 0, '#e8e0d0', { uv: 1.7 }); const n = 13; for (let i = 0; i < n; i++) for (const s of [-1, 1]) B.box(F, 'rubble', 1.1, 1.2, .5, -w / 2 + (i + .5) * w / n, h + 1, s * (d / 2 + .2), '#ffffff', { uv: 1.7 }); for (const s of [-1, 1]) for (let i = 0; i < 7; i++) B.box(F, 'rubble', .5, 1.2, 1.1, s * (w / 2 + .2), h + 1, -d / 2 + (i + .5) * d / 7, '#ffffff', { uv: 1.7 });
          for (let f = 0; f < 3; f++) for (let i = 0; i < 5; i++) { if (!f && i === 2) continue; const lx = -9.6 + i * 4.8, ly = 2.6 + f * 4.8; B.box(F, 'stone', 1.5, 2.3, .2, lx, ly, d / 2 + .04, '#d8cfbc'); B.box(F, 'glassS', .95, 1.6, .1, lx, ly + .3, d / 2 + .13, '#3a4c62'); B.geo(F, 'glassS', new THREE.CylinderGeometry(.475, .475, .1, 18), lx, ly + 1.9, d / 2 + .13, '#3a4c62', 0, PI / 2); B.box(F, 'metal', .05, 1.9, .05, lx, ly + .3, d / 2 + .2, '#22252a'); }
          B.box(F, 'stone', 4, 4.5, .3, 0, 0, d / 2 + .1, '#d8cfbc'); B.box(F, 'boards', 2.8, 3.6, .12, 0, .4, d / 2 + .28, '#6a3e22', { uv: 1.2 }); for (const yy of [1, 2.6]) B.box(F, 'metal', 2.8, .12, .06, 0, yy, d / 2 + .37, '#2a2a2a'); for (let k = 0; k < 3; k++) B.box(F, 'stone', 5.4 + (2 - k) * .8, .18 * (k + 1), .5, 0, 0, d / 2 + 1.6 - k * .45, '#cfc6b4'); for (const s of [-8, 8]) B.box(F, 'cloth', 1.9, 6.5, .06, s, 7.6, d / 2 + .3, '#b8242e'); }
        B.flag(0, -294, y + 17, 8, ['#b8242e', '#f2c230', '#b8242e']); B.flag(-52, -218, y + 8.6, 4, ['#f2c230', '#b8242e']); B.flag(52, -218, y + 8.6, 4, ['#f2c230', '#b8242e']);
        B.church({ x: -37, z: -272, yaw: PI / 2, y, wall: '#e8dfcc' });
        /* feira medieval: bancas, tendas às riscas, poço, alvos de arco, palha, forja */
        [[42, -256, -PI / 2], [42, -264, -PI / 2], [42, -272, -PI / 2], [42, -280, -PI / 2]].forEach(([x, z, r]) => B.stall({ x, z, yaw: r, y }));
        const tent = (x, z, c) => { const F = B.frame(x, z, 0, y); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, k = i % 2 ? '#f6efe0' : c; B.geo(F, 'cloth', new THREE.CylinderGeometry(2.5, 2.8, 2.1, 3, 1, true, a, TAU / 12), 0, 1.05, 0, k); B.geo(F, 'cloth', new THREE.CylinderGeometry(.08, 3, 2.3, 3, 1, true, a, TAU / 12), 0, 3.2, 0, k); } B.box(F, 'plain', 1.3, 1.9, .1, 0, 0, 2.62, '#2a1e18'); B.geo(F, 'wood', new THREE.CylinderGeometry(.04, .04, .9, 6), 0, 4.7, 0, '#6a4a2a'); B.box(F, 'cloth', .7, .35, .03, .35, 4.75, 0, c); B.collider(F, 4.6, 3.4, 4.6, 0, 0, 0, 'solid'); };
        tent(24, -285, '#2a5aa8'); tent(32, -286, '#b8242e'); tent(-16, -286, '#2f8a4a'); B.well(12, -262, y);
        for (let i = 0; i < 3; i++) { const F = B.frame(-10 + i * 3.4, -247, 0, y); B.box(F, 'wood', .1, 1.7, .1, -.5, 0, -.2, '#7a5a3a'); B.box(F, 'wood', .1, 1.7, .1, .5, 0, -.2, '#7a5a3a'); [['#f4f1ea', .66], ['#2a64b8', .5], ['#d8322a', .34], ['#f2c230', .16]].forEach(([c, r], k) => B.geo(F, 'paint', new THREE.CylinderGeometry(r, r, .1, 24), 0, 1.2, k * .03, c, 0, PI / 2)); }
        for (const [x, z] of [[-30, -246], [-31.7, -246], [-24, -250], [36, -296.5]]) B.bale(x, z, y, R()); for (const [x, z] of [[20, -272], [20.9, -272.6], [-22, -262], [46, -246]]) { B.geo(B.frame(x, z, 0, y), 'boards', B.uvCyl(.38, .34, .95, 16, .8), 0, .48, 0, '#a07048'); for (const yy of [.2, .75]) B.geo(B.frame(x, z, 0, y), 'metal', new THREE.TorusGeometry(.375, .02, 6, 20), 0, yy, 0, '#3a3a3a', 0, PI / 2); } B.logs(46, -298, PI / 2, y); B.crate(18, -274, .3, y, .9);
        for (const x of [-26, -13, 13, 26]) { const F = B.frame(x, -232, 0, y); B.geo(F, 'metal', new THREE.CylinderGeometry(.05, .07, 2, 8), 0, 1, 0, '#2a2622'); B.geo(F, 'metal', new THREE.CylinderGeometry(.24, .14, .25, 10), 0, 2.1, 0, '#2a2622'); B.geo(F, 'glow', new THREE.ConeGeometry(.17, .55, 10), 0, 2.48, 0, '#ffa040'); }
        for (let i = 0; i < 4; i++) B.bunting([[-26 + i * 17, y + 5.2, -240], [-18 + i * 17, y + 4.4, -254], [-10 + i * 17, y + 5.2, -268]]);
        /* rochas e mata nas encostas */
        for (let i = 0; i < 46; i++) { const a = R() * TAU, r = 1 + R() * .7, x = Math.cos(a) * 84 * r, z = -262 + Math.sin(a) * 76 * r; if (z > -212 && Math.abs(x) < 92) continue; B.rock(x, z, 1.5 + R() * 5, hy(x, z) - .8); }
        const ok0 = S.sight(0, 0, 0, -262, 70), road = [[-420, -60], [-250, -104], [-130, -118], [-40, -128], [44, -140], [74, -164], [44, -184], [8, -194]], near = (x, z) => road.some(([a, b], i) => { if (!i) return false; const [c, d] = road[i - 1], L = Math.hypot(a - c, b - d), t = clamp(((x - c) * (a - c) + (z - d) * (b - d)) / L / L, 0, 1); return Math.hypot(x - lerp(c, a, t), z - lerp(d, b, t)) < 26; });
        S.woods(T, R, 1900, -1500, 1500, -1700, 700, (x, z) => ok0(x, z) && !(Math.abs(x) < 78 && z > -334 && z < -190) && !near(x, z) && Math.hypot(x, z) > 24, ['leaf', 'leaf', 'pine', 'cypress'], .7, 1.25);
        G.grass = [{ x: 0, z: -200, w: 190, d: 26, n: 9000 }, { x: 0, z: -14, w: 60, d: 40, n: 6000, s: 1.2 }, { x: 74, z: -262, w: 34, d: 110, n: 5000 }, { x: -74, z: -262, w: 34, d: 110, n: 5000 }];
        /* gente da feira */
        const M = o => outfit(R, 'villager', Object.assign({ long: true }, o));
        for (let i = 0; i < 22; i++) { const k = R() < .2; P.push(civ(k ? outfit(R, 'kid') : M(), { type: 'wander', area: [-22, -280, 36, -240], acts: ['talk', 'look', 'cup', 'clap', 'point', 'listen'] }, { name: 'Feirante', s: k ? .64 : undefined })); }
        for (let i = 0; i < 4; i++) P.push(civ(outfit(R, 'vendor'), { type: 'stand', x: 42.7, z: -256 - i * 8, yaw: -PI / 2, act: 'vendor' }, { name: 'Vendedor', tag: 'vendor' }));
        for (let i = 0; i < 3; i++) P.push(civ(M({ hat: 'beret', hatC: '#2a6a3a' }), { type: 'stand', x: -10 + i * 3.4, z: -238.5, yaw: PI, act: 'point' }, { name: 'Arqueiro' })); [[-4, 'guitar'], [-1.6, 'drum'], [.8, 'dance']].forEach(([x, a]) => P.push(civ(M({ prop: a === 'guitar' ? 'guitar' : null }), { type: 'stand', x: x - 2, z: -276, yaw: 0, act: a }, { name: 'Jogral' })));
        for (let i = 0; i < 5; i++) P.push(civ(M(), { type: 'path', path: i % 2 ? [[-130, -118], [-40, -128], [44, -140], [74, -164], [44, -184], [8, -194], [0, -208], [0, -240]] : [[0, -240], [0, -208], [8, -194], [44, -184], [74, -164], [44, -140], [-40, -128], [-130, -118]], loop: 'ping', speed: rand(1, 1.3) }, { name: 'Peregrino' }));
        G.herd = [{ k: 'dog', x: 6, z: -250, r: 9, n: 1, y }, { k: 'hen', x: 30, z: -276, r: 6, n: 7, y }, { k: 'cat', x: -20, z: -246, r: 4, n: 1, y }, { k: 'pigeon', x: -14, z: -262, r: 8, n: 9, y }, { k: 'sheep', x: -90, z: -168, r: 18, n: 10 }];
        G.birds = { n: 14, kind: 'pigeon', centers: [[0, y, -262], [0, y + 19, -294]] };
        G.collect = { kind: 'shield', name: 'escudos', list: [[-30, y + WH + .75, -218], [30, y + WH + .75, -218], [12, y + 2.5, -262], [-9.6, y + 6.4, -285.6]] };
        G.escapePath = P => [[P.x, P.z], [0, -276], [0, -285]]; G.escapeEnd = (G, P) => { P.hidden = true; fail(G, `${P.name} fechou-se na torre de menagem!`); };
        return P;
      },
    };
    const SOLD = (R, o) => outfit(R, 'henchman', Object.assign({ hat: 'hard', hatC: '#a8b0b8', over: 'apron', overC: '#b8242e', shirt: '#6a7078', pants: '#3a3a40', glasses: null }, o));
    const wall = WH + .16 + KY, onWall = (R, x, yaw, o) => guard(R, { type: 'stand', x, z: -218.1, y: wall, yaw, act: 'arms', turn: 1 }, Object.assign({ name: 'Sentinela', look: SOLD(R), range: 26 }, o));
    const VISC = (R, o) => outfit(R, 'guard', Object.assign({ shirt: '#5a1a6a', pants: '#2a1a2a', over: 'lapel', overC: '#f2d890', hat: 'beret', hatC: '#5a1a6a', face: 'mustache', hairC: '#8a8a88', glasses: null, build: 1.12, belly: 1.25 }, o));
    /* ── 41 ── */
    LV.push(V(CASTELO, {
      id: 'castelo', name: 'O Castelo', tags: 'mundo novo · muralhas',
      brief: 'O Visconde Bigodes comprou um castelo para a Liga e abriu a feira medieval para disfarçar. Anda pelo pátio a cumprimentar toda a gente, de boina roxa, com seis soldados nas muralhas e à porta. No alto da serra o vento é forte.',
      cast(P, B, G) {
        const R = B.R; P.push(onWall(R, -34, 0), onWall(R, -20, 0), onWall(R, 22, 0), onWall(R, 38, 0), guard(R, { type: 'stand', x: -4.4, z: -283.6, yaw: 0, act: 'arms' }, { look: SOLD(R) }), guard(R, { type: 'stand', x: 4.4, z: -283.6, yaw: 0, act: 'arms' }, { look: SOLD(R) }));
        P.push({ role: 'boss', tag: 'visconde', name: 'Visconde Bigodes', vip: true, aware: true, range: 26, look: VISC(R), beh: { type: 'seq', speed: 1.05, steps: [{ go: [16, -254] }, { do: 'talk', d: 9, yaw: 0 }, { go: [35, -264] }, { do: 'point', d: 8, yaw: PI / 2 }, { go: [6, -268] }, { do: 'clap', d: 9, yaw: -2.6 }, { go: [-14, -254] }, { do: 'hips', d: 9, yaw: .4 }] } }); return P;
      },
      objectives: [obj1('visconde', 'Adormece o Visconde Bigodes'), objN('guards', 'guard', 6, 'Adormece os 6 soldados', { opt: true }), objC(4, 'Acerta em 4 escudos')], bot: ['visconde'],
    }));
    /* ── 42 ── */
    LV.push(V(CASTELO, {
      id: 'castelo-trovador', name: 'O Trovador Mudo', icon: '🎻', tod: 'noon', grad: ['#8ad0e8', '#8a5a2a'], tags: 'sósias', timer: 270, timeoutMsg: 'O falso trovador saiu pela porta do castelo.',
      brief: 'Cinco trovadores animam a feira, todos de boina verde. Quatro tocam e cantam. O quinto é espião da Liga: tem bigode, traz a guitarra… mas nunca toca. Observa com os binóculos e adormece-o.',
      wind: [2, 4], windDir: 1.2, darts: 12,
      cast(P, B, G) {
        const R = B.R, sp = [[-14, -252], [2, -256], [20, -254], [30, -270], [8, -272]].sort(() => R() - .5), L = m => outfit(R, 'villager', { fem: false, skirt: null, hair: 'short', long: true, hat: 'beret', hatC: '#2f8a4a', shirt: '#c8a040', pants: '#6a3a2a', prop: 'guitar', face: m ? 'mustache' : null });
        sp.forEach(([x, z], i) => P.push(i ? civ(L(i % 2), { type: 'stand', x, z, yaw: rand(-.4, .4), act: i % 2 ? 'guitar' : 'sing' }, { name: 'Trovador', tag: 'twin' }) : { role: 'boss', tag: 'trovador', name: 'Falso Trovador', vip: true, aware: true, range: 20, look: L(1), beh: { type: 'stand', x, z, yaw: rand(-.4, .4), act: 'look' } })); P.push(onWall(R, -28, 0), onWall(R, 30, 0)); return P;
      },
      objectives: [objMark('trovador', 'Descobre o trovador que nunca toca'), obj1('trovador', 'Adormece o falso trovador', { timer: true }), objN('guards', 'guard', 2, 'Adormece as 2 sentinelas', { opt: true }), objC(4, 'Acerta em 4 escudos')], bot: ['trovador'],
    }));
    /* ── 43 ── */
    LV.push(V(CASTELO, {
      id: 'castelo-guarda', name: 'Render da Guarda', icon: '🛡️', tod: 'morning', grad: ['#ffe0a8', '#4a5a6a'], tags: 'silenciosa · puzzle', stealth: true,
      brief: 'Oito soldados fazem o render da guarda, quase todos aos pares. Quem vir o par a dormir toca a rebate: adormece-os aos dois e dois. Quando acabares, o Alcaide vem ver porque é que está tudo tão calado.',
      wind: [2, 3.5], windDir: -.7, darts: 18,
      cast(P, B, G) {
        const R = B.R, face = (a, b) => Math.atan2(b[0] - a[0], b[1] - a[1]), pair = (a, b, y) => { P.push(guard(R, { type: 'stand', x: a[0], z: a[1], y, yaw: face(a, b), act: 'talk' }, { look: SOLD(R), range: 15, name: 'Soldado' }), guard(R, { type: 'stand', x: b[0], z: b[1], y, yaw: face(b, a), act: 'listen' }, { look: SOLD(R), range: 15, name: 'Soldado' })); };
        pair([-32, -218.1], [-30, -218.1], wall); pair([28, -218.1], [30, -218.1], wall); pair([-18, -256], [-16.4, -257]); pair([22, -262], [23.6, -261]);
        P.push({ role: 'boss', tag: 'alcaide', name: 'Alcaide Bigodes', hidden: true, vip: true, aware: true, range: 26, look: VISC(R, { shirt: '#2a4a7a', hatC: '#2a4a7a', prop: 'case', propC: '#3a3a3a' }), beh: { type: 'path', speed: 1.1, path: [[0, -284], [2, -270], [10, -256], [2, -240], [0, -226], [0, -200]], end: (G, P) => { P.hidden = true; fail(G, 'O Alcaide saiu do castelo e deu o alerta.'); } } }); return P;
      },
      objectives: [objN('guards', 'guard', 8, 'Adormece os 8 soldados sem alarme'), obj1('alcaide', 'Adormece o Alcaide Bigodes', { after: 'guards', onShow: G => reveal(G, 'alcaide', 'O Alcaide saiu da torre!') }), objC(4, 'Acerta em 4 escudos')], bot: ['guard', 'alcaide'],
    }));
    /* ── 44 ── */
    LV.push(V(CASTELO, {
      id: 'castelo-escolta', name: 'O Mensageiro do Rei', icon: '📜', tod: 'overcast', grad: ['#b8c4cc', '#4a4a3a'], tags: 'escolta · silenciosa', stealth: true,
      brief: 'O agente Pardal, disfarçado de mensageiro (marcador verde), tem de entrar pela porta do castelo e chegar à capela com o pergaminho. Adormece quem o possa reconhecer antes de ele passar. Um alarme estraga tudo.',
      wind: [1.5, 3], windDir: .9, darts: 18, fog: [340, 2600],
      cast(P, B, G) {
        const R = B.R, g = (x, z, yaw, o) => P.push(guard(R, { type: 'stand', x, z, yaw, act: 'arms', turn: 1 }, Object.assign({ look: SOLD(R), range: 22, allyR: 20, name: 'Soldado' }, o))); g(-6, -205, .3); g(14, -246, -.4); g(-20, -254, 1.2); g(18, -258, -1.6); P.push(onWall(R, 26, 0, { allyR: 16 }), onWall(R, -26, 0, { allyR: 16 }));
        P.push({ role: 'ally', tag: 'ally', name: 'agente Pardal', allyTxt: 'agente Pardal', marked: true, look: outfit(R, 'villager', { fem: false, skirt: null, hair: 'short', face: null, hat: 'beret', hatC: '#2a8a4a', shirt: '#e8e0c8', pants: '#5a4a3a', long: true, prop: 'case', propC: '#c8a868' }), beh: { type: 'seq', speed: 1.45, x: 74, z: -164, steps: [{ do: 'look', d: 22 }, { go: [44, -184] }, { go: [8, -194] }, { go: [0, -208] }, { do: 'look', d: 6 }, { go: [0, -236] }, { do: 'look', d: 6 }, { go: [-8, -252] }, { go: [-20, -268] }, { go: [-24, -272] }, { do: 'wave', d: 1e9, yaw: 0 }] } }); return P;
      },
      post(G) { hint(G, 'O agente Pardal arranca daqui a 20 segundos — limpa a porta primeiro!', 5, true); },
      script(G) { const a = who(G, 'ally'); if (a && !a.safe && Math.hypot(a.x + 24, a.z + 272) < 2.2) a.safe = a.arrived = true; },
      objectives: [{ id: 'ally', text: 'Leva o agente Pardal até à capela sem ser descoberto', check: G => { const a = who(G, 'ally'); return !!(a && a.arrived); } }, objN('guards', 'guard', 6, 'Adormece os 6 soldados', { opt: true }), objC(4, 'Acerta em 4 escudos')], bot: ['guard'],
    }));
    /* ── 45 ── */
    LV.push(V(CASTELO, {
      id: 'castelo-noite', name: 'Banquete à Luz das Tochas', icon: '🔥', tod: 'night', grad: ['#c8642a', '#120c14'], tags: 'noite', timer: 260, timeoutMsg: 'O banquete acabou e os Condes recolheram à torre.',
      brief: 'À luz das tochas, o Visconde oferece um banquete aos dois Condes da Liga. Estão os três sentados à mesa comprida, entre convidados que não sabem de nada. Reconhece-os pelas boinas roxas e adormece-os.',
      wind: [2, 4], windDir: -1.1, darts: 16, fog: [340, 3000],
      cast(P, B, G) {
        const R = B.R, y = KY; P = P.filter(p => p.name !== 'Feirante' || R() < .45); { const F = B.frame(25, -254, 0, y); B.box(F, 'boards', 17, .1, 1.3, 0, .78, 0, '#a8764a', { uv: 1.4, col: 'low' }); for (const s of [-7.6, 0, 7.6]) B.box(F, 'wood', .16, .78, 1, s, 0, 0, '#7a5030'); B.box(F, 'cloth', 17.05, .02, .5, 0, .885, 0, '#b8242e'); for (let i = 0; i < 16; i++) { B.geo(F, 'metal', new THREE.CylinderGeometry(.13, .13, .02, 16), -8 + i * 1.07, .9, i % 2 ? .4 : -.4, '#e0d8c8'); if (i % 3 === 0) { B.geo(F, 'glow', new THREE.ConeGeometry(.04, .13, 8), -7.6 + i * 1.07, 1.24, 0, '#ffb050'); B.geo(F, 'plain', new THREE.CylinderGeometry(.03, .03, .26, 8), -7.6 + i * 1.07, 1.03, 0, '#fbf4e0'); } } }
        const boss = [2, 7, 11]; for (let i = 0; i < 14; i++) { const x = 25 - 7.4 + (i % 7) * 2.46, far = i > 6, bi = boss.indexOf(i), beh = { type: 'sit', x, z: -254 + (far ? -1.05 : 1.05), y, yaw: far ? 0 : PI, act: ['cup', 'talk', 'listen', 'clap'][i % 4] }; P.push(bi < 0 ? civ(outfit(R, 'villager', { long: true, hat: null }), beh, { name: 'Convidado' }) : { role: 'boss', tag: 'conde', name: ['Conde do Norte', 'Visconde Bigodes', 'Conde do Sul'][bi], vip: true, aware: true, range: 7, look: VISC(R), beh }); }
        P.push(onWall(R, -30, 0, { look: SOLD(R, { prop: 'light', propC: '#3a3a3a' }) }), onWall(R, 30, 0, { look: SOLD(R, { prop: 'light', propC: '#3a3a3a' }) })); return P;
      },
      post(G) { nightLights(G, [[-13, 44, -232], [13, 44, -232], [25, 46, -254], [4, 45, -266], [-20, 45, -262], [0, 46, -280]], '#ffb060', 90, 40); },
      objectives: [objN('conde', 'conde', 3, 'Adormece o Visconde e os 2 Condes (boina roxa)', { timer: true }), objN('guards', 'guard', 2, 'Adormece as 2 sentinelas', { opt: true }), objC(4, 'Acerta em 4 escudos')], bot: ['guard', 'conde'],
    }));

    /* ════════════════════════════════════════════════════════════════
       CAPÍTULO 11 — O Grande Plano
    ════════════════════════════════════════════════════════════════ */
    const old = (k, o) => Object.assign({}, BW[k], VAR, { script: null, world: k }, o), C11 = 10;
    /* ── 46. submarino ── */
    LV.push(old('cais', {
      id: 'final-submarino', chapter: C11, name: 'O Submarino Amarelado', icon: '🌊', tod: 'afternoon', grad: ['#f2c230', '#1a4a6a'], tags: 'aparece e desaparece', timer: 260, timeoutMsg: 'O submarino mergulhou de vez.', wind: [1, 3], windDir: .9, darts: 14, fog: [460, 3200],
      brief: 'A Liga tem um submarino! O Comodoro Bigodes anda na torre a comandar as manobras em frente ao cais. De vez em quando mergulha — e sai mais à frente. Conta com a distância e com o movimento.',
      cast(P, B, G) {
        const R = B.R; P = P.filter(p => p.tag !== 'boss'); G.sub = { s: 0, d: 1, t: 0, g: mob(B, (q, F) => { const Y = '#e2b020'; q.geo(F, 'paint', new THREE.CapsuleGeometry(2.4, 24, 14, 32), 0, -.5, 0, Y, 0, PI / 2); q.box(F, 'boards', 1.9, .12, 20, 0, 1.85, 0, '#6a5a3a', { uv: 1.4 }); q.geo(F, 'paint', new THREE.CapsuleGeometry(1.15, 2.2, 10, 24), 0, 2.4, 2, Y, 0, PI / 2, 0, 1, 1, 1.6); q.geo(F, 'metal', new THREE.TorusGeometry(1.05, .04, 6, 26), 0, 5.1, 2, '#e8ecef', 0, PI / 2, 0, 1, 1.9, 1); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; q.geo(F, 'metal', new THREE.CylinderGeometry(.025, .025, 1, 6), Math.sin(a) * 1.05, 4.6, 2 + Math.cos(a) * 1.95, '#e8ecef'); } q.geo(F, 'metal', new THREE.CylinderGeometry(.09, .09, 3, 10), 0, 5.6, .4, '#8a929a'); q.box(F, 'metal', .24, .24, .5, 0, 7, .55, '#8a929a'); for (let i = 0; i < 7; i++) for (const s of [-1, 1]) q.geo(F, 'glassS', new THREE.SphereGeometry(.3, 14, 10), s * 2.32, .1, -8 + i * 2.8, '#24465c', 0, 0, 0, .3, 1, 1); q.box(F, 'paint', 5.4, .2, 1.6, 0, -.4, -12.6, '#c83a2a'); q.box(F, 'paint', .2, 3.4, 1.8, 0, -.2, -13, '#c83a2a'); for (const z of [-9, 9]) q.geo(F, 'metal', new THREE.CylinderGeometry(.03, .03, 1, 6), 0, 2.4, z, '#e8ecef'); }) };
        P.push({ role: 'boss', tag: 'comodoro', name: 'Comodoro Bigodes', vip: true, marked: true, look: outfit(R, 'guard', { shirt: '#1a2a4a', pants: '#f4f4f4', over: 'lapel', overC: '#f2c230', hat: 'guard', hatC: '#f4f4f4', face: 'beard', hairC: '#e8e8e0', glasses: null, build: 1.1, belly: 1.2 }), beh: { type: 'ride', stand: 1, obj: G.sub.g, seat: [0, 4.02, 2.5], rot: 0, act: 'bino' } }); return P;
      },
      script(G, dt) {
        const S = G.sub, c = who(G, 'comodoro'); if (!S || !c) return; S.t += dt; const cyc = 40, u = S.t % cyc, want = c.sleep ? 0 : u > 30 ? -9 : 0; S.y = lerp(S.y == null ? 0 : S.y, want, Math.min(1, dt * .8)); S.v = lerp(S.v == null ? 3 : S.v, c.sleep ? 0 : 3.2, Math.min(1, dt)); S.s += S.v * dt * S.d; if (S.s > 330) S.d = -1; if (S.s < 0) S.d = 1; const x = -210 + S.s, z = -352 - Math.sin(S.s * .018) * 14; S.g.position.set(x, S.y + Math.sin(G.gt * .9) * .12, z); turn(S.g, S.d > 0 ? PI / 2 : -PI / 2, dt * .7); if (!S.on) { S.on = 1; S.g.rotation.y = PI / 2; }
        c.hidden = S.y < -4.5 && !c.sleep; if (u > 28 && u < 28.1 + dt && !c.sleep) hint(G, '🌊 O submarino vai mergulhar!', 2); if (S.y > -5 && Math.random() < dt * 40) G.r3.smoke.spawn({ x: x + rand(-13, 13), y: .3, z: z + (Math.random() < .5 ? 2.6 : -2.6), vx: rand(-.6, .6), vy: rand(.4, 1.2), vz: rand(-.6, .6), life: rand(.8, 1.6), s0: .4, s1: 1.8, c0: '#f0f8ff', a: .5, drag: 1 });
      },
      objectives: [obj1('comodoro', 'Adormece o Comodoro na torre do submarino', { timer: true }), objN('guards', 'guard', 5, 'Adormece os 5 guardas do cais', { opt: true }), objC(3, 'Encontra 3 patos de borracha')], bot: ['comodoro'],
    }));
    /* ── 47. balão de ar quente ── */
    const BAL = [[-150, -330], [-60, -300], [20, -285], [90, -300], [170, -350], [260, -430]];
    LV.push(old('telhados', {
      id: 'final-balao', chapter: C11, name: 'Fuga de Balão', icon: '🎈', tod: 'morning', grad: ['#ff8a6a', '#6ab0e8'], tags: 'alvo no ar', wind: [1, 2.5], windDir: -1.3, darts: 14, fog: [520, 3800],
      brief: 'A Madame Bigodes foge com a Receita Secreta num balão de ar quente às riscas, por cima da cidade, com um capanga à vigia. Vai devagar, mas não volta: adormece-a antes que passe os últimos prédios.',
      cast(P, B, G) {
        const R = B.R; P = P.filter(p => p.tag !== 'courier' && p.tag !== 'buyer'); G.bal = { s: 0, L: pathLen(BAL), g: mob(B, (q, F) => { const pr = [[.9, 0], [1.6, 1], [3.6, 3.4], [5.4, 6.4], [5.9, 9.2], [5.2, 12], [3.4, 14], [0, 15]]; const cu = new THREE.CatmullRomCurve3(pr.map(p => new THREE.Vector3(p[0], p[1], 0))).getPoints(28).map(p => new THREE.Vector2(Math.max(0, p.x), p.y)); for (let i = 0; i < 16; i++) q.geo(F, 'cloth', new THREE.LatheGeometry(cu, 3, i / 16 * TAU, TAU / 16), 0, 4.4, 0, ['#e8364a', '#fff4e0', '#f2b820', '#fff4e0'][i % 4]); for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + .78; q.geo(F, 'metal', new THREE.CylinderGeometry(.025, .025, 3.6, 6), Math.sin(a) * .92, 2.7, Math.cos(a) * .92, '#5a4a3a'); } q.box(F, 'straw', 2, 1.05, .12, 0, 0, .94, '#c89a5a'); q.box(F, 'straw', 2, 1.05, .12, 0, 0, -.94, '#c89a5a'); for (const s of [-.94, .94]) q.box(F, 'straw', .12, 1.05, 2, s, 0, 0, '#c89a5a'); q.box(F, 'boards', 2, .1, 2, 0, 0, 0, '#8a6238'); for (const s of [-1, 1]) { q.box(F, 'wood', 2.1, .1, .16, 0, 1.05, s * .94, '#7a4a28'); q.box(F, 'wood', .16, .1, 2.1, s * .94, 1.05, 0, '#7a4a28'); } q.geo(F, 'metal', new THREE.CylinderGeometry(.22, .3, .5, 14), 0, 2.9, 0, '#b8bec4'); q.geo(F, 'glow', new THREE.ConeGeometry(.2, .9, 12), 0, 3.6, 0, '#ffb040'); }) };
        P.push({ role: 'boss', tag: 'madame', name: 'Madame Bigodes', vip: true, marked: true, look: outfit(R, 'tourist', { hair: 'bun', hairC: '#c8c8c0', shirt: '#7a2a8a', long: true, face: 'mustache', hat: 'beret', hatC: '#c83a5a', glasses: 'sun', over: null, shorts: false, prop: null }), beh: { type: 'ride', stand: 1, obj: G.bal.g, seat: [-.35, .1, .4], rot: 0, act: 'wave' } }, guard(R, { type: 'ride', stand: 1, obj: G.bal.g, seat: [.45, .1, .35], rot: 0, act: 'bino' }, { tag: 'vigia', aware: false, name: 'Capanga' })); return P;
      },
      post(G) { hint(G, '🎈 O balão vem da esquerda, por cima dos prédios.', 4, true); },
      script(G, dt) { const S = G.bal, m = who(G, 'madame'); if (!S || !m) return; S.v = lerp(S.v == null ? 2.1 : S.v, m.sleep ? 0 : 2.1, Math.min(1, dt)); S.s += S.v * dt; const [x, z] = pathAt(BAL, S.s); S.g.position.set(x, 39 + Math.sin(G.gt * .35) * 1.6 + S.s * .012, z); S.g.rotation.y = Math.sin(G.gt * .16) * .35; S.g.rotation.z = Math.sin(G.gt * .5) * .012; if (S.s >= S.L && !m.sleep) fail(G, 'O balão da Madame Bigodes desapareceu no horizonte.'); },
      objectives: [obj1('madame', 'Adormece a Madame Bigodes no balão'), obj1('vigia', 'Adormece também o capanga do balão', { opt: true }), objC(3, 'Encontra 3 gnomos nos telhados')], bot: ['madame'],
    }));
    /* ── 48. desfile ── */
    const PAR = [[-150, -152.5], [-95, -166], [-50, -170.6], [0, -172], [50, -170.6], [95, -166], [150, -152.5]];
    LV.push(old('aldeia', {
      id: 'final-desfile', chapter: C11, name: 'Desfile de Carnaval', icon: '🎭', tod: 'noon', grad: ['#ff6ab0', '#2a8a6a'], tags: 'alvos em movimento', wind: [1, 2.5], windDir: .6, darts: 14, fog: [440, 3600],
      brief: 'No desfile da aldeia, o Rei do Carnaval é o Barão Bigodes em pessoa, sentado no trono do carro alegórico, com dois capangas mascarados a dançar ao lado. Adormece-os antes que o desfile saia da aldeia. Atenção à banda!',
      cast(P, B, G) {
        const R = B.R, y = 20; P = P.filter(p => p.tag !== 'thief' && p.tag !== 'lookout'); G.par = { s: 4, L: pathLen(PAR), g: mob(B, (q, F) => { q.box(F, 'boards', 3.3, .9, 7.6, 0, .35, 0, '#c83a8a', { uv: 1.6 }); q.box(F, 'boards', 3.4, .1, 7.7, 0, 1.25, 0, '#f2d090'); for (let i = 0; i < 13; i++) for (const s of [-1, 1]) q.geo(F, 'paint', new THREE.SphereGeometry(.2, 12, 8), s * 1.68, 1.12, -3.6 + i * .6, ['#ffd24a', '#ff5a7a', '#5ad0f0'][i % 3]); for (const s of [-1, 1]) for (const z of [-2.4, 2.4]) q.geo(F, 'plain', new THREE.CylinderGeometry(.42, .42, .24, 20), s * 1.5, .42, z, '#1b1b1c', 0, 0, PI / 2); q.box(F, 'paint', 1.3, .7, 1.2, 0, 1.35, -2.4, '#8a2ab0'); q.box(F, 'paint', 1.3, 2.3, .22, 0, 1.35, -3.05, '#e8b830'); q.geo(F, 'paint', new THREE.SphereGeometry(.24, 14, 10), 0, 3.85, -3.05, '#e8364a'); for (const s of [-1.35, 1.35]) { q.geo(F, 'metal', new THREE.CylinderGeometry(.05, .05, 3.2, 8), s, 2.9, 3.2, '#f2c230'); for (let i = 0; i < 5; i++) q.geo(F, 'paint', new THREE.SphereGeometry(.27, 14, 10), s + Math.sin(i * 1.26) * .3, 4.5 + Math.cos(i * 1.26) * .3, 3.2, ['#ff5a7a', '#ffd24a', '#5ad0f0', '#8ae08a', '#c08aff'][i]); } }) };
        P.push({ role: 'boss', tag: 'rei', name: 'Barão Bigodes', vip: true, marked: true, look: outfit(R, 'guard', { shirt: '#c8283a', pants: '#f4f1ea', over: 'lapel', overC: '#f2c230', hat: 'top', hatC: '#e8b830', face: 'mustache', hairC: '#d8d8d0', glasses: null, build: 1.15, belly: 1.4 }), beh: { type: 'ride', obj: G.par.g, seat: [0, 2.2, -2.35], rot: 0, act: 'wave' } });
        for (const s of [-1, 1]) P.push(guard(R, { type: 'ride', stand: 1, obj: G.par.g, seat: [s * .9, 1.36, .6], rot: 0, act: 'dance' }, { tag: 'masc', aware: false, name: 'Mascarado', look: outfit(R, 'guard', { shirt: s > 0 ? '#2ab0a0' : '#f2a020', pants: '#6a2a8a', over: 'stripes', overC: '#fff4e0', hat: 'beret', hatC: '#6a2a8a', band: 'red', bandC: '#e0342c', glasses: 'sun', face: 'mustache' }) }));
        for (let i = 0; i < 12; i++) P.push(civ(outfit(R, 'villager', { shirt: '#f4f4f4', over: null, skirt: null, pants: '#2a4a8a', hat: 'guard', hatC: '#2a4a8a', prop: i % 3 === 0 ? 'guitar' : null, long: true }), { type: 'stand', x: 0, z: -172, yaw: 0, act: i % 3 === 0 ? 'guitar' : i % 3 === 1 ? 'drum' : 'clap' }, { name: 'Banda', tag: 'band', bi: i }));
        for (let i = 0; i < 22; i++) { const s = i % 2 ? 1 : -1, x = -80 + i * 7.6; P.push(civ(outfit(R, i % 5 ? 'villager' : 'kid'), { type: 'stand', x, z: -172 + Math.abs(x) * .055 + (s > 0 ? 5.4 : -5.6), yaw: s > 0 ? PI : 0, act: ['clap', 'wave', 'cheer', 'point'][i % 4] }, { name: 'Espectador', s: i % 5 ? undefined : .64 })); } return P;
      },
      script(G, dt) {
        const S = G.par, r = who(G, 'rei'); if (!S || !r) return; S.v = lerp(S.v == null ? 1.15 : S.v, r.sleep ? 0 : 1.15, Math.min(1, dt)); S.s += S.v * dt; const [x, z, a] = pathAt(PAR, S.s); S.g.position.set(x, G.hAt(x, z) + .08, z); if (!S.on) { S.on = 1; S.g.rotation.y = a; } turn(S.g, a, dt * 1.5);
        G.people.forEach(p => { if (p.bi == null || p.sleep) return; const u = S.s + 9 + (p.bi >> 1) * 2.2, q = pathAt(PAR, Math.min(S.L, u)), o = p.bi % 2 ? 1 : -1; p.beh.x = q[0] + Math.cos(q[2]) * o + Math.sin(q[2]) * Math.max(0, u - S.L); p.beh.z = q[1] - Math.sin(q[2]) * o + Math.cos(q[2]) * Math.max(0, u - S.L); p.beh.yaw = q[2]; if (!S.b) { p.x = p.beh.x; p.z = p.beh.z; } }); S.b = 1;
        if (Math.random() < dt * 14) G.r3.smoke.spawn({ x: x + rand(-3, 3), y: 25, z: z + rand(-3, 3), vx: rand(-.6, .6), vy: rand(-.6, .4), vz: rand(-.6, .6), life: 3, s0: .1, s1: .1, c0: ['#ff5a7a', '#ffd24a', '#5ad0f0', '#8ae08a'][Math.floor(Math.random() * 4)], a: 1, grav: .6, drag: .6 });
        if (S.s > S.L && !r.sleep) fail(G, 'O desfile saiu da aldeia com o Barão Bigodes.');
      },
      objectives: [obj1('rei', 'Adormece o Barão Bigodes no trono'), objN('masc', 'masc', 2, 'Adormece os 2 capangas mascarados', { opt: true }), objC(6, 'Rebenta 6 balões das bancas')], bot: ['rei'],
    }));
    /* ── 49. motas de água ── */
    const praia = A.praia, SKI = [[-70, -262], [-20, -248], [50, -252], [96, -270], [70, -300], [0, -308], [-60, -292], [-70, -262]];
    LV.push(Object.assign({}, praia, VAR, {
      script: null, id: 'final-motas', chapter: C11, name: 'Corrida de Motas de Água', icon: '🚤', tod: 'sunset', grad: ['#ff9a5a', '#1a5a8a'], tags: 'alvos rápidos', timer: 240, timeoutMsg: 'Acabou-se a gasolina e a Liga foi-se embora.', wind: [2, 4], windDir: 1.2, darts: 20, fog: [560, 4000],
      brief: 'O Almirante Bigodes e dois capangas andam às voltas de mota de água entre as boias, a assustar os banhistas. Vão depressa: escolhe um sítio por onde passam sempre, aponta à frente e dispara.',
      cast(P, B, G) {
        const R = B.R; P = P.filter(p => p.name !== 'Nadador'); const ski = c => mob(B, (q, F) => { q.geo(F, 'paint', new THREE.CapsuleGeometry(.5, 1.9, 10, 22), 0, .18, .1, c, 0, PI / 2, 0, 1, 1, .62); q.geo(F, 'paint', new THREE.CapsuleGeometry(.32, .7, 8, 18), 0, .58, .62, '#f6f4ee', 0, 1.2, 0, 1, 1, .8); q.geo(F, 'plain', new THREE.CapsuleGeometry(.24, .9, 8, 16), 0, .66, -.42, '#22252b', 0, PI / 2, 0, 1, 1, .7); q.geo(F, 'metal', new THREE.CylinderGeometry(.03, .03, .8, 8), 0, 1.02, .42, '#2a2d31', 0, 0, PI / 2); q.box(F, 'paint', 1.02, .08, 2.1, 0, .12, -.1, '#22252b'); });
        G.ski = ['#f2b820', '#e8364a', '#2a8ae8'].map((c, i) => ({ g: ski(c), s: 200 - i * 62, v: 6.5 }));
        P.push({ role: 'boss', tag: 'almirante', name: 'Almirante Bigodes', vip: true, marked: true, ski: 0, look: outfit(R, 'beach', { fem: false, hair: 'short', shirt: '#f4f4f4', over: 'stripes', overC: '#1a2a5a', pants: '#1a2a5a', hat: 'guard', hatC: '#f4f4f4', face: 'mustache', hairC: '#d8d8d0', glasses: null, build: 1.1, belly: 1.25 }), beh: { type: 'ride', obj: G.ski[0].g, seat: [0, .92, -.42], rot: 0, act: 'drive' } });
        [1, 2].forEach(i => P.push(guard(R, { type: 'ride', obj: G.ski[i].g, seat: [0, .92, -.42], rot: 0, act: 'drive' }, { tag: 'piloto', aware: false, name: 'Capanga', ski: i, look: outfit(R, 'beach', { fem: false, hair: 'short', shirt: '#e8302a', long: false, pants: '#1a1a22', over: 'vest', overC: '#f2c230', hat: 'cap', hatC: '#1a1a22', glasses: 'sun', face: 'mustache' }) }))); return P;
      },
      script(G, dt) { const L = G.skL || (G.skL = pathLen(SKI)); G.people.forEach(p => { if (p.ski == null) return; const S = G.ski[p.ski]; S.v = lerp(S.v, p.sleep ? 0 : 6.5, Math.min(1, dt * (p.sleep ? .8 : 1))); S.s = (S.s + S.v * dt) % L; const [x, z, a] = pathAt(SKI, S.s), g = S.g; if (!S.on) { S.on = 1; g.rotation.y = a; g.position.set(x, 0, z); } g.rotation.order = 'YXZ'; const y0 = g.rotation.y; turn(g, a, dt * 1.9); if (S.v > .2) { const f = Math.min(1, dt * 2.2); g.position.x = lerp(g.position.x + Math.sin(g.rotation.y) * S.v * dt, x, f); g.position.z = lerp(g.position.z + Math.cos(g.rotation.y) * S.v * dt, z, f); } const w = Math.atan2(Math.sin(g.rotation.y - y0), Math.cos(g.rotation.y - y0)) / Math.max(dt, .001); g.position.y = .05 + Math.sin(G.gt * 3 + p.ski * 2) * .08; g.rotation.z = lerp(g.rotation.z, clamp(-w * .3, -.35, .35), Math.min(1, dt * 4)); g.rotation.x = -.05 - S.v * .008; if (S.v > 2) for (let i = 0; i < 2; i++) if (Math.random() < dt * 45) G.r3.smoke.spawn({ x: g.position.x - Math.sin(g.rotation.y) * 1.4, y: .3, z: g.position.z - Math.cos(g.rotation.y) * 1.4, vx: rand(-1, 1), vy: rand(1, 2.6), vz: rand(-1, 1), life: rand(.5, 1.1), s0: .3, s1: 1.3, c0: '#f4faff', a: .6, grav: 3, drag: .8 }); }); },
      objectives: [obj1('almirante', 'Adormece o Almirante Bigodes', { timer: true }), objN('piloto', 'piloto', 2, 'Adormece os 2 capangas nas motas', { opt: true }), objC(5, 'Acerta em 5 bolas de praia')], bot: ['almirante'],
    }));
    /* ── 50. o Grande Conselho ── */
    LV.push(V(CASTELO, {
      id: 'final-conselho', chapter: C11, name: 'O Grande Conselho', icon: '👑', tod: 'sunset', grad: ['#ffb84a', '#4a1a3a'], tags: 'missão final', wind: [3, 6], windDir: -1.1, darts: 26,
      brief: 'É hoje! Os cinco chefes que restam da Liga dos Bigodes reuniram-se à mesa redonda, no pátio do castelo, para assinar o Grande Plano. Adormece-os a todos. Há seis soldados de guarda: se derem o alarme, os chefes fogem para a torre.',
      cast(P, B, G) {
        const R = B.R, y = KY, cx = 23, cz = -257; P = P.filter((p, i) => p.name !== 'Feirante' || i % 3 === 0); { const F = B.frame(cx, cz, 0, y); B.geo(F, 'boards', new THREE.CylinderGeometry(1.9, 1.9, .12, 36), 0, .78, 0, '#9a6a3e'); B.geo(F, 'wood', new THREE.CylinderGeometry(.35, .6, .76, 16), 0, .38, 0, '#6a4426'); B.geo(F, 'cloth', new THREE.CylinderGeometry(.8, .8, .02, 30), 0, .86, 0, '#b8242e'); B.box(F, 'plain', .5, .03, .7, .1, .86, .1, '#fbf4dc', { ry: .3 }); B.geo(F, 'plain', new THREE.CylinderGeometry(5, 5, .03, 40), 0, .03, 0, '#8a2430'); B.collider(F, 2.6, .8, 2.6, 0, 0, 0, 'low'); }
        const C = [['Barão Bigodes', { shirt: '#c8283a', hat: 'top', hatC: '#1a1a1a', over: 'lapel', overC: '#f4f1ea' }], ['Almirante Bigodes', { shirt: '#1a2a4a', hat: 'guard', hatC: '#f4f4f4', over: 'lapel', overC: '#f2c230' }], ['Magnata Bigodes', { shirt: '#d83a6a', hat: 'top', hatC: '#6a3ab0', over: 'lapel', overC: '#ffffff' }], ['Feitor Bigodes', { shirt: '#7a3a2a', hat: 'straw', hatC: '#e0c880', over: 'lapel', overC: '#f0dca8' }], ['Yeti Bigodes', { shirt: '#f4f4f4', pants: '#cfd4da', hat: 'beanie', hatC: '#f4f4f4', face: 'beard', hairC: '#f0f0ea', build: 1.28, belly: 1.35 }]];
        C.forEach(([nm, o], i) => { const a = i / 5 * TAU + .3, x = cx + Math.sin(a) * 2.9, z = cz + Math.cos(a) * 2.9; P.push({ role: 'boss', tag: 'chefe', name: nm, vip: true, aware: true, range: 5.2, marked: true, look: outfit(R, 'guard', Object.assign({ face: 'mustache', glasses: null, build: 1.1, belly: 1.25 }, o)), beh: { type: 'sit', x, z, y, yaw: a + PI, act: ['talk', 'listen', 'cup', 'clap', 'listen'][i] } }); });
        P.push(onWall(R, -32, 0), onWall(R, -14, 0), onWall(R, 16, 0), onWall(R, 34, 0)); [[-15, -247, .5], [31, -247, -.5]].forEach(([x, z, yaw]) => P.push(guard(R, { type: 'stand', x, z, yaw, act: 'arms', turn: 1 }, { look: SOLD(R), range: 18, name: 'Soldado' }))); return P;
      },
      objectives: [objN('chefes', 'chefe', 5, 'Adormece os 5 chefes da Liga dos Bigodes'), objN('guards', 'guard', 6, 'Adormece os 6 soldados sem alarme', { opt: true, check: G => !G.alarm && zz(G, 'guard') >= 6 }), objC(4, 'Acerta em 4 escudos')], bot: ['guard', 'chefe'],
    }));
    return LV;
  };
})();
