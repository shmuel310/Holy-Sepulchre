"""Connected floor of the three chapels. Run from tour after chapelFloor.
Each horizontal step spans 25 mm in u. A span [a,b) includes the left
edge only. Preserve all step edges when compressing adjacent rows.
"""
from pathlib import Path
import numpy as np,json,sys
from scipy.ndimage import label,distance_transform_edt
def raster(file):
    raw=np.fromfile(file,'u1').reshape(1121,881)
    v,u=np.mgrid[880:2001,-160:721]/40
    return raw,u,v
def visitor(raw,u,v,d=.23):
    def b(a,z,c,w):return (u>a)&(v>z)&(u<c)&(v<w)
    bounds=b(6.58,23.02,12.321,30.302)|b(8.16,29.241,9.731,31.537)|b(3.903,30.993,13.268,40.281)|b(1.913,33.37,4.506,37.99)
    bounds|=b(6.058,39.739,7.926,42.28)|b(3.74,41.702,13.261,47.441)|b(-2.51,35.559,2.486,47.314)|b(2.251,42.241,4.16,47.245)
    bounds|=b(12.473,31.147,16.942,32.772)
    # Keep on the nave side of the icon screens.
    ok=(raw==0)&bounds
    ok&=~(b(12.56,33.31,13.548,40.361)|b(12.432,41.668,13.644,47.491)|b(11.872,23.019,12.518,30.187))
    dist=distance_transform_edt(ok)*.025
    free=dist>=d
    L,n=label(free)
    def at(F,x,z):return F[round(z*40)-880,round(x*40)+160]
    N=at(L,15.87,31.97)
    assert N>0
    main=L==N
    print('connected',round(main.sum()/1600,2),'m2, separate areas',np.round(np.sort(np.bincount(L.ravel())[1:])[-6:]/1600,2))
    return main,dist,L
def lines(main):
    table=[]
    for row,line in enumerate(main):
       edges=(np.flatnonzero(np.diff(np.r_[0,line,0]))-160).tolist()
       if not table and not edges:continue
       if not table or table[-1][1]!=edges:table.append([880+row,edges])
    return table
if __name__=='__main__':
    raw,u,v=raster('bake/chapel.field')
    walk,dist,L=visitor(raw,u,v)
    table=lines(walk)
    Path('src/chapelWalk.json').write_text(json.dumps(table,separators=(',',':'))+'\n')
    print(len(table),'rows')
