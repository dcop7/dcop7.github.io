/* Prego a Fundo — traçados e relevo, sem gráficos.
   Cada pista é uma linha de vértices [x, z, raio da curva, altura]; o jogo arredonda, mede e marca pontes, túneis e saltos. */
import{vCurva}from'./conducao.js';
const cl=(x,a,b)=>x<a?a:x>b?b:x,lerp=(a,b,t)=>a+(b-a)*t,ss=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const hash=(i,j)=>{const s=Math.sin(i*127.1+j*311.7)*43758.5453;return s-Math.floor(s)},vn=(x,z)=>{const i=Math.floor(x),j=Math.floor(z),u=x-i,v=z-j,a=u*u*(3-2*u),b=v*v*(3-2*v);return lerp(lerp(hash(i,j),hash(i+1,j),a),lerp(hash(i,j+1),hash(i+1,j+1),a),b)};
export const fbm=(x,z,o=3)=>{let s=0,a=.5,t=0;for(;o--;){s+=vn(x,z)*a;t+=a;a*=.5;x=x*2.03+5;z=z*2.03+9}return s/t};
export const semente=n=>{let s=(n*48271+11)%2147483647||7;return()=>(s=s*16807%2147483647)/2147483647};
export const HW=8;
export const MUNDOS={costa:'Costa',serra:'Serra',deserto:'Deserto',neve:'Neve',cidade:'Cidade'};
/* p: vértices [x, z, raio da curva, altura, meia largura]
   im: inclinação lateral das curvas (tangente); cr: lombas [fração, altura, meio comprimento] onde se pode levantar voo
   bif: ilhas ao centro [fração, comprimento, tipo]; à esquerda o caminho seguro, à direita o arriscado (turbo ou salto); loop: frações dos loopings
   tun e pon: [fração do percurso, comprimento]; lac: frações com salto sobre o vazio
   cada pista pede uma condução diferente: `jeito` diz qual */
export const PISTAS={
falesia:{nome:'Estrada da Falésia',mundo:'costa',on:[46,190],jeito:'Curvas largas e inclinadas para apanhar o ritmo',im:.09,cr:[[.3,2.6,46],[.72,2.4,44]],bif:[[0.49,170,'turbo']],loop:[0.91,0.17],
 p:[[0,0,0,12,9],[420,-50,170,10,9],[800,190,120,20,9],[1250,170,170,30,10],[1500,-130,95,20,9],[1950,-170,190,11,8],[2300,170,105,20,8.5],[2850,240,210,34,10.5],[3250,-70,110,24,9],[3850,-130,230,12,9.5],[4250,170,90,17,8.5],[4700,60,110,25,9],[5400,130,0,16,9.5]],tun:[[.63,150]]},
ilha:{nome:'Ilha do Vulcão',mundo:'costa',fechada:1,ilha:1,on:[26,150],jeito:'Sobe e desce a encosta sem parar de curvar',im:.13,cr:[[.03,2.8,44]],bif:[[0.52,150,'salto']],loop:[0.95,0.21],
 p:[[0,-470,260,9,9.5],[430,-560,120,12,9],[830,-260,85,26,8],[520,-40,62,44,7.5],[760,330,100,30,8],[430,640,110,12,9.5],[90,360,58,24,7.5],[-330,690,100,10,9],[-760,420,130,16,9],[-560,60,70,42,7.5],[-880,-300,90,24,8],[-480,-420,130,10,9]]},
baia:{nome:'Ponte da Baía',mundo:'costa',on:[34,170],jeito:'Ponte larga a fundo, porto apertado a travar',im:.06,cr:[[.93,2.4,42]],bif:[[0.86,160,'turbo']],loop:[0.12,0.76],
 p:[[0,120,0,12,9],[520,60,150,12,9],[860,260,78,20,7.5],[1280,120,95,24,8],[1560,-190,120,24,10],[2760,-230,150,24,12],[3080,60,72,18,8],[2920,430,60,26,7.5],[3300,660,85,38,8],[3820,440,120,22,9],[4250,560,150,14,9.5],[4850,430,0,12,9.5]],pon:[[.41,820,'suspensa']],mar:[[2160,-210,520]]},
eolicas:{nome:'Serra das Eólicas',mundo:'serra',fechada:1,on:[44,170],jeito:'Montanha-russa: as lombas tiram as rodas do chão',im:.08,cr:[[.03,3.4,46],[.16,3.8,48],[.42,3.8,48],[.66,3.6,46],[.9,3.6,46]],bif:[[0.77,150,'turbo']],loop:[0.23,0.63],
 p:[[-760,-330,150,20,9.5],[-260,-440,120,13,9],[250,330,130,18,9],[720,370,105,34,9],[960,0,120,48,9.5],[660,-420,100,40,8.5],[250,-330,95,32,8.5],[-250,330,120,34,9],[-700,430,115,46,9],[-1010,40,150,30,10]]},
vale:{nome:'Vale dos Moinhos',mundo:'serra',on:[40,130],jeito:'Estradinha estreita: precisão e travagens curtas',im:.05,cr:[[.33,2.6,40],[.7,2.6,42]],bif:[[0.46,150,'turbo']],loop:[0.92,0.4],
 p:[[0,0,0,30,8.5],[600,40,170,34,8],[900,400,78,44,6.8],[1350,420,66,52,6.8],[1450,-40,62,42,7],[1900,-260,130,36,8],[2800,-220,190,38,9.5],[3150,160,88,50,7.2],[2900,560,60,60,6.8],[3300,860,72,68,7],[3750,560,90,54,7.2],[4200,700,160,42,8.5],[4900,640,0,40,8.5]],pon:[[.485,300]],tun:[[.2,150],[.86,170]]},
nacional:{nome:'Nacional 9',mundo:'serra',on:[70,260],jeito:'Via rápida muito larga: cones de ar e trânsito',im:.1,cr:[[.2,3.6,62],[.58,3.4,58],[.82,3.6,62]],bif:[[.44,240,'turbo'],[.9,230,'salto']],loop:[.12,.78],
 p:[[0,0,0,20,12],[900,-120,300,28,12],[1500,300,190,40,12],[2300,260,240,30,12],[2700,-260,140,22,10.5],[3300,-420,200,36,12],[3700,60,130,50,10],[3350,520,100,60,9.5],[3800,960,125,66,10],[4600,820,220,48,12],[5000,360,150,34,11],[5700,300,260,28,12],[6300,640,190,24,12],[7300,560,0,20,12]],pon:[[.33,240]],tun:[[.69,190]]},
desfiladeiro:{nome:'Desfiladeiro Vermelho',mundo:'deserto',on:[56,190],jeito:'Estrada partida: chega depressa e direito aos saltos',im:.07,cr:[[.3,3,46],[.83,3.2,50]],bif:[[.78,190,'salto']],loop:[.93,.42],
 p:[[0,0,0,30,10],[1100,80,220,30,10],[1500,-300,92,42,7.5],[2050,-280,105,52,7],[2300,140,78,46,7],[2900,260,160,34,9],[3900,200,200,34,10],[4300,-240,95,46,7.5],[4050,-640,70,56,7],[4600,-940,105,46,8],[5300,-760,190,34,10],[6100,-800,0,30,10]],lac:[.115,.57]},
mesas:{nome:'Anel das Mesas',mundo:'deserto',fechada:1,jeito:'Oval inclinada a fundo e depois ganchos no interior',im:.3,cr:[[.17,2.6,48]],bif:[[0.27,200,'turbo']],loop:[0.08,0.67],
 p:[[-900,-120,80,20,11],[-820,-330,80,20,12],[760,-360,170,24,12],[1010,20,120,34,11.5],[620,190,46,40,7.5],[760,470,80,34,8],[180,560,95,26,8.5],[-60,170,54,32,7.5],[-460,130,58,26,8],[-620,-90,56,22,9]]},
lobo:{nome:'Passo do Lobo',mundo:'neve',on:[26,110],jeito:'Ganchos a subir, depois a descida sem perdão',im:.06,cr:[[.72,2.8,42],[.93,3,46]],bif:[[0.79,170,'salto']],loop:[0.86,0.09],
 p:[[0,0,0,12,9],[760,-20,42,36,8.5],[770,140,42,48,8.5],[40,170,42,82,8.5],[30,330,42,94,8.5],[720,360,42,126,8.5],[730,520,42,138,8.5],[260,600,95,152,7],[-140,900,120,156,7.5],[-760,960,130,138,8],[-1200,640,85,112,7.5],[-1900,700,150,90,9],[-2600,560,0,76,9.5]],tun:[[.63,150]]},
lago:{nome:'Lago Gelado',mundo:'neve',fechada:1,on:[48,150],jeito:'Larga e escorregadia: entra de lado e aguenta',im:0,cr:[[.19,2.4,44]],bif:[[0.72,150,'turbo']],loop:[0.6,0.09],
 p:[[-520,-560,140,16,11],[60,-430,90,20,10],[420,-640,100,28,10.5],[900,-420,115,36,11],[820,60,70,34,10],[1060,420,90,26,11],[640,720,110,18,11.5],[60,560,90,16,10.5],[-300,740,95,18,10.5],[-820,520,115,26,11],[-640,90,62,30,10],[-930,-260,110,20,11]],lago:[60,60,300,300]},
neon:{nome:'Avenida Néon',mundo:'cidade',fechada:1,jeito:'Esquinas a noventa graus: trava, roda e sai',im:0,cr:[[.33,2.4,38]],bif:[[0.52,170,'turbo'],[0.41,170,'salto']],loop:[0.62,0.06],
 p:[[-700,-380,40,8,10],[-60,-380,34,8,9.5],[-60,-120,32,8,9.5],[420,-120,34,8,9.5],[420,-430,36,8,9.5],[900,-430,44,8,10],[900,340,46,18,9.5],[170,340,38,20,9],[170,-300,36,20,9],[-330,-300,34,18,9],[-330,240,36,8,9.5],[-700,240,46,8,10]]},
porto:{nome:'Porto à Meia-Noite',mundo:'cidade',on:[16,110],jeito:'Ziguezague entre contentores e uma ponte aberta',im:.03,cr:[[.9,2.6,42]],bif:[[0.79,160,'salto']],loop:[0.41,0.04],
 p:[[0,0,0,8,10],[640,0,52,8,9],[640,420,46,8,8.5],[900,420,60,8,8],[990,330,42,8,8],[1200,330,46,8,8],[1200,-60,70,14,9],[2300,-60,130,26,11],[2700,260,75,14,9],[2700,700,46,8,8.5],[3240,700,44,8,8.5],[3240,140,56,8,9],[4300,140,0,8,10.5]],pon:[[.51,560,'suspensa']],tun:[[.2,130]],mar:[[1790,-120,300]]}};
/* direção do sol medida em cada céu */
const SOL={kloofendal_48d_partly_cloudy_puresky:[.5546,.742,.3767],qwantani_late_afternoon_puresky:[.7634,.3268,.5572],snow_field_2_puresky:[.7,.3,.65],qwantani_night_puresky:[.35,.78,.45],kloofendal_43d_clear_puresky:[.5908,.6828,.4298]};

/* pernas compridas ganham curvas largas de um lado e do outro (T.on = [desvio, raio]); as pontes ficam direitas */
const ondula=T=>{if(!T.on)return T.p;const[A,R]=T.on,V=T.p,n=V.length,o=[],pon=!!T.pon;let q=1;for(let i=0;i<n;i++){o.push(V[i]);if(!T.fechada&&i===n-1)break;const a=V[i],b=V[(i+1)%n],E=Math.hypot(b[0]-a[0],b[1]-a[1]);if(E<400||pon&&E>1000)continue;const m=E>780?2:1,nx=-(b[1]-a[1])/E,nz=(b[0]-a[0])/E;for(let j=1;j<=m;j++){const f=m===1?.5:j/3+(j===1?-.02:.02),k=q*A*Math.min(1,E/560);q=-q;o.push([lerp(a[0],b[0],f)+nx*k,lerp(a[1],b[1],f)+nz*k,R,lerp(a[3],b[3],f),lerp(a[4],b[4],f)])}}return o};
export const mundoMu=m=>m==='neve'?.9:1;
const linha=T=>{const V=ondula(T),n=V.length,fe=!!T.fechada,X=[],Z=[],vs=[];let comp=0;const pt=(x,z)=>{if(X.length){const d=Math.hypot(x-X.at(-1),z-Z.at(-1));if(d<.01)return;comp+=d}X.push(x);Z.push(z)};
  if(!fe){pt(V[0][0],V[0][1]);vs.push([0,V[0][3],V[0][4]])}
  for(let i=fe?0:1;i<(fe?n:n-1);i++){const A=V[(i+n-1)%n],B=V[i],C=V[(i+1)%n],a=Math.hypot(B[0]-A[0],B[1]-A[1]),c=Math.hypot(C[0]-B[0],C[1]-B[1]),u=[(B[0]-A[0])/a,(B[1]-A[1])/a],v=[(C[0]-B[0])/c,(C[1]-B[1])/c],th=Math.atan2(u[0]*v[1]-u[1]*v[0],u[0]*v[0]+u[1]*v[1]),t=Math.min(B[2]*Math.tan(Math.abs(th)/2),a*.49,c*.49),R=t/Math.tan(Math.abs(th)/2),sg=Math.sign(th),x0=B[0]-u[0]*t,z0=B[1]-u[1]*t,ox=x0-u[1]*sg*R,oz=z0+u[0]*sg*R,k=Math.max(2,Math.ceil(Math.abs(th)*R/3));
    pt(x0,z0);const s0=comp;for(let j=1;j<=k;j++){const f=th*j/k,co=Math.cos(f),si=Math.sin(f),rx=x0-ox,rz=z0-oz;pt(ox+rx*co-rz*si,oz+rx*si+rz*co)}vs.push([(s0+comp)/2,B[3],B[4]])}
  if(fe)pt(X[0],Z[0]);else{pt(V[n-1][0],V[n-1][1]);vs.push([comp,V[n-1][3],V[n-1][4]])}
  /* reparte por igual e amacia: a direção muda aos poucos, como numa estrada a sério */
  const igual=(X,Z,ds)=>{const S=[0];for(let i=1;i<X.length;i++)S.push(S[i-1]+Math.hypot(X[i]-X[i-1],Z[i]-Z[i-1]));const L=S.at(-1),N=Math.round(L/ds),x=[],z=[];let k=0;for(let i=0;i<(fe?N:N+1);i++){const s=i*L/N;while(k<S.length-2&&S[k+1]<s)k++;const t=(s-S[k])/(S[k+1]-S[k]);x.push(lerp(X[k],X[k+1],t));z.push(lerp(Z[k],Z[k+1],t))}return{x,z,L}};
  const suave=(a,w,v)=>{for(;v--;){const b=a.slice(),n=a.length;for(let i=0;i<n;i++){let s=0,c=0;const m=fe?w:Math.min(w,i,n-1-i);for(let j=-m;j<=m;j++){s+=b[(i+j+n)%n];c++}a[i]=s/c}}return a};
  let q=igual(X,Z,2);suave(q.x,5,2);suave(q.z,5,2);if(fe){q.x.push(q.x[0]);q.z.push(q.z[0])}const L0=q.L;q=igual(q.x,q.z,2);const N=q.x.length,L=q.L,y=[],hw=[];
  /* altura: meia onda entre vértices, depois amaciada */
  for(let i=0;i<N;i++){const s=i/N*comp;let a=null,b=null;for(let j=0;j<vs.length;j++){if(vs[j][0]<=s)a=vs[j];else{b=vs[j];break}}if(fe){a=a||[vs.at(-1)[0]-comp,vs.at(-1)[1],vs.at(-1)[2]];b=b||[vs[0][0]+comp,vs[0][1],vs[0][2]]}else b=b||a;const u=b===a?0:(s-a[0])/(b[0]-a[0]);const m=lerp(u,u*u*(3-2*u),.6);y.push(lerp(a[1],b[1],m));hw.push(lerp(a[2]||HW,b[2]||HW,m))}suave(y,16,2);suave(hw,12,1);
  return{x:q.x,y,z:q.z,hw,L,N}};

export function pista(id){const T=PISTAS[id],fe=!!T.fechada,{x:X,y:Y,z:Z,hw:HB,L,N}=linha(T),DS=L/N,CX=[],CZ=[];
  for(let i=0;i<N;i++){const a=fe?(i+N-1)%N:Math.max(0,i-1),b=fe?(i+1)%N:Math.min(N-1,i+1),x=X[b]-X[a],z=Z[b]-Z[a],l=Math.hypot(x,z);CX.push(x/l);CZ.push(z/l)}
  const P=X.map((x,i)=>[x,Y[i],Z[i],CX[i],CZ[i]]),HWs=Float32Array.from(HB),IN=new Float32Array(N),BO=1.6;
  const at=(s,d=0,o={})=>{s=((s%L)+L)%L;const f=s/DS,i=Math.min(N-1,Math.floor(f)),t=f-i,a=P[i],b=P[fe?(i+1)%N:Math.min(N-1,i+1)];let c=lerp(a[3],b[3],t),z=lerp(a[4],b[4],t);const l=Math.hypot(c,z);c/=l;z/=l;o.x=lerp(a[0],b[0],t)-z*d;const e=lerp(HWs[i],HWs[fe?(i+1)%N:Math.min(N-1,i+1)],t)+BO;o.y=lerp(a[1],b[1],t)-lerp(IN[i],IN[fe?(i+1)%N:Math.min(N-1,i+1)],t)*(d<-e?-e:d>e?e:d);o.z=lerp(a[2],b[2],t)+c*d;o.c=c;o.s=z;o.a=Math.atan2(z,c);return o};
  const lim=s=>fe?s:cl(s,0,L-.01),A1={},A2={},curv=s=>{at(lim(s-6),0,A1);at(lim(s+6),0,A2);return(A1.c*A2.s-A1.s*A2.c)/12},rel=(a,b)=>((a-b+L*1.5)%L)-L/2;
  /* pior curva entre s-a e s+b */
  const KV=new Float32Array(N);for(let i=0;i<N;i++)KV[i]=Math.abs(curv(i*DS));const curvaMax=(s,a,b)=>{let m=0;for(let q=s-a;q<=s+b;q+=4)m=Math.max(m,KV[Math.floor((((q%L)+L)%L)/DS)%N]);return m};
  const recto=(f,a,b,fo=.05)=>{let m=9,r=f*L;for(let q=f*L-fo*L;q<=f*L+fo*L;q+=4){const k=curvaMax(q,a,b)+Math.abs(q-f*L)*1e-7;if(k<m){m=k;r=q}}return r};
  /* inclinação das curvas: segue a curvatura, com entrada e saída graduais (>0 = lado direito mais baixo) */
  if(T.im){const c=new Float32Array(N);for(let i=0;i<N;i++)c[i]=cl(curv(i*DS)*95,-1,1)*T.im;for(let i=0;i<N;i++){let s=0;for(let j=-14;j<=14;j++)s+=c[fe?(i+j+N)%N:cl(i+j,0,N-1)];IN[i]=s/29}}
  /* lombas: na reta mais próxima, somadas à altura */
  const lombas=(T.cr||[]).map(([f,h,l])=>{const s=recto(f,l+25,l+35,.045);for(let i=0;i<N;i++){let g=i*DS-s;if(fe)g=((g+L*1.5)%L)-L/2;if(Math.abs(g)<l){const y=h*.5*(1+Math.cos(Math.PI*g/l));P[i][1]+=y;Y[i]+=y}}return{s,h,l}});
  /* vizinhança: outras passagens da estrada perto deste ponto */
  const CE=32,GR=new Map(),ch=(x,z)=>Math.floor(x/CE)+','+Math.floor(z/CE);for(let i=0;i<N;i++){const k=ch(X[i],Z[i]);(GR.get(k)||GR.set(k,[]).get(k)).push(i)}
  const perto=(x,z,r)=>{const o=[],n=Math.ceil(r/CE),a=Math.floor(x/CE),b=Math.floor(z/CE);for(let i=-n;i<=n;i++)for(let j=-n;j<=n;j++)for(const k of GR.get((a+i)+','+(b+j))||[])if((X[k]-x)**2+(Z[k]-z)**2<r*r)o.push(k);return o};
  const dist=(x,z,mx=96)=>{let m=mx*mx;for(const k of perto(x,z,mx))m=Math.min(m,Math.hypot(X[k]-x,Z[k]-z)-HWs[k]+HW);return m===mx*mx?mx:Math.max(0,m)};
  /* pontes marcadas + viadutos onde a pista passa por cima de si própria */
  const ar=new Uint8Array(N),pontes=[],cruz=[];const marca=(a,b)=>{for(let q=a;q<=b;q+=DS)ar[Math.floor((((q%L)+L)%L)/DS)%N]=1};
  for(const[f,l,tipo]of T.pon||[]){const s=recto(f,l/2,l/2,.03);pontes.push({s:s-l/2,l,tipo:tipo||'viaduto'})}
  const lacunas=(T.lac||[]).map(f=>{const s=recto(f,170,150,.06);return{s,l:26}});
  {const alto=new Uint8Array(N);for(let i=0;i<N;i++)for(const k of perto(X[i],Z[i],30)){const d=Math.abs(rel(i*DS,k*DS));if(d>140&&Y[i]>Y[k]+4){alto[i]=1;if((X[k]-X[i])**2+(Z[k]-Z[i])**2<4&&!cruz.some(q=>Math.abs(rel(q.s,i*DS))<60))cruz.push({s:i*DS,b:k*DS,h:Y[i]-Y[k]})}}
   let i0=0;while(alto[i0]&&i0<N)i0++;for(let k=0,a=-1;k<=N;k++){const i=(i0+k)%N,v=k<N&&alto[i];if(v&&a<0)a=k;if(!v&&a>=0){pontes.push({s:((i0+a)*DS-8+L)%L,l:(k-a)*DS+16,tipo:'viaduto',cima:1});a=-1}}}
  for(const p of pontes)marca(p.s,p.s+p.l);for(const q of lacunas)marca(q.s-6,q.s+q.l+6);
  const tuneis=(T.tun||[]).map(([f,l])=>({s:recto(f,l/2,l/2,.05)-l/2,l}));
  const em=(l,s,a=0,b=a)=>l.find(q=>{const g=rel(s,q.s);return g>-a&&g<q.l+b});
  /* perfil de velocidade: o máximo em cada ponto com a mesma aderência do jogador, já a contar com a travagem antes da curva */
  const amostra=(A,s)=>{s=fe?((s%L)+L)%L:cl(s,0,L-.01);const f=s/DS,i=Math.min(N-1,Math.floor(f)),j=fe?(i+1)%N:Math.min(N-1,i+1);return lerp(A[i],A[j],f-i)},hw=s=>amostra(HWs,s),inc=s=>amostra(IN,s);
  /* o nível pode alargar um troço (ilhas, loopings); `reponha` volta à largura da pista */
  const alarga=(s,l,m,tr=50)=>{for(let q=-tr;q<=l+tr;q+=DS/2){const i=Math.floor((((s+q)%L+L)%L)/DS)%N,u=q<0?ss(-tr,0,q):q>l?ss(l+tr,l,q):1;HWs[i]=Math.max(HWs[i],lerp(HB[i],m,u))}},reponha=()=>HWs.set(HB);
  /* aceleração vertical da estrada por m² de velocidade: negativa no alto de uma lomba */
  const ydd=s=>{at(lim(s-5),0,A1);const a=A1.y;at(lim(s),0,A1);const b=A1.y;at(lim(s+5),0,A1);return(a+A1.y-2*b)/25};
  const decl=s=>{at(lim(s-4),0,A1);at(lim(s+4),0,A2);return(A2.y-A1.y)/8},PV={};
  const perfil=(mu=1,tipo='carro')=>{const c=mu.toFixed(2)+tipo,V=PV[c]||(PV[c]=(()=>{const v=new Float32Array(N);for(let i=0;i<N;i++){let k=0,n=0;for(let j=-9;j<=9;j++){k+=curv(lim((i+j)*DS));n++}k/=n;v[i]=vCurva(k*.88,mu,inc(i*DS)*Math.sign(k),tipo)}
    for(let p=0;p<(fe?2:1);p++)for(let i=N-1;i>=0;i--){const j=(i+1)%N;if(!fe&&i===N-1)continue;v[i]=Math.min(v[i],Math.sqrt(v[j]*v[j]+2*24*Math.min(1,.35+mu*.65)*DS))}return v})());return s=>V[Math.floor((((s%L)+L)%L)/DS)%N]};
  /* curvas onde é preciso travar: ponto de travagem, sentido, velocidade e gravidade 1–3 */
  const curvas=(()=>{const V=perfil(mundoMu(T.mundo)),o=[];let i=0,n=Math.ceil(L/4);const v=j=>V(j*4%L);for(let j=1;j<n;j++){if(v(j)<=v(j-1)+1e-6||v(j-2+n)<v(j-1)-1e-6)continue;/* mínimo local */let a=j-1;const vm=v(a);if(vm>64)continue;let b=a;while(b>a-60&&v(b-1+n)>v(b+n)-.01&&v(b+n)<76)b--;const s=a*4;if(o.length&&s-o.at(-1).s<60&&Math.sign(curv(s))===o.at(-1).dir)continue;o.push({s,trava:((b*4)%L+L)%L,dir:Math.sign(curv(s))||1,v:vm,nivel:vm<40?3:vm<53?2:1})}return o})();
  return{id,curvas,hw,inc,decl,ydd,alarga,reponha,lombas,bifs:[],HWs,IN,jeito:T.jeito,perfil,nome:T.nome,mundo:T.mundo,fechada:fe,T,L,N,DS,P,at,curv,rel,curvaMax,recto,perto,dist,pontes,cruz,lacunas,tuneis,em,ar,sol:SOL,partida:fe?0:110,chegada:fe?L:L-190}}

/* ─ relevo: junto à estrada segue a estrada, ao longe é do mundo ─ */
export function relevo(M){const{T,P,N,L,mundo,at}=M,C=8;let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(const p of P){x0=Math.min(x0,p[0]);x1=Math.max(x1,p[0]);z0=Math.min(z0,p[2]);z1=Math.max(z1,p[2])}const caixa=[x0,x1,z0,z1],MG=336;
  x0=Math.floor((x0-MG)/128)*128;z0=Math.floor((z0-MG)/128)*128;const nx=Math.ceil((x1+MG-x0)/128)*16+1,nz=Math.ceil((z1+MG-z0)/128)*16+1;
  /* base: alturas da estrada esticadas para longe */
  const BC=64,B0=x0-1500,B1=z0-1500,bn=Math.ceil((nx*C+3000)/BC)+2,bm=Math.ceil((nz*C+3000)/BC)+2,BA=new Float32Array(bn*bm),am=[];for(let i=0;i<N;i+=14)if(!M.ar[i])am.push(P[i]);for(let j=0;j<bm;j++)for(let i=0;i<bn;i++){const x=B0+i*BC,z=B1+j*BC;let s=0,t=0;for(const p of am){const d=(p[0]-x)**2+(p[2]-z)**2+900,w=1/(d*d);s+=w;t+=w*p[1]}BA[j*bn+i]=t/s}
  const base=(x,z)=>{const u=cl((x-B0)/BC,0,bn-1.001),v=cl((z-B1)/BC,0,bm-1.001),i=Math.floor(u),j=Math.floor(v),a=u-i,b=v-j,k=j*bn+i;return lerp(lerp(BA[k],BA[k+1],a),lerp(BA[k+bn],BA[k+bn+1],a),b)};
  const DB=new Float32Array(bn*bm);for(let j=0;j<bm;j++)for(let i=0;i<bn;i++){const x=B0+i*BC,z=B1+j*BC;let m=1e9;for(let q=0;q<N;q+=12){const d=(P[q][0]-x)**2+(P[q][2]-z)**2;if(d<m)m=d}DB[j*bn+i]=Math.sqrt(m)}
  const longeD=(x,z)=>{const u=cl((x-B0)/BC,0,bn-1.001),v=cl((z-B1)/BC,0,bm-1.001),i=Math.floor(u),j=Math.floor(v),a=u-i,b=v-j,k=j*bn+i;return lerp(lerp(DB[k],DB[k+1],a),lerp(DB[k+bn],DB[k+bn+1],a),b)};
  /* costa: a linha de água acompanha a estrada, do lado esquerdo */
  let zc=null;if(mundo==='costa'&&!T.ilha){const n=Math.ceil((caixa[1]-caixa[0])/40)+1,m=Array(n).fill(1e9);for(const p of P){const i=Math.round((p[0]-caixa[0])/40);m[i]=Math.min(m[i],p[2])}for(let i=0;i<n;i++)if(m[i]>1e8)m[i]=m[i-1]??0;const a=m.map((_,i)=>Math.min(...m.slice(Math.max(0,i-3),i+4))-44),b=a.map((_,i)=>{const q=a.slice(Math.max(0,i-2),i+3);return q.reduce((x,y)=>x+y,0)/q.length});zc=x=>{const u=cl((x-caixa[0])/40,0,n-1.001),i=Math.floor(u);return lerp(b[i],b[i+1],u-i)+(fbm(x/70,3)-.5)*26}}
  const cxM=(caixa[0]+caixa[1])/2,czM=(caixa[2]+caixa[3])/2;
  const dentro=(x,z)=>{let d=false;const n=T.p.length;for(let i=0,j=n-1;i<n;j=i++){const a=T.p[i],b=T.p[j];if((a[1]>z)!==(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])d=!d}return d};
  /* vales por baixo de pontes e saltos: um corte atravessado à estrada */
  const VA=[];for(const p of M.pontes)if(!p.cima&&p.tipo==='viaduto'){const e=at(p.s+p.l/2);VA.push({x:e.x,z:e.z,c:e.c,s:e.s,y:e.y,m:p.l/2,f:30})}for(const q of M.lacunas){const e=at(q.s+q.l/2);VA.push({x:e.x,z:e.z,c:e.c,s:e.s,y:e.y,m:q.l/2+7,f:34,lac:1})}
  const vale=(x,z,h)=>{for(const v of VA){const dx=x-v.x,dz=z-v.z,u=Math.abs(dx*v.c+dz*v.s+(fbm(x/50+7,z/50,2)-.5)*(v.lac?0:24)),w=Math.abs(-dx*v.s+dz*v.c);if(w>620||u>v.m+70)continue;const k=ss(v.m+(v.lac?9:26),v.m-(v.lac?7:14),u)*ss(620,420,w);h=lerp(h,Math.min(h,v.y-v.f),k)}return h};
  /* cada túnel atravessa um monte a sério */
  const TU=[];for(const q of M.tuneis)for(let s=q.s+18;s<q.s+q.l-10;s+=24){const e=at(s);TU.push([e.x,e.z,e.y])}
  const nat=(x,z,d)=>{let h=nat0(x,z,d);for(const t of TU){const q=Math.hypot(x-t[0],z-t[1]);if(q<210)h=Math.max(h,lerp(h,t[2]+15+22*fbm(x/52+3,z/52,3),ss(205,70,q)))}return h};
  const nat0=(x,z,d)=>{const b=base(x,z);let h;
    if(mundo==='costa'){const morro=ss(120,520,d)*150*Math.max(0,fbm(x/330+9,z/330+4,4)-.3);if(T.ilha){if(dentro(x,z)){const r=Math.hypot(x-cxM*1-20,z-czM-10);h=b+ss(24,60,d)*(5+12*fbm(x/60,z/60))+190*Math.exp(-((r/210)**2))-70*Math.exp(-((r/62)**2))+ss(60,200,d)*30*fbm(x/110,z/110,4)}else h=lerp(b+4*fbm(x/40,z/40),-9,ss(26,74+24*fbm(x/90,z/90,2),d))-ss(80,300,d)*8}
      else{const u=z-zc(x);h=u<0?Math.max(-16,-1.2+u*.2):lerp(-1.2,b,ss(0,34,u));if(u>20){const e=ss(.4,.58,fbm(x/150+3,2.5,2));h+=ss(44,74,u)*(4+20*e+10*fbm(x/38,z/38))+morro*ss(60,200,u)}}
      for(const[mx,mz,r]of T.mar||[]){const q=Math.hypot(x-mx,(z-mz)*1.0)/r+(fbm(x/80,z/80,2)-.5)*.16;h=lerp(h,-11,ss(1,.84,q))}}
    else if(mundo==='serra')h=b-2+(fbm(x/45,z/45)-.4)*9*ss(20,70,d)+ss(40,460,d)*150*Math.max(-.12,fbm(x/360+2,z/360+8,4)-.4)+ss(500,1300,d)*110*fbm(x/600,z/600);
    else if(mundo==='deserto'){const n=fbm(x/170+M.id.length,z/170,3)+(fbm(x/26,z/26,2)-.5)*.05,lo=ss(22,34,d);h=b+(fbm(x/75,z/75)-.45)*8*ss(20,60,d)+lo*(ss(.53,.565,n)*24+ss(.6,.63,n)*24+ss(.67,.7,n)*30)+ss(500,1300,d)*ss(.45,.6,fbm(x/420,z/420))*120}
    else if(mundo==='neve'){const r=1-Math.abs(fbm(x/300+4,z/300+1,4)*2-1);h=b+(fbm(x/42,z/42)-.45)*10*ss(20,60,d)+ss(50,520,d)*210*Math.max(0,r*r-.45)+ss(420,1200,d)*170*fbm(x/420,z/420,4);if(T.lago){const[a,c,rx,rz]=T.lago,q=Math.hypot((x-a)/rx,(z-c)/rz)+(fbm(x/70,z/70,2)-.5)*.2;h=lerp(h,Math.min(h,8.5),ss(1.15,.95,q))}}
    else{h=Math.min(b,8)-.4;for(const[mx,mz,r]of T.mar||[]){const q=Math.abs(x-mx)/r+(Math.abs(z-mz)>900?1:0);h=lerp(h,-9,ss(1.02,.96,q))}}
    return vale(x,z,h)};
  const LG={costa:52,serra:84,deserto:44,neve:78,cidade:60}[mundo];
  /* grelha perto da estrada: média pesada das passagens próximas */
  const NN=nx*nz,D=new Float32Array(NN).fill(300),DA=new Float32Array(NN).fill(300),W=new Float32Array(NN),Q=new Float32Array(NN),H=new Float32Array(NN),RA=300;
  for(let i=0;i<N;i+=2){const p=P[i],cheia=i%12===0,r=cheia?RA:92,a0=Math.max(0,Math.ceil((p[0]-r-x0)/C)),a1=Math.min(nx-1,Math.floor((p[0]+r-x0)/C)),b0=Math.max(0,Math.ceil((p[2]-r-z0)/C)),b1=Math.min(nz-1,Math.floor((p[2]+r-z0)/C)),so=M.ar[i];for(let b=b0;b<=b1;b++)for(let a=a0;a<=a1;a++){const d2=(x0+a*C-p[0])**2+(z0+b*C-p[2])**2;if(d2>r*r)continue;const k=b*nx+a,dx=x0+a*C-p[0],dz=z0+b*C-p[2],d=Math.max(0,Math.sqrt(d2)-M.HWs[i]+HW);if(d<DA[k])DA[k]=d;if(so)continue;if(d<D[k])D[k]=d;const w=1/(d2+6)**3,la=dz*p[3]-dx*p[4],e=M.HWs[i]+1.6;W[k]+=w;Q[k]+=w*(p[1]-M.IN[i]*cl(la,-e,e))}}
  for(let k=0;k<NN;k++){const x=x0+k%nx*C,z=z0+Math.floor(k/nx)*C;if(D[k]>=280)D[k]=lerp(D[k],Math.max(280,longeD(x,z)),1);const n=nat(x,z,D[k]),t=ss(20,LG,D[k]);H[k]=t<1&&W[k]?lerp(Q[k]/W[k]-.48,n,t):n;/* o vazio dos saltos: o desfiladeiro corta mesmo a estrada */for(const v of VA)if(v.lac){const dx=x-v.x,dz=z-v.z,w=Math.abs(-dx*v.s+dz*v.c);if(w<90){const u=Math.abs(dx*v.c+dz*v.s),lim=lerp(15,20+8*fbm(x/19,z/19,2),ss(12,40,w));if(u<lim)H[k]=Math.min(H[k],v.y-v.f+3*fbm(x/14,z/14,2))}}}
  const alt=(x,z)=>{const u=(x-x0)/C,v=(z-z0)/C;if(u<0||v<0||u>=nx-1||v>=nz-1)return nat(x,z,longeD(x,z));const i=Math.floor(u),j=Math.floor(v),a=u-i,b=v-j,k=j*nx+i;/* mesmos triângulos da malha */return a+b<=1?H[k]+(H[k+1]-H[k])*a+(H[k+nx]-H[k])*b:H[k+nx+1]+(H[k+nx]-H[k+nx+1])*(1-a)+(H[k+1]-H[k+nx+1])*(1-b)};
  return{x0,z0,nx,nz,C,H,D,DA,alt,longeD,nat,base,caixa,VA,mar:mundo==='costa'||!!T.mar,dentro}}
