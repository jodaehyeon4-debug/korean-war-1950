// 역사 작전 시험: node --experimental-default-type=module tools/optest.mjs [작전] [판수] [난이도 0~3] — 사람 자리도 컴퓨터가 맡는다
import {newGame,step,S,opStars,opState} from '../src/sim.js';import {AI,LV} from '../src/ai.js';import {OPS} from '../src/ops.js';import {CITY} from '../src/map.js';
const only=process.argv[2]||'',N=+process.argv[3]||6,lv=+(process.argv[4]??1);
for(const[i,p]of OPS.entries()){if(only&&!only.split(',').includes(p.id)||p.id=='train')continue;let w=0,st=[0,0,0],T=[],why={},los=[];for(let s=0;s<N;s++){let r_=s*991+7;Math.random=()=>{let t=r_=(r_+0x6D2B79F5)|0;t=Math.imul(t^t>>>15,1|t);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
  newGame({seed:s*37+3,op:i+1,ow:[.7,1,1.25,1.5][lv],players:[0,1,2,3].map(q=>({name:'',ai:1,hc:q<2?1:LV[lv].hc}))});const ais=[0,1,2,3].map(q=>new AI(q,q<2?1:lv));
  while(!S.G.over){const o=[];for(const a of ais){if(p.goal.k=='reach'&&a.p==1)continue;a.think(S.G,o,ais)}
   if(p.goal.k=='reach'&&S.G.tick%60==1){const c=CITY.find(c=>c.n==p.goal.c[0]);o.push({p:1,k:'mv',a:1,ids:S.G.u.filter(u=>u.p==1).map(u=>u.id),x:c.x,y:c.y})}step(o);S.clearFx()}
  const z=opStars(p.me[0]);z.forEach((v,k)=>st[k]+=v);if(S.G.over.w==0)w++;T.push((S.G.tick/600).toFixed(1));los.push(S.G.P[p.me[0]].l);why[S.G.over.why]=(why[S.G.over.why]||0)+1}
 console.log(p.n,'이김',w+'/'+N,'별',st.join(' '),'시간',T.join(' '),'손실',los.join(' '),JSON.stringify(why))}
