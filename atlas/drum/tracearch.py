"""Locate the inner and outer edges of a two-centred arch on a rectified view."""
from pathlib import Path
import cv2
import json
import numpy as np
from outlines import picks, rectify
def arco(w,o,side,alpha):
    # alpha runs from spring toward crown
    a = np.arccos(o/(o+w))*alpha
    c=np.cos(a);s=np.sin(a)
    return side*((w+o)*c-o), (w+o)*s, side*c, s

def template(v):
    x,y,w,b,o = v
    t=np.linspace(.03,.98,94)
    sign=np.array([-1,1,-1,1])[:,None]
    # Two edges, sample along normal
    X,Y,N,U=arco(np.array([w,w,b,b])[:,None],o,sign,t)
    return x+X,y+Y,N,U

def image(im, s=180):
    g=cv2.cvtColor(im,cv2.COLOR_BGR2GRAY).astype('f4')
    b=cv2.GaussianBlur(g,(0,0),1.7)
    lo=cv2.GaussianBlur(g,(0,0),10)
    sd=np.sqrt(np.maximum(cv2.GaussianBlur((g-lo)**2,(0,0),10),4))
    local=(b-lo)/(sd+5.)
    def sample(x,y):
        X=((x+1.8)*s).astype('f4')
        Y=((21.55-y)*s).astype('f4')
        shape=X.shape
        return cv2.remap(local,X.reshape(-1,1),Y.reshape(-1,1),cv2.INTER_LINEAR).reshape(shape)
    return sample

def align(q,im,s=180):
    sample=image(im,s)
    priors=q.copy()
    def obj(v):
        X,Y,N,U=template(v)
        # Both inner and outer edges have a shadow trough. The inside
        # edge looks dark followed by bright, the outside edge reversed.
        dx=N*.025
        dy=U*.025
        dark=sample(X-dx,Y-dy)
        light=sample(X+dx,Y+dy)
        delta=light-dark
        delta[2:]*=-1
        return -.25*float(np.clip(delta,-.5,1.6).mean(axis=1).sum())+.045*np.sum(((v-priors)/[.057,.12,.061,.076,.15])**2)
    guess=q.copy()
    rng=np.random.default_rng(4)
    val=obj(guess)
    for j in range(750):
        r=guess+rng.normal(size=5)*[.031,.066,.029,.034,.054]*max(.05,(1-j/705))
        m=obj(r)
        if m<val:guess=r;val=m
    return np.array(guess),-val

starts={3:(-.035,19.03),7:(.11,19.00),8:(-.067,19.01),9:(-.083,19.00),10:(0,19.06),11:(.15,19.08),14:(-.065,19.24),15:(.08,19.3),16:(.21,19.23)}
def lines(im,v,s=180):
    X,Y,_,_=template(v)
    out=im.copy()
    for x,y in zip(X,Y):
        pts=np.round(np.stack([x+1.8,21.55-y],-1)*s).astype(np.int32)
        cv2.polylines(out,[pts],False,(0,250,254),1,cv2.LINE_AA)
    return out
def automatic():
    results={}
    panels=[]
    for b,k in picks.items():
        im=rectify(b,k)
        v,score=align(np.array([*starts[b],.771,1.185,.207]),im)
        panels.append(lines(im,v)[118:545,20:-20])
        print(b,k,v.round(3),round(score,3),flush=True)
        results[b]=v.round(4).tolist()
    cv2.imwrite('arch.jpg',np.vstack([np.hstack(panels[i:i+3])for i in (0,3,6)]),[1,94])
    Path('profiles.json').write_text(json.dumps(results,indent=1)+'\n')
if __name__=='__main__':automatic()
