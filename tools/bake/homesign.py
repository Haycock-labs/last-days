"""The sign somebody puts up where they live: a post, a board and a little cut-out house on it."""
from own import *
import json
from props import mk
def sign(it):
    p=mat('#54402b','wood'); b=mat('#8d6b43','wood'); w=mat('#f4ecd2','wood')
    it.box(-.045,-.04,0,.045,.044,1.62,p,.008); it.tube((-.12,.0,.0),(-.02,.0,.34),.028,p); it.tube((.12,.0,.0),(.02,.0,.34),.028,p)
    for k in range(3): it.box(-.40+.012*(k%2),.045,.92+k*.2,.40-.01*(k%2),.075,.92+k*.2+.19,b,.006)
    y=.079
    it.add([(-.21,y,.99),(.21,y,.99),(.21,y,1.22),(-.21,y,1.22)],[(0,1,2,3),(3,2,1,0)],w); it.add([(-.30,y,1.2),(.30,y,1.2),(0,y,1.46)],[(0,1,2),(2,1,0)],w); it.add([(.11,y,1.3),(.19,y,1.3),(.19,y,1.45),(.11,y,1.45)],[(0,1,2,3),(3,2,1,0)],w)
    it.add([(-.055,y+.004,.99),(.055,y+.004,.99),(.055,y+.004,1.15),(-.055,y+.004,1.15)],[(0,1,2,3),(3,2,1,0)],mat('#4a3725','wood'))
    r=random.Random(8)
    for k in range(9): a=r.uniform(0,6.28); d=r.uniform(.05,.17); it.ball(math.cos(a)*d,math.sin(a)*d,.03,.06,.055,.045,mat('#77736a','grime'),1)
if __name__=='__main__':
    import view
    reset(); R=render(mk('yhome',sign,(0,1)),40,W=600,tag='hsg'); view.sheet(R,'/tmp/own.png',500,3)
    P=pickle.load(open('../out/civic.pkl','rb')); N={q['name'] for q in R}; P=[q for q in P if q['name'] not in N]+R; save(P,'../out/civic.pkl'); U=json.load(open('used.json')); json.dump(sorted(set(U)|N),open('used.json','w')); print(N)
