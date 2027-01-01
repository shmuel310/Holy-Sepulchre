"""Repeat the 1935 plate readings, with separate centre and scale checks.

Requires NumPy, Pillow, SciPy and the same scan of Harvey's final report.
Run without --survey to check all mesh dimensions from the compact record.
"""
import numpy as np,json,hashlib,tempfile,subprocess,argparse
from pathlib import Path
from PIL import Image
from scipy.ndimage import label
from scipy.optimize import least_squares
here=Path(__file__).resolve().parent
def read(path):return json.loads(path.read_text())
def sha(path):
    with path.open('rb')as f:return hashlib.file_digest(f,'sha256').hexdigest()
def circle(xy):
    def error(v):return np.linalg.norm(xy-v[:2],axis=1)-v[2]
    R=np.linalg.norm(xy-xy.mean(0),axis=1).mean()
    fit=least_squares(error,[*xy.mean(0),R],gtol=1.e-10,ftol=1.e-14,xtol=1.e-13)
    assert fit.success
    return fit.x,error(fit.x)
def measure_plan(pdf,data):
    assert sha(pdf)=='0a22e94f354d552b6f9a88151df23e2223abb9f9f7c7e14dd9874f0ff347936f'
    with tempfile.TemporaryDirectory()as d:
        path=Path(d)/'sheet'
        subprocess.run(['pdftoppm','-f','204','-l','205','-r','356','-gray',str(pdf),str(path)],check=True)
        west,east=(np.asarray(Image.open(Path(d)/('sheet-%d.pgm'%i)))for i in (204,205))
    assert west.shape==east.shape==(3261,1927)
    def recover(threshold):
        # Identify the connected blank interior of each closed support, using
        # the earlier hand reading only as a flood-fill seed inside each core.
        positions=[]
        for a,b,k in data['supportPlan']:
            x,y=round(a),round(b)
            u=west[y-48:y+49,x-48:x+49]
            marks,n=label(u>threshold)
            component=marks[48,48]
            assert component
            t,s=np.where(marks==component)
            assert min(s)>0 and max(s)<96 and min(t)>0 and max(t)<96 and 1000<len(s)<3300
            positions.append([float(s.mean()+x-48),float(t.mean()+y-48)])
        # Sample the scale ticks below the numbers and above the horizontal line.
        rows=[]
        for y in range(2787,2792):
            row=east[y,:]
            ticks=[]
            for m in range(17):
                centre=round(855+m*35.3)
                q=np.where(row[centre-8:centre+9]<threshold)[0]+centre-8
                assert 0<len(q)<10
                ticks.append(float(q.mean()))
            rows.append(ticks)
        ticks=np.median(rows,axis=0)
        slope,intercept=np.polyfit(np.arange(17),ticks,1)
        fit,error=circle(np.array(positions))
        difference=np.array(positions)-np.array(data['supportPlan'])[:,:2]
        return dict(threshold=threshold,centres=positions,ticks=ticks.tolist(),ppm=float(slope),
                    ticksMax=float(max(abs(ticks-intercept-slope*np.arange(17)))),fit=fit.tolist(),
                    maxDiff=float(max(np.linalg.norm(difference,axis=1))),rms=float(np.sqrt(np.mean(error**2))))
    checks=[recover(k)for k in [78,93,108,123]]
    return dict(sha=sha(pdf),dpi=356,pages=[204,205],checks=checks)
def check(record,data):
    assert record['dpi']==356 and record['pages']==[204,205]
    rows=record['checks']
    assert len(rows)==4
    results=[]
    for r in rows:
        pts=np.asarray(r['centres'])
        slope=float(np.polyfit(np.arange(17),r['ticks'],1)[0])
        fit,error=circle(pts)
        assert len(pts)==16 and len(r['ticks'])==17
        np.testing.assert_allclose(fit,r['fit'],atol=1.e-4)
        assert abs(slope-r['ppm'])<1.e-8 and 35.15<slope<35.65
        results.append([r['threshold'],slope,2*fit[2]/slope,np.sqrt(np.mean(error**2))/slope,r['maxDiff']/slope])
    print('threshold, pixels/m, fitted diameter m, radius RMS m, max repeated centre difference m')
    for row in results:print(*np.round(row,5))
    # Page 31, measurements as printed in millimetres. These do not come
    # from the modelling parameters. Identify the narrower section on the
    # appropriate side of the decorative band.
    printed={2:[3600,1106,1030,1093],3:[3545,1170,1125,1110]}
    measured={}
    for row in data['records']:
        k=row['index']
        if k not in printed:continue
        points=row['trace']
        middle=points[-6] if k==2 else points[3]
        vals=[points[-1]['y']-points[0]['y']]+[t['diameter']for t in [points[0],middle,points[-1]]]
        assert all(abs(x*1000-y)<.2 for x,y in zip(vals,printed[k]))
        measured[str(k)]=dict(source=printed[k],model=[float(round(x*1000,4))for x in vals],at=[0,0,round(middle['y']-points[0]['y'],6),round(vals[0],6)])
    assert len(measured)==2
    print('compared eight shaft dimensions',measured)
    return measured
if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('--survey',type=Path)
    p.add_argument('--out',type=Path,default=here/'plan.json')
    args=p.parse_args()
    data=read(here/'profiles.json')
    plan=measure_plan(args.survey,data)if args.survey else read(args.out)
    checks=check(plan,data)
    if args.survey:
        plan['observations']=checks
        args.out.write_text(json.dumps(plan,indent=1)+'\n')
    else:assert plan['observations']==checks
