"""Harrowby: a stone market town. Stone shopfronts, gables and chimneys, its own shop signs, a market cross, stalls, a planter and a phone box."""
from places import *
import places, civic, build, re, view
civic.SIGNS.update(stores3=('HARROWBY MARKET','#4a2f3a','#d8cfba',9),cafe3=('COPPER KETTLE','#6b4326','#e6d9b8',5),pub3=('THE FLEECE','#2c3a2a','#c0a55a',5),surgery3=('BECK STREET SURGERY','#c4c4bb','#2f4a6a',7.6),school3=('HARROWBY SCHOOL','#2f4a5a','#d2cdb8',9))
def cross(it):
    m=mat('#a39c88','grime','#7c7563',2); d=mat('#8b8472','grime','#66604f',4)
    for i,(a,z) in enumerate(((1.55,0),(1.2,.24),(.85,.48),(.52,.72))): it.cyl(0,0,z,z+.25,a,d if i%2 else m,n=8)
    it.box(-.24,-.24,.96,.24,.24,1.5,m,.03,2).cyl(0,0,1.5,3.7,.13,m,.10,n=8).cyl(0,0,3.66,3.8,.2,m,n=8)
    it.box(-.09,-.09,3.8,.09,.09,4.72,m,.02).box(-.36,-.08,4.24,.36,.08,4.44,m,.02)
def stall(a,b,seed):
    def f(it):
        r=random.Random(seed); w=mat('#7a6248','wood','#56432f',2); p=mat('#8f8c84','plain'); 
        for x in(-1.35,1.35):
            for y,h in((-.75,2.35),(.75,2.05)): it.box(x-.03,y-.03,0,x+.03,y+.03,h,p,0)
        it.box(-1.3,-.35,.78,1.3,.62,.84,w,.01).box(-1.3,.60,.35,1.3,.63,.80,P(b),0)
        n=9
        for i in range(n):
            x0=-1.5+i*3/n; x1=x0+3/n; m=mat(a if i%2 else b,'fabric'); it.add([(x0,-.95,2.42),(x1,-.95,2.42),(x1,.98,2.02),(x0,.98,2.02)],[(0,1,2,3),(3,2,1,0)],m); it.box(x0,.965,1.84,x1,.985,2.03,m,0)
        for i in range(7):
            x=-1.12+i*.37; c=r.choice(['#9a4a34','#b08a3a','#5f7a3c','#8a6e4a','#a0653a','#c0b48c']); it.box(x-.16,-.22,.84,x+.16,.12,.97,w,.006)
            for _ in range(9): it.ball(x+r.uniform(-.12,.12),r.uniform(-.17,.07),1.0+r.uniform(0,.05),.055,.055,.05,P(c),1)
        for i in range(4): x=-1+i*.66; it.box(x-.2,.2,.84,x+.2,.5,.95+r.uniform(0,.12),P(r.choice(['#8f7452','#a59a80','#6d5a44'])),.01)
    return f
def planter(it):
    s=mat('#8b8472','grime','#66604f',4); it.box(-.7,-.3,0,.7,.3,.42,s,.03,2).box(-.62,-.22,.4,.62,.22,.44,mat('#3b2f24','grime'),0); r=random.Random(3); g=mat('#4c5f32','grime','#37481f',6)
    for _ in range(26): x,y=r.uniform(-.58,.58),r.uniform(-.2,.2); it.ball(x,y,.5+r.uniform(0,.1),.1,.09,.09,g,1); 
    for _ in range(30): x,y=r.uniform(-.6,.6),r.uniform(-.24,.24); it.ball(x,y,.62+r.uniform(0,.1),.035,.035,.03,P(r.choice(['#a5483a','#c9b04a','#c8c0ae','#7a5a8a'])),1)
def kiosk(it):
    r=mat('#8a2f26','plain','#8a2f26',1,.35); g=P('#4a5a5c','#6a7a7a',.5); it.box(-.45,-.45,0,.45,.45,.16,r,.02)
    for x in(-.41,.41):
        for y in(-.41,.41): it.box(x-.05,y-.05,.1,x+.05,y+.05,2.2,r,.01)
    it.box(-.39,-.39,.16,.39,.39,2.1,g,0).box(-.46,-.46,2.1,.46,.46,2.36,r,.02).box(-.4,-.4,2.36,.4,.4,2.46,r,.06,3)
    for z in(.42,.72,1.02,1.32,1.62,1.92): it.box(-.42,-.42,z,.42,.42,z+.03,r,0)
    for a in(-.2,.2): it.box(a-.012,-.42,.2,a+.012,.42,2.1,r,0).box(-.42,a-.012,.2,.42,a+.012,2.1,r,0)
SG3={'signL':[('KIRKFIELD 6',1,2.40),('ALDER ROAD 3',-1,2.05)],'signM':[('HARROWBY',1,2.32)]}
if __name__=='__main__':
    reset(); L=[shopwall('stone',0),shopwall('stone',1),build.gable('stone',8,1),build.chimney('stone')]
    for n,f,r in(('cross',cross,(0,)),('stall',stall('#c8c0ae','#7a3a34',1),(0,1)),('stallB',stall('#c8c0ae','#3f5f4a',5),(0,1)),('planter',planter,(0,1)),('kiosk',kiosk,(0,))): L+=mk(n,f,r)
    for k in('stores3','cafe3','pub3','surgery3','school3'): L+=mk('sign_'+k,civic.fascia(k),(0,))
    for n,q in SG3.items(): L+=mk(n,post(q,1),(0,))
    R=render(L,40,W=2400,tag='hbr'); C=pickle.load(open('../out/civic.pkl','rb')); N={q['name'] for q in R}; C=[q for q in C if q['name'] not in N]+R; save(C,'../out/civic.pkl'); view.sheet(R,'/tmp/hb.png',1500,1)
    U=json.load(open('used.json')); json.dump(sorted(set(U)|N),open('used.json','w')); print(N)
