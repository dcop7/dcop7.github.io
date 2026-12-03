/* ══════════════════════════════════════════════════════════════════
   Diogo Productivity — pontuação de cada conceito (para o ranking)
   ──────────────────────────────────────────────────────────────────
   [e, f, porquê da facilidade]
     e — força da evidência, 0 a 5 (tem de bater com a etiqueta `ev`):
         5  meta-análises ou muitas repetições a favor        → res
         4  vários estudos a favor, poucas dúvidas            → res
         3  poucos estudos, ou resultados que não concordam   → mixed
         2  a técnica não foi testada, mas a base dela sim    → auth
         1  ideia de autor sem estudos                        → auth
         0  a investigação contraria a ideia                  → myth
     f — facilidade de adotar, 1 a 5: quanto tempo leva a começar,
         quanto esforço pede todos os dias, se precisa de ferramentas
         ou de mudar outros hábitos.
   Ranking = e + f (desempate: mais evidência primeiro). Os mitos
   ficam fora do ranking. Validado contra os estudos em dez/2026.
   ══════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  const B = (pt, en) => ({ pt, en });
  const S = {
    /* organizar */
    'capturar':            [3, 4, B('Um caderno ou uma app, e o hábito de anotar logo.', 'A notebook or an app, and the habit of writing things down at once.')],
    'dois-min-gtd':        [1, 5, B('Uma regra para decidir na hora, sem preparação.', 'A rule for deciding on the spot, no setup.')],
    'proxima-acao':        [2, 5, B('Reescrever uma tarefa como ação leva segundos.', 'Rewriting a task as an action takes seconds.')],
    'revisao-semanal':     [2, 3, B('30 a 60 minutos, todas as semanas — o difícil é manter.', '30 to 60 minutes every week — keeping it up is the hard part.')],
    'gtd':                 [2, 1, B('Um sistema inteiro: leva semanas a montar e a ganhar o hábito.', 'A whole system: takes weeks to set up and turn into a habit.')],
    'contextos':           [1, 4, B('Basta etiquetar as tarefas por sítio ou ferramenta.', 'Just tag tasks by place or tool.')],
    'algum-dia':           [1, 5, B('Uma lista nova e a coragem de lá pôr coisas.', 'One new list and the nerve to put things on it.')],
    'para':                [1, 3, B('Reorganizar pastas e notas uma vez, depois manter.', 'Reorganize folders and notes once, then keep it up.')],
    'zettelkasten':        [2, 2, B('Pede escrever notas por palavras tuas, com regularidade.', 'Needs regular note-writing in your own words.')],
    'bujo':                [1, 3, B('Um caderno e alguns minutos por dia; a migração mensal dá trabalho.', 'A notebook and a few minutes a day; the monthly migration takes work.')],
    'inbox-zero':          [2, 2, B('Esvaziar a caixa pela primeira vez pode levar horas.', 'Emptying the inbox the first time can take hours.')],
    'checklists':          [4, 4, B('Escrever uma lista leva minutos; usá-la a sério é o que conta.', 'Writing a checklist takes minutes; actually using it is what counts.')],
    'kanban':              [2, 3, B('Um quadro com 3 colunas e a disciplina de limitar o "a fazer".', 'A 3-column board and the discipline to limit "doing".')],
    /* tempo */
    'time-blocking':       [2, 3, B('Planear o calendário todos os dias e replanear quando falha.', 'Planning your calendar every day and replanning when it slips.')],
    'timeboxing':          [2, 4, B('Pôr uma duração a cada tarefa e respeitá-la.', 'Giving each task a duration and sticking to it.')],
    'pomodoro':            [3, 5, B('Só precisas de um temporizador.', 'All you need is a timer.')],
    'parkinson':           [3, 4, B('Dar menos tempo às tarefas — sem passar do razoável.', 'Giving tasks less time — without going too far.')],
    'hofstadter':          [2, 5, B('Somar uma margem às tuas estimativas.', 'Adding a margin to your estimates.')],
    'falacia-planeamento': [5, 4, B('Comparar com casos parecidos antes de prometer prazos.', 'Comparing with similar cases before promising deadlines.')],
    'batching':            [4, 4, B('Marcar 2 ou 3 horas fixas para e-mail e mensagens.', 'Setting 2 or 3 fixed times for email and messages.')],
    'registo-tempo':       [2, 2, B('Anotar tudo o que fazes durante 1 a 2 semanas.', 'Writing down everything you do for 1 to 2 weeks.')],
    'nao-da-para-tudo':    [1, 3, B('É uma mudança de atitude, não uma técnica — leva tempo.', 'It is a change of attitude, not a technique — it takes time.')],
    'fecho-do-dia':        [2, 4, B('5 a 10 minutos no fim do dia.', '5 to 10 minutes at the end of the day.')],
    'mais-horas':          [4, 2, B('Depende também do teu trabalho e de quem decide o horário.', 'Also depends on your job and who sets your hours.')],
    /* prioridades */
    'eisenhower':          [2, 4, B('Quatro quadrados numa folha, alguns minutos por semana.', 'Four boxes on a sheet, a few minutes a week.')],
    'tres-coisas':         [2, 5, B('Escolher 3 coisas por dia, em 2 minutos.', 'Picking 3 things a day, in 2 minutes.')],
    'eat-the-frog':        [2, 3, B('Simples de entender, mas pede começar pelo que mais custa.', 'Simple to grasp, but you have to start with what you dread.')],
    'pareto':              [1, 3, B('Exige parar e analisar de onde vêm os resultados.', 'Requires stopping to analyse where results come from.')],
    'ivy-lee':             [1, 5, B('6 tarefas num papel, ao fim do dia.', '6 tasks on paper, at the end of the day.')],
    'essencialismo':       [2, 2, B('Dizer que não custa, sobretudo no início.', 'Saying no is hard, especially at first.')],
    'one-thing':           [1, 4, B('Uma pergunta para fazer antes de começar.', 'One question to ask before you start.')],
    'circulo-influencia':  [1, 4, B('Dividir as preocupações em duas listas.', 'Splitting your worries into two lists.')],
    'moscow':              [1, 4, B('Marcar cada item com uma de 4 letras.', 'Marking each item with one of 4 letters.')],
    'mera-urgencia':       [4, 4, B('Antes de escolher, perguntar "isto é importante ou só tem prazo?".', 'Before choosing, asking "is this important or does it just have a deadline?".')],
    'smart':               [2, 4, B('Reescrever um objetivo com 5 perguntas.', 'Rewriting a goal with 5 questions.')],
    /* procrastinação */
    'cinco-minutos':       [2, 5, B('Só tens de começar 5 minutos.', 'You only have to start for 5 minutes.')],
    'adiar-emocoes':       [5, 3, B('Pede reparar no que sentes antes de fugir — treina-se.', 'Means noticing what you feel before escaping — it takes practice.')],
    'equacao-procrastinacao': [4, 3, B('Perceber qual dos 4 fatores te trava e mexer nele.', 'Working out which of the 4 factors holds you back and changing it.')],
    'queijo-suico':        [1, 5, B('Fazer um buraquinho de 5 minutos numa tarefa grande.', 'Poking a 5-minute hole in a big task.')],
    'tentacoes':           [4, 4, B('Juntar algo de que gostas a algo que adias.', 'Pairing something you enjoy with something you put off.')],
    'auto-perdao':         [4, 4, B('Trocar a culpa por uma frase de recomeço.', 'Swapping guilt for a fresh-start sentence.')],
    'prazos':              [4, 4, B('Partir um prazo grande em datas intermédias.', 'Breaking a big deadline into intermediate dates.')],
    'compromisso-previo':  [4, 3, B('Pede montar a regra ou o castigo antes — e alguém que o cumpra.', 'Needs setting up the rule or penalty first — and someone to enforce it.')],
    'procrastinacao-estruturada': [1, 4, B('Arrumar a lista para que o "adiar" faça coisas úteis.', 'Arranging your list so "putting off" gets useful things done.')],
    'intencoes-implementacao': [5, 5, B('Uma frase: "se X, então faço Y".', 'One sentence: "if X, then I will do Y".')],
    'woop':                [4, 4, B('5 minutos a pensar em 4 passos.', '5 minutes thinking through 4 steps.')],
    'zeigarnik':           [3, 5, B('Escrever o próximo passo leva 1 minuto.', 'Writing the next step takes 1 minute.')],
    'dizer-objetivos':     [3, 5, B('É decidir o que contas e a quem.', 'It is deciding what you share and with whom.')],
    /* hábitos */
    'dois-min-habitos':    [2, 5, B('Começar pela versão de 2 minutos do hábito.', 'Starting with the 2-minute version of the habit.')],
    'empilhar-habitos':    [3, 5, B('Colar o hábito novo a um que já tens.', 'Attaching the new habit to one you already have.')],
    'tiny-habits':         [2, 4, B('Um hábito minúsculo e uma pequena celebração.', 'A tiny habit and a small celebration.')],
    'ciclo-habito':        [2, 3, B('Pede observar os teus gatilhos e recompensas.', 'Means observing your cues and rewards.')],
    'ambiente':            [4, 4, B('Mudar coisas de sítio uma vez.', 'Moving things around once.')],
    'nunca-falhar-duas':   [3, 4, B('Uma regra a lembrar quando falhas.', 'A rule to remember when you slip.')],
    'registar-habitos':    [5, 4, B('Uma cruz por dia num papel ou app.', 'One tick a day on paper or in an app.')],
    'novo-comeco':         [4, 5, B('Só tens de escolher a data.', 'You only have to pick the date.')],
    /* foco */
    'deep-work':           [2, 2, B('Pede proteger horas seguidas — muitas vezes negociar com outros.', 'Means protecting long stretches — often negotiating with others.')],
    'multitarefa':         [5, 3, B('Exige largar o hábito de saltar entre coisas.', 'Means dropping the habit of jumping between things.')],
    'residuo-atencao':     [4, 4, B('Anotar onde ficaste antes de mudar de tarefa.', 'Noting where you stopped before switching tasks.')],
    'notificacoes':        [4, 5, B('Mudar as definições do telemóvel uma vez.', 'Changing your phone settings once.')],
    'pausas':              [5, 5, B('Levantar-te 5 minutos de hora a hora.', 'Getting up for 5 minutes every hour.')],
    'pico-energia':        [3, 3, B('Descobrir a tua melhor hora e mudar a agenda.', 'Finding your best hours and reshaping your schedule.')],
    'flow':                [4, 2, B('Não se liga: criam-se condições, e isso leva tempo.', 'You cannot switch it on: you build the conditions, which takes time.')],
    'telemovel-vista':     [3, 5, B('Pôr o telemóvel noutra divisão leva segundos.', 'Putting your phone in another room takes seconds.')],
    'dormir':              [5, 2, B('Exige mudar horários e hábitos à noite.', 'Means changing your schedule and evening habits.')],
    'caminhar':            [4, 5, B('Basta sair 10 minutos.', 'Just go out for 10 minutes.')],
    /* decisões */
    'reversivel':          [1, 5, B('Uma pergunta antes de decidir.', 'One question before deciding.')],
    'dez-dez-dez':         [1, 5, B('Três perguntas rápidas.', 'Three quick questions.')],
    'pre-mortem':          [3, 4, B('10 minutos a imaginar que correu mal.', '10 minutes imagining it went wrong.')],
    'satisficing':         [4, 3, B('Definir "suficientemente bom" antes e parar aí — custa a quem quer o melhor.', 'Defining "good enough" in advance and stopping there — hard for perfectionists.')],
    'custo-afundado':      [4, 3, B('Saber não chega: largar o que já pagaste custa.', 'Knowing is not enough: letting go of what you paid for is hard.')],
    'franklin':            [1, 4, B('Uma folha com duas colunas e pesos.', 'A sheet with two columns and weights.')],
    'excesso-escolha':     [3, 4, B('Limitar as opções a 3 ou 4 antes de escolher.', 'Cutting the options to 3 or 4 before choosing.')],
    'fadiga-decisao':      [3, 4, B('Pôr as decisões importantes cedo e automatizar as pequenas.', 'Putting big decisions early and automating small ones.')],
    'vista-de-fora':       [4, 4, B('Procurar 2 ou 3 casos parecidos antes de prever.', 'Finding 2 or 3 similar cases before forecasting.')],
  };
  const EV_OF = e => e >= 4 ? 'res' : e === 3 ? 'mixed' : e >= 1 ? 'auth' : 'myth';
  PrData.CONCEPTS.forEach(c => {
    const s = S[c.id];
    if (c.ev === 'myth') { c.e = 0; c.f = 0; return; }
    if (!s) { console.warn('[productivity] sem pontuação:', c.id); return; }
    [c.e, c.f, c.fd] = s;
    if (EV_OF(c.e) !== c.ev) console.warn('[productivity] pontuação não bate com a etiqueta:', c.id, c.e, c.ev);
  });
  PrData.score = c => c.ev === 'myth' ? -1 : (c.e || 0) + (c.f || 0);
  /* do mais recomendado para o menos: e + f, desempate pela evidência */
  PrData.RANKED = () => PrData.CONCEPTS.filter(c => c.ev !== 'myth').slice()
    .sort((a, b) => PrData.score(b) - PrData.score(a) || b.e - a.e || b.f - a.f);
})();
