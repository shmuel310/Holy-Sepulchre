"""Report first-hit range, overdraw and detail selection from capture.mjs and sight.cpp.

Use the same work directory for both selections. Inputs are local products of
the reconstruction. The original positions come from the tour mesh.
"""
from pathlib import Path
import argparse,hashlib,json

names=('visible','beyond20mm','beyond100mm','noSurface','group','normal30','farther','nearer')
costs={'desktop':400000,'print':460000,'large':720000,'study':550000}
def require(condition,message):
    if not condition:raise ValueError(message)
def fields(stream,n):
    row=[int(x) for x in stream.readline().split()]
    require(len(row)==n and min(row)>=0,'Invalid hit counts')
    return row
def colsum(rows):
    return [sum(column) for column in zip(*rows)]

def report(folder,profile):
    cameras=json.loads((folder/'specs.json').read_text())
    groups=json.loads((folder/'groups.json').read_text())
    require(len(cameras)==156 and len(groups)==2322,'Missing cameras or groups')
    def collect(mode):
        key=profile+'-'+mode
        stats=[json.loads(s) for s in (folder/(key+'.jsonl')).read_text().splitlines()]
        require(len(stats)==len(cameras),key+' requires all cameras')
        with (folder/(key+'.txt')).open() as stream:
            for i,(info,camera) in enumerate(zip(stats,cameras)):
                slot,n,*hits,extra,count=fields(stream,12)
                require(slot==i==info['index'] and info['name']==camera['id'],'Camera order')
                require(0<hits[0]<=n and hits[0]+extra<=n and n%244==0,'Visible count')
                require(info['faces']<=costs[profile] and info['shown']<=info['seen'],'Face budget')
                require(sum(item[2] for item in info['info'])==info['sent']<=info['faces'],'Sent count')
                require(info['high']==sum(item[2] for item in info['info'] if item[1]),'Detail count')
                parts={}
                for _ in range(count):
                    index,*q=fields(stream,9)
                    require(index<len(groups) and index not in parts,'Invalid group')
                    require(q[2]==q[3]+q[6]+q[7] and q[2]<=q[1]<=q[0],'Depth categories')
                    parts[index]=q
                require(colsum(parts.values())==hits,'Grouping mismatch')
                building=colsum(v for k,v in parts.items() if groups[k][1]!='context') or [0]*8
                yield [n,*hits,extra],building,info
            require(not stream.read().strip(),'Unexpected extra camera')
    def counters(total):
        return dict(zip(names,total,strict=True))
    rows=[]
    for (a,ca,old),(b,cb,new) in zip(collect('regular'),collect('fine'),strict=True):
        require(a[:2]==b[:2] and ca[0]==cb[0],'Different reference samples')
        rows.append(dict(id=old['name'],rays=a[0],regular=a[1:],fine=b[1:],churchRegular=ca,churchFine=cb,
            detailFaces=[old['high'],new['high']],used=[old['faces'],new['faces']],
            zones=[Path(p).stem for p in new['packets']]))
    totals={k:colsum(row[k] for row in rows) for k in ('regular','fine','churchRegular','churchFine','detailFaces','used')}
    summary={}
    for previous,current in (('regular','fine'),('churchRegular','churchFine')):
        summary[previous]=counters(totals[previous][:8])
        summary[current]=counters(totals[current][:8])
        if previous=='regular':
            summary[previous]['extra']=totals[previous][-1]
            summary[current]['extra']=totals[current][-1]
        require(totals[current][1]<totals[previous][1] and totals[current][2]<totals[previous][2],'Expected a closer fit')
    delta=[r['fine'][2]-r['regular'][2] for r in rows]
    general=dict(cameras=len(rows),rays=sum(r['rays'] for r in rows),profile=profile,budget=costs[profile],
                 improved=sum(n<0 for n in delta),tied=delta.count(0),worse=sum(n>0 for n in delta),
                 detailFaces=totals['detailFaces'],used=totals['used'])
    with (folder/'reference.bin').open('rb') as f:general['referenceSHA256']=hashlib.file_digest(f,'sha256').hexdigest()
    return dict(**general,**summary,columns=[*names,'extra'],churchColumns=list(names),views=rows)

if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('folder',type=Path)
    parser.add_argument('profile',choices=list(costs))
    parser.add_argument('--out',type=Path)
    a=parser.parse_args()
    result=report(a.folder,a.profile)
    if a.out:a.out.write_text(json.dumps(result,separators=(',',':'))+'\n')
    print(json.dumps({k:v for k,v in result.items() if k not in ('views','columns','churchColumns')},indent=1))
    for row in result['views']:
        if row['fine'][2]>row['regular'][2]:print(row['id'],row['regular'][2],row['fine'][2])
