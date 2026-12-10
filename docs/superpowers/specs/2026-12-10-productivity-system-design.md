# Diogo Productivity — área "Sistema" + Capacities e Joplin + revisão do UI (design)

Data: 10 dez 2026 · opção A escolhida pelo utilizador, com liberdade para melhorar o UI de ponta a ponta

## Porquê
O utilizador usa caderno + Todoist + uma app de notas e quer mostrar as ferramentas a trabalhar em
conjunto, com um exemplo e cheatsheets. Quer também Capacities e Joplin ao lado de Notion e Obsidian.
Reparou em bugs visuais (o índice "Nesta página" passava por cima dos blocos seguintes).

## Objetivos
- **Ferramentas:** Capacities e Joplin nos workflows que já tinham Obsidian e nas dicas dos conceitos.
- **04 Sistema:** uma página (`#sistema/<app>`) com a ideia, uma semana, a revisão de sexta e a montagem.
  Caderno e Todoist escrevem-se uma vez; só muda o que depende da app de notas.
- **Cheatsheet** de uma página por app (`#cheatsheets/<app>`), para consultar e imprimir em A4. Área própria, 05, a pedido do utilizador.
- **UI:** corrigir os defeitos encontrados na auditoria e deixar conceito, workflow e sistema com a mesma estrutura.

## Não-objetivos
- Sem perfis, sem tabela comparativa de apps, sem preços.
- Sem publicar os ficheiros de `workflow/` (ficam no `.gitignore`) nem o exemplo técnico (SLO, radar, riscos…).

## Abordagens
A. Área própria com um seletor de app (**escolhida**) · B. mais um workflow (as ferramentas aí são alternativas, aqui
trabalham juntas) · C. quatro guias completos (70–80% repetido, difícil de manter).

## Exemplo
Coordenas uma equipa pequena. Projetos: Mudança de escritório (agora), Site novo (a seguir), Formação da equipa
(em pausa). Semana de 23 a 27 nov 2026 (sem feriados). Cinco notas, cinco destinos.

## Decisões minhas (a partir da verificação na documentação, 10 dez 2026)
- Todoist: só dois filtros (`atrasada | 7 dias` e `buscar: insistir`; em inglês, `overdue | 7 days` e `search: chase`);
  "Hoje" já é uma vista da app. As palavras dos filtros têm de estar na língua da app.
- Joplin: notas antigas = `-created:day-35` (os ficheiros tinham o filtro ao contrário).
- Obsidian: sem o modelo semanal com Templater (não testado); abre-se as notas diárias da semana.
- Capacities: só o que existe em todos os planos (painel do tipo com filtro e ordenação, backlinks, etiquetas).
- A app escolhida vive no endereço; a última fica também guardada só no browser (`localStorage['pr-notes']`),
  para `#sistema` e `#cheatsheets` abrirem nela.
