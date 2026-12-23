import os;os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import os
import subprocess,time,json
from playwright.sync_api import sync_playwright
sv=subprocess.Popen(['node','-e',"require('./node_modules/peer').PeerServer({host:'127.0.0.1',port:9000,path:'/'})"]);hs=subprocess.Popen(['python3','-m','http.server','8123','-d','dist'],stderr=subprocess.DEVNULL)
time.sleep(2)
try:
  with sync_playwright() as p:
    b=p.chromium.launch(executable_path=os.environ.get('CHROME'),args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    U='http://127.0.0.1:8123/index.html?q=0&peer=127.0.0.1:9000'
    def mk(n):
        c=b.new_context(viewport=dict(width=1000,height=620));pg=c.new_page();pg.set_default_timeout(60000);pg.on('pageerror',lambda e:print(n,'ERR',e,(e.stack or '')[:400]));pg.on('console',lambda m:print(n,m.text[:300]) if m.type=='error' and 'ERR_' not in m.text else None);pg.goto(U,wait_until='domcontentloaded');pg.wait_for_function('window.KW&&KW.V&&!document.getElementById("ldg")');pg.evaluate('KW.stop(true)');return pg
    A,B,C=mk('A'),mk('B'),mk('C')
    A.click('#m2');A.wait_for_function('document.getElementById("cd").textContent.length==5');code=A.inner_text('#cd');print('방',code)
    for pg,n in((B,'나라'),(C,'가온')):
        pg.click('#m3');pg.fill('#jn',n);pg.fill('#jc',code);pg.click('#jg');pg.wait_for_function('document.getElementById("lobby").classList.contains("on")');print(n,'입장',pg.evaluate('KW.me'))
    C.click('#slots .slot:nth-child(3) >> text=여기로',timeout=5000) if False else None
    A.wait_for_timeout(500);print('방장 화면:',A.inner_text('#slots').replace('\n',' | ')[:400])
    A.click('#lg');A.wait_for_timeout(4000)
    st=lambda pg:pg.evaluate('({m:KW.mode,me:KW.me,t:KW.S.G.tick,ai:KW.S.G.P.map(p=>p.ai+p.name),h:KW.hash(),q:KW.turn.length})')
    for x in(A,B,C):print(st(x))
    # 명령 교환
    B.evaluate('()=>{const g=KW.S.G,p=KW.me;KW.cmd({k:"mv",a:1,ids:g.u.filter(u=>u.p==p&&u.k!="eng").map(u=>u.id),x:85,y:150});const b=g.b.find(b=>b.p==p&&b.k=="bar");KW.cmd({k:"tr",id:b.id,u:"rifle"})}')
    A.evaluate('KW.speed=1')
    def cmp(s):
        A.wait_for_timeout(s*1000)
        r=[x.evaluate('()=>{const o=KW.advance;return {t:KW.S.G.tick}}') for x in(A,B,C)];return r
    # 해시 비교: 같은 틱에서
    H='''()=>new Promise(r=>{const m={};const t0=KW.S.G.tick;const iv=setInterval(()=>{const t=KW.S.G.tick;m[t]=KW.hash();if(t>t0+60){clearInterval(iv);r(m)}},8)})'''
    def same():
        for x in(A,B,C):x.evaluate('h=>{window._h=null;(0,eval)("("+h+")")().then(m=>window._h=m)}',H)
        ms=[]
        for x in(A,B,C):x.wait_for_function('window._h');ms.append(x.evaluate('window._h'))
        k=set(ms[0])&set(ms[1])&set(ms[2]);bad=[t for t in k if len({m[t] for m in ms})>1];print('비교한 계산 단계',len(k),'어긋남',len(bad),'구간',min(map(int,k)),max(map(int,k)))
    same();cmp(15);same()
    print('B 병사 이동 확인',B.evaluate('KW.S.G.u.filter(u=>u.p==KW.me&&u.o).length'))
    # 채팅
    C.evaluate('KW.net.send({t:"chat",m:"안녕하세요"})');A.wait_for_timeout(500);print('채팅 A:',A.inner_text('#log')[-40:])
    # 신호: 손님이 보내면 방장을 거쳐 같은 편에게만 보인다
    B.evaluate('KW.ping(62,102)');A.wait_for_timeout(700);print('신호 A:',A.inner_text('#log')[-60:],'| B:',B.inner_text('#log')[-60:],'| C(상대일 때 없어야 함):',C.evaluate('KW.me'),C.inner_text('#log')[-60:])
    # 나가기와 재입장
    tok=C.evaluate('localStorage.getItem("kw_tok")');C.reload(wait_until='domcontentloaded');A.wait_for_timeout(9000);print('나간 뒤',A.evaluate('KW.S.G.P.map(p=>p.ai+p.name)'))
    C.wait_for_function('window.KW&&KW.V&&!document.getElementById("ldg")');C.evaluate('KW.stop(true)');C.click('#m3');C.fill('#jc',code);C.click('#jg');C.wait_for_function('KW.mode=="client"');A.wait_for_timeout(3000);print('다시 들어온 뒤',st(C),A.evaluate('KW.S.G.P.map(p=>p.ai+p.name)'));same()
    # 강제 어긋남 복구
    B.evaluate('KW.S.G.P[3].m+=77');A.wait_for_timeout(12000);same()
    A.close();B.wait_for_function('document.getElementById("lost").classList.contains("on")');B.click('#l2');t=st(B);B.wait_for_timeout(1500);print('방장 이탈 후 이어하기',t['t'],'->',st(B))
    b.close()
finally:sv.kill();hs.kill()
