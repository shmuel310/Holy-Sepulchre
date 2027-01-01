"""Local fit to the lintel of the south-west doorway, bay index 17.

Coordinates are manual picks on the 190 px/m rectified grid using the camera
estimates for the wall. The visible edge changes sides across the doorway.
Constrain the opening to be rectangular, upright and parallel to the wall.
"""
import json
from pathlib import Path
import numpy as np
from scipy.optimize import least_squares
from relief import trace
from warp import read, patch, points, xyz, keys

views=['onion13','onion27','onion19','onion17','fac31']
bay=17
S=190
# inner crown, left and right jambs in the tangent region, visible lintel
# corner (side, x, y), height of upper cross bar (image ordinate).
marks=[
    [(350,305),207,502,(1,381,655),836],
    [(377,263),234,527,(1,375,667),804],
    [(372,289),216,517,(-1,420,799),838],
    [(368,293),220,529,(-1,406,724),833],
    [(376,300),234,529,None,None],
]

def rectify(k):
    t,y=points(bay,15.65,21.84,S)
    return patch(read(k),xyz(t,y,0),k)

def fit():
    # Each view is locally registered on the crown and the two jambs.
    # Coordinates are relative to the arch face, fixing its unknown radius.
    def local(t,y,r,i):
        x,h=trace(keys.index(views[i]),bay,t,y,r)
        return np.array([S*(1.8+x),S*(21.84-h)])
    centers=np.array([[(2*t[0]+a+b)/4,t[1]] for t,a,b,*_ in marks])
    origin=centers.mean(0)
    anchor=[origin[0]/S-1.8,21.84-origin[1]/S]
    def predict(i,t,y,r):
        return local(anchor[0]+t,anchor[1]+y,r,i)+centers[i]-origin

    def solve(exclude=None):
        keep=[i for i in range(4) if i!=exclude]
        def lintel(p):
            offset,y,r,width=p
            return np.hstack([predict(i,offset+m[0]*width/2,y,r)-m[1:]
                              for i in keep for m in [marks[i][3]]])
        h=least_squares(lintel,[0.,-1.25,.65,.91])
        return h.x, h.fun
    est,res=solve()
    # The upper bar is horizontal. Its apparent rise in each image can
    # constrain a joint height and radius but provides a weak baseline.
    def rail(p):
        y,r=p
        return [predict(i,0,y,r)[1]-marks[i][4] for i in range(4)]
    beam=least_squares(rail,[-2.86,.07])
    loo=[solve(i)[0] for i in range(4)]
    return dict(bay=bay,views=views,marks=marks,frame=[S,1.8,21.84],
                aperture=np.round([1000*(m[2]-m[1])/S for m in marks]).astype(int).tolist(),
                offsets=(centers-origin).round(2).tolist(),
                lintel=est.round(5).tolist(),error=res.round(3).tolist(),
                omit=np.array(loo).round(5).tolist(),beam=beam.x.round(4).tolist(),
                beamError=beam.fun.round(3).tolist())

if __name__=='__main__':
    result=fit()
    Path('gate.json').write_text(json.dumps(result,indent=1)+'\n')
    print({k:v for k,v in result.items()if k not in ('marks','offsets')})
