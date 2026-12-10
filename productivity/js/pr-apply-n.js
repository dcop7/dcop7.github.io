/* ══════════════════════════════════════════════════════════════════
   Diogo Productivity — conceitos: como aplicar em Capacities e Joplin
   ──────────────────────────────────────────────────────────────────
   Junta { capacities, joplin } ao `apply` dos conceitos em que as notas
   ajudam de facto (os mesmos que já tinham Obsidian). Carrega depois de
   pr-apply-a.js e pr-apply-b.js.
   ══════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  const c = (pt, en) => ({ capacities: { pt, en } }), j = (pt, en) => ({ joplin: { pt, en } });
  const A = {
    capturar: { ...c('Uma linha na nota diária, sem escolher sítio. Arrumas depois, ligando-a com @.', 'One line in the daily note, without choosing a place. Sort it later by linking it with @.'),
      ...j('Uma nota nova no caderno "Entrada", só com o título. Arrumas depois.', 'A new note in an "Inbox" notebook, with just a title. Sort it later.') },
    'proxima-acao': { ...c('No tipo "Projeto", uma propriedade de texto "Próxima ação" que atualizas sempre que acabas uma.', 'In your "Project" type, a text property "Next action" that you update every time you finish one.'),
      ...j('Na primeira linha da nota do projeto, "Próxima ação: …", que mudas quando a fazes.', 'On the first line of the project note, "Next action: …", which you change when you do it.') },
    'algum-dia': { ...c('Uma etiqueta #algum_dia nas ideias que podem esperar: abrir a etiqueta mostra-as todas.', 'A #someday tag on ideas that can wait: opening the tag shows them all.'),
      ...j('Um caderno "Algum dia". Arrasta a nota para "Projetos" quando for altura.', 'A "Someday" notebook. Drag the note to "Projects" when the time comes.') },
    para: { ...c('Em vez de pastas, tipos de objeto: "Projeto" e "Área". Os recursos ligam-se a eles com @.', 'Instead of folders, object types: "Project" and "Area". Resources link to them with @.'),
      ...j('Quatro cadernos numerados: 1 Projetos, 2 Áreas, 3 Recursos, 4 Arquivo. Ao acabar um projeto, arrasta-o para o Arquivo.', 'Four numbered notebooks: 1 Projects, 2 Areas, 3 Resources, 4 Archive. When a project ends, drag it to Archive.') },
    zettelkasten: { ...c('Um tipo "Ideia", com uma página por ideia. As ligações de entrada mostram que ideias apontam para ela.', 'An "Idea" type, with one page per idea. The backlinks show which ideas point to it.'),
      ...j('Uma nota por ideia, com uma frase no título. Copia a ligação Markdown de uma nota para a ligares a outra.', 'One note per idea, with a sentence as its title. Copy a note’s Markdown link to connect it to another.') },
    bujo: c('A nota diária como registo rápido, com os mesmos símbolos no início de cada linha.', 'The daily note as a quick log, with the same symbols at the start of each line.'),
    checklists: { ...c('Um modelo com caixas de verificação, que aplicas a cada página nova do mesmo tipo.', 'A template with checkboxes that you apply to each new page of the same type.'),
      ...j('Uma nota com "- [ ]" em cada linha. Duplica-a sempre que precisares da lista outra vez.', 'A note with "- [ ]" on each line. Duplicate it whenever you need the list again.') },
    'fecho-do-dia': c('No fim da nota diária, duas linhas: o que ficou a meio e a primeira tarefa de amanhã.', 'At the end of the daily note, two lines: what is half done and tomorrow’s first task.'),
    smart: { ...c('Um tipo "Objetivo" com propriedades para a meta, o valor atual e o prazo.', 'A "Goal" type with properties for the target, current value and deadline.'),
      ...j('Uma nota do tipo tarefa por objetivo: a frase SMART no topo e o prazo no alarme.', 'A to-do note per goal: the SMART sentence on top and the deadline in the alarm.') },
    woop: { ...c('Um modelo com os quatro títulos, no tipo "Objetivo", e uma propriedade com a data de revisão.', 'A template with the four headings, in a "Goal" type, plus a property for the review date.'),
      ...j('Uma nota do tipo tarefa com os quatro títulos; o alarme lembra-te de a rever daqui a 2 semanas.', 'A to-do note with the four headings; the alarm reminds you to review it in 2 weeks.') },
    'residuo-atencao': j('Uma linha "Retomar:" no topo da nota do trabalho em curso.', 'A "Resume:" line at the top of the note for your work in progress.'),
    'dez-dez-dez': { ...c('Um tipo "Decisão" com um modelo de três títulos. A página fica para releres meses depois.', 'A "Decision" type with a three-heading template. The page stays for you to reread months later.'),
      ...j('Uma nota por decisão, com três títulos e a escolha no fim, para releres meses depois.', 'One note per decision, with three headings and the choice at the end, to reread months later.') },
    franklin: j('Uma nota com duas listas e o peso entre parênteses; acrescenta razões durante uns dias.', 'A note with two lists and the weight in brackets; add reasons over a few days.'),
    zeigarnik: c('Uma linha com o próximo passo no fim da página em que estavas a trabalhar.', 'One line with the next step at the end of the page you were working on.'),
    caminhar: j('No telemóvel, dita ou escreve as ideias numa nota nova assim que paras.', 'On your phone, dictate or type your ideas into a new note as soon as you stop.'),
  };
  PrData.CONCEPTS.forEach(x => { if (A[x.id]) x.apply = Object.assign(x.apply || {}, A[x.id]); });
})();
