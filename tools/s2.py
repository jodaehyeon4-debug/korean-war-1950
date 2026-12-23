from shot import run
FF='''(a)=>{const K=KW;K.stop(true);const all=a.all;for(let i=0;i<a.n&&!K.S.G.over;i++){const o=[];const g=K.S.G;for(let p=0;p<4;p++)if(all||g.P[p].ai)K.ais[p].think(g,o,K.ais);K.advance(o)}K.stop(false)}'''
def f(pg):
    pg.click('#m1');pg.wait_for_timeout(500);pg.screenshot(path='/tmp/g0.png')
    pg.click('#lg');pg.wait_for_timeout(1500);pg.screenshot(path='/tmp/g1.png')
    pg.evaluate(FF,dict(n=500,all=1))
    pg.evaluate('''()=>{const g=KW.S.G;const b=g.b.find(b=>b.p==0&&b.k=="bar");KW.sel=new Set([b.id]);KW.cmd({k:"tr",id:b.id,u:"rifle"});KW.cmd({k:"tr",id:b.id,u:"at"});KW.V.lookAt(56,117)}''')
    pg.wait_for_timeout(2500);pg.screenshot(path='/tmp/g2.png')
    pg.evaluate(FF,dict(n=4200,all=1))
    pg.evaluate('''()=>{const g=KW.S.G;const h=g.u.filter(u=>u.t&&u.p==1&&u.k!="jet")[0]||g.u[0];KW.V.lookAt(h.x,h.y);KW.V.tz=KW.V.z=24;KW.sel=new Set(g.u.filter(u=>u.p==0&&u.k!="eng").map(u=>u.id))}''')
    pg.wait_for_timeout(2500);pg.screenshot(path='/tmp/g3.png')
    print(pg.evaluate('()=>JSON.stringify(KW.S.G.P.map(p=>[p.m|0,p.sup]))+KW.S.G.tick'))
if __name__=="__main__":run(f)
