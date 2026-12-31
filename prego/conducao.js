/* Prego a Fundo — física de condução do jogador, sem gráficos.

   Estado comum (relativo à estrada, ângulos positivos para a direita):
     v    velocidade (m/s)            h    direção em que o veículo anda
     yaw  carroçaria − andamento      r    velocidade de rotação (rad/s)
   `amb` descreve o sítio: k curvatura, mu aderência, inc inclinação lateral (sobrelevação), decl subida,
   pot aceleração do motor, vmax, trava 0–1, areia travagem do piso solto.
   Quem choca com o veículo mexe em v, kx (velocidade lateral) e kw (rotação): entram aqui como impulsos e são os pneus que os resolvem. */
const cl = (x, a, b) => x < a ? a : x > b ? b : x;
const damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
export const PASSO = 1 / 240, G0 = 10;

/* ─ aderência: a mesma conta serve o jogador, os rivais, a polícia e os sinais de curva ─ */
export const ADER = { carro: { lat: 20, aero: .0016 }, mota: { lat: 24, aero: .0003 } };
/* velocidade máxima numa curva de curvatura k com inclinação inc (a favor da curva) */
export const vCurva = (k, mu = 1, inc = 0, tipo = 'carro') => {
  const A = ADER[tipo], den = Math.abs(k) - A.aero * mu;
  return den <= 1e-5 ? 200 : Math.min(200, Math.sqrt(Math.max(4, A.lat * mu + G0 * inc) / den));
};

/* ═ CARRO ═ modelo de dois eixos */
export const CARRO = { a: 1.26, b: 1.34, hcg: .5, iz: 2.0, pf: .105, pr: .1, trav: 30, muX: 1.62 };
/* força lateral do pneu: cresce até ao pico e depois cai um pouco, a deslizar */
const pneu = (x, cai) => { const q = Math.abs(x); return Math.sign(x) * (q < 1 ? Math.sin(q * Math.PI / 2) : 1 - cai * Math.min(1, (q - 1) * .5)); };

export function carro(P, I, amb, dt) {
  const n = Math.max(1, Math.ceil(dt / PASSO - 1e-6)), T = dt / n;
  for (let i = 0; i < n; i++) passoCarro(P, I, amb, T);
}
function passoCarro(P, I, amb, dt) {
  const C = CARRO, L = C.a + C.b, { k, mu } = amb;
  /* impulsos de choques */
  if (P.kx) { const vx = P.v * Math.cos(P.h), vy = P.v * Math.sin(P.h) + P.kx, h = Math.atan2(vy, vx); P.yaw -= h - P.h; P.h = h; P.v = Math.hypot(vx, vy); P.kx = 0; }
  if (P.kw) { P.r += P.kw * .55; P.kw = 0; }
  P.steer = damp(P.steer, I.dir, Math.abs(I.dir) < Math.abs(P.steer) || I.dir * P.steer < 0 ? 17 : 11, dt);

  const v = P.v, psi = P.h + P.yaw;
  let u = v * Math.cos(P.yaw), w = -v * Math.sin(P.yaw);
  const ur = Math.max(5, Math.abs(u)), aero = ADER.carro.aero * v * v;
  /* peso em cada eixo: travar carrega a frente, acelerar carrega a traseira (até um limite: a suspensão antimergulho segura a traseira) */
  const dN = cl(P.ax || 0, -11, 14) * C.hcg / L, Nf = Math.max(1.5, G0 * C.b / L + aero * .24 - dN), Nr = Math.max(1.5, G0 * C.a / L + aero * .26 + dN), M2 = ADER.carro.lat / G0 * mu;
  const teto = v => 1 - Math.pow(v / amb.vmax, 3);

  let fx, ay, dr;
  const base = Math.max(-1, teto(v));
  if (P.dd) {
    /* ─ derrapagem: os dois eixos a deslizar. A direção escolhe o ângulo; o controlo tem força limitada, por isso um choque ainda faz perder o carro ─ */
    const a = I.dir * P.dd, alvo = P.dd * P.angD, ac = P.dd * P.yaw;
    fx = amb.pot * base * 1.05 - (I.acro ? 1 : 0) - amb.trava * 15;
    const Ff = M2 * Nf * cl(.52 + .46 * P.steer * P.dd, 0, 1) * P.dd, Fr = M2 * Nr * .93 * cl(P.yaw / .2, -1, 1);
    ay = Fr + Ff * Math.cos(P.yaw);                       /* perpendicular à carroçaria */
    const rv = v > 3 ? (ay * Math.cos(P.yaw) + fx * Math.sin(P.yaw)) / v : 0;
    dr = cl(34 * (alvo - P.yaw) + 10 * (rv - P.r), -17 * Math.sqrt(mu), 17 * Math.sqrt(mu));
    if (ac > 1.15) dr -= P.dd * 6 * (1 - Math.max(0, a));
  } else {
    /* ─ aderência: direção limitada ao que o pneu da frente aproveita; demasiado depressa, o carro foge para fora ─ */
    const dmax = Math.min(.55, L * (ADER.carro.lat * mu + aero) / Math.max(30, v * v) + C.pf * 1.12);
    const thF = Math.atan2(w + C.a * P.r, ur), dl = P.steer * dmax + cl(-P.yaw, -.35, .35) * .35 * cl(Math.abs(P.yaw) * 6 - .5, 0, 1);
    const aF = dl - thF, aR = -Math.atan2(w - C.b * P.r, ur);
    const br = amb.trava * C.trav * Math.min(1, .35 + mu * .65);
    fx = br > 0 ? -Math.min(br, v * 12) : amb.pot * base;
    const frac = (f, N) => Math.sqrt(1 - Math.pow(cl(Math.abs(f) / (C.muX * M2 * N), 0, .9), 2));
    const Ff = M2 * Nf * pneu(aF / C.pf, .1) * frac(br * .62, Nf), Fr = 1.09 * M2 * Nr * pneu(aR / C.pr, .22) * frac(br > 0 ? br * .15 : fx * .7, Nr);
    ay = Fr + Ff * Math.cos(dl); fx -= Ff * Math.sin(dl);
    /* roda da frente a escorregar arrasta: entrar um pouco depressa de mais abranda o carro em vez de o deitar logo para fora */
    fx -= 11 * cl((Math.abs(aF) / C.pf - .95) * 1.6, 0, 1) * cl((v - 12) / 15, 0, 1);
    dr = (C.a * Ff * Math.cos(dl) - C.b * Fr) / C.iz - 1.1 * (P.r - ay / Math.max(8, v));
    /* controlo de estabilidade: para lá de um ângulo pequeno segura a traseira. Tem força limitada: um choque ainda faz perder o carro */
    const sob = P.yaw - cl(P.yaw, -.1, .1); if (sob) dr -= cl(46 * sob, -14, 14) * mu + 3.5 * (P.r - ay / Math.max(8, v)) * Math.min(1, Math.abs(sob) * 12);
  }
  /* terreno: sobrelevação ajuda (ou atrapalha), subidas pesam, piso solto agarra as rodas */
  const lat = G0 * amb.inc;                               /* >0 empurra para a direita da estrada */
  fx += -G0 * amb.decl * Math.cos(psi) + lat * Math.sin(psi) - (amb.areia || 0) * Math.min(1, v / 12) - .00035 * v * v;
  const ayT = ay + lat * Math.cos(psi);
  P.ax += (fx - P.ax) * (1 - Math.exp(-9 * dt)); P.ay += (ay - P.ay) * (1 - Math.exp(-9 * dt));

  /* referencial da carroçaria */
  const u2 = u + (fx + w * P.r) * dt, w2 = w + (ayT - u * P.r) * dt;
  u = Math.max(0, u2); w = v < 4 ? w2 * Math.exp(-8 * dt) : w2;
  P.r += dr * dt; if (v < 6) P.r = damp(P.r, P.steer * v * .16, 10, dt);
  const ds = v * Math.cos(P.h) / Math.max(.5, 1 - k * P.d);
  let psi2 = psi + (P.r - k * ds) * dt;
  /* a recuperar de lado ou de costas: o carro endireita-se sozinho a baixa velocidade */
  if (Math.abs(psi2) > .9 && v < 16) psi2 -= Math.sign(psi2) * 1.6 * dt;
  P.v = Math.hypot(u, w); const be = P.v > .5 ? Math.atan2(w, u) : 0;
  P.h = cl(psi2 + be, -1.5, 1.5); P.yaw = psi2 - P.h;
  P.vl = P.v * Math.sin(P.h);
  P.d += P.vl * dt; P.s += P.v * Math.cos(P.h) / Math.max(.5, 1 - k * P.d) * dt;
}

/* ─ rail: devolve pouco, raspa na proporção da pancada e roda o veículo para o alinhar. Devolve a velocidade contra o rail ─ */
export function rail(P, lado, lim, dt) {
  const vn = P.v * Math.sin(P.h) * lado, vt = P.v * Math.cos(P.h);
  P.d = lim; /* posição absoluta do muro: pode ser a berma ou uma ilha */
  if (vn <= 0) return 0;
  const atr = vn > 1.2 ? Math.min(vt * .45, vn * .55) : 3.5 * dt, vt2 = Math.max(0, vt - atr), n2 = -vn * (vn > 3 ? .22 : 0), psi = P.h + P.yaw;
  P.v = Math.hypot(vt2, n2); P.h = Math.atan2(n2 * lado, Math.max(.01, vt2));
  /* o canto que bate roda o carro para dentro da estrada */
  const psi2 = psi * lado > 0 ? psi * (vn > 1.2 ? .45 : Math.exp(-6 * dt)) : psi;
  P.yaw = psi2 - P.h; P.r = vn > 1.2 ? -lado * Math.min(1.2, vn * .05) : P.r * Math.exp(-8 * dt);
  return vn;
}

/* ═ MOTA ═ o que se comanda é a inclinação; a curva vem dela.
   lean inclinação (rad, + direita)   lv velocidade de inclinação   cav roda da frente no ar (0–1)   wob abanão do guiador */
export const MOTA = { lmax: 1.0, trav: 26, wn0: 9.2, wn1: 5.2 };
export function mota(P, I, amb, dt) {
  const n = Math.max(1, Math.ceil(dt / PASSO - 1e-6)), T = dt / n;
  for (let i = 0; i < n; i++) passoMota(P, I, amb, T);
}
function passoMota(P, I, amb, dt) {
  const C = MOTA, { k, mu } = amb, v = P.v, A = ADER.mota.lat * mu + ADER.mota.aero * v * v;
  /* um toque empurra pouco peso para longe e põe o guiador a abanar */
  if (P.kx) { const vx = v * Math.cos(P.h), vy = v * Math.sin(P.h) + P.kx, h = Math.atan2(vy, vx); P.wob = Math.min(1.6, P.wob + Math.abs(P.kx) * .1); P.lv -= P.kx * .22; P.h = h; P.v = Math.hypot(vx, vy); P.kx = 0; }
  if (P.kw) { P.lv += P.kw * .12; P.wob = Math.min(1.6, P.wob + Math.abs(P.kw) * .05); P.kw = 0; }
  P.steer += (I.dir - P.steer) * (1 - Math.exp(-14 * dt));
  P.wt += dt * 34; P.wob *= Math.exp(-(v > 45 ? 1.5 : 2.4) * dt);

  /* motor: arrancar forte ou o nitro levanta a roda da frente, e no ar ela não vira */
  const base = Math.max(-1, 1 - Math.pow(v / amb.vmax, 3)), br = amb.trava * C.trav * Math.min(1, .3 + mu * .7), fx0 = br > 0 ? -Math.min(br, v * 12) : amb.pot * base;
  const quer = cl((fx0 - 17) / 14, 0, 1) * cl(1.25 - Math.abs(P.lean) * 1.6, 0, 1) * (I.frente ? .25 : 1);
  P.cav = damp(P.cav, quer, quer > P.cav ? 3.4 : 6, dt);

  /* inclinação: quanto mais depressa, mais custa deitar e levantar. Travar em curva endireita a mota */
  const uso = br > 0 ? .52 * br / C.trav : cl(fx0 / 60, 0, .3), teto = Math.sqrt(1 - uso * uso) * (1 - .7 * P.cav) * (br > 0 ? .86 : 1);
  const cheio = C.lmax * cl(v / 14, .12, 1), alvo = P.steer * cheio * teto + Math.sin(P.wt) * P.wob * .16;
  /* endireitar é mais rápido do que deitar: a tempo de corrigir quem virou de mais */
  const volta = cl((P.lean - alvo) * Math.sign(P.lean) / .5, 0, 1), wn = (P.dd ? 9.5 : C.wn0 + (C.wn1 - C.wn0) * cl((v - 12) / 60, 0, 1)) * (1 + .5 * volta);
  P.lv += (wn * wn * (alvo - P.lean) - 1.75 * wn * P.lv) * dt; P.lean += P.lv * dt;
  let ay = A * Math.sin(cl(P.lean / C.lmax, -1.05, 1.05) * Math.PI / 2) * (1 - .12 * Math.min(1, P.wob));

  /* traseira a deslizar (travão de trás): roda depressa para dentro e perde velocidade */
  let fx = fx0;
  if (P.dd) {
    P.yaw = damp(P.yaw, P.dd * P.angD, 7, dt); fx = fx0 * .45 - 10 * Math.abs(P.yaw) / .4 - (I.acro ? 2 : 0);
    ay = ay * .93 + 3 * mu * Math.sin(P.yaw);
  } else P.yaw = damp(P.yaw, P.wob * Math.sin(P.wt) * .05, 6, dt);
  const lat = G0 * amb.inc;
  fx += -G0 * amb.decl * Math.cos(P.h) - (amb.areia || 0) * 1.4 * Math.min(1, v / 12) - .00028 * v * v - Math.abs(ay) * .035;
  P.ax += (fx - P.ax) * (1 - Math.exp(-8 * dt)); P.ay = ay;
  P.v = Math.max(0, v + (fx + lat * Math.sin(P.h)) * dt);
  const ds = P.v * Math.cos(P.h) / Math.max(.5, 1 - k * P.d);
  P.r = P.v > 2 ? (ay + lat * Math.cos(P.h)) / Math.max(6, P.v) : 0;
  P.h = cl(P.h + (P.r - k * ds) * dt, -1.5, 1.5); P.vl = P.v * Math.sin(P.h);
  P.d += P.vl * dt; P.s += ds * dt;
}
