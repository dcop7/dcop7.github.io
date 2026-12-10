# Diogo Productivity (`/productivity/`)

A microsite inside Diogo Universe that explains productivity simply, for anyone. There are no profiles, no sample world, no playground and no tool directory (tools change; the method is what lasts). It is static, has no build step, works offline and stores nothing about the visitor.

v2 (Dec 2026) replaced the old 4-area site (Aprender/Explorar/Experimentar/Aplicar). Design: `docs/superpowers/specs/2026-12-02-productivity-v2-design.md`.

## Sections and routes (hash router)

| Section | Routes |
|---|---|
| 01 Início | `#` — search, the 6 top-ranked concepts, themes, featured workflows, how to read the labels |
| 02 Conceitos | `#conceitos` (by theme, with search and theme chips), `#conceitos/tema/<th>`, `#conceitos/ranking` (evidence × ease, sortable, filter by theme), `#conceitos/livros` (by book), `#conceitos/<id>` (old `quatro-mil-semanas` redirects to `nao-da-para-tudo`) |
| 03 Workflows | `#workflows` (filter by tool), `#workflows/<id>[/<tool>]` (tool tabs: `paper`, `tasks`, `calendar`, then the notes apps `notion`, `obsidian`, `capacities`, `joplin`) |
| 04 Sistema | `#sistema[/<app>]` (notebook + Todoist + a notes app working together; `<app>` is a notes app) |
| 05 Cheatsheets | `#cheatsheets[/<app>]` (the same system on one A4 sheet, with a copy button per command and print styles) |
| Search | magnifier in the header, `/` or Ctrl/⌘+K opens a dialog that searches concepts, workflows and the system pages (`PrApp.openFind`) |

Old routes redirect (`LEGACY` in `pr-app.js`): `aprender/*` and `explorar/*` go to `conceitos`, `experimentar/*` and `aplicar/*` go to `workflows` (or the matching workflow), and `mundo` goes to the home page. On load, `pr-app.js` removes the old `localStorage` keys (`pr-world-v1:*`, `pr-mind-v1`). The portal redirects `#produtividade[/…]` to `/productivity/#…` (`js/core/nav.js`).

## Content

- **Concepts** (`js/pr-concepts-a.js` creates `PrData = {BOOKS, CONCEPTS}`; `pr-concepts-b.js` and `pr-concepts-c.js` push the rest — 79 in all). There are 7 themes: `org` Organizar, `time` Gestão do tempo, `pri` Prioridades, `proc` Procrastinação, `hab` Hábitos, `foc` Foco e energia, `dec` Decisões. Each concept is shaped `{id, th:[…], ev, start?, books:[…], name, one, src, how:[…], ex, warn, know, rel:[…]}`, and every text field is `{pt,en}`.
- **Evidence labels** (`ev`): `res` Estudado · `mixed` Evidência mista · `auth` Ideia de autor · `myth` Mito. `know` says what research actually shows, citing the studies (validated against the papers in Dec 2026; say when a finding has not been replicated). Name concepts after the idea, not the book (the book goes in `src`/`books`).
- **Scores** (`js/pr-rank.js`, loaded after all concept files): each concept gets `e` (evidence 0–5) and `f` (ease 1–5) plus `fd` (why it is easy or hard). `e` must match `ev` (5–4 `res`, 3 `mixed`, 2–1 `auth`, 0 `myth`); a mismatch or a missing score logs a console warning. `PrData.RANKED()` sorts by `e + f`, ties by `e`; myths are not ranked. Theme views group concepts by `ev` (studies first) and sort each group by score. Keep the two "2-minute rules" separate: GTD's (do it now) is not Clear's (shrink the habit).
- **Workflows** (`js/pr-flows.js` creates `PrFlows`, 9 workflows; `js/pr-flows-b.js` pushes 10 more — 19 in all, and every concept appears in at least one) are shaped `{id, th, name, one, when, time, steps:[{t,d,c:[conceptIds]}], tools:{key:{mock, setup:[…]}}}`. Numbered markers `n` in a mock match the step number. Hovering a step highlights them; below 960px the tool tabs stick under the header; each step has a "Ver no exemplo" button that scrolls to its marker (hidden when the current tool's print has no such number).
- **Prints** (`js/pr-mock.js`, `PrMock.render(spec)`; styles in `css/pr-mock.css`) are recreated in HTML/CSS. They are never real screenshots and carry no logos. Kinds: `paper`, `tasks`, `notion`, `obsidian`, `capacities`, `joplin`, `calendar`. In dark mode the apps use their own dark look; paper stays paper, only dimmed. Calendar events shorter than 45 min render on one line; `w:'l'|'r'` puts two events side by side (plan vs actual). The sidebars hide below 540px (container query). Only describe stable, basic features of an app. Obsidian dated tasks need community plugins, so say so.

## Files

In grouped views cards carry no evidence label (the group heading says it); in search results the label shows when it is not `auth`. Short card sources come from `src`, or from `BY` in `pr-app.js` where the sentence does not cut well.

`pr-core.js` (`Pr`: helpers, `THEMES`, `EV`, `TOOLS`, page index, icons, toast) · `pr-app.js` (`PrApp`: views, routes, search) · `pr-shell.js` (header, menu, hash nav; `how:'keep'` swaps only the tool panel without scrolling) · `pr-i18n.js` (shell strings) · `css/pr-tokens.css` (colours, including `--th-*`) · `pr-ui.css` (shell) · `pr-site.css` (pages) · `pr-mock.css` (prints).

Type: Itim for large titles (`--pr-title`: hand-printed marker style, wider than Patrick Hand; one weight, so a light `-webkit-text-stroke` adds body), Schibsted Grotesk for card names, lists and the brand (`--pr-display`), Inter for text, Caveat for handwritten accents (`--pr-hand`, pen ink `--pr-pen`: section kickers and list numbers, as in a notebook), and JetBrains Mono for small data labels. Fraunces was dropped in Dec 2026 because it looked too academic.

`sw.js`: scope `/productivity/`, caches `prod-*` only. **Bump `CACHE` whenever code changes.**

The local sources `personal-productivity-system.md` and `workflow/` are gitignored. Never commit them.

## Page structure (v2.4, Dec 2026)

- **Concepts answer "what should I know?"** Each concept page has six numbered sections:
  1. What it is (with an example)
  2. Why it works (for myths: why it sounds true)
  3. Where it comes from
  4. What the research says (with the scores)
  5. How to apply it: the steps, plus "In your tools", one tip per tool, only where it fits (for myths: what to do instead)
  6. When it does not work

  The data is `why` and `apply` in `js/pr-apply-a.js` and `js/pr-apply-b.js`; `js/pr-apply-n.js` adds Capacities and Joplin.
- **The "All" concepts view** is grouped only by evidence: backed by studies, mixed, from practice, myths.
  - The `auth` label is now "Da prática, ainda sem estudos" / "From practice, not yet studied". It replaced "ideia de autor".
  - Theme filters keep the same evidence grouping.
- **Workflows answer "how do I do this?"** Each workflow page has:
  1. The problem and the result
  2. The concepts involved
  3. Step by step
  4. In your tools: setup and an example of the end result per tool, plus a "Combine" tab
  5. Upkeep and next steps

  The data is `prob`, `res`, `combo`, `keep` and `grow` in `js/pr-flows-x.js`. `js/pr-flows-n.js` adds the Capacities and Joplin examples to the 8 workflows that have Obsidian.

## System area and shared page layout (v3, Dec 2026)

- **System** shows the tools working together. Notebook and Todoist are the fixed part (the author's choice); the notes app varies. Design: `docs/superpowers/specs/2026-12-10-productivity-system-design.md`.
  - `js/pr-system-data.js` (`PrSystemData`) holds the example week (23 to 27 Nov 2026, a small team moving office) and, per app, `info`, `rec`, `note`, `fiche`, `mocks`, the app-specific review steps (`proj`, `fresh`, `old`), `setup`, `limits` and `sheet`. What is common is written once.
  - `js/pr-system.js` (`PrSystem`) renders the page, the cheatsheet, the home teaser and the search entries. Switching app uses `how:'keep'`: only the section bodies change and the reading position stays.
  - The last notes app chosen is kept in `localStorage['pr-notes']`, so `#sistema` and `#cheatsheets` open on it.
  - The Joplin searches were run on Joplin 3.7.1 (Dec 2026). `-due:day+7` also returns to-dos with no alarm, and notebook names must match accents.
  - Todoist filter words must be in the app's language, so each filter has a Portuguese and an English version.
  - No comparison table and no prices: each app only lists what to know about it.
- **Sidebar:** concept, workflow and system pages share `Pr.toc`, `Pr.tocMobile` and `Pr.wireToc` (current section highlighted). The whole `.cp-stick` block is sticky. Never make only the index sticky: it slid over the blocks below it.
- **Notes apps** are the `TOOLS` with `notes: 1`. `Pr.toolGroups` groups them in filters and tabs; a card with three or more shows one "4 apps de notas" chip.
