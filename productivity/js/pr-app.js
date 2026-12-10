/* ══════════════════════════════════════════════════════════════════
   Diogo Productivity — páginas (global `PrApp`)
   ──────────────────────────────────────────────────────────────────
   Rotas:
     ''                         início
     conceitos                  todos os conceitos, por tema
     conceitos/tema/<tema>      um tema
     conceitos/livros           por livro
     conceitos/<id>             um conceito
     workflows                  todos os workflows
     workflows/<id>[/<tool>]    um workflow, mostrado numa ferramenta
     sistema[/<app>]            caderno + Todoist + notas em conjunto (PrSystem)
     cheatsheets[/<app>]        o mesmo numa folha, para consultar e imprimir
   As rotas da versão anterior (aprender/explorar/experimentar/aplicar/
   mundo) redirecionam para o sítio mais próximo.
   ══════════════════════════════════════════════════════════════════ */
const PrApp = (function () {
  'use strict';
  const { esc, L, tx, md, fold, $, $$, ICON, THEMES, themeTag, EV, evTag, TOOLS, TOOL_ORDER, toolGroups, toc, tocMobile, crumbs } = Pr;
  const C = PrData.CONCEPTS, BOOKS = PrData.BOOKS, F = PrFlows.ALL;
  const byId = Object.fromEntries(C.map(c => [c.id, c]));
  const THEME_IDS = Object.keys(THEMES);

  /* limpeza única: dados pessoais da versão anterior (laboratórios e mundo
     de exemplo) já não têm onde ser vistos nem apagados — não os guardamos */
  try {
    Object.keys(localStorage).forEach(k => { if (/^pr-(world|mind)-v1/.test(k)) localStorage.removeItem(k); });
  } catch (_) {}

  /* em que workflows aparece cada conceito */
  const flowsOf = {};
  F.forEach(w => w.steps.forEach(s => (s.c || []).forEach(id => { (flowsOf[id] = flowsOf[id] || []); if (!flowsOf[id].includes(w)) flowsOf[id].push(w); })));
  const conceptsOfFlow = w => { const ids = []; w.steps.forEach(s => (s.c || []).forEach(id => { if (byId[id] && !ids.includes(id)) ids.push(id); })); return ids.map(id => byId[id]); };

  const themeName = id => L(THEMES[id].name);
  /* origem curta para os cartões: a primeira parte de `src`; à mão onde a
     frase original não se corta bem */
  const BY = {
    zettelkasten: { pt: 'Niklas Luhmann; Sönke Ahrens, How to Take Smart Notes', en: 'Niklas Luhmann; Sönke Ahrens, How to Take Smart Notes' },
    pareto: { pt: 'Vilfredo Pareto; Joseph Juran', en: 'Vilfredo Pareto; Joseph Juran' },
    eisenhower: { pt: 'Inspirada numa frase de Dwight Eisenhower', en: 'Inspired by a remark by Dwight Eisenhower' },
    'procrastinacao-estruturada': { pt: 'John Perry, The Art of Procrastination', en: 'John Perry, The Art of Procrastination' },
    'cinco-minutos': { pt: 'Técnica popular, também usada em terapia', en: 'Popular technique, also used in therapy' },
  };
  const shortSrc = c => BY[c.id] ? L(BY[c.id]) : L(c.src).replace(/\*/g, '').split(/;| — |\(/)[0].replace(/[\s,.:]+$/, '').trim();
  const themeOrder = w => THEME_IDS.indexOf(w.th[0]);

  /* ── cartões ── */
  /* a etiqueta só aparece quando foge ao normal: sem etiqueta = da prática */
  const card = (c, showEv) => `<a class="cc ${THEMES[c.th[0]].c}" href="#conceitos/${c.id}">
      <span class="cc-top">${c.th.slice(0, 1).map(themeTag).join('')}${showEv && c.ev !== 'auth' ? evTag(c.ev) : ''}</span>
      <b class="cc-name">${esc(L(c.name))}</b>
      <span class="cc-one">${md(L(c.one))}</span>
      <span class="cc-src">${esc(shortSrc(c))}</span></a>`;
  const conceptCard = c => card(c, true);

  /* ── evidência e facilidade ── */
  const EV_ORDER = ['res', 'mixed', 'auth', 'myth'];
  const EV_GROUP = {
    res: { pt: 'Com estudos a favor', en: 'Backed by studies' },
    mixed: { pt: 'Evidência mista', en: 'Mixed evidence' },
    auth: { pt: 'Da prática, ainda sem estudos', en: 'From practice, not yet studied' },
    myth: { pt: 'Mitos', en: 'Myths' },
  };
  const RANKED = PrData.RANKED();
  const rankOf = c => RANKED.indexOf(c) + 1;
  const byScore = (a, b) => PrData.score(b) - PrData.score(a) || (b.e || 0) - (a.e || 0) || L(a.name).localeCompare(L(b.name));
  const meter = (n, label) => `<span class="mt" role="img" aria-label="${esc(label)}: ${n} ${esc(tx('de', 'of'))} 5">${[1, 2, 3, 4, 5].map(i => `<i${i <= n ? ' class="on"' : ''}></i>`).join('')}</span>`;
  const meters = c => c.ev === 'myth' ? '' : `<span class="mts"><span class="mt-k">${esc(tx('Evidência', 'Evidence'))}</span>${meter(c.e, tx('Evidência', 'Evidence'))}<span class="mt-k">${esc(tx('Facilidade', 'Ease'))}</span>${meter(c.f, tx('Facilidade', 'Ease'))}</span>`;
  /* conceitos agrupados por etiqueta de evidência, os mais recomendados primeiro */
  function grouped(cs, h) {
    return EV_ORDER.map(k => {
      const g = cs.filter(c => c.ev === k).sort(byScore);
      if (!g.length) return '';
      return `<div class="evg evg-${k}"><${h} class="evg-h"><span class="evg-t">${esc(L(EV_GROUP[k]))}</span><em>${g.length}</em><span class="evg-d">${esc(L(EV[k].d))}</span></${h}>
        <div class="cc-grid">${g.map(c => card(c, false)).join('')}</div></div>`;
    }).join('');
  }
  const themeList = th => EV_ORDER.flatMap(k => C.filter(c => c.th[0] === th && c.ev === k).sort(byScore));
  /* chips do cartão: com 3 ou mais apps de notas, uma só etiqueta com o número */
  const chip = (t, on) => `<span class="tool-chip${on ? ' on' : ''}">${esc(t)}</span>`;
  const toolChips = (w, on) => {
    const ks = TOOL_ORDER.filter(k => w.tools[k]), notes = ks.filter(k => TOOLS[k].notes), pack = notes.length > 2;
    const left = notes.filter(k => k !== on).length;
    return ks.filter(k => !pack || !TOOLS[k].notes || k === on).map(k => chip(L(TOOLS[k].name), k === on)).join('') +
      (pack ? chip(left === notes.length ? tx(`${left} apps de notas`, `${left} notes apps`) : tx(`+${left} apps de notas`, `+${left} notes apps`)) : '');
  };
  const flowCard = (w, thumb, tool) => {
    const t = tool && w.tools[tool] ? tool : Object.keys(w.tools)[0];
    return `<a class="fc" href="#workflows/${w.id}${tool && w.tools[tool] ? '/' + tool : ''}">
      ${thumb ? `<span class="fc-thumb" aria-hidden="true"><span class="fc-scale">${PrMock.render(w.tools[t].mock)}</span></span>` : ''}
      <span class="fc-in"><span class="fc-meta">${themeTag(w.th[0])}</span>
      <b class="fc-name">${esc(L(w.name))}</b><span class="fc-one">${esc(L(w.one))}</span>
      <span class="fc-foot"><span class="fc-time">${ICON.clock}<span>${esc(L(w.time))}</span></span>
      <span class="fc-tools">${toolChips(w, tool)}</span></span></span></a>`;
  };

  /* ── pesquisa (conceitos e workflows) ── */
  function rank(items, nameOf, restOf, q) {
    const f = fold(q).trim(); if (!f) return [];
    const words = f.split(/\s+/);
    return items.map(x => {
      const name = fold(nameOf(x)), rest = fold(restOf(x));
      let s = 0;
      for (const w of words) { if (name.includes(w)) s += 3; else if (rest.includes(w)) s += 1; else return null; }
      return { x, s };
    }).filter(Boolean).sort((a, b) => b.s - a.s).map(r => r.x);
  }
  const search = q => rank(C, c => c.name.pt + ' ' + c.name.en,
    c => [c.one.pt, c.one.en, c.src.pt, c.src.en, (c.books || []).map(b => BOOKS[b] ? BOOKS[b].t + ' ' + BOOKS[b].who : '').join(' '), c.th.map(t => THEMES[t].name.pt + ' ' + THEMES[t].name.en).join(' ')].join(' '), q);
  const searchFlows = q => rank(F, w => w.name.pt + ' ' + w.name.en,
    w => [w.one.pt, w.one.en, w.when.pt, w.when.en, Object.keys(w.tools).map(k => L(TOOLS[k].name)).join(' '), conceptsOfFlow(w).map(c => c.name.pt + ' ' + c.name.en).join(' '), w.th.map(t => THEMES[t].name.pt + ' ' + THEMES[t].name.en).join(' ')].join(' '), q);

  /* lista de resultados partilhada (pesquisa do início e pesquisa global) */
  function resultsHTML(q, nc, nf) {
    const cs = search(q).slice(0, nc), fs = searchFlows(q).slice(0, nf), ss = rank(PrSystem.entries(), e => e.name.pt + ' ' + e.name.en, e => e.words, q).slice(0, 3);
    if (!cs.length && !fs.length && !ss.length) return `<p class="res-none">${esc(tx('Nada encontrado. Experimenta outra palavra — por exemplo "adiar", "hábito" ou "Notion".', 'Nothing found. Try another word — for example "procrastinate", "habit" or "Notion".'))}</p>`;
    return (cs.length ? `<p class="res-h">${esc(tx('Conceitos', 'Concepts'))}</p>` + cs.map(c => `<a class="res-a" href="#conceitos/${c.id}"><b>${esc(L(c.name))}</b><span>${esc(L(c.one))}</span></a>`).join('') : '') +
      (fs.length ? `<p class="res-h">Workflows</p>` + fs.map(w => `<a class="res-a" href="#workflows/${w.id}"><b>${esc(L(w.name))}</b><span>${esc(L(w.one))}</span></a>`).join('') : '') +
      (ss.length ? `<p class="res-h">${esc(tx('Sistema', 'System'))}</p>` + ss.map(e => `<a class="res-a" href="#${e.route}"><b>${esc(L(e.name))}</b><span>${esc(L(e.one))}</span></a>`).join('') : '');
  }

  /* ── pesquisa global (botão da lupa, tecla "/" ou Ctrl+K) ── */
  let _find = null;
  function openFind() {
    if (!_find) {
      _find = document.createElement('dialog');
      _find.className = 'pr-find';
      document.body.appendChild(_find);
      _find.addEventListener('click', e => { if (e.target === _find) _find.close(); if (e.target.closest('a')) _find.close(); });
      _find.addEventListener('keydown', e => {
        const links = $$('a', _find), i = links.indexOf(document.activeElement);
        if (e.key === 'ArrowDown') { e.preventDefault(); (links[i + 1] || links[0])?.focus(); }
        else if (e.key === 'ArrowUp') { e.preventDefault(); if (i <= 0) $('input', _find).focus(); else links[i - 1].focus(); }
        else if (e.key === 'Enter' && e.target.matches('input')) { const a = links[0]; if (a) { e.preventDefault(); _find.close(); PrNav.go(a.getAttribute('href')); } }
      });
    }
    _find.setAttribute('aria-label', tx('Procurar', 'Search'));
    _find.innerHTML = `<div class="pf-box"><span class="pf-ic" aria-hidden="true">${ICON.search}</span>
        <label class="pr-vh" for="pf-q">${esc(tx('Procurar no site', 'Search the site'))}</label>
        <input id="pf-q" type="search" autocomplete="off" placeholder="${esc(tx('Procurar conceitos, workflows, ferramentas…', 'Search concepts, workflows, tools…'))}"/>
        <button type="button" class="pf-x" data-close>${esc(tx('Fechar', 'Close'))}</button></div>
      <div class="pf-res" id="pf-res" role="region" aria-live="polite" aria-label="${esc(tx('Resultados', 'Results'))}"></div>
      <p class="pf-foot"><kbd>↑</kbd><kbd>↓</kbd> ${esc(tx('mover', 'move'))} · <kbd>Enter</kbd> ${esc(tx('abrir', 'open'))} · <kbd>Esc</kbd> ${esc(tx('fechar', 'close'))}</p>`;
    const q = $('input', _find), res = $('#pf-res', _find);
    const suggest = () => `<p class="res-h">${esc(tx('Os que mais compensam', 'Best value'))}</p>` + RANKED.slice(0, 4).map(c => `<a class="res-a" href="#conceitos/${c.id}"><b>${esc(L(c.name))}</b><span>${esc(L(c.one))}</span></a>`).join('') +
      `<p class="res-h">Workflows</p>` + ['planear-semana', 'comecar-adiado', 'criar-habito'].map(PrFlows.byId).map(w => `<a class="res-a" href="#workflows/${w.id}"><b>${esc(L(w.name))}</b><span>${esc(L(w.one))}</span></a>`).join('');
    const draw = () => { res.innerHTML = q.value.trim() ? resultsHTML(q.value, 6, 4) : suggest(); };
    q.addEventListener('input', draw);
    $('[data-close]', _find).addEventListener('click', () => _find.close());
    draw();
    if (!_find.open) _find.showModal();
    q.focus();
  }

  /* ════════════════ INÍCIO ════════════════ */
  function home(el) {
    PrShell.setArea('inicio');
    const starts = RANKED.slice(0, 6);
    const myths = C.filter(c => c.ev === 'myth');
    const feat = ['esvaziar-cabeca', 'planear-semana', 'planear-dia', 'comecar-adiado', 'criar-habito', 'sessao-foco'].map(PrFlows.byId);
    const demo = PrFlows.byId('planear-dia').tools.paper.mock;
    el.innerHTML = `
      <section class="hm-hero"><div class="pr-wrap hm-grid">
        <div>
          <p class="pr-kicker">${esc(tx('Produtividade, explicada de forma simples', 'Productivity, explained simply'))}</p>
          <h1>${esc(tx('Ideias simples para fazer o que importa.', 'Simple ideas for getting what matters done.'))}</h1>
          <p class="lede">${esc(tx(`${C.length} conceitos explicados em 2 minutos, com a origem e o que diz a investigação. ${F.length} workflows passo a passo, com exemplos nas ferramentas que já usas. E um sistema completo que junta tudo.`,
            `${C.length} concepts explained in 2 minutes, with where they come from and what research says. ${F.length} step-by-step workflows, with examples in the tools you already use. And a complete system that ties it all together.`))}</p>
          <div class="hm-search" role="search">
            <label class="pr-vh" for="hm-q">${esc(tx('Procurar no site', 'Search the site'))}</label>
            <span class="hm-search-ic">${ICON.search}</span>
            <input id="hm-q" type="search" autocomplete="off" placeholder="${esc(tx('Procurar: pomodoro, adiar, hábitos…', 'Search: pomodoro, procrastination, habits…'))}"/>
            <div class="hm-results" id="hm-results" hidden></div>
          </div>
          <div class="hm-cta"><a class="btn btn-primary" href="#conceitos">${esc(tx('Ver os conceitos', 'Browse concepts'))}</a><a class="btn" href="#workflows">${esc(tx('Ver os workflows', 'Browse workflows'))}</a><a class="btn" href="#sistema">${esc(tx('Ver o sistema', 'See the system'))}</a></div>
        </div>
        <div class="hm-art" aria-hidden="true">${PrMock.render(demo)}<p class="hm-art-cap">${esc(tx('Um exemplo do workflow "Planear o dia", em papel', 'An example from the "Plan your day" workflow, on paper'))}</p></div>
      </div></section>

      <div class="pr-wrap">
        <section class="hm-sec">
          <div class="sec-head"><p class="pr-kicker">${esc(tx('Começa por aqui', 'Start here'))}</p><h2 class="pr-h2">${esc(tx('As seis que mais compensam', 'The six that pay off most'))}</h2>
            <p class="pr-sub">${esc(tx('As que têm mais estudos a favor e são mais fáceis de começar. Cada ficha lê-se em 2 minutos.', 'The ones with the most research behind them that are easiest to start. Each card takes 2 minutes to read.'))}</p></div>
          <ol class="st-list">${starts.map((c, i) => `<li><a class="${THEMES[c.th[0]].c}" href="#conceitos/${c.id}"><span class="st-n" aria-hidden="true">${i + 1}</span>
            <span class="st-b"><b>${esc(L(c.name))}</b><span class="st-one">${md(L(c.one))}</span><span class="st-src">${themeTag(c.th[0])}${meters(c)}</span></span></a></li>`).join('')}</ol>
          <p class="hm-more"><a href="#conceitos/ranking">${esc(tx(`Ver o ranking dos ${RANKED.length} conceitos`, `See the ranking of all ${RANKED.length} concepts`))} ${ICON.arrow}</a></p>
        </section>

        <section class="hm-sec">
          <div class="sec-head"><p class="pr-kicker">${esc(tx('Conceitos por tema', 'Concepts by theme'))}</p><h2 class="pr-h2">${esc(tx('O que queres resolver?', 'What do you want to fix?'))}</h2></div>
          <div class="th-grid">${THEME_IDS.map(id => `<a class="th-tile ${THEMES[id].c}" href="#conceitos/tema/${id}"><b>${esc(themeName(id))}</b><span>${esc(L(THEMES[id].d))}</span><em>${C.filter(c => c.th.includes(id)).length} ${esc(tx('conceitos', 'concepts'))}</em></a>`).join('')}
            <a class="th-tile th-books" href="#conceitos/livros"><b>${esc(tx('Por livro', 'By book'))}</b><span>${esc(tx('Hábitos Atómicos, GTD, Deep Work, Eat That Frog… e o que vem de cada um.', 'Atomic Habits, GTD, Deep Work, Eat That Frog… and what comes from each.'))}</span><em>${Object.keys(BOOKS).length} ${esc(tx('livros', 'books'))}</em></a></div>
        </section>

        <section class="hm-sec">
          <div class="sec-head"><p class="pr-kicker">${esc(tx('Workflows', 'Workflows'))}</p><h2 class="pr-h2">${esc(tx('Das ideias à prática', 'From ideas to practice'))}</h2>
            <p class="pr-sub">${esc(tx('Rotinas passo a passo, com exemplos de como ficam em várias ferramentas. Escolhe a que já usas.', 'Step-by-step routines, with examples of how they look in several tools. Pick the one you already use.'))}</p></div>
          <div class="fc-grid">${feat.map(w => flowCard(w, true)).join('')}</div>
          <p class="hm-more"><a href="#workflows">${esc(tx(`Ver os ${F.length} workflows`, `See all ${F.length} workflows`))} ${ICON.arrow}</a></p>
        </section>

        ${PrSystem.teaser()}

        <section class="hm-sec hm-ev">
          <div class="sec-head"><p class="pr-kicker">${esc(tx('Como ler as etiquetas', 'How to read the labels'))}</p><h2 class="pr-h2">${esc(tx('Nem tudo o que se diz sobre produtividade é verdade', 'Not everything said about productivity is true'))}</h2>
            <p class="pr-sub">${esc(tx('Cada conceito diz de onde vem e quão sólido é. Uma ideia de autor pode ser muito útil — só não foi testada.', 'Every concept says where it comes from and how solid it is. An author’s idea can be very useful — it just has not been tested.'))}</p></div>
          <dl class="ev-list">${Object.keys(EV).map(k => `<div><dt>${evTag(k)}</dt><dd>${esc(L(EV[k].d))}</dd></div>`).join('')}</dl>
          <p class="ev-note">${esc(tx('Em cada tema, os conceitos aparecem agrupados por estas etiquetas — primeiro os que têm estudos a favor. No ranking, cada um tem também uma nota de facilidade.', 'In each theme, concepts are grouped by these labels — those backed by studies first. In the ranking, each also gets an ease score.'))}</p>
          <p class="ev-myths"><b>${esc(tx('Mitos desfeitos:', 'Myths debunked:'))}</b> ${myths.map(c => `<a href="#conceitos/${c.id}">${esc(L(c.name))}</a>`).join(' · ')}</p>
        </section>
      </div>`;
    wireHomeSearch(el);
    Pr.stagger($$('.cc, .th-tile, .fc', el));
  }
  function wireHomeSearch(el) {
    const q = $('#hm-q', el), box = $('#hm-results', el);
    const draw = () => {
      if (!q.value.trim()) { box.hidden = true; return; }
      box.hidden = false;
      box.innerHTML = resultsHTML(q.value, 5, 3);
    };
    q.addEventListener('input', draw);
    q.addEventListener('keydown', e => { if (e.key === 'Enter') { const a = $('a', box); if (a) { e.preventDefault(); PrNav.go(a.getAttribute('href')); } } if (e.key === 'Escape') { q.value = ''; draw(); } });
  }

  /* ════════════════ CONCEITOS ════════════════ */
  let _q = '';
  function concepts(rest, el) {
    const parts = rest ? rest.split('/') : [];
    if (parts[0] && parts[0] !== 'tema' && parts[0] !== 'livros' && parts[0] !== 'ranking') return concept(parts[0], el);
    const mode = parts[0] === 'livros' ? 'books' : parts[0] === 'ranking' ? 'rank' : 'themes';
    const th = parts[0] === 'tema' && THEMES[parts[1]] ? parts[1] : null;
    PrShell.setArea('conceitos', th ? themeName(th) : mode === 'rank' ? 'Ranking' : tx('Conceitos', 'Concepts'));
    el.innerHTML = `<div class="pr-wrap pr-page">
      <header class="pr-head"><p class="pr-kicker">02 — ${esc(tx('Conceitos', 'Concepts'))}</p>
        <h1>${esc(th ? themeName(th) : mode === 'rank' ? tx('O que mais compensa', 'What pays off most') : tx('Conceitos', 'Concepts'))}</h1>
        <p class="lede">${esc(th ? L(THEMES[th].d) : mode === 'rank' ? tx('Ordenados pela força da evidência e pela facilidade de começar. Experimenta primeiro os do topo.', 'Ranked by strength of evidence and ease of getting started. Try the ones at the top first.') : tx('O que deves saber sobre cada ideia: porque funciona, o que diz a investigação e como a aplicar.', 'What you should know about each idea: why it works, what research says and how to apply it.'))}</p></header>
      <div class="cx-bar">
        <div class="cx-search"><span>${ICON.search}</span><label class="pr-vh" for="cx-q">${esc(tx('Procurar', 'Search'))}</label><input id="cx-q" type="search" autocomplete="off" value="${esc(_q)}" placeholder="${esc(tx('Procurar nos conceitos…', 'Search concepts…'))}"/></div>
        <div class="seg" role="group" aria-label="${esc(tx('Organizar por', 'Organize by'))}">
          <a class="seg-btn${mode === 'themes' ? ' active' : ''}" href="#conceitos" ${mode === 'themes' ? 'aria-current="page"' : ''}>${esc(tx('Todos', 'All'))}</a>
          <a class="seg-btn${mode === 'rank' ? ' active' : ''}" href="#conceitos/ranking" ${mode === 'rank' ? 'aria-current="page"' : ''}>${ICON.rank}<span>Ranking</span></a>
          <a class="seg-btn${mode === 'books' ? ' active' : ''}" href="#conceitos/livros" ${mode === 'books' ? 'aria-current="page"' : ''}>${ICON.book}<span>${esc(tx('Por livro', 'By book'))}</span></a>
        </div>
      </div>
      ${mode === 'themes' ? `<nav class="cx-chips" aria-label="${esc(tx('Temas', 'Themes'))}"><a class="chip${!th ? ' active' : ''}" href="#conceitos">${esc(tx('Todos os temas', 'All themes'))} <em>${C.length}</em></a>${THEME_IDS.map(id =>
        `<a class="chip ${THEMES[id].c}${th === id ? ' active' : ''}" href="#conceitos/tema/${id}">${esc(themeName(id))} <em>${C.filter(c => c.th.includes(id)).length}</em></a>`).join('')}</nav>` : ''}
      <div id="cx-out"></div></div>`;
    const out = $('#cx-out', el), q = $('#cx-q', el);
    const draw = () => {
      _q = q.value;
      if (_q.trim()) {
        const r = search(_q).filter(c => !th || c.th.includes(th));
        out.innerHTML = `<p class="cx-count" role="status">${esc(tx(`${r.length} resultado${r.length === 1 ? '' : 's'}`, `${r.length} result${r.length === 1 ? '' : 's'}`))}</p>` +
          (r.length ? `<div class="cc-grid">${r.map(conceptCard).join('')}</div>` : `<div class="empty-state"><p class="es-title">${esc(tx('Nada encontrado.', 'Nothing found.'))}</p><p class="es-hint">${esc(tx('Experimenta outra palavra, ou procura em todos os temas.', 'Try another word, or search all themes.'))}</p></div>`);
      } else if (mode === 'books') out.innerHTML = booksView();
      else if (mode === 'rank') { out.innerHTML = rankView(); wireRank(out); }
      else if (th) out.innerHTML = grouped(C.filter(c => c.th.includes(th)), 'h2');
      else out.innerHTML = `<div class="cx-all">${grouped(C, 'h2')}</div>`;
    };
    q.addEventListener('input', draw);
    draw();
    Pr.stagger($$('.cc', out));
  }
  let _rkSort = 'best', _rkTh = '';
  function rankView() {
    const sorts = { best: tx('Melhor combinação', 'Best overall'), e: tx('Mais evidência', 'Most evidence'), f: tx('Mais fácil', 'Easiest') };
    const lv = (n, pt, en) => `<li>${meter(n, tx('Evidência', 'Evidence'))}<span>${esc(tx(pt, en))}</span></li>`;
    return `<details class="rk-how"><summary>${esc(tx('Como são dadas as notas', 'How the scores work'))}</summary>
        <div class="rk-key">
          <div><h2 class="cp-h">${esc(tx('Evidência', 'Evidence'))}</h2><ul>${lv(5, 'meta-análises ou muitos estudos a favor', 'meta-analyses or many supporting studies')}${lv(4, 'vários estudos a favor', 'several supporting studies')}${lv(3, 'poucos estudos, ou resultados que não concordam', 'few studies, or conflicting results')}${lv(2, 'a técnica não foi testada, mas a base dela sim', 'the technique is untested, but its basis is')}${lv(1, 'ideia de autor, sem estudos', 'an author’s idea, with no studies')}</ul></div>
          <div><h2 class="cp-h">${esc(tx('Facilidade', 'Ease'))}</h2><p>${esc(tx('Quanto tempo leva a começar, quanto esforço pede por dia e se precisa de ferramentas. Com 5, começas hoje em minutos.', 'How long it takes to start, how much daily effort it needs and whether it needs tools. With a 5, you can start today in minutes.'))}</p></div>
        </div>
        <p class="rk-note">${esc(tx('A ordem soma as duas notas; em caso de empate, ganha a evidência. As notas são uma avaliação nossa a partir dos estudos citados em cada ficha, não uma medida exata. Em geral, uma meta-análise de 158 estudos (Aeon, Faber e Panaccio, 2021) concluiu que gerir o tempo ajuda moderadamente no desempenho e mais ainda no bem-estar.', 'The order adds the two scores; ties go to evidence. The scores are our judgement based on the studies cited on each card, not an exact measure. Overall, a meta-analysis of 158 studies (Aeon, Faber and Panaccio, 2021) found that time management helps performance moderately and well-being even more.'))}</p>
      </details>
      <div class="rk-bar">
        <div class="seg" role="group" aria-label="${esc(tx('Ordenar por', 'Sort by'))}">${Object.entries(sorts).map(([k, v]) => `<button type="button" class="seg-btn${_rkSort === k ? ' active' : ''}" data-sort="${k}" aria-pressed="${_rkSort === k}">${esc(v)}</button>`).join('')}</div>
        <div class="rk-th" role="group" aria-label="${esc(tx('Tema', 'Theme'))}"><button type="button" class="chip${!_rkTh ? ' active' : ''}" data-th="" aria-pressed="${!_rkTh}">${esc(tx('Todos os temas', 'All themes'))}</button>${THEME_IDS.map(id => `<button type="button" class="chip ${THEMES[id].c}${_rkTh === id ? ' active' : ''}" data-th="${id}" aria-pressed="${_rkTh === id}">${esc(themeName(id))}</button>`).join('')}</div>
      </div>
      <ol class="rk-list" id="rk-list"></ol>
      <p class="rk-myths"><b>${esc(tx('Fora do ranking — mitos:', 'Not ranked — myths:'))}</b> ${C.filter(c => c.ev === 'myth').map(c => `<a href="#conceitos/${c.id}">${esc(L(c.name))}</a>`).join(' · ')}</p>`;
  }
  function wireRank(out) {
    const list = $('#rk-list', out);
    const draw = () => {
      const cmp = _rkSort === 'e' ? (a, b) => b.e - a.e || b.f - a.f : _rkSort === 'f' ? (a, b) => b.f - a.f || b.e - a.e : () => 0;
      const r = RANKED.slice().sort((a, b) => cmp(a, b) || RANKED.indexOf(a) - RANKED.indexOf(b)).filter(c => !_rkTh || c.th.includes(_rkTh));
      list.innerHTML = r.map((c, i) => `<li><a class="${THEMES[c.th[0]].c}" href="#conceitos/${c.id}">
          <span class="rk-n" aria-hidden="true">${i + 1}</span>
          <span class="rk-b"><b>${esc(L(c.name))}</b><span class="rk-one">${esc(L(c.fd))}</span><span class="rk-tags">${themeTag(c.th[0])}${evTag(c.ev)}</span></span>
          ${meters(c)}</a></li>`).join('');
      $$('[data-sort]', out).forEach(b => { const on = b.dataset.sort === _rkSort; b.classList.toggle('active', on); b.setAttribute('aria-pressed', on); });
      $$('[data-th]', out).forEach(b => { const on = b.dataset.th === _rkTh; b.classList.toggle('active', on); b.setAttribute('aria-pressed', on); });
    };
    $$('[data-sort]', out).forEach(b => b.addEventListener('click', () => { _rkSort = b.dataset.sort; draw(); }));
    $$('[data-th]', out).forEach(b => b.addEventListener('click', () => { _rkTh = b.dataset.th; draw(); }));
    draw();
  }

  function booksView() {
    const list = Object.entries(BOOKS).map(([id, b]) => ({ id, b, cs: C.filter(c => (c.books || []).includes(id)) })).filter(x => x.cs.length).sort((a, b) => b.cs.length - a.cs.length || a.b.y - b.b.y);
    return `<p class="pr-sub cx-note">${esc(tx('Os títulos são os originais. Muitos destes livros têm edição em português.', 'Titles are the originals. Many of these books are available in translation.'))}</p>
      <div class="bk-grid">${list.map(({ b, cs }) => `<article class="bk">
        <div class="bk-spine" aria-hidden="true"></div>
        <div class="bk-in"><h2 class="bk-t">${esc(b.t)}</h2><p class="bk-who">${esc(b.who)} · ${b.y}</p><p class="bk-d">${esc(L(b.d))}</p>
        <p class="bk-k">${esc(tx('Conceitos deste livro', 'Concepts from this book'))}</p>
        <ul class="bk-cs">${cs.map(c => `<li><a href="#conceitos/${c.id}">${esc(L(c.name))}</a></li>`).join('')}</ul></div></article>`).join('')}</div>`;
  }

  /* a matriz de Eisenhower desenhada: dois eixos, quatro quadrantes */
  function matrixFig() {
    const q = (cls, n, t, d) => `<div class="mx-q ${cls}"><span class="mx-n">${n}</span><b>${esc(t)}</b><span>${esc(d)}</span></div>`;
    return `<figure class="mx" aria-label="${esc(tx('Matriz de Eisenhower: urgência no eixo horizontal, importância no vertical', 'Eisenhower matrix: urgency on the horizontal axis, importance on the vertical'))}">
      <span class="mx-ax mx-ax-u">${esc(tx('Urgente', 'Urgent'))}</span><span class="mx-ax mx-ax-nu">${esc(tx('Não urgente', 'Not urgent'))}</span>
      <span class="mx-ax mx-ax-i">${esc(tx('Importante', 'Important'))}</span><span class="mx-ax mx-ax-ni">${esc(tx('Não importante', 'Not important'))}</span>
      ${q('mx-do', 1, tx('Faz já', 'Do now'), tx('crises, prazos de hoje', 'crises, today’s deadlines'))}
      ${q('mx-plan', 2, tx('Marca hora', 'Schedule it'), tx('saúde, aprender, planear', 'health, learning, planning'))}
      ${q('mx-del', 3, tx('Delega ou agrupa', 'Delegate or batch'), tx('muitos e-mails e pedidos', 'many emails and requests'))}
      ${q('mx-cut', 4, tx('Corta', 'Drop it'), tx('o resto', 'everything else'))}</figure>`;
  }

  function concept(id, el) {
    const c = byId[id];
    if (!c) return notFound(el, 'conceitos/' + id);
    const th = c.th[0];
    PrShell.setArea('conceitos', L(c.name));
    const order = THEME_IDS.flatMap(themeList);
    const i = order.indexOf(c), prev = order[i - 1], next = order[i + 1];
    const flows = flowsOf[c.id] || [];
    const books = (c.books || []).map(b => BOOKS[b]).filter(Boolean);
    const myth = c.ev === 'myth';
    const apply = TOOL_ORDER.filter(k => c.apply && c.apply[k]);
    const secs = [
      ['o-que-e', tx('O que é', 'What it is'), `<p class="cp-one">${md(L(c.one))}</p>
        ${c.id === 'eisenhower' ? matrixFig() : ''}
        <div class="cp-box cp-ex"><p class="cp-h">${esc(tx('Exemplo', 'Example'))}</p><p>${md(L(c.ex))}</p></div>`],
      c.why ? ['porque', myth ? tx('Porque parece verdade', 'Why it sounds true') : tx('Porque funciona', 'Why it works'), `<p>${md(L(c.why))}</p>`] : null,
      ['origem', tx('De onde vem', 'Where it comes from'), `<p>${md(L(c.src))}</p>
        ${books.map(b => `<p class="cp-book">${ICON.book}<span><b>${esc(b.t)}</b> · ${esc(b.who)}, ${b.y}</span></p>`).join('')}`],
      ['investigacao', tx('O que diz a investigação', 'What the research says'), `<p class="cp-ev">${evTag(c.ev)} <span>${esc(L(EV[c.ev].d))}</span></p><p>${md(L(c.know))}</p>
        ${myth ? `<p class="cp-score-x">${esc(tx('Fica fora do ranking: a investigação não confirma a ideia.', 'Not ranked: research does not confirm the idea.'))}</p>` : `<div class="cp-score">${meters(c)}<p>${esc(L(c.fd))}</p>
          <a href="#conceitos/ranking">${esc(tx(`N.º ${rankOf(c)} de ${RANKED.length} no ranking`, `No. ${rankOf(c)} of ${RANKED.length} in the ranking`))} ${ICON.arrow}</a></div>`}`],
      ['aplicar', myth ? tx('O que fazer em vez disso', 'What to do instead') : tx('Como aplicar', 'How to apply it'), `<ol class="cp-how">${c.how.map(s => `<li>${md(L(s))}</li>`).join('')}</ol>
        ${apply.length ? `<p class="cp-h cp-tools-h">${esc(tx('Nas tuas ferramentas', 'In your tools'))}</p>
        <div class="cp-tools">${apply.map(k => `<div class="cpt cpt-${k}"><b>${esc(L(TOOLS[k].name))}</b><p>${md(L(c.apply[k]))}</p></div>`).join('')}</div>` : ''}`],
      ['quando-nao', myth ? tx('Cuidado', 'Watch out') : tx('Quando não funciona', 'When it does not work'), `<div class="cp-box cp-warn"><p>${md(L(c.warn))}</p></div>`],
    ].filter(Boolean);
    const idx = secs.map(([id, h]) => ['cp-' + id, h]);
    el.innerHTML = `<div class="pr-wrap pr-page">
      ${crumbs([{ label: tx('Conceitos', 'Concepts'), href: '#conceitos' }, { label: themeName(th), href: '#conceitos/tema/' + th }, { label: L(c.name) }])}
      <article class="cp ${THEMES[th].c}">
        <header class="cp-head"><p class="cp-tags">${c.th.map(themeTag).join('')}${evTag(c.ev)}</p><h1>${esc(L(c.name))}</h1></header>
        ${tocMobile('conceitos/' + c.id, idx)}
        <div class="cp-grid">
          <div class="cp-main">
            ${secs.map(([id, h, body], i) => `<section class="cp-part" id="cp-${id}" aria-labelledby="cp-${id}-h"><h2 class="cp-h2" id="cp-${id}-h"><span class="cp-n" aria-hidden="true">${i + 1}</span>${esc(h)}</h2>${body}</section>`).join('')}
          </div>
          <aside class="cp-side"><div class="cp-stick">
            ${toc('conceitos/' + c.id, idx)}
            ${flows.length ? `<section class="cp-sec"><h2 class="cp-h">${esc(tx('Usa-se nestes workflows', 'Used in these workflows'))}</h2><ul class="cp-links">${flows.map(w => `<li><a href="#workflows/${w.id}">${esc(L(w.name))} ${ICON.arrow}</a></li>`).join('')}</ul></section>` : ''}
            ${c.rel && c.rel.length ? `<section class="cp-sec"><h2 class="cp-h">${esc(tx('Relacionados', 'Related'))}</h2><p class="cp-rel">${c.rel.filter(r => byId[r]).map(r => `<a class="chip" href="#conceitos/${r}">${esc(L(byId[r].name))}</a>`).join('')}</p></section>` : ''}
          </div></aside>
        </div>
      </article>
      <nav class="pr-pager" aria-label="${esc(tx('Outros conceitos', 'Other concepts'))}">
        ${prev ? `<a href="#conceitos/${prev.id}"><small>← ${esc(tx('Anterior', 'Previous'))}</small><b>${esc(L(prev.name))}</b></a>` : '<span></span>'}
        ${next ? `<a class="next" href="#conceitos/${next.id}"><small>${esc(tx('Seguinte', 'Next'))} →</small><b>${esc(L(next.name))}</b></a>` : ''}
      </nav></div>`;
  }

  /* ════════════════ WORKFLOWS ════════════════ */
  function workflows(rest, el, opt) {
    const [id, tool] = rest ? rest.split('/') : [];
    if (id) return workflow(id, tool, el, opt);
    PrShell.setArea('workflows', 'Workflows');
    el.innerHTML = `<div class="pr-wrap pr-page">
      <header class="pr-head"><p class="pr-kicker">03 — Workflows</p><h1>Workflows</h1>
        <p class="lede">${esc(tx('Como é que se faz, passo a passo: o que muda, como montar na ferramenta que já usas e um exemplo do resultado.', 'How it is done, step by step: what changes, how to set it up in the tool you already use, and an example of the result.'))}</p></header>
      <div class="wf-filter"><p class="wf-filter-k" id="wf-filter-k">${esc(tx('Que ferramenta usas?', 'Which tool do you use?'))}</p>
        <div class="wf-filter-b" role="group" aria-labelledby="wf-filter-k">
          <button type="button" class="chip${!_tool ? ' active' : ''}" data-tool="" aria-pressed="${!_tool}">${esc(tx('Todas', 'All'))} <em>${F.length}</em></button>
          ${toolGroups(TOOL_ORDER, k => `<button type="button" class="chip${_tool === k ? ' active' : ''}" data-tool="${k}" aria-pressed="${_tool === k}">${esc(L(TOOLS[k].name))} <em>${F.filter(w => w.tools[k]).length}</em></button>`)}
        </div></div>
      <p class="wf-sysline">${esc(tx('Queres ver as ferramentas a trabalhar juntas?', 'Want to see the tools working together?'))} <a href="#sistema">${esc(tx('Abre o Sistema', 'Open the System'))} ${ICON.arrow}</a></p>
      <p class="cx-count" id="wf-count" role="status"></p>
      <div class="fc-grid" id="wf-out"></div>
      <p class="pr-sub wf-disc">${esc(tx('As imagens são ilustrações recriadas, não capturas das apps. Os nomes das apps são marcas dos respetivos donos. As apps mudam de aspeto com o tempo — o método é o que conta.', 'Images are recreated illustrations, not app screenshots. App names are trademarks of their owners. The apps change over time — the method is what matters.'))}</p></div>`;
    const list = F.slice().sort((a, b) => themeOrder(a) - themeOrder(b));
    const out = $('#wf-out', el), count = $('#wf-count', el);
    const draw = () => {
      const r = list.filter(w => !_tool || w.tools[_tool]);
      out.innerHTML = r.map(w => flowCard(w, true, _tool)).join('');
      count.textContent = _tool ? tx(`${r.length} workflows com exemplo em ${L(TOOLS[_tool].name)}`, `${r.length} workflows with a ${L(TOOLS[_tool].name)} example`) : '';
      count.hidden = !_tool;
      $$('.wf-filter .chip', el).forEach(b => { const on = b.dataset.tool === _tool; b.classList.toggle('active', on); b.setAttribute('aria-pressed', on); });
    };
    $$('.wf-filter .chip', el).forEach(b => b.addEventListener('click', () => { _tool = b.dataset.tool; draw(); Pr.stagger($$('.fc', out)); }));
    draw();
    Pr.stagger($$('.fc', el));
  }
  let _tool = '';

  const tabName = k => k === 'combo' ? tx('Combinar', 'Combine') : L(TOOLS[k].name);
  function toolPanel(w, tool) {
    if (tool === 'combo') return `<div class="wf-combo"><p class="wf-combo-i">${esc(tx('Muita gente usa mais do que uma ferramenta. Estas combinações dividem o trabalho sem duplicar nada:', 'Many people use more than one tool. These combinations split the work without duplicating anything:'))}</p>
      ${w.combo.map(x => `<div class="wf-combo-c"><p class="wf-combo-t">${x.tools.map(k => `<span class="tool-chip tool-${k}">${esc(L(TOOLS[k].name))}</span>`).join('<span aria-hidden="true">+</span>')}</p><p>${md(L(x.d))}</p></div>`).join('')}</div>`;
    const t = w.tools[tool];
    return `<div class="wf-impl">
      <div class="wf-setup"><h3 class="cp-h">${esc(tx('Como montar em ', 'How to set it up in '))}${esc(L(TOOLS[tool].name))}</h3><ul>${t.setup.map(s => `<li>${md(L(s))}</li>`).join('')}</ul></div>
      <figure class="wf-mock"><figcaption class="cp-h">${esc(tx('Exemplo do resultado final', 'Example of the end result'))}</figcaption>${PrMock.render(t.mock)}
        <p class="wf-disc">${esc(tx('Ilustração recriada; os números correspondem aos passos. As apps mudam de aspeto — o método é o que conta.', 'Recreated illustration; numbers match the steps. Apps change over time — the method is what matters.'))}</p></figure></div>`;
  }
  function workflow(id, tool, el, opt) {
    const w = PrFlows.byId(id);
    if (!w) return notFound(el, 'workflows/' + id);
    const tools = TOOL_ORDER.filter(k => w.tools[k]);
    const tabs = w.combo ? tools.concat('combo') : tools;
    if (!tabs.includes(tool)) tool = Object.keys(w.tools)[0];
    PrShell.setArea('workflows', L(w.name));
    /* troca de ferramenta no mesmo workflow: só o painel muda */
    if (opt && opt.how === 'keep' && el.dataset.flow === id) {
      $$('.wf-tab', el).forEach(b => { const on = b.dataset.tool === tool; b.classList.toggle('active', on); b.setAttribute('aria-selected', on ? 'true' : 'false'); b.tabIndex = on ? 0 : -1; });
      $('#wf-panel', el).innerHTML = toolPanel(w, tool);
      $('#wf-panel', el).setAttribute('aria-labelledby', 'wf-tab-' + tool);
      syncSee(el); showTab(el);
      return;
    }
    el.dataset.flow = id;
    const used = conceptsOfFlow(w);
    const others = F.filter(x => x !== w && x.th.some(t => w.th.includes(t))).slice(0, 3);
    const sec = (n, sid, h, body, cls = '') => `<section class="wf-part ${cls}" id="wf-${sid}" aria-labelledby="wf-${sid}-h"><h2 class="cp-h2" id="wf-${sid}-h"><span class="cp-n" aria-hidden="true">${n}</span>${esc(h)}</h2>${body}</section>`;
    let n = 0;
    const idx = [w.prob && ['wf-problema', tx('O problema e o resultado', 'The problem and the result')], ['wf-conceitos', tx('Conceitos envolvidos', 'Concepts involved')], ['wf-passos', tx('Passo a passo', 'Step by step')],
      ['wf-ferramentas', tx('Nas ferramentas', 'In your tools')], w.keep && ['wf-manter', tx('Manutenção e evolução', 'Upkeep and next steps')]].filter(Boolean);
    el.innerHTML = `<div class="pr-wrap pr-page">
      ${crumbs([{ label: 'Workflows', href: '#workflows' }, { label: L(w.name) }])}
      <header class="wf-head"><p class="cp-tags">${w.th.map(themeTag).join('')}</p><h1>${esc(L(w.name))}</h1><p class="cp-one">${esc(L(w.one))}</p>
        <dl class="wf-meta"><div><dt>${esc(tx('Quando', 'When'))}</dt><dd>${esc(L(w.when))}</dd></div><div><dt>${esc(tx('Tempo', 'Time'))}</dt><dd>${esc(L(w.time))}</dd></div></dl></header>
      ${tocMobile('workflows/' + id, idx)}
      <div class="cp-grid cp-grid-w"><div class="cp-main">
      ${w.prob ? sec(++n, 'problema', tx('O problema e o resultado', 'The problem and the result'), `<div class="wf-pr">
        <div class="wf-pr-b wf-pr-p"><p class="cp-h">${esc(tx('Antes', 'Before'))}</p><p>${md(L(w.prob))}</p></div>
        <span class="wf-pr-arrow" aria-hidden="true">${ICON.arrow}</span>
        <div class="wf-pr-b wf-pr-r"><p class="cp-h">${esc(tx('Depois', 'After'))}</p><p>${md(L(w.res))}</p></div></div>`) : ''}
      ${sec(++n, 'conceitos', tx('Conceitos envolvidos', 'Concepts involved'), `<ul class="wf-cl">${used.map(c => `<li><a class="${THEMES[c.th[0]].c}" href="#conceitos/${c.id}"><b>${esc(L(c.name))}</b>${evTag(c.ev)}<span>${md(L(c.one))}</span></a></li>`).join('')}</ul>`)}
      ${sec(++n, 'passos', tx('Passo a passo', 'Step by step'), `<ol class="wf-steps">${w.steps.map((s, i) => `<li class="wf-step" data-n="${i + 1}"><span class="wf-num" aria-hidden="true">${i + 1}</span><div><h3>${esc(L(s.t))}</h3><p>${md(L(s.d))}</p>
          <p class="wf-cs">${(s.c || []).filter(x => byId[x]).map(x => `<a href="#conceitos/${x}">${esc(L(byId[x].name))}</a>`).join('')}
          <button type="button" class="wf-see" data-n="${i + 1}"><span class="mk-n" aria-hidden="true">${i + 1}</span>${esc(tx('Ver no exemplo', 'Show in the example'))}</button></p></div></li>`).join('')}</ol>`)}
      ${sec(++n, 'ferramentas', tx('Nas ferramentas', 'In your tools'), `<div class="wf-tools">
          <div class="wf-tabbar"><p class="wf-tools-k">${esc(tx('Como montar e como fica em:', 'How to set it up and how it looks in:'))}</p>
          <div class="wf-tabs" role="tablist" aria-label="${esc(tx('Ferramenta', 'Tool'))}">${((item) => toolGroups(tools, item) + (w.combo ? item('combo') : ''))(k => `<button type="button" role="tab" id="wf-tab-${k}" class="wf-tab${k === tool ? ' active' : ''}" data-tool="${k}" aria-selected="${k === tool}" aria-controls="wf-panel" tabindex="${k === tool ? 0 : -1}">${esc(tabName(k))}</button>`)}</div></div>
          <div class="wf-panel" id="wf-panel" role="tabpanel" aria-labelledby="wf-tab-${tool}">${toolPanel(w, tool)}</div>
        </div>`, 'wf-part-tools')}
      ${w.keep ? sec(++n, 'manter', tx('Manutenção e evolução', 'Upkeep and next steps'), `<div class="wf-ke">
        <div><h3 class="cp-h">${esc(tx('Para manter', 'To keep it going'))}</h3><ul>${w.keep.map(s => `<li>${md(L(s))}</li>`).join('')}</ul></div>
        <div><h3 class="cp-h">${esc(tx('Para evoluir', 'To take it further'))}</h3><ul>${w.grow.map(s => `<li>${md(L(s))}</li>`).join('')}</ul></div></div>`) : ''}
      </div><aside class="cp-side"><div class="cp-stick">${toc('workflows/' + id, idx)}</div></aside></div>
      ${others.length ? `<section class="hm-sec"><div class="sec-head"><h2 class="pr-h2">${esc(tx('Outros workflows', 'Other workflows'))}</h2></div><div class="fc-grid">${others.map(x => flowCard(x, false)).join('')}</div></section>` : ''}
    </div>`;
    const tabEls = $$('.wf-tab', el);
    const pick = b => PrNav.go('workflows/' + id + '/' + b.dataset.tool, { replace: true, keep: true });
    tabEls.forEach((b, i) => {
      b.addEventListener('click', () => pick(b));
      b.addEventListener('keydown', e => {
        const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (!d) return;
        e.preventDefault(); const n = tabEls[(i + d + tabEls.length) % tabEls.length]; n.focus(); pick(n);
      });
    });
    /* passo ↔ marcadores no print */
    const marks = n => shown(el).filter(m => m.textContent === n);
    $$('.wf-step', el).forEach(s => {
      const hi = on => $$('#wf-panel .mk-n', el).forEach(m => m.classList.toggle('hi', on && m.textContent === s.dataset.n));
      s.addEventListener('mouseenter', () => hi(true)); s.addEventListener('mouseleave', () => hi(false));
      s.addEventListener('focusin', () => hi(true)); s.addEventListener('focusout', () => hi(false));
    });
    /* "Ver no exemplo": leva ao marcador (no telemóvel o print está acima) e fá-lo pulsar */
    $$('.wf-see', el).forEach(b => b.addEventListener('click', () => {
      const ms = marks(b.dataset.n); if (!ms.length) return;
      const r = ms[0].getBoundingClientRect(), top = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--hdr-h')) || 60;
      if (r.top < top + 60 || r.bottom > innerHeight - 20) ms[0].scrollIntoView({ block: 'center', behavior: Pr.motionOk() ? 'smooth' : 'auto' });
      ms.forEach(m => { m.classList.remove('pulse'); void m.offsetWidth; m.classList.add('hi', 'pulse'); });
      clearTimeout(b._t); b._t = setTimeout(() => ms.forEach(m => m.classList.remove('hi', 'pulse')), 2200);
    }));
    syncSee(el); showTab(el);
  }
  /* no telemóvel os separadores deslizam: o escolhido fica sempre à vista */
  function showTab(el) {
    const bar = $('.wf-tabs', el), on = $('.wf-tab.active', el); if (!bar || !on) return;
    bar.scrollLeft += on.getBoundingClientRect().left - bar.getBoundingClientRect().left - (bar.clientWidth - on.offsetWidth) / 2;
  }
  /* o botão só aparece quando o print da ferramenta escolhida tem esse número */
  const shown = el => $$('#wf-panel .mk-n', el).filter(m => m.offsetParent); /* os das barras escondidas não contam */
  function syncSee(el) {
    const have = new Set(shown(el).map(m => m.textContent));
    $$('.wf-see', el).forEach(b => { b.hidden = !have.has(b.dataset.n); });
  }

  /* ════════════════ router ════════════════ */
  const LEGACY = {
    'aprender/gtd': 'conceitos/gtd', 'aprender/para': 'conceitos/para', 'aprender/habitos': 'conceitos/tema/hab', 'aprender/adiar': 'conceitos/tema/proc',
    'aprender/foco': 'conceitos/tema/foc', 'aprender/decidir': 'conceitos/tema/dec', 'aprender/importante': 'conceitos/tema/pri', 'aprender/motivacao': 'conceitos/tema/proc',
    'aprender/rituais': 'workflows/planear-semana', 'aprender/hoje': 'workflows/planear-dia', 'aprender/notas': 'workflows/notas', 'aprender/ciclo': 'workflows/esvaziar-cabeca',
    'aplicar/semana': 'workflows/planear-semana', 'aplicar/revisao': 'workflows/planear-semana', 'aplicar/hoje': 'workflows/planear-dia', 'aplicar/projeto': 'workflows/projeto',
    'aplicar/triagem': 'workflows/esvaziar-cabeca', 'aplicar/para': 'workflows/notas', 'aplicar/revisao-pessoal': 'workflows/planear-semana',
    'experimentar/habito': 'workflows/criar-habito', 'experimentar/adiar': 'workflows/comecar-adiado', 'experimentar/foco': 'workflows/sessao-foco', 'experimentar/decidir': 'workflows/decidir',
    'experimentar/captura': 'workflows/esvaziar-cabeca', 'experimentar/prioridades': 'conceitos/tema/pri',
  };
  const LEGACY_AREA = { aprender: 'conceitos', explorar: 'conceitos', experimentar: 'workflows', aplicar: 'workflows', mundo: '' };
  function legacy(r) {
    const p = r.split('/');
    if (!(p[0] in LEGACY_AREA)) return null;
    return LEGACY[p[0] + '/' + p[1]] != null ? LEGACY[p[0] + '/' + p[1]] : LEGACY_AREA[p[0]];
  }

  let _last = null;
  const sameScreen = (a, b) => a.split('/').slice(0, 2).join('/') === b.split('/').slice(0, 2).join('/');
  function show(route, opt) {
    const el = document.getElementById('pr-view'); if (!el) return;
    const r = route || '';
    const RENAMED = { 'conceitos/quatro-mil-semanas': 'conceitos/nao-da-para-tudo' };
    if (RENAMED[r]) { PrNav.go(RENAMED[r], { replace: true }); return; }
    const old = legacy(r);
    if (old !== null) { PrNav.go(old, { replace: true }); return; }
    const top = r.split('/')[0], rest = r.split('/').slice(1).join('/');
    if (!(opt && opt.how === 'keep')) delete el.dataset.flow;
    try {
      if (!r) home(el);
      else if (top === 'conceitos') concepts(rest, el);
      else if (top === 'workflows') workflows(rest, el, opt);
      else if (top === 'sistema') { if (!PrSystem.page(rest, el, opt)) notFound(el, r); }
      else if (top === 'cheatsheets') { if (!PrSystem.sheet(rest, el, opt)) notFound(el, r); }
      else notFound(el, r);
    } catch (err) {
      console.error('[productivity]', err);
      el.innerHTML = `<div class="pr-wrap pr-page"><div class="empty-state"><p class="es-title">${esc(tx('Algo correu mal ao desenhar esta página.', 'Something went wrong drawing this page.'))}</p>
        <p class="es-hint">${esc(String(err && err.message || err))}</p><a class="btn" href="#">${esc(tx('Voltar ao início', 'Back to the start'))}</a></div></div>`;
    }
    if (!(opt && opt.how === 'keep')) Pr.wireToc(el);
    _last = r;
    if (opt && opt.how === 'push') {
      const main = document.getElementById('main');
      if (main && document.activeElement && !el.contains(document.activeElement)) main.focus({ preventScroll: true });
    }
  }
  function notFound(el, r) {
    PrShell.setArea(null);
    el.innerHTML = `<div class="pr-wrap pr-page"><div class="empty-state"><p class="es-title">${esc(tx('Esta página não existe.', 'This page does not exist.'))}</p>
      <p class="es-hint pr-mono">#${esc(r)}</p><a class="btn" href="#">${esc(tx('Voltar ao início', 'Back to the start'))}</a></div></div>`;
  }

  return { show, sameScreen, search, searchFlows, openFind };
})();
