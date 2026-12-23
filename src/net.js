// 방 코드 멀티플레이. 방장이 명령 순서를 정하고 모두가 같은 계산을 한다.
import {Peer} from 'peerjs';
const PRE='kwar1950-',qs=new URLSearchParams(location.search);
export const canNet=()=>typeof RTCPeerConnection!='undefined'&&!window.claude;
const opt=()=>{const h=qs.get('peer');return h?{host:h.split(':')[0],port:+h.split(':')[1],path:'/',secure:false,config:{iceServers:[]}}:{}};
export const code=()=>{const a='ABCDEFGHJKMNPQRSTUVWXYZ23456789';let s='';for(let i=0;i<5;i++)s+=a[Math.random()*a.length|0];return s};
let pid=0;function tx(c,o){if(!c||!c.open)return;const s=typeof o=='string'?o:JSON.stringify(o);if(s.length<12000){c.send(s);return}const n=Math.ceil(s.length/10000),id=++pid;for(let i=0;i<n;i++)c.send(JSON.stringify({t:'part',id,i,n,d:s.slice(i*10000,i*10000+10000)}))}
function rx(c,f){const P={};c.on('data',d=>{let o;try{o=JSON.parse(d)}catch(e){return}if(o.t=='part'){const p=P[o.id]=P[o.id]||[];p[o.i]=o.d;if(p.filter(x=>x!=null).length==o.n){delete P[o.id];try{o=JSON.parse(p.join(''))}catch(e){return}}else return}f(o)})}
export class Host{constructor(cb){this.cb=cb;this.cs=[];this.code=code();this.open()}
 open(){const p=this.peer=new Peer(PRE+this.code,opt());p.on('open',()=>this.cb.ready?.(this.code));p.on('error',e=>{if(e.type=='unavailable-id'){this.code=code();p.destroy();this.open()}else if(e.type!='peer-unavailable')this.cb.error?.(e.type)});p.on('disconnected',()=>{setTimeout(()=>{if(!p.destroyed)try{p.reconnect()}catch(e){}},1500)});
  p.on('connection',c=>{let op=0;c.on('open',()=>{if(op)return;op=1;const k={c,name:'손님',tok:'',slot:-1,seen:Date.now()};this.cs.push(k);rx(c,o=>{k.seen=Date.now();this.cb.msg(k,o)});c.on('close',()=>this.drop(k));c.on('error',()=>this.drop(k));c.on('iceStateChanged',s=>{if(s=='failed'||s=='closed')this.drop(k)})})});
  this.iv=setInterval(()=>{const t=Date.now();for(const k of this.cs)tx(k.c,{t:'k'});for(const k of[...this.cs]){if(t-k.seen>15000){try{k.c.close()}catch(e){}this.drop(k)}}},3000)}
 drop(k){const i=this.cs.indexOf(k);if(i<0)return;this.cs.splice(i,1);this.cb.left?.(k)}
 all(o){const s=JSON.stringify(o);for(const k of this.cs)if(k.ok)tx(k.c,s)}
 to(k,o){tx(k.c,o)}
 close(){clearInterval(this.iv);this.peer?.destroy()}}
export class Client{constructor(cd,cb){this.cb=cb;this.code=cd;const p=this.peer=new Peer(opt());let ok=0;const to=setTimeout(()=>{if(!ok)cb.error('시간 초과')},20000);p.on('open',()=>{if(this.c)return;const c=this.c=p.connect(PRE+cd,{reliable:true,serialization:'raw'});c.on('open',()=>{if(ok)return;ok=1;clearTimeout(to);cb.open();this.at=Date.now();this.iv=setInterval(()=>{tx(c,{t:'k'});if(Date.now()-this.at>12000)this.end()},3000)});rx(c,o=>{this.at=Date.now();cb.msg(o)});c.on('close',()=>this.end());c.on('iceStateChanged',s=>{if(s=='failed'||s=='closed')this.end()})});p.on('error',e=>{if(!ok){clearTimeout(to);cb.error(e.type=='peer-unavailable'?'그 코드의 방이 없습니다':e.type)}})}
 end(){if(this.dead)return;this.dead=1;clearInterval(this.iv);this.cb.lost()}
 send(o){tx(this.c,o)}
 close(){this.dead=1;clearInterval(this.iv);this.peer?.destroy()}}
