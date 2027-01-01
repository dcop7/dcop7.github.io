/* Prego a Fundo — menu. O endereço diz o ecrã (#fuga, #aventura, #ajuda…), por isso o botão de recuar do browser funciona.
   As escolhas ficam em prego:op; o progresso (prego:av) e os recordes (prego:rec3:*) só se leem aqui. */
import { NIVEIS, DUELOS, MODOS, objetivo, medalhas, textoAlvo, desafio, diaN } from './niveis.js';
import { CARROS } from './embalo.js';
import { bits, estrelas as temEstrelas, ganhos, duelosAbertos, chave } from './progresso.js';
import { pista, PISTAS } from './tracos.js';

const $ = i => document.getElementById(i), f = $('f'), corpo = document.body;
const CORES = { vermelho: '#dc1010', azul: '#1668e0', amarelo: '#f8bd12', verde: '#22ba63', branco: '#f0f1f3', roxo: '#9032cc' };
const TITULO = { ...MODOS, fuga: 'Fuga à polícia' };
const num = (v, n = 0) => v.toLocaleString('pt-PT', { maximumFractionDigits: n, minimumFractionDigits: n });
const tempo = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0') + ',' + Math.floor(s * 10 % 10);
const le = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };

/* ─ pistas: nome, extensão e desenho tirados do próprio traçado ─ */
const T = {};
for (const id in PISTAS) {
  const M = pista(id), p = M.P.filter((_, i) => i % 10 === 0), X = p.map(q => q[0]), Z = p.map(q => q[2]);
  const a = Math.min(...X), b = Math.max(...X), c = Math.min(...Z), d = Math.max(...Z), k = 84 / Math.max(b - a, (d - c) * 1.5);
  T[id] = { nome: M.nome, jeito: PISTAS[id].jeito, volta: M.fechada, km: (M.fechada ? M.L : M.chegada - M.partida) / 1000,
    svg: `<svg viewBox="0 0 96 64" aria-hidden="true"><path d="M${p.map(q => (48 + (q[0] - (a + b) / 2) * k).toFixed(1) + ' ' + (32 + (q[2] - (c + d) / 2) * k).toFixed(1)).join('L')}${M.fechada ? 'Z' : ''}"/></svg>` };
}

/* ─ estado ─ */
const OPC = { modo: Object.keys(MODOS), pista: Object.keys(PISTAS), vei: ['carro', 'mota'], mod: Object.keys(CARROS), dif: ['1', '0', '2'], hora: ['dia', 'tarde', 'noite'], chuva: ['0', '1'], cor: Object.keys(CORES), leve: matchMedia('(pointer:coarse)').matches ? ['1', '0'] : ['0', '1'] };
const E = {}, guardado = le('prego:op', {}) || {};
const meus = ganhos();
for (const k in OPC) E[k] = OPC[k].includes(String(guardado[k])) ? String(guardado[k]) : OPC[k][0];
if (!meus.includes(E.mod)) E.mod = 'prego';
let nivel = 0, av = {}, max = 1;
const guarda = () => { try { localStorage.setItem('prego:op', JSON.stringify(E)); } catch { /* sem espaço ou em modo privado: joga-se na mesma */ } };

/* ─ peças geradas ─ */
$('pi').innerHTML = Object.keys(T).map(k => `<label><input type="radio" name="pista" value="${k}"><span style="--t:url(menu/t_${k}.webp)">${T[k].svg}${T[k].nome}</span></label>`).join('');
/* carros dos rivais: à vista desde o início, com o sítio onde se ganham */
const pintaMods = () => { const g = ganhos(); for (const c of document.querySelectorAll('[data-mods]')) c.innerHTML = Object.entries(CARROS).map(([k, v]) => { const ok = g.includes(k); return `<label class="${ok ? '' : 'fech'}" title="${ok ? v.jeito : 'Ganha o duelo com ' + v.nome}"><input type="radio" name="${c.dataset.mods}" value="${k}"${ok ? '' : ' disabled'} aria-label="${v.nome}${ok ? '' : ', por ganhar'}"><span>${v.nome}</span></label>`; }).join(''); };
pintaMods();
for (const c of document.querySelectorAll('[data-cores]')) c.innerHTML = Object.entries(CORES).map(([k, v]) => `<label title="${k}"><input type="radio" name="${c.dataset.cores}" value="${k}" aria-label="${k}"><span style="--c:${v}"></span></label>`).join('');

/* ─ palco: duas imagens de pista que se revezam, para nunca se ver o fundo vazio ─ */
let frente = 0, pedido = '';
const palco = (id, hora, chuva, vei, mod = E.mod) => {
  const url = `menu/p_${id}_${hora}.webp`, v = vei === 'carro' && mod !== 'prego' ? `menu/v_${mod}.webp` : `menu/v_${vei}_${E.cor}.webp`;
  $('palco').dataset.chuva = chuva ? 1 : 0;
  if ($('veic').getAttribute('src') !== v) $('veic').src = v;
  if (pedido === url) return;
  pedido = url; const novo = new Image();
  novo.onload = () => { if (pedido !== url) return; frente ^= 1; const n = $('p' + frente); n.src = url; n.classList.add('v'); $('p' + (frente ^ 1)).classList.remove('v'); $('palco').dataset.hora = hora; };
  novo.src = url;
};

/* ─ garagem ─ */
const FRASE = {
  corrida: 'Chega à meta à frente de cinco rivais.',
  fuga: 'Ao fim de 3 km abrem as saídas. Escapa com o prémio ou fica e fá-lo crescer: se te apanharem, perdes três quartos.',
  relogio: 'Passa por todos os postos antes de o tempo acabar. Cada embalo guardado também dá segundos.',
  drift: 'Tens 100 segundos para juntar pontos a derrapar. Guarda-os com o nitro antes que se percam.' };
const AJUDA = {
  corrida: ['Rivais mais lentos.', 'Rivais ao teu nível.', 'Rivais rápidos que quase não falham.'],
  fuga: ['Polícia mais lenta e sem helicóptero.', 'Com helicóptero e pregos na estrada.', 'Polícia rápida e agressiva, com helicóptero e pregos.'],
  relogio: ['Tempo folgado entre postos.', 'Menos folga entre postos.', 'Tempo muito curto entre postos.'],
  drift: ['No drift a prova é igual: só separa os recordes.', 'No drift a prova é igual: só separa os recordes.', 'No drift a prova é igual: só separa os recordes.'] };
const recorde = () => {
  const v = localStorage.getItem(chave({ modo: E.modo, pista: E.pista, dif: E.dif, vei: E.vei, mod: E.mod })); if (v === null) { const km = E.modo === 'fuga' && localStorage.getItem(`prego:rec3:${E.pista}:fuga:${E.dif}${E.vei === 'mota' ? ':mota' : ''}`); return km ? `Ainda sem prémio aqui. Recorde antigo: ${num(km / 1000, 2)} km` : 'Ainda sem recorde aqui.'; }
  return 'Recorde: ' + (E.modo === 'corrida' ? tempo(-v) : E.modo === 'fuga' ? num(+v) + ' de prémio' : E.modo === 'relogio' ? num(+v, 1) + ' s de sobra' : num(+v) + ' pontos');
};
const garagem = () => {
  const t = T[E.pista], m = medalhas(E.pista, E.vei);
  $('m-t').textContent = TITULO[E.modo]; $('m-d').textContent = FRASE[E.modo];
  $('m-dif').textContent = AJUDA[E.modo][E.dif];
  $('p-n').textContent = t.nome; $('p-j').textContent = t.jeito + '.';
  $('p-x').textContent = E.modo === 'drift' ? `Bronze ${num(m[0])}, prata ${num(m[1])}, ouro ${num(m[2])} pontos.` : E.modo === 'corrida' && t.volta ? `Duas voltas de ${num(t.km, 1)} km.` : `${t.volta ? 'Circuito de' : 'Percurso de'} ${num(t.km, 1)} km.`;
  $('m-r').textContent = recorde(); const mota = E.vei === 'mota'; $('f-mod').hidden = $('m-mod').hidden = mota; $('f-cor').hidden = !mota && E.mod !== 'prego'; $('m-mod').textContent = CARROS[E.mod].jeito + (ganhos().length < 6 ? ' Os riscados ganham-se nos duelos da Aventura.' : '');
  $('j').href = 'jogo.html?' + new URLSearchParams(E);
  palco(E.pista, E.hora, E.chuva === '1', E.vei);
};

/* ─ aventura ─ */
const estrelas = n => '★'.repeat(n) + '☆'.repeat(3 - n), liga = n => 'jogo.html?' + new URLSearchParams({ [String(n)[0] === 'd' ? 'duelo' : 'nivel']: String(n).replace('d', ''), cor: E.cor, mod: E.mod, leve: E.leve });
const progresso = () => {
  av = le('prego:av', {}) || {}; max = 1; while (av[max] && max < NIVEIS.length) max++;
  const feitos = Object.keys(av).length, tot = NIVEIS.reduce((s, _, i) => s + (av[i + 1] ? temEstrelas(i + 1) : 0), 0), x = NIVEIS[max - 1], fim = feitos >= NIVEIS.length;
  $('pg').textContent = $('av-p').textContent = `${feitos} de ${NIVEIS.length} níveis, ${tot} de ${NIVEIS.length * 3} estrelas`;
  $('av-b').firstChild.style.transform = `scaleX(${feitos / NIVEIS.length})`;
  $('av-n').textContent = `Nível ${max}: ${x.nome}`; $('av-img').src = `menu/t_${x.pista}.webp`;
  $('av-go').textContent = feitos && !fim ? 'Continuar' : 'Jogar'; $('av-go').href = liga(max);
  $('nv').innerHTML = NIVEIS.map((x, i) => { const n = i + 1, ab = n <= max; return `<label class="${ab ? '' : 'fech'}${n === max && !av[n] ? ' prox' : ''}"><input type="radio" name="nivel" value="${n}" aria-label="Nível ${n}, ${x.nome}, ${TITULO[x.modo]}${ab ? av[n] ? `, ${temEstrelas(n)} de 3 estrelas` : '' : ', bloqueado'}"><span aria-hidden="true">${n}<small>${av[n] ? estrelas(temEstrelas(n)) : ''}</small><svg><use href="#i-${x.modo}"/></svg></span></label>`; }).join('');
  const ab = duelosAbertos(); $('du').innerHTML = DUELOS.map((x, i) => { const n = 'd' + (i + 1), g = bits(n) & 1; return `<label class="${ab[i] ? '' : 'fech'}${ab[i] && !g ? ' prox' : ''}"><input type="radio" name="nivel" value="${n}" aria-label="Duelo com ${x.nome}${ab[i] ? g ? ', ganho' : '' : ', bloqueado'}"><span aria-hidden="true">${x.nome}<small>${g ? estrelas(temEstrelas(n)) : ab[i] ? '' : x.abre + ' níveis'}</small></span></label>`; }).join('');
  const D = desafio(), h = (le('prego:dia', {}) || {})[diaN()]; $('dia-n').textContent = D.nome; $('dia-t').textContent = (h && h.ok ? '★ Feito: ' : '') + textoAlvo(D.alvos[0]); $('dia').classList.toggle('ok', !!(h && h.ok));
  $('dia').href = 'jogo.html?' + new URLSearchParams({ dia: 1, cor: E.cor, leve: E.leve });
};
const mostraNivel = () => {
  const du = String(nivel)[0] === 'd', i = +String(nivel).replace('d', ''), x = (du ? DUELOS : NIVEIS)[i - 1], ab = du ? duelosAbertos()[i - 1] : i <= max, go = $('n-go'), b = bits(nivel), ha = temEstrelas(nivel);
  $('n-n').textContent = du ? 'Duelo: ' + x.nome : x.nome; $('n-o').textContent = ''; $('n-m').innerHTML = [objetivo(x), ...x.alvos.map(textoAlvo)].map((t, k) => `<li class="${b >> k & 1 || !k && av[nivel] ? 'ok' : ''}">${t}</li>`).join('');
  $('n-x').textContent = `${TITULO[x.modo]}${x.vei === 'mota' ? ' de mota' : ''}: ${T[x.pista].nome}${x.hora === 'noite' ? ', à noite' : x.hora === 'tarde' ? ', ao fim da tarde' : ''}${x.chuva ? ', à chuva' : ''}${x.gelo ? ', com gelo' : ''}.`;
  $('n-d').textContent = x.nova || '';
  $('n-e').innerHTML = !ab ? du ? `Abre quando tiveres ${x.abre} níveis acabados.` : `Acaba o nível ${max} para avançar.` : ha ? `<b role="img" aria-label="${ha} de 3 estrelas">${estrelas(ha)}</b>` : du ? `Ganha e ficas com o ${x.nome}.` : 'Ainda por acabar.';
  go.textContent = du ? 'Duelo' : `Jogar nível ${nivel}`; $('f-mod2').hidden = x.vei === 'mota' || ganhos().length < 2; if (ab) { go.href = liga(nivel); go.removeAttribute('aria-disabled'); go.removeAttribute('role'); } else { go.removeAttribute('href'); go.setAttribute('aria-disabled', 'true'); go.setAttribute('role', 'link'); }
  palco(x.pista, x.hora || 'dia', !!x.chuva, x.vei || 'carro');
};

/* ─ ecrãs ─ */
let ecra = '';
const marca = () => {
  for (const [n, v] of [...Object.entries(E), ['cor2', E.cor], ['mod2', E.mod], ['nivel', String(nivel)]]) for (const i of f.querySelectorAll(`[name="${n}"]`)) i.checked = i.value === v;
  for (const a of document.querySelectorAll('.abas a')) a.dataset.modo === E.modo ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current');
};
const pinta = () => { if (ecra === 'modo') garagem(); else if (ecra === 'aventura') mostraNivel(); $('av-go').href = liga(max); marca(); };
const aVista = () => { const n = ecra === 'modo' && f.querySelector('[name=pista]:checked'); if (n) { const r = $('pi'), l = n.parentNode; if (r.scrollWidth > r.clientWidth) r.scrollLeft = l.offsetLeft - r.offsetLeft - (r.clientWidth - l.offsetWidth) / 2; } };
const vai = (foco = true) => {
  const h = location.hash.slice(1), antes = ecra; ecra = MODOS[h] ? 'modo' : ['aventura', 'ajuda'].includes(h) ? h : 'inicio';
  if (MODOS[h] && E.modo !== h) { E.modo = h; guarda(); }
  progresso(); if (ecra === 'aventura' && antes !== 'aventura') nivel = max;
  corpo.dataset.ecra = ecra; document.title = (ecra === 'modo' ? TITULO[E.modo] + ', ' : ecra === 'aventura' ? 'Aventura, ' : ecra === 'ajuda' ? 'Como se joga, ' : '') + 'Prego a Fundo';
  pinta(); aVista();
  if (antes !== ecra) { scrollTo(0, 0); if (foco) document.querySelector(`#s-${ecra} h1`).focus({ preventScroll: true }); }
};
/* mudar de modo dentro da garagem não enche o histórico: recuar volta sempre ao início */
for (const a of document.querySelectorAll('.abas a')) a.onclick = e => { if (e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); history.replaceState(null, '', a.hash); vai(); };
f.onchange = e => { const { name, value } = e.target; if (name === 'nivel') nivel = value[0] === 'd' ? value : +value; else { E[{ cor2: 'cor', mod2: 'mod' }[name] || name] = value; guarda(); } pinta(); };
f.onsubmit = e => e.preventDefault();
$('abre').onclick = () => { $('op').showModal(); f.querySelector('[name=cor2]:checked').focus(); }; $('fecha').onclick = () => $('op').close(); $('op').onclick = e => { if (e.target === $('op')) $('op').close(); };
const setas = [...document.querySelectorAll('.modo')];
addEventListener('keydown', e => {
  if ($('op').open || e.ctrlKey || e.altKey || e.metaKey) return;
  if (e.key === 'Escape' && ecra !== 'inicio') location.hash = 'inicio';
  else if (e.key === 'Enter' && e.target.matches?.('input[type=radio]')) { e.preventDefault(); (ecra === 'aventura' ? $('n-go') : $('j')).click(); }
  else if (ecra === 'inicio' && /^Arrow/.test(e.key)) { const i = setas.indexOf(document.activeElement), d = /Right|Down/.test(e.key) ? 1 : -1; e.preventDefault(); setas[i < 0 ? 0 : (i + d + setas.length) % setas.length].focus(); }
});
addEventListener('hashchange', () => vai()); addEventListener('pageshow', e => { if (e.persisted) { pintaMods(); vai(false); } });
vai(false);
