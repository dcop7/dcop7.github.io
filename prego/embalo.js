/* Prego a Fundo — Embalo: a corrente de riscos que liga o jogo todo.
   Cada risco (rasante, salto, drift, derrube…) junta pontos e nitro PENDENTES. Truques diferentes sobem o multiplicador; repetir o mesmo vale cada vez menos.
     nitro        guarda tudo e transforma-o em velocidade
     esperar      se o tempo acabar, guarda só metade
     bater        perde tudo (no drift fica metade até ×3 e só um quarto a partir de ×6)
   O que se ganha ao guardar depende do modo: pontos no drift, segundos no contra-relógio, prémio na fuga, e nitro em todos.
   Sem gráficos: o ecrã lê `st.embalo`. */
export const TRUQUES = {
  /* tipo: [pontos, nitro, nome] */
  rasante: [100, 10, 'RASANTE'], frente: [250, 17, 'RASANTE DE FRENTE'], contramao: [120, 7, 'CONTRAMÃO'], cone: [100, 9, 'CONE DE AR'],
  drift: [0, 0, 'DRIFT'], troca: [60, 3, 'TROCA DE LADO'], salto: [150, 8, 'SALTO'], pirueta: [300, 14, 'PIRUETA'], looping: [400, 14, 'LOOPING'], arco: [250, 12, 'PELO ARCO'],
  camiao: [400, 14, 'CAMIÃO-RAMPA'], vazio: [300, 8, 'SOBRE O VAZIO'], duas: [200, 8, 'DUAS RODAS'], cavalinho: [150, 6, 'CAVALINHO'],
  derrube: [500, 20, 'DERRUBE'], piao: [250, 11, 'PIÃO'], finta: [300, 15, 'FALHARAM-TE'], armadilha: [600, 24, 'ARMADILHA'], sumico: [800, 26, 'DESPISTASTE-OS'] };
const DECAI = [1, .6, .35], SEGUNDOS = v => .05 * Math.pow(v, .58);
export const MAXM = 8;

export function embalo({ st, P, modo, diz, som, fc }) {
  const dr = modo === 'drift', rl = modo === 'relogio', fuga = modo === 'fuga';
  const E = { pts: 0, nit: 0, n: 0, rep: 0, mult: 0, t: 0, T: 1, tipos: {}, ult: '', tu: 9, /* resumo da corrida */ feitos: {}, melhor: 0, multMax: 0, perdas: [], guardado: 0, pf: 0, pfMax: 0, pfTot: 0, banco: null };
  const zera = () => { E.pts = E.nit = E.n = E.rep = E.mult = E.t = 0; E.tipos = {}; };
  const valor = () => Math.round(E.pts * E.mult), carga = () => E.nit * (1 + .15 * Math.max(0, E.mult - 1));
  E.valor = valor; E.carga = carga;
  /* nitro que entra aos poucos (a derrapar, no cone de ar) fica pendente como o resto */
  E.pinga = n => { E.nit += n * fc.ganho * (P.mota ? .42 : 1) * (P.nit === 2 ? 1.6 : 1); };
  E.junta = (tipo, k = 1, nome) => {
    if (st.fim) return; const [p, n, t] = TRUQUES[tipo], ja = E.tipos[tipo] || 0, f = dr && tipo === 'drift' ? 1 : DECAI[ja] ?? .2, esp = (fc.truque || {})[tipo] || 1;
    E.pts += (tipo === 'drift' ? k : p * k) * f; E.pinga(n * Math.min(2, k) * f * esp); E.tipos[tipo] = ja + 1; E.feitos[tipo] = (E.feitos[tipo] || 0) + 1; E.n++; if (ja) E.rep++;
    const a = E.mult; E.mult = Math.min(MAXM, E.n - E.rep + Math.floor(E.rep / 3)); E.T = E.t = Math.max(3.6, 6.2 - .3 * E.mult) + (fc.folga || 0); E.ult = nome || t; E.tu = 0; if (E.mult > a && E.mult > 1) som('elo', E.mult);
  };
  /* guarda: f = parte que se aproveita. Devolve o valor */
  E.guarda = (f = 1, jeito = 'nitro') => {
    if (!E.n && !E.nit) return 0; const v = Math.round(valor() * f), m = E.mult, q = carga() * f; zera(); P.nitro = Math.min(100, P.nitro + q); if (!v) return 0;
    let txt = '+' + v.toLocaleString('pt-PT'); const g = fuga ? Math.round(v * (1 + .25 * ((st.estrelas || 1) - 1))) : v; P.pts += g; if (fuga) txt = '+' + g.toLocaleString('pt-PT');
    if (rl) { const s = Math.round(SEGUNDOS(v) * 10) / 10; st.tempo += s; st.ganho = { s, t: st.t }; txt = '+' + String(s).replace('.', ',') + ' s'; }
    if (fuga && f === 1 && m >= 3 && P.hp > 0 && P.hp < 97) { const r = Math.min(100 - P.hp, m * 3); P.hp += r; txt += ', REPARA ' + Math.round(r) + '%'; }
    E.guardado += g; if (f === 1) { E.melhor = Math.max(E.melhor, v); E.multMax = Math.max(E.multMax, m); }
    E.banco = { v, m, t: st.t, txt, f }; if (jeito !== 'fim') { diz(f < 1 ? 'TARDE DEMAIS: SÓ METADE, ' + txt : txt + (m > 1 ? '  EMBALO ×' + m : ''), f < 1 ? '#ffb35c' : '#8af0a0'); som('guarda', f < 1 ? .4 : Math.min(5, m)); }
    return v;
  };
  E.perde = porque => { let v = valor(); const m = E.mult; zera(); if (modo === 'drift' && !st.fim && v >= 150) { const fica = Math.round(v * Math.max(.25, Math.min(.5, .75 - m / 12))); P.pts += fica; v -= fica; } if (v < 150 || st.fim) return; E.perdas.push({ v, m, porque, t: st.t, s: P.s }); diz('EMBALO PERDIDO: −' + v.toLocaleString('pt-PT'), '#ff8a7a'); som('perdeElo'); };
  /* o tempo só corre com os pneus no chão e sem nenhum risco a decorrer */
  E.passo = dt => { E.tu += dt; if (P.nit !== 2) E.pf = 0; if (!E.n) { if (E.nit && !P.dd && !P.vac) { P.nitro = Math.min(100, P.nitro + carga() * .5); E.nit = 0; } return; } if (P.dd || P.ar || P.loop || P.vac || st.fim) return; E.t -= dt; if (E.t <= 0) E.guarda(.5); };
  return E;
}

/* carros: cada um conduz-se de outra maneira e nenhum é melhor em tudo.
   lat aderência, pot motor, vm velocidade, m massa, fr dano, dc carga do drift, npot/ngas força e gasto do nitro, cheio barra para o PREGO A FUNDO */
const F = { lat: 1, pot: 1, vm: 0, m: 1, fr: 1, dc: 1, npot: 1, ngas: 1, cheio: 99, ganho: 1, folga: 0 };
export const CARROS = {
  prego: { ...F, nome: 'Prego', jeito: 'Equilibrado. Faz tudo bem.' },
  lince: { ...F, nome: 'Lince', jeito: 'Agarra mais e carrega o drift depressa. Leve: sofre com as pancadas.', lat: 1.05, dc: 1.35, vm: -3, m: .8, fr: 1.3, cor: [.01, .12, .62] },
  touro: { ...F, nome: 'Touro', jeito: 'Pesado: derruba com facilidade e aguenta pancada. Custa-lhe arrancar e virar.', m: 1.7, fr: .6, lat: .97, pot: .86, cor: [.95, .42, .01], truque: { derrube: 1.6, piao: 1.6 } },
  vibora: { ...F, nome: 'Víbora', jeito: 'Vive do perigo: as rasantes e o cone de ar rendem mais e o embalo dura mais. Nitro mais fraco.', folga: 1.4, npot: .82, cor: [.01, .42, .16], truque: { rasante: 1.5, frente: 1.5, cone: 1.7, contramao: 1.5 } },
  cometa: { ...F, nome: 'Cometa', jeito: 'O mais rápido em reta. Agarra menos nas curvas.', vm: 5, lat: .95, pot: .95, cor: [.8, .8, .84] },
  relampago: { ...F, nome: 'Relâmpago', jeito: 'Nitro violento que se gasta num instante. Enche mais cedo o PREGO A FUNDO.', npot: 1.3, ngas: 1.35, cheio: 82, vm: -2, cor: [.36, .03, .6] } };
