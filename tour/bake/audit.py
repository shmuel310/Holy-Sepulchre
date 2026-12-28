import struct,json,collections,csv,math,sys
seated='--seated' in sys.argv
p=list(struct.iter_unpack('fff',open('bake/seated.p' if seated else 'bake/route.p','rb').read()))
groups=json.load(open('bake/scene.json'))['groups']
error=collections.defaultdict(list)
for ix,err,hit,d in csv.reader(open('bake/seated.csv' if seated else 'bake/issues.csv')):
 x,y,z=p[int(ix)]
 g=next(g for g in groups if g['i']<=3*int(hit)<g['i']+g['ic'])
 error[('','No ground','Head or body','Overhead','Near eye','Sky leak')[int(err)]+' '+(g['area']+'/'+g['m'] if int(hit) else '')].append((x,y,z))
for k,ps in sorted(error.items(),key=lambda i:-len(i[1]))[:28]:
 print(len(ps),k,' '.join('%.2f..%.2f'%(min(c),max(c)) for c in zip(*ps)), ' / '.join('%.2f,%.2f'%(x,z) for x,y,z in ps[::max(1,len(ps)//3)][:3]))
