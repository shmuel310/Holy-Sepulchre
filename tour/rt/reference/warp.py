"""Numerical check of model projection. The only resampled images are
our own newly rendered model frames. Original photographs are read-only."""
import os,sys,json
from pathlib import Path
import numpy as np
from PIL import Image
root=Path(__file__).resolve().parent
pose=json.loads((root/'pose.json').read_text())
f,cx,cy,k=pose['params']
w,h=pose['width'],pose['height']
output=root/os.getenv('OUT','fit')
W=round(w*1.18)
H=round(h*1.18)
size=(1010,round(h*1010/w))
x=(np.arange(size[0],dtype='f')+.5)*w/size[0]-cx
y=(np.arange(size[1],dtype='f')+.5)*h/size[1]-cy
x,y=np.meshgrid(x,y)
s=(x*x+y*y)/(f*f)
r=np.ones_like(x)
for i in range(8):r=1/(1+k*r*r*s)
u=(x*r+cx+(W-w)*.5)/W
v=(y*r+cy+(H-h)*.5)/H
print('uv bounds',u.min(),u.max(),v.min(),v.max())
assert u.min()>0 and v.min()>0 and u.max()<1 and v.max()<1
def warp(path):
 a=np.asarray(Image.open(path).convert('RGB'),np.float32)
 U=u*a.shape[1]-.5
 V=v*a.shape[0]-.5
 i=U.astype('i')
 j=V.astype('i')
 s=(U-i)[:,:,None]; t=(V-j)[:,:,None]
 b=(a[j,i]*(1-s)+a[j,i+1]*s)*(1-t)+(a[j+1,i]*(1-s)+a[j+1,i+1]*s)*t
 return Image.fromarray((b+.5).clip(0,255).astype('uint8'))
for mood in [2,0,1]:
 path=output/('raw%d.png'%mood)
 if path.exists():
   b=warp(path); b.save(output/('match%d.webp'%mood),method=4,quality=92)
   print(mood,np.median(np.asarray(b),axis=(0,1)))
