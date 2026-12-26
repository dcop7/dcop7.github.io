/* ══════════════════════════════════════════════════════════════════
   Operação Soneca — carros (dez/2026)
   Carroçaria feita por superfícies curvas contínuas (flancos, capô,
   frente, vidros, tejadilho) divididas em células: cada célula é chapa,
   plástico, vidro ou farol, por isso nada fica sobreposto nem pisca ao
   longe com a mira a 14×. Medidas em metros, frente virada a +x.
     SniperCar.make(type, color, env)   → carro que anda (rodas à parte)
     SniperCar.lot(scene, env, list)    → estacionados, instanciados
══════════════════════════════════════════════════════════════════ */
const SniperCar = (function () {
  'use strict';
  const TAU = Math.PI * 2, clamp = (v, a, b) => (v < a ? a : v > b ? b : v), lerp = (a, b, t) => a + (b - a) * t;
  /* x: cowl(A0) topo do para-brisas(A1) topo do óculo(C1) base do óculo(C0); B = pilar central */
  const T = {
    sedan: { L: 4.55, W: 1.8, bot: .27, belt: .94, roof: 1.43, A0: .98, A1: .22, C1: -.98, C0: -1.62, B: -.36, hood: .86, nose: .7, boot: .98, tail: .93, r: .325, wf: 1.36, wr: -1.36 },
    hatch: { L: 4.05, W: 1.76, bot: .27, belt: .94, roof: 1.47, A0: 1.0, A1: .3, C1: -1.42, C0: -1.86, B: -.3, hood: .88, nose: .72, boot: .95, tail: .93, r: .315, wf: 1.26, wr: -1.26 },
    suv: { L: 4.5, W: 1.88, bot: .36, belt: 1.1, roof: 1.68, A0: .98, A1: .34, C1: -1.68, C0: -2.02, B: -.34, hood: 1.05, nose: .88, boot: 1.12, tail: 1.08, r: .37, wf: 1.37, wr: -1.37, clad: 1 },
    van: { L: 4.95, W: 1.94, bot: .3, belt: 1.14, roof: 2.02, A0: 1.72, A1: .98, C1: -2.3, C0: -2.4, B: .16, hood: 1.02, nose: .84, boot: 1.12, tail: 1.1, r: .34, wf: 1.62, wr: -1.55, van: 1 },
  };
  T.taxi = Object.assign({}, T.sedan, { taxi: 1 }); T.police = T.sedan;
  /* interpolação cúbica monótona */
  function curve(P) {
    const n = P.length, d = [], m = []; for (let i = 0; i < n - 1; i++) d.push((P[i + 1][1] - P[i][1]) / (P[i + 1][0] - P[i][0]));
    for (let i = 0; i < n; i++) m.push(i === 0 ? d[0] : i === n - 1 ? d[n - 2] : d[i - 1] * d[i] <= 0 ? 0 : 2 * d[i - 1] * d[i] / (d[i - 1] + d[i]));
    return x => { if (x <= P[0][0]) return P[0][1]; if (x >= P[n - 1][0]) return P[n - 1][1]; let i = 0; while (x > P[i + 1][0]) i++; const h = P[i + 1][0] - P[i][0], t = (x - P[i][0]) / h, a = t * t, b = a * t; return (2 * b - 3 * a + 1) * P[i][1] + (b - 2 * a + t) * h * m[i] + (3 * a - 2 * b) * P[i + 1][1] + (b - a) * h * m[i + 1]; };
  }
  const COL = { paint: '#ffffff', dark: '#15171a', black: '#0a0b0d', grey: '#3a3e44', seat: '#3a3632', silver: '#c9ced4', white: '#fff8ea', red: '#c4141c', amber: '#ff9a20', plate: '#eef1f2', green: '#2f8f5a' };
  const BUCKET = { paint: 'paint', glass: 'glass', dark: 'trim', black: 'trim', grey: 'trim', seat: 'trim', plate: 'trim', silver: 'metal', green: 'trim', white: 'lamp', red: 'lamp', amber: 'lamp' };

  function parts(type, lod) {
    const t = T[type] || T.sedan, B = {}, c = new THREE.Color(), X = t.L / 2;
    const buf = k => B[BUCKET[k]] || (B[BUCKET[k]] = { P: [], N: [], C: [] });
    const tri = (k, a, b, d, na, nb, nd) => { const q = buf(k); c.set(COL[k] || '#ffffff'); for (const [p, n] of [[a, na], [b, nb], [d, nd]]) { q.P.push(...p); q.N.push(...n); q.C.push(c.r, c.g, c.b); } };
    /* superfície f(s,t) partida pelas quebras S e Q; pick(i,j) diz o material da célula; out = sentido "para fora" */
    function surf(f, S, Q, pick, sub, out) {
      const e = 1e-3, nrm = f.n || ((s, q) => { const s0 = Math.max(S[0], s - e), s1 = Math.min(S[S.length - 1], s + e), q0 = Math.max(Q[0], q - e), q1 = Math.min(Q[Q.length - 1], q + e), a = f(s0, q), b = f(s1, q), d = f(s, q0), g = f(s, q1), u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [g[0] - d[0], g[1] - d[1], g[2] - d[2]]; let n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; const l = Math.hypot(...n) || 1; n = n.map(x => x / l); const o = out(f(s, q)); return n[0] * o[0] + n[1] * o[1] + n[2] * o[2] < 0 ? n.map(x => -x) : n; });
      for (let i = 0; i < S.length - 1; i++) for (let j = 0; j < Q.length - 1; j++) {
        const k = pick(i, j, (S[i] + S[i + 1]) / 2, (Q[j] + Q[j + 1]) / 2); if (!k) continue; const [ns, nq] = sub(i, j);
        for (let a = 0; a < ns; a++) for (let b = 0; b < nq; b++) {
          const s0 = lerp(S[i], S[i + 1], a / ns), s1 = lerp(S[i], S[i + 1], (a + 1) / ns), q0 = lerp(Q[j], Q[j + 1], b / nq), q1 = lerp(Q[j], Q[j + 1], (b + 1) / nq);
          const p = [f(s0, q0), f(s1, q0), f(s1, q1), f(s0, q1)], n = [nrm(s0, q0), nrm(s1, q0), nrm(s1, q1), nrm(s0, q1)];
          const u = p[1].map((x, h) => x - p[0][h]), v = p[3].map((x, h) => x - p[0][h]), g = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], ok = g[0] * n[0][0] + g[1] * n[0][1] + g[2] * n[0][2] >= 0;
          if (ok) { tri(k, p[0], p[1], p[2], n[0], n[1], n[2]); tri(k, p[0], p[2], p[3], n[0], n[2], n[3]); } else { tri(k, p[0], p[2], p[1], n[0], n[2], n[1]); tri(k, p[0], p[3], p[2], n[0], n[3], n[2]); }
        }
      }
    }
    const geo = (k, g, x, y, z, rx, ry, rz, sx, sy, sz) => { const q = g.index ? g.toNonIndexed() : g; q.applyMatrix4(SkyAceWorld.M4(x || 0, y || 0, z || 0, rx, ry, rz, sx, sy, sz)); const b = buf(k), p = q.attributes.position, n = q.attributes.normal; c.set(COL[k] || k); for (let i = 0; i < p.count; i++) { b.P.push(p.getX(i), p.getY(i), p.getZ(i)); b.N.push(n.getX(i), n.getY(i), n.getZ(i)); b.C.push(c.r, c.g, c.b); } };
    const box = (k, w, h, d, x, y, z, rx, ry, rz) => geo(k, new THREE.BoxGeometry(w, h, d), x, y, z, rx, ry, rz);

    /* ── corpo ── */
    const sr = .075, H = t.W / 2, AR = t.r + .062;
    const top = curve(t.van || type === 'hatch' || t.clad ? [[-X, t.tail - .03], [t.C0, t.boot], [t.A0, t.belt + .005], [X - .55, t.hood], [X - .16, lerp(t.hood, t.nose, .45)], [X, t.nose]] : [[-X, t.tail - .06], [-X + .14, t.tail], [t.C0, t.boot], [t.A0, t.belt + .005], [X - .5, t.hood], [X - .14, lerp(t.hood, t.nose, .45)], [X, t.nose]]);
    const plan = x => { const k = clamp((Math.abs(x) - (X - .72)) / .72, 0, 1); return 1 - (x > 0 ? .17 : .1) * Math.pow(k, 2.3); };
    const yb = x => { let y = t.bot + .05 * Math.pow(clamp((Math.abs(x) - (X - .5)) / .5, 0, 1), 2); for (const w of [t.wf, t.wr]) { const d = Math.abs(x - w); if (d < AR) y = Math.max(y, t.r + Math.sqrt(Math.max(0, AR * AR - d * d))); } return y; };
    const T1 = .66, T2 = .78;
    const zSide = (x, y) => { const hw = H * plan(x), u = clamp((y - t.bot) / (t.belt - t.bot), 0, 1.1); return hw * (.945 + .055 * Math.sin(Math.min(1, u * 1.15 + .1) * Math.PI * .62)) + .016 * Math.exp(-Math.pow((u - .78) / .07, 2)) - .012 * Math.exp(-Math.pow((u - .3) / .12, 2)); };
    const side = sg => { const f = (x, q) => {
      const tp = top(x), y0 = Math.min(yb(x), tp - sr - .05), y1 = tp - sr;
      const zAt = y => zSide(x, y);
      if (q <= T1) { const y = lerp(y0, y1, q / T1); return [x, y, sg * zAt(y)]; }
      const z1 = zAt(y1); if (q <= T2) { const a = (q - T1) / (T2 - T1) * Math.PI / 2; return [x, y1 + Math.sin(a) * sr, sg * (z1 - sr * (1 - Math.cos(a)))]; }
      const u = (q - T2) / (1 - T2), zz = (z1 - sr) * (1 - u); return [x, tp + .035 * (1 - Math.pow(1 - u, 2)) * clamp((X - Math.abs(x)) / .5, 0, 1), sg * zz];
    };
    /* normais do flanco: calculadas na superfície sem as cavas das rodas (senão ficavam mossas à volta delas) */
    f.n = (x, q) => { const e = 2e-3, x0 = clamp(x, -X + e, X - e), p = f(x0, q), v = (a, b) => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l * b]; }; const dzx = (zSide(x0 + e, Math.min(p[1], top(x0) - sr)) - zSide(x0 - e, Math.min(p[1], top(x0) - sr))) / (2 * e), dtx = (top(x0 + e) - top(x0 - e)) / (2 * e); if (q <= T1) { const dzy = (zSide(x0, p[1] + e) - zSide(x0, p[1] - e)) / (2 * e); return v([-dzx, -dzy, 1], sg); } if (q <= T2) { const a = (q - T1) / (T2 - T1) * Math.PI / 2; return v([-dzx * Math.cos(a) - dtx * Math.sin(a), Math.sin(a), Math.cos(a)], sg); } return v([-dtx, 1, .05], sg); };
    return f; };
    const sx = new Set([-X, -X + .03, -X + .27, X - .36, X - .03, X, t.C0, t.A0]), g = .006, door = [];
    for (const w of [t.wf, t.wr]) for (let i = 0; i <= (lod ? 6 : 14); i++) sx.add(w - Math.cos(i / (lod ? 6 : 14) * Math.PI) * AR);
    const dA = t.A0 - .12, dC = t.van ? t.wr + AR + .1 : t.wr + AR * .75; for (const x of [dA, t.B, dC]) { door.push(x); sx.add(x - g); sx.add(x + g); }
    if (t.A0 + .06 < X - .4) { sx.add(t.A0 + .06); } const SX = [...sx].sort((a, b) => a - b).filter((v, i, a) => !i || v - a[i - 1] > .004);
    const QS = [0, .1, .4, .46, .54, .6, T1, T2, 1], isDoor = x => door.some(d => Math.abs(x - d) < g * .9), arch = x => [t.wf, t.wr].some(w => Math.abs(x - w) < AR);
    for (const sg of [1, -1]) surf(side(sg), SX, QS, (i, j, x, q) => {
      if (x > t.C0 && x < t.A0 && q > T2) return null;
      if (q < .1) return 'dark'; if (t.clad && arch(x) && q < .4) return 'dark';
      if (isDoor(x) && q < T1) return 'black';
      if (x > X - .36 && x < X - .03 && q > .4 && q < .6) return 'white'; if (x < -X + .27 && x > -X + .03 && q > .4 && q < .6) return 'red';
      return 'paint';
    }, (i, j) => { const l = SX[i + 1] - SX[i], q = lod ? 1 : j === 6 ? 3 : j === 1 || j === 7 ? 3 : 1; return [Math.max(1, Math.ceil(l / (lod ? .5 : .16))), lod && j === 6 ? 2 : q]; }, p => [p[0] * .05, p[1] > top(p[0]) - .01 ? 1 : .05, p[2] * 2]);
    /* frente e traseira */
    for (const e of [1, -1]) {
      const S1 = side(1), Z = [-1, -.98, -.62, -.58, -.27, .27, .58, .62, .98, 1], Y = [0, .1, .2, .33, .4, .6, T1, T2];
      surf((z, q) => { const p = S1(e * X, q); return [e * (X + .05 * (1 - z * z) * (q < T1 ? 1 : 1 - (q - T1) / (T2 - T1))), p[1], p[2] * z]; }, Z, Y, (i, j, z, q) => { const a = Math.abs(z);
        if (q < .1) return 'dark'; if (e > 0) { if (q > .4 && q < .6) return a > .62 && a < .98 ? 'white' : a < .58 ? 'black' : 'paint'; if (q > .1 && q < .2) return a < .58 ? 'black' : a > .62 && a < .98 ? 'dark' : 'paint'; if (q > .2 && q < .33 && a < .27) return 'plate'; }
        else { if (q > .4 && q < .6) return a > .62 && a < .98 ? 'red' : a < .27 ? 'plate' : 'paint'; if (q < .2) return 'dark'; } return 'paint'; }, i => [lod ? 1 : (Z[i + 1] - Z[i]) > .2 ? 3 : 1, 1], () => [e, 0, 0]);
      if (e > 0 && !lod) for (let k = 0; k < 4; k++) { const p = S1(X, .43 + k * .045); box('silver', .02, .008, t.W * .5, X + .045, p[1], 0); }
    }
    /* cavas das rodas e fundo */
    for (const w of [t.wf, t.wr]) geo('black', new THREE.CylinderGeometry(AR + .005, AR + .005, t.W * .88, lod ? 10 : 20, 1, true, Math.PI * .5 - 1.65, 3.3).scale(-1, 1, 1), w, t.r, 0, Math.PI / 2, 0, 0), box('black', AR * 1.9, .5, t.W * .5, w, t.r + .12, 0);
    box('black', t.L - .5, .06, t.W * .86, 0, t.bot + .02, 0);

    /* ── habitáculo ── */
    const S0 = side(1), zb = S0((t.A0 + t.C0) / 2, T2)[2] - .012, zt = zb * (t.van ? .9 : .8), yr = t.roof - (t.van ? .07 : .06), yB = t.belt - .004, bow = t.van ? .16 : .12, bowR = t.van ? .03 : .09;
    const A = v => lerp(t.A0, t.A1, v), C = v => lerp(t.C0, t.C1, v), zS = v => lerp(zb, zt, Math.pow(v, 1.25)), cs = s => 1 - .045 * Math.pow(Math.abs(2 * s - 1), 5);
    const toS = (x, v) => (x - C(v)) / (A(v) - C(v)), sB = toS(t.B, .5), sD = toS(dC - .02, .5);
    const VS = [0, .05, .09, .86, .9, 1], SS = [0, .075, .09, sD > .2 && !t.van ? sD - .012 : null, sD > .2 && !t.van ? sD + .012 : null, sB - .03, sB + .03, .915, .93, 1].filter(x => x != null).sort((a, b) => a - b);
    for (const sg of [1, -1]) surf((s, v) => [lerp(C(v), A(v), s), lerp(yB, yr, v), sg * zS(v) * cs(s)], SS, VS, (i, j, s, v) => {
      if (v < .05 || v > .9) return 'paint'; if (s < .075 || s > .93) return 'paint'; if (t.van && s < sB) return 'paint';
      if (v < .09 || v > .86 || s < .09 || s > .915 || Math.abs(s - sB) < .03 || (!t.van && sD > .2 && Math.abs(s - sD) < .013)) return 'black'; return 'glass';
    }, (i, j) => [lod ? 1 : Math.max(1, Math.ceil((SS[i + 1] - SS[i]) / .12)), lod ? 1 : j === 2 ? 4 : 1], () => [0, .2, sg]);
    const WS = [-1, -.94, -.91, .91, .94, 1];
    surf((s, v) => [A(v) + bow * (1 - s * s), lerp(yB, yr, v), s * zS(v) * cs(1)], WS, [0, .05, .93, 1], (i, j, s, v) => Math.abs(s) > .94 ? 'paint' : v > .93 ? 'paint' : Math.abs(s) > .91 || v < .05 ? 'black' : 'glass', i => [i === 2 && !lod ? 8 : i === 2 ? 3 : 1, lod ? 1 : 3], () => [1, .6, 0]);
    surf((s, v) => [C(v) - bowR * (1 - s * s), lerp(yB, yr, v), s * zS(v) * cs(0)], [-1, -.84, -.8, .8, .84, 1], [0, .12, .16, .84, .88, 1], (i, j, s, v) => Math.abs(s) > .84 || v < .12 || v > .88 ? 'paint' : Math.abs(s) > .8 || v < .16 || v > .84 ? 'black' : t.van ? (Math.abs(s) < .05 ? 'black' : 'glass') : 'glass', i => [i === 2 && !lod ? 6 : i === 2 ? 2 : 1, lod ? 1 : 2], () => [-1, .4, 0]);
    surf((s, z) => { const k = 1 - z * z; return [lerp(t.C1 - bowR * k, t.A1 + bow * k, s), yr + (t.roof - yr) * (1 - Math.pow(Math.abs(z), 3.2)) * (1 - Math.pow(Math.abs(2 * s - 1), 7)), z * zt * cs(s)]; }, [0, .04, .12, .5, .88, .96, 1], [-1, -.94, -.8, 0, .8, .94, 1], () => t.taxi ? 'green' : 'paint', (i, j) => lod ? [1, 1] : [i === 2 || i === 3 ? 4 : 2, j === 2 || j === 3 ? 4 : 2], () => [0, 1, 0]);
    /* interior: tablier, volante, bancos */
    box('dark', .34, .2, t.W * .8, t.A0 - .12, t.belt - .1, 0); box('black', 2.6, .05, t.W * .8, -.3, t.bot + .1, 0); box('dark', .1, t.belt - t.bot, t.W * .84, t.C0 + .1, (t.belt + t.bot) / 2, 0);
    if (!lod) geo('black', new THREE.TorusGeometry(.18, .017, 6, 18), t.A0 - .42, t.belt + .02, -.38, 0, Math.PI / 2, 0, 1, 1, 1);
    const seat = (x, z, w) => { box('seat', .48, .16, w, x, t.bot + .24, z); box('seat', .13, .6, w, x - .27, t.bot + .52, z, 0, 0, .16); if (!lod) box('seat', .09, .17, w * .5, x - .34, t.bot + .92, z, 0, 0, .1); };
    const sx0 = t.van ? .55 : -.02; seat(sx0, -.4, .5); seat(sx0, .4, .5); if (!t.van) seat(sx0 - .92, 0, 1.25);
    /* espelhos, puxadores, escovas, escape, antena, barras */
    for (const sg of [1, -1]) {
      geo('paint', new THREE.SphereGeometry(.1, lod ? 6 : 12, lod ? 4 : 8), t.A0 - .3, t.belt + .07, sg * (H + .07), 0, 0, 0, .75, .72, 1.05); box('silver', .008, .1, .15, t.A0 - .378, t.belt + .07, sg * (H + .07));
      if (!lod) { for (const x of [t.B + .16, dC + .2]) { const p = S0(x, .56); geo('silver', new THREE.CapsuleGeometry(.013, .15, 3, 8), x, p[1], sg * (p[2] + .016), 0, 0, Math.PI / 2); } if (t.clad) { box('silver', 1.7, .03, .03, -.7, t.roof + .035, sg * zt * .86); for (const x of [-1.5, .1]) box('silver', .05, .06, .03, x, t.roof + .005, sg * zt * .86); } geo('black', new THREE.CylinderGeometry(.007, .007, .55, 5), A(.08) + bow * .75, t.belt + .07, sg * .33 + .1, 1.35, 0, .3); }
    }
    if (!lod) { geo('silver', new THREE.CylinderGeometry(.032, .032, .16, 12), -X - .01, t.bot + .06, H * .55, 0, 0, Math.PI / 2); geo('black', new THREE.CylinderGeometry(.006, .012, .16, 6), t.C1 + .16, t.roof + .06, 0, 0, 0, .5); }
    if (t.taxi) { box('white', .16, .13, .42, -.25, t.roof + .07, 0); box('dark', .2, .03, .46, -.25, t.roof + .01, 0); }
    const out = {}; for (const k in B) { const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(B[k].P, 3)); G.setAttribute('normal', new THREE.Float32BufferAttribute(B[k].N, 3)); G.setAttribute('color', new THREE.Float32BufferAttribute(B[k].C, 3)); out[k] = G; }
    return out;
  }
  /* roda: pneu com ombro, jante de cinco raios duplos, disco */
  function wheel(r, lod) {
    const L = [], M4 = SkyAceWorld.M4, n = lod ? 12 : 28, w = .105, pr = [[.6, -w], [.86, -w * 1.05], [.96, -w * .9], [1, -w * .6], [1, w * .6], [.96, w * .9], [.86, w * 1.05], [.6, w], [.6, -w]].map(([a, b]) => new THREE.Vector2(a * r, b));
    L.push([new THREE.LatheGeometry(pr, n), '#17181a', M4(0, 0, 0, Math.PI / 2, 0, 0)]);
    for (const s of [1, -1]) { L.push([new THREE.TorusGeometry(r * .63, .014, lod ? 4 : 6, n), '#cfd4d9', M4(0, 0, s * w * .92)]); L.push([new THREE.CylinderGeometry(r * .6, r * .6, .012, n), '#2a2d31', M4(0, 0, s * w * .3, Math.PI / 2, 0, 0)]); L.push([new THREE.CylinderGeometry(r * .15, r * .17, .05, 12), '#d8dce0', M4(0, 0, s * w * .72, Math.PI / 2, 0, 0)]);
      for (let i = 0; i < 5; i++) for (const o of lod ? [0] : [-.13, .13]) { const a = i / 5 * TAU + o; L.push([new THREE.BoxGeometry(r * .5, lod ? .07 : .034, .026), '#c6cbd1', M4(Math.cos(a) * r * .38, Math.sin(a) * r * .38, s * w * .74, 0, 0, a)]); } }
    return SkyAceWorld.mergeGeos(L);
  }
  const _g = {}, geoOf = (type, lod) => { const k = type + lod; return _g[k] || (_g[k] = { p: parts(type, lod), w: wheel((T[type] || T.sedan).r, lod) }); };
  function mats(env) {
    if (env.__carM) return env.__carM; const S = o => new THREE.MeshStandardMaterial(Object.assign({ vertexColors: true, envMap: env }, o));
    return (env.__carM = { trim: S({ roughness: .62, metalness: .1, envMapIntensity: .5 }), metal: S({ roughness: .22, metalness: .9, envMapIntensity: 1 }), wheel: S({ roughness: .48, metalness: .3, envMapIntensity: .7 }), lamp: new THREE.MeshStandardMaterial({ vertexColors: true, envMap: env, roughness: .12, metalness: .15, envMapIntensity: .9, emissive: '#ffffff', emissiveIntensity: .0 }),
      glass: new THREE.MeshPhysicalMaterial({ color: '#223040', metalness: .3, roughness: .04, clearcoat: 1, transparent: true, opacity: .5, envMap: env, envMapIntensity: 1.1, depthWrite: false }), paint: c => new THREE.MeshPhysicalMaterial({ color: c, vertexColors: true, metalness: .28, roughness: .34, clearcoat: 1, clearcoatRoughness: .05, envMap: env, envMapIntensity: .75 }), pc: {} });
  }
  function make(type, color, env) {
    const t = T[type] || T.sedan, G = geoOf(type, 0), M = mats(env), g = new THREE.Group(); if (t.taxi) color = '#17191d';
    for (const k in G.p) { const m = new THREE.Mesh(G.p[k], k === 'paint' ? (M.pc[color] || (M.pc[color] = M.paint(color))) : M[k]); m.castShadow = k !== 'glass' && k !== 'lamp'; m.receiveShadow = true; if (k === 'glass') m.renderOrder = 2; g.add(m); }
    g.userData.wheels = []; for (const x of [t.wf, t.wr]) for (const s of [1, -1]) { const w = new THREE.Mesh(G.w, M.wheel); w.position.set(x, t.r, s * (t.W / 2 - .115)); w.castShadow = true; g.add(w); g.userData.wheels.push(w); }
    /* anca do condutor (volante à esquerda) */
    g.userData.seat = [t.van ? .5 : -.08, t.bot + .4, -.4]; g.userData.T = t; return g;
  }
  function lot(scene, env, list) {
    if (!list.length) return; const M = mats(env), by = {}, c = new THREE.Color(), m = new THREE.Matrix4(), q = new THREE.Matrix4();
    list.forEach(o => { const k = o.type + (o.near ? 0 : 1); (by[k] = by[k] || []).push(o); });
    const pm = M.lotPaint || (M.lotPaint = M.paint('#ffffff'));
    for (const k in by) {
      const L = by[k], type = L[0].type, lod = +k.slice(-1), t = T[type] || T.sedan, G = geoOf(type, lod);
      for (const p in G.p) { const im = new THREE.InstancedMesh(G.p[p], p === 'paint' ? pm : M[p], L.length); L.forEach((o, i) => { im.setMatrixAt(i, m.compose(new THREE.Vector3(o.x, o.y, o.z), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), o.yaw), new THREE.Vector3(1, 1, 1))); if (p === 'paint') im.setColorAt(i, c.set(t.taxi ? '#17191d' : o.color)); }); im.castShadow = p === 'paint' || p === 'trim'; im.receiveShadow = true; if (p === 'glass') im.renderOrder = 2; im.computeBoundingSphere(); scene.add(im); }
      const im = new THREE.InstancedMesh(G.w, M.wheel, L.length * 4); let n = 0; L.forEach(o => { m.makeRotationY(o.yaw).setPosition(o.x, o.y, o.z); for (const x of [t.wf, t.wr]) for (const s of [1, -1]) im.setMatrixAt(n++, q.makeTranslation(x, t.r, s * (t.W / 2 - .115)).premultiply(m)); }); im.castShadow = true; im.computeBoundingSphere(); scene.add(im);
    }
  }
  return { make, lot, T, parts };
})();
