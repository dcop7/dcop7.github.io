/* ══════════════════════════════════════════════════════════════════
   SOLAR EXPLORER — Three.js 3D Solar System
══════════════════════════════════════════════════════════════════ */
const SolarExplorer = (function () {
  'use strict';

  const THREE_CDN  = 'https://unpkg.com/three@0.160.0/build/three.min.js';
  /* Local planet textures — Solar System Scope (CC BY 4.0). Replaces the old
     unpkg path which 404'd (planets showed only a flat colour). */
  const TEX_BASE   = 'assets/planets/';
  const RING_TEX   = 'assets/planets/saturn-ring.png';
  const SUN_TEX    = 'assets/planets/sun.jpg';
  /* (Removed external space background texture — unverifiable licence.
     The scene uses a solid colour + a locally-generated starfield instead.) */

  /* ── Planet data ── */
  const PLANETS = [
    {
      id: 'mercury', name: 'Mercúrio', color: '#b5b5b5', textureFile: 'mercury_1024.jpg', rocky: true,
      displayR: 2.2, orbitR: 30, period: 88,
      info: { dist: '0.39 UA', radius: '2 439 km', mass: '3.30 × 10²³ kg', period: '88 dias', day: '176 dias T.', temp: '−170 / +430°C', moons: '0', gravity: '3.7 m/s²', atmos: 'Ínfima (Na, O₂, H₂)' },
      moonList: [],
      facts: [
        'O planeta mais pequeno do Sistema Solar desde a reclassificação de Plutão em 2006.',
        'Variação de temperatura de 600°C — a maior do Sistema Solar.',
        'Um ano em Mercúrio (88 dias) é mais curto do que um dia (176 dias terrestres).',
        'A sua superfície é coberta de crateras de impacto, semelhante à Lua.',
      ],
      compare: { size: 0.38, gravity: 0.38, distance: 0.39, period: 0.24 },
    },
    {
      id: 'venus', name: 'Vénus', color: '#e8cda0', textureFile: 'venus_2048.jpg',
      displayR: 3.8, orbitR: 45, period: 225,
      info: { dist: '0.72 UA', radius: '6 051 km', mass: '4.87 × 10²⁴ kg', period: '225 dias', day: '243 dias T.', temp: '+465°C', moons: '0', gravity: '8.9 m/s²', atmos: 'Densa (CO₂ 96%, N₂)' },
      moonList: [],
      facts: [
        'O planeta mais quente, apesar de Mercúrio estar mais perto do Sol.',
        'Roda ao contrário — o Sol nasce a oeste e põe-se a este.',
        'Um dia venusiano (243 dias) é mais longo do que um ano (225 dias).',
        'A pressão atmosférica na superfície é 90× maior do que na Terra.',
      ],
      compare: { size: 0.95, gravity: 0.91, distance: 0.72, period: 0.62 },
    },
    {
      id: 'earth', name: 'Terra', color: '#4b9cd3', textureFile: 'earth_atmos_2048.jpg',
      displayR: 4, orbitR: 60, period: 365,
      info: { dist: '1.00 UA', radius: '6 371 km', mass: '5.97 × 10²⁴ kg', period: '365 dias', day: '23 h 56 min', temp: '−89 / +56°C', moons: '1', gravity: '9.8 m/s²', atmos: 'N₂ 78%, O₂ 21%' },
      moonList: [
        { name: 'Lua', dist: '384 400 km', period: '27.3 dias', r: '1 737 km' },
      ],
      facts: [
        'O único planeta conhecido com vida e com água líquida estável na superfície.',
        '71% da superfície está coberta por oceanos.',
        'O campo magnético terrestre desvia partículas solares prejudiciais.',
        'A Lua estabiliza o eixo de rotação da Terra, tornando o clima previsível.',
      ],
      compare: { size: 1, gravity: 1, distance: 1, period: 1 },
    },
    {
      id: 'mars', name: 'Marte', color: '#c1440e', textureFile: 'mars_1024.jpg', rocky: true,
      displayR: 2.8, orbitR: 80, period: 687,
      info: { dist: '1.52 UA', radius: '3 389 km', mass: '6.39 × 10²³ kg', period: '687 dias', day: '24 h 37 min', temp: '−125 / +20°C', moons: '2', gravity: '3.7 m/s²', atmos: 'Fina (CO₂ 95%)' },
      moonList: [
        { name: 'Fobos', dist: '9 376 km', period: '7.7 horas', r: '11 km' },
        { name: 'Deimos', dist: '23 458 km', period: '30.3 horas', r: '6 km' },
      ],
      facts: [
        'Lar do Olympus Mons, o maior vulcão do Sistema Solar (21 km de altura).',
        'Um dia marciano (sol) dura 24 h e 37 min — quase igual ao terrestre.',
        'As suas duas luas foram provavelmente asteroides capturados.',
        'Evidências de antigas redes fluviais foram descobertas na superfície.',
      ],
      compare: { size: 0.53, gravity: 0.38, distance: 1.52, period: 1.88 },
    },
    {
      id: 'jupiter', name: 'Júpiter', color: '#c88b3a', textureFile: 'jupiter_2048.jpg',
      displayR: 10, orbitR: 115, period: 4333,
      info: { dist: '5.20 UA', radius: '69 911 km', mass: '1.90 × 10²⁷ kg', period: '11.9 anos', day: '9 h 56 min', temp: '−108°C', moons: '95', gravity: '24.8 m/s²', atmos: 'H₂ 90%, He 10%' },
      moonList: [
        { name: 'Io', dist: '421 700 km', period: '1.8 dias', r: '1 822 km' },
        { name: 'Europa', dist: '671 000 km', period: '3.6 dias', r: '1 561 km' },
        { name: 'Ganímedes', dist: '1 070 400 km', period: '7.2 dias', r: '2 634 km' },
        { name: 'Calisto', dist: '1 882 700 km', period: '16.7 dias', r: '2 410 km' },
      ],
      facts: [
        'O maior planeta: cabem 1 321 Terras no seu interior.',
        'A Grande Mancha Vermelha é uma tempestade com mais de 300 anos de registos.',
        'Ganímedes é maior do que o planeta Mercúrio.',
        'Europa pode ter um oceano de água líquida sob a sua crosta gelada.',
      ],
      compare: { size: 11.2, gravity: 2.53, distance: 5.2, period: 11.86 },
    },
    {
      id: 'saturn', name: 'Saturno', color: '#e4d191', textureFile: 'saturn_2048.jpg',
      displayR: 8.5, orbitR: 150, period: 10759, hasRings: true,
      info: { dist: '9.58 UA', radius: '58 232 km', mass: '5.68 × 10²⁶ kg', period: '29.5 anos', day: '10 h 33 min', temp: '−178°C', moons: '146', gravity: '10.4 m/s²', atmos: 'H₂ 96%, He 3%' },
      moonList: [
        { name: 'Titã', dist: '1 221 870 km', period: '15.9 dias', r: '2 575 km' },
        { name: 'Réia', dist: '527 068 km', period: '4.5 dias', r: '764 km' },
        { name: 'Jápeto', dist: '3 560 820 km', period: '79.3 dias', r: '736 km' },
        { name: 'Encélado', dist: '238 020 km', period: '1.4 dias', r: '252 km' },
      ],
      facts: [
        'Os anéis estendem-se até 282 000 km, mas têm apenas ~1 km de espessura.',
        'É o planeta menos denso do Sistema Solar — flutuaria na água.',
        'Titã tem lagos de metano líquido e uma atmosfera espessa de azoto.',
        'Encélado expulsa géiseres de água que alimentam o anel E de Saturno.',
      ],
      compare: { size: 9.45, gravity: 1.07, distance: 9.58, period: 29.46 },
    },
    {
      id: 'uranus', name: 'Urano', color: '#7de8e8', textureFile: 'uranus_2048.jpg',
      displayR: 6, orbitR: 185, period: 30687,
      info: { dist: '19.2 UA', radius: '25 362 km', mass: '8.68 × 10²⁵ kg', period: '84 anos', day: '17 h 14 min', temp: '−220°C', moons: '27', gravity: '8.7 m/s²', atmos: 'H₂, He, CH₄ (azul-esverdeado)' },
      moonList: [
        { name: 'Titânia', dist: '435 910 km', period: '8.7 dias', r: '789 km' },
        { name: 'Oberão', dist: '583 520 km', period: '13.5 dias', r: '761 km' },
        { name: 'Umbriel', dist: '266 000 km', period: '4.1 dias', r: '585 km' },
        { name: 'Ariel', dist: '191 020 km', period: '2.5 dias', r: '579 km' },
      ],
      facts: [
        'Rota de lado — o eixo está inclinado 98° em relação ao plano orbital.',
        'As suas luas têm nomes de personagens de Shakespeare e Alexander Pope.',
        'Registou −224°C, os ventos mais frios do Sistema Solar.',
        'Possui 13 anéis estreitos, descobertos por ocultação estelar em 1977.',
      ],
      compare: { size: 4.01, gravity: 0.89, distance: 19.2, period: 84 },
    },
    {
      id: 'neptune', name: 'Neptuno', color: '#5b86e5', textureFile: 'neptune_2048.jpg',
      displayR: 5.5, orbitR: 220, period: 60190,
      info: { dist: '30.1 UA', radius: '24 622 km', mass: '1.02 × 10²⁶ kg', period: '165 anos', day: '16 h 6 min', temp: '−218°C', moons: '16', gravity: '11.2 m/s²', atmos: 'H₂, He, CH₄ (azul profundo)' },
      moonList: [
        { name: 'Tritão', dist: '354 759 km', period: '−5.9 dias', r: '1 353 km' },
        { name: 'Proteu', dist: '117 647 km', period: '1.1 dias', r: '210 km' },
        { name: 'Nereida', dist: '5 513 400 km', period: '360 dias', r: '170 km' },
      ],
      facts: [
        'Ventos de até 2 100 km/h — os mais rápidos do Sistema Solar.',
        'Tritão orbita ao contrário e aproxima-se lentamente; desintegrará em ~3,6 Ga.',
        'Foi o único planeta descoberto por previsão matemática, antes de ser observado.',
        'A Grande Mancha Escura (1989) desapareceu em poucos anos, ao contrário de Júpiter.',
      ],
      compare: { size: 3.88, gravity: 1.14, distance: 30.1, period: 165 },
    },
  ];

  const SUN = {
    name: 'Sol', color: '#ffd700',
    info: { type: 'Estrela G2V', radius: '696 340 km', temp: '5 500°C (superfície)', age: '4,6 mil M anos', gravity: '274 m/s²' },
    facts: [
      'Contém 99,86% de toda a massa do Sistema Solar.',
      'A luz do Sol demora ~8 minutos e 20 segundos a chegar à Terra.',
      'Converte ~4 milhões de toneladas de matéria em energia por segundo por fusão nuclear.',
      'Daqui a ~5 mil milhões de anos, expandirá para gigante vermelha, engolindo Mercúrio e Vénus.',
    ],
  };

  /* ── Comets (real, clickable). Orbit params (a,b,inc,phase,speed) are
     scene-decorative; info/facts are factual. ── */
  const COMETS = [
    {
      id: 'halley', name: 'Halley (1P/Halley)', color: '#bfe3ff',
      a: 300, b: 120, inc: 0.55, phase: 0.0, speed: 0.00055, tailLen: 95,
      info: { type: 'Cometa periódico', period: '76 anos', perihelion: '0,59 UA', aphelion: '35 UA', nucleus: '15 × 8 km', composition: 'Gelo, poeira, CO₂', origin: 'Nuvem de Oort (tipo Halley)', lastSeen: '1986', nextSeen: '2061' },
      facts: [
        'O cometa mais famoso — observado desde, pelo menos, 240 a.C.',
        'Foi o primeiro cometa cujo retorno foi previsto (por Edmond Halley, em 1705).',
        'A sonda Giotto (ESA) fotografou o seu núcleo de perto em 1986.',
        'Origina as chuvas de meteoros das Eta Aquáridas (Maio) e Oriónidas (Outubro).',
      ],
    },
    {
      id: 'halebopp', name: 'Hale-Bopp (C/1995 O1)', color: '#dbe6ff',
      a: 460, b: 150, inc: 0.9, phase: 1.7, speed: 0.00028, tailLen: 130,
      info: { type: 'Cometa de longo período', period: '~2 530 anos', perihelion: '0,91 UA', nucleus: '~60 km', composition: 'Gelo, poeira (duas caudas distintas)', origin: 'Nuvem de Oort', lastSeen: '1997', nextSeen: '~4385' },
      facts: [
        'Um dos cometas mais brilhantes do século XX — visível a olho nu durante 18 meses.',
        'O seu núcleo, com ~60 km, é dos maiores alguma vez medidos.',
        'Exibiu claramente duas caudas: uma de poeira (amarelada) e outra de iões (azul).',
      ],
    },
    {
      id: 'neowise', name: 'NEOWISE (C/2020 F3)', color: '#ffe7c0',
      a: 540, b: 130, inc: 1.25, phase: 3.3, speed: 0.00022, tailLen: 120,
      info: { type: 'Cometa de longo período', period: '~6 800 anos', perihelion: '0,29 UA', nucleus: '~5 km', composition: 'Gelo, poeira', origin: 'Nuvem de Oort', lastSeen: '2020', nextSeen: '~8800' },
      facts: [
        'O cometa mais brilhante visível do hemisfério norte desde o Hale-Bopp.',
        'Descoberto pelo telescópio espacial NEOWISE (NASA) em Março de 2020.',
        'Mostrou uma cauda de sódio, um fenómeno raro registado em poucos cometas.',
      ],
    },
    {
      id: 'encke', name: 'Encke (2P/Encke)', color: '#cfe0c8',
      a: 150, b: 70, inc: 0.3, phase: 4.7, speed: 0.0013, tailLen: 55,
      info: { type: 'Cometa periódico', period: '3,3 anos', perihelion: '0,34 UA', aphelion: '4,1 UA', nucleus: '~4,8 km', composition: 'Gelo, poeira', origin: 'Família de Júpiter', lastSeen: '2023', nextSeen: '2027' },
      facts: [
        'Tem o período orbital conhecido mais curto de qualquer cometa: apenas 3,3 anos.',
        'Está associado à chuva de meteoros das Táuridas.',
        'O segundo cometa a ter o seu regresso previsto, depois do Halley.',
      ],
    },
    {
      id: 'churyumov', name: '67P/Churyumov–Gerasimenko', color: '#c9c4b8',
      a: 210, b: 95, inc: 0.18, phase: 2.4, speed: 0.0009, tailLen: 60,
      info: { type: 'Cometa periódico', period: '6,4 anos', perihelion: '1,24 UA', aphelion: '5,7 UA', nucleus: '~4,3 km (bilobado)', composition: 'Gelo, poeira, compostos orgânicos', origin: 'Família de Júpiter', lastSeen: '2021', nextSeen: '2028' },
      facts: [
        'O primeiro cometa onde uma sonda entrou em órbita e pousou um módulo.',
        'A missão Rosetta (ESA) orbitou-o e o módulo Philae pousou no núcleo em 2014.',
        'Tem forma de "pato de borracha", com dois lóbulos ligados por um pescoço.',
      ],
    },
  ];

  /* ── Large/named asteroids (clickable, orbit within the belt). ── */
  const BIG_ASTEROIDS = [
    { id: 'ceres', name: 'Ceres', color: '#9fa3a8', orbitR: 99, displayR: 1.7,
      info: { type: 'Planeta anão', dist: '2,77 UA', radius: '473 km', period: '4,6 anos', day: '9 horas', moons: '0', composition: 'Rocha, gelo de água' },
      facts: ['O maior objeto da cintura de asteroides e o único planeta anão da cintura.', 'Contém cerca de um terço de toda a massa da cintura.', 'A sonda Dawn (NASA) orbitou-o entre 2015 e 2018, revelando depósitos de sais brilhantes.'] },
    { id: 'vesta', name: 'Vesta', color: '#c8bda6', orbitR: 92, displayR: 1.2,
      info: { type: 'Asteroide (protoplaneta)', dist: '2,36 UA', radius: '263 km', period: '3,6 anos', day: '5,3 horas', composition: 'Rocha basáltica' },
      facts: ['O segundo corpo mais massivo da cintura e, por vezes, visível a olho nu.', 'Visitado pela sonda Dawn (NASA) em 2011–2012.', 'Muitos meteoritos HED encontrados na Terra têm origem em Vesta.'] },
    { id: 'pallas', name: 'Pallas', color: '#a6a29a', orbitR: 106, displayR: 1.1,
      info: { type: 'Asteroide', dist: '2,77 UA', radius: '256 km', period: '4,6 anos', day: '7,8 horas', composition: 'Silicatos' },
      facts: ['O terceiro maior asteroide, com uma órbita muito inclinada (~35°).', 'Foi o segundo asteroide a ser descoberto, em 1802.'] },
    { id: 'hygiea', name: 'Hígia', color: '#8f9298', orbitR: 112, displayR: 1.0,
      info: { type: 'Asteroide', dist: '3,14 UA', radius: '217 km', period: '5,6 anos', day: '13,8 horas', composition: 'Carbonáceo escuro' },
      facts: ['O quarto maior objeto da cintura e possivelmente quase esférico.', 'Poderá vir a ser reclassificado como planeta anão.'] },
  ];

  /* ── Earth satellites (clickable: ISS, Hubble). ── */
  const SATELLITES = [
    { id: 'iss', name: 'Estação Espacial Internacional', color: 0xffffff, dist: 5.1, inc: 0.9, speed: 0.05,
      info: { type: 'Estação espacial', dist: '~420 km', period: '92 minutos', speed: '27 600 km/h', crew: '7 tripulantes' },
      facts: ['O maior objeto humano em órbita — visível a olho nu como um ponto brilhante.', 'Dá uma volta à Terra a cada ~92 minutos (16 amanheceres por dia).', 'Habitada continuamente desde Novembro de 2000.'] },
    { id: 'hubble', name: 'Telescópio Espacial Hubble', color: 0xcfd6e0, dist: 5.6, inc: 0.45, speed: 0.044,
      info: { type: 'Telescópio espacial', dist: '~540 km', period: '95 minutos', launch: '1990', operator: 'NASA / ESA' },
      facts: ['Em órbita desde 1990, revolucionou a astronomia moderna.', 'As suas imagens ajudaram a medir a idade e a expansão do Universo.', 'Foi reparado e atualizado por missões tripuladas dos vaivéns espaciais.'] },
  ];

  /* ── Module state ── */
  let _renderer   = null;
  let _scene      = null;
  let _camera     = null;
  let _raf        = null;
  let _mounted    = false;
  let _container  = null;

  /* Planet meshes */
  let _sunMesh    = null;
  let _planetMeshes = [];   /* parallel to PLANETS */
  let _angles     = PLANETS.map(() => Math.random() * Math.PI * 2);

  /* Camera orbit */
  let _camTheta   = 0.3;
  let _camPhi     = 1.1;
  let _camDist    = 280;
  let _camDistT   = 280;
  let _camThetaT  = 0.3;
  let _camPhiT    = 1.1;
  let _camFocusX  = 0;
  let _camFocusY  = 0;
  let _camFocusZ  = 0;
  let _camFocusXT = 0;
  let _camFocusYT = 0;
  let _camFocusZT = 0;

  /* Animation */
  let _speed   = 1;          /* dias simulados por segundo */
  let _paused  = false;
  let _simT    = Date.now();  /* data simulada (ms) — arranca nas posições reais de hoje */
  let _lastFrame = 0;
  let _follow  = null;        /* {i,x,z} — última posição do planeta seguido */
  let _orbitLines    = [];
  let _orbitsVisible = true;
  let _moons         = [];     /* clickable moon meshes: {mesh, planetIdx, angle, dist, speed, color, data} */
  let _selMoon       = null;
  let _selBody       = null;    /* body object backing the tabbed panel (planet/sun/comet/asteroid/satellite) */
  let _earthClouds   = null;   /* Earth cloud shell (toggleable) */
  let _cloudsOn      = true;
  let _earthDN       = null;   /* Earth day/night shader uniforms */
  let _earthMesh     = null;
  let _comets        = [];     /* [{ data, head, ion, dust, angle, ... }] */
  let _beltPoints    = null;   /* rotating asteroid-belt Points */
  let _asteroids     = [];     /* named clickable asteroids: {mesh, data, angle, orbitR, speed} */
  let _satellites    = [];     /* Earth satellites: {mesh, data, angle, dist, inc, speed} */
  let _glowTex       = null;   /* shared soft radial-glow texture (coma, etc.) */
  let _sunCorona     = null;
  let _cine          = null;
  let _kuiper        = null;
  let _sky           = null;   /* background sky: Milky Way glow + catalogue stars */
  let _maxAniso      = 8;       /* GPU max anisotropy → sharper planet textures */

  /* Earth day/night: blend day + night (city lights) textures by the angle to
     the Sun (at the origin). World-space normal so it works with tilt + spin. */
  /* ── Materiais (dez/2026). O Sol está na origem: a direção da luz em cada
     ponto é −posição. As cores vêm só das texturas (antes multiplicavam-se pela
     cor do cartão: Marte ficava vermelho-vivo e Saturno mostarda). ── */
  const WORLD_VERT = `
    varying vec3 vN; varying vec3 vP; varying vec2 vUv;
    void main(){ vUv = uv; vN = normalize(mat3(modelMatrix) * normal); vec4 w = modelMatrix * vec4(position, 1.0); vP = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`;
  const PLANET_FRAG = `
    uniform sampler2D map; uniform sampler2D ringMap; uniform vec3 base, air, centre, axis; uniform float hasMap, bump, hasRing, ringIn, ringOut, soft, hover, airPow;
    uniform vec2 texel; varying vec3 vN; varying vec3 vP; varying vec2 vUv;
    float lum(vec2 u){ vec3 c = texture2D(map, u).rgb; return dot(c, vec3(0.3, 0.59, 0.11)); }
    void main(){
      vec3 n = normalize(vN), L = normalize(-vP), V = normalize(cameraPosition - vP);
      vec3 c = mix(base, texture2D(map, vUv).rgb, hasMap);
      float ng = dot(n, L); vec3 nb = n;
      if (bump > 0.0 && hasMap > 0.5) {                   /* crateras: a própria textura serve de relevo */
        vec3 E = normalize(cross(axis, n) + vec3(1e-5)), N = cross(n, E);
        nb = normalize(n - (E * (lum(vUv + vec2(texel.x, 0.0)) - lum(vUv - vec2(texel.x, 0.0))) + N * (lum(vUv + vec2(0.0, texel.y)) - lum(vUv - vec2(0.0, texel.y)))) * bump);
      }
      float d = smoothstep(-soft, 1.0, dot(nb, L)) * smoothstep(-soft, soft + 0.02, ng);
      if (hasRing > 0.5) {                                 /* sombra dos anéis no planeta */
        float t = dot(centre - vP, axis) / dot(L, axis);
        float q = (length(vP + L * t - centre) - ringIn) / (ringOut - ringIn);
        if (t > 0.0 && q > 0.0 && q < 1.0) d *= 1.0 - 0.8 * texture2D(ringMap, vec2(q, 0.5)).a;
      }
      float mu = max(dot(n, V), 0.0);
      vec3 col = c * (d * 1.12 * mix(0.62, 1.0, pow(mu, 0.45)) + 0.045 + hover * 0.25);
      col += air * pow(1.0 - mu, airPow) * (0.04 + smoothstep(-0.25, 0.5, ng)) * 0.9;   /* atmosfera no limbo */
      gl_FragColor = vec4(col, 1.0);
      #include <colorspace_fragment>
    }`;
  /* anéis: iluminados pelo Sol, com a sombra do planeta, e translúcidos contra a luz */
  const RING_FRAG = `
    uniform sampler2D map; uniform vec3 centre, axis; uniform float R; varying vec3 vN; varying vec3 vP; varying vec2 vUv;
    void main(){
      vec4 t = texture2D(map, vUv); vec3 L = normalize(-vP), V = normalize(cameraPosition - vP);
      vec3 q = centre - vP; float along = dot(q, L), off = length(q - L * along);
      float sh = along > 0.0 ? smoothstep(R * 0.97, R * 1.03, off) : 1.0;
      float same = step(0.0, dot(axis, L) * dot(axis, V));
      vec3 c = pow(t.rgb, vec3(0.75)) * vec3(1.55, 1.42, 1.22) * mix(0.55, 1.0, same);
      gl_FragColor = vec4(c * (0.05 + sh * 1.15), min(1.0, t.a * 1.15));
      #include <colorspace_fragment>
    }`;
  /* superfície do Sol: a textura a ferver devagar e o bordo mais escuro e alaranjado */
  const SUN_FRAG = `
    uniform sampler2D map; uniform float time, hasMap; varying vec3 vN; varying vec3 vP; varying vec2 vUv;
    void main(){
      vec2 w = vec2(sin(vUv.y * 34.0 + time * 0.35), cos(vUv.x * 42.0 - time * 0.30)) * 0.0035;
      vec3 a = texture2D(map, vUv + w + vec2(time * 0.0007, 0.0)).rgb, b = texture2D(map, vUv * vec2(2.0, 1.0) - w.yx - vec2(time * 0.0011, 0.0)).rgb;
      vec3 c = mix(vec3(1.0, 0.72, 0.25), a * 0.75 + a * b * 1.1, hasMap);
      float mu = max(dot(normalize(vN), normalize(cameraPosition - vP)), 0.0);
      gl_FragColor = vec4(c * mix(vec3(0.62, 0.30, 0.10), vec3(1.65, 1.5, 1.25), pow(mu, 0.55)), 1.0);
      #include <colorspace_fragment>
    }`;
  /* coroa: um plano virado para a câmara, com raios que mudam devagar */
  const CORONA_FRAG = `
    uniform float time; varying vec2 vUv;
    float h(float n){ return fract(sin(n) * 43758.5453); }
    float n1(float x){ float i = floor(x), f = fract(x); f = f*f*(3.0-2.0*f); return mix(h(mod(i, 64.0)), h(mod(i + 1.0, 64.0)), f); }
    void main(){
      vec2 p = (vUv - 0.5) * 2.0; float r = length(p) / 0.16;       /* 1 = superfície do Sol */
      if (r < 0.9) discard;
      float a = (atan(p.y, p.x) / 6.2831853 + 0.5) * 64.0;
      float ray = 0.55 + 0.45 * n1(a + time * 0.10) + 0.30 * (n1(a * 2.0 - time * 0.16) - 0.5);
      float g = pow(1.0 / r, 3.2) * 0.85 + pow(1.0 / r, 1.7) * 0.20 * ray;
      g *= smoothstep(6.2, 2.0, r);
      gl_FragColor = vec4(mix(vec3(1.0, 0.36, 0.08), vec3(1.0, 0.86, 0.55), smoothstep(2.6, 1.0, r)), g);
      #include <colorspace_fragment>
    }`;
  /* limbo de cada mundo: cor da atmosfera e quão fina é */
  const AIR = { mercury: [0x000000, 3], venus: [0xffdf9e, 2.2], mars: [0xff9a66, 3.4], jupiter: [0xffcf9a, 3], saturn: [0xffe6b0, 3], uranus: [0x9ff4ff, 2.4], neptune: [0x5f93ff, 2.4] };
  function _planetMat(p) {
    const a = AIR[p.id] || [0, 3], px = new THREE.DataTexture(new Uint8Array([0, 0, 0, 0]), 1, 1); px.needsUpdate = true;
    return new THREE.ShaderMaterial({ vertexShader: WORLD_VERT, fragmentShader: PLANET_FRAG, uniforms: {
      map: { value: px }, ringMap: { value: px }, base: { value: new THREE.Color(p.color) }, air: { value: new THREE.Color(a[0]) }, airPow: { value: a[1] },
      centre: { value: new THREE.Vector3() }, axis: { value: new THREE.Vector3(0, 1, 0) }, hasMap: { value: 0 }, bump: { value: 0 }, hasRing: { value: 0 },
      ringIn: { value: 1 }, ringOut: { value: 2 }, soft: { value: p.rocky ? .03 : .14 }, hover: { value: 0 }, texel: { value: new THREE.Vector2(1 / 1024, 1 / 512) } } });
  }

  /* Respect the user's reduced-motion preference (app setting or OS).
     When reduced, planets hold position/spin but the scene still renders
     and stays fully interactive (drag, zoom, selection). */
  function _reducedMotion() {
    return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }
  /* Quality factor (1 = full; lower on small / low-end devices) → fewer belt
     rocks + stars and a capped pixel ratio, so it stays fluid on phones. */
  function _quality() {
    const small = Math.min(window.innerWidth, window.innerHeight) < 720;
    const lowMem = navigator.deviceMemory && navigator.deviceMemory <= 4;
    const lowCpu = navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4;
    if (small && (lowMem || lowCpu)) return 0.35;
    if (small) return 0.5;
    if (lowMem || lowCpu) return 0.72;
    return 1;
  }
  let _q = 1;
  function _pixelRatio() { return Math.min(window.devicePixelRatio || 1, _q < 0.5 ? 1.25 : 1.75); }
  let _sel     = null;    /* index | 'sun' | null */
  let _curTab  = 'overview';

  /* Drag state */
  let _dragging = false;
  let _lastX    = 0;
  let _lastY    = 0;

  /* Label overlays */
  let _labelEls   = [];   /* HTML divs, parallel to PLANETS + sun */
  let _sunLabelEl = null;
  let _hovered    = null; /* index | 'sun' | null */
  let _autoOpenDone = false;

  /* ═════════════════════════════ LOAD THREE ═════════════════════════ */
  function _loadScript(src) {
    return new Promise((resolve, reject) => {
      if (document.querySelector(`script[src="${src}"]`)) { resolve(); return; }
      const s = Object.assign(document.createElement('script'), { src });
      s.onload = resolve; s.onerror = reject;
      document.head.appendChild(s);
    });
  }

  /* ═════════════════════════════ MOUNT ══════════════════════════════ */
  async function mount(container) {
    _container = container;
    container.innerHTML = `
      <div class="ex-solar-wrap">
        <div class="ex-solar-viewport" id="ss-viewport"></div>
        <div class="ex-solar-loading" id="ss-loading">
          <div class="ex-loading-spinner"></div>
          <div class="ex-solar-loading-txt">A inicializar Sistema Solar 3D…</div>
        </div>
        <nav class="ss-nav" id="ss-nav" aria-label="Corpos do Sistema Solar">
          <button data-body="sun" style="--c:#ffb340"><i></i>Sol</button>
          ${PLANETS.map((p, i) => `<button data-body="${i}" style="--c:${p.color}"><i></i>${p.name}</button>`).join('')}
        </nav>
        <div class="ss-date" id="ss-date">
          <span class="ss-date-lbl">Posições a</span>
          <b id="ss-date-val">—</b>
          <button id="ss-today" hidden>Hoje</button>
        </div>
        <div class="ex-solar-controls">
          <button class="ex-solar-btn" id="ss-slower" title="Mais lento">⏪</button>
          <button class="ex-solar-btn" id="ss-pause"  title="Pausar/Continuar">⏸</button>
          <span  class="ex-solar-speed" id="ss-speed">1 dia/s</span>
          <button class="ex-solar-btn" id="ss-faster" title="Mais rápido">⏩</button>
          <button class="ex-solar-btn" id="ss-reset"  title="Repor">↺</button>
          <div class="ex-solar-divider"></div>
          <button class="ex-solar-btn active" id="ss-orbits" title="Mostrar/ocultar órbitas">🛰</button>
          <button class="ex-solar-btn active" id="ss-clouds" title="Nuvens da Terra">☁</button>
          <div class="ex-solar-divider"></div>
          <button class="ex-solar-btn" id="ss-zoom-out" title="Afastar">−</button>
          <button class="ex-solar-btn" id="ss-zoom-in"  title="Aproximar">+</button>
        </div>
        <div class="ex-solar-panel" id="ss-panel">
          <button class="ex-solar-panel-close" id="ss-panel-close" title="Fechar">✕</button>
          <div class="ex-solar-panel-header" id="ss-panel-header"></div>
          <div class="ex-solar-panel-tabs" id="ss-panel-tabs">
            <button class="ex-solar-panel-tab active" data-tab="overview">Geral</button>
            <button class="ex-solar-panel-tab" data-tab="moons">Luas</button>
            <button class="ex-solar-panel-tab" data-tab="exploration">Exploração</button>
            <button class="ex-solar-panel-tab" data-tab="facts">Curiosidades</button>
            <button class="ex-solar-panel-tab" data-tab="compare">Comparar</button>
          </div>
          <div class="ex-solar-panel-body" id="ss-panel-body"></div>
        </div>
        <div class="ex-solar-hint" id="ss-hint">Escolhe um planeta em cima ou clica num corpo · Arrasta para rodar · Roda do rato para aproximar</div>
        <div class="ex-solar-credit">Texturas: <a href="https://www.solarsystemscope.com/textures/" target="_blank" rel="noopener">Solar System Scope</a> · Via Láctea: <a href="https://www.eso.org/public/images/eso0932a/" target="_blank" rel="noopener">ESO/S. Brunier</a> · CC BY 4.0 · Estrelas: Yale BSC5</div>
      </div>`;

    _mounted = true;
    _wireControls(container);
    _wirePanelTabs(container);

    try {
      await _loadScript(THREE_CDN);
    } catch (e) {
      document.getElementById('ss-loading').innerHTML = `
        <div class="ex-error-icon">⚠</div>
        <div class="ex-error-msg">Erro ao carregar Three.js.</div>`;
      return;
    }

    _buildScene(container);
    _buildLabels(container);
    document.getElementById('ss-loading')?.remove();
    _wirePointer(container);
    _wireHover(container);
    _start();

    /* Neutral start — nothing selected. A gentle cinematic camera drift
       (handled in the animation tick while _sel === null) makes it feel alive
       without auto-selecting any body. */
  }

  function resume() { if (!_raf && _mounted) _start(); }

  function stop() {
    if (_raf) { cancelAnimationFrame(_raf); _raf = null; }
    /* Labels are inside ex-sub which goes display:none — no explicit cleanup needed */
  }

  /* ═════════════════════════════ SCENE ══════════════════════════════ */
  function _buildScene(container) {
    const viewport = container.querySelector('#ss-viewport');
    const W = viewport.clientWidth  || 800;
    const H = viewport.clientHeight || 600;
    _orbitLines = [];   /* reset so re-mounts don't keep stale orbit refs */
    _earthDN = null; _earthMesh = null; _sunCorona = null;
    _comets = []; _asteroids = []; _satellites = []; _beltPoints = null; _sky = null;

    /* Renderer */
    _q = _quality();
    _renderer = new THREE.WebGLRenderer({ antialias: _q >= 0.7, alpha: false });
    _renderer.setPixelRatio(_pixelRatio());
    _renderer.setSize(W, H);
    _renderer.setClearColor(0x000005, 1);
    _cine = window.GLCinema ? GLCinema.create(THREE, _renderer) : null;   /* brilho do Sol, cometas e estrelas */
    try { _maxAniso = _renderer.capabilities.getMaxAnisotropy() || 8; } catch (_) {}
    viewport.appendChild(_renderer.domElement);

    /* Scene */
    _scene = new THREE.Scene();

    /* Space background — the real Milky Way (ESO/S.Brunier panorama, CC BY 4.0)
       in two layers so it stays sharp at any zoom: the diffuse glow (stars
       removed, tools/space/build-glow.py) and the catalogue stars as crisp
       points (tools/space/build-bgstars.mjs). See _buildSky. */
    _scene.background = new THREE.Color(0x020308);
    _buildSky();

    /* Lighting — neutral mid-ambient + non-decaying point sun so outer planets stay legible */
    _scene.add(new THREE.AmbientLight(0x404050, 1.4));
    const sunLight = new THREE.PointLight(0xfff5e0, 2.9, 0, 0);
    sunLight.position.set(0, 0, 0);
    _scene.add(sunLight);

    /* Camera */
    _camera = new THREE.PerspectiveCamera(55, W / H, 0.5, 3000);
    _updateCamera();

    /* Sun — textured surface (CC BY 4.0); falls back to flat gold if it fails. */
    const sunGeo  = new THREE.SphereGeometry(8, 48, 48);
    const sunMat = new THREE.ShaderMaterial({ vertexShader: WORLD_VERT, fragmentShader: SUN_FRAG, uniforms: { map: { value: null }, time: { value: 0 }, hasMap: { value: 0 } } });
    new THREE.TextureLoader().load(SUN_TEX, tex => {
      if (THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
      tex.wrapS = THREE.RepeatWrapping; tex.anisotropy = _maxAniso; sunMat.uniforms.map.value = tex; sunMat.uniforms.hasMap.value = 1;
    }, undefined, () => {});
    _sunMesh = new THREE.Mesh(sunGeo, sunMat);
    _scene.add(_sunMesh);

    /* Orbit lines */
    const orbitMat = new THREE.LineBasicMaterial({ color: 0x334466, transparent: true, opacity: 0.4 });
    PLANETS.forEach(p => {
      const pts = [];
      for (let i = 0; i <= 128; i++) {
        const a = (i / 128) * Math.PI * 2;
        pts.push(new THREE.Vector3(Math.cos(a) * p.orbitR, 0, Math.sin(a) * p.orbitR));
      }
      const orbitGeo = new THREE.BufferGeometry().setFromPoints(pts);
      const loop = new THREE.LineLoop(orbitGeo, orbitMat);
      loop.visible = _orbitsVisible;
      _orbitLines.push(loop);
      _scene.add(loop);
    });

    /* Real axial tilts (degrees) — gives the planets and rings a believable
       3D pose instead of a flat plane. Uranus famously rolls on its side. */
    const AXIAL_TILT = {
      mercury: 0.03, venus: 177.4, earth: 23.4, mars: 25.2,
      jupiter: 3.1, saturn: 26.7, uranus: 97.8, neptune: 28.3,
    };

    /* Planet meshes */
    const loader = new THREE.TextureLoader();
    _planetMeshes = PLANETS.map(p => {
      const geo = new THREE.SphereGeometry(p.displayR, 72, 48);
      const mat = _planetMat(p);
      loader.load(
        TEX_BASE + p.textureFile,
        tex => {
          if (THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
          tex.wrapS = THREE.RepeatWrapping; tex.anisotropy = _maxAniso;
          const u = mat.uniforms; u.map.value = tex; u.hasMap.value = 1; u.texel.value.set(1 / tex.image.width, 1 / tex.image.height);
          if (p.rocky) u.bump.value = 2.6;
        },
        undefined,
        () => {}
      );
      const mesh = new THREE.Mesh(geo, mat);
      /* Apply axial tilt about the Z axis so rotation + rings look correct. */
      mesh.rotation.z = (AXIAL_TILT[p.id] || 0) * Math.PI / 180;
      _scene.add(mesh);
      mat.uniforms.axis.value.set(0, 1, 0).applyQuaternion(mesh.quaternion);
      mat.uniforms.centre.value = mesh.position;   /* a mesma referência: acompanha a órbita */

      /* Earth gets a soft blue atmosphere shell + a toggleable cloud layer. */
      if (p.id === 'earth') {
        /* Clouds: white-on-black texture used as map + alphaMap so only the
           clouds show. Hidden until the texture loads (avoids a white shell). */
        const cloudMat = new THREE.MeshLambertMaterial({ transparent: true, opacity: 0.92, depthWrite: false });
        _earthClouds = new THREE.Mesh(new THREE.SphereGeometry(p.displayR * 1.025, 48, 48), cloudMat);
        _earthClouds.visible = false;
        new THREE.TextureLoader().load('assets/planets/earth-clouds.jpg', tex => {
          if (THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
          tex.anisotropy = _maxAniso; cloudMat.map = tex; cloudMat.alphaMap = tex; cloudMat.needsUpdate = true;
          _earthClouds.visible = _cloudsOn;
        }, undefined, () => {});
        mesh.add(_earthClouds);

        /* Terra: a mesma superfície dos globos (relevo, mar, luzes das cidades) */
        const em = EarthSurface.material(THREE, { dayNight: 1 }), u = em.uniforms;
        u.axis.value.set(0, 1, 0).applyQuaternion(mesh.quaternion);
        EarthSurface.load(THREE, false, _maxAniso).then(t => {
          if (!t.day) return;
          u.dayTexture.value = u.prevDayTexture.value = t.day; if (t.lights) u.nightTexture.value = t.lights; if (t.relief) u.reliefTexture.value = t.relief;
          mesh.material = em; _earthDN = { sunDir: u.sunDirection }; _earthMesh = mesh;
        });
      }

      /* Saturn rings — tilt with the planet so they read as a 3D ring system. */
      if (p.hasRings) {
        const inner = p.displayR * 1.28, outer = p.displayR * 2.35;
        const ringGeo = new THREE.RingGeometry(inner, outer, 160);
        /* Remap UVs radially so the ring texture's gradient (inner→outer gaps,
           Cassini division) maps across the ring's width. */
        const pos = ringGeo.attributes.position, uv = ringGeo.attributes.uv, v3 = new THREE.Vector3();
        for (let i = 0; i < pos.count; i++) {
          v3.fromBufferAttribute(pos, i);
          uv.setXY(i, (v3.length() - inner) / (outer - inner), 0.5);
        }
        const u = mat.uniforms;
        const ringMat = new THREE.ShaderMaterial({ vertexShader: WORLD_VERT, fragmentShader: RING_FRAG, side: THREE.DoubleSide, transparent: true, depthWrite: false,
          uniforms: { map: { value: u.ringMap.value }, centre: { value: mesh.position }, axis: u.axis, R: { value: p.displayR } } });
        u.ringIn.value = inner; u.ringOut.value = outer;
        new THREE.TextureLoader().load(RING_TEX, tex => {
          if (THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
          tex.anisotropy = _maxAniso; ringMat.uniforms.map.value = u.ringMap.value = tex; u.hasRing.value = 1;
        }, undefined, () => {});
        const ring = new THREE.Mesh(ringGeo, ringMat);
        ring.rotation.x = Math.PI / 2;   /* lie in the planet's equatorial plane */
        mesh.add(ring);                   /* inherits the planet's axial tilt */
      }

      return mesh;
    });

    /* Asteroid belt between Mars and Jupiter + named clickable asteroids. */
    _buildAsteroidBelt(PLANETS);
    _buildNamedAsteroids();

    /* Clickable major moons orbiting their planets. */
    _buildMoons();

    /* Satellites orbiting Earth (ISS, Hubble + decorative GPS/geo ring). */
    _buildSatellites();

    /* Subtle Sun corona (additive shell that gently pulses) + comets. */
    _buildSunCorona();
    _buildComets();

    /* ResizeObserver */
    new ResizeObserver(() => {
      if (!_renderer || !_camera) return;
      const el = container.querySelector('#ss-viewport');
      if (!el) return;
      const w = el.clientWidth, h = el.clientHeight;
      _camera.aspect = w / h;
      _camera.updateProjectionMatrix();
      _renderer.setSize(w, h);
    }).observe(viewport);
  }

  /* Soft radial-gradient texture (white core → transparent) reused for comet
     comae, sun glow and nebulae. Generated once, on a small canvas. */
  function _glowTexture() {
    if (_glowTex) return _glowTex;
    const s = 64, cv = document.createElement('canvas');
    cv.width = cv.height = s;
    const ctx = cv.getContext('2d');
    const g = ctx.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(0.25, 'rgba(255,255,255,0.55)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, s, s);
    _glowTex = new THREE.CanvasTexture(cv);
    return _glowTex;
  }

  /* Asteroid belt between Mars and Jupiter — denser, with size/colour variation,
     a believable vertical spread and a clear (Kirkwood-style) inner/outer falloff.
     Stored so it rotates slowly in the animation loop. */
  function _buildAsteroidBelt(PLANETS) {
    const mars = PLANETS.find(p => p.id === 'mars');
    const jup  = PLANETS.find(p => p.id === 'jupiter');
    if (!mars || !jup) return;
    /* A cintura real é quase vazia: milhões de corpos, mas separados por
       milhões de km. Vista de fora lê-se como uma poeira ténue — por isso
       pontos pequenos e suaves (não pedregulhos), mais densos no meio e
       com as lacunas de Kirkwood como faixas mais pobres. */
    _beltPoints = _dustRing(mars.orbitR + 6, jup.orbitR - 8, Math.round(9000 * _q), 3.5, [[0.78, 0.72, 0.62], [0.62, 0.58, 0.52], [0.86, 0.8, 0.7]], 0.6, 0.6, true);
    _scene.add(_beltPoints);
    /* Cintura de Kuiper — para lá de Neptuno: gelada, larga e ainda mais ténue */
    const nep = PLANETS.find(p => p.id === 'neptune');
    _kuiper = _dustRing(nep.orbitR + 18, nep.orbitR + 75, Math.round(7000 * _q), 14, [[0.62, 0.72, 0.86], [0.55, 0.62, 0.74], [0.75, 0.8, 0.9]], 1.1, 0.45, false);
    _scene.add(_kuiper);
  }

  /* Céu de fundo na orientação verdadeira: a cena usa a eclíptica (x → equinócio,
     −z → 90° de longitude, y → polo norte da eclíptica), por isso a Via Láctea
     aparece inclinada ~60°, como no céu. Galáctico → equatorial (J2000) →
     eclíptico (ε = 23,4393°). */
  const _GAL_EQ = [   /* equatorial → galáctico (J2000); a transposta faz o inverso */
    [-0.0548755604, -0.8734370902, -0.4838350155],
    [ 0.4941094279, -0.4448296300,  0.7469822445],
    [-0.8676661490, -0.1980763734,  0.4559837762]];
  const _EPS = 23.4393 * Math.PI / 180;
  function _galToScene(gx, gy, gz) {
    const M = _GAL_EQ;
    const qx = M[0][0] * gx + M[1][0] * gy + M[2][0] * gz;
    const qy = M[0][1] * gx + M[1][1] * gy + M[2][1] * gz;
    const qz = M[0][2] * gx + M[1][2] * gy + M[2][2] * gz;
    const ey = qy * Math.cos(_EPS) + qz * Math.sin(_EPS), ez = -qy * Math.sin(_EPS) + qz * Math.cos(_EPS);
    return [qx, ez, -ey];
  }
  /* cena → galáctico, como mat3 (colunas = imagem de cada eixo da cena) */
  function _sceneToGalMat() {
    const cols = [[1, 0, 0], [0, 1, 0], [0, 0, 1]].map(([sx, sy, sz]) => {
      const ex = sx, ey = -sz, ez = sy;
      const qx = ex, qy = ey * Math.cos(_EPS) - ez * Math.sin(_EPS), qz = ey * Math.sin(_EPS) + ez * Math.cos(_EPS);
      const M = _GAL_EQ;
      return [0, 1, 2].map(r => M[r][0] * qx + M[r][1] * qy + M[r][2] * qz);
    });
    return new THREE.Matrix3().set(cols[0][0], cols[1][0], cols[2][0], cols[0][1], cols[1][1], cols[2][1], cols[0][2], cols[1][2], cols[2][2]);
  }
  function _bvColor(bv) {
    const T = [[-0.3, 0.62, 0.72, 1], [0, 0.8, 0.86, 1], [0.3, 0.94, 0.95, 1], [0.6, 1, 0.95, 0.86], [1, 1, 0.84, 0.64], [1.5, 1, 0.72, 0.46], [2, 1, 0.62, 0.36]];
    if (bv <= T[0][0]) return T[0].slice(1);
    for (let i = 1; i < T.length; i++) if (bv <= T[i][0]) {
      const a = T[i - 1], b = T[i], k = (bv - a[0]) / (b[0] - a[0]);
      return [a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, a[3] + (b[3] - a[3]) * k];
    }
    return T[T.length - 1].slice(1);
  }
  /* Duas camadas que acompanham a câmara:
     • brilho difuso da Via Láctea (panorama ESO sem estrelas) numa esfera; o
       shader calcula (l, b) por píxel, por isso não há costura nem distorção;
     • estrelas do catálogo (BSC5 + CNS3 até V 7) como pontos nítidos. */
  function _buildSky() {
    const scene = _scene;
    _sky = new THREE.Group(); _sky.renderOrder = -20;
    scene.add(_sky);
    const sky = _sky;
    new THREE.TextureLoader().load(_q >= 0.72 ? 'assets/space/milkyway-glow-4k.webp' : 'assets/space/milkyway-glow-2k.webp', tex => {
      if (_sky !== sky) { tex.dispose(); return; }
      if (THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
      tex.generateMipmaps = false; tex.minFilter = THREE.LinearFilter; tex.wrapS = THREE.RepeatWrapping;
      const mat = new THREE.ShaderMaterial({
        uniforms: { tGlow: { value: tex }, uToGal: { value: _sceneToGalMat() }, uK: { value: 1.3 } },
        vertexShader: `varying vec3 vDir; void main() { vDir = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
        fragmentShader: `uniform sampler2D tGlow; uniform mat3 uToGal; uniform float uK; varying vec3 vDir;
          void main() {
            vec3 g = normalize(uToGal * vDir);
            float l = atan(g.y, g.x), b = asin(clamp(g.z, -1.0, 1.0));
            vec2 uv = vec2(0.5 - l / 6.28318531, 0.5 + b / 3.14159265);
            gl_FragColor = vec4(texture2D(tGlow, uv).rgb * uK, 1.0);
            #include <tonemapping_fragment>
            #include <colorspace_fragment>
          }`,
        side: THREE.BackSide, depthWrite: false, depthTest: false,
      });
      const m = new THREE.Mesh(new THREE.SphereGeometry(2500, 48, 24), mat);
      m.renderOrder = -20; m.frustumCulled = false;
      sky.add(m);
    }, undefined, () => {});
    fetch('assets/space/bgstars.bin').then(r => r.ok ? r.arrayBuffer() : Promise.reject(r.status)).then(buf => {
      if (_sky !== sky) return;
      const dv = new DataView(buf), N = buf.byteLength / 8, R = 2400;
      const pos = new Float32Array(N * 3), col = new Float32Array(N * 3), mag = new Float32Array(N);
      for (let i = 0; i < N; i++) {
        const o = i * 8, v = _galToScene(dv.getInt16(o, true) / 32767, dv.getInt16(o + 2, true) / 32767, dv.getInt16(o + 4, true) / 32767);
        pos[i * 3] = v[0] * R; pos[i * 3 + 1] = v[1] * R; pos[i * 3 + 2] = v[2] * R;
        mag[i] = (dv.getUint8(o + 6) - 40) / 20;
        const c = _bvColor(dv.getUint8(o + 7) / 100 - 0.5);
        col[i * 3] = c[0]; col[i * 3 + 1] = c[1]; col[i * 3 + 2] = c[2];
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
      geo.setAttribute('aMag', new THREE.BufferAttribute(mag, 1));
      const mat = new THREE.ShaderMaterial({
        uniforms: { uPR: { value: _renderer.getPixelRatio() } },
        vertexShader: `attribute float aMag; attribute vec3 color; uniform float uPR; varying vec3 vCol; varying float vA;
          void main() {
            float s = clamp(7.0 - aMag, 0.0, 8.5);
            vA = clamp(0.22 + s * 0.17, 0.22, 1.0);
            vCol = color;
            gl_PointSize = (1.8 + s * 0.6 + max(0.0, 1.5 - aMag) * 1.8) * uPR;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }`,
        fragmentShader: `varying vec3 vCol; varying float vA;
          void main() {
            vec2 p = gl_PointCoord * 2.0 - 1.0; float d2 = dot(p, p);
            if (d2 > 1.0) discard;
            float a = (exp(-d2 * 8.0) + exp(-d2 * 2.5) * 0.2) * vA;
            gl_FragColor = vec4(vCol * a * 1.6, a);
            #include <colorspace_fragment>
          }`,
        transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      });
      const pts = new THREE.Points(geo, mat);
      pts.frustumCulled = false; pts.renderOrder = -10;
      sky.add(pts);
    }).catch(() => {});
  }

  function _dustRing(rMin, rMax, N, thick, palette, size, opacity, kirkwood) {
    const pos = new Float32Array(N * 3), col = new Float32Array(N * 3);
    let n = 0;
    while (n < N) {
      const t = (Math.random() + Math.random() + Math.random()) / 3;      /* núcleo mais denso */
      if (kirkwood && ((t > 0.27 && t < 0.31) || (t > 0.58 && t < 0.61)) && Math.random() < 0.8) continue;
      const r = rMin + t * (rMax - rMin), a = Math.random() * Math.PI * 2;
      const h = (Math.random() + Math.random() - 1) * thick * (0.5 + t);
      pos[n * 3] = Math.cos(a) * r; pos[n * 3 + 1] = h; pos[n * 3 + 2] = Math.sin(a) * r;
      const c = palette[(Math.random() * palette.length) | 0], k = 0.55 + Math.random() * 0.45;
      col[n * 3] = c[0] * k; col[n * 3 + 1] = c[1] * k; col[n * 3 + 2] = c[2] * k;
      n++;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    return new THREE.Points(geo, new THREE.PointsMaterial({ size, map: _dotTexture(), vertexColors: true, transparent: true, opacity,
      sizeAttenuation: true, depthWrite: false, alphaTest: 0.02 }));
  }

  /* ponto redondo com bordo suave (os PointsMaterial sem textura são quadrados) */
  let _dotTex = null;
  function _dotTexture() {
    if (_dotTex) return _dotTex;
    const s = 32, cv = document.createElement('canvas');
    cv.width = cv.height = s;
    const ctx = cv.getContext('2d'), g = ctx.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
    g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.45, 'rgba(255,255,255,.85)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, s, s);
    _dotTex = new THREE.CanvasTexture(cv);
    return _dotTex;
  }

  /* Named asteroids (Ceres, Vesta…) as small clickable bodies in the belt. */
  function _buildNamedAsteroids() {
    _asteroids = [];
    BIG_ASTEROIDS.forEach(a => {
      const geo = new THREE.SphereGeometry(a.displayR, 16, 16);
      const mat = new THREE.MeshPhongMaterial({ color: a.color, emissive: new THREE.Color(a.color).multiplyScalar(0.2), shininess: 6 });
      const mesh = new THREE.Mesh(geo, mat);
      _scene.add(mesh);
      _asteroids.push({ mesh, data: a, angle: Math.random() * Math.PI * 2, orbitR: a.orbitR, speed: 0.0004 + Math.random() * 0.0003 });
    });
  }

  /* Earth satellites: ISS + Hubble (clickable) plus a decorative geostationary
     ring and a small GPS cluster. They are attached to the Earth mesh so they
     follow it around its orbit. */
  function _buildSatellites() {
    _satellites = [];
    const earthIdx = PLANETS.findIndex(p => p.id === 'earth');
    const earth = _planetMeshes[earthIdx];
    if (!earth) return;
    const R = PLANETS[earthIdx].displayR;

    SATELLITES.forEach(s => {
      const mesh = _buildSatModel(s);
      _scene.add(mesh);
      _satellites.push({ mesh, data: s, angle: Math.random() * Math.PI * 2, dist: s.dist, inc: s.inc, speed: s.speed });
    });

    /* Decorative geostationary ring (thin line in Earth's equatorial plane). */
    const geoPts = [];
    for (let i = 0; i <= 96; i++) {
      const a = (i / 96) * Math.PI * 2;
      geoPts.push(new THREE.Vector3(Math.cos(a) * R * 1.9, 0, Math.sin(a) * R * 1.9));
    }
    const ring = new THREE.LineLoop(
      new THREE.BufferGeometry().setFromPoints(geoPts),
      new THREE.LineBasicMaterial({ color: 0x66aaff, transparent: true, opacity: 0.35 }),
    );
    earth.add(ring);

    /* Constellation of small satellites on inclined orbits (GPS-like) — actual
       mini-sat models rather than dots. Attached to Earth so they follow it. */
    for (let i = 0; i < 14; i++) {
      const a = Math.random() * Math.PI * 2, inc = (Math.random() - 0.5) * 1.1, r = R * (2.1 + Math.random() * 0.5);
      const mini = _buildMiniSat();
      mini.position.set(Math.cos(a) * r, Math.sin(inc) * r * 0.7, Math.sin(a) * r);
      earth.add(mini);
    }
  }

  /* A small but recognisable satellite model (so ISS/Hubble don't read as
     little moons): a body with gold solar panels, plus an invisible hit-sphere
     for easy clicking. The group carries userData.satId. */
  function _buildSatModel(s) {
    const g = new THREE.Group();
    const panelMat = new THREE.MeshBasicMaterial({ color: 0x2b6cb0, side: THREE.DoubleSide });

    if (s.id === 'hubble') {
      /* Cylindrical telescope body + open aperture + two small wings. */
      const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 1.0, 18), new THREE.MeshBasicMaterial({ color: 0xcdd3dd }));
      tube.rotation.z = Math.PI / 2; g.add(tube);
      const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.27, 0.1, 18), new THREE.MeshBasicMaterial({ color: 0x1b1f2a }));
      rim.rotation.z = Math.PI / 2; rim.position.x = 0.5; g.add(rim);
      [-1, 1].forEach(sgn => {
        const wing = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.85), panelMat);
        wing.position.z = sgn * 0.5; g.add(wing);
      });
    } else {
      /* ISS: silver central trusses + four long gold solar arrays. */
      const body = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.3, 0.3), new THREE.MeshBasicMaterial({ color: 0xe7edf6 }));
      g.add(body);
      const truss = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 2.0), new THREE.MeshBasicMaterial({ color: 0xb8c0cc }));
      g.add(truss);
      [-0.75, -0.25, 0.25, 0.75].forEach(z => {
        const panel = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.42), new THREE.MeshBasicMaterial({ color: 0xffc861, side: THREE.DoubleSide }));
        panel.position.z = z; g.add(panel);
      });
    }

    /* Invisible, larger sphere makes the tiny model easy to hover/click. */
    const hit = new THREE.Mesh(new THREE.SphereGeometry(0.85, 8, 8),
      new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }));
    g.add(hit);

    g.scale.setScalar(0.62);          /* smaller, less moon-like */
    g.rotation.set(0.4, 0.6, 0);      /* a pleasant fixed attitude */
    g.userData.satId = s.id;
    return g;
  }

  /* A tiny decorative satellite (body + two solar wings) for the surrounding
     constellation — recognisable as a mini-sat rather than a bare dot. */
  function _buildMiniSat() {
    const g = new THREE.Group();
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.1, 0.1), new THREE.MeshBasicMaterial({ color: 0xdfe6f0 }));
    g.add(body);
    [-1, 1].forEach(sgn => {
      const panel = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.12), new THREE.MeshBasicMaterial({ color: 0x6aa6e6, side: THREE.DoubleSide }));
      panel.position.x = sgn * 0.2; g.add(panel);
    });
    g.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI);
    return g;
  }

  /* Build small clickable moons orbiting each planet (from its moonList). */
  const _MOON_COLOR = { 'Io': 0xe6d27a, 'Europa': 0xeae6dc, 'Lua': 0xcfd2d6, 'Titã': 0xd9a441, 'Tritão': 0xc8d6e6 };
  function _buildMoons() {
    _moons = [];
    PLANETS.forEach((p, pi) => {
      (p.moonList || []).forEach((m, k) => {
        const color = _MOON_COLOR[m.name] || 0xc2c7cf;
        const mr = Math.max(0.5, Math.min(1.6, p.displayR * 0.16));
        const geo = new THREE.SphereGeometry(mr, 20, 20);
        const mat = new THREE.MeshPhongMaterial({ color, emissive: new THREE.Color(color).multiplyScalar(0.15), shininess: 8 });
        /* Earth's Moon gets the real lunar texture (CC BY 4.0). */
        if (m.name === 'Lua') {
          new THREE.TextureLoader().load('assets/planets/moon.jpg', tex => {
            if (THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
            tex.anisotropy = _maxAniso; mat.map = tex; mat.color.set(0xffffff); mat.needsUpdate = true;
          }, undefined, () => {});
        }
        const mesh = new THREE.Mesh(geo, mat);
        _scene.add(mesh);
        _moons.push({
          mesh, planetIdx: pi, data: m, color,
          angle: Math.random() * Math.PI * 2,
          dist:  p.displayR * 1.7 + k * (p.displayR * 0.5 + 1.4),
          speed: 0.012 + k * 0.004,
        });
      });
    });
  }

  /* Soft additive corona around the Sun — gently pulses (subtle solar activity). */
  function _buildSunCorona() {
    /* 100 de lado: o raio 8 do Sol é 0,16 do meio-lado (ver CORONA_FRAG) */
    _sunCorona = new THREE.Mesh(new THREE.PlaneGeometry(100, 100), new THREE.ShaderMaterial({ vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: CORONA_FRAG, uniforms: { time: { value: 0 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    _sunCorona.raycast = () => {};
    _scene.add(_sunCorona);
  }

  /* Detailed comets: each has a glowing coma (sprite), a solid nucleus, a
     straight blue ion tail and a wider, slightly fanned pale dust tail — both
     pointing anti-sunward. The nucleus mesh is clickable (userData.cometId). */
  function _buildComets() {
    _comets = [];
    const glow = _glowTexture();
    COMETS.forEach(c => {
      const col = new THREE.Color(c.color);

      /* Nucleus (clickable) */
      const head = new THREE.Mesh(
        new THREE.SphereGeometry(1.0, 14, 14),
        new THREE.MeshBasicMaterial({ color: col }),
      );
      head.userData.cometId = c.id;
      _scene.add(head);

      /* Coma: soft additive glow sprite around the nucleus. */
      const coma = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, color: col, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false }));
      coma.scale.setScalar(7);
      head.add(coma);

      const ionN = Math.round(c.tailLen * 0.6);
      const dustN = Math.round(c.tailLen * 0.9);
      const ionGeo = new THREE.BufferGeometry();
      ionGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(ionN * 3), 3));
      const ion = new THREE.Points(ionGeo, new THREE.PointsMaterial({ map: _dotTexture(), color: 0x8fc4ff, size: 1.4, transparent: true, opacity: 0.6, sizeAttenuation: true, blending: THREE.AdditiveBlending, depthWrite: false }));

      const dustGeo = new THREE.BufferGeometry();
      dustGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(dustN * 3), 3));
      const dust = new THREE.Points(dustGeo, new THREE.PointsMaterial({ map: _dotTexture(), color: 0xf3e6c8, size: 1.9, transparent: true, opacity: 0.42, sizeAttenuation: true, blending: THREE.AdditiveBlending, depthWrite: false }));

      _scene.add(ion); _scene.add(dust);
      _comets.push({ data: c, head, coma, ion, dust, ionN, dustN, angle: c.phase, a: c.a, b: c.b, inc: c.inc, speed: c.speed, tailLen: c.tailLen });
    });
  }

  /* ═════════════════════════════ CAMERA ═════════════════════════════ */
  function _updateCamera() {
    if (!_camera) return;
    const x = _camDist * Math.sin(_camPhi) * Math.sin(_camTheta) + _camFocusX;
    const y = _camDist * Math.cos(_camPhi) + _camFocusY;
    const z = _camDist * Math.sin(_camPhi) * Math.cos(_camTheta) + _camFocusZ;
    _camera.position.set(x, y, z);
    _camera.lookAt(_camFocusX, _camFocusY, _camFocusZ);
  }

  function _focusPlanet(idx) {
    const p = PLANETS[idx];
    const mesh = _planetMeshes[idx];
    if (!mesh) return;
    _camFocusXT = mesh.position.x;
    _camFocusYT = 0;
    _camFocusZT = mesh.position.z;
    _camDistT   = p.displayR * 8;
    /* chega pelo lado do dia, com a noite a espreitar: ~55° do Sol, pelo lado mais perto da vista atual */
    const sun = Math.atan2(-mesh.position.x, -mesh.position.z), turn = a => Math.atan2(Math.sin(a - _camTheta), Math.cos(a - _camTheta));
    const a1 = turn(sun + .95), a2 = turn(sun - .95);
    _camThetaT = _camTheta + (Math.abs(a1) < Math.abs(a2) ? a1 : a2);
  }

  function _focusSun() {
    _camFocusXT = 0; _camFocusYT = 0; _camFocusZT = 0;
    _camDistT   = 50;
  }

  function _focusVec(x, y, z, dist) {
    _camFocusXT = x; _camFocusYT = y; _camFocusZT = z;
    _camDistT = dist;
  }

  /* ═════════════════════════════ ANIMATION ══════════════════════════ */
  const _MS_DAY = 86400000;
  function _syncAngles() {
    const d = new Date(_simT);
    PLANETS.forEach((p, i) => {
      if (typeof SkyAstro !== 'undefined' && SkyAstro.helio) {
        const h = SkyAstro.helio(p.id, d);
        _angles[i] = Math.atan2(h.y, h.x);
      } else {
        _angles[i] = (_simT / _MS_DAY) / p.period * Math.PI * 2;
      }
    });
  }

  const _MESES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
  let _dateShown = '';
  function _updateDate() {
    const d = new Date(_simT), txt = `${d.getDate()} ${_MESES[d.getMonth()]} ${d.getFullYear()}`;
    if (txt === _dateShown || !_container) return;
    _dateShown = txt;
    const el = _container.querySelector('#ss-date-val');
    if (el) el.textContent = txt;
    const off = Math.abs(_simT - Date.now()) > 1.5 * _MS_DAY;
    const btn = _container.querySelector('#ss-today');
    if (btn) btn.hidden = !off;
    _container.querySelector('#ss-date')?.classList.toggle('is-now', !off);
    if (_selBody && _curTab === 'overview' && PLANETS.includes(_selBody)) _renderLive(_container);
  }

  /* distância real ao Sol e à Terra na data simulada (UA) */
  function _liveDist(p) {
    if (typeof SkyAstro === 'undefined' || !SkyAstro.helio) return null;
    const d = new Date(_simT), h = SkyAstro.helio(p.id, d), e = SkyAstro.helio('earth', d);
    const sun = Math.hypot(h.x, h.y, h.z);
    const earth = p.id === 'earth' ? null : Math.hypot(h.x - e.x, h.y - e.y, h.z - e.z);
    return { sun, earth };
  }
  function _renderLive(container) {
    const el = container.querySelector('#ss-live');
    const p = _selBody;
    if (!el || !p) return;
    const L = _liveDist(p);
    if (!L) { el.remove(); return; }
    const km = ua => (ua * 149.598).toLocaleString('pt-PT', { maximumFractionDigits: ua < 2 ? 1 : 0 }) + ' milhões de km';
    const light = ua => { const m = ua * 499.005 / 60; return m < 60 ? `${Math.round(m)} min` : `${Math.floor(m / 60)} h ${Math.round(m % 60)} min`; };
    el.innerHTML = `
      <div class="ss-live-hd">Nesta data</div>
      <div class="ss-live-row"><span>Distância ao Sol</span><b>${L.sun.toLocaleString('pt-PT', { maximumFractionDigits: 2 })} UA</b><small>${km(L.sun)}</small></div>
      ${L.earth != null ? `<div class="ss-live-row"><span>Distância à Terra</span><b>${km(L.earth)}</b><small>a luz demora ${light(L.earth)}</small></div>` : ''}`;
  }

  function _start() {
    _lastFrame = 0;
    function tick() {
      _raf = requestAnimationFrame(tick);
      if (!_renderer || !_scene || !_camera) return;

      /* Tempo simulado: _speed dias por segundo real (parado em pausa ou
         com movimento reduzido). As longitudes vêm dos elementos orbitais da
         JPL (SkyAstro.helio), por isso a configuração é a verdadeira para a
         data mostrada; as distâncias ao Sol é que estão comprimidas. */
      const animate = !_paused && !_reducedMotion();
      const nowMs = performance.now();
      const dt = _lastFrame ? Math.min(0.1, (nowMs - _lastFrame) / 1000) : 0;
      _lastFrame = nowMs;
      if (animate) _simT += dt * _speed * 86400000;
      /* movimentos decorativos (rotação, luas, cometas) ficam limitados para
         não estroboscopar quando a data corre a anos por segundo */
      const _vs = Math.min(_speed, 20);
      _syncAngles();
      _updateDate();
      PLANETS.forEach((p, i) => {
        const mesh = _planetMeshes[i];
        if (mesh) {
          mesh.position.x = Math.cos(_angles[i]) * p.orbitR;
          mesh.position.z = -Math.sin(_angles[i]) * p.orbitR;   /* sentido direto visto do norte */
          /* Spin about the planet's own (tilted) axis, preserving axial tilt. */
          if (animate) mesh.rotateY(0.002 * _vs);
        }
      });

      /* Position moons around their (now-moved) planets. */
      for (const mo of _moons) {
        const pm = _planetMeshes[mo.planetIdx];
        if (!pm) continue;
        if (animate) mo.angle += mo.speed * _vs * 0.1;
        mo.mesh.position.set(
          pm.position.x + Math.cos(mo.angle) * mo.dist,
          pm.position.y + Math.sin(mo.angle) * mo.dist * 0.18,
          pm.position.z + Math.sin(mo.angle) * mo.dist,
        );
      }

      /* Earth day/night: sun sits at the origin, so the direction to the Sun
         from Earth is simply -position. Update the shader's sun vector. */
      if (_earthDN && _earthMesh) {
        _earthDN.sunDir.value.set(-_earthMesh.position.x, -_earthMesh.position.y, -_earthMesh.position.z).normalize();
      }

      const t = performance.now() * 0.001;

      /* Subtle solar activity: corona gently breathes in scale + opacity. */
      if (_sunCorona) {
        _sunCorona.quaternion.copy(_camera.quaternion);
        _sunCorona.material.uniforms.time.value = _sunMesh.material.uniforms.time.value = _reducedMotion() ? 0 : t;
      }

      /* Asteroid belt slowly precesses (visible only when animating). */
      if (_beltPoints && animate) _beltPoints.rotation.y += 0.00012 * _vs;
      if (_kuiper && animate) _kuiper.rotation.y += 0.00002 * _vs;

      /* Named asteroids orbit within the belt. */
      for (const as of _asteroids) {
        if (animate) { as.angle += as.speed * _vs; as.mesh.rotateY(0.004 * _vs); }
        as.mesh.position.set(Math.cos(as.angle) * as.orbitR, Math.sin(as.angle * 1.7) * 2, Math.sin(as.angle) * as.orbitR);
      }

      /* Earth satellites orbit the (now-moved) Earth on inclined planes. */
      if (_satellites.length) {
        const ei = PLANETS.findIndex(p => p.id === 'earth');
        const em = _planetMeshes[ei];
        if (em) {
          for (const s of _satellites) {
            if (animate) s.angle += s.speed * _vs;
            const cx = Math.cos(s.angle) * s.dist;
            const cz = Math.sin(s.angle) * s.dist;
            s.mesh.position.set(
              em.position.x + cx,
              em.position.y + Math.sin(s.angle) * s.dist * Math.sin(s.inc),
              em.position.z + cz * Math.cos(s.inc),
            );
          }
        }
      }

      /* Comets: glide along inclined ellipses; ion tail straight anti-sunward,
         dust tail wider and slightly fanned. Both fade with distance. */
      for (const cm of _comets) {
        if (animate) cm.angle += cm.speed * _vs;
        const a = cm.angle;
        const hx = Math.cos(a) * cm.a;
        const hz = Math.sin(a) * cm.b;
        const hy = Math.sin(a) * cm.a * cm.inc;
        cm.head.position.set(hx, hy, hz);
        const dir = cm.head.position.clone().normalize();   /* anti-sunward */
        /* Ion tail — narrow, straight. */
        const ip = cm.ion.geometry.attributes.position;
        for (let k = 0; k < cm.ionN; k++) {
          const f = k / cm.ionN;
          ip.setXYZ(k,
            hx + dir.x * f * cm.tailLen + (Math.random() - 0.5) * f * 3,
            hy + dir.y * f * cm.tailLen + (Math.random() - 0.5) * f * 3,
            hz + dir.z * f * cm.tailLen + (Math.random() - 0.5) * f * 3);
        }
        ip.needsUpdate = true;
        /* Dust tail — shorter, wider, curved opposite the motion direction. */
        const dp = cm.dust.geometry.attributes.position;
        const tang = new THREE.Vector3(-Math.sin(a) * cm.a, Math.cos(a) * cm.a * cm.inc, Math.cos(a) * cm.b).normalize();
        for (let k = 0; k < cm.dustN; k++) {
          const f = k / cm.dustN;
          dp.setXYZ(k,
            hx + dir.x * f * cm.tailLen * 0.8 - tang.x * f * cm.tailLen * 0.25 + (Math.random() - 0.5) * f * 6,
            hy + dir.y * f * cm.tailLen * 0.8 - tang.y * f * cm.tailLen * 0.25 + (Math.random() - 0.5) * f * 6,
            hz + dir.z * f * cm.tailLen * 0.8 - tang.z * f * cm.tailLen * 0.25 + (Math.random() - 0.5) * f * 6);
        }
        dp.needsUpdate = true;
      }

      /* Cinematic idle drift: while nothing is selected (and the user isn't
         dragging), slowly orbit the camera so the scene feels alive. */
      if (_sel === null && !_dragging && animate) {
        _camThetaT += 0.0006;
      }

      /* A câmara acompanha o planeta escolhido: o deslocamento do planeta é
         somado ao foco atual e ao alvo (com um lerp simples, a anos por
         segundo a câmara ficava para trás e acabava dentro do Sol) */
      if (typeof _sel === 'number' && _planetMeshes[_sel]) {
        const pp = _planetMeshes[_sel].position;
        if (_follow && _follow.i === _sel) {
          const dx = pp.x - _follow.x, dz = pp.z - _follow.z;
          _camFocusX += dx; _camFocusZ += dz; _camFocusXT += dx; _camFocusZT += dz;
        }
        _follow = { i: _sel, x: pp.x, z: pp.z };
      } else _follow = null;

      /* Lerp camera towards target */
      const lf = 0.06;
      _camDist   += (_camDistT   - _camDist)   * lf;
      _camTheta  += (_camThetaT  - _camTheta)  * lf;
      _camPhi    += (_camPhiT    - _camPhi)    * lf;
      _camFocusX += (_camFocusXT - _camFocusX) * lf;
      _camFocusY += (_camFocusYT - _camFocusY) * lf;
      _camFocusZ += (_camFocusZT - _camFocusZ) * lf;
      _updateCamera();
      _updateLabels();
      if (_sky) _sky.position.copy(_camera.position);

      if (_cine) _cine.render(_scene, _camera, { ao: 0, bloom: .5, thr: .86, vig: .1, sat: 1.04, con: 1.02 }); else _renderer.render(_scene, _camera);
    }
    _raf = requestAnimationFrame(tick);
  }

  /* ═════════════════════════════ LABELS ════════════════════════════ */
  function _buildLabels(container) {
    const viewport = container.querySelector('#ss-viewport');
    if (!viewport) return;
    _labelEls = PLANETS.map(p => {
      const el = document.createElement('div');
      el.className = 'ss-planet-label';
      el.textContent = p.name;
      el.dataset.idx = PLANETS.indexOf(p);
      el.style.setProperty('--c', p.color);
      viewport.appendChild(el);
      return el;
    });
    _sunLabelEl = document.createElement('div');
    _sunLabelEl.className = 'ss-planet-label ss-sun-label';
    _sunLabelEl.textContent = 'Sol';
    _sunLabelEl.style.setProperty('--c', '#ffb340');
    viewport.appendChild(_sunLabelEl);
  }

  function _updateLabels() {
    if (!_camera || !_renderer) return;
    const canvas = _renderer.domElement;
    const W = canvas.clientWidth  || canvas.width;
    const H = canvas.clientHeight || canvas.height;

    const project = (wx, wy, wz) => {
      const v = new THREE.Vector3(wx, wy, wz).project(_camera);
      return {
        x: (v.x * 0.5 + 0.5) * W,
        y: (-v.y * 0.5 + 0.5) * H,
        behind: v.z > 1,
      };
    };

    /* etiquetas que se sobrepõem: fica a do planeta escolhido/sob o rato e
       depois a do maior (os interiores amontoam-se na vista geral) */
    const placed = [];
    const order = PLANETS.map((p, i) => i).sort((a, b) =>
      ((_sel === b || _hovered === b) - (_sel === a || _hovered === a)) || PLANETS[b].displayR - PLANETS[a].displayR);
    order.forEach(i => {
      const p = PLANETS[i], el = _labelEls[i], mesh = _planetMeshes[i];
      if (!el || !mesh) return;
      const sc = project(mesh.position.x, mesh.position.y + p.displayR * 1.5, mesh.position.z);
      if (sc.behind) { el.style.display = 'none'; return; }
      el.style.display = '';
      el.style.left = sc.x + 'px';
      el.style.top  = sc.y + 'px';
      const w = p.name.length * 6.5 + 12, box = [sc.x - w / 2, sc.y - 14, sc.x + w / 2, sc.y];
      const hit = placed.some(b => box[0] < b[2] && box[2] > b[0] && box[1] < b[3] && box[3] > b[1]);
      if (!hit) placed.push(box);
      el.style.opacity = hit ? '0' : '';
      el.classList.toggle('hov', _hovered === i || _sel === i);
    });

    if (_sunLabelEl && _sunMesh) {
      const sc = project(0, 13, 0);
      if (sc.behind) { _sunLabelEl.style.display = 'none'; }
      else {
        _sunLabelEl.style.display = '';
        _sunLabelEl.style.left = sc.x + 'px';
        _sunLabelEl.style.top  = sc.y + 'px';
      }
    }
  }

  /* Hover: raycasting on pointermove for glow effect */
  function _wireHover(container) {
    const viewport = container.querySelector('#ss-viewport');
    if (!viewport) return;
    viewport.addEventListener('pointermove', e => {
      if (_dragging || !_camera || !_renderer) return;
      const rect = _renderer.domElement.getBoundingClientRect();
      const mouse = new THREE.Vector2(
        ((e.clientX - rect.left)  / rect.width)  * 2 - 1,
        -((e.clientY - rect.top) / rect.height) * 2 + 1,
      );
      const ray = new THREE.Raycaster();
      ray.setFromCamera(mouse, _camera);

      const prevHov = _hovered;

      /* Check sun */
      if (ray.intersectObject(_sunMesh).length) {
        _hovered = 'sun';
        viewport.style.cursor = 'pointer';
      } else {
        const hits = ray.intersectObjects(_planetMeshes, false);
        if (hits.length) {
          _hovered = _planetMeshes.indexOf(hits[0].object);
          viewport.style.cursor = 'pointer';
        } else {
          _hovered = null;
          viewport.style.cursor = '';
        }
      }

      /* Apply/remove emissive glow */
      if (prevHov !== _hovered) {
        _planetMeshes.forEach((m, i) => {
          if (m.material.uniforms.hover) m.material.uniforms.hover.value = _hovered === i ? 1 : 0;
        });
      }
    });
  }

  /* ═════════════════════════════ POINTER ════════════════════════════ */
  function _wirePointer(container) {
    const viewport = container.querySelector('#ss-viewport');
    if (!viewport) return;
    const canvas = () => viewport.querySelector('canvas');

    /* Drag to orbit */
    viewport.addEventListener('mousedown', e => {
      _dragging = true; _lastX = e.clientX; _lastY = e.clientY;
    });
    window.addEventListener('mousemove', e => {
      if (!_dragging) return;
      const dx = e.clientX - _lastX;
      const dy = e.clientY - _lastY;
      _camThetaT += dx * 0.005;
      _camPhiT    = Math.max(0.2, Math.min(Math.PI - 0.2, _camPhiT + dy * 0.005));
      _lastX = e.clientX; _lastY = e.clientY;
    });
    window.addEventListener('mouseup', () => { _dragging = false; });

    /* Touch: one finger orbits, two fingers pinch-to-zoom. */
    let _pinch = 0;
    const _dist2 = e => Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
    viewport.addEventListener('touchstart', e => {
      if (e.touches.length === 1) {
        _dragging = true; _lastX = e.touches[0].clientX; _lastY = e.touches[0].clientY;
      } else if (e.touches.length === 2) {
        _dragging = false; _pinch = _dist2(e);
      }
    }, { passive: true });
    viewport.addEventListener('touchmove', e => {
      if (e.touches.length === 2 && _pinch) {
        const d = _dist2(e);
        _camDistT = Math.max(20, Math.min(600, _camDistT * (_pinch / d)));
        _pinch = d; return;
      }
      if (!_dragging || e.touches.length !== 1) return;
      const dx = e.touches[0].clientX - _lastX;
      const dy = e.touches[0].clientY - _lastY;
      _camThetaT += dx * 0.005;
      _camPhiT    = Math.max(0.2, Math.min(Math.PI - 0.2, _camPhiT + dy * 0.005));
      _lastX = e.touches[0].clientX; _lastY = e.touches[0].clientY;
    }, { passive: true });
    viewport.addEventListener('touchend', e => { _dragging = false; if (e.touches.length < 2) _pinch = 0; });

    /* Scroll to zoom */
    viewport.addEventListener('wheel', e => {
      e.preventDefault();
      _camDistT = Math.max(20, Math.min(600, _camDistT + e.deltaY * 0.3));
    }, { passive: false });

    /* Click: pick planet */
    viewport.addEventListener('click', e => {
      if (_dragging) return;
      const cvs = canvas();
      if (!cvs) return;
      const rect = cvs.getBoundingClientRect();
      const mouse = new THREE.Vector2(
        ((e.clientX - rect.left) / rect.width) * 2 - 1,
        -((e.clientY - rect.top) / rect.height) * 2 + 1,
      );
      const ray = new THREE.Raycaster();
      ray.setFromCamera(mouse, _camera);

      /* Check sun */
      const sunHits = ray.intersectObject(_sunMesh);
      if (sunHits.length) {
        _sel = 'sun';
        _focusSun();
        _openPanel(SUN, container);
        return;
      }

      /* Check moons (small, in front of their planet) */
      if (_moons.length) {
        const moonHits = ray.intersectObjects(_moons.map(m => m.mesh), false);
        if (moonHits.length) {
          const mo = _moons.find(m => m.mesh === moonHits[0].object);
          if (mo) { _openMoonPanel(mo, container); return; }
        }
      }

      /* Check Earth satellites (ISS, Hubble) — models are Groups, so recurse
         and match the hit back to its owning satellite group. */
      if (_satellites.length) {
        const satHits = ray.intersectObjects(_satellites.map(s => s.mesh), true);
        if (satHits.length) {
          let o = satHits[0].object; while (o && o.userData?.satId == null && o.parent) o = o.parent;
          const s = _satellites.find(x => x.mesh === o);
          if (s) {
            _sel = 'other';
            const ei = PLANETS.findIndex(p => p.id === 'earth');
            _focusPlanet(ei);
            _openPanel({ ...s.data, color: '#' + s.data.color.toString(16).padStart(6, '0') }, container);
            return;
          }
        }
      }

      /* Check comets (nucleus meshes) */
      if (_comets.length) {
        const cHits = ray.intersectObjects(_comets.map(c => c.head), false);
        if (cHits.length) {
          const cm = _comets.find(x => x.head === cHits[0].object);
          if (cm) {
            _sel = 'other';
            const h = cm.head.position;
            _focusVec(h.x, h.y, h.z, 90);
            _openPanel(cm.data, container);
            return;
          }
        }
      }

      /* Check named asteroids (Ceres, Vesta…) */
      if (_asteroids.length) {
        const aHits = ray.intersectObjects(_asteroids.map(a => a.mesh), false);
        if (aHits.length) {
          const as = _asteroids.find(x => x.mesh === aHits[0].object);
          if (as) {
            _sel = 'other';
            const p = as.mesh.position;
            _focusVec(p.x, p.y, p.z, 42);
            _openPanel(as.data, container);
            return;
          }
        }
      }

      /* Check planets */
      const planetHits = ray.intersectObjects(_planetMeshes, false);
      if (planetHits.length) {
        const idx = _planetMeshes.indexOf(planetHits[0].object);
        if (idx >= 0) {
          _sel = idx;
          _focusPlanet(idx);
          _openPanel(PLANETS[idx], container);
          return;
        }
      }

      /* Click empty: deselect */
      _sel = null; _selMoon = null; _selBody = null;
      _markNav(container);
      container.querySelector('#ss-panel')?.classList.remove('open');
    });
  }

  /* ═════════════════════════════ CONTROLS ═══════════════════════════ */
  function _wireControls(container) {
    const SPEEDS = [1 / 24, 0.25, 1, 7, 30, 120, 365, 1461];
    const step = dir => {
      let i = SPEEDS.findIndex(v => v >= _speed - 1e-9);
      if (i < 0) i = SPEEDS.length - 1;
      _speed = SPEEDS[Math.max(0, Math.min(SPEEDS.length - 1, i + dir))];
      _updateSpeedLabel(container);
    };
    container.querySelector('#ss-slower').onclick = () => step(-1);
    container.querySelector('#ss-faster').onclick = () => step(1);
    container.querySelector('#ss-today').onclick = () => { _simT = Date.now(); _dateShown = ''; };
    container.querySelector('#ss-nav').addEventListener('click', e => {
      const b = e.target.closest('[data-body]'); if (!b || !_scene) return;
      if (b.dataset.body === 'sun') { _sel = 'sun'; _focusSun(); _openPanel(SUN, container); }
      else { const i = +b.dataset.body; _sel = i; _focusPlanet(i); _openPanel(PLANETS[i], container); }
      _markNav(container);
    });
    container.querySelector('#ss-orbits').onclick = e => {
      _orbitsVisible = !_orbitsVisible;
      _orbitLines.forEach(l => { l.visible = _orbitsVisible; });
      e.currentTarget.classList.toggle('active', _orbitsVisible);
    };
    container.querySelector('#ss-clouds').onclick = e => {
      _cloudsOn = !_cloudsOn;
      if (_earthClouds && _earthClouds.material.map) _earthClouds.visible = _cloudsOn;
      e.currentTarget.classList.toggle('active', _cloudsOn);
    };
    container.querySelector('#ss-zoom-in').onclick  = () => { _camDistT = Math.max(20, _camDistT * 0.7); };
    container.querySelector('#ss-zoom-out').onclick = () => { _camDistT = Math.min(600, _camDistT * 1.4); };
    container.querySelector('#ss-reset').onclick = () => {
      _simT     = Date.now(); _dateShown = '';
      _speed    = 1;
      _camThetaT = 0.3; _camPhiT = 1.1; _camDistT = 280;
      _camFocusXT = 0; _camFocusYT = 0; _camFocusZT = 0;
      _sel = null; _selBody = null;
      container.querySelector('#ss-panel')?.classList.remove('open');
      _markNav(container);
      _updateSpeedLabel(container);
    };
    container.querySelector('#ss-pause').onclick = e => {
      _paused = !_paused;
      e.currentTarget.textContent = _paused ? '▶' : '⏸';
    };
  }

  function _markNav(container) {
    container.querySelectorAll('#ss-nav [data-body]').forEach(b => {
      const on = b.dataset.body === 'sun' ? _sel === 'sun' : +b.dataset.body === _sel;
      b.classList.toggle('on', on); b.setAttribute('aria-pressed', on);
    });
  }

  function _updateSpeedLabel(container) {
    const el = container.querySelector('#ss-speed');
    if (!el) return;
    const v = _speed;
    el.textContent = v < 1 ? `${Math.round(v * 24)} h/s` : v < 7 ? `${v} dia${v > 1 ? 's' : ''}/s` : v < 30 ? `${v / 7} sem./s`
      : v < 365 ? `${v / 30} ${v / 30 > 1 ? 'meses' : 'mês'}/s` : `${+(v / 365).toFixed(1)} ano${v >= 730 ? 's' : ''}/s`;
  }

  /* ═════════════════════════════ PANEL ══════════════════════════════ */
  function _wirePanelTabs(container) {
    container.addEventListener('click', e => {
      const tab = e.target.closest('.ex-solar-panel-tab');
      if (!tab) return;
      container.querySelectorAll('.ex-solar-panel-tab').forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      _curTab = tab.dataset.tab;
      _renderPanelBody(container);
    });
    const closeBtn = container.querySelector('#ss-panel-close');
    if (closeBtn) closeBtn.onclick = () => {
      _sel = null; _selMoon = null; _selBody = null;
      _markNav(container);
      const tabs = container.querySelector('#ss-panel-tabs');
      if (tabs) tabs.style.display = '';   /* restore for next planet/sun */
      container.querySelector('#ss-panel')?.classList.remove('open');
    };
  }

  /* Simple info panel for a clicked moon (no tabs — focuses its planet). */
  function _openMoonPanel(mo, container) {
    _sel = null; _selMoon = mo;
    const hint = container.querySelector('#ss-hint');
    if (hint) hint.style.display = 'none';
    const panel = container.querySelector('#ss-panel');
    if (!panel) return;
    panel.classList.add('open');
    const tabs = container.querySelector('#ss-panel-tabs');
    if (tabs) tabs.style.display = 'none';
    _focusPlanet(mo.planetIdx);   /* bring its planet into view so the moon is visible */
    const planet = PLANETS[mo.planetIdx];
    _renderPanelHeader({ name: mo.data.name, color: '#' + mo.color.toString(16).padStart(6, '0'), info: { type: `Lua de ${planet.name}` } }, container);
    const b = container.querySelector('#ss-panel-body');
    if (b) b.innerHTML = `<div class="ex-solar-overview">
      <div class="ex-solar-info-row"><span class="ex-solar-info-label">Planeta</span><span>${planet.name}</span></div>
      <div class="ex-solar-info-row"><span class="ex-solar-info-label">Distância ao planeta</span><span>${mo.data.dist}</span></div>
      <div class="ex-solar-info-row"><span class="ex-solar-info-label">Período orbital</span><span>${mo.data.period}</span></div>
      <div class="ex-solar-info-row"><span class="ex-solar-info-label">Raio</span><span>${mo.data.r}</span></div>
    </div>`;
  }

  function _openPanel(body, container) {
    _selMoon = null;
    setTimeout(() => _markNav(container), 0);
    _selBody = body;
    const hint = container.querySelector('#ss-hint');
    if (hint) hint.style.display = 'none';
    const panel = container.querySelector('#ss-panel');
    if (!panel) return;
    panel.classList.add('open');
    const tabs = container.querySelector('#ss-panel-tabs');
    if (tabs) tabs.style.display = '';   /* restore tabs (hidden by moon panel) */
    _curTab = 'overview';
    container.querySelectorAll('.ex-solar-panel-tab').forEach(t => t.classList.toggle('active', t.dataset.tab === 'overview'));
    const moonTab    = panel.querySelector('[data-tab="moons"]');
    const compareTab = panel.querySelector('[data-tab="compare"]');
    const explTab    = panel.querySelector('[data-tab="exploration"]');
    if (moonTab)    moonTab.style.display    = body.moonList !== undefined ? '' : 'none';
    if (compareTab) compareTab.style.display = body.compare  !== undefined ? '' : 'none';
    const missionKey = (body === SUN) ? 'sun' : body.id;
    if (explTab)    explTab.style.display    = (MISSIONS[missionKey] ? '' : 'none');
    _renderPanelHeader(body, container);
    _renderPanelBody(container);
  }

  function _renderPanelHeader(body, container) {
    const el = container.querySelector('#ss-panel-header');
    if (!el) return;
    el.innerHTML = `
      <div class="ex-solar-panel-color" style="background:${body.color || '#ffd700'}"></div>
      <div>
        <div class="ex-solar-panel-name">${body.name}</div>
        ${body.info?.type ? `<div class="ex-solar-panel-type">${body.info.type}</div>` : ''}
      </div>`;
  }

  /* Verified space-mission history per body (well-known facts). */
  const MISSIONS = {
    sun: ['SOHO (NASA/ESA) — observatório solar desde 1995', 'Parker Solar Probe (NASA) — a sonda que mais se aproxima da coroa solar', 'Solar Orbiter (ESA/NASA) — imagens de perto, incluindo os polos'],
    mercury: ['Mariner 10 (NASA, 1974–75) — primeiras imagens de perto', 'MESSENGER (NASA) — em órbita 2011–2015', 'BepiColombo (ESA/JAXA) — a caminho, chegada prevista 2026'],
    venus: ['Mariner 2 (NASA, 1962) — 1ª sonda a passar por outro planeta', 'Programa Venera (URSS) — pousagens na superfície nos anos 1970', 'Magellan (NASA) — mapeamento por radar (1990–94)', 'Akatsuki (JAXA) — em órbita desde 2015'],
    earth: ['Milhares de satélites em órbita terrestre', 'Estação Espacial Internacional (ISS) — tripulada desde 2000', 'Programa Apollo — única presença humana fora da Terra (na Lua, 1969–72)'],
    mars: ['Viking 1 e 2 (NASA, 1976) — primeiras pousagens bem-sucedidas', 'Curiosity (NASA) — rover desde 2012', 'Perseverance + helicóptero Ingenuity (NASA) — desde 2021', 'Mars Express (ESA), Hope (EAU), Tianwen-1 (China)'],
    jupiter: ['Pioneer 10/11 e Voyager 1/2 — sobrevoos nos anos 1970', 'Galileo (NASA) — em órbita 1995–2003, com sonda atmosférica', 'Juno (NASA) — em órbita desde 2016', 'JUICE (ESA) e Europa Clipper (NASA) — a caminho das luas geladas'],
    saturn: ['Pioneer 11 e Voyager 1/2 — sobrevoos', 'Cassini–Huygens (NASA/ESA) — em órbita 2004–2017', 'Huygens (ESA) — pousou em Titã em 2005, a pousagem mais distante de sempre'],
    uranus: ['Voyager 2 (NASA, 1986) — a única nave a visitar Urano'],
    neptune: ['Voyager 2 (NASA, 1989) — a única nave a visitar Neptuno'],
    /* Comets */
    halley: ['Giotto (ESA, 1986) — passou a ~600 km do núcleo', '"Armada do Halley": Vega 1/2 (URSS) e Suisei/Sakigake (Japão)'],
    churyumov: ['Rosetta (ESA) — primeira sonda a orbitar um cometa (2014–2016)', 'Philae (ESA) — primeiro módulo a pousar num núcleo cometário (2014)'],
    encke: ['Observado por inúmeras campanhas terrestres e pela sonda Deep Impact (2007)'],
    /* Large asteroids */
    ceres: ['Dawn (NASA) — em órbita 2015–2018, com motor iónico'],
    vesta: ['Dawn (NASA) — em órbita 2011–2012'],
  };

  function _renderPanelBody(container) {
    const bodyEl = container.querySelector('#ss-panel-body');
    if (!bodyEl) return;
    const body = _selBody;
    if (!body) return;

    if (_curTab === 'overview') {
      const LABELS = {
        dist: 'Distância média ao Sol', radius: 'Raio médio', mass: 'Massa',
        period: 'Período orbital', day: 'Duração do dia',
        temp: 'Temperatura', moons: 'Nº de luas', gravity: 'Gravidade superficial',
        atmos: 'Atmosfera', type: 'Tipo', age: 'Idade',
        perihelion: 'Periélio (mín.)', aphelion: 'Afélio (máx.)', nucleus: 'Núcleo',
        composition: 'Composição', origin: 'Origem', lastSeen: 'Última passagem',
        nextSeen: 'Próxima passagem', speed: 'Velocidade', crew: 'Tripulação',
        launch: 'Lançamento', operator: 'Operador',
      };
      const rows = Object.entries(body.info).map(([k, v]) =>
        `<div class="ex-solar-info-row">
           <span class="ex-solar-info-label">${LABELS[k] || k}</span>
           <span>${v}</span>
         </div>`
      ).join('');
      const live = PLANETS.includes(body) ? `<div class="ss-live" id="ss-live"></div>` : '';
      bodyEl.innerHTML = `${live}<div class="ex-solar-overview">${rows}</div>`;
      if (live) _renderLive(container);

    } else if (_curTab === 'moons') {
      if (!body.moonList?.length) {
        bodyEl.innerHTML = `<div class="ex-solar-empty">Este corpo não tem luas conhecidas.</div>`;
        return;
      }
      const items = body.moonList.map(m => `
        <div class="ex-solar-moon-item">
          <div class="ex-solar-moon-name">${m.name}</div>
          <div class="ex-solar-moon-stats">
            <span>Dist: ${m.dist}</span>
            <span>Período: ${m.period}</span>
            <span>Raio: ${m.r}</span>
          </div>
        </div>`).join('');
      const total = parseInt(body.info?.moons || 0);
      const more  = total > body.moonList.length
        ? `<div class="ex-solar-moons-more">+ ${total - body.moonList.length} luas menores catalogadas</div>` : '';
      bodyEl.innerHTML = `<div class="ex-solar-moons">${items}${more}</div>`;

    } else if (_curTab === 'exploration') {
      const key = (body === SUN) ? 'sun' : body.id;
      const list = MISSIONS[key] || [];
      const items = list.map(m => `<div class="ex-solar-fact-item">🛰 ${m}</div>`).join('');
      bodyEl.innerHTML = `<div class="ex-solar-facts">${items || '<div class="ex-solar-empty">Sem missões registadas.</div>'}</div>`;

    } else if (_curTab === 'facts') {
      const items = (body.facts || []).map(f => `<div class="ex-solar-fact-item">${f}</div>`).join('');
      bodyEl.innerHTML = `<div class="ex-solar-facts">${items || '<div class="ex-solar-empty">Sem dados disponíveis.</div>'}</div>`;

    } else if (_curTab === 'compare') {
      const c = body.compare;
      if (!c) { bodyEl.innerHTML = ''; return; }
      const bars = [
        { label: 'Tamanho (raio)', val: c.size,     unit: '× Terra', max: 12,  decimals: 2 },
        { label: 'Gravidade',      val: c.gravity,   unit: '× Terra', max: 3,   decimals: 2 },
        { label: 'Distância Sol',  val: c.distance,  unit: ' UA',     max: 32,  decimals: 1 },
        { label: 'Ano planetário', val: c.period,    unit: ' anos T.', max: 180, decimals: 2 },
      ].map(b => {
        const pct      = Math.min(100, (b.val / b.max) * 100).toFixed(1);
        const earthPct = Math.min(100, (1 / b.max) * 100).toFixed(1);
        return `<div class="ex-solar-bar-item">
          <div class="ex-solar-bar-label">${b.label}</div>
          <div class="ex-solar-bar-track">
            <div class="ex-solar-bar-fill" style="width:${pct}%;background:${body.color || '#ffd700'}88"></div>
            <div class="ex-solar-bar-earth" style="left:${earthPct}%" title="Terra"></div>
          </div>
          <div class="ex-solar-bar-val">${b.val}${b.unit}</div>
        </div>`;
      }).join('');
      bodyEl.innerHTML = `<div class="ex-solar-compare">
        <div class="ex-solar-compare-legend">
          <span class="ex-solar-compare-dot" style="background:${body.color || '#ffd700'}88"></span>${body.name}
          <span class="ex-solar-compare-dot earth"></span>Terra
        </div>
        ${bars}
      </div>`;
    }
  }

  return { mount, resume, stop };
})();
