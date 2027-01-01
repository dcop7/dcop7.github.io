/* Prego a Fundo — o que fica guardado no aparelho. Nada do que existia antes se perde:
     prego:av        estrelas por nível (1–3), como sempre foi; só sobem
     prego:alv       metas ganhas por nível, em bits: 1 acabar · 2 técnica · 4 perito. Duelos como d1…d5
     prego:dia       desafios do dia: { dia: { ok, n } }
     prego:rec3:*    recordes de corrida, contra-relógio e drift (e km antigos da fuga)
     prego:rec4:*    recorde da fuga: prémio com que se escapou
     prego:fan:*     fantasma da melhor corrida */
import { NIVEIS, DUELOS, alvosFeitos } from './niveis.js';
export const le = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
export const grava = (k, v) => { try { localStorage.setItem(k, typeof v === 'string' ? v : JSON.stringify(v)); return true; } catch { return false; } };
export const bits = id => (le('prego:alv', {}) || {})[id] || 0;
/* estrelas a mostrar: as antigas contam, mesmo sem se saber com que metas foram ganhas */
export const estrelas = id => { const b = bits(id), n = (b & 1) + (b >> 1 & 1) + (b >> 2 & 1); return Math.max(n, (le('prego:av', {}) || {})[id] || 0); };
export const feitos = () => { const a = le('prego:av', {}) || {}; return NIVEIS.filter((_, i) => a[i + 1]).length; };
export const ganhos = () => ['prego', ...DUELOS.filter((_, i) => bits('d' + (i + 1)) & 1).map(d => d.quem)];
export const duelosAbertos = () => { const n = feitos(); return DUELOS.map(d => n >= d.abre); };

/* jogo = { id: nível, 'd1' ou 'dia' (ou vazio no modo livre), modo, pista, dif, vei, mod } */
export const chave = j => `prego:rec${j.modo === 'fuga' ? 4 : 3}:` + (j.id === 'dia' ? 'dia' + j.dia : j.id ? 'n' + j.id : `${j.pista}:${j.modo}:${j.dif}`) + (!j.id && j.vei === 'mota' ? ':mota' : '') + (j.vei !== 'mota' && j.mod && j.mod !== 'prego' ? ':' + j.mod : '');
export const valor = (modo, st) => st.fim.mau && modo !== 'drift' ? null : modo === 'corrida' ? (st.lugar === 1 ? -st.t : null) : modo === 'relogio' ? st.tempo : st.P.pts;

/* fim da corrida: guarda o que se ganhou e diz o que mudou */
export const fecha = (j, N, st) => {
  const r = { alvos: [], novas: 0, recorde: null, novo: false, carro: null, primeira: false }, k = chave(j), v = valor(j.modo, st);
  if (v != null) { const a = localStorage.getItem(k); r.novo = a === null || v > +a; if (r.novo) grava(k, String(v)); r.recorde = r.novo ? v : +a; r.tinha = a !== null; }
  if (!N) return r;
  const F = alvosFeitos(N, st);
  if (j.id === 'dia') { const d = le('prego:dia', {}) || {}, h = d[j.dia] || { n: 0 }; h.n++; r.antes = [0, h.ok]; if (F[0] && F[1]) h.ok = 1; r.alvos = [F[0], F[1]]; d[j.dia] = h; for (const x of Object.keys(d)) if (+x < j.dia - 60) delete d[x]; grava('prego:dia', d); return r; }
  const A = le('prego:alv', {}) || {}, antes = A[j.id] || 0; let b = antes; F.forEach((x, i) => { if (x) b |= 1 << i; });
  r.antes = [0, 1, 2].map(i => antes >> i & 1); r.alvos = F; r.bits = b; r.novas = [0, 1, 2].filter(i => (b & ~antes) >> i & 1).length; A[j.id] = b; grava('prego:alv', A);
  if (String(j.id)[0] === 'd') { if (F[0] && !(antes & 1)) r.carro = N.quem; }
  else if (F[0]) { const a = le('prego:av', {}) || {}; r.primeira = !a[j.id]; a[j.id] = Math.max(a[j.id] || 0, (b & 1) + (b >> 1 & 1) + (b >> 2 & 1)); grava('prego:av', a); }
  return r;
};
