/* ══════════════════════════════════════════════════════════════════
   Diogo Productivity — área "Sistema" (global `PrSystem`)
   ──────────────────────────────────────────────────────────────────
   Caderno + Todoist + uma app de notas a trabalhar em conjunto, com uma
   semana de exemplo e uma cheatsheet para imprimir.

   O que é comum (caderno, Todoist, ritmo, revisão) está escrito uma vez;
   o que depende da app de notas vive em APPS[<app>] (pr-system-data.js):
     info/rec      onde fica a informação e onde ficam as fichas
     note/fiche    como se captura e como se trata uma nota
     mocks         inbox · project · list (prints recriados, ver PrMock)
     proj/fresh/old  passos 3, 4 e 5 da revisão nessa app
     setup, limits, sheet   montagem, limites e linhas da cheatsheet

   A app escolhida vive no endereço (#sistema/<app>, #cheatsheets/<app>). A última
   também fica em localStorage['pr-notes'], para as duas áreas abrirem logo nela.
   ══════════════════════════════════════════════════════════════════ */
const PrSystem = (function () {
  'use strict';
  const { esc, L, tx, md, $, $$, ICON, TOOLS, NOTES, toc, tocMobile } = Pr;
  const { APPS, DEST, SYMB, REVIEW, Q7, QC, M_TASKS, day } = PrSystemData;
  const B = (pt, en) => ({ pt, en });

  const TOTAL = REVIEW.reduce((a, r) => a + r.m, 0);
  const saved = () => { try { const k = localStorage.getItem('pr-notes'); return APPS[k] ? k : NOTES[0]; } catch (_) { return NOTES[0]; } };
  const keep = k => { try { localStorage.setItem('pr-notes', k); } catch (_) {} };
  const agenda = () => REVIEW.map((r, i) => `${i + 1}. ${L(r.t)} (${r.m} min)`).join('\n') + '\n' + tx('Semana má: só 1 e 2.', 'Bad week: only 1 and 2.');
  const appName = k => L(TOOLS[k].name);
  const inApp = k => tx('No ', 'In ') + appName(k);

  /* ── peças ── */
  const code = text => `<code>${text.split(' ').map(w => `<span class="sy-nb">${esc(w)}</span>`).join(' ')}</code>`;
  const copy = text => `<span class="sy-q">${code(text)}<button type="button" class="sy-copy" data-copy="${esc(text)}">${ICON.copy}<span>${esc(tx('Copiar', 'Copy'))}</span></button></span>`;
  /* na folha só o ícone, para não a encher; ao imprimir desaparece */
  const copyMini = text => `<span class="cs-q">${code(text)}<button type="button" class="sy-copy" data-copy="${esc(text)}" title="${esc(tx('Copiar', 'Copy'))}">${ICON.copy}<span class="pr-vh">${esc(tx('Copiar', 'Copy') + ': ' + text)}</span></button></span>`;
  const only = (k, html) => `<div class="sy-app"><span class="sy-app-k">${esc(inApp(k))}</span><div>${html}</div></div>`;
  const shot = (mock, cap) => `<figure class="sy-shot">${PrMock.render(mock)}${cap ? `<figcaption>${esc(L(cap))}</figcaption>` : ''}</figure>`;

  function picker(k, base) {
    return `<nav class="sy-pick" aria-label="${esc(tx('A tua app de notas', 'Your notes app'))}"><span class="sy-pick-k">${esc(tx('App de notas', 'Notes app'))}</span>
      <span class="sy-pick-b">${NOTES.map(a => `<a class="wf-tab${a === k ? ' active' : ''}" data-app="${a}" href="#${base}/${a}" ${a === k ? 'aria-current="true"' : ''}>${esc(appName(a))}</a>`).join('')}</span></nav>`;
  }

  const copyList = () => `<button type="button" class="btn" data-copy="${esc(agenda())}">${ICON.copy}<span>${esc(tx('Copiar a lista da revisão', 'Copy the review list'))}</span></button>`;

  /* 1 — a ideia */
  function partIdea(k) {
    const a = APPS[k];
    const row = (cls, q, ex, place, where) => `<li class="sy-k sy-k-${cls}"><span class="sy-k-q"><b>${esc(tx(q[0], q[1]))}</b><small>${esc(tx(ex[0], ex[1]))}</small></span><span class="sy-k-a" aria-hidden="true">${ICON.arrow}</span><span class="sy-k-p"><b>${esc(place)}</b><small>${esc(where)}</small></span></li>`;
    return `<p>${esc(tx('Cada coisa que aparece durante o dia é de um de quatro tipos. Cada tipo tem um só sítio.', 'Everything that turns up during the day is one of four kinds. Each kind has one place.'))}</p>
      <ul class="sy-kinds">
        ${row('act', ['É para fazer', 'It needs doing'], ['"Pedir 3 orçamentos"', '"Ask for 3 quotes"'], 'Todoist', tx('projeto Trabalho ou Pessoal', 'Work or Personal project'))}
        ${row('info', ['É para saber', 'It is worth knowing'], ['"A Marta prefere reuniões de manhã"', '"Marta prefers morning meetings"'], appName(k), L(a.info))}
        ${row('today', ['É para hoje', 'It is for today'], ['as 3 coisas que escolheste', 'the 3 things you chose'], tx('Caderno', 'Notebook'), tx('uma página por dia', 'one page per day'))}
        ${row('str', ['Vai durar', 'It will last'], ['projetos e pessoas', 'projects and people'], appName(k), L(a.rec))}
      </ul>
      <div class="sy-rules">
        <div><h3>${esc(tx('Primeiro escreve, depois arruma', 'Write first, sort later'))}</h3><p>${esc(tx('Durante o dia, só escolhes entre "fazer" e "saber". O resto decide-se na sexta.', 'During the day, you only choose between "do" and "know". Everything else is decided on Friday.'))}</p></div>
        <div><h3>${esc(tx('Uma coisa, um sítio', 'One thing, one place'))}</h3><p>${esc(tx('Não copies. Nos outros sítios, escreve só o nome do projeto, sempre igual e entre parênteses.', 'Do not copy. Anywhere else, just write the project name, always the same and in brackets.'))}</p></div>
        <div><h3>${esc(tx('Fichas só à terceira', 'Pages on the third time'))}</h3><p>${esc(tx('Só crias uma ficha quando um assunto aparece pela terceira vez. Até lá, é uma nota.', 'You only create a page when a topic comes up for the third time. Until then, it is a note.'))}</p></div>
      </div>
      <p class="sy-aside">${esc(tx('O caderno e o Todoist são a parte fixa, por escolha minha. Outra app de tarefas também serve, se tiver datas e filtros.', 'The notebook and Todoist are the fixed part, by my choice. Another task app works too, if it has dates and filters.'))}</p>`;
  }

  /* 2 — uma semana */
  const symbols = () => `<table class="sy-sym"><caption class="pr-vh">${esc(tx('Símbolos do caderno', 'Notebook symbols'))}</caption><tbody>${SYMB.map(([s, t, d]) => `<tr><th scope="row">${s}</th><td><b>${esc(L(t))}</b>${d ? `<small>${esc(L(d))}</small>` : ''}</td></tr>`).join('')}</tbody></table>`;
  function partWeek(k) {
    const a = APPS[k];
    const st = (when, h, body) => `<li class="sy-st"><p class="sy-when">${esc(when)}</p><div class="sy-st-b"><h3>${esc(h)}</h3>${body}</div></li>`;
    return `<p>${esc(tx('Coordenas uma equipa pequena, que vai mudar de escritório em janeiro. Há um site novo para começar e uma formação em pausa.', 'You lead a small team that is moving office in January. There is a new website to start and a training course on hold.'))}</p>
      <ol class="sy-week">
        ${st(tx('Segunda, 9h · 2 min', 'Monday, 9am · 2 min'), tx('Escolhe três coisas', 'Choose three things'), `<p>${esc(tx('Abre "Esta semana" no Todoist, escolhe três tarefas e escreve-as no caderno. A partir daqui, o dia faz-se no papel.', 'Open "This week" in Todoist, choose three tasks and write them in your notebook. From here on, you work from paper.'))}</p>
          <div class="sy-duo">${shot(M_TASKS)}${shot(day(false))}</div>`)}
        ${st(tx('Durante o dia', 'During the day'), tx('Escreve o que aparece, sem arrumar', 'Write down what turns up, without sorting'), `<p>${esc(tx('É para fazer? Todoist. É para saber? Uma linha nas notas. Não escolhes pasta, etiqueta nem projeto.', 'Needs doing? Todoist. Worth knowing? One line in your notes. No folder, tag or project to choose.'))}</p>
          ${only(k, `<p>${md(L(a.note))}</p>`)}${shot(a.mocks.inbox)}`)}
        ${st(tx('Segunda, 17h30 · 2 min', 'Monday, 5:30pm · 2 min'), tx('Fecha a página', 'Close the page'), `<p>${esc(tx('Marca cada linha com um símbolo e passa o resultado para o Todoist. A página acabou: amanhã começas outra.', 'Mark each line with a symbol and update Todoist to match. The page is finished: tomorrow you start a new one.'))}</p>
          <div class="sy-duo sy-duo-p">${shot(day(true))}${symbols()}</div>`)}
        ${st(tx('Sexta', 'Friday'), tx('Cinco notas, cinco destinos', 'Five notes, five destinations'), `<p>${esc(tx('Na revisão semanal, cada nota da semana sai da entrada. Só há cinco saídas possíveis:', 'In the weekly review, every note from the week leaves the inbox. There are only five ways out:'))}</p>
          <ul class="sy-dest">${DEST.map(x => `<li class="sy-d-${x.k}"><p class="sy-d-n">${esc(L(x.n))}</p><div><b>${esc(L(x.d))}</b><p>${esc(L(x.t))}</p></div></li>`).join('')}</ul>
          ${only(k, `<p>${md(L(a.fiche))}</p>`)}${shot(a.mocks.project, B('A ficha do projeto depois da revisão: o essencial em cima, o que se foi sabendo em baixo.', 'The project page after the review: the essentials on top, what you learned along the way below.'))}`)}
      </ol>`;
  }

  /* 3 — revisão */
  function partReview(k) {
    const a = APPS[k];
    return `<p>${esc(tx('É o que mantém tudo de pé. Uma tarefa que se repete todas as sextas, com esta lista na descrição.', 'This is what keeps it all standing. One task that repeats every Friday, with this list in its description.'))}</p>
      <ol class="wf-steps sy-rev">${REVIEW.map((r, i) => `<li class="wf-step"><span class="wf-num" aria-hidden="true">${i + 1}</span><div><h3>${esc(L(r.t))} <small>${r.m} min</small></h3><p>${esc(L(r.d))}</p>
        ${r.app ? only(k, `<p>${md(L(a[r.app]))}</p>${a[r.app + 'Q'] ? copy(L(a[r.app + 'Q'])) : ''}`) : ''}</div></li>`).join('')}</ol>
      <p class="sy-act">${copyList()}</p>
      ${shot(a.mocks.list, B('Passo 3: a Formação da equipa tinha verificação a 26 de novembro. Já passou, por isso decides agora: avança, espera ou acaba.', 'Step 3: Team training was due a check on 26 November. That has passed, so you decide now: go ahead, wait or drop it.'))}
      <div class="cp-box cp-warn sy-bad"><p><b>${esc(tx('Semana má?', 'Bad week?'))}</b> ${esc(tx('Faz só os passos 1 e 2, em 5 minutos. Se falhares uma semana inteira, não tentes recuperar: começa na sexta seguinte.', 'Do only steps 1 and 2, in 5 minutes. If you miss a whole week, do not try to catch up: start again the next Friday.'))}</p></div>`;
  }

  /* 4 — montar */
  const setupTodoist = () => [
    [tx('Cria dois projetos: **Trabalho** e **Pessoal**. Não precisas de mais.', 'Create two projects: **Work** and **Personal**. You do not need more.')],
    [tx('Cria o filtro **Esta semana**:', 'Create the filter **This week**:'), L(Q7)],
    [tx('Cria o filtro **Insistir**, para o que esperas de outros. Começa essas tarefas sempre por essa palavra.', 'Create the filter **Chase**, for what you are waiting on from others. Always start those tasks with that word.'), L(QC)],
    [tx('Cria a tarefa **Revisão semanal** com esta data e cola a lista da revisão na descrição:', 'Create the task **Weekly review** with this date and paste the review list into its description:'), tx('toda sexta-feira', 'every friday'), 1],
  ];
  function partSetup(k) {
    const a = APPS[k];
    const col = (h, m, items) => `<section class="sy-su"><h3>${esc(h)} <small>${esc(m)}</small></h3><ol>${items.map(([t, q, list]) => `<li><p>${md(t)}</p>${q ? copy(q) : ''}${list ? `<p class="sy-act">${copyList()}</p>` : ''}</li>`).join('')}</ol></section>`;
    return `<p>${esc(tx('Faz tudo de uma vez e começa a usar no mesmo dia. Não passes para cá as notas antigas: entram quando fizerem falta.', 'Do it all in one go and start using it the same day. Do not move your old notes here: they come in when you need them.'))}</p>
      <div class="sy-sus">
        ${col(appName(k), '25 min', a.setup.map(s => [L(s)]))}
        ${col('Todoist', '10 min', setupTodoist())}
        ${col(tx('Caderno', 'Notebook'), '5 min', [[tx('Serve qualquer um. Abre uma página nova e escreve a data.', 'Any one will do. Open a new page and write the date.')], [tx('Desenha os quatro símbolos na contracapa: □ ✓ → ✕', 'Draw the four symbols inside the cover: □ ✓ → ✕')]])}
      </div>
      <p class="sy-aside">${esc(tx('As palavras dos filtros têm de estar na língua em que usas o Todoist. Em inglês: ', 'Filter words must be in the language you use Todoist in. In Portuguese: '))}<code class="sy-nb">${esc(tx(Q7.en, Q7.pt))}</code> ${esc(tx('e', 'and'))} <code class="sy-nb">${esc(tx(QC.en, QC.pt))}</code>.</p>
      <div class="sy-lim"><h3>${esc(tx('O que deves saber sobre o ', 'What to know about ') + appName(k))}</h3><ul>${a.limits.map(x => `<li>${md(L(x))}</li>`).join('')}</ul></div>`;
  }

  /* ── página ── */
  function page(rest, el, opt) {
    const p = rest ? rest.split('/') : [];
    if (p[0] && !APPS[p[0]]) return false;
    const k = p[0] || saved(); keep(k);
    PrShell.setArea('sistema', p[0] ? tx('Sistema com ', 'System with ') + appName(k) : tx('Sistema', 'System'));
    const secs = [['ideia', tx('A ideia', 'The idea'), partIdea], ['semana', tx('Uma semana de exemplo', 'An example week'), partWeek], ['revisao', tx(`A revisão de sexta, em ${TOTAL} minutos`, `The Friday review, in ${TOTAL} minutes`), partReview], ['montar', tx('Montar em 40 minutos', 'Set it up in 40 minutes'), partSetup]];
    /* troca de app: muda o conteúdo das secções, a leitura fica onde estava */
    if (opt && opt.how === 'keep' && el.dataset.sys === 'page') {
      /* âncora: o último bloco que já passou o terço de cima (os blocos são os mesmos em todas as apps) */
      const blocks = () => $$('.sy-part, .sy-st, .sy-rev > li, .sy-sus, .sy-lim', el), tops = blocks().map(x => x.getBoundingClientRect().top);
      const at = tops.reduce((last, t, i) => t < innerHeight * .34 ? i : last, -1);
      secs.forEach(([id, , fn]) => { $('#sy-' + id + '-b', el).innerHTML = fn(k); });
      syncPick(el, k);
      if (at >= 0) window.scrollBy({ top: blocks()[at].getBoundingClientRect().top - tops[at], behavior: 'instant' });
      return true;
    }
    el.dataset.sys = 'page';
    const idx = secs.map(([id, h]) => ['sy-' + id, h]), route = p[0] ? 'sistema/' + k : 'sistema';
    el.innerHTML = `<div class="pr-wrap pr-page">
      <header class="pr-head"><p class="pr-kicker">04 — ${esc(tx('Sistema', 'System'))}</p><h1>${esc(tx('Caderno, Todoist e notas, juntos', 'Notebook, Todoist and notes, together'))}</h1>
        <p class="lede">${esc(tx('Três ferramentas, cada uma com o seu papel: o Todoist guarda o que tens de fazer, o caderno mostra o dia de hoje e a app de notas lembra-se do resto.', 'Three tools, each with its own role: Todoist holds what you have to do, the notebook shows today and the notes app remembers the rest.'))}</p></header>
      ${picker(k, 'sistema')}
      ${tocMobile(route, idx)}
      <div class="cp-grid cp-grid-w"><div class="cp-main">
        ${secs.map(([id, h, fn], i) => `<section class="wf-part sy-part" id="sy-${id}" aria-labelledby="sy-${id}-h"><h2 class="cp-h2" id="sy-${id}-h"><span class="cp-n" aria-hidden="true">${i + 1}</span>${esc(h)}</h2><div id="sy-${id}-b" class="sy-b">${fn(k)}</div></section>`).join('')}
        <a class="sy-sheetlink" data-sheet href="#cheatsheets/${k}"><span><b>Cheatsheet · <span data-sheet-n>${esc(appName(k))}</span></b><small>${esc(tx('Tudo isto numa folha, para imprimir e pôr no caderno.', 'All of this on one sheet, to print and keep in your notebook.'))}</small></span>${ICON.arrow}</a>
        <p class="wf-disc">${esc(tx('As imagens são ilustrações recriadas, não capturas das apps. Os nomes das apps são marcas dos respetivos donos.', 'Images are recreated illustrations, not app screenshots. App names are trademarks of their owners.'))}</p>
      </div><aside class="cp-side"><div class="cp-stick">${toc(route, idx)}
        <section class="cp-sec"><h2 class="cp-h">${esc(tx('Para imprimir', 'To print'))}</h2><ul class="cp-links"><li><a data-sheet href="#cheatsheets/${k}">Cheatsheet ${ICON.arrow}</a></li></ul></section></div></aside></div>
    </div>`;
    wire(el, 'sistema');
    syncPick(el, k);
    return true;
  }

  function syncPick(el, k) {
    $$('.sy-pick [data-app]', el).forEach(a => {
      const on = a.dataset.app === k; a.classList.toggle('active', on);
      if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
      if (on) { const bar = a.parentElement; bar.scrollLeft += a.getBoundingClientRect().left - bar.getBoundingClientRect().left - (bar.clientWidth - a.offsetWidth) / 2; }
    });
    $$('[data-sheet]', el).forEach(a => a.setAttribute('href', '#cheatsheets/' + k));
    $$('[data-sheet-n]', el).forEach(a => { a.textContent = appName(k); });
  }

  /* um só ouvinte por ecrã; o conteúdo pode mudar por baixo */
  function wire(el, base) {
    el.firstElementChild.addEventListener('click', e => {
      const a = e.target.closest('[data-app]');
      if (a && !(e.metaKey || e.ctrlKey || e.shiftKey || e.altKey)) { e.preventDefault(); PrNav.go(base + '/' + a.dataset.app, { replace: true, keep: true }); return; }
      if (e.target.closest('[data-print]')) { window.print(); return; }
      const c = e.target.closest('[data-copy]'); if (!c) return;
      const done = ok => {
        const s = $('span', c), old = c._old || (c._old = s.textContent);
        s.textContent = ok ? tx('Copiado', 'Copied') : tx('Não deu', 'Failed');
        Pr.toast(ok ? tx('Copiado.', 'Copied.') : tx('Não deu para copiar. Seleciona o texto e copia à mão.', 'Could not copy. Select the text and copy it by hand.'));
        clearTimeout(c._t); c._t = setTimeout(() => { s.textContent = old; }, 1800);
      };
      if (navigator.clipboard) navigator.clipboard.writeText(c.dataset.copy).then(() => done(true), () => done(false)); else done(false);
    });
  }

  /* ── cheatsheet: uma folha A4 ── */
  function sheetHTML(k) {
    const a = APPS[k];
    const box = (h, body, cls = '') => `<section class="cs-b ${cls}"><h2>${esc(h)}</h2>${body}</section>`;
    const kv = rows => `<dl>${rows.map(([t, d, isCode]) => `<div><dt>${esc(t)}</dt><dd>${isCode ? copyMini(d) : esc(d)}</dd></div>`).join('')}</dl>`;
    const ol = xs => `<ol>${xs.map(x => `<li>${md(x)}</li>`).join('')}</ol>`;
    return `<header class="cs-h"><p>${esc(tx('Sistema de produtividade', 'Productivity system'))}</p><h1>${esc(tx('Caderno', 'Notebook'))} + Todoist + ${esc(appName(k))}</h1></header>
      <div class="cs-g">
        ${box(tx('Onde vai cada coisa', 'Where things go'), kv([[tx('É para fazer', 'Needs doing'), 'Todoist'], [tx('É para saber', 'Worth knowing'), `${appName(k)}: ${L(a.info)}`], [tx('É para hoje', 'For today'), tx('caderno', 'notebook')], [tx('Vai durar', 'Will last'), `${appName(k)}: ${L(a.rec)}`]]))}
        ${box(tx('Todos os dias', 'Every day'), ol([tx('**Manhã, 2 min.** Abre "Esta semana", escolhe 3 coisas e escreve-as no caderno.', '**Morning, 2 min.** Open "This week", choose 3 things and write them in your notebook.'), tx('**Durante o dia.** Escreve o que aparece, sem arrumar.', '**During the day.** Write down what turns up, without sorting.'), tx('**Fim do dia, 2 min.** Marca os símbolos e atualiza o Todoist.', '**End of day, 2 min.** Mark the symbols and update Todoist.')]))}
        ${box(tx('Símbolos do caderno', 'Notebook symbols'), `<dl class="cs-sym">${SYMB.map(([s, t, d]) => `<div><dt>${s}</dt><dd>${esc(L(t))}${d ? `<small>${esc(L(d))}</small>` : ''}</dd></div>`).join('')}</dl>`)}
        ${box(tx(`Sexta: revisão, ${TOTAL} min`, `Friday: review, ${TOTAL} min`), `<ol class="cs-rev">${REVIEW.map(r => `<li><span>${esc(L(r.t))}</span><em>${r.m} min</em></li>`).join('')}</ol><p class="cs-note">${esc(tx('Semana má: só 1 e 2. Falhaste uma? Não recuperes.', 'Bad week: only 1 and 2. Missed one? Do not catch up.'))}</p>`)}
        ${box('Todoist', kv([[tx('Filtro "Esta semana"', '"This week" filter'), L(Q7), 1], [tx('Filtro "Insistir"', '"Chase" filter'), L(QC), 1], [tx('Nome da tarefa', 'Task name'), tx('verbo + o quê (Projeto)', 'verb + what (Project)')], [tx('À espera de alguém', 'Waiting on someone'), tx('Insistir com o Rui: lista (Projeto)', 'Chase Rui for the list (Project)')]]))}
        ${box(tx('Cada nota tem um destino', 'Every note has a destination'), kv([[tx('Fazer', 'Do'), tx('tarefa no Todoist', 'task in Todoist')], [tx('Guardar', 'Keep'), tx('nota ligada ao projeto', 'note linked to the project')], [tx('Juntar', 'Add'), tx('à ficha onde a vais procurar', 'to the page where you will look for it')], [tx('Promover', 'Promote'), tx('ficha nova, à terceira vez', 'new page, on the third time')], [tx('Deitar fora', 'Throw away'), tx('tudo o resto', 'everything else')]]))}
        ${box(inApp(k), kv(a.sheet.map(([t, d, c]) => [L(t), L(d), c])), 'cs-app')}
      </div>
      <p class="cs-f">Diogo Productivity · /productivity/#sistema/${k}</p>`;
  }
  function sheet(k, el, opt) {
    if (k && !APPS[k]) return false;
    k = k || saved(); keep(k);
    PrShell.setArea('cheatsheets', 'Cheatsheet · ' + appName(k));
    if (opt && opt.how === 'keep' && el.dataset.sys === 'sheet') {
      $('.cs', el).innerHTML = sheetHTML(k); syncPick(el, k);
      $('[data-full]', el).setAttribute('href', '#sistema/' + k);
      return true;
    }
    el.dataset.sys = 'sheet';
    el.innerHTML = `<div class="pr-wrap pr-page cs-page">
      <p class="pr-kicker cs-k">05 — Cheatsheets</p>
      <div class="cs-bar">${picker(k, 'cheatsheets')}<button type="button" class="btn btn-primary" data-print>${ICON.print}<span>${esc(tx('Imprimir', 'Print'))}</span></button></div>
      <article class="cs">${sheetHTML(k)}</article>
      <p class="cs-more"><a data-full href="#sistema/${k}">${esc(tx('Ver tudo explicado, com uma semana de exemplo', 'See it all explained, with an example week'))} ${ICON.arrow}</a></p></div>`;
    wire(el, 'cheatsheets');
    syncPick(el, k);
    return true;
  }

  /* ── início e pesquisa ── */
  const teaser = () => `<section class="hm-sec"><div class="sy-tease"><div>
      <p class="pr-kicker">${esc(tx('Sistema', 'System'))}</p><h2 class="pr-h2">${esc(tx('Tudo a trabalhar em conjunto', 'Everything working together'))}</h2>
      <p>${esc(tx('Caderno para o dia, Todoist para as tarefas e uma app de notas para o resto. Com uma semana de exemplo e uma folha para imprimir.', 'A notebook for the day, Todoist for tasks and a notes app for the rest. With an example week and a sheet to print.'))}</p>
      <p class="sy-tease-k">${esc(tx('Escolhe a tua app de notas:', 'Choose your notes app:'))}</p>
      <p class="sy-tease-b">${NOTES.map(k => `<a class="btn" href="#sistema/${k}">${esc(appName(k))}</a>`).join('')}</p>
      <p class="sy-tease-c"><a href="#cheatsheets">${esc(tx('Já conheces? Abre a cheatsheet', 'Know it already? Open the cheatsheet'))} ${ICON.arrow}</a></p></div>
      <div class="sy-tease-art" aria-hidden="true">${PrMock.render(day(true))}</div></div></section>`;
  const entries = () => NOTES.flatMap(k => {
    const n = TOOLS[k].name.pt;
    return [{ route: 'sistema/' + k, name: B('Caderno + Todoist + ' + n, 'Notebook + Todoist + ' + n), one: B('O sistema completo, com uma semana de exemplo', 'The complete system, with an example week'), words: 'sistema system ferramentas tools revisao review captura capture exemplo example' },
      { route: 'cheatsheets/' + k, name: B('Cheatsheet · ' + n, 'Cheatsheet · ' + n), one: B('O sistema numa folha, para imprimir', 'The system on one sheet, to print'), words: 'sistema system imprimir print folha sheet resumo summary todoist caderno notebook' }];
  });

  return { page, sheet, teaser, entries };
})();
