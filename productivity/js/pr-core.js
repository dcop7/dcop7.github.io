/* ══════════════════════════════════════════════════════════════════
   Diogo Productivity — utilitários partilhados (global `Pr`)
   ──────────────────────────────────────────────────────────────────
   • esc / L / t / tx — escapar HTML, texto bilingue {pt,en}, I18n
   • THEMES           — os temas dos conceitos (cor + nome)
   • EV / evTag       — as quatro etiquetas de evidência
   • ICON, stagger, toast, crumbs
   ══════════════════════════════════════════════════════════════════ */
const Pr = (function () {
  'use strict';

  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const lang = () => (typeof I18n !== 'undefined' ? I18n.getLang() : 'pt') === 'en' ? 'en' : 'pt';
  const L = v => v == null ? '' : (typeof v === 'object' && !Array.isArray(v)) ? (v[lang()] != null ? v[lang()] : (v.pt != null ? v.pt : v.en || '')) : String(v);
  const t = (k, vars) => (typeof I18n !== 'undefined' ? I18n.t(k, vars) : k);
  const tx = (pt, en) => lang() === 'en' ? en : pt;
  const B = (pt, en) => ({ pt, en });
  const $ = (s, el) => (el || document).querySelector(s);
  const $$ = (s, el) => Array.from((el || document).querySelectorAll(s));
  /* texto rico mínimo: **negrito** e *itálico* (depois de escapar) */
  const md = s => esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\*(.+?)\*/g, '<em>$1</em>');
  const fold = s => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

  /* ── temas dos conceitos ── */
  const THEMES = {
    org:  { c: 't-org',  name: B('Organizar', 'Organizing'),        d: B('Tirar as coisas da cabeça e dar-lhes um lugar.', 'Getting things out of your head and giving them a home.') },
    time: { c: 't-time', name: B('Gestão do tempo', 'Time'),         d: B('Planear o dia e a semana com o tempo que existe de verdade.', 'Planning the day and week with the time you really have.') },
    pri:  { c: 't-pri',  name: B('Prioridades', 'Priorities'),       d: B('Escolher o que merece atenção — e o que fica de fora.', 'Choosing what deserves attention — and what stays out.') },
    proc: { c: 't-proc', name: B('Procrastinação', 'Procrastination'), d: B('Porque adiamos e como começar mesmo assim.', 'Why we put things off and how to start anyway.') },
    hab:  { c: 't-hab',  name: B('Hábitos', 'Habits'),               d: B('Fazer as coisas certas sem ter de decidir todos os dias.', 'Doing the right things without deciding every day.') },
    foc:  { c: 't-foc',  name: B('Foco e energia', 'Focus & energy'), d: B('Proteger a atenção e descansar a sério.', 'Protecting attention and resting properly.') },
    dec:  { c: 't-dec',  name: B('Decisões', 'Decisions'),           d: B('Decidir melhor, mais depressa, e com menos arrependimento.', 'Deciding better, faster and with less regret.') },
  };
  const themeTag = id => THEMES[id] ? `<span class="th-tag ${THEMES[id].c}">${esc(L(THEMES[id].name))}</span>` : '';

  /* ── etiquetas de evidência ── */
  const EV = {
    res:   { name: B('Estudado', 'Studied'), d: B('Há investigação publicada que apoia a ideia.', 'Published research supports the idea.') },
    mixed: { name: B('Evidência mista', 'Mixed evidence'), d: B('Há estudos, mas os resultados não são claros ou dependem do contexto.', 'There are studies, but results are unclear or depend on context.') },
    auth:  { name: B('Da prática', 'From practice'), d: B('Vem da experiência de um autor ou de quem o usa. Ainda não foi testado em estudos — experimenta e vê se resulta contigo.', 'Comes from the experience of an author or of people who use it. Not yet tested in studies — try it and see if it works for you.') },
    myth:  { name: B('Mito', 'Myth'), d: B('Uma ideia popular que a investigação não confirma.', 'A popular idea that research does not confirm.') },
  };
  const evTag = k => EV[k] ? `<span class="ev-tag ev-${k}" title="${esc(L(EV[k].d))}">${esc(L(EV[k].name))}</span>` : '';

  /* ── ferramentas dos workflows (só nomes, sem logótipos) ── */
  const TOOLS = {
    paper:    { name: B('Papel', 'Paper'), d: B('Caderno ou folha', 'Notebook or sheet') },
    tasks:    { name: B('Todoist', 'Todoist'), d: B('ou outra app de tarefas', 'or another task app') },
    calendar: { name: B('Calendário', 'Calendar'), d: B('Google, Outlook, Apple…', 'Google, Outlook, Apple…') },
    notion:   { name: B('Notion', 'Notion'), d: B('páginas e bases de dados', 'pages and databases'), notes: 1 },
    obsidian: { name: B('Obsidian', 'Obsidian'), d: B('notas em Markdown, no teu disco', 'Markdown notes, on your own disk'), notes: 1 },
    capacities: { name: B('Capacities', 'Capacities'), d: B('objetos ligados entre si', 'objects linked to each other'), notes: 1 },
    joplin:   { name: B('Joplin', 'Joplin'), d: B('código aberto, sincroniza com o Dropbox', 'open source, syncs with Dropbox'), notes: 1 },
  };
  /* a ordem dos separadores: papel, tarefas, calendário e, agrupadas, as apps de notas */
  const TOOL_ORDER = Object.keys(TOOLS);
  const NOTES = TOOL_ORDER.filter(k => TOOLS[k].notes);
  /* separadores em grupos: [k…] soltos e as apps de notas juntas, com rótulo */
  function toolGroups(keys, item) {
    const ks = TOOL_ORDER.filter(k => keys.includes(k)), n = ks.filter(k => TOOLS[k].notes);
    return ks.filter(k => !TOOLS[k].notes).map(item).join('') +
      (n.length > 1 ? `<span class="tg" role="presentation"><span class="tg-k" aria-hidden="true">${esc(tx('Notas', 'Notes'))}</span>${n.map(item).join('')}</span>` : n.map(item).join(''));
  }

  /* ── índice "Nesta página" (conceito, workflow e sistema) ──
     na lateral acompanha a leitura; em ecrãs estreitos é um bloco que abre e fecha */
  const tocList = (route, secs) => `<ol>${secs.map(([id, h]) => `<li><a href="#${route}" data-to="${id}">${esc(h)}</a></li>`).join('')}</ol>`;
  const toc = (route, secs) => `<nav class="cp-toc" aria-label="${esc(tx('Nesta página', 'On this page'))}"><p class="cp-h">${esc(tx('Nesta página', 'On this page'))}</p>${tocList(route, secs)}</nav>`;
  const tocMobile = (route, secs) => `<details class="toc-m"><summary>${esc(tx('Nesta página', 'On this page'))}</summary>${tocList(route, secs)}</details>`;
  let _spy = null;
  function wireToc(el) {
    const links = $$('[data-to]', el);
    links.forEach(a => a.addEventListener('click', e => {
      const t = document.getElementById(a.dataset.to); if (!t) return;
      e.preventDefault(); e.stopPropagation();
      const d = a.closest('details'); if (d) d.open = false;
      t.scrollIntoView({ block: 'start', behavior: motionOk() ? 'smooth' : 'auto' });
      const h = t.querySelector('h2'); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); }
    }));
    if (_spy) removeEventListener('scroll', _spy);
    const side = $$('.cp-toc [data-to]', el), secs = side.map(a => document.getElementById(a.dataset.to));
    if (!side.length) { _spy = null; return; }
    let tick = 0;
    const mark = () => {
      tick = 0;
      let on = 0; secs.forEach((s, i) => { if (s && s.getBoundingClientRect().top < innerHeight * .34) on = i; });
      if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) on = secs.length - 1;
      side.forEach((a, i) => { if (i === on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
    };
    _spy = () => { if (!tick) tick = requestAnimationFrame(mark); };
    addEventListener('scroll', _spy, { passive: true });
    mark();
  }

  const ICON = {
    arrow: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    back: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>',
    search: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>',
    book: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 21V5M8 7h7"/></svg>',
    rank: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 20V12M12 20V5M19 20v-5"/></svg>',
    clock: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
    copy: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 0 1 2-2h8"/></svg>',
    print: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 9V4h10v5M7 17H4v-7h16v7h-3"/><rect x="7" y="14" width="10" height="6"/></svg>',
    check: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
    x: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  };

  const reduced = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const motionOk = () => typeof anime !== 'undefined' && !reduced();
  function stagger(els) {
    els = Array.from(els || []).slice(0, 24);
    if (!els.length || !motionOk()) return;
    anime({ targets: els, opacity: [0, 1], translateY: [8, 0], duration: 300, delay: anime.stagger(24), easing: 'cubicBezier(.22,.9,.32,1)',
      complete: () => els.forEach(e => { e.style.transform = ''; e.style.opacity = ''; }) });
  }

  let _toastT = 0;
  function toast(msg) {
    const el = $('#pr-toast'); if (!el) return;
    el.textContent = msg; el.hidden = false;
    clearTimeout(_toastT);
    _toastT = setTimeout(() => { el.hidden = true; }, 2600);
  }

  const crumbs = (items) => `<nav class="pr-crumbs" aria-label="${esc(tx('Caminho', 'Breadcrumb'))}">${items.map((it, i) =>
    (i ? '<span aria-hidden="true">›</span>' : '') + (it.href ? `<a href="${esc(it.href)}">${esc(it.label)}</a>` : `<span>${esc(it.label)}</span>`)).join('')}</nav>`;

  return { esc, L, t, tx, B, lang, $, $$, md, fold, THEMES, themeTag, EV, evTag, TOOLS, TOOL_ORDER, NOTES, toolGroups, toc, tocMobile, wireToc, ICON, motionOk, stagger, toast, crumbs };
})();
