/* ══════════════════════════════════════════════════════════════════
   Diogo Productivity — dados: conceitos (parte C)
   Acrescentados em dez/2026 depois de validar os conceitos contra os
   estudos: ideias com boa evidência que faltavam (novo começo, sono,
   andar, horas a mais) e ideias populares que os estudos põem em causa
   (Zeigarnik, telemóvel à vista, pressão, contar os objetivos).
   Mesmo formato da parte A; acrescenta a PrData.CONCEPTS.
   ══════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  const B = (pt, en) => ({ pt, en });
  PrData.BOOKS.wake = { t: 'Why We Sleep', who: 'Matthew Walker', y: 2017, d: B('Porque é que o sono conta para a memória, a atenção e a saúde. Algumas afirmações do livro foram criticadas por exagero; a ideia central é sólida.', 'Why sleep matters for memory, attention and health. Some of the book’s claims were criticized as overstated; the core idea is sound.') };

  PrData.CONCEPTS.push(
    { id: 'novo-comeco', th: ['hab', 'proc'], ev: 'res', books: ['milkman'],
      name: B('Efeito do novo começo', 'The fresh start effect'),
      one: B('Começamos mudanças com mais vontade em datas que parecem um novo início — segunda-feira, dia 1, um aniversário, o regresso de férias. Usa essas datas a teu favor.', 'We start changes more eagerly on dates that feel like a new beginning — a Monday, the 1st, a birthday, the return from holidays. Use those dates to your advantage.'),
      src: B('Hengchen Dai, Katherine Milkman e Jason Riis, *Management Science* (2014); Katy Milkman, *How to Change* (2021)', 'Hengchen Dai, Katherine Milkman and Jason Riis, *Management Science* (2014); Katy Milkman, *How to Change* (2021)'),
      how: [B('Escolhe um "novo início" próximo para a mudança: a próxima segunda, o dia 1, o regresso de férias.', 'Pick an upcoming "new beginning" for the change: next Monday, the 1st, the return from holidays.'),
            B('Prepara nos dias antes: decide o plano concreto — o quê, quando e onde.', 'Prepare in the days before: decide the concrete plan — what, when and where.'),
            B('Se falhares, não esperes pelo ano novo: a próxima segunda-feira também conta como recomeço.', 'If you slip, do not wait for New Year: next Monday also counts as a fresh start.')],
      ex: B('Queres voltar a correr. Em vez de "um dia destes", marcas para segunda, dia 1, às 7h — e no domingo deixas os ténis à porta.', 'You want to start running again. Instead of "one of these days", you set it for Monday the 1st at 7 am — and on Sunday you leave your trainers by the door.'),
      warn: B('O impulso de um novo começo dura pouco. Junta-lhe um plano "se… então…" e um registo, senão em março já passou.', 'The boost from a fresh start is short-lived. Add an "if… then…" plan and a tracker, or it will be gone by March.'),
      know: B('Em três estudos com dados reais — pesquisas por "dieta" no Google, idas ao ginásio de estudantes e compromissos no site stickK — houve mais objetivos começados depois de marcos temporais (início de semana, mês, ano ou semestre, aniversários). São dados observacionais e o efeito tende a ser curto.', 'In three studies with real-world data — Google searches for "diet", students’ gym visits and commitments on the stickK website — more goals were started after temporal landmarks (the start of a week, month, year or semester, birthdays). The data are observational and the effect tends to be short-lived.'),
      rel: ['intencoes-implementacao', 'compromisso-previo', 'nunca-falhar-duas', 'woop'] },

    { id: 'zeigarnik', th: ['proc', 'org'], ev: 'mixed', books: [],
      name: B('Efeito Zeigarnik: o que fica por acabar não sai da cabeça?', 'Zeigarnik effect: do unfinished tasks stick in your mind?'),
      one: B('Diz-se que lembramos melhor as tarefas por acabar. Essa memória melhor não se confirma; o que se confirma é a vontade de voltar a elas.', 'People say we remember unfinished tasks better. That better memory does not hold up; what does hold up is the urge to go back to them.'),
      src: B('Bluma Zeigarnik (1927), no laboratório de Kurt Lewin; a vontade de retomar tarefas interrompidas foi estudada por Maria Ovsiankina (1928). Meta-análise de Romain Ghibellini e Beat Meier (2025).', 'Bluma Zeigarnik (1927), in Kurt Lewin’s lab; the urge to resume interrupted tasks was studied by Maria Ovsiankina (1928). Meta-analysis by Romain Ghibellini and Beat Meier (2025).'),
      how: [B('Quando paras a meio, escreve onde ficaste e qual é o próximo passo — é isso que deixa a cabeça descansar.', 'When you stop halfway, write down where you stopped and what the next step is — that is what lets your mind rest.'),
            B('Usa a vontade de retomar a teu favor: para a meio de uma parte fácil, para te custar menos recomeçar.', 'Use the urge to resume: stop in the middle of an easy part, so it is easier to start again.'),
            B('Não contes com a memória: o que está por acabar vai para a lista.', 'Do not rely on memory: what is unfinished goes on the list.')],
      ex: B('Às 18h paras o relatório a meio da secção 3. Escreves: "Amanhã: acabar o parágrafo dos custos e pôr o gráfico." De manhã começas logo.', 'At 6 pm you stop the report halfway through section 3. You write: "Tomorrow: finish the costs paragraph and add the chart." In the morning you start straight away.'),
      warn: B('Muitas páginas e livros apresentam o efeito como certo. Usa-o como truque para recomeçar, não como lei da memória.', 'Many websites and books present the effect as settled. Use it as a trick for restarting, not as a law of memory.'),
      know: B('Uma meta-análise de 2025 (Ghibellini e Meier) não encontrou vantagem de memória para tarefas interrompidas, mas encontrou uma tendência geral para as retomar — o efeito Ovsiankina. Escrever um plano para o que ficou por fazer reduziu os pensamentos intrusivos num estudo (Masicampo e Baumeister, 2011).', 'A 2025 meta-analysis (Ghibellini and Meier) found no memory advantage for interrupted tasks, but did find a general tendency to resume them — the Ovsiankina effect. Writing a plan for what was left undone reduced intrusive thoughts in one study (Masicampo and Baumeister, 2011).'),
      rel: ['capturar', 'residuo-atencao', 'fecho-do-dia', 'cinco-minutos'] },

    { id: 'mito-pressao', th: ['time', 'proc'], ev: 'myth', books: [],
      name: B('"Trabalho melhor sob pressão"', '"I work better under pressure"'),
      one: B('Sentimo-nos mais criativos com o prazo em cima — mas, em média, o trabalho criativo sai pior nesses dias e nos seguintes.', 'We feel more creative with a deadline looming — but on average, creative work comes out worse on those days and the ones after.'),
      src: B('Teresa Amabile e colegas, estudo de diários com 177 profissionais; resumido em *Harvard Business Review* (2002)', 'Teresa Amabile and colleagues, a diary study of 177 professionals; summarized in *Harvard Business Review* (2002)'),
      how: [B('Separa a sensação do resultado: compara o que entregaste à pressa com o que fizeste com tempo.', 'Separate the feeling from the result: compare what you delivered in a rush with what you made with time.'),
            B('Cria pressão boa com antecedência: prazos intermédios e pequenos compromissos, em vez de uma maratona na véspera.', 'Create good pressure early: intermediate deadlines and small commitments, instead of a marathon the night before.'),
            B('Se não houver remédio, protege o tempo apertado: uma só tarefa, sem interrupções.', 'If there is no way around it, protect the tight time: one task, no interruptions.')],
      ex: B('Deixas a apresentação para a véspera e sentes-te "em fluxo" até às 2h. No dia seguinte reparas em erros e em ideias que não tiveste tempo de desenvolver.', 'You leave the presentation for the night before and feel "in the flow" until 2 am. The next day you notice mistakes and ideas you had no time to develop.'),
      warn: B('Algumas tarefas rotineiras correm bem com um prazo curto (ver a lei de Parkinson). O problema é sobretudo no trabalho que pede ideias novas.', 'Some routine tasks go fine with a short deadline (see Parkinson’s law). The problem is mainly with work that needs new ideas.'),
      know: B('No estudo de Amabile (mais de 9000 registos diários), as pessoas diziam sentir-se mais criativas sob pressão de tempo, mas tinham menos pensamento criativo nesse dia e nos dois seguintes. A exceção: pressão com foco numa só tarefa importante e sem interrupções.', 'In Amabile’s study (over 9,000 daily diary entries), people said they felt more creative under time pressure, but they had less creative thinking that day and the two days after. The exception: pressure with focus on a single important task and no interruptions.'),
      rel: ['prazos', 'parkinson', 'adiar-emocoes', 'deep-work'] },

    { id: 'mais-horas', th: ['time', 'foc'], ev: 'res', books: [],
      name: B('Mais horas não é mais trabalho', 'More hours is not more work'),
      one: B('A partir de certo ponto, cada hora extra rende menos — e semanas longas, de forma continuada, fazem mal à saúde.', 'Beyond a certain point, each extra hour yields less — and long weeks, kept up, harm your health.'),
      src: B('John Pencavel, *The Economic Journal* (2015), com dados de fábricas britânicas da 1.ª Guerra Mundial; estimativas da OMS e da OIT sobre horários longos (Pega et al., 2021)', 'John Pencavel, *The Economic Journal* (2015), using data from British WWI factories; WHO and ILO estimates on long working hours (Pega et al., 2021)'),
      how: [B('Repara no teu limite: a partir de que hora do dia, ou da semana, começas a errar e a reler?', 'Notice your limit: from what time of day, or of the week, do you start making mistakes and rereading?'),
            B('Quando passas desse ponto, para — ou muda para tarefas leves (arrumar, responder a coisas simples).', 'Once you pass that point, stop — or switch to light tasks (tidying, answering simple things).'),
            B('Protege pelo menos um dia por semana sem trabalho.', 'Protect at least one day a week with no work.')],
      ex: B('Às 21h estás no mesmo e-mail há 20 minutos. Paras, e de manhã resolves em 5.', 'At 9 pm you have been on the same email for 20 minutes. You stop, and in the morning you sort it in 5.'),
      warn: B('Há picos que pedem mais horas (um lançamento, um exame). O problema é tornar o pico a regra.', 'Some peaks need more hours (a launch, an exam). The problem is making the peak the rule.'),
      know: B('Nos dados de Pencavel, a produção crescia ao ritmo das horas até cerca de 49 horas por semana e depois cada vez menos; com 70 horas produzia-se pouco mais do que com 56, e trabalhar sem dia de descanso pesava. São dados de fábricas, não de escritórios. A OMS e a OIT estimam que trabalhar 55 horas ou mais por semana causou cerca de 745 000 mortes por AVC e doença cardíaca em 2016.', 'In Pencavel’s data, output grew in line with hours up to about 49 hours a week and then less and less; 70 hours produced little more than 56, and working without a day of rest was costly. These are factory data, not office data. The WHO and ILO estimate that working 55 hours or more a week caused about 745,000 deaths from stroke and heart disease in 2016.'),
      rel: ['pausas', 'dormir', 'fecho-do-dia', 'mito-pressao'] },

    { id: 'telemovel-vista', th: ['foc'], ev: 'mixed', books: [],
      name: B('O telemóvel à vista rouba atenção?', 'Does a phone in sight steal your attention?'),
      one: B('Um estudo famoso disse que só ter o telemóvel na mesa piora a concentração. As repetições não o confirmaram — mas tirá-lo da vista continua a ser um bom truque contra a tentação.', 'A famous study said just having your phone on the desk hurts concentration. Replications did not confirm it — but keeping it out of sight is still a good trick against temptation.'),
      src: B('Adrian Ward e colegas, *Journal of the Association for Consumer Research* (2017), o estudo "Brain Drain"; repetições de Hartmann e colegas (2020) e de Ruiz Pardo e Minda (2022)', 'Adrian Ward and colleagues, *Journal of the Association for Consumer Research* (2017), the "Brain Drain" study; replications by Hartmann and colleagues (2020) and Ruiz Pardo and Minda (2022)'),
      how: [B('Para trabalho que pede foco, põe o telemóvel noutra divisão ou numa gaveta, em silêncio.', 'For work that needs focus, put your phone in another room or a drawer, on silent.'),
            B('Se precisas dele por perto, vira-o ao contrário e desliga as notificações.', 'If you need it nearby, turn it face down and switch off notifications.'),
            B('Decide antes quando o vais ver — por exemplo, no fim de cada bloco.', 'Decide in advance when you will check it — for example, at the end of each block.')],
      ex: B('Antes de estudar deixas o telemóvel a carregar na sala. Quando te apetece "só ver uma coisa", tens de te levantar — e quase sempre acabas por não ir.', 'Before studying you leave your phone charging in the living room. When you feel like "just checking something", you have to get up — and most of the time you don’t.'),
      warn: B('Não esperes milagres só por esconder o telemóvel: o que mais pesa são as notificações e o hábito de lhe pegar.', 'Do not expect miracles just from hiding the phone: what matters most are notifications and the habit of picking it up.'),
      know: B('O estudo original (Ward et al., 2017) encontrou pior memória de trabalho com o telemóvel na mesa. Uma repetição pré-registada (Ruiz Pardo e Minda, 2022) e outras tentativas não encontraram o efeito. O que é sólido: as notificações custam atenção (Kushlev et al., 2016) e afastar a tentação reduz o uso.', 'The original study (Ward et al., 2017) found worse working memory with the phone on the desk. A pre-registered replication (Ruiz Pardo and Minda, 2022) and other attempts did not find the effect. What is solid: notifications cost attention (Kushlev et al., 2016) and moving temptation away reduces use.'),
      rel: ['notificacoes', 'ambiente', 'deep-work', 'multitarefa'] },

    { id: 'dormir', th: ['foc', 'hab'], ev: 'res', books: ['wake'],
      name: B('Dormir o suficiente', 'Get enough sleep'),
      one: B('Cortar no sono para ganhar horas sai caro: a falta de sono piora sobretudo a atenção, e quem dorme pouco é mau juiz do próprio cansaço.', 'Cutting sleep to gain hours is expensive: sleep loss mainly hurts attention, and people who sleep too little are poor judges of their own tiredness.'),
      src: B('Meta-análise de Julian Lim e David Dinges, *Psychological Bulletin* (2010); Hans Van Dongen e colegas, *Sleep* (2003)', 'Meta-analysis by Julian Lim and David Dinges, *Psychological Bulletin* (2010); Hans Van Dongen and colleagues, *Sleep* (2003)'),
      how: [B('Fixa uma hora de acordar — também ao fim de semana — e conta 7 a 9 horas para trás.', 'Set a wake-up time — weekends too — and count back 7 to 9 hours.'),
            B('Cria um fecho do dia 30 a 60 minutos antes de deitar: luz baixa, ecrãs longe, lista de amanhã escrita.', 'Create a wind-down 30 to 60 minutes before bed: low light, screens away, tomorrow’s list written.'),
            B('Se tiveres de cortar uma noite, evita decisões importantes e trabalho de precisão no dia seguinte.', 'If you have to cut a night short, avoid big decisions and precision work the next day.')],
      ex: B('Em vez de ficares até à 1h a "adiantar", escreves a lista de amanhã às 23h e deitas-te. De manhã fazes em 1 hora o que à 1h te levaria 2.', 'Instead of staying up until 1 am to "get ahead", you write tomorrow’s list at 11 pm and go to bed. In the morning you do in 1 hour what would have taken 2 at 1 am.'),
      warn: B('Se dormes mal com regularidade (insónia, ressonar alto, cansaço constante), fala com um médico — não é uma questão de produtividade.', 'If you sleep badly on a regular basis (insomnia, loud snoring, constant tiredness), talk to a doctor — it is not a productivity issue.'),
      know: B('A meta-análise de Lim e Dinges (2010) mostrou que a privação de sono prejudica sobretudo a atenção simples (efeito grande) e menos o raciocínio. Num estudo de Van Dongen et al. (2003), dormir 6 horas por noite durante duas semanas piorou o desempenho quase tanto como uma noite sem dormir — e os participantes quase não davam por isso.', 'Lim and Dinges’s meta-analysis (2010) showed that sleep deprivation mainly harms simple attention (a large effect) and reasoning less. In a study by Van Dongen et al. (2003), sleeping 6 hours a night for two weeks impaired performance almost as much as a night without sleep — and participants barely noticed.'),
      rel: ['pausas', 'fecho-do-dia', 'pico-energia', 'mais-horas'] },

    { id: 'caminhar', th: ['foc', 'dec'], ev: 'res', books: [],
      name: B('Andar para ter ideias', 'Walk to get ideas'),
      one: B('Uma caminhada curta ajuda a ter mais ideias. Serve para pensar em opções, não para trabalho de precisão.', 'A short walk helps you come up with more ideas. It is for thinking of options, not for precision work.'),
      src: B('Marily Oppezzo e Daniel Schwartz, *Journal of Experimental Psychology: Learning, Memory, and Cognition* (2014); revisão sistemática na *PLOS ONE* (2025)', 'Marily Oppezzo and Daniel Schwartz, *Journal of Experimental Psychology: Learning, Memory, and Cognition* (2014); systematic review in *PLOS ONE* (2025)'),
      how: [B('Quando estás preso num problema aberto (um título, uma solução, um plano), sai para andar 10 a 15 minutos.', 'When you are stuck on an open problem (a title, a solution, a plan), go for a 10 to 15-minute walk.'),
            B('Leva o problema numa frase e anota as ideias no telemóvel, sem as julgar.', 'Take the problem in one sentence and jot ideas on your phone, without judging them.'),
            B('Volta e escolhe sentado: andar ajuda a gerar ideias, sentar ajuda a decidir.', 'Come back and choose sitting down: walking helps generate ideas, sitting helps decide.')],
      ex: B('Não sabes como começar a apresentação. Dás uma volta ao quarteirão a pensar "que história quero contar?" e voltas com 6 aberturas possíveis.', 'You do not know how to open the presentation. You walk around the block thinking "what story do I want to tell?" and come back with 6 possible openings.'),
      warn: B('Ajuda na fase de gerar ideias (pensamento divergente). Para chegar a uma única resposta certa, os estudos não mostram vantagem.', 'It helps in the idea-generating phase (divergent thinking). For reaching a single right answer, studies show no benefit.'),
      know: B('Nas experiências de Oppezzo e Schwartz (2014), andar — numa passadeira ou na rua — aumentou as ideias criativas em relação a estar sentado, e o efeito continuou depois de voltar a sentar. Uma revisão sistemática de 2025 encontrou um efeito grande no pensamento divergente e nenhum efeito claro no convergente.', 'In Oppezzo and Schwartz’s experiments (2014), walking — on a treadmill or outside — increased creative ideas compared with sitting, and the effect lasted after sitting back down. A 2025 systematic review found a large effect on divergent thinking and no clear effect on convergent thinking.'),
      rel: ['pausas', 'flow', 'satisficing', 'dez-dez-dez'] },

    { id: 'dizer-objetivos', th: ['proc', 'pri'], ev: 'mixed', books: [],
      name: B('Contar os objetivos aos outros faz desistir?', 'Does telling people your goals make you quit?'),
      one: B('Há quem diga que anunciar um objetivo dá a satisfação antes do tempo. Os estudos apontam para os dois lados: depende do que contas e a quem.', 'Some say announcing a goal gives you the satisfaction too early. Studies point both ways: it depends on what you share and with whom.'),
      src: B('Peter Gollwitzer e colegas, *Psychological Science* (2009); meta-análise de Benjamin Harkin e colegas (2016) sobre acompanhar o progresso', 'Peter Gollwitzer and colleagues, *Psychological Science* (2009); meta-analysis by Benjamin Harkin and colleagues (2016) on progress monitoring'),
      how: [B('Não anuncies identidades ("vou ser escritor"): conta planos e progresso ("escrevo 300 palavras por dia; esta semana fiz 4 dias").', 'Do not announce identities ("I’m going to be a writer"): share plans and progress ("I write 300 words a day; this week I did 4 days").'),
            B('Escolhe alguém que te vá perguntar pelo progresso, não só aplaudir a intenção.', 'Choose someone who will ask about your progress, not just applaud the intention.'),
            B('Se notares que falar do plano já te sabe a "feito", guarda-o para ti até ao primeiro resultado.', 'If talking about the plan already feels like "done", keep it to yourself until the first result.')],
      ex: B('Em vez de publicares "este ano vou correr uma maratona", combinas com uma amiga enviar-lhe o registo das corridas todos os domingos.', 'Instead of posting "this year I’ll run a marathon", you agree to send a friend your running log every Sunday.'),
      warn: B('Contar a quem te pressiona demasiado pode virar ansiedade. Escolhe uma pessoa que apoie.', 'Telling someone who pushes too hard can turn into anxiety. Choose a supportive person.'),
      know: B('Em quatro experiências de Gollwitzer et al. (2009), intenções ligadas à identidade que outros notaram foram menos postas em prática — mas só em pessoas muito comprometidas com o objetivo. Não encontrámos repetições diretas. Em sentido contrário, na meta-análise de Harkin et al. (2016), registar o progresso teve mais efeito quando era tornado público.', 'In four experiments by Gollwitzer et al. (2009), identity-related intentions that others noticed were acted on less — but only in people highly committed to the goal. We found no direct replications. Pointing the other way, in Harkin et al.’s meta-analysis (2016), monitoring progress had a bigger effect when it was made public.'),
      rel: ['registar-habitos', 'compromisso-previo', 'woop', 'intencoes-implementacao'] }
  );
})();
