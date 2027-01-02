# The Edicule entrance

[Open the study](https://shmuel310.github.io/Holy-Sepulchre/#east-study) · [Lamps and silverwork](https://shmuel310.github.io/Holy-Sepulchre/#east-study?page=photos&view=fac43&render=threert) · [The arch in the church](https://shmuel310.github.io/Holy-Sepulchre/#lamp-1)

Compare the marble around the entrance to the Chapel of the Angel. The photographs show the exterior of the Edicule from inside the Rotunda. They include views before and after the 2016–2017 restoration. Furniture, lighting, visitors and changes in the building can all affect the comparisons.

## A short visit

1. In **Photographs**, drag the divider across the opening. Select **ThreeRT light** to see an interpretation of reflected light from the same lens. Switch to **Model** or **Photo** for a full view. Follow the floor line in **From the south** to see the projection of the candle stands.
2. Choose **Photo features** and try [one feature in five views](https://shmuel310.github.io/Holy-Sepulchre/#east-study?page=photos&view=fac43&read=ties&pick=h498). Green marks an observation. White marks its projection from the estimated 3D point. A match can move a few pixels across images.
3. Choose **Model surface**, then two points. Switch lighting and photographs. The ruler keeps the original depth cells. **See in 3D** takes the pair into the church. The return button restores the study. **Data** saves the source keys, coordinates and straight distance. **PNG** includes credits and the selected view.
4. In [Stonework](https://shmuel310.github.io/Holy-Sepulchre/#east-study?page=stone&mode=ivory&area=7), orbit the arch. Drag to turn or hold Shift and drag to pan. Use a section plane and a narrow band to examine a profile. The scale bar applies to the projection plane.
5. In [Depth](https://shmuel310.github.io/Holy-Sepulchre/#east-study?page=survey&area=5&points=split), select a fine point. Compare its coarse partner, the model hit on its camera ray or the nearest Edicule surface in any direction. These are different questions. [This point](https://shmuel310.github.io/Holy-Sepulchre/#east-study?page=survey&points=high&style=depth&pick=eastface0.205) has no hit in the tested interval. Its nearest surface is still available.
6. Open **Lamps** for the [metalwork study](METAL.md). It uses a photograph from July 2018. The [optional in-place mounting](../fittings/README.md) has its own controls. Recorded photo depths and lighting plates use the unchanged 5.1 mesh.

The local address is [#east-study](http://127.0.0.1:3000/#east-study). The same fragments work with **edicule-entrance.html**. That file contains the photographs, model, reader, lighting plates and point records. For optional links place **church-3d.html** and **coverage-map.html** beside it. The tour starter needs internet access. The study itself works offline.

## Interpreting the evidence

The [image register](sources.json) identifies the seven source files, authors, terms and checksums. The photographs were resized where indicated. The south view was rotated clockwise and its intrinsics and camera axes were transformed with it. The [calibrations](../../../studies/entrances/eastface/metadata.json) are in the original unrotated source coordinates. [The full source table](../../../studies/entrances/eastface/sources.tsv) also includes images supporting the two reconstructions. Retain the attribution and applicable licence on reuse.

| Image | Date | Display pixels | View |
| --- | --- | --- | --- |
| fac161 | 2022 | 1512 × 2016 | Front and reference camera |
| fac46 | 2018 | 1512 × 2016 | From the south |
| fac43 | 2018 | 1500 × 1000 | Lamps and silverwork |
| fac31 | 2019 | 1004 × 1504 | Above the canopy |
| fac109 | 2014 | 1280 × 1074 | The hanging lamps |
| fac50 | 2015 | 1280 × 1707 | From the north |
| fac163 | 2008 | 1280 × 1921 | Marble before restoration |

* In the original photogrammetry frame the axes point north, up and east. The study tool uses east, up and south. Its local origin is (3.258, 0, 0) in church metres. Exported coordinates include both frames used by the viewer. The geometry has 456,727 triangles in 75 groups and 430,224 vertices.
* The two sparse models supply 3,684 feature records with 12,838 observations. Of these observations 1,669 are in the seven displayed views. The IDs belong to their source solution. They do not imply unique physical features across the two solutions.
* The [paired dense estimates](cells.json) contain 64,712 fine points and 20,112 distinct coarse samples. Some coarse samples are paired with up to 34 fine points. The two solutions share 19 photographs, a reference view and a scale. The retained pairs have separations under 65 mm and projected offsets below 4.8 px at a 1,280-pixel reference width. The median separation is 24.0 mm. This measures agreement after selection.
* Of 64,712 reference rays, 64,458 met the model in the depth window. The other 254 have no signed displacement. Among hits, the median absolute eastward difference is 25.0 mm and the 95th percentile is 139.1 mm. The hit records use 5,506 distinct faces. The fine point, coarse partner, hit and closest point are all estimates.
* The photographic ruler uses 3,781,880 surface samples from the 16,110,299-triangle church. Each two-pixel cell represents its central ray. A single click near an edge may cross a large depth step. A photo records what the camera saw on a particular date. A ruler point records what the model puts there.
* The [ThreeRT register](record.json) gives each camera, worker digest, source resolution, output size and exposure. The gallery setting uses four passes, up to 720,000 triangles and a budget of 84 lights. The full-mesh surface and ThreeRT image have different geometry budgets. Lighting and photo colours cannot change a measurement.

The shared scale and camera registration limit absolute accuracy. These figures are unsuitable for construction or conservation tolerances. The study adds no new laser survey.

## Verify the distribution

Run from the repository root with Node 24, the project dependencies and Python packages described in the [façade guide](../portals/README.md). The packaged checks use the original data under version control. Only the optional ray rebuild needs Embree 4 and a C++ toolchain.

```sh
p=tour/bake/elevation
work=$(mktemp -d)
node "$p/mesh.mjs" --check
python "$p/cameras.py" --check
node "$p/reproject.mjs"
node "$p/verify.mjs"
node "$p/pack.mjs" --check
node "$p/companion.mjs" "$work/edicule-entrance.html"
python tests/elevation.py chromium
PHONE=1 NO_WORKER=1 EAST_HTML="$work/edicule-entrance.html" python tests/elevation.py webkit
```

The packing check verifies the depth grids, outlines, camera positions, signatures, lighting settings, image sizes recorded in the render reports and 672 witness rays. The worst witness rounding is under 0.501 mm in the model coordinate system. This is a digital consistency check. It does not estimate the accuracy of the reconstruction.

To recalculate the correspondences from decoded browser geometry, use the following commands. The full [retrace](../portals/retrace.py) also checks the other two entrance studies. The [extractor](extract.py) is only needed when working with the original photogrammetry project and its dense trial arrays. The published pairs and sparse tables are sufficient for the checks here.

```sh
python tour/bake/portals/retrace.py "$work/rays"
python "$p/correspondence.py" "$work/rays" --check
```

## Rebuild registered plates

Use a directory of original images named by source key, the original full scene for [stills](../../../README.md#stills-and-panoramas), the [ThreeRT tools](../../rt/plates/README.md) and the same absolute scratch path throughout. The scene files are needed for the full-mesh images and outlines. The seven lighting renders work entirely from the distributed tour.

```sh
mkdir -p "$work/photos" "$work/raw" "$work/registered"
python "$p/cameras.py" --directory "$work" --photos "$ORIGINALS" --out "$work/photos"
g++ -std=c++17 -O3 -fopenmp -iquote tour/bake atlas/rotunda/sight.cpp -lembree4 -lwebp -o "$work/sight"
g++ -std=c++17 -O3 -fopenmp -iquote tour/bake atlas/rotunda/geometry.cpp -lembree4 -lwebp -o "$work/geometry"
(
 cd tour
 for w in 1512 1500 1004 1280
 do
   awk -v w="$w" '$2==w' "$work/cameras.txt" > "$work/$w.txt"
   "$work/sight" "$work/$w.txt" "$work/photos" "$w" 16 94
 done
 "$work/geometry" "$work/cameras.txt" "$work/raw" 2
)
python "$p/cameras.py" --directory "$work" --source "$work/raw" --out "$work/photos"
cmp "$p/edges.json" "$work/photos/edges.json"
cmp "$p/witness.json" "$work/photos/witness.json"
(
 cd "$p"
 for id in fac161 fac46 fac43 fac31 fac109 fac50 fac163
 do
   node ../../rt/plates/render.mjs --cameras rt-cameras.json --id "$id" --mode gallery --passes 4 --backend vulkan --architecture --reflected --out "$work/registered/$id"
   node ../../../atlas/rotunda/project_plates.mjs --gallery --architecture --tour ../.. --input "$work/registered" --out "$work/photos" --record "$work/photos/record.json" "$id"
 done
)
cp tour/dist/data/elevation/metalwork.webp "$work/photos/"
sh "$p/cast.sh" "$work/photos/cast.wasm"
node "$p/pack.mjs" "$work/photos" "$work/staged"
```

For the last step use the toolchain in [the metalwork guide](METAL.md). Inspect the staged output before copying it into the distribution. Passing only the input directory to the packer writes to the tour. A rebuild with a different graphics backend, image library or compiler can yield different bytes. Preserve the checksums with the corresponding release.
