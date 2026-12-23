import {newGame,step,S,hash,snap,load} from '../src/sim.js';import {AI} from '../src/ai.js';
const o={seed:4242,min:20,players:[0,1,2,3].map(()=>({name:'',ai:1}))};newGame(o);const ais=[0,1,2,3].map(p=>new AI(p,2));const C=[],Hs=[];let mid=null;
while(!S.G.over&&C.length<12000){const c=[];for(const a of ais)a.think(S.G,c,ais);const j=JSON.parse(JSON.stringify(c));C.push(j);step(j);S.clearFx();Hs.push(hash());if(S.G.tick==5000)mid=snap()}
console.log('기록',C.length,'유닛',S.G.u.length,JSON.stringify(S.G.over));
newGame(o);let b=0;for(let i=0;i<C.length;i++){step(JSON.parse(JSON.stringify(C[i])));S.clearFx();if(hash()!=Hs[i]){b++;if(b==1)console.log('첫 어긋남',i)}}console.log('처음부터 재생 어긋남',b);
load(JSON.parse(mid));b=0;for(let i=5000;i<C.length;i++){step(JSON.parse(JSON.stringify(C[i])));S.clearFx();if(hash()!=Hs[i]){b++;if(b==1)console.log('첫 어긋남',i)}}console.log('중간 저장본에서 재생 어긋남',b,'저장본',mid.length>>10,'KB');
