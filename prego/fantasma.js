/* Prego a Fundo — fantasma: grava a corrida dez vezes por segundo e mostra a melhor ao lado do jogador.
   Cada amostra são quatro números: avanço, lado, altura e direção. Num looping o fantasma esconde-se. */
import { le, grava } from './progresso.js';
const MAX = 40, K = [4, 400, 100, 400], DT = .1;
const cod = a => { const b = new Uint8Array(new Int16Array(a).buffer); let s = ''; for (let i = 0; i < b.length; i += 4096) s += String.fromCharCode(...b.subarray(i, i + 4096)); return btoa(s); };
const dec = s => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return new Int16Array(u.buffer); };
export function fantasma(chave, M) {
  const k = 'prego:fan:' + chave.replace(/^prego:/, ''); let F = null, buf = [], p = 0; const L = M.L;
  const abre = () => { try { const s = localStorage.getItem(k); F = s ? dec(s) : null; } catch { F = null; } }; abre();
  const av = (i, q = F) => (q[i * 4] + 32768) / K[0];
  return {
    get tem() { return !!F; },
    reinicia() { buf = []; p = 0; abre(); },
    passo(st) {
      const P = st.P; if (st.conta > 0) { st.fant = null; return; }
      if (!st.fim && !(buf.length > 4 * 6000)) while (buf.length / 4 * DT <= st.t) { const s = (P.volta - 1) * L + P.s; buf.push(Math.round(Math.max(0, Math.min(65535, s * K[0])) - 32768), Math.round(P.d * K[1]), P.loop ? -200 : Math.round(Math.max(0, Math.min(300, P.y)) * K[2]), Math.round(Math.max(-3, Math.min(3, P.h + P.yaw)) * K[3])); }
      st.fant = null; if (!F) return; const n = F.length / 4, x = st.t / DT, i = Math.floor(x), t = x - i; if (i >= n - 1) return;
      const g = (c, j) => F[(i + j) * 4 + c]; if (g(2, 0) < 0 || g(2, 1) < 0) return;
      const m = c => g(c, 0) + (g(c, 1) - g(c, 0)) * t, s = ((m(0) + 32768) / K[0]) % L; if (Math.abs(M.rel(s, P.s)) > 400) return; const e = M.at(s, m(1) / K[1]);
      st.fant = { p: [e.x, e.y + m(2) / K[2], e.z], a: Math.PI / 2 - (e.a + m(3) / K[3]) };
    },
    /* segundos de diferença para o fantasma no mesmo sítio da pista: negativo = à frente */
    atraso(st) { if (!F || st.conta > 0) return null; const n = F.length / 4, s = (st.P.volta - 1) * L + st.P.s; while (p < n - 2 && av(p + 1) <= s) p++; while (p > 0 && av(p) > s) p--; const a = av(p), b = av(p + 1); return st.t - (p + Math.max(0, Math.min(1, (s - a) / Math.max(.01, b - a)))) * DT; },
    guarda() { if (buf.length < 80) return; const l = (le('prego:fans', []) || []).filter(x => x !== k); while (l.length >= MAX) localStorage.removeItem(l.shift()); const v = cod(buf); while (!grava(k, v) && l.length) localStorage.removeItem(l.shift()); l.push(k); grava('prego:fans', l); }
  };
}
