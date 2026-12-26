/* Aventura: 30 níveis. `dif` sobe devagar; cada bloco apresenta uma coisa nova e depois mistura-a com o que já se conhece.
   e = elementos da pista: l loopings, p placas de turbo, a arcos, c camiões-rampa, o objetos, m polícias/rivais de mota. Opções: chuva, pregos, heli, barreira, transito */
const N=(nome,modo,dif,meta,e,o={})=>({nome,modo,dif,meta,e,...o});
export const NIVEIS=[
N('Primeira volta','corrida',0,3,{p:2,o:1},{voltas:1,nova:'Vira com as setas. O carro acelera sozinho.'}),
N('Deixa borracha','drift',.1,6000,{p:2,o:1},{tempo:45,nova:'Vira e mantém Drift para encher o nitro.'}),
N('Sirenes ao longe','fuga',.1,2,{p:3,o:1},{nova:'Foge à polícia. As chaves verdes reparam o carro.'}),
N('A grande roda','corrida',.2,3,{l:1,p:3,o:1},{voltas:1,nova:'Entra no looping pela faixa da direita e sais com turbo.'}),
N('Voo livre','corrida',.3,3,{l:1,a:3,p:3,o:2},{voltas:1,nova:'Passa pelos arcos no ar para ganhar velocidade.'}),
N('Hora de ponta','corrida',.4,3,{l:1,a:3,p:3,o:2},{transito:18}),
N('Camião maluco','fuga',.45,3,{l:1,a:3,c:2,p:3,o:2},{nova:'Os camiões-rampa também servem para saltar.'}),
N('Curvas e contracurvas','drift',.5,14000,{l:1,p:3,o:2},{tempo:60}),
N('Chuva na serra','corrida',.6,2,{l:2,a:3,c:1,p:4,o:2},{chuva:1,nova:'O piso molhado escorrega. Contorna as poças ou perdes a direção.'}),
N('Pôr do sol','corrida',.65,2,{l:2,a:4,c:1,p:4,o:2},{hora:'tarde'}),
N('Sobre duas rodas','corrida',.7,3,{l:2,a:4,p:4,o:2,m:1},{vei:'mota',voltas:1,nova:'De mota aceleras mais e passas entre os carros, mas os choques doem mais.'}),
N('Motas da polícia','fuga',.8,3.5,{l:2,a:4,c:1,p:4,o:2,m:1},{nova:'As motas da polícia são rápidas, mas caem com facilidade.'}),
N('Fumo branco','drift',.85,24000,{l:1,p:4,o:2},{tempo:75,hora:'tarde'}),
N('Barreira à frente','fuga',.95,4,{l:2,a:4,c:1,p:4,o:3,m:1},{barreira:1,nova:'Procura a faixa livre quando vires a barreira.'}),
N('Três voltas','corrida',1,2,{l:2,a:4,c:2,p:4,o:2},{voltas:3}),
N('Estrada de pregos','fuga',1.1,4,{l:2,a:4,c:1,p:4,o:3,m:1},{pregos:1,nova:'A polícia lança pregos. Foge para o outro lado, ou salta por cima.'}),
N('Fuga de mota','fuga',1.15,4,{l:2,a:5,c:2,p:4,o:3,m:1},{vei:'mota',hora:'tarde',pregos:1}),
N('Mestre do drift','drift',1.2,36000,{l:2,p:4,o:2},{tempo:90,chuva:1}),
N('Só o melhor passa','corrida',1.3,1,{l:3,a:5,c:1,p:5,o:3},{}),
N('Cerco','fuga',1.4,5,{l:3,a:5,c:2,p:4,o:3,m:1},{barreira:1,pregos:1,heli:1,nova:'O helicóptero voa à tua frente e larga pregos.'}),
N('Duelo de motas','corrida',1.5,2,{l:3,a:6,p:5,o:3,m:1},{vei:'mota'}),
N('Hora de ponta II','corrida',1.6,1,{l:3,a:5,c:2,p:4,o:3},{transito:22,chuva:1}),
N('Borracha queimada','drift',1.7,42000,{l:2,p:4,o:3},{tempo:100}),
N('Sem travões','fuga',1.8,6,{l:3,a:6,c:2,p:4,o:3,m:1},{barreira:1,pregos:1,hora:'tarde'}),
N('Maratona','corrida',1.9,1,{l:3,a:6,c:2,p:5,o:3},{voltas:4}),
N('Mota contra todos','fuga',2,6,{l:3,a:6,c:2,p:4,o:3,m:1},{vei:'mota',barreira:1,heli:1,pregos:1}),
N('Rei do drift','drift',2.1,50000,{l:3,p:4,o:3},{tempo:110,hora:'tarde'}),
N('Trovão de duas rodas','corrida',2.2,1,{l:3,a:6,c:1,p:5,o:3,m:1},{vei:'mota',voltas:3,chuva:1}),
N('Inimigo público','fuga',2.4,8,{l:3,a:6,c:3,p:4,o:3,m:1},{barreira:1,pregos:1,heli:1,chuva:1}),
N('Prego a fundo','corrida',2.6,1,{l:3,a:6,c:2,p:4,o:3,m:1},{voltas:3,transito:24,hora:'tarde'})];
export const LIVRE={l:3,a:6,c:2,p:5,o:3,m:1};
export const objetivo=n=>n.modo==='corrida'?(n.meta===1?'Ganha a corrida':`Fica nos ${n.meta} primeiros`):n.modo==='fuga'?`Foge ${String(n.meta).replace('.',',')} km`:`Junta ${n.meta.toLocaleString('pt-PT')} pontos de drift`;
