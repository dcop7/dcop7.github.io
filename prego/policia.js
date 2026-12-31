/* Prego a Fundo — polícia. Um coordenador distribui papéis e autoriza ataques; cada unidade conduz com limites a sério:
   motor, travões e velocidade de curva, e só reage ao que o jogador fez há uns décimos de segundo. Ninguém é teletransportado:
   os reforços vêm de trás, fora de vista, ou estão parados na berma lá à frente; quem fica muito para trás desiste.
   Papéis:  cauda   colada atrás; empurra ou toca no canto traseiro para fazer rodar
            flanco  ao lado; afasta-se, avisa com os máximos e atira-se
            bloqueio passa para a frente e abranda na faixa do jogador
            batedor (mota) adianta-se e larga uma tira curta de pregos
   Estados: espera (emboscada) → chega → posto → prepara → ataca → recua */
const cl = (x, a, b) => x < a ? a : x > b ? b : x, damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt)), rnd = (a = 1, b = 0) => b + Math.random() * (a - b);

export function policia({ st, M, dif, meta, barreira, pregos, heli, VP, rel, faixa, dentro, desvia, segue, altura, piao, diz, som, acaba, longe, esc, at }) {
  const P = st.P, L = M.L, MO = !!P.mota, mem = [], cops = st.carros.filter(e => e.cop), muros = st.carros.filter(e => e.bl), degrau = 27 - dif * 6;
  let calor = 0, tPensa = 0, tAtaque = 5, tCerco = 12, cerco = 0, tBarr = 9, tPreg = 6, longeT = 0, contacto = false, folga = 0;
  const F = { barr: false, cerco: 0 };
  const ativos = () => cops.filter(e => !e.off && !e.voo), curva = s => M.curv(s);
  /* o que o jogador fazia há `a` segundos */
  const lembra = a => { for (let i = mem.length - 1; i >= 0; i--) if (st.t - mem[i].t >= a) return mem[i]; return mem[0] || P; };
  const muda = (e, est) => { e.est = est; e.tE = 0; };

  /* ─ entradas em cena ─ */
  const limpa = o => ({ off: false, vis: true, tp: 0, fx: null, y: 0, ar: 0, roll: 0, pitch: 0, yaw: 0, h: 0, kx: 0, ky: 0, kw: 0, vl: 0, emp: 0, piao: null, giro: 0, sobe: null, bq: null, tE: 0, lado: Math.random() < .5 ? -1 : 1, per: rnd(1, -1), reac: rnd(.42, .24) - dif * .04, erro: 0, papel: 'cauda', ...o });
  const embosca = e => {
    for (let k = 0; k < 6; k++) {
      const s = P.s + 340 + k * 45; if (!M.fechada && s > M.chegada - 60) return false;
      if (!longe(s, 34) || M.em(M.tuneis, s, 60) || Math.abs(curva(s)) > 1 / 160 || st.bifs.some(q => { const g = rel(s, q.s); return g > -60 && g < q.l + 30; }) || cops.some(c => c !== e && !c.off && Math.abs(rel(c.s, s)) < 40)) continue;
      const lado = Math.random() < .5 ? -1 : 1; Object.assign(e, limpa({ s: ((s % L) + L) % L, d: lado * (M.hw(s) - 1.5), v: 0, est: 'espera' })); return true;
    }
    return false;
  };
  const reforco = e => { const s = P.s - 150; if (!M.fechada && s < 5) return false; Object.assign(e, limpa({ s: ((s % L) + L) % L, d: -2.4, v: Math.min(84, P.v + 8), est: 'chega' })); return true; };

  /* ─ coordenador ─ */
  const pensa = max => {
    const A = ativos(), perto = A.filter(e => e.est !== 'espera' && Math.abs(rel(e.s, P.s)) < 90).sort((a, b) => Math.abs(rel(a.s, P.s)) - Math.abs(rel(b.s, P.s)));
    if (A.length < max && folga <= 0) { const e = cops.find(e => e.off && e.esp <= 0); if (e && !(Math.random() < .5 && embosca(e))) reforco(e); if (e) folga = 1.6; }
    let fl = 0, bl = 0, ba = 0, ca = 0;
    for (const e of perto) {
      if (e.est === 'ataca' || e.est === 'prepara') { if (e.papel === 'flanco') fl++; continue; }
      let p;
      if (cerco > 0) p = !bl && !e.mota ? 'bloqueio' : fl < 2 ? 'flanco' : 'cauda';
      else if (e.mota) p = max >= 2 && !ba && !MO ? 'batedor' : 'flanco';
      else p = !ca ? 'cauda' : fl < (max > 3 ? 2 : 1) ? 'flanco' : max >= 3 && !bl ? 'bloqueio' : 'cauda';
      /* troca de papéis de vez em quando: não se decora o que cada um vai fazer */
      if (e.papel !== p && (e.tP || 0) <= 0) { e.papel = p; e.tP = rnd(7, 4); e.tB = 0; }
      if (e.papel === 'flanco') { fl++; if (cerco > 0) e.lado = fl === 1 ? 1 : -1; } else if (e.papel === 'bloqueio') bl++; else if (e.papel === 'batedor') ba++; else ca++;
    }
    /* cerco: um à frente e um de cada lado. Sai-se com nitro contra um deles, a travar a fundo ou por uma rampa */
    if (cerco <= 0 && tCerco <= 0 && max >= 3 && perto.filter(e => Math.abs(rel(e.s, P.s)) < 32).length >= 3 && !P.ar && !P.loop) { cerco = 7; tCerco = rnd(34, 24); for (const e of perto) e.tP = 0; diz('ESTÃO A CERCAR-TE', '#7ab8ff'); som('alerta'); }
    /* autorização para atacar: um de cada vez, dois só com quatro estrelas */
    if (tAtaque <= 0 && !P.ar && !P.loop && !P.voo && P.inv <= 0 && P.v > 20 && perto.filter(e => e.est === 'ataca' || e.est === 'prepara').length < (max > 3 && !MO ? 2 : 1)) {
      const C = perto.filter(e => e.est === 'posto' && !e.piao && (e.papel === 'flanco' ? Math.abs(rel(e.s, P.s)) < 3.4 : e.papel === 'cauda' && !MO && rel(e.s, P.s) > -13 && rel(e.s, P.s) < 0));
      if (C.length) { const e = C[Math.floor(Math.random() * C.length)]; e.jeito = e.papel === 'flanco' ? 'lado' : Math.random() < .5 ? 'canto' : 'empurra'; muda(e, 'prepara'); if (e.jeito === 'canto') e.lado = P.d > 0 ? -1 : 1; tAtaque = (5.6 - max * .7 - dif * .5) * rnd(1.3, .75) * (MO ? 1.4 : 1); }
      else tAtaque = .4;
    }
  };

  /* ─ uma unidade ─ */
  const guia = (e, dt) => {
    const g = rel(e.s, P.s), m = lembra(e.reac), sai = P.voo || P.ar || P.loop; e.tE += dt; e.tP = (e.tP || 0) - dt; e.trava = 0; e.pisca = e.est === 'prepara' && Math.floor(st.t * 14) % 2;
    if (e.est === 'espera') { e.v = 0; if (g < 70 + P.v * 1.15) { muda(e, 'chega'); if (g > 0) { som('alerta'); diz('EMBOSCADA', '#7ab8ff'); } } return; }
    if (g < -250) { e.perd = (e.perd || 0) + dt; if (e.perd > 2) { e.off = true; e.vis = false; e.esp = 3; e.perd = 0; return; } } else e.perd = 0;
    const w = P.lg + e.lg, X = faixa(P.s, P.d), fA = X.a + e.lg + .2, fB = X.b - e.lg - .2;
    let G = -8 - (e.id % 3) * 3.5, D = m.d + Math.sin(st.t * .7 + e.id * 2) * .9, topo = (e.mota ? 87 : 81) + dif * 3 + cl((-g - 24) * .16, 0, 14), vl = 6.5, k = 2.4, livre = false, quer = null;
    if (e.est === 'chega') { if (Math.abs(g) < 34) muda(e, 'posto'); if (g > 6) { D = e.d > m.d ? Math.min(fB, m.d + w + 1.6) : Math.max(fA, m.d - w - 1.6); G = -2; } }
    else if (e.est === 'recua') { G = -13; if (e.tE > e.tR) muda(e, 'posto'); }
    else if (e.papel === 'flanco') { if (m.d + e.lado * (w + 1.3) > fB) e.lado = -1; else if (m.d + e.lado * (w + 1.3) < fA) e.lado = 1; G = -.8; D = m.d + e.lado * (w + (e.est === 'prepara' ? 2.1 : 1.35)); if (e.est === 'posto' && g < -5) D = m.d + e.lado * (w + 1.8); }
    else if (e.papel === 'bloqueio') {
      if (g < 5) { G = 12; D = m.d + e.lado * (w + 1.5); if (D > fB || D < fA) { e.lado *= -1; D = m.d + e.lado * (w + 1.5); } }
      else { e.tB = (e.tB || 0) + dt; G = 10; D = m.d; if (g < 22) quer = Math.max(cerco > 0 ? 15 : 34, m.v - 5 - e.tB * 3.2); if (e.tB > 6.5) { e.tB = 0; e.papel = 'flanco'; e.tP = 5; } }
    } else if (e.papel === 'batedor') {
      topo += 7; if (g < 12) { G = 40; D = m.d + e.lado * (w + 1.8); if (D > fB || D < fA) { e.lado *= -1; D = m.d + e.lado * (w + 1.8); } } else { G = 78; D = m.d; e.tB = (e.tB || 0) + (g > 58 ? dt : 0); if (e.tB > .8 && !sai) { if (longe(e.s, 30) && !st.bifs.some(q => { const x = rel(e.s, q.s); return x > -30 && x < q.l; })) { st.tiras.push({ s: e.s, d: e.d, l: 1.7, u: 0, t: 0 }); som('alerta'); diz('A MOTA LARGOU PREGOS', '#ff8a7a'); } e.tB = 0; e.papel = 'flanco'; e.tP = 8; } }
    }
    if (e.est === 'prepara') { if (e.papel === 'cauda') { G = e.jeito === 'canto' ? -3.4 : -7; D = m.d + (e.jeito === 'canto' ? e.lado * (w + .35) : 0); } if (sai || Math.abs(g - G) > 11) muda(e, 'posto'); else if (e.tE > (MO ? .8 : .62) - dif * .06) { muda(e, 'ataca'); e.dA = e.jeito === 'empurra' ? P.d : P.d - e.lado * 1.4; e.toq = undefined; som('vento'); } }
    if (e.est === 'ataca') {
      livre = true;
      if (e.jeito === 'empurra') { G = 6; D = e.dA; topo += 6; } else { G = e.jeito === 'canto' ? -2.7 : -.3; D = e.dA; vl = 8 + dif; k = 5; }
      const tocou = e.toq !== undefined; if (tocou || e.tE > (e.jeito === 'empurra' ? 1.3 : .8) || sai) {
        /* passou ao lado: a força toda vai contra o rail */
        if (!tocou && !sai && e.jeito !== 'empurra' && dentro(e, e.d + e.vl * .16) !== e.d + e.vl * .16 && Math.abs(e.vl) > 4) { piao(e, Math.sign(e.vl)); P.pts += 300; P.nitro = Math.min(100, P.nitro + 12); diz('FALHARAM-TE', '#8af0c0'); som('bate', .6); }
        muda(e, 'recua'); e.tR = rnd(4.2, 2.2) - dif * .4;
      }
    }
    /* quem ficou à frente sem ser para bloquear sai da faixa do jogador e deixa-se ultrapassar, sem travar em cima dele */
    let piso = 0; if (g > 2 && e.papel !== 'bloqueio' && e.papel !== 'batedor' && e.est !== 'ataca') { piso = Math.min(topo, Math.max(20, m.v - 9)); if (Math.abs(e.d - m.d) < w + 1.2) { if (m.d + e.lado * (w + 1.7) > fB || m.d + e.lado * (w + 1.7) < fA) e.lado *= -1; D = m.d + e.lado * (w + 1.7); } }
    /* velocidade: persegue a posição pretendida, mas nunca mais depressa do que o carro dá ou a curva deixa */
    let vm = cl(m.v + cl((G - g) * .85, -18, 13 + dif * 2.5), piso, topo); if (quer !== null) vm = Math.min(vm, quer); if (P.voo) vm = Math.min(vm, Math.max(0, -g - 9));
    if (e.erro <= 0 && Math.abs(curva(e.s + 45)) > 1 / 130 && Math.random() < dt * .09) e.erro = 1.6; e.erro -= dt;
    const pega = VP(e.s + 5) * (.985 + dif * .025 + e.per * .025) * (e.erro > 0 ? 1.16 : 1); vm = Math.min(vm, pega);
    e.trava = vm < e.v - 2.5 ? 1 : 0; e.v = vm < e.v ? Math.max(vm, e.v - 33 * dt) : Math.min(vm, e.v + (e.v < 45 ? 25 : 14 + dif * 2) * (e.mota ? 1.25 : 1) * dt);
    if (!livre) D = desvia(e, dentro(e, D), dt); segue(e, dt);
    const dd = e.piao ? 0 : cl((dentro(e, D) - e.d) * k, -vl, vl) * Math.min(1, e.v / 9); e.vl = damp(e.vl, dd, livre ? 14 : 9, dt); e.d += e.vl * dt;
    /* entrou depressa de mais: escorrega para fora e pode acabar no rail */
    const exc = e.v / Math.max(12, VP(e.s)) - 1.05; if (exc > 0 && e.v > 25 && !e.ar) { const f = -Math.sign(curva(e.s)); e.d += f * Math.min(5, exc * 45) * dt; e.yaw = damp(e.yaw, -f * .3, 5, dt); const x = dentro(e, e.d); if (x !== e.d) { e.d = x; e.v *= 1 - 1.4 * dt; if (exc > .09 && Math.random() < dt * 5) { piao(e, f); if (Math.abs(g) < 60) { P.pts += 200; diz('DESPISTOU-SE', '#8af0c0'); } } } } else e.yaw = damp(e.yaw, 0, 4, dt);
    e.steer = e.vl / 7; e.h = damp(e.h, e.vl / Math.max(18, e.v), 8, dt); e.s += e.v * dt; altura(e, dt);
  };

  /* ─ barreiras fixas e pregos: sempre bem à frente e com passagem ─ */
  const armaBarreira = max => {
    const B = muros; if (B.every(b => b.off)) F.barr = false;
    if (!((max >= 2 || barreira) && tBarr <= 0 && (!meta || dif > .9 || barreira) && F.barr === false)) return;
    const s = (P.s + 430) % L; if (!longe(s, 75) || Math.abs(curva(s)) > 1 / 260 || !M.fechada && P.s + 430 > M.chegada - 80 || st.bifs.some(q => { const g = rel(s, q.s); return g > -160 && g < q.l + 60; })) { tBarr = .5; return; }
    tBarr = 21 - dif * 3; F.barr = s; const livre = Math.floor(Math.random() * 3), pos = [-5.1, 0, 5.1].map(x => x * esc(s)).filter((_, i) => i !== livre);
    B.forEach((b, i) => Object.assign(b, { off: false, vis: true, s: (s + i * 1.5) % L, d: pos[i], v: 0, y: 0, roll: 0, pitch: 0, h: 0, yaw: Math.PI / 2 * (i ? 1 : -1) }));
    diz('BARREIRA: PASSA ' + ['À ESQUERDA', 'AO MEIO', 'À DIREITA'][livre], '#7ab8ff'); som('alerta');
  };
  const poeT = (s, d) => { const h = M.hw(s); d = Math.sign(d) * h * .47; st.tiras.push({ s: ((s % L) + L) % L, d, l: h * .4, u: 0, t: 0 }); som('alerta'); diz('PREGOS ' + (d > 0 ? 'À DIREITA' : 'À ESQUERDA'), '#ff8a7a'); };
  const armadilhas = (dt, max) => {
    st.tiras = st.tiras.filter(q => rel(q.s, P.s) > -60); tPreg -= dt; const H = st.heli;
    if (pregos && tPreg <= 0 && max >= (meta ? 1 : 2) && st.t > 9) { const s = P.s + Math.max(150, P.v * 2.7); if (longe(s, 70) && !st.bifs.some(q => { const g = rel(s, q.s); return g > -30 && g < q.l + 10; }) && !st.tiras.some(q => Math.abs(rel(q.s, s)) < 140) && !(F.barr !== false && Math.abs(rel(F.barr, s)) < 120)) { tPreg = Math.max(7, 17 - dif * 3.4) * rnd(1.2, .85); if (!H.on) poeT(s, P.d > 1 ? 3.7 : -3.7); else H.l = 1; } else tPreg = .4; }
    for (const q of st.tiras) for (const e of cops) if (!e.off && !e.voo && !e.mota && !q.u && Math.abs(rel(e.s, q.s)) < 2 && Math.abs(e.d - q.d) < q.l && e.y < .3) { q.u = 1; e.emp = 1; piao(e, Math.random() < .5 ? -1 : 1); P.pts += 300; diz('CAIU NA PRÓPRIA ARMADILHA', '#8af0c0'); }
    const qh = heli && max >= (meta ? 2 : 3) && !M.em(M.tuneis, P.s, 70, 60) && !M.cruz.some(q => Math.abs(rel(P.s, q.b)) < 110) && !st.loops.some(q => Math.abs(rel(P.s, q)) < 120); if (qh && !H.on) { H.on = 1; H.t = 0; H.g = -90; H.d = 0; som('alerta'); diz('HELICÓPTERO', '#7ab8ff'); }
    if (H.on) { H.t += dt; H.g = damp(H.g, !qh ? -160 : H.l ? 44 : 16 + Math.sin(H.t * .5) * 10, 1.1, dt); H.d = damp(H.d, P.d + Math.sin(H.t * .7) * 3, 1.3, dt); const e = at(P.s + H.g, H.d); H.p = [e.x, e.y + (qh ? 11.5 : 26) + Math.sin(H.t * 1.3) * .5, e.z]; H.yaw = Math.PI / 2 - e.a; H.inc = .2; const c = at(P.s + Math.max(6, P.v * .25), P.d * .8); H.f = [c.x, c.y + .05, c.z]; if (!qh && H.g < -120) H.on = 0; if (H.l && H.g > 36) { H.l = 0; poeT(P.s + Math.max(150, P.v * 2.6), P.d > 1 ? 3.7 : -3.7); } }
  };

  F.guia = guia;
  F.derrube = () => { calor += 4; tAtaque = Math.max(tAtaque, 1.6); };
  F.passo = dt => {
    mem.push({ t: st.t, d: P.d, v: P.v }); while (mem.length > 2 && st.t - mem[1].t > .7) mem.shift();
    calor += dt; tAtaque -= dt; tCerco -= dt; tBarr -= dt; folga -= dt; cerco -= dt; F.cerco = cerco; for (const e of cops) if (e.off) e.esp -= dt;
    const max = st.estrelas = Math.min(4, 1 + Math.floor(calor / degrau));
    if ((tPensa -= dt) <= 0) { tPensa = .35; pensa(max); }
    armaBarreira(max); armadilhas(dt, max);
    /* despistar: longe de todos durante uns segundos, a polícia perde uma estrela */
    let mp = 1e9; for (const e of ativos()) if (e.est !== 'espera') mp = Math.min(mp, Math.abs(rel(e.s, P.s))); if (mp < 45) contacto = true;
    longeT = contacto && mp > 95 && !st.heli.on ? longeT + dt : Math.max(0, longeT - 2 * dt); st.escapa = contacto ? cl(longeT / 4, 0, 1) : 0;
    if (longeT > 4) { longeT = 0; contacto = false; calor = Math.max(0, calor - degrau); folga = 6; P.pts += 1000; P.nitro = Math.min(100, P.nitro + 30); diz('DESPISTASTE-OS', '#8af0a0'); som('nivel', 2); }
    const perto = ativos().some(e => Math.abs(rel(e.s, P.s)) < 10); st.cap = cl(st.cap + (P.v < 14 && perto && !P.voo ? dt / 2.8 : -dt * .7), 0, 1); if (st.cap >= 1) acaba('Apanhado!', 1); P.pts += dt * P.v * .2;
  };
  return F;
}
