/* Prego a Fundo — motor e caixa automática. As rotações vêm da velocidade das rodas e da relação engrenada; o binário que daqui sai é o que
   empurra o carro, por isso o conta-rotações, o som e a aceleração contam sempre a mesma história.
   Automática de propósito: o carro acelera sozinho e as mãos já têm direção, travão, derrapagem e nitro. */
const cl = (x, a, b) => x < a ? a : x > b ? b : x, damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
/* vel: velocidade (m/s) a que cada mudança chega ao limite; a última só se alcança com nitro ou turbo */
export const CAIXA = {
  carro: { max: 9000, red: 8200, ralenti: 950, arranque: 4600, vel: [18, 30, 43, 56, 69, 83.5, 131], troca: .13, ganho: 1.035 },
  mota: { max: 16000, red: 14200, ralenti: 1400, arranque: 7800, vel: [27, 40, 53, 67, 86, 132], troca: .085, ganho: 1.028 },
};
export const novaCaixa = tipo => ({ C: CAIXA[tipo], m: 1, rpm: CAIXA[tipo].ralenti, troca: 0, dir: 0, corte: 0, bin: 1, carga: 0, t: 0 });
/* e: v, vivo, trava, roda (0–1 rodas a patinar), solto (rodas no ar), acel (0–1) */
export function caixa(X, e, dt, som) {
  const C = X.C, n = C.vel.length, W = m => Math.max(0, e.v) / C.vel[m - 1] * C.red;
  X.t += dt; X.espera = Math.max(0, (X.espera || 0) - dt);
  if (!e.vivo) { /* na grelha: o piloto dá gás para aquecer */ X.m = 1; X.troca = 0; const a = e.pronto ? C.arranque * (.9 + .22 * Math.sin(X.t * 13)) : C.ralenti; X.rpm = damp(X.rpm, a, 7, dt); X.bin = 1; X.carga = e.pronto ? .5 : 0; return 1; }
  if (X.troca > 0) { X.troca -= dt; if (X.troca <= 0) X.troca = 0; }
  else if (!e.solto && X.espera <= 0) {
    const r = W(X.m) / C.red;
    if (X.m < n && r > .985) { X.m++; X.dir = 1; X.troca = C.troca; X.espera = C.troca + .1; som && som('troca', 1); }
    /* a travar reduz cedo e mantém o motor cheio; a acelerar só reduz quando já não puxa */
    else if (X.m > 1 && e.v < C.vel[X.m - 2] * (e.trava ? .86 : .74)) { X.m--; X.dir = -1; X.troca = C.troca * .8; X.espera = C.troca + (e.trava ? .06 : .16); som && som('reduz', 1); }
  }
  let alvo = Math.max(C.ralenti, W(X.m));
  /* embraiagem a patinar no arranque; pneus a patinar e rodas no ar deixam o motor subir */
  if (X.m === 1 && !e.trava) alvo = Math.max(alvo, C.arranque * cl(1.25 - e.v / C.vel[0], 0, 1));
  alvo *= 1 + .13 * (e.roda || 0); if (e.solto) alvo = Math.max(alvo, C.red * (.8 + .2 * e.acel));
  if (X.troca > 0 && X.dir < 0) alvo *= 1.06;
  X.corte = alvo > C.red * 1.012 && !(X.m === n) ? 1 : 0; alvo = Math.min(alvo, C.red * 1.02 - (X.corte && Math.sin(X.t * 70) > 0 ? C.red * .03 : 0));
  X.rpm = damp(X.rpm, alvo, X.troca > 0 ? 24 : e.solto ? 7 : 32, dt);
  X.carga = damp(X.carga, e.trava ? 0 : X.troca > 0 && X.dir > 0 ? .15 : e.acel, 16, dt);
  /* curva de binário: fraca em baixo, cheia aos 70 %, a cair no fim. A média de um percurso a fundo fica em 1 */
  const x = cl(X.rpm / C.red, 0, 1.05), T = .8 + .26 * Math.sin(Math.PI * cl((x - .12) / 1.16, 0, 1));
  X.bin = T * C.ganho * (X.troca > 0 && X.dir > 0 ? .42 : 1);
  return X.bin;
}
