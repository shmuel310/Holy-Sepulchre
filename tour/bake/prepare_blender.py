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
sys.path.insert(0,str(folder))
import tour_sequence

p.add_argument('--visit',help='Choose one stop ID. Default is courtyard.')
p.add_argument('--to',help='Animate this link if present in paths.json, in either direction.')
p.add_argument('--tour',help='Build a complete itinerary with captions and available narration.')
p.add_argument('--seated',action='store_true',help='Use the 1.22 m eye for walking positions.')
p.add_argument('--silent',action='store_true',help='Skip audio tracks when building a tour.')
p.add_argument('--no-captions',action='store_true',help='Leave out subtitles and stop titles.')
p.add_argument('--frame',type=int,default=1,help='Frame for a still or initial playback position.')
p.add_argument('--render',type=Path,help='Optional single frame to save as a PNG.')
p.add_argument('--save',type=Path,help='Optional new .blend file. Do not overwrite an existing file.')
p.add_argument('--width',type=int,default=1440)
p.add_argument('--samples',type=int,default=2)
args=p.parse_args(sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else [])
if not bpy.app.background:raise RuntimeError('Start a fresh instance of Blender with --background. This file is intended for command line use.')
if args.save and (args.save.suffix!='.blend' or args.save.exists()): p.error('Choose a new .blend file.')
if args.render and (args.render.suffix!='.png' or args.render.exists()): p.error('Choose a new .png file.')
lookup=json.loads((args.metadata/'visits.json').read_text(encoding='utf-8'))
views=[lookup['opening']]+lookup['views']
places={v['id']:v for v in views}
tours={r['id']:r for r in lookup['tours']}
if args.tour and (args.visit or args.to):
    p.error('Choose a tour or a single visit with an optional destination.')
if args.tour and args.tour not in tours:
    p.error('Choose a tour ID from '+', '.join(tours))
ids=tours[args.tour]['stops'] if args.tour else [args.visit or 'courtyard']+([args.to] if args.to else [])
args.visit=ids[0]
if any(k not in places for k in ids):p.error('Choose a visit ID from visits.json')
if args.width<16:p.error('Image width must be at least 16 pixels')
fps=24
try:
    timeline=tour_sequence.plan(args.metadata,ids,args.seated,fps,visits=bool(args.tour))
except ValueError as e:
    p.error(str(e))
if not 1<=args.frame<=timeline['last']:
    p.error('Choose a frame from 1 to '+str(timeline['last']))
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
scene.render.fps=fps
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
if args.to or args.tour:
    import textwrap
    label=tours[args.tour]['title'] if args.tour else args.visit+' to '+args.to
    ob=bpy.data.objects.new(label,bpy.data.cameras.new('Guided visit'))
    scene.collection.objects.link(ob)
    scene.camera=ob
    ob.data.sensor_fit='VERTICAL'
    ob.data.display_size=.15
    ob.data.clip_start=.031
    ob.data.clip_end=2640
    ob.rotation_mode='QUATERNION'
    original=bpy.context.preferences.edit.keyframe_new_interpolation_type
    bpy.context.preferences.edit.keyframe_new_interpolation_type='LINEAR'
    try:
        for frame,row in timeline['keys']:
            ob.location=xyz(row[:3])
            ob.rotation_quaternion=rot(row[3:7])
            ob.data.angle_y=math.radians(row[7])
            ob.keyframe_insert('location',frame=frame)
            ob.keyframe_insert('rotation_quaternion',frame=frame)
            ob.data.keyframe_insert('lens',frame=frame)
    finally:
        bpy.context.preferences.edit.keyframe_new_interpolation_type=original
    scene.frame_start=1
    scene.frame_end=timeline['last']
    scene.frame_set(1)
    print('Guided move',ob.name,scene.frame_end,'frames',flush=True)
    for at,station_id in [(1,ids[0]),(scene.frame_end,ids[-1])]:
        scene.frame_set(at)
        end=tour_sequence.pose(places[station_id],args.seated)
        assert (ob.location-xyz(end[:3])).length<.001
        assert abs(ob.rotation_quaternion.dot(rot(end[3:7])))>.99999
        assert abs(ob.data.angle_y-math.radians(end[7]))<.0001
    scene.frame_set(1)
    if args.tour:
        # Keep one shared set of meshes, materials, cameras and animations.
        # A separate input scene avoids using a sequencer strip recursively.
        scene.name='Tour · '+label
        incoming=scene.copy()
        incoming.name='Camera · '+label
        incoming.camera=ob
        incoming.render.use_sequencer=False
        seq=scene.sequence_editor_create()
        strips=seq.strips if hasattr(seq,'strips') else seq.sequences
        main=strips.new_scene(name='Church model',scene=incoming,channel=1,frame_start=1)
        main.scene_camera=ob
        main.scene_input='CAMERA'
        scene.render.use_sequencer=True
        scene.sync_mode='AUDIO_SYNC'
        n_voice=0
        fonts={}
        if not args.no_captions:
            for channel,font in [(3,'display'),(4,'sans')]:
                try:
                    face=bpy.data.fonts.load(str((args.metadata/(font+'.woff2')).resolve()))
                    if args.save:face.pack()
                    fonts[channel]=face
                except RuntimeError:
                    print('Using the built-in font for',font)
        def text_strip(channel,a,b,name,content,size,x,y,align):
            t=strips.new_effect(name=name,type='TEXT',channel=channel,frame_start=a,frame_end=b)
            if channel in fonts:t.font=fonts[channel]
            t.text=content
            t.font_size=max(8.,size*args.width)
            t.location=(x,y)
            t.align_x=align
            t.align_y='CENTER'
            t.blend_type='ALPHA_OVER'
            t.color=(1,.974,.915,1)
            t.use_box=True
            t.box_color=(.019,.024,.027,.86)
            t.box_margin=.009
            t.use_shadow=True
            t.wrap_width=.90
            return t
        for index,(a,b,v) in enumerate(timeline['stops']):
            title=f"{index+1:02d}   {v['name']}"
            for target in (scene,incoming):
                target.timeline_markers.new(title,frame=a)
            if not args.no_captions:
                text_strip(3,a,b,'Stop '+str(index+1),title,.030,.055,.917,'LEFT')
            if not args.silent and v.get('audio'):
                file=(args.metadata/v['audio']).resolve()
                # Generated itineraries only use the bundled speech folder.
                if file.parent!=(args.metadata/'voice').resolve() or not file.is_file():
                    p.error('Missing narration for '+v['id']+'. Use --silent to omit audio.')
                snd=strips.new_sound(name=v['name'],filepath=str(file),channel=2,frame_start=a)
                if snd.frame_final_end>b:snd.frame_final_end=b
                assert snd.frame_final_start==a and abs(snd.frame_final_end-b)<=2,(title,snd.frame_final_end,b)
                n_voice+=1
        if not args.no_captions:
            for i,(a,b,t) in enumerate(timeline['captions']):
                text_strip(4,a,b,'Caption '+str(i+1),textwrap.fill(t,54,break_long_words=False,break_on_hyphens=False),.026,.50,.118,'CENTER')
        if args.save and n_voice:
            bpy.ops.file.pack_all()
            assert all(sound.packed_file for sound in bpy.data.sounds if sound.users)
        assert main.frame_final_duration==timeline['last']
        assert len(bpy.data.meshes)==len(meta['meshes'])
        print('Sequence',len(ids),'stops,',len(timeline['cuts']),'cuts,',n_voice,'recordings,',
              sum(t.type=='TEXT' and t.channel==4 for t in strips),'captions',flush=True)
    scene.frame_set(args.frame)
elif args.seated:
    pos=tour_sequence.pose(places[args.visit],True)
    scene.camera.location=xyz(pos[:3])
    scene.camera.rotation_mode='QUATERNION'
    scene.camera.rotation_quaternion=rot(pos[3:7])
    scene.camera.data.angle_y=math.radians(pos[7])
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
