"""Check additional views with insufficient feature counts for the main test.

Test the eleven bays without accepted matches, using the same original photos as
the main study. Require at least half of every strip to be inside the camera
frustum at zero relief. Keep all photometric and displacement tests unchanged.
"""
from pathlib import Path
import json
import numpy as np
import cv2
from warp import keys, d, project, xyz, read
from relief import DOMAINS, R, angle, stripes, trial, counts

def fraction(i,b,w,h):
    ratios=[]
    for low,high in DOMAINS:
        t,y=np.meshgrid(np.linspace(low,high,12),np.linspace(16.45,19.06,16))
        pts=xyz(angle(b)+t/R,y,0)
        u,v=project(pts,keys[i],w).transpose(2,0,1)
        p=(pts-d['eye'][i])@d['R'][i].T
        ratios.append(np.mean((u>0)&(u<w)&(v>0)&(v<h)&(p[:,:,2]>1.)))
    return min(ratios)

def run():
    data=json.loads(Path('relief.json').read_text())['hits']
    sources=json.loads(Path('originals.json').read_text())
    gaps={int(b):{} for b,h in data.items() if not h}
    for key,entry in sources.items():
        i=keys.index(key)
        bays=[b for b in gaps if fraction(i,b,*entry['size'])>=.50]
        if not bays:
            continue
        im=cv2.cvtColor(read(key),cv2.COLOR_BGR2GRAY)
        for b in bays:
            gaps[b][i]=stripes(im,i,b)
    results={}
    for b,views in gaps.items():
        matches=[]
        for i in views:
            for j in views:
                if i>=j:
                    continue
                r=trial(b,i,j,views)
                if isinstance(r,dict):
                    matches.append(r)
        results[b]=dict(views={keys[k]:int(counts(k)[b]) for k in views},matches=matches)
        print(b,len(views),[(m['pair'],m['relief']) for m in matches])
    Path('extra.json').write_text(json.dumps(results,separators=(',',':'))+'\n')

if __name__=='__main__':
    run()
