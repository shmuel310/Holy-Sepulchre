"""Architecture-only photogrammetry, southern elevation.
Input images are from Wikimedia Commons. A filtered point set is used as a
cross-check for relief, cast depths and portal centre locations. Scale comes
from a printed elevation, with no ground controls or instrument calibration."""
from pathlib import Path
import numpy as np
import pycolmap as p
import sys,json,os
os.environ['OPENBLAS_NUM_THREADS']='1'
db_dir=Path('portico')
data=Path('records')
db_dir.mkdir(exist_ok=True)
DB=db_dir/'facade.db'
full=False
names={f'par{i}':f for i,f in {23:29,41:29,52:28.9,53:28.9,54:28.9,55:28.9,66:28}.items()}
names.update({'front'+str(i):f for i,f in {46:28.94,47:28.94,50:27,91:28,160:28,161:28,162:28,163:28,164:28,165:42,186:27,187:45,188:27}.items()})
names.update({'gate'+str(i):f for i,f in {14:30,15:30,25:25,27:51.7,29:46,30:46,31:24,32:24,47:27}.items()})
def extract():
 a=p.FeatureExtractionOptions()
 a.num_threads=3;a.sift.max_num_features=7340;a.sift.peak_threshold=.0046
 if full:a.max_image_size=3400;a.sift.max_num_features=11930;a.sift.first_octave=0
 p.extract_features(DB,data,image_names=[k+'.jpg' for k in names],camera_mode=p.CameraMode.PER_IMAGE,extraction_options=a,device=p.Device.cpu)
 db=p.Database.open(DB)
 for img in db.read_all_images():
  cam=db.read_camera(img.camera_id)
  focal=names[img.name[:-4]]
  width35=(36 if max(cam.width,cam.height)/min(cam.width,cam.height)>1.41 else 34.62)
  f=max(cam.width,cam.height)*focal/width35
  if img.name.startswith('front16'):f=cam.width*focal/(34.62 if cam.width>cam.height else 25.966)
  if img.name.startswith('front16') and int(img.name[5:8])<162:f*=1.18
  if full and img.name.startswith('front16'):f=5550 if img.name.startswith('front165') else 3700.
  if full and img.name.startswith('gate1'):f=3580.
  cam.focal_length=f;cam.has_prior_focal_length=True
  db.update_camera(cam);print(img.image_id,img.name,cam.width,cam.height,round(f),db.num_keypoints_for_image(img.image_id))
 db.close()
def match():
 d=p.FeatureMatchingOptions()
 d.num_threads=3;d.sift.max_ratio=.821;d.guided_matching=False
 p.match_exhaustive(DB,matching_options=d,device=p.Device.cpu)
def reconstruct(tag='base',pair=None,admit=None):
 out=db_dir/tag
 out.mkdir(exist_ok=True)
 opt=p.IncrementalPipelineOptions()
 if admit:opt.image_names={name+'.jpg' for name in admit}
 opt.multiple_models=False;opt.num_threads=3;opt.random_seed=849;opt.min_model_size=5
 opt.mapper.init_min_tri_angle=4.75;opt.mapper.init_min_num_inliers=74
 opt.mapper.abs_pose_min_num_inliers=25
 opt.mapper.abs_pose_min_inlier_ratio=.117
 opt.mapper.filter_max_reproj_error=3.52
 opt.mapper.filter_min_tri_angle=.813
 opt.min_focal_length_ratio=.43;opt.max_focal_length_ratio=2.82
 opt.max_extra_param=.29
 if full:
  opt.max_extra_param=.24;opt.max_focal_length_ratio=3.2
  opt.mapper.filter_min_tri_angle=1.1;opt.mapper.filter_max_reproj_error=4
  opt.ba_local_max_num_iterations=30;opt.ba_global_max_num_iterations=48
  opt.ba_global_frames_ratio=1.19;opt.ba_global_points_ratio=1.19
 if pair:opt.init_image_id1,opt.init_image_id2=pair
 models=p.incremental_mapping(DB,data,out,options=opt)
 for j,r in models.items():
  print('RESULT',j,r.summary())
  for k in r.reg_image_ids():
   img=r.image(k);cam=img.camera
   print(img.name,'camera',cam.params.round(4),img.projection_center().round(3),img.num_points3D)
only4={n for n in names if (n.startswith('front') and n not in ['front50','front91']) or (n.startswith('gate') and n in ['gate14','gate15','gate27','gate29','gate30','gate31','gate32']) or n=='par41'}
if __name__=='__main__':
 cmd=sys.argv[1] if len(sys.argv)>1 else 'all'
 if cmd in ('all','extract'):extract()
 if cmd in ('all','match'):match()
 if cmd in ('all','map'):reconstruct()
 if cmd=='four':reconstruct('cc4',admit=only4)
 if cmd=='pilot':reconstruct('pilot',admit=only4-{'gate14','gate15'})
