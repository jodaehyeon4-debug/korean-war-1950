// 컴퓨터 사령관. 방장의 컴퓨터에서만 돌고, 사람과 똑같이 명령을 내린다.
import {UN,BD,UPG,PW,FPW,TPS} from './data.js';
import {S,def,has,canPlace,pwCheck,teamOf,inSanct,opOf} from './sim.js';
import {CITY,BASE,CL,ZN,cell,pass,nearPass,W,H} from './map.js';
export const LV=[{n:'쉬움',w:90,dt:32,hc:.7,b:.75},{n:'보통',w:35,dt:16,hc:1,b:1},{n:'어려움',w:0,dt:10,hc:1.2,b:1.1},{n:'최강',w:0,dt:8,hc:1.5,b:1.2}];
const D=(a,b)=>Math.sqrt((a.x-b.x)**2+(a.y-b.y)**2),pw=u=>{const d=def(u);return (d.m+d.f*.6)/70*(.3+.7*u.hp/d.hp)};
const WT=[{rifle:4,at:2,flame:1,mortar:1.6,td:2.4,arty:1.7,aa:.4,flak:.25,car:.8,prop:1.6,obs:.25},{rifle:3,at:1.4,mortar:1,tank:3,heavy:2.4,arty:1.1,spg:1.2,car:0,apc:.4,aa:.4,flak:.25,jet:1.5,bomber:1,cas:1.2,dd:.5},{rifle:4.2,at:1.3,mortar:1.4,tank:3.2,su:1.4,arty:1.4,car:.8,aa:.5,flak:.3,prop:1.2,cas:1.1},{rifle:6,at:2,mortar:2,tank:1.4,rocket:1.4,spg:1.2,aa:.6,flak:.3,jet:1.8,prop:.5,bomber:.6}];
export class AI{
 constructor(p,lv=1){this.p=p;this.T=teamOf[p];this.lv=LV[lv]||LV[1];this.n=p*3;this.tgt=-1;this.ph='g';this.pt=0;this.job=new Map();this.air=null;this.bldT=0;this.near={};this.ask=null}
 // 동료 사람의 신호: 90초 동안 그 도시를 먼저 치거나 지킨다
 order(i,tick){this.ask={i,t:tick+900}}
 think(G,out,mates){if(G.over||(G.tick+this.n)%this.lv.dt)return;const p=this.p,P=G.P[p],T=this.T;if(P.off)return;const op=opOf();if(op&&op.foc&&(!this.ask||this.ask.f))this.ask={i:CITY.findIndex(q=>q.n==op.foc[T]),t:G.tick+99,f:1};const t=G.tick/TPS;const c=o=>{o.p=p;out.push(o)};
  const my=G.u.filter(u=>u.p==p),bl=G.b.filter(b=>b.p==p);const eng=my.filter(u=>def(u).eng),cnt=k=>bl.filter(b=>b.k==k).length;
  const gr=[],en=[],al=[];for(const u of G.u){const d=def(u);if(d.ar=='air'||d.mv=='ship'||d.eng)continue;const o={u,x:u.x,y:u.y,w:pw(u)};if(teamOf[u.p]==T){al.push(o);if(u.p==p&&!ZN[cell(u.x,u.y)]||u.p==p&&p==3)gr.push(o)}else en.push(o)}
  for(const b of G.b)if(teamOf[b.p]!=T&&!b.bp&&(b.k=='bunker'||b.k=='gun'))en.push({x:b.x,y:b.y,w:2.2});
  const pow=(a,x,y,r)=>{let s=0;for(const o of a){const i=o.x-x,j=o.y-y;if(i*i+j*j<r*r)s+=o.w}return s};
  const E=CITY.map(q=>pow(en,q.x,q.y,10)),F=CITY.map(q=>pow(al,q.x,q.y,10)),own=i=>G.c[i].o==T;this.E=E;
  const safe=(x,y)=>pow(en,x,y,13)<1;
  this.build(G,c,P,p,T,t,eng,bl,cnt,safe,E);this.train(G,c,P,p,T,t,eng,bl,my,en,E);
  // 방어
  const free=new Set(gr);const send=(l,x,y,tag)=>{const ids=[];for(const o of l){const j=this.job.get(o.u.id);if(j!==tag||o.u.o==0&&D(o,{x,y})>5){this.job.set(o.u.id,tag);ids.push(o.u.id)}}if(ids.length)c({k:'mv',a:1,ids,x,y})};
  const dl=CITY.map((q,i)=>i).filter(i=>own(i)&&E[i]>.6).sort((a,b)=>(CITY[b].s*3+E[b])-(CITY[a].s*3+E[a]));
  const tot=gr.reduce((s,o)=>s+o.w,0);let used=0;
  for(const i of dl){const q=CITY[i];let need=E[i]*1.35+1-(F[i]-pow(gr,q.x,q.y,10));if(need<=0)continue;const l=[...free].map(o=>[D(o,q),o]).filter(a=>a[0]<34).sort((a,b)=>a[0]-b[0]);let g=0;const s=[];for(const[d,o]of l){if(g>=need||used>tot*.8)break;s.push(o);g+=o.w;used+=o.w;free.delete(o)}
   if(F[i]+g<E[i]*.45&&s.length&&CITY[i].s<3){const b=this.nearOwn(G,q,i,E);if(b>=0){send(s,CITY[b].x,CITY[b].y,'r'+b);continue}}send(s,q.x,q.y,'d'+i)}
  // 동료가 신호한 도시
  if(this.ask&&G.tick>this.ask.t)this.ask=null;const ask=this.ask?this.ask.i:-1;
  if(ask>=0&&own(ask)){const q=CITY[ask],l=[...free].sort((a,b)=>D(a,q)-D(b,q)),s=[];let g=0;for(const o of l){if(g>tot*.55)break;g+=o.w;s.push(o);free.delete(o)}send(s,q.x,q.y,'d'+ask)}
  // 공격
  // 사람과 맞설 때는 쉬움과 보통에서 첫 공격을 늦춰 준비할 틈을 준다
  const rest_=!op&&G.tick<this.lv.w*TPS&&G.P.some((q,i)=>!q.ai&&teamOf[i]!=T);const fr=[...free];if(fr.length&&!rest_){let cx=0,cy=0,w=0;for(const o of fr){cx+=o.x*o.w;cy+=o.y*o.w;w+=o.w}cx/=w;cy/=w;
   const ok=this.tgt>=0&&!own(this.tgt);if(ask>=0&&!own(ask)){if(this.tgt!=ask){this.tgt=ask;this.ph='g';this.pt=G.tick}}else if(!ok||(G.tick-this.pt>900&&this.ph=='g')){let b=-1,bs=-1;CITY.forEach((q,i)=>{if(own(i)||q.n=='제주')return;const d=D(q,{x:cx,y:cy});const nb=Math.min(...CITY.map((r,j)=>own(j)?D(q,r):99));let s=(1+q.s*.7)/(1+d/22)/(1+nb/16)/(1+Math.max(0,E[i]-w*.5)*.12);for(const m of mates)if(m!=this&&m.T==T&&m.tgt==i)s*=1.6;const ap=pow(al,q.x,q.y,16)-pow(gr,q.x,q.y,16);s*=1+Math.min(1,ap*.05);if(s>bs){bs=s;b=i}});if(b!=this.tgt)this.ph='g';this.tgt=b;this.pt=G.tick}
   if(this.tgt>=0){const q=CITY[this.tgt],R=this.nearOwn(G,q,this.tgt,E),r=R>=0?CITY[R]:{x:cx,y:cy};this.R=R;
    const loc=pow(fr,q.x,q.y,13),loA=pow(al,q.x,q.y,13),at=pow(fr,r.x,r.y,9),e=E[this.tgt];
    if(this.ph=='g'){send(fr,r.x+(q.x-r.x)*.08,r.y+(q.y-r.y)*.08,'g'+R);const need=(e*1.15/this.lv.b+3);if((at>w*.6&&w+loA*.5>need)||(G.tick-this.pt>500&&w>e*.9&&w>4)||(ask==this.tgt&&G.tick-this.pt>200&&w>e*.5)){this.ph='a';this.pt=G.tick}}
    else{const go=fr.filter(o=>this.job.get(o.u.id)=='a'+this.tgt||D(o,r)<14||D(o,q)<18),rest=fr.filter(o=>!go.includes(o));send(go,q.x,q.y,'a'+this.tgt);send(rest,r.x,r.y,'g'+R);
     if(loA<e*.42&&loc>0&&G.tick-this.pt>150&&w<e*.8){this.ph='g';this.pt=G.tick}if(G.tick-this.pt>1800){this.ph='g';this.pt=G.tick;this.tgt=-1}}}}
  this.airsea(G,c,P,p,T,my,E,F,bl);this.powers(G,c,P,p,T,E,F,en,al,t);if(this.job.size>900)this.job.clear()}
 nearOwn(G,q,not,E){let b=-1,bd=1e9;CITY.forEach((r,i)=>{if(i==not||G.c[i].o!=this.T||r.n=='제주')return;const d=D(q,r)+E[i]*1.5;if(d<bd){bd=d;b=i}});return b}
 spot(p,k,a,R=9){for(let i=0;i<34;i++){const an=Math.random()*6.283,r=BD[k].r+2+Math.random()*R*(.3+i/34),x=a.x+Math.cos(an)*r,y=a.y+Math.sin(an)*r;if(x>1&&y>1&&x<W-1&&y<H-1&&!canPlace(p,k,x,y))return[x,y]}return null}
 build(G,c,P,p,T,t,eng,bl,cnt,safe,E){const idle=eng.filter(u=>u.o==0);
  for(const b of bl)if(b.bp&&!eng.some(u=>u.at==b.id||u.t==b.id)&&idle.length){const u=idle.pop();c({k:'at',ids:[u.id],t:b.id})}
  if(G.tick<this.bldT||!eng.length)return;const m=t/60,done=k=>bl.some(b=>b.k==k&&!b.bp);const pend=eng.filter(u=>u.o==5&&!u.at).map(u=>u.bk);if(pend.length>1)return;
  const W_=[];const hq=cnt('hq'),wh=2+(m>1.5)+(m>4)+(m>8)+(m>13)+(m>20);
  const fr=T==0?1:1;if(cnt('bar')<1)W_.push('bar');if(!cnt('fac')&&(m>.6||p==0))W_.push('fac');if(hq<wh)W_.push('hq');if(cnt('bar')<(P.m>500?4:p==3?3:2))W_.push('bar');if(!cnt('lab')&&m>3)W_.push('lab');if(cnt('air')<(p==1?1+(m>9):1)&&m>4)W_.push('air');if(!cnt('radio')&&m>5)W_.push('radio');if(cnt('fac')<(P.m>600||m>8?2:1))W_.push('fac');
  const eair=G.u.filter(u=>teamOf[u.p]!=T&&def(u).ar=='air').length;if(cnt('aa')<Math.min(5,eair*.5)&&m>3)W_.push('aa');if(P.m>380&&cnt('bunker')<(p==0?7:3))W_.push('bunker');if(P.m>800&&cnt('gun')<3)W_.push('gun');if(P.m>900&&cnt('fac')<4)W_.push('fac');
  this.save=0;for(const k of W_){const d=BD[k];if(d.req&&!done(d.req))continue;if(P.m<d.m||P.f<d.f){if(k=='hq'||k=='fac'||k=='air'){this.save=d.m;return}continue}
   let an=[];const ci=CITY.map((q,i)=>({...q,i})).filter(q=>G.c[q.i].o==T&&q.n!='제주'&&safe(q.x,q.y));
   if(k=='hq')an=ci.filter(q=>!G.b.some(b=>b.k=='hq'&&D(b,q)<8)).sort((a,b)=>this.rear(a)-this.rear(b));else if(k=='bunker'||k=='gun'||k=='aa')an=k=='aa'?bl.filter(b=>b.k=='hq'&&safe(b.x,b.y)):ci.filter(q=>!bl.some(b=>b.k==k&&D(b,q)<6)).sort((a,b)=>this.rear(b)-this.rear(a)).slice(0,4);else an=bl.filter(b=>b.k=='hq'&&safe(b.x,b.y)&&(k=='air'||k=='lab'||p!=1||!ZN[cell(b.x,b.y)]));
   if(p==3&&k=='hq'&&hq<3)an=[...an];if(!an.length)continue;const a=k=='hq'?an[0]:an[Math.random()*an.length|0];const s=this.spot(p,k,a,k=='hq'?6:8);if(!s)continue;
   const e=(idle.length?idle:eng.filter(u=>u.o!=5&&u.o!=9)).filter(u=>ZN[cell(u.x,u.y)]==2?ZN[cell(s[0],s[1])]==2:ZN[cell(s[0],s[1])]!=2).sort((x,y)=>D(x,a)-D(y,a))[0];if(!e)continue;c({k:'bd',ids:[e.id],b:k,x:s[0],y:s[1]});this.bldT=G.tick+40;break}
  if(idle.length){const h=G.b.find(b=>teamOf[b.p]==T&&!b.bp&&b.hp<BD[b.k].hp*.8&&D(b,idle[0])<25&&safe(b.x,b.y));if(h)c({k:'at',ids:[idle[0].id],t:h.id})}}
 rear(q){return this.T==0?-q.y:q.y} // 작을수록 후방
 train(G,c,P,p,T,t,eng,bl,my,en,E){const hqs=bl.filter(b=>b.k=='hq'&&!b.bp);const qE=hqs.reduce((n,b)=>n+b.q.length,0);if(eng.length+qE<Math.min(5,3+t/300)&&hqs.length){const h=hqs.filter(b=>p!=1||!ZN[cell(b.x,b.y)])[0]||hqs[0];if(!h.q.length)c({k:'tr',id:h.id,u:'eng'})}
  const hot=E.some((e,i)=>e>7&&G.c[i].o==T);if(this.save&&P.m<this.save+60&&((G.tick/250|0)%3<(hot?1:2)))return;let m=P.m,f=P.f;const eh=G.u.filter(u=>teamOf[u.p]!=T&&def(u).ar=='heavy').length,ea=G.u.filter(u=>teamOf[u.p]!=T&&def(u).ar=='air').length,n={};for(const u of my)n[u.k]=(n[u.k]||0)+1;for(const b of bl)for(const q of b.q)if(q.u)n[q.u]=(n[q.u]||0)+1;
  if(P.sup>=P.cap-1)return;const ord={fac:0,air:1,port:2,bar:3};for(const b of bl.filter(b=>ord[b.k]!=null).sort((a,b)=>ord[a.k]-ord[b.k])){if(b.bp||!BD[b.k].tr||b.k=='hq'||b.q.length>=(P.m>700?3:1)+(b.k=='bar'?1:0)||(p==1&&ZN[cell(b.x,b.y)]==2&&b.k!='air'&&b.k!='port'))continue;
   let best=null,bs=0;for(const k of BD[b.k].tr){const d=UN[p][k];if(!d||!WT[p][k])continue;let w=WT[p][k];if(k=='at'||k=='td')w*=1+eh*.09;if(k=='aa'||k=='flak')w*=1+ea*.7;if(k=='obs'&&(n.obs||0)>0||k=='flak'&&(n.flak||0)>3)w=0;if((k=='jet'||k=='prop'||k=='cas')&&(n[k]||0)>7)w=0;if(k=='dd'&&(n.dd||0)>3)w=0;w*=(.6+Math.random()*.8)/(1+(n[k]||0)*(d.co?2:1));if(w>bs){bs=w;best=k}}
   if(!best)continue;const d=UN[p][best];if(m>=d.m&&f>=d.f){m-=d.m;f-=d.f;c({k:'tr',id:b.id,u:best})}else if((b.k=='fac'||b.k=='air')&&f>=d.f&&!b.q.length&&!hot)m-=d.m*.7;else if(b.k=='bar'&&m>=UN[p].rifle.m&&f<d.f){m-=UN[p].rifle.m;c({k:'tr',id:b.id,u:'rifle'})}}
  const lab=bl.find(b=>b.k=='lab'&&!b.bp&&!b.q.length);if(lab&&P.m>260){const l=['eco','atk','arm','atk','arm','mob'].filter(k=>P.up[k]<UPG[k].max).sort((a,b)=>P.up[a]-P.up[b]);if(l.length)c({k:'rs',id:lab.id,u:l[0]})}}
 airsea(G,c,P,p,T,my,E,F,bl){const pl=my.filter(u=>def(u).mv=='air'),sh=my.filter(u=>u.k=='dd'||u.k=='pt');if(!pl.length&&!sh.length)return;let h=-1,hs=-1;CITY.forEach((q,i)=>{const s=Math.min(E[i],F[i]+4)*(1+(G.c[i].o==T?.5:0))+(i==this.tgt&&this.ph=='a'?3:0);if(s>hs){hs=s;h=i}});
  const home=bl.find(b=>b.k=='air')||bl.find(b=>b.k=='hq');const go=[],back=[];for(const u of pl){const lo=u.hp<def(u).hp*.35,re=this.job.get(u.id)=='h'&&u.hp<def(u).hp*.85;if((lo||re)&&home){if(this.job.get(u.id)!='h'){this.job.set(u.id,'h');const hq=bl.filter(b=>b.k=='hq').sort((a,b)=>D(a,u)-D(b,u))[0]||home;c({k:'mv',a:0,ids:[u.id],x:hq.x,y:hq.y})}}else if(h>=0&&(this.job.get(u.id)!='h'+h)){this.job.set(u.id,'h'+h);go.push(u.id)}}
  if(go.length)c({k:'mv',a:1,ids:go,x:CITY[h].x,y:CITY[h].y});
  if(sh.length&&G.tick%5==0||sh.some(u=>!this.job.has(u.id))){let b=null,bs=.8;CITY.forEach((q,i)=>{const g=nearPass('ship',q.x,q.y,9);if(!g)return;const s=E[i]*(G.c[i].o==T?1.4:1);if(s>bs){bs=s;b=[g,i]}});if(b){const ids=sh.filter(u=>this.job.get(u.id)!='s'+b[1]).map(u=>u.id);for(const i of ids)this.job.set(i,'s'+b[1]);if(ids.length)c({k:'mv',a:1,ids,x:b[0][0],y:b[0][1]})}}}
 powers(G,c,P,p,T,E,F,en,al,t){if(t<40||P.m<200)return;for(const w of FPW[p]){if(w=='scan'||(P.cd[w]||0)>G.tick||pwCheck(p,w))continue;
   if(w=='stu'||w=='wave'){let b=-1,bs=1.5;CITY.forEach((q,i)=>{if(G.c[i].o!=T||q.n=='제주')return;const s=E[i];if(s>bs){bs=s;b=i}});if(b<0&&P.m>600&&this.R>=0)b=this.R;if(b>=0){c({k:'pw',w,x:CITY[b].x,y:CITY[b].y+1.5});return}}
   else if(w=='b29'||w=='barr'){let b=null,bs=5;for(let i=0;i<14&&en.length;i++){const o=en[Math.random()*en.length|0];let s=0;for(const e of en)if(Math.abs(e.x-o.x)<(w=='b29'?6:3)&&Math.abs(e.y-o.y)<3)s+=e.w;if(s>bs&&!pwCheck(p,w,o.x,o.y)){bs=s;b=o}}if(b){c({k:'pw',w,x:b.x,y:b.y});return}}
   else if(w=='bugle'){if(this.ph=='a'&&this.tgt>=0&&F[this.tgt]>5&&E[this.tgt]>2){c({k:'pw',w});return}}
   else if(w=='para'||w=='guer'){if(P.m<420)continue;let b=null,bs=0;CITY.forEach((q,i)=>{if(G.c[i].o==T||q.n=='제주'||E[i]>1.5)return;const s=1+q.s;if(s>bs)for(let k=0;k<8;k++){const x=q.x+(Math.random()-.5)*(w=='para'?6:16),y=q.y+(Math.random()-.5)*(w=='para'?6:16);if(!pwCheck(p,w,x,y)){bs=s;b=[x,y];break}}});if(b){c({k:'pw',w,x:b[0],y:b[1]});return}}}}
}
export function makeAIs(G,lv){return G.P.map((P,i)=>new AI(i,Array.isArray(lv)?lv[i]:lv))}
