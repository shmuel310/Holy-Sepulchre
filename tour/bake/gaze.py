"""For each motion find minimum depth across frame, down the sight axis,
and in the middle 50% of the frame. Report close obstructions by material."""
import sys,json,itertools,collections
M=json.load(open('bake/scene.json'))['groups']
def face(t):
 t=int(t)
 if t<0:return 'outside'
 return next(m['m'] for m in M if m['i']<=3*t<m['i']+m['ic'])
flags=collections.defaultdict(list)
n=0
for name,rows in itertools.groupby((s.split() for s in sys.stdin),key=lambda r:r[0]):
 rows=list(rows)
 n+=len(rows)
 a,seat,j=name.split(':')
 d=[float(t[1]) for t in rows]
 near=min(d)
 if d[0]<.79 or near<.327 or sorted(d)[4]<.973 or (d[0]>139 and '>' not in a):
    flags[a].append([round(d[0],3),round(near,3),round(sorted(d)[4],3),face(rows[0][2]),face(rows[d.index(near)][2]),int(seat),int(j)])
for k,v in flags.items():
 a=min(v);b=min(v,key=lambda r:r[1]);c=min(v,key=lambda r:r[2])
 print(k,len(v),a,b if b!=a else '',c if c!=a and c!=b else '')
print(n,'rays')
