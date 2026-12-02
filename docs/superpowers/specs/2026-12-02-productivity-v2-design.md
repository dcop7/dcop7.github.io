# Diogo Productivity v2 — conceitos + workflows (design)

Data: 2 dez 2026 · aprovado pelo utilizador ("refaz tudo")

## Porquê
O microsite `/productivity/` ficou difícil de perceber: 4 áreas, 2 percursos, 19 capítulos,
9 laboratórios, um playground ao estilo Notion, um "mundo de exemplo" com 2 cenários,
caminhos por perfil e etiquetas por todo o lado. O utilizador quer algo **simples, útil,
genérico para qualquer pessoa**, com boa informação e fácil de entender.

## Objetivos
- **Conceitos**: muitas fichas curtas (≈60) sobre produtividade, procrastinação, gestão do
  tempo, prioridades, decisões, hábitos, foco/energia — cada uma com a origem (livro/autor),
  como fazer, um exemplo, quando não resulta e o que se sabe.
- **Workflows**: rotinas passo a passo, cada uma mostrada em várias ferramentas (papel,
  app de tarefas tipo Todoist, Notion, Obsidian, calendário) com "prints" recriados.
- Vista **por livro** dentro de Conceitos.

## Não-objetivos / anti-objetivos
- Sem perfis de visitante, sem cenários, sem mundo de exemplo, sem playground nem laboratórios.
- **Sem diretório/comparação de ferramentas** (as ferramentas mudam com o tempo).
- Sem capturas reais de apps nem logótipos (regras de licenças): as imagens são recriações
  em HTML/CSS, genéricas no pormenor, com nota "as apps mudam de aspeto".
- Não afirmar números/estudos que não se consigam sustentar; atribuições duvidosas ditas como tal
  (ex.: "eat the frog" ≠ Mark Twain; as duas "regras dos 2 minutos" separadas).

## Abordagens consideradas
1. **Refazer por dentro mantendo a casca** (cabeçalho, rodapé, tokens, PT/EN, tema, SW/PWA) — **escolhida**.
2. Aproveitar capítulos e cortar laboratórios — rejeitada: a confusão (4 espécies, 2 percursos) ficava no texto.
3. Mover para secção do portal — rejeitada: perde-se o microsite.

## Desenho
- Navegação: marca (Início) · 01 Conceitos · 02 Workflows.
- Rotas: `''` início · `conceitos` (filtro por tema + pesquisa) · `conceitos/livros` · `conceitos/<id>` ·
  `workflows` · `workflows/<id>[/<ferramenta>]`. Rotas antigas (`aprender/*`, `explorar/*`,
  `experimentar/*`, `aplicar/*`, `mundo`) redirecionam para o sítio mais próximo.
- Etiquetas de evidência (4, explicadas no início): Estudado · Evidência mista · Ideia de autor · Mito.
- Dados em JS (`pr-concepts.js`, `pr-flows.js`), bilingues `{pt,en}`; renderizadores de "prints"
  em `pr-mock.js` (papel, tarefas, notion, obsidian, calendário) com marcadores numerados que
  ligam aos passos.
- Ficheiros antigos (seed/world/notion/capture/week/apply/explore/learn/mind/tools) apagados.
  Chaves antigas de localStorage (`pr-world-v1:*`, `pr-mind-v1`) limpas no arranque.

## Deixado ao construtor
Lista exata de conceitos e workflows, texto, layout visual dentro da direção "papel e tinta".
