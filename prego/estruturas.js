/* Prego a Fundo — obras de engenharia sobre a estrada: looping, ilhas, guias, painéis de escolha e sinais de travagem */
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { LOOP } from './loop.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z), TAU = Math.PI * 2;

export function estruturas({ S, M, st, leve, noite, junta, osso, cx, malha, tela, mat }) {
  const pt = (s, d, y = 0) => { const e = M.at(s, d, {}); return V(e.x, e.y + y, e.z); };
  const zebra = tela(256, 64, (x, w, h) => { x.fillStyle = '#ffcf1a'; x.fillRect(0, 0, w, h); x.fillStyle = '#16181b'; for (let i = -1; i < 9; i++) { x.beginPath(); x.moveTo(i * 32, h); x.lineTo(i * 32 + 16, h); x.lineTo(i * 32 + 48, 0); x.lineTo(i * 32 + 32, 0); x.fill(); } }, 1);
  const betao = mat('#cfcac0', { roughness: .85, side: THREE.DoubleSide }), aco = mat('#e6eaee', { roughness: .35, metalness: .35 }), escuro = mat('#2b3037', { roughness: .6, metalness: .4 });
  const laranja = new THREE.MeshPhysicalMaterial({ color: '#ff5a14', roughness: .35, clearcoat: .8 }), mZebra = new THREE.MeshStandardMaterial({ map: zebra, roughness: .5, side: THREE.DoubleSide, emissive: '#fff', emissiveMap: zebra, emissiveIntensity: noite ? .35 : .06 });
  /* superfície por secções: cada secção é uma lista de pontos */
  const pele = (secs, uv) => { const P = [], U = [], I = [], w = secs[0].length; secs.forEach((q, i) => q.forEach((p, j) => { P.push(p.x, p.y, p.z); const u = uv(i, j); U.push(u[0], u[1]); if (i && j) { const c = i * w + j, a = c - w; I.push(a - 1, a, c - 1, a, c, c - 1); } })); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); return g; };
  const painel = (s, d, y, w, h, tex, lum, frente = 1) => { const e = M.at(s, d, {}), m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: tex, emissive: '#fff', emissiveMap: tex, emissiveIntensity: lum, side: frente ? THREE.FrontSide : THREE.DoubleSide })); m.position.set(e.x, e.y + y, e.z); m.rotation.y = -Math.PI / 2 - e.a; m.castShadow = true; S.add(m); return m; };

  /* ─ looping: tabuleiro com espessura, abas, nervuras, pernas até ao chão e sapatas ─ */
  const piso = tela(128, 256, (x, w, h) => { x.fillStyle = '#262b32'; x.fillRect(0, 0, w, h); for (let i = 0; i < 260; i++) { x.fillStyle = `rgba(255,255,255,${Math.random() * .05})`; x.fillRect(Math.random() * w, Math.random() * h, 3, 9); } x.fillStyle = '#ffb21a'; for (const y of [0, 128]) { x.beginPath(); for (const [a, b] of [[26, 96], [64, 44], [102, 96], [102, 70], [64, 18], [26, 70]]) x.lineTo(a, y + b); x.fill(); } x.fillStyle = '#fff'; x.fillRect(5, 0, 5, h); x.fillRect(118, 0, 5, h); }, 1);
  for (const s0 of st.loops) {
    const n = leve ? 72 : 128, cima = [], baixo = [], abaE = [], abaD = [], pes = [], q = {}, C = M.at(s0 + LOOP.saida / 2, LOOP.LE - LOOP.LS / 2, {});
    const em = u => { LOOP.em(u, q); const e = M.at(s0 + q.x, LOOP.LE - LOOP.LS * q.z, {}), sn = Math.sin(q.f), cs = Math.cos(q.f); return { p: V(e.x, e.y + q.y, e.z), n: V(-e.c * sn, cs, -e.s * sn), l: V(-e.s, 0, e.c), chao: e.y, u }; };
    const ponto = (o, d, h) => o.p.clone().addScaledVector(o.l, d).addScaledVector(o.n, h);
    for (let i = 0; i <= n; i++) { const o = em(LOOP.comp * i / n), w = LOOP.LW; cima.push([ponto(o, -w, .02), ponto(o, w, .02)]); baixo.push([ponto(o, w + .3, -.4), ponto(o, -w - .3, -.4)]); abaE.push([ponto(o, -w - .3, -.4), ponto(o, -w - .3, .5), ponto(o, -w - .02, .5), ponto(o, -w, .02)]); abaD.push([ponto(o, w, .02), ponto(o, w + .02, .5), ponto(o, w + .3, .5), ponto(o, w + .3, -.4)]); pes.push(o); }
    const lon = LOOP.comp / 6;
    S.add(malha(pele(cima, (i, j) => [j, i / n * lon]), new THREE.MeshStandardMaterial({ map: piso, roughness: .6, side: THREE.DoubleSide, emissive: '#fff', emissiveMap: piso, emissiveIntensity: noite ? .4 : .12 })));
    S.add(malha(junta([pele(abaE, (i, j) => [i / 4, j]), pele(abaD, (i, j) => [i / 4, j])]), Object.assign(laranja.clone(), { side: THREE.DoubleSide })), malha(pele(baixo, (i, j) => [i / 4, j]), Object.assign(escuro.clone(), { side: THREE.DoubleSide })));
    /* nervuras por fora e duas vigas que seguem a fita */
    const Q = [], passo = Math.round(n / 26); let ant = null;
    for (let i = passo; i < n; i += passo) { const o = pes[i], a = ponto(o, -LOOP.LW - .3, -.4), b = ponto(o, LOOP.LW + .3, -.4), c = ponto(o, -1.5, -1.25), d = ponto(o, 1.5, -1.25); if (Math.min(c.y, d.y, a.y, b.y) - o.chao < .15) { ant = null; continue; } Q.push(osso(a, c, .07), osso(b, d, .07), osso(c, d, .07)); if (ant) Q.push(osso(ant[0], c, .12), osso(ant[1], d, .12), osso(ant[0], d, .045)); ant = [c, d]; }
    /* quatro pernas inclinadas por fora da fita, com travessas e sapatas de betão */
    const SA = []; for (const lado of [-1, 1]) for (const fr of [-1, 1]) { const u = LOOP.comp * (.5 + fr * .13), o = em(u), topo = ponto(o, lado * (LOOP.LW + .4), -.5), base = pt(s0 + LOOP.saida / 2 + fr * 11, lado > 0 ? Math.max(M.hw(s0) + 1.1, LOOP.LE + 4.2) : st.bifs.find(b => b.gl && Math.abs(M.rel(b.s + b.gl, s0)) < 2).dc, -.2); Q.push(osso(base, topo, .3, .2)); SA.push(cx(1.5, .9, 1.5, base.x, base.y + .3, base.z)); const meio = u => base.clone().lerp(topo, u); if (fr > 0) for (let k = 1; k < 5; k++) { const o2 = em(LOOP.comp * (.5 - .13)), t2 = ponto(o2, lado * (LOOP.LW + .4), -.5), b2 = pt(s0 + LOOP.saida / 2 - 11, lado > 0 ? Math.max(M.hw(s0) + 1.1, LOOP.LE + 4.2) : st.bifs.find(b => b.gl && Math.abs(M.rel(b.s + b.gl, s0)) < 2).dc, -.2), k0 = k / 5; if (lado > 0) Q.push(osso(meio(k0), b2.clone().lerp(t2, k0), .09), osso(meio(k0), b2.clone().lerp(t2, (k + 1) / 5.5), .06)); } }
    S.add(malha(junta(Q), aco), malha(junta(SA), betao));
    /* rampa de entrada: chapa de transição e setas no chão a apontar para a fita */
    painel(s0 + 1, LOOP.LE, 7.4, 6.4, 1.5, tela(512, 120, (x, w, h) => { x.fillStyle = '#ff5a14'; x.fillRect(0, 0, w, h); x.strokeStyle = '#fff'; x.lineWidth = 8; x.strokeRect(7, 7, w - 14, h - 14); x.fillStyle = '#fff'; x.font = 'italic 900 84px system-ui'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('LOOPING', w / 2, h / 2 + 5); }), noite ? .8 : .3);
    S.add(malha(junta([-1, 1].map(k => { const a = pt(s0 + 1.05, LOOP.LE + k * 3.1, -.1); return osso(a, a.clone().setY(a.y + 8.3), .12); })), aco));
  }

  /* ─ ilhas: muro de betão com a forma exata que os carros sentem, ponta amortecida e guias do looping ─ */
  const muro = (f, a, b, h = .95) => { const s = [], n = Math.max(2, Math.round((b - a) / 3)); for (let i = 0; i <= n; i++) s.push(f(a + (b - a) * i / n)); return pele(s, (i, j) => [i * .6, j * .5]); };
  const cores = { turbo: '#0a6bff', salto: '#e0301e', loop: '#ff5a14' }, nomes = { turbo: 'TURBO', salto: 'SALTO', loop: 'LOOPING' };
  for (const q of st.bifs) {
    const sec = g => { const [a, b] = st.bordas(q, g), s = q.s + g, h = .95; return [pt(s, a, -.1), pt(s, a + .1, .3), pt(s, a + .28, h), pt(s, b - .28, h), pt(s, b - .1, .3), pt(s, b, -.1)]; };
    S.add(malha(muro(sec, .5, q.l), betao));
    const topo = []; for (let i = 0; i <= Math.round(q.l / 3); i++) { const g = Math.max(.5, i * 3 > q.l ? q.l : i * 3), [a, b] = st.bordas(q, g); topo.push([pt(q.s + g, a + .28, .965), pt(q.s + g, b - .28, .965)]); }
    S.add(malha(pele(topo, (i, j) => [i * .9, j]), new THREE.MeshStandardMaterial({ color: cores[q.tipo], roughness: .6, side: THREE.DoubleSide })));
    for (const g of [.5, q.l]) { const r = sec(g), sh = [r, r.map((p, i) => r[5 - i])]; S.add(malha(pele([r.slice(0, 3), r.slice(3).reverse()], (i, j) => [i, j]), mZebra)); }
    /* guia da direita: aperta a faixa até à entrada do looping */
    if (q.gl) { const gd = g => { const b = Math.min(st.bordas(q, g)[2], M.hw(q.s + g)), s = q.s + g; return [pt(s, b, -.1), pt(s, b + .1, .3), pt(s, b + .26, .95), pt(s, b + .5, .95), pt(s, b + .6, -.1)]; }; S.add(malha(muro(gd, 34, q.gl + 3), betao)); }
    /* bidões amarelos à frente da ponta */
    const B = []; for (const [g, d] of [[-.5, 0], [-1.5, -.42], [-1.5, .42]]) { const p = pt(q.s + g, q.dc + d); B.push(new THREE.CylinderGeometry(.42, .42, 1.05, 18).translate(p.x, p.y + .52, p.z)); } S.add(malha(junta(B), new THREE.MeshStandardMaterial({ color: '#ffcf1a', roughness: .5 })));
    /* pórtico 110 m antes: esquerda = estrada livre, direita = o que lá vem */
    const lum = noite ? .9 : .32, letra = (txt, cor, seta) => tela(768, 192, (x, w, h) => { x.fillStyle = cor; x.fillRect(0, 0, w, h); x.strokeStyle = '#fff'; x.lineWidth = 9; x.strokeRect(9, 9, w - 18, h - 18); x.fillStyle = '#fff'; x.font = 'italic 900 104px system-ui'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(txt, w / 2 + (seta < 0 ? 50 : -50), h / 2 + 6, 540); x.beginPath(); const X = seta < 0 ? 86 : w - 86; for (const [a, b] of [[-42, 20], [0, 62], [42, 20], [16, 20], [16, -56], [-16, -56], [-16, 20]]) x.lineTo(X + a, h / 2 + b); x.fill(); });
    const sg = q.s - 95, hw = M.hw(sg), w = hw - .4;
    if (!M.em(M.tuneis, sg, 6)) { painel(sg, -hw / 2, 7.7, w, w / 4, letra('LIVRE', '#1f7a4d', -1), lum); painel(sg, hw / 2, 7.7, w, w / 4, letra(nomes[q.tipo], cores[q.tipo], 1), lum); const Q = []; for (const k of [-1, 1]) { const a = pt(sg + .2, k * (hw + .9), -.6); Q.push(osso(a, a.clone().setY(a.y + 10.6), .22)); } const a = pt(sg + .25, -hw - .9, 6.4), b = pt(sg + .25, hw + .9, 6.4); for (const y of [0, 2.4]) Q.push(osso(a.clone().setY(a.y + y), b.clone().setY(b.y + y), .12)); S.add(malha(junta(Q), aco)); }
    /* placa na ponta com as duas setas */
    painel(q.s + .4, q.dc, 1.9, 1.5, 1.5, tela(128, 128, (x, w) => { x.fillStyle = '#1553c0'; x.fillRect(0, 0, w, w); x.fillStyle = '#fff'; for (const k of [-1, 1]) { x.save(); x.translate(64, 64); x.scale(k, 1); x.beginPath(); for (const [a, b] of [[6, -40], [50, 2], [50, -22], [56, 34], [2, 34], [30, 22], [6, -4]]) x.lineTo(a, b); x.fill(); x.restore(); } }), noite ? .8 : .25);
  }

  /* ─ sinais de travagem: só nas curvas que não se fazem a fundo. Cor e número de barras dizem quanto é preciso travar ─ */
  const SI = { 1: ['#ffd21f', '#15171b'], 2: ['#ff8a1f', '#15171b'], 3: ['#e0301e', '#ffffff'] }, mats = {}, geo = {};
  for (const c of M.curvas) for (const [i, dist] of [[0, 0], [1, 38]]) {
    const s = c.trava - 14 + dist; if (!M.fechada && s < M.partida + 20 || st.bifs.some(q => { const g = M.rel(s, q.s); return g > -10 && g < q.l + 10; }) || M.em(M.tuneis, s, 8) || M.em(M.lacunas, s, 4)) continue;
    const k = c.nivel + (c.dir > 0 ? 'd' : 'e'); if (!mats[k]) mats[k] = tela(192, 192, (x, w) => { const [f, t] = SI[c.nivel]; x.fillStyle = f; x.fillRect(0, 0, w, w); x.strokeStyle = t; x.lineWidth = 8; x.strokeRect(8, 8, w - 16, w - 16); x.fillStyle = t; for (let j = 0; j < c.nivel; j++) { x.save(); x.translate(96 + (j - (c.nivel - 1) / 2) * 44, 96); x.scale(c.dir > 0 ? 1 : -1, 1); x.beginPath(); for (const [a, b] of [[-24, -56], [8, -56], [34, 0], [8, 56], [-24, 56], [2, 0]]) x.lineTo(a, b); x.fill(); x.restore(); } });
    for (const lado of [-1, 1]) { const e = M.at(s, lado * (M.hw(s) + 1.25), {}), g = new THREE.PlaneGeometry(2, 2).rotateY(-Math.PI / 2 - e.a).translate(e.x, e.y + 2.3, e.z), p = osso(V(e.x + e.c * .06, e.y - .8, e.z + e.s * .06), V(e.x + e.c * .06, e.y + 3.2, e.z + e.s * .06), .06); (geo[k] || (geo[k] = [])).push(g); (geo.postes || (geo.postes = [])).push(p); }
  }
  for (const k in geo) S.add(malha(k === 'postes' ? junta(geo[k]) : mergeGeometries(geo[k]), k === 'postes' ? aco : new THREE.MeshStandardMaterial({ map: mats[k], emissive: '#fff', emissiveMap: mats[k], emissiveIntensity: noite ? .7 : .2, side: THREE.DoubleSide })));
}
