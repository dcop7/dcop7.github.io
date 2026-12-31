/* Aventura: 30 níveis em 12 pistas. `dif` sobe devagar; cada bloco apresenta uma coisa nova e depois mistura-a com o que já se conhece.
   e = elementos por 5 km: r rampas, f rampas finas, l loopings, a arcos, c camiões-rampa, p placas de turbo, o obras e caixas, k rochas a cair, m polícias/rivais de mota.
   Opções: hora (dia, tarde, noite), chuva, gelo, pregos, heli, barreira, elim (segundos entre eliminações), transito por volta de 4 km */
const N=(nome,modo,pista,dif,meta,e,o={})=>({nome,modo,pista,dif,meta,e,...o});
export const NIVEIS=[
N('Estrada da Falésia','corrida','falesia',0,3,{r:3,p:3,o:2},{transito:9,nova:'O carro acelera sozinho. Vira com as setas e trava quando vires as setas amarelas.',rit:.68}),
N('Deixa borracha','drift','ilha',.1,2500,{p:3,o:2},{tempo:45,nova:'Vira e mantém Drift. Nas curvas vale mais, e ligar drifts seguidos faz uma cadeia.'}),
N('Sirenes no vale','fuga','vale',.1,2.5,{r:3,p:3,o:2},{transito:10,nova:'Com 100% de dano perdes. As chaves verdes reparam o carro.'}),
N('A grande roda','corrida','eolicas',.2,3,{r:3,l:2,p:3,o:2},{voltas:1,transito:10,nova:'No looping, vira com a fita. Se fores devagar ou em frente, cais.',rit:.76}),
N('Sobre o vazio','corrida','desfiladeiro',.3,3,{r:3,a:3,p:4,o:2},{hora:'tarde',nova:'Salta o vazio com velocidade. No ar, mantém Pirueta para rodar e larga para aterrar direito.',rit:.7}),
N('Contra o relógio','relogio','neon',.35,0,{r:2,p:4,o:3},{hora:'noite',transito:9,nova:'Cada posto dá-te segundos. Arriscar também: rasantes, saltos e bons drifts.'}),
N('Camião maluco','fuga','nacional',.45,4,{r:3,a:2,c:2,p:3,o:3},{nova:'Os camiões-rampa também servem para saltar.'}),
N('Passo do Lobo','corrida','lobo',.5,3,{r:3,f:2,p:3,o:2},{transito:8,nova:'Numa rampa fina o carro anda em duas rodas.',rit:.79}),
N('Curvas e contracurvas','drift','mesas',.5,5000,{r:2,p:3,o:3},{tempo:60,hora:'tarde'}),
N('Chuva na baía','corrida','baia',.6,2,{r:3,f:1,l:1,a:2,c:1,p:4,o:2},{chuva:1,nova:'O piso molhado escorrega. Contorna as poças ou perdes a direção.',rit:.8}),
N('Só fica um','corrida','ilha',.65,1,{r:3,l:1,a:2,p:4,o:3},{elim:20,transito:8,hora:'tarde',nova:'De 20 em 20 segundos, o último sai da corrida.',rit:.8}),
N('Sobre duas rodas','corrida','vale',.7,3,{r:4,f:1,l:1,a:3,p:4,o:3,m:1},{vei:'mota',nova:'A mota inclina-se antes de virar e trava melhor a direito. Se bateres com força, cais.',rit:.82}),
N('Motas da polícia','fuga','porto',.8,4,{r:3,a:2,p:4,o:3,m:1},{hora:'noite',nova:'As motas da polícia são rápidas, mas caem com facilidade.'}),
N('Pedras no caminho','corrida','desfiladeiro',.75,3,{r:3,f:2,a:3,p:4,o:2,k:4},{nova:'Quando aparecer o aviso, foge das rochas que descem a encosta.',rit:.79}),
N('Fumo no gelo','drift','lago',.85,8500,{p:4,o:3},{tempo:75,gelo:1,nova:'As placas de gelo tiram-te a direção.'}),
N('Barreira à frente','fuga','falesia',.95,4.5,{r:3,f:1,l:1,a:2,c:1,p:4,o:3,m:1},{barreira:1,hora:'tarde',nova:'Procura a faixa livre quando vires a barreira.'}),
N('Avenida Néon','corrida','neon',1,2,{r:3,f:2,l:1,a:2,p:4,o:3},{hora:'noite',voltas:2,rit:.8}),
N('Estrada de pregos','fuga','nacional',1.05,4.5,{r:3,f:1,l:1,a:2,c:1,p:4,o:3,m:1},{pregos:1,nova:'A polícia lança pregos. Foge para o outro lado, ou salta por cima.'}),
N('Antes que gele','relogio','lobo',1.2,0,{r:3,f:2,p:4,o:3,k:3},{gelo:1,hora:'tarde',transito:10}),
N('Fuga de mota','fuga','desfiladeiro',1.2,5,{r:4,f:1,a:3,p:4,o:3,k:3,m:1},{vei:'mota',pregos:1,hora:'tarde'}),
N('Mestre do drift','drift','eolicas',1.3,14000,{r:2,p:4,o:3},{tempo:90,chuva:1}),
N('Cerco no porto','fuga','porto',1.05,4.2,{r:3,f:1,a:2,c:1,p:4,o:3,m:1},{hora:'noite',barreira:1,pregos:1,heli:1,nova:'O helicóptero voa à tua frente e larga pregos.'}),
N('Duelo de motas','corrida','mesas',1.5,2,{r:4,f:2,l:1,a:3,p:4,o:3,k:2,m:1},{vei:'mota',voltas:2,rit:.86}),
N('Hora de ponta','corrida','baia',1.6,1,{r:3,f:1,l:1,a:2,c:2,p:4,o:4},{transito:22,hora:'tarde',rit:.79}),
N('Último a cair','corrida','lago',1.7,1,{r:4,f:2,l:1,a:3,p:4,o:3,k:3},{elim:18,gelo:1,rit:.82}),
N('Mota contra todos','fuga','vale',1.8,5.2,{r:4,f:1,l:1,a:3,c:1,p:4,o:3,m:1},{vei:'mota',barreira:1,heli:1,pregos:1}),
N('Meia-noite em ponto','relogio','porto',2,0,{r:3,f:2,a:2,c:1,p:5,o:4},{hora:'noite',chuva:1,transito:16}),
N('Trovão de duas rodas','corrida','ilha',2.1,1,{r:4,f:2,l:1,a:3,c:1,p:5,o:3,m:1},{vei:'mota',voltas:2,chuva:1,rit:.86}),
N('Inimigo público','fuga','nacional',1.6,4.8,{r:3,f:1,l:1,a:3,c:2,p:4,o:3,m:1},{barreira:1,pregos:1,heli:1,chuva:1}),
N('Prego a fundo','corrida','neon',1.6,1,{r:4,f:2,l:1,a:3,c:1,p:5,o:4,m:1},{hora:'noite',chuva:1,voltas:2,transito:14,rit:.8})];
NIVEIS.forEach((n,i)=>{n.sem=i+1});
/* modo livre: ritmo dos rivais em fácil, normal e difícil */
export const RITMO=[.71,.77,.85];
/* medalhas de drift: pontos de um condutor médio em cada pista (medidos com medalhas.mjs); a mota derrapa mais tempo e pede mais */
const DRIFT={desfiladeiro:14500,baia:12000,falesia:16500,neon:5300,lobo:8000,vale:13000,mesas:13500,porto:7500,ilha:13000,eolicas:22000,lago:15500,nacional:37000};
export const medalhas=(pista,vei)=>[.6,1,1.4].map(k=>Math.round((DRIFT[pista]||13000)*(vei==='mota'?1.8:1)*k/500)*500);
export const LIVRE={r:4,f:2,l:2,a:3,c:2,p:4,o:4,k:2,m:1};
export const MODOS={corrida:'Corrida',fuga:'Fuga',drift:'Drift',relogio:'Contra-relógio'};
export const objetivo=n=>n.elim?'Aguenta até ao fim sem ficar em último':n.modo==='corrida'?(n.meta===1?'Ganha a corrida':`Fica nos ${n.meta} primeiros`):n.modo==='fuga'?`Foge ${String(n.meta).replace('.',',')} km`:n.modo==='relogio'?'Passa todos os postos antes de acabar o tempo':`Junta ${n.meta.toLocaleString('pt-PT')} pontos de drift`;
