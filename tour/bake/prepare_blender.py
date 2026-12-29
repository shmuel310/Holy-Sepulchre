"""Use Blender's own glTF importer, then set a visit or a guided move as the active camera.
Example commands are in README.md. No third-party Python modules are needed.
"""
import bpy, json, math, sys, argparse, struct
from pathlib import Path
from mathutils import Quaternion,Vector

p=argparse.ArgumentParser(description=__doc__)
folder=Path(__file__).resolve().parent
p.add_argument('--file',type=Path,default=folder/'church.glb')
p.add_argument('--metadata',type=Path,default=folder)
p.add_argument('--visit',default='courtyard')
p.add_argument('--to',help='Animate this link if present in paths.json, in either direction.')
p.add_argument('--render',type=Path,help='Optional single frame to save as a PNG.')
p.add_argument('--save',type=Path,help='Optional new .blend file. Do not overwrite an existing file.')
p.add_argument('--width',type=int,default=1440)
p.add_argument('--samples',type=int,default=2)
args=p.parse_args(sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else [])
if not bpy.app.background:raise RuntimeError('Start a fresh instance of Blender with --background. This file is intended for command line use.')
if args.save and (args.save.suffix!='.blend' or args.save.exists()): p.error('Choose a new .blend file.')
if args.render and (args.render.suffix!='.png' or args.render.exists()): p.error('Choose a new .png file.')
lookup=json.loads((args.metadata/'visits.json').read_text())
views=[lookup['opening']]+lookup['views']
if not any(x['id']==args.visit for x in views):p.error('Choose a visit ID from visits.json')
if args.to:
    tracks=json.loads((args.metadata/'paths.json').read_text())['tracks']
    track=next((t for t in tracks if {t['from'],t['to']}=={args.visit,args.to}),None)
    if not track:p.error('Choose a pair in paths.json')
with args.file.open('rb') as file:
    header=struct.unpack('<4sIII4s',file.read(20))
    assert header[:2]==(b'glTF',2)
    meta=json.loads(file.read(header[3]))
info=meta['asset']['extras']
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.preferences.edit.use_global_undo=False
result=bpy.ops.import_scene.gltf(filepath=str(args.file.resolve()),merge_vertices=False,import_pack_images=True)
if result!={'FINISHED'}:raise RuntimeError(result)
scene=bpy.context.scene
scene.unit_settings.system='METRIC'
scene.unit_settings.scale_length=1.
scene.render.resolution_x=args.width
scene.render.resolution_y=round(args.width/1.6)
scene.render.resolution_percentage=100
scene.render.fps=24
scene.render.film_transparent=False
scene.world=bpy.data.worlds.new('Pale daylight')
scene.world.color=(.47,.649,.816)
scene.render.engine='CYCLES'
scene.cycles.samples=max(1,args.samples)
scene.cycles.use_denoising=False
# The unlit shader already includes its illumination. It should not
# contribute a second time via Cycles' emissive geometry sampler.
if info['lighting']=='baked':
    for mat in bpy.data.materials:
        if hasattr(mat,'cycles') and hasattr(mat.cycles,'emission_sampling'):
            mat.cycles.emission_sampling='NONE'
scene.view_settings.view_transform='Standard' if info['lighting']=='baked' else 'AgX'
scene.view_settings.look='None'
scene.render.image_settings.file_format='PNG'
# glTF +Y up becomes Blender +Z. Cameras use local -Z and +Y in both formats.
up=Quaternion((1,0,0),math.pi/2)
def xyz(v):return Vector((v[0],-v[2],v[1]))
def rot(q):return (up@Quaternion((q[3],q[0],q[1],q[2]))).normalized()
cameras={o.get('visit'):o for o in scene.objects if o.type=='CAMERA'}
assert len(cameras)==len(views),len(cameras)
worst=[0.,0.,0.]
for v in views:
    cam=cameras[v['id']]
    pos,orient,scale=cam.matrix_world.decompose()
    expect=rot(v['quaternion'])
    errors=[(xyz(v['eye'])-pos).length,1.-abs(orient.dot(expect)),abs(cam.data.angle_y-math.radians(v['fovY']))]
    worst=[max(a,b) for a,b in zip(worst,errors)]
    cam.data.display_size=.15
    cam.data.passepartout_alpha=1
    cam.data.sensor_fit='VERTICAL'
    cam.data.angle_y=math.radians(v['fovY'])
    cam.hide_set(v['id']!=args.visit)
    cam['stop_id']=v['id']
    cam['notes']=v.get('summary') or v.get('text','')
print('Max camera errors in metres, 1-abs(dot), radians',worst,flush=True)
assert worst[0]<.0001 and worst[1]<.00001 and worst[2]<.00001
scene.camera=cameras[args.visit]
for obj in scene.objects:
    if obj.type=='EMPTY':obj.empty_display_size=.065
    if obj.type=='LIGHT':obj.hide_set(True)
tris=sum(len(m.polygons) for m in bpy.data.meshes)
nverts=sum(len(m.vertices) for m in bpy.data.meshes)
maps=[im for im in bpy.data.images if im.source=='FILE']
missing=[im.name for im in maps if not im.size[0]]
print('Imported',len(bpy.data.meshes),'meshes',nverts,'vertices',tris,'faces',len(cameras),'cameras',len(maps),'maps',len(bpy.data.lights),'lights',flush=True)
assert not missing,missing
assert len(maps)>=len(meta['images']),(len(maps),len(meta['images']))
assert tris==info['triangles'] and nverts<=info['vertices']
if args.to:
    ob=bpy.data.objects.new(args.visit+' to '+args.to,bpy.data.cameras.new('Guided visit'))
    scene.collection.objects.link(ob)
    scene.camera=ob
    ob.data.sensor_fit='VERTICAL'
    ob.data.display_size=.15
    ob.data.clip_start=.031
    ob.data.clip_end=2640
    ob.rotation_mode='QUATERNION'
    reverse=track['to']==args.visit
    frame=1
    for row in reversed(track['samples']) if reverse else track['samples']:
        second=track['seconds']-row[0] if reverse else row[0]
        frame=1+scene.render.fps*second
        ob.location=xyz(row[1:4])
        ob.rotation_quaternion=rot(row[4:8])
        ob.data.angle_y=math.radians(row[8])
        ob.keyframe_insert('location',frame=frame)
        ob.keyframe_insert('rotation_quaternion',frame=frame)
        ob.data.keyframe_insert('lens',frame=frame)
    scene.frame_start=1
    scene.frame_end=round(frame)
    scene.frame_set(1)
    print('Guided move',ob.name,scene.frame_end,'frames',flush=True)
    assert (ob.location-cameras[args.visit].location).length<.025
    scene.frame_set(scene.frame_end)
    assert (ob.location-cameras[args.to].location).length<.12
    scene.frame_set(1)
for screen in bpy.data.screens:
    for area in screen.areas:
        if area.type=='VIEW_3D':
            space=area.spaces.active
            space.overlay.show_overlays=False
            space.clip_start=.02
            space.clip_end=3100
            space.region_3d.view_perspective='CAMERA'
            space.region_3d.view_camera_zoom=0
bpy.ops.object.select_all(action='DESELECT')
if args.save:bpy.ops.wm.save_as_mainfile(filepath=str(args.save.resolve()),compress=True)
if args.render:
    scene.render.filepath=str(args.render.resolve())
    bpy.ops.render.render(write_still=True)
print('Ready',args.visit,flush=True)
