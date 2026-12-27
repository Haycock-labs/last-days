"""The places outside town: petrol station, holiday park, hospital, DIY store, church, army camp and scrapyard."""
from cars import *
from build import *
from props import *
from civic import text,P,shopwall
from hold import sheet
import build,pickle,json
_W=build.WM
def WM(n):
    q={'stone':lambda:brickmat('#8b8472','#776f5f','#5f594c',.46,.19),'tin':lambda:mat('#5f6f73','grime','#4e5b5e',1.2),'van':lambda:mat('#b9b5a4','grime','#9c9785',.8)}
    return q[n]() if n in q else _W(n)
build.WM=WM; import civic; civic.WM=WM
def wall3(mt,kind,v):
    it=build.wall(mt,kind,v,True); m=WM(mt); L=[(0,1,0,FH)] if kind=='plain' else [(0,1,0,.88),(0,1,2.12,FH)] if kind=='win' else [(0,1,2.12,FH)]
    if mt=='tin':
        for a,b,z0,z1 in L:
            for k in range(8): it.box(a+k*.125+.03,TH-.01,max(z0,.02),a+k*.125+.085,TH+.022,z1,m,.008)
    if mt=='van':
        for a,b,z0,z1 in L:
            for z in(.55,.62,2.2): 
                if z0<=z<z1: it.box(a,TH-.01,z,b,TH+.012,z+.05,mat('#5f7d70','plain','#5f7d70') if z<1 else mat('#8d8a7c','plain'),.004)
        it.box(-.06,TH-.01,0,1.06,TH+.02,.22,mat('#4c4a44','grime'),.004)
    if mt=='stone' and kind!='plain':
        s=mat('#a39c88','grime','#847d6b'); 
        if kind=='win': it.box(.02,TH-.02,.80,.98,TH+.05,.9,s,.01).box(.02,TH-.02,.9,.12,TH+.035,2.2,s,.01).box(.88,TH-.02,.9,.98,TH+.035,2.2,s,.01).box(.0,TH-.02,2.12,1,TH+.04,2.32,s,.02)
        else: it.box(-.04,TH-.02,0,.06,TH+.05,2.2,s,.01).box(.94,TH-.02,0,1.04,TH+.05,2.2,s,.01).box(-.04,TH-.02,2.08,1.04,TH+.05,2.34,s,.02)
    return it
def vroof():
    it=Item('roof_van_4_S'); m=mat('#a8a596','grime','#8b8879'); n=6; h=.42
    q=[(math.sin(i/n*math.pi/2)*2.12,h*math.cos(i/n*math.pi/2)) for i in range(n+1)]
    q=[(-y,z) for y,z in q[::-1]]+q[1:]
    for (y0,z0),(y1,z1) in zip(q,q[1:]): it.add([(0,y0,z0),(1,y0,z0),(1,y1,z1),(0,y1,z1)],[(0,1,2,3)],m,True)
    it.box(0,-2.16,-.1,1,-2.08,.02,mat('#5f7d70','plain'),.006); it.box(0,2.08,-.1,1,2.16,.02,mat('#5f7d70','plain'),.006); return it
def vgable():
    it=Item('gable_van_4_E'); m=WM('van'); n=6; h=.42; q=[(math.sin(i/n*math.pi/2)*2.12,h*math.cos(i/n*math.pi/2)) for i in range(n+1)]; R_=[(-y,z) for y,z in q[::-1]]+q[1:]
    V=[(TH,y,z) for y,z in R_]; it.add(V,[list(range(len(V)))[::-1],list(range(len(V)))],m); return it
def vverge():
    it=Item('verge_4_S'); n=6; h=.42; q=[(math.sin(i/n*math.pi/2)*2.12,h*math.cos(i/n*math.pi/2)) for i in range(n+1)]; R_=[(-y,z) for y,z in q[::-1]]+q[1:]
    for a,b in zip(R_,R_[1:]): it.tube((0,a[0],a[1]),(0,b[0],b[1]),.045,mat('#8d8a7c','plain'),8)
    return it
# ---- petrol station
def pump(it):
    it.box(-.95,-.42,0,.95,.42,.14,mat('#a9a493','grime','#8a8576'),.03,2)
    for x in(-.42,.42):
        it.box(x-.24,-.19,.14,x+.24,.19,1.62,P('#c2bfb2'),.02,2).box(x-.25,-.2,1.2,x+.25,.2,1.72,P('#8a2f26'),.02,2).box(x-.18,.19,1.28,x+.18,.21,1.56,P('#1c2422'),0).box(x-.14,.205,1.44,x+.14,.214,1.52,P('#9fae7a'),0).box(x-.14,.205,1.32,x+.14,.214,1.4,P('#9fae7a'),0)
        for k,c in((-.12,'#2c6b3f'),(.06,'#1d1d1f')): it.box(x+k-.03,.18,.78,x+k+.07,.25,1.06,P(c),.01); it.tube((x+k+.02,.24,.8),(x+k+.05,.3,.3),.018,M('blk'),6); it.tube((x+k+.05,.3,.3),(x+k+.12,.21,.62),.018,M('blk'),6)
    for x in(-.86,.86): it.tube((x,0,.1),(x,0,.95),.045,P('#b39a2f'))
def canopy(it): # 11 x 7, posts under it
    r=P('#8a2f26'); w=P('#c2bfb2')
    it.box(-5.5,-3.5,4.0,5.5,3.5,4.35,w,.03).box(-5.56,3.46,3.95,5.56,3.58,4.55,r,.02).box(5.46,-3.56,3.95,5.58,3.58,4.55,r,.02).box(-5.56,-3.58,3.95,5.56,-3.46,4.55,r,.02).box(-5.58,-3.56,3.95,-5.46,3.58,4.55,r,.02)
    it.box(-5.3,-3.3,4.35,5.3,3.3,4.4,mat('#8c897f','grime','#6f6c62',1.2),0); text(it,'HARROWBY SERVICES',0,4.12,.27,P('#d8d2bd'),3.59)
def cpost(it): it.box(-.13,-.13,0,.13,.13,4.0,P('#aaa79a'),.02).box(-.2,-.2,0,.2,.2,.5,P('#8a2f26'),.02)
def totem(it):
    it.box(-.62,-.1,0,.62,.1,4.3,P('#8a2f26'),.03,2).box(-.54,.1,2.0,.54,.115,3.3,P('#1f2523'),0); text(it,'SERVICES',0,3.62,.2,P('#d8d2bd'),.11)
    for i,(a,b) in enumerate((('UNLEADED','1.52'),('DIESEL','1.61'))): text(it,a,-.06,2.94-i*.62,.12,P('#c9c4b0'),.125); text(it,b,0,2.6-i*.62,.24,P('#c5a03c'),.125)
def cage(it):
    m=M('met'); it.box(-.7,-.35,0,.7,.35,.06,m,.005); [it.tube((x,.35,0),(x,.35,1.5),.012,m,4) for x in np.linspace(-.7,.7,12)]; [it.tube((.7,y,0),(.7,y,1.5),.012,m,4) for y in np.linspace(-.35,.35,6)]; it.box(-.72,-.37,1.48,.72,.37,1.53,m,.005)
    for x in(-.48,-.16,.16,.48):
        for y in(-.17,.15): it.cyl(x,y,.06,.62,.13,P('#a5532c' if x<0 else '#3f5f86'),n=14).cyl(x,y,.62,.72,.05,M('blk'),n=8)
# ---- hospital
def hbed(it):
    c=M('chrome'); [it.tube((x,y,.08),(x,y,.5),.025,c,6) for x in(-.38,.38) for y in(-.85,.85)]; it.box(-.44,-1.0,.46,.44,1.0,.54,c,.02).box(-.42,-.98,.54,.42,.98,.68,P('#c3cac6'),.05,3).box(-.43,-.35,.6,.43,.99,.72,mat('#7f9fa6','fabric'),.05,3).box(-.3,-.92,.66,.3,-.52,.8,P('#cfd2cc'),.06,3)
    for y,h in((-1.02,1.05),(1.02,.85)): it.box(-.45,y-.025,.4,.45,y+.025,h,P('#b2a68c'),.02,2)
    for x in(-.46,.46): it.tube((x,-.5,.85),(x,.35,.85),.014,c,6).tube((x,-.5,.5),(x,-.5,.85),.014,c,6).tube((x,.35,.5),(x,.35,.85),.014,c,6)
def drip(it):
    c=M('chrome'); it.tube((0,0,.05),(0,0,1.85),.014,c,6); [it.tube((0,0,.08),(math.cos(a)*.26,math.sin(a)*.26,.04),.016,c,6) for a in np.arange(5)*1.257]; it.tube((-.14,0,1.82),(.14,0,1.82),.01,c,6); it.box(.08,-.03,1.5,.2,.03,1.78,P('#a9c0c0'),.03,2); it.tube((.14,0,1.5),(.1,.12,.8),.006,P('#c9d2d0'),4)
def screen(it):
    c=M('chrome'); f=mat('#7fa39a','fabric')
    for x in(-.95,-.32,.32,.95): it.tube((x,0,0),(x,0,1.8),.014,c,6)
    for a in(-.95,-.32,.32):
        n=8
        for i in range(n): x0=a+.03+i*.57/n; x1=x0+.57/n; d=.03 if i%2 else -.03; it.add([(x0,d,.25),(x1,-d,.25),(x1,-d,1.74),(x0,d,1.74)],[(0,1,2,3),(3,2,1,0)],f,True)
    it.tube((-.95,0,1.78),(.95,0,1.78),.012,c,6)
def ambul(it):
    car('van')(it); y=P('#a8a03a'); g=P('#2f6b46'); b=P('#2f55a8')
    for sd in(1,-1):
        for k in range(8): it.box(-2.2+k*.42,sd*.985-.012,.78,-2.2+k*.42+.21,sd*.985+.012,.96,y,0).box(-2.2+k*.42+.21,sd*.985-.012,.78,-2.2+k*.42+.42,sd*.985+.012,.96,g,0)
    it.box(.55,-.6,1.93,.8,.6,2.06,b,.03,2); r=P('#2f6b46'); it.box(-1.3,-.12,1.97,-.3,.12,2.0,r,0).box(-.92,-.5,1.97,-.68,.5,2.0,r,0)
# ---- DIY store
def timber(it):
    r=random.Random(4); it.box(-1.5,-.6,0,-1.36,.6,.1,M('dark'),0).box(1.36,-.6,0,1.5,.6,.1,M('dark'),0)
    for z in range(4):
        for k in range(6): it.box(-1.7+r.uniform(-.06,.06),-.58+k*.195,.1+z*.13,1.7+r.uniform(-.06,.06),-.58+k*.195+.18,.1+z*.13+.115,mat(r.choice(['#a88a5f','#b3966a','#97794f']),'wood'),.005)
def tools(it): # a display stand two metres long
    m=P('#8a3d22'); it.box(-1,-.3,0,1,.3,.22,m,.01).box(-1,-.03,.22,1,.03,1.95,P('#77786f'),.005).box(-1,-.06,1.85,1,.06,2.1,m,.01); r=random.Random(8); w=M('oak'); s=M('met')
    for sd in(1,-1):
        for i in range(7):
            x=-.85+i*.28; y=sd*.06; it.tube((x,y,.75),(x,y,1.45),.016,w,6); it.box(x-.07,y-.02,1.42,x+.07,y+.02,1.52,s,.005) if i%2 else it.box(x-.09,y-.012,.5,x+.09,y+.012,.78,s,.01)
        for i in range(6): it.box(-.9+i*.31,sd*.17-.09,.22,-.66+i*.31,sd*.17+.09,.42,P(r.choice(['#3f5f86','#b0862c','#7d3a30','#4a6a4a'])),.01)
def paint(it):
    m=P('#77786f'); it.box(-1,-.3,0,1,.3,.08,m,.005); [it.box(-1,-.3,z,1,.3,z+.03,m,.004) for z in(.6,1.12,1.64)]; [it.box(x-.02,-.3,0,x+.02,.3,1.95,m,.003) for x in(-.98,.98)]; it.box(-1,-.02,0,1,.02,1.95,m,0); r=random.Random(2)
    for z in(.08,.63,1.15):
        for sd in(1,-1):
            for i in range(8):
                if r.random()<.1: continue
                x=-.86+i*.245; it.cyl(x,sd*.16,z,z+.2,.09,P('#b5b2a6'),n=12).cyl(x,sd*.16,z+.2,z+.21,.085,P(r.choice(['#7d3a30','#3f5f86','#b0862c','#4a6a4a','#c2bfb2','#5d4a63'])),n=12)
def bags(it):
    r=random.Random(3); it.box(-.6,-.5,0,.6,.5,.1,M('dark'),0)
    for z in range(5):
        for x in(-.3,.3):
            for y in(-.24,.24): it.box(x-.28+r.uniform(-.02,.02),y-.21,.1+z*.13,x+.28,y+.21,.1+z*.13+.13,P(r.choice(['#a59a80','#9a8f76','#b0a58a'])),.045,3)
# ---- church
def tower_(it):
    m=WM('stone'); s=mat('#a39c88','grime','#847d6b'); H_=9.6; it.box(-2.1,-2.1,0,2.1,2.1,H_,m,0,jit=0)
    for z in(.0,3.4,6.6,H_-.1): it.box(-2.2,-2.2,z,2.2,2.2,z+.2,s,.02)
    for a in(-1.9,-.95,0,.95,1.9): it.box(a-.26,1.92,H_+.1,a+.26,2.2,H_+.72,m,0,jit=0).box(1.92,a-.26,H_+.1,2.2,a+.26,H_+.72,m,0,jit=0).box(a-.26,-2.2,H_+.1,a+.26,-1.92,H_+.72,m,0,jit=0).box(-2.2,a-.26,H_+.1,-1.92,a+.26,H_+.72,m,0,jit=0)
    it.box(-1.95,-1.95,H_+.1,1.95,1.95,H_+.14,mat('#5a5d61','grime'),0); d=mat('#23211e','plain'); l=mat('#4b463c','wood')
    for q in(0,1):
        T=Matrix.Identity(4) if not q else Matrix.Rotation(-math.pi/2,4,'Z')
        for x in(-.6,.6):
            it.box(x-.38,2.08,7.1,x+.38,2.12,8.9,d,0,T=T).ball(x,2.09,8.9,.38,.03,.4,d,3)
            if 1: it.box(x-.46,2.08,6.95,x+.46,2.24,7.1,s,.01,T=T)
            for k in range(7): it.box(x-.37,2.1,7.15+k*.25,x+.37,2.2,7.2+k*.25,l,.004,T=T)
        Tc=T@Matrix.Translation((0,2.1,5.2))@Matrix.Rotation(-math.pi/2,4,'X'); it.cyl(0,0,0,.08,.85,mat('#22303a','plain'),n=32,T=Tc).cyl(0,0,.06,.1,.72,P('#c2bfb2'),n=32,T=Tc)
        it.box(-.03,2.2,5.18,.03,2.22,5.8,d,0,T=T).box(-.02,2.2,5.17,.42,2.22,5.23,d,0,T=T)
        for k in range(12): a=k*math.pi/6; it.box(math.sin(a)*.6-.03,2.2,5.2+math.cos(a)*.6-.03,math.sin(a)*.6+.03,2.215,5.2+math.cos(a)*.6+.03,d,0,T=T)
        it.box(-.2,2.08,1.3,.2,2.12,2.6,d,0,T=T)
        for x in(-2.1,2.1): it.box(x-.3,1.95,0,x+.3,2.55,2.6,m,0,jit=0,T=T).box(x-.3,1.95,2.6,x+.3,2.3,5.2,m,0,jit=0,T=T)
    it.tube((0,0,H_),(0,0,H_+3.2),.03,M('met')); it.ball(0,0,H_+3.2,.07,.07,.07,mat('#a5893c'),2)
def pew(it): m=mat('#5a4029','wood','#46311f'); it.box(-1.1,-.05,.40,1.1,.36,.45,m,.006).box(-1.1,-.12,.05,1.1,-.06,.95,m,.006); [it.box(x-.03,-.14,0,x+.03,.38,.72,m,.01) for x in(-1.1,1.1)]
def altar(it):
    it.box(-1,-.4,0,1,.4,.95,M('conc'),.02).box(-1.05,-.45,.95,1.05,.45,1.0,mat('#c3bfae','fabric'),.01).box(-.4,.41,.3,.4,.46,1.0,mat('#7a2f2f','fabric'),.01); g=mat('#a5893c','plain','#8a7030',1,.5)
    for x in(-.75,.75): it.cyl(x,0,1.0,1.05,.08,g).cyl(x,0,1.05,1.3,.02,g).cyl(x,0,1.3,1.55,.03,P('#c9c4b0'))
    it.box(-.03,-.05,1.0,.03,.0,1.7,g,.004).box(-.2,-.05,1.4,.2,.0,1.46,g,.004)
def font(it): s=mat('#a39c88','grime','#847d6b'); it.cyl(0,0,0,.14,.42,s,n=8).cyl(0,0,.14,.7,.2,s,n=8).cyl(0,0,.7,1.0,.3,s,.42,n=8).cyl(0,0,1.0,1.01,.33,mat('#3a4644'),n=16)
def stone(k):
    def f(it):
        s=mat(['#87816f','#77735f','#918b7a'][k],'grime',['#5f6148','#565a42','#6d6a55'][k],4); T=Matrix.Rotation([.05,-.09,.02][k],4,'X')@Matrix.Rotation([.04,-.05,.1][k],4,'Y')
        if k<2: it.box(-.3,-.06,-.05,.3,.06,.72+k*.14,s,.03,2,T=T).ball(0,0,.72+k*.14,.29,.055,.2,s,3)
        else: it.box(-.32,-.2,0,.32,.2,.2,s,.02).box(-.08,-.07,.2,.08,.07,1.25,s,.02,T=T).box(-.32,-.06,.8,.32,.06,.95,s,.02,T=T)
        for i in range(4): it.box(-.18,.058,.6-i*.09,.18,.066,.615-i*.09,mat('#4c4a40'),0,T=T) if k<2 else 0
    return f
def notice(it): w=M('dark'); [it.box(x-.05,-.05,0,x+.05,.05,1.9,w,.01) for x in(-.75,.75)]; it.box(-.8,-.04,.9,.8,.04,1.85,P('#26302c'),.01); text(it,"ST OSWIN'S",0,1.6,.17,P('#c9c4b0'),.05); text(it,'ALL WELCOME',0,1.32,.11,P('#c9c4b0'),.05); text(it,'SUNDAY 10.30',0,1.08,.1,P('#c9c4b0'),.05)
# ---- army
OL=('#4d5338','#414630')
def tent(it):
    f=mat(OL[0],'fabric',OL[1],1,.5); L=2.9; w=2.1; h=1.3; t=2.35
    pr=[(-w,0),(-w+.12,h),(0,t),(w-.12,h),(w,0)]
    for (a,za),(b,zb) in zip(pr,pr[1:]):
        for i in range(6): x0=-L+i*L/3; x1=x0+L/3; sag=.05; it.add([(x0,a,za),(x1,a,za),(x1,b,zb),((x0+x1)/2,b*.98,zb-sag),(x0,b,zb)],[(0,1,2,3,4),(4,3,2,1,0)],f,False)
    for x in(-L,L): it.add([(x,a,z) for a,z in pr],[(0,1,2,3,4),(4,3,2,1,0)],f)
    d=mat('#24261c','fabric'); it.add([(L+.02,-.5,0),(L+.02,.5,0),(L+.02,.28,1.85),(L+.02,-.28,1.85)],[(0,1,2,3),(3,2,1,0)],d)
    for x in np.linspace(-L,L,4):
        for sd in(-1,1): it.tube((x,sd*(w-.12),h),(x,sd*(w+.85),0),.012,mat('#a59a80'),4)
def mcrate(it):
    m=mat('#4b5136','wood','#3d432c'); 
    for x,y,z,a in((-.32,0,0,0),(.42,.1,0,.2),(.0,.05,.36,-.1)): T=Matrix.Translation((x,y,z))@Matrix.Rotation(a,4,'Z'); it.box(-.36,-.24,0,.36,.24,.34,m,.012,T=T).box(-.38,-.26,.27,.38,.26,.31,mat('#33382a'),.004,T=T).box(-.14,.24,.1,.14,.25,.2,P('#a59a4a'),0,T=T)
def sandb(it):
    r=random.Random(6)
    for z in range(5):
        for k in range(3): x=-.5+k*.36+(z%2)*.0; a,b=max(-.5,x-.02),min(.5,x+.36); it.box(a,-.2+r.uniform(-.02,.02),z*.19,b,.2+r.uniform(-.02,.02),z*.19+.2,mat(r.choice(['#8d8060','#80744f','#978a69']),'fabric',None,1,.5),.07,3)
def wire(it):
    g=mat('#80878a','plain','#80878a',1,.3); it.box(-.5,-.03,0,-.44,.03,2.35,g,.004); [it.tube((-.5,0,z),(.5,0,z),.01,g,4) for z in(.05,1.1,2.1)]
    for k in range(9): x=-.5+k*.125; it.tube((x,0,.05),(min(.5,x+1),0,min(2.1,.05+(min(.5,x+1)-x)*2.05)),.005,g,3); it.tube((x,0,.05),(max(-.5,x-1),0,min(2.1,.05+(x-max(-.5,x-1))*2.05)),.005,g,3)
    for k in range(5):
        x=-.4+k*.2; p=None
        for a in np.linspace(0,2*math.pi,11):
            q=(x+a*.02,math.cos(a)*.18,2.35+math.sin(a)*.18)
            if p: it.tube(p,q,.009,g,4)
            p=q
def truck(it): # faces +x
    o=mat(OL[0],'grime',OL[1],1.5); K=M('blk'); f=mat('#565b41','fabric',OL[1],1,.5); gl=mat('#27323a','plain','#3f4f58',.35,1); L=3.4
    it.box(-L,-.5,.75,L,.5,1.0,K,.03).box(1.5,-1.12,.95,2.6,1.12,2.45,o,.09,3).box(2.5,-.85,.95,L,.85,1.7,o,.09,3).box(2.55,-.95,1.6,2.62,.95,2.3,gl,.02).box(1.75,1.1,1.65,2.45,1.14,2.25,gl,.02).box(1.75,-1.14,1.65,2.45,-1.1,2.25,gl,.02)
    it.box(-L,-1.18,1.1,1.35,1.18,1.6,o,.03); pr=[(-1.17,1.6),(-1.12,2.6),(-.6,2.95),(.6,2.95),(1.12,2.6),(1.17,1.6)]
    for (a,za),(b,zb) in zip(pr,pr[1:]):
        for i in range(4): x0=-L+.05+i*1.16; x1=x0+1.16; it.add([(x0,a,za),(x1,a,za),(x1,b,zb),(x0,b,zb)],[(0,1,2,3),(3,2,1,0)],f)
    it.add([(1.3,a,z) for a,z in pr],[tuple(range(6)),tuple(range(6))[::-1]],f); it.add([(-L+.06,a,z) for a,z in pr],[tuple(range(6)),tuple(range(6))[::-1]],mat('#20221a'))
    for x in(-2.4,-1.15,2.35):
        for sd in(1,-1): T=Matrix.Translation((x,sd*1.18,.55))@Matrix.Rotation(-sd*math.pi/2,4,'X'); it.cyl(0,0,-.36,0,.55,K,n=26,T=T).cyl(0,0,-.02,.03,.27,o,n=18,T=T)
    it.box(L-.02,-.7,1.1,L+.03,.7,1.5,K,.01); [it.box(L-.02,s*.78-.1,1.1,L+.05,s*.78+.1,1.3,P('#b9b7a5'),.02) for s in(1,-1)]
def heli(it): # came down hard
    o=mat(OL[0],'grime','#2d2e24',1.2); K=mat('#1c1b18','grime','#2a2520',3); gl=mat('#27323a','plain','#4f5f68',.35,1); T=Matrix.Translation((0,0,.95))@Matrix.Rotation(.22,4,'X')@Matrix.Rotation(.10,4,'Y'); 
    def B(x,y,z,a,b,c,m,s=0): bm=bmesh.new(); bmesh.ops.create_icosphere(bm,subdivisions=4,radius=1); [setattr(v,'co',Vector((x+v.co.x*a*(1+.05*mnoise.noise(v.co*3)),y+v.co.y*b,z+max(v.co.z,-.72)*c))) for v in bm.verts]; it.bm(bm,m,True,T)
    B(.4,0,.35,2.5,1.05,1.15,o); B(1.7,0,.42,1.25,.92,.9,gl); it.box(1.0,-1.0,-.5,2.7,1.0,.15,o,.2,3,T=T); it.box(-.6,1.0,-.3,.8,1.08,1.0,K,.02,T=T)
    it.box(-1.0,-.45,1.2,1.0,.45,1.7,o,.12,3,T=T); it.cyl(0,0,1.7,2.05,.1,K,T=T)
    T2=T@Matrix.Translation((-1.9,0,.75))@Matrix.Rotation(-.16,4,'Y')@Matrix.Rotation(.18,4,'Z'); it.tube(T2@Vector((0,0,0)),T2@Vector((-4.4,0,0)),.42,o,14,.16); it.box(-4.6,-.05,-.1,-3.9,.05,1.5,o,.03,T=T2); [it.box(-4.3-.06+.0,.1,1.2-.6+k*.6,-4.18,.14,1.2+k*.6,K,.01,T=T2) for k in(0,1)]
    for a,l,d in((.5,4.6,-.5),(2.2,3.2,-.75),(3.7,4.4,-.35),(5.3,2.0,-.9)): p=T@Vector((0,0,1.98)); q=T@Vector((math.cos(a)*l*.55,math.sin(a)*l*.55,1.95)); r_=T@Vector((math.cos(a)*l,math.sin(a)*l,1.95+d*1.9)); it.tube(p,q,.075,K,5); it.tube(q,r_,.07,K,5,.04)
    [it.tube(T@Vector((-1.2,s*1.0,-.75)),T@Vector((2.4,s*1.0,-.72)),.06,K) for s in(1,-1)]
def flood(it):
    m=P('#6a6f5a'); it.tube((0,0,0),(0,0,5.2),.06,m); [it.tube((math.cos(a)*.9,math.sin(a)*.9,0),(0,0,1.2),.03,m) for a in(.5,2.6,4.7)]; it.box(-.7,-.06,5.0,.7,.06,5.1,m,.01); [it.box(x-.2,-.02,5.1,x+.2,.16,5.42,P('#c5c2ae'),.02) for x in(-.45,0,.45)]; it.box(-.45,-1.2,0,.45,-.6,.75,P('#8a7a2f'),.03)
# ---- scrapyard
def stack(k):
    def f(it):
        r=random.Random(k+3); z=0
        for i in range(3):
            c=r.choice(['#6d3b2c','#4a5a66','#7a745f','#5f4a3a','#39424a']); h=r.uniform(.62,.8); a=r.uniform(-.05,.05); T=Matrix.Translation((r.uniform(-.1,.1),r.uniform(-.06,.06),z))@Matrix.Rotation(a,4,'Z'); m=mat(c,'rust','#5a3a28',1.4)
            it.box(-1.95,-.82,.08,1.95,.82,h*.72,m,.1,3,T=T).box(-1.1,-.72,h*.6,.9,.72,h,m,.08,3,T=T).box(-1.0,.70,h*.68,.8,.735,h*.93,mat('#1b1f22'),.01,T=T).box(.86,-.6,h*.68,.92,.6,h*.93,mat('#1b1f22'),.01,T=T)
            for x in(-1.25,1.2): it.cyl(0,0,0,.05,.27,M('blk'),n=16,T=T@Matrix.Translation((x,.8,.26))@Matrix.Rotation(-math.pi/2,4,'X'))
            z+=h
    return f
def tyres(it):
    r=random.Random(5)
    for x,y,n in((-.5,0,5),(.2,.15,4),(.75,-.2,2),(.1,-.5,3)):
        for k in range(n): it.cyl(x+r.uniform(-.04,.04),y+r.uniform(-.04,.04),k*.2,k*.2+.19,.31,M('blk'),n=20); 
        it.cyl(x,y,n*.2-.005,n*.2,.17,mat('#101011'),n=16)
def skip(it):
    m=mat('#a8872f','rust','#6d5a2a',1.2); V=[(-1.2,-.8,0),(1.2,-.8,0),(1.2,.8,0),(-1.2,.8,0),(-1.7,-.85,1.15),(1.7,-.85,1.15),(1.7,.85,1.15),(-1.7,.85,1.15)]; it.add(V,[(0,1,5,4),(4,5,1,0),(1,2,6,5),(5,6,2,1),(2,3,7,6),(6,7,3,2),(3,0,4,7),(7,4,0,3),(0,1,2,3)],m); it.box(-1.6,-.78,.75,1.6,.78,.8,mat('#3f3a33','grime'),0); r=random.Random(9)
    for i in range(14): x,y=r.uniform(-1.3,1.3),r.uniform(-.6,.6); it.box(x-.3,y-.12,.8,x+.3,y+.12,.8+r.uniform(.1,.4),mat(r.choice(['#7a5b3a','#77786f','#8a3d30','#5f6f73']),'grime'),.02,T=Matrix.Rotation(r.uniform(-.2,.2),4,'Z'))
def tfence(it): r=random.Random(2); sheet(it,-.5,.5,2.1,'#6d6f69'); it.box(-.5,-.09,.0,-.42,-.02,2.2,M('met'),.004); it.box(-.5,-.06,1.7,.5,-.03,1.78,M('met'),.003)
civic.SIGNS.update(services=('SHOP','#8a2f26','#d8d2bd',4),diy=("BARLOW'S DIY",'#a5532c','#e2d9c2',8),hospital=('KIRKFIELD COTTAGE HOSPITAL','#c4c4bb','#2f4a6a',11),holiday=('RECEPTION','#2f5f4a','#d8d2bd',3.6),army=('COMMAND','#3a4030','#c0b98f',3.4),scrap=("BARKER'S SCRAP",'#3a4a5a','#d8c27a',4.4),church=("",'#000000','#000000',.1))
from country import post
SG={'signF':[('KIRKFIELD 5',-1,2.40),('HOSPITAL',1,2.05)],'signG':[('HOLIDAY PARK',1,2.40)],'signH':[("ST OSWIN'S",1,2.40),('HOSPITAL',1,2.05)],'signI':[('ARMY CONTROL',1,2.40),('HARROWBY 5',-1,2.05)]}
if __name__=='__main__':
    reset(); L=[]
    for m in('stone','tin','van'):
        for k in('plain','win','door'):
            for v in(0,1): L.append(wall3(m,k,v))
    L+=[shopwall('tin',0),shopwall('render',0),shopwall('render',1),shopwall('tin',1),vroof(),vgable(),vverge(),build.gable('stone',8,0),build.roof(8,'slate',0)]
    for n,f,r in(('pump',pump,(0,1)),('canopy',canopy,(0,)),('cpost',cpost,(0,)),('totem',totem,(0,)),('cage',cage,(0,)),('hbed',hbed,(0,1)),('drip',drip,(0,)),('screen',screen,(0,1)),('ambul',ambul,(0,1)),('timber',timber,(0,1)),('tools',tools,(0,1)),('paint',paint,(0,1)),('cement',bags,(0,)),('belfry',tower_,(0,)),('pew',pew,(1,2)),('altar',altar,(0,1)),('font',font,(0,)),('stoneA',stone(0),(0,1)),('stoneB',stone(1),(0,1)),('stoneC',stone(2),(0,)),('notice',notice,(0,)),('tent',tent,(0,1)),('mcrate',mcrate,(0,)),('sandb',sandb,(0,1)),('wire',wire,(0,1)),('truck',truck,(0,1)),('heli',heli,(0,)),('flood',flood,(0,)),('stackA',stack(0),(0,1)),('stackB',stack(4),(0,1)),('tyres',tyres,(0,)),('skip',skip,(0,)),('tfence',tfence,(0,1))): L+=mk(n,f,r)
    for k in('services','diy','hospital','holiday','army','scrap'): L+=mk('sign_'+k,civic.fascia(k),(0,))
    for n,q in SG.items(): L+=mk(n,post(q,1),(0,))
    res=[]
    for i in range(0,len(L),24): res+=render(L[i:i+24],40,W=3000,tag='plc')
    save(res,'../out/places.pkl'); view.sheet(res,'/tmp/places.png',2200,.8); print(len(res),sum(s['a'].size for s in res)/1e6)
