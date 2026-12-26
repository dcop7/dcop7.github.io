/* ══════════════════════════════════════════════════════════════════
   Prego a Fundo — carros (dez/2026)
   Cada carro é uma superfície contínua (secções ao longo do comprimento)
   com um atlas desenhado em canvas: chapa, vidros, faróis, juntas das
   portas, grelhas e decoração vivem na textura (nítidos ao perto) e o
   carro inteiro é UMA malha. As cavas das rodas são recortadas por alfa.
   Metros, frente virada a +x. Marcas e modelos inventados.
     TurboCars.make(type, o, env)  → grupo com userData {wheels, front, body, tail…}
     TurboCars.fleet(type, n, env) → InstancedMesh (trânsito)
══════════════════════════════════════════════════════════════════ */
const TurboCars = (function () {
  'use strict';
  const TAU = Math.PI * 2, clamp = (v, a, b) => (v < a ? a : v > b ? b : v), lerp = (a, b, t) => a + (b - a) * t;
  const sst = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };

  /* top = linha central; deck = base do habitáculo; sh = ombro; gz = meia largura da base dos vidros */
  const T = {
    faisca: { name: 'Faísca', L: 4.1, W: 1.86, bot: .16, r: .335, wf: 1.28, wr: -1.27, tr: .69, flare: .07,
      top: [[-2.05, .98], [-1.94, 1.1], [-1.72, 1.36], [-1.4, 1.45], [-.5, 1.47], [.1, 1.42], [.55, 1.2], [.98, .98], [1.5, .88], [1.9, .76], [2.05, .64]],
      deck: [[-2.05, .94], [-1.7, .98], [0, .93], [1, .92], [1.5, .86], [2.05, .62]], sh: [[-2.05, .9], [-1.3, .96], [0, .87], [1.2, .87], [1.7, .8], [2.05, .6]], gz: [[-2.05, .74], [-1, .78], [.4, .78], [1.1, .7], [2.05, .6]], tum: .8, win: [-1.62, .92], pil: [-.42, -1.24], wing: 'roof', lamp: 'round', tail: 'hook', lean: [.05, .02], plan: [.16, .1], vent: 0 },
    lince: { name: 'Lince', L: 4.42, W: 1.92, bot: .13, r: .345, wf: 1.32, wr: -1.3, tr: .72, flare: .08,
      top: [[-2.21, .92], [-1.95, .97], [-1.6, 1.03], [-1.1, 1.2], [-.55, 1.29], [-.1, 1.28], [.35, 1.12], [.86, .89], [1.4, .81], [1.95, .7], [2.21, .56]],
      deck: [[-2.21, .9], [-1.5, .94], [-.6, .89], [.8, .85], [1.4, .79], [2.21, .54]], sh: [[-2.21, .86], [-1.3, .95], [-.4, .82], [.6, .8], [1.3, .85], [1.8, .74], [2.21, .52]], gz: [[-2.21, .7], [-1.4, .66], [-.3, .76], [.5, .75], [1, .68], [2.21, .55]], tum: .72, win: [-1.28, .78], pil: [-.62], wing: 'gt', lamp: 'slim', tail: 'quad', lean: [.09, .04], plan: [.2, .12], vent: 1 },
    touro: { name: 'Touro', L: 4.82, W: 1.98, bot: .16, r: .36, wf: 1.46, wr: -1.36, tr: .73, flare: .07,
      top: [[-2.41, .98], [-2.2, 1.04], [-1.75, 1.06], [-1.2, 1.22], [-.75, 1.36], [-.25, 1.37], [.12, 1.27], [.6, 1.03], [1.2, 1], [2.1, .93], [2.41, .82]],
      deck: [[-2.41, .96], [-1.5, 1.0], [-.5, .94], [.6, .96], [2.1, .89], [2.41, .8]], sh: [[-2.41, .92], [-1.35, 1.0], [-.5, .88], [.5, .88], [1.45, .95], [2.1, .86], [2.41, .78]], gz: [[-2.41, .76], [-1.5, .66], [-.5, .76], [.4, .77], [.8, .72], [2.41, .7]], tum: .74, win: [-1.34, .5], pil: [-.72], wing: 'duck', lamp: 'round4', tail: 'bars', lean: [-.02, .04], plan: [.1, .09], vent: 1, scoop: 1 },
    vibora: { name: 'Víbora', L: 4.5, W: 2.0, bot: .115, r: .35, wf: 1.36, wr: -1.3, tr: .75, flare: .1,
      top: [[-2.25, .84], [-1.95, .92], [-1.5, 1.0], [-1, 1.13], [-.5, 1.2], [-.08, 1.18], [.4, 1.0], [.9, .8], [1.45, .71], [1.95, .59], [2.25, .43]],
      deck: [[-2.25, .82], [-1.4, .9], [-.4, .84], [.8, .77], [1.4, .69], [2.25, .41]], sh: [[-2.25, .8], [-1.3, .95], [-.45, .78], [.5, .74], [1.36, .81], [1.8, .66], [2.25, .4]], gz: [[-2.25, .62], [-1.5, .52], [-.4, .73], [.5, .73], [1.1, .64], [2.25, .5]], tum: .7, win: [-1.05, .84], pil: [-.62], wing: 'low', lamp: 'slim', tail: 'strip', lean: [.12, .06], plan: [.26, .14], vent: 2, engine: 1 },
    falcao: { name: 'Falcão', L: 4.6, W: 2.05, bot: .1, r: .355, wf: 1.38, wr: -1.34, tr: .77, flare: .11,
      top: [[-2.3, .82], [-2, .9], [-1.5, 1.0], [-.95, 1.1], [-.4, 1.15], [.1, 1.12], [.55, .96], [1.1, .75], [1.6, .64], [2.05, .52], [2.3, .38]],
      deck: [[-2.3, .8], [-1.5, .88], [-.3, .8], [.9, .73], [1.5, .63], [2.3, .36]], sh: [[-2.3, .78], [-1.35, .95], [-.55, .77], [.4, .7], [1.38, .79], [1.85, .6], [2.3, .35]], gz: [[-2.3, .55], [-1.5, .46], [-.4, .7], [.4, .74], [1.1, .62], [2.3, .45]], tum: .66, win: [-.92, .96], pil: [-.52], wing: 'tall', lamp: 'claw', tail: 'y', lean: [.14, .08], plan: [.3, .16], vent: 3, engine: 1 },
    relampago: { name: 'Relâmpago', L: 4.75, W: 2.08, bot: .085, r: .36, wf: 1.42, wr: -1.4, tr: .78, flare: .13,
      top: [[-2.37, .78], [-2.1, .86], [-1.6, .95], [-.9, 1.07], [-.2, 1.12], [.35, 1.08], [.8, .92], [1.3, .7], [1.75, .56], [2.15, .45], [2.37, .33]],
      deck: [[-2.37, .76], [-1.5, .84], [-.3, .74], [.9, .68], [1.5, .56], [2.37, .31]], sh: [[-2.37, .74], [-1.4, .94], [-.6, .72], [.4, .64], [1.42, .78], [1.9, .56], [2.37, .3]], gz: [[-2.37, .42], [-1.6, .36], [-.5, .64], [.5, .72], [1.2, .58], [2.37, .4]], tum: .62, win: [-.8, 1.1], pil: [-.45], wing: 'hyper', lamp: 'claw', tail: 'ring', lean: [.17, .1], plan: [.34, .2], vent: 3, engine: 1 },
    /* polícia e trânsito */
    patrulha: { name: 'Patrulha', L: 4.75, W: 1.9, bot: .2, r: .345, wf: 1.42, wr: -1.38, tr: .72, flare: .03,
      top: [[-2.37, 1.0], [-2.15, 1.07], [-1.7, 1.1], [-1.15, 1.35], [-.7, 1.45], [-.1, 1.46], [.3, 1.36], [.95, 1.03], [1.5, .97], [2.1, .87], [2.37, .74]],
      deck: [[-2.37, .98], [-1.5, 1.0], [0, .96], [1, .95], [1.6, .9], [2.37, .72]], sh: [[-2.37, .94], [0, .9], [1.2, .9], [2, .8], [2.37, .7]], gz: [[-2.37, .74], [-1.4, .72], [0, .78], [.9, .74], [2.37, .66]], tum: .76, win: [-1.5, .84], pil: [-.3, -1.08], lamp: 'slim', tail: 'bars', lean: [.04, .03], plan: [.16, .1], vent: 0, bar: 1.46, bull: 1 },
    blindado: { name: 'Blindado', L: 5.0, W: 2.12, bot: .34, r: .44, wf: 1.5, wr: -1.5, tr: .84, flare: .05,
      top: [[-2.5, 1.5], [-2.38, 1.82], [-2.1, 1.96], [-1, 1.98], [.1, 1.95], [.42, 1.8], [.9, 1.34], [1.4, 1.27], [2.2, 1.18], [2.5, 1.02]],
      deck: [[-2.5, 1.26], [0, 1.24], [1, 1.22], [2.2, 1.12], [2.5, 1.0]], sh: [[-2.5, 1.2], [0, 1.18], [1.2, 1.17], [2.2, 1.08], [2.5, .98]], gz: [[-2.5, .9], [0, .92], [.8, .88], [2.5, .82]], tum: .86, win: [-2.2, .84], pil: [-.12, -1.22], lamp: 'round', tail: 'bars', lean: [-.02, 0], plan: [.1, .06], vent: 0, bar: 1.98, bull: 2, clad: 1 },
    sedan: { L: 4.6, W: 1.82, bot: .22, r: .33, wf: 1.38, wr: -1.36, tr: .7, flare: .02, top: [[-2.3, 1.0], [-2.1, 1.06], [-1.65, 1.09], [-1.1, 1.34], [-.7, 1.43], [-.1, 1.44], [.3, 1.35], [.95, 1.02], [1.5, .96], [2.05, .85], [2.3, .7]],
      deck: [[-2.3, .97], [0, .95], [1, .94], [1.6, .89], [2.3, .68]], sh: [[-2.3, .93], [0, .89], [1.2, .88], [2, .78], [2.3, .66]], gz: [[-2.3, .72], [-1.4, .7], [0, .76], [.9, .72], [2.3, .62]], tum: .77, win: [-1.45, .84], pil: [-.3, -1.05], lamp: 'slim', tail: 'bars', lean: [.05, .03], plan: [.17, .11], vent: 0 },
    suv: { L: 4.6, W: 1.92, bot: .3, r: .38, wf: 1.38, wr: -1.38, tr: .75, flare: .03, clad: 1, top: [[-2.3, 1.3], [-2.16, 1.5], [-1.9, 1.68], [-1, 1.73], [0, 1.71], [.4, 1.58], [.98, 1.18], [1.5, 1.12], [2.05, 1.02], [2.3, .86]],
      deck: [[-2.3, 1.12], [0, 1.1], [1, 1.09], [1.6, 1.04], [2.3, .84]], sh: [[-2.3, 1.06], [0, 1.04], [1.2, 1.03], [2, .94], [2.3, .82]], gz: [[-2.3, .8], [0, .83], [.9, .78], [2.3, .7]], tum: .8, win: [-1.96, .86], pil: [-.3, -1.2], lamp: 'slim', tail: 'hook', lean: [.02, 0], plan: [.13, .08], vent: 0, rails: 1 },
    van: { L: 5.1, W: 2.0, bot: .3, r: .36, wf: 1.62, wr: -1.6, tr: .8, flare: .01, clad: 1, top: [[-2.55, 1.9], [-2.45, 2.12], [-2.2, 2.2], [.6, 2.2], [1.05, 2.08], [1.75, 1.3], [2.1, 1.16], [2.45, 1.0], [2.55, .9]],
      deck: [[-2.55, 1.2], [1, 1.2], [1.8, 1.16], [2.55, .88]], sh: [[-2.55, 1.14], [1, 1.14], [2, 1.02], [2.55, .84]], gz: [[-2.55, .94], [1, .93], [1.8, .84], [2.55, .72]], tum: .93, win: [.35, 1.6], pil: [], lamp: 'slim', tail: 'bars', lean: [.02, 0], plan: [.12, .04], vent: 0 },
  };
  T.taxi = Object.assign({}, T.sedan, { taxi: 1 }); T.interceptor = Object.assign({}, T.vibora, { bar: 1.17, wing: 'low', vent: 1, name: 'Interceptor' }); for (const k in T) T[k].type = k;

  function curve(P) {
    const n = P.length, d = [], m = []; for (let i = 0; i < n - 1; i++) d.push((P[i + 1][1] - P[i][1]) / (P[i + 1][0] - P[i][0]));
    for (let i = 0; i < n; i++) m.push(i === 0 ? d[0] : i === n - 1 ? d[n - 2] : d[i - 1] * d[i] <= 0 ? 0 : 2 * d[i - 1] * d[i] / (d[i - 1] + d[i]));
    return x => { if (x <= P[0][0]) return P[0][1]; if (x >= P[n - 1][0]) return P[n - 1][1]; let i = 0; while (x > P[i + 1][0]) i++; const h = P[i + 1][0] - P[i][0], t = (x - P[i][0]) / h, a = t * t, b = a * t; return (2 * b - 3 * a + 1) * P[i][1] + (b - 2 * a + t) * h * m[i] + (3 * a - 2 * b) * P[i + 1][1] + (b - a) * h * m[i + 1]; };
  }
  /* funções de forma de um tipo (partilhadas pela malha e pelo desenho) */
  const _sh = {};
  function shape(type) {
    if (_sh[type]) return _sh[type];
    const t = T[type], X = t.L / 2, H = t.W / 2, top = curve(t.top), deck = curve(t.deck), sh = curve(t.sh), gz = curve(t.gz);
    const plan = x => { const k = clamp((Math.abs(x) - (X - .85)) / .85, 0, 1); return 1 - (x > 0 ? t.plan[0] : t.plan[1]) * Math.pow(k, 2); };
    const fl = x => t.flare * (Math.exp(-Math.pow((x - t.wf) / .4, 2)) * .8 + Math.exp(-Math.pow((x - t.wr) / .46, 2)));
    const waist = x => t.vent ? .035 * t.vent * Math.exp(-Math.pow((x + .1) / .55, 2)) : 0;
    const hw = x => (H - t.flare) * plan(x) + fl(x) - waist(x);
    /* pontos da secção, da embaladeira ao centro */
    const sec = x => {
      const e = clamp((X - Math.abs(x)) / .14, 0, 1), k = 1 - Math.sqrt(1 - (1 - e) * (1 - e)), w = hw(x) * (1 - .06 * k), yb = t.bot + .1 * k, ys = sh(x) - .05 * k, yd = Math.max(deck(x) - .05 * k, ys + .005), yc = Math.max(top(x) - .05 * k, yd + .004), gh = yc - yd, z4 = Math.min(gz(x), w * .92), z5 = lerp(z4 * .7, z4 * t.tum, sst(.02, .2, gh)), ye = yd + gh * lerp(.7, .86, sst(.02, .3, gh));
      const vt = t.vent ? .04 * t.vent * Math.exp(-Math.pow((x + .35) / .5, 2)) : 0;
      return [[w * .93, yb], [w * .975 - vt, lerp(yb, ys, .34)], [w, ys - Math.min(.17, (ys - yb) * .34)], [w * .95, ys], [z4, yd], [z5, ye], [z5 * .55, lerp(ye, yc, .8)], [0, yc]];
    };
    const lean = (x, y) => { const f = sst(X - .55, X, Math.abs(x)); if (!f) return x; const y0 = x > 0 ? t.bot + .2 : t.bot + .34, h = .55, u = (y - y0) / h; return x > 0 ? x - f * (t.lean[0] * Math.max(0, u) * u * 1.6 + (u < 0 ? .1 * u * u : 0)) : x + f * (t.lean[1] * Math.max(0, u) * u + (u < 0 ? .5 * u * u : 0)); };
    return (_sh[type] = { t, X, H, top, deck, sh, gz, hw, sec, lean });
  }
  const cr = (a, b, c, d, t) => { const u = t * t, v = u * t; return .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * u + (3 * b - a - 3 * c + d) * v); };

  /* ════════════════════════ atlas ════════════════════════
     (unidades: 400 px por metro) lado direito, lado esquerdo, topo, frente, trás, amostras */
  const PM = 400, AW = 2048, AH = 2720, SY = 900;   /* 5,12 m × 2,25 m por lado */
  const TOPY = SY * 2, FRY = 0;
  /* topo: 2048×(2,3 m→920); a frente e a traseira vão num segundo bloco à direita */
  const AW2 = AW + 940;
  const UV = {
    side: (x, y, s) => [AW / 2 + s * x * PM, (s > 0 ? 0 : SY) + SY - 6 - y * PM],
    top: (x, z) => [AW / 2 + x * PM, TOPY + 460 + z * PM],
    front: (z, y) => [AW + 470 - z * PM, FRY + SY - 6 - y * PM],
    back: (z, y) => [AW + 470 + z * PM, FRY + SY * 2 - 6 - y * PM],
  };
  const SW = { paint: 0, black: 1, carbon: 2, silver: 3, accent: 4, dark: 5, white: 6, red: 7, blue: 8 };
  const swUV = k => [AW + 60 + (SW[k] % 5) * 170, TOPY + 80 + Math.floor(SW[k] / 5) * 170];

  /* desenha os três mapas: cor, emissão, (clearcoat, rugosidade, metal) */
  function paint(type, o, K) {
    const S = shape(type), t = S.t, X = S.X, mk = k => { const c = document.createElement('canvas'); c.width = Math.round(AW2 * k); c.height = Math.round(AH * k); const x = c.getContext('2d'); x.scale(k, k); x.lineJoin = 'round'; x.lineCap = 'round'; return [c, x]; };
    const [cc, c] = mk(K), [ec, e] = mk(K * .5), [oc, m] = mk(K * .5);
    const R = SkyAceWorld.rng(type.length * 7 + 3), col = o.color || '#d8232a', acc = o.accent || '#111318';
    const MAT = { paint: 'rgb(255,84,' + (o.matte ? 40 : 96) + ')', glass: 'rgb(130,22,40)', black: 'rgb(0,150,20)', gloss: 'rgb(255,60,30)', metal: 'rgb(60,60,235)', lamp: 'rgb(255,20,40)' };
    c.fillStyle = col; c.fillRect(0, 0, AW2, AH); e.fillStyle = '#000'; e.fillRect(0, 0, AW2, AH); m.fillStyle = MAT.paint; m.fillRect(0, 0, AW2, AH);
    const path = (g, P, close) => { g.beginPath(); P.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); if (close !== false) g.closePath(); };
    const fill = (P, color, mat, em) => { path(c, P); c.fillStyle = color; c.fill(); path(m, P); m.fillStyle = MAT[mat || 'paint']; m.fill(); if (em) { path(e, P); e.fillStyle = em; e.fill(); } };
    const line = (P, color, w, mat, close) => { path(c, P, !!close); c.strokeStyle = color; c.lineWidth = w; c.stroke(); if (mat) { path(m, P, !!close); m.strokeStyle = MAT[mat]; m.lineWidth = w; m.stroke(); } };
    const glow = (P, color, w) => { path(e, P, false); e.strokeStyle = color; e.lineWidth = w; e.stroke(); path(c, P, false); c.strokeStyle = color; c.lineWidth = w; c.stroke(); path(m, P, false); m.strokeStyle = MAT.lamp; m.lineWidth = w; m.stroke(); };
    const carbon = (P) => { fill(P, '#15171b', 'gloss'); c.save(); path(c, P); c.clip(); const b = c.getTransform(); c.fillStyle = 'rgba(255,255,255,.055)'; const xs = P.map(p => p[0]), ys = P.map(p => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys); if ((x1 - x0) * (y1 - y0) < 9e5) for (let y = y0; y < y1; y += 8) for (let x = x0 + ((y - y0) / 8 % 4) * 4; x < x1; x += 16) c.fillRect(x, y, 8, 8); c.setTransform(b); c.restore(); };
    /* vidro: escuro com reflexo do céu em degradê */
    const glass = P => { fill(P, '#0b1118', 'glass'); const ys = P.map(p => p[1]), g = c.createLinearGradient(0, Math.min(...ys), 0, Math.max(...ys)); g.addColorStop(0, '#3c5468'); g.addColorStop(.45, '#1c2833'); g.addColorStop(1, '#0a0e14'); path(c, P); c.fillStyle = g; c.fill(); line(P, '#050608', 9, 'black', true); };

    /* ── decoração (por baixo de tudo) ── */
    const lv = o.livery;
    if (lv === 'stripes') for (const z of [-.24, .24]) { fill([UV.top(-X - .1, z - .13), UV.top(X + .1, z - .13), UV.top(X + .1, z + .13), UV.top(-X - .1, z + .13)], acc); for (const f of [UV.front, UV.back]) fill([f(z - .13, 0), f(z + .13, 0), f(z + .13, 2.2), f(z - .13, 2.2)], acc); }
    if (lv === 'bolt') { for (const s of [1, -1]) fill([UV.side(-X, .3, s), UV.side(-.2, .42, s), UV.side(-.35, .55, s), UV.side(X, .5, s), UV.side(X - .2, .36, s), UV.side(.25, .33, s), UV.side(.4, .2, s), UV.side(-X, .14, s)], acc); fill([UV.top(-X, -.16), UV.top(X, -.05), UV.top(X, .05), UV.top(-X, .16)], acc); }
    if (lv === 'split') { fill([UV.top(-X - .1, 0), UV.top(X + .1, 0), UV.top(X + .1, 1.1), UV.top(-X - .1, 1.1)], acc); fill([UV.side(-2.56, 0, 1), UV.side(2.56, 0, 1), UV.side(2.56, 2.2, 1), UV.side(-2.56, 2.2, 1)], acc); for (const f of [UV.front, UV.back]) fill([f(0, 0), f(1.15, 0), f(1.15, 2.2), f(0, 2.2)], acc); }
    if (lv === 'fade') { for (const s of [1, -1]) { const a = UV.side(-X, 0, s)[0], b = UV.side(X * .5, 0, s)[0], g = c.createLinearGradient(a, 0, b, 0); g.addColorStop(0, acc); g.addColorStop(1, col); c.fillStyle = g; c.fillRect(0, s > 0 ? 0 : SY, AW, SY); } const g = c.createLinearGradient(UV.top(-X, 0)[0], 0, UV.top(X * .5, 0)[0], 0); g.addColorStop(0, acc); g.addColorStop(1, col); c.fillStyle = g; c.fillRect(0, TOPY, AW, AH - TOPY); fill([UV.back(-1.2, 0), UV.back(1.2, 0), UV.back(1.2, 2.2), UV.back(-1.2, 2.2)], acc); }
    if (lv === 'police') { for (const s of [1, -1]) { fill([UV.side(-X - .1, 0, s), UV.side(-1.02, 0, s), UV.side(-.86, 2.2, s), UV.side(-X - .1, 2.2, s)], '#101a3a'); fill([UV.side(.92, 0, s), UV.side(X + .1, 0, s), UV.side(X + .1, 2.2, s), UV.side(.98, 2.2, s)], '#101a3a'); } fill([UV.top(.82, -1.1), UV.top(X + .1, -1.1), UV.top(X + .1, 1.1), UV.top(.82, 1.1)], '#101a3a'); fill([UV.top(-X - .1, -1.1), UV.top(-1.2, -1.1), UV.top(-1.2, 1.1), UV.top(-X - .1, 1.1)], '#101a3a'); for (const f of [UV.front, UV.back]) fill([f(-1.2, 0), f(1.2, 0), f(1.2, 2.2), f(-1.2, 2.2)], '#101a3a'); }

    /* ── lados ── */
    const win = t.win, side = (P, s) => P.map(p => UV.side(p[0], p[1], s)), bot = t.bot;
    for (const s of [1, -1]) {
      /* vidros: seguem a própria forma do habitáculo */
      const up = [], dn = []; for (let i = 0; i <= 40; i++) { const x = lerp(win[0], win[1], i / 40), q = S.sec(x), lo = q[4][1] + .035, hi = q[5][1] - .025; if (hi > lo + .012) { up.push([x, hi]); dn.push([x, lo]); } }
      if (up.length > 2) { const P = side([...up, ...dn.slice().reverse()], s); glass(P);
        /* condutor e bancos lá dentro */
        { const mx = (win[0] + win[1]) / 2 + .02, bl = (x, y, rx, ry, col) => { const Q = []; for (let i = 0; i < 18; i++) { const a = i / 18 * TAU, X = x + Math.cos(a) * rx, q = S.sec(X); Q.push([X, clamp(y + Math.sin(a) * ry, q[4][1] + .045, Math.max(q[4][1] + .05, q[5][1] - .05))]); } fill(side(Q, s), col, 'glass'); }, qy = S.sec(mx), y0 = qy[4][1], h = qy[5][1] - y0; if (type !== 'van' && h > .14) { bl(mx - .24, y0 + h * .3, .12, h * .5, '#141a21'); bl(mx + .02, y0 + h * .16, .19, h * .3, t.bar ? '#26375c' : '#39424d'); bl(mx + .03, y0 + h * .56, .095, .105, t.bar ? '#c99a7a' : o.num != null ? '#59636e' : '#c99a7a'); if (!t.bar && o.num != null) bl(mx + .03, y0 + h * .58, .1, .04, '#12171e'); else bl(mx + .02, y0 + h * .56 + .06, .1, .045, t.bar ? '#16213e' : '#3a2a20'); } }
        for (const p of t.pil) line(side([[p, S.sec(p)[4][1]], [p - .05, S.sec(p)[5][1]]], s), '#0a0b0d', 22, 'black'); }
      if (type === 'van' && o.cargo) { }
      /* juntas das portas, puxador */
      const dF = t.pil.length ? Math.min(t.wf - t.r - .1, win[1] + .12) : 1.0, dB = t.pil[0] != null ? t.pil[0] - .02 : .2, yT = x => S.sec(x)[4][1] + .01;
      const J = 'rgba(0,0,0,.72)', door = (a, b) => { line(side([[a, yT(a)], [a, bot + .32], [a - .05, bot + .16], [b + .06, bot + .16], [b, bot + .34], [b, yT(b)]], s), J, 5); line(side([[a + .012, yT(a)], [a + .012, bot + .32]], s), 'rgba(255,255,255,.14)', 3); const hx = b + .2, hy = S.sec(hx)[3][1] - .06; fill(side([[hx - .09, hy], [hx + .09, hy], [hx + .09, hy - .03], [hx - .09, hy - .03]], s), t.vent ? '#0c0d10' : 'rgba(0,0,0,.35)', 'gloss'); };
      door(dF, dB); if (t.pil[1] != null && !['faisca'].includes(type)) door(dB - .012, Math.max(t.pil[1] - .12, t.wr + t.r * .92));
      /* embaladeira */
      const sk = t.clad ? .16 : .085; fill(side([[-X - .1, bot - .05], [X + .1, bot - .05], [X + .1, bot + sk], [-X - .1, bot + sk]], s), '#101215', 'black');
      if (t.clad) for (const w of [t.wf, t.wr]) { const P = []; for (let i = 0; i <= 24; i++) { const a = i / 24 * Math.PI; P.push([w + Math.cos(a) * (t.r + .13), t.r + Math.sin(a) * (t.r + .13)]); } P.push([w - t.r - .13, bot], [w + t.r + .13, bot]); fill(side(P, s), '#17191c', 'black'); }
      /* entradas de ar laterais */
      if (t.vent >= 2) { const x0 = t.wr + t.r + .1; carbon(side([[x0, .34], [x0 + .5, .36], [x0 + .72, .56], [x0 + .2, .72], [x0 + .02, .7]], s)); fill(side([[x0 + .04, .38], [x0 + .42, .4], [x0 + .56, .54], [x0 + .16, .66]], s), '#050608', 'black'); line(side([[x0 + .72, .56], [t.wf - t.r - .16, .44]], s), 'rgba(0,0,0,.4)', 8); }
      if (t.vent) { const x0 = t.wf - t.r - .1; fill(side([[x0, .46], [x0 - .2, .5], [x0 - .22, .58], [x0, .62]], s), '#08090b', 'black'); }
      if (t.vent === 1) carbon(side([[t.wr + t.r + .04, bot + .1], [t.wf - t.r - .04, bot + .1], [t.wf - t.r - .1, bot + .02], [t.wr + t.r + .1, bot + .02]], s));
      /* faróis e farolins a dobrar para o lado */
      const ny = S.sh(X - .3); fill(side([[X - .5, ny - .02], [X - .42, ny - .1], [X + .05, ny - .24], [X + .05, ny + .1]], s), '#0b0d10', 'lamp'); glow(side([[X - .46, ny - .05], [X - .2, ny - .1], [X + .05, ny - .17]], s), '#e8f3ff', 9);
      const ty = S.sh(-X + .1); if (t.tail !== 'ring') fill(side([[-X - .05, ty - .06], [-X + (t.vent > 1 ? .16 : .34), ty - .1], [-X + .2, ty - .2], [-X - .05, ty - .22]], s), '#7a0a12', 'lamp', '#a0101a');
      /* tampão do depósito, pisca lateral */
      if (s > 0) { const [fx, fy] = UV.side(-X * .62, S.sh(-X * .62) - .13, s); c.strokeStyle = 'rgba(0,0,0,.45)'; c.lineWidth = 4; c.strokeRect(fx - 26, fy - 24, 52, 48); }
      if (t.taxi) { for (let i = 0; i < 26; i++) for (let j = 0; j < 2; j++) if ((i + j) % 2) { const q = side([[-1.6 + i * .11, .62 + j * .055], [-1.49 + i * .11, .62 + j * .055], [-1.49 + i * .11, .675 + j * .055], [-1.6 + i * .11, .675 + j * .055]], s); fill(q, '#111', 'gloss'); } }
      /* número / texto (não espelhado: cada lado tem o seu espaço) */
      const txt = (str, x, y, px, color, font) => { const [u, v] = UV.side(x, y, s); c.save(); c.font = `${font || '900 italic'} ${px}px 'Space Grotesk', system-ui, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = color; c.fillText(str, u, v); c.restore(); };
      if (lv === 'police') { txt('POLÍCIA', -.06, .68, 118, '#14255c', '900'); txt('112', -1.55, .8, 60, '#ffffff', '900'); fill(side([[-.98, .4], [.94, .4], [.93, .46], [-.98, .46]], s), '#d8232a'); }
      else if (o.num != null) { const nx = t.wr + t.r + (t.vent >= 2 ? .98 : .72), ny2 = .58, [u, v] = UV.side(nx, ny2, s); c.fillStyle = '#f5f6f8'; c.beginPath(); c.arc(u, v, 78, 0, TAU); c.fill(); txt(String(o.num), nx, ny2 - .01, 104, '#101216', '900'); }
      /* cavas das rodas: buraco */
      for (const w of [t.wf, t.wr]) { const [u, v] = UV.side(w, t.r, s); c.save(); c.globalCompositeOperation = 'destination-out'; c.beginPath(); c.arc(u, v, (t.r + .055) * PM, 0, TAU); c.fill(); c.restore(); c.strokeStyle = 'rgba(0,0,0,.5)'; c.lineWidth = 7; c.beginPath(); c.arc(u, v, (t.r + .064) * PM, Math.PI * .93, TAU * 1.035); c.stroke(); }
    }

    /* ── topo ── */
    const top = P => P.map(p => UV.top(p[0], p[1])), mir = P => P.concat(P.slice().reverse().map(p => [p[0], -p[1]]));
    const gA = win[1] + (t.vent ? .14 : .08), glz = x => S.sec(x)[4][0];
    /* para-brisas: da base ao tejadilho */
    const roofF = (() => { let b = 0; for (let x = win[1]; x > -1.2; x -= .02) { const g = S.top(x); if (S.top(x - .02) - g < .004) { b = x; break; } } return b; })(), yR = S.top(roofF);
    const wsB = Math.min(S.X - .9, gA + .06), rz = x => S.sec(x)[5][0];
    fill(top(mir([[wsB + .1, .0001], [wsB, glz(wsB) * .55], [gA - .08, glz(gA) * .9], [roofF + .06, rz(roofF) * .93], [roofF, 0]])), '#0b1118', 'glass');
    { const P = top(mir([[wsB + .1, .0001], [wsB, glz(wsB) * .55], [gA - .08, glz(gA) * .9], [roofF + .06, rz(roofF) * .93], [roofF, 0]])); const g = c.createLinearGradient(P[0][0], 0, UV.top(roofF, 0)[0], 0); g.addColorStop(0, '#0c1118'); g.addColorStop(.45, '#2b4052'); g.addColorStop(1, '#16202a'); path(c, P); c.fillStyle = g; c.fill(); line(P, '#050608', 10, 'black', true); line(top([[wsB + .06, .1], [gA - .22, glz(gA) * .6]]), '#0a0a0c', 6); line(top([[wsB + .03, -.35], [gA - .2, .1]]), '#0a0a0c', 6); }
    /* tejadilho preto/carbono nos desportivos */
    let roofB = roofF; for (let x = roofF; x > -X + .3; x -= .02) if (S.top(x) < yR - (t.vent > 1 ? .035 : .055)) { roofB = x; break; }
    if (o.roof) carbon(top(mir([[roofF - .02, 0.0001], [roofF + .03, rz(roofF) * .96], [roofB, rz(roofB) * .96], [roofB, 0]])));
    /* óculo traseiro ou tampa do motor com lamelas */
    let gB = roofB; /* nos três volumes o topo nunca chega à base: o vidro acaba onde começa a mala */ for (const lim of [.05, .15]) { for (let x = roofB; x > -X + .1; x -= .02) if (S.top(x) - S.deck(x) < lim) { gB = x; break; } if (gB < roofB) break; } gB = Math.max(gB, -X + .3);
    const rb = [[roofB - .05, .0001], [roofB - .05, rz(roofB) * .86], [gB + .06, Math.max(.2, rz(gB) * 1.02)], [gB, 0]];
    if (type !== 'van') { if (t.engine) { carbon(top(mir(rb))); for (let i = 0; i < 6; i++) { const u = (i + .5) / 6, x = lerp(roofB - .1, gB + .08, u), z = lerp(rb[1][1], rb[2][1], u) * .82; fill(top([[x - .035, -z], [x + .035, -z], [x + .035, z], [x - .035, z]]), '#050608', 'black'); line(top([[x + .04, -z], [x + .04, z]]), 'rgba(255,255,255,.2)', 3); } } else glass(top(mir(rb))); }
    /* capô: juntas, saídas de ar */
    const hz = x => S.hw(x) * .74, hF = X - .32; line(top([[wsB + .12, -hz(wsB)], [hF, -hz(hF) * .84], [hF + .05, 0], [hF, hz(hF) * .84], [wsB + .12, hz(wsB)]]), 'rgba(0,0,0,.6)', 5);
    if (t.vent) for (const s of [1, -1]) fill(top([[X - .95, s * .2], [X - 1.25, s * .24], [X - 1.3, s * .5], [X - 1.04, s * .46]]), '#08090b', 'black');
    if (t.wing !== 'roof' && !['suv', 'van', 'blindado'].includes(type)) line(top([[gB - .04, -S.gz(gB) * .98], [-X + .1, -S.gz(-X) * 1.04]]), 'rgba(0,0,0,.6)', 5), line(top([[gB - .04, S.gz(gB) * .98], [-X + .1, S.gz(-X) * 1.04]]), 'rgba(0,0,0,.6)', 5);
    /* faróis vistos de cima */
    for (const s of [1, -1]) { const h = S.hw(X - .3); const P = t.lamp === 'round' || t.lamp === 'round4' ? [[X - .02, s * h * .5], [X - .2, s * h * .52], [X - .24, s * h * .9], [X - .02, s * h * .94]] : t.lamp === 'claw' ? [[X, s * h * .42], [X - .34, s * h * .72], [X - .62, s * h * .97], [X - .3, s * h * .97], [X, s * h * .9]] : [[X, s * h * .38], [X - .2, s * h * .56], [X - .46, s * h * .95], [X - .2, s * h * .98], [X, s * h * .92]]; fill(top(P), '#0d1116', 'lamp', null); path(e, top(P)); glow(top([P[1], P[2], P[3]]), '#e8f3ff', 11); const mid = P.reduce((a, p) => [a[0] + p[0] / P.length, a[1] + p[1] / P.length], [0, 0]); for (const k of [-.1, .08]) { const [u, v] = UV.top(mid[0] + k * .8, mid[1] + s * k * .9); for (const g of [c, e]) { const q = g.createRadialGradient(u, v, 1, u, v, 17); q.addColorStop(0, '#fff'); q.addColorStop(.45, '#c4daf0'); q.addColorStop(1, g === e ? '#000' : '#0d1116'); g.fillStyle = q; g.beginPath(); g.arc(u, v, 17, 0, TAU); g.fill(); } } }
    if (lv === 'police') { c.save(); const [u, v] = UV.top(X - 1.12, 0); c.translate(u, v); c.rotate(-Math.PI / 2); c.font = "900 84px 'Space Grotesk', system-ui, sans-serif"; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#fff'; c.fillText('POLÍCIA', 0, 0); c.restore(); }

    /* ── frente ── */
    const F = P => P.map(p => UV.front(p[0], p[1])), hF2 = S.hw(X - .02), yN = S.sh(X), yb = bot;
    const low = yb + .02, gT = lerp(yb, yN, t.vent > 1 ? .52 : .6);
    carbon(F([[-hF2, yb - .02], [hF2, yb - .02], [hF2 * .98, yb + .07], [-hF2 * .98, yb + .07]]));
    if (t.vent > 1) { fill(F([[-.34, low + .07], [.34, low + .07], [.24, gT], [-.24, gT]]), '#060709', 'black'); for (const s of [1, -1]) fill(F([[s * .42, low + .07], [s * hF2 * .92, low + .1], [s * hF2 * .9, gT + .06], [s * .55, gT - .02]]), '#060709', 'black'); }
    else fill(F([[-hF2 * .62, low + .08], [hF2 * .62, low + .08], [hF2 * .7, gT], [-hF2 * .7, gT]]), '#08090c', 'black');
    c.strokeStyle = 'rgba(190,200,210,.2)'; c.lineWidth = 3; for (let i = 1; i < 6; i++) { const y = lerp(low + .08, gT, i / 6), z = t.vent > 1 ? .26 : hF2 * .62; const P = F([[-z, y], [z, y]]); path(c, P, false); c.stroke(); }
    for (const s of [1, -1]) {
      const y1 = yN - .03, y0 = Math.max(gT - .02, y1 - .13), zI = hF2 * .5, zO = hF2 * .99;
      if (t.lamp === 'round' || t.lamp === 'round4') { fill(F([[s * zI, y0 - .06], [s * zO, y0 - .04], [s * zO, y1], [s * zI, y1]]), '#0b0d10', 'lamp'); const n = t.lamp === 'round4' ? [[.64], [.86]] : [[.76]]; n.forEach(([k]) => { const [u, v] = UV.front(s * hF2 * k, (y0 + y1) / 2 - .02), r = t.lamp === 'round4' ? 29 : 42; for (const g of [c, e]) { const q = g.createRadialGradient(u, v, 2, u, v, r); q.addColorStop(0, '#ffffff'); q.addColorStop(.55, '#dcecff'); q.addColorStop(1, g === e ? '#000' : '#26303a'); g.fillStyle = q; g.beginPath(); g.arc(u, v, r, 0, TAU); g.fill(); } c.strokeStyle = '#cfd6dc'; c.lineWidth = 4; c.beginPath(); c.arc(u, v, r, 0, TAU); c.stroke(); }); }
      else { fill(F([[s * zI, y0 + .03], [s * zO, y0], [s * zO, y1 + .02], [s * zI * 1.1, y1 - .02]]), '#0b0d10', 'lamp'); glow(F([[s * zI * 1.05, y0 + .045], [s * zO, y1 - .005]]), '#dfeeff', 7); for (const k of [.7, .86]) { const [u, v] = UV.front(s * hF2 * k, y0 + .035 + (k - .7) * .1); for (const g of [c, e]) { const q = g.createRadialGradient(u, v, 1, u, v, 15); q.addColorStop(0, '#fff'); q.addColorStop(.5, '#cfe2f6'); q.addColorStop(1, '#0b0d10'); g.fillStyle = q; g.beginPath(); g.arc(u, v, 15, 0, TAU); g.fill(); } } }
    }
    /* ── traseira ── */
    const B = P => P.map(p => UV.back(p[0], p[1])), hB = S.hw(-X + .02), yT = S.sh(-X), RED = '#ff2436';
    const pT = yT - .02, pB = lerp(yb, yT, .5), dT = lerp(yb, yT, .4);
    fill(B([[-hB, yb - .05], [hB, yb - .05], [hB * .92, dT], [-hB * .92, dT]]), '#0c0d10', 'black'); if (t.vent) carbon(B([[-hB * .62, yb], [hB * .62, yb], [hB * .5, dT + .02], [-hB * .5, dT + .02]]));
    if (t.vent > 1 || type === 'lince') fill(B([[-hB * .95, pB], [hB * .95, pB], [hB * .97, pT], [-hB * .97, pT]]), '#08090c', 'black');
    if (t.vent > 1) { c.strokeStyle = 'rgba(150,160,175,.18)'; c.lineWidth = 3; for (let i = 0; i < 40; i++) { const z = lerp(-hB * .55, hB * .55, i / 39); const P = B([[z, pB + .02], [z, pT - .02]]); path(c, P, false); c.stroke(); } }
    const yL = (pB + pT) / 2 + .02, bars = { hook: [[.98, 0], [.98, .06], [.56, .06], [.56, -.02]], bars: null, y: [[.98, .07], [.74, 0], [.52, .01]], strip: null, quad: null, ring: null }[t.tail];
    for (const s of [1, -1]) {
      if (t.tail === 'bars') { const P = B([[s * hB * .5, yL - .06], [s * hB * .98, yL - .06], [s * hB * .98, yL + .07], [s * hB * .5, yL + .07]]); fill(P, '#5a060e', 'lamp', '#520610'); for (let i = 0; i < 3; i++) glow(B([[s * hB * (.58 + i * .15), yL - .04], [s * hB * (.58 + i * .15), yL + .05]]), RED, 16); fill(B([[s * hB * .5, yL - .06], [s * hB * .54, yL - .06], [s * hB * .54, yL + .07], [s * hB * .5, yL + .07]]), '#f4a020', 'lamp'); }
      if (t.tail === 'hook' || t.tail === 'y') { fill(B([[s * hB * .48, yL - .08], [s * hB, yL - .08], [s * hB, yL + .11], [s * hB * .5, yL + .11]]), '#1a0508', 'lamp'); glow(B(bars.map(p => [s * hB * p[0], yL + p[1]])), RED, 13); if (t.tail === 'y') glow(B([[s * hB * .74, yL], [s * hB * .96, yL - .06]]), RED, 13); else glow(B([[s * hB * .64, yL - .04], [s * hB * .9, yL - .04]]), '#ff8a30', 8); }
      if (t.tail === 'quad') for (const k of [.58, .84]) { const [u, v] = UV.back(s * hB * k, yL); for (const g of [c, e]) { g.strokeStyle = RED; g.lineWidth = 11; g.beginPath(); g.arc(u, v, 33, 0, TAU); g.stroke(); g.fillStyle = '#7a0a16'; g.beginPath(); g.arc(u, v, 13, 0, TAU); g.fill(); } }
    }
    if (t.tail === 'strip') { glow(B([[-hB * .96, yL + .05], [-hB * .5, yL + .02], [hB * .5, yL + .02], [hB * .96, yL + .05]]), RED, 12); for (const s of [1, -1]) glow(B([[s * hB * .96, yL + .05], [s * hB * .8, yL - .05]]), RED, 12); }
    if (t.tail === 'ring') { glow(B([[-hB * .97, yL + .06], [-hB * .6, yL - .02], [hB * .6, yL - .02], [hB * .97, yL + .06]]), RED, 9); for (const s of [1, -1]) glow(B([[s * hB * .97, yL + .06], [s * hB * .9, yL - .13], [s * hB * .55, yL - .09]]), RED, 9); }
    /* matrícula, nome */
    { const y = t.vent > 1 ? dT - .035 : lerp(yb, yT, .54), [u, v] = UV.back(0, y); c.fillStyle = '#f2f4f5'; c.fillRect(u - 92, v - 22, 184, 44); c.fillStyle = '#1d4ed8'; c.fillRect(u - 92, v - 22, 20, 44); m.fillStyle = MAT.gloss; m.fillRect(u - 92, v - 22, 184, 44); c.fillStyle = '#111'; c.font = "700 34px 'Space Grotesk', monospace"; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(o.plate || 'PF·26·DU', u + 8, v + 2); if (t.name && t.vent && lv !== 'police') { c.fillStyle = 'rgba(230,235,240,.85)'; c.font = "800 italic 30px 'Space Grotesk', system-ui, sans-serif"; const q = UV.back(0, pT - .035); c.fillText((o.lbl || t.name).toUpperCase().split('').join(' '), q[0], q[1]); } }
    if (lv === 'police') { const q = UV.back(0, pT + .0); c.fillStyle = '#fff'; c.font = "900 44px 'Space Grotesk', system-ui, sans-serif"; c.textAlign = 'center'; c.fillText('POLÍCIA', q[0], q[1] - (t.clad ? 60 : -6)); }
    if (['suv', 'blindado', 'faisca'].includes(type)) { const y0 = S.deck(-X) + .05, y1 = S.top(-X + .3) - .1, w = S.gz(-X) * .8; glass(B([[-w, y0], [w, y0], [w * .88, y1], [-w * .88, y1]])); }
    if (type === 'van') { line(B([[0, .4], [0, 2.1]]), 'rgba(0,0,0,.6)', 6); for (const s of [1, -1]) glass(B([[s * .1, 1.35], [s * .74, 1.35], [s * .72, 1.85], [s * .1, 1.85]])); }
    /* amostras (peças soltas) */
    const sw = (k, color, mat, em) => { const [u, v] = swUV(k); fill([[u - 75, v - 75], [u + 75, v - 75], [u + 75, v + 75], [u - 75, v + 75]], color, mat, em); };
    sw('paint', lv === 'police' ? '#f3f5f8' : lv === 'fade' ? acc : col, 'paint'); sw('black', '#0c0d10', 'black'); sw('silver', '#c8ced4', 'metal'); sw('accent', acc, 'paint'); sw('dark', '#1b1e23', 'black'); sw('white', '#f4f7fa', 'gloss'); sw('red', '#ff2a3c', 'lamp', '#ff1a2c'); sw('blue', '#2a6aff', 'lamp', '#1a5aff');
    { const [u, v] = swUV('carbon'); carbon([[u - 75, v - 75], [u + 75, v - 75], [u + 75, v + 75], [u - 75, v + 75]]); }
    const tex = (cv, srgb) => { const q = new THREE.CanvasTexture(cv); if (srgb) q.colorSpace = THREE.SRGBColorSpace; q.anisotropy = 8; /* depois de subir para a placa, o desenho já não faz falta na memória */ if (Arcade3D.coarse()) q.onUpdate = () => { cv.width = cv.height = 1; }; return q; };
    return { map: tex(cc, 1), emissiveMap: tex(ec, 1), orm: tex(oc) };
  }

  /* ════════════════════════ malha ════════════════════════ */
  const _geo = {};
  function bodyGeo(type, lod) {
    const key = type + (lod || 0); if (_geo[key]) return _geo[key];
    const S = shape(type), t = S.t, X = S.X, P = [], N = [], U = [], C = [], M4 = SkyAceWorld.M4;
    const push = (p, n, uv, k) => { P.push(p[0], p[1], p[2]); N.push(n[0], n[1], n[2]); U.push(uv[0] / AW2, 1 - uv[1] / AH); C.push(k, k, k); };
    const sub = lod ? [1, 1, 2, 2, 2, 1, 1] : [3, 3, 4, 4, 5, 3, 3];
    const xs = []; { const n = lod ? 26 : 64; for (let i = 0; i <= n; i++) { const u = i / n * 2 - 1; xs.push(X * Math.sign(u) * (1 - Math.pow(1 - Math.abs(u), 1.35))); } }
    /* a distribuição acima aperta nas pontas; garante também densidade no centro */
    const nq = sub.reduce((a, b) => a + b, 0), G = [];
    xs.forEach(x => { const q = S.sec(x), row = []; for (let s = 0; s < 7; s++) { const a = q[Math.max(0, s - 1)], b = q[s], c = q[s + 1], d = q[Math.min(7, s + 2)], dz = s === 6 ? [-q[6][0], q[6][1]] : d; for (let i = 0; i < sub[s]; i++) { const u = i / sub[s]; let y = cr(a[1], b[1], c[1], dz[1], u); const z = Math.max(0, cr(a[0], b[0], c[0], dz[0], u)); row.push([S.lean(x, y), y, z]); } } row.push([S.lean(x, q[7][1]), q[7][1], 0]); G.push(row); });
    const nor = (i, j) => { const a = G[Math.max(0, i - 1)][j], b = G[Math.min(G.length - 1, i + 1)][j], c = G[i][Math.max(0, j - 1)], d = j === nq ? [G[i][j - 1][0], G[i][j - 1][1], -G[i][j - 1][2]] : G[i][j + 1]; const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [d[0] - c[0], d[1] - c[1], d[2] - c[2]]; const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.hypot(...n) || 1; const s = -1; return [-n[0] / l * s * -1, -n[1] / l * s * -1, -n[2] / l * s * -1]; };
    const NN = G.map((r, i) => r.map((_, j) => { return nor(i, j).map(v => -v); }));
    const ao = p => lerp(.42, 1, sst(t.bot - .02, t.bot + .42, p[1]));
    const uvOf = (p, ax, s) => ax === 0 ? UV.side(p[0], p[1], s) : ax === 1 ? UV.top(p[0], p[2] * s) : ax === 2 ? UV.front(p[2] * s, p[1]) : UV.back(p[2] * s, p[1]);
    /* a projeção muda nas linhas da malha (ombro, base e topo dos vidros): costuras limpas */
    const j3 = sub[0] + sub[1] + sub[2], j4 = j3 + sub[3], j5 = j4 + sub[4];
    const axOf = (i, j, a) => { if (j < j3) return 0; const x = (xs[i] + xs[i + 1]) / 2, q = S.sec(x), gh = q[7][1] - q[4][1]; if (j >= j4 && j < j5 && gh > .13) return 0; return Math.abs(a[0]) > a[1] * 1.9 && gh > .13 ? (a[0] > 0 ? 2 : 3) : 1; };
    const quad = (Q, NQ, s, i, j) => { const a = [0, 0, 0]; NQ.forEach(n => { a[0] += n[0]; a[1] += n[1]; a[2] += Math.abs(n[2]); }); const ax = axOf(i, j, a); for (const k of s > 0 ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2]) { const p = Q[k], n = NQ[k]; push([p[0], p[1], p[2] * s], [n[0], n[1], n[2] * s], uvOf(p, ax, s), ao(p)); } };
    for (let i = 0; i < G.length - 1; i++) for (let j = 0; j < nq; j++) for (const s of [1, -1]) quad([G[i + 1][j], G[i][j], G[i][j + 1], G[i + 1][j + 1]].reverse(), [NN[i + 1][j], NN[i][j], NN[i][j + 1], NN[i + 1][j + 1]].reverse(), s, i, j);
    /* tampas da frente e de trás */
    for (const e of [1, -1]) {
      const row = G[e > 0 ? G.length - 1 : 0], nz = lod ? 5 : 12, pt = (j, k) => { const s = k / nz * 2 - 1, p = row[j]; return [p[0] + e * .05 * (1 - s * s) * Math.sin(clamp((p[1] - t.bot) / (row[nq][1] - t.bot), 0, 1) * Math.PI), p[1], p[2] * s]; };
      for (let j = 0; j < nq; j++) for (let k = 0; k < nz; k++) { const Q = [pt(j, k), pt(j, k + 1), pt(j + 1, k + 1), pt(j + 1, k)], n = q => { const s = q[2] / (S.hw(e * X) || 1), l = Math.hypot(1, s * .22, .1); return [e / l, .1 / l, s * .22 / l]; }; for (const q of e > 0 ? [0, 2, 1, 0, 3, 2] : [0, 1, 2, 0, 2, 3]) push(Q[q], n(Q[q]), e > 0 ? UV.front(Q[q][2], Q[q][1]) : UV.back(Q[q][2], Q[q][1]), ao(Q[q])); }
    }
    /* peças soltas com a cor de uma amostra */
    const add = (k, g, x, y, z, rx, ry, rz, sx, sy, sz, ck) => { g = g.index ? g.toNonIndexed() : g; g.applyMatrix4(M4(x || 0, y || 0, z || 0, rx, ry, rz, sx, sy, sz)); const p = g.attributes.position, n = g.attributes.normal, uv = swUV(k); for (let i = 0; i < p.count; i++) push([p.getX(i), p.getY(i), p.getZ(i)], [n.getX(i), n.getY(i), n.getZ(i)], [uv[0] + (p.getX(i) * 97 % 50), uv[1] + (p.getZ(i) * 97 % 50)], ck || 1); };
    const box = (k, w, h, d, x, y, z, rx, ry, rz) => add(k, new THREE.BoxGeometry(w, h, d), x, y, z, rx, ry, rz);
    const foil = (k, ch, th, sp, x, y, z, rz) => { const s = new THREE.Shape(); s.moveTo(-ch / 2, 0); s.quadraticCurveTo(-ch * .1, -th, ch / 2, 0); s.quadraticCurveTo(ch * .2, th * .7, -ch / 2, 0); const g = new THREE.ExtrudeGeometry(s, { depth: sp, bevelEnabled: false, curveSegments: 6 }); g.translate(0, 0, -sp / 2); add(k, g, x, y, z, 0, 0, rz || 0); };
    const H = S.H, yb = t.bot;
    /* fundo, cavas */
    box('black', t.L - .3, .05, t.W * .84, 0, yb + .05, 0);
    /* o fundo vê-se nos mortais e parafusos: travessas, escape, cárter */
    if (!lod) { const y = yb + .015; box('dark', t.L * .7, .03, t.W * .5, 0, y, 0); for (const s of [1, -1]) box('silver', t.wf - t.wr - t.r * 2 - .2, .03, .05, (t.wf + t.wr) / 2, y - .005, s * t.W * .28); for (const x of [t.wf, t.wr]) box('silver', .07, .04, t.W * .62, x, y + .02, 0); add('silver', new THREE.CylinderGeometry(.035, .035, t.L * .72, 8), -t.L * .1, y - .012, .14, 0, 0, Math.PI / 2); box('silver', .7, .06, .3, -t.L * .3, y - .01, .14); box('accent', .5, .05, .5, t.wf - .25, y - .005, 0); }
    for (const w of [t.wf, t.wr]) { const g = new THREE.CylinderGeometry(t.r + .062, t.r + .062, t.W * .92, lod ? 12 : 24, lod ? 4 : 10, true); const q = g.toNonIndexed(), p = q.attributes.position.array, sc = S.sec(w), yS = z => { z = Math.abs(z); for (let k = 3; k < 7; k++) if (z >= sc[k + 1][0]) return lerp(sc[k + 1][1], sc[k][1], clamp((z - sc[k + 1][0]) / (sc[k][0] - sc[k + 1][0] || 1), 0, 1)); return sc[7][1]; };
      /* (cilindro com eixo em y; depois de rodar, -z local → cima) a cava nunca passa acima da chapa */
      for (let i = 0; i < p.length; i += 3) { const lim = yS(p[i + 1]) - t.r - .03; if (-p[i + 2] > lim) p[i + 2] = -lim; }
      const n = q.attributes.normal.array; for (let i = 0; i < p.length; i += 9) for (let k = 0; k < 3; k++) { const a = p[i + 3 + k]; p[i + 3 + k] = p[i + 6 + k]; p[i + 6 + k] = a; } for (let i = 0; i < n.length; i++) n[i] *= -1; add('black', q, w, t.r, 0, Math.PI / 2, 0, 0, 1, 1, 1, .5); box('black', t.r * 1.9, t.r * 1.6, t.W * .44, w, t.r + .03, 0); }
    if (!lod) for (const w of [t.wf, t.wr]) for (const s of [1, -1]) { /* rebordo da cava encostado à chapa */ const zAt = (x, y) => { const q = S.sec(x); for (let k = 0; k < 3; k++) if (y <= q[k + 1][1]) return lerp(q[k][0], q[k + 1][0], clamp((y - q[k][1]) / (q[k + 1][1] - q[k][1]), 0, 1)); return q[3][0]; }, g = new THREE.TorusGeometry(t.r + .06, .011, 6, 34, Math.PI * 1.1), p = g.attributes.position, ca = Math.cos(-.15), sa = Math.sin(-.15); for (let i = 0; i < p.count; i++) { const x = p.getX(i) * ca - p.getY(i) * sa, y = p.getX(i) * sa + p.getY(i) * ca; p.setXYZ(i, x, y, p.getZ(i) + s * (zAt(w + x, t.r + y) - .004)); } add(t.clad ? 'dark' : 'paint', g, w, t.r, 0); }
    /* espelhos */
    { const mx = t.win[1] - (t.vent ? .22 : .16), my = S.sec(mx)[4][1] + .08, mz = S.sec(mx)[4][0]; for (const s of [1, -1]) { add('paint', new THREE.SphereGeometry(.1, lod ? 6 : 12, lod ? 4 : 8), mx, my + .03, s * (mz + .2), 0, s * .15, 0, .85, .62, 1.15); if (!lod) { box('black', .06, .02, .2, mx - .02, my - .02, s * (mz + .08), s * -.3); box('silver', .006, .075, .15, mx - .084, my + .03, s * (mz + .2)); } } }
    const hB0 = S.hw(-X + .1); if (t.vent) { /* lâmina dianteira, saias, difusor */
      /* a lâmina acompanha o recorte do nariz em planta */
      const sp = new THREE.Shape(), xb = X - .55, nn = 12, wz = i => { const u = i / nn * 2 - 1; return u; }; sp.moveTo(xb, -S.hw(xb) * .99); for (let i = 0; i <= nn; i++) { const x = lerp(xb, X - .01, i / nn); sp.lineTo(x + .035, -S.hw(x) * .985); } for (let i = 0; i <= nn; i++) { const u = wz(i); sp.lineTo(X + .04 + .05 * (1 - u * u), u * S.hw(X) * .985); } for (let i = nn; i >= 0; i--) { const x = lerp(xb, X - .01, i / nn); sp.lineTo(x + .035, S.hw(x) * .985); } sp.lineTo(xb, S.hw(xb) * .99);
      const bl = new THREE.ExtrudeGeometry(sp, { depth: .02, bevelEnabled: false }); add('black', bl, 0, yb + .012, 0, Math.PI / 2, 0, 0); for (const s of [1, -1]) { box('black', t.wf - t.wr - t.r * 2 - .2, .02, .12, (t.wf + t.wr) / 2, yb - .005, s * (S.hw(0) + .0)); }
      if (!lod) { box('black', .5, .03, hB0 * 1.3, -X + .3, yb + .06, 0, 0, 0, -.2); for (let i = -2; i <= 2; i++) box('dark', .4, .1, .02, -X + .26, yb + .07, i * hB0 * .26, 0, 0, -.2); }
    }
    /* escapes */
    const pin = t.vent ? 0 : .1, pipe = (z, y, r) => { add('silver', new THREE.CylinderGeometry(r, r, .16, lod ? 8 : 18, 1, true), -X + .02 + pin, y, z, 0, 0, Math.PI / 2); add('silver', new THREE.TorusGeometry(r, .009, 5, 18), -X - .06 + pin, y, z, 0, Math.PI / 2, 0); add('black', new THREE.CircleGeometry(r * .97, 14), -X - .02 + pin, y, z, 0, -Math.PI / 2, 0); };
    const EX = t.engine ? [[-.1, S.sh(-X) * .63, .055], [.1, S.sh(-X) * .63, .055]] : t.vent ? [[-.52, yb + .16, .058], [-.38, yb + .16, .058], [.38, yb + .16, .058], [.52, yb + .16, .058]] : [[.5, yb + .08, .04]]; EX.forEach(p => pipe(...p));
    /* asas */
    const td = S.top(-X + .25), hB = S.hw(-X + .3);
    if (t.wing === 'roof') { foil('paint', .34, .05, 1.16, -X + .3, S.top(-X + .42) + .02, 0, .06); foil('black', .2, .03, 1.02, -X + .14, S.top(-X + .42) - .02, 0, .1); }
    if (t.wing === 'duck') foil('paint', .3, .06, hB * 1.7, -X + .2, td + .04, 0, -.32);
    if (t.wing === 'low') { foil('carbon', .3, .045, hB * 1.86, -X + .16, td + .12, 0, -.08); for (const s of [1, -1]) box('black', .12, .12, .02, -X + .2, td + .05, s * .42); }
    if (t.wing === 'gt') { foil('carbon', .32, .05, hB * 1.94, -X + .12, td + .3, 0, -.1); for (const s of [1, -1]) { box('black', .16, .3, .016, -X + .2, td + .15, s * .38, 0, 0, .15); box('paint', .36, .14, .014, -X + .12, td + .28, s * hB * .97); } }
    if (t.wing === 'tall') { foil('carbon', .34, .05, hB * 1.74, -X + .1, td + .25, 0, -.12); foil('accent', .1, .024, hB * 1.74, -X - .04, td + .3, 0, -.35); for (const s of [1, -1]) { box('carbon', .2, .3, .018, -X + .22, td + .12, s * .34, 0, 0, .3); box('carbon', .38, .13, .016, -X + .07, td + .25, s * hB * .87); } }
    if (t.wing === 'hyper') { foil('carbon', .34, .05, hB * 1.72, -X + .06, td + .2, 0, -.1); for (const s of [1, -1]) { const g = new THREE.BoxGeometry(.8, .2, .02, 6, 1, 1); add('paint', g, -X + .36, td + .08, s * hB * .87, s * .1, 0, .12); } }
    if (t.fin) { const s = new THREE.Shape(); s.moveTo(0, 0); s.quadraticCurveTo(-.7, .05, -1.2, .07); s.lineTo(-1.32, -.2); s.lineTo(0, -.04); const g = new THREE.ExtrudeGeometry(s, { depth: .018, bevelEnabled: false }); add('carbon', g, -.62, S.top(-.62) + .0, -.009); }
    if (t.scoop) { add('black', new THREE.BoxGeometry(.7, .12, .62), 1.25, S.top(1.25) + .03, 0, 0, 0, -.05); box('paint', .72, .03, .64, 1.24, S.top(1.24) + .1, 0, 0, 0, -.06); }
    if (t.rails) for (const s of [1, -1]) box('silver', 1.9, .03, .03, -.75, S.top(-.7) + .0, s * S.sec(-.7)[5][0] * .96);
    if (t.taxi) { box('white', .16, .13, .44, -.3, S.top(-.3) + .08, 0); }
    if (t.bar && !lod) { box('black', .3, .05, 1.16, -.28, t.bar + .035, 0); }
    if (t.bull) { const y = yb + .3, z = .52; for (const s of [1, -1]) box('black', .05, .46, .05, X + .09, y, s * .36); for (const h of t.bull > 1 ? [-.16, .02, .2] : [-.12, .16]) box(t.bull > 1 ? 'dark' : 'black', .06, .06, z * (t.bull > 1 ? 3.2 : 2.2), X + .1, y + h, 0); if (t.bull > 1) box('dark', .12, .3, 1.8, X + .06, yb + .16, 0); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3));
    g.userData.shared = true; g.userData.ex = EX; g.computeBoundingSphere(); return (_geo[key] = g);
  }
  const _wg = {};
  function wheelGeo(r, w, st, lod) {
    const key = [r, w, st, lod].join(); if (_wg[key]) return _wg[key];
    const L = [], M4 = SkyAceWorld.M4, n = lod ? 14 : 36, W = w / 2, rr = r * .74;
    const pr = [[rr * .98, -W * .9], [r * .9, -W], [r * .975, -W * .86], [r, -W * .6], [r, W * .6], [r * .975, W * .86], [r * .9, W], [rr * .98, W * .9]].map(a => new THREE.Vector2(a[0], a[1]));
    L.push([new THREE.LatheGeometry(pr, n), '#1a1b1e', M4(0, 0, 0, Math.PI / 2)]);
    if (!lod) for (const y of [-.4, 0, .4]) L.push([new THREE.TorusGeometry(r * 1.0005, .006, 4, n), '#08090a', M4(0, 0, y * W)]);
    const rim = st === 'black' ? '#23262b' : st === 'gold' ? '#c79a3a' : st === 'plain' ? '#9aa1a8' : '#c9ced4';
    for (const s of [1, -1]) {
      L.push([new THREE.CylinderGeometry(rr, rr * .98, W * .9, n, 1, true), '#2b2e33', M4(0, 0, s * W * .45, Math.PI / 2)]);
      L.push([new THREE.TorusGeometry(rr * .985, r * .03, lod ? 4 : 8, n), st === 'black' ? '#d8262e' : rim, M4(0, 0, s * W * .92)]);
      L.push([new THREE.CylinderGeometry(rr * .74, rr * .74, .016, n), '#6d7278', M4(0, 0, s * W * .24, Math.PI / 2)]);
      if (!lod) L.push([new THREE.BoxGeometry(rr * .36, rr * .62, W * .3), '#d8262e', M4(-rr * .56, rr * .1, s * W * .32, 0, 0, .2)]);
      const k = st === 'plain' ? 5 : 10; for (let i = 0; i < k; i++) { const a = i / k * TAU + (st === 'plain' ? 0 : i % 2 ? -.2 : 0); const g = new THREE.BoxGeometry(rr * .86, r * (st === 'plain' ? .16 : .075), W * .16); { const p = g.attributes.position; for (let j = 0; j < p.count; j++) if (p.getX(j) < 0) p.setZ(j, p.getZ(j) - s * W * .22); } g.computeVertexNormals(); L.push([g, rim, M4(Math.cos(a) * rr * .53, Math.sin(a) * rr * .53, s * W * .8, 0, 0, a)]); }
      L.push([new THREE.CylinderGeometry(r * .11, r * .13, W * .4, 12), rim, M4(0, 0, s * W * .58, Math.PI / 2)]);
    }
    const g = SkyAceWorld.mergeGeos(L); g.userData.shared = true; return (_wg[key] = g);
  }
  let _wm = null;
  const wheelMat = env => (_wm && _wm._e === env ? _wm : (_wm = Object.assign(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .42, metalness: .55, envMap: env, envMapIntensity: .9 }), { _e: env })));
  function material(type, o, env, K) {
    const M = paint(type, o, K);
    const base = { map: M.map, vertexColors: true, alphaTest: .5, emissive: '#ffffff', emissiveMap: M.emissiveMap, emissiveIntensity: o.night ? 1.7 : .85, roughness: 1, roughnessMap: M.orm, metalness: 1, metalnessMap: M.orm, envMap: env, envMapIntensity: o.envI || 1 };
    /* o verniz custa quase o dobro por píxel: em telemóvel só o carro do jogador o leva */
    const m = o.lite ? new THREE.MeshStandardMaterial(Object.assign(base, { envMapIntensity: 1.25 })) : new THREE.MeshPhysicalMaterial(Object.assign(base, { clearcoat: 1, clearcoatMap: M.orm, clearcoatRoughness: .045 }));
    /* reflexos a rasar mais vivos: a chapa "agarra" o horizonte */
    if (o.sw) { const u = o.sw; m.onBeforeCompile = sh => { Object.assign(sh.uniforms, u); sh.vertexShader = sh.vertexShader.replace('void main() {', 'varying vec3 vPW;\nvoid main() {').replace('#include <project_vertex>', '#include <project_vertex>\n { vec4 q = vec4(transformed, 1.);\n#ifdef USE_INSTANCING\n q = instanceMatrix * q;\n#endif\n vPW = (modelMatrix * q).xyz; }');
      sh.fragmentShader = sh.fragmentShader.replace('void main() {', 'varying vec3 vPW; uniform vec4 uSwO; uniform vec3 uSwF, uSwC;\nvoid main() {').replace('#include <opaque_fragment>', `{ vec3 V = normalize(vPW - cameraPosition), Nw = inverseTransformDirection(normal, viewMatrix), Rf = reflect(V, Nw); if (Rf.y > .05) { vec3 h = vPW + Rf * ((uSwO.y - vPW.y) / Rf.y) - uSwO.xyz; float a = dot(h.xz, uSwF.xy) + uSwO.w, b = abs(dot(h.xz, vec2(-uSwF.y, uSwF.x))); float f = abs(fract(a / 15.) - .5) * 15.; float l = smoothstep(2.3, .5, f) * smoothstep(6.6, 5., b) * smoothstep(1., 2.6, b); float fr = .1 + .9 * pow(1. - max(0., dot(-V, Nw)), 4.); outgoingLight += uSwC * l * fr; } }\n#include <opaque_fragment>`); }; m.customProgramCacheKey = () => 'pfcar'; }
    m.userData.maps = M; return m;
  }
  let _bg = null, _bm = null, _dg = null, _dm = null;
  const blobGeo = () => _bg || (_bg = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), _bg.userData.shared = true, _bg);
  function blobMat() { if (_bm) return _bm; const c = document.createElement('canvas'); c.width = 128; c.height = 64; const x = c.getContext('2d'); x.filter = 'blur(7px)'; x.fillStyle = 'rgba(0,0,0,.95)'; x.fillRect(16, 12, 96, 40); const t = new THREE.CanvasTexture(c); _bm = new THREE.MeshBasicMaterial({ map: t, transparent: true, opacity: .72, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }); _bm.userData.shared = true; return _bm; }
  const blurGeo = () => _dg || (_dg = new THREE.CircleGeometry(1, 30), _dg.userData.shared = true, _dg);
  /* jante desfocada em andamento (evita as rodas a "andar para trás") */
  function blurMat() { if (_dm) return _dm; const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); for (let r = 63; r > 0; r--) { const v = 70 + 60 * Math.sin(r * .55) + (r > 57 ? 70 : 0) + (r < 12 ? 60 : 0); x.fillStyle = `rgba(${v},${v + 4},${v + 10},1)`; x.beginPath(); x.arc(64, 64, r, 0, TAU); x.fill(); } for (let i = 0; i < 26; i++) { x.fillStyle = `rgba(255,255,255,${Math.random() * .08})`; x.beginPath(); x.moveTo(64, 64); const a = Math.random() * TAU; x.arc(64, 64, 62, a, a + .22); x.fill(); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; _dm = new THREE.MeshStandardMaterial({ map: t, transparent: true, opacity: .8, roughness: .35, metalness: .5 }); _dm.userData.shared = true; return _dm; }
  /* carro completo. o: {color, accent, livery, num, roof, rim, night, K} */
  function make(type, o, env) {
    o = o || {}; const t = T[type], K = o.K || (Arcade3D.coarse() ? .5 : 1), g = new THREE.Group(), rig = new THREE.Group(), inner = new THREE.Group(), body = new THREE.Group(), cy = .52; /* rig = tudo o que roda no ar, em volta do centro do carro */ rig.position.y = cy; rig.rotation.order = 'YZX'; inner.position.y = -cy; g.add(rig); rig.add(inner); inner.add(body);
    const mat = o.mat || material(type, o, env, K), geo = bodyGeo(type, o.lod), mesh = new THREE.Mesh(geo, mat); mesh.castShadow = mesh.receiveShadow = true; body.add(mesh);
    const wheels = [], front = [], hubs = [], blur = [], wg = wheelGeo(t.r, t.vent ? .3 : .23, o.rim || (t.vent ? 'silver' : 'plain'), o.lod), wm = wheelMat(env);
    for (const [x, f] of [[t.wf, 1], [t.wr, 0]]) for (const s of [1, -1]) { const st = new THREE.Group(), w = new THREE.Mesh(wg, wm); w.castShadow = true; st.position.set(x, t.r, s * (shape(type).sec(x)[2][0] - (t.vent ? .175 : .14))); st.add(w); inner.add(st); wheels.push(w); hubs.push(st); if (!o.lod) { const bd = new THREE.Mesh(blurGeo(), blurMat()); bd.scale.setScalar(t.r * .72); bd.position.z = s * (t.vent ? .152 : .117); if (s < 0) bd.rotation.y = Math.PI; bd.visible = false; bd.renderOrder = 3; st.add(bd); blur.push(bd); } if (f) front.push(st); }
    /* luz de travagem (barra acesa) e chamas do nitro */
    const S = shape(type), brake = new THREE.Mesh(new THREE.BoxGeometry(.02, .05, S.hw(-S.X) * 1.8), new THREE.MeshBasicMaterial({ color: '#ff2030', toneMapped: false, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false })); brake.position.set(-S.X - .055, (S.sh(-S.X) + lerp(t.bot, S.sh(-S.X), .5)) / 2 + .02, 0); body.add(brake);
    let siren = null; if (t.bar) { const B = [], bx = (c, z) => { const q = new THREE.Mesh(new THREE.BoxGeometry(.2, .085, .46), new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 1, roughness: .2, envMap: env })); q.position.set(-.28, t.bar + .095, z); body.add(q); B.push(q.material); }; bx('#ff1a2c', .3); bx('#1a5cff', -.3); siren = B; }
    /* sombra de contacto e néon por baixo */
    const blob = new THREE.Mesh(blobGeo(), blobMat()); blob.scale.set(S.X * 2 + .7, 1, t.W + .75); blob.position.y = .035; blob.renderOrder = 1; inner.add(blob); let glow = null; if (o.glow) { glow = new THREE.Mesh(blobGeo(), new THREE.MeshBasicMaterial({ map: Arcade3D.glowTex(), color: o.glow, transparent: true, opacity: .8, depthWrite: false, blending: THREE.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -5, polygonOffsetUnits: -5 })); glow.scale.set(S.X * 2 + 3, 1, t.W + 2.8); glow.position.y = .045; glow.renderOrder = 2; inner.add(glow); }
    g.userData = { rig, inner, cy, hubs, blur, blob, glow, t, type, body, mesh, mat, wheels, front, brake, siren, ex: geo.userData.ex, X: S.X, H: S.H, r: t.r };
    return g;
  }
  /* trânsito: um InstancedMesh por tipo, rodas incluídas (não rodam — ninguém dá por isso) */
  function fleet(type, n, env, o) {
    const t = T[type], K = Arcade3D.coarse() ? .35 : .5, mat = material(type, Object.assign({ color: type === 'taxi' ? '#ffffff' : '#ffffff' }, o || {}), env, K), im = new THREE.InstancedMesh(bodyGeo(type, 1), mat, n), wi = new THREE.InstancedMesh(wheelGeo(t.r, .23, 'plain', 1), wheelMat(env), n * 4);
    im.castShadow = im.receiveShadow = true; wi.castShadow = true; im.frustumCulled = wi.frustumCulled = false; im.instanceMatrix.setUsage(THREE.DynamicDrawUsage); wi.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    const c = new THREE.Color('#fff'); for (let i = 0; i < n; i++) im.setColorAt(i, c);
    const sx = shape(type), off = []; for (const x of [t.wf, t.wr]) for (const s of [1, -1]) off.push(new THREE.Matrix4().makeTranslation(x, t.r, s * (sx.sec(x)[2][0] - .14)));
    const q = new THREE.Matrix4();
    return { im, wi, t, L: t.L, W: t.W, set(i, m) { im.setMatrixAt(i, m); for (let k = 0; k < 4; k++) wi.setMatrixAt(i * 4 + k, q.multiplyMatrices(m, off[k])); }, color(i, col) { im.setColorAt(i, c.set(col)); }, flush() { im.instanceMatrix.needsUpdate = wi.instanceMatrix.needsUpdate = true; } };
  }
  function dispose() { }
  return { T, make, fleet, material, bodyGeo, wheelGeo, shape, dispose };
})();
