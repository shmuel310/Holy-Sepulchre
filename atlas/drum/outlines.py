"""A rectified view at the median of the two unrecessed faces for each match."""
import json
from statistics import median
from warp import points, xyz, patch, read

picks = {3:'onion23',7:'onion23',8:'onion17',9:'onion18',10:'onion18',
         11:'onion18',14:'onion17',15:'onion18',16:'onion17'}

def base(bays):
    return {int(b):median((t['strips'][0]['depth'] + t['strips'][2]['depth'])/2
                           for t in hits) for b,hits in bays.items() if hits}

def rectify(b,k,s=180):
    with open('relief.json') as f:
        wall = base(json.load(f)['hits'])[b]
    t,y = points(b,15.90,21.55,s)
    return patch(read(k), xyz(t,y,wall), k)
