# Diogo Productivity (`/productivity/`)

A microsite inside Diogo Universe that explains productivity simply, for anyone. There are no profiles, no sample world, no playground and no tool directory (tools change; the method is what lasts). It is static, has no build step, works offline and stores nothing about the visitor.

v2 (Dec 2026) replaced the old 4-area site (Aprender/Explorar/Experimentar/Aplicar). Design: `docs/superpowers/specs/2026-12-02-productivity-v2-design.md`.

## Sections and routes (hash router)

| Section | Routes |
|---|---|
| Início | `#` — search, "start here" concepts, themes, featured workflows, how to read the labels |
| 01 Conceitos | `#conceitos` (by theme, with search and theme chips), `#conceitos/tema/<th>`, `#conceitos/livros` (by book), `#conceitos/<id>` |
| 02 Workflows | `#workflows`, `#workflows/<id>[/<tool>]` (tool tabs: `paper`, `tasks`, `notion`, `obsidian`, `calendar`) |

Old routes redirect (`LEGACY` in `pr-app.js`): `aprender/*` and `explorar/*` go to `conceitos`, `experimentar/*` and `aplicar/*` go to `workflows` (or the matching workflow), and `mundo` goes to the home page. On load, `pr-app.js` removes the old `localStorage` keys (`pr-world-v1:*`, `pr-mind-v1`). The portal redirects `#produtividade[/…]` to `/productivity/#…` (`js/core/nav.js`).

## Content

- **Concepts** (`js/pr-concepts-a.js` creates `PrData = {BOOKS, CONCEPTS}`; `pr-concepts-b.js` pushes the rest). There are 7 themes: `org` Organizar, `time` Gestão do tempo, `pri` Prioridades, `proc` Procrastinação, `hab` Hábitos, `foc` Foco e energia, `dec` Decisões. Each concept is shaped `{id, th:[…], ev, start?, books:[…], name, one, src, how:[…], ex, warn, know, rel:[…]}`, and every text field is `{pt,en}`.
- **Evidence labels** (`ev`): `res` Estudado · `mixed` Evidência mista · `auth` Ideia de autor · `myth` Mito. `know` says what research actually shows. Keep the two "2-minute rules" separate: GTD's (do it now) is not Clear's (shrink the habit).
- **Workflows** (`js/pr-flows.js`, `PrFlows`) are shaped `{id, th, name, one, when, time, steps:[{t,d,c:[conceptIds]}], tools:{key:{mock, setup:[…]}}}`. Numbered markers `n` in a mock match the step number; hovering a step highlights them.
- **Prints** (`js/pr-mock.js`, `PrMock.render(spec)`; styles in `css/pr-mock.css`) are recreated in HTML/CSS. They are never real screenshots and carry no logos. Kinds: `paper`, `tasks`, `notion`, `obsidian`, `calendar`. Each tool keeps its own look regardless of the site theme. The sidebars hide below 540px (container query). Only describe stable, basic features of an app. Obsidian dated tasks need community plugins, so say so.

## Files

`pr-core.js` (`Pr`: helpers, `THEMES`, `EV`, `TOOLS`, icons, toast) · `pr-app.js` (`PrApp`: views, routes, search) · `pr-shell.js` (header, menu, hash nav; `how:'keep'` swaps only the tool panel without scrolling) · `pr-i18n.js` (shell strings) · `css/pr-tokens.css` (colours, including `--th-*`) · `pr-ui.css` (shell) · `pr-site.css` (pages) · `pr-mock.css` (prints).

`sw.js`: scope `/productivity/`, caches `prod-*` only. **Bump `CACHE` whenever code changes.**

The local source `personal-productivity-system.md` is gitignored. Never commit it.
