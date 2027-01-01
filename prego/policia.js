/* Prego a Fundo — polícia. Um coordenador distribui papéis e autoriza ataques; cada unidade conduz com limites a sério:
   motor, travões e velocidade de curva, e só reage ao que o jogador fez há uns décimos de segundo.
   Pressão (0–4, as estrelas): sobe com o que o jogador faz — velocidade, contramão, carros deitados fora, unidades perdidas — e abranda
   quando ele já está aflito. 1 patrulha · 2 perseguição (flancos, interceções) · 3 cerco (barreiras, helicóptero) · 4 tudo (pregos).
   Entradas, sempre com percurso feito na estrada:
     berma    patrulha parada lá à frente, luzes apagadas; arranca antes de o jogador lá chegar
     cruza    vem de frente na outra faixa, faz inversão de marcha à vista e junta-se
     trás     de longe (260 m), com sirene e aviso no ecrã
     barreira os carros vêm do outro lado e atravessam-se muito antes de o jogador lá chegar
     pregos   um carro parado na berma, uma mota lá à frente ou o helicóptero; a tira desenrola-se e deixa sempre mais de meia estrada
   Toda a armadilha passa por `sitio`: nada antes de loopings, ilhas, rampas e saltos, nem em curva, túnel ou atrás de uma lomba.
   Papéis:  cauda, flanco, bloqueio, batedor (mota)      Estados: espera/pregos/cruza/meia → chega → posto → prepara → ataca → recua */
const cl = (x, a, b) => x < a ? a : x > b ? b : x, damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt)), rnd = (a = 1, b = 0) => b + Math.random() * (a - b);

/* luzes de emergência: três clarões vermelhos, três azuis. Devolve [vermelho, azul] de 0 a 1 */
export const clarao = (t, id = 0) => { const u = ((t * 1.45 + id * .37) % 1 + 1) % 1, f = x => x > 0 && x < .42 && (x * 1000 % 140) < 78 ? 1 : 0; return [f(u), f(u - .5)]; };

export function policia({ st, M, dif, meta, barreira, pregos, heli, VP, rel, faixa, dentro, desvia, segue, altura, piao, diz, som, acaba, longe, esc, at, fumo, J, estilo = 'mista' }) {
  /* três maneiras de caçar, cada uma com o seu ponto fraco: a patrulha abalroa (e falha), as motas largam pregos (e caem), o cerco fecha a estrada (e perde-te nos saltos e túneis) */
  const PA = estilo === 'patrulha', MT = estilo === 'motas', CE = estilo === 'cerco';
  const P = st.P, L = M.L, MO = !!P.mota, mem = [], todos = st.carros.filter(e => e.cop), cops = todos.filter(e => !e.tec), tec = todos.find(e => e.tec), muros = st.carros.filter(e => e.bl), degrau = 29 - dif * 6, em = s => ((s % L) + L) % L;
  let press = 0, nivel = 1, tNivel = 0, perdidas = 0, tPensa = 0, tAtaque = 5, tCerco = 12, cerco = 0, tBarr = 9, tPreg = 6, longeT = 0, contacto = false, folga = 0;
  const F = { barr: false, cerco: 0 };

  /* ─ o sítio serve para uma armadilha? ─ */
  const sitio = (s, { ant = 200, k = 60, raio = 1 / 220 } = {}) => {
    const l = P.s + rel(s, P.s); if (!M.fechada && (l > M.chegada - 90 || l < 20)) return false;
    if (!longe(em(s), k) || M.curvaMax(s, 130, 30) > raio || M.em(M.tuneis, em(s), 60)) return false;
    /* loopings e ilhas: a escolha faz-se antes, por isso o acesso fica livre desde bem longe */
    if (st.bifs.some(q => { const g = rel(q.s, s); return g < ant && g > -(q.l + 60); })) return false;
    if (st.loops.some(q => Math.abs(rel(q, s)) < ant)) return false;
    if (st.rampas.some(q => { const g = rel(q.s, s); return !q.dono && (q.tipo === 'salto' ? g < 230 && g > -190 : g < 85 && g > -150); })) return false;
    if (M.lacunas.some(q => { const g = rel(q.s, s); return g < 240 && g > -190; })) return false;
    /* tem de se ver de longe: nenhuma lomba entre os olhos do jogador e o chão */
    const y = at(em(s), 0).y + .35; for (const d of [150, 100]) { const o = at(em(s - d), 0).y + 1.5; for (let i = 1; i < 8; i++) if (at(em(s - d * (1 - i / 8)), 0).y > o + (y - o) * i / 8) return false; }
    return true;
  };
  F.sitio = sitio;
  const ativos = () => cops.filter(e => !e.off && !e.voo), curva = s => M.curv(s);
  /* o que o jogador fazia há `a` segundos */
  const lembra = a => { for (let i = mem.length - 1; i >= 0; i--) if (st.t - mem[i].t >= a) return mem[i]; return mem[0] || P; };
  const muda = (e, est) => { e.est = est; e.tE = 0; };

  /* ─ entradas em cena ─ */
  const limpa = o => ({ off: false, vis: true, tp: 0, fx: null, y: 0, ar: 0, roll: 0, pitch: 0, yaw: 0, h: 0, kx: 0, ky: 0, kw: 0, vl: 0, emp: 0, piao: null, giro: 0, sobe: null, bq: null, tE: 0, sent: 1, sir: 1, v: 0, steer: 0, lado: Math.random() < .5 ? -1 : 1, per: rnd(1, -1), reac: rnd(.42, .24) - dif * .04, erro: 0, papel: 'cauda', ...o });
  const lugar = (de, passo, n, ok) => { for (let k = 0; k < n; k++) { const s = P.s + de + k * passo; if (!M.fechada && s > M.chegada - 90) return null; if (ok(em(s)) && !todos.some(c => !c.off && Math.abs(rel(c.s, em(s))) < 45) && !st.carros.some(c => c.traf && Math.abs(rel(c.s, em(s))) < 14)) return em(s); } return null; };
  const calmo = s => longe(s, -20) && !M.em(M.tuneis, s, 60) && Math.abs(curva(s)) < 1 / 160 && !st.bifs.some(q => { const g = rel(s, q.s); return g > -70 && g < q.l + 40; });
  /* arranca quando ainda dá tempo de ganhar velocidade à frente do jogador */
  const avanco = () => 55 + P.v * 3.2;
  const berma = e => { const s = lugar(Math.max(350, avanco() + 60), 30, 12, calmo); if (s === null) return false; const l = Math.random() < .6 ? 1 : -1; Object.assign(e, limpa({ s, d: l * (M.hw(s) - 1.4), est: 'espera', sir: 0 })); return true; };
  const cruza = e => { const s = lugar(Math.max(520, avanco() + 230), 30, 10, s => calmo(s) && calmo(em(s - 130)) && calmo(em(s - 70))); if (s === null) return false; Object.assign(e, limpa({ s, d: -M.hw(s) * .62, v: 25, est: 'cruza', sent: -1, giro: Math.PI })); return true; };
  const tras = e => { const s = P.s - 260; if (!M.fechada && s < 5) return false; Object.assign(e, limpa({ s: em(s), d: 2.2, v: Math.min(82, Math.max(30, P.v + 9)), est: 'chega' })); return true; };
  const entra = e => { const x = Math.random(), o = e.mota ? [tras, berma] : nivel < 2 ? (x < .7 ? [berma, cruza, tras] : [cruza, berma, tras]) : x < .4 ? [cruza, berma, tras] : x < .75 ? [berma, cruza, tras] : [tras, berma]; return o.some(f => f(e)); };

  /* ─ coordenador ─ */
  const pensa = max => {
    const A = ativos(), n = max === 1 ? (press > .45 ? 2 : 1) : Math.min(4, max + 1), perto = A.filter(e => !/espera|cruza|meia/.test(e.est) && Math.abs(rel(e.s, P.s)) < 90).sort((a, b) => Math.abs(rel(a.s, P.s)) - Math.abs(rel(b.s, P.s)));
    if (A.length < n && folga <= 0) { const e = cops.find(e => e.off && e.esp <= 0); if (e) folga = entra(e) ? 3.4 - max * .5 : .5; }
    let fl = 0, bl = 0, ba = 0, ca = 0;
    for (const e of perto) {
      if (e.est === 'ataca' || e.est === 'prepara') { if (e.papel === 'flanco') fl++; continue; }
      let p;
      if (cerco > 0) p = !bl && !e.mota ? 'bloqueio' : fl < 2 ? 'flanco' : 'cauda';
      else if (e.mota) p = max >= (MT ? 2 : 3) && !ba && !MO && pregos !== 0 ? 'batedor' : 'flanco';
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
      if (C.length) { const e = C[Math.floor(Math.random() * C.length)]; e.jeito = e.papel === 'flanco' ? 'lado' : Math.random() < .5 ? 'canto' : 'empurra'; muda(e, 'prepara'); if (e.jeito === 'canto') e.lado = P.d > 0 ? -1 : 1; tAtaque = (4.9 - max * .7 - dif * .5) * rnd(1.3, .75) * (MO ? 1.4 : 1) * (max < 2 ? 1.7 : 1) * (PA ? .75 : 1); }
      else tAtaque = .4;
    }
  };

  /* ─ uma unidade ─ */
  const guia = (e, dt) => {
    const g = rel(e.s, P.s), m = lembra(e.reac), sai = P.voo || P.ar || P.loop; e.tE += dt; e.tP = (e.tP || 0) - dt; e.trava = 0; e.pisca = e.est === 'prepara' && Math.floor(st.t * 14) % 2;
    if (e.est === 'espera') { e.v = 0; if (g < avanco()) { muda(e, 'chega'); e.sir = 1; if (g > 0) { som('alerta'); diz('PATRULHA À FRENTE', '#7ab8ff'); } } if (g < -200) { e.off = true; e.vis = false; e.esp = 2; } return; }
    if (e.est === 'pregos') return tecnico(e, g, dt);
    if (e.est === 'cruza') { e.v = Math.min(27, e.v + 5 * dt); e.s -= e.v * dt; e.d += cl(-M.hw(e.s) * .62 - e.d, -2 * dt, 2 * dt); altura(e, dt); if (g < avanco() + 20) { muda(e, 'meia'); e.v0 = e.v; som('alerta'); diz('INTERCEÇÃO À FRENTE', '#7ab8ff'); } return; }
    if (e.est === 'meia') { /* inversão de marcha: trava, roda e arranca no sentido do jogador */
      const u = Math.min(1, e.tE / 1.7), w = u * u * (3 - 2 * u); e.giro = Math.PI * (1 + w); e.trava = u < .5 ? 1 : 0; e.steer = u < .9 ? -1 : 0; e.v = u < .5 ? e.v0 * (1 - u * 2) : 11 * (u - .5) * 2; e.sent = u < .5 ? -1 : 1; e.s += e.sent * e.v * dt; e.d += Math.sin(Math.PI * u) * 2.4 * dt; if (fumo && u < .8 && Math.abs(g) < 260) fumo(e.p, 1, .7, [.9, .91, .94], .35, 1.3); altura(e, dt);
      if (u >= 1) { e.giro = 0; e.sent = 1; muda(e, 'chega'); } return; }
    if (g < -330) { e.perd = (e.perd || 0) + dt; if (e.perd > 2) { e.off = true; e.vis = false; e.esp = 3; e.perd = 0; perdidas = Math.min(3, perdidas + 1); return; } } else e.perd = 0;
    const w = P.lg + e.lg, X = faixa(P.s, P.d), fA = X.a + e.lg + .2, fB = X.b - e.lg - .2;
    let G = -8 - (e.id % 3) * 3.5, D = m.d + Math.sin(st.t * .7 + e.id * 2) * .9, topo = (e.mota ? 87 : 81) + dif * 3 + cl((-g - 24) * .1, 0, 7), vl = 6.5, k = 2.4, livre = false, quer = null;
    if (e.est === 'chega') { if (g < -34) topo += 4; if (Math.abs(g) < 34) muda(e, 'posto'); if (g > 6) { D = e.d > m.d ? Math.min(fB, m.d + w + 1.6) : Math.max(fA, m.d - w - 1.6); G = -2; } }
    else if (e.est === 'recua') { G = -13; if (e.tE > e.tR) muda(e, 'posto'); }
    else if (e.papel === 'flanco') { if (m.d + e.lado * (w + 1.3) > fB) e.lado = -1; else if (m.d + e.lado * (w + 1.3) < fA) e.lado = 1; G = -.8; D = m.d + e.lado * (w + (e.est === 'prepara' ? 2.1 : 1.35)); if (e.est === 'posto' && g < -5) D = m.d + e.lado * (w + 1.8); }
    else if (e.papel === 'bloqueio') {
      if (g < 5) { G = 12; D = m.d + e.lado * (w + 1.5); if (D > fB || D < fA) { e.lado *= -1; D = m.d + e.lado * (w + 1.5); } }
      else { e.tB = (e.tB || 0) + dt; G = 10; D = m.d; if (g < 22) quer = Math.max(cerco > 0 ? 15 : 34, m.v - 5 - e.tB * 3.2); if (e.tB > 6.5) { e.tB = 0; e.papel = 'flanco'; e.tP = 5; } }
    } else if (e.papel === 'batedor') {
      topo += 7; if (g < 12) { G = 40; D = m.d + e.lado * (w + 1.8); if (D > fB || D < fA) { e.lado *= -1; D = m.d + e.lado * (w + 1.8); } } else { G = 78; D = m.d; e.tB = (e.tB || 0) + (g > 58 ? dt : 0); if (e.tB > .8 && !sai) { if (g > P.v * .85 && sitio(e.s) && Math.abs(e.d) < M.hw(e.s) - 1.5) { st.tiras.push({ s: e.s, d: e.d, l: .3, L: 1.5, u: 0, t: 0 }); som('alerta'); diz('A MOTA LARGOU PREGOS', '#ff8a7a'); } e.tB = 0; e.papel = 'flanco'; e.tP = 8; } }
    }
    if (e.est === 'prepara') { if (e.papel === 'cauda') { G = e.jeito === 'canto' ? -3.4 : -7; D = m.d + (e.jeito === 'canto' ? e.lado * (w + .35) : 0); } if (sai || Math.abs(g - G) > 11) muda(e, 'posto'); else if (e.tE > (MO ? .8 : .62) - dif * .06) { muda(e, 'ataca'); e.dA = e.jeito === 'empurra' ? P.d : P.d - e.lado * 1.4; e.toq = undefined; som('vento'); } }
    if (e.est === 'ataca') {
      livre = true;
      if (e.jeito === 'empurra') { G = 6; D = e.dA; topo += 6; } else { G = e.jeito === 'canto' ? -2.7 : -.3; D = e.dA; vl = 8 + dif; k = 5; }
      const tocou = e.toq !== undefined; if (tocou || e.tE > (e.jeito === 'empurra' ? 1.3 : .8) || sai) {
        /* passou ao lado: a força toda vai contra o rail */
        if (!tocou && !sai && e.jeito !== 'empurra' && dentro(e, e.d + e.vl * (PA ? .5 : .16)) !== e.d + e.vl * (PA ? .5 : .16) && Math.abs(e.vl) > 4) { piao(e, Math.sign(e.vl)); J('finta'); som('bate', .6); }
        muda(e, 'recua'); e.tR = rnd(4.2, 2.2) - dif * .4;
      }
    }
    /* quem ficou à frente sem ser para bloquear sai da faixa do jogador e deixa-se ultrapassar, sem travar em cima dele */
    let piso = 0; if (g > 2 && e.papel !== 'bloqueio' && e.papel !== 'batedor' && e.est !== 'ataca') { piso = Math.min(topo, Math.max(20, m.v - 9)); if (Math.abs(e.d - m.d) < w + 1.2) { if (m.d + e.lado * (w + 1.7) > fB || m.d + e.lado * (w + 1.7) < fA) e.lado *= -1; D = m.d + e.lado * (w + 1.7); } }
    /* velocidade: persegue a posição pretendida, mas nunca mais depressa do que o carro dá ou a curva deixa */
    let vm = cl(m.v + cl((G - g) * .85, -18, 13 + dif * 2.5), piso, topo); if (quer !== null) vm = Math.min(vm, quer); if (P.voo) vm = Math.min(vm, Math.max(0, -g - 9));
    if (e.erro <= 0 && Math.abs(curva(e.s + 45)) > 1 / 130 && Math.random() < dt * .09) e.erro = 1.6; e.erro -= dt;
    const pega = VP(e.s + 5) * (.985 + dif * .025 + e.per * .025) * (e.erro > 0 ? 1.16 : 1); vm = Math.min(vm, pega);
    e.trava = vm < e.v - 2.5 ? 1 : 0; e.v = vm < e.v ? Math.max(vm, e.v - 27 * dt) : Math.min(vm, e.v + (e.v < 26 ? 16 : e.v < 52 ? 12.5 : 8 + dif) * (e.mota ? 1.25 : 1) * dt);
    if (!livre) D = desvia(e, dentro(e, D), dt); segue(e, dt);
    const dd = e.piao ? 0 : cl((dentro(e, D) - e.d) * k, -vl, vl) * Math.min(1, e.v / 9); e.vl = damp(e.vl, dd, livre ? 14 : 9, dt); e.d += e.vl * dt;
    /* entrou depressa de mais: escorrega para fora e pode acabar no rail */
    const exc = e.v / Math.max(12, VP(e.s)) - 1.05; if (exc > 0 && e.v > 25 && !e.ar) { const f = -Math.sign(curva(e.s)); e.d += f * Math.min(5, exc * 45) * dt; e.yaw = damp(e.yaw, -f * .3, 5, dt); const x = dentro(e, e.d); if (x !== e.d) { e.d = x; e.v *= 1 - 1.4 * dt; if (exc > .09 && Math.random() < dt * 5) { piao(e, f); if (Math.abs(g) < 60) { J('finta', .7, 'DESPISTOU-SE'); } } } } else e.yaw = damp(e.yaw, 0, 4, dt);
    e.steer = e.vl / 7; e.h = damp(e.h, e.vl / Math.max(18, e.v), 8, dt); e.s += e.v * dt; altura(e, dt);
  };

  /* ─ barreiras: os carros vêm do outro lado, travam e atravessam-se. Fica sempre um terço da estrada livre ─ */
  const armaBarreira = max => {
    const B = muros; if (F.barr !== false && B.every(b => b.off)) F.barr = false;
    if (F.barr !== false || tBarr > 0 || PA || MT || max < (barreira || CE ? 2 : 3) || meta && dif <= .9 && !barreira && !CE || B.some(b => !b.off)) return;
    const s = lugar(Math.max(470, P.v * 7.6), 30, 5, s => sitio(s, { ant: 210, k: 75, raio: 1 / 260 })); if (s === null) { tBarr = .6; return; }
    tBarr = 24 - dif * 3; F.barr = s; F.dita = 0; const livre = Math.floor(Math.random() * 3), pos = [-5.1, 0, 5.1].map(x => x * esc(s)).filter((_, i) => i !== livre); F.livre = livre;
    B.forEach((b, i) => Object.assign(b, limpa({ s: em(s + 62 + i * 17), d: -M.hw(s) * .55, v: 25, h: 0, yaw: 0, giro: Math.PI, sent: -1, est: 'vem', a: em(s + i * 1.5), dA: pos[i], q: i ? 1 : -1 })));
  };
  F.muro = (b, dt) => {
    const g = rel(b.s, P.s); if (g < -60 || g > 1100) { b.off = true; b.vis = false; return; }
    if (b.est !== 'vem') { b.v = 0; b.trava = 0; return; }
    /* chega de frente, trava e fica de través no seu lugar */
    const x = rel(b.s, b.a); b.v = Math.max(3, Math.min(b.v, Math.sqrt(2 * 13 * Math.max(0, x)) + 2)); b.trava = x < 25 ? 1 : 0; const p = Math.min(b.v * dt, x); b.s -= p; b.spin -= p * 5; const u = cl(1 - x / 22, 0, 1), w = u * u * (3 - 2 * u); b.d += (b.dA - b.d) * Math.min(1, p / Math.max(p, x) * 1.6); b.giro = Math.PI * (1 - w); b.yaw = w * Math.PI / 2 * b.q;
    if (x <= .05) { b.s = b.a; b.d = b.dA; b.v = 0; b.giro = 0; b.sent = 1; b.yaw = Math.PI / 2 * b.q; b.est = 'posta'; }
  };
  const avisaBarreira = () => { if (F.barr === false || F.dita) return; const g = rel(F.barr, P.s); if (g < Math.max(260, P.v * 5.4)) { F.dita = 1; diz('BARREIRA: PASSA ' + ['À ESQUERDA', 'AO MEIO', 'À DIREITA'][F.livre], '#7ab8ff'); som('alerta'); } };

  /* ─ pregos ─ a tira começa na berma e cobre menos de meia estrada */
  const estende = (s, lado) => { const h = M.hw(s), q = { s: em(s), l: .3, L: h * .4, u: 0, t: 0, lado, h }; q.d = lado * (h * .88 - q.l); st.tiras.push(q); som('alerta'); diz('PREGOS ' + (lado > 0 ? 'À DIREITA' : 'À ESQUERDA'), '#ff8a7a'); return q; };
  const tecnico = (e, g, dt) => { e.v = 0;
    if (!e.fez && g < 12 + Math.max(170, P.v * 3.6)) { e.fez = 1; e.sir = 1; /* às vezes atrapalha-se e já não vai a tempo */ if (Math.random() < .86 - .08 * (2 - dif) && sitio(em(e.s - 12))) estende(e.s - 12, Math.sign(e.d)); }
    if (g < -4) { muda(e, 'chega'); e.sir = 1; } };
  const armadilhas = (dt, max) => {
    st.tiras = st.tiras.filter(q => rel(q.s, P.s) > -60); for (const q of st.tiras) if (q.l < q.L) { q.l = Math.min(q.L, q.l + q.L * 1.7 * dt); if (q.lado) q.d = q.lado * (q.h * .88 - q.l); } tPreg -= dt; const H = st.heli, ativo = !PA && (!CE || pregos) && max >= (pregos ? 2 : meta ? 9 : 4);
    if (ativo && tPreg <= 0 && !st.tiras.length && tec.est !== 'pregos') {
      const junto = s => F.barr !== false && Math.abs(rel(F.barr, s)) < 190;
      if (H.on && Math.random() < .5) { H.l = 1; tPreg = Math.max(9, 19 - dif * 3.4) * rnd(1.2, .85); }
      else if (tec.off && tec.esp <= 0) { const s = lugar(Math.max(330, P.v * 5), 30, 6, s => sitio(em(s - 12)) && !junto(s)); if (s !== null) { const l = P.d > 0 ? 1 : -1; Object.assign(tec, limpa({ s, d: l * (M.hw(s) - 1.3), est: 'pregos', sir: 1, fez: 0 })); tPreg = Math.max(9, 19 - dif * 3.4) * rnd(1.2, .85); } else tPreg = .5; }
      else tPreg = .5;
    }
    for (const q of st.tiras) for (const e of cops) if (!e.off && !e.voo && !e.mota && e.sent > 0 && !q.u && Math.abs(rel(e.s, q.s)) < 2 && Math.abs(e.d - q.d) < q.l && e.y < .3) { q.u = 1; e.emp = 1; piao(e, Math.random() < .5 ? -1 : 1); J('armadilha', .8, 'CAIU NA PRÓPRIA ARMADILHA'); }
    const qh = !PA && !MT && heli !== false && (heli || !meta) && max >= (meta ? 2 : 3) && !M.em(M.tuneis, P.s, 70, 60) && !M.cruz.some(q => Math.abs(rel(P.s, q.b)) < 110) && !st.loops.some(q => Math.abs(rel(P.s, q)) < 120); if (!qh && H.on && !H.perd && M.em(M.tuneis, P.s, 70, 60)) { H.perd = 1; J('sumico', .4, 'HELICÓPTERO ÀS CEGAS'); } if (qh) H.perd = 0; if (qh && !H.on) { H.on = 1; H.t = 0; H.g = -90; H.d = 0; som('alerta'); diz('HELICÓPTERO', '#7ab8ff'); }
    if (H.on) { H.t += dt; H.g = damp(H.g, !qh ? -160 : H.l ? 44 : 16 + Math.sin(H.t * .5) * 10, 1.1, dt); H.d = damp(H.d, P.d + Math.sin(H.t * .7) * 3, 1.3, dt); const e = at(P.s + H.g, H.d); H.p = [e.x, e.y + (qh ? 11.5 : 26) + Math.sin(H.t * 1.3) * .5, e.z]; H.yaw = Math.PI / 2 - e.a; H.inc = .2; const c = at(P.s + Math.max(6, P.v * .25), P.d * .8); H.f = [c.x, c.y + .05, c.z]; if (!qh && H.g < -120) H.on = 0; if (H.l && H.g > 36) { const s = P.s + Math.max(170, P.v * 3); if (sitio(em(s))) { H.l = 0; estende(s, P.d > 1 ? 1 : -1); } else if ((H.l += dt) > 6) H.l = 0; } }
  };

  F.guia = guia;
  F.derrube = () => { press = Math.min(3.99, press + .22); tAtaque = Math.max(tAtaque, 1.6); };
  F.aperta = () => { press = Math.min(3.99, Math.max(press, nivel) + .35); tNivel = 99; };
  /* um salto limpo fura o cerco: quem ia colado perde o jogador de vista por uns segundos */
  F.salto = () => { const C = ativos().filter(e => e.est !== 'espera' && Math.abs(rel(e.s, P.s)) < 45); if (!(cerco > 0 || CE && C.length > 1)) return; cerco = 0; tCerco = rnd(30, 20); for (const e of C) { muda(e, 'recua'); e.tR = rnd(5, 3.5); } J('sumico', .5, 'FURASTE O CERCO'); };
  F.passo = dt => {
    mem.push({ t: st.t, d: P.d, v: P.v }); while (mem.length > 2 && st.t - mem[1].t > .7) mem.shift();
    tAtaque -= dt; tCerco -= dt; tBarr -= dt; folga -= dt; cerco -= dt; tNivel += dt; F.cerco = cerco; for (const e of todos) if (e.off) e.esp -= dt;
    /* distância à unidade mais próxima que já anda atrás do jogador */
    let mp = 1e9; for (const e of todos) if (!e.off && !e.voo && !/espera|pregos|cruza|meia/.test(e.est)) mp = Math.min(mp, Math.abs(rel(e.s, P.s)));
    /* pressão: o que o jogador faz pesa mais do que o relógio */
    if (!P.voo) { let q = .45 + (mp < 70 ? .3 : 0) + (P.v > 60 ? .25 : 0) + (P.nit || P.turbo > 0 ? .2 : 0) + (P.d < -1 && !faixa(P.s, P.d).q ? .2 : 0) + perdidas * .18; if (P.hp < 40) q *= .65; if (P.v < 25) q *= .4; if (st.cap > .2) q = 0; press += q * dt / degrau; perdidas = Math.max(0, perdidas - dt / 25); }
    if (press > nivel && tNivel < 11) press = nivel; press = Math.min(3.99, press);
    const novo = 1 + Math.floor(press + 1e-6); if (novo !== nivel) { if (novo > nivel) { diz(['', '', 'CHAMARAM REFORÇOS', 'VÊM CORTAR-TE O CAMINHO', 'ALERTA MÁXIMO'][novo], '#ffd21f'); som('alerta'); } nivel = novo; tNivel = 0; }
    const max = st.estrelas = nivel; st.pressao = press;
    if ((tPensa -= dt) <= 0) { tPensa = .35; pensa(max); }
    armaBarreira(max); avisaBarreira(); armadilhas(dt, max);
    /* despistar: longe de todos durante uns segundos, a polícia perde uma estrela */
    if (mp < 45) contacto = true;
    longeT = contacto && mp > 95 && !st.heli.on ? longeT + dt : Math.max(0, longeT - 2 * dt); st.escapa = contacto ? cl(longeT / 4, 0, 1) : 0;
    if (longeT > 4) { longeT = 0; contacto = false; press = Math.max(0, press - 1); perdidas = 0; folga = 6; J('sumico'); som('nivel', 2); }
    const perto = ativos().some(e => Math.abs(rel(e.s, P.s)) < 10); st.cap = cl(st.cap + (P.v < 14 && perto && !P.voo ? dt / 2.8 : -dt * .7), 0, 1); if (st.cap >= 1) acaba('Apanhado!', 1); P.pts += dt * P.v * .2;
  };
  return F;
}
