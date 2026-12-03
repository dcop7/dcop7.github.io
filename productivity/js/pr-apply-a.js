/* ══════════════════════════════════════════════════════════════════
   Diogo Productivity — conceitos: porque funciona + como aplicar (A)
   ──────────────────────────────────────────────────────────────────
   Para cada conceito: why (o mecanismo — porque funciona; nos mitos,
   porque parece verdade) e t { paper|tasks|notion|obsidian|calendar }
   (como o aplicar em cada ferramenta — só nas que fazem sentido).
   Só funcionalidades básicas e estáveis das apps (listas, etiquetas,
   filtros, datas recorrentes, bases de dados, ligações, modelos).
   ══════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  const B = (pt, en) => ({ pt, en });
  const A = {
    capturar: {
      why: B('A memória de trabalho guarda poucas coisas de cada vez. Tarefas por fazer que ficam só na cabeça voltam a aparecer a meio de outras coisas; quando estão escritas num sítio de confiança, a cabeça deixa de as vigiar.', 'Working memory holds only a few things at once. Unfinished tasks kept only in your head keep popping up in the middle of other things; once they are written down somewhere you trust, your mind stops watching them.'),
      t: { paper: B('Um caderno pequeno sempre contigo: uma linha por coisa, sem arrumar. Risca quando passar para o sítio certo.', 'A small notebook always with you: one line per item, no sorting. Cross it out once it has moved to the right place.'),
           tasks: B('Tudo vai para a Entrada com a adição rápida (ou por voz, no telemóvel). Arrumas em projetos e datas só quando esvazias a Entrada.', 'Everything goes to the Inbox via quick add (or voice, on the phone). Sort into projects and dates only when you empty the Inbox.'),
           notion: B('Uma base de dados "Entrada" com só um título e a data de criação; um atalho no telemóvel para criar uma página nova lá.', 'An "Inbox" database with just a title and created date; a phone shortcut to add a new page to it.'),
           obsidian: B('Uma nota "Entrada" (ou a nota diária) onde escreves tudo numa lista; arrumas depois em notas próprias.', 'An "Inbox" note (or the daily note) where you write everything as a list; file it into proper notes later.') } },
    'dois-min-gtd': {
      why: B('Cada item guardado tem um custo fixo: escrevê-lo, arrumá-lo, voltar a lê-lo e lembrar-te do contexto. Para coisas muito curtas, esse custo é maior do que fazê-las logo.', 'Every stored item has a fixed cost: writing it, filing it, reading it again and recalling its context. For very short things, that cost is higher than just doing them.'),
      t: { paper: B('Ao esvaziar a caixa, risca de imediato o que fizeste na hora; só passa para a lista o que demora mais.', 'When emptying your inbox, cross off right away what you did on the spot; only what takes longer goes onto the list.'),
           tasks: B('Ao processar a Entrada, conclui logo as tarefas de menos de 2 minutos em vez de lhes dar data.', 'While processing the Inbox, complete tasks under 2 minutes right away instead of giving them a date.') } },
    'proxima-acao': {
      why: B('Um item vago ("IRS") obriga-te a pensar o que fazer cada vez que o lês, e isso dá vontade de passar à frente. Uma ação física e concreta não pede decisão: basta fazê-la.', 'A vague item ("taxes") makes you think about what to do every time you read it, which makes you skip it. A concrete physical action needs no decision: you just do it.'),
      t: { paper: B('Na lista, escreve sempre com verbo no início ("Ligar…", "Enviar…"). Se o item não tem verbo, ainda não está pronto.', 'On your list, always start with a verb ("Call…", "Send…"). If an item has no verb, it is not ready yet.'),
           tasks: B('Cada projeto tem pelo menos uma tarefa com verbo e sem data; um filtro com os projetos sem tarefas mostra o que está parado.', 'Every project has at least one task starting with a verb; reviewing projects with no open task shows what is stuck.'),
           notion: B('Na base de dados de projetos, uma propriedade de texto "Próxima ação" que preenches sempre que acabas uma.', 'In your projects database, a text property "Next action" that you fill in every time you finish one.'),
           obsidian: B('No topo de cada nota de projeto, uma linha "Próxima ação: - [ ] …" que atualizas quando a riscas.', 'At the top of each project note, a line "Next action: - [ ] …" that you update when you tick it.') } },
    'revisao-semanal': {
      why: B('Qualquer sistema se desarruma com o uso: entram coisas, mudam prioridades, projetos param. Uma hora fixa por semana repõe a confiança no sistema — e é essa confiança que te deixa largar as coisas da cabeça.', 'Any system gets messy with use: things come in, priorities change, projects stall. A fixed slot each week restores your trust in the system — and that trust is what lets you let go of things.'),
      t: { paper: B('Uma página fixa com a lista da revisão (esvaziar, projetos, calendário, 3 prioridades) que segues de cima a baixo.', 'A fixed page with the review checklist (empty, projects, calendar, 3 priorities) that you follow top to bottom.'),
           tasks: B('Uma tarefa recorrente "Revisão semanal" todas as sextas, com a lista de passos na descrição ou como subtarefas.', 'A recurring task "Weekly review" every Friday, with the checklist in its description or as sub-tasks.'),
           notion: B('Um modelo de página "Revisão" com as perguntas e vistas ligadas aos projetos ativos e às tarefas atrasadas.', 'A "Review" page template with the questions and linked views of active projects and overdue tasks.'),
           calendar: B('Um evento repetido de 30 a 60 minutos, à mesma hora, tratado como uma reunião contigo.', 'A recurring 30–60 minute event at the same time, treated like a meeting with yourself.') } },
    gtd: {
      why: B('Junta várias ideias que, sozinhas, ajudam: tirar tudo da cabeça, transformar o vago em ações, guardar cada coisa onde a vais procurar e rever com regularidade. O método completo é pesado; muita gente fica com as partes que lhe servem.', 'It combines several ideas that help on their own: get everything out of your head, turn vague items into actions, keep each thing where you will look for it, and review regularly. The full method is heavy; many people keep the parts that work for them.'),
      t: { paper: B('Um caderno com secções fixas: Entrada, Ações, À espera, Algum dia — e o calendário à parte.', 'A notebook with fixed sections: Inbox, Actions, Waiting for, Someday — with the calendar separate.'),
           tasks: B('Entrada + um projeto por projeto real + etiquetas para contextos e "à espera"; o calendário fica para compromissos com hora.', 'Inbox + one project per real project + labels for contexts and "waiting"; the calendar holds only timed commitments.'),
           notion: B('Duas bases de dados ligadas (Projetos e Ações) com vistas: Entrada, Próximas ações por contexto, À espera, Algum dia.', 'Two linked databases (Projects and Actions) with views: Inbox, Next actions by context, Waiting for, Someday.') } },
    contextos: {
      why: B('Poupa decisões: em vez de releres a lista toda e descartares o que não dá para fazer ali, vês só o que é possível no sítio e com as ferramentas que tens.', 'It saves decisions: instead of rereading the whole list and dismissing what you cannot do there, you see only what is possible where you are and with what you have.'),
      t: { paper: B('Uma página por contexto (@casa, @rua, @computador); cada ação vai logo para a página certa.', 'One page per context (@home, @errands, @computer); each action goes straight onto the right page.'),
           tasks: B('Uma etiqueta por contexto (@casa, @rua) e um filtro guardado para cada uma, juntando "hoje" se quiseres.', 'One label per context (@home, @errands) and a saved filter for each, combined with "today" if you like.'),
           notion: B('Uma propriedade de seleção "Contexto" e uma vista agrupada por ela.', 'A select property "Context" and a view grouped by it.') } },
    'algum-dia': {
      why: B('Uma lista de tarefas cheia de coisas que não vais fazer tão cedo cansa e esconde o que importa. Mudá-las para outra lista tira-as do caminho sem a ansiedade de as perder.', 'A task list full of things you will not do soon is tiring and hides what matters. Moving them to another list gets them out of the way without the worry of losing them.'),
      t: { paper: B('Uma página no fim do caderno chamada "Algum dia"; na migração mensal, decides o que sobe.', 'A page at the back of the notebook called "Someday"; at the monthly migration, decide what moves up.'),
           tasks: B('Um projeto "Algum dia" sem datas; uma tarefa recorrente mensal "Rever Algum dia".', 'A "Someday" project with no dates; a monthly recurring task "Review Someday".'),
           notion: B('Na base de projetos, um estado "Algum dia" que fica fora das vistas do dia a dia.', 'In the projects database, a "Someday" status that stays out of the everyday views.'),
           obsidian: B('Uma nota "Algum dia" com uma lista de ligações para ideias; promove-as a projeto quando for altura.', 'A "Someday" note with a list of links to ideas; promote them to projects when the time comes.') } },
    para: {
      why: B('Organizar por assunto obriga a decidir "onde é que isto encaixa" e cria pastas que nunca abres. Organizar pelo uso que vais dar põe à frente o que está ativo e manda o resto para trás.', 'Organising by topic forces you to decide "where does this fit" and creates folders you never open. Organising by how you will use it puts what is active up front and moves the rest back.'),
      t: { notion: B('Uma página por categoria (Projetos, Áreas, Recursos, Arquivo) ou uma base de dados com uma propriedade "PARA".', 'One page per category (Projects, Areas, Resources, Archive) or one database with a "PARA" property.'),
           obsidian: B('Quatro pastas numeradas: 1 Projetos, 2 Áreas, 3 Recursos, 4 Arquivo. Ao acabar um projeto, arrasta a pasta para o Arquivo.', 'Four numbered folders: 1 Projects, 2 Areas, 3 Resources, 4 Archive. When a project ends, drag its folder to Archive.'),
           paper: B('No computador e em papel: as mesmas quatro pastas para ficheiros e dossiês, com a mesma regra.', 'On your computer and on paper: the same four folders for files and binders, with the same rule.') } },
    zettelkasten: {
      why: B('Reescrever por palavras tuas obriga a perceber, e isso ajuda a lembrar. Ligar uma ideia nova às que já tens faz aparecer relações que não verias com notas soltas.', 'Rewriting in your own words forces you to understand, which helps you remember. Linking a new idea to the ones you already have reveals connections you would not see in loose notes.'),
      t: { obsidian: B('Uma nota por ideia, com um título que é uma frase; ligações [[assim]] para notas relacionadas e a fonte no fim.', 'One note per idea, titled with a sentence; [[links]] to related notes and the source at the end.'),
           paper: B('Fichas A6 numeradas (1, 1a, 1b, 2…): cada ficha remete para outras pelo número, como Luhmann fazia.', 'Numbered A6 index cards (1, 1a, 1b, 2…): each card points to others by number, as Luhmann did.'),
           notion: B('Uma base de dados "Ideias" com uma relação para ela própria ("Liga-se a") e outra para "Fontes".', 'An "Ideas" database with a relation to itself ("Links to") and another to "Sources".') } },
    bujo: {
      why: B('Copiar à mão as tarefas abertas é trabalhoso de propósito: obriga a perguntar se ainda valem o esforço. O que não merece ser reescrito, risca-se.', 'Copying open tasks by hand is deliberately tedious: it makes you ask whether they are still worth it. What is not worth rewriting gets crossed out.'),
      t: { paper: B('Um caderno de pontos com índice, registo do mês e registo diário; os símbolos • ○ – × > e a migração no fim do mês.', 'A dotted notebook with an index, monthly log and daily log; the symbols • ○ – × > and migration at the end of the month.'),
           obsidian: B('A nota diária como registo rápido com os mesmos símbolos; no fim do mês, copias à mão as tarefas abertas para a nota do mês seguinte.', 'The daily note as a rapid log with the same symbols; at month end, copy open tasks by hand into next month’s note.') } },
    'inbox-zero': {
      why: B('Ver o e-mail aos bocados interrompe o trabalho e deixa decisões a meio. Processar em lotes, com uma decisão por mensagem, troca muitas interrupções por um bloco curto.', 'Checking email in bits interrupts your work and leaves decisions half-made. Processing in batches, with one decision per message, swaps many interruptions for one short block.'),
      t: { tasks: B('Reencaminha ou guarda como tarefa os e-mails que exigem trabalho (muitas apps de tarefas têm um endereço ou extensão para isso) e arquiva o e-mail.', 'Forward or save as a task any email that needs work (many task apps offer an address or extension for this) and archive the email.'),
           calendar: B('Dois ou três blocos fixos de "e-mail" por dia; fora deles, o programa de e-mail fica fechado.', 'Two or three fixed "email" blocks a day; outside them, your email app stays closed.') } },
    checklists: {
      why: B('Quem sabe fazer uma tarefa de cor salta passos quando está cansado, com pressa ou é interrompido. A lista não ensina nada: apanha os esquecimentos.', 'People who know a task by heart skip steps when tired, rushed or interrupted. The checklist teaches nothing: it catches the slips.'),
      t: { paper: B('Uma lista plastificada ou colada onde a tarefa acontece (porta da rua, secretária, mala).', 'A laminated or taped-up list where the task happens (front door, desk, suitcase).'),
           tasks: B('Um projeto modelo com as subtarefas, que duplicas cada vez; ou uma tarefa recorrente com os passos como subtarefas.', 'A template project with the sub-tasks that you duplicate each time; or a recurring task with the steps as sub-tasks.'),
           notion: B('Um modelo de página com caixas de verificação que crias com um clique em cada nova ocorrência.', 'A page template with checkboxes that you create with one click for each new occurrence.'),
           obsidian: B('Uma nota-modelo com "- [ ]" que inseres com o plugin Modelos (Templates).', 'A template note with "- [ ]" items that you insert with the core Templates plugin.') } },
    kanban: {
      why: B('Começar muitas coisas dá sensação de progresso, mas atrasa todas. Limitar o que está "a fazer" obriga a acabar antes de começar a próxima, e o quadro mostra logo onde as coisas encravam.', 'Starting many things feels like progress but delays them all. Limiting what is "doing" forces you to finish before starting the next, and the board shows at once where things get stuck.'),
      t: { paper: B('Três colunas na parede ou numa folha A3 com post-its; só cabem 3 post-its na coluna do meio.', 'Three columns on a wall or A3 sheet with sticky notes; only 3 fit in the middle column.'),
           tasks: B('Num projeto, a vista em quadro com as secções Por fazer / A fazer / Feito.', 'In a project, the board view with the sections To do / Doing / Done.'),
           notion: B('Uma base de dados com uma propriedade "Estado" e a vista em quadro agrupada por ela.', 'A database with a "Status" property and a board view grouped by it.') } },
    'time-blocking': {
      why: B('Uma lista não diz quando nem quanto tempo cada coisa leva, e por isso cabe sempre mais do que o dia tem. Pôr as tarefas no calendário obriga a ver que o tempo acaba e protege o trabalho importante das interrupções.', 'A list does not say when or how long each thing takes, so it always holds more than the day has. Putting tasks on the calendar makes you see that time runs out and protects important work from interruptions.'),
      t: { calendar: B('Eventos com o nome da tarefa (não "trabalho") e uma cor para trabalho profundo; reorganiza arrastando quando o dia muda.', 'Events named after the task (not "work") and a colour for deep work; rearrange by dragging when the day changes.'),
           paper: B('Uma coluna com as horas do dia à esquerda da página; desenha os blocos a lápis para poderes refazer.', 'A column with the hours of the day on the left of the page; draw blocks in pencil so you can redo them.'),
           tasks: B('Dá hora às 3 tarefas principais; se a app se liga ao calendário, elas aparecem como blocos.', 'Give your top 3 tasks a time; if the app syncs with your calendar, they show up as blocks.') } },
    timeboxing: {
      why: B('Um limite de tempo fixo transforma "acabar perfeito" em "fazer o melhor possível em X minutos". Funciona como um objetivo claro e corta o perfeccionismo e a dispersão.', 'A fixed time limit turns "finish perfectly" into "do the best you can in X minutes". It works as a clear goal and cuts perfectionism and drift.'),
      t: { calendar: B('Um evento com início e fim para a tarefa; quando acaba, decides se marcas outra caixa.', 'An event with a start and end for the task; when it ends, decide whether to book another box.'),
           tasks: B('Põe a duração no nome ("Rever relatório · 45 min") ou numa etiqueta de tempo (@15m, @45m).', 'Put the duration in the name ("Review report · 45 min") or a time label (@15m, @45m).'),
           paper: B('Escreve a caixa ao lado da tarefa ("45′") e um temporizador de cozinha à vista.', 'Write the box next to the task ("45′") and keep a kitchen timer in view.') } },
    pomodoro: {
      why: B('Um bloco curto com fim à vista custa menos a começar, e as pausas fixas evitam que te esgotes antes de dares por isso. Contar pomodoros também mostra quanto trabalhaste de facto.', 'A short block with an end in sight is easier to start, and fixed breaks keep you from wearing out before you notice. Counting pomodoros also shows how much you really worked.'),
      t: { paper: B('Ao lado de cada tarefa, desenha um quadrado por pomodoro previsto e risca-os à medida que os fazes.', 'Next to each task, draw one box per planned pomodoro and tick them off as you go.'),
           tasks: B('Uma etiqueta por pomodoro previsto (ex.: @2p) ou o número no nome; regista os feitos num comentário.', 'A label for planned pomodoros (e.g. @2p) or the number in the name; log completed ones in a comment.'),
           notion: B('Uma propriedade numérica "Pomodoros" na base de tarefas para comparar o previsto com o feito.', 'A number property "Pomodoros" in the tasks database to compare planned and done.') } },
    parkinson: {
      why: B('O tempo disponível funciona como um objetivo: com muito tempo, trabalhamos mais devagar e acrescentamos retoques; com um limite concreto, cortamos o supérfluo.', 'The time available works as a goal: with lots of time we work slower and keep polishing; with a concrete limit we cut the extras.'),
      t: { tasks: B('Dá data e hora concretas às tarefas abertas ("hoje às 12h") em vez de "esta semana".', 'Give open-ended tasks a concrete date and time ("today at 12") instead of "this week".'),
           calendar: B('Marca a entrega como evento e o trabalho em blocos que acabam antes dela.', 'Book the delivery as an event and the work in blocks that end before it.') } },
    hofstadter: {
      why: B('Imaginamos o caso em que tudo corre bem e esquecemos as interrupções, os imprevistos e o tempo de arranque. Uma folga explícita e o histórico real corrigem esse otimismo.', 'We picture the case where everything goes right and forget interruptions, surprises and start-up time. An explicit buffer and your real history correct that optimism.'),
      t: { calendar: B('Deixa um bloco livre ("folga") por cada meio dia de trabalho marcado.', 'Leave a free "buffer" block for every half day of booked work.'),
           notion: B('Duas propriedades, "Estimado" e "Real", e uma fórmula com a diferença: ao fim de um mês, sabes o teu fator.', 'Two properties, "Estimated" and "Actual", and a formula for the difference: after a month you know your factor.'),
           paper: B('Escreve a estimativa ao lado da tarefa e o tempo real quando acabas; compara no fim da semana.', 'Write the estimate next to the task and the real time when you finish; compare at the end of the week.') } },
    'falacia-planeamento': {
      why: B('Quando estimamos, olhamos para os pormenores do plano e não para o que costuma acontecer. Comparar com casos passados e partir em pedaços puxa a estimativa para a realidade.', 'When we estimate, we look at the details of the plan, not at what usually happens. Comparing with past cases and breaking the task into pieces pulls the estimate towards reality.'),
      t: { notion: B('Uma base de dados com tarefas acabadas e a duração real; filtra por tipo antes de estimar uma nova.', 'A database of finished tasks with their real duration; filter by type before estimating a new one.'),
           paper: B('Uma página "Quanto demorou" com tarefas típicas e o tempo real; consulta-a antes de prometer prazos.', 'A "How long it took" page with typical tasks and their real time; check it before promising deadlines.'),
           calendar: B('Olha para a semana passada no calendário: quanto tempo levou de facto o que planeaste?', 'Look at last week in your calendar: how long did what you planned actually take?') } },
    batching: {
      why: B('Mudar de tipo de tarefa tem um custo de arranque (abrir a ferramenta, lembrar o contexto). Fazer tarefas parecidas de seguida paga esse custo uma vez só e reduz as interrupções.', 'Switching task types has a start-up cost (open the tool, recall the context). Doing similar tasks in a row pays that cost once and cuts interruptions.'),
      t: { tasks: B('Uma etiqueta por tipo (@chamadas, @recados, @email) e um filtro para cada; abres o filtro no bloco certo.', 'One label per type (@calls, @errands, @email) and a filter for each; open the filter during the right block.'),
           calendar: B('Blocos fixos e repetidos: "Chamadas 11:30", "E-mail 16:00", "Recados sábado".', 'Fixed recurring blocks: "Calls 11:30", "Email 16:00", "Errands Saturday".'),
           paper: B('No topo da página do dia, uma caixa "Para agrupar" onde juntas o pequeno à medida que aparece.', 'At the top of the day’s page, a "To batch" box where you collect small things as they come up.') } },
    'registo-tempo': {
      why: B('A memória do tempo é muito pouco fiável: lembramos o que foi marcante, não o que foi frequente. Registar na hora dá números reais em vez de impressões.', 'Our memory of time is very unreliable: we remember what stood out, not what was frequent. Logging on the spot gives real numbers instead of impressions.'),
      t: { paper: B('Uma grelha com as horas do dia em linhas e os dias da semana em colunas; uma palavra por meia hora.', 'A grid with the hours of the day as rows and the weekdays as columns; one word per half hour.'),
           calendar: B('Num calendário à parte ("Real"), regista o que fizeste por cima do que tinhas planeado.', 'In a separate "Actual" calendar, log what you did on top of what you planned.'),
           notion: B('Uma base de dados com hora, atividade e categoria; uma vista agrupada por categoria soma o tempo.', 'A database with time, activity and category; a view grouped by category adds up the time.') } },
    'nao-da-para-tudo': {
      why: B('Tentar fazer tudo leva a fazer um pouco de tudo e nada até ao fim. Aceitar o limite à partida obriga a escolher de propósito e tira a culpa do que fica de fora.', 'Trying to do everything leads to doing a bit of everything and finishing nothing. Accepting the limit up front forces you to choose on purpose and removes the guilt about what is left out.'),
      t: { paper: B('Uma página com duas colunas: "Escolho fazer" (no máximo 3 projetos) e "Escolho não fazer agora".', 'A page with two columns: "I choose to do" (at most 3 projects) and "I choose not to do now".'),
           calendar: B('Marca primeiro a hora para o que importa; o resto entra no tempo que sobra.', 'Book time for what matters first; everything else fits into what is left.'),
           notion: B('Na base de projetos, uma vista "Ativos" com limite visual de 3 e os outros em "Em espera".', 'In the projects database, an "Active" view limited to 3 and the rest set to "On hold".') } },
    'fecho-do-dia': {
      why: B('Deixar o trabalho a meio sem plano faz a cabeça continuar a pensar nele à noite. Escrever onde ficaste e o próximo passo "estaciona" a tarefa e torna mais fácil desligar e recomeçar.', 'Leaving work unfinished with no plan keeps your mind on it in the evening. Writing where you stopped and the next step "parks" the task, making it easier to switch off and restart.'),
      t: { paper: B('Uma linha no fim da página do dia: "Amanhã começo por…" e, para cada coisa a meio, "a seguir: …".', 'A line at the end of the day’s page: "Tomorrow I start with…" and, for anything half-done, "next: …".'),
           tasks: B('Uma tarefa recorrente às 17:30 "Fechar o dia" com os passos como subtarefas.', 'A recurring 5:30 pm task "Close the day" with the steps as sub-tasks.'),
           obsidian: B('Uma secção "Fecho" no modelo da nota diária, com o que ficou a meio e a primeira tarefa de amanhã.', 'A "Shutdown" section in the daily note template, with what is half-done and tomorrow’s first task.') } },
    eisenhower: {
      why: B('Separa duas perguntas que costumamos misturar: "isto tem prazo?" e "isto importa?". Ao vê-las separadas, o importante sem prazo deixa de ficar sempre para depois.', 'It separates two questions we tend to mix up: "does this have a deadline?" and "does this matter?". Seeing them apart stops important work without a deadline from always being pushed back.'),
      t: { paper: B('Uma folha dividida em quatro quadrantes; passa a lista e escreve cada tarefa no seu quadrado.', 'A sheet divided into four quadrants; go through your list and write each task in its square.'),
           tasks: B('Prioridades como quadrantes: P1 urgente e importante, P2 importante, P3 urgente, P4 o resto; um filtro para P2 sem data.', 'Priorities as quadrants: P1 urgent and important, P2 important, P3 urgent, P4 the rest; a filter for P2 with no date.'),
           notion: B('Duas caixas de verificação, "Urgente" e "Importante", e quatro vistas filtradas — ou uma vista em quadro.', 'Two checkboxes, "Urgent" and "Important", and four filtered views — or one board view.') } },
    'tres-coisas': {
      why: B('Uma lista longa nunca acaba e deixa a sensação de dia falhado. Três resultados claros cabem no dia, são fáceis de lembrar e dão um critério para dizer não ao resto.', 'A long list never ends and leaves you feeling the day failed. Three clear outcomes fit in a day, are easy to remember and give you a reason to say no to the rest.'),
      t: { paper: B('No topo da página do dia, três linhas numeradas — antes de tudo o resto.', 'At the top of the day’s page, three numbered lines — before anything else.'),
           tasks: B('Marca as 3 com prioridade 1 e usa uma vista "Hoje" ordenada por prioridade.', 'Mark the 3 as priority 1 and use a "Today" view sorted by priority.'),
           obsidian: B('Uma secção "3 coisas" no modelo da nota diária, com caixas de verificação.', 'A "3 things" section in the daily note template, with checkboxes.') } },
    'eat-the-frog': {
      why: B('De manhã há menos interrupções e ainda não gastaste atenção em mensagens. Começar pelo mais difícil também tira o peso de o andar a evitar o dia todo.', 'In the morning there are fewer interruptions and you have not yet spent attention on messages. Starting with the hardest thing also removes the weight of avoiding it all day.'),
      t: { tasks: B('Uma etiqueta @sapo numa só tarefa por dia, com hora marcada para o início da manhã.', 'A @frog label on a single task per day, scheduled for early morning.'),
           calendar: B('O primeiro bloco do dia tem o nome do sapo, antes de qualquer reunião.', 'The first block of the day is named after the frog, before any meeting.'),
           paper: B('Na véspera, escreve o sapo no topo da página de amanhã e desenha um círculo à volta.', 'The night before, write the frog at the top of tomorrow’s page and circle it.') } },
    pareto: {
      why: B('Os resultados raramente se distribuem por igual: poucos clientes, tarefas ou hábitos pesam muito. Procurar esses poucos ajuda a pôr o tempo onde rende mais. Os 80/20 são uma imagem, não uma lei.', 'Results are rarely spread evenly: a few clients, tasks or habits weigh a lot. Finding those few helps you put time where it pays most. 80/20 is a picture, not a law.'),
      t: { notion: B('Na base de dados de tarefas ou clientes, uma propriedade "Valor" (1–5); ordena e olha para o topo.', 'In your tasks or clients database, a "Value" property (1–5); sort and look at the top.'),
           paper: B('Lista os itens, dá-lhes um valor e sublinha os poucos que somam a maior parte.', 'List the items, give each a value and underline the few that add up to most of it.') } },
    'ivy-lee': {
      why: B('Decidir na véspera tira a escolha da manhã, quando o e-mail puxa. A ordem fixa e "um de cada vez" impedem saltar entre tarefas, e o limite de 6 obriga a escolher.', 'Deciding the night before removes the choice from the morning, when email pulls at you. The fixed order and "one at a time" stop you jumping between tasks, and the limit of 6 forces you to choose.'),
      t: { paper: B('Um cartão ou post-it com 6 linhas numeradas, escrito ao fim do dia e posto em cima do teclado.', 'A card or sticky note with 6 numbered lines, written at the end of the day and placed on your keyboard.'),
           tasks: B('Ao fim do dia, dá data de amanhã a no máximo 6 tarefas e ordena-as à mão na vista "Hoje".', 'At the end of the day, give at most 6 tasks tomorrow’s date and order them by hand in the "Today" view.') } },
    essencialismo: {
      why: B('Dizer "sim" a um pedido é dizer "não" a outra coisa que já tinhas. Ter um critério alto e uma resposta preparada torna mais fácil recusar sem culpa.', 'Saying "yes" to a request means saying "no" to something you already had. Having a high bar and a ready answer makes it easier to refuse without guilt.'),
      t: { paper: B('Um papel junto ao telefone com a frase de resposta e a pergunta "dá-lhe nota 9 ou mais?".', 'A note by your phone with your stock reply and the question "does it score 9 or more?".'),
           notion: B('Uma lista de compromissos ativos com a nota que lhes deste; antes de aceitar algo novo, olha para ela.', 'A list of active commitments with the score you gave them; look at it before accepting anything new.') } },
    'one-thing': {
      why: B('Nem todas as tarefas valem o mesmo: algumas tornam outras mais fáceis ou desnecessárias. Perguntar qual é essa tarefa obriga a pensar em consequências, não em urgência.', 'Not all tasks are equal: some make others easier or unnecessary. Asking which one that is makes you think about consequences, not urgency.'),
      t: { calendar: B('O primeiro bloco do dia tem o nome da tal coisa.', 'The first block of the day is named after that one thing.'),
           paper: B('Escreve a pergunta no topo da página da semana e a resposta por baixo.', 'Write the question at the top of the week’s page and the answer below.'),
           tasks: B('Uma só tarefa com prioridade máxima por dia; tudo o resto fica abaixo.', 'Only one task with top priority per day; everything else sits below it.') } },
    'circulo-influencia': {
      why: B('Preocuparmo-nos com o que não controlamos gasta energia e não muda nada. Separar as coisas por grau de controlo transforma preocupações em ações — ou em aceitação.', 'Worrying about what you cannot control drains energy and changes nothing. Sorting things by how much you control them turns worries into actions — or into acceptance.'),
      t: { paper: B('Três círculos concêntricos numa folha: controlo, influencio, não depende de mim. Escreve cada preocupação no seu.', 'Three concentric circles on a sheet: control, influence, not up to me. Write each worry in its circle.'),
           obsidian: B('Numa nota, três títulos com as preocupações; das duas primeiras sai uma tarefa "- [ ]".', 'In a note, three headings with your worries; each of the first two yields a "- [ ]" task.') } },
    moscow: {
      why: B('Os projetos crescem porque tudo parece necessário. Obrigar a classificar cada item e deixar por escrito o que não entra protege o essencial e evita discussões a meio.', 'Projects grow because everything seems necessary. Forcing each item into a class and writing down what is out protects the essentials and avoids arguments halfway through.'),
      t: { notion: B('Uma propriedade de seleção M / S / C / W e uma vista em quadro agrupada por ela.', 'A select property M / S / C / W and a board view grouped by it.'),
           tasks: B('Quatro secções no projeto (Must, Should, Could, Won’t) ou etiquetas; trabalhas de cima para baixo.', 'Four sections in the project (Must, Should, Could, Won’t) or labels; work from top to bottom.'),
           paper: B('Quatro colunas numa folha; a coluna W fica à vista para ninguém a reabrir.', 'Four columns on a sheet; the W column stays visible so nobody reopens it.') } },
    'mera-urgencia': {
      why: B('Um prazo a chegar chama a atenção mesmo quando a recompensa é pequena. Pôr o valor de cada tarefa à vista e marcar hora para o importante equilibra a balança.', 'A looming deadline grabs attention even when the reward is small. Making each task’s value visible and booking time for what matters rebalances the scales.'),
      t: { tasks: B('Escreve o resultado no nome da tarefa ("Rever capítulo 3 — vale 40% da nota") e dá data ao importante.', 'Put the outcome in the task name ("Review chapter 3 — worth 40% of the grade") and date the important ones.'),
           calendar: B('Bloco fixo para o importante antes de abrires a caixa de entrada.', 'A fixed block for what matters before you open your inbox.') } },
    smart: {
      why: B('Objetivos vagos não dizem o que fazer nem quando acabam. Um objetivo concreto, com número e data, mostra o progresso e o próximo passo.', 'Vague goals do not tell you what to do or when you are done. A concrete goal with a number and a date shows your progress and the next step.'),
      t: { notion: B('Uma base "Objetivos" com propriedades para métrica, valor atual, meta e prazo, ligada aos projetos.', 'A "Goals" database with properties for metric, current value, target and deadline, linked to projects.'),
           paper: B('Uma página por objetivo: a frase SMART no topo e uma grelha para registar o progresso.', 'One page per goal: the SMART sentence at the top and a grid to log progress.'),
           obsidian: B('Uma nota por objetivo com a frase SMART, a data e uma lista de próximas ações.', 'One note per goal with the SMART sentence, the date and a list of next actions.') } },
    'cinco-minutos': {
      why: B('O mais difícil é começar: o desconforto está sobretudo antes. Um compromisso tão pequeno quase não assusta e, depois de começar, continuar custa menos.', 'The hardest part is starting: the discomfort is mostly before. A commitment this small barely scares you, and once you start, carrying on costs less.'),
      t: { tasks: B('Reescreve a tarefa adiada como "5 min: abrir o documento e escrever o título".', 'Rewrite the avoided task as "5 min: open the document and write the title".'),
           paper: B('Um pequeno "5′" ao lado da tarefa e um temporizador; risca-o mesmo que pares ao fim dos 5 minutos.', 'A small "5′" next to the task and a timer; tick it even if you stop after 5 minutes.') } },
    'adiar-emocoes': {
      why: B('Adiar dá alívio imediato do sentimento desagradável, e esse alívio reforça o hábito. Tratar o sentimento (confusão, medo, aborrecimento) tira a razão para fugir.', 'Putting off brings instant relief from the unpleasant feeling, and that relief reinforces the habit. Dealing with the feeling (confusion, fear, boredom) removes the reason to escape.'),
      t: { paper: B('Ao lado da tarefa adiada, escreve numa palavra o que sentes e, por baixo, o passo que responde a isso.', 'Next to the avoided task, write in one word what you feel and, below, the step that answers it.'),
           obsidian: B('Uma nota curta "Porque estou a adiar X?" com o sentimento e o primeiro passo mínimo.', 'A short note "Why am I putting off X?" with the feeling and the smallest first step.') } },
    'equacao-procrastinacao': {
      why: B('Junta as quatro coisas que mais pesam na vontade de começar: acreditar que consegues, achar que vale a pena, quão facilmente te distraes e quão longe está a recompensa. Mexer numa delas já ajuda.', 'It combines the four things that weigh most on the urge to start: believing you can, thinking it is worth it, how easily you get distracted and how far away the reward is. Changing one of them already helps.'),
      t: { paper: B('Quatro linhas sob a tarefa: Expectativa, Valor, Impulsividade, Distância — e uma ação para a mais fraca.', 'Four lines under the task: Expectancy, Value, Impulsiveness, Delay — and one action for the weakest.'),
           tasks: B('Para recompensas longe, cria subtarefas com datas próximas: cada uma é um prazo pequeno.', 'For distant rewards, create sub-tasks with near dates: each is a small deadline.') } },
    'queijo-suico': {
      why: B('Uma tarefa grande parece mais difícil do que é. Cada pedacinho feito dá informação e progresso visível, e a tarefa deixa de assustar.', 'A big task looks harder than it is. Every small piece done gives you information and visible progress, and the task stops being scary.'),
      t: { tasks: B('Subtarefas de 5 minutos dentro da tarefa grande, com uma etiqueta @5min para as encontrares nos tempos mortos.', '5-minute sub-tasks under the big task, with a @5min label so you find them in spare moments.'),
           paper: B('Uma lista de "buracos" ao lado do projeto; risca um sempre que tens 5 minutos.', 'A list of "holes" next to the project; cross one off whenever you have 5 minutes.') } },
    tentacoes: {
      why: B('Junta algo que queres agora com algo que só compensa mais tarde. O prazer imediato puxa-te para a tarefa — desde que só o tenhas durante a tarefa.', 'It pairs something you want now with something that pays off later. The instant pleasure pulls you into the task — as long as you only get it during the task.'),
      t: { paper: B('Uma regra escrita e colada à vista: "Série X só enquanto passo a ferro."', 'A written rule taped where you see it: "Show X only while ironing."'),
           tasks: B('Põe o prazer no nome da tarefa ("Ginásio + episódio do podcast") para te lembrares da regra.', 'Put the pleasure in the task name ("Gym + podcast episode") to remember the rule.') } },
  };
  PrData.CONCEPTS.forEach(c => { const x = A[c.id]; if (x) { c.why = x.why; c.apply = x.t || {}; } });
})();
