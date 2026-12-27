"""Twice the detail, laid out exactly like the ordinary sheets so the same texture coordinates work for both."""
import pickle,json,numpy as np,cv2
from PIL import Image
import sys; sys.path.insert(0,'.')
from core import to8
A='../web/art/'; I=json.load(open(A+'index.json')); H=I['pages']['h']; N=I['pages']['world']; C=[np.asarray(Image.open(A+f'world{b}.webp').convert('RGBA')) for b in range(N)]
O=[np.zeros((H*2,8192,4),'uint8') for _ in range(N)]; done=set(); bad=[]
def bleed(img):
    a=img[...,3]>0
    if not a.any() or a.all(): return img
    _,lab=cv2.distanceTransformWithLabels((~a).astype('uint8'),cv2.DIST_L2,3,labelType=cv2.DIST_LABEL_PIXEL); ys,xs=np.nonzero(a); lut=np.zeros((lab.max()+1,3),'uint8'); lut[lab[ys,xs]]=img[ys,xs,:3]; o=img.copy(); o[~a,:3]=lut[lab][~a]; return o
def near(a):
    k=cv2.dilate((a[...,3]>0).astype('uint8'),np.ones((9,9),'uint8'))>0; o=a[...,:3].copy(); o[~k]=(96,90,80); return o
def lay(nm,im,ox,oy):
    b,x,y,w,h,ax,ay=I['s'][nm][:7]; X0,Y0=2*x-2,2*y-2; tile=np.zeros((h*2+4,w*2+4,4),'uint8'); sx,sy=int(round(2*(x+ax)-ox))-X0,int(round(2*(y+ay)-oy))-Y0
    ih,iw=im.shape[:2]; x0,y0,x1,y1=max(0,sx),max(0,sy),min(tile.shape[1],sx+iw),min(tile.shape[0],sy+ih)
    if x1<=x0 or y1<=y0: bad.append(nm); return
    tile[y0:y1,x0:x1]=im[y0-sy:y1-sy,x0-sx:x1-sx]; small=cv2.resize(tile[2:-2,2:-2,3],(w,h),interpolation=cv2.INTER_AREA)>127; ref=C[b][y:y+h,x:x+w,3]>127; iou=(small&ref).sum()/max(1,(small|ref).sum())
    if iou<.86 and not nm.startswith('d_'): bad.append((nm,round(float(iou),2)))
    if iou<.6 and not nm.startswith('d_'): return   # not the same picture: keep the old one
    O[b][max(0,Y0):Y0+tile.shape[0],max(0,X0):X0+tile.shape[1]]=bleed(tile)[max(0,-Y0):,max(0,-X0):]; done.add(nm)
for f in('build','props','green','cars','civic','places'):
    for sp in pickle.load(open(f'../out/{f}.pkl','rb')):
        nm=sp['name']
        if nm in I['s']: lay(nm,to8(sp,.5)[0],sp['ox'],sp['oy'])
for d in pickle.load(open('../out/flat.pkl','rb'))['decals']:
    if d['name'] in I['s']: lay(d['name'],d['img'],d['ox'],d['oy'])
miss=sorted(set(I['s'])-done); print('done',len(done),'missing',miss,'check',bad[:40],len(bad))
for nm in miss: b,x,y,w,h=I['s'][nm][:5]; O[b][2*y-2:2*(y+h)+2,2*x-2:2*(x+w)+2]=cv2.resize(C[b][y-1:y+h+1,x-1:x+w+1],((w+2)*2,(h+2)*2),interpolation=cv2.INTER_CUBIC)
for b in range(N): (lambda a:(Image.fromarray(a[...,3]).save(A+f'hd{b}a.webp',lossless=True,quality=70,method=4),Image.fromarray(near(a)).save(A+f'hd{b}.webp',quality=80,method=4)))(O[b])
G=pickle.load(open('../out/flat.pkl','rb'))['ground']; Image.fromarray(np.vstack([G[k] for k in I['g']])).save(A+'groundhd.webp',quality=88,method=5)
import os; print({f:os.path.getsize(A+f)//1024 for f in('hd0.webp','hd1.webp','hd0a.webp','hd1a.webp','groundhd.webp')})
