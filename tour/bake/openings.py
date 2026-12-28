import struct,json,math,sys
seated='--seated' in sys.argv
points=list(struct.iter_unpack('fff',open('bake/seated.p' if seated else 'bake/route.p','rb').read()))
bins={}
for line in open('bake/seated.csv' if seated else 'bake/issues.csv'):
 i,c,q,n=map(lambda x:int(float(x)),line.strip().split(','))
 if c!=5:continue
 x,y,z=points[i];a=n*2.3999632;h=(n+.5)*(2/122)-1;r=math.sqrt(1-h*h)
 u=h and math.cos(a)*r;v=math.sin(a)*r
 if z>9 and v>0:
  t=(23.3-z)/v
  tag='portal' if 15.9<x+t*u<19.1 and y+t*h<4.46 else 'other'
 else:tag='other'
 if tag=='other':
  print('p %5.1f %5.1f | unit %5.2f %5.2f %5.2f | y5m (%5.1f %5.1f)'%(x,z,u,h,v,x+u*3.3/h,z+v*3.3/h))
 bins[tag]=bins.get(tag,0)+1
print(bins)
