/* Aventura: 30 níveis em 12 pistas. `dif` sobe devagar; cada bloco apresenta uma coisa nova e depois mistura-a com o que já se conhece.
   e = elementos por 5 km: r rampas, f rampas finas, l loopings, a arcos, c camiões-rampa, p placas de turbo, o obras e caixas, k rochas a cair, m polícias/rivais de mota.
   Opções: hora (dia, tarde, noite), chuva, gelo, pregos, heli, barreira, elim (segundos entre eliminações), transito por volta de 4 km */
const N=(nome,modo,pista,dif,meta,e,o={})=>({nome,modo,pista,dif,meta,e,...o});
export const NIVEIS=[
N('Estrada da Falésia','corrida','falesia',0,3,{r:3,p:3,o:2},{transito:9,nova:'Vira com as setas. O carro acelera sozinho.'}),
N('Deixa borracha','drift','ilha',.1,6000,{p:3,o:2},{tempo:45,nova:'Vira e mantém Drift para encher o nitro.'}),
N('Sirenes no vale','fuga','vale',.1,2.5,{r:3,p:3,o:2},{transito:10,nova:'Foge à polícia. As chaves verdes reparam o carro.'}),
N('A grande roda','corrida','eolicas',.2,3,{r:3,l:2,p:3,o:2},{voltas:1,transito:10,nova:'Entra no looping pela faixa da direita e sais com turbo.'}),
N('Sobre o vazio','corrida','desfiladeiro',.3,3,{r:3,a:3,p:4,o:2},{hora:'tarde',nova:'A estrada está partida. Mantém a velocidade e salta.'}),
N('Contra o relógio','relogio','neon',.35,0,{r:2,p:4,o:3},{hora:'noite',transito:9,nova:'Cada posto dá-te mais segundos. Usa o drift nas esquinas.'}),
N('Camião maluco','fuga','nacional',.45,4,{r:3,a:2,c:2,p:3,o:3},{nova:'Os camiões-rampa também servem para saltar.'}),
N('Passo do Lobo','corrida','lobo',.5,3,{r:3,f:2,p:3,o:2},{transito:8,nova:'Numa rampa fina o carro anda em duas rodas.'}),
N('Curvas e contracurvas','drift','mesas',.5,16000,{r:2,p:3,o:3},{tempo:60,hora:'tarde'}),
N('Chuva na baía','corrida','baia',.6,2,{r:3,f:1,l:1,a:2,c:1,p:4,o:2},{chuva:1,nova:'O piso molhado escorrega. Contorna as poças ou perdes a direção.'}),
N('Só fica um','corrida','ilha',.65,1,{r:3,l:1,a:2,p:4,o:3},{elim:20,transito:8,hora:'tarde',nova:'De 20 em 20 segundos, o último sai da corrida.'}),
N('Sobre duas rodas','corrida','vale',.7,3,{r:4,f:1,l:1,a:3,p:4,o:3,m:1},{vei:'mota',nova:'De mota aceleras mais e passas entre os carros, mas os choques doem mais.'}),
N('Motas da polícia','fuga','porto',.8,4,{r:3,a:2,p:4,o:3,m:1},{hora:'noite',nova:'As motas da polícia são rápidas, mas caem com facilidade.'}),
N('Pedras no caminho','corrida','desfiladeiro',.75,3,{r:3,f:2,a:3,p:4,o:2,k:4},{nova:'Quando aparecer o aviso, foge das rochas que descem a encosta.'}),
N('Fumo no gelo','drift','lago',.85,24000,{p:4,o:3},{tempo:75,gelo:1,nova:'As placas de gelo tiram-te a direção.'}),
N('Barreira à frente','fuga','falesia',.95,4.5,{r:3,f:1,l:1,a:2,c:1,p:4,o:3,m:1},{barreira:1,hora:'tarde',nova:'Procura a faixa livre quando vires a barreira.'}),
N('Avenida Néon','corrida','neon',1,2,{r:3,f:2,l:1,a:2,p:4,o:3},{hora:'noite',voltas:2}),
N('Estrada de pregos','fuga','nacional',1.1,5,{r:3,f:1,l:1,a:2,c:1,p:4,o:3,m:1},{pregos:1,nova:'A polícia lança pregos. Foge para o outro lado, ou salta por cima.'}),
N('Antes que gele','relogio','lobo',1.2,0,{r:3,f:2,p:4,o:3,k:3},{gelo:1,hora:'tarde',transito:10}),
N('Fuga de mota','fuga','desfiladeiro',1.2,5,{r:4,f:1,a:3,p:4,o:3,k:3,m:1},{vei:'mota',pregos:1,hora:'tarde'}),
N('Mestre do drift','drift','eolicas',1.3,34000,{r:2,p:4,o:3},{tempo:90,chuva:1}),
N('Cerco no porto','fuga','porto',1.4,5,{r:3,f:1,a:2,c:1,p:4,o:3,m:1},{hora:'noite',barreira:1,pregos:1,heli:1,nova:'O helicóptero voa à tua frente e larga pregos.'}),
N('Duelo de motas','corrida','mesas',1.5,2,{r:4,f:2,l:1,a:3,p:4,o:3,k:2,m:1},{vei:'mota',voltas:2}),
N('Hora de ponta','corrida','baia',1.6,1,{r:3,f:1,l:1,a:2,c:2,p:4,o:4},{transito:22,hora:'tarde'}),
N('Último a cair','corrida','lago',1.7,1,{r:4,f:2,l:1,a:3,p:4,o:3,k:3},{elim:18,gelo:1}),
N('Mota contra todos','fuga','vale',1.8,5.5,{r:4,f:1,l:1,a:3,c:1,p:4,o:3,m:1},{vei:'mota',barreira:1,heli:1,pregos:1}),
N('Meia-noite em ponto','relogio','porto',2,0,{r:3,f:2,a:2,c:1,p:5,o:4},{hora:'noite',chuva:1,transito:16}),
N('Trovão de duas rodas','corrida','ilha',2.1,1,{r:4,f:2,l:1,a:3,c:1,p:5,o:3,m:1},{vei:'mota',voltas:2,chuva:1}),
N('Inimigo público','fuga','nacional',1.75,5.5,{r:3,f:1,l:1,a:3,c:2,p:4,o:3,k:2,m:1},{barreira:1,pregos:1,heli:1,chuva:1}),
N('Prego a fundo','corrida','neon',1.6,1,{r:4,f:2,l:1,a:3,c:1,p:5,o:4,m:1},{hora:'noite',chuva:1,voltas:2,transito:14,rit:.935})];
NIVEIS.forEach((n,i)=>{n.sem=i+1});
export const LIVRE={r:4,f:2,l:2,a:3,c:2,p:4,o:4,k:2,m:1};
export const MODOS={corrida:'Corrida',fuga:'Fuga',drift:'Drift',relogio:'Contra-relógio'};
export const objetivo=n=>n.elim?'Aguenta até ao fim sem ficar em último':n.modo==='corrida'?(n.meta===1?'Ganha a corrida':`Fica nos ${n.meta} primeiros`):n.modo==='fuga'?`Foge ${String(n.meta).replace('.',',')} km`:n.modo==='relogio'?'Passa todos os postos antes de acabar o tempo':`Junta ${n.meta.toLocaleString('pt-PT')} pontos de drift`;
