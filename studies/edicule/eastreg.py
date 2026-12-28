"""Estimated camera matrices, model coordinates, plot helpers."""
import numpy as np
from edfit import pencil,rays
from pathlib import Path
from eframe import Metric
from PIL import Image
class Aligned:
 def __init__(self,path='east-fit.npz'):
  data=np.load(path)
  self.data=data
  self.frames=list(data['keys'])
  self.centers=data['x'];self.rotations=data['R'];self.qs=data['Q']
  self.xyz=data['X'];self.idx=data['idx']
  self.P=self.xyz
 def center(self,n):return self.centers[self.frames.index(n)]
 def rotation(self,n):return self.rotations[self.frames.index(n)]
 def image(self,n):
  j=self.frames.index(n)
  return self.centers[j],self.rotations[j],self.qs[j]
 project=Metric.project
 proj=Metric.proj
 triangulate=Metric.triangulate
 def select(self,k,box):
  a,b,c,d=box
  u,v=self.project(k,self.xyz).T
  view=(self.xyz-self.center(k))@self.rotation(k)[2]
  return (a<u)&(u<c)&(b<v)&(v<d)&(view>0)
 def probe(self,k,boxes):
  for box in boxes:
   m=self.select(k,box)
   P=self.xyz[m]
   if not len(P):print(box,'-');continue
   c=np.median(P,0)
   print(box, len(P),c.round(3),np.median(abs(P-c),0).round(3))
 def elev(self,k,u,V,d=0,axis=2):
  print(np.c_[V,self.proj(k,[[u,v] for v in V],d,axis)].round(3))
 def plan(self,k,v,U,d=0,axis=2):
  print(np.c_[U,self.proj(k,[[u,v] for u in U],d,axis)].round(3))
B=Aligned()
if __name__=='__main__':
 for k in ['eastScreen2','eastScreen21','eastScreen22','eastScreen34','catholicon24','catholicon40','eastScreen8']:
  t,r,q=B.image(k)
  print(k,t.round(3),q.round(4))
 d=B.data
 print('controls',d['controls'].round(3))
 print(np.quantile(np.linalg.norm(d['errors'],axis=1),[.25,.5,.95,.99]))
 print(np.quantile(np.linalg.norm(d['errors'][-108:],axis=1).reshape(-1,18),[.25,.5,.95],axis=1))
