/* Prego a Fundo — regras e física, sem gráficos. O motor recebe `st`:
   câmara, carros (posição + rotação), partículas, marcas de pneu, amolgadelas e sons. */
const TAU=Math.PI*2,cl=(x,a,b)=>x<a?a:x>b?b:x,lerp=(a,b,t)=>a+(b-a)*t,damp=(a,b,k,dt)=>lerp(a,b,1-Math.exp(-k*dt)),rnd=(a=1,b=0)=>b+Math.random()*(a-b),HW=8,G=17,GS=16,LIM=HW-1.1;
const qm=(a,b)=>[a[3]*b[0]+a[0]*b[3]+a[1]*b[2]-a[2]*b[1],a[3]*b[1]-a[0]*b[2]+a[1]*b[3]+a[2]*b[0],a[3]*b[2]+a[0]*b[1]-a[1]*b[0]+a[2]*b[3],a[3]*b[3]-a[0]*b[0]-a[1]*b[1]-a[2]*b[2]],qx=a=>[Math.sin(a/2),0,0,Math.cos(a/2)],qy=a=>[0,Math.sin(a/2),0,Math.cos(a/2)],qz=a=>[0,0,Math.sin(a/2),Math.cos(a/2)];
const qr=(q,v)=>{const[x,y,z,w]=q,[a,b,c]=v,tx=2*(y*c-z*b),ty=2*(z*a-x*c),tz=2*(x*b-y*a);return[a+w*tx+y*tz-z*ty,b+w*ty+z*tx-x*tz,c+w*tz+x*ty-y*tx]};
import{semente}from'./tracos.js';export{pista,PISTAS}from'./tracos.js';

/* corpo de cada veículo: meia largura, meio comprimento, massa e o que muda na condução */
const VEI={carro:{lg:1.1,cp:2.15,m:1},rival:{lg:1.1,cp:2.15,m:1},policia:{lg:1.1,cp:2.15,m:1.15},sedan:{lg:.98,cp:2.3,m:.95},suv:{lg:1.02,cp:2.3,m:1.3},van:{lg:1.05,cp:2.5,m:1.6},camiao:{lg:1.35,cp:6.2,m:6},mota:{lg:.42,cp:1.05,m:.38,mota:1},motarival:{lg:.42,cp:1.05,m:.38,mota:1},motapol:{lg:.45,cp:1.1,m:.42,mota:1}};
export const RL=13,LE=4.3,LD6=-6.2,LW=2.3; /* looping: raio, faixa de entrada, deslocamento até à saída, meia largura */
export function jogo(M,{modo='corrida',dif=1,vei='carro',voltas=2,meta=0,e:EL={r:4,f:2,l:2,a:3,c:2,p:4,o:4,k:0,m:1},transito=14,barreira=0,tempo=100,chuva=0,gelo=0,pregos=0,heli=0,elim=0,rit=1,sem=1}={}){
  const{L,at}=M,fuga=modo==='fuga',dr=modo==='drift',rl=modo==='relogio',corrida=!fuga&&!dr&&!rl,AB=!M.fechada,rel=(a,b)=>((a-b+L*1.5)%L)-L/2;
  const MO=vei==='mota',buf=n=>({n:0,pos:new Float32Array(n*12),cor:new Float32Array(n*16)});
  const dq=dif<.6?dif:.6+(dif-.6)*.3;if(AB)voltas=1;if(elim)voltas=99;const st={M,modo,vei,voltas,meta,elim,t:0,conta:3.6,fim:null,carros:[],itens:[],golpes:[],sons:[],msg:[],treme:0,lento:0,tempo:dr||rl?tempo:0,estrelas:0,cap:0,
    cam:{p:[0,5,0],l:[0,0,0],u:[0,1,0],roll:0,fov:62},add:buf(700),fumo:buf(520),marcas:Object.assign(buf(1400),{v:0,i:0}),drift:{on:false,m:0,tier:0,pts:0}};
  const novo=(kind,cor,s,d,o)=>{const c=Object.assign({id:st.carros.length,kind,cor,s,d,h:0,v:0,y:0,vy:0,roll:0,pitch:0,yaw:0,spin:0,steer:0,vis:true,trava:0,p:[0,0,0],q:[0,0,0,1],fw:[0,0,1],voo:null,ar:0,kx:0,ky:0,kw:0,vl:0,emp:0},VEI[kind],o);st.carros.push(c);return c};
  const P=st.P=novo(vei,null,M.partida+(fuga?AB?130:40:dr||rl?20:-14),2,{eu:1,nitro:dr?0:40,nit:0,hp:100,zona:[0,0,0,0],inv:0,furo:0,fl:1,agua:0,des:1,dist:0,volta:1,pts:0,bat:0,fora:0,w:[0,0,0,0],wl:[0,0,0,0],dd:0,dc:0,dt:0,turbo:0,cone:0,rs:[null,null]});
  const RC=[[.01,.12,.62],[.95,.42,.01],[.01,.42,.16],[.8,.8,.84],[.36,.03,.6]];
  if(corrida)RC.forEach((c,i)=>novo(vei==='mota'||(EL.m&&i%2)?'motarival':'rival',c,M.partida-3+i*9-(i>3?40:0),i%2?-2:5,{riv:1,ritmo:70+10*Math.pow(dq,.75)+i*1.5,alvo:2,nome:['Lince','Touro','Víbora','Cometa','Relâmpago'][i],vr:0}));
  for(let i=0,n=M.lacunas.length?0:Math.round((dr?5:transito)*L/4200);i<n;i++)novo(['sedan','suv','van'][i%3],null,M.partida+(i%2?330:210)+i*(L-460)/n,i%2?-5.5:i%4?2.2:6,{traf:1,sent:i%2?-1:1,v:i%2?17:20});
  if(fuga){for(let i=0;i<4;i++)novo(EL.m&&i%2?'motapol':'policia',[.86,.88,.92],-40-i*30,0,{cop:1,off:true,vis:false,ram:0,esp:i,lado:1});for(let i=0;i<2;i++)novo('policia',[.86,.88,.92],0,0,{bl:1,off:true,vis:false})}
  /* ─ planeador: cada elemento reserva um troço [s-a, s+b]; nada nasce em cima de outra coisa, nem num túnel, ponte ou curva que não sirva ─ */
  const sr=semente(sem*31+M.id.length*7+M.id.charCodeAt(0)),OC=[],ocupa=(s,a,b,n)=>OC.push({s:((s%L)+L)%L,a,b,n}),cabe=(s,a,b,fo=10)=>{if(AB&&(s-a<M.partida+70||s+b>M.chegada-30))return false;return!OC.some(q=>{const g=rel(s,q.s);return g-a<q.b+fo&&g+b>-q.a-fo})};
  ocupa(M.partida,50,AB?60:150,'partida');if(AB)ocupa(M.chegada,40,190,'chegada');for(const q of M.tuneis)ocupa(q.s,12,q.l+12,'tunel');for(const q of M.cruz){ocupa(q.b,110,40,'por baixo');ocupa(q.s,50,50,'por cima')}
  st.rampas=[];st.loops=[];st.placas=[];st.arcos=[];st.obj=[];st.rochas=[];const RP=st.rampas;
  for(const q of M.lacunas){ocupa(q.s,150,q.l+130,'salto');RP.push({s:q.s-18,d:0,w:15.7,h:2.7,l:18,tipo:'salto'});for(const d of[-3.6,3.6])st.placas.push({s:q.s-62,d,lg:1.7,cp:4})}
  const poeObj=(tipo,s,d,alt=0)=>st.obj.push({tipo,s:((s%L)+L)%L,d,alt,v:null,esp:0,p:[0,0,0],q:[0,0,0,1]});
  /* a = espaço antes, b = espaço depois, k = curvatura máxima aceite nesse troço */
  let nr=0,no=0;const TP={
    loop:{a:62,b:48,k:1/900,f:s=>{st.loops.push(s);for(let i=0;i<7;i++)poeObj('cone',s-15-i*6,1.3-i*.25);st.placas.push({s:s-44,d:LE,lg:1.6,cp:4})}},
    rampa:{a:46,b:112,k:1/420,f:s=>{const t=nr++%3,q=[{d:5,w:5.4,h:2.1},{d:0,w:6.4,h:2.3},{d:-5,w:5.4,h:2.1}][t];RP.push({s,l:14,tipo:'larga',...q});if(st.arcos.length<(EL.a||0)*L/5000)st.arcos.push({s:s+41,d:q.d*.92,y:4,t:9})}},
    fina:{a:36,b:70,k:1/420,f:s=>{const d=nr++%2?3.4:-3.4;RP.push({s,d,w:1,h:.75,l:10,tipo:'fina'});if(MO)st.placas.push({s:s+46,d,lg:1.5,cp:4})}},
    placas:{a:8,b:76,k:1/150,f:s=>{const q=sr()<.5?1:-1;for(let i=0;i<3;i++)st.placas.push({s:s+i*34,d:q*[4.4,-4.4,4.4][i],lg:1.5,cp:4})}},
    obras:{a:44,b:62,k:1/260,f:s=>{const q=no++%2?1:-1;for(let i=0;i<7;i++)poeObj('cone',s-36+i*6,q*(6.9-i*.62));for(let i=0;i<4;i++)poeObj('barreira',s+8+i*12,q*4.9);for(let i=0;i<3;i++)poeObj('barril',s+14+i*12,q*6.4)}},
    caixas:{a:6,b:26,k:1/120,f:s=>{const q=no++%2?1:-1;for(const[x,y,z]of[[0,-1,0],[0,0,0],[0,1,0],[0,-.5,1],[0,.5,1]])poeObj('caixa',s+x,q*5.2+y,z);for(let k=0;k<3;k++)poeObj('barril',s+16+k*1.7,-q*(5.6+(k%2)*.8))}},
    rochas:{a:10,b:40,k:1/90,f:s=>st.rochas.push({s,t:-1,l:sr()<.5?1:-1,b:Array.from({length:4},(_,i)=>({ds:i*9-8+sr()*5,at:i*.36+sr()*.3,r:.75+sr()*.5,v:14+sr()*4,d:99,y:-9,g:0}))})}};
  {const cada=(n,q)=>Array(Math.round((q||0)*L/5000)).fill(n),B={loop:cada('loop',EL.l),rampa:cada('rampa',EL.r),fina:cada('fina',EL.f),placas:cada('placas',EL.p),obras:cada('obras',(EL.o||0)/2),caixas:cada('caixas',(EL.o||0)/2),rochas:cada('rochas',EL.k)};
    /* baralha sem repetir o mesmo tipo duas vezes seguidas; os que pedem mais reta escolhem primeiro o lugar */
    const seq=[];let ant='';for(;;){const v=Object.keys(B).filter(k=>B[k].length);if(!v.length)break;const w=v.filter(k=>k!==ant),l=w.length?w:v;let t=0;for(const k of l)t+=B[k].length;let x=sr()*t,k=l[0];for(const q of l){x-=B[q].length;if(x<=0){k=q;break}}B[k].pop();seq.push(k);ant=k}
    const n=seq.length,u0=M.partida+190,u1=M.chegada-70,ps=seq.map((k,i)=>({k,s:u0+(i+.5)/n*(u1-u0)})).sort((a,b)=>TP[a.k].k-TP[b.k].k);
    for(const q of ps){const T=TP[q.k];let m=9,r=null;const vao=T.k<1/500?L:Math.max(260,(u1-u0)/n*1.6);for(let o=0;o<vao/2;o+=6)for(const g of[1,-1]){const s=q.s+g*o;if(s<u0||s>u1)continue;if(o/vao>m)continue;if(!cabe(s,T.a,T.b))continue;const k=M.curvaMax(s,T.a*.8,T.b);if(k>T.k)continue;if((q.k==='rochas'||q.k==='loop')&&(M.em(M.pontes,s,40)||M.em(M.tuneis,s,60)))continue;if(q.k==='rampa'&&M.em(M.pontes,s,10,20))continue;const c=o/vao+k*2;if(c<m){m=c;r=s}}if(r!==null){r=((r%L)+L)%L;ocupa(r,T.a,T.b,q.k);T.f(r)}}}
  const longe=(s,k)=>!OC.some(q=>{const g=rel(s,q.s);return g>-q.a-k*.3&&g<q.b+k*.3})&&!(AB&&s>M.chegada-60);
  /* camiões-rampa: a rampa anda com eles */
  if(!M.lacunas.length)for(let i=0,n=Math.round((EL.c||0)*L/5000);i<n;i++){const c=novo('camiao',null,(M.partida+380+i*L/n)%L,2.2,{traf:1,sent:1,v:19,faixa:2.2});c.rp={s:c.s-6,d:2.2,w:2.7,h:2.5,l:9,dono:c,tipo:'camiao'};RP.push(c.rp)}
  const tmp={},subida=(r,e)=>e>=0&&e<=r.l?r.h*Math.pow(e/r.l,1.35):0,vazio=s=>M.lacunas.find(q=>{const g=rel(s,q.s);return g>0&&g<q.l});
  /* chão por baixo de um veículo: só conta a rampa em que ele entrou; no vazio não há chão */
  const chao=(e,s)=>{const r=e.sobe,g=r?rel(s,r.s):-1;if(r&&r.tipo!=='fina'&&g>=0&&g<=r.l)return subida(r,g);return M.lacunas.length&&vazio(s)?-60:0};
  /* prémios, poças e gelo: só onde a estrada está livre */
  {const n=dr?0:Math.round(L/(fuga?300:360)),T=[-1,4.5,1.5,6];for(let i=0;i<n;i++){let s=M.partida+150+(i+.5)/n*(M.chegada-M.partida-200);for(let k=0;k<40&&!cabe(s,2,2,4);k++)s+=k%2?-9*k:9*k;if(!cabe(s,2,2,4))continue;ocupa(s,2,2,'premio');st.itens.push({s:((s%L)+L)%L,d:T[i%4],tipo:fuga?(i%2?'nitro':'reparo'):i%4===3?'reparo':'nitro',vis:true,esp:0})}}
  st.chuva=chuva;st.gelo=gelo;st.pocas=[];if(chuva||gelo)for(let i=0,n=Math.round(L/(gelo?210:125));i<n;i++){const s=(i+.6)/n*L;if(!cabe(s,6,6,3))continue;st.pocas.push({s,d:[4.6,-1.2,1.8,-5,5.6,.2][i%6],rs:4.5+(i*7%5)*.8,rd:1.5+(i*5%4)*.28,a:i*1.7})}
  st.tiras=[];st.heli={on:0,p:[0,-300,0],yaw:0,inc:0,t:0,l:0};
  if(rl){const n=Math.max(3,Math.round((M.chegada-M.partida)/900)),c=M.chegada-M.partida-20;st.postos=Array.from({length:n},(_,i)=>({s:M.partida+20+c*(i+1)/n,ok:0}));st.passoT=c/n/(54+dif*4.2);st.tempo=st.passoT*1.3}
  for(const i of st.itens){const e=at(i.s,i.d);i.p=[e.x,e.y+1.05,e.z]}
  st.oc=OC;

  /* ─ partículas ─ */
  const parts=[],faz=o=>{if(parts.length<620)parts.push(Object.assign({t:0,T:.6,x:0,y:0,z:0,vx:0,vy:0,vz:0,r:.3,g:0,c:[1,1,1],a:1,cr:0,fumo:false},o))};
  const diz=(t,c)=>{st.msg.unshift({t,c:c||'#ffd21f',a:0});st.msg.length=Math.min(3,st.msg.length)},som=(n,f=1)=>st.sons.push([n,f]);
  const faisca=(p,n,v,c)=>{for(let i=0;i<n;i++)faz({x:p[0],y:p[1],z:p[2],vx:rnd(v,-v)*.6+P.fw[0]*P.v*.35,vy:rnd(v*.7),vz:rnd(v,-v)*.6+P.fw[2]*P.v*.35,g:16,T:rnd(.8,.25),r:rnd(.07,.03),c:c||[3,1.6,.4],risco:1})};
  const fumo=(p,n,r,c,a=.34,v=2)=>{for(let i=0;i<n;i++)faz({x:p[0]+rnd(.3,-.3),y:p[1],z:p[2]+rnd(.3,-.3),vx:rnd(v,-v),vy:rnd(2.2,.6),vz:rnd(v,-v),T:rnd(1.5,.8),r:r*rnd(1.2,.8),cr:2.8,c:c||[.86,.87,.9],a,fumo:true})};
  const cacos=(p,n)=>{for(let i=0;i<n;i++)faz({x:p[0],y:p[1],z:p[2],vx:rnd(9,-9)+P.fw[0]*P.v*.5,vy:rnd(8,2),vz:rnd(9,-9)+P.fw[2]*P.v*.5,g:18,T:rnd(1.1,.5),r:rnd(.07,.03),c:[.55,.7,.8],a:.9,fumo:true,cr:0})};
  const ponto=(c,r,u,f)=>{const v=qr(c.q,[-r,u,f]);return[c.p[0]+v[0],c.p[1]+v[1],c.p[2]+v[2]]};

  /* ─ danos: ponto local do carro (x>0 = esquerda), direção para dentro, força 0–1 ─ */
  const golpe=(c,p,n,f)=>{if(st.golpes.length<12)st.golpes.push({id:c.id,p,n,f})};
  const acaba=(t,mau)=>{if(st.fim)return;st.fim={t,a:0,mau};som(mau?'perde':'ganha');P.nit=0};
  const fere=(lado,f,hp)=>{const s=lado==='E'?1:-1;if(lado==='F')golpe(P,[rnd(.7,-.7),.55,2.3],[0,-.1,-1],f);else if(lado==='T')golpe(P,[rnd(.7,-.7),.6,-1.9],[0,0,1],f);else if(lado==='C')golpe(P,[rnd(.4,-.4),1.05,rnd(.6,-.6)],[0,-1,0],f);else golpe(P,[s*1.1,.6,rnd(1.7,-1.4)],[-s,0,0],f);
    const z={F:0,T:1,E:2,D:3}[lado];if(z!=null)P.zona[z]=Math.min(1,P.zona[z]+f*.55);if(P.inv>0||st.fim)return;P.hp-=hp;if(!fuga)P.hp=Math.max(12,P.hp);else if(P.hp<=0){P.hp=0;acaba('Carro desfeito',1)}};
  const derruba=(e,dir,f)=>{if(e.voo)return;e.voo={t:0,vy:6+f*3,vd:dir*(4+f*3),v:Math.max(e.v,P.v*.5)*.8,wr:dir*rnd(8,5),wp:rnd(2,-2),bl:e.bl};e.y=Math.max(.05,e.y);golpe(e,[dir*1,.6,.4],[-dir,0,0],1);golpe(e,[0,.6,-1.9],[0,0,1],.8);cacos(e.p,14);faisca(e.p,30,14);fumo(e.p,6,1.1,[.3,.3,.32]);som('bate',1);st.lento=.55;P.fora++};
  const premio=(e,t)=>{P.pts+=500;P.nitro=Math.min(100,P.nitro+16);diz(t||(e.cop||e.bl?'POLÍCIA FORA':'DERRUBE'),'#ff7a5a');st.treme=.8;golpe(P,[rnd(.8,-.8),.5,2.3],[0,0,-1],.25);P.zona[0]=Math.min(1,P.zona[0]+.06)};
  const larga=perde=>{const D=st.drift;if(P.dd&&!perde){if(D.tier>0){P.turbo=[0,.7,1.15,1.7][D.tier];P.v+=[0,3,5,8][D.tier];diz(['','TURBO','SUPER TURBO','ULTRA TURBO'][D.tier],['','#5cc8ff','#ffae3a','#d08bff'][D.tier]);som('turbo',D.tier);st.treme=.3+D.tier*.2}const g=Math.round(D.m*(1+D.tier)*(dr?3:1));if(D.m>8){P.pts+=g;D.ult=g}}else if(P.dd&&D.m>8)diz('DRIFT PERDIDO','#ff8a7a');P.dd=0;P.dc=0;D.on=false;D.m=0;D.tier=0;D.pts=0};
  const despiste=()=>{if(P.inv>0||P.voo)return;larga(1);fere('F',1,fuga?20:14);if(st.fim&&!fuga)return;P.bat++;P.nit=0;P.turbo=0;P.voo={t:0,vy:8,vd:P.d>0?-2:2,v:P.v*.45,wr:(Math.random()<.5?-1:1)*6,wp:-3};P.y=Math.max(P.y,.05);cacos(P.p,30);faisca(P.p,50,18);fumo(P.p,12,1.4,[.25,.25,.27]);diz('AUTCH!','#ff6a4a');som('bate',1.4);st.treme=1.2;st.lento=.5;fere("C",.7,0)};
  const pos=()=>1+st.carros.filter(c=>c.riv&&!c.off&&c.vr*L+c.s>(P.volta-1)*L+P.s).length;

  /* carro a rebolar: o chão conta com a forma do carro, os rails devolvem-no e no fim assenta de rodas, de lado ou de tejadilho */
  const rola=(e,o,dt,k)=>{o.t+=dt;const ext=Math.max(Math.abs(Math.sin(e.roll))*1.02+Math.abs(Math.cos(e.roll))*(Math.cos(e.roll)<0?.6:.55),Math.abs(Math.sin(e.pitch))*2)-.55,pis=chao(e,e.s)+Math.max(0,ext);e.y+=o.vy*dt;o.vy-=G*dt;
    if(e.y<=pis){e.y=pis;if(o.vy<-3){const f=-o.vy;o.vy*=-.35;o.wr*=.62;o.wp*=.5;faisca(e.p,k,12);if(e.eu){st.treme=.6;som('bate',Math.min(1,f*.07));golpe(e,[rnd(1,-1),rnd(1,.4),rnd(1.8,-1.6)],[0,-1,0],.5)}}else{o.vy=0;o.wr*=Math.exp(-3*dt);o.wp*=Math.exp(-4*dt);if(Math.abs(o.wr)<3){const p=Math.PI;e.roll=damp(e.roll,Math.round(e.roll/p)*p,6,dt);e.pitch=damp(e.pitch,Math.round(e.pitch/p)*p,6,dt)}o.v*=Math.exp(-1.1*dt)}}
    e.roll+=o.wr*dt;e.pitch+=o.wp*dt;e.d+=o.vd*dt;if(Math.abs(e.d)>LIM){const q=Math.sign(e.d);e.d=q*LIM;if(o.vd*q>1){o.vd*=-.45;faisca(e.p,8,9);if(e.eu)som('bate',.5)}else o.vd=0}o.vd*=Math.exp(-.5*dt);
    for(const c of st.carros)if(c!==e&&!c.off&&!c.eu&&c.bl&&!c.voo&&e.y<1.2&&Math.abs(rel(c.s,e.s))<3&&Math.abs(c.d-e.d)<3)o.v=Math.min(o.v,2);
    o.v*=Math.exp(-.8*dt);e.s+=o.v*dt};

  /* ─ rampas: antes da rampa decide-se se o carro sobe ou passa ao lado, e daí em diante não muda.
     Quem sobe fica entre as abas; quem passa ao lado encosta ao lado; ninguém entra por trás nem atravessa a chapa ─ */
  const vivoAqui=e=>st.conta<=0&&Math.abs(rel(e.s,P.s))<30;
  const rampa=(e,dt)=>{const lk=e.rl||(e.rl=new Map());if(e.sA!==undefined&&Math.abs(rel(e.s,e.sA))>9){lk.clear();e.sobe=null}e.sA=e.s;
    for(const r of RP){if(r.dono===e)continue;const g=rel(e.s,r.s),c=comp(e),fim=(r.dono?12.4:r.l)+c;if(g<-c-(e.rp?70:r.dono?18:14)||g>fim||r.dono&&(r.dono.voo||r.dono.off)){if(lk.delete(r)&&e.sobe===r)e.sobe=null;continue}
      const m=r.w/2,lg=larg(e)+Math.min(e.giro?1.25:.95,Math.abs(Math.sin(e.h+(e.yaw||0)+(e.ky||0)+(e.giro||0)))*comp(e)*.85),o=e.d-r.d,den=m-e.lg-.05,fo=m+lg+.07+(r.dono?Math.min(.5,Math.abs(Math.sin(r.dono.h+(r.dono.ky||0)))*5):0);let q=lk.get(r),ja=0;
      if(!q){const tras=g>-c+3||e.sent<0;if(tras&&e.y>r.h+.25)continue;const O=[];for(const k of[1,-1])if(Math.abs(r.d+k*fo)<=LIM+.02)O.push({t:k,d:o*k>=fo?o:k*fo});
        if(r.tipo==='fina'){if(!tras&&e.eu){if(e.mota)O.push({t:0,d:cl(o,-.15,.15)});else for(const k of[1,-1])O.push({t:0,k,d:k*.86})}}else if((!tras||g>=0&&g<=r.l&&e.y>.3&&e.y>subida(r,g)-.15&&Math.abs(o)<m)&&(den>=0||e.mota)&&!e.rp)O.push({t:0,d:cl(o,-Math.max(0,den),Math.max(0,den))});
        if(!O.length&&e.rp)O.push({t:r.d>0?-1:1,d:r.d-Math.sign(r.d||1)*fo-r.d});if(!O.length)O.push({t:0,d:cl(o,-Math.max(0,den),Math.max(0,den))});O.sort((a,b)=>Math.abs(a.d-o)-Math.abs(b.d-o));q=O[0];if(g>=-c-1.5||tras||e.rp){lk.set(r,q);ja=tras&&(!vivoAqui(e));if(q.t===0){e.sobe=r;e.meiaL=q.k?-q.k:0}}}
      if(e.ar&&e.y>r.h+.25&&q.t!==0)continue;
      let al;if(q.t===0)al=r.tipo==='fina'?(q.k?q.k*.86:cl(o,-.15,.15)):cl(o,-Math.max(0,den),Math.max(0,den));else al=o*q.t>=fo?o:q.t*fo;
      if(q.t===0&&!e.ar&&!e.sobe&&g>=0&&g<=r.l)e.sobe=r;const de=al-o;if(!de)continue;if(ja){e.d+=de;continue}const ps=g>-1?9:(e.rp?1.8:e.mota?16:13)*dt;if(e.eu&&g>0&&Math.abs(P.vl)>2.5&&P.vl*de<0){P.h*=.5;if(tRaspa<=0){tRaspa=.3;faisca(ponto(P,-Math.sign(de)*P.lg,.4,.6),6,7);st.raspa=.12}}
      e.d+=cl(de,-ps,ps);if(e.kx*de<0)e.kx*=-.25}
    if(!e.sobe)e.meiaL=0};
  /* escolhe a faixa livre: conta com carros, destroços e rampas (ou se sobe toda, ou se passa ao lado) */
  const larg=c=>c.bl&&!c.voo?c.cp:c.lg,comp=c=>c.bl&&!c.voo?c.lg:c.cp,massa=c=>c.bl&&!c.voo?3:c.m;
  const desvia=(e,alvo,dt)=>{e.tp=(e.tp||0)-dt;if(e.tp>0&&e.fx!=null)return e.fx;e.tp=.1+Math.random()*.05;const sn=e.sent||1,O=[];
    for(const o of st.carros){if(o===e||o.off||o.loop||o.rp&&!e.traf||(o.eu&&!o.voo&&(e.cop||e.traf)))continue;const g=rel(o.s,e.s)*sn,vo=(o.v||0)*(o.sent||1)*sn,fe=Math.max(0,e.v-vo);if(g>-5&&g<10+fe*2)O.push([o.d,larg(e)+larg(o)+.35,Math.abs(g)<5?60:14+70/(1+Math.max(0,g-4)/Math.max(4,fe)),g])}
    const R=[];for(const q of RP){if(q.dono===e||q.dono&&sn>0&&e.v<=q.dono.v+1&&rel(q.s,e.s)>12)continue;let g=rel(q.s,e.s);if(sn<0)g=-(g+q.l);if(g<14+e.v*2&&g>-q.l-3)R.push(q)}
    for(const q of st.loops){const g=rel(q,e.s)*sn;if(g>-RL-2&&g<120)alvo=sn>0?LE:-6.2}
    let mb=1e9,md=e.d;for(let d=-6.4;d<=6.41;d+=.8){let c=Math.abs(d-alvo)+Math.abs(d-e.d)*.35;for(const[od,w,p,g]of O){const a=Math.abs(d-od);if(a<w)c+=p*(1.2-a/w*.4);else if(Math.abs(g)<5&&(od-e.d)*(od-d)<0)c+=50}for(const q of R){if(q.tipo==='salto')continue;const a=Math.abs(d-q.d),lw=q.w/2+e.lg+.1;if(q.dono&&e.traf||q.tipo==='fina'||sn<0){if(a<lw)c+=90}else if(a>q.w/2-e.lg&&a<lw)c+=45;else if(e.traf&&a<lw)c+=60}if(c<mb){mb=c;md=d}}return e.fx=md};
  /* não atropela quem vai à frente na mesma faixa */
  const segue=(e,dt)=>{const sn=e.sent||1;for(const o of st.carros){if(o===e||o.off||o.loop||o.rp&&!e.traf||(o.eu&&!o.voo&&!e.traf))continue;const g=rel(o.s,e.s)*sn-comp(e)-comp(o),vo=(o.v||0)*(o.sent||1)*sn,f=e.v-vo;if(g>-1&&f>0&&Math.abs(o.d-e.d)<larg(e)+larg(o)-.1&&g<1.5+f*f/50){e.v=Math.max(Math.max(0,vo),e.v-42*dt);e.trava=1}}};
  /* ─ choques: cada carro tem massa. Um toque dá velocidade lateral (kx) e torce o carro (ky/kw); só os embates a sério o deitam ao chão ─ */
  const quem=(a,b)=>a.eu?b:b.eu?a:null,perto=e=>Math.max(0,1-Math.hypot(e.p[0]-P.p[0],e.p[2]-P.p[2])/110);
  const tomba=(e,dir,f=1)=>{if(e.voo||e.eu)return;e.piao=null;e.voo={t:0,vy:3+f*3.4+rnd(1),vd:dir*(3+f*3),v:e.v*.72,wr:dir*(3.5+f*3.5),wp:rnd(1.6,-1.6)};golpe(e,[dir*e.lg,.6,.8],[-dir,0,0],1);faisca(e.p,20,12);cacos(e.p,10);const c=perto(e);if(c)som('bate',.9*c)};
  const piao=(e,dir)=>{if(e.voo||e.piao||e.eu||e.traf&&e.kind==='camiao')return;if(e.mota)return tomba(e,dir,.5);e.piao={t:0,T:1.5,w:dir*rnd(8,6)};const c=perto(e);if(c)som('chia',c)};
  const vitoria=(e,t,dir,f=1)=>{const v=!e.voo;if(!v)return;tomba(e,dir,f);P.fora++;st.treme=.7;if(st.t-(st.ul??-9)>3.5){st.ul=st.t;st.lento=.42}P.pts+=500;P.nitro=Math.min(100,P.nitro+16);diz(t||(e.cop||e.bl?'POLÍCIA FORA':'DERRUBE'),'#ff7a5a')};
  const choca=(a,b)=>{if(a.off||b.off||a.loop||b.loop)return;if((a.rp||b.rp)&&!(a.rp&&b.rp)){const o=a.rp?b:a,t=a.rp?a:b;if(o.rl&&o.rl.has(t.rp)||o.y>1)return}const ya=a.y,yb=b.y;if(Math.abs(ya-yb)>1.2)return;const g=rel(b.s,a.s),w=b.d-a.d,pl=comp(a)+comp(b)-Math.abs(g),pw=larg(a)+larg(b)-Math.abs(w);if(pl<=0||pw<=0)return;
    const fa=a.voo||a.bl?0:1,fb=b.voo||b.bl?0:1,sa=a.sent||1,sb=b.sent||1,va=(a.v||0)*sa,vb=(b.v||0)*sb,q=Math.sign(w)||1,z=Math.sign(g)||1,fe=(va-vb)*z,ma=massa(a),mb=massa(b),mi=1/(1/ma+1/mb),J=quem(a,b),e=J,forca=P.nit>0||P.turbo>.15;
    if(e&&P.inv>0){if(!e.voo)e.kx+=(e===b?q:-q)*4;else return;}
    const emb=e?(e===b?q:-q):0; /* para que lado vai o outro */
    const lado=pw<pl*.9||fe<1.5&&pw<1;
    /* destroços: empurram-se */
    if(e&&e.voo){e.voo.vd=emb*Math.max(3.5,Math.abs(e.voo.vd));if(fe>0)e.voo.v=Math.max(e.voo.v,P.v*.85);e.d=cl(e.d+emb*pw,-LIM,LIM);if(Math.abs(e.d)===LIM)P.d=cl(P.d-emb*pw,-LIM,LIM);if(tRaspa<=0){tRaspa=.35;P.v*=.96;fere(emb>0?'D':'E',.25,(fuga?1.2:.4)*st.fr);faisca(ponto(P,emb,.5,.8),10,8);som('bate',.45);st.treme=.35}return}
    if(!fa&&!fb){b.d=cl(b.d+q*pw*.5,-LIM,LIM);a.d=cl(a.d-q*pw*.5,-LIM,LIM);return}
    if(lado){
      const rv=Math.max(1.6,((a.vl+a.kx)-(b.vl+b.kx))*q),j=1.4*rv*mi;
      if(fa){a.kx=cl(a.kx-q*j/ma,-11,11);a.kw+=-q*cl(g,-1.8,1.8)*j/ma*.34}if(fb){b.kx=cl(b.kx+q*j/mb,-11,11);b.kw+=q*cl(-g,-1.8,1.8)*j/mb*.34}
      const t=(fa/ma+fb/mb),k=Math.min(1,.55),A=a.d,B=b.d;a.d=cl(a.d-q*pw*k*(fa/ma)/t,-LIM,LIM);b.d=cl(b.d+q*pw*k*(fb/mb)/t,-LIM,LIM);const falta=pw*k-Math.abs(a.d-A)-Math.abs(b.d-B);if(falta>.01){if(fa&&Math.abs(a.d)<LIM)a.d-=q*falta;else if(fb&&Math.abs(b.d)<LIM)b.d+=q*falta}
      if(e){e.emp=1.3;const lp=emb>0?'D':'E';if(forca&&rv>2.2||P.nit===2){vitoria(e,null,emb,.8);P.kx-=emb*1.5;return}
        if(e.toq===undefined||st.t-e.toq>.22){const f=cl(rv/9,.12,1);faisca(ponto(P,emb*P.lg,.55,cl(rel(e.s,P.s),-1.6,1.6)),4+Math.round(f*18),5+f*6);som('bate',.25+f*.6);st.treme=Math.max(st.treme,.15+f*.55);fere(lp,.12+f*.5,(fuga?(1+f*(e.cop?5:2.4))*(.75+dif*.3):.3+f)*st.fr);golpe(e,[emb*e.lg,.6,cl(-rel(e.s,P.s),-1.7,1.7)],[-emb,0,0],.15+f*.45);if(f>.5)cacos(ponto(P,emb*P.lg,.6,0),4)}e.toq=st.t;
        if(e.mota&&rv>3.4)vitoria(e,'MOTA NO CHÃO',emb,.5);else if(Math.abs(e.kw)>3.6&&e.v>22&&!e.piao&&!e.bl&&!e.traf){piao(e,Math.sign(e.kw));P.pts+=250;P.nitro=Math.min(100,P.nitro+10);diz('PIÃO','#ffb35c')}}
      else if(rv>7&&(a.mota||b.mota)){if(a.mota)tomba(a,-q,.5);if(b.mota)tomba(b,q,.5)}
      return}
    /* de frente ou por trás */
    const tr=z>0?a:b,fr=z>0?b:a,ft=z>0?fa:fb,ff=z>0?fb:fa;
    if(fe>0){const duro=va*vb<-1||!fa||!fb;
      if(e){const bate=st.t-(e.toq??-9)>.22;e.toq=st.t;
        if(forca&&(tr===P||duro)){if(e.kind!=='camiao'){vitoria(e,null,emb||1,1);P.v*=.94;return}}
        if(duro&&fe>34||P.mota&&fe>30){despiste();if(!e.bl)piao(e,emb||1);return}
        const j=1.25*fe*mi,dp=j/(P.m)*(tr===P?-1:1)*1,de=j/massa(e)*(tr===P?1:-1);P.v=Math.max(0,P.v+dp);if(!e.bl)e.v=Math.max(0,e.v+de*(e.sent||1));if(!e.bl)e.kw+=-emb*Math.min(5,fe*.16)*Math.min(1,Math.abs(w)+.25);P.kw+=emb*Math.min(2,fe*.05);e.kx+=emb*Math.min(4,fe*.1);
        if(bate){const f=cl(fe/30,.08,1);fere(tr===P?'F':'T',.15+f*.75,(1+f*(fuga?12:7))*(.8+dif*.2)*st.fr);golpe(e,[rnd(.6,-.6),.6,tr===P?-e.cp*.9:e.cp],[0,0,tr===P?1:-1],.2+f*.7);faisca(ponto(P,-w*.4,.5,tr===P?2.2:-1.9),6+f*26,6+f*8);if(f>.3)cacos(ponto(P,-w*.4,.6,tr===P?2.2:-1.9),8);som('bate',.3+f*.8);st.treme=Math.max(st.treme,.2+f*.8);if(tr===P&&fe>17&&!e.bl&&e.kind!=='camiao'){e.emp=1.3;if(e.mota)vitoria(e,'MOTA NO CHÃO',emb||1,.6);else if(!e.traf||fe>24){piao(e,emb||1);P.pts+=200;diz('PANCADA','#ffb35c')}}}}
      else if(fe>24){if(fa)(a.riv?piao:tomba)(a,-q);if(fb)(b.riv?piao:tomba)(b,q)}
      else{const j=1.15*fe*mi;if(ft)tr.v=Math.max(0,Math.abs(tr.v-j/massa(tr)));if(ff)fr.v=Math.max(0,fr.v+j/massa(fr)*((fr.sent||1)*z>0?1:-1))}}
    if(ft&&(ff?tr!==P||fr===P:1))tr.s-=pl*(tr.sent&&fr.sent&&tr.sent!==fr.sent?.5:1)*(z>0||1);else if(ff)fr.s+=pl};
  const solidos=()=>{const C=st.carros;for(let i=0;i<C.length;i++)if(!C[i].off)for(let j=i+1;j<C.length;j++)if(!C[j].off&&Math.abs(rel(C[i].s,C[j].s))<6)choca(C[i],C[j])};
  /* o que fica do choque: deriva lateral e torção que o carro corrige sozinho; contra o rail pode acabar mal */
  const resto=(e,dt)=>{e.emp=Math.max(0,e.emp-dt);if(e.kx){e.d+=e.kx*dt;if(Math.abs(e.d)>LIM){const q=Math.sign(e.d),v=e.kx*q;e.d=q*LIM;if(v>4.2&&!e.eu){if(e.emp>0)vitoria(e,'CONTRA O RAIL',-q,.7);else{e.kx*=-.35;faisca(e.p,8,8)}}else{if(e.eu&&v>3){faisca(ponto(P,q*P.lg,.5,0),12,8);som('bate',.4);fere(q>0?'D':'E',cl(v*.06,.1,.5),(fuga?v*.35:.4)*st.fr)}e.kx*=-.3}}e.kx*=Math.exp(-(e.mota?4.6:3.4)*dt);if(Math.abs(e.kx)<.03)e.kx=0}
    e.kw+=(-46*e.ky-7.5*e.kw)*dt;e.ky=cl(e.ky+e.kw*dt,-.75,.75);
    if(e.piao){const o=e.piao;o.t+=dt;const u=o.t/o.T;e.giro=o.w*o.T*(u-u*u*.5)*1.27;e.v*=Math.exp(-1.15*dt);if(Math.random()<.6&&perto(e))fumo(e.p,1,.6,[.9,.91,.94],.4,1.4);if(u>=1){e.piao=null;e.giro=0}else{const alvo=Math.round(o.w*o.T*.635/TAU)*TAU||Math.sign(o.w)*TAU;e.giro=alvo*(1-(1-u)*(1-u))}}};
  st.fr=vei==='mota'?1.45:1;

  /* ─ looping: ângulo f de 0 a 2π; a faixa desvia-se para o lado para a saída não bater na entrada ─ */
  const entraLoop=(e,ds)=>{if(e.loop||e.voo||e.ar||e.sent<0)return;for(const q of st.loops){const g=rel(e.s,q);if(g>=0&&g<Math.max(3,ds*1.5)&&Math.abs(e.d-LE)<2.75){e.loop={s:q,f:0,o:cl(e.d-LE,-1.15,1.15)};e.y=0;e.roll=e.pitch=e.yaw=e.h=0;e.kx=e.ky=e.kw=0;e.piao=null;e.giro=0;if(e.eu){if(P.dd)larga();P.w.fill(0);som('gira');diz('LOOPING','#ffd21f')}return}}};
  const noLoop=(e,dt,dir)=>{const o=e.loop;e.v=cl(e.v,34,e.eu?64:54);o.f+=e.v/RL*dt;o.o=cl(o.o+dir*4*dt,-1.15,1.15);e.steer=dir;e.s=o.s+RL*Math.sin(o.f);e.d=LE+LD6*o.f/TAU+o.o;e.y=RL*(1-Math.cos(o.f));if(o.f>=TAU){e.loop=null;e.s=o.s+.2;e.y=0;e.pitch=0;e.d=cl(e.d,-LIM,LIM);e.v+=e.eu?22:8;if(e.eu){P.wl=[P.d,P.d,P.d,P.d];P.turbo=1.5;P.pts+=600;P.nitro=Math.min(100,P.nitro+22);diz('SAÍDA A FUNDO','#5cc8ff');som('turbo',3);st.treme=.7}}};
  /* quem não entra passa ao lado: a estrutura não se atravessa */
  const guiaLoop=(e,dt)=>{for(const q of st.loops){const g=rel(e.s,q)*1;if(g>-46&&g<RL+3&&e.d>-5.42&&e.d<(g>0?8:3.15)){const fora=g>0||e.d<-1.6,al=fora?-5.45:3.2,v=g>-RL-3?16:4+(46+g)*.25;if(g>1&&e.d>-1.9&&e.d<0&&g<RL)continue;if(g>0&&e.sent!==-1&&e.d>-5&&e.d<1&&e.saiu!==undefined)continue;e.d+=cl(al-e.d,-v*dt,v*dt)}}};

  /* carros que não são o jogador: seguem as rampas e voam quando elas acabam */
  const salta=(e,r)=>r.dono?7.4:r.tipo==='salto'?7.8:Math.min(8.2,e.v*r.h*1.35/r.l*.85);
  const altura=(e,dt)=>{for(const q of M.lacunas){const g=rel(e.s,q.s);if(g>-130&&g<0&&e.v<50)e.v+=60*dt}rampa(e,dt);
    if(e.ar){e.vy-=GS*dt;e.y+=e.vy*dt;e.pitch=damp(e.pitch,cl(-e.vy*.02,-.2,.15),3,dt);const h=chao(e,e.s);if(e.y<=h){e.y=h;e.ar=0;e.pitch=0;if(!h)e.sobe=null}else if(e.y<-9){const q=M.lacunas.find(q=>Math.abs(rel(e.s,q.s))<80);if(q)e.s=q.s+q.l+12;e.y=0;e.ar=0;e.pitch=0;e.v=45}return}
    const r=e.sobe,E=e.mota?.72:1.38;if(r&&r.tipo!=='fina'){const g=rel(e.s,r.s),f=subida(r,Math.min(r.l,g+E)),t=subida(r,g-E);if(g+E>r.l){e.ar=1;e.vy=salta(e,r);e.y=Math.max(e.y,r.h-.1);e.pitch=Math.min(e.pitch,-.17);return}e.y=(f+t)/2;e.pitch=-Math.atan((f-t)/(2*E));return}
    if(M.lacunas.length&&vazio(e.s)){e.ar=1;e.vy=0;return}e.y=0;e.pitch=0};

  let tNit=0,tAcr=0,calor=0,tRaspa=0,tBarr=9,tPreg=6,aBarr=false,tFumo=0;
  const KV=MO?1.04:1,KA=MO?1.3:1,KD=MO?1.22:1,LA=MO?.1:.86,FR=MO?.74:1.4,TR=MO?-.72:-1.35;
  const conduz=(dt,I)=>{
    const vivo=st.conta<=0&&!st.fim,k=M.curv(P.s),D=st.drift;
    if(I.nitro&&!tNit&&vivo){if(P.nit<=0&&P.nitro>10){P.nit=1;st.treme=.5;som('nitro');diz('NITRO','#ff9a3a')}else if(P.nit===1&&P.nitro>45){P.nit=2;st.treme=1;som('nitro',1.5);diz('ONDA DE CHOQUE','#c08aff')}else P.nit=0}tNit=I.nitro;
    if(P.nit){P.nitro-=dt*(P.nit===2?25:16);if(P.nitro<=0){P.nitro=0;P.nit=0}}if(P.turbo>0)P.turbo-=dt;
    if(P.furo>0){P.furo-=dt;if(P.furo<=0){P.furo=0;diz('PNEU ARRANJADO','#8af0a0');som('item')}else if(P.y<.05&&P.v>12){faisca(ponto(P,P.fl*LA,.08,TR),2,5);st.raspa=.12}}if(P.agua>0)P.agua-=dt;const mol=P.agua>0?1:0,furo=P.furo>0?1:0;
    const vb=fuga?72:74,vmax=(P.nit===2?106:P.nit?93:vb)*(furo?.74:1)+(P.turbo>0?13:0)+(P.cone>.4?4:0)+(MO?3:0),ac=!vivo?0:(P.nit?34:15)*KA+(P.turbo>0?20:0);
    if(I.trava&&!P.dd)P.v-=(chuva?mol?8:24:34)*dt;else if(ac)P.v+=ac*(P.v<vmax?1-Math.pow(P.v/vmax,3):0)*dt;if(P.v>vmax)P.v-=(P.v-vmax)*.9*dt;if(st.fim)P.v*=Math.exp(-1.1*dt);P.v=Math.max(0,P.v);
    P.steer=damp(P.steer,cl(I.dir+(furo?P.fl*-.34:0),-1,1),chuva?6.5:9,dt);
    if(!P.ar){
      /* derrapagem: Espaço + direção, ou um toque no travão a virar. Contra-direção abre, direção fecha. */
      const q=I.acro||(I.trava&&P.v>24);
      if(!P.dd&&q&&Math.abs(I.dir)>.25&&P.v>19&&vivo&&P.y<.3){P.dd=Math.sign(I.dir);P.dc=0;P.dt=0;P.mt=I.acro?1:0;D.on=true;D.m=0;som('chia')}
      if(P.dd){const a=I.dir*P.dd;if(I.acro)P.mt=1;P.dt=a<-.4?P.dt+dt:a<=.1&&!P.mt?P.dt+dt*.8:0;
        if(P.mt&&a<-.4&&P.dt>.38){P.dd=-P.dd;P.dt=0;diz('TROCA','#8af0c0');P.pts+=50}
        else if((P.mt&&!I.acro)||(!P.mt&&P.dt>.3)||P.v<14||!vivo)larga();
        else{const f=.55+.45*Math.min(1,P.v/60);P.dc+=dt*f*(.75+Math.max(0,a)*.6);const t=P.dc>3.1?3:P.dc>1.8?2:P.dc>.75?1:0;if(t>D.tier){som('nivel',t);D.tier=t}D.m+=P.v*dt;D.pts=Math.round(D.m*(1+D.tier)*(dr?3:1));P.nitro=Math.min(100,P.nitro+dt*f*(17+D.tier*5));P.v-=3.2*dt}}
      const a=P.dd?I.dir*P.dd:0,hT=P.dd?P.dd*.012+P.steer*.1:P.steer*.27*KD*cl(P.v/18,0,1)/(1+P.v/150);
      P.h=damp(P.h,mol&&!P.dd?hT*.35+P.des*.05:hT,mol?1.6:(P.dd?5:7)*(chuva?.72:1),dt);P.yaw=damp(P.yaw,P.dd?P.dd*(.42+.2*Math.max(0,a)-.2*Math.max(0,-a)):mol?P.des*.2:0,P.dd?5.5:6,dt);
      const pux=k*P.v*P.v*(P.dd?(Math.sign(k)===P.dd?.05:.15):chuva?.19:.14);P.vl=Math.sin(P.h)*P.v-pux;P.d+=P.vl*dt;resto(P,dt);
      const lim=LIM+(MO?.55:0)-Math.abs(Math.sin(P.yaw))*.7;
      if(Math.abs(P.d)>lim){const s=Math.sign(P.d),vl=(Math.sin(P.h)*P.v-pux)*s;P.d=s*lim;P.h*=.75;P.v*=Math.exp(-(P.dd?.9:1.5)*dt);faisca(ponto(P,s*1.05,.5,rnd(1.6,-1.4)),3,6);st.treme=Math.max(st.treme,.22);st.raspa=.12;tRaspa-=dt;if(tRaspa<=0){tRaspa=.3;fere(s>0?'D':'E',cl(vl*.035,.1,.5),fuga?cl(vl*.2,.4,3):.4);if(vl>7){som('bate',.5);if(P.dd)larga(1)}}}
      /* quatro rodas, cada uma com o seu chão; na rampa fina só sobem as de um lado e a chapa apoia na aresta */
      rampa(P,dt);const cs=Math.cos(P.h+P.yaw),sn=Math.sin(P.h+P.yaw),W=P.w,rs=P.sobe,gs=rs?rel(P.s,rs.s)+P.v*Math.cos(P.h)*dt:-99,fina=rs&&rs.tipo==='fina';
      for(let i=0;i<4;i++){const lo=i<2?FR:TR,g=gs+lo*cs;W[i]=!rs?0:fina?(MO||(i%2?1:-1)===P.meiaL?subida(rs,Math.min(rs.l,g))*(MO?1:1.41):0):subida(rs,Math.min(rs.l,g))}
      const fr=(W[0]+W[1])/2,tr=(W[2]+W[3])/2,es=(W[0]+W[2])/2,di=(W[1]+W[3])/2;P.y=(fr+tr)/2;P.incl=di-es;
      const rp=Math.abs(P.incl)>.01?-Math.atan(P.incl/1.72):MO?P.steer*.62*cl(P.v/28,.15,1)+P.dd*.3:-P.steer*.05-P.dd*.055,pp=P.y>.02?-Math.atan((fr-tr)/(FR-TR)):P.nit||P.turbo>0?(MO?-.3:-.028):I.trava?.032:0;if(P.y>.02){P.roll=damp(P.roll,rp,60,dt);P.pitch=pp}else{P.roll=damp(P.roll,rp,MO?6.5:8,dt);P.pitch=damp(P.pitch,pp,6,dt)}
      if(rs&&rs.tipo==='salto'&&P.v<48)P.v=48;
      if(rs&&gs+FR>rs.l){const r=rs,meia=fina&&!MO,ic=P.incl;larga();P.ar=1;P.vy=salta(P,r)*(meia?.9:1);if(r.dono){P.pts+=400;diz('CAMIÃO-RAMPA','#ffd21f')}if(r.tipo==='salto'){P.pts+=600;diz('SOBRE O VAZIO','#ffd21f')}P.y=Math.max(P.y,meia?r.h*.8:r.h);P.pitch=Math.min(P.pitch,-.17);P.airT=0;P.gir=0;P.giros=0;P.meia=meia;P.wr=meia?-Math.sign(ic)*1.5:0;P.salto=P.s;W.fill(0);som('salto');if(meia){diz('DUAS RODAS','#8af0c0');P.pts+=200}}
      else if(!rs&&M.lacunas.length&&vazio(P.s)){P.ar=1;P.vy=0;P.airT=0;P.gir=0;P.giros=0;P.wr=0;P.salto=P.s}
      if(!P.ar&&Math.abs(P.incl)>.45&&!P.duas){P.duas=1;diz('DUAS RODAS','#8af0c0');P.pts+=100;P.nitro=Math.min(100,P.nitro+6)}else if(Math.abs(P.incl)<.1)P.duas=0;
      /* marcas e fumo dos pneus */
      const marca=(P.dd||(I.trava&&P.v>12)||(P.nit&&P.v<40))&&P.y<.05;for(let j=0;j<2;j++){const la=j?LA:-LA,s=P.s+TR*cs-la*sn,d=P.d+TR*sn+la*cs,e=at(s,d),a=[e.x,e.y+.025,e.z,e.c,e.s];if(marca){const o=P.rs[j];if(o){const B=st.marcas,dx=a[0]-o[0],dz=a[2]-o[2],l=Math.hypot(dx,dz);if(l>.5){const nx=-dz/l*.1,nz=dx/l*.1;B.pos.set([o[0]-nx,o[1],o[2]-nz,o[0]+nx,o[1],o[2]+nz,a[0]+nx,a[1],a[2]+nz,a[0]-nx,a[1],a[2]-nz],B.i*12);for(let c=0;c<4;c++)B.cor.set([.02,.02,.022,.55],B.i*16+c*4);B.i=(B.i+1)%1400;B.n=Math.min(1400,B.n+1);B.v++;P.rs[j]=a}}else P.rs[j]=a}else P.rs[j]=null}
      if(P.dd){for(let j=0;j<2;j++){const w=ponto(P,j?LA:-LA,.12,TR-.05);fumo(w,1,.6,[.95,.96,.98],.6,1.4);if(D.tier)for(let i=0;i<2;i++)faz({x:w[0],y:w[1],z:w[2],vx:-P.fw[0]*8+rnd(5,-5),vy:rnd(5,1),vz:-P.fw[2]*8+rnd(5,-5),g:14,T:rnd(.4,.15),r:.05,c:[0,[.4,1.6,4],[4,1.8,.3],[2.4,.6,4.4]][D.tier],risco:1})}}
    }else{
      P.airT+=dt;P.vy-=GS*dt;P.y+=P.vy*dt;P.d=cl(P.d+(Math.sin(P.h)*P.v+P.steer*5)*dt,-LIM,LIM);
      rampa(P,dt);const ch=chao(P,P.s),alt=P.y-Math.max(ch,0),resta=(P.vy+Math.sqrt(Math.max(0,P.vy*P.vy+2*GS*Math.max(0,alt))))/GS;
      if(I.acro&&!tAcr&&resta>.5&&!P.gir){const e=I.frente?[0,1]:I.trava?[0,-1]:[Math.abs(I.dir)>.2?Math.sign(I.dir):Math.sign(P.wr)||1,0];P.gir={e,t:0,T:Math.min(resta*.86,1.05),i:[P.roll,P.pitch]};P.giros++;diz((e[1]?(e[1]>0?'MORTAL':'MORTAL ATRÁS'):P.meia?'SACA-ROLHAS':'PARAFUSO')+(P.giros>1?' ×'+P.giros:''),'#8ad8ff');P.pts+=300*P.giros;P.nitro=Math.min(100,P.nitro+14);som('gira')}
      if(P.gir){const g=P.gir;g.t+=dt;const u=cl(g.t/g.T,0,1),e=u*u*(3-2*u)*TAU;P.roll=g.i[0]*(1-u)+g.e[0]*e;P.pitch=g.i[1]*(1-u)+g.e[1]*e;if(u>=1){P.gir=0;P.roll=P.pitch=P.wr=0}}
      else{P.wr*=Math.exp(-1.6*dt);P.roll+=P.wr*dt;P.roll=damp(P.roll,0,resta<.55?8:.6,dt);P.pitch=damp(P.pitch,cl(-P.vy*.02,-.2,.14),3,dt)}
      P.yaw=damp(P.yaw,0,4,dt);
      if(P.y<-7){const q=M.lacunas.find(q=>Math.abs(rel(P.s,q.s))<90);P.s=(q?q.s+q.l+10:P.s);P.d=0;P.y=0;P.ar=0;P.v=42;P.roll=P.pitch=P.wr=0;P.gir=0;P.inv=2.2;fere('F',.6,fuga?18:10);diz('CAÍSTE','#ff6a4a');som('bate',1)}
      else if(P.y<=ch){P.y=ch;P.ar=0;if(!ch)P.sobe=null;st.treme=.6;som('aterra');const m=Math.round(rel(P.s,P.salto));if(P.gir){P.v*=.72;fere('F',.5,fuga?8:4);diz('ATERRAGEM TORTA','#ff8a7a')}else{diz('SALTO '+m+' m','#9df0a8');P.pts+=m*3;P.nitro=Math.min(100,P.nitro+8)}P.gir=0;P.roll=cl(P.roll,-.2,.2);P.pitch=0;fumo(ponto(P,0,.1,-1),6,.8);faisca(ponto(P,0,.1,-1.6),10,6)}
    }tAcr=I.acro;
    const ds=P.v*Math.cos(P.h)*dt;P.s+=ds;P.dist+=ds;P.trava=I.trava||P.dd?1:0;
    if(!P.ar&&P.y<.3&&!st.fim){entraLoop(P,ds);if(!P.loop)guiaLoop(P,dt)}
    if((chuva||gelo)&&P.y<.05){for(const q of st.pocas){const x=rel(P.s,q.s)/q.rs,y=(P.d-q.d)/(q.rd+P.lg*.5);if(x*x+y*y<1){if(!(P.agua>0)){P.des=Math.random()<.5?-1:1;som(gelo?'raspa':'agua');if(P.v>38){diz(gelo?'GELO':'AQUAPLANAGEM','#8ad8ff');st.treme=.3;P.kx+=P.des*cl(P.v*.045,0,4)*(MO?1.2:1)}}P.agua=.42;P.v-=7*dt}}
      const f=cl(P.v/70,0,1);if(chuva&&P.v>14)for(const e of[-LA,LA])if(Math.random()<f*(P.agua>0?1:.55)){const q=ponto(P,e,.1,TR-.2);faz({x:q[0],y:q[1],z:q[2],vx:P.fw[0]*P.v*.45+rnd(2,-2),vy:rnd(3.4,1.2)*(P.agua>0?1.8:1),vz:P.fw[2]*P.v*.45+rnd(2,-2),g:7,T:rnd(.7,.35),r:P.agua>0?.6:.32,cr:2.4,c:[.74,.8,.86],a:P.agua>0?.4:.2,fumo:true})}}
    for(const q of st.tiras)if(P.y<.22&&!q.u&&Math.abs(rel(P.s,q.s))<Math.max(1.6,ds)&&Math.abs(P.d-q.d)<q.l+P.lg*.7&&P.inv<=0){q.u=1;P.furo=7;P.fl=Math.random()<.5?-1:1;if(P.dd)larga(1);P.nit=0;som('furo');diz('PNEU FURADO','#ff6a5a');st.treme=.8;P.kw+=P.fl*2.5;fere('T',.25,4);faisca(ponto(P,0,.1,TR),26,9)}
    P.pc=(P.pc||0)-dt;if(P.y<.4&&P.pc<=0)for(const q of st.placas)if(Math.abs(rel(P.s,q.s))<q.cp+.6&&Math.abs(P.d-q.d)<q.lg+P.lg*.6){P.pc=1;P.turbo=Math.max(P.turbo,1.1);P.v+=9;som('turbo',1);diz('PLACA DE TURBO','#5cc8ff');st.treme=.35}
    for(const q of st.arcos){q.t+=dt;if(q.t>4&&Math.abs(rel(P.s,q.s))<Math.max(1.5,ds)&&Math.abs(P.d-q.d)<2.7&&Math.abs(P.y+.7-q.y)<2.9){q.t=0;P.turbo=Math.max(P.turbo,1.3);P.v+=10;P.pts+=250;P.nitro=Math.min(100,P.nitro+12);som('turbo',2);diz('PELO ARCO','#ffae3a');st.treme=.4}}
  };
  const capota=dt=>{const o=P.voo,s0=P.s;rola(P,o,dt,16);rampa(P,dt);P.dist+=P.s-s0;P.v=o.v;if(o.t>1.7&&!(st.fim&&fuga)){{const q=vazio(P.s);if(q)P.s=q.s+q.l+10}P.voo=null;P.roll=P.pitch=P.yaw=P.h=0;P.y=0;P.w.fill(0);P.v=28;P.inv=2.2;P.ar=0}};

  const outros=dt=>{
    const vivo=st.conta<=0,pg=(P.volta-1)*L+P.s;P.vac=0;
    for(const e of st.carros){if(e.eu||e.off)continue;let g=rel(e.s,P.s);
      if(e.voo){const o=e.voo;rola(e,o,dt,8);rampa(e,dt);e.v=o.v;if(Math.random()<.3)fumo(e.p,1,.8,[.2,.2,.22]);
        if(o.t>2.5){e.voo=null;e.roll=e.pitch=e.y=e.yaw=e.kx=e.ky=e.kw=0;e.piao=null;e.giro=0;e.ar=0;st.golpes.push({id:e.id,limpa:1});if(e.cop||e.bl){e.off=true;e.vis=false;e.esp=3.5-dif*.6}else if(e.riv){e.s-=60;e.v=40;e.d=e.alvo;for(const q of M.lacunas){const g=rel(e.s,q.s);if(g>-100&&g<q.l+4)e.s=q.s+q.l+12}}else{e.s=P.s+L*.5;e.d=e.sent<0?-5.5:2.2;e.v=e.v0||18}}}
      else if(e.bl){e.v=0;if(g<-60){e.off=true;e.vis=false}}
      else if(e.loop)noLoop(e,dt,0);
      else if(!vivo)e.v=e.traf?e.v:0;
      else if(e.riv){const df=e.vr*L+e.s-pg,kv=Math.abs(M.curv(e.s+25)),vm=(e.ritmo+cl(-df*.055,-14+dq*4.2,5+dq*3.4))*(1-kv*9)*(chuva?.975:1)*rit;e.trava=vm<e.v-1.2||kv>1/165?1:0;e.v=damp(e.v,vm,1.3,dt);if(Math.random()<dt*.35)e.alvo=[-2,1,2.5,5,5.5][Math.floor(Math.random()*5)];const a=desvia(e,e.alvo,dt);segue(e,dt);const dd=e.piao?0:cl((cl(a,-6.3,6.3)-e.d)*1.4,-6,6);e.vl=dd;e.d+=dd*dt;e.steer=dd/6;e.h=damp(e.h,dd/Math.max(18,e.v),6,dt);e.yaw=damp(e.yaw,kv>1/200?Math.sign(M.curv(e.s))*.16:0,3,dt);e.s+=e.v*dt;altura(e,dt)}
      else if(e.cop){e.ram-=dt;const q=-g,vm=P.v+cl(q*.55,-16,16+dif*5);e.trava=vm<e.v-3?1:0;e.v=damp(e.v,cl(P.voo&&q<40?Math.min(vm,Math.max(0,q-9)):vm,0,84+dif*7),P.voo?4:1.6,dt);let a=P.d+(q>7?0:e.lado*(P.lg+e.lg+.9));const ram=Math.abs(q)<2.6&&e.ram<0&&P.y<1&&!P.voo&&!P.loop&&!e.piao;if(ram)a=P.d+(P.d-e.d)*.4;if(ram&&Math.abs(e.d-P.d)<P.lg+e.lg+.05){e.ram=Math.max(.9,3.8-dif*1.05);e.lado=Math.sign(e.d-P.d)||1}
        if(!ram)a=desvia(e,cl(a,-6.4,6.4),dt);segue(e,dt);const vl=ram?6.5+dif*1.2:7,dd=e.piao?0:cl((cl(a,-6.6,6.6)-e.d)*(ram?4:2),-vl,vl);e.vl=dd;e.d+=dd*dt;e.steer=dd/7;e.h=damp(e.h,dd/Math.max(18,e.v),6,dt);e.s+=e.v*dt;altura(e,dt);if(-g>230)e.s=P.s-90}
      else{e.v0=e.v0||e.v;e.trava=0;e.v+=cl(e.v0-e.v,-20*dt,6*dt);const a=desvia(e,e.faixa??(e.faixa=e.d),dt);segue(e,dt);const mv=e.rp?1.6:3.5,dd=cl((a-e.d)*1.2,-mv,mv)*Math.min(1,e.v/8)*(e.piao?0:1);e.vl=dd;e.d+=dd*dt;e.steer=dd/5*e.sent;e.s+=e.v*e.sent*dt;e.h=(e.sent<0?Math.PI:0)+dd/22*e.sent;altura(e,dt);if(aBarr&&Math.abs(rel(e.s,aBarr))<45&&Math.abs(g)>180)e.s-=e.sent*150}
      if(e.s>=L){e.s-=L;if(e.riv)e.vr++}else if(e.s<0&&vivo&&!e.riv)e.s+=L;
      e.spin+=e.v/(e.mota?.32:.37)*dt;if(!e.voo&&!e.bl&&!e.loop&&vivo){if(e.sent!==-1)entraLoop(e,e.v*dt);if(!e.loop)guiaLoop(e,dt);if(e.riv&&!e.ar)for(const q of st.placas)if(Math.abs(rel(e.s,q.s))<q.cp&&Math.abs(e.d-q.d)<q.lg+.6)e.v=Math.min(86,e.v+22*dt)}
      if(e.riv&&AB&&e.s>=M.chegada&&!e.fim)e.fim=st.t;if(vivo&&!P.voo&&!e.voo&&!e.loop&&!P.loop){g=rel(e.s,P.s);const ag=Math.abs(g),aw=Math.abs(e.d-P.d),sg=e.sent||1;if(e.traf&&!e.rp&&ag<3&&aw>P.lg+e.lg&&aw<P.lg+e.lg+1.4&&!e.ras&&P.v>40){e.ras=1;P.pts+=100;P.nitro=Math.min(100,P.nitro+9);som('vento');diz(e.sent<0?'RASANTE DE FRENTE':'RASANTE','#8af0c0')}if(ag>30)e.ras=0;if(sg>0&&g>5&&g<27&&aw<1.4&&P.v>45&&!e.cop&&!e.bl)P.vac=1}
      if(chuva&&!e.voo&&!e.loop&&e.v>15&&Math.random()<.3&&perto(e)>.35){const q=ponto(e,rnd(.8,-.8),.15,-e.cp);faz({x:q[0],y:q[1],z:q[2],vx:e.fw[0]*e.v*.45*(e.sent||1>0?1:1),vy:rnd(3,1.2),vz:e.fw[2]*e.v*.45,g:7,T:rnd(.8,.4),r:.5,cr:2.4,c:[.74,.8,.86],a:.22,fumo:true})}
      if(!e.voo)resto(e,dt);    }
    if(vivo){solidos();for(const e of st.carros)if(!e.off&&!e.loop&&(e.sobe||e.rl&&e.rl.size))rampa(e,dt)}
    if(P.vac&&!P.ar){P.cone+=dt;P.nitro=Math.min(100,P.nitro+8*dt);if(P.cone>.6&&!P.cd){P.cd=1;diz('CONE DE AR','#bfe8ff')}}else{P.cone=0;P.cd=0}tRaspa-=dt;
    if(fuga&&vivo&&!st.fim){calor+=dt;const max=st.estrelas=Math.min(4,1+Math.floor(calor/(27-dif*6)));let n=0;for(const e of st.carros)if(e.cop){if(!e.off)n++;else{e.esp-=dt;if(n<max&&e.esp<=0){Object.assign(e,{off:false,vis:true,tp:0,fx:null,s:((P.s-70-n*12)%L+L)%L,d:[-2,2,5,-5][n%4],v:P.v+6,lado:Math.random()<.5?-1:1,ram:2,y:0,ar:0,roll:0,pitch:0,esp:4});n++}}}
      /* barreira: dois carros atravessados e uma faixa livre */
      const B=st.carros.filter(c=>c.bl);tBarr-=dt;if(B.every(b=>b.off))aBarr=false;if((max>=2||barreira)&&tBarr<=0&&(!meta||dif>.9||barreira)&&!aBarr){const s=(P.s+330)%L;if(longe(s,75)&&Math.abs(M.curv(s))<1/260){tBarr=20-dif*3;aBarr=s;const livre=Math.floor(Math.random()*3),F=[-5.1,0,5.1].filter((_,i)=>i!==livre);B.forEach((b,i)=>Object.assign(b,{off:false,vis:true,s:(s+i*1.5)%L,d:F[i],v:0,y:0,roll:0,pitch:0,h:0,yaw:Math.PI/2*(i?1:-1)}));diz('BARREIRA À FRENTE','#7ab8ff');som('alerta')}}
      /* pregos: uma tira tapa metade da estrada; se um polícia lhe passar por cima, é ele que fura */
      st.tiras=st.tiras.filter(q=>rel(q.s,P.s)>-60);tPreg-=dt;const H=st.heli,poeT=(s,d)=>{st.tiras.push({s:((s%L)+L)%L,d,l:3.1,u:0,t:0});som('alerta');diz('PREGOS '+(d>0?'À DIREITA':'À ESQUERDA'),'#ff8a7a')};
      if(pregos&&tPreg<=0&&max>=(meta?1:2)&&st.t>9){const s=P.s+Math.max(150,P.v*2.7);if(longe(s,70)&&!st.tiras.some(q=>Math.abs(rel(q.s,s))<140)&&!(aBarr!==false&&Math.abs(rel(aBarr,s))<120)){tPreg=Math.max(7,17-dif*3.4)*rnd(1.2,.85);if(!H.on)poeT(s,P.d>1?3.7:-3.7);else H.l=1}else tPreg=.4}
      for(const q of st.tiras)for(const e of st.carros)if(e.cop&&!e.off&&!e.voo&&!e.mota&&!q.u&&Math.abs(rel(e.s,q.s))<2&&Math.abs(e.d-q.d)<q.l&&e.y<.3){q.u=1;e.emp=1;piao(e,Math.random()<.5?-1:1);P.pts+=300;diz('CAIU NA PRÓPRIA ARMADILHA','#8af0c0')}
      const qh=heli&&max>=(meta?2:3)&&!M.em(M.tuneis,P.s,70,60)&&!M.cruz.some(q=>Math.abs(rel(P.s,q.b))<110);if(qh&&!H.on){H.on=1;H.t=0;H.g=-90;H.d=0;som('alerta');diz('HELICÓPTERO','#7ab8ff')}
      if(H.on){H.t+=dt;H.g=damp(H.g,!qh?-160:H.l?44:16+Math.sin(H.t*.5)*10,1.1,dt);H.d=damp(H.d,P.d+Math.sin(H.t*.7)*3,1.3,dt);const e=at(P.s+H.g,H.d),v=H.p[0];H.p=[e.x,e.y+(qh?11.5:26)+Math.sin(H.t*1.3)*.5,e.z];H.yaw=Math.PI/2-e.a;H.inc=.2;const c=at(P.s+Math.max(6,P.v*.25),P.d*.8);H.f=[c.x,c.y+.05,c.z];if(!qh&&H.g<-120)H.on=0;if(H.l&&H.g>36){H.l=0;poeT(P.s+Math.max(150,P.v*2.6),P.d>1?3.7:-3.7)}}
      const perto=st.carros.some(e=>e.cop&&!e.off&&!e.voo&&Math.abs(rel(e.s,P.s))<10);st.cap=cl(st.cap+(P.v<14&&perto&&!P.voo?dt/2.8:-dt*.7),0,1);if(st.cap>=1)acaba('Apanhado!',1);P.pts+=dt*P.v*.2}
  };
  /* cones, caixas e barris: saltam para fora do caminho */
  const objetos=dt=>{for(const o of st.obj){if(o.v){const v=o.v;v.t+=dt;v.y-=G*dt;o.p[0]+=v.x*dt;o.p[1]+=v.y*dt;o.p[2]+=v.z*dt;if(o.p[1]<v.c){o.p[1]=v.c;v.y=Math.abs(v.y)>2?-v.y*.4:0;v.x*=.7;v.z*=.7;v.w*=.6}const a=v.w*dt/2,s=Math.sin(a);o.q=qm([v.e[0]*s,v.e[1]*s,v.e[2]*s,Math.cos(a)],o.q);if(v.t>7&&Math.abs(rel(o.s,P.s))>200){o.v=null;o.i=0}continue}
      if(!o.i){const e=at(o.s,o.d);o.p=[e.x,e.y+(o.tipo==='caixa'?.5+o.alt*.98:0),e.z];o.q=[0,Math.sin(-e.a/2),0,Math.cos(-e.a/2)];o.i=1}
      const g=rel(o.s,P.s);if(g>-60&&g<60)for(const c of st.carros){if(c.off||c.loop||c.y>1||c.bl)continue;if(Math.abs(rel(o.s,c.s))<c.cp+.35+(c.v||0)*dt*.6&&Math.abs(o.d-c.d)<c.lg+(o.tipo==='barreira'?1.1:.35)){const f=c.fw,k=(c.v||0)*rnd(1.05,.75);o.v={t:0,x:f[0]*k+rnd(5,-5),y:rnd(8,4),z:f[2]*k+rnd(5,-5),w:rnd(14,6),e:[rnd(1,-1),rnd(.4),rnd(1,-1)],c:o.p[1]-(o.alt?.98:0)+(o.tipo==='caixa'?0:.2)};const n=Math.hypot(...o.v.e)||1;o.v.e=o.v.e.map(v=>v/n);if(c.eu){P.pts+=20;P.nitro=Math.min(100,P.nitro+1.5);P.v*=o.tipo==='cone'?1:.992;som('caixa',o.tipo==='cone'?.4:1);st.treme=Math.max(st.treme,.16)}break}}}};
  /* rochas: descem a encosta, saltam o rail e atravessam a estrada quando o jogador se aproxima */
  const rochas=dt=>{for(const q of st.rochas){const g=rel(q.s,P.s);if(q.t<0){if(g>0&&g<60+P.v*1.75){q.t=0;diz('ROCHAS A CAIR','#ffb35c');som('alerta')}else continue}q.t+=dt;let vivas=0;
      for(const b of q.b){const u=q.t-b.at;if(u<0){vivas=1;continue}b.d=q.l*(30-u*b.v);const a=Math.abs(b.d);if(b.d*q.l<-26){b.y=-9;continue}vivas=1;const w=b.d*q.l,x=w>9?(w-9)/21:w>-9?((w+9)/18*3)%1:(-9-w)/17;b.y=b.r+(w>9?x*7+1.5*Math.abs(Math.sin(x*7)):w>-9?4*x*(1-x)*1.5+(w>7||w<-7?1.1:0):Math.max(-6,1.2-x*8));b.g+=b.v/b.r*dt;const s=q.s+b.ds;b.s=s;
        if(a<HW+1&&st.conta<=0)for(const c of st.carros){if(c.off||c.loop||c.voo||c.traf&&!c.eu&&c.rp)continue;if(Math.abs(rel(s,c.s))<comp(c)+b.r*.7&&Math.abs(b.d-c.d)<larg(c)+b.r*.7&&Math.abs(b.y-c.y-.6)<b.r+.6&&!(c.pedra>st.t)){c.pedra=st.t+1;if(c.eu){if(P.inv<=0){P.v*=.62;P.kx-=q.l*5;fere(q.l*(b.d-P.d)>0?(q.l>0?'D':'E'):'F',.8,fuga?14:8);cacos(P.p,10);faisca(P.p,20,12);som('bate',1);st.treme=1;diz('PEDRADA','#ff8a7a')}}else c.riv||c.cop?piao(c,-q.l):tomba(c,-q.l,.6)}}}
      if(!vivas)q.t=1e9}};
  const passo=(dt,I)=>{
    for(const c of st.carros)if(c.rp){c.rp.s=((c.s-6+(c.voo||st.conta>0?0:c.v*dt))%L+L)%L;c.rp.d=c.d}
    if(P.inv>0)P.inv-=dt;st.treme=Math.max(0,st.treme-dt*2);st.raspa=Math.max(0,(st.raspa||0)-dt);if(st.conta<=0&&!st.fim)st.t+=dt;
    if(P.voo)capota(dt);else if(P.loop){const s0=P.v;noLoop(P,dt,I.dir);P.dist+=s0*dt;P.trava=0;if(P.turbo>0)P.turbo-=dt;tNit=I.nitro;tAcr=I.acro}else conduz(dt,I);objetos(dt);
    const chega=()=>{const p=st.lugar=pos();acaba(p===1?'Vitória!':p+'.º lugar',p>(meta||3))};if(AB&&P.s>=M.chegada&&!st.fim){if(corrida)chega();else if(fuga){if(!meta)acaba('Passaste a fronteira!')}else if(dr)st.tempo=0}
    if(P.s>=L&&!AB){P.s-=L;if(corrida){P.volta++;if(P.volta>voltas&&!st.fim)chega();else if(P.volta===voltas&&voltas>1){diz('ÚLTIMA VOLTA');som('nivel',2)}}}
    if(dr&&st.conta<=0&&!st.fim){st.tempo-=dt;if(st.tempo<=0){st.tempo=0;larga();const m=P.pts>=60000?'Ouro':P.pts>=38000?'Prata':P.pts>=18000?'Bronze':'';if(meta)acaba(P.pts>=meta?'Conseguiste!':'Faltou pouco',P.pts<meta);else acaba(m?'Medalha de '+m:'Tenta outra vez',!m)}}
    /* contra-relógio: cada posto dá mais tempo */
    if(rl&&st.conta<=0&&!st.fim){st.tempo-=dt;const q=st.postos.find(q=>!q.ok);if(q&&(P.s>=q.s||q.s>=L-1&&P.dist>L/2&&P.s<L/3)){q.ok=1;const n=st.postos.filter(q=>!q.ok).length;if(!n)acaba('Chegaste a tempo!');else{st.tempo+=st.passoT;P.nitro=Math.min(100,P.nitro+20);P.pts+=1000;diz('+ '+Math.round(st.passoT)+' SEGUNDOS','#8af0a0');som('nivel',2)}}if(st.tempo<=0&&!st.fim){st.tempo=0;acaba('Acabou o tempo',1)}}
    /* eliminação: de tantos em tantos segundos sai o último */
    if(elim&&st.conta<=0&&!st.fim){st.elT=(st.elT??elim+6)-dt;if(st.elT<=0){st.elT=elim;const V=st.carros.filter(c=>c.riv&&!c.off),pr=c=>c.eu?(P.volta-1)*L+P.s:c.vr*L+c.s;let u=P;for(const c of V)if(pr(c)<pr(u))u=c;if(u===P){st.lugar=V.length+1;acaba('Eliminado',1)}else{fumo(u.p,14,1.6,[.3,.3,.32]);u.off=true;u.vis=false;diz(u.nome.toUpperCase()+' FORA','#ffb35c');som('nivel',1);if(V.length===1){st.lugar=1;acaba('Vitória!')}}}}
    rochas(dt);
    if(fuga&&meta&&!st.fim&&P.dist>=meta*1000)acaba('Escapaste!');
    P.spin+=P.v/(MO?.32:.38)*dt;outros(dt);
    for(const i of st.itens){if(!i.vis){i.esp-=dt;if(i.esp<=0)i.vis=true;continue}if(Math.abs(rel(i.s,P.s))<2.6&&Math.abs(i.d-P.d)<1.9&&P.y<1.8&&!P.voo){i.vis=false;i.esp=14;if(i.tipo==='nitro'){P.nitro=Math.min(100,P.nitro+30);diz('+ NITRO','#ffae3a')}else{P.hp=Math.min(100,P.hp+35);P.zona=P.zona.map(z=>P.hp>95?0:z*.4);if(P.furo>0)P.furo=.01;st.golpes.push({id:P.id,limpa:P.hp>95?1:.55});diz('REPARADO','#8af0a0')}som('item');for(let k=0;k<16;k++)faz({x:i.p[0],y:i.p[1],z:i.p[2],vx:rnd(6,-6)+P.fw[0]*P.v*.7,vy:rnd(5),vz:rnd(6,-6)+P.fw[2]*P.v*.7,T:.5,r:.09,c:i.tipo==='nitro'?[3,1.3,.2]:[.4,3,.8]})}}
  };
  const poe=c=>{at(c.s,c.d,tmp);const f=at(c.s+2,0).y-at(c.s-2,0).y,sl=Math.atan(f/4),yaw=Math.PI/2-(tmp.a+c.h+c.yaw+c.ky+(c.giro||0));if(c.loop){const q=qm(qy(Math.PI/2-tmp.a),qx(-c.loop.f));c.q=q;c.p=[tmp.x,at(c.loop.s,0).y+c.y+.03,tmp.z];c.fw=qr(q,[0,0,1]);return}
    const pv=c.mota&&!c.voo&&!c.ar?0:.55,q=c.sobe&&!c.ar&&!c.voo&&c.sobe.tipo!=='fina'?qm(qy(Math.PI/2-tmp.a),qm(qx(c.pitch-sl),qy(-(c.h+c.yaw+c.ky+(c.giro||0))))):qm(qy(yaw),qm(qx(-sl*Math.cos(c.h+c.yaw)+c.pitch),qz(c.roll+(c.kx||0)*(c.mota?.05:-.014))));const e=qr(q,[0,pv,c.mota&&c.pitch<0&&!c.ar&&!c.voo&&c.y<.02?-.7:0]);c.q=q;c.p=[tmp.x-e[0]-(c.mota&&e[2]?0:0),tmp.y+c.y+pv-e[1],tmp.z-e[2]];if(c.mota&&c.pitch<0&&!c.ar&&!c.voo&&c.y<.02){c.p[0]-=Math.cos(yaw-Math.PI/2)*0;const b=qr(qy(yaw),[0,0,-.7]);c.p[0]+=b[0];c.p[2]+=b[2]}c.fw=qr(q,[0,0,1])};

  const efeitos=dt=>{const F=P.fw,vx=P.v;
    if(P.nit||P.turbo>0){const b=P.nit===2||(!P.nit&&P.turbo>1)?[.8,.25,2]:[1.8,.6,.12];for(const e of MO?[.16]:[-.62,.62])for(let i=0;i<3;i++){const q=ponto(P,e,MO?.5:.24,MO?rnd(-1,-1.4):rnd(-1.95,-2.4));faz({x:q[0],y:q[1],z:q[2],vx:F[0]*vx*.86,vy:F[1]*vx*.8,vz:F[2]*vx*.86,T:rnd(.17,.08),r:rnd(.26,.15),c:b,cr:-1})}}
    if(vx>52&&Math.random()<(vx-46)/34){for(let i=0;i<2;i++){const a=rnd(TAU),r=rnd(10,3.6),q=ponto(P,Math.cos(a)*r,1.5+Math.abs(Math.sin(a))*r*.7,42);faz({x:q[0],y:q[1],z:q[2],T:.5,r:.022,c:[.8,.88,1],a:P.nit?.8:.4,risco:5,vx:-F[0]*8,vz:-F[2]*8})}}
    /* o carro mostra o estado em que está */
    tFumo-=dt;if(P.hp<62&&tFumo<=0&&!P.voo){tFumo=P.hp<30?.022:.05;const q=MO?ponto(P,0,.6,.2):ponto(P,rnd(.35,-.35),.86,1.45),n=P.hp<30?.012:P.hp<45?.06:.7;faz({x:q[0],y:q[1],z:q[2],vx:F[0]*vx*.9,vy:rnd(4,2.2),vz:F[2]*vx*.9,T:rnd(1.3,.8),r:.36,cr:2.6,c:[n,n,n*1.03],a:P.hp<30?.5:.36,fumo:true});if(P.hp<28)for(let i=0;i<2;i++){const u=MO?ponto(P,rnd(.15,-.15),.5,rnd(.4)):ponto(P,rnd(.45,-.45),.8,rnd(1.8,1.2));faz({x:u[0],y:u[1],z:u[2],vx:F[0]*vx*.9,vy:rnd(3,1),vz:F[2]*vx*.9,T:rnd(.3,.12),r:rnd(.26,.14),cr:-.6,c:[2.6,.8,.1]})}}
    if(P.hp<45&&P.v>15&&!P.ar&&Math.random()<.5)faisca(ponto(P,.5,.1,-1.85),1,3)};

  /* quadrado entre dois pontos, sempre virado para a câmara */
  const tira=(B,a,b,w,c,al)=>{const C=st.cam.p,max=B.pos.length/12;if(B.n>=max)return;const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],ex=C[0]-a[0],ey=C[1]-a[1],ez=C[2]-a[2];let sx=dy*ez-dz*ey,sy=dz*ex-dx*ez,sz=dx*ey-dy*ex;const l=Math.hypot(sx,sy,sz)||1;sx*=w/l;sy*=w/l;sz*=w/l;B.pos.set([a[0]-sx,a[1]-sy,a[2]-sz,a[0]+sx,a[1]+sy,a[2]+sz,b[0]+sx,b[1]+sy,b[2]+sz,b[0]-sx,b[1]-sy,b[2]-sz],B.n*12);for(let i=0;i<4;i++)B.cor.set([c[0],c[1],c[2],al],B.n*16+i*4);B.n++};
  /* quadrado virado de frente para a câmara (fumo, halos) e mancha de luz deitada no chão */
  let X=[1,0,0],Y=[0,1,0];const eixos=()=>{const p=st.cam.p,l=st.cam.l,f=[l[0]-p[0],l[1]-p[1],l[2]-p[2]],n=Math.hypot(...f)||1,U=st.cam.u,x=[f[1]*U[2]-f[2]*U[1],f[2]*U[0]-f[0]*U[2],f[0]*U[1]-f[1]*U[0]],h=Math.hypot(...x)||1;X=x.map(v=>v/h);const u=[f[0]/n,f[1]/n,f[2]/n];Y=[X[1]*u[2]-X[2]*u[1],X[2]*u[0]-X[0]*u[2],X[0]*u[1]-X[1]*u[0]]};
  const quatro=(B,q,a,b,c,al)=>{if(B.n>=B.pos.length/12)return;let k=B.n*12;for(const[i,j]of[[-1,-1],[1,-1],[1,1],[-1,1]])for(let e=0;e<3;e++)B.pos[k++]=q[e]+a[e]*i+b[e]*j;for(let i=0;i<4;i++)B.cor.set([c[0],c[1],c[2],al],B.n*16+i*4);B.n++},disco=(B,q,r,c,al)=>quatro(B,q,X.map(v=>v*r),Y.map(v=>v*r),c,al);
  const luzes=()=>{const C=st.cam.p,bola=(q,r,c,a)=>disco(st.add,q,r,c,a);
    for(const e of st.carros){if(e.off||!e.vis||e.loop&&!e.eu)continue;const d2=(e.p[0]-C[0])**2+(e.p[2]-C[2])**2;if(d2>40000)continue;const tras=(C[0]-e.p[0])*e.fw[0]+(C[2]-e.p[2])*e.fw[2]<0,za=e.eu&&P.zona[1]>.85;
      if(e.traf){if(tras)for(const x of[-.72,.72]){const q=ponto(e,x,.8,-2.36);bola(q,.2,[1.6,.05,.03],.35)}else for(const x of[-.66,.66])bola(ponto(e,x,.72,2.4),.42,[1.5,1.4,1.15],.5);continue}
      if(e.mota){const b=e.trava;if(tras){const q=ponto(e,0,.86,-1.02);bola(q,b?.42:.17,[2.6,.07,.04],b?.9:.5);if(b)tira(st.add,ponto(e,-.7,.86,-1.03),ponto(e,.7,.86,-1.03),.035,[3,.25,.15],.8)}else bola(ponto(e,0,.92,.95),.4,[1.6,1.6,1.6],.6);if(e.cop&&!e.voo){const v=Math.floor(st.t*7+e.id)%2,q=ponto(e,v?-.2:.2,1.12,-.95);bola(q,.5,v?[4,.2,.3]:[.3,.7,5],.8)}continue}
      if(tras&&!za){const b=e.trava;for(const x of[-.77,.77]){const q=ponto(e,x,.65,-2.02);bola(q,b?.62:.24,[2.6,.07,.04],b?.85:.35);if(b){tira(st.add,ponto(e,x-1.1,.63,-2.05),ponto(e,x+1.1,.63,-2.05),.05,[3,.25,.15],.8);}}if(b&&e.y<.1)quatro(st.add,ponto(e,0,.05,-3.7),[e.fw[2]*1.7,0,-e.fw[0]*1.7],[e.fw[0]*2.1,0,e.fw[2]*2.1],[1.5,.03,.02],.42);if(b)tira(st.add,ponto(e,-.6,.97,-1.7),ponto(e,.6,.97,-1.7),.09,[3,.12,.08],.9)}
      else if(!tras)for(const x of[-.72,.72])bola(ponto(e,x,.66,2.3),.5,[1.5,1.6,1.8],.6);
      if((e.cop||e.bl)&&!e.voo){const v=Math.floor(st.t*7+e.id)%2,q=ponto(e,v?-.34:.34,1.26,-.2);bola(q,.75,v?[4,.2,.3]:[.3,.7,5],.75);tira(st.add,ponto(e,(v?-.34:.34)-1.8,1.26,-.2),ponto(e,(v?-.34:.34)+1.8,1.26,-.2),.06,v?[4,.4,.4]:[.5,.9,5],.6)}}
    if(P.nit||P.turbo>0){const az=P.nit===2||(!P.nit&&P.turbo>1),c=az?[.55,.2,1.5]:[1.3,.42,.08];const yf=MO?.5:.24,zf=MO?1:0;for(const e of MO?[.16]:[-.62,.62]){tira(st.add,ponto(P,e,yf,-1.85+zf),ponto(P,e,yf+.02,-2.5+zf-(az?2.4:1.5)-rnd(.6)),MO?.17:.27,c,.9);tira(st.add,ponto(P,e,yf,-1.9+zf),ponto(P,e,yf,-2.9+zf-rnd(.4)),.11,[1.5,1.5,1.9],.95)}tira(st.add,ponto(P,0,.3,-2.1),ponto(P,0,.3,-5),1.1,c,.2)}
    /* tochas nas pontas dos pregos: avisam de longe */
    for(const q of st.tiras){const p=.7+Math.sin(st.t*22)*.3;for(let k=-1;k<=1;k++){const e=at(q.s,q.d+k*(q.l-.1));bola([e.x,e.y+.3,e.z],.85+p*.6,[5,.4,.12],1);tira(st.add,[e.x,e.y,e.z],[e.x,e.y+5,e.z],.3,[3.4,.3,.1],.6*p)}const a=at(q.s,q.d-q.l),A=[a.x,a.y+.18,a.z],b=at(q.s,q.d+q.l);tira(st.add,A,[b.x,b.y+.18,b.z],.2,[4,.4,.12],.85)}
    for(const i of st.itens)if(i.vis&&(i.p[0]-C[0])**2+(i.p[2]-C[2])**2<30000){const c=i.tipo==='nitro'?[1.6,.6,.08]:[.15,1.5,.45];bola(i.p,1.15,c,.35);tira(st.add,[i.p[0],i.p[1]-1,i.p[2]],[i.p[0],i.p[1]+4.5,i.p[2]],.22,c,.3)}};

  let cy=null,cd=6.4,ch=0;
  const olha=dt=>{const dtR0=dt;const p=at(P.s,P.d),f=cl(P.v/100,0,1),yaw=p.a+P.h*.45+P.yaw*.3;cy=cy==null?yaw:cy+Math.atan2(Math.sin(yaw-cy),Math.cos(yaw-cy))*(1-Math.exp(-6*dt));cd=damp(cd,(MO?4.5:5.7)+f*.7+(P.nit||P.turbo>0?1.2:0)+(P.voo?3:0)+(P.ar?1.5:0),4,dt);
    const k=st.conta>.9?cl((st.conta-.9)/2.4,0,1):0,e=k*k*(3-2*k),gira=e*2.6+(st.fim?Math.min(1,st.fim.a*.35)*2.4:0),a=cy+gira,t=st.treme*.09+(P.nit?.025:0),r=()=>rnd(t,-t)*.5,c=Math.cos(a),s=Math.sin(a),D=cd-e*.9,h=(MO?1.8:1.95)-f*.35+P.y*.42+(P.voo?1.6:0)-e*.95;ch=damp(ch,h,12,dt);
    const yb=at(P.s-D*Math.cos(gira)).y;st.cam.p=[p.x-c*D+r(),Math.max(yb+.8,p.y)+ch+r(),p.z-s*D+r()];const av=7*(1-e)*(st.fim?Math.max(0,1-st.fim.a):1),c0=Math.cos(cy),s0=Math.sin(cy);st.cam.l=[p.x+c0*av,p.y+1.0-e*.4+P.y*.62+(at(P.s+9).y-p.y)*.6*(1-e),p.z+s0*av];/* no looping a câmara vai atrás do carro pela pista e vira-se com ele */
    const Q=P.loop,al=Q?1:0;st.cl=al?Math.min(1,(st.cl||0)+dtR0*5):Math.max(0,(st.cl||0)-dtR0*2.6);st.cam.u=[0,1,0];if(st.cl>0){if(Q)st.ql={s:Q.s,f:Q.f,o:Q.o};const o=st.ql,pt=(F,h)=>{const e=at(o.s+(F<0?F*RL:F>TAU?(F-TAU)*RL:RL*Math.sin(F)),LE+LD6*cl(F,0,TAU)/TAU+o.o),b=at(o.s,0).y,k=F<0||F>TAU?0:F,sn=Math.sin(k),cs=Math.cos(k);return[[e.x-e.c*sn*h,b+(F<0||F>TAU?0:RL*(1-cs))+cs*h,e.z-e.s*sn*h],[-e.c*sn,cs,-e.s*sn]]};if(Q){const A=pt(Q.f-.5,2.5),B=pt(Q.f+.35,1.1);st.cq=[A[0],B[0],A[1]]}else if(st.cq){const m=P.v*dtR0;for(const v of[st.cq[0],st.cq[1]]){v[0]+=P.fw[0]*m;v[1]+=P.fw[1]*m;v[2]+=P.fw[2]*m}}const k=st.cl*st.cl*(3-2*st.cl);for(const[n,i]of[['p',0],['l',1],['u',2]])st.cam[n]=st.cam[n].map((v,j)=>lerp(v,st.cq[i][j],k))}
    st.cam.fov=damp(st.cam.fov,58+f*20+(P.nit?10:0)+(P.turbo>0?6:0),4,dt);st.cam.roll=damp(st.cam.roll,P.steer*.05*f+P.dd*.035,5,dt)};
  st.carros.forEach(poe);
  st.passo=(dtR,I)=>{if(st.lento>0)st.lento-=dtR;const dt=Math.min(.05,dtR)*(st.lento>0?.38:1);
    if(st.conta>0){const a=Math.ceil(st.conta);st.conta-=Math.min(dtR,.3);if(st.conta<=0){diz(fuga?'FOGE!':dr?'DERRAPA!':'PREGO A FUNDO!');som('parte')}else if(Math.ceil(st.conta)!==a&&Math.ceil(st.conta)<=3)som('bip')}
    const n=Math.max(1,Math.ceil(dt/.0168));for(let i=0;i<n;i++){passo(dt/n,I);for(const c of st.carros)if(!c.off)poe(c)}efeitos(dt);olha(dt);st.pos=pos();if(st.fim)st.fim.a+=dtR;
    st.add.n=st.fumo.n=0;eixos();for(let i=parts.length-1;i>=0;i--){const q=parts[i];q.t+=dt;if(q.t>q.T){parts[i]=parts.at(-1);parts.pop();continue}q.vy-=q.g*dt;q.x+=q.vx*dt;q.y+=q.vy*dt;q.z+=q.vz*dt;if(q.fumo&&q.cr){const k=Math.exp(-1.6*dt);q.vx*=k;q.vz*=k}const u=q.t/q.T,r=q.r*(1+q.cr*u),al=q.a*(1-u);if(q.risco){const k=q.risco>1?.09:.03,vx=q.risco>1?P.fw[0]*P.v:q.vx,vy=q.risco>1?0:q.vy,vz=q.risco>1?P.fw[2]*P.v:q.vz;tira(st.add,[q.x,q.y,q.z],[q.x+vx*k,q.y+vy*k,q.z+vz*k],r,q.c,al)}else disco(q.fumo?st.fumo:st.add,[q.x,q.fumo&&q.cr?q.y+r*.85:q.y,q.z],r,q.c,al)}
    luzes();st.msg.forEach(m=>m.a+=dtR)};
  st._t={rampa,ponto,fere,despiste,derruba,poe};return st}
