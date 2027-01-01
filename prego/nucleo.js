/* Prego a Fundo — regras e física, sem gráficos. O motor recebe `st`:
   câmara, carros (posição + rotação), partículas, marcas de pneu, amolgadelas e sons. */
const TAU=Math.PI*2,cl=(x,a,b)=>x<a?a:x>b?b:x,lerp=(a,b,t)=>a+(b-a)*t,damp=(a,b,k,dt)=>lerp(a,b,1-Math.exp(-k*dt)),rnd=(a=1,b=0)=>b+Math.random()*(a-b),HW=8,G=17,GS=16;
const qm=(a,b)=>[a[3]*b[0]+a[0]*b[3]+a[1]*b[2]-a[2]*b[1],a[3]*b[1]-a[0]*b[2]+a[1]*b[3]+a[2]*b[0],a[3]*b[2]+a[0]*b[1]-a[1]*b[0]+a[2]*b[3],a[3]*b[3]-a[0]*b[0]-a[1]*b[1]-a[2]*b[2]],qx=a=>[Math.sin(a/2),0,0,Math.cos(a/2)],qy=a=>[0,Math.sin(a/2),0,Math.cos(a/2)],qz=a=>[0,0,Math.sin(a/2),Math.cos(a/2)];
const qr=(q,v)=>{const[x,y,z,w]=q,[a,b,c]=v,tx=2*(y*c-z*b),ty=2*(z*a-x*c),tz=2*(x*b-y*a);return[a+w*tx+y*tz-z*ty,b+w*ty+z*tx-x*tz,c+w*tz+x*ty-y*tx]};
import{semente}from'./tracos.js';import{carro,mota,rail,vCurva}from'./conducao.js';import{LOOP}from'./loop.js';import{policia,clarao}from'./policia.js';import{novaCaixa,caixa}from'./cambio.js';import{embalo,CARROS}from'./embalo.js';export{pista,PISTAS}from'./tracos.js';

/* corpo de cada veículo: meia largura, meio comprimento, massa e o que muda na condução */
const VEI={carro:{lg:1.1,cp:2.15,m:1},rival:{lg:1.1,cp:2.15,m:1},policia:{lg:1.1,cp:2.15,m:1.15},sedan:{lg:.98,cp:2.3,m:.95},suv:{lg:1.02,cp:2.3,m:1.3},van:{lg:1.05,cp:2.5,m:1.6},camiao:{lg:1.35,cp:6.2,m:6},pesado:{lg:1.2,cp:3.45,m:3},mota:{lg:.42,cp:1.05,m:.38,mota:1},motarival:{lg:.42,cp:1.05,m:.38,mota:1},motapol:{lg:.45,cp:1.1,m:.42,mota:1}};
const LE=LOOP.LE,LP={};
export function jogo(M,{modo='corrida',dif=1,vei='carro',voltas=2,meta=0,e:EL={r:4,f:2,l:2,a:3,c:2,p:4,o:4,k:0,m:1},transito=14,barreira=0,tempo=100,chuva=0,gelo=0,pregos=0,heli=0,elim=0,rit=1,sem=1,medal=[8000,16000,28000],mod='prego',duelo='',estilo='mista'}={},usa=null){
  const{L,at}=M,fuga=modo==='fuga',dr=modo==='drift',rl=modo==='relogio',corrida=!fuga&&!dr&&!rl,AB=!M.fechada,rel=(a,b)=>((a-b+L*1.5)%L)-L/2;
  const MO=vei==='mota',fc=CARROS[!MO&&CARROS[mod]?mod:'prego'],buf=n=>({n:0,pos:new Float32Array(n*12),cor:new Float32Array(n*16)});
  const dq=dif<.6?dif:.6+(dif-.6)*.3;if(AB)voltas=1;if(elim)voltas=99;const st={M,modo,vei,voltas,meta,elim,t:0,conta:3.6,fim:null,carros:[],itens:[],golpes:[],sons:[],msg:[],treme:0,lento:0,medal,tempo:dr||rl?tempo:0,estrelas:0,cap:0,
    cam:{p:[0,5,0],l:[0,0,0],u:[0,1,0],roll:0,fov:62},...(usa?{add:usa.add,fumo:usa.fumo,marcas:Object.assign(usa.marcas,{n:0,i:0,v:usa.marcas.v+1})}:{add:buf(700),fumo:buf(520),marcas:Object.assign(buf(1400),{v:0,i:0})}),drift:{on:false,m:0,tier:0,pts:0}};
  const novo=(kind,cor,s,d,o)=>{const c=Object.assign({id:st.carros.length,kind,cor,s,d,h:0,v:0,y:0,vy:0,roll:0,pitch:0,yaw:0,spin:0,steer:0,vis:true,trava:0,p:[0,0,0],q:[0,0,0,1],fw:[0,0,1],voo:null,ar:0,kx:0,ky:0,kw:0,vl:0,emp:0},VEI[kind],o);st.carros.push(c);return c};
  const P=st.P=novo(vei,null,M.partida+(fuga?AB?130:40:dr||rl?20:-14),2,{eu:1,nitro:dr?0:30,nit:0,m:fc.m*(VEI[vei].m),mod:MO?'':mod,cm:0,hp:100,zona:[0,0,0,0],inv:0,furo:0,fl:1,agua:0,des:1,dist:0,volta:1,pts:0,bat:0,fora:0,w:[0,0,0,0],wl:[0,0,0,0],dd:0,dc:0,dt:0,turbo:0,cone:0,rs:[null,null],r:0,ax:0,ay:0,rv:0,pv:0,angD:0,lean:0,lv:0,cav:0,wob:0,wt:0,cx:novaCaixa(vei==='mota'?'mota':'carro')});
  const RC=[[.01,.12,.62],[.95,.42,.01],[.01,.42,.16],[.8,.8,.84],[.36,.03,.6]];
  const QR=['lince','touro','vibora','cometa','relampago'];if(corrida)RC.forEach((c,i)=>{if(duelo&&QR[i]!==duelo)return;const t=QR[i];novo(vei==='mota'||(EL.m&&i%2)?'motarival':'rival',c,M.partida-3+(duelo?0:i*9-(i>3?40:0)),i%2?-2:5,{riv:1,quem:t,ritmo:70+10*Math.pow(dq,.75)+(duelo?4:i*1.5)+(t==='cometa'?2:t==='lince'?-1:0),alvo:2,passo:(duelo?.99:.925+i*.03)+(t==='lince'?.025:t==='cometa'?-.02:0),m:t==='touro'?1.7:t==='lince'?.8:1,nome:['Lince','Touro','Víbora','Cometa','Relâmpago'][i],vr:0})});st.duelo=duelo;st.estilo=estilo;
  for(let i=0,n=M.lacunas.length?0:Math.round((dr?5:transito)*L/4200);i<n;i++)novo(['sedan','suv','van','sedan','pesado','suv','sedan','van'][i%8],null,M.partida+(i%2?330:210)+i*(L-460)/n,i%2?-5.5:i%4?2.2:6,{traf:1,sent:i%2?-1:1,v:i%2?17:20});
  if(fuga){for(let i=0;i<5;i++)novo(i<4&&(estilo==='motas'||estilo==='mista'&&(EL.m||!meta)&&i%2)?'motapol':'policia',[.86,.88,.92],-40-i*30,0,{cop:1,tec:i===4?1:0,pat:i===0||i===4?1:0,off:true,vis:false,ram:0,esp:i===4?9:i*2,est:'posto',lado:1});for(let i=0;i<2;i++)novo('policia',[.86,.88,.92],0,0,{bl:1,pat:1,sir:1,off:true,vis:false})}
  /* ─ planeador: cada elemento reserva um troço [s-a, s+b]; nada nasce em cima de outra coisa, nem num túnel, ponte ou curva que não sirva ─ */
  const sr=semente(sem*31+M.id.length*7+M.id.charCodeAt(0)),OC=[],ocupa=(s,a,b,n)=>OC.push({s:((s%L)+L)%L,a,b,n}),cabe=(s,a,b,fo=10)=>{if(AB&&(s-a<M.partida+70||s+b>M.chegada-30))return false;return!OC.some(q=>{const g=rel(s,q.s);return g-a<q.b+fo&&g+b>-q.a-fo})};
  ocupa(M.partida,50,AB?60:150,'partida');if(AB)ocupa(M.chegada,40,190,'chegada');for(const q of M.tuneis)ocupa(q.s,12,q.l+12,'tunel');for(const q of M.cruz){ocupa(q.b,110,40,'por baixo');ocupa(q.s,50,50,'por cima')}
  st.rampas=[];st.loops=[];st.bifs=M.bifs=[];M.reponha();const esc=s=>M.hw(s)/8,sob=s=>M.hw(s)-8;st.placas=[];st.arcos=[];st.obj=[];st.rochas=[];st.pilhas=[];st.saida=null;const RP=st.rampas;
  for(const q of M.lacunas){ocupa(q.s,150,q.l+130,'salto');RP.push({s:q.s-18,d:0,w:2*M.hw(q.s-9)-.3,h:2.7,l:18,tipo:'salto'});for(const d of[-3.6,3.6])st.placas.push({s:q.s-62,d,lg:1.7,cp:4})}
  const poeObj=(tipo,s,d,alt=0)=>st.obj.push({tipo,s:((s%L)+L)%L,d,alt,v:null,esp:0,p:[0,0,0],q:[0,0,0,1]});
  /* a = espaço antes, b = espaço depois, k = curvatura máxima aceite nesse troço */
  let nr=0,no=0;const TP={
    rampa:{a:46,b:112,k:1/420,f:s=>{const t=nr++%3,b=sob(s),q=[{d:5+b,w:5.4,h:2.1},{d:0,w:6.4,h:2.3},{d:-5-b,w:5.4,h:2.1}][t];RP.push({s,l:14,tipo:'larga',...q});if(st.arcos.length<(EL.a||0)*L/5000)st.arcos.push({s:s+41,d:q.d*.92,y:4,t:9})}},
    fina:{a:36,b:70,k:1/420,f:s=>{const d=(nr++%2?3.4:-3.4)*esc(s);RP.push({s,d,w:1,h:.75,l:10,tipo:'fina'});if(MO)st.placas.push({s:s+46,d,lg:1.5,cp:4})}},
    placas:{a:8,b:76,k:1/150,f:s=>{const q=sr()<.5?1:-1;for(let i=0;i<3;i++)st.placas.push({s:s+i*34,d:q*[4.4,-4.4,4.4][i]*esc(s+i*34),lg:1.5,cp:4})}},
    obras:{a:44,b:62,k:1/260,f:s=>{const q=no++%2?1:-1;for(let i=0;i<7;i++){const b=sob(s);poeObj('cone',s-36+i*6,q*(6.9+b-i*(.62+b*.08)))}for(let i=0;i<4;i++)poeObj('barreira',s+8+i*12,q*(4.9+sob(s)*.6));for(let i=0;i<3;i++)poeObj('barril',s+14+i*12,q*(6.4+sob(s)))}},
    caixas:{a:6,b:26,k:1/120,f:s=>{const q=no++%2?1:-1;for(const[x,y,z]of[[0,-1,0],[0,0,0],[0,1,0],[0,-.5,1],[0,.5,1]])poeObj('caixa',s+x,q*5.2*esc(s)+y,z);for(let k=0;k<3;k++)poeObj('barril',s+16+k*1.7,-q*(5.6+(k%2)*.8)*esc(s))}},
    /* pilha de toros ou tubos presa por uma estaca: quem lhe toca de raspão larga-a em cima de quem vem atrás */
    pilha:{a:16,b:44,k:1/170,f:s=>{const l=sr()<.5?1:-1;st.pilhas.push({s:((s%L)+L)%L,l,d:l*(M.hw(s)-1.15),t:-1})}},
    rochas:{a:10,b:40,k:1/90,f:s=>st.rochas.push({s,t:-1,l:sr()<.5?1:-1,b:Array.from({length:4},(_,i)=>({ds:i*9-8+sr()*5,at:i*.36+sr()*.3,r:.75+sr()*.5,v:14+sr()*4,d:99,y:-9,g:0}))})}};
  /* ─ peças da pista: ilhas e loopings ficam sempre nos sítios escolhidos para cada traçado (tracos.js) ─ */
  const poeBif=(s,l,tipo,o)=>{const q={s:((s%L)+L)%L,l,tipo,...o};M.alarga(q.s,l,q.hw);st.bifs.push(q);return q};
  /* o ponto válido mais perto do sítio escolhido */
  const acha=(f,ok)=>{for(let o=0;o<L*.1;o+=6)for(const g of[1,-1]){const s=((f*L+g*o)%L+L)%L;if(ok(s))return s}return null};
  for(const q of M.lombas)ocupa(q.s,q.l+10,q.l+70,'lomba');
  if(!dr){const nl=Math.min(M.T.loop.length,Math.round((EL.l||0)*L/5000));
    for(const f of M.T.loop){if(st.loops.length>=nl)break;const s=acha(f,s=>M.curvaMax(s,62,58)<1/420&&cabe(s,105,120)&&!M.em(M.pontes,s,90)&&!M.em(M.tuneis,s,130));if(s===null)continue;
      ocupa(s,105,120,'loop');st.loops.push(s);poeBif(s-74,74+LOOP.saida+36,'loop',{dc:1.2,w:.8,gl:74,hw:14});st.placas.push({s:s-46,d:LE-1,lg:1.6,cp:4})}
    for(const[f,l,tipo]of M.T.bif||[]){const s=acha(f,s=>M.curvaMax(s,20,l+20)<(tipo==='salto'?1/300:1/150)&&cabe(s,60,l+50)&&!M.em(M.tuneis,s,l+60,70)&&!M.lacunas.some(q=>Math.abs(rel(q.s,s))<l+120));if(s===null)continue;ocupa(s,60,l+50,'ilha');const h=Math.max(12,M.hw(s+l/2)+1.5),m=(3+h)/2;poeBif(s,l,tipo,{dc:2.2,w:.8,hw:h});
      if(tipo==='turbo')for(let i=0;i*55+30<l-20;i++){const k=i%2?1:-1;st.placas.push({s:s+30+i*55,d:m+k*2.3,lg:1.5,cp:4});poeObj('barreira',s+34+i*55,m-k*2.4);poeObj('cone',s+22+i*55,m-k*2.1);if(i*55+58<l-25)poeObj('barril',s+58+i*55,m+k*2.6)}
      else{RP.push({s:s+44,l:15,tipo:'larga',d:m,w:h-3.5,h:2.4,ilha:2.2});st.arcos.push({s:s+88,d:m,y:4.2,t:9});st.placas.push({s:s+18,d:m,lg:1.6,cp:4})}}}
  {const cada=(n,q)=>Array(Math.round((q||0)*L/5000)).fill(n),B={rampa:cada('rampa',EL.r),fina:cada('fina',EL.f),placas:cada('placas',EL.p),obras:cada('obras',(EL.o||0)/2),caixas:cada('caixas',(EL.o||0)/2),rochas:cada('rochas',EL.k),...(fuga?{pilha:cada('pilha',3.4)}:{})};
    /* baralha sem repetir o mesmo tipo duas vezes seguidas; os que pedem mais reta escolhem primeiro o lugar */
    const seq=[];let ant='';for(;;){const v=Object.keys(B).filter(k=>B[k].length);if(!v.length)break;const w=v.filter(k=>k!==ant),l=w.length?w:v;let t=0;for(const k of l)t+=B[k].length;let x=sr()*t,k=l[0];for(const q of l){x-=B[q].length;if(x<=0){k=q;break}}B[k].pop();seq.push(k);ant=k}
    const n=seq.length,u0=M.partida+190,u1=M.chegada-70,ps=seq.map((k,i)=>({k,s:u0+(i+.5)/n*(u1-u0)})).sort((a,b)=>TP[a.k].k-TP[b.k].k);
    for(const q of ps){const T=TP[q.k];let m=9,r=null;const vao=T.k<1/500?L:Math.max(260,(u1-u0)/n*1.6);for(let o=0;o<vao/2;o+=6)for(const g of[1,-1]){const s=q.s+g*o;if(s<u0||s>u1)continue;if(o/vao>m)continue;if(!cabe(s,T.a,T.b))continue;const k=M.curvaMax(s,T.a*.8,T.b);if(k>T.k)continue;if(q.k==='rochas'&&(M.em(M.pontes,s,40)||M.em(M.tuneis,s,60)))continue;if(q.k==='rampa'&&M.em(M.pontes,s,10,20))continue;const c=o/vao+k*2;if(c<m){m=c;r=s}}if(r!==null){r=((r%L)+L)%L;ocupa(r,T.a,T.b,q.k);T.f(r)}}}
  const longe=(s,k)=>!OC.some(q=>{const g=rel(s,q.s);return g>-q.a-k*.3&&g<q.b+k*.3})&&!(AB&&s>M.chegada-60);
  /* camiões-rampa: a rampa anda com eles */
  if(!M.lacunas.length)for(let i=0,n=Math.round((EL.c||0)*L/5000);i<n;i++){const c=novo('camiao',null,(M.partida+380+i*L/n)%L,2.2,{traf:1,sent:1,v:19,faixa:2.2});c.rp={s:c.s-6,d:2.2,w:2.7,h:2.5,l:9,dono:c,tipo:'camiao'};RP.push(c.rp)}
  const tmp={},subida=(r,e)=>e>=0&&e<=r.l?r.h*Math.pow(e/r.l,1.35):0,vazio=s=>M.lacunas.find(q=>{const g=rel(s,q.s);return g>0&&g<q.l});
  /* chão por baixo de um veículo: só conta a rampa em que ele entrou; no vazio não há chão */
  /* ─ limites da estrada: a berma ou, onde há ilha, o lado em que se está ─ */
  const FX={a:0,b:0,q:null};
  st.bordas=(q,g)=>{const k=Math.min(1,.4+g/16),a=q.dc-q.w*k;if(q.tipo!=='loop')return[a,q.dc+q.w*k,99];const u=cl((g-14)/(q.gl-26),0,1),d=g>q.gl+4?0:u*u*(3-2*u);return[a,lerp(q.dc+q.w*k,LE-2.5,d),lerp(q.hw,LE+2.5,g>q.gl+4?0:cl((g-34)/(q.gl-46),0,1))]};
  const faixa=(s,d)=>{const h=M.hw(s);FX.a=-h;FX.b=h;FX.q=null;for(const q of st.bifs){const g=rel(s,q.s);if(g<0||g>q.l)continue;const b=st.bordas(q,g);FX.q=q;if(d>=q.dc){FX.a=b[1];FX.b=Math.min(h,b[2])}else FX.b=b[0]}return FX};
  /* fim da rampa a passo lento: a barriga assenta na aresta e o nariz desce até ao chão; devolve a altura e a inclinação que a chapa impõe.
     As rampas de camião e os saltos sobre o vazio lançam sempre com força e não precisam disto */
  const apoio=(e,r)=>{if(!r||r.dono||r.tipo==='salto')return null;const g=rel(e.s,r.s),x=g-r.l;if(g<0||x>e.cp+.1)return null;const k=r.tipo==='fina'&&!e.mota?.705:1;
    if(x<=0)return{y:subida(r,g)*k,a:-Math.atan((subida(r,g)-subida(r,g-1))*k),x};return{y:r.h*k-x*Math.tan(cl(e.pitch,-.6,.6)),a:Math.atan(r.h*k/(e.cp+x)),x}};
  /* roda à volta da aresta e escorrega com o peso */
  const assenta=(e,ap,dt)=>{e.pitch=damp(e.pitch,ap.a,ap.x>0?9:20,dt);e.y=apoio(e,e.sobe).y;e.vy=Math.min(0,-e.v*Math.tan(e.pitch))};
  /* chão de quem se levanta depois de capotar: pode ter parado em cima de uma rampa */
  const depe=e=>{const a=e.sobe&&(apoio(e,e.sobe)||{y:chao(e,e.s)});return a?Math.max(0,a.y):0};
  /* há um muro de ilha entre os dois? */
  const separa=(s,a,b)=>{for(const q of st.bifs){const g=rel(s,q.s);if(g>-2&&g<q.l+2&&(a>=q.dc)!==(b>=q.dc))return true}return false};
  const dentro=(e,x,m=1.1)=>{faixa(e.s,e.d);return cl(x,FX.a+m,FX.b-m)};
  const chao=(e,s)=>{const r=e.sobe,g=r?rel(s,r.s):-1;if(r&&r.tipo!=='fina'&&g>=0&&g<=r.l)return subida(r,g);return M.lacunas.length&&vazio(s)?-60:0};
  /* prémios, poças e gelo: só onde a estrada está livre */
  {const n=dr?0:Math.round(L/(fuga?300:360)),T=[-1,4.5,1.5,6];for(let i=0;i<n;i++){let s=M.partida+150+(i+.5)/n*(M.chegada-M.partida-200);for(let k=0;k<40&&!cabe(s,2,2,4);k++)s+=k%2?-9*k:9*k;if(!cabe(s,2,2,4))continue;ocupa(s,2,2,'premio');st.itens.push({s:((s%L)+L)%L,d:T[i%4]*esc(s),tipo:fuga?(i%2?'nitro':'reparo'):i%4===3?'reparo':'nitro',vis:true,esp:0})}}
  st.chuva=chuva;st.gelo=gelo;st.pocas=[];if(chuva||gelo)for(let i=0,n=Math.round(L/(gelo?210:125));i<n;i++){const s=(i+.6)/n*L;if(!cabe(s,6,6,3))continue;st.pocas.push({s,d:[4.6,-1.2,1.8,-5,5.6,.2][i%6]*esc(s),rs:4.5+(i*7%5)*.8,rd:1.5+(i*5%4)*.28,a:i*1.7})}
  st.tiras=[];st.heli={on:0,p:[0,-300,0],yaw:0,inc:0,t:0,l:0};
  if(rl){const n=Math.max(3,Math.round((M.chegada-M.partida)/900)),c=M.chegada-M.partida-20;st.postos=Array.from({length:n},(_,i)=>({s:M.partida+20+c*(i+1)/n,ok:0}));/* o relógio conhece a pista: tempo ideal de cada troço vezes uma folga que encolhe com a dificuldade */
    {const pv=M.perfil(({neve:.9}[M.mundo]||1)*(chuva?.8:1),vei),folga=1.43-Math.min(2,dif)*.125;let a=M.partida+20;for(const q of st.postos){let u=0;for(let s=a;s<q.s;s+=5)u+=5/Math.min(72,pv(s)*.95);q.dt=u*folga;a=q.s}st.tempo=st.postos[0].dt+7}}
  for(const i of st.itens){const e=at(i.s,i.d);i.p=[e.x,e.y+1.05,e.z]}
  st.oc=OC;

  /* ─ partículas ─ */
  const parts=[],faz=o=>{if(parts.length<620)parts.push(Object.assign({t:0,T:.6,x:0,y:0,z:0,vx:0,vy:0,vz:0,r:.3,g:0,c:[1,1,1],a:1,cr:0,fumo:false},o))};
  const diz=(t,c)=>{st.msg.unshift({t,c:c||'#ffd21f',a:0});st.msg.length=Math.min(3,st.msg.length)},som=(n,f=1)=>st.sons.push([n,f]);const EB=st.embalo=embalo({st,P,modo,diz,som,fc}),JT=EB.junta;
  const faisca=(p,n,v,c)=>{for(let i=0;i<n;i++)faz({x:p[0],y:p[1],z:p[2],vx:rnd(v,-v)*.6+P.fw[0]*P.v*.35,vy:rnd(v*.7),vz:rnd(v,-v)*.6+P.fw[2]*P.v*.35,g:16,T:rnd(.8,.25),r:rnd(.07,.03),c:c||[3,1.6,.4],risco:1})};
  const fumo=(p,n,r,c,a=.34,v=2)=>{for(let i=0;i<n;i++)faz({x:p[0]+rnd(.3,-.3),y:p[1],z:p[2]+rnd(.3,-.3),vx:rnd(v,-v),vy:rnd(2.2,.6),vz:rnd(v,-v),T:rnd(1.5,.8),r:r*rnd(1.2,.8),cr:2.8,c:c||[.86,.87,.9],a,fumo:true})};
  const cacos=(p,n)=>{for(let i=0;i<n;i++)faz({x:p[0],y:p[1],z:p[2],vx:rnd(9,-9)+P.fw[0]*P.v*.5,vy:rnd(8,2),vz:rnd(9,-9)+P.fw[2]*P.v*.5,g:18,T:rnd(1.1,.5),r:rnd(.07,.03),c:[.55,.7,.8],a:.9,fumo:true,cr:0})};
  const ponto=(c,r,u,f)=>{const v=qr(c.q,[-r,u,f]);return[c.p[0]+v[0],c.p[1]+v[1],c.p[2]+v[2]]};

  /* ─ danos: ponto local do carro (x>0 = esquerda), direção para dentro, força 0–1 ─ */
  const golpe=(c,p,n,f)=>{if(st.golpes.length<12)st.golpes.push({id:c.id,p,n,f})};
  const acaba=(t,mau)=>{if(st.fim)return;if(!mau||!fuga)EB.guarda(1,'fim');else{st.perdeu=Math.round(P.pts*.75);P.pts-=st.perdeu}st.fim={t,a:0,mau};som(mau?'perde':'ganha');P.nit=0};
  const fere=(lado,f,hp)=>{const s=lado==='E'?1:-1;if(lado==='F')golpe(P,[rnd(.7,-.7),.55,2.3],[0,-.1,-1],f);else if(lado==='T')golpe(P,[rnd(.7,-.7),.6,-1.9],[0,0,1],f);else if(lado==='C')golpe(P,[rnd(.4,-.4),1.05,rnd(.6,-.6)],[0,-1,0],f);else golpe(P,[s*1.1,.6,rnd(1.7,-1.4)],[-s,0,0],f);
    const z={F:0,T:1,E:2,D:3}[lado];if(z!=null)P.zona[z]=Math.min(1,P.zona[z]+f*.55);if(P.inv>0||st.fim)return;P.hp-=hp;if(P.hp<=0){P.hp=0;destroi()}};
  /* 100% de danos: o veículo desfaz-se em câmara lenta. Numa fuga acabou; nos outros modos volta à estrada remendado, com vários segundos perdidos */
  const destroi=()=>{larga(1);EB.perde(MO?'Mota destruída':'Carro desfeito');P.nit=0;P.turbo=0;P.loop=null;P.bat++;P.gir=0;P.voo={t:0,vy:9,vd:P.d>0?-2.5:2.5,v:P.v*.55,wr:(Math.random()<.5?-1:1)*7,wp:-3.5,fatal:1};P.y=Math.max(P.y,.05);for(let k=0;k<4;k++)golpe(P,[rnd(1,-1),rnd(1.1,.4),rnd(2.1,-1.9)],[rnd(1,-1),-.4,rnd(1,-1)],1);
    cacos(P.p,40);faisca(P.p,60,20);fumo(P.p,20,1.7,[.16,.15,.15],.6,4);for(let i=0;i<26;i++)faz({x:P.p[0],y:P.p[1]+.6,z:P.p[2],vx:rnd(8,-8)+P.fw[0]*P.v*.5,vy:rnd(9,2),vz:rnd(8,-8)+P.fw[2]*P.v*.5,g:2,T:rnd(.8,.35),r:rnd(1.1,.5),cr:1.4,c:[3,.9,.12]});
    som('bate',1.6);st.treme=1.8;st.lento=fuga?1.5:.8;if(fuga)acaba(MO?'Mota destruída':'Carro desfeito',1);else diz(MO?'MOTA DESTRUÍDA':'CARRO DESFEITO','#ff6a4a')};
  /* cada zona estragada muda a condução, mas só quando o estrago é sério */
  const AV={pot:1,vmax:1,mu:1,puxa:0,txt:''},avaria=()=>{const g=cl((62-P.hp)/50,0,1),z=P.zona,f=cl((z[0]-.4)/.6,0,1)*g,a=cl((z[1]-.4)/.6,0,1)*g,l=cl(z[3]-z[2],-1,1)*g;AV.pot=1-.18*f;AV.vmax=1-.07*f;AV.mu=1-.08*a;AV.puxa=Math.abs(l)>.12?l*(MO?.1:.14):0;if(MO&&f>.2&&P.v>40)P.wob=Math.max(P.wob,.34*f);
    st.avaria=P.furo>0?'Pneu furado':P.hp>=97?'Impecável':g<=0?(MO?'Riscada':'Amolgado'):f>=a&&f>=Math.abs(l)&&f>.12?(MO?'Forqueta torta':'Motor a falhar'):a>=Math.abs(l)&&a>.12?'Traseira solta':Math.abs(l)>.12?(MO?'Piloto magoado':'Direção puxa à '+(l>0?'direita':'esquerda')):P.hp<30?'Quase desfeit'+(MO?'a':'o'):'A deitar fumo';return AV};
    const derruba=(e,dir,f)=>{if(e.voo)return;e.voo={t:0,vy:6+f*3,vd:dir*(4+f*3),v:Math.max(e.v,P.v*.5)*.8,wr:dir*rnd(8,5),wp:rnd(2,-2),bl:e.bl};e.y=Math.max(.05,e.y);golpe(e,[dir*1,.6,.4],[-dir,0,0],1);golpe(e,[0,.6,-1.9],[0,0,1],.8);cacos(e.p,14);faisca(e.p,30,14);fumo(e.p,6,1.1,[.3,.3,.32]);som('bate',1);st.lento=.55;P.fora++};
  const premio=(e,t)=>{JT('derrube',1,t||(e.cop||e.bl?'POLÍCIA FORA':'DERRUBE'));st.treme=.8;golpe(P,[rnd(.8,-.8),.5,2.3],[0,0,-1],.25);P.zona[0]=Math.min(1,P.zona[0]+.06)};
  const larga=perde=>{const D=st.drift;if(P.dd&&!perde){if(D.tier>0){P.turbo=[0,.7,1.15,1.7][D.tier];P.v+=[0,3,5,8][D.tier];diz(['','TURBO','SUPER TURBO','ULTRA TURBO'][D.tier],['','#5cc8ff','#ffae3a','#d08bff'][D.tier]);som('turbo',D.tier);st.treme=.3+D.tier*.2}if(D.m>8){D.ult=D.pts;JT('drift',D.pts,['','DRIFT','SUPER DRIFT','ULTRA DRIFT'][D.tier]||'DRIFT')}}else if(P.dd&&D.m>8)diz('DRIFT PERDIDO','#ff8a7a');P.dd=0;P.dc=0;D.on=false;D.m=0;D.tier=0;D.pts=0};
  const despiste=()=>{if(P.inv>0||P.voo)return;larga(1);EB.perde('Despiste');fere('F',1,(fuga?17:14)*fc.fr);if(P.voo||st.fim&&!fuga)return;P.bat++;P.nit=0;P.turbo=0;P.voo={t:0,vy:8,vd:P.d>0?-2:2,v:P.v*.45,wr:(Math.random()<.5?-1:1)*6,wp:-3};P.y=Math.max(P.y,.05);cacos(P.p,30);faisca(P.p,50,18);fumo(P.p,12,1.4,[.25,.25,.27]);diz('AUTCH!','#ff6a4a');som('bate',1.4);st.treme=1.2;st.lento=.5;fere("C",.7,0)};
  const pos=()=>1+st.carros.filter(c=>c.riv&&!c.off&&c.vr*L+c.s>(P.volta-1)*L+P.s).length;

  /* carro a rebolar: o chão conta com a forma do carro, os rails devolvem-no e no fim assenta de rodas, de lado ou de tejadilho */
  const rola=(e,o,dt,k)=>{o.t+=dt;const ext=Math.max(Math.abs(Math.sin(e.roll))*1.02+Math.abs(Math.cos(e.roll))*(Math.cos(e.roll)<0?.6:.55),Math.abs(Math.sin(e.pitch))*2)-.55,pis=chao(e,e.s)+Math.max(0,ext);e.y+=o.vy*dt;o.vy-=G*dt;
    if(e.y<=pis){e.y=pis;if(o.vy<-3){const f=-o.vy;o.vy*=-.35;o.wr*=.62;o.wp*=.5;faisca(e.p,k,12);if(e.eu){st.treme=.6;som('bate',Math.min(1,f*.07));golpe(e,[rnd(1,-1),rnd(1,.4),rnd(1.8,-1.6)],[0,-1,0],.5)}}else{o.vy=0;o.wr*=Math.exp(-3*dt);o.wp*=Math.exp(-4*dt);if(Math.abs(o.wr)<3){const p=Math.PI;e.roll=damp(e.roll,Math.round(e.roll/p)*p,6,dt);e.pitch=damp(e.pitch,Math.round(e.pitch/p)*p,6,dt)}o.v*=Math.exp(-1.1*dt)}}
    e.roll+=o.wr*dt;e.pitch+=o.wp*dt;e.d+=o.vd*dt;{const x=dentro(e,e.d);if(x!==e.d){const q=Math.sign(e.d-x);e.d=x;if(o.vd*q>1){o.vd*=-.45;faisca(e.p,8,9);if(e.eu)som('bate',.5)}else o.vd=0}}o.vd*=Math.exp(-.5*dt);
    for(const c of st.carros)if(c!==e&&!c.off&&!c.eu&&c.bl&&!c.voo&&e.y<1.2&&Math.abs(rel(c.s,e.s))<3&&Math.abs(c.d-e.d)<3)o.v=Math.min(o.v,2);
    o.v*=Math.exp(-.8*dt);e.s+=o.v*dt};

  /* ─ rampas: antes da rampa decide-se se o carro sobe ou passa ao lado, e daí em diante não muda.
     Quem sobe fica entre as abas; quem passa ao lado encosta ao lado; ninguém entra por trás nem atravessa a chapa ─ */
  const vivoAqui=e=>st.conta<=0&&Math.abs(rel(e.s,P.s))<30;
  const rampa=(e,dt)=>{const lk=e.rl||(e.rl=new Map());if(e.sA!==undefined&&Math.abs(rel(e.s,e.sA))>9){lk.clear();e.sobe=null}e.sA=e.s;
    /* a rampa a que já se está encostado tem a última palavra: o desvio para a seguinte não empurra para dentro dela */
    for(const r of lk.size?RP.filter(r=>!lk.has(r)).concat([...lk.keys()]):RP){if(r.dono===e||!lk.has(r)&&Math.abs(rel(e.s,r.s))<90&&separa(r.ilha?r.s:e.s,e.d,r.d))continue;const g=rel(e.s,r.s),c=comp(e),fim=(r.dono?12.4:r.l)+c;if(g<-c-(e.rp?70:r.dono?18:14)||g>fim||r.dono&&(r.dono.voo||r.dono.off)){if(lk.delete(r)&&e.sobe===r)e.sobe=null;continue}
      const m=r.w/2,an=e.h+(e.yaw||0)+(e.ky||0)+(e.giro||0),/* largura que o veículo ocupa, mesmo atravessado */lg=larg(e)*Math.abs(Math.cos(an))+comp(e)*Math.abs(Math.sin(an)),o=e.d-r.d,den=m-e.lg-.05,fo=m+lg+.07+(r.dono?Math.min(.5,Math.abs(Math.sin(r.dono.h+(r.dono.ky||0)))*5):0);let q=lk.get(r),ja=0;
      if(!q){const tras=g>-c+3||e.sent<0;if(tras&&e.y>r.h+.25)continue;const O=[];faixa(e.s,e.d);for(const k of[1,-1])if(o*k>=fo||r.d+k*fo<=FX.b-1.08&&r.d+k*fo>=FX.a+1.08)O.push({t:k,d:o*k>=fo?o:k*fo});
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
    const R=[];for(const q of RP){if(q.dono===e||Math.abs(rel(q.s,e.s))<180&&separa(q.s,e.d,q.d)||q.dono&&sn>0&&e.v<=q.dono.v+1&&rel(q.s,e.s)>12)continue;let g=rel(q.s,e.s);if(sn<0)g=-(g+q.l);if(g<14+e.v*2&&g>-q.l-3)R.push(q)}
    let lo=-Math.min(M.hw(e.s),M.hw(e.s+sn*e.v*.7))+1.5,hi=-lo;
    for(const q of st.bifs){const g=sn>0?rel(q.s,e.s):rel(e.s,q.s+q.l);if(g>150||g<-q.l-2)continue;
      if(g>0){if(e.bq!==q){e.bq=q;e.br=sn<0||e.traf?-1:e.cop?(rel(P.s,e.s)>0&&rel(P.s,q.s)>0?Math.sign(P.d-q.dc)||-1:Math.random()<.4?1:-1):Math.random()<.45?1:-1}}else e.br=e.d>=q.dc?1:-1;
      if(e.br>0){lo=q.dc+q.w+1.4;if(q.tipo==='loop'&&g>-q.gl-3){alvo=LE;if(g<0){lo=LE-1.3;hi=LE+1.3}}else alvo=Math.max(alvo,lo+1)}else{hi=q.dc-q.w-1.4;alvo=Math.min(alvo,hi)}}
    alvo=cl(alvo,lo,hi);
    let mb=1e9,md=e.d;for(let d=lo;d<=hi+.01;d+=.8){let c=Math.abs(d-alvo)+Math.abs(d-e.d)*.35;for(const[od,w,p,g]of O){const a=Math.abs(d-od);if(a<w)c+=p*(1.2-a/w*.4);else if(Math.abs(g)<5&&(od-e.d)*(od-d)<0)c+=50}for(const q of R){if(q.tipo==='salto')continue;const a=Math.abs(d-q.d),lw=q.w/2+e.lg+.1;if(q.dono&&e.traf||q.tipo==='fina'||sn<0){if(a<lw)c+=90}else if(a>q.w/2-e.lg&&a<lw)c+=45;else if(e.traf&&a<lw)c+=60}if(c<mb){mb=c;md=d}}return e.fx=md};
  /* não atropela quem vai à frente na mesma faixa */
  const segue=(e,dt)=>{const sn=e.sent||1;for(const o of st.carros){if(o===e||o.off||o.loop||o.rp&&!e.traf||(o.eu&&!o.voo&&!e.traf))continue;const g=rel(o.s,e.s)*sn-comp(e)-comp(o),vo=(o.v||0)*(o.sent||1)*sn,f=e.v-vo;if(g>-1&&f>0&&Math.abs(o.d-e.d)<larg(e)+larg(o)-.1&&g<1.5+f*f/50){e.v=Math.max(Math.max(0,vo),e.v-42*dt);e.trava=1}}};
  /* ─ choques: cada carro tem massa. Um toque dá velocidade lateral (kx) e torce o carro (ky/kw); só os embates a sério o deitam ao chão ─ */
  const quem=(a,b)=>a.eu?b:b.eu?a:null,perto=e=>Math.max(0,1-Math.hypot(e.p[0]-P.p[0],e.p[2]-P.p[2])/110);
  const tomba=(e,dir,f=1)=>{if(e.voo||e.eu)return;e.piao=null;e.voo={t:0,vy:3+f*3.4+rnd(1),vd:dir*(3+f*3),v:e.v*.72,wr:dir*(3.5+f*3.5),wp:rnd(1.6,-1.6)};golpe(e,[dir*e.lg,.6,.8],[-dir,0,0],1);faisca(e.p,20,12);cacos(e.p,10);const c=perto(e);if(c)som('bate',.9*c)};
  const piao=(e,dir)=>{if(e.voo||e.piao||e.eu||e.traf&&/camiao|pesado/.test(e.kind))return;if(e.mota)return tomba(e,dir,.5);e.piao={t:0,T:1.5,w:dir*rnd(8,6)};const c=perto(e);if(c)som('chia',c)};
  const vitoria=(e,t,dir,f=1)=>{const v=!e.voo;if(!v)return;tomba(e,dir,f);P.fora++;if(PO)PO.derrube();st.treme=.7;if(st.t-(st.ul??-9)>3.5){st.ul=st.t;st.lento=.42}JT('derrube',1,t||(e.cop||e.bl?'POLÍCIA FORA':e.riv?e.nome.toUpperCase()+' DERRUBADO':'DERRUBE'))};
  const choca=(a,b)=>{if(a.off||b.off||a.loop||b.loop)return;if((a.rp||b.rp)&&!(a.rp&&b.rp)){const o=a.rp?b:a,t=a.rp?a:b;if(o.rl&&o.rl.has(t.rp)||o.y>1)return}const ya=a.y,yb=b.y;if(Math.abs(ya-yb)>1.2)return;const g=rel(b.s,a.s),w=b.d-a.d;if(st.bifs.length&&separa(a.s,a.d,b.d))return;const pl=comp(a)+comp(b)-Math.abs(g),pw=larg(a)+larg(b)-Math.abs(w);if(pl<=0||pw<=0)return;
    const fa=a.voo||a.bl?0:1,fb=b.voo||b.bl?0:1,sa=a.sent||1,sb=b.sent||1,va=(a.v||0)*sa,vb=(b.v||0)*sb,q=Math.sign(w)||1,z=Math.sign(g)||1,fe=(va-vb)*z,ma=massa(a),mb=massa(b),mi=1/(1/ma+1/mb),J=quem(a,b),e=J,forca=P.nit>0||P.turbo>.15;
    if(e&&P.inv>0){if(!e.voo)e.kx+=(e===b?q:-q)*4;else return;}
    const emb=e?(e===b?q:-q):0; /* para que lado vai o outro */
    const lado=pw<pl*.9||fe<1.5&&pw<1;
    /* destroços: empurram-se */
    if(e&&e.voo){e.voo.vd=emb*Math.max(3.5,Math.abs(e.voo.vd));if(fe>0)e.voo.v=Math.max(e.voo.v,P.v*.85);{const u=Math.min(pw,.45),x=e.d+emb*u;e.d=dentro(e,x);if(e.d!==x)P.d=dentro(P,P.d-emb*u)}if(tRaspa<=0){tRaspa=.35;P.v*=.96;fere(emb>0?'D':'E',.25,(fuga?1.2:.4)*st.fr);faisca(ponto(P,emb,.5,.8),10,8);som('bate',.45);st.treme=.35}return}
    if(!fa&&!fb){b.d=dentro(b,b.d+q*pw*.5);a.d=dentro(a,a.d-q*pw*.5);return}
    if(lado){
      const rv=Math.max(1.6,((a.vl+a.kx)-(b.vl+b.kx))*q),j=1.4*rv*mi;
      if(fa){a.kx=cl(a.kx-q*j/ma,-11,11);a.kw+=-q*cl(g,-1.8,1.8)*j/ma*.34}if(fb){b.kx=cl(b.kx+q*j/mb,-11,11);b.kw+=q*cl(-g,-1.8,1.8)*j/mb*.34}
      const t=(fa/ma+fb/mb),k=Math.min(1,.55),A=a.d,B=b.d;a.d=dentro(a,a.d-q*pw*k*(fa/ma)/t);b.d=dentro(b,b.d+q*pw*k*(fb/mb)/t);const falta=pw*k-Math.abs(a.d-A)-Math.abs(b.d-B);if(falta>.01){if(fa)a.d=dentro(a,a.d-q*falta);if(fb&&fa===0)b.d=dentro(b,b.d+q*falta)}
      if(e){e.emp=1.3;const lp=emb>0?'D':'E';if(forca&&rv>2.2||P.nit===2){vitoria(e,null,emb,.8);P.kx-=emb*1.5;return}
        if(e.toq===undefined||st.t-e.toq>.22){const f=cl(rv/9,.12,1);faisca(ponto(P,emb*P.lg,.55,cl(rel(e.s,P.s),-1.6,1.6)),4+Math.round(f*18),5+f*6);som('bate',.25+f*.6);st.treme=Math.max(st.treme,.15+f*.55);fere(lp,.12+f*.5,(fuga?(1+f*(e.cop?5:2.4))*(.75+dif*.3):.3+f)*st.fr);golpe(e,[emb*e.lg,.6,cl(-rel(e.s,P.s),-1.7,1.7)],[-emb,0,0],.15+f*.45);if(f>.5)cacos(ponto(P,emb*P.lg,.6,0),4)}e.toq=st.t;
        if(e.mota&&rv>(estilo==='motas'?2.3:3.4))vitoria(e,'MOTA NO CHÃO',emb,.5);else if(Math.abs(e.kw)>3.6&&e.v>22&&!e.piao&&!e.bl&&!e.traf){piao(e,Math.sign(e.kw));JT('piao')}}
      else if(rv>7&&(a.mota||b.mota)){if(a.mota)tomba(a,-q,.5);if(b.mota)tomba(b,q,.5)}
      return}
    /* de frente ou por trás */
    const tr=z>0?a:b,fr=z>0?b:a,ft=z>0?fa:fb,ff=z>0?fb:fa;
    if(fe>0){const duro=va*vb<-1||!fa||!fb;
      if(e){const bate=st.t-(e.toq??-9)>.22;e.toq=st.t;
        if(forca&&(tr===P||duro)){if(e.kind!=='camiao'){vitoria(e,null,emb||1,1);P.v*=.94;return}}
        if(duro&&fe>34||P.mota&&fe>30){despiste();if(!e.bl)piao(e,emb||1);return}
        const j=1.25*fe*mi,dp=j/(P.m)*(tr===P?-1:1)*1,de=j/massa(e)*(tr===P?1:-1);P.v=Math.max(0,P.v+dp);if(!e.bl)e.v=Math.max(0,e.v+de*(e.sent||1));if(!e.bl)e.kw+=-emb*Math.min(5,fe*.16)*Math.min(1,Math.abs(w)+.25);P.kw+=emb*Math.min(2,fe*.05);e.kx+=emb*Math.min(4,fe*.1);
        if(bate){const f=cl(fe/30,.08,1);if(f>.6)EB.perde('Choque');fere(tr===P?'F':'T',.15+f*.75,(1+f*(fuga?12:7))*(.8+dif*.2)*st.fr);golpe(e,[rnd(.6,-.6),.6,tr===P?-e.cp*.9:e.cp],[0,0,tr===P?1:-1],.2+f*.7);faisca(ponto(P,-w*.4,.5,tr===P?2.2:-1.9),6+f*26,6+f*8);if(f>.3)cacos(ponto(P,-w*.4,.6,tr===P?2.2:-1.9),8);som('bate',.3+f*.8);st.treme=Math.max(st.treme,.2+f*.8);if(tr===P&&fe>17&&!e.bl&&e.kind!=='camiao'){e.emp=1.3;if(e.mota)vitoria(e,'MOTA NO CHÃO',emb||1,.6);else if(!e.traf||fe>24){piao(e,emb||1);JT('piao',1,'PANCADA')}}}}
      else if(fe>24){if(fa)(a.riv?piao:tomba)(a,-q);if(fb)(b.riv?piao:tomba)(b,q)}
      else{const j=1.15*fe*mi;if(ft)tr.v=Math.max(0,Math.abs(tr.v-j/massa(tr)));if(ff)fr.v=Math.max(0,fr.v+j/massa(fr)*((fr.sent||1)*z>0?1:-1))}}
    if(ft&&(ff?tr!==P||fr===P:1))tr.s-=pl*(tr.sent&&fr.sent&&tr.sent!==fr.sent?.5:1)*(z>0||1);else if(ff)fr.s+=pl};
  const solidos=()=>{const C=st.carros;for(let i=0;i<C.length;i++)if(!C[i].off)for(let j=i+1;j<C.length;j++)if(!C[j].off&&Math.abs(rel(C[i].s,C[j].s))<6)choca(C[i],C[j])};
  /* o que fica do choque: deriva lateral e torção que o carro corrige sozinho; contra o rail pode acabar mal */
  const resto=(e,dt)=>{e.emp=Math.max(0,e.emp-dt);if(e.kx){e.d+=e.kx*dt;const x=dentro(e,e.d);if(x!==e.d){const q=Math.sign(e.d-x),v=e.kx*q;e.d=x;if(v>4.2&&!e.eu){if(e.emp>0)vitoria(e,'CONTRA O RAIL',-q,.7);else{e.kx*=-.35;faisca(e.p,8,8)}}else{if(e.eu&&v>3){faisca(ponto(P,q*P.lg,.5,0),12,8);som('bate',.4);fere(q>0?'D':'E',cl(v*.06,.1,.5),(fuga?v*.35:.4)*st.fr)}e.kx*=-.3}}e.kx*=Math.exp(-(e.mota?4.6:3.4)*dt);if(Math.abs(e.kx)<.03)e.kx=0}
    e.kw+=(-46*e.ky-7.5*e.kw)*dt;e.ky=cl(e.ky+e.kw*dt,-.75,.75);
    if(e.piao){const o=e.piao;o.t+=dt;const u=o.t/o.T;e.giro=o.w*o.T*(u-u*u*.5)*1.27;e.v*=Math.exp(-1.15*dt);if(Math.random()<.6&&perto(e))fumo(e.p,1,.6,[.9,.91,.94],.4,1.4);if(u>=1){e.piao=null;e.giro=0}else{const alvo=Math.round(o.w*o.T*.635/TAU)*TAU||Math.sign(o.w)*TAU;e.giro=alvo*(1-(1-u)*(1-u))}}};
  st.fr=(vei==='mota'?1.45:1)*fc.fr;

  /* ─ looping: anda-se na fita com peso a sério. A gravidade tira velocidade a subir e devolve-a a descer; a fita foge para o lado e é
     preciso virar com ela; raspar nas abas custa andamento; sem velocidade para ficar colado, cai-se lá de cima ─ */
  const LQ={},entraLoop=(e,ds)=>{if(e.loop||e.voo||e.ar||e.sent<0)return;for(const q of st.loops){const g=rel(e.s,q);if(g>=0&&g<Math.max(3,ds*1.5)&&e.d>LE-3.2){
      e.loop={s:q,u:g,o:cl(e.d-LE,-1.25,1.25),r:0,h:e.h||0};e.y=0;e.roll=e.pitch=0;e.piao=null;e.giro=0;e.sobe=null;if(!e.eu){e.yaw=e.h=e.kx=e.ky=e.kw=0;e.v=Math.max(e.v,46)}else{if(P.dd)larga();P.w.fill(0);P.kx=P.kw=0;som('gira');diz('LOOPING','#ffd21f')}return}}};
  const caiLoop=(e,q)=>{const s=e.loop.s;e.loop=null;e.y=q.y;e.h=0;e.voo={t:0,vy:e.v*Math.sin(q.f),vd:0,v:e.v*Math.cos(q.f),wr:rnd(1,-1),wp:rnd(-1,-2.5),lp:s};e.pitch=-q.f;e.roll=0;if(e.eu){EB.perde('Looping falhado');diz('FALTOU VELOCIDADE','#ff8a7a');som('salto');P.nit=0;P.turbo=0}};
  const noLoop=(e,dt,dir,pot)=>{const o=e.loop,q=LOOP.em(o.u,LQ);
    if(e.eu){e.steer=damp(e.steer,dir,11,dt);o.h=damp(o.h,e.steer*.17,7,dt);o.o+=(Math.sin(o.h)+LOOP.LS*q.dz)*e.v*dt;const m=MO?1.75:1.2;
      if(Math.abs(o.o)>m){o.o=Math.sign(o.o)*m;o.r+=dt;e.v-=19*dt;st.raspa=.12;if(tRaspa<=0){tRaspa=.22;faisca(ponto(P,Math.sign(o.o)*P.lg,.4,.4),8,7);fere(o.o>0?'D':'E',.08,fuga?.8:.3);st.treme=.25}}
      e.v+=(-GS*Math.sin(q.f)+pot*.32*Math.max(0,1-(e.v/80)**3))*dt;
      if(e.v*e.v*LOOP.curva(q.f)+GS*Math.cos(q.f)<0||e.v<6)return caiLoop(e,q)}
    else{e.v=Math.max(30,e.v-GS*.6*Math.sin(q.f)*dt);o.o=damp(o.o,0,2,dt)}
    o.u+=e.v*dt;LOOP.em(o.u,q);e.s=o.s+q.x;e.d=LE-LOOP.LS*q.z+o.o;e.y=q.y;o.f=q.f;
    if(o.u>=LOOP.comp){e.loop=null;e.s=o.s+LOOP.saida+.2;e.y=0;e.pitch=0;e.h=0;e.roll=0;
      if(e.eu){P.yaw=P.r=P.lean=P.lv=0;if(o.r<.12){P.turbo=1.4;JT('looping',1.8,'LOOPING LIMPO');som('turbo',3);st.treme=.7}else JT('looping',.7)}}};
  /* ponta da ilha: quem não escolhe um lado bate nos bidões amortecedores */
  const ilha=e=>{for(const q of st.bifs){const g=rel(e.s,q.s);if(g<-e.cp-.3||g>3||(e.sent||1)<0||e.y>1.4)continue;const w=e.d-q.dc,m=.75+e.lg*.85;if(Math.abs(w)>=m)continue;const k=Math.sign(w)||-1;
      if(e.eu){if(P.inv<=0&&P.v>14&&!P.voo){const f=cl(P.v/60,.2,1);P.v*=1-.6*f;P.kx+=k*5;P.kw+=k*2;fere('F',f,(fuga?14:9)*f*fc.fr);EB.perde('Contra a ilha');diz('CONTRA A ILHA','#ff8a7a');som('bate',1);st.treme=1;st.lento=.25;faisca(ponto(P,0,.5,2),26,13);cacos(ponto(P,0,.6,2),10);if(MO&&f>.45)despiste()}}
      else if(e.v>22&&!e.traf)piao(e,k);e.d=q.dc+k*m}};

  /* carros que não são o jogador: seguem as rampas e voam quando elas acabam */
  const salta=(e,r)=>r.dono?7.4:r.tipo==='salto'?7.8:Math.min(8.2,e.v*r.h*1.35/r.l*.85);
  const altura=(e,dt)=>{for(const q of M.lacunas){const g=rel(e.s,q.s);if(g>-130&&g<0&&e.v<50)e.v+=60*dt}rampa(e,dt);
    if(e.ar){e.vy-=(GS+e.v*e.v*M.ydd(e.s))*dt;e.y+=e.vy*dt;const ap=apoio(e,e.sobe);if(ap&&e.y<=ap.y){if(e.vy<=0){assenta(e,ap,dt);return}e.y=ap.y}e.pitch=damp(e.pitch,cl(-e.vy*.02,-.2,.15),3,dt);const h=chao(e,e.s);if(e.y<=h){e.y=h;e.ar=0;e.pitch=0;if(!h)e.sobe=null}else if(e.y<-9){const q=M.lacunas.find(q=>Math.abs(rel(e.s,q.s))<80);if(q)e.s=q.s+q.l+12;e.y=0;e.ar=0;e.pitch=0;e.v=45}return}
    const r=e.sobe,E=e.mota?.72:1.38;if(r&&r.tipo!=='fina'){const g=rel(e.s,r.s),f=subida(r,Math.min(r.l,g+E)),t=subida(r,g-E);if(g+E>r.l){e.ar=1;e.vy=salta(e,r);e.y=Math.max(e.y,r.h-.1);e.pitch=Math.min(e.pitch,-.17);return}e.y=(f+t)/2;e.pitch=-Math.atan((f-t)/(2*E));return}
    if(M.lacunas.length&&vazio(e.s)||e.v>30&&(e.sent||1)>0&&GS+e.v*e.v*M.ydd(e.s)<0){e.ar=1;e.vy=0;return}e.y=0;e.pitch=0};

  let tNit=0,tAcr=0,tRaspa=0,tFumo=0;
  const KV=MO?1.04:1,KA=(MO?1.3:1)*fc.pot,KD=MO?1.22:1,LA=MO?.1:.86,FR=MO?.74:1.4,TR=MO?-.72:-1.35;
  /* ─ piso: aderência e travagem por sítio ─ */
  const MU={neve:.9}[M.mundo]||1,BERMA={deserto:[.8,3],neve:[.72,1.5]}[M.mundo];
  const piso=()=>{let mu=MU*(chuva?.8:1),areia=0;if(P.agua>0)mu*=gelo?.34:.42;if(P.furo>0)mu*=.86;mu*=AV.mu*fc.lat;
    if(BERMA&&Math.abs(P.d)>M.hw(P.s)-2.1&&P.y<.1){mu*=BERMA[0];areia=BERMA[1]}return{mu,areia}};
  const suspensao=(dt,tr,tp)=>{ /* molas da carroçaria: inclina e afunda com atraso, como um peso a sério */
    P.rv+=(190*(tr-P.roll)-15*P.rv)*dt;P.roll+=P.rv*dt;P.pv+=(170*(tp-P.pitch)-14*P.pv)*dt;P.pitch+=P.pv*dt};
  /* ─ derrapagem: começa com o travão de mão a virar, ou quando a traseira foge numa travagem em curva.
     Segurar aperta o ângulo; largar endireita; virar ao contrário a segurar troca de lado ─ */
  const derrapa=(dt,I,vivo)=>{const D=st.drift;
    if(!P.dd){const mao=I.acro&&Math.abs(I.dir)>.25,foge=!MO&&Math.abs(P.yaw)>.36&&I.dir*P.yaw>0&&!(P.agua>0);if((mao||foge)&&P.v>18&&vivo&&P.y<.3){P.dd=Math.sign(mao?I.dir:P.yaw);P.angD=P.yaw*P.dd;P.dc=0;P.dt=0;D.on=true;D.m=0;som('chia')}else return}
    const a=I.dir*P.dd,alvo=MO?I.acro?.3+.14*a:a>.2?.16:0:I.acro?.5+.24*a:a>.2?.32+.1*a:a<-.2?-.12:0;P.angD=damp(P.angD,alvo,I.acro?4.5:3.4,dt);
    P.dt=I.acro&&a<-.4?P.dt+dt:0;if(P.dt>.26){P.dd=-P.dd;P.angD=-P.angD;P.dt=0;JT('troca')}
    if(MO&&!I.acro&&P.yaw*P.dd>.38){P.wob=Math.min(1.6,P.wob+(P.yaw*P.dd-.32)*2.4);P.lv-=P.dd*.9;P.angD=.12;return larga()}if(!I.acro&&Math.abs(P.yaw)<.13||P.v<12||!vivo)return larga();
    if(Math.abs(P.yaw)>1.35){larga(1);P.v*=.8;return}
    const q=cl((P.yaw*P.dd-.12)/(MO?.2:.4),0,1),lm=M.hw(P.s)-1.1,junto=cl((Math.abs(P.d)-lm+1.8)/1.6,0,1),cv=M.curv(P.s)*P.dd>1/400?(dr?1.6:1.2):dr?.55:.75;
    const f=st.raspa>.05?0:q*(.4+.6*Math.min(1,P.v/55))*(1+.6*junto)*cv;P.dc+=dt*f*fc.dc;const t=P.dc>2.9?3:P.dc>1.65?2:P.dc>.65?1:0;if(t>D.tier){som('nivel',t);D.tier=t}
    D.junto=junto;D.m+=P.v*f*dt;D.pts=Math.round(D.m*(1+D.tier)*(dr?3:1));EB.pinga(dt*f*(dr?9:13+D.tier*4))};
  const raspaRail=dt=>{const m=(MO?.55:1.1)+Math.abs(Math.sin(P.h+P.yaw))*.7;faixa(P.s,P.d);const s=P.d>FX.b-m?1:P.d<FX.a+m?-1:0;if(!s)return;
    const vn=rail(P,s,s>0?FX.b-m:FX.a+m,dt);st.raspa=.12;tRaspa-=dt;faisca(ponto(P,s*P.lg,.5,rnd(1.6,-1.4)),vn>3?14:2,5+vn);
    if(vn>1.2){const f=cl(vn/16,.08,1);st.treme=Math.max(st.treme,.15+f);som('bate',.25+f*.8);fere(s>0?'D':'E',f*.9,Math.max(.15,(vn-3)*(dr?.22:.42))*st.fr);if(vn>7&&P.dd)larga(1);if(vn>(dr?14:12))EB.perde('Contra o rail');else if(vn>6)EB.t*=.5;if(MO){P.wob=Math.min(1.6,P.wob+vn*.045);P.lv-=s*vn*.2;if(vn>15.5){despiste();return}}if(vn>10)cacos(ponto(P,s*P.lg,.6,1),8)}
    else if(tRaspa<=0){tRaspa=.3;st.treme=Math.max(st.treme,.16);fere(s>0?'D':'E',.04,.12)}};
  /* mota: abanão a mais ou pancada forte no rail e o piloto vai ao chão; a roda da frente no ar rende pontos */
  const equilibrio=dt=>{if(P.wob>1.25){diz('PERDESTE O EQUILÍBRIO','#ff8a7a');P.wob=0;return despiste()}
    if(P.wob>.45&&!P.abana){P.abana=1;som('raspa');diz('A ABANAR','#ffb35c')}else if(P.wob<.2)P.abana=0;
    if(P.cav>.45&&P.v>15){P.cavT=(P.cavT||0)+dt;P.pts+=dt*20}else{if(P.cavT>1)JT('cavalinho',Math.min(3,P.cavT));P.cavT=0}};
  const IA={};
  const conduz=(dt,I)=>{EB.passo(dt);
    const vivo=st.conta<=0&&!st.fim,s0=P.s,D=st.drift;
    /* o botão do nitro guarda o embalo e acende o que houver na barra; cheia, é o PREGO A FUNDO. Travar apaga e guarda o resto */
    if(I.nitro&&!tNit&&vivo){const tinha=EB.n>0||EB.nit>3,cg=EB.carga(),cheia=P.nitro+cg>=fc.cheio&&(P.nit!==2||cg>=12);/* para ligar outro a seguir é preciso arriscar outra vez */if(tinha)EB.guarda();
      if(cheia){EB.pf++;EB.pfTot++;EB.pfMax=Math.max(EB.pfMax,EB.pf);P.nitro=100;P.nit=2;P.v+=6;st.treme=1.1;som('prego',EB.pf);diz('PREGO A FUNDO!'+(EB.pf>1?' ×'+EB.pf:''),'#c08aff')}
      else if(!P.nit&&P.nitro>=14){P.nit=1;P.v+=4;st.treme=.6;som('nitro')}else if(!tinha&&!P.nit)som('seco')}
    if(P.nit&&I.trava&&!P.ar){P.nit=0;som('reduz')}tNit=I.nitro;
    if(P.nit){P.nitro-=dt*(P.nit===2?21:16)*fc.ngas;if(P.nitro<=0){P.nitro=0;P.nit=0}}if(P.turbo>0)P.turbo-=dt;
    if(P.furo>0){P.furo-=dt;if(P.furo<=0){P.furo=0;diz('PNEU ARRANJADO','#8af0a0');som('item')}else if(P.y<.05&&P.v>12){faisca(ponto(P,P.fl*LA,.08,TR),2,5);st.raspa=.12}}if(P.agua>0)P.agua-=dt;const furo=P.furo>0;
    const vb=fuga?75:77,av=avaria(),vmax=(P.nit===2?110:P.nit?96:vb+fc.vm)*(furo?.76:1)*av.vmax+(P.turbo>0?13:0)+(P.cone>.4?4:0)+(MO?3:0),pot=(!vivo?0:(P.nit?(P.nit===2?40:33)*fc.npot:15)*KA*P.cx.bin+(P.turbo>0?20:0))*av.pot;IA.dir=vivo?cl(I.dir+av.puxa,-1,1):0;IA.acro=I.acro;IA.trava=I.trava;IA.frente=I.frente;IA.nitro=I.nitro;
    P.trava=I.trava||P.dd&&I.acro?1:0;
    if(!P.ar){
      derrapa(dt,I,vivo);const{mu,areia}=piso(),k=M.curv(P.s),amb={k,mu,areia,pot,vmax,inc:M.inc(P.s),decl:M.decl(P.s),trava:I.trava||st.fim?st.fim?.35:1:0};
      if(furo)P.kw+=P.fl*-1.1*cl(P.v/40,0,1)*dt*8;
      (MO?mota:carro)(P,IA,amb,dt);raspaRail(dt);if(MO)equilibrio(dt);if(st.fim)P.v*=Math.exp(-.8*dt);
      /* quatro rodas, cada uma com o seu chão; na rampa fina só sobem as de um lado e a chapa apoia na aresta */
      rampa(P,dt);const cs=Math.cos(P.h+P.yaw),sn=Math.sin(P.h+P.yaw),W=P.w,rs=P.sobe,gs=rs?rel(P.s,rs.s):-99,fina=rs&&rs.tipo==='fina';
      for(let i=0;i<4;i++){const lo=i<2?FR:TR,g=gs+lo*cs;W[i]=!rs?0:fina?(MO||(i%2?1:-1)===P.meiaL?subida(rs,Math.min(rs.l,g))*(MO?1:1.41):0):subida(rs,Math.min(rs.l,g))}
      const fr=(W[0]+W[1])/2,tr=(W[2]+W[3])/2,es=(W[0]+W[2])/2,di=(W[1]+W[3])/2;P.y=(fr+tr)/2;P.incl=di-es;
      if(P.y>.02||Math.abs(P.incl)>.01){P.roll=damp(P.roll,Math.abs(P.incl)>.01?-Math.atan(P.incl/1.72):MO?P.steer*.5:0,60,dt);P.pitch=P.y>.02?-Math.atan((fr-tr)/(FR-TR)):P.pitch;P.rv=P.pv=0}
      else if(MO){P.roll=P.lean;P.pitch=damp(P.pitch,-P.cav*.42+(P.trava&&P.v>20?.06:0),10,dt)}
      else suspensao(dt,cl(-P.ay*.0046,-.13,.13),cl(-P.ax*.0019,-.05,.06));
      if(rs&&rs.tipo==='salto'&&P.v<48)P.v=48;
      if(rs&&gs+FR>rs.l){const r=rs,meia=fina&&!MO,ic=P.incl;larga();P.ar=1;P.vy=salta(P,r)*(meia?.9:1);if(r.dono)JT('camiao');if(r.tipo==='salto')JT('vazio');P.y=Math.max(P.y,meia?r.h*.8:r.h);P.pitch=Math.min(P.pitch,-.17);P.airT=0;P.gir=0;P.giros=0;P.meia=meia;P.wr=meia?-Math.sign(ic)*1.5:0;P.salto=P.s;W.fill(0);som('salto');if(meia)JT('duas')}
      else if(!rs&&P.v>30&&GS+P.v*P.v*M.ydd(P.s)<0){P.ar=1;P.vy=0;P.airT=0;P.gir=0;P.giros=0;P.wr=0;P.salto=P.s;P.lomba=1;P.y=.001;P.meia=false;if(P.dd)larga()}
      else if(!rs&&M.lacunas.length&&vazio(P.s)){P.ar=1;P.vy=0;P.airT=0;P.gir=0;P.giros=0;P.wr=0;P.salto=P.s}
      if(!P.ar&&Math.abs(P.incl)>.45&&!P.duas){P.duas=1}else if(Math.abs(P.incl)<.1)P.duas=0;
      /* marcas e fumo dos pneus */
      const marca=(P.dd||(I.trava&&P.v>12)||(P.nit&&P.v<40))&&P.y<.05;for(let j=0;j<2;j++){const la=j?LA:-LA,s=P.s+TR*cs-la*sn,d=P.d+TR*sn+la*cs,e=at(s,d),a=[e.x,e.y+.025,e.z,e.c,e.s];if(marca){const o=P.rs[j];if(o){const B=st.marcas,dx=a[0]-o[0],dz=a[2]-o[2],l=Math.hypot(dx,dz);if(l>.5){const nx=-dz/l*.1,nz=dx/l*.1;B.pos.set([o[0]-nx,o[1],o[2]-nz,o[0]+nx,o[1],o[2]+nz,a[0]+nx,a[1],a[2]+nz,a[0]-nx,a[1],a[2]-nz],B.i*12);for(let c=0;c<4;c++)B.cor.set([.02,.02,.022,.55],B.i*16+c*4);B.i=(B.i+1)%1400;B.n=Math.min(1400,B.n+1);B.v++;P.rs[j]=a}}else P.rs[j]=a}else P.rs[j]=null}
      if(P.dd){for(let j=0;j<2;j++){const w=ponto(P,j?LA:-LA,.12,TR-.05);fumo(w,1,.6,[.95,.96,.98],.6,1.4);if(D.tier)for(let i=0;i<2;i++)faz({x:w[0],y:w[1],z:w[2],vx:-P.fw[0]*8+rnd(5,-5),vy:rnd(5,1),vz:-P.fw[2]*8+rnd(5,-5),g:14,T:rnd(.4,.15),r:.05,c:[0,[.4,1.6,4],[4,1.8,.3],[2.4,.6,4.4]][D.tier],risco:1})}}
    }else{
      P.airT+=dt;P.vy-=(GS+P.v*P.v*M.ydd(P.s))*dt;P.y+=P.vy*dt;P.steer=damp(P.steer,I.dir,6,dt);P.h-=M.curv(P.s)*P.v*Math.cos(P.h)*dt;P.s+=P.v*Math.cos(P.h)*dt;P.v-=.00035*P.v*P.v*dt;P.d+=(Math.sin(P.h)*P.v+P.steer*3)*dt;{const x=dentro(P,P.d,MO?.55:1.1);if(x!==P.d){P.d=x;P.h*=.3}}
      rampa(P,dt);const ch=chao(P,P.s),alt=P.y-Math.max(ch,0),resta=(P.vy+Math.sqrt(Math.max(0,P.vy*P.vy+2*GS*Math.max(0,alt))))/GS;
      const ap=!P.gir&&P.vy<=0&&apoio(P,P.sobe);if(ap&&P.y<=ap.y){/* ainda não saiu da chapa: escorrega pela aresta com as rodas de trás a empurrar */
        assenta(P,ap,dt);P.v=Math.max(1.5,P.v+(GS*Math.sin(P.pitch)*.5+(P.v<14&&!I.trava?10:0))*dt);P.r=damp(P.r,0,4,dt);tAcr=I.acro;P.dist+=P.s-s0;return}
      if(I.acro&&!tAcr&&!P.gir&&resta>.35)P.gir={e:I.frente?[0,1]:I.trava?[0,-1]:[Math.abs(I.dir)>.2?Math.sign(I.dir):Math.sign(P.wr)||1,0],a:0,w:0,n:0};
      if(P.gir){const g=P.gir,falta=Math.ceil(g.a/TAU-.12)*TAU-g.a; /* largar perto do fim completa a volta; largar cedo volta para trás */
        if(I.acro)g.w=damp(g.w,9.6,9,dt);else{const v=(g.a/TAU)%1,al=v>.5?falta:-(g.a%TAU);g.w=damp(g.w,cl(al*9,-7,9.6),12,dt);if(Math.abs(al)<.05&&Math.abs(g.w)<1){g.w=0;g.a=Math.round(g.a/TAU)*TAU}}
        g.a=Math.max(0,g.a+g.w*dt);const n=Math.floor(g.a/TAU+.06);if(n>g.n){g.n=n;P.giros=n;g.nome=(g.e[1]?(g.e[1]>0?'MORTAL':'MORTAL ATRÁS'):P.meia?'SACA-ROLHAS':'PARAFUSO')+(n>1?' ×'+n:'');diz(g.nome,'#8ad8ff');som('gira')}
        P.roll=g.e[0]*g.a;P.pitch=g.e[1]*g.a}
      else{P.wr*=Math.exp(-1.6*dt);P.roll+=P.wr*dt;P.roll=damp(P.roll,0,resta<.55?8:.6,dt);P.pitch=damp(P.pitch,cl(-P.vy*.02,-.2,.14),3,dt)}
      P.r=damp(P.r,P.steer*.5,1.5,dt);P.yaw=cl(damp(P.yaw,0,1.4,dt)+P.r*dt,-.7,.7);
      if(P.y<-7){const q=M.lacunas.find(q=>Math.abs(rel(P.s,q.s))<90);P.s=(q?q.s+q.l+10:P.s);P.d=0;P.y=0;P.ar=0;P.v=42;P.roll=P.pitch=P.wr=0;P.gir=0;P.inv=2.2;fere('F',.6,fuga?18:10);EB.perde('Queda no vazio');diz('CAÍSTE','#ff6a4a');som('bate',1)}
      else if(P.y<=ch){P.y=ch;P.ar=0;if(!ch)P.sobe=null;{const m=Math.round(rel(P.s,P.salto)),g=P.gir,bate=-P.vy,torto=g?Math.abs(((g.a+Math.PI)%TAU+TAU)%TAU-Math.PI):0;P.lomba=0;P.lean=P.lv=0;P.rv=0;P.pv=cl(bate*.12,0,2);
        if(bate>3){st.treme=Math.max(st.treme,cl(bate*.06,.1,.9));som('aterra')}
        if(torto>1.15){P.gir=0;P.y=.1;despiste();return}
        if(torto>.42){P.v*=.72;if(MO)P.wob=1.1;fere('F',.5,fuga?8:4);EB.perde('Aterragem torta');diz('ATERRAGEM TORTA','#ff8a7a')}
        else if(m>24&&P.airT>.35){JT('salto',cl(m/50,.6,2),'SALTO '+m+' m');if(PO)PO.salto();if(P.giros)JT('pirueta',P.giros,g&&g.nome)}
        if(bate>14){P.v*=.93;fere('T',.2,fuga?3:1);if(MO)P.wob=Math.min(1.6,P.wob+.4)}P.gir=0;P.roll=cl(P.roll,-.2,.2);{const q=P.sobe,g=q&&ch>0?rel(P.s,q.s):0;P.pitch=g?-Math.atan((subida(q,Math.min(q.l,g+1))-subida(q,g-1))/2):0}if(bate>3){fumo(ponto(P,0,.1,-1),6,.8);faisca(ponto(P,0,.1,-1.6),10,6)}}}
    }tAcr=I.acro;
    const ds=P.s-s0;P.dist+=ds;
    if(!P.ar&&P.y<.3&&!st.fim){entraLoop(P,ds);if(!P.loop)ilha(P)}
    if((chuva||gelo)&&P.y<.05){for(const q of st.pocas){const x=rel(P.s,q.s)/q.rs,y=(P.d-q.d)/(q.rd+P.lg*.5);if(x*x+y*y<1){if(!(P.agua>0)){P.des=Math.random()<.5?-1:1;som(gelo?'raspa':'agua');if(P.v>38){diz(gelo?'GELO':'AQUAPLANAGEM','#8ad8ff');st.treme=.3;P.kx+=P.des*cl(P.v*.045,0,4)*(MO?1.2:1)}}P.agua=.42;P.v-=7*dt}}
      const f=cl(P.v/70,0,1);if(chuva&&P.v>14)for(const e of[-LA,LA])if(Math.random()<f*(P.agua>0?1:.55)){const q=ponto(P,e,.1,TR-.2);faz({x:q[0],y:q[1],z:q[2],vx:P.fw[0]*P.v*.45+rnd(2,-2),vy:rnd(3.4,1.2)*(P.agua>0?1.8:1),vz:P.fw[2]*P.v*.45+rnd(2,-2),g:7,T:rnd(.7,.35),r:P.agua>0?.6:.32,cr:2.4,c:[.74,.8,.86],a:P.agua>0?.4:.2,fumo:true})}}
    for(const q of st.tiras)if(P.y<.22&&!q.u&&Math.abs(rel(P.s,q.s))<Math.max(1.6,ds)&&Math.abs(P.d-q.d)<q.l+P.lg*.7&&P.inv<=0){q.u=1;P.furo=7;P.fl=Math.random()<.5?-1:1;if(P.dd)larga(1);P.nit=0;som('furo');diz('PNEU FURADO','#ff6a5a');st.treme=.8;P.kw+=P.fl*2.5;fere('T',.25,4);faisca(ponto(P,0,.1,TR),26,9)}
    P.pc=(P.pc||0)-dt;if(P.y<.4&&P.pc<=0)for(const q of st.placas)if(Math.abs(rel(P.s,q.s))<q.cp+.6&&Math.abs(P.d-q.d)<q.lg+P.lg*.6){P.pc=1;P.turbo=Math.max(P.turbo,1.1);P.v+=9;som('turbo',1);diz('PLACA DE TURBO','#5cc8ff');st.treme=.35}
    for(const q of st.arcos){q.t+=dt;if(q.t>4&&Math.abs(rel(P.s,q.s))<Math.max(1.5,ds)&&Math.abs(P.d-q.d)<2.7&&Math.abs(P.y+.7-q.y)<2.9){q.t=0;P.turbo=Math.max(P.turbo,1.3);P.v+=10;JT('arco');som('turbo',2);st.treme=.4}}
  };
  const capota=dt=>{const o=P.voo,s0=P.s;rola(P,o,dt,16);rampa(P,dt);P.dist+=P.s-s0;P.v=o.v;if(o.t>(o.fatal?3:1.7)&&(P.y<1.2||o.t>2.5&&Math.abs(o.vy)<.05||o.t>9)&&!(st.fim&&fuga)){if(o.fatal){P.hp=55;P.zona=P.zona.map(z=>z*.4);st.golpes.push({id:P.id,limpa:.6})}if(o.lp!==undefined){P.s=o.lp+LOOP.saida+6;P.d=LE-LOOP.LS}{const q=vazio(P.s);if(q)P.s=q.s+q.l+10}P.voo=null;P.roll=P.pitch=P.yaw=P.h=P.r=P.rv=P.pv=P.lean=P.lv=P.cav=P.wob=0;P.y=depe(P);P.w.fill(0);P.v=28;P.inv=2.2;P.ar=0}};

  const VP=M.perfil(({neve:.9}[M.mundo]||1)*(chuva?.8:1));
  const PO=fuga?policia({st,M,dif,meta,barreira,pregos,heli,VP,rel,faixa,dentro,desvia,segue,altura,piao,diz,som,acaba,longe,esc,at,fumo,J:JT,estilo}):null;
  const outros=dt=>{
    const vivo=st.conta<=0,pg=(P.volta-1)*L+P.s;P.vac=0;
    for(const e of st.carros){if(e.eu||e.off)continue;let g=rel(e.s,P.s);
      if(e.voo){const o=e.voo;rola(e,o,dt,8);rampa(e,dt);e.v=o.v;if(Math.random()<.3)fumo(e.p,1,.8,[.2,.2,.22]);
        if(o.t>2.5&&(e.y<1.5||Math.abs(o.vy)<.05||o.t>12)&&!(e.traf&&o.t<9&&g>-6&&g<250)){/* um destroço de trânsito à vista espera que o jogador passe */e.voo=null;e.roll=e.pitch=e.y=e.yaw=e.kx=e.ky=e.kw=0;e.piao=null;e.giro=0;e.ar=0;st.golpes.push({id:e.id,limpa:1});if(e.cop||e.bl){e.off=true;e.vis=false;e.esp=5.5-dif}else if(e.riv){e.s-=60;e.v=40;e.d=e.alvo;for(const q of M.lacunas){const g=rel(e.s,q.s);if(g>-100&&g<q.l+4)e.s=q.s+q.l+12}}else{e.s=P.s+L*.5;e.d=e.sent<0?-5.5:2.2;e.v=e.v0||18;e.sobe=null}if(!e.off&&!e.traf)e.y=depe(e)}}
      else if(e.bl)PO.muro(e,dt);
      else if(e.loop)noLoop(e,dt,0,0);
      else if(!vivo)e.v=e.traf?e.v:0;
      else if(e.riv){const df=e.vr*L+e.s-pg,kv=Math.abs(M.curv(e.s+25)),vm=Math.min((e.ritmo+cl(-df*.055,-14+dq*4.2,5+dq*3.4))*(chuva?.975:1),VP(e.s+4)*(.93+dq*.06)*(e.passo||1))*rit*(AB&&e.fim?0:1)+(e.nt<0&&!e.fim?7:0)+(AB&&e.fim?cl((L-16-e.s)*.5,0,60):0);/* em estrada aberta, quem já cortou a meta trava antes do fim da estrada */e.trava=vm<e.v-1.2?1:0;e.v=vm<e.v?Math.max(vm,e.v-30*dt):damp(e.v,vm,1.3,dt);const gp=rel(e.s,P.s);if(e.quem==='relampago'){e.nt=(e.nt??rnd(9,4))-dt;if(e.nt<-2.3)e.nt=rnd(13,9)}if(e.quem==='touro'&&dif>.4&&Math.abs(gp)<3.4&&Math.abs(e.d-P.d)<4.2&&!P.voo&&P.inv<=0&&(e.ma=(e.ma||0)+dt)>.5){e.alvo=P.d;if(e.ma>1.4)e.ma=-3}else if(e.quem==='vibora'&&dif>.4&&gp>4&&gp<30)e.alvo=P.d;else if(Math.random()<dt*.35)e.alvo=[-2,1,2.5,5,5.5][Math.floor(Math.random()*5)]*esc(e.s);const a=desvia(e,e.alvo,dt);segue(e,dt);const dd=e.piao?0:cl((a-e.d)*1.4,-7,7);e.vl=dd;e.d+=dd*dt;e.steer=dd/6;e.h=damp(e.h,dd/Math.max(18,e.v),6,dt);e.yaw=damp(e.yaw,kv>1/200?Math.sign(M.curv(e.s))*.16:0,3,dt);e.s+=e.v*dt;altura(e,dt)}
      else if(e.cop)PO.guia(e,dt);
      else{e.v0=e.v0||e.v;e.trava=0;e.v+=cl(e.v0-e.v,-20*dt,6*dt);const a=desvia(e,(e.faixa??(e.faixa=e.d))*esc(e.s),dt);segue(e,dt);const mv=e.rp?1.6:3.5,dd=cl((a-e.d)*1.2,-mv,mv)*Math.min(1,e.v/8)*(e.piao?0:1);e.vl=dd;e.d+=dd*dt;e.steer=dd/5*e.sent;e.s+=e.v*e.sent*dt;e.h=(e.sent<0?Math.PI:0)+dd/22*e.sent;altura(e,dt);/* trânsito perto de uma barreira: trava e fica parado; só sai de cena quando já ninguém o vê */
        if(PO&&PO.barr!==false){const b=rel(PO.barr,e.s)*e.sent;if(b>0&&b<60)e.v=Math.max(0,Math.min(e.v,(b-14)*.6))}
        /* estrada aberta: quem chega à ponta só volta à outra se ninguém vir nenhuma das duas; senão encosta à berma e fica parado */
        if(AB){const b=e.sent>0?L-e.s:e.s;if(b<130){const ve=Math.abs(e.s-P.s)<900||Math.abs((e.sent>0?0:L)-P.s)<(e.sent>0?300:900);if(ve){e.faixa=(M.hw(e.s)-1.5)*e.sent/esc(e.s);e.v=Math.max(0,Math.min(e.v,(b-12)*.5));e.ponta=1}else if(e.ponta){e.ponta=0;e.s=e.sent>0?0:L-.1;e.faixa=null;e.d=e.sent<0?-5.5:2.2;e.v=e.v0}}}}
      if(e.s>=L){e.s-=L;if(e.riv)e.vr++}else if(e.s<0&&vivo&&!e.riv)e.s+=L;
      e.spin+=e.v/(e.mota?.32:.37)*dt;if(!e.voo&&!e.bl&&!e.loop&&vivo){if(e.sent!==-1)entraLoop(e,e.v*dt);if(!e.loop)ilha(e);if(e.riv&&!e.ar)for(const q of st.placas)if(Math.abs(rel(e.s,q.s))<q.cp&&Math.abs(e.d-q.d)<q.lg+.6)e.v=Math.min(86,e.v+22*dt)}
      if(e.riv&&AB&&e.s>=M.chegada&&!e.fim)e.fim=st.t;if(vivo&&!P.voo&&!e.voo&&!e.loop&&!P.loop){g=rel(e.s,P.s);const ag=Math.abs(g),aw=Math.abs(e.d-P.d),sg=e.sent||1;if(e.traf&&!e.rp&&ag<3&&aw>P.lg+e.lg&&aw<P.lg+e.lg+1.4&&!e.ras&&P.v>40){e.ras=1;JT(e.sent<0?'frente':'rasante');som('vento')}if(ag>30)e.ras=0;if(sg>0&&g>5&&g<27&&aw<1.4&&P.v>45&&!e.cop&&!e.bl)P.vac=1}
      if(chuva&&!e.voo&&!e.loop&&e.v>15&&Math.random()<.3&&perto(e)>.35){const q=ponto(e,rnd(.8,-.8),.15,-e.cp);faz({x:q[0],y:q[1],z:q[2],vx:e.fw[0]*e.v*.45*(e.sent||1>0?1:1),vy:rnd(3,1.2),vz:e.fw[2]*e.v*.45,g:7,T:rnd(.8,.4),r:.5,cr:2.4,c:[.74,.8,.86],a:.22,fumo:true})}
      if(!e.voo)resto(e,dt);    }
    if(vivo){solidos();for(const e of st.carros)if(!e.off&&!e.loop&&(e.sobe||e.rl&&e.rl.size))rampa(e,dt)}
    if(P.vac&&!P.ar){P.cone+=dt;EB.pinga(5*dt);if(P.cone>.8&&!P.cd){P.cd=1;JT('cone')}}else{P.cone=0;P.cd=0}tRaspa-=dt;/* contramão: só conta depressa, no chão e onde a estrada tem dois sentidos */
    if(vivo&&!st.fim&&P.d<-1.6&&P.v>46&&!P.ar&&!P.loop&&!P.voo&&M.lacunas.length===0&&!faixa(P.s,P.d).q){if(st.carros.some(c=>c.traf&&c.sent<0&&!c.off&&!c.voo&&rel(c.s,P.s)>0&&rel(c.s,P.s)<240)&&(P.cm+=dt)>2){P.cm=0;JT('contramao')}}else P.cm=Math.max(0,P.cm-dt*2);
    if(fuga&&vivo&&!st.fim)PO.passo(dt)
  };
  /* cones, caixas e barris: saltam para fora do caminho */
  const objetos=dt=>{for(const o of st.obj){if(o.v){const v=o.v;v.t+=dt;v.y-=G*dt;o.p[0]+=v.x*dt;o.p[1]+=v.y*dt;o.p[2]+=v.z*dt;if(o.p[1]<v.c){o.p[1]=v.c;v.y=Math.abs(v.y)>2?-v.y*.4:0;v.x*=.7;v.z*=.7;v.w*=.6}const a=v.w*dt/2,s=Math.sin(a);o.q=qm([v.e[0]*s,v.e[1]*s,v.e[2]*s,Math.cos(a)],o.q);if(v.t>7&&Math.abs(rel(o.s,P.s))>200){o.v=null;o.i=0}continue}
      if(!o.i){const e=at(o.s,o.d);o.p=[e.x,e.y+(o.tipo==='caixa'?.5+o.alt*.98:0),e.z];o.q=[0,Math.sin(-e.a/2),0,Math.cos(-e.a/2)];o.i=1}
      const g=rel(o.s,P.s);if(g>-60&&g<60)for(const c of st.carros){if(c.off||c.loop||c.y>1||c.bl)continue;if(Math.abs(rel(o.s,c.s))<c.cp+.35+(c.v||0)*dt*.6&&Math.abs(o.d-c.d)<c.lg+(o.tipo==='barreira'?1.1:.35)){const f=c.fw,k=(c.v||0)*rnd(1.05,.75);o.v={t:0,x:f[0]*k+rnd(5,-5),y:rnd(8,4),z:f[2]*k+rnd(5,-5),w:rnd(14,6),e:[rnd(1,-1),rnd(.4),rnd(1,-1)],c:o.p[1]-(o.alt?.98:0)+(o.tipo==='caixa'?0:.2)};const n=Math.hypot(...o.v.e)||1;o.v.e=o.v.e.map(v=>v/n);if(c.eu){P.pts+=20;P.nitro=Math.min(100,P.nitro+1.5);P.v*=o.tipo==='cone'?1:.992;som('caixa',o.tipo==='cone'?.4:1);st.treme=Math.max(st.treme,.16)}break}}}};
  /* saídas: a distância pedida abre a primeira. Quem entra escapa com o prémio; quem passa ao lado fica, e o prémio vale mais meio à próxima */
  const escapa=t=>{if(st.fim)return;EB.guarda(1,'fim');const x=st.saida?st.saida.x:1;st.ganhou=P.pts=Math.round(P.pts*x);acaba(t)},saidas=()=>{if(st.fim||P.voo)return;let S=st.saida;if(!S){if(P.dist<(meta||3)*1000-620)return;S=st.saida={k:0,x:1,s:null,d:0,lg:2.7,prox:0,dita:0}}
    if(S.s===null){if(P.dist<S.prox)return;for(let i=0;i<30;i++){const a=P.s+Math.max(330,P.v*5,S.k?0:(meta||3)*1000-P.dist)+i*12;if(AB&&a>M.chegada-60){S.s=false;break}const s=((a%L)+L)%L;if(M.curvaMax(s,70,15)<1/(i<14?170:95)&&!M.em(M.tuneis,s,40)&&!M.lacunas.some(q=>Math.abs(rel(q.s,s))<200)&&!st.bifs.some(q=>{const g=rel(s,q.s);return g>-70&&g<q.l+40})&&!RP.some(r=>!r.dono&&Math.abs(rel(r.s,s))<46)&&!st.pilhas.some(q=>Math.abs(rel(q.s,s))<40)){S.s=s;S.d=M.hw(s)-2.9;S.dita=0;break}}return}
    if(S.s===false)return;const g=rel(S.s,P.s);if(!S.dita&&g<Math.max(230,P.v*4)){S.dita=1;diz('SAÍDA À DIREITA: ENTRAS OU FICAS?','#8af0a0');som('nivel',2)}
    if(g<=0){if(g>-30&&Math.abs(P.d-S.d)<S.lg&&P.y<3)return escapa('Escapaste!');S.k++;S.x=Math.min(4,1+S.k*.5);S.s=null;S.prox=P.dist+520;PO.aperta();diz('FICASTE: PRÉMIO ×'+String(S.x).replace('.',','),'#ffd21f');som('alerta')}};
  const pilhas=dt=>{for(const q of st.pilhas){const g=rel(q.s,P.s);if(q.t<0){if(Math.abs(g)<P.cp+1+P.v*dt&&Math.abs(P.d-q.d)<P.lg+1.25&&P.y<1&&P.v>16&&!P.voo){q.t=0;P.v*=.96;som('caixa',1);som('bate',.35);st.treme=.5;cacos(ponto(P,-q.l*P.lg,.8,0),8);EB.feitos.pilha=(EB.feitos.pilha||0)+1;diz('PILHA SOLTA','#ffd21f')}continue}
      q.t+=dt;if(q.t>.3&&q.t<5)for(const c of st.carros){if(c.eu||c.off||c.voo||c.loop||c.y>1.2||c.bl||c.pilha===q.t0)continue;const x=rel(c.s,q.s);if(x<-2||x>11||c.d*q.l<-M.hw(q.s)*.55||c.v<5)continue;q.t0=q.t0||{};c.pilha=q.t0;tomba(c,-q.l,.5);if(c.cop){P.fora++;PO.derrube();JT('armadilha',1,'NA PILHA')}}
      if(q.t>6&&Math.abs(g)>260){q.t=-1;q.t0=null}}};
  /* rochas: descem a encosta, saltam o rail e atravessam a estrada quando o jogador se aproxima */
  const rochas=dt=>{for(const q of st.rochas){const g=rel(q.s,P.s);if(q.t<0){if(g>0&&g<60+P.v*1.75){q.t=0;diz('ROCHAS A CAIR','#ffb35c');som('alerta')}else continue}q.t+=dt;let vivas=0;
      for(const b of q.b){const u=q.t-b.at;if(u<0){vivas=1;continue}b.d=q.l*(30-u*b.v);const a=Math.abs(b.d);if(b.d*q.l<-26){b.y=-9;continue}vivas=1;const w=b.d*q.l,x=w>9?(w-9)/21:w>-9?((w+9)/18*3)%1:(-9-w)/17;b.y=b.r+(w>9?x*7+1.5*Math.abs(Math.sin(x*7)):w>-9?4*x*(1-x)*1.5+(w>7||w<-7?1.1:0):Math.max(-6,1.2-x*8));b.g+=b.v/b.r*dt;const s=q.s+b.ds;b.s=s;
        if(a<M.hw(q.s)+1&&st.conta<=0)for(const c of st.carros){if(c.off||c.loop||c.voo||c.traf&&!c.eu&&c.rp)continue;if(Math.abs(rel(s,c.s))<comp(c)+b.r*.7&&Math.abs(b.d-c.d)<larg(c)+b.r*.7&&Math.abs(b.y-c.y-.6)<b.r+.6&&!(c.pedra>st.t)){c.pedra=st.t+1;if(c.eu){if(P.inv<=0){P.v*=.62;P.kx-=q.l*5;fere(q.l*(b.d-P.d)>0?(q.l>0?'D':'E'):'F',.8,fuga?14:8);cacos(P.p,10);faisca(P.p,20,12);EB.perde('Pedrada');som('bate',1);st.treme=1;diz('PEDRADA','#ff8a7a')}}else c.riv||c.cop?piao(c,-q.l):tomba(c,-q.l,.6)}}}
      if(!vivas)q.t=1e9}};
  const passo=(dt,I)=>{
    for(const c of st.carros)if(c.rp){c.rp.s=((c.s-6+(c.voo||st.conta>0?0:c.v*dt))%L+L)%L;c.rp.d=c.d}
    if(P.inv>0)P.inv-=dt;st.treme=Math.max(0,st.treme-dt*2);st.raspa=Math.max(0,(st.raspa||0)-dt);if(st.conta<=0&&!st.fim)st.t+=dt;
    if(P.voo)capota(dt);else if(P.loop){const s0=P.v;P.trava=0;if(P.nit){P.nitro-=dt*(P.nit===2?21:16)*fc.ngas;if(P.nitro<=0){P.nitro=0;P.nit=0}}if(P.turbo>0)P.turbo-=dt;noLoop(P,dt,I.dir,(P.nit?34*fc.npot:15)*KA+(P.turbo>0?20:0));P.dist+=s0*dt*.4;tNit=I.nitro;tAcr=I.acro}else conduz(dt,I);objetos(dt);
    const chega=()=>{const p=st.lugar=pos();acaba(p===1?'Vitória!':p+'.º lugar',p>(meta||3))};if(AB&&P.s>=M.chegada&&!st.fim){if(corrida)chega();else if(fuga)escapa('Passaste a fronteira!');else if(dr)st.tempo=0}
    if(P.s>=L&&!AB){P.s-=L;if(corrida){P.volta++;if(P.volta>voltas&&!st.fim)chega();else if(P.volta===voltas&&voltas>1){diz('ÚLTIMA VOLTA');som('nivel',2)}}}
    if(dr&&st.conta<=0&&!st.fim){st.tempo-=dt;if(st.tempo<=0){st.tempo=0;larga();EB.guarda(1,'fim');const m=P.pts>=st.medal[2]?'Ouro':P.pts>=st.medal[1]?'Prata':P.pts>=st.medal[0]?'Bronze':'';if(meta)acaba(P.pts>=meta?'Conseguiste!':'Faltou pouco',P.pts<meta);else acaba(m?'Medalha de '+m:'Tenta outra vez',!m)}}
    /* contra-relógio: cada posto dá mais tempo */
    if(rl&&st.conta<=0&&!st.fim){st.tempo-=dt;const q=st.postos.find(q=>!q.ok);if(q&&(P.s>=q.s||q.s>=L-1&&P.dist>L/2&&P.s<L/3)){q.ok=1;const n=st.postos.filter(q=>!q.ok).length;if(!n)acaba('Chegaste a tempo!');else{{const nx=st.postos.find(q=>!q.ok);st.tempo+=nx.dt;q.g=nx.dt}P.nitro=Math.min(100,P.nitro+20);P.pts+=1000;diz('+ '+Math.round(q.g)+' SEGUNDOS','#8af0a0');som('nivel',2)}}if(st.tempo<=0&&!st.fim){st.tempo=0;acaba('Acabou o tempo',1)}}
    /* eliminação: de tantos em tantos segundos sai o último */
    if(elim&&st.conta<=0&&!st.fim){st.elT=(st.elT??elim*1.7)-dt;if(st.elT<=0){st.elT=elim;const V=st.carros.filter(c=>c.riv&&!c.off),pr=c=>c.eu?(P.volta-1)*L+P.s:c.vr*L+c.s;let u=P;for(const c of V)if(pr(c)<pr(u))u=c;if(u===P){st.lugar=V.length+1;acaba('Eliminado',1)}else{fumo(u.p,14,1.6,[.3,.3,.32]);u.off=true;u.vis=false;diz(u.nome.toUpperCase()+' FORA','#ffb35c');som('nivel',1);if(V.length===1){st.lugar=1;acaba('Vitória!')}}}}
    rochas(dt);
    /* aviso de curva: só quando se vai depressa de mais para ela */
    if(P.voo||P.loop||P.ar)avaria();
    {let a=null;for(const c of M.curvas){const g=rel(c.s,P.s);if(g>0&&g<230&&(!a||g<a.g))a={g,c}}st.aviso=a&&!P.ar&&!P.voo&&!P.loop&&P.v>a.c.v*(MO?1.06:1)*1.06&&rel(a.c.trava,P.s)<P.v*.9?{dir:a.c.dir,nivel:a.c.nivel,ja:rel(a.c.trava,P.s)<P.v*.2}:null}
    if(fuga){saidas();pilhas(dt)}
    P.spin+=P.v/(MO?.32:.38)*dt;caixa(P.cx,{v:P.v,vivo:st.conta<=0,pronto:st.conta>0&&st.conta<3.2,trava:P.voo||P.trava&&!P.dd?1:0,roda:P.dd?Math.min(1,Math.abs(P.yaw)*2.2):P.agua>0?.8:0,solto:P.ar&&P.airT>.12,acel:st.fim||P.voo?0:P.nit||P.turbo>0?1:.85},dt,som);outros(dt);
    for(const i of st.itens){if(!i.vis){i.esp-=dt;if(i.esp<=0)i.vis=true;continue}if(Math.abs(rel(i.s,P.s))<2.6&&Math.abs(i.d-P.d)<1.9&&P.y<1.8&&!P.voo){i.vis=false;i.esp=14;if(i.tipo==='nitro'){P.nitro=Math.min(100,P.nitro+30);diz('+ NITRO','#ffae3a')}else{P.hp=Math.min(100,P.hp+35);P.zona=P.zona.map(z=>P.hp>95?0:z*.4);if(P.furo>0)P.furo=.01;st.golpes.push({id:P.id,limpa:P.hp>95?1:.55});diz('REPARADO','#8af0a0')}som('item');for(let k=0;k<16;k++)faz({x:i.p[0],y:i.p[1],z:i.p[2],vx:rnd(6,-6)+P.fw[0]*P.v*.7,vy:rnd(5),vz:rnd(6,-6)+P.fw[2]*P.v*.7,T:.5,r:.09,c:i.tipo==='nitro'?[3,1.3,.2]:[.4,3,.8]})}}
  };
  const poe=c=>{at(c.s,c.d,tmp);const f=at(c.s+2,0).y-at(c.s-2,0).y,sl=Math.atan(f/4),yaw=Math.PI/2-(tmp.a+c.h+c.yaw+c.ky+(c.giro||0)),IL=c.y>.3&&c.ar?0:M.inc(c.s),psi=c.h+c.yaw;if(c.loop){const q=qm(qy(Math.PI/2-tmp.a),qm(qx(-(c.loop.f||0)-sl*Math.cos(c.loop.f||0)),qy(-(c.loop.h||0))));c.q=q;c.p=[tmp.x,tmp.y+c.y+.03,tmp.z];c.fw=qr(q,[0,0,1]);return}
    const pv=c.mota&&!c.voo&&!c.ar?0:.55,q=c.sobe&&!c.ar&&!c.voo&&c.sobe.tipo!=='fina'?qm(qy(Math.PI/2-tmp.a),qm(qx(c.pitch-sl),qy(-(c.h+c.yaw+c.ky+(c.giro||0))))):qm(qy(yaw),qm(qx(-sl*Math.cos(psi)+IL*Math.sin(psi)+c.pitch),qz(IL*Math.cos(psi)+c.roll+(c.kx||0)*(c.mota?.05:-.014))));const e=qr(q,[0,pv,c.mota&&c.pitch<0&&!c.ar&&!c.voo&&c.y<.02?-.7:0]);c.q=q;c.p=[tmp.x-e[0]-(c.mota&&e[2]?0:0),tmp.y+c.y+pv-e[1],tmp.z-e[2]];if(c.mota&&c.pitch<0&&!c.ar&&!c.voo&&c.y<.02){c.p[0]-=Math.cos(yaw-Math.PI/2)*0;const b=qr(qy(yaw),[0,0,-.7]);c.p[0]+=b[0];c.p[2]+=b[2]}c.fw=qr(q,[0,0,1])};

  /* piloto de mota: quando a mota cai, sai disparado, bate no chão e desliza */
  const cuspe=dt=>{for(const c of st.carros){if(!c.mota)continue;if(!c.voo||c.off){c.pil=null;continue}let q=c.pil;if(!q){const f=c.sent===-1?-1:1;q=c.pil={s:c.s,d:c.d,y:c.y+.9,vs:Math.max(6,(c.voo.v||c.v)*1.15)*f,vd:c.voo.vd*.8+rnd(1,-1),vy:3+rnd(3),a:0,w:rnd(10,6),yaw:0,wy:rnd(4,-4),p:[0,0,0],q:[0,0,0,1]}}
      q.s+=q.vs*dt;q.d+=q.vd*dt;const h=M.hw(q.s)-.5;if(Math.abs(q.d)>h){q.d=Math.sign(q.d)*h;q.vd*=-.3}q.vy-=G*dt;q.y+=q.vy*dt;if(q.y<.32){q.y=.32;if(q.vy<-2.5){q.vy*=-.32;q.w*=.6;if(c.eu)som('caixa',.6);fumo(q.p,2,.5)}else q.vy=0;const k=Math.exp(-1.5*dt);q.vs*=k;q.vd*=k;q.wy*=k;q.w*=Math.exp(-3*dt);if(Math.abs(q.w)<2.5){const m=Math.PI;q.w=0;q.a=damp(q.a,(Math.floor(q.a/m)+.5)*m,8,dt)}}
      q.a+=q.w*dt;q.yaw+=q.wy*dt;const e=at(q.s,q.d);q.p=[e.x,e.y+q.y,e.z];q.q=qm(qy(Math.PI/2-e.a+q.yaw),qx(q.a))}};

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
    /* luzes de emergência: clarões na barra, risco horizontal da lente e a cor a bater na estrada de cada lado */
    const sirene=(e,y,z,x,r)=>{const[a,b]=clarao(st.t,e.id),f=e.fw,no=st.noite?1.6:1;for(const[k,s,c]of[[a,-1,[4,.22,.18]],[b,1,[.25,.65,5]]]){if(!k)continue;const q=ponto(e,s*x,y,z);bola(q,r*1.25,c,.75);bola(q,r*.45,[5,5,5],.8);tira(st.add,ponto(e,s*x-r*2.8,y,z),ponto(e,s*x+r*2.8,y,z),r*.09,c,.5);if(!e.ar&&e.y<.4){const g=ponto(e,s*2.1,.06,.1);quatro(st.add,g,[f[2]*2.6,0,-f[0]*2.6],[f[0]*3.6,0,f[2]*3.6],c,.1*no)}}};
    for(const e of st.carros){if(e.off||!e.vis||e.loop&&!e.eu)continue;const d2=(e.p[0]-C[0])**2+(e.p[2]-C[2])**2;if(d2>40000)continue;const tras=(C[0]-e.p[0])*e.fw[0]+(C[2]-e.p[2])*e.fw[2]<0,za=e.eu&&P.zona[1]>.85;
      if(e.traf){if(tras)for(const x of[-.72,.72]){const q=ponto(e,x,.8,-e.cp-.06);bola(q,.2,[1.6,.05,.03],.35)}else for(const x of[-.66,.66])bola(ponto(e,x,.72,e.cp+.1),.42,[1.5,1.4,1.15],.5);continue}
      if(e.mota){const b=e.trava;if(tras){const q=ponto(e,0,.95,-.985);bola(q,b?.3:.11,[2.6,.07,.04],b?.85:.45);if(b)tira(st.add,ponto(e,-.42,.955,-.99),ponto(e,.42,.955,-.99),.022,[3,.25,.15],.7)}else for(const x of[-.05,.05])bola(ponto(e,x,.765,.9),.26,[1.5,1.6,1.8],.5);if(e.cop&&!e.voo&&e.sir)sirene(e,1.385,-.9,.05,.12);continue}
      if(tras&&!za){const b=e.trava;for(const x of[-.77,.77]){const q=ponto(e,x,e.pat?.8:.65,e.pat?-2.38:-2.02);bola(q,b?.62:.24,[2.6,.07,.04],b?.85:.35);if(b){tira(st.add,ponto(e,x-1.1,.63,-2.05),ponto(e,x+1.1,.63,-2.05),.05,[3,.25,.15],.8);}}if(b&&e.y<.1)quatro(st.add,ponto(e,0,.05,-3.7),[e.fw[2]*1.7,0,-e.fw[0]*1.7],[e.fw[0]*2.1,0,e.fw[2]*2.1],[1.5,.03,.02],.42);if(b)tira(st.add,ponto(e,-.6,.97,-1.7),ponto(e,.6,.97,-1.7),.09,[3,.12,.08],.9)}
      else if(!tras)for(const x of[-.72,.72])bola(ponto(e,x,.66,2.3),.5,[1.5,1.6,1.8],.6);
      if((e.cop||e.bl)&&!e.voo&&e.sir)sirene(e,e.pat?1.51:1.22,e.pat?-.1:-.26,.36,.42)}
    if(P.nit||P.turbo>0){const az=P.nit===2||(!P.nit&&P.turbo>1),c=az?[.55,.2,1.5]:[1.3,.42,.08];const yf=MO?.5:.24,zf=MO?1:0;for(const e of MO?[.16]:[-.62,.62]){tira(st.add,ponto(P,e,yf,-1.85+zf),ponto(P,e,yf+.02,-2.5+zf-(az?2.4:1.5)-rnd(.6)),MO?.17:.27,c,.9);tira(st.add,ponto(P,e,yf,-1.9+zf),ponto(P,e,yf,-2.9+zf-rnd(.4)),.11,[1.5,1.5,1.9],.95)}tira(st.add,ponto(P,0,.3,-2.1),ponto(P,0,.3,-5),1.1,c,.2)}
    /* tochas nas pontas dos pregos: avisam de longe */
    for(const q of st.tiras){const p=.7+Math.sin(st.t*22)*.3;for(let k=-1;k<=1;k++){const e=at(q.s,q.d+k*(q.l-.1));bola([e.x,e.y+.3,e.z],.85+p*.6,[5,.4,.12],1);tira(st.add,[e.x,e.y,e.z],[e.x,e.y+5,e.z],.3,[3.4,.3,.1],.6*p)}const a=at(q.s,q.d-q.l),A=[a.x,a.y+.18,a.z],b=at(q.s,q.d+q.l);tira(st.add,A,[b.x,b.y+.18,b.z],.2,[4,.4,.12],.85)}
    for(const i of st.itens)if(i.vis&&(i.p[0]-C[0])**2+(i.p[2]-C[2])**2<30000){const c=i.tipo==='nitro'?[1.6,.6,.08]:[.15,1.5,.45];bola(i.p,1.15,c,.35);tira(st.add,[i.p[0],i.p[1]-1,i.p[2]],[i.p[0],i.p[1]+4.5,i.p[2]],.22,c,.3)}};

  let cy=null,cd=6.4,ch=0;
  const olha=dt=>{const dtR0=dt;const p=at(P.s,P.d),f=cl(P.v/100,0,1),yaw=p.a+P.h*.45+P.yaw*.3;cy=cy==null?yaw:cy+Math.atan2(Math.sin(yaw-cy),Math.cos(yaw-cy))*(1-Math.exp(-6*dt));cd=damp(cd,(MO?4.5:5.7)+f*.7+(P.nit||P.turbo>0?1.2:0)+(P.voo?3:0)+(P.ar?1.5:0),4,dt);
    const k=st.conta>.9?cl((st.conta-.9)/2.4,0,1):0,e=k*k*(3-2*k),gira=e*2.6+(st.fim?Math.min(1,st.fim.a*.35)*2.4:0),a=cy+gira,t=st.treme*.09+(P.nit?.025:0),r=()=>rnd(t,-t)*.5,c=Math.cos(a),s=Math.sin(a),D=cd-e*.9,h=(MO?1.8:1.95)-f*.35+P.y*.42+(P.voo?1.6:0)-e*.95;ch=damp(ch,h,12,dt);
    const yb=at(P.s-D*Math.cos(gira)).y;st.cam.p=[p.x-c*D+r(),Math.max(yb+.8,p.y)+ch+r(),p.z-s*D+r()];const av=7*(1-e)*(st.fim?Math.max(0,1-st.fim.a):1),c0=Math.cos(cy),s0=Math.sin(cy);st.cam.l=[p.x+c0*av,p.y+1.0-e*.4+P.y*.62+(at(P.s+9).y-p.y)*.6*(1-e),p.z+s0*av];/* no looping a câmara vai atrás do carro pela pista e vira-se com ele */
    const Q=P.loop,al=Q?1:0;st.cl=al?Math.min(1,(st.cl||0)+dtR0*5):Math.max(0,(st.cl||0)-dtR0*2.6);st.cam.u=[0,1,0];if(st.cl>0){const pt=(u,h)=>{const q=LOOP.em(u),ex=u<0?u:u>LOOP.comp?u-LOOP.comp:0,f=ex?0:q.f,e=at(Q.s+q.x+ex,LE-LOOP.LS*q.z+Q.o*.6),sn=Math.sin(f),cs=Math.cos(f);return[[e.x-e.c*sn*h,e.y+q.y+cs*h,e.z-e.s*sn*h],[-e.c*sn,cs,-e.s*sn]]};if(Q){const A=pt(Q.u-6.6,2.5),B=pt(Q.u+5,1.1);st.cq=[A[0],B[0],A[1]]}else if(st.cq){const m=P.v*dtR0;for(const v of[st.cq[0],st.cq[1]]){v[0]+=P.fw[0]*m;v[1]+=P.fw[1]*m;v[2]+=P.fw[2]*m}}const k=st.cl*st.cl*(3-2*st.cl);for(const[n,i]of[['p',0],['l',1],['u',2]])st.cam[n]=st.cam[n].map((v,j)=>lerp(v,st.cq[i][j],k))}
    st.cam.fov=damp(st.cam.fov,58+f*20+(P.nit?10:0)+(P.turbo>0?6:0),4,dt);st.cam.roll=damp(st.cam.roll,P.steer*.05*f+P.dd*.035,5,dt)};
  st.carros.forEach(poe);
  st.passo=(dtR,I)=>{if(st.lento>0)st.lento-=dtR;const dt=Math.min(.05,dtR)*(st.lento>0?.38:1);
    if(st.conta>0){const a=Math.ceil(st.conta);st.conta-=Math.min(dtR,.3);if(st.conta<=0){diz(fuga?'FOGE!':dr?'DERRAPA!':'PREGO A FUNDO!');som('parte')}else if(Math.ceil(st.conta)!==a&&Math.ceil(st.conta)<=3)som('bip')}
    const n=Math.max(1,Math.ceil(dt/.0168));for(let i=0;i<n;i++){passo(dt/n,I);for(const c of st.carros)if(!c.off)poe(c)}cuspe(dt);efeitos(dt);olha(dt);st.pos=pos();if(st.fim)st.fim.a+=dtR;
    st.add.n=st.fumo.n=0;eixos();for(let i=parts.length-1;i>=0;i--){const q=parts[i];q.t+=dt;if(q.t>q.T){parts[i]=parts.at(-1);parts.pop();continue}q.vy-=q.g*dt;q.x+=q.vx*dt;q.y+=q.vy*dt;q.z+=q.vz*dt;if(q.fumo&&q.cr){const k=Math.exp(-1.6*dt);q.vx*=k;q.vz*=k}const u=q.t/q.T,r=q.r*(1+q.cr*u),al=q.a*(1-u);if(q.risco){const k=q.risco>1?.09:.03,vx=q.risco>1?P.fw[0]*P.v:q.vx,vy=q.risco>1?0:q.vy,vz=q.risco>1?P.fw[2]*P.v:q.vz;tira(st.add,[q.x,q.y,q.z],[q.x+vx*k,q.y+vy*k,q.z+vz*k],r,q.c,al)}else disco(q.fumo?st.fumo:st.add,[q.x,q.fumo&&q.cr?q.y+r*.85:q.y,q.z],r,q.c,al)}
    luzes();st.msg.forEach(m=>m.a+=dtR)};
  st.ficha=fc;st._t={rampa,ponto,fere,despiste,derruba,poe};return st}
