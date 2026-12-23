import {MAPDATA as M} from './mapdata.js';
export const W=M.W,H=M.H,N=W*H;
const dec=s=>{const b=atob(s),a=new Uint8Array(b.length);for(let i=0;i<b.length;i++)a[i]=b.charCodeAt(i);return a};
export const HB=dec(M.h);const cc=dec(M.c);
export const CL=new Uint8Array(N),ZN=new Uint8Array(N); // 지형: 0 평지 1 언덕 2 산 3 바다 4 강 5 길 / 구역: 1 만주 2 일본
for(let i=0;i<N;i++){CL[i]=cc[i]&15;ZN[i]=cc[i]>>4}
export const CITY=M.cities.map(c=>({n:c[0],x:c[1],y:c[2],o:c[3],s:c[4]}));
export const BASE=M.bases,ROADS=M.roads,RIVERS=M.rivers,Y38=M.y38;
export const TN=['평지','언덕','산악','바다','강','도로'];
const cost=(a)=>{const c=new Uint8Array(N);for(let i=0;i<N;i++)c[i]=a[CL[i]];return c};
export const MC={inf:cost([10,14,26,0,30,8]),veh:cost([10,24,0,0,50,7]),ship:cost([0,0,0,10,0,0])};
// 바다 가운데 한두 칸짜리 섬이나 산속의 막힌 틈에 부대가 갇히지 않게 막는다
for(const m of[MC.inf,MC.veh]){const seen=new Uint8Array(N);for(let i=0;i<N;i++){if(!m[i]||seen[i])continue;const q=[i];seen[i]=1;for(let k=0;k<q.length;k++){const u=q[k],x=u%W;for(const v of[x?u-1:-1,x<W-1?u+1:-1,u-W,u+W])if(v>=0&&v<N&&m[v]&&!seen[v]){seen[v]=1;q.push(v)}}if(q.length<12&&!CITY.some(c=>q.includes((c.y|0)*W+(c.x|0))))for(const u of q)m[u]=0}}
for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){const i=y*W+x;if(MC.ship[i]&&(CL[i-1]!=3||CL[i+1]!=3||CL[i-W]!=3||CL[i+W]!=3))MC.ship[i]=22}
export const cell=(x,y)=>{let a=x|0,b=y|0;if(a<0)a=0;if(b<0)b=0;if(a>=W)a=W-1;if(b>=H)b=H-1;return b*W+a};
export const pass=(mv,x,y)=>{if(x<.5||y<.5||x>=W-.5||y>=H-.5)return false;const m=MC[mv];return !m||m[(y|0)*W+(x|0)]>0};
export function line(mv,x0,y0,x1,y1){const m=MC[mv];if(!m)return true;const dx=x1-x0,dy=y1-y0,d=Math.sqrt(dx*dx+dy*dy),n=Math.ceil(d/.35);
  const c0=m[cell(x0,y0)];for(let i=1;i<=n;i++){const c=m[cell(x0+dx*i/n,y0+dy*i/n)];if(!c||c>(c0>14?c0:14))return false}return true}
// 흐름장: 목적지까지의 거리표(정수 버킷 큐)
const cache=new Map(),DX=[1,-1,0,0,1,1,-1,-1],DY=[0,0,1,-1,1,-1,1,-1];
export function field(mv,gx,gy){const g=cell(gx,gy),key=mv+g;let f=cache.get(key);if(f){cache.delete(key);cache.set(key,f);return f}
  const m=MC[mv],D=new Int32Array(N).fill(1e9),BK=512,bk=Array.from({length:BK},()=>[]);let cnt=1,cur=0;D[g]=0;bk[0].push(g);
  while(cnt>0){const q=bk[cur%BK];while(q.length){const u=q.pop();cnt--;if(D[u]!=cur)continue;const ux=u%W,uy=(u/W)|0;
    for(let k=0;k<8;k++){const x=ux+DX[k],y=uy+DY[k];if(x<0||y<0||x>=W||y>=H)continue;const v=y*W+x,c=m[v];if(!c)continue;
      if(k>3&&(!m[uy*W+x]||!m[y*W+ux]))continue;const nd=cur+(k>3?((c*7/5)|0):c);if(nd<D[v]){D[v]=nd;bk[nd%BK].push(v);cnt++}}}cur++}
  if(cache.size>90)cache.delete(cache.keys().next().value);cache.set(key,D);return D}
export function nearPass(mv,x,y,R=14){if(pass(mv,x,y))return[x,y];let b=null,bd=1e9;const cx=x|0,cy=y|0;for(let j=-R;j<=R;j++)for(let i=-R;i<=R;i++){const d=i*i+j*j;if(d<bd&&pass(mv,cx+i+.5,cy+j+.5)){bd=d;b=[cx+i+.5,cy+j+.5]}}return b}
export const NB=[DX,DY];
export const coastal=(x,y,r=3)=>{let n=0;for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++)if(CL[cell(x+i,y+j)]==3)n++;return n>=r*2};
