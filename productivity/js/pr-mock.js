/* ══════════════════════════════════════════════════════════════════
   Diogo Productivity — "prints" recriados (global `PrMock`)
   ──────────────────────────────────────────────────────────────────
   Ilustrações em HTML/CSS de como um workflow fica em cada ferramenta.
   NÃO são capturas reais nem usam logótipos: imitam o aspeto geral
   (papel, app de tarefas tipo Todoist, Notion, Obsidian, Capacities,
   Joplin, calendário).
   Qualquer item pode ter `n` → um marcador numerado que liga ao passo
   do workflow com o mesmo número.

   PrMock.render(spec) → HTML. Tipos:
   • paper    { title, date, blocks:[ {h}|{li,b,n}|{txt}|{grid:{rows,days,marks}}|{cols:[[…],[…]]} ] }
              b: task|done|moved|event|note|star|sched · sistema: box|check|arrow|cross
   • tasks    { side:[{t,i,on,c,count}], view, sub, quick, groups:[{h, items:[{t,p,due,proj,lab,rec,done,sub,n}]}] }
   • notion   { path, icon, title, props:[{k,v}], blocks:[{h}|{p}|{todo,done}|{call}|{li}|{quote}], db:{views,on,type,cols,rows,board} }
   • obsidian { files:[{t,dir,on,d}], tab, md:[linha…], table:{cols,rows}, back:[…], graph:{nodes,links} }
   • capacities { pins:[…], types:[{t,c,on,n}], type:{t,c}, title, props, blocks, db, back } (blocks/db como no Notion)
   • joplin   { books:[{t,on,n}], tags:[…], list:[{t,d,todo,done,over,on,n}], title, meta, md:[linha…], focus:'list' }
   • calendar { days, from, to, ev:[{d,s,e,t,c,n}] }
   ══════════════════════════════════════════════════════════════════ */
const PrMock = (function () {
  'use strict';
  const { esc, L, tx } = Pr;

  const num = n => n ? `<span class="mk-n" title="${esc(tx('Passo ', 'Step ') + n)}">${n}</span>` : '';
  /* texto inline: **negrito**, [[ligação]], #etiqueta, @contexto */
  const inl = s => esc(L(s))
    .replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')
    .replace(/\[\[(.+?)\]\]/g, '<span class="mk-wl">$1</span>')
    .replace(/(^|\s)#([\p{L}\d_/-]+)/gu, '$1<span class="mk-tg">#$2</span>')
    .replace(/(^|\s)@([\p{L}\d_-]+)/gu, '$1<span class="mk-at">@$2</span>');

  function frame(kind, label, inner, extra) {
    return `<figure class="mk mk-${kind}${extra ? ' ' + extra : ''}" role="img" aria-label="${esc(label)}">
      <div class="mk-bar" aria-hidden="true"><i></i><i></i><i></i><span>${esc(label)}</span></div>
      <div class="mk-body" aria-hidden="true">${inner}</div></figure>`;
  }

  /* ── papel ── */
  const BUL = { task: '•', done: '×', moved: '›', event: '○', note: '–', star: '★', sched: '‹', box: '□', check: '✓', arrow: '→', cross: '✕' };
  function paperBlocks(blocks) {
    return (blocks || []).map(b => {
      if (b.h) return `<p class="pp-h">${inl(b.h)}${num(b.n)}</p>`;
      if (b.txt) return `<p class="pp-t">${inl(b.txt)}${num(b.n)}</p>`;
      if (b.li) return `<p class="pp-li pp-${b.b || 'task'}"><span class="pp-b">${BUL[b.b || 'task']}</span><span class="pp-x">${inl(b.li)}</span>${num(b.n)}</p>`;
      if (b.grid) {
        const g = b.grid;
        return `<div class="pp-gw"><table class="pp-grid"><thead><tr><th></th>${g.days.map(d => `<th>${esc(L(d))}</th>`).join('')}</tr></thead><tbody>${g.rows.map((r, i) =>
          `<tr><th>${inl(r)}</th>${g.days.map((_, j) => { const v = (g.marks[i] || [])[j]; return `<td>${v === 1 ? '×' : v === 2 ? '·' : ''}</td>`; }).join('')}</tr>`).join('')}</tbody></table>${num(b.n)}</div>`;
      }
      if (b.cols) return `<div class="pp-cols">${b.cols.map(c => `<div>${paperBlocks(c)}</div>`).join('')}</div>`;
      if (b.line) return '<hr class="pp-hr"/>';
      return '';
    }).join('');
  }
  function paper(m) {
    const inner = `<div class="pp-page">${m.date ? `<p class="pp-date">${inl(m.date)}</p>` : ''}${m.title ? `<p class="pp-title">${inl(m.title)}${num(m.n)}</p>` : ''}${paperBlocks(m.blocks)}</div>`;
    return frame('paper', L(m.label) || tx('Caderno', 'Notebook'), inner);
  }

  /* ── app de tarefas (tipo Todoist) ── */
  const SIDE_I = {
    inbox: '<svg viewBox="0 0 24 24"><path d="M4 13l2-8h12l2 8v6H4z M4 13h5l1 2h4l1-2h5" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>',
    today: '<svg viewBox="0 0 24 24"><rect x="4" y="5" width="16" height="15" rx="2" fill="none" stroke="currentColor" stroke-width="1.6"/><text x="12" y="17" text-anchor="middle" font-size="8" fill="currentColor" font-family="sans-serif">2</text></svg>',
    upcoming: '<svg viewBox="0 0 24 24"><rect x="4" y="5" width="16" height="15" rx="2" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M4 10h16M9 3v4M15 3v4" stroke="currentColor" stroke-width="1.6"/></svg>',
    filter: '<svg viewBox="0 0 24 24"><path d="M4 6h16l-6 7v5l-4 2v-7z" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>',
    proj: '<svg viewBox="0 0 24 24"><text x="12" y="17" text-anchor="middle" font-size="15" fill="currentColor" font-family="sans-serif">#</text></svg>',
  };
  function tasks(m) {
    const side = `<div class="tk-side">${(m.side || []).map(s => s.head ? `<p class="tk-sh">${esc(L(s.head))}</p>` :
      `<p class="tk-si${s.on ? ' on' : ''}">${s.c ? `<i class="tk-dot" style="--c:${s.c}"></i>` : `<span class="tk-ic">${SIDE_I[s.i] || ''}</span>`}<span>${esc(L(s.t))}</span>${s.count ? `<em>${s.count}</em>` : ''}${num(s.n)}</p>`).join('')}</div>`;
    const item = it => `<div class="tk-it${it.done ? ' done' : ''}${it.sub ? ' sub' : ''}">
        <span class="tk-ck p${it.p || 4}">${it.done ? '✓' : ''}</span>
        <div class="tk-tx"><p>${inl(it.t)}${num(it.n)}</p>
          ${(it.due || it.lab || it.rec || it.proj) ? `<p class="tk-meta">${it.due ? `<span class="tk-due${it.over ? ' over' : ''}">${it.rec ? '↻ ' : ''}${esc(L(it.due))}</span>` : ''}${(it.lab || []).map(l => `<span class="tk-lab">@${esc(L(l))}</span>`).join('')}${it.proj ? `<span class="tk-proj">${esc(L(it.proj))} #</span>` : ''}</p>` : ''}
        </div></div>`;
    const main = `<div class="tk-main"><p class="tk-view">${esc(L(m.view))}${num(m.n)}</p>${m.sub ? `<p class="tk-sub">${esc(L(m.sub))}</p>` : ''}
      ${m.quick ? `<div class="tk-quick"><span>+</span><span class="tk-qt">${inl(m.quick)}</span>${num(m.quickN)}</div>` : ''}
      ${(m.groups || []).map(g => `${g.h ? `<p class="tk-gh">${esc(L(g.h))}${num(g.n)}</p>` : ''}${g.items.map(item).join('')}`).join('')}</div>`;
    return frame('tasks', L(m.label) || 'Todoist', side + main);
  }

  /* ── Notion ── */
  function notionBlocks(blocks) {
    return (blocks || []).map(b => {
      if (b.h) return `<p class="nt-h">${inl(b.h)}${num(b.n)}</p>`;
      if (b.p) return `<p class="nt-p">${inl(b.p)}${num(b.n)}</p>`;
      if (b.li) return `<p class="nt-li">${inl(b.li)}${num(b.n)}</p>`;
      if (b.todo) return `<p class="nt-todo${b.done ? ' done' : ''}"><span class="nt-cb">${b.done ? '✓' : ''}</span><span>${inl(b.todo)}</span>${num(b.n)}</p>`;
      if (b.call) return `<p class="nt-call"><span class="nt-ci">${esc(b.icon || '💡')}</span><span>${inl(b.call)}</span>${num(b.n)}</p>`;
      if (b.quote) return `<p class="nt-quote">${inl(b.quote)}${num(b.n)}</p>`;
      if (b.toggle) return `<p class="nt-tog">▸ ${inl(b.toggle)}${num(b.n)}</p>`;
      return '';
    }).join('');
  }
  const cell = v => {
    if (v && typeof v === 'object' && v.tag) return `<span class="nt-tag nt-c-${v.c || 'grey'}">${esc(L(v.tag))}</span>`;
    if (v && typeof v === 'object' && v.cb != null) return `<span class="nt-cb${v.cb ? ' on' : ''}">${v.cb ? '✓' : ''}</span>`;
    if (v && typeof v === 'object' && v.link) return `<span class="nt-rel">↗ ${esc(L(v.link))}</span>`;
    return inl(v);
  };
  function notionDb(db) {
    if (!db) return '';
    const views = `<div class="nt-views">${(db.views || []).map((v, i) => `<span class="${i === (db.on || 0) ? 'on' : ''}">${esc(L(v))}</span>`).join('')}${num(db.n)}</div>`;
    if (db.type === 'board') {
      return views + `<div class="nt-board">${db.board.map(col => `<div class="nt-col"><p class="nt-colh"><span class="nt-tag nt-c-${col.c || 'grey'}">${esc(L(col.h))}</span><em>${col.cards.length}</em></p>${col.cards.map(c =>
        `<div class="nt-card"><p>${inl(c.t || c)}${num(c.n)}</p>${c.meta ? `<p class="nt-cm">${inl(c.meta)}</p>` : ''}</div>`).join('')}</div>`).join('')}</div>`;
    }
    return views + `<div class="nt-tw"><table class="nt-table"><thead><tr>${db.cols.map(c => `<th>${esc(L(c))}</th>`).join('')}</tr></thead><tbody>${db.rows.map(r =>
      `<tr>${r.map((v, i) => `<td>${cell(v)}${i === 0 && r.n ? num(r.n) : ''}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  }
  function notion(m) {
    const inner = `<div class="nt-page">${m.path ? `<p class="nt-path">${m.path.map(p => esc(L(p))).join(' <span>/</span> ')}</p>` : ''}
      ${m.icon ? `<p class="nt-icon">${esc(m.icon)}</p>` : ''}<p class="nt-title">${inl(m.title)}${num(m.n)}</p>
      ${m.props ? `<div class="nt-props">${m.props.map(p => `<p><span>${esc(L(p.k))}</span><span>${cell(p.v)}</span>${num(p.n)}</p>`).join('')}</div>` : ''}
      ${notionBlocks(m.blocks)}${notionDb(m.db)}${notionBlocks(m.after)}</div>`;
    return frame('notion', L(m.label) || 'Notion', inner);
  }

  /* ── Obsidian ── */
  function mdLine(s) {
    const raw = L(s);
    if (raw === '') return '<p class="ob-gap"></p>';
    let m;
    if ((m = raw.match(/^(#{1,3}) (.*)$/))) return `<p class="ob-h${m[1].length}">${inl(m[2])}</p>`;
    if ((m = raw.match(/^- \[( |x)\] (.*)$/))) return `<p class="ob-task${m[1] === 'x' ? ' done' : ''}"><span class="ob-cb">${m[1] === 'x' ? '✓' : ''}</span><span>${inl(m[2])}</span></p>`;
    if ((m = raw.match(/^- (.*)$/))) return `<p class="ob-li">${inl(m[1])}</p>`;
    if ((m = raw.match(/^> (.*)$/))) return `<p class="ob-q">${inl(m[1])}</p>`;
    if ((m = raw.match(/^---$/))) return '<hr class="ob-hr"/>';
    if ((m = raw.match(/^([\p{Ll}_]+): (.*)$/u))) return `<p class="ob-prop"><span>${esc(m[1])}</span><span>${inl(m[2])}</span></p>`;
    return `<p class="ob-p">${inl(raw)}</p>`;
  }
  function graph(g) {
    const W = 220, H = 150;
    const pos = g.nodes.map((n, i) => n.x != null ? n : { ...n, x: W / 2 + Math.cos(i * 2.4) * (30 + i * 9), y: H / 2 + Math.sin(i * 2.4) * (24 + i * 6) });
    return `<svg class="ob-graph" viewBox="0 0 ${W} ${H}">${g.links.map(([a, b]) => `<line x1="${pos[a].x}" y1="${pos[a].y}" x2="${pos[b].x}" y2="${pos[b].y}"/>`).join('')}
      ${pos.map((n, i) => `<circle cx="${n.x}" cy="${n.y}" r="${i === 0 ? 5 : 3.5}" class="${i === 0 ? 'on' : ''}"/><text x="${n.x}" y="${n.y - 7}" text-anchor="middle">${esc(L(n.t))}</text>`).join('')}</svg>`;
  }
  function obsidian(m) {
    const files = `<div class="ob-files">${(m.files || []).map(f => `<p class="ob-f${f.dir ? ' dir' : ''}${f.on ? ' on' : ''}" style="--d:${f.d || 0}">${f.dir ? '▾ ' : ''}${esc(L(f.t))}${num(f.n)}</p>`).join('')}</div>`;
    const ed = `<div class="ob-ed"><p class="ob-tab">${esc(L(m.tab))}${num(m.n)}</p><div class="ob-doc">${(m.md || []).map(l => typeof l === 'object' && l.n ? mdLine(l.l).replace(/<\/p>$/, num(l.n) + '</p>') : mdLine(l)).join('')}${m.table ? `<div class="ob-tw"><table class="ob-table"><thead><tr>${m.table.cols.map(c => `<th>${esc(L(c))}</th>`).join('')}</tr></thead><tbody>${m.table.rows.map(r => `<tr>${r.map(v => `<td>${inl(v)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>` : ''}</div></div>`;
    const right = m.graph ? `<div class="ob-right"><p class="ob-rh">${esc(tx('Vista de grafo', 'Graph view'))}${num(m.graph.n)}</p>${graph(m.graph)}</div>`
      : m.back ? `<div class="ob-right"><p class="ob-rh">${esc(tx('Links inversos', 'Backlinks'))}${num(m.backN)}</p>${m.back.map(b => `<p class="ob-bl">${inl(b)}</p>`).join('')}</div>` : '';
    return frame('obsidian', L(m.label) || 'Obsidian', files + ed + right, right ? 'has-right' : '');
  }

  /* ── Capacities: tudo é um objeto com um tipo ── */
  function capacities(m) {
    const item = (t, c, on, n) => `<p class="ca-i${on ? ' on' : ''}"><i style="--c:${c || '#9aa0a6'}"></i><span>${esc(L(t))}</span>${num(n)}</p>`;
    const side = `<div class="ca-side">${m.pins ? `<p class="ca-sh">${esc(tx('Fixados', 'Pinned'))}</p>${m.pins.map(p => item(p.t || p, p.c, p.on, p.n)).join('')}` : ''}
      <p class="ca-sh">${esc(tx('Tipos de objeto', 'Object types'))}</p>${(m.types || []).map(x => item(x.t, x.c, x.on, x.n)).join('')}</div>`;
    const main = `<div class="ca-main">${m.type ? `<p class="ca-type" style="--c:${m.type.c}">${esc(L(m.type.t))}</p>` : ''}<p class="ca-title">${inl(m.title)}${num(m.n)}</p>
      ${m.props ? `<div class="ca-props">${m.props.map(p => `<p><span>${esc(L(p.k))}</span><span>${cell(p.v)}</span>${num(p.n)}</p>`).join('')}</div>` : ''}
      ${notionBlocks(m.blocks)}${notionDb(m.db)}
      ${m.back ? `<div class="ca-back"><p class="ca-bh">${esc(tx('Ligações de entrada', 'Backlinks'))}${num(m.backN)}</p>${m.back.map(b => `<p class="ca-bl">${inl(b)}</p>`).join('')}</div>` : ''}</div>`;
    return frame('capacities', L(m.label) || 'Capacities', side + main);
  }

  /* ── Joplin: cadernos · lista de notas · nota em Markdown ── */
  function joplin(m) {
    const books = `<div class="jp-books"><p class="jp-sh">${esc(tx('Cadernos', 'Notebooks'))}</p>${(m.books || []).map(b => `<p class="jp-b${b.on ? ' on' : ''}"><span>${esc(L(b.t))}</span>${num(b.n)}</p>`).join('')}
      ${m.tags ? `<p class="jp-sh">${esc(tx('Etiquetas', 'Tags'))}</p>${m.tags.map(t => `<p class="jp-b jp-t">${esc(L(t))}</p>`).join('')}` : ''}</div>`;
    const list = m.list ? `<div class="jp-list">${m.find ? `<p class="jp-find">${esc(L(m.find))}${num(m.findN)}</p>` : ''}${m.list.map(x => `<div class="jp-i${x.on ? ' on' : ''}${x.done ? ' done' : ''}">${x.todo ? `<span class="jp-cb">${x.done ? '✓' : ''}</span>` : ''}<div><p>${inl(x.t)}${num(x.n)}</p>${x.d ? `<small class="${x.over ? 'over' : ''}">${esc(L(x.d))}</small>` : ''}</div></div>`).join('')}</div>` : '';
    const ed = m.title ? `<div class="jp-ed"><p class="jp-title">${inl(m.title)}${num(m.n)}</p>${m.meta ? `<p class="jp-meta">${m.meta.map(t => `<span>${esc(L(t))}</span>`).join('')}${num(m.metaN)}</p>` : ''}
      ${(m.md || []).map(l => typeof l === 'object' && l.n ? mdLine(l.l).replace(/<\/p>$/, num(l.n) + '</p>') : mdLine(l)).join('')}</div>` : '';
    return frame('joplin', L(m.label) || 'Joplin', books + list + ed, m.focus === 'list' ? 'jp-focus' : '');
  }

  /* ── calendário ── */
  function calendar(m) {
    const from = m.from || 8, to = m.to || 19, span = to - from;
    const hours = []; for (let h = from; h < to; h++) hours.push(h);
    const cols = m.days.map((d, i) => `<div class="cl-day"><p class="cl-dh${m.today === i ? ' on' : ''}">${esc(L(d))}</p><div class="cl-slots">
      ${(m.ev || []).filter(e => e.d === i).map(e => `<div class="cl-ev cl-${e.c || 'a'}${e.ghost ? ' ghost' : ''}${e.e - e.s < 0.75 ? ' short' : ''}" style="top:${((e.s - from) / span * 100).toFixed(2)}%;height:${((e.e - e.s) / span * 100).toFixed(2)}%${e.w === 'l' ? ';right:51%' : e.w === 'r' ? ';left:50%' : ''}">
        <span>${inl(e.t)}</span>${e.e - e.s >= 1 ? `<small>${fmtH(e.s)}–${fmtH(e.e)}</small>` : ''}${num(e.n)}</div>`).join('')}</div></div>`).join('');
    const inner = `<div class="cl-grid" style="--rows:${span};--cols:${m.days.length};--rh:${span <= 9 ? 32 : 26}px"><div class="cl-hours"><p class="cl-dh">&nbsp;</p><div class="cl-hl">${hours.map(h => `<span>${h}h</span>`).join('')}</div></div>${cols}</div>`;
    return frame('calendar', L(m.label) || tx('Calendário', 'Calendar'), inner);
  }
  const fmtH = h => { const H = Math.floor(h), M = Math.round((h - H) * 60); return H + (M ? ':' + String(M).padStart(2, '0') : 'h'); };

  const R = { paper, tasks, notion, obsidian, capacities, joplin, calendar };
  function render(spec) { return spec && R[spec.kind] ? R[spec.kind](spec) : ''; }
  return { render };
})();
