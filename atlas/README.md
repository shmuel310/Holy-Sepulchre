# Evidence atlas

Start the tour with `node tour/serve.mjs` at the repository root. Visit [the atlas](http://127.0.0.1:3000/atlas.html) directly or open **Evidence atlas** from the tour menu. The tour passes the current stop or the matching ThreeRT camera. Returning to the original tab preserves a tour in progress.

[Beneath the Rotunda](http://127.0.0.1:3000/rotunda.html) pairs 13 photographs with the 3D model at the calculated camera positions. Follow shared features across several images and inspect both 3D estimates here using the ruler. See [camera notes](rotunda/README.md) for the analysis and rebuild steps.

[The Rotunda arcade](http://127.0.0.1:3000/supports.html) opens 10 columns and 6 piers from the same mesh used by the tour. Inspect their forms in isolation, download the measurements and check two shafts against recorded dimensions. See [the study notes](supports/README.md) for the limits of the plan and profile readings.

[Twenty arches below the dome](http://127.0.0.1:3000/drum.html) displays both wall sections and 35 photograph details. Choose **Exterior** to turn the wall around. Open **Full ring** to locate the bay in context.

[The drum measurements](drum/README.md) record a separate photographic study of the twenty arches directly below the lining of the dome. Thirty-seven comparisons in nine bays and three supplementary comparisons in two more bays define a candidate profile. The south-west doorway is analysed separately.

Choose the Rotunda or dome in the atlas to open the related camera and wall studies. With the hosted tour, select **Photos** in the virtual bay controls to inspect that same bay with the selected arch profile. For linked use offline, keep the atlas and its study downloads in one folder. The integrated offline tour omits links to the separate atlas.

## From a photograph to the model

In the atlas, choose a point or two endpoints from the same entrance study. **Study the Edicule entrance** opens the fine grid and its signed model differences. **Inspect the façade** opens the corresponding points on the south façade. The links carry the original block and row IDs so two records in the same rounded position remain distinguishable. Select **Open in atlas** from an eligible reading to come back.

The [Edicule entrance](https://shmuel310.github.io/Holy-Sepulchre/#east-study) has seven photographic views and two related estimates of depth. The [south façade](https://shmuel310.github.io/Holy-Sepulchre/#portals-study) has five photographic views and a separate study of the ladder and capitals. Both use the released church model for measurements. For offline links keep `edicule-entrance.html`, `portals.html` and `coverage-map.html` in the same folder.

## From a scan point to the stone

In the atlas, select **St Helena** and choose the 3D ruler. Pick one or two points from photogrammetry, LiDAR or both. **Open in St Helena** carries the original point IDs to a cropped view of the same area. Turn the view to check depth. Choose **Nearest surface** with one point marked to measure the distance to the closest model triangle, including furnishings. With two points selected, undo the second pick first. **Show context** restores the surrounding architecture.

In [Inside St Helena](http://127.0.0.1:3000/#st-helena?at=nw&layer=compare&scan=lidar&both=1&all=1&pick=s1n7w~lhg9t&frame=1), **Evidence atlas** follows scan picks in the other direction. This example spans about 487 mm. The two scans have different sampling densities and alignments. Comparing two records does not establish how far a surface moved.

Keep `st-helena.html` beside `coverage-map.html` for offline transfers between the two studies. The optional [3D tour](http://127.0.0.1:3000/) also accepts the two endpoints and links back to their section. See the [study notes](../tour/bake/surveyRoom/README.md) for the frame, index conversion and calculation checks.

## What the drawings show

Choose one of 44 architectural drawings, rotate the samples in 3D or follow markers on the 12 plans. Switch between sample categories, camera support and model separation. The on-demand viewer starts with 528,116 records and can show all 7,064,568. Markers identify 134 tour viewpoints. Empty space means the selected sources provide no samples there. It does not establish that masonry is absent.

Use the ruler to choose two observed points. Check both endpoints in 3D before interpreting the straight-line length, plan distance, rise and signed components. A click on a flat image cannot resolve hidden surfaces. Eight examples use some of the 45 manually placed marks. Three marks have only one source camera. The 11 sparse studies retain links from each point to the contributing photographs, including 809,303 distinct point and camera pairs.

**Light study** compares nine pairs of images under identical camera poses. The surface filter compares each projected point with the first visible surface from the full model at 720 × 480. The tolerance is measured along the camera axis. It can include a different object near the projected point, especially at silhouettes. The burial chamber camera has no observations in frame. The layer is omitted there.

Use view links to preserve a selection or measurement. CSV reports give coordinates in the model frame in metres. Precision of storage is not a survey confidence interval. Photography, depth maps, reconstruction constraints, scan registration and checks against the same model have correlated errors. Some offsets are substantial. Read [the model notes](../MODEL.md), [handoff](../HANDOFF.md), [test record](QA.md) and the source details inside the viewer. Original credits and licences apply to all reused material.

## Rebuild

In this directory, install Python 3.11 or later, NumPy and Pillow with WebP support. The release build used Pillow 13. The two commands below build the standalone atlas and the on-demand site respectively.

```sh
python build_map.py --tour ../tour --out coverage-map.html
python build_map.py --tour ../tour --hosted --out ../tour/dist/atlas.html
```

The compact repository reads the registered inputs from `../tour/dist/atlas` and `packed`. Preserve both folders when rebuilding the tour. The hosted atlas keeps the small quick previews. For the full St Helena records it reuses the four compressed files in `../tour/dist/data/plans`. Two small index tables preserve the exact atlas order and IDs. The standalone build uses the original large atlas packets in `packed`. Run `python shared_scans.py --tour ../tour` to compare the two encodings row by row. Run `python tests/scan_packets.py chromium` or `python tests/scan_packets.py webkit` at repository root for the browser checks. The separate research ZIP supplies full inputs under `packed`, `renders`, `tracks` and `lenses`. It also contains the intermediate measurements and figures. Set `--tour` to a local checkout of the tour for plans, comparison images, fonts, branding and notices. Neither build needs a network connection or rerunning the reconstruction.

Open coverage-map.html locally in a recent Chromium, Firefox or WebKit browser. All point packets, images, study information and code are embedded. Links to the public tour and original photographs require an internet connection. The tour's independent single-file edition does not embed this additional 107 MB companion.

## Checks

Install Playwright for Python and browser engines for interaction checks. Run these commands from this directory after building the standalone file. Set ATLAS_PATH for a different location. AXE_PATH can point to a local axe-core distribution.

```sh
python raycheck.py
python allviews.py chromium
python tests_ruler.py firefox
python tests_light.py webkit
python test_layout.py
python audit.py
```

From the repository root run `python tests/evidence.py` with an optional engine name. The test starts the tour server on a local random port. Set CHROMIUM or PLAYWRIGHT_WEBKIT for nonstandard executables. Browser tests do not require external services. The research ZIP contains the NPZ files used for the independent ruler checks. The compact version includes the original coordinates for the 45 manual marks in tracks/checks.json.

See `perspective.cpp` for full-geometry camera masks and `raycheck.py` for an independent projection check. Regenerating camera masks requires the original baking geometry, Embree 4 and the camera parameters derived by `lens.py`. Regenerating point tracks with `ties.py` needs the supporting research archives. Neither step is required for ordinary development.
