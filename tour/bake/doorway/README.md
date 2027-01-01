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
sh bake/doorway/marble.sh "$work/marble.wasm"
node bake/doorway/pack.mjs "$work"
node bake/doorway/pack.mjs --check
node bake/doorway/points.mjs
```

To verify an existing checkout, just run the last two commands. The packer checks source digests, decoded layer counts, quantisation and the compiled worker. Supply a second directory to the packer to stage output separately. Compression, compiler or numerical library versions may affect the final bytes. Check the decoded layers as well as the hash in [detail.json](detail.json).

The packet contains a compact header, unchanged quantised vertices and texture coordinates, meshoptimizer indices, a gzip frontal grid, WebAssembly and a compressed worker. It reuses the five existing WebP maps. The extraction verifies all 175,122 vertices and 307,269 triangles after decoding, allowing only cyclic rotations of each triangle. In particular, it preserves all 161,454 faces of the relief. The viewer clips the resulting portion of the chamber to the surround. The top and sides are cuts through the model.

## Independent numerical check against the model

Produce the original untrimmed geometry as in [the Fine surfaces audit](../../rt/fidelity/). Use a directory with space for the geometry, and a C++17 compiler with Embree 4.

```sh
node rt/fidelity/capture.mjs "$work" generate
node bake/doorway/points.mjs "$work"
g++ -std=c++17 -O3 bake/doorway/rays.cpp -lembree4 -o "$work/doorway-rays"
"$work/doorway-rays" "$work"
```

The eight view tests include a rotated cut, edge pixels, normal lighting, raking light and both evidence maps. The check compares 249,523 visible picks and all 304,987 frontal samples against intersections with the full chamber in a separate ray tracer. Rays use the same float32 locations as the mesh. This matters at ledges exactly on a sample row. Every witness hit the surface and every reported distance agreed within 0.1 mm. The depth grids use a 0.1 mm storage increment. The maximum permitted difference here is a software regression threshold.

See [photographs and licences](../../../studies/edicule/CREDITS.md) and [the low doorway source list](../../src/lowdoor.json). Keep attribution with the textures and their derivatives.
