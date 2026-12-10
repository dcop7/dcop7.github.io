/* Diogo Productivity — textos do shell, registados no I18n partilhado do
   portal (mesma preferência de língua: localStorage['site-lang']). Os
   textos das páginas vivem nos dados, em {pt,en}. */
(function () {
  'use strict';
  if (typeof I18n === 'undefined' || !I18n.add) return;
  I18n.add({
    pt: {
      'pr.skip': 'Saltar para o conteúdo', 'pr.nav.areas': 'Secções',
      'pr.area.home': 'Início', 'pr.area.home.d': 'Por onde começar: os conceitos que mais compensam e os temas',
      'pr.area.concepts': 'Conceitos', 'pr.area.flows': 'Workflows', 'pr.area.system': 'Sistema',
      'pr.area.system.d': 'Caderno, Todoist e notas a trabalhar em conjunto',
      'pr.area.sheets': 'Cheatsheets', 'pr.area.sheets.d': 'O sistema numa folha: filtros, pesquisas e revisão, para consultar ou imprimir',
      'pr.area.concepts.d': 'Ideias curtas sobre produtividade, tempo, hábitos, foco e decisões', 'pr.area.flows.d': 'Rotinas passo a passo, com exemplos em várias ferramentas',
      'pr.lang.title': 'Switch to English', 'pr.lang.switch': 'English', 'pr.lang.btn': 'EN',
      'pr.theme': 'Mudar o tema', 'pr.theme.switch': 'Tema claro / escuro', 'pr.portal.title': 'Voltar ao Diogo Universe',
      'pr.menu.open': 'Abrir índice', 'pr.menu.close': 'Fechar índice',
      'pr.foot.about': 'Ideias de produtividade explicadas de forma simples — de onde vêm, como se aplicam e o que diz a investigação — e workflows para as pôr em prática. Funciona offline.',
      'pr.foot.areas': 'Secções', 'pr.foot.short': 'Atalhos', 'pr.foot.base': 'Diogo Productivity · parte do Diogo Universe', 'pr.foot.local': 'Sem contas · funciona offline',
      'pr.s.start': 'Começa por aqui', 'pr.s.books': 'Conceitos por livro', 'pr.s.week': 'Planear a semana', 'pr.s.rank': 'O que mais compensa',
      'pr.offline': 'Sem ligação. O que já abriste continua disponível.', 'pr.online': 'Ligação restabelecida.',
      'pr.site.tag': 'produtividade explicada de forma simples',
      'pr.find': 'Procurar', 'pr.find.title': 'Procurar (tecla /)',
    },
    en: {
      'pr.skip': 'Skip to content', 'pr.nav.areas': 'Sections',
      'pr.area.home': 'Home', 'pr.area.home.d': 'Where to start: the concepts that pay off most, and the themes',
      'pr.area.concepts': 'Concepts', 'pr.area.flows': 'Workflows', 'pr.area.system': 'System',
      'pr.area.system.d': 'Notebook, Todoist and notes working together',
      'pr.area.sheets': 'Cheatsheets', 'pr.area.sheets.d': 'The system on one sheet: filters, searches and review, to look up or print',
      'pr.area.concepts.d': 'Short ideas on productivity, time, habits, focus and decisions', 'pr.area.flows.d': 'Step-by-step routines, with examples in several tools',
      'pr.lang.title': 'Mudar para português', 'pr.lang.switch': 'Português', 'pr.lang.btn': 'PT',
      'pr.theme': 'Change theme', 'pr.theme.switch': 'Light / dark theme', 'pr.portal.title': 'Back to Diogo Universe',
      'pr.menu.open': 'Open index', 'pr.menu.close': 'Close index',
      'pr.foot.about': 'Productivity ideas explained simply — where they come from, how to apply them and what research says — plus workflows to put them into practice. Works offline.',
      'pr.foot.areas': 'Sections', 'pr.foot.short': 'Shortcuts', 'pr.foot.base': 'Diogo Productivity · part of Diogo Universe', 'pr.foot.local': 'No accounts · works offline',
      'pr.s.start': 'Start here', 'pr.s.books': 'Concepts by book', 'pr.s.week': 'Plan your week', 'pr.s.rank': 'What pays off most',
      'pr.offline': 'Offline. What you have already opened is still available.', 'pr.online': 'Back online.',
      'pr.site.tag': 'productivity explained simply',
      'pr.find': 'Search', 'pr.find.title': 'Search (/ key)',
    },
  });
})();
