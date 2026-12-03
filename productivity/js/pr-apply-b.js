/* ══════════════════════════════════════════════════════════════════
   Diogo Productivity — conceitos: porque funciona + como aplicar (B)
   Mesmo formato de pr-apply-a.js. Nos mitos, `why` explica porque a
   ideia parece verdade, e não há aplicação nas ferramentas.
   ══════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  const B = (pt, en) => ({ pt, en });
  const A = {
    'auto-perdao': {
      why: B('A culpa é mais um sentimento desagradável ligado à tarefa — e adiar serve precisamente para fugir a sentimentos desagradáveis. Perdoar-te tira esse peso e torna mais fácil voltar.', 'Guilt is one more unpleasant feeling tied to the task — and putting off is exactly a way to escape unpleasant feelings. Forgiving yourself removes that weight and makes it easier to return.'),
      t: { paper: B('Uma linha no diário: "Adiei X. Acontece. Próximo passo: …" — e o passo vai para a lista de hoje.', 'One line in your journal: "I put off X. It happens. Next step: …" — and the step goes on today’s list.'),
           obsidian: B('Na nota diária, uma secção curta "Recomeço" com o que ficou para trás e o próximo passo pequeno.', 'In the daily note, a short "Restart" section with what slipped and the next small step.') } },
    prazos: {
      why: B('Um prazo longe parece não exigir nada hoje. Prazos intermédios trazem a pressão para mais perto e repartem o esforço; mostrar o progresso a alguém torna-os reais.', 'A distant deadline seems to demand nothing today. Intermediate deadlines bring the pressure closer and spread the effort; showing progress to someone makes them real.'),
      t: { tasks: B('Uma subtarefa por entrega, cada uma com a sua data; a tarefa principal fica com o prazo final.', 'One sub-task per milestone, each with its own date; the main task keeps the final deadline.'),
           calendar: B('Eventos "Entrega 1/2/3" espaçados, com um convite à pessoa a quem mostras o progresso.', 'Spaced "Milestone 1/2/3" events, with an invite to whoever you show progress to.'),
           notion: B('Na página do projeto, uma vista de cronologia ou calendário com as entregas intermédias.', 'On the project page, a timeline or calendar view with the intermediate milestones.') } },
    'compromisso-previo': {
      why: B('Decidir com calma e com antecedência evita a decisão no momento da tentação, quando costumamos ceder. Uma regra difícil de quebrar faz o trabalho pela força de vontade.', 'Deciding calmly and in advance avoids the decision at the moment of temptation, when we tend to give in. A rule that is hard to break does the work instead of willpower.'),
      t: { calendar: B('Marca o compromisso com outra pessoa (treino, sessão de estudo) como evento partilhado.', 'Book the commitment with someone else (workout, study session) as a shared event.'),
           tasks: B('Uma tarefa recorrente com a regra no nome ("22h: telemóvel a carregar na sala").', 'A recurring task with the rule in its name ("10 pm: phone charging in the living room").') } },
    'procrastinacao-estruturada': {
      why: B('Usa a vontade de fugir em vez de lutar contra ela: a tarefa grande serve de "motor" para fazer outras úteis. Não resolve a tarefa grande — só evita que o tempo de fuga se perca.', 'It uses the urge to escape instead of fighting it: the big task becomes the "engine" for doing other useful things. It does not solve the big task — it just keeps the escape time from being wasted.'),
      t: { tasks: B('Põe a tarefa grande no topo e, logo abaixo, 3 a 5 tarefas úteis que fazes de bom grado.', 'Put the big task at the top and, right below, 3 to 5 useful tasks you do gladly.'),
           paper: B('Uma lista em que a tarefa temida fica no topo, sublinhada, e as fugas úteis por baixo.', 'A list with the dreaded task at the top, underlined, and the useful escapes below.') } },
    'intencoes-implementacao': {
      why: B('Ligar a ação a uma situação concreta faz a situação funcionar como gatilho: quando ela aparece, a ação vem quase sem pensar, em vez de depender de te lembrares e de te apetecer.', 'Tying the action to a concrete situation makes the situation work as a trigger: when it comes, the action follows almost without thinking, instead of depending on remembering and feeling like it.'),
      t: { paper: B('Escreve a frase "Se…, então…" num post-it colado onde a situação acontece.', 'Write the "If…, then…" sentence on a sticky note where the situation happens.'),
           tasks: B('Uma tarefa recorrente com o plano no nome e a hora da situação ("Terça 7h: se acordar, visto as sapatilhas").', 'A recurring task with the plan in its name and the time of the situation ("Tue 7 am: if I wake up, I put on my trainers").'),
           notion: B('Uma página "Planos se… então…" com uma tabela: situação, ação, quantas vezes resultou.', 'An "If–then plans" page with a table: situation, action, how often it worked.') } },
    woop: {
      why: B('Só sonhar com o resultado dá uma satisfação antecipada que tira energia. Pôr o obstáculo ao lado do desejo faz-te ver o que falta e liga um plano concreto a esse obstáculo.', 'Only dreaming of the outcome gives an early satisfaction that drains energy. Putting the obstacle next to the wish makes you see what is missing and ties a concrete plan to that obstacle.'),
      t: { paper: B('Quatro linhas numa ficha: Desejo, Resultado, Obstáculo, Plano. Guarda-a na carteira ou no caderno.', 'Four lines on a card: Wish, Outcome, Obstacle, Plan. Keep it in your wallet or notebook.'),
           notion: B('Um modelo de página com os quatro títulos e uma data de revisão.', 'A page template with the four headings and a review date.'),
           obsidian: B('Uma nota-modelo WOOP; liga-a à nota do objetivo e revê-a ao fim de 2 semanas.', 'A WOOP template note; link it to the goal note and review it after 2 weeks.') } },
    'dois-min-habitos': {
      why: B('Um hábito forma-se pela repetição no mesmo contexto, não pelo tamanho. Uma versão minúscula quase não precisa de motivação, por isso repete-se mais — e é a repetição que torna o comportamento automático.', 'A habit forms through repetition in the same context, not through size. A tiny version needs almost no motivation, so it gets repeated more — and repetition is what makes behaviour automatic.'),
      t: { tasks: B('Uma tarefa diária recorrente com a versão mínima no nome ("Ler 1 página").', 'A daily recurring task with the minimum version as its name ("Read 1 page").'),
           paper: B('Uma grelha do mês com a versão de 2 minutos escrita no topo; marcas um × por dia.', 'A monthly grid with the 2-minute version written at the top; mark one × per day.') } },
    'empilhar-habitos': {
      why: B('Um hábito que já tens é uma deixa fiável, à mesma hora e no mesmo sítio. Prender o novo a esse momento poupa-te a ter de te lembrar.', 'A habit you already have is a reliable cue, at the same time and place. Tying the new one to that moment saves you from having to remember.'),
      t: { paper: B('A frase "Depois de…, vou…" num post-it no sítio da âncora (máquina do café, espelho).', 'The sentence "After…, I will…" on a sticky note at the anchor’s spot (coffee machine, mirror).'),
           tasks: B('Uma tarefa recorrente cujo nome começa pela âncora: "Depois do café: 3 coisas do dia".', 'A recurring task whose name starts with the anchor: "After coffee: 3 things for today".') } },
    'tiny-habits': {
      why: B('Quando um comportamento não acontece, costuma faltar facilidade ou um lembrete, não vontade. Tornar a ação mais fácil e ter um gatilho claro mexe no que está mais à mão.', 'When a behaviour does not happen, ease or a reminder is usually missing, not willpower. Making the action easier and having a clear trigger changes what is easiest to change.'),
      t: { paper: B('Uma ficha por hábito com três linhas: gatilho, versão mínima, celebração.', 'One card per habit with three lines: trigger, minimum version, celebration.'),
           tasks: B('Lembrete à hora do gatilho e a versão mínima no nome da tarefa.', 'A reminder at trigger time and the minimum version as the task name.') } },
    'ciclo-habito': {
      why: B('Os hábitos ficam presos a uma deixa e mantêm-se pela recompensa. Se manténs a deixa e a recompensa e trocas só a rotina, a mudança encaixa no que já acontece.', 'Habits are tied to a cue and kept alive by the reward. If you keep the cue and the reward and only swap the routine, the change fits into what already happens.'),
      t: { paper: B('Durante uma semana, cada vez que o hábito acontece: hora, sítio, com quem, o que sentias, o que ganhaste.', 'For a week, each time the habit happens: time, place, who with, what you felt, what you got.'),
           notion: B('Uma base de dados de registos com essas cinco propriedades; agrupa por deixa para ver o padrão.', 'A log database with those five properties; group by cue to see the pattern.') } },
    ambiente: {
      why: B('A maior parte do que fazemos responde ao que está à frente e ao que é mais fácil. Mudar o sítio muda o comportamento sem precisar de força de vontade todos os dias.', 'Most of what we do responds to what is in front of us and what is easiest. Changing the setting changes behaviour without needing willpower every day.'),
      t: { paper: B('Uma lista "Tornar fácil / Tornar difícil" com uma mudança concreta em cada coluna, para testar uma semana.', 'A "Make easy / Make hard" list with one concrete change in each column, to test for a week.'),
           tasks: B('Uma tarefa "Preparar amanhã" ao fim do dia: roupa, livro, mochila — o ambiente pronto.', 'An end-of-day task "Set up tomorrow": clothes, book, bag — the setting ready.') } },
    'nunca-falhar-duas': {
      why: B('Um dia falhado custa pouco à formação do hábito. O perigo é a falha virar regra — e é a sensação de "já estraguei tudo" que transforma uma falha em duas.', 'One missed day costs little to habit formation. The danger is the miss becoming the rule — and the feeling of "I have already blown it" is what turns one miss into two.'),
      t: { paper: B('Na grelha do hábito, assinala as falhas com um círculo: dois círculos seguidos são o sinal para voltar à versão mínima.', 'On the habit grid, mark misses with a circle: two circles in a row are the signal to fall back to the minimum version.'),
           tasks: B('Se a tarefa recorrente ficar atrasada, faz a versão mínima e conclui-a hoje em vez de a reagendar.', 'If the recurring task is overdue, do the minimum version and complete it today instead of rescheduling.') } },
    'registar-habitos': {
      why: B('Medir torna o comportamento visível e dá um pequeno prémio a cada marca. A grelha mostra também padrões que a memória esconde, como os dias em que falhas sempre.', 'Measuring makes behaviour visible and gives a small reward with each mark. The grid also shows patterns memory hides, such as the days you always miss.'),
      t: { paper: B('Uma grelha do mês: hábitos nas linhas, dias nas colunas; à vista no frigorífico ou no caderno.', 'A monthly grid: habits as rows, days as columns; in view on the fridge or in the notebook.'),
           notion: B('Uma base de dados com uma página por dia e uma caixa de verificação por hábito; a vista em calendário mostra a sequência.', 'A database with one page per day and a checkbox per habit; the calendar view shows your streak.'),
           obsidian: B('Caixas de verificação no modelo da nota diária; uma pesquisa por "- [x] Ler" mostra os dias feitos.', 'Checkboxes in the daily note template; a search for "- [x] Read" shows the days done.') } },
    'mito-21-dias': {
      why: B('É um número curto, redondo e fácil de prometer: parece uma meta ao alcance de qualquer um. E as primeiras semanas são mesmo as mais difíceis, por isso quem passa dos 21 dias sente diferença — mesmo que o hábito ainda não seja automático.', 'It is a short, round number that is easy to promise: it looks like a goal anyone can reach. And the first weeks really are the hardest, so people who get past 21 days feel a difference — even if the habit is not automatic yet.') },
    'deep-work': {
      why: B('O trabalho que exige pensar precisa de tempo para aquecer e perde muito com cada interrupção. Blocos longos e protegidos juntam a atenção toda numa coisa.', 'Work that needs thinking takes time to warm up and loses a lot with each interruption. Long, protected blocks put all your attention on one thing.'),
      t: { calendar: B('Blocos de 60 a 120 minutos com uma cor própria, marcados como "ocupado" para ninguém os ocupar.', '60–120 minute blocks in their own colour, marked "busy" so nobody books over them.'),
           paper: B('Antes do bloco, uma linha com o objetivo; no fim, quanto tempo de foco conseguiste.', 'Before the block, one line with the goal; at the end, how much focused time you managed.'),
           notion: B('Uma base de dados de sessões (data, duração, objetivo) para ver as horas de foco por semana.', 'A sessions database (date, length, goal) to see focus hours per week.') } },
    multitarefa: {
      why: B('A atenção não se divide: salta. Cada salto tem um custo de recomeço e aumenta os erros, sobretudo em tarefas que exigem pensar.', 'Attention does not split: it switches. Each switch has a restart cost and adds errors, especially in tasks that need thinking.'),
      t: { calendar: B('Um bloco = uma tarefa: se o bloco tem dois nomes, divide-o.', 'One block = one task: if a block has two names, split it.'),
           tasks: B('Na vista "Hoje", só uma tarefa em curso; as outras esperam a vez.', 'In the "Today" view, only one task in progress; the others wait their turn.') } },
    'residuo-atencao': {
      why: B('Uma tarefa deixada a meio continua a ocupar parte da cabeça. Escrever onde ficaste dá-lhe um fecho provisório e liberta atenção para a tarefa seguinte.', 'A task left half-done keeps occupying part of your mind. Writing down where you stopped gives it a temporary close and frees attention for the next task.'),
      t: { paper: B('Uma nota de retoma antes de mudar: "parei em…, a seguir…".', 'A resume note before switching: "stopped at…, next…".'),
           tasks: B('Escreve a nota de retoma num comentário da tarefa antes de passares à seguinte.', 'Write the resume note as a comment on the task before moving on.'),
           obsidian: B('Uma linha "Retomar:" no topo da nota do trabalho em curso.', 'A "Resume:" line at the top of the note for the work in progress.') } },
    notificacoes: {
      why: B('Cada aviso puxa a atenção, mesmo que não lhe toques, e muitas pessoas acabam por pegar no telemóvel logo a seguir. Menos avisos significa menos interrupções e menos vontade de ir ver.', 'Every alert pulls at your attention even if you do not touch it, and many people end up picking up the phone right after. Fewer alerts mean fewer interruptions and less urge to check.'),
      t: { calendar: B('Liga o modo de foco do telemóvel automaticamente durante os blocos de trabalho do calendário.', 'Turn on the phone’s focus mode automatically during the work blocks in your calendar.'),
           tasks: B('Uma tarefa recorrente mensal "Rever notificações": desligar as que voltaram a aparecer.', 'A monthly recurring task "Review notifications": turn off the ones that crept back.') } },
    pausas: {
      why: B('A concentração cai com o tempo seguido de trabalho. Uma pausa curta que muda de atividade recupera parte da energia; trocar o portátil pelo telemóvel não descansa a mesma atenção.', 'Concentration drops with time on task. A short break that changes activity restores some energy; swapping the laptop for the phone does not rest the same attention.'),
      t: { calendar: B('Deixa 10 minutos livres entre reuniões (muitos calendários têm uma opção para encurtar reuniões).', 'Leave 10 minutes free between meetings (many calendars have an option to shorten meetings).'),
           paper: B('Um tracinho na margem por cada pausa feita; ao fim do dia vês se descansaste.', 'A tick in the margin for each break taken; at the end of the day you see whether you rested.') } },
    'pico-energia': {
      why: B('A atenção e a energia variam ao longo do dia, e o padrão muda de pessoa para pessoa. Pôr o difícil na melhor hora usa a atenção quando ela está mais alta.', 'Attention and energy vary through the day, and the pattern differs from person to person. Putting hard work in your best hour uses attention when it is highest.'),
      t: { paper: B('Uma grelha de uma semana: horas nas linhas, dias nas colunas, energia de 1 a 5 em cada célula.', 'A one-week grid: hours as rows, days as columns, energy 1 to 5 in each cell.'),
           calendar: B('Depois de conheceres o padrão, reserva o pico com um evento repetido para trabalho difícil.', 'Once you know the pattern, reserve the peak with a recurring event for hard work.'),
           notion: B('Uma base de dados de registos de energia (hora, valor); a média por hora mostra o pico.', 'A database of energy logs (time, value); the average by hour shows your peak.') } },
    flow: {
      why: B('O fluxo aparece quando o desafio está à medida da capacidade, o objetivo é claro e se vê depressa se está a correr bem. Mexer nesses três pontos torna-o mais provável.', 'Flow appears when the challenge matches your skill, the goal is clear and you can quickly see whether it is going well. Adjusting those three points makes it more likely.'),
      t: { paper: B('No início da sessão, escreve o objetivo e a forma de ver o progresso (palavras, testes, páginas).', 'At the start of the session, write the goal and how you will see progress (words, tests, pages).'),
           calendar: B('Um bloco longo e sem interrupções; o fluxo raramente aparece em 20 minutos entre reuniões.', 'A long uninterrupted block; flow rarely shows up in 20 minutes between meetings.') } },
    'mito-90-min': {
      why: B('Existe um ciclo de cerca de 90 minutos durante o sono (o das fases do sono), e a ideia foi estendida ao dia acordado. Mas não há um ritmo fixo de concentração igual para toda a gente.', 'There is a cycle of about 90 minutes during sleep (the sleep stages), and the idea was stretched to waking hours. But there is no fixed focus rhythm that is the same for everyone.') },
    'mito-forca-vontade': {
      why: B('Ao fim de um dia difícil sentimo-nos mesmo cansados, e os primeiros estudos (anos 90) pareciam confirmar um "depósito". As grandes repetições, com milhares de pessoas, não encontraram o efeito.', 'After a hard day we really do feel tired, and the first studies (1990s) seemed to confirm a "tank". Large replications with thousands of people did not find the effect.') },
    reversivel: {
      why: B('Gastar o mesmo tempo em todas as decisões atrasa as pequenas e apressa as grandes. Perguntar se dá para voltar atrás põe o cuidado onde o erro custa caro.', 'Spending the same time on every decision delays the small ones and rushes the big ones. Asking whether it can be undone puts care where mistakes are costly.'),
      t: { paper: B('Ao lado de cada decisão pendente, um "↔" (reversível, decide hoje) ou "→" (irreversível, dá-lhe tempo).', 'Next to each pending decision, a "↔" (reversible, decide today) or "→" (irreversible, take time).'),
           notion: B('Numa lista de decisões, uma propriedade "Reversível?" e uma data limite curta para as que o são.', 'In a decisions list, a "Reversible?" property and a short deadline for those that are.') } },
    'dez-dez-dez': {
      why: B('No momento de decidir, o que se sente agora pesa mais do que o que vem depois. Olhar para três horizontes põe o curto e o longo prazo lado a lado.', 'When deciding, what you feel now weighs more than what comes later. Looking at three horizons puts the short and long term side by side.'),
      t: { paper: B('Uma tabela: opções nas linhas, "10 min / 10 meses / 10 anos" nas colunas.', 'A table: options as rows, "10 min / 10 months / 10 years" as columns.'),
           obsidian: B('Uma nota de decisão com três títulos e a escolha final no fim, para releres meses depois.', 'A decision note with three headings and the final choice at the end, to reread months later.') } },
    'pre-mortem': {
      why: B('Imaginar que o projeto já falhou dá licença para falar de riscos sem parecer pessimista, e aparecem mais causas concretas do que a perguntar "o que pode correr mal?".', 'Imagining the project has already failed gives permission to talk about risks without seeming negative, and it brings up more concrete causes than asking "what could go wrong?".'),
      t: { paper: B('Uma folha com o título "Falhou porque…" e 5 minutos para escrever; circula as 3 mais prováveis.', 'A sheet titled "It failed because…" and 5 minutes to write; circle the 3 most likely.'),
           tasks: B('Cada causa circulada vira uma tarefa de prevenção no projeto.', 'Each circled cause becomes a prevention task in the project.'),
           notion: B('Na página do projeto, uma secção "Pré-mortem" com os riscos e uma relação para as tarefas que os previnem.', 'On the project page, a "Pre-mortem" section with the risks and a relation to the tasks that prevent them.') } },
    satisficing: {
      why: B('Procurar a melhor opção possível tem um custo que cresce com cada opção vista, e deixa mais arrependimento. Critérios definidos antes dão uma linha de chegada clara.', 'Searching for the best possible option has a cost that grows with every option you see, and leaves more regret. Criteria set beforehand give a clear finish line.'),
      t: { paper: B('Antes de procurar, escreve os critérios e o limite (3 lojas, 30 min); escolhe a primeira que cumpre.', 'Before searching, write the criteria and the limit (3 shops, 30 min); pick the first that meets them.'),
           notion: B('Uma tabela de comparação com colunas para cada critério; para de acrescentar linhas quando uma cumpre tudo.', 'A comparison table with a column per criterion; stop adding rows when one meets them all.') } },
    'custo-afundado': {
      why: B('Desistir parece admitir que o que já gastámos se perdeu. Mas esse gasto já aconteceu de qualquer forma; olhar só para o futuro separa a decisão da perda.', 'Quitting feels like admitting what we already spent is lost. But that cost has happened either way; looking only at the future separates the decision from the loss.'),
      t: { paper: B('No início de um projeto, escreve o ponto de paragem: "se em março não tiver X, paro".', 'At the start of a project, write the stop point: "if I do not have X by March, I stop".'),
           calendar: B('Um evento na data do ponto de paragem com a pergunta "começava isto hoje?".', 'An event on the stop-point date with the question "would I start this today?".') } },
    franklin: {
      why: B('Escrever as razões ao longo de dias junta argumentos que não aparecem todos ao mesmo tempo. Pesá-las e anular pares iguais torna a comparação mais justa do que contar razões.', 'Writing reasons over several days gathers arguments that do not all come up at once. Weighing them and cancelling equal pairs makes the comparison fairer than counting reasons.'),
      t: { paper: B('Uma folha com duas colunas, a favor e contra, um peso de 1 a 3 ao lado de cada razão; risca pares iguais.', 'A sheet with two columns, for and against, a weight of 1 to 3 next to each reason; cross out equal pairs.'),
           notion: B('Uma tabela com razão, lado (a favor/contra) e peso; uma soma por lado no fundo.', 'A table with reason, side (for/against) and weight; a sum per side at the bottom.'),
           obsidian: B('Uma nota com duas listas e o peso entre parênteses; acrescenta razões durante uns dias.', 'A note with two lists and the weight in brackets; add reasons over a few days.') } },
    'excesso-escolha': {
      why: B('Com muitas opções parecidas, comparar custa mais e o medo de escolher mal aumenta. Reduzir as opções e definir critérios antes torna a escolha mais leve — quando o efeito existe.', 'With many similar options, comparing costs more and the fear of choosing badly grows. Narrowing the options and setting criteria first makes choosing lighter — when the effect is there.'),
      t: { paper: B('Escreve só as 3 finalistas; as outras não entram na folha.', 'Write down only the 3 finalists; the others do not make it onto the sheet.'),
           notion: B('Na tabela de opções, um filtro "Finalista = sim" para comparares só três.', 'In the options table, a "Finalist = yes" filter so you compare just three.') } },
    'fadiga-decisao': {
      why: B('Mesmo sem certeza de que decidir "cansa", decisões triviais ocupam tempo e atenção. Rotinas e regras transformam decisões repetidas em hábitos.', 'Even without certainty that deciding "tires" you, trivial decisions take time and attention. Routines and rules turn repeated decisions into habits.'),
      t: { paper: B('Uma página "As minhas regras" (ex.: "reuniões só à tarde", "segunda é dia de sopa").', 'A "My rules" page (e.g. "meetings only in the afternoon", "Monday is soup day").'),
           notion: B('Uma página de regras pessoais e listas fixas (refeições da semana, roupa) que reutilizas.', 'A page of personal rules and fixed lists (weekly meals, clothes) you reuse.'),
           tasks: B('Tarefas recorrentes para o que decidiste uma vez e já não precisas de voltar a decidir.', 'Recurring tasks for what you decided once and no longer need to decide again.') } },
    'vista-de-fora': {
      why: B('O nosso projeto parece sempre especial, por isso as estimativas são otimistas. Começar pela média de casos parecidos dá um ponto de partida realista que só depois se ajusta.', 'Our own project always looks special, so our estimates are optimistic. Starting from the average of similar cases gives a realistic baseline that you adjust only afterwards.'),
      t: { notion: B('Uma base de projetos acabados com duração e custo reais — a tua "classe de referência".', 'A database of finished projects with real duration and cost — your "reference class".'),
           paper: B('Antes de estimar, escreve três casos parecidos e quanto demoraram; parte da média.', 'Before estimating, write three similar cases and how long they took; start from the average.') } },
    'novo-comeco': {
      why: B('Datas marcantes criam a sensação de página em branco: os erros passados parecem ficar "no capítulo anterior" e olhamos mais para o futuro. Isso dá um empurrão extra para começar.', 'Landmark dates create a clean-slate feeling: past mistakes seem to belong to "the previous chapter" and we look more to the future. That gives an extra push to start.'),
      t: { calendar: B('Marca a mudança no próximo "novo início" (segunda, dia 1) com o plano na descrição do evento.', 'Book the change on the next "fresh start" (Monday, the 1st) with the plan in the event description.'),
           tasks: B('Uma tarefa recorrente à segunda "Recomeçar: rever o plano da semana".', 'A recurring Monday task "Restart: review the week’s plan".') } },
    zeigarnik: {
      why: B('Tarefas por acabar continuam "abertas" na cabeça e puxam-te de volta a elas. Escrever o próximo passo dá-lhes um fecho provisório, sem perder a vontade de voltar.', 'Unfinished tasks stay "open" in your mind and pull you back. Writing down the next step gives them a temporary close, without losing the urge to return.'),
      t: { paper: B('Quando paras, uma linha: "a seguir: …" ao lado da tarefa.', 'When you stop, one line: "next: …" beside the task.'),
           tasks: B('O próximo passo vai para o comentário da tarefa ou vira uma subtarefa nova.', 'The next step goes into a task comment or becomes a new sub-task.'),
           obsidian: B('Uma caixa "- [ ]" com o próximo passo no fim da nota em que estavas a trabalhar.', 'A "- [ ]" box with the next step at the end of the note you were working in.') } },
    'mito-pressao': {
      why: B('Com o prazo em cima sentimo-nos acelerados, focados e criativos, e o trabalho acaba mesmo — o que dá a impressão de ter corrido bem. A comparação com dias sem pressão mostra o contrário.', 'With a deadline looming we feel energised, focused and creative, and the work does get done — which makes it seem it went well. Comparing with days without pressure shows the opposite.') },
    'mais-horas': {
      why: B('O cansaço acumula-se: depois de muitas horas seguidas, cada hora rende menos e os erros aumentam. A partir de certo ponto, parar recupera mais do que continuar.', 'Fatigue builds up: after many hours in a row, each hour yields less and mistakes rise. Beyond a point, stopping restores more than carrying on.'),
      t: { calendar: B('Uma hora fixa de fim do dia como evento repetido, e um dia por semana sem nada de trabalho.', 'A fixed end-of-day time as a recurring event, and one day a week with no work at all.'),
           paper: B('Regista as horas por dia durante duas semanas e compara com o que entregaste.', 'Log hours per day for two weeks and compare with what you delivered.') } },
    'telemovel-vista': {
      why: B('Mesmo que só ver o telemóvel não roube atenção (as repetições não o confirmaram), tê-lo à mão facilita pegar nele. Afastá-lo acrescenta fricção ao impulso.', 'Even if merely seeing the phone does not steal attention (replications did not confirm it), having it within reach makes it easy to pick up. Moving it away adds friction to the impulse.'),
      t: { calendar: B('No início de cada bloco de foco, o lembrete "telemóvel noutra divisão".', 'At the start of each focus block, the reminder "phone in another room".'),
           paper: B('Uma regra escrita na secretária: "telemóvel só no fim do bloco".', 'A written rule on your desk: "phone only at the end of the block".') } },
    dormir: {
      why: B('O sono recupera a atenção e consolida o que aprendeste. Com pouco sono, a atenção falha mais — e, como nos habituamos ao cansaço, achamos que estamos melhor do que estamos.', 'Sleep restores attention and consolidates what you learned. With too little sleep, attention fails more often — and because we get used to being tired, we think we are doing better than we are.'),
      t: { calendar: B('Um evento repetido "Fechar o dia" 45 minutos antes da hora de deitar.', 'A recurring "Wind down" event 45 minutes before bedtime.'),
           paper: B('Uma linha por dia com hora de deitar, de acordar e energia de 1 a 5; ao fim de 2 semanas, vês a relação.', 'One line per day with bedtime, wake time and energy 1 to 5; after 2 weeks you see the link.') } },
    caminhar: {
      why: B('Andar a pé aumenta a geração de ideias, sobretudo em problemas abertos, e o efeito dura algum tempo depois de te sentares. Decidir e avaliar continua a ser melhor sentado.', 'Walking boosts idea generation, especially for open problems, and the effect lasts a while after you sit down. Deciding and evaluating is still better done sitting.'),
      t: { paper: B('Leva um cartão com o problema numa frase e escreve as ideias à medida que aparecem.', 'Take a card with the problem in one sentence and write ideas as they come.'),
           tasks: B('Captura as ideias por voz para a Entrada; escolhes quando voltares à secretária.', 'Capture ideas by voice into the Inbox; choose when you are back at your desk.'),
           obsidian: B('Ao voltar, junta as ideias numa nota ligada ao problema e escolhe sentado.', 'When back, gather the ideas in a note linked to the problem and choose sitting down.') } },
    'dizer-objetivos': {
      why: B('Falar de quem queres ser pode dar a satisfação de já o seres e tirar a vontade de agir. Contar planos e progresso a quem te vai perguntar funciona ao contrário: cria um compromisso.', 'Talking about who you want to be can give the satisfaction of already being it and sap the urge to act. Sharing plans and progress with someone who will ask works the other way: it creates a commitment.'),
      t: { calendar: B('Um evento quinzenal com a pessoa a quem contas o progresso.', 'A fortnightly event with the person you report your progress to.'),
           paper: B('Uma página com o progresso da semana em números, para mostrar a essa pessoa.', 'A page with the week’s progress in numbers, to show that person.') } },
  };
  PrData.CONCEPTS.forEach(c => { const x = A[c.id]; if (x) { c.why = x.why; c.apply = x.t || {}; } });
})();
