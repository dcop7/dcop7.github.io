/* ══════════════════════════════════════════════════════════════════
   Prego a Fundo — física dos despistes (dez/2026)
   Usa a Rapier (js/vendor, a mesma da Implosão). A condução continua a
   ser "de jogo"; quem passa para a física são os carros derrubados, os
   destroços, os cones, as barreiras e os caixotes. Se a Rapier não
   carregar, o jogo segue com o cálculo simples que já tinha.
══════════════════════════════════════════════════════════════════ */
const TurboPhys = (function () {
  'use strict';
  let _p = null; const lerp = (a, b, t) => a + (b - a) * t;
  function load() {
    return _p || (_p = new Promise((res, rej) => {
      const go = () => window.RAPIER.init().then(() => res(window.RAPIER), rej); if (window.RAPIER) return go();
      const s = document.createElement('script'); s.src = 'js/vendor/rapier3d.min.js'; s.onload = go; s.onerror = () => { _p = null; rej(new Error('rapier')); }; document.head.appendChild(s);
    }));
  }
  const GROUND = 0x00010006, CAR = 0x00020003, PROP = 0x00040007;
  function create(R, w) {
    const W = new R.World({ x: 0, y: -20, z: 0 }), live = new Set(), q = {};
    /* chão: estrada + encosta de cada lado, e as bermas como muros baixos */
    w.paths.forEach((p, pi) => {
      const st = 3, n = Math.floor(p.L / st), O = [-46, -20, -8, -1.2], V = [], I = [], C = 13, sk = w.openAt(pi), gap = s => p.gaps.some(g => s > g.a - 1 && s < g.b + 1), Wv = [], Wi = [];
      for (let i = 0; i <= n; i++) {
        const s = i === n && p.closed ? 0 : i * st, h = p.half(s);
        for (let c = 0; c < C; c++) { const side = c < 4 ? -1 : c > 8 ? 1 : 0, d = side ? side * (h - O[c < 4 ? c : 12 - c]) : (c - 6) / 2 * h; p.at(s, d, q); V.push(q.x, side ? Math.min(w.H(q.x, q.z), q.y + 12) : q.y, q.z); }
        for (const e of [-1, 1]) { p.at(s, e * (h + .55), q); Wv.push(q.x, q.y - .4, q.z, q.x, q.y + 1.25, q.z); }
      }
      for (let i = 0; i < n; i++) {
        const s = (i + .5) * st, a = i * C, g = gap(s); for (let c = 0; c < C - 1; c++) { if (pi && (c < 4 || c > 7)) continue; if (g && c > 2 && c < 9) continue; I.push(a + c, a + c + C, a + c + 1, a + c + 1, a + c + C, a + c + C + 1); }
        for (const e of [0, 1]) { p.at(s, 0, q); if (g || sk(s, q, p.half(s), e ? 1 : -1)) continue; const b = i * 4 + e * 2; Wi.push(b, b + 1, b + 4, b + 1, b + 5, b + 4); }
      }
      const add = (v, t) => { if (t.length) W.createCollider(R.ColliderDesc.trimesh(new Float32Array(v), new Uint32Array(t)).setFriction(.55).setRestitution(.2).setCollisionGroups(GROUND)); };
      add(V, I); add(Wv, Wi);
      /* rampas: cunhas */
      for (const r of p.ramps) { if (r.full) continue; const P = []; for (const [s, k] of [[r.a, 0], [r.a + r.len * .55, 0], [r.a + r.len - .1, 0], [r.a + r.len - .1, 1]]) for (const e of [-1, 1]) { const d = r.d + e * r.w / 2; p.at(s, d, q); P.push(q.x, k ? q.y - .2 : p.surf(s, d), q.z); } const c = R.ColliderDesc.convexHull(new Float32Array(P)); if (c) W.createCollider(c.setFriction(.5).setCollisionGroups(GROUND)); }
    });
    const body = (o, damp) => { const b = W.createRigidBody(R.RigidBodyDesc.dynamic().setTranslation(o.x, o.y, o.z).setRotation(o.q || { x: 0, y: 0, z: 0, w: 1 }).setLinvel(o.vx || 0, o.vy || 0, o.vz || 0).setAngvel({ x: o.wx || 0, y: o.wy || 0, z: o.wz || 0 }).setCcdEnabled(!!o.ccd).setLinearDamping(.12).setAngularDamping(damp)); live.add(b); return b; };
    return {
      /* o.L, o.W, o.H em metros; a origem do corpo é o centro do carro, a cy do chão */
      car(o) { const b = body(Object.assign({ ccd: true }, o), .55), cy = o.cy, h = Math.min(.95, o.H * .66), hh = (h - .2) / 2; W.createCollider(R.ColliderDesc.cuboid(o.L / 2 * .95, hh, o.W / 2 * .95).setTranslation(0, .2 + hh - cy, 0).setDensity(1).setFriction(.42).setRestitution(.28).setCollisionGroups(CAR), b); const ch = (o.H - h) / 2; if (ch > .08) W.createCollider(R.ColliderDesc.cuboid(o.L * (o.H > 1.7 ? .4 : .22), ch, o.W * .37).setTranslation(-o.L * .05, h + ch - cy, 0).setDensity(.25).setFriction(.42).setRestitution(.2).setCollisionGroups(CAR), b); return b; },
      box(o, hx, hy, hz, oy) { const b = body(o, .35); W.createCollider(R.ColliderDesc.cuboid(hx, hy, hz).setTranslation(0, oy || 0, 0).setDensity(.4).setFriction(.6).setRestitution(.3).setCollisionGroups(PROP), b); return b; },
      rem(b) { if (b && live.delete(b)) W.removeRigidBody(b); },
      step(dt) { if (!live.size) return; W.timestep = Math.min(.034, Math.max(.004, dt)); W.step(); },
      get n() { return live.size; }, free() { live.clear(); try { W.free(); } catch (e) {} },
    };
  }
  return { load, create };
})();
