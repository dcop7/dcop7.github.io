/* Prego a Fundo — forma do looping, comum às regras e ao desenho.
   É uma gota: a curva começa larga em baixo e fecha em cima, como nas montanhas-russas, por isso entra-se e sai-se sem solavanco.
   Cada ponto: x ao longo da estrada, y altura, f ângulo da pista, z desvio lateral (0 à entrada, 1 à saída). */
const KB = 1 / 24, KT = 1 / 8.5, N = 240, X = [0], Y = [0], F = [0], S = [0];
for (let i = 1; i <= N; i++) { const f = (i - .5) / N * Math.PI * 2, k = KB + (KT - KB) * (1 - Math.cos(f)) / 2, d = Math.PI * 2 / N / k; X.push(X[i - 1] + Math.cos(f) * d); Y.push(Y[i - 1] + Math.sin(f) * d); F.push(i / N * Math.PI * 2); S.push(S[i - 1] + d); }
export const LOOP = {
  LE: 9.8, LS: 5.8, LW: 2.35,             /* faixa de entrada, desvio até à saída, meia largura */
  comp: S[N], saida: X[N], topo: Math.max(...Y), xm: Math.max(...X), x0: Math.min(...X),
  curva: f => KB + (KT - KB) * (1 - Math.cos(f)) / 2,
  em(s, o = {}) { s = Math.max(0, Math.min(S[N] - 1e-4, s)); let a = 0, b = N; while (b - a > 1) { const m = a + b >> 1; S[m] <= s ? a = m : b = m; } const t = (s - S[a]) / (S[b] - S[a]), u = s / S[N], z = u * u * (3 - 2 * u); o.x = X[a] + (X[b] - X[a]) * t; o.y = Y[a] + (Y[b] - Y[a]) * t; o.f = F[a] + (F[b] - F[a]) * t; o.z = z; o.dz = 6 * u * (1 - u) / S[N]; return o; },
};
