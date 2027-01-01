"""Develop the marble face of the low door. From the photogrammetric maps,
retain mutually consistent locations. Reject marginal clusters and discard
samples outside the profiles of the relief. Record the support used to
shape the relief. Use the published mesh itself for the final front.
Coordinates: X north, Y up, Z east, metres. Dependencies in lintelCloud.
"""
from lintelCloud import *
from scipy.interpolate import PchipInterpolator
from scipy.ndimage import distance_transform_edt as edt
cv2.setNumThreads(2)
def step(t,a,b):
 w=np.clip((t-a)/(b-a),0.,1.)
 return w*w*(3.-2.*w)
def g(x,s):
 return cv2.GaussianBlur(np.asarray(x,dtype='f'),(0,0),s)
def blend(j,k,s):
 return j+(k-j)*s
def table(t,*q):
 return np.interp(t*1000,q[::2],q[1::2])*.001
def bump(x,y,cx,cy,rx,ry):
 return np.exp(-((x-cx)/rx)**2-((y-cy)/ry)**2)
# Bottom of the folds, traced on angel23, angel25 and angel17.
# The parallel red shafts meet the edge of the two outer curls.
def hem(x):
 return table(x,-398,1183,-377,1182,-358,1178,-332,1178,-328,1188,-325,1199,
 -306,1200,-266,1202,-251,1208,-246,1228,-241,1233,-207,1244,-193,1250,-189,1259,
 -186,1272,-166,1277,-141,1281,-128,1289,-124,1308,-119,1311,-96,1315,-75,1320,
 -66,1326,-62,1334,-60,1355,-56,1359,-31,1362,-3,1362,2,1359,5,1337,11,1328,
 19,1325,46,1328,67,1329,78,1327,81,1301,86,1296,124,1290,148,1287,154,1264,
 159,1257,195,1241,207,1236,212,1213,219,1209,250,1205,263,1198,267,1188,
 278,1181,291,1179,316,1184,328,1188)
def crown(x):
 # Outer edge of the raised arched moulding behind the palm spray.
 w=abs(x+.056)
 return table(w,0,2315,42,2312,91,2302,141,2284,184,2252,221,2212,262,2146,281,2114,298,2090,312,2080,331,2074,362,2070,620,2069)+.029*x
def arch(x):
 # Top of the garland
 return table(abs(x+.035),0,1699,103,1684,160,1660,210,1635,300,1563,354,1539,378,1538)
def frame():
 # Broad envelope for the unsupported parts. Keep the better observed
 # surfaces in their local frames, including slight lean and asymmetry.
 x,y=X,Y
 xc=x+.037
 r=abs(xc)
 lr=np.sign(xc)
 A=abs(x+.045+.017*(y-1.575))
 flat=np.maximum(-.038,-.018-.084*(y-1.965)-.026*x)
 background=flat+.005
 bead=crown(x)-y
 background+=.027*step(bead,0,.01)*step(bead,.065,.038)
 # Axial radiating shell. The two lower arcs behind the outer set of
 # leaves are dark recessed marble. Approximate their depth from the rim.
 origin=x+.063
 v=y-1.939-.038*x
 angle=np.arctan2(origin,v)
 end=table(A,0,2181,56,2183,93,2174,120,2154,148,2119,181,2101,203,2081,222,2064,253,2032,262,2015,290,1978)+.038*x
 shellTop=step(y,end+.008,end-.003)*step(A,.268,.251)
 lim=table(A,0,1959,58,1962,126,1984,172,1973,221,1999,265,2007)+.031*x
 shell=shellTop*step(y,lim-.009,lim+.005)
 shellZ=table(y,1936,285,2024,288,2073,284,2117,261,2178,235,2220,233)-.027*(x+.09)-.036*(A/.271)**2
 shellZ+=np.cos(angle*32)*.006*step(v,.038,.118)
 # Crown on the carved tablet is recessed at the edges.
 tablet=np.sqrt((origin/.265)**2+np.maximum(0,(y-2.013)/.238)**2)
 background+=.036*step(tablet,1.158,1.055)*step(y,1.91,2.054)
 prior=blend(background,shellZ,shell)
 # Foliate group, central figure and rectangular plinth.
 yTop=table(A,0,1987,60,1985,77,1946,113,1972,144,1950,170,1902,224,1914,255,1871,282,1874,306,1844,336,1830,349,1803,364,1732)+.044*x
 yBot=table(A,0,1702,75,1701,94,1712,102,1740,127,1745,172,1709,207,1675,252,1646,273,1660,311,1656,327,1670,364,1664)+.014*x
 tree=step(y,yBot-.013,yBot+.001)*step(y,yTop+.008,yTop-.004)*step(A,.355,.337)
 z=table(y,1625,164,1706,183,1768,208,1820,221,1890,245,1946,264,1989,271)
 z-=np.minimum(.067,.149*np.maximum(0,A-.061))
 z+=.033*bump(x,y,-.041,1.948,.049,.033)+.02*bump(x,y,-.046,1.834,.021,.096)
 prior=blend(prior,z,tree)
 # Folded ribbon behind the winged head and the cross.
 z=table(r,0,207,35,203,82,190,133,168,181,138,225,112,271,93,319,85,387,82)+.022*lr*step(r,.042,.171)*step(r,.27,.16)
 z-=.02*bump(x,y,-.031,1.57,.12,.082)
 z-=.024*bump(x,y,.15,1.54,.113,.109)+.024*bump(x,y,-.23,1.507,.11,.105)
 z+=.055*bump(x,y,-.301,1.672,.143,.125)+.045*bump(x,y,.209,1.655,.142,.116)
 band=step(y,arch(x)+.007,arch(x)-.007)*step(r,.37,.326)
 prior=blend(prior,z,band)
 # Two piers, birds and the palmettes in urns.
 cx=lr*.467-.036
 d=x-cx
 form=table(y,1510,146,1558,136,1611,146,1667,153,1718,164,1780,165,1813,146,1860,133,1900,93,1925,58,1944,44,1961,75,1977,65,1989,38,2009,26,2035,0)
 form+=.008*lr*step(y,2.02,1.79)
 v=step(abs(d),form+.008,form-.005)*step(y,1.52,1.56)*step(y,2.024,1.994)
 z=table(y,1536,112,1576,86,1600,87,1648,125,1682,121,1703,95,1753,96,1810,108,1870,135,1930,152,1986,155,2032,147)+.042*lr*step(y,1.61,1.88)
 z+=.019*step(abs(d),.063,.115)-.024*bump(d,y,.002,1.625,.115,.026)
 prior=blend(prior,z,v)
 d2=x-(lr*.459-.04)
 width=table(y,995,119,1030,119,1044,103,1320,101,1382,103,1451,106,1517,116,1537,137,1556,126,1576,121)
 width+=.014*step(y,1.315,1.12)*step(d2*lr,0,.10)
 pier=step(y,1.58,1.561)*step(abs(d2),width+.011,width-.004)
 z=table(y,985,128,1025,127,1040,98,1250,94,1340,90,1414,101,1471,97,1505,81,1522,86,1535,125,1555,127,1561,95,1588,98)+.009*lr
 z+=.044*step(y,1.032,1.077)*step(y,1.343,1.283)*step(abs(d2),.101,.081)
 z+=.019*step(y,1.386,1.414)*step(y,1.5,1.461)
 prior=blend(prior,z,pier)
 return prior,background,shell,tree,band,v,pier

def silhouette(x,y):
 return (y<=crown(x))&(((abs(x+.038)<.361)&(y>=hem(x)))|((y>=.998)&(abs(x+.04)>.356)&(abs(x+.04)<.573))|((y>1.497)&(abs(x+.041)<.635)))
def refine(data):
 z=data['z'];wt=data['wt']
 prior,back,shell,tree,band,v,pier=frame()
 delta=z-prior
 visible=silhouette(X,Y)
 # Unequal support on different elements and at the occlusion boundaries.
 r=abs(X+.039)
 edge=(tree*(1-tree)+band*(1-band)+v*(1-v)+pier*(1-pier))>.003
 near=(tree>.25)|(band>.25)|(v>.25)|(pier>.25)|(shell>.5)
 margin=np.where(near,.075,.046)+.035*edge
 good=(data['good']&(abs(delta)<margin)&visible)
 # Keep only connected components above the minimum footprint.
 mean=cv2.boxFilter(np.float32(good),-1,(5,5))
 kn,labels,kstats,kc=cv2.connectedComponentsWithStats(np.uint8(good&(mean>.39)))
 good&=(kstats[:,4][labels]>22)&(labels>0)
 # Resolve the median of neighbours within the same depth cluster.
 for i in range(2):
  total=.0;weight=.0
  for a,b in [(0,1),(0,-1),(1,0),(-1,0),(-2,0),(2,0),(0,-2),(0,2),(-1,1),(1,-1),(-1,-1),(1,1)]:
   def roll(u):return np.roll(np.roll(u,a,0),b,1)
   d=roll(z)
   w=roll(good)/(1+((z-d)/.004)**2)
   total+=w*d;weight+=w
  good&=(weight>1.53)
  z=(2*z+total)/(2+weight)
 support=np.minimum(1,wt/.617)*good
 # Extend the closest observed depth only a short distance over joints.
 dist,ii=edt(~good,return_indices=True)
 lr=X+.037
 blendTo=np.minimum(.79,step(X,.035,.18))*step(Y,2.055,1.973)*step(Y,1.248,1.363)
 # In the parts without a view, reflect the low-frequency profile alone.
 def mirror(x):
  U=ppm*(-.074-X-u0)
  V=ppm*(top-Y+.021*step(Y,1.512,1.666))
  return cv2.remap(x.astype('f'),U.astype('f'),V.astype('f'),1)
 mt=mirror(support)
 md=mirror(z)+.011
 fit=step(abs(md-prior),.054,.017)*blendTo*mt
 return dict(good=good,visible=visible,distance=dist.astype('f'),reflected=fit.astype('f'))
