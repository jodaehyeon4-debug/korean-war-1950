// 결정론적 전투 엔진. 모든 참가자가 같은 명령을 같은 순서로 받아 같은 결과를 계산한다.
// 규칙: Math.random, 삼각함수, 지역 상태를 쓰지 않는다.
import {TPS,UN,BD,MUL,UPG,PW,FPW} from './data.js';
import {OPS} from './ops.js';
import {W,H,N,CL,ZN,CITY,BASE,cell,pass,line,field,nearPass,NB,coastal,MC} from './map.js';
const [DX,DY]=NB,TEAMOF=[0,0,1,1];
export const teamOf=TEAMOF;
const sq=Math.sqrt,isInf=d=>d.ar=='inf';
export const def=u=>UN[u.p][u.k],bdef=b=>BD[b.k];
export const TN={lsI:.8,lsD:.45,dmg:.55,sp:.78,cap:.5,b20:.012,b40:-.034,b60:-.034,h0:-.056,h1:.016,h20:-.057,h21:-.005};
// 진영 균형: 전쟁 길이마다 자유 진영 수입을 이만큼 더하고 공산 진영은 그만큼 뺀다. 역사 작전은 빼고, tools/bal.mjs로 잰다
const bal=()=>G.op?0:(G.L<18000?TN.b20:G.L<30000?TN.b40:TN.b60)+(G.hb?TN[(G.L<18000?'h2':'h')+(G.hb-1)]:0);
// 중공군 참전 규모. 20분 판은 자유 진영이 가장 강할 때 정전이 되므로 더 일찍, 더 크게 들어온다
// [참전 조건 도시 수, 증원 기간(틱), 한 번에 오는 분대, 추가 자금, 리지웨이 물자 배율]
const CNW=()=>G.L<18000?[4,1600,3,200,.4]:[5,1000,2,0,1];
let G=null,vis=[new Uint8Array(N),new Uint8Array(N)],idx=new Map(),fx=[];
const GC=4,GW=Math.ceil(W/GC),GH=Math.ceil(H/GC),head=new Int32Array(GW*GH);let nxt=new Int32Array(2048);
export const S={get G(){return G},get vis(){return vis},get fx(){return fx},clearFx(){fx=[]},get:id=>idx.get(id)};
const rnd=()=>{let t=G.rng=(G.rng+0x6D2B79F5)|0;t=Math.imul(t^t>>>15,1|t);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const ev=(o)=>{if(fx.length<4000)fx.push(o)};
// 분대 수를 중대 수로
const co_=n=>Math.max(1,Math.round(n/3));
export const news=(m,x,y,c=0)=>ev({e:'news',m,x,y,c});

// 한쪽에만 사람이 있고 상대 컴퓨터가 보통이면, 첫 공격을 늦춰 준 만큼을 수입으로 되돌린다. 1 자유 쪽만 사람, 2 공산 쪽만 사람
const hb_=P=>{const h=[0,1].map(t=>P.some((p,i)=>TEAMOF[i]==t&&!p.ai));if(h[0]==h[1])return 0;const t=h[0]?0:1;return P.every((p,i)=>TEAMOF[i]==t||(p.hc||1)==1)?t+1:0};
export function newGame(o){ // o:{seed,min,players:[{name,ai,hc}]}
  G={tick:0,rng:o.seed|0,L:o.min*60*TPS,id:1,u:[],b:[],sh:[],sc:[],over:null,hb:hb_(o.players),fl:{land:0,cn:0,unB:0,cnB:0,truce:0,wave:0},op:0,
   c:CITY.map(c=>({o:c.o,cap:100})),
   P:o.players.map((p,i)=>({name:p.name,ai:p.ai,hc:p.hc||1,m:[450,350,450,300][i],f:[150,120,200,80][i],sup:0,cap:0,up:{atk:0,arm:0,eco:0,mob:0},cd:{},bug:0,k:0,l:0,dmg:0,out:0}))};
  vis=[new Uint8Array(N),new Uint8Array(N)];fx=[];
  const c=n=>CITY.find(c=>c.n==n),near=(n,dx,dy)=>[c(n).x+dx,c(n).y+dy];
  const B=(p,k,x,y)=>{for(const o of off){const X=x+o[0]*.6,Y=y+o[1]*.6;if(!canPlace(p,k,X,Y,1))return addB(p,k,X,Y,1)}return addB(p,k,x,y,1)};
  const Un=(p,k,x,y,n=1)=>{const co=UN[p][k].co;if(co)n=co_(n);for(let i=0;i<n;i++)co?spawn(p,k,x+(i%3)*1.9-(Math.min(n,3)-1)*.95,y+((i/3)|0)*1.7):spawn(p,k,x+(i%4)*.9-1.3,y+((i/4)|0)*.9)};
  if(o.op){setOp(o,c,near,B);index();calcVis();sup();return G}
  // 국군: 서울·대구 사령부, 38선에 얇게 배치
  B(0,'hq',...near('서울',1,5));B(0,'bar',...near('서울',-3.5,3.5));B(0,'hq',...near('대구',-3,4));B(0,'bar',...near('대구',2,4));B(0,'bunker',...near('개성',.5,-3.2));B(0,'bunker',...near('춘천',0,-3.2));B(0,'bunker',...near('서울',.5,-4));
  Un(0,'rifle',...near('개성',0,2),3);Un(0,'rifle',...near('춘천',0,2),4);Un(0,'at',...near('춘천',0,3.4),2);Un(0,'rifle',...near('서울',0,-2),8);Un(0,'at',...near('서울',2,-1),3);Un(0,'rifle',...near('강릉',0,1.5),2);Un(0,'mortar',...near('서울',0,2),2);Un(0,'rifle',...near('대전',0,1.5),2);
  Un(0,'car',...near('서울',-2,-3),1);Un(0,'eng',...near('서울',3,3),2);Un(0,'eng',...near('대구',0,2),2);
  // 유엔: 일본 기지와 부산 교두보
  const j=BASE.jp;B(1,'hq',j[0],j[1]);B(1,'air',j[0]+5,j[1]+2);B(1,'port',j[0]-3.5,j[1]-4);
  B(1,'hq',...near('부산',-3.5,-3));B(1,'bar',...near('부산',-1,-5.5));
  Un(1,'rifle',...near('부산',-1,-2),6);Un(1,'at',...near('부산',-2,-1),2);Un(1,'eng',...near('부산',-1,-3),3);Un(1,'eng',j[0],j[1]+3,1);
  for(let i=0;i<2;i++){const q=nearPass('ship',c('부산').x+4+i*2,c('부산').y+3);spawn(1,'dd',q[0],q[1])}{const q=nearPass('ship',c('부산').x+5,c('부산').y+6);spawn(1,'lst',q[0],q[1])}
  spawn(1,'jet',j[0]+4,j[1]);spawn(1,'jet',j[0]+5,j[1]);
  // 인민군: 평양·원산 사령부, 38선 이북에 T-34
  B(2,'hq',...near('평양',-3,3));B(2,'bar',...near('평양',2.5,4));B(2,'fac',...near('평양',3.5,-3));B(2,'hq',...near('원산',-3.5,2));B(2,'bar',...near('원산',-3,-3));
  Un(2,'tank',...near('해주',4,1),2);Un(2,'tank',...near('철원',-1.5,1.5),4);Un(2,'rifle',...near('해주',3,-1),4);Un(2,'rifle',...near('철원',0,3),8);Un(2,'rifle',...near('양양',0,1),4);Un(2,'su',...near('철원',1.5,-1),2);Un(2,'arty',...near('철원',0,-2.5),1);Un(2,'car',...near('해주',5,2),1);Un(2,'rifle',...near('평양',0,2),3);
  Un(2,'eng',...near('평양',0,4),3);Un(2,'eng',...near('원산',0,2),1);spawn(2,'prop',36,84);spawn(2,'prop',38,84);
  // 중공군: 만주 기지, 신의주 선발대
  const k=BASE.cn,k2=BASE.cn2;B(3,'hq',k[0],k[1]);B(3,'bar',k[0]+4,k[1]+2);B(3,'bar',k[0]-3,k[1]+4);B(3,'hq',k2[0],k2[1]);
  Un(3,'rifle',...near('신의주',2,-1),6);Un(3,'at',...near('신의주',3,1),2);Un(3,'mortar',...near('신의주',4,-1),1);Un(3,'eng',k[0],k[1]+4,3);Un(3,'eng',k2[0],k2[1]+3,1);
  index();calcVis();sup();return G}
// ---------- 역사 작전 ----------
// 받침에 맞는 조사
export const josa=(w,a,b)=>(w.charCodeAt(w.length-1)-44032)%28?a:b;
export const opOf=()=>G&&G.op?OPS[G.op-1]:null;
function setOp(o,c,near,B){const p=OPS[o.op-1];G.op=o.op;G.L=p.min*60*TPS;G.fl.unB=G.fl.cnB=1;G.fl.fal=0;G.fl.nev=1;G.fl.ids=[];G.fl.w=o.ow||1;
  CITY.forEach((c,i)=>G.c[i].o=p.free.includes(c.n)?0:1);G.P.forEach((P,i)=>{P.m=p.eco[i][0];P.f=p.eco[i][1];if(p.off.includes(i))P.off=1});
  p.set({B:(q,k,n,dx,dy)=>B(q,k,...near(n,dx,dy)),U:(q,k,n,dx,dy,m)=>opUnits(q,k,...near(n,dx,dy),m),mark:f=>{const a=G.id;f();for(const u of G.u)if(u.id>=a)G.fl.ids.push(u.id)}})}
function opUnits(p,k,x,y,n){const co=UN[p][k].co||UN[p][k].r>.5,g=co?1.75:1,w=n>4?3:n>1?2:1;for(let i=0;i<n;i++)spawn(p,k,x+(i%w-(w-1)/2)*g,y+((i/w)|0)*g*(TEAMOF[p]?-1:1))}
const opC=n=>G.c[CITY.findIndex(c=>c.n==n)];
// 목표 달성 상황: {n: 채운 수, all: 채워야 할 수, live: 살아 있는 수}
export function opState(){const p=opOf();if(!p)return null;const g=p.goal;if(g.k=='reach'){const c=CITY.find(c=>c.n==g.c[0]);let n=0,live=0;for(const i of G.fl.ids){let u=idx.get(i);if(!u)for(const v of G.u)if(v.cg)for(const w of v.cg)if(w.id==i)u=Object.assign({},w,{x:v.x,y:v.y});if(!u||u.hp<=0)continue;live++;if((u.x-c.x)*(u.x-c.x)+(u.y-c.y)*(u.y-c.y)<30)n++}return{n,all:g.n,live}}
  return{n:g.c.filter(n=>opC(n).o==0).length,all:g.c.length,live:0}}
function opEvents(p){const F=G.fl,s=G.tick/TPS,g=p.goal;
  for(const[W_,own]of[[p.waves||[],1],[p.aid||[],0]])for(const w of W_){if(s<w[0]||s>w[2]||(s-w[0])%w[1])continue;const c=CITY.find(c=>c.n==w[5]);if(own==0&&opC(w[5]).o!=0)continue;let i=0;for(const[k,n]of w[4]){const m=own?Math.max(1,Math.round(n*F.w+(((s-w[0])/w[1])%2?.2:-.2))):n;for(let j=0;j<m;j++,i++)spawn(w[3],k,c.x+w[6]+off[i][0]*1.7,c.y+w[7]+off[i][1]*1.7)}}
  const q=opState();
  if(g.k=='hold'){const l=g.c.filter(n=>opC(n).o==1);if(l.length){F.nev=0;if(!F.fal){F.fal=G.tick;const c=CITY.find(c=>c.n==l[0]);news(l[0]+josa(l[0],'을','를')+' 빼앗겼습니다. 1분 안에 되찾아야 합니다',c.x,c.y,5)}if(G.tick-F.fal>=60*TPS)return end(1,l[0]+josa(l[0],'을','를')+' 지키지 못했습니다')}else F.fal=0;if(G.tick>=G.L)return end(l.length?1:0,l.length?l[0]+josa(l[0],'을','를')+' 지키지 못했습니다':'끝까지 지켜 냈습니다')}
  else if(g.k=='take'){if(q.n==q.all){if(!F.tk){F.tk=G.tick;if(p.keep){const c=CITY.find(c=>c.n==g.c[0]);news(`목표를 모두 빼앗았습니다. ${p.keep}초 동안 지켜야 합니다`,c.x,c.y,5)}}if(G.tick-F.tk>=(p.keep||0)*TPS)return end(0,'작전 목표를 이루었습니다')}else F.tk=0;if(!G.u.some(u=>TEAMOF[u.p]==0&&!def(u).eng&&def(u).mv!='ship')&&!G.b.some(b=>TEAMOF[b.p]==0&&BD[b.k].tr))return end(1,'싸울 부대가 남지 않았습니다');if(G.tick>=G.L)return end(1,'정해진 시간을 넘겼습니다')}
  else{if(q.live<q.all)return end(1,'너무 많은 부대를 잃었습니다');if(G.tick>=G.L)return q.n>=q.all?end(0,`${q.n}개 부대가 배에 올랐습니다`):end(1,'배가 올 때까지 닿지 못했습니다')}}
// 별: 이기면 하나, 손실이 적으면 하나, 작전마다 정한 조건을 채우면 하나
export function opStars(me){const p=opOf();if(!p||!G.over||G.over.w!=0)return[0,0,0];const x=p.s3||{};return[1,p.loss==null||G.P[me].l<=p.loss?1:0,!p.s3||(x.hold?x.hold.every(n=>opC(n).o==0):x.fast?G.tick<=x.fast*60*TPS:x.n?opState().n>=x.n:x.never?!!G.fl.nev:true)?1:0]}
export function load(s){G=s;fx=[];index();calcVis()}
export const snap=()=>JSON.stringify(G);
export function hash(){let h=G.rng^G.tick;for(const u of G.u)h=Math.imul(h^((u.x*4096)|0)^((u.y*4096|0)<<7)^(u.hp*16|0)^u.id,16777619);for(const b of G.b)h=Math.imul(h^(b.hp*16|0)^b.id^(b.bp<<9),16777619);for(const p of G.P)h=Math.imul(h^(p.m*8|0),16777619);return h|0}
function index(){idx=new Map();for(const u of G.u)idx.set(u.id,u);for(const b of G.b)idx.set(b.id,b)}
export function spawn(p,k,x,y){const d=UN[p][k];if(!d)return null;const q=nearPass(d.mv,x,y)||[x,y];
  const u={id:G.id++,p,k,x:q[0],y:q[1],hx:0,hy:TEAMOF[p]?1:-1,hp:d.hp,o:0,tx:q[0],ty:q[1],gx:q[0],gy:q[1],t:0,cd:0,ca:0,st:0,wx:0,wy:0,oq:[],lh:-99,kc:0};if(d.cap)u.cg=[];G.u.push(u);idx.set(u.id,u);return u}
export function addB(p,k,x,y,done){const d=BD[k],b={id:G.id++,p,k,x,y,hp:done?d.hp:d.hp*.1,bp:done?0:d.bt*TPS,q:[],rx:0,ry:0,cd:0,ca:0,lh:-99,t:0};G.b.push(b);idx.set(b.id,b);return b}
export const inSanct=(tm,x,y)=>{const z=ZN[cell(x,y)];return z==1&&tm==0||z==2&&tm==1};
const shel=(x,y)=>ZN[cell(x,y)]>0;
const canPay=(P,d)=>P.m>=d.m&&P.f>=d.f,pay=(P,d)=>{P.m-=d.m;P.f-=d.f};
export const has=(p,k)=>G.b.some(b=>b.p==p&&b.k==k&&!b.bp);
export function canPlace(p,k,x,y,fr){const d=BD[k];if(!fr&&d.only&&!d.only.includes(p))return '이 세력은 지을 수 없습니다';if(!fr&&d.req&&!has(p,d.req))return BD[d.req].n+josa(BD[d.req].n,'이','가')+' 먼저 필요합니다';
  if(!pass('veh',x,y)||CL[cell(x,y)]==4)return '평평한 땅에만 지을 수 있습니다';const r=d.r*.8,e=r*.7;for(const[a,b]of[[r,0],[-r,0],[0,r],[0,-r],[e,e],[-e,e],[e,-e],[-e,-e]]){const c=CL[cell(x+a,y+b)];if(c==2||(c==3&&!d.coast)||c==4)return '지형이 고르지 않습니다'}
  if(d.coast&&!coastal(x,y))return '바닷가에 지어야 합니다';if(inSanct(TEAMOF[p],x,y))return '들어갈 수 없는 지역입니다';
  for(const c of CITY){const a=c.x-x,b=c.y-y;if(a*a+b*b<(d.r+1.3)*(d.r+1.3))return '도시 중심과 너무 가깝습니다'}
  for(const b of G.b){const a=b.x-x,c=b.y-y,m=BD[b.k].r+d.r+.7;if(a*a+c*c<m*m)return '다른 건물과 너무 가깝습니다';if(k=='hq'&&b.k=='hq'&&TEAMOF[b.p]==TEAMOF[p]&&a*a+c*c<100)return '다른 사령부와 10칸 이상 떨어져야 합니다'}
  return null}
export const supCap=p=>{const lim=p==1&&!G.fl.unB?80:p==3&&!G.fl.cnB?44:200;let c=30;for(const b of G.b)if(b.p==p&&b.k=='hq'&&!b.bp)c+=22;for(let i=0;i<CITY.length;i++)if(G.c[i].o==TEAMOF[p])c+=4;return Math.min(lim,c)};
function sup(){for(const P of G.P)P.sup=0;for(const u of G.u){G.P[u.p].sup+=UN[u.p][u.k].sup;if(u.cg)for(const c of u.cg)G.P[c.p].sup+=UN[c.p][c.k].sup}
  for(const b of G.b)if(b.q.length&&b.q[0].u)G.P[b.p].sup+=UN[b.p][b.q[0].u].sup;for(let p=0;p<4;p++)G.P[p].cap=supCap(p)}
// 배수진: 깃발이 9개보다 적으면 0~1로 커진다
export const last=T=>{let n=0;for(const c of G.c)if(c.o==T)n++;return n>=10?0:Math.min(1,(10-n)/6)};
export function income(p){if(G.P[p].off)return[0,0];let m=7.5,f=2.2;const T=TEAMOF[p];for(const b of G.b)if(b.p==p&&b.k=='hq'&&!b.bp){m+=2.6;f+=.8}CITY.forEach((c,i)=>{if(G.c[i].o==T){m+=.2*(1+c.s);f+=.03+.05*c.s}});const e=(1+.1*G.P[p].up.eco)*G.P[p].hc*(1+TN.lsI*last(T))*(1+(T?-1:1)*bal());return[m*e,f*e]}

// ---------- 명령 ----------
const off=[[0,0]];for(let r=1;r<14;r++)for(let i=0;i<r*6;i++){const s=(i/r)|0,t=i%r,hx=[[1,0],[.5,.866],[-.5,.866],[-1,0],[-.5,-.866],[.5,-.866]],a=hx[s%6],b=hx[(s+1)%6];off.push([(a[0]*(r-t)+b[0]*t),(a[1]*(r-t)+b[1]*t)])}
function order(u,o,x,y,t){u.o=o;u.tx=x;u.ty=y;u.t=t||0;u.st=0;u.wx=0;u.at=0}
function give(u,q,o,x,y,t,gx,gy,b){if(q&&u.o!=0&&u.oq.length<12){u.oq.push([o,x,y,t||0,gx,gy,b||0]);return}u.oq=[];order(u,o,x,y,t);u.gx=gx;u.gy=gy;u.bk=b||0}
export function exec(c){const p=c.p,P=G.P[p],T=TEAMOF[p];if(!P||G.over)return;
  const own=()=>{const a=[];for(const id of c.ids||[]){const u=idx.get(id);if(u&&u.p==p&&u.o!==undefined)a.push(u)}return a};
  const b=c.id?idx.get(c.id):null;
  switch(c.k){
  case 'mv':{const a=own();if(!isFinite(c.x+c.y))return;const big=a.some(u=>def(u).r>.5);const by={};
    a.sort((u,v)=>((u.x-c.x)*(u.x-c.x)+(u.y-c.y)*(u.y-c.y))-((v.x-c.x)*(v.x-c.x)+(v.y-c.y)*(v.y-c.y))||u.id-v.id);const sp=a.some(u=>def(u).co)?1.85:big?1.35:.95;
    a.forEach((u,i)=>{const d=def(u),m=d.mv;let g=by[m];if(!g)g=by[m]=nearPass(m,c.x,c.y,30)||[c.x,c.y];let o=off[i]||[0,0],x=g[0]+o[0]*sp,y=g[1]+o[1]*sp;
      if(MC[m]&&!line(m,g[0],g[1],x,y)){x=g[0]+(o[0]*sp)*.3;y=g[1]+(o[1]*sp)*.3;if(!pass(m,x,y)){x=g[0];y=g[1]}}
      give(u,c.q,c.a?2:1,x,y,0,g[0],g[1])});break}
  case 'at':{const t=idx.get(c.t);if(!t)return;for(const u of own()){if(TEAMOF[t.p]!=T)give(u,c.q,3,t.x,t.y,t.id,t.x,t.y);else if(t.cg&&u!=t&&isGround(u))give(u,c.q,6,t.x,t.y,t.id,t.x,t.y);else if(def(u).eng&&(t.q||def(t).ar!='inf'))give(u,c.q,9,t.x,t.y,t.id,t.x,t.y);else{const g=nearPass(def(u).mv,t.x,t.y,20)||[t.x,t.y];give(u,c.q,1,g[0],g[1],0,g[0],g[1])}}break}
  case 'st':for(const u of own()){u.oq=[];order(u,0,u.x,u.y)}break;
  case 'hd':for(const u of own()){u.oq=[];order(u,4,u.x,u.y)}break;
  case 'ul':for(const u of own())if(u.cg)give(u,0,7,c.x,c.y,0,c.x,c.y);break;
  case 'bd':{if(!BD[c.b]||!isFinite(c.x+c.y))return;for(const u of own())if(def(u).eng)give(u,c.q,5,c.x,c.y,0,c.x,c.y,c.b);break}
  case 'tr':{if(!b||b.p!=p||b.bp||!b.q||b.q.length>=6)return;const d=UN[p][c.u];if(!d||!BD[b.k].tr?.includes(c.u)||!canPay(P,d))return;pay(P,d);b.q.push({u:c.u,t:d.bt*TPS});break}
  case 'rs':{if(!b||b.p!=p||b.bp||b.k!='lab'||b.q.length>=3)return;const u=UPG[c.u];if(!u)return;let l=P.up[c.u];for(const x of G.b)if(x.p==p&&x.k=='lab')for(const q of x.q)if(q.r==c.u)l++;if(l>=u.max)return;const d={m:u.m[l],f:u.f[l]};if(!canPay(P,d))return;pay(P,d);b.q.push({r:c.u,t:u.t[l]*TPS,m:d.m,f:d.f});break}
  case 'cx':{if(!b||b.p!=p)return;if(b.bp){P.m+=BD[b.k].m*.75;P.f+=BD[b.k].f*.75;b.hp=0;b.gone=1;return}const q=b.q[c.i==null?b.q.length-1:c.i];if(!q)return;const d=q.u?UN[p][q.u]:q;P.m+=d.m;P.f+=d.f;b.q.splice(b.q.indexOf(q),1);break}
  case 'rl':if(b&&b.p==p&&b.q){b.rx=c.x;b.ry=c.y}break;
  case 'gv':{const o=T?5-p:1-p;const m=Math.min(P.m,c.m|0),f=Math.min(P.f,c.f|0);if(m<0||f<0)return;P.m-=m;P.f-=f;G.P[o].m+=m;G.P[o].f+=f;ev({e:'gift',p:o,from:p,m,f});break}
  case 'pw':power(p,c.w,c.x,c.y);break;
  case 'ai':G.P[c.t].ai=c.on;if(c.nm)G.P[c.t].name=c.nm;break;
  case 'gg':P.out=1;if(G.P.every((q,i)=>TEAMOF[i]!=T||q.out||q.ai))end(1-T,'항복');break;
  }}
const isGround=u=>{const m=def(u).mv;return m=='inf'||m=='veh'};
export function pwCheck(p,w,x,y){const d=PW[w],P=G.P[p],T=TEAMOF[p];if(!FPW[p].includes(w))return '쓸 수 없는 전술입니다';if(d.req&&!has(p,d.req))return BD[d.req].n+josa(BD[d.req].n,'이','가')+' 필요합니다';if((P.cd[w]||0)>G.tick)return '아직 준비 중입니다';if(P.m<d.m||P.f<d.f)return '자원이 부족합니다';
  if(d.self)return null;if(x==null)return null;if(!(x>=0&&y>=0&&x<W&&y<H))return '지도 밖입니다';if(inSanct(T,x,y))return '공격할 수 없는 지역입니다';
  if(d.city&&!CITY.some((c,i)=>G.c[i].o==T&&(c.x-x)*(c.x-x)+(c.y-y)*(c.y-y)<16))return '우리 진영 도시를 골라 주세요';
  if(w=='para'&&(!pass('inf',x,y)||!vis[T][cell(x,y)]))return '시야가 있는 땅을 골라 주세요';if(w=='barr'&&!vis[T][cell(x,y)])return '보이는 곳만 포격할 수 있습니다';
  if(w=='guer'&&!(CL[cell(x,y)]==1||CL[cell(x,y)]==2))return '언덕이나 산을 골라 주세요';if(w=='guer'&&vis[1-T][cell(x,y)])return '적이 보고 있는 곳입니다';return null}
function power(p,w,x,y){if(pwCheck(p,w,x,y))return;const d=PW[w],P=G.P[p],T=TEAMOF[p];pay(P,d);P.cd[w]=G.tick+d.cd*TPS;ev({e:'pw',w,p,x,y});
  const drop=(k,n)=>{for(let i=0;i<n;i++){const u=spawn(p,k,x+off[i+1][0]*1.7,y+off[i+1][1]*1.7);if(u&&P.ai==0){u.o=2;u.tx=u.x;u.ty=u.y;u.gx=u.x;u.gy=u.y}}};
  if(w=='scan')G.sc.push([T,x,y,d.r,G.tick+120]);else if(w=='stu')drop('rifle',2);else if(w=='wave')drop('rifle',3);else if(w=='guer')drop('rifle',2);else if(w=='para')drop('rifle',2);
  else if(w=='bugle')P.bug=G.tick+200;
  else if(w=='barr')for(let i=0;i<16;i++)G.sh.push({x:x+(rnd()-.5)*6,y:y+(rnd()-.5)*6,t:G.tick+15+i*3,d:55,s:1.8,p,k:'he'});
  else if(w=='b29')for(let i=0;i<22;i++)G.sh.push({x:x-7+i*.66+(rnd()-.5)*2,y:y+3.2-i*.3+(rnd()-.5)*2.4,t:G.tick+32+i*2,d:95,s:2.1,p,k:'he'})}

// ---------- 피해 ----------
// 중대는 남은 병력만큼 쏜다
const str=e=>{const d=e&&e.bp===undefined&&UN[e.p][e.k];return d&&d.co?.3+.7*e.hp/d.hp:1};
function hit(p,t,dmg,ty,src){if(!t||t.hp<=0)return;const b=t.bp!==undefined,ar=b?'bldg':UN[t.p][t.k].ar;let m=dmg*TN.dmg*(MUL[ty][ar]||0)*(1+.08*G.P[p].up.atk)*(1-.07*G.P[t.p].up.arm);if(m<=0)return;if(shel(t.x,t.y))return;
  if(ar!='air'&&ar!='ship'){const T=TEAMOF[t.p];for(let i=0;i<CITY.length;i++)if(G.c[i].o==T){const a=CITY[i].x-t.x,c=CITY[i].y-t.y;if(a*a+c*c<20){m*=.78;break}}}
  if(ar=='inf'){const c=CL[cell(t.x,t.y)];if(c==1)m*=.85;else if(c==2)m*=.7;else if(c==4)m*=1.25;if(G.P[p].bug>G.tick&&src&&UN[p][src.k]?.ar=='inf')m*=1.2;for(const k of G.b)if(k.k=='bunker'&&!k.bp&&TEAMOF[k.p]==TEAMOF[t.p]){const a=k.x-t.x,c2=k.y-t.y;if(a*a+c2*c2<9){m*=.7;break}}}
  else if(G.P[p].bug>G.tick&&src&&UN[p][src.k]?.ar=='inf')m*=1.2;
  if(G.ls)m*=1-TN.lsD*G.ls[TEAMOF[t.p]];t.hp-=m;G.P[p].dmg+=m;t.lh=G.tick;if(src)t.la=src.id;if(t.hp<=0){G.P[p].k++;G.P[t.p].l++;if(TN.kk){const k=p+(src?src.k:'pw');TN.kk[k]=(TN.kk[k]||0)+1}if(src&&src.kc!==undefined)src.kc++}}
function boom(s){const T=TEAMOF[s.p],R=s.s;ev({e:'boom',x:s.x,y:s.y,s:R,k:s.k});
  near(s.x,s.y,R+.8,u=>{if(TEAMOF[u.p]==T||UN[u.p][u.k].ar=='air')return;const a=u.x-s.x,b=u.y-s.y,d=sq(a*a+b*b)-UN[u.p][u.k].r*.6;if(d<R)hit(s.p,u,s.d*(d<R*.45?1:.55),s.k,s.src?idx.get(s.src):null)});
  for(const b of G.b)if(TEAMOF[b.p]!=T){const a=b.x-s.x,c=b.y-s.y,d=sq(a*a+c*c)-BD[b.k].r;if(d<R*.8)hit(s.p,b,s.d,s.k,null)}}
function near(x,y,r,f){const x0=Math.max(0,((x-r)/GC)|0),x1=Math.min(GW-1,((x+r)/GC)|0),y0=Math.max(0,((y-r)/GC)|0),y1=Math.min(GH-1,((y+r)/GC)|0);for(let j=y0;j<=y1;j++)for(let i=x0;i<=x1;i++)for(let k=head[j*GW+i];k>=0;k=nxt[k]){const u=G.u[k];if(u&&u.hp>0){const a=u.x-x,b=u.y-y;if(a*a+b*b<=r*r)f(u)}}}
function hashGrid(){head.fill(-1);if(nxt.length<G.u.length)nxt=new Int32Array(G.u.length*2);for(let i=0;i<G.u.length;i++){const u=G.u[i],c=((u.y/GC)|0)*GW+((u.x/GC)|0);nxt[i]=head[c];head[c]=i}}
const wpn=(d,t)=>{const air=t.bp===undefined&&UN[t.p][t.k].ar=='air';return air?(d.a||null):(d.g||null)};
const mulOf=(w,t)=>MUL[w.t][t.bp!==undefined?'bldg':UN[t.p][t.k].ar]||0;
const radOf=t=>t.bp!==undefined?BD[t.k].r:UN[t.p][t.k].r;
const seen=(T,t)=>vis[T][cell(t.x,t.y)];
function acquire(e,d,T,R,holdR){if(shel(e.x,e.y))return null;let best=null,bs=1e9;const ex=e.x,ey=e.y;
  const tryT=(t,pen)=>{const w=wpn(d,t);if(!w)return;const mu=mulOf(w,t);if(mu<.1)return;const a=t.x-ex,b=t.y-ey,ds=sq(a*a+b*b)-radOf(t);if(ds>(holdR?w.r:R)||(w.min&&ds<w.min))return;if(!seen(T,t)||shel(t.x,t.y))return;const s=ds*(ds<w.r?.5:1)+pen-mu*3+(t.hp/600);if(s<bs){bs=s;best=t}};
  near(ex,ey,R+1,u=>{if(TEAMOF[u.p]!=T)tryT(u,UN[u.p][u.k].eng?2:0)});
  for(const b of G.b)if(TEAMOF[b.p]!=T&&b.hp>0){const a=b.x-ex,c=b.y-ey;if(a*a+c*c<(R+3)*(R+3))tryT(b,b.k=='bunker'||b.k=='gun'||b.k=='aa'?0:4)}
  return best}
function fire(e,d,t,air){const w=air?d.a:d.g;if(air)e.ca=w.cd;else e.cd=w.cd;const dx=t.x-e.x,dy=t.y-e.y,ds=sq(dx*dx+dy*dy)||.01;const mvAir=t.bp===undefined&&def(t).mv;
  if(w.arc||w.bomb){const n=w.n||1;for(let i=0;i<n;i++){const sp=w.bomb?.5:(w.n>2?1.6:.35+ds*.035);G.sh.push({x:t.x+(rnd()-.5)*2*sp,y:t.y+(rnd()-.5)*2*sp,t:G.tick+(w.bomb?5:4+((ds*1.1)|0)+i*2),d:w.d*str(e),s:w.s,p:e.p,k:w.t,src:e.id});ev({e:'arc',id:e.id,x:e.x,y:e.y,tx:G.sh[G.sh.length-1].x,ty:G.sh[G.sh.length-1].y,t:G.sh[G.sh.length-1].t-G.tick,dl:i*2,w:w.bomb?'bomb':w.n>2?'rocket':'shell'})}return}
  ev({e:'shot',id:e.id,x:e.x,y:e.y,tid:t.id,tx:t.x,ty:t.y,w:w.t,k:e.k,b:e.bp!==undefined,air});
  const wd=w.d*str(e);hit(e.p,t,wd,w.t,e);if(w.s&&!air){near(t.x,t.y,w.s+.5,u=>{if(u!=t&&TEAMOF[u.p]!=TEAMOF[e.p]&&def(u).ar!='air')hit(e.p,u,wd*.45,w.t,e)})}}

// ---------- 이동 ----------
const SPI=[1,.85,.55,0,.5,1.12],SPM=[1,1,.92,0,.6,1.12],SPV=[1,.7,.4,0,.35,1.3];
// 달력: 역사 작전은 저마다 시작 달과 날수가 다르다
export const month=()=>{const p=opOf();return((p?p.mo:5.8)+G.tick/G.L*(p?p.days/30.4:37))%12};
export const winter=()=>{const m=month();return m<2.2||m>=11};
function speed(u,d){const c=CL[cell(u.x,u.y)],P=G.P[u.p];let s=d.sp*TN.sp/TPS;if(d.mv=='inf'){s*=d.mt?SPM[c]:SPI[c];if(c==4&&winter())s*=1.8;s*=1+.08*P.up.mob;if(P.bug>G.tick)s*=1.35}else if(d.mv=='veh'){s*=SPV[c];if(c==4&&winter())s*=2.2;s*=1+.08*P.up.mob}return s}
function stepTo(u,d,x,y){ // 한 걸음. 도착하면 true
  const dx=x-u.x,dy=y-u.y,ds=sq(dx*dx+dy*dy),s=speed(u,d);if(ds<=s||ds<.12)return true;let ax=x,ay=y;
  if(MC[d.mv]){if(!u.wx||(G.tick+u.id)%3==0){if(ds<10&&line(d.mv,u.x,u.y,x,y)){u.wx=x;u.wy=y}else{const F=field(d.mv,u.gx,u.gy);let c=cell(u.x,u.y),cx=c%W,cy=(c/W)|0,D=F[c],lx=0,ly=0;
      if(D>=1e9){if(ds<4)return true;const g=nearPass(d.mv,u.x,u.y);if(!g||F[cell(g[0],g[1])]>=1e9)return true;lx=g[0];ly=g[1]}
      else for(let k=0;k<5;k++){let b=-1,bd=D;for(let i=0;i<8;i++){const nx=cx+DX[i],ny=cy+DY[i];if(nx<0||ny<0||nx>=W||ny>=H)continue;const v=F[ny*W+nx];if(v<bd){if(i>3&&(F[cy*W+nx]>=1e9||F[ny*W+cx]>=1e9))continue;bd=v;b=i}}if(b<0)break;cx+=DX[b];cy+=DY[b];D=bd;if(k>0&&!line(d.mv,u.x,u.y,cx+.5,cy+.5))break;lx=cx+.5;ly=cy+.5}
      if(!lx){lx=x;ly=y}u.wx=lx;u.wy=ly}}ax=u.wx;ay=u.wy}
  let vx=ax-u.x,vy=ay-u.y,l=sq(vx*vx+vy*vy);if(l<.05){u.wx=0;return false}vx/=l;vy/=l;
  // 건물 피하기
  if(d.mv!='heli'&&d.mv!='ship')for(const b of G.b){const a=b.x-u.x,c=b.y-u.y,R=BD[b.k].r*.8+d.r+.15,q=a*a+c*c;if(q<R*R*1.6){const m=sq(q)||.01,dot=(a*vx+c*vy)/m;if(dot>0){let px=-c/m,py=a/m;if(px*vx+py*vy<0){px=-px;py=-py}vx=vx*.35+px*.9;vy=vy*.35+py*.9;const n=sq(vx*vx+vy*vy);vx/=n;vy/=n}}}
  u.hx+=(vx-u.hx)*(d.mv=='inf'?.5:.28);u.hy+=(vy-u.hy)*(d.mv=='inf'?.5:.28);const hl=sq(u.hx*u.hx+u.hy*u.hy)||1;u.hx/=hl;u.hy/=hl;
  move(u,d,vx*s,vy*s);u.mvd=1;return false}
function move(u,d,dx,dy){const T=TEAMOF[u.p];const ok=(x,y)=>pass(d.mv,x,y)&&!inSanct(T,x,y);if(ok(u.x+dx,u.y+dy)){u.x+=dx;u.y+=dy}else if(ok(u.x+dx,u.y))u.x+=dx;else if(ok(u.x,u.y+dy))u.y+=dy;else u.st+=2}
function fly(u,d,x,y,s){let vx=x-u.x,vy=y-u.y,l=sq(vx*vx+vy*vy)||1;vx/=l;vy/=l;const cr=u.hx*vy-u.hy*vx,dt=u.hx*vx+u.hy*vy;const c=.9689,q=.2474;let a=u.hx,b=u.hy; // 한 틱에 약 14도
  if(dt<c){const g=cr>=0?q:-q;u.hx=a*c-b*g;u.hy=b*c+a*g}else{u.hx=vx;u.hy=vy}const n=sq(u.hx*u.hx+u.hy*u.hy);u.hx/=n;u.hy/=n;u.x=Math.min(W-1,Math.max(1,u.x+u.hx*s));u.y=Math.min(H-1,Math.max(1,u.y+u.hy*s))}
function done(u){if(u.oq.length){const n=u.oq.shift();order(u,n[0],n[1],n[2],n[3]);u.gx=n[4];u.gy=n[5];u.bk=n[6]}else order(u,0,u.x,u.y)}
const dist=(a,b)=>{const x=a.x-b.x,y=a.y-b.y;return sq(x*x+y*y)};

function stepAir(u,d,T){const s=d.sp/TPS;let t=u.t?idx.get(u.t):null;if(t&&(t.hp<=0||!seen(T,t)||shel(t.x,t.y)||!wpn(d,t))){t=null;u.t=0;if(u.o==3)done(u)}
  if(!t&&u.o!=1&&(G.tick+u.id)%4==0){t=acquire(u,d,T,d.si,0);if(t)u.t=t.id}
  if(t&&u.o!=1){const w=wpn(d,t),ds=dist(u,t),air=def(t)&&t.bp===undefined&&def(t).ar=='air';if(ds<1.6&&!w.bomb||u.ps>0){u.ps=u.ps>0?u.ps-1:6;fly(u,d,u.x+u.hx*9,u.y+u.hy*9,s)}else fly(u,d,t.x,t.y,s);
    const dot=((t.x-u.x)*u.hx+(t.y-u.y)*u.hy)/(ds||1);if(ds<w.r+radOf(t)&&(dot>.82||ds<1)&&(air?u.ca:u.cd)<=0){fire(u,d,t,air);if(w.bomb)u.ps=8}return}
  const dx=u.tx-u.x,dy=u.ty-u.y,ds=sq(dx*dx+dy*dy);if(u.o==1||u.o==2){if(ds<2.5){const x=u.tx,y=u.ty;done(u);if(u.o==0){u.tx=x;u.ty=y}}fly(u,d,u.tx,u.ty,s);return}
  if(ds>4.5)fly(u,d,u.tx,u.ty,s*.8);else fly(u,d,u.x-dy/(ds||1)*3-(3.4-ds)*dx/(ds||1),u.y+dx/(ds||1)*3-(3.4-ds)*dy/(ds||1),s*.7)}
// 보충: 우리 도시나 사령부, 병영 곁에서 8초 넘게 맞지 않으면 병력이 다시 찬다
function refit(u,T){for(let i=0;i<CITY.length;i++)if(G.c[i].o==T&&G.c[i].cap>=100){const a=CITY[i].x-u.x,b=CITY[i].y-u.y;if(a*a+b*b<25)return true}for(const b of G.b)if((b.k=='hq'||b.k=='bar')&&!b.bp&&TEAMOF[b.p]==T){const a=b.x-u.x,c=b.y-u.y;if(a*a+c*c<30)return true}return false}
function stepUnit(u){const d=def(u),T=TEAMOF[u.p];if(u.cd>0)u.cd--;if(u.ca>0)u.ca--;u.mvd=0;if(d.mv=='air')return stepAir(u,d,T);
  if(d.co&&u.hp<d.hp&&(G.tick+u.id)%10==0&&G.tick-u.lh>80&&refit(u,T))u.hp=Math.min(d.hp,u.hp+d.hp*.018);
  let t=u.t?idx.get(u.t):null;const tk=(G.tick+u.id)%4==0;
  if(u.o==5||u.o==9){ // 건설·수리
    let b=u.o==9?t:(u.at?idx.get(u.at):null);if(u.o==9&&!b)return done(u);if(u.at&&!b)return done(u);
    if(u.o==5&&!b){const D=BD[u.bk];if(!D)return done(u);const a=u.tx-u.x,c=u.ty-u.y;if(a*a+c*c>(D.r+1.1)*(D.r+1.1)){if(stepTo(u,d,u.tx,u.ty)||u.st>60)done(u);return}
      const er=canPlace(u.p,u.bk,u.tx,u.ty);const jo=er&&G.b.find(q=>q.p==u.p&&q.k==u.bk&&q.bp&&Math.abs(q.x-u.tx)+Math.abs(q.y-u.ty)<.2);if(jo){u.at=jo.id;return}if(er||!canPay(G.P[u.p],D)){ev({e:'err',p:u.p,m:er||'자원이 부족해 건설하지 못했습니다'});return done(u)}pay(G.P[u.p],D);b=addB(u.p,u.bk,u.tx,u.ty,0);u.at=b.id;ev({e:'place',id:b.id,p:u.p});return}
    const R=radOf(b)+1.2;if(dist(u,b)>R){u.gx=b.x;u.gy=b.y;if(stepTo(u,d,b.x,b.y))done(u);return}
    u.hx=b.x-u.x;u.hy=b.y-u.y;const l=sq(u.hx*u.hx+u.hy*u.hy)||1;u.hx/=l;u.hy/=l;u.wk=1;
    if(b.bp!==undefined&&b.bp>0){b.bp--;const mx=BD[b.k].hp;b.hp=Math.min(mx,b.hp+mx*.9/(BD[b.k].bt*TPS));if(b.bp<=0){b.bp=0;ev({e:'built',id:b.id,p:b.p,k:b.k});done(u)}}
    else{const mx=b.bp!==undefined?BD[b.k].hp:def(b).hp;if(b.hp<mx)b.hp=Math.min(mx,b.hp+mx*.0025+.4);else done(u)}return}
  if(u.o==6){if(!t||t.hp<=0||!t.cg)return done(u);if(dist(u,t)<radOf(t)+1.7){const c=def(t).cap;if(t!=u&&t.cg.length<c&&(def(t).mv!='heli'&&def(t).mv!='veh'||isInf(d))){u.gone=2;t.cg.push(u);u.oq=[];order(u,0,u.x,u.y)}else done(u);return}u.gx=t.x;u.gy=t.y;const g=nearPass(d.mv,t.x,t.y,5);if(!g)return done(u);u.gx=g[0];u.gy=g[1];if(stepTo(u,d,g[0],g[1])&&dist(u,t)>4){u.st++;if(u.st>80)done(u)}return}
  if(u.o==7){const l=nearPass('inf',u.x,u.y,d.mv=='heli'?1:3);const a=u.tx-u.x,c=u.ty-u.y,ds=sq(a*a+c*c);if(l&&(ds<2||(d.mv=='ship'&&ds<7&&sq((l[0]-u.x)*(l[0]-u.x)+(l[1]-u.y)*(l[1]-u.y))<3.2)||u.st>30)&&!inSanct(T,l[0],l[1])){if((G.tick+u.id)%4==0){const x=u.cg.shift();if(!x)return done(u);const q=nearPass(def(x).mv,l[0]+(rnd()-.5)*1.5,l[1]+(rnd()-.5)*1.5,5);if(q){x.x=q[0];x.y=q[1];x.gone=0;order(x,0,x.x,x.y);G.u.push(x);idx.set(x.id,x)}else u.cg.push(x)}return}
    const g=nearPass(d.mv,u.tx,u.ty,8);if(!g)return done(u);u.gx=g[0];u.gy=g[1];if(stepTo(u,d,g[0],g[1]))u.st+=3;return}
  if(t&&(t.hp<=0||!seen(T,t)||shel(t.x,t.y)||t.gone)){t=null;u.t=0;if(u.o==3)return done(u)}
  const armed=d.g||d.a;
  if(armed&&u.o!=1&&u.o!=3&&tk&&!d.eng){const n=acquire(u,d,T,Math.max(d.si,(d.g||d.a).r),u.o==4);if(n&&(!t||n!=t)){const w=t&&wpn(d,t);if(!t||dist(u,t)>w.r+radOf(t)||(mulOf(wpn(d,n),n)>mulOf(w,t)+.3))t=n;u.t=t.id}else if(!n&&u.o!=3){t=null;u.t=0}}
  if(t&&armed&&u.o!=1){const w=wpn(d,t);if(!w){u.t=0;if(u.o==3)done(u);return}const ds=dist(u,t)-radOf(t);
    if(ds<=w.r&&(!w.min||ds>=w.min)){const a=t.x-u.x,b=t.y-u.y,l=sq(a*a+b*b)||1;if(d.mv!='ship'&&!d.g?.k){u.hx+=(a/l-u.hx)*.4;u.hy+=(b/l-u.hy)*.4;const n=sq(u.hx*u.hx+u.hy*u.hy)||1;u.hx/=n;u.hy/=n}
      const air=t.bp===undefined&&def(t).ar=='air';if((air?u.ca:u.cd)<=0){if(shel(u.x,u.y)){u.t=0;return}fire(u,d,t,air)}return}
    if(w.min&&ds<w.min){if(u.o==3){done(u)}else u.t=0;return}
    if(u.o==4)return;
    const lead=u.o==0?sq((u.x-u.tx)*(u.x-u.tx)+(u.y-u.ty)*(u.y-u.ty)):0;if(u.o==0&&lead>d.si+3){u.t=0;u.o=1;return}
    const sx=u.gx,sy=u.gy;const g=MC[d.mv]?nearPass(d.mv,t.x,t.y,8):[t.x,t.y];if(!g){u.t=0;return}if(MC[d.mv]&&!line(d.mv,u.x,u.y,g[0],g[1])){u.gx=(g[0]|0)+.5;u.gy=(g[1]|0)+.5}const px=u.x,py=u.y;stepTo(u,d,g[0],g[1]);u.gx=sx;u.gy=sy;
    if((u.x-px)*(u.x-px)+(u.y-py)*(u.y-py)<1e-5&&u.o!=3)u.t=0;u.chs=1;return}
  if(u.chs){u.chs=0;u.wx=0}
  if(u.o==1||u.o==2){const px=u.x,py=u.y;if(stepTo(u,d,u.tx,u.ty))return done(u);if((G.tick+u.id)%10==0){const a=u.x-(u.px||0),b=u.y-(u.py||0);if(a*a+b*b<.04*d.sp){u.st+=10;const e=u.tx-u.x,f=u.ty-u.y,q=e*e+f*f;if(q<6||u.st>=30&&q<40||u.st>=80)return done(u);u.wx=0}else u.st=Math.max(0,u.st-3);u.px=u.x;u.py=u.y}return}
}
function separate(){for(const u of G.u){const d=def(u);if(d.mv=='air')continue;const fl=d.mv=='heli';let sx=0,sy=0;near(u.x,u.y,d.r+1.3,v=>{if(v==u)return;const e=def(v);if(e.mv=='air'||(e.mv=='heli')!=fl)return;const a=u.x-v.x,b=u.y-v.y,q=a*a+b*b,R=(d.r+e.r)*.92;if(q<R*R){let l=sq(q);if(l<.01){sx+=(u.id>v.id?.1:-.1);sy+=(u.id%2?.05:-.05);return}const w=e.r/(d.r+e.r)*(R-l)*.45*(v.mvd||!u.mvd?1:.75);sx+=a/l*w;sy+=b/l*w}});
    if(d.mv!='heli'&&d.mv!='ship')for(const b of G.b){const a=u.x-b.x,c=u.y-b.y,R=BD[b.k].r*.8+d.r*.6,q=a*a+c*c;if(q<R*R){const l=sq(q)||.1;sx+=a/l*(R-l)*.4;sy+=c/l*(R-l)*.4}}
    if(sx||sy){const l=sq(sx*sx+sy*sy);if(l>.25){sx*=.25/l;sy*=.25/l}const T=TEAMOF[u.p];if(pass(d.mv,u.x+sx,u.y+sy)&&!inSanct(T,u.x+sx,u.y+sy)){u.x+=sx;u.y+=sy}}}}

function stepB(b){const d=BD[b.k],T=TEAMOF[b.p];if(b.bp>0)return;
  if((d.g||d.a)){if(b.cd>0)b.cd--;if(b.ca>0)b.ca--;let t=b.t?idx.get(b.t):null;if((G.tick+b.id)%5==0||t&&t.hp<=0){const w=d.g||d.a;t=acquire(b,d,T,w.r+1,1);b.t=t?t.id:0}
    if(t&&t.hp>0&&!t.gone){const w=wpn(d,t);if(w){const ds=dist(b,t)-radOf(t),air=w==d.a;if(ds<=w.r&&(!w.min||ds>=w.min)&&(air?b.ca:b.cd)<=0)fire(b,d,t,air)}}}
  const q=b.q[0];if(!q)return;const P=G.P[b.p];
  if(q.u){const ud=UN[b.p][q.u];if(!q.go){if(P.sup+ud.sup>P.cap){if((G.tick+b.id)%50==0)ev({e:'supply',p:b.p});return}q.go=1;P.sup+=ud.sup}
    if(--q.t<=0){b.q.shift();let dx=b.rx?b.rx-b.x:0,dy=b.rx?b.ry-b.y:(T?1:-1);const l=sq(dx*dx+dy*dy)||1;const R=d.r+.8;let x=b.x+dx/l*R,y=b.y+dy/l*R;if(ud.mv=='ship'){const g=nearPass('ship',b.x,b.y,9);if(g){x=g[0];y=g[1]}}
      const u=spawn(b.p,q.u,x,y);ev({e:'train',id:u.id,p:b.p,k:q.u});if(b.rx){const g=nearPass(ud.mv,b.rx,b.ry,20);if(g){order(u,2,g[0]+(rnd()-.5),g[1]+(rnd()-.5));if(!pass(ud.mv,u.tx,u.ty)){u.tx=g[0];u.ty=g[1]}u.gx=g[0];u.gy=g[1]}}}}
  else if(--q.t<=0){b.q.shift();P.up[q.r]++;ev({e:'upg',p:b.p,r:q.r,l:P.up[q.r]})}}

// ---------- 시야 ----------
const spans={};const span=r=>spans[r]||(spans[r]=Array.from({length:2*r+1},(_,i)=>{const y=i-r;let x=0;while((x+1)*(x+1)+y*y<=r*r+r*.6)x++;return x}));
function see(v,x,y,r){const s=span(r),cx=x|0,cy=y|0;for(let j=-r;j<=r;j++){const yy=cy+j;if(yy<0||yy>=H)continue;const w=s[j+r],a=Math.max(0,cx-w),b=Math.min(W-1,cx+w);v.fill(1,yy*W+a,yy*W+b+1)}}
function calcVis(){vis[0].fill(0);vis[1].fill(0);for(const u of G.u){const d=def(u),c=CL[cell(u.x,u.y)];see(vis[TEAMOF[u.p]],u.x,u.y,d.si+(d.mv=='inf'&&(c==1||c==2)?2:0))}for(const b of G.b)see(vis[TEAMOF[b.p]],b.x,b.y,b.bp?3:BD[b.k].si);CITY.forEach((c,i)=>see(vis[G.c[i].o],c.x,c.y,6));for(const s of G.sc)if(s[4]>G.tick)see(vis[s[0]],s[1],s[2],s[3])}

// ---------- 도시·사건 ----------
function cities(){CITY.forEach((c,i)=>{const s=G.c[i];let n=[0,0];near(c.x,c.y,3.5,u=>{const m=def(u);if((m.mv=='inf'||m.mv=='veh')&&!m.eng)n[TEAMOF[u.p]]+=m.co?2.6:m.mv=='inf'?1:.6});const e=1-s.o;if(n[e]>0&&n[s.o]==0){s.cap-=Math.min(6,1.2+n[e])*TN.cap*[0,1.5,1,.7][c.s];s.by=e;if(s.cap<=0){s.o=e;s.cap=100;ev({e:'city',i,o:e});news(`${e?'공산 진영':'자유 진영'}, ${c.n} 점령`,c.x,c.y,e+1)}}else if(n[e]==0&&s.cap<100)s.cap=Math.min(100,s.cap+2.5)})}
export const flags=()=>{const n=[0,0];for(const c of G.c)n[c.o]++;return n};
const cid=n=>CITY.findIndex(c=>c.n==n);const SEO=cid('서울'),PY=cid('평양'),INC=cid('인천'),JEJU=cid('제주');
function end(w,why){if(G.over)return;G.over={w,why};ev({e:'over'})}
function events(){if(G.op)return opEvents(OPS[G.op-1]);const F=G.fl,s=G.tick/TPS;let lost=0,tak=0;CITY.forEach((c,i)=>{if(c.o==0&&G.c[i].o==1)lost++;if(c.o==1&&G.c[i].o==0)tak++});
  if(!F.land&&s>230&&(G.c[SEO].o==1&&lost>=5||lost>=8)){F.land=1;F.unB=1;const c=CITY[INC];news('인천상륙작전 개시. 유엔군 해병대가 인천에 상륙합니다',c.x,c.y,3);
    for(let i=0;i<26;i++)G.sh.push({x:c.x+(rnd()-.4)*9,y:c.y+(rnd()-.5)*9,t:G.tick+10+i*3,d:80,s:2,p:1,k:'he'});F.lt=G.tick+90}
  if(F.lt&&G.tick>=F.lt){F.lt=0;const c=CITY[INC];const q=nearPass('ship',c.x-4,c.y+1)||[c.x-4,c.y];for(let i=0;i<2;i++)spawn(1,'dd',q[0]-i*2,q[1]+i*2);spawn(1,'lst',q[0]-1,q[1]-2);for(let i=0;i<4;i++)spawn(1,'rifle',c.x+off[i+1][0]*1.8,c.y+off[i+1][1]*1.8);spawn(1,'apc',c.x+2,c.y-2);spawn(1,'apc',c.x-2,c.y-2);for(let i=0;i<5;i++)spawn(1,'tank',c.x+off[i+13][0]*.9,c.y+off[i+13][1]*.9);spawn(0,'rifle',c.x+3.4,c.y+2);G.P[1].m+=300;G.P[1].f+=200;ev({e:'landing',x:c.x,y:c.y})}
  if(!F.cn&&s>200&&(G.c[PY].o==0||tak>=CNW()[0])){F.cn=1;F.cnB=1;F.wave=G.tick;G.P[2].m+=350;G.P[2].f+=250;G.P[3].m+=CNW()[3];G.P[3].f+=CNW()[3]*.6;{const k=CITY[cid('강계')];if(G.c[cid('강계')].o==1)for(let i=0;i<5;i++)spawn(2,i<3?'tank':'su',k.x+off[i+7][0]*.7,k.y+off[i+7][1]*.7)}news('중공군 참전. 대규모 병력이 압록강을 건넙니다',CITY[cid('신의주')].x,CITY[cid('신의주')].y,4)}
  if(F.wave&&G.tick<=F.wave+CNW()[1]&&(G.tick-F.wave)%100==0){const A=[[BASE.cn[0]+2,BASE.cn[1]+7],[BASE.cn2[0]+2,BASE.cn2[1]+4]];for(const a of A)for(let i=0;i<CNW()[2];i++)spawn(3,'rifle',a[0]+off[i+1][0]*1.8,a[1]+off[i+1][1]*1.8);if((G.tick-F.wave)%600==0){spawn(3,'mortar',A[1][0],A[1][1]);spawn(3,'at',A[0][0],A[0][1])}}
  if(!F.land&&s>=40&&s<=480&&s%40==0){const c=CITY[12];spawn(1,'rifle',c.x-1,c.y-2);if(s%80==0)spawn(1,'tank',c.x-2,c.y-3);if(s==40)news('유엔군 선발대가 부산에 도착했습니다',c.x,c.y,3)}
  if(F.cn&&!F.rid&&G.tick>=F.wave+1500){F.rid=1;const k=CNW()[4];G.P[1].m+=500*k;G.P[1].f+=350*k;G.P[0].m+=300*k;G.P[0].f+=150*k;const c=CITY[cid('대구')];news('리지웨이 장군 부임. 유엔군과 국군이 반격 물자를 받습니다',c.x,c.y,3)}
  if(!F.unB&&G.tick>G.L*.2){F.unB=1;news('유엔군 본대 도착. 유엔군 병력 한도가 늘어납니다',CITY[12].x,CITY[12].y,3)}
  if(!F.cnB&&G.tick>G.L*.3){F.cnB=1;news('중공군 증원. 중공군 병력 한도가 늘어납니다',BASE.cn[0],BASE.cn[1],4)}
  if(!F.truce&&G.tick>G.L*.8){F.truce=1;news('휴전 회담 막바지. 끝날 때 깃발이 많은 쪽이 이깁니다',CITY[2].x,CITY[2].y,5)}
  const n=flags(),jo=G.c[JEJU].o;if(n[1]-(jo==1)<=0)return end(0,'한반도 전역 점령');if(n[0]-(jo==0)<=0)return end(1,'한반도 전역 점령');
  if(G.tick>=G.L)end(n[0]>n[1]?0:n[1]>n[0]?1:-1,'정전 협정')}

export function step(cmds){if(G.over){G.tick++;return}G.tick++;for(const c of cmds||[])exec(c);hashGrid();
  for(const b of G.b)stepB(b);const L=G.u.length;for(let i=0;i<L;i++){const u=G.u[i];if(u.hp>0&&!u.gone)stepUnit(u)}separate();
  if(G.sh.length){const k=[];for(const s of G.sh)if(s.t<=G.tick)boom(s);else k.push(s);G.sh=k}
  let dead=0;for(const u of G.u)if(u.hp<=0||u.gone){dead=1;idx.delete(u.id);if(u.gone!=2){ev({e:'die',id:u.id,p:u.p,k:u.k,x:u.x,y:u.y,hx:u.hx,hy:u.hy});if(u.cg)for(const c of u.cg)G.P[c.p].l++}}if(dead)G.u=G.u.filter(u=>u.hp>0&&!u.gone);for(const u of G.u)if(u.cg)for(const c of u.cg)c.gone=2;
  dead=0;for(const b of G.b)if(b.hp<=0){dead=1;idx.delete(b.id);if(!b.gone){ev({e:'dieb',id:b.id,p:b.p,k:b.k,x:b.x,y:b.y})}}if(dead)G.b=G.b.filter(b=>b.hp>0);
  if(G.tick%5==0)cities();
  if(G.tick%10==0){sup();G.ls=[last(0),last(1)];G.P.forEach((P,p)=>{const[m,f]=income(p);P.m+=m;P.f+=f});G.sc=G.sc.filter(s=>s[4]>G.tick);events();
    for(const u of G.u)if(u.hp<def(u).hp&&G.tick-u.lh>80){const T=TEAMOF[u.p];if(CITY.some((c,i)=>G.c[i].o==T&&(c.x-u.x)*(c.x-u.x)+(c.y-u.y)*(c.y-u.y)<20)||G.b.some(b=>b.k=='hq'&&TEAMOF[b.p]==T&&(b.x-u.x)*(b.x-u.x)+(b.y-u.y)*(b.y-u.y)<25))u.hp=Math.min(def(u).hp,u.hp+def(u).hp*.02)}}
  if(G.tick%5==0)calcVis()}
