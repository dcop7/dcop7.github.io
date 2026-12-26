/* ══════════════════════════════════════════════════════════════════
   PhFov — ver o que cada objetiva apanha.

     <ph-fov focal="85"></ph-fov>             comparador completo
     <ph-fov focal="24" modo="igual"></ph-fov>  abre em "pessoa do mesmo tamanho"
     PhFov.crop(mm)                            HTML de uma fotografia a essa focal

   As imagens são da rua do Exterior, fotografada com cada focal
   (tools/photo-fov/bake.mjs). Parado no mesmo sítio, uma focal intermédia é
   exatamente um recorte da focal mais aberta — por isso o cursor é contínuo.
   Aproximando-se, a perspetiva muda, e aí só há as focais fotografadas.
   ══════════════════════════════════════════════════════════════════ */
const PhFov = (function () {
  'use strict';
  const F = [14, 24, 35, 50, 85, 135, 200, 400], DIST = 8, HF = 1.02;
  const src = (k, f) => `/assets/photo/fov/${k}-${f}.webp`;
  const num = (v, d = 1) => (Math.round(v * 10 ** d) / 10 ** d).toString().replace('.', ',');
  const ang = f => 2 * Math.atan(18 / f) * 180 / Math.PI;
  const m = v => v < 1 ? Math.round(v * 100) + ' cm' : num(v, v < 10 ? 1 : 0) + ' m';
  const KIND = [[20, 'Ultra grande-angular', 'Apanha quase tudo à volta. A pessoa fica minúscula e o que está perto parece enorme.'],
    [30, 'Grande-angular', 'Mostra o lugar inteiro: paisagem, interiores, rua.'],
    [43, 'Grande-angular suave', 'A pessoa e o sítio onde está, sem exagero. Reportagem e rua.'],
    [65, 'Normal', 'Proporções parecidas com o que vês. Serve para quase tudo.'],
    [110, 'Teleobjetiva curta', 'A pessoa destaca-se e o rosto fica com proporções naturais. Retrato.'],
    [170, 'Teleobjetiva', 'Isola uma parte da cena e aproxima o fundo.'],
    [300, 'Teleobjetiva longa', 'Só cabe uma fatia estreita. Desporto e pormenores ao longe.'],
    [9999, 'Superteleobjetiva', 'Um pedaço mínimo da cena. Vida selvagem.']];
  const kind = f => KIND.find(k => f <= k[0]);
  const NEAR = { 14: 'A câmara está quase em cima da pessoa: nariz e braços crescem, a rua foge para longe.', 24: 'Perto, com muito lugar à volta. As linhas da rua abrem-se.', 35: 'Ainda se percebe onde ela está, e o corpo já parece natural.', 50: 'Distância de conversa: proporções naturais.', 85: 'O fundo já cresceu e simplificou-se. É o retrato clássico.', 135: 'Os prédios do fim da rua parecem estar logo atrás dela.', 200: 'Fundo comprimido: poucas coisas, muito grandes.', 400: 'Do outro lado da rua. Atrás dela cabe só uma fatia do fundo, enorme e desfocada.' };

  /* maior focal fotografada que ainda contém o enquadramento pedido */
  const base = f => F.filter(x => x <= f + 0.01).pop() || F[0];
  function crop(f, alt) {
    const g = Math.max(14, Math.min(1200, f)), b = base(g);
    return `<span class="fov-crop"><img src="${src('lugar', b)}" alt="${alt || `Rua fotografada a ${Math.round(f)} mm`}" width="1200" height="800" loading="lazy" decoding="async" style="transform:scale(${(g / b).toFixed(4)})"></span>`;
  }

  /* planta vista de cima: câmara em baixo, cone, pessoa e o que cabe à largura */
  function plan(f, dist, far) {
    const W = 300, H = 250, cx = W / 2, y0 = H - 22, S = (H - 52) / far, a = Math.atan(18 / f), L = far * 1.04;
    const X = L * Math.tan(a) * S, py = y0 - dist * S, w = 2 * dist * Math.tan(a), hw = w / 2 * S, wall = 5 * S;
    const lx = Math.min(hw, cx - 6);
    return `<svg viewBox="0 0 ${W} ${H}" aria-hidden="true"><defs><clipPath id="fov-c"><rect width="${W}" height="${H}"/></clipPath></defs><g clip-path="url(#fov-c)">
      <path class="fov-wall" d="M0 0H${cx - wall}V${H}H0ZM${W} 0H${cx + wall * 3}V${H}H${W}Z"/>
      <path class="fov-cone" d="M${cx} ${y0}L${(cx - X).toFixed(1)} ${(y0 - L * S).toFixed(1)}H${(cx + X).toFixed(1)}Z"/>
      <path class="fov-w" d="M${(cx - lx).toFixed(1)} ${py.toFixed(1)}H${(cx + lx).toFixed(1)}"/>
      <circle class="fov-p" cx="${cx}" cy="${py.toFixed(1)}" r="5"/>
      <rect class="fov-cam" x="${cx - 9}" y="${y0 - 3}" width="18" height="11" rx="2"/><rect class="fov-cam" x="${cx - 4}" y="${y0 - 8}" width="8" height="6"/></g></svg>`;
  }

  class El extends HTMLElement {
    connectedCallback() {
      if (this._on) return; this._on = true;
      this.f = +this.getAttribute('focal') || 50; this.mode = this.getAttribute('modo') === 'igual' ? 'igual' : 'lugar';
      const ticks = F.map(f => `<button type="button" data-f="${f}">${f}</button>`).join('');
      this.innerHTML = `<div class="fov">
        <div class="fov-modes" role="radiogroup" aria-label="O que comparar">
          <button type="button" role="radio" data-m="lugar">Sem sair do sítio<small>muda só o ângulo de visão</small></button>
          <button type="button" role="radio" data-m="igual">Pessoa do mesmo tamanho<small>muda também a distância</small></button></div>
        <div class="fov-main">
          <figure class="fov-photo"><div class="fov-crop"><img alt="" width="1200" height="800" decoding="async"><img alt="" width="1200" height="800" decoding="async" aria-hidden="true"></div>
            <figcaption><b class="fov-mm"></b><span class="fov-k"></span></figcaption></figure>
          <div class="fov-side"><div class="fov-plan"></div><p class="fov-num"></p></div>
        </div>
        <div class="fov-ctl"><input type="range" min="0" max="1000" step="1" aria-label="Distância focal"><div class="fov-ticks">${ticks}</div></div>
        <p class="fov-say" aria-live="polite"></p>
        <div class="fov-map"><p class="fov-h">Todas ao mesmo tempo</p><div class="fov-map-b"></div></div></div>`;
      const q = s => this.querySelector(s);
      this.imgs = [...this.querySelectorAll('.fov-photo img')]; this.r = q('input');
      const X = f => Math.log(f / 14) / Math.log(400 / 14);
      this.X = X;
      this.querySelectorAll('.fov-ticks button').forEach(b => { b.style.left = X(+b.dataset.f) * 100 + '%'; });
      this.r.addEventListener('input', () => { const f = 14 * Math.pow(400 / 14, this.r.value / 1000); this.set(this.mode === 'igual' ? this.snap(f) : Math.round(f)); });
      /* setas: de objetiva em objetiva */
      this.r.addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key]; if (!d) return; e.preventDefault();
        const n = d > 0 ? F.find(x => x > this.f) : [...F].reverse().find(x => x < this.f); if (n) this.set(n); });
      this.addEventListener('click', e => {
        const b = e.target.closest('[data-f]'); if (b) return this.set(+b.dataset.f);
        const mb = e.target.closest('[data-m]'); if (mb && mb.dataset.m !== this.mode) { this.mode = mb.dataset.m; this.set(this.mode === 'igual' ? this.snap(this.f) : this.f); }
      });
      q('.fov-modes').addEventListener('keydown', e => { if (!/^Arrow/.test(e.key)) return; e.preventDefault(); const o = q(`[data-m="${this.mode === 'igual' ? 'lugar' : 'igual'}"]`); o.click(); o.focus(); });
      this.set(this.mode === 'igual' ? this.snap(this.f) : this.f);
    }
    snap(f) { return F.reduce((a, b) => Math.abs(Math.log(b / f)) < Math.abs(Math.log(a / f)) ? b : a); }
    show(url, scale, alt) {
      const cur = this.cur || 0, a = this.imgs[cur], b = this.imgs[1 - cur];
      if (this.url === url) { a.style.transform = `scale(${scale})`; a.alt = alt; return; }
      /* a imagem nova só entra depois de carregada: o recorte antigo continua a acompanhar o cursor */
      this.url = url; const n = this.n = (this.n || 0) + 1;
      if (this.shown === 'lugar' && this.mode === 'lugar' && a.dataset.f) a.style.transform = `scale(${this.f / a.dataset.f})`;
      const f = url.match(/-(\d+)\./)[1], md = this.mode;
      const go = () => { if (n !== this.n) return; b.dataset.f = f; b.alt = alt; b.removeAttribute('aria-hidden'); a.setAttribute('aria-hidden', 'true'); a.alt = '';
        b.style.transform = `scale(${md === 'lugar' ? this.f / f : 1})`; b.classList.add('on'); a.classList.remove('on'); this.cur = 1 - cur; this.shown = md; };
      b.src = url; (b.decode ? b.decode() : Promise.resolve()).then(go, go);
    }
    set(f) {
      this.f = f = Math.max(14, Math.min(400, f)); const q = s => this.querySelector(s), same = this.mode === 'igual';
      const d = same ? HF * f / 24 : DIST, w = d * 36 / f, K = kind(f), b = same ? f : base(f);
      this.r.value = Math.round(this.X(f) * 1000); this.r.setAttribute('aria-valuetext', `${f} milímetros, ${K[1]}, ${Math.round(ang(f))} graus`);
      this.r.style.setProperty('--p', this.X(f) * 100 + '%');
      this.show(src(this.mode, b), f / b, `A mesma rua e a mesma pessoa a ${f} mm, com a câmara a ${m(d)}`);
      this.querySelectorAll('[data-m]').forEach(x => { const on = x.dataset.m === this.mode; x.setAttribute('aria-checked', on); x.tabIndex = on ? 0 : -1; });
      this.querySelectorAll('.fov-ticks button').forEach(x => { const on = +x.dataset.f === f; x.classList.toggle('on', on); x.setAttribute('aria-pressed', on); });
      q('.fov-mm').textContent = f + ' mm'; q('.fov-k').textContent = K[1];
      q('.fov-plan').innerHTML = plan(f, d, same ? 20 : 16);
      q('.fov-num').innerHTML = `<span><b>${Math.round(ang(f))}°</b> de ângulo</span><span><b>${m(d)}</b> até à pessoa</span><span><b>${m(w)}</b> cabem à largura, junto dela</span>`;
      q('.fov-say').textContent = same ? NEAR[f] : K[2];
      if (this.mapMode !== this.mode) { this.mapMode = this.mode; q('.fov-map-b').innerHTML = same
        ? `<p class="fov-n">Ela ocupa sempre o mesmo espaço. O que muda é o fundo, porque a câmara recuou.</p><div class="fov-strip">${[14, 35, 85, 200].map(x => `<button type="button" data-f="${x}"><img src="${src('igual', x)}" alt="A ${x} mm" width="1200" height="800" loading="lazy" decoding="async"><span>${x} mm · a ${m(HF * x / 24)}</span></button>`).join('')}</div>`
        : `<p class="fov-n">A fotografia da 14 mm, com o que cada objetiva recorta dela.</p><div class="fov-frames"><img src="${src('lugar', 14)}" alt="Vista a 14 mm com as molduras das outras focais" width="1200" height="800" loading="lazy" decoding="async">${F.slice(1, 7).map(x => `<button type="button" data-f="${x}" style="--s:${(14 / x * 100).toFixed(2)}%;z-index:${x}" aria-label="Ver a ${x} mm"><span>${x}</span></button>`).join('')}</div>`; }
      this.querySelectorAll('.fov-map-b [data-f]').forEach(x => x.classList.toggle('on', +x.dataset.f === f));
    }
  }
  if (!customElements.get('ph-fov')) customElements.define('ph-fov', El);
  return { crop, FOCALS: F };
})();
