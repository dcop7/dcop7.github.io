/* ══════════════════════════════════════════════════════════════════
   Diogo Productivity — dados da área "Sistema" (global `PrSystemData`)
   ──────────────────────────────────────────────────────────────────
   Exemplo: semana de 23 a 27 nov 2026, uma equipa pequena que vai mudar
   de escritório. As cinco notas são as mesmas em todas as apps; só muda o
   sítio onde ficam. Só funcionalidades confirmadas na documentação de
   cada app (dez/2026). As palavras dos filtros do Todoist têm de estar na
   língua da app; por isso há uma versão em cada língua.
   ══════════════════════════════════════════════════════════════════ */
const PrSystemData = (function () {
  'use strict';
  const B = (pt, en) => ({ pt, en });

  /* ── nomes do exemplo ── */
  const P1 = B('Mudança de escritório', 'Office move'), P2 = B('Site novo', 'New website'), P3 = B('Formação da equipa', 'Team training');
  const NOW = B('Agora', 'Now'), NEXT = B('A seguir', 'Next'), HOLD = B('Em pausa', 'On hold');
  const D = { past: B('26 nov', '26 Nov'), w1: B('4 dez', '4 Dec'), jan: B('15 jan', '15 Jan'), goal: B('29 jan', '29 Jan') };
  const N = {
    senhorio: B('O contrato do escritório acaba a 31 de janeiro. Confirmar com o senhorio.', 'The office lease ends on 31 January. Check with the landlord.'),
    marta: B('A Marta prefere reuniões de manhã', 'Marta prefers morning meetings'),
    sala: B('Decidido: a sala grande fica para reuniões', 'Decided: the big room is for meetings'),
    faturas: B('Voltaram a falar de trocar o programa de faturas (3.ª vez)', 'Changing the invoicing software came up again (3rd time)'),
    cafe: B('O café ao lado fecha às 15h', 'The café next door closes at 3pm'),
  };
  const DEST = [
    { n: N.senhorio, d: B('Fazer', 'Do'), k: 'act', t: B('Cria a tarefa no Todoist: "Ligar ao senhorio sobre a data de saída (Mudança de escritório)".', 'Create the task in Todoist: "Call the landlord about the move-out date (Office move)".') },
    { n: N.sala, d: B('Guardar', 'Keep'), k: 'info', t: B('Fica como nota, ligada ao projeto Mudança de escritório.', 'It stays as a note, linked to the Office move project.') },
    { n: N.marta, d: B('Juntar', 'Add'), k: 'today', t: B('Passa para a ficha da Marta, que é onde a vais procurar.', 'It moves to Marta’s page, which is where you will look for it.') },
    { n: N.faturas, d: B('Promover', 'Promote'), k: 'str', t: B('À terceira vez, merece uma ficha de projeto, com o estado "A seguir".', 'The third time, it earns a project page, with the status "Next".') },
    { n: N.cafe, d: B('Deitar fora', 'Throw away'), k: 'none', t: B('Já não serve para nada. Apaga sem pena.', 'It is no use any more. Delete it without regret.') },
  ];

  /* ── Todoist e caderno: iguais para todas as apps ── */
  const Q7 = B('atrasada | 7 dias', 'overdue | 7 days'), QC = B('buscar: insistir', 'search: chase');
  const WORK = B('Trabalho', 'Work'), HOME = B('Pessoal', 'Personal');
  const M_TASKS = { kind: 'tasks', side: [{ i: 'inbox', t: B('Entrada', 'Inbox') }, { i: 'today', t: B('Hoje', 'Today') }, { head: B('Filtros', 'Filters') }, { i: 'filter', t: B('Esta semana', 'This week'), on: 1 }, { i: 'filter', t: B('Insistir', 'Chase') },
      { head: B('Projetos', 'Projects') }, { c: '#4073ff', t: WORK }, { c: '#7ecc49', t: HOME }],
    view: B('Esta semana', 'This week'), sub: Q7, groups: [
      { h: B('Segunda, 23 nov', 'Monday, 23 Nov'), items: [
        { t: B('Pedir 3 orçamentos de mudança (Mudança de escritório)', 'Ask for 3 moving quotes (Office move)'), due: B('Hoje', 'Today'), proj: WORK },
        { t: B('Enviar o resumo da reunião à equipa', 'Send the meeting summary to the team'), due: B('Hoje', 'Today'), proj: WORK }] },
      { h: B('Mais tarde esta semana', 'Later this week'), items: [
        { t: B('Preparar a apresentação (Site novo)', 'Prepare the presentation (New website)'), due: B('quarta', 'Wednesday'), proj: WORK },
        { t: B('Insistir com o Rui: lista do material (Mudança de escritório)', 'Chase Rui for the equipment list (Office move)'), due: B('quinta', 'Thursday'), proj: WORK },
        { t: B('Marcar dentista', 'Book the dentist'), due: B('quinta', 'Thursday'), proj: HOME },
        { t: B('Revisão semanal', 'Weekly review'), due: B('sexta', 'Friday'), rec: 1, proj: HOME }] }] };
  const day = done => ({ kind: 'paper', title: B('Segunda', 'Monday'), date: B('23 nov', '23 Nov'), label: done ? B('Caderno · 17h30', 'Notebook · 5:30pm') : B('Caderno · 9h', 'Notebook · 9am'), blocks: [
    { li: B('11h reunião de equipa', '11am team meeting'), b: 'event' },
    { h: B('3 coisas', '3 things') },
    { li: B('Pedir 3 orçamentos', 'Ask for 3 quotes'), b: done ? 'check' : 'box' },
    { li: B('Preparar a apresentação', 'Prepare the presentation'), b: done ? 'arrow' : 'box' },
    { li: B('Enviar o resumo', 'Send the summary'), b: done ? 'cross' : 'box' },
    ...(done ? [{ line: 1 }, { txt: B('amanhã: começar pela apresentação', 'tomorrow: start with the presentation') }] : [])] });
  const SYMB = [
    ['□', B('escolhi para hoje', 'chosen for today'), null],
    ['✓', B('feito', 'done'), B('conclui no Todoist', 'complete it in Todoist')],
    ['→', B('não deu hoje', 'not today'), B('não fazes nada: continua no Todoist', 'do nothing: it is still in Todoist')],
    ['✕', B('já não é preciso', 'no longer needed'), B('apaga no Todoist', 'delete it in Todoist')],
  ];

  /* ── peças dos prints ── */
  const bl = o => B('[[' + o.pt + ']]', '[[' + o.en + ']]');
  const li = o => B('- ' + o.pt, '- ' + o.en);
  const C_NOW = { tag: NOW, c: 'green' }, C_NEXT = { tag: NEXT, c: 'blue' }, C_HOLD = { tag: HOLD, c: 'grey' };
  const GOAL = B('Sair do escritório atual até 29 de janeiro, sem parar o trabalho.', 'Leave the current office by 29 January, without stopping work.');
  const FLOOR = B('12 nov: ficamos com o 2.º andar', '12 Nov: we are taking the 2nd floor');
  const MOVERS = B('A transportadora precisa de 10 dias de aviso', 'The movers need 10 days’ notice');
  const projCols = [B('Projeto', 'Project'), B('Estado', 'Status'), B('Próxima verificação', 'Next check'), B('Meta', 'Target')];
  const projRows = [[P3, C_HOLD, D.past, '—'], [P1, C_NOW, D.w1, D.goal], [P2, C_NEXT, D.jan, B('março', 'March')]];
  const projProps = [{ k: B('Estado', 'Status'), v: C_NOW }, { k: B('Próxima verificação', 'Next check'), v: D.w1 }, { k: B('Meta', 'Target'), v: D.goal }];
  const CA = [{ t: B('Nota diária', 'Daily note'), c: '#8b8f98' }, { t: B('Projeto', 'Project'), c: '#4b7bec' }, { t: B('Pessoa', 'Person'), c: '#e08a2e' }, { t: B('Reunião', 'Meeting'), c: '#3fa37b' }];
  const caTypes = i => CA.map((x, j) => ({ ...x, on: i === j }));
  const caPin = on => [{ t: B('Projetos', 'Projects'), c: '#4b7bec', on }];
  const jpBooks = on => [B('Entrada', 'Inbox'), B('Projetos', 'Projects'), B('Pessoas', 'People'), B('Reuniões', 'Meetings'), B('Referência', 'Reference'), B('Arquivo', 'Archive')].map((t, i) => ({ t, on: i === on }));
  const jpTags = [B('estado-agora', 'status-now'), B('estado-a-seguir', 'status-next'), B('estado-pausa', 'status-hold')];
  const obFiles = on => [{ t: B('Diário', 'Daily'), dir: 1 }, { t: '2026-11-23.md', d: 1, on: on === 0 }, { t: B('Pessoas', 'People'), dir: 1 }, { t: 'Marta.md', d: 1 }, { t: B('Projetos', 'Projects'), dir: 1 }, { t: B('Mudança de escritório.md', 'Office move.md'), d: 1, on: on === 1 }, { t: B('Site novo.md', 'New website.md'), d: 1 }, { t: B('Projetos.base', 'Projects.base'), on: on === 2 }];
  const JQ = { proj: B('notebook:Projetos iscompleted:0 -due:day+7', 'notebook:Projects iscompleted:0 -due:day+7'), old: B('notebook:Referência -created:day-35', 'notebook:Reference -created:day-35') };

  const K = { cap: B('Capturar', 'Capture'), sort: B('Tratar', 'Sort'), proj: B('3. Projetos a rever', '3. Projects to check'), fresh: B('4. Notas novas', '4. New notes'), old: B('5. Notas antigas', '5. Old notes') }; /* o número é o passo da revisão de sexta */

  const APPS = {
    notion: {
      info: B('base de dados "Notas"', '"Notes" database'), rec: B('bases "Projetos" e "Pessoas"', '"Projects" and "People" databases'),
      note: B('Uma página nova na base Notas, só com o título. No telemóvel, um atalho no ecrã inicial abre essa base.', 'A new page in the Notes database, with just a title. On your phone, a home-screen shortcut opens that database.'),
      fiche: B('Preenche o campo Projeto da nota e marca-a como tratada: aparece logo na ficha do projeto.', 'Fill in the note’s Project field and mark it as sorted: it shows up on the project page right away.'),
      proj: B('Abre a base Projetos, ordenada por Próxima verificação: as datas que já passaram estão no topo.', 'Open the Projects database, sorted by Next check: dates that have passed are at the top.'),
      fresh: B('Abre a vista "Por tratar" da base Notas e trata cada linha.', 'Open the "To sort" view of the Notes database and deal with each line.'),
      old: B('Abre a vista "Mais antigas primeiro" e olha para as de há um mês ou mais.', 'Open the "Oldest first" view and look at those from a month ago or more.'),
      mocks: {
        inbox: { kind: 'notion', icon: '📥', title: B('Notas', 'Notes'), db: { views: [B('Por tratar', 'To sort'), B('Mais antigas primeiro', 'Oldest first')], cols: [B('Nota', 'Note'), B('Projeto', 'Project'), B('Tratada', 'Sorted'), B('Criada', 'Created')],
          rows: [[N.senhorio, '', { cb: 0 }, B('23 nov', '23 Nov')], [N.marta, '', { cb: 0 }, B('23 nov', '23 Nov')], [N.sala, '', { cb: 0 }, B('25 nov', '25 Nov')], [N.faturas, '', { cb: 0 }, B('26 nov', '26 Nov')], [N.cafe, '', { cb: 0 }, B('26 nov', '26 Nov')]] } },
        project: { kind: 'notion', path: [B('Projetos', 'Projects')], title: P1, props: projProps, blocks: [{ p: GOAL }, { h: B('Decisões', 'Decisions') }, { li: FLOOR }],
          db: { views: [B('Notas deste projeto', 'Notes on this project')], cols: [B('Nota', 'Note'), B('Criada', 'Created')], rows: [[N.sala, B('25 nov', '25 Nov')], [MOVERS, B('18 nov', '18 Nov')]] } },
        list: { kind: 'notion', icon: '📁', title: B('Projetos', 'Projects'), db: { views: [B('Próxima verificação', 'Next check'), B('Por estado', 'By status')], cols: projCols, rows: projRows } },
      },
      setup: [
        B('Cria a base **Projetos** com os campos Estado, Próxima verificação e Meta. Ordena-a por Próxima verificação.', 'Create the **Projects** database with the fields Status, Next check and Target. Sort it by Next check.'),
        B('Cria a base **Notas** com os campos Projeto (relação com Projetos), Tratada (caixa) e Criada em.', 'Create the **Notes** database with the fields Project (a relation to Projects), Sorted (checkbox) and Created time.'),
        B('Nas Notas, faz duas vistas: **Por tratar** (Tratada desligada) e **Mais antigas primeiro**.', 'In Notes, make two views: **To sort** (Sorted is off) and **Oldest first**.'),
        B('Cria a base **Pessoas**, só com o nome: uma ficha por pessoa com quem falas todas as semanas.', 'Create the **People** database, with just a name: one page per person you talk to every week.'),
        B('Põe Notas e Projetos nos favoritos e um atalho para Notas no telemóvel.', 'Add Notes and Projects to your favourites, and a shortcut to Notes on your phone.'),
      ],
      limits: [B('Sem internet, só contas com as páginas que marcaste como disponíveis offline, em cada aparelho.', 'Without internet, you can only count on the pages you marked as available offline, on each device.'),
        B('É fácil passar mais tempo a montar do que a usar. Três bases chegam.', 'It is easy to spend more time building than using. Three databases are enough.')],
      sheet: [[K.cap, B('página nova em Notas, só com o título', 'new page in Notes, title only')], [K.sort, B('campo Projeto + caixa Tratada', 'Project field + Sorted checkbox')], [K.proj, B('base Projetos, por Próxima verificação', 'Projects database, by Next check')], [K.fresh, B('vista "Por tratar"', '"To sort" view')], [K.old, B('vista "Mais antigas primeiro"', '"Oldest first" view')]],
    },

    obsidian: {
      info: B('nota diária', 'daily note'), rec: B('pastas "Projetos" e "Pessoas"', '"Projects" and "People" folders'),
      note: B('Uma linha na nota diária. Abre-se com um clique e, se ainda não existir, é criada.', 'One line in the daily note. It opens with one click and is created if it does not exist yet.'),
      fiche: B('Junta à linha uma ligação para o projeto, entre [[ ]]: passa a aparecer nos links inversos da ficha.', 'Add a link to the project to the line, inside [[ ]]: it now shows up in the project page’s backlinks.'),
      proj: B('Abre Projetos.base, ordenada por "verificar": as datas que já passaram estão no topo.', 'Open Projects.base, sorted by "check": dates that have passed are at the top.'),
      fresh: B('Abre as notas diárias da semana, uma a uma, e trata cada linha.', 'Open this week’s daily notes, one by one, and deal with each line.'),
      old: B('Abre as notas diárias de há cinco semanas e vê o que ficou sem ligação.', 'Open the daily notes from five weeks ago and see what was left without a link.'),
      mocks: {
        inbox: { kind: 'obsidian', tab: '2026-11-23.md', files: obFiles(0), md: ['# 2026-11-23', li(N.senhorio), li(N.marta)] },
        project: { kind: 'obsidian', tab: B('Mudança de escritório.md', 'Office move.md'), files: obFiles(1), md: [B('estado: agora', 'status: now'), B('verificar: 2026-12-04', 'check: 2026-12-04'), B('meta: 2027-01-29', 'target: 2027-01-29'), '---', B('# Mudança de escritório', '# Office move'), GOAL, B('## Decisões', '## Decisions'), li(FLOOR)],
          back: [B('[[2026-11-25]] ' + N.sala.pt, '[[2026-11-25]] ' + N.sala.en), B('[[2026-11-18]] ' + MOVERS.pt, '[[2026-11-18]] ' + MOVERS.en)] },
        list: { kind: 'obsidian', tab: B('Projetos.base', 'Projects.base'), files: obFiles(2), table: { cols: [B('ficheiro', 'file'), B('estado', 'status'), B('verificar', 'check'), B('meta', 'target')], rows: [[bl(P3), B('pausa', 'hold'), '2026-11-26', '—'], [bl(P1), B('agora', 'now'), '2026-12-04', '2027-01-29'], [bl(P2), B('a seguir', 'next'), '2027-01-15', '2027-03-31']] } },
      },
      setup: [
        B('Liga o plugin de base **Notas diárias** e escolhe a pasta Diário.', 'Turn on the core plugin **Daily notes** and choose the Daily folder.'),
        B('Cria as pastas **Projetos**, **Pessoas** e **Arquivo**.', 'Create the folders **Projects**, **People** and **Archive**.'),
        B('Faz um modelo de projeto com três propriedades: estado, verificar e meta.', 'Make a project template with three properties: status, check and target.'),
        B('Cria **Projetos.base** com o plugin de base Bases: uma tabela da pasta Projetos, ordenada por "verificar".', 'Create **Projects.base** with the core plugin Bases: a table of the Projects folder, sorted by "check".'),
        B('Mostra o painel **Links inversos** e fixa Projetos.base.', 'Show the **Backlinks** panel and pin Projects.base.'),
      ],
      limits: [B('Passar notas entre computador e telemóvel não vem montado: usas o Obsidian Sync, que é pago, ou outro serviço à tua escolha.', 'Syncing notes between computer and phone is not set up for you: use Obsidian Sync, which is paid, or another service of your choice.'),
        B('Há centenas de plugins, e é fácil perder tardes com eles. Aqui só se usam os que vêm com a app.', 'There are hundreds of plugins, and it is easy to lose afternoons to them. This system only uses the ones that come with the app.')],
      sheet: [[K.cap, B('uma linha na nota diária', 'one line in the daily note')], [K.sort, B('juntar [[Nome do projeto]] à linha', 'add [[Project name]] to the line')], [K.proj, B('Projetos.base, por "verificar"', 'Projects.base, by "check"')], [K.fresh, B('notas diárias desta semana', 'this week’s daily notes')], [K.old, B('notas diárias de há 5 semanas', 'daily notes from 5 weeks ago')]],
    },

    capacities: {
      info: B('nota diária', 'daily note'), rec: B('objetos "Projeto" e "Pessoa"', '"Project" and "Person" objects'),
      note: B('Uma linha na nota diária. Cada dia do calendário tem a sua.', 'One line in the daily note. Every day in the calendar has its own.'),
      fiche: B('Escreve @ e o nome do projeto no fim da linha: a nota aparece nas ligações de entrada desse projeto.', 'Type @ and the project name at the end of the line: the note shows up in that project’s backlinks.'),
      proj: B('Abre o tipo Projeto, ordenado por Próxima verificação: as datas que já passaram estão no topo.', 'Open the Project type, sorted by Next check: dates that have passed are at the top.'),
      fresh: B('Percorre no calendário os dias desta semana e trata cada linha.', 'Go through this week’s days in the calendar and deal with each line.'),
      old: B('No calendário, recua cinco semanas e vê o que ficou sem ligação.', 'In the calendar, go back five weeks and see what was left without a link.'),
      mocks: {
        inbox: { kind: 'capacities', pins: caPin(), types: caTypes(0), type: CA[0], title: B('Segunda, 23 de novembro', 'Monday, 23 November'), blocks: [{ li: N.senhorio }, { li: N.marta }] },
        project: { kind: 'capacities', pins: caPin(), types: caTypes(1), type: CA[1], title: P1, props: projProps, blocks: [{ p: GOAL }, { h: B('Decisões', 'Decisions') }, { li: FLOOR }],
          back: [B('**25 nov** · ' + N.sala.pt, '**25 Nov** · ' + N.sala.en), B('**18 nov** · ' + MOVERS.pt, '**18 Nov** · ' + MOVERS.en)] },
        list: { kind: 'capacities', pins: caPin(1), types: caTypes(), type: CA[1], title: B('Projetos', 'Projects'), db: { views: [B('Por próxima verificação', 'By next check')], cols: projCols, rows: projRows } },
      },
      setup: [
        B('Cria o tipo de objeto **Projeto** com Estado, Próxima verificação e Meta.', 'Create the object type **Project** with Status, Next check and Target.'),
        B('No painel desse tipo, ordena por Próxima verificação e esconde os projetos feitos.', 'In that type’s dashboard, sort by Next check and hide finished projects.'),
        B('Cria o tipo **Pessoa** para quem falas todas as semanas.', 'Create the **Person** type for people you talk to every week.'),
        B('Fixa Projetos na barra lateral e instala a app no telemóvel.', 'Pin Projects to the sidebar and install the app on your phone.'),
        B('Para experimentar, escreve uma linha na nota de hoje e liga-a a um projeto com @.', 'To try it out, write a line in today’s note and link it to a project with @.'),
      ],
      limits: [B('As pesquisas guardadas, as tarefas e a ligação ao calendário só existem no plano pago. Este sistema não precisa delas.', 'Saved queries, tasks and the calendar connection are only in the paid plan. This system does not need them.'),
        B('As notas vivem na nuvem da app, não em ficheiros teus. Faz uma exportação de vez em quando.', 'Your notes live in the app’s cloud, not in files of your own. Export them now and then.')],
      sheet: [[K.cap, B('uma linha na nota diária', 'one line in the daily note')], [K.sort, B('@ e o nome do projeto na linha', '@ and the project name on the line')], [K.proj, B('tipo Projeto, por Próxima verificação', 'Project type, by Next check')], [K.fresh, B('dias desta semana, no calendário', 'this week’s days, in the calendar')], [K.old, B('recuar 5 semanas no calendário', 'go back 5 weeks in the calendar')]],
    },

    joplin: {
      info: B('caderno "Entrada"', '"Inbox" notebook'), rec: B('cadernos "Projetos" e "Pessoas"', '"Projects" and "People" notebooks'),
      note: B('Uma nota nova no caderno Entrada, só com o título. Uma nota por assunto evita conflitos entre aparelhos.', 'A new note in the Inbox notebook, with just a title. One note per topic avoids conflicts between devices.'),
      fiche: B('Uma decisão passa para a ficha do projeto. O que é só para consulta vai para Referência, com o nome do projeto entre parênteses no título.', 'A decision moves to the project page. Anything just for looking up goes to Reference, with the project name in brackets in the title.'),
      proj: B('Cada projeto é uma nota do tipo tarefa e o alarme é a próxima verificação. Esta pesquisa mostra as que já passaram, as dos próximos 7 dias e os projetos que ainda não têm alarme:', 'Each project is a to-do note and its alarm is the next check. This search shows those that have passed, those in the next 7 days and projects with no alarm yet:'), projQ: JQ.proj,
      fresh: B('Abre o caderno Entrada e trata cada nota. No fim, fica vazio.', 'Open the Inbox notebook and deal with each note. It ends up empty.'),
      old: B('Pesquisa as notas de Referência com mais de cinco semanas:', 'Search for Reference notes older than five weeks:'), oldQ: JQ.old,
      mocks: {
        inbox: { kind: 'joplin', focus: 'list', books: jpBooks(0), tags: jpTags, list: [{ t: N.cafe, d: B('26 nov', '26 Nov') }, { t: N.faturas, d: B('26 nov', '26 Nov') }, { t: N.sala, d: B('25 nov', '25 Nov') }, { t: N.marta, d: B('23 nov', '23 Nov') }, { t: N.senhorio, d: B('23 nov', '23 Nov') }] },
        project: { kind: 'joplin', books: jpBooks(1), tags: jpTags, list: [{ t: P3, todo: 1, d: D.past, over: 1 }, { t: P1, todo: 1, d: D.w1, on: 1 }, { t: P2, todo: 1, d: D.jan }], title: P1, meta: [B('Alarme: 4 dez', 'Alarm: 4 Dec'), B('estado-agora', 'status-now')],
          md: [GOAL, B('Meta: 29 jan', 'Target: 29 Jan'), B('## Decisões', '## Decisions'), B('- 25 nov: a sala grande fica para reuniões', '- 25 Nov: the big room is for meetings'), li(FLOOR)] },
        list: { kind: 'joplin', focus: 'list', books: jpBooks(1), tags: jpTags, find: JQ.proj, list: [{ t: P3, todo: 1, d: B('26 nov · estado-pausa', '26 Nov · status-hold'), over: 1 }, { t: P1, todo: 1, d: B('4 dez · estado-agora', '4 Dec · status-now') }] },
      },
      setup: [
        B('Liga a sincronização com o **Dropbox** no computador e espera que acabe. Só depois a ligas no telemóvel.', 'Turn on sync with **Dropbox** on your computer and wait for it to finish. Only then turn it on on your phone.'),
        B('Se queres encriptar, faz isso agora, com a app vazia: ativa num só aparelho e sincroniza os outros a seguir.', 'If you want encryption, do it now, while the app is empty: turn it on on one device only, then sync the others.'),
        B('Cria os cadernos **Entrada**, **Projetos**, **Pessoas**, **Reuniões**, **Referência** e **Arquivo**. Usa estes nomes, com os acentos: as pesquisas dependem deles.', 'Create the notebooks **Inbox**, **Projects**, **People**, **Meetings**, **Reference** and **Archive**. Keep these exact names: the searches depend on them.'),
        B('Cria cada projeto como nota do tipo **tarefa**: o alarme é a próxima verificação e uma etiqueta (estado-agora, estado-a-seguir, estado-pausa) diz o estado.', 'Create each project as a **to-do** note: the alarm is the next check and a tag (status-now, status-next, status-hold) shows the status.'),
        B('Escreve uma nota em cada aparelho e confirma que aparece no outro.', 'Write a note on each device and check that it shows up on the other.'),
      ],
      limits: [B('Não há tabelas com campos, como no Notion: o estado vive em etiquetas e a data no alarme.', 'There are no tables with fields, as in Notion: status lives in tags and the date in the alarm.'),
        B('Se mudares a mesma nota em dois aparelhos sem sincronizar, uma das versões vai para um caderno de conflitos. Sincroniza antes de escrever e ao sair.', 'If you change the same note on two devices without syncing, one version goes to a conflicts notebook. Sync before you write and when you leave.'),
        B('A cópia de segurança é contigo: exporta tudo em JEX uma vez por mês.', 'Backups are up to you: export everything as JEX once a month.')],
      sheet: [[K.cap, B('nota nova na Entrada, só com o título', 'new note in Inbox, title only')], [K.sort, B('para a ficha do projeto, ou Referência com (Projeto) no título', 'to the project page, or Reference with (Project) in the title')], [K.proj, JQ.proj, 1], [K.fresh, B('caderno Entrada', 'Inbox notebook')], [K.old, JQ.old, 1], [B('Sempre', 'Always'), B('sincronizar antes de escrever e ao sair', 'sync before writing and when you leave')]],
    },
  };

  /* ── revisão semanal: `app` = o passo tem uma linha própria em cada app ── */
  const REVIEW = [
    { m: 3, t: B('Tarefas', 'Tasks'), d: B('Abre o filtro "Esta semana" no Todoist. Risca o que está feito, apaga o que já não importa e muda a data do resto. Se sobrarem mais de 15, são de mais: adia algumas.', 'Open the "This week" filter in Todoist. Tick what is done, delete what no longer matters and reschedule the rest. If more than 15 are left, that is too many: postpone some.') },
    { m: 2, t: B('Respostas em falta', 'Missing replies'), d: B('Abre o filtro "Insistir". Quem ainda não respondeu? Manda já a mensagem ou escolhe outro dia.', 'Open the "Chase" filter. Who has not replied yet? Send the message now or pick another day.') },
    { m: 3, t: B('Projetos', 'Projects'), app: 'proj', d: B('Cada projeto "Agora" precisa de uma tarefa no Todoist ou de uma data futura para o voltares a ver.', 'Every "Now" project needs a task in Todoist or a future date for another look.') },
    { m: 4, t: B('Notas novas', 'New notes'), app: 'fresh', d: B('Para cada uma: fazer, guardar, juntar, promover ou deitar fora.', 'For each one: do, keep, add, promote or throw away.') },
    { m: 3, t: B('Notas antigas', 'Old notes'), app: 'old', d: B('Com um mês de distância, vê-se bem o que interessa. Apaga o resto.', 'A month later, it is easy to see what matters. Delete the rest.') },
    { m: 3, t: B('Próxima semana', 'Next week'), d: B('Escolhe o mais importante e marca pelo menos 30 minutos para isso no calendário.', 'Choose what matters most and block at least 30 minutes for it in your calendar.') },
    { m: 2, t: B('Fechar', 'Close'), d: B('Conclui a tarefa "Revisão semanal". Volta sozinha na próxima sexta.', 'Complete the "Weekly review" task. It comes back by itself next Friday.') },
  ];

  return { APPS, DEST, SYMB, REVIEW, Q7, QC, M_TASKS, day };
})();
