// 진영 균형 재기: node --experimental-default-type=module tools/bal.mjs [사람 자리 -1~3] [분] [판수] [씨앗]. 줄마다 이긴 진영(0 자유, 1 공산)과 끝난 분. 한 설정에 40판 넘게 잴 것
import {newGame,step,S,TN} from '../src/sim.js';import {AI,LV} from '../src/ai.js';
const [hm,min,n,sd,lv]=process.argv.slice(2).map(Number);if(process.env.TN)Object.assign(TN,JSON.parse(process.env.TN));let o_='';
for(let s=0;s<n;s++){let r_=(s*7919+sd*104729+5)|0;Math.random=()=>{let t=r_=(r_+0x6D2B79F5)|0;t=Math.imul(t^t>>>15,1|t);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
 newGame({seed:s*7919+sd*104729+5,min,players:[0,1,2,3].map(q=>({name:'',ai:q==hm?0:1}))});const L=lv||1,ais=[0,1,2,3].map(q=>new AI(q,1));
 while(!S.G.over){const o=[];for(const a of ais)a.think(S.G,o,ais);step(o);S.clearFx()}
 process.stdout.write(`${S.G.over.w} ${(S.G.tick/600).toFixed(0)}\n`)}
