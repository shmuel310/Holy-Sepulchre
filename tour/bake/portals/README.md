# Twin portals on the south façade

In the tour open **South façade**, or follow `#portals-study`. The portable version is `portals.html`. [The earlier entrance report](../../../studies/entrances/README.md) has the original camera network, frame convention and licences. The current comparison uses the 16,110,299 triangles decoded by the visit. This study leaves the geometry, camera registration, scale and retained points unchanged.

## What to look for

* In **Photographs**, select **Twin portals**. Drag the divider over a capital. Switch between the photograph, the full mesh and the ThreeRT view. Try the landmarks and the photo features. A common feature can be followed to other views. In **The 2018 check**, the 20 check marks did not enter the camera fit.
* In **3D elevation**, rotate the stonework or choose one of the saved views. **Photo points** and **Difference** show 931,088 retained points with their original signed depth readings. Open a point from the atlas to see its recorded hit on the model. A closest point on the mesh can be on a different surface. Zoom in on the stepped mouldings for an example.
* In **Details**, compare the two lower edges of the capitals, then the ladder above the sealed entrance. The white rings mark readings made in the source photographs. The mint lines follow a multi-view fit. Gold follows the corresponding geometry. Use **Compare dates** on the ladder to register the surrounding wall. **Lift shadows** changes the appearance of the image without changing its measurements. Open **Compare offsets by date** to see the range and median for ten rung ends on the reference wall. Select another row to keep the same zoom, centre, split and chosen endpoints while changing the right photograph.
* Select two points, save the image or the readings, or open the span in the 3D tour. The return control restores the original detail, crop and selected pair. The app reconstructs each selection from its source ID. A link cannot supply arbitrary coordinates.

These fragments can be appended to the tour address.

| Fragment | View |
| --- | --- |
| `#portals-study?page=detail&subject=ladder&detail=front187&align=1&marks=3&lift=1&rung=2` | Register the ledge and examine a later view |
| `#portals-study?page=detail&subject=ladder&detail=front187&pick=fl4~fl5` | Span of the third visible rung |
| `#portals-study?page=stone&finish=depth&frame=1&pick=portico0.7~portico4.115406` | A pair of points in different atlas blocks |

### Reading a measurement

The church frame is in metres with X east, Y up from the main floor and Z south. The façade frame subtracts (20, 0, 24.165). The **16 scale marks** use William Harvey's [1935 south elevation, Plate V](https://archive.org/details/churchofholysepu0000harv) and assumed depths. In the elevation plane their mean residual is about 97 mm, the largest about 161 mm. Shared inputs mean an agreement between the render, drawing and photograph cannot establish an absolute tolerance. No independent laser survey has been registered here.

The four network views use the registered radial lens and poses. For `front165` the study halves both image axes and the intrinsics to 1680 × 2079. The other three images and the **2018 check** use 1280-pixel-wide frames. The latter uses Vysotsky's photograph, outside the reconstruction. Ten marks constrain that camera. The residuals of the remaining 20 have a median of 4.23 px and RMS of 4.94 px. None of the five lighting comparisons enters the fit.

A click on the photograph or either render in surface mode samples the nearest two-pixel cell. The full mesh has a hit in **1,939,807 of 2,034,560 cells**. Depth refers to the full-model surface seen by this lens. A visitor or a later change in the photograph can conceal that surface. At a silhouette adjacent cells can refer to surfaces many metres apart. The light plate has its own simplified geometry. It supplies no coordinates.

[Survey statistics](survey.json) cover 29,424 observations of 4,306 feature records in 32 cameras, including repeat locations. Of these, 1,356 records at 1,320 locations have 2,821 observations in the four linked views. Here the median image residual is 0.45 px. The median change in the fitted point on leaving out one image is 6.9 mm, the 95th percentile about 80 mm. In 102 cases the change exceeds 100 mm. Treat this as sensitivity to camera choice.

The façade reader uses 493,262 original triangles, 459,846 vertices and 22 textures. The ray comparison uses the **entire** church. Its 931,088 recorded south-entrance intersections involve 78,519 distinct triangles, including 6,061 readings on abutments and 39 on the bell tower. [The point audit](depth.json) compares every packed XYZ coordinate, colour, depth and triangle label. XYZ rounds to 1 mm and signed depth to 0.1 mm. The largest distance from a reconstructed hit to the full precision intersection is 0.894 mm rounded up. This is a packing check only. The median absolute depth residual in the photographed area is **21.4 mm**.

## Two capital edges and five rungs

[Corner marks](corners.tsv) and [rung marks](rungs.tsv) are hand readings at source resolution. [Triangulation](triangulate.py) keeps all camera parameters fixed. It intersects rays for an initial estimate and minimises the reprojection errors using a robust loss. No model width enters this step. [Model anchors](anchors.mjs) separately resolve the intended corners against actual faces in the compressed browser geometry.

| Feature | Observations entering fit | Median reprojection | Fitted clear span |
| --- | ---: | ---: | ---: |
| Open and sealed capital edges | 13 × 4 | 1.04 px | 2.780 m and 2.791 m |
| Ends of the five visible rungs | 6 × 10 | 0.94 px | 0.458–0.466 m |

The nominal 2.944 m jamb spacing and the approximately 2.854 m model span at the capitals describe different edges. The visible capital corners, shadow boundaries and projecting profiles are especially sensitive to endpoint choice. Preserve the distinction when comparing dimensions. The 2014 rung views represent only two closely grouped sets of camera stations. [The results](triangulated.json) include omitted views and group tests. A low residual alone does not establish the physical width.

The 37 detail crops from 17 cameras include five additional views of the ladder. Only photographs dated 5 March 2014 enter its fit. To compare dates, [wall.py](wall.py) fits a plane to two strips of masonry on either side. After four passes using a 26 mm cutoff, 2,522 of 2,536 samples remain. Their median absolute residual in local Z is about 4 mm. Each pixel of the common 812 × 790 grid is projected through the appropriate distorted lens into each source crop. The projected endpoints and corner overlays use the same transformation. The foreground railing and ladder can appear displaced because they stand off this plane.

[The wall report](wall.json) records the apparent shift of the rung marks relative to the 2014 fit under each lens. The three December 2025 views have a limited spread of directions. The worst condition number for their ray intersections is 709, above the pre-fit cutoff of 400. The corresponding 2014 value is 26.5. We show the later photographs for direct comparison only. A projected difference on the wall does not establish a movement in three dimensions or give its cause.

[The sightline audit](sightlines.py) checks the 17 detail cameras against the full scene. It samples a grid and the marks used on each crop. In four views an object immediately in front of the camera obscures the subject. Only while the 3D ruler is open, those views use the smallest tested near distance that clears it (0.35–1.00 m). The remaining 13 keep the normal 45 mm setting. No vertices are moved.


## Build and verify

Install the tour and `tour/rt/plates` dependencies. The commands below start in `tour/`. Use Node 24, Python 3.12 with NumPy, SciPy and Pillow, GCC with OpenMP, Embree 4 and libwebp. The release checks used NumPy 2.3.5, SciPy 1.17.0 and Pillow 13. Set `CPPFLAGS` and `EMBREE_LIBS` if the Embree files are outside the normal search paths. Use a separate scratch directory for the full decode. No network access or WebGPU is required for these checks.

```sh
work="$(mktemp -d)"
p=bake/portals
node "$p/mesh.mjs" --check
node "$p/anchors.mjs" --check
python "$p/cameras.py" --check
python "$p/measure.py" --check
python "$p/triangulate.py" --check
python "$p/wall.py" --check
python "$p/retrace.py" "$work/rays"
python "$p/sightlines.py" "$work/rays" --check
node "$p/pack.mjs" --check
node "$p/companion.mjs" "$work/portals.html"
```

`retrace.py` decodes the same mesh as the viewer. It checks both geometry hashes, then the three PLY files, every signed depth and face record and the comparison in `tour/src/accuracy.json`. The final step checks the atlas packing and writes `incidence.bin`. The optional `--reuse` flag needs a previous decode and comparison executable in the specified directory. `sightlines.py` needs that decode. `pack.mjs --check` reads the shipped packets and compares image, lens, worker and geometry hashes. The 480 independent witness rays include misses. Valid witnesses agree with reconstructed hits within 0.501 mm. A pass here means reproducibility in the model frame.

The trimmed observation table `observations.gz` is sufficient for `measure.py`. If the original bundle-adjusted COLMAP project is available, `extract.py` can regenerate the table with PyCOLMAP. Supply the reconstruction directory containing the sparse model, `../studies/entrances/portico` and a destination path. The extractor validates the registration and matches locations to the archived sparse PLY. Do not substitute a new reconstruction with different image or track IDs.

### Rebuild the registered images

For a fresh image build set `ORIGINALS` to a directory containing the unmodified Commons JPEGs, named by camera key, for example `front165.jpg`. Use [sources.json](sources.json) and the [image register](../../../studies/entrances/portico/sources.tsv). The independent 2018 image is already in `studies/entrances/photo`. The [detail register](details.json) lists every crop. Original SHA-256 digests are checked before resampling. Prepare the [full scene for stills](../../../README.md#stills-and-panoramas) including the original materials, lights and textures. Use the scratch directory from the previous check.

```sh
mkdir -p "$work/photos"
python "$p/cameras.py" --directory "$work" --photos "$ORIGINALS" --out "$work/photos"
python "$p/details.py" "$ORIGINALS" "$work/photos/details"
cp "$work/rays/incidence.bin" "$work/photos/"
g++ -std=c++17 -O3 -fopenmp -iquote bake ../atlas/rotunda/sight.cpp -lembree4 -lwebp -o "$work/sight"
g++ -std=c++17 -O3 -fopenmp -iquote bake ../atlas/rotunda/geometry.cpp -lembree4 -lwebp -o "$work/geometry"
head -n 1 "$p/cameras.txt" > "$work/tall.txt"
tail -n +2 "$p/cameras.txt" > "$work/wide.txt"
OMP_NUM_THREADS=3 "$work/sight" "$work/tall.txt" "$work/photos" 1680 16 94
OMP_NUM_THREADS=3 "$work/sight" "$work/wide.txt" "$work/photos" 1280 16 94
OMP_NUM_THREADS=3 "$work/geometry" "$p/cameras.txt" "$work/raw" 2
python "$p/cameras.py" --directory "$work" --source "$work/raw" --out "$work/photos"
cmp "$p/edges.json" "$work/photos/edges.json"
cmp "$p/witness.json" "$work/photos/witness.json"
```

All five renders use Fine surfaces with reflected light. The three wide architectural plates use the 4K preset at 24 passes. The closer gate and ladder views use the gallery preset at four passes. Each [render record](record.json) lists the original resolution before lens correction. Run the projection from the directory containing both lens files. `project_plates.mjs` checks the per-pixel inverse radial mapping and margins, records the render settings, then writes a matched WebP image. The original JPEG stays separate.

```sh
(
 cd "$p"
 for id in front165 front91 front191 gate27 front58
 do
  mode=4k
  passes=24
  flag=
  case "$id" in gate27|front58) mode=gallery; passes=4; flag=--gallery;; esac
  node ../../rt/plates/render.mjs --cameras rt-cameras.json --id "$id" --mode "$mode" --passes "$passes" --backend vulkan --architecture --reflected --out "$work/registered/$id"
  node ../../../atlas/rotunda/project_plates.mjs --architecture $flag --tour ../.. --input "$work/registered" --out "$work/photos" --record "$work/photos/record.json" "$id"
 done
)
node "$p/pack.mjs" "$work/photos" "$work/staged"
```

Review all five views before replacing the current packets. Different GPU backends or image libraries may change some bytes. For publication use `node bake/portals/pack.mjs "$work/photos"` and rerun the checks. With the `--draft` option an explicit separate output folder is compulsory and the ThreeRT button is omitted. Keep drafts out of `dist`.

From the repository root, use Playwright and the test browsers to check both versions.

```sh
python tests/portals.py chromium
python tests/portals.py webkit
PARVIS_HTML="$work/portals.html" python tests/portals.py chromium
PARVIS_HTML="$work/portals.html" PARVIS_LOCAL=1 python tests/portals.py webkit
```

The tour test includes transfer to the atlas and back with two specific point identifiers, the 3D ruler, and the return to the dated ladder view. The single-file tests cover the five lenses, full detail views and responsive controls. `PARVIS_LOCAL=1` also exercises the reader when worker creation is unavailable.

## Credits

The five photographs and the 37 detail excerpts are offered under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). The complete [camera credits](sources.json), [crop credits](details.json) and [original register](../../../studies/entrances/portico/sources.tsv) include authors, dates and links. Changes include cropping, reduction, compression, registration to a masonry plane, an optional adjustment for shadow visibility and switchable overlays. Keep the attribution and licence with exported derivatives. The ray-traced comparisons are labelled separately. See [the study index](../../../studies/README.md) for the entrance data and the other licence groups.
