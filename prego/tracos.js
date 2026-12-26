/* Prego a Fundo — traçados e relevo, sem gráficos.
   Cada pista é uma linha de vértices [x, z, raio da curva, altura]; o jogo arredonda, mede e marca pontes, túneis e saltos. */
const cl=(x,a,b)=>x<a?a:x>b?b:x,lerp=(a,b,t)=>a+(b-a)*t,ss=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const hash=(i,j)=>{const s=Math.sin(i*127.1+j*311.7)*43758.5453;return s-Math.floor(s)},vn=(x,z)=>{const i=Math.floor(x),j=Math.floor(z),u=x-i,v=z-j,a=u*u*(3-2*u),b=v*v*(3-2*v);return lerp(lerp(hash(i,j),hash(i+1,j),a),lerp(hash(i,j+1),hash(i+1,j+1),a),b)};
export const fbm=(x,z,o=3)=>{let s=0,a=.5,t=0;for(;o--;){s+=vn(x,z)*a;t+=a;a*=.5;x=x*2.03+5;z=z*2.03+9}return s/t};
export const semente=n=>{let s=(n*48271+11)%2147483647||7;return()=>(s=s*16807%2147483647)/2147483647};
export const HW=8;
export const MUNDOS={costa:'Costa',serra:'Serra',deserto:'Deserto',neve:'Neve',cidade:'Cidade'};
/* tun e pon: [fração do percurso, comprimento]; lac: frações com salto sobre o vazio */
export const PISTAS={
falesia:{nome:'Estrada da Falésia',mundo:'costa',p:[[0,0,0,12],[420,-50,160,10],[800,190,130,18],[1250,170,170,26],[1500,-130,110,20],[1950,-170,190,11],[2300,170,120,17],[2850,240,210,30],[3250,-70,130,24],[3850,-130,230,12],[4250,170,110,15],[4700,60,120,22],[5400,130,0,16]],tun:[[.63,150]]},
ilha:{nome:'Ilha do Vulcão',mundo:'costa',fechada:1,ilha:1,p:[[0,-470,260,9],[430,-560,150,10],[830,-260,120,18],[520,-40,95,26],[760,330,130,20],[430,640,140,10],[90,360,100,14],[-330,690,130,9],[-760,420,150,12],[-560,60,120,24],[-880,-300,130,16],[-480,-420,150,9]]},
baia:{nome:'Ponte da Baía',mundo:'costa',p:[[0,120,0,12],[520,60,170,12],[860,260,120,20],[1280,120,150,24],[1560,-190,140,24],[2760,-230,180,24],[3080,60,130,18],[2920,430,110,26],[3300,660,140,34],[3820,440,150,22],[4250,560,170,14],[4850,430,0,12]],pon:[[.41,820,'suspensa']],mar:[[2160,-210,520]]},
eolicas:{nome:'Serra das Eólicas',mundo:'serra',fechada:1,p:[[-760,-330,160,20],[-260,-440,130,13],[250,330,150,14],[720,370,130,24],[960,0,150,34],[660,-420,130,34],[250,-330,120,30],[-250,330,140,30],[-700,430,140,34],[-1010,40,170,28]]},
vale:{nome:'Vale dos Moinhos',mundo:'serra',p:[[0,0,0,30],[600,40,200,34],[900,400,120,42],[1350,420,110,46],[1450,-40,100,40],[1900,-260,170,38],[2800,-220,220,38],[3150,160,130,46],[2900,560,100,56],[3300,860,110,62],[3750,560,130,54],[4200,700,180,44],[4900,640,0,40]],pon:[[.485,300]],tun:[[.2,150],[.86,170]]},
nacional:{nome:'Nacional 9',mundo:'serra',p:[[0,0,0,20],[900,-120,300,26],[1500,300,220,36],[2300,260,260,30],[2700,-260,160,24],[3300,-420,200,34],[3700,60,150,44],[3350,520,120,52],[3800,960,140,58],[4600,820,240,46],[5000,360,170,36],[5700,300,260,28],[6300,640,220,24],[7300,560,0,20]],pon:[[.33,240]],tun:[[.69,190]]},
desfiladeiro:{nome:'Desfiladeiro Vermelho',mundo:'deserto',p:[[0,0,0,30],[1100,80,240,30],[1500,-300,130,38],[2050,-280,150,46],[2300,140,120,44],[2900,260,180,36],[3900,200,220,34],[4300,-240,130,42],[4050,-640,100,50],[4600,-940,140,44],[5300,-760,200,34],[6100,-800,0,30]],lac:[.115,.57]},
mesas:{nome:'Anel das Mesas',mundo:'deserto',fechada:1,p:[[-900,-120,62,20],[-820,-330,62,20],[760,-360,170,24],[1010,20,130,34],[620,190,70,38],[760,470,110,34],[180,560,130,26],[-60,170,90,30],[-460,130,80,26],[-620,-90,70,22]]},
lobo:{nome:'Passo do Lobo',mundo:'neve',p:[[0,0,0,12],[760,-20,66,34],[770,140,66,44],[40,170,66,78],[30,330,66,88],[720,360,66,120],[730,520,66,130],[260,600,120,146],[-140,900,150,150],[-760,960,170,136],[-1200,640,130,116],[-1900,700,180,96],[-2600,560,0,84]],tun:[[.63,150]]},
lago:{nome:'Lago Gelado',mundo:'neve',fechada:1,p:[[-520,-560,150,16],[60,-430,110,18],[420,-640,130,22],[900,-420,140,30],[820,60,90,34],[1060,420,120,28],[640,720,130,20],[60,560,110,16],[-300,740,120,18],[-820,520,140,24],[-640,90,80,28],[-930,-260,140,22]],lago:[60,60,300,300]},
neon:{nome:'Avenida Néon',mundo:'cidade',fechada:1,p:[[-700,-380,56,8],[-60,-380,56,8],[-60,-120,52,8],[420,-120,52,8],[420,-430,56,8],[900,-430,60,8],[900,340,60,17],[170,340,60,19],[170,-300,56,19],[-330,-300,56,17],[-330,240,56,8],[-700,240,60,8]]},
porto:{nome:'Porto à Meia-Noite',mundo:'cidade',p:[[0,0,0,8],[640,0,70,8],[640,420,70,8],[1200,420,80,8],[1200,-60,80,12],[2300,-60,150,24],[2700,260,90,14],[2700,700,64,8],[3240,700,64,8],[3240,140,70,8],[4300,140,0,8]],pon:[[.51,560,'suspensa']],tun:[[.2,130]],mar:[[1790,-120,300]]}};
/* direção do sol medida em cada céu */
const SOL={kloofendal_48d_partly_cloudy_puresky:[.5546,.742,.3767],qwantani_late_afternoon_puresky:[.7634,.3268,.5572],snow_field_2_puresky:[.7,.3,.65],qwantani_night_puresky:[.35,.78,.45],kloofendal_43d_clear_puresky:[.5908,.6828,.4298]};

const linha=T=>{const V=T.p,n=V.length,fe=!!T.fechada,X=[],Z=[],vs=[];let comp=0;const pt=(x,z)=>{if(X.length){const d=Math.hypot(x-X.at(-1),z-Z.at(-1));if(d<.01)return;comp+=d}X.push(x);Z.push(z)};
  if(!fe){pt(V[0][0],V[0][1]);vs.push([0,V[0][3]])}
  for(let i=fe?0:1;i<(fe?n:n-1);i++){const A=V[(i+n-1)%n],B=V[i],C=V[(i+1)%n],a=Math.hypot(B[0]-A[0],B[1]-A[1]),c=Math.hypot(C[0]-B[0],C[1]-B[1]),u=[(B[0]-A[0])/a,(B[1]-A[1])/a],v=[(C[0]-B[0])/c,(C[1]-B[1])/c],th=Math.atan2(u[0]*v[1]-u[1]*v[0],u[0]*v[0]+u[1]*v[1]),t=Math.min(B[2]*Math.tan(Math.abs(th)/2),a*.49,c*.49),R=t/Math.tan(Math.abs(th)/2),sg=Math.sign(th),x0=B[0]-u[0]*t,z0=B[1]-u[1]*t,ox=x0-u[1]*sg*R,oz=z0+u[0]*sg*R,k=Math.max(2,Math.ceil(Math.abs(th)*R/3));
    pt(x0,z0);const s0=comp;for(let j=1;j<=k;j++){const f=th*j/k,co=Math.cos(f),si=Math.sin(f),rx=x0-ox,rz=z0-oz;pt(ox+rx*co-rz*si,oz+rx*si+rz*co)}vs.push([(s0+comp)/2,B[3]])}
  if(fe)pt(X[0],Z[0]);else{pt(V[n-1][0],V[n-1][1]);vs.push([comp,V[n-1][3]])}
  /* reparte por igual e amacia: a direção muda aos poucos, como numa estrada a sério */
  const igual=(X,Z,ds)=>{const S=[0];for(let i=1;i<X.length;i++)S.push(S[i-1]+Math.hypot(X[i]-X[i-1],Z[i]-Z[i-1]));const L=S.at(-1),N=Math.round(L/ds),x=[],z=[];let k=0;for(let i=0;i<(fe?N:N+1);i++){const s=i*L/N;while(k<S.length-2&&S[k+1]<s)k++;const t=(s-S[k])/(S[k+1]-S[k]);x.push(lerp(X[k],X[k+1],t));z.push(lerp(Z[k],Z[k+1],t))}return{x,z,L}};
  const suave=(a,w,v)=>{for(;v--;){const b=a.slice(),n=a.length;for(let i=0;i<n;i++){let s=0,c=0;const m=fe?w:Math.min(w,i,n-1-i);for(let j=-m;j<=m;j++){s+=b[(i+j+n)%n];c++}a[i]=s/c}}return a};
  let q=igual(X,Z,2);suave(q.x,5,2);suave(q.z,5,2);if(fe){q.x.push(q.x[0]);q.z.push(q.z[0])}const L0=q.L;q=igual(q.x,q.z,2);const N=q.x.length,L=q.L,y=[];
  /* altura: meia onda entre vértices, depois amaciada */
  for(let i=0;i<N;i++){const s=i/N*comp;let a=null,b=null;for(let j=0;j<vs.length;j++){if(vs[j][0]<=s)a=vs[j];else{b=vs[j];break}}if(fe){a=a||[vs.at(-1)[0]-comp,vs.at(-1)[1]];b=b||[vs[0][0]+comp,vs[0][1]]}else b=b||a;const u=b===a?0:(s-a[0])/(b[0]-a[0]);y.push(lerp(a[1],b[1],lerp(u,u*u*(3-2*u),.6)))}suave(y,22,2);
  return{x:q.x,y,z:q.z,L,N}};

export function pista(id){const T=PISTAS[id],fe=!!T.fechada,{x:X,y:Y,z:Z,L,N}=linha(T),DS=L/N,CX=[],CZ=[];
  for(let i=0;i<N;i++){const a=fe?(i+N-1)%N:Math.max(0,i-1),b=fe?(i+1)%N:Math.min(N-1,i+1),x=X[b]-X[a],z=Z[b]-Z[a],l=Math.hypot(x,z);CX.push(x/l);CZ.push(z/l)}
  const P=X.map((x,i)=>[x,Y[i],Z[i],CX[i],CZ[i]]);
  const at=(s,d=0,o={})=>{s=((s%L)+L)%L;const f=s/DS,i=Math.min(N-1,Math.floor(f)),t=f-i,a=P[i],b=P[fe?(i+1)%N:Math.min(N-1,i+1)];let c=lerp(a[3],b[3],t),z=lerp(a[4],b[4],t);const l=Math.hypot(c,z);c/=l;z/=l;o.x=lerp(a[0],b[0],t)-z*d;o.y=lerp(a[1],b[1],t);o.z=lerp(a[2],b[2],t)+c*d;o.c=c;o.s=z;o.a=Math.atan2(z,c);return o};
  const lim=s=>fe?s:cl(s,0,L-.01),A1={},A2={},curv=s=>{at(lim(s-6),0,A1);at(lim(s+6),0,A2);return(A1.c*A2.s-A1.s*A2.c)/12},rel=(a,b)=>((a-b+L*1.5)%L)-L/2;
  /* pior curva entre s-a e s+b */
  const KV=new Float32Array(N);for(let i=0;i<N;i++)KV[i]=Math.abs(curv(i*DS));const curvaMax=(s,a,b)=>{let m=0;for(let q=s-a;q<=s+b;q+=4)m=Math.max(m,KV[Math.floor((((q%L)+L)%L)/DS)%N]);return m};
  const recto=(f,a,b,fo=.05)=>{let m=9,r=f*L;for(let q=f*L-fo*L;q<=f*L+fo*L;q+=4){const k=curvaMax(q,a,b)+Math.abs(q-f*L)*1e-7;if(k<m){m=k;r=q}}return r};
  /* vizinhança: outras passagens da estrada perto deste ponto */
  const CE=32,GR=new Map(),ch=(x,z)=>Math.floor(x/CE)+','+Math.floor(z/CE);for(let i=0;i<N;i++){const k=ch(X[i],Z[i]);(GR.get(k)||GR.set(k,[]).get(k)).push(i)}
  const perto=(x,z,r)=>{const o=[],n=Math.ceil(r/CE),a=Math.floor(x/CE),b=Math.floor(z/CE);for(let i=-n;i<=n;i++)for(let j=-n;j<=n;j++)for(const k of GR.get((a+i)+','+(b+j))||[])if((X[k]-x)**2+(Z[k]-z)**2<r*r)o.push(k);return o};
  const dist=(x,z,mx=96)=>{let m=mx*mx;for(const k of perto(x,z,mx))m=Math.min(m,(X[k]-x)**2+(Z[k]-z)**2);return Math.sqrt(m)};
  /* pontes marcadas + viadutos onde a pista passa por cima de si própria */
  const ar=new Uint8Array(N),pontes=[],cruz=[];const marca=(a,b)=>{for(let q=a;q<=b;q+=DS)ar[Math.floor((((q%L)+L)%L)/DS)%N]=1};
  for(const[f,l,tipo]of T.pon||[]){const s=recto(f,l/2,l/2,.03);pontes.push({s:s-l/2,l,tipo:tipo||'viaduto'})}
  const lacunas=(T.lac||[]).map(f=>{const s=recto(f,170,150,.06);return{s,l:26}});
  {const alto=new Uint8Array(N);for(let i=0;i<N;i++)for(const k of perto(X[i],Z[i],30)){const d=Math.abs(rel(i*DS,k*DS));if(d>140&&Y[i]>Y[k]+4){alto[i]=1;if((X[k]-X[i])**2+(Z[k]-Z[i])**2<4&&!cruz.some(q=>Math.abs(rel(q.s,i*DS))<60))cruz.push({s:i*DS,b:k*DS,h:Y[i]-Y[k]})}}
   let i0=0;while(alto[i0]&&i0<N)i0++;for(let k=0,a=-1;k<=N;k++){const i=(i0+k)%N,v=k<N&&alto[i];if(v&&a<0)a=k;if(!v&&a>=0){pontes.push({s:((i0+a)*DS-8+L)%L,l:(k-a)*DS+16,tipo:'viaduto',cima:1});a=-1}}}
  for(const p of pontes)marca(p.s,p.s+p.l);for(const q of lacunas)marca(q.s-6,q.s+q.l+6);
  const tuneis=(T.tun||[]).map(([f,l])=>({s:recto(f,l/2,l/2,.05)-l/2,l}));
  const em=(l,s,a=0,b=a)=>l.find(q=>{const g=rel(s,q.s);return g>-a&&g<q.l+b});
  return{id,nome:T.nome,mundo:T.mundo,fechada:fe,T,L,N,DS,P,at,curv,rel,curvaMax,recto,perto,dist,pontes,cruz,lacunas,tuneis,em,ar,sol:SOL,partida:fe?0:110,chegada:fe?L:L-190}}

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
  for(let i=0;i<N;i+=2){const p=P[i],cheia=i%12===0,r=cheia?RA:92,a0=Math.max(0,Math.ceil((p[0]-r-x0)/C)),a1=Math.min(nx-1,Math.floor((p[0]+r-x0)/C)),b0=Math.max(0,Math.ceil((p[2]-r-z0)/C)),b1=Math.min(nz-1,Math.floor((p[2]+r-z0)/C)),so=M.ar[i];for(let b=b0;b<=b1;b++)for(let a=a0;a<=a1;a++){const d2=(x0+a*C-p[0])**2+(z0+b*C-p[2])**2;if(d2>r*r)continue;const k=b*nx+a,d=Math.sqrt(d2);if(d<DA[k])DA[k]=d;if(so)continue;if(d<D[k])D[k]=d;const w=1/(d2+6)**3;W[k]+=w;Q[k]+=w*p[1]}}
  for(let k=0;k<NN;k++){const x=x0+k%nx*C,z=z0+Math.floor(k/nx)*C;if(D[k]>=280)D[k]=lerp(D[k],Math.max(280,longeD(x,z)),1);const n=nat(x,z,D[k]),t=ss(20,LG,D[k]);H[k]=t<1&&W[k]?lerp(Q[k]/W[k]-.48,n,t):n;/* o vazio dos saltos: o desfiladeiro corta mesmo a estrada */for(const v of VA)if(v.lac){const dx=x-v.x,dz=z-v.z,w=Math.abs(-dx*v.s+dz*v.c);if(w<90){const u=Math.abs(dx*v.c+dz*v.s),lim=lerp(15,20+8*fbm(x/19,z/19,2),ss(12,40,w));if(u<lim)H[k]=Math.min(H[k],v.y-v.f+3*fbm(x/14,z/14,2))}}}
  const alt=(x,z)=>{const u=(x-x0)/C,v=(z-z0)/C;if(u<0||v<0||u>=nx-1||v>=nz-1)return nat(x,z,longeD(x,z));const i=Math.floor(u),j=Math.floor(v),a=u-i,b=v-j,k=j*nx+i;/* mesmos triângulos da malha */return a+b<=1?H[k]+(H[k+1]-H[k])*a+(H[k+nx]-H[k])*b:H[k+nx+1]+(H[k+nx]-H[k+nx+1])*(1-a)+(H[k+1]-H[k+nx+1])*(1-b)};
  return{x0,z0,nx,nz,C,H,D,DA,alt,longeD,nat,base,caixa,VA,mar:mundo==='costa'||!!T.mar,dentro}}
