"""Local reconstruction tests for the Aedicule. Lenses in mm at 35 mm
equivalent unless an EXIF focal length and the sensor crop are given."""
from pathlib import Path
import re,os,sys
import json
import numpy as np
import pycolmap as p
import sqlite3
base=Path('study')
focal={
 'fac27':28.8,'fac43':52.8,'fac44':44.8,'fac45':28.8,
 'fac49':29,'fac50':29,'fac51':29,'fac52':29,'fac54':28,'fac57':28,
 'edc2':28,'fac132':31,'fac159':27,'onion8':27,'onion32':24,
 'onion9':28.8,'onion10':73.6,'onion11':28.8,'onion12':28.8,'onion13':28.8,
 'onion16':27,'onion38':24,'onion43':27
}
def length(k):
 if k in focal:return focal[k]
 data=catalog[k].get('focal length in 35 mm film','28 mm')
 return float(data.split()[0])
catalog=json.load(open(base/'catalog.json'))
def names(kind):
 if kind=='front':return sorted([k for k in catalog if k.startswith('fac') or k=='edc2'])
 if kind=='side':return sorted([k for k in catalog if k.startswith('onion') or k=='edc10'])
 return []
class Collection:
 def __init__(self,kind='front',folder=base,large=False,N=None):
  self.kind=kind
  self.folder=folder
  self.db=base/(kind+'.db')
  self.large=large
  self.keys=[k for k in (N or names(kind)) if (folder/(k+'.jpg')).exists()]
  self.image_files=[k+'.jpg' for k in self.keys]
 def extract(self,ratio=.819):
  a=p.FeatureExtractionOptions()
  a.num_threads=3;a.sift.max_num_features=9780 if self.large else 6884
  a.sift.peak_threshold=.00417 if self.large else .00362
  if self.large:a.max_image_size=3360;a.sift.first_octave=0
  p.extract_features(self.db,self.folder,image_names=self.image_files,camera_mode=p.CameraMode.PER_IMAGE,extraction_options=a,device=p.Device.cpu)
  db=p.Database.open(self.db)
  for img in db.read_all_images():
   k=img.name[:-4]
   cam=db.read_camera(img.camera_id)
   focal35=length(k)
   f=np.hypot(cam.width,cam.height)*focal35/43.266
   cam.focal_length=f
   cam.has_prior_focal_length=True
   db.update_camera(cam);print(img.image_id,img.name,cam.width,cam.height,round(f),db.num_keypoints_for_image(img.image_id),flush=True)
  db.close()
  d=p.FeatureMatchingOptions()
  d.num_threads=3;d.sift.max_ratio=ratio
  p.match_exhaustive(self.db,matching_options=d,device=p.Device.cpu)
 def weights(self,k=None):
  db=sqlite3.connect(self.db);keys={i:n[:-4] for i,n in db.execute('select image_id,name from images')}
  graph={t:{} for t in keys.values()}
  for q,n in db.execute('select pair_id,rows from two_view_geometries'):
   i,j=divmod(q,2147483647);a=keys[i];b=keys[j]
   graph[a][b]=graph[b][a]=n
  db.close()
  return graph
 def solve(self,tag='pilot',admit=None,pair=None):
  folder=base/(self.kind+'-'+tag)
  folder.mkdir(exist_ok=True)
  o=p.IncrementalPipelineOptions()
  o.num_threads=3;o.random_seed=43
  if admit:o.image_names={k+'.jpg' for k in admit}
  o.multiple_models=True;o.max_num_models=3;o.min_model_size=3
  o.mapper.init_min_num_inliers=42;o.mapper.init_min_tri_angle=3.9
  o.mapper.abs_pose_min_num_inliers=19
  o.mapper.abs_pose_min_inlier_ratio=.086
  o.mapper.filter_max_reproj_error=4
  o.mapper.filter_min_tri_angle=.85
  o.min_focal_length_ratio=.32;o.max_focal_length_ratio=3.02;o.max_extra_param=.22
  if pair:
   db=sqlite3.connect(self.db);idx={n[:-4]:i for i,n in db.execute('select image_id,name from images')};db.close()
   o.init_image_id1,o.init_image_id2=[idx[k] for k in pair]
  models=p.incremental_mapping(self.db,self.folder,folder,options=o)
  for j,r in models.items():
   print('Model',j,r.summary(),flush=True)
   for i in r.reg_image_ids():
    im=r.image(i)
    print(im.name[:-4],im.camera.params.round(3),im.projection_center().round(3),im.num_points3D,flush=True)
if __name__=='__main__':
 for kind in sys.argv[1:]:
  d=Collection(kind)
  if not d.db.exists():d.extract()
  d.solve()
