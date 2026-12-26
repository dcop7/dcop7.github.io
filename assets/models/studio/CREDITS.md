# Estúdio virtual — sujeito 3D: créditos e licença

As pastas `ines/`, `davi/` e `artur/` (cada uma com `subject.glb` e texturas em
`tex/`) são as três pessoas do Estúdio virtual (Fotografia › Estúdio). São pessoas
**sintéticas**: nenhum modelo corresponde a uma pessoa real.

## Origem — MakeHuman, CC0 1.0

Todos os dados de partida vêm do projeto **MakeHuman** (makehumancommunity.org):

| Parte | Ficheiro de origem |
|---|---|
| Malha base hm08, targets `macrodetails/*` e `expression/units/caucasian/*`, rig `default.mhskel` + pesos, olhos `high-poly` + `brown_eye.png` | repositório oficial `makehumancommunity/makehuman` (`makehuman/data/`) |
| Inês: pele `young_caucasian_female`, cabelo `long01`, `eyebrow010`, `eyelashes01`, `female_casualsuit01`, `shoes06` | pacote oficial `makehuman_system_assets_cc0.zip` |
| Davi: pele `young_african_male`, linha do cabelo de `afro01`, `eyebrow012`, `eyelashes02`, `male_casualsuit01`, `shoes01` | idem |
| Artur: pele `old_caucasian_male`, cabelo `short02` (tornado grisalho), `eyebrow012`, `eyelashes02`, `male_elegantsuit01`, `shoes04` | idem |

Licença: **CC0 1.0 Universal**. Do `LICENSE.md` do MakeHuman, secção C:
*"These assets have been released under CC0 1.0 Universal. In summary this means
that to the fullest extent possible, it is the intention of the MakeHuman project
that anyone can do whatever they want with it."* E secção D: *"the MakeHuman
project makes no claim whatsoever over output"*. Cada ficheiro de origem repete a
nota *"This asset was explicitly released as CC0 in september 2020"*.

A atribuição não é obrigatória; fica aqui por transparência.

## O que foi feito (tools/studio/build-subject.mjs)

- corpo e roupa subdivididos (Catmull-Clark), oclusão por vértice e relevo da pele
  calculados a partir da própria textura; ligeira expressão de sorriso;
- targets aplicados à malha base; esqueleto calculado a partir das articulações
  auxiliares; pose de braços caídos por skinning linear com os pesos oficiais;
- roupa, cabelo, olhos, sobrancelhas e pestanas ajustados ao corpo pelas regras
  `.mhclo` (e com os pesos herdados, para seguirem a pose);
- a córnea foi separada do globo ocular (camada só de reflexo, é dela que vêm os
  catchlights);
- o couro cabeludo foi pintado de castanho debaixo do cabelo;
- a t-shirt da Inês foi **repintada lisa, sem o logótipo MakeHuman** (marca
  registada do projeto — removida de propósito);
- o cabelo do Davi é desenhado no browser em camadas (`st-subject.mjs`);
- texturas reduzidas e convertidas para WebP.

Para regenerar: `cd tools/studio && npm i && node fetch.mjs && node build-subject.mjs`.

## O resto do estúdio

Flashes, modificadores (softbox, octabox, stripbox, sombrinhas, beauty dish,
refletor, grelha, snoot), rebatedor 5-em-1, tripés, girafa, câmara, fundo de
papel e sala são **geometria procedural original** (`photography/js/studio/st-gear.mjs`).
As texturas do chão, do papel e dos poros da pele são geradas por código. Não há
modelos, texturas ou HDRIs de terceiros no estúdio.

As fotografias do comparador de objetivas (`assets/photo/fov/`) são desta mesma cena,
feitas por `tools/photo-fov/bake.mjs`.
