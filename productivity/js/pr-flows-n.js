/* ══════════════════════════════════════════════════════════════════
   Diogo Productivity — workflows: exemplos em Capacities e Joplin
   ──────────────────────────────────────────────────────────────────
   Acrescenta { capacities, joplin } às `tools` dos workflows que já têm
   exemplo em Obsidian (ver pr-flows.js). Mesmo caso, mesmos números de
   passo. Só funcionalidades que existem no plano grátis do Capacities e no
   Joplin sem plugins.
   ══════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  const B = (pt, en) => ({ pt, en });
  const same = s => B(s, s);

  /* tipos de objeto e cadernos dos exemplos */
  const COL = { day: '#8b8f98', page: '#8a6fd1', project: '#4b7bec', area: '#3fa37b', idea: '#d9a300', decision: '#c2568c', goal: '#e08a2e' };
  const TY = { day: B('Nota diária', 'Daily note'), page: B('Página', 'Page'), project: B('Projeto', 'Project'), area: B('Área', 'Area'), idea: B('Ideia', 'Idea'), decision: B('Decisão', 'Decision'), goal: B('Objetivo', 'Goal') };
  const ty = (k) => ({ t: TY[k], c: COL[k] });
  const types = (on, ...ks) => ks.map(k => ({ ...ty(k), on: k === on }));
  const books = (on, ...bs) => bs.map((t, i) => ({ t, on: i === on }));
  const tag = (t, c) => ({ tag: t, c });

  const T = {
    'esvaziar-cabeca': {
      capacities: {
        mock: { kind: 'capacities', types: types('day', 'day', 'project', 'area'), type: ty('day'), title: B('Domingo, 6 de dezembro', 'Sunday, 6 December'), n: 1,
          blocks: [{ todo: B('responder à Rita (feito, < 2 min)', 'reply to Rita (done, < 2 min)'), done: 1, n: 3 }, { todo: B('Ligar ao dentista @Saúde', 'Call the dentist @Health'), n: 4 }, { todo: B('Juntar faturas do IRS @Finanças', 'Gather tax receipts @Finance') }, { todo: B('Pedir 2 orçamentos @Mudança', 'Ask for 2 quotes @Move') },
            { h: B('Por esclarecer', 'To clarify'), n: 2 }, { li: B('pneu do carro?', 'car tyre?') }, { li: B('curso de inglês #algum_dia', 'English course #someday'), n: 5 }] },
        setup: [B('Despeja tudo na nota diária, uma linha por coisa.', 'Dump everything into the daily note, one line per item.'), B('Com @, liga cada linha ao projeto ou à área a que pertence: aparece nas ligações de entrada dessa página.', 'With @, link each line to the project or area it belongs to: it shows up in that page’s backlinks.'), B('As ações com data vão para a tua app de tarefas. Aqui ficam as ideias e o contexto.', 'Actions with a date go to your task app. Ideas and context stay here.')] },
      joplin: {
        mock: { kind: 'joplin', books: books(0, same('Inbox'), B('Projetos', 'Projects'), B('Áreas', 'Areas'), B('Algum dia', 'Someday')), list: [{ t: B('Despejo, 6 dez', 'Dump, 6 Dec'), d: B('hoje', 'today'), on: 1 }, { t: B('Pedir 2 orçamentos', 'Ask for 2 quotes'), todo: 1 }, { t: B('Ligar ao dentista', 'Call the dentist'), todo: 1 }], title: B('Despejo, 6 dez', 'Dump, 6 Dec'), n: 1,
          md: [{ l: B('- [x] responder à Rita (feito, < 2 min)', '- [x] reply to Rita (done, < 2 min)'), n: 3 }, { l: B('- [ ] Ligar ao dentista', '- [ ] Call the dentist'), n: 4 }, B('- [ ] Juntar faturas do IRS', '- [ ] Gather tax receipts'), B('- [ ] Pedir 2 orçamentos', '- [ ] Ask for 2 quotes'), '', { l: B('## Por esclarecer', '## To clarify'), n: 2 }, B('- pneu do carro?', '- car tyre?'), { l: B('- curso de inglês → Algum dia', '- English course → Someday'), n: 5 }] },
        setup: [B('Cria os cadernos Inbox, Projetos, Áreas e Algum dia.', 'Create the notebooks Inbox, Projects, Areas and Someday.'), B('Despeja tudo numa nota do Inbox. Cada ação passa depois a uma nota do tipo tarefa, com caixa para riscar.', 'Dump everything into one Inbox note. Each action then becomes a to-do note, with a box to tick.'), B('Uma tarefa pode ter um alarme: a app avisa-te à hora marcada.', 'A to-do can have an alarm: the app notifies you at the set time.')] },
    },

    projeto: {
      capacities: {
        mock: { kind: 'capacities', types: types('project', 'day', 'project', 'area'), type: ty('project'), title: B('Mudar de casa', 'Move house'), props: [{ k: B('Prazo', 'Due date'), v: B('31 mar 2027', '31 Mar 2027'), n: 1 }, { k: B('Área', 'Area'), v: { link: B('Casa', 'Home') } }, { k: B('Estado', 'Status'), v: tag(B('Em curso', 'In progress'), 'blue') }],
          blocks: [{ p: B('Morar na casa nova até 31 de março.', 'Living in the new place by 31 March.') }, { h: B('Pré-mortem', 'Pre-mortem'), n: 2 }, { li: B('transportadora falha → confirmar 2 dias antes', 'movers fail → confirm 2 days before') }, { h: B('Marcos', 'Milestones'), n: 4 }, { li: B('15 jan orçamentos · 15 fev caixas · 28 mar mudança', '15 Jan quotes · 15 Feb boxes · 28 Mar move') },
            { h: B('Essencial', 'Essentials'), n: 3 }, { todo: B('Pedir 3 orçamentos', 'Ask for 3 quotes'), n: 5 }, { todo: B('Pedir internet', 'Order internet') }, { todo: B('Avisar o senhorio', 'Notify the landlord'), done: 1 }],
          back: [B('**8 dez** · liguei a 2 transportadoras, falta 1', '**8 Dec** · called 2 movers, 1 to go')] },
        setup: [B('Cria o tipo de objeto "Projeto" com prazo, estado e área.', 'Create a "Project" object type with due date, status and area.'), B('Na nota diária, escreve @ e o nome do projeto: o histórico junta-se nas ligações de entrada.', 'In the daily note, type @ and the project name: the history gathers in the backlinks.'), B('No painel do tipo Projeto, ordena pelo prazo para veres o que vem a seguir.', 'In the Project type’s dashboard, sort by due date to see what comes next.')] },
      joplin: {
        mock: { kind: 'joplin', books: books(0, B('Projetos', 'Projects'), B('Áreas', 'Areas'), B('Arquivo', 'Archive')), list: [{ t: B('Mudar de casa', 'Move house'), todo: 1, d: B('31 mar', '31 Mar'), on: 1 }, { t: B('Curso de fotografia', 'Photography course'), todo: 1 }], title: B('Mudar de casa', 'Move house'), meta: [B('Alarme: 31 mar', 'Alarm: 31 Mar'), B('estado-agora', 'status-now')], metaN: 1,
          md: [B('Morar na casa nova até 31 de março.', 'Living in the new place by 31 March.'), { l: B('## Pré-mortem', '## Pre-mortem'), n: 2 }, B('- transportadora falha → confirmar 2 dias antes', '- movers fail → confirm 2 days before'), { l: B('## Marcos', '## Milestones'), n: 4 }, B('- 15 jan orçamentos · 15 fev caixas · 28 mar mudança', '- 15 Jan quotes · 15 Feb boxes · 28 Mar move'), { l: B('## Essencial', '## Essentials'), n: 3 }, { l: B('- [ ] Pedir 3 orçamentos', '- [ ] Ask for 3 quotes'), n: 5 }, B('- [ ] Pedir internet', '- [ ] Order internet'), B('- [x] Avisar o senhorio', '- [x] Notify the landlord')] },
        setup: [B('Um caderno "Projetos" e, para cada projeto, uma nota do tipo tarefa.', 'A "Projects" notebook and, for each project, a to-do note.'), B('O alarme da nota é o prazo; uma etiqueta diz o estado (estado-agora, estado-pausa).', 'The note’s alarm is the due date; a tag shows the status (status-now, status-hold).'), B('Quando o projeto acaba, risca a nota e move-a para o Arquivo.', 'When the project ends, tick the note and move it to Archive.')] },
    },

    notas: {
      capacities: {
        mock: { kind: 'capacities', types: [{ ...ty('day'), n: 1 }, { ...ty('project'), n: 2 }, ty('area'), { ...ty('idea'), on: 1 }], type: ty('idea'), title: B('Subestimamos o tempo', 'We underestimate time'), props: [{ k: B('Fonte', 'Source'), v: 'Kahneman, Thinking, Fast and Slow' }, { k: B('Arquivada', 'Archived'), v: { cb: 0 }, n: 5 }],
          blocks: [{ p: B('Quando planeamos, imaginamos o melhor caso e esquecemos os atrasos que já tivemos. Por isso as estimativas falham mesmo quando sabemos isto.', 'When we plan, we picture the best case and forget past delays. That is why estimates fail even when we know this.'), n: 3 }, { p: B('Ligado a: [[Lei de Hofstadter]] · [[Tese]]', 'Linked to: [[Hofstadter’s law]] · [[Thesis]]'), n: 4 }],
          back: [B('**Tese** · usar no capítulo do método', '**Thesis** · use in the methods chapter')] },
        setup: [B('Captura na nota diária, com a fonte ao lado.', 'Capture in the daily note, with the source next to it.'), B('Cria um tipo de objeto "Ideia": uma página por ideia, com uma frase como título.', 'Create an "Idea" object type: one page per idea, with a sentence as its title.'), B('Liga com @ ou [[ ]]. As ligações de entrada mostram onde cada ideia já foi usada.', 'Link with @ or [[ ]]. The backlinks show where each idea has been used.')] },
      joplin: {
        mock: { kind: 'joplin', books: [{ t: same('0 Inbox'), n: 1 }, { t: B('1 Projetos', '1 Projects'), n: 2 }, { t: B('2 Áreas', '2 Areas') }, { t: B('3 Recursos', '3 Resources'), on: 1 }, { t: B('4 Arquivo', '4 Archive'), n: 5 }], list: [{ t: B('Subestimamos o tempo', 'We underestimate time'), on: 1 }, { t: B('Lei de Hofstadter', 'Hofstadter’s law') }, { t: B('Pausas curtas funcionam', 'Short breaks work') }], title: B('Subestimamos o tempo', 'We underestimate time'), meta: [B('planeamento', 'planning')],
          md: [{ l: B('Quando planeamos, imaginamos o melhor caso e esquecemos os atrasos que já tivemos. Por isso as estimativas falham mesmo quando sabemos isto.', 'When we plan, we picture the best case and forget past delays. That is why estimates fail even when we know this.'), n: 3 }, '', { l: B('Ligado a: [[Lei de Hofstadter]] · [[Tese]]', 'Linked to: [[Hofstadter’s law]] · [[Thesis]]'), n: 4 }, '---', B('Fonte: Kahneman, Thinking, Fast and Slow', 'Source: Kahneman, Thinking, Fast and Slow')] },
        setup: [B('Cria cinco cadernos: 0 Inbox, 1 Projetos, 2 Áreas, 3 Recursos, 4 Arquivo.', 'Create five notebooks: 0 Inbox, 1 Projects, 2 Areas, 3 Resources, 4 Archive.'), B('A extensão do browser guarda páginas inteiras, com o endereço de onde vieram.', 'The browser extension saves whole pages, with the address they came from.'), B('Para ligar notas, copia a ligação Markdown de uma e cola-a na outra.', 'To link notes, copy the Markdown link of one and paste it into the other.')] },
    },

    decidir: {
      capacities: {
        mock: { kind: 'capacities', types: types('decision', 'day', 'decision', 'page'), type: ty('decision'), title: B('Aceitar a proposta?', 'Accept the offer?'), props: [{ k: B('Dá para voltar atrás', 'Reversible'), v: B('em parte', 'partly'), n: 1 }, { k: B('Decidir até', 'Decide by'), v: B('11 dez', '11 Dec'), n: 5 }],
          blocks: [{ h: B('Critérios', 'Criteria'), n: 2 }, { li: B('salário ≥ atual · ≤ 40 min · aprender', 'salary ≥ current · ≤ 40 min · learning') }, { h: B('Prós e contras', 'Pros and cons'), n: 3 }, { li: B('+3 salário, +2 aprender / −3 distância', '+3 salary, +2 learning / −3 distance') }, { h: same('10 · 10 · 10'), n: 4 }, { li: B('10 anos: melhor currículo → ver [[Princípios]]', '10 years: better CV → see [[Principles]]') }] },
        setup: [B('Cria o tipo "Decisão" com duas propriedades: dá para voltar atrás e decidir até.', 'Create a "Decision" type with two properties: reversible and decide by.'), B('Faz um modelo com as secções Critérios, Prós e contras e 10·10·10.', 'Make a template with the sections Criteria, Pros and cons, and 10·10·10.'), B('Meses depois, volta à página e escreve como correu.', 'Months later, go back to the page and write how it turned out.')] },
      joplin: {
        mock: { kind: 'joplin', books: books(0, B('Decisões', 'Decisions'), B('Pessoal', 'Personal')), list: [{ t: B('2026-12 Emprego', '2026-12 Job'), todo: 1, d: B('11 dez', '11 Dec'), on: 1 }, { t: B('2025-06 Carro', '2025-06 Car'), todo: 1, done: 1 }, { t: B('Princípios', 'Principles') }], title: B('2026-12 Emprego', '2026-12 Job'), meta: [B('Alarme: 11 dez', 'Alarm: 11 Dec')], metaN: 5,
          md: [{ l: B('Dá para voltar atrás? Em parte.', 'Reversible? Partly.'), n: 1 }, { l: B('## Critérios', '## Criteria'), n: 2 }, B('- salário ≥ atual · ≤ 40 min · aprender', '- salary ≥ current · ≤ 40 min · learning'), { l: B('## Prós e contras', '## Pros and cons'), n: 3 }, B('- +3 salário, +2 aprender / −3 distância', '- +3 salary, +2 learning / −3 distance'), { l: same('## 10 · 10 · 10'), n: 4 }, B('- 10 anos: melhor currículo', '- 10 years: better CV')] },
        setup: [B('Um caderno "Decisões", com a data no início de cada título.', 'A "Decisions" notebook, with the date at the start of each title.'), B('Cada decisão é uma nota do tipo tarefa; o alarme é o dia em que tens de decidir.', 'Each decision is a to-do note; the alarm is the day you have to decide.'), B('Decidiste? Risca a nota e deixa escrito porquê.', 'Decided? Tick the note and leave the reason written down.')] },
    },

    'limpar-lista': {
      capacities: {
        mock: { kind: 'capacities', types: types('page', 'day', 'page', 'project'), type: ty('page'), title: B('Tarefas', 'Tasks'), n: 1,
          blocks: [{ h: B('Contam', 'Count'), n: 4 }, { todo: B('Acabar candidatura @Curso', 'Finish application @Course') }, { todo: B('Preparar apresentação de janeiro', 'Prepare January presentation') }, { h: B('Outras', 'Others') }, { todo: B('Cancelar o ginásio', 'Cancel the gym') }, { todo: B('Aprender alemão (cortado)', 'Learn German (cut)'), done: 1, n: 2 }, { h: B('À espera de outros', 'Waiting on others'), n: 3 }, { li: B('resposta do senhorio', 'the landlord’s reply') }, { h: B('Algum dia', 'Someday'), n: 5 }, { li: B('pintar a porta', 'paint the door') }] },
        setup: [B('Uma só página "Tarefas" com quatro títulos: Contam, Outras, À espera e Algum dia.', 'A single "Tasks" page with four headings: Count, Others, Waiting and Someday.'), B('Arrasta cada linha para o título certo e risca o que cortaste.', 'Drag each line under the right heading and tick off what you cut.'), B('Fixa a página na barra lateral enquanto limpas.', 'Pin the page to the sidebar while you clean up.')] },
      joplin: {
        mock: { kind: 'joplin', focus: 'list', books: [{ t: B('Tarefas', 'Tasks'), on: 1, n: 1 }, { t: B('À espera', 'Waiting for'), n: 3 }, { t: B('Algum dia', 'Someday'), n: 5 }], tags: [B('prioridade', 'priority')], list: [{ t: B('Acabar candidatura', 'Finish application'), todo: 1, d: B('prioridade', 'priority'), n: 4 }, { t: B('Preparar apresentação de janeiro', 'Prepare January presentation'), todo: 1, d: B('prioridade', 'priority') }, { t: B('Cancelar o ginásio', 'Cancel the gym'), todo: 1 }, { t: B('Aprender alemão (cortado)', 'Learn German (cut)'), todo: 1, done: 1, n: 2 }] },
        setup: [B('Cada tarefa é uma nota do tipo tarefa, no caderno "Tarefas".', 'Each task is a to-do note, in the "Tasks" notebook.'), B('Arrasta para "À espera" o que não depende de ti e para "Algum dia" o que pode esperar.', 'Drag to "Waiting for" what is not up to you, and to "Someday" what can wait.'), B('A etiqueta prioridade marca as poucas que contam: um clique mostra só essas.', 'The priority tag marks the few that count: one click shows only those.')] },
    },

    'objetivo-woop': {
      capacities: {
        mock: { kind: 'capacities', types: types('goal', 'day', 'goal'), type: ty('goal'), title: B('Correr', 'Running'), props: [{ k: B('Meta', 'Target'), v: B('12 corridas até 31 dez', '12 runs by 31 Dec'), n: 5 }, { k: B('Rever a', 'Review on'), v: B('15 dez', '15 Dec') }],
          blocks: [{ h: B('Desejo', 'Wish'), n: 1 }, { p: B('Correr 3× por semana.', 'Run 3× a week.') }, { h: B('Resultado', 'Outcome'), n: 2 }, { p: B('Mais energia à tarde.', 'More energy in the afternoon.') }, { h: B('Obstáculo', 'Obstacle'), n: 3 }, { p: B('Chego cansado e sento-me no sofá.', 'I get home tired and sit on the sofa.') }, { quote: B('Se chegar cansado → visto a roupa e corro só 10 min.', 'If I get home tired → kit on, run just 10 min.'), n: 4 }],
          back: [B('**3 dez** · corri 10 min, depois 25', '**3 Dec** · ran 10 min, then 25'), B('**5 dez** · o plano funcionou', '**5 Dec** · the plan worked')] },
        setup: [B('Cria o tipo "Objetivo" com duas propriedades: meta e data de revisão.', 'Create a "Goal" type with two properties: target and review date.'), B('Faz um modelo com os quatro títulos do WOOP.', 'Make a template with the four WOOP headings.'), B('Na nota diária, menciona o objetivo com @ quando o plano resulta: vês o progresso na própria página.', 'In the daily note, mention the goal with @ when the plan works: you see the progress on its own page.')] },
      joplin: {
        mock: { kind: 'joplin', books: books(0, B('Objetivos', 'Goals'), B('Diário', 'Journal')), list: [{ t: B('WOOP: correr', 'WOOP: running'), todo: 1, d: B('15 dez', '15 Dec'), on: 1 }, { t: B('WOOP: poupar', 'WOOP: saving'), todo: 1 }], title: B('WOOP: correr', 'WOOP: running'), meta: [B('Alarme: 15 dez (rever)', 'Alarm: 15 Dec (review)')],
          md: [{ l: B('**Meta:** 12 corridas até 31 dez', '**Target:** 12 runs by 31 Dec'), n: 5 }, { l: B('## Desejo', '## Wish'), n: 1 }, B('Correr 3× por semana.', 'Run 3× a week.'), { l: B('## Resultado', '## Outcome'), n: 2 }, B('Mais energia à tarde.', 'More energy in the afternoon.'), { l: B('## Obstáculo', '## Obstacle'), n: 3 }, B('Chego cansado e sento-me no sofá.', 'I get home tired and sit on the sofa.'), { l: B('> Se chegar cansado → visto a roupa e corro só 10 min.', '> If I get home tired → kit on, run just 10 min.'), n: 4 }] },
        setup: [B('Uma nota do tipo tarefa por objetivo, no caderno "Objetivos".', 'One to-do note per goal, in the "Goals" notebook.'), B('O alarme é a data de revisão: o Joplin lembra-te de voltar à nota.', 'The alarm is the review date: Joplin reminds you to come back to the note.'), B('Guarda uma nota vazia com os quatro títulos e duplica-a para cada objetivo novo.', 'Keep an empty note with the four headings and duplicate it for each new goal.')] },
    },

    'planear-trimestre': {
      capacities: {
        mock: { kind: 'capacities', types: types('page', 'day', 'goal', 'page'), type: ty('page'), title: B('1.º trimestre 2027', 'Q1 2027'),
          blocks: [{ quote: B('Não cabe tudo. Escolho 2.', 'Not everything fits. I choose 2.'), n: 1 }, { h: B('Objetivos', 'Goals'), n: 2 }, { li: B('[[Novo emprego]] contrato até 31 mar', '[[New job]] contract by 31 Mar'), n: 3 }, { li: B('[[Correr 10 km]] prova a 22 mar', '[[Run 10 km]] race on 22 Mar') }, { h: B('Fica de fora', 'Left out') }, { li: B('maratona · piano · cozinha · podcast', 'marathon · piano · kitchen · podcast') }, { h: B('Tempo reservado', 'Time booked'), n: 4 }, { li: B('ter + qui 19h: candidaturas', 'Tue + Thu 7pm: applications') }],
          back: [B('**Revisão de janeiro** · 3 candidaturas, 1 entrevista', '**January review** · 3 applications, 1 interview')], backN: 5 },
        setup: [B('Uma página por trimestre; cada objetivo é um objeto com a sua própria página.', 'One page per quarter; each goal is an object with its own page.'), B('Nas revisões mensais, menciona o trimestre com @: juntam-se todas nas ligações de entrada.', 'In the monthly reviews, mention the quarter with @: they all gather in the backlinks.'), B('Fixa a página do trimestre na barra lateral.', 'Pin the quarter’s page to the sidebar.')] },
      joplin: {
        mock: { kind: 'joplin', books: books(0, B('Objetivos', 'Goals'), B('Arquivo', 'Archive')), list: [{ t: B('2027 · 1.º trimestre', '2027 · Q1'), on: 1 }, { t: B('Novo emprego', 'New job'), todo: 1, d: B('31 mar', '31 Mar') }, { t: B('Correr 10 km', 'Run 10 km'), todo: 1, d: B('22 mar', '22 Mar') }], title: B('2027 · 1.º trimestre', '2027 · Q1'),
          md: [{ l: B('> Não cabe tudo. Escolho 2.', '> Not everything fits. I choose 2.'), n: 1 }, { l: B('## Objetivos', '## Goals'), n: 2 }, { l: B('- [[Novo emprego]] contrato até 31 mar', '- [[New job]] contract by 31 Mar'), n: 3 }, B('- [[Correr 10 km]] prova a 22 mar', '- [[Run 10 km]] race on 22 Mar'), B('## Fica de fora', '## Left out'), B('- maratona · piano · cozinha · podcast', '- marathon · piano · kitchen · podcast'), { l: B('## Tempo reservado', '## Time booked'), n: 4 }, B('- ter + qui 19h: candidaturas', '- Tue + Thu 7pm: applications'), { l: B('## Revisão de janeiro', '## January review'), n: 5 }, B('- 3 candidaturas, 1 entrevista', '- 3 applications, 1 interview')] },
        setup: [B('Uma nota por trimestre, com tudo numa página: objetivos, o que fica de fora e as revisões.', 'One note per quarter, with everything on one page: goals, what is left out and the reviews.'), B('Cada objetivo é uma nota do tipo tarefa, com o prazo no alarme.', 'Each goal is a to-do note, with the deadline in the alarm.'), B('No fim do trimestre, move tudo para o Arquivo e começa uma nota nova.', 'At the end of the quarter, move everything to Archive and start a new note.')] },
    },

    'decisoes-pequenas': {
      capacities: {
        mock: { kind: 'capacities', pins: [{ t: B('Regras', 'Rules'), c: COL.page, on: 1 }], types: types('', 'day', 'decision', 'page'), type: ty('page'), title: B('Regras', 'Rules'), n: 5,
          blocks: [{ h: B('Antes de decidir', 'Before deciding'), n: 1 }, { li: B('Dá para voltar atrás? → decidir já', 'Can it be undone? → decide now') }, { li: B('Critérios primeiro, depois procurar', 'Criteria first, then search'), n: 2 }, { li: B('Máximo 3 opções', 'At most 3 options'), n: 3 }, { li: B('Hesitação → 10-10-10', 'Hesitation → 10-10-10'), n: 4 }, { h: B('Decidido uma vez', 'Decided once') }, { li: B('Prendas: livro + postal, até 25 €', 'Presents: book + card, up to €25') }, { li: B('Sexta: um dos 3 sítios', 'Friday: one of the 3 places') }] },
        setup: [B('Uma página "Regras", fixada na barra lateral.', 'A "Rules" page, pinned to the sidebar.'), B('O método fica em cima; por baixo, cada decisão que já não queres repetir.', 'The method goes on top; below it, each decision you do not want to make again.'), B('As decisões maiores têm página própria e uma ligação para as regras.', 'Bigger decisions get their own page and a link to the rules.')] },
      joplin: {
        mock: { kind: 'joplin', books: books(0, B('Decisões', 'Decisions'), B('Pessoal', 'Personal')), list: [{ t: B('Regras', 'Rules'), on: 1 }, { t: B('Torradeira', 'Toaster'), todo: 1, done: 1 }], title: B('Regras', 'Rules'), n: 5,
          md: [{ l: B('## Antes de decidir', '## Before deciding'), n: 1 }, B('- Dá para voltar atrás? → decidir já', '- Can it be undone? → decide now'), { l: B('- Critérios primeiro, depois procurar', '- Criteria first, then search'), n: 2 }, { l: B('- Máximo 3 opções', '- At most 3 options'), n: 3 }, { l: B('- Hesitação → 10-10-10', '- Hesitation → 10-10-10'), n: 4 }, B('## Decidido uma vez', '## Decided once'), B('- Prendas: livro + postal, até 25 €', '- Presents: book + card, up to €25'), B('- Sexta: um dos 3 sítios', '- Friday: one of the 3 places')] },
        setup: [B('Uma nota "Regras" no caderno "Decisões", sincronizada com o telemóvel para a teres na loja.', 'A "Rules" note in the "Decisions" notebook, synced to your phone so you have it in the shop.'), B('O método fica em cima; por baixo, cada decisão que já não queres repetir.', 'The method goes on top; below it, each decision you do not want to make again.'), B('Para as decisões maiores, uma nota à parte, que riscas quando decidires.', 'For bigger decisions, a separate note, which you tick once you decide.')] },
    },
  };
  Object.keys(T).forEach(id => Object.assign(PrFlows.byId(id).tools, T[id]));
})();
