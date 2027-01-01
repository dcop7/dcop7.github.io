/* Aventura: 30 níveis em 12 pistas. `dif` sobe devagar; cada bloco apresenta uma coisa nova e depois mistura-a com o que já se conhece.
   e = elementos por 5 km: r rampas, f rampas finas, l loopings, a arcos, c camiões-rampa, p placas de turbo, o obras e caixas, k rochas a cair, m polícias/rivais de mota.
   Opções: hora (dia, tarde, noite), chuva, gelo, pregos, heli, barreira, elim (segundos entre eliminações), transito por volta de 4 km */
const N=(nome,modo,pista,dif,meta,e,o={})=>({nome,modo,pista,dif,meta,e,...o});
export const NIVEIS=[
N('Estrada da Falésia','corrida','falesia',0,3,{r:3,p:3,o:2},{transito:9,nova:'O carro acelera sozinho. Junta riscos seguidos e carrega em Nitro: quanto maior o embalo, maior o arranque.',rit:.68}),
N('Deixa borracha','drift','ilha',.1,2000,{p:3,o:2},{tempo:45,nova:'Vira e mantém Drift. Carrega em Nitro para guardares os pontos antes que o tempo do embalo acabe.'}),
N('Sirenes no vale','fuga','vale',.1,2.5,{r:3,p:3,o:2},{transito:10,nova:'Foge até aparecer a saída verde, à direita. Entra e escapas, ou fica e o prémio cresce.'}),
N('A grande roda','corrida','eolicas',.2,3,{r:3,l:2,p:3,o:2},{voltas:1,transito:10,nova:'No looping, vira com a fita. Se fores devagar ou em frente, cais.',rit:.76}),
N('Sobre o vazio','corrida','desfiladeiro',.3,3,{r:3,a:3,p:4,o:2},{hora:'tarde',nova:'Salta o vazio com velocidade. No ar, mantém Pirueta para rodar e larga para aterrar direito.',rit:.7}),
N('Contra o relógio','relogio','neon',.35,0,{r:2,p:4,o:3},{hora:'noite',transito:9,nova:'Cada posto dá-te segundos. Guardar um embalo também: quanto maior, mais segundos.'}),
N('Camião maluco','fuga','nacional',.45,4,{r:3,a:2,c:2,p:3,o:3},{nova:'Os camiões-rampa também servem para saltar.'}),
N('Passo do Lobo','corrida','lobo',.5,3,{r:3,f:2,p:3,o:2},{transito:8,nova:'Numa rampa fina o carro anda em duas rodas.',rit:.79}),
N('Curvas e contracurvas','drift','mesas',.5,5000,{r:2,p:3,o:3},{tempo:60,hora:'tarde'}),
N('Chuva na baía','corrida','baia',.6,2,{r:3,f:1,l:1,a:2,c:1,p:4,o:2},{chuva:1,nova:'O piso molhado escorrega. Contorna as poças ou perdes a direção.',rit:.8}),
N('Só fica um','corrida','ilha',.65,1,{r:3,l:1,a:2,p:4,o:3},{elim:20,transito:8,hora:'tarde',nova:'De 20 em 20 segundos, o último sai da corrida.',rit:.8}),
N('Sobre duas rodas','corrida','vale',.7,3,{r:4,f:1,l:1,a:3,p:4,o:3,m:1},{vei:'mota',nova:'A mota inclina-se antes de virar e trava melhor a direito. Se bateres com força, cais.',rit:.82}),
N('Motas da polícia','fuga','porto',.55,3.4,{r:3,a:2,p:4,o:3,m:1},{hora:'noite',nova:'As motas da polícia são rápidas, mas caem com facilidade.'}),
N('Pedras no caminho','corrida','desfiladeiro',.75,3,{r:3,f:2,a:3,p:4,o:2,k:4},{nova:'Quando aparecer o aviso, foge das rochas que descem a encosta.',rit:.79}),
N('Fumo no gelo','drift','lago',.85,4500,{p:4,o:3},{tempo:75,gelo:1,nova:'As placas de gelo tiram-te a direção.'}),
N('Barreira à frente','fuga','falesia',.95,4.5,{r:3,f:1,l:1,a:2,c:1,p:4,o:3,m:1},{barreira:1,hora:'tarde',nova:'Procura a faixa livre quando vires a barreira.'}),
N('Avenida Néon','corrida','neon',1,2,{r:3,f:2,l:1,a:2,p:4,o:3},{hora:'noite',voltas:2,rit:.765}),
N('Estrada de pregos','fuga','nacional',1.05,4.5,{r:3,f:1,l:1,a:2,c:1,p:4,o:3,m:1},{pregos:1,nova:'A polícia lança pregos. Foge para o outro lado, ou salta por cima.'}),
N('Antes que gele','relogio','lobo',1.2,0,{r:3,f:2,p:4,o:3,k:3},{gelo:1,hora:'tarde',transito:10}),
N('Fuga de mota','fuga','desfiladeiro',1.2,5,{r:4,f:1,a:3,p:4,o:3,k:3,m:1},{vei:'mota',pregos:1,hora:'tarde'}),
N('Mestre do drift','drift','eolicas',1.3,12000,{r:2,p:4,o:3},{tempo:90,chuva:1}),
N('Cerco no porto','fuga','porto',.85,3.6,{r:3,f:1,a:2,c:1,p:4,o:3,m:1},{hora:'noite',barreira:1,pregos:1,heli:1,nova:'O helicóptero voa à tua frente e larga pregos.'}),
N('Duelo de motas','corrida','mesas',1.5,2,{r:4,f:2,l:1,a:3,p:4,o:3,k:2,m:1},{vei:'mota',voltas:2,rit:.86}),
N('Hora de ponta','corrida','baia',1.6,1,{r:3,f:1,l:1,a:2,c:2,p:4,o:4},{transito:22,hora:'tarde',rit:.755}),
N('Último a cair','corrida','lago',1.7,1,{r:4,f:2,l:1,a:3,p:4,o:3,k:3},{elim:18,gelo:1,rit:.78}),
N('Mota contra todos','fuga','vale',1.7,4.7,{r:4,f:1,l:1,a:3,c:1,p:4,o:3,m:1},{vei:'mota',barreira:1,heli:1,pregos:1}),
N('Meia-noite em ponto','relogio','porto',2,0,{r:3,f:2,a:2,c:1,p:5,o:4},{hora:'noite',chuva:1,transito:16}),
N('Trovão de duas rodas','corrida','ilha',2.1,1,{r:4,f:2,l:1,a:3,c:1,p:5,o:3,m:1},{vei:'mota',voltas:2,chuva:1,rit:.86}),
N('Inimigo público','fuga','nacional',1.35,4.1,{r:3,f:1,l:1,a:3,c:2,p:4,o:3,m:1},{barreira:1,pregos:1,heli:1,chuva:1}),
N('Prego a fundo','corrida','neon',1.6,1,{r:4,f:2,l:1,a:3,c:1,p:5,o:4,m:1},{hora:'noite',chuva:1,voltas:2,transito:14,rit:.77})];
/* três metas por nível: acabar, uma de técnica e uma de perito. Podem ganhar-se em corridas diferentes */
const ALVOS=[
[['faz','drift',5],['tempo',85]],
[['mult',2],['pontos',7000]],
[['faz','pilha',1],['saidas',1]],
[['faz','looping',2],['prego',5]],
[['faz','pirueta',3],['emb',6000]],
[['mult',3],['sobra',34]],
[['faz','camiao',1],['premio',20000]],
[['ganha'],['derrubes',3]],
[['mult',3],['pontos',13000]],
[['ganha'],['mult',6]],
[['derrubes',3],['emb',6000]],
[['ganha'],['faz','pirueta',4]],
[['derrubes',4],['premio',22000]],
[['ganha'],['seguidos',3]],
[['mult',3],['pontos',10000]],
[['faz','sumico',1],['saidas',2]],
[['ganha'],['prego',6]],
[['faz','pilha',2],['premio',30000]],
[['faz','pirueta',2],['sobra',34]],
[['mult',5],['premio',70000]],
[['mult',4],['pontos',28000]],
[['derrubes',4],['saidas',1]],
[['ganha'],['mult',6]],
[['mult',5],['derrubes',8]],
[['derrubes',3],['emb',7000]],
[['faz','pirueta',4],['saidas',2]],
[['mult',4],['sobra',30]],
[['faz','frente',3],['emb',8000]],
[['faz','armadilha',1],['premio',30000]],
[['derrubes',5],['mult',6]]];
/* maneira de caçar da polícia em cada fuga */
const ESTILO={3:'patrulha',7:'patrulha',13:'motas',16:'cerco',18:'motas',20:'mista',22:'cerco',26:'mista',29:'mista'};
NIVEIS.forEach((n,i)=>{n.sem=i+1;n.alvos=ALVOS[i];if(ESTILO[i+1])n.estilo=ESTILO[i+1]});
/* duelos: um contra um. Abrem ao longo da aventura (`abre` = níveis feitos) e quem ganha leva o carro */
const D=(quem,nome,abre,pista,dif,e,o)=>({quem,nome,abre,modo:'corrida',pista,dif,meta:1,e,duelo:quem,transito:9,voltas:1,...o});
export const DUELOS=[
D('lince','Lince',5,'vale',.5,{r:3,p:3,o:2},{sem:101,rit:.79,nova:'Agarra-se às curvas como ninguém. Ganha-lhe nas retas.',alvos:[['faz','drift',8],['derrubes',1]]}),
D('touro','Touro',11,'nacional',.8,{r:3,a:2,p:4,o:3},{sem:102,rit:.8,hora:'tarde',nova:'Encosta-se e empurra. Foge-lhe do lado ou derruba-o com nitro.',alvos:[['derrubes',2],['mult',4]]}),
D('vibora','Víbora',17,'desfiladeiro',1,{r:3,a:3,p:4,o:2},{sem:103,rit:.8,hora:'noite',nova:'Tapa-te o caminho quando vai à frente. Passa-a num salto ou num arranque.',alvos:[['mult',5],['seguidos',2]]}),
D('cometa','Cometa',23,'eolicas',1.3,{r:3,l:2,a:2,p:4,o:3},{sem:104,rit:.805,hora:'tarde',nova:'Ninguém é mais rápido em reta. Recupera nas curvas.',alvos:[['prego',6],['emb',7000]]}),
D('relampago','Relâmpago',28,'neon',1.5,{r:4,f:1,a:3,p:5,o:3},{sem:105,rit:.79,voltas:2,hora:'noite',chuva:1,nova:'Dispara de tempos a tempos. Guarda o teu nitro para essa altura.',alvos:[['mult',6],['seguidos',3]]})];
/* modo livre: ritmo dos rivais em fácil, normal e difícil */
export const RITMO=[.71,.77,.85];
/* medalhas de drift: pontos de um condutor médio em cada pista (medidos com medalhas.mjs); a mota derrapa mais tempo e pede mais */
const DRIFT={desfiladeiro:[32,72],baia:[16,40],falesia:[34,62],neon:[5.5,23],lobo:[15.5,40],vale:[20,53],mesas:[18,44],porto:[6.5,37],ilha:[16,70],eolicas:[30,78],lago:[19,62],nacional:[55,108]};
export const medalhas=(pista,vei)=>[.6,1,1.4].map(k=>Math.round((DRIFT[pista]||[18,45])[vei==='mota'?1:0]*k*2)*500);
export const LIVRE={r:4,f:2,l:2,a:3,c:2,p:4,o:4,k:2,m:1};
export const MODOS={corrida:'Corrida',fuga:'Fuga',drift:'Drift',relogio:'Contra-relógio'};
export const objetivo=n=>n.elim?'Aguenta até ao fim sem ficar em último':n.modo==='corrida'?(n.meta===1?'Ganha a corrida':`Fica nos ${n.meta} primeiros`):n.modo==='fuga'?`Foge ${String(n.meta).replace('.',',')} km e entra numa saída`:n.modo==='relogio'?'Passa todos os postos antes de acabar o tempo':`Junta ${n.meta.toLocaleString('pt-PT')} pontos de drift`;

/* ─ metas ─ texto e conta feita no fim da corrida */
const F0=v=>v.toLocaleString('pt-PT'),PL=(n,a,b)=>n===1?a:n+' '+b;
const FAZ={drift:n=>`Liga ${PL(n,'um drift','drifts')} ao embalo`,looping:n=>`Faz ${PL(n,'um looping','loopings')}`,pirueta:n=>`Acerta ${PL(n,'uma pirueta','piruetas')}`,camiao:n=>n===1?'Salta de um camião-rampa':`Salta de ${n} camiões-rampa`,frente:n=>`Passa ${PL(n,'uma rasante','rasantes')} de frente`,rasante:n=>`Passa ${PL(n,'uma rasante','rasantes')}`,armadilha:n=>n===1?'Apanha um polícia numa armadilha':`Apanha ${n} polícias em armadilhas`,sumico:n=>n===1?'Faz a polícia perder-te de vista':`Faz a polícia perder-te de vista ${n} vezes`,pilha:n=>n===1?'Solta uma pilha da berma':`Solta ${n} pilhas da berma`,finta:n=>n===1?'Faz um ataque da polícia falhar':`Faz ${n} ataques da polícia falhar`,salto:n=>`Dá ${PL(n,'um salto grande','saltos grandes')}`};
const TXT={faz:(t,n)=>FAZ[t](n),mult:n=>`Guarda um embalo de ×${n}`,emb:n=>`Guarda um embalo de ${F0(n)} pontos`,tempo:n=>`Acaba em menos de ${Math.floor(n/60)}:${String(n%60).padStart(2,'0')}`,pontos:n=>`Junta ${F0(n)} pontos`,sobra:n=>`Acaba com ${n} segundos de sobra`,premio:n=>`Escapa com um prémio de ${F0(n)}`,saidas:n=>n===1?'Deixa passar uma saída e escapa na seguinte':`Deixa passar ${n} saídas e escapa`,derrubes:n=>n===1?'Derruba um carro':`Derruba ${n} carros`,prego:n=>n===1?'Faz um PREGO A FUNDO':`Faz ${n} PREGO A FUNDO`,seguidos:n=>`Liga ${n} PREGO A FUNDO seguidos`,ganha:()=>'Ganha a corrida'};
export const textoAlvo=([t,...a])=>TXT[t](...a);
/* quanto já se tem de cada meta, e quanto falta: [tem, quer] */
export const contaAlvo=([t,a,b],st)=>{const P=st.P,E=st.embalo,ok=st.fim&&!st.fim.mau;return t==='faz'?[E.feitos[a]||0,b]:t==='mult'?[E.multMax,a]:t==='emb'?[E.melhor,a]:t==='prego'?[E.pfTot,a]:t==='seguidos'?[E.pfMax,a]:t==='derrubes'?[P.fora,a]:t==='pontos'?[P.pts,a]:t==='ganha'?[st.lugar===1?1:0,1]:t==='tempo'?[ok&&st.t<a?1:0,1]:t==='sobra'?[ok?st.tempo:0,a]:t==='premio'?[ok?P.pts:0,a]:t==='saidas'?[ok&&st.saida?st.saida.k:0,a]:[0,1]};
export const alvosFeitos=(N,st)=>[!!(st.fim&&!st.fim.mau),...(N.alvos||[]).map(a=>{const[x,y]=contaAlvo(a,st);return x>=y})];
/* ─ desafio do dia: igual para todos nesse dia, sai da data. Os carros dos rivais também aparecem, mesmo por ganhar ─ */
const DIAS=[
 {t:'Dia de perseguição',modo:'fuga',pistas:['nacional','ilha','falesia','vale','eolicas'],alvo:[['premio',15000],['saidas',1],['derrubes',3]]},
 {t:'Corrida de encontrões',modo:'corrida',pistas:['nacional','falesia','baia','vale'],alvo:[['derrubes',3],['mult',4]]},
 {t:'Contra o relógio',modo:'relogio',pistas:['neon','lobo','baia','falesia','mesas'],alvo:[['mult',4],['emb',3500]]},
 {t:'Só borracha',modo:'drift',pistas:['ilha','falesia','vale','eolicas','mesas'],alvo:[['emb',8000],['mult',4]]},
 {t:'Dia de saltos',modo:'corrida',pistas:['desfiladeiro','nacional','ilha'],alvo:[['faz','pirueta',2],['faz','salto',4]]},
 {t:'Prego sem parar',modo:'corrida',pistas:['eolicas','nacional','falesia'],alvo:[['seguidos',2],['prego',6]]}];
export const diaN=(d=new Date())=>Math.floor((Date.UTC(d.getFullYear(),d.getMonth(),d.getDate()))/864e5);
export const desafio=(dia=diaN())=>{let s=Math.imul(dia,2654435761)|0;const r=()=>{s=s+1831565813|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296},de=l=>l[Math.floor(r()*l.length)];r();r();
  const T=DIAS[dia%DIAS.length],pista=de(T.pistas),mods=['prego','lince','touro','vibora','cometa','relampago'],vei=r()<.2?'mota':'carro',neve=['lobo','lago'].includes(pista),hora=de(['dia','tarde','noite']),chuva=!neve&&r()<.25?1:0;
  return{dia,nome:T.t,modo:T.modo,pista,dif:.8,meta:T.modo==='corrida'?3:T.modo==='fuga'?3:0,e:{...LIVRE,k:0},sem:1000+dia%5000,voltas:1,rit:RITMO[1],medal:medalhas(pista,vei),tempo:100,transito:12,pregos:1,heli:1,vei,mod:vei==='mota'?'prego':de(mods),hora,chuva,gelo:neve?1:0,estilo:de(['patrulha','motas','cerco']),alvos:[de(T.alvo)]}};
