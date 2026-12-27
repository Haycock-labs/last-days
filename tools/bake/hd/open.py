"""The open fields: a stack of straw, a trailer, a scarecrow and two more fingerposts. Also a ground of young green crops."""
from country import *
import numpy as np, sys
def stack(it):
    a=mat('#b39a5c','wood','#8a7340',2.2); b=mat('#a48b50','grime','#7c6738',7); s=mat('#33413a','fabric','#232e29',1,.6); t=mat('#2a2a28','plain'); r=random.Random(8)
    for k in range(4):
        for i in range(3 if k<3 else 2):
            for j in range(2):
                x0=-2.55+i*1.72+(.86 if k==3 else 0)+r.uniform(-.03,.03); y0=-1.12+j*1.14+r.uniform(-.03,.03); z=k*.78; it.box(x0,y0,z+.01,x0+1.66,y0+1.09,z+.77,r.choice((a,a,b)),.06,2)
                for q in(.42,.84,1.26): it.box(x0+q-.008,y0-.006,z+.02,x0+q+.008,y0+1.096,z+.78,t,0)
    it.box(-1.75,-1.2,3.11,1.72,1.2,3.16,s,.03); [it.box(-1.75+i*.0,sd*1.19-.01,2.45,1.72,sd*1.19+.012,3.13,s,.01) for i,sd in((0,1),(0,-1))]
    for x in(-1.2,0,1.1):
        for sd in(1,-1): it.cyl(x,sd*.75,3.16,3.34,.30,t,n=18)
def trailer(it):
    w=mat('#7a6248','wood','#56432f',2); m=mat('#5b2b22','grime','#3f1d17',3); K=M('blk'); st=mat('#a48b50','grime','#7c6738',9)
    it.box(-1.9,-.95,.78,1.9,.95,.90,m,.02); [it.box(-1.88+i*.0,-.95+j*.27,.90,1.88,-.95+j*.27+.255,.94,w,.006) for i in(0,) for j in range(7)]
    for sd in(1,-1): it.box(-1.9,sd*.95-.03,.94,1.9,sd*.95+.03,1.36,w,.01); [it.box(x-.03,sd*.985-.02,.8,x+.03,sd*.985+.02,1.42,m,.005) for x in(-1.8,0,1.8)]
    it.box(1.86,-.95,.94,1.92,.95,1.36,w,.01).tube((1.9,.3,.8),(3.0,0,.62),.04,m).tube((1.9,-.3,.8),(3.0,0,.62),.04,m).tube((2.85,0,.62),(2.85,0,.05),.03,K)
    for x in(-.75,):
        for sd in(1,-1): T=Matrix.Translation((x,sd*.86,.40))@Matrix.Rotation(-sd*math.pi/2,4,'X'); it.cyl(0,0,-.24,0,.40,K,n=26,T=T).cyl(0,0,-.02,.02,.2,mat('#b5a15a','grime','#8d7c42',3),n=18,T=T)
    r=random.Random(2)
    for _ in range(5): x=r.uniform(-1.5,1.2);y=r.uniform(-.6,.6); it.ball(x,y,.98,.5,.35,.16,st,2,.3)
def crow(it):
    p=mat('#6b5842','wood','#4d3e2d'); c=mat('#4a4338','fabric','#2f2a22',1,.6); h=mat('#a08a58','fabric','#7a683f',2); k=mat('#26231f','fabric','#171512'); s=mat('#b39a5c','wood','#8a7340',3)
    it.tube((0,0,0),(.03,.02,1.95),.035,p).tube((-.72,0,1.42),(.72,.02,1.47),.03,p); it.ball(.02,.0,1.78,.13,.13,.16,h,3,.08); it.cyl(.02,0,1.86,1.88,.24,k,n=20).cyl(.02,0,1.88,2.03,.13,k,.10,n=18)
    it.box(-.24,-.13,.72,.26,.13,1.52,c,.09,3); 
    for sd in(1,-1): it.box(min(sd*.2,sd*.66),-.075,1.33,max(sd*.2,sd*.66),.075,1.51,c,.05,2); [it.tube((sd*.64,0,1.43),(sd*(.80+i*.02),-.07+i*.045,1.36+i*.03),.008,s,4) for i in range(5)]
    [it.tube((x,y,.74),(x*1.3,y*1.4,.52),.008,s,4) for x,y in((-.18,.05),(-.08,-.08),(.02,.08),(.12,-.05),(.2,.04))]
SG2={'signJ':[('HARROWBY 3',1,2.32)],'signK':[('KIRKFIELD 5',1,2.32)]}
if __name__=='__main__':
    import view,json
    F=pickle.load(open('../out/flat.pkl','rb')); G=F['ground']; h,w=G['plough'].shape[:2]; sy,sx=np.mgrid[0:h,0:w].astype(float); print(w,h); y=(sy/64-sx/128)/2; rng=np.random.default_rng(4)
    n=np.asarray(G['rough'],float).mean(2); n=(n-n.mean())/n.std(); m=np.clip(np.sin(y*4*2*np.pi)*1.5+.25+.45*n,0,1)[...,None]*.92; g=np.asarray(G['lawn'],float)*np.array([.93,1.12,.86]); G['crop']=np.clip(np.asarray(G['plough'],float)*(1-m)*.92+g*m,0,255).astype(np.asarray(G['plough']).dtype); G['crop']=type(G['plough'])(G['crop']) if False else G['crop']; pickle.dump(F,open('../out/flat.pkl','wb'))
    reset(); L=[]
    for n,f,r in(('strawst',stack,(0,1)),('trailer',trailer,(0,1)),('scarecrow',crow,(0,))): L+=mk(n,f,r)
    for n,q in SG2.items(): L+=mk(n,post(q,1),(0,))
    R=render(L,40,W=1800,tag='open'); P=pickle.load(open('../out/civic.pkl','rb')); N={q['name'] for q in R}; P=[q for q in P if q['name'] not in N]+R; save(P,'../out/civic.pkl'); view.sheet(R,'/tmp/open.png',1300,1.2)
    U=json.load(open('used.json')); U=[u for u in U if not re.match(r'(hatch|saloon|estate)_\d\.',u)] if (re:=__import__('re')) else U; U=sorted(set(U)|N); json.dump(U,open('used.json','w')); print(N)
