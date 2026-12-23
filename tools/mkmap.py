import numpy as np, json, heapq, base64
from PIL import Image, ImageDraw
W,H=144,216; K=H/10.2; LA1=43.12; LO0=123.55; C=0.788
def xy(la,lo): return (lo-LO0)*C*K,(LA1-la)*K
S=8
ct=json.load(open('tools/ctry.json'))
def ras(ids):
    im=Image.new('L',(W*S,H*S),0);d=ImageDraw.Draw(im)
    for i in ids:
        for poly in ct[i]:
            pts=[tuple(v*S for v in xy(p[1],p[0])) for p in poly[0]]
            if len(pts)>2:d.polygon(pts,fill=255)
    if '410' in ids:
        for la,lo,r in((37.5,130.87,1.3),(37.24,131.87,.55),(33.38,126.55,0),(34.87,128.62,1.2),(37.95,124.7,.9)):
            x,y=xy(la,lo)
            if r:d.ellipse([(x-r)*S,(y-r)*S,(x+r)*S,(y+r)*S],fill=255)
    return np.asarray(im.resize((W,H),Image.BOX)).astype(float)/255
kr=ras(['410','408']);cn=ras(['156','643']);jp=ras(['392'])
land=np.maximum(np.maximum(kr,cn),jp); land=np.minimum(kr+cn+jp,1)
z=np.load('tools/sub.npz');la,lo,t=z['la'],z['lo'],z['t']
yy,xx=np.mgrid[0:H,0:W]; LA=LA1-(yy+.5)/K; LO=(xx+.5)/(K*C)+LO0
fi=(la[0]-LA)/(la[0]-la[1]); fj=(LO-lo[0])/(lo[1]-lo[0])
i0=np.clip(fi.astype(int),0,len(la)-2);j0=np.clip(fj.astype(int),0,len(lo)-2);a=fi-i0;b=fj-j0
E=t[i0,j0]*(1-a)*(1-b)+t[i0+1,j0]*a*(1-b)+t[i0,j0+1]*(1-a)*b+t[i0+1,j0+1]*a*b
E=np.maximum(E,8)
isl=land>=.42
# --- cities
cities=[("서울",37.52,127.0,0,3),("인천",37.45,126.66,0,1),("개성",37.97,126.55,0,1),("춘천",37.88,127.73,0,1),("강릉",37.73,128.85,0,1),("원주",37.34,127.95,0,1),("대전",36.35,127.38,0,2),("전주",35.82,127.13,0,1),("광주",35.16,126.85,0,1),("대구",35.87,128.6,0,2),("안동",36.57,128.72,0,1),("포항",36.03,129.3,0,1),("부산",35.2,129.0,0,3),("마산",35.22,128.5,0,1),("제주",33.42,126.53,0,1),
("평양",39.02,125.75,1,3),("해주",38.08,125.72,1,1),("철원",38.3,127.2,1,1),("원산",39.12,127.38,1,2),("함흥",39.92,127.5,1,2),("신의주",40.0,124.55,1,1),("안주",39.62,125.7,1,1),("강계",40.95,126.6,1,1),("장진",40.42,127.15,1,1),("혜산",41.32,128.17,1,1),("청진",41.8,129.72,1,2),("성진",40.72,129.13,1,1),("나진",42.27,130.3,1,1),("회령",42.35,129.7,1,1),("양양",38.1,128.55,1,1)]
bases={"cn":(40.62,124.45),"cn2":(41.45,126.0),"jp":(33.55,130.55),"cnport":(39.98,124.1)}
rivers={"압록강":[(41.95,128.1),(41.45,128.05),(41.5,127.6),(41.75,127.0),(41.7,126.75),(41.3,126.45),(41.0,126.0),(40.75,125.6),(40.5,125.05),(40.2,124.6),(40.05,124.38),(39.85,124.25)],
"두만강":[(42.0,128.3),(42.05,128.95),(42.4,129.35),(42.75,129.75),(42.98,130.1),(42.65,130.35),(42.45,130.6),(42.25,130.75)],
"청천강":[(40.35,126.5),(40.1,126.2),(39.85,125.95),(39.7,125.6),(39.55,125.3)],"대동강":[(40.0,126.9),(39.6,126.4),(39.3,126.05),(39.05,125.85),(38.85,125.65),(38.68,125.2)],
"임진강":[(38.7,127.0),(38.3,126.95),(38.05,126.95),(37.9,126.75),(37.77,126.6)],"한강":[(37.1,128.4),(37.15,128.0),(37.3,127.7),(37.52,127.35),(37.53,127.1),(37.55,126.85),(37.7,126.65),(37.78,126.5)],"북한강":[(38.3,127.75),(37.95,127.6),(37.75,127.5),(37.52,127.35)],
"금강":[(35.75,127.6),(36.1,127.65),(36.45,127.5),(36.45,127.15),(36.2,126.95),(36.0,126.7)],"낙동강":[(36.85,128.9),(36.55,128.75),(36.5,128.4),(36.35,128.3),(36.0,128.4),(35.75,128.42),(35.5,128.42),(35.38,128.65),(35.35,128.9),(35.1,128.92)],"섬진강":[(35.6,127.2),(35.35,127.3),(35.15,127.6),(34.95,127.75)]}
def seg(p,q,st=.25):
    n=max(2,int(np.hypot(q[0]-p[0],q[1]-p[1])/st));return [(p[0]+(q[0]-p[0])*k/n,p[1]+(q[1]-p[1])*k/n) for k in range(n+1)]
rng=np.random.default_rng(7)
def wiggle(pts):
    P=[xy(*p) for p in pts]
    # catmull
    out=[];Q=[P[0]]+P+[P[-1]]
    for i in range(1,len(Q)-2):
        for u in np.arange(0,1,.08):
            p0,p1,p2,p3=[np.array(v) for v in Q[i-1:i+3]]
            out.append(tuple(.5*((2*p1)+(-p0+p2)*u+(2*p0-5*p1+4*p2-p3)*u*u+(-p0+3*p1-3*p2+p3)*u**3)))
    return out+[P[-1]]
rv={k:wiggle(v) for k,v in rivers.items()}
river=np.zeros((H,W),bool)
for k,P in rv.items():
    for p,q in zip(P,P[1:]):
        for x,y in seg(p,q):
            ix,iy=int(x),int(y)
            if 0<=ix<W and 0<=iy<H and isl[iy,ix]: river[iy,ix]=1
# keep city/base surroundings land & flat
def flat(x,y,r,target=None):
    d=np.hypot(xx+.5-x,yy+.5-y);m=np.clip(1-(d-r)/(r*.9),0,1)
    h=min(E[int(y),int(x)],140) if target is None else target
    return m,h
CX=[]
for n,la_,lo_,o,s in cities:
    x,y=xy(la_,lo_)
    if not isl[int(y),int(x)]:
        d=np.hypot(xx+.5-x,yy+.5-y)+(~isl)*99;k=np.unravel_index(d.argmin(),d.shape);x,y=k[1]+.5,k[0]+.5;print('moved',n)
    m,h=flat(x,y,2.6 if s<3 else 3.4);E=E*(1-m)+h*m
    CX.append([n,round(x,1),round(y,1),o,s])
BX={}
for k,(a_,b_) in bases.items():
    x,y=xy(a_,b_);BX[k]=[round(x,1),round(y,1)]
    if k!='cnport':
        m,h=flat(x,y,6 if k!='jp' else 5,60);E=E*(1-m)+h*m
# roads by dijkstra
roads=[("개성","서울"),("서울","인천"),("서울","춘천"),("서울","원주"),("서울","대전"),("원주","강릉"),("원주","안동"),("춘천","원주"),("춘천","철원"),("서울","철원"),("철원","원산"),("개성","평양"),("개성","해주"),("해주","평양"),("평양","안주"),("안주","신의주"),("안주","강계"),("평양","원산"),("원산","함흥"),("원산","양양"),("양양","강릉"),("강릉","포항"),("안동","대구"),("대구","포항"),("대구","부산"),("대구","대전"),("부산","마산"),("마산","광주"),("대구","마산"),("전주","대전"),("전주","광주"),("포항","부산"),("함흥","장진"),("장진","강계"),("함흥","성진"),("성진","청진"),("청진","나진"),("청진","회령"),("성진","혜산"),("신의주","cn"),("강계","cn2"),("cn","cn2"),("춘천","양양"),("장진","혜산"),("회령","나진"),("원주","대전")]
pos={c[0]:(c[1],c[2]) for c in CX};pos.update({k:tuple(v) for k,v in BX.items()})
zone=np.where(isl&(cn>=np.maximum(kr,jp)),1,np.where(isl&(jp>np.maximum(kr,cn)),2,0))
road=np.zeros((H,W),bool);RP=[]
def dij(a,b,cn_ok):
    s=(int(a[1]),int(a[0]));g=(int(b[1]),int(b[0]));D={s:0};P={};q=[(0,s)]
    while q:
        d,u=heapq.heappop(q)
        if u==g:break
        if d>D[u]:continue
        for dy in(-1,0,1):
            for dx in(-1,0,1):
                if not(dx or dy):continue
                v=(u[0]+dy,u[1]+dx)
                if not(0<=v[0]<H and 0<=v[1]<W) or not isl[v]:continue
                if zone[v]==2 or (zone[v]==1 and not cn_ok):continue
                L=np.hypot(dx,dy);c=L*(1+E[v]/260+abs(E[v]-E[u])/45+(5 if river[v] else 0));c*=.45 if road[v] else 1
                if d+c<D.get(v,1e9):D[v]=d+c;P[v]=u;heapq.heappush(q,(d+c,v))
    p=[g]
    while p[-1]!=s:p.append(P[p[-1]])
    return p[::-1]
for a,b in roads:
    p=dij(pos[a],pos[b],a.startswith('cn') or b.startswith('cn'))
    for c in p:road[c]=1
    pts=[(c[1]+.5,c[0]+.5) for c in p];pts[0]=pos[a];pts[-1]=pos[b]
    for _ in range(3):pts=[pts[0]]+[((pts[i-1][0]+2*pts[i][0]+pts[i+1][0])/4,(pts[i-1][1]+2*pts[i][1]+pts[i+1][1])/4) for i in range(1,len(pts)-1)]+[pts[-1]]
    RP.append([[round(x,1),round(y,1)] for x,y in pts[::2]+([pts[-1]] if len(pts)%2==0 else [])])
# soften along roads
from scipy.ndimage import gaussian_filter,distance_transform_edt as edt
dr=edt(~road);sm=gaussian_filter(np.where(isl,E,20),1.6)*.55
m=np.clip(1-(dr-.5)/2.2,0,1);E=E*(1-m)+sm*m
drv=edt(~river);m=np.clip(1-(drv-.3)/2.,0,1);E=E*(1-m)+E*.35*m
E=np.where(isl,np.maximum(E,8),0)
# classes 0 plain 1 hill 2 mountain 3 water 4 river 5 road
cls=np.where(~isl,3,np.where(E>560,2,np.where(E>190,1,0)))
cls=np.where(river&isl,4,cls);cls=np.where(road&isl,5,cls)
for i in range(5):print(i,(cls==i).sum())
hb=np.clip(np.sqrt(E/2300)*255,0,255).astype(np.uint8)
comb=(cls|(zone<<4)).astype(np.uint8)
js="// 자동 생성: tools/mkmap.py\nexport const MAPDATA="+json.dumps(dict(W=W,H=H,h=base64.b64encode(hb.tobytes()).decode(),c=base64.b64encode(comb.tobytes()).decode(),cities=CX,bases=BX,roads=RP,rivers=[[k,[[round(x,1),round(y,1)] for x,y in P[::3]+[P[-1]]]] for k,P in rv.items()],y38=round(xy(38,127)[1],1)),ensure_ascii=False,separators=(',',':'))+";\n"
open('src/mapdata.js','w').write(js);print(len(js),CX,BX)
col=np.array([[150,180,100],[120,140,80],[110,100,90],[60,100,150],[90,170,220],[220,200,140]],np.uint8)
im=col[cls].astype(float);im[zone>0]*=.6;im=Image.fromarray(im.astype(np.uint8)).resize((W*5,H*5),0);d=ImageDraw.Draw(im)
for n,x,y,o,s in CX:d.ellipse([x*5-6,y*5-6,x*5+6,y*5+6],fill=(40,80,255) if o==0 else (230,40,40))
for v in BX.values():d.rectangle([v[0]*5-5,v[1]*5-5,v[0]*5+5,v[1]*5+5],fill=(255,255,0))
im.save('tools/prev.png')
