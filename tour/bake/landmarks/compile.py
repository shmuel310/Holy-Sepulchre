"""Regenerate the tour landmark catalogue from the retained observations."""
from pathlib import Path
import numpy as np
import json,sys
from stability import analyse

def point(x,z,local,y):
    a,b,t=local
    return [a+x*np.cos(t)+z*np.sin(t),y,b-x*np.sin(t)+z*np.cos(t)]

def anchors():
    # The same dimensions as model/anointing.mjs, adamGate.mjs,
    # adamRock.mjs, adam.mjs and watch.mjs. Distances refer to axis
    # points, including the centre of a ball or the foot of a post.
    stone=[point(x,z,(18.447,11.889,-.0057),.392+.016)
       for z in (-.522,.522) for x in (-1.24,1.24)]
    posts=[[34.697-1.443,.839,14.873+.001+t]for t in (-1.396,-.477,.477,1.396)]
    pane=[[34.697+1.543-.353*z-.031*y-.034,y,14.873+z] for y in (2.056,1.186) for z in (.001,.861)]
    cross=[[34.697-1.443-.024,.608,14.873+.001+t]for t in (-.18,.18)]
    adam=[*posts,[34.697-1.443-.046,1.19,14.874],None,*pane,*([None]*4),
          *[[x,0,z]for x,y,z in posts],None,*cross]
    stand=[point(x,z,(5.9591,13.5634,.0091),y)
           for y in (.225,2.02) for z in (-.5787,.5787) for x in (.5787,-.5787)]
    return dict(unction=stone,adam=adam,women=stand)

def rounded(p):return [round(x,6) for x in p]
def read(path):return json.loads(path.read_text())

def assemble(raw):
    output={}
    for k,d in raw.items():
        M=analyse(d)
        marks=[];views=[]
        model=anchors()[k]
        for i,a in enumerate(d['marks']):
            result=M[i]
            trials={int(n):rounded(x)for n,x in result.get('omitted',{}).items()}
            assert result['support']==1 or len(trials)==result['support']
            marks.append(dict(id=a['id'],name=a['name'],p=rounded(a['xyz']),
              support=result['support'],px=round(result['median_px'],2),rays=[c for c,_,_ in a['observations']],
              model=rounded(model[i]) if i<len(model)and model[i] is not None else None,
              fit=rounded(result['fit'])if 'fit'in result else None,leave=trials))
        refs={}
        for key,cam in d['cameras'].items():
            name,title,author,date,href,license,link=cam['source']
            if name in ('stoneT14','stoneT13'):author='Adriatikus'
            if name=='stoneT59':author='Diego Delso'
            if author.endswith(' from Australia') or ' from Rio de Janeiro' in author:author=author.split(' from ')[0]
            assert href.startswith('https://commons.wikimedia.org/wiki/File:') and link.startswith('https://')
            refs[key]=dict(key=name,title=title,author=author,year=date,url=href,license=license,terms=link)
        for camera in d['selection']:
            cam=d['cameras'][str(camera)]
            assert refs[str(camera)]['license'].startswith('CC BY')
            xy={}
            for i,a in enumerate(d['marks']):
                for n,pixel,r in a['observations']:
                    if n==camera:xy[i]=[int(x)for x in pixel]
            views.append(dict(id=camera,size=cam['size'],eye=cam['eye'],R=cam['R'],lens=cam['lens'],obs=xy))
        output[k]=dict(marks=marks,views=views,sources=refs)
    return output

if __name__=='__main__':
    root=Path(__file__).resolve().parent
    dest=Path(sys.argv[1]) if len(sys.argv)>1 else root.parent.parent/'src'/'landmarks.json'
    result=assemble(read(root/'evidence.json'))
    dest.write_text(json.dumps(result,ensure_ascii=False,indent=1,allow_nan=False)+'\n')
    print(sum(len(d['marks'])for d in result.values()),'points in',sum(len(d['views'])for d in result.values()),'views',dest.stat().st_size)
