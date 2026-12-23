import os;os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import os
import sys,time
from playwright.sync_api import sync_playwright
def run(fn,q=1,w=1440,h=810,url='file://'+os.getcwd()+'/dist/index.html'):
    with sync_playwright() as p:
        b=p.chromium.launch(executable_path=os.environ.get('CHROME'),args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
        pg=b.new_page(viewport=dict(width=w,height=h));pg.set_default_timeout(120000)
        pg.on('console',lambda m:print('LOG',m.type,m.text[:900]) if m.type in('error','warning') and 'GPU stall' not in m.text and 'ERR_' not in m.text else None);pg.on('pageerror',lambda e:print('ERR',e,(e.stack or '')[:600]))
        t=time.time();pg.goto(url+f'?q={q}',wait_until='domcontentloaded');pg.wait_for_function('window.KW&&KW.V&&!document.getElementById("ldg")');print('load',round(time.time()-t,1))
        fn(pg);b.close()
