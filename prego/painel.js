/* Prego a Fundo — painel de instrumentos: conta-rotações com zona vermelha, mudança, velocidade e luzes de troca */
const f0 = Math.PI * .78, f1 = Math.PI * 2.14, W = 236, H = 196, CX = 118, CY = 116, R = 98;
export function painel(cv, st, leve) {
  let P = st.P, X = P.cx; const C = X.C, mota = !!P.mota, K = C.max / 1000, ang = r => f0 + (f1 - f0) * Math.min(1.02, r / C.max), g = cv.getContext('2d');
  let D = 0, fundo = null, ag = C.ralenti, luz = 0, mAnt = 1, tM = 9, ult = 0;
  const arco = (x, r, a, b, w, c) => { x.beginPath(); x.arc(CX, CY, r, a, b); x.lineWidth = w; x.strokeStyle = c; x.stroke(); };
  const mostrador = () => {
    fundo = document.createElement('canvas'); fundo.width = W * D; fundo.height = H * D; const x = fundo.getContext('2d'); x.scale(D, D);
    const q = x.createRadialGradient(CX, CY, 20, CX, CY, R + 14); q.addColorStop(0, '#06141fe0'); q.addColorStop(.8, '#0a2233d0'); q.addColorStop(1, '#0a2233a0');
    x.beginPath(); x.arc(CX, CY, R + 13, f0 - .16, f1 + .16); x.closePath(); x.fillStyle = q; x.fill();
    arco(x, R + 12, f0 - .13, f1 + .13, 2, '#ffffff2e'); arco(x, R - 3, f0, ang(C.red), 9, '#ffffff1f'); arco(x, R - 3, ang(C.red), f1, 9, '#e0301e');
    const passo = mota ? 2 : 1;
    for (let k = 0; k <= K; k += .5) {
      const a = ang(k * 1000), forte = Number.isInteger(k / passo), r0 = R - 8, r1 = r0 - (forte ? 11 : 5); if (mota && !Number.isInteger(k)) continue;
      x.beginPath(); x.moveTo(CX + Math.cos(a) * r0, CY + Math.sin(a) * r0); x.lineTo(CX + Math.cos(a) * r1, CY + Math.sin(a) * r1); x.lineWidth = forte ? 2.6 : 1.3; x.strokeStyle = k * 1000 >= C.red ? '#ff7a66' : '#e8f1f6'; x.stroke();
      if (forte) { x.fillStyle = k * 1000 >= C.red ? '#ff8a78' : '#dbe8f0'; x.font = '700 12px system-ui'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(k, CX + Math.cos(a) * (r1 - 10), CY + Math.sin(a) * (r1 - 10)); }
    }
  };
  const desenha = () => {
    const d = Math.min(2.5, (devicePixelRatio || 1) * (cv.clientWidth / W || 1)); if (Math.abs(d - D) > .01) { D = d; cv.width = Math.round(W * D); cv.height = Math.round(H * D); mostrador(); }
    const agora = performance.now(), dt = Math.min(.05, (agora - ult) / 1000); ult = agora; tM += dt; if (X.m !== mAnt) { mAnt = X.m; tM = 0; }
    ag += (X.rpm - ag) * (1 - Math.exp(-38 * dt)); const u = ag / C.red, alto = u > .93;
    g.setTransform(D, 0, 0, D, 0, 0); g.clearRect(0, 0, W, H); g.drawImage(fundo, 0, 0, W, H);
    /* arco cheio: azul-claro, amarelo ao chegar, vermelho no limite */
    const cor = u > .965 ? '#ff4a36' : u > .84 ? '#ffd21f' : '#7fd4ff', a = ang(ag); arco(g, R - 3, f0, a, 9, cor);
    /* luzes de troca */
    luz = u > .72 ? Math.ceil((u - .72) / .052) : 0; const pisca = u > .985 && Math.floor(agora / 55) % 2;
    for (let i = 0; i < 5; i++) { const l = -Math.PI / 2 + (i - 2) * .135, on = i < luz && !pisca; g.beginPath(); g.arc(CX + Math.cos(l) * (R + 5), CY + Math.sin(l) * (R + 5), 4, 0, 7); g.fillStyle = on ? i < 2 ? '#5cf08a' : i < 4 ? '#ffd21f' : '#ff4a36' : '#ffffff24'; g.fill(); }
    /* ponteiro */
    g.save(); g.translate(CX, CY); g.rotate(a); g.beginPath(); g.moveTo(47, -2.4); g.lineTo(R - 1, -1); g.lineTo(R - 1, 1); g.lineTo(47, 2.4); g.closePath(); g.fillStyle = alto ? '#ff6a55' : '#fff'; if (!leve) { g.shadowColor = '#000a'; g.shadowBlur = 4; } g.fill(); g.restore();
    /* velocidade e mudança */
    g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.fillStyle = '#fff'; g.font = 'italic 900 47px system-ui'; g.fillText(Math.round(P.v * 3.6), CX - 1, CY + 15); g.font = '700 11.5px system-ui'; g.fillStyle = '#b9cad6'; g.fillText('km/h', CX, CY + 31);
    const s = 1 + .35 * Math.max(0, 1 - tM / .22), cm = tM < .3 ? X.dir > 0 ? '#ffd21f' : '#7fd4ff' : '#fff'; g.save(); g.translate(CX, CY + 58); g.scale(s, s); g.fillStyle = '#04121e'; g.strokeStyle = cm; g.lineWidth = 2; g.beginPath(); g.roundRect(-14, -15, 28, 29, 5); g.fill(); g.stroke(); g.fillStyle = cm; g.font = '900 22px system-ui'; g.fillText(X.m, 0, 7.5); g.restore();
    g.fillStyle = '#93a9b8'; g.font = '700 9.5px system-ui'; g.fillText('×1000', CX - 38, CY + 60); g.fillText('rpm', CX + 37, CY + 60);
  };
  return { religa(n) { P = n.P; X = P.cx; }, desenha, get rpm() { return ag; } };
}
