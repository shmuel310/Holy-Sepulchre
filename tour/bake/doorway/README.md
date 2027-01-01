# The carved doorway between the two chambers

This is a close study of the Edicule. It reuses the geometry already in the tour. The five stereo reconstructions, the marble texture and the relief share photographs. Agreement between them describes the modelling process. The real position and size of the marble would require independent control.

## What the colours describe

Looking west from the Chapel of the Angel, the local axes are north (image right), up and east (towards the viewer). For a local point `[n, u, e]` the corresponding church point is `[e − 0.79, u, −n]` in metres. The model chapel floor is 0.112 m above the Rotunda datum. The origin and camera masks are those of the [original study](../../../studies/edicule/).

The 681 × 831 frontal grid has a 2 mm sampling interval. The upper left sample is 0.716 m south and 2.338 m high in the model. Sampling interval and storage precision do not measure the accuracy of the reconstruction.

| Treatment of a frontal sample | Samples |
| --- | ---: |
| Stronger photo support | 138,110 |
| Other retained photo support | 21,484 |
| Assisted by symmetry | 32,690 |
| Inferred | 112,703 |
| **Inside the study** | **304,987** |

* `lintelCloud.py` combines 1,549,474 points from five depth maps. After masking and selection, 193,232 cells pass the initial agreement test. A view counts when its weighted depth lies within 11.5 mm of the joint estimate and its weight exceeds 0.035. The initial joint score must exceed 0.123. The stronger subset has at least three agreeing views and a score above 0.415. These are modelling thresholds.
* `form.py` repeats the original rejection of isolated patches, outliers and samples outside the architectural profiles. Of the retained 159,594 samples, 14,810 have two contributing views, 76,992 have three, 37,023 have four and 30,769 have five. Where direct evidence was rejected or absent, a mirror contribution over 0.17 identifies areas assisted by symmetry. The rest of the study is classified as inferred. A carved detail can involve interpolation even in an area with several contributing views.
* `profile.mjs` independently projects the packed chamber onto this grid, retaining the easternmost surface in the depth interval −0.073 to +0.325 m. The frontal label applies only within 6 mm of this surface. Other parts of the cropped scene, including return walls, appear grey. The label concerns the projected location and does not certify a particular material, feature or photographic texture.
* For supported samples, subtract the input estimate before cleanup from the final model depth, positive towards the chapel. The absolute difference has a median of 2.91 mm and a 95th percentile of 36.71 mm across the front. At 136,861 locations where the carved relief itself is foremost these are 2.45 and 11.37 mm respectively. Separate mouldings can project ahead of the underlying relief. The inputs, features, masks, rejection thresholds and shared scale all influence these statistics. A small difference cannot establish physical accuracy.

## Rebuild the relief

Use the tour's locked Node dependencies and a current Node release (tested with 24). Python requires NumPy, OpenCV and SciPy. The renderer uses Clang and wasm-ld (tested with 19). Run from `tour/` with a new scratch folder.

```sh
work="$(mktemp -d)"
node bake/doorway/extract.mjs "$work"
node bake/doorway/profile.mjs "$work"
python bake/doorway/grid.py "$work"
node bake/sections/generate.mjs --check --doorway "$work/cuts.raw"
python bake/doorway/sections.py "$work"
sh bake/doorway/marble.sh "$work/marble.wasm"
node bake/doorway/pack.mjs "$work"
node bake/doorway/pack.mjs --check
node bake/doorway/points.mjs
```

To verify an existing checkout, just run the last two commands. The packer checks source digests, decoded layer counts, quantisation and the compiled worker. Supply a second directory to the packer to stage output separately. Compression, compiler or numerical library versions may affect the final bytes. Check the decoded layers as well as the hash in [detail.json](detail.json).

The packet contains a compact header, unchanged quantised vertices and texture coordinates, meshoptimizer indices, a gzip frontal grid, WebAssembly, a compressed worker and 71 cutaway masks. It reuses ten WebP maps. The five maps at the rear of the passage are sampled at half resolution for memory use. The extraction verifies all 190,699 vertices and 332,534 triangles after decoding, allowing only cyclic rotations of each triangle. In particular, it preserves all 161,454 faces of the relief. The viewer clips the resulting portion of the chamber to the surround. The top and sides are cuts through the model.

The isolated carving stops 0.24 m west of the local origin. The horizontal cut includes the full passage to 1.12 m west and the low paving joints, with a 10 mm margin below the chapel floor. It removes the geometry above the selected height. The solid hatching is a display aid derived from the cut segments of the detailed model. The compositor rasterises them on a 1 mm grid, bridges small gaps in the linework with an 8 mm closing radius and leaves the rooms and arch void unfilled. The fill implies no knowledge of the stone behind the wall. Its pixels are excluded from picking. The band widths come from the original segments before any display processing. The complete doorway measurement pipeline is described in [the plan study](../sections/README.md).

## Independent numerical check against the model

Produce the original untrimmed geometry as in [the Fine surfaces audit](../../rt/fidelity/). Use a directory with space for the geometry, and a C++17 compiler with Embree 4.

```sh
node rt/fidelity/capture.mjs "$work" generate
node bake/doorway/points.mjs "$work"
g++ -std=c++17 -O3 bake/doorway/rays.cpp -lembree4 -o "$work/doorway-rays"
"$work/doorway-rays" "$work"
```

The eight view tests include a rotated cut, edge pixels, normal lighting, raking light and both evidence maps. The check compares 249,769 visible picks and all 304,987 frontal samples against intersections with the full chamber in a separate ray tracer. Rays use the same float32 locations as the mesh. This matters at ledges exactly on a sample row. Every witness hit the surface and every reported distance agreed within 0.1 mm. All 9,810 test clicks on hatched pixels were rejected before the numerical check. The frontal grid uses a 0.1 mm storage increment. The maximum permitted difference here is a software regression threshold.

## Photographic registration

The two existing fits, `inner/lintel.npz` and `inner/axial.npz`, supply the five views in the first room and one axial view from further east. To check the cameras, run `python bake/doorway/register.py --check`. With no flags, the script regenerates the catalogue, ray list and overscanned ThreeRT poses. It uses the existing [landmark tests](../landmarks/stability.py) at fixed camera poses. Of the nineteen manual points, thirteen had observations in at least three photographs. The other six cannot be refitted after removing a camera. The 497 automatic matches and their 1,478 observations are a separate set.

Each of the 54 manual marks stores the observed pixel and projection residual, and the fitted position with that camera omitted. The original fit stays available. The diagnostic refit uses equal pixel weights and no architectural priors. Clustered angles or an uncertain identification can make a mark very unstable. The shift of a single endpoint can be much larger than the resulting change in a span. This test does not vary the cameras or scale.

See [photographs and licences](../../../studies/edicule/CREDITS.md) and [the low doorway source list](../../src/lowdoor.json). Keep attribution with the textures and their derivatives.

## Visiting and sharing

* [The carving](http://127.0.0.1:3000/#doorway) opens with the view west from the Chapel of the Angel. Switch to raking light to distinguish surface relief from the colour of the marble. Try the [vessels and birds](http://127.0.0.1:3000/#doorway?detail=6&mode=stone&light=85&pick=p4~p5).
* [Facing the arch](http://127.0.0.1:3000/#doorway?page=photos&view=angel23&layer=threert&pick=p0~p11) shows the red cross and the crown of the opening. Compare the six photographs with the full model or a second-bounce ThreeRT render. Use **Fitted marks** for the numbered controls, **Matches** for repeated photographic features and **Edges** for the first-surface outlines. The far view includes both doorways. It was registered separately and does not contribute points to the five-view fit.
* [The cut at 1.20 m](http://127.0.0.1:3000/#doorway?page=section&cut=1&mm=1200&pick=bt1200.0~bt1200.1) highlights sightlines at that height. They run 0.35 m under the lip and 1.40 m across the passage. The profile ends at 1.31 m. The model loses the last direct sightline between 1.240 and 1.245 m. A [published plan at 1.30 m](http://127.0.0.1:3000/#survey?height=130&span=middle&layer=both&profile=1300) still shows the passage. Treat the reconstructed top of the opening as uncertain. No reading is a physical clearance.

Drag to turn, hold Shift to pan, pinch or scroll to zoom, and tap twice on distinct features to measure. With the drawing focused, use arrows, Shift with arrows, +, −, 0 and Enter. With the split focused, use arrows to move it or Home and End to see either side. **Copy link** includes the view, light, selected marks and overlays. A local file copies only its fragment. **Save** exports the reading, source information, metre coordinates and link as JSON. **See in 3D** carries both marks to the church ruler. The endpoint positions remain fixed even when they are hidden from a particular angle. **Doorway** returns to the study.

### Interpreting the ruler

A mark on the carved surround uses the visible pixel of the full-resolution orthographic depth buffer. Temporary movement previews never supply a coordinate. A mark on a photograph or either comparison image uses the same full-model first hit at the nearest cell centre. Near edges, a small displacement may select a completely different part of the model. The calibration cannot remove visitors or changes to the building between photographs. Marking a numbered control or a small match instead uses its fitted location. A hollow ring denotes a projection or a mark away from the visible surface. The shaded sightlines and hatched infill are illustrative. A projected width uses a bracket drawn 0.28 m east of the local origin, with coordinates in the same frame as [the plan ruler](../sections/README.md).

In the link, `p` selects a control, `f` a track, `s` a camera and depth cell, and `r` a rendered pixel and its bounded drawing parameters. The two bracket codes start with `bl` and `bt`. Each point is recomputed from the packet when a link opens. A link never supplies world coordinates directly.

## Rebuild the camera images

From `tour/`, prepare the [full panorama scene](../../../README.md#stills-and-panoramas) with the same geometry, lighting and material files. These commands require Embree 4, OpenMP and libwebp. The two renderers read the same radial camera list. Run in a scratch directory for intermediate results. The list of views is deliberately independent of the order in which ThreeRT finishes.

```sh
work="$(mktemp -d)"
mkdir -p "$work/photos"
python bake/doorway/register.py --check
g++ -std=c++17 -O3 -fopenmp -iquote bake ../atlas/rotunda/sight.cpp -lembree4 -lwebp -o "$work/sight"
g++ -std=c++17 -O3 -fopenmp -iquote bake ../atlas/rotunda/geometry.cpp -lembree4 -lwebp -o "$work/geometry"
OMP_NUM_THREADS=3 "$work/sight" bake/doorway/cameras.txt "$work/photos" 1280 12 92
OMP_NUM_THREADS=3 "$work/geometry" bake/doorway/cameras.txt "$work/raw" 2
python bake/doorway/register.py --directory "$work" --source "$work/raw" --out "$work/photos/surfaces"
cmp "$work/photos/edges.json" bake/doorway/edges.json
cmp "$work/photos/witness.json" bake/doorway/witness.json
```

For the full-model images, each pixel averages 12 rays through the complete scene of 16,110,299 triangles. Independent of the image filtering, the surface files hold 2,676,480 first hits at a two-pixel interval. The 576 check rays include unrounded positions. The largest difference after storing the ray distance in integer millimetres is less than 0.51 mm. This is a check of encoding and projection.

The second set of images uses the compact [ThreeRT](../../rt/README.md) worker in a local Dawn WebGPU environment. It uses the fine geometry setting and second bounce, with a 4K long side and 24 passes. Reprojection applies the fitted radial distortion and samples the result at the study photograph's dimensions. The 4K originals remain in the scratch folder.

```sh
(cd rt/plates && npm ci)
cd bake/doorway
for id in angel23 angel25 angel14 angel17 angel21 fac152; do
  node ../../rt/plates/render.mjs --cameras rt-cameras.json --id "$id" --mode 4k --passes 24 --backend vulkan --architecture --reflected --out "$work/registered/$id"
  node ../../../atlas/rotunda/project_plates.mjs --architecture --tour ../.. --input "$work/registered" --out "$work/photos" --record "$work/photos/record.json" "$id"
done
node pictures.mjs "$work/photos" "$work/staged"
cd ../..
```

Review the staged results before updating the distribution. A different WebGPU backend or WebP library can produce different bytes. Check that [the report](record.json) matches the worker, lens, image sizes and passes. To publish, run `node bake/doorway/pictures.mjs "$work/photos"`. The packer checks that each original JPEG, depth, projected plate and thumbnail belongs to the same camera. The **Full model** and **ThreeRT** images are separate from the photograph.

### Verify or build an offline copy

With the committed packets present these commands use no new rendering or source datasets. Run from `tour/`.

```sh
node bake/sections/check.mjs
node bake/doorway/pack.mjs --check
node bake/doorway/pictures.mjs --check
node bake/doorway/companion.mjs "$work/doorway.html"
node bake/sections/companion.mjs "$work/edicule.html"
cd ..
python tests/doorway.py chromium
DOOR_HTML="$work/doorway.html" python tests/doorway.py webkit
DOOR_HTML="$work/doorway.html" DOOR_LOCAL=1 python tests/doorway.py chromium
```

Each HTML file opens independently. Keep both files beside `church-3d.html` to follow the optional links between studies and into the larger 3D tour.
