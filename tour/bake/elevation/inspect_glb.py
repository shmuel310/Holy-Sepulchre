"""blender -b --factory-startup --python-exit-code 1 -P inspect_glb.py -- study.glb"""
import bpy
import sys
from mathutils import Vector
bpy.ops.wm.read_factory_settings(use_empty=True)
status = bpy.ops.import_scene.gltf(filepath=sys.argv[-1])
assert 'FINISHED' in status
obs = [o for o in bpy.context.scene.objects if o.type == 'MESH']
assert len(obs) == 36
faces = sum(len(o.data.polygons) for o in obs)
assert faces >= 530000
assert sorted(o['tag'] for o in obs) == [*range(1,14),20,21,*range(31,37),*range(41,47),*range(51,60)]
for ob in obs:
    assert not ob.data.validate()
    if ob['tag'] <= 13:
        assert ob.data.uv_layers.active and ob['images'] >= 4
    assert len(ob.data.materials) > 0
corners = [o.matrix_world @ Vector(v) for o in obs for v in o.bound_box]
lo = [min(c[i] for c in corners) for i in range(3)]
hi = [max(c[i] for c in corners) for i in range(3)]
# Blender converts glTF Y up to Z up. Y in Blender points north.
assert 3.20 < lo[0] < 3.31 and 3.53 < hi[0] < 3.65
assert -1.08 < lo[1] < -1.02 and .92 < hi[1] < .99
assert 2.02 < lo[2] < 2.11 and 3.06 < hi[2] < 3.16
images = [im for im in bpy.data.images if list(im.size) == [4210,1910]]
assert images and images[0].packed_file is not None
print(len(obs), 'meshes', faces, 'triangles', len(images), 'embedded photo', lo, hi)
