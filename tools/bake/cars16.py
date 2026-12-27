import pickle,json,math
from cars import *
from core import *
reset(); L=[]
for k in('hatch','saloon','estate'):
    for d in range(8): it=Item(f'{k}_{d}.5'); it.T=Matrix.Rotation(math.radians((d+.5)*45),4,'Z'); car(k)(it); L.append(it)
res=[]
for i in range(0,24,12): res+=render(L[i:i+12],40,W=2600,tag='c16')
old=[s for s in pickle.load(open('../out/cars.pkl','rb')) if '.5' not in s['name']]; pickle.dump(old+res,open('../out/cars.pkl','wb'))
u=json.load(open('used.json')); u=sorted(set(u)|{s['name'] for s in res}); json.dump(u,open('used.json','w')); print('done',len(res))
