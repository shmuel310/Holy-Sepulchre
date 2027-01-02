# Church of the Holy Sepulchre · Jerusalem

**Edition 5.2 · 2 January 2027**

[Fine surfaces](tour/rt/fidelity/README.md) is an optional ThreeRT detail setting for supported CPU and WebGPU stills and top-tier automatic refinement at rest. Use **G** to find it. The selector and tests live in `tour/src/ray/architecture.mjs` and `tour/rt/fidelity/`. After changing it, rebuild the worker, regenerate the camera comparisons and run `tests/surfaces.py` with Chromium and WebKit. The model file and registered camera positions did not change.

[Open the tour](https://shmuel310.github.io/Holy-Sepulchre/) · [Inside the Edicule](https://shmuel310.github.io/Holy-Sepulchre/#edicule?tour=inside) · [Below the church](https://shmuel310.github.io/Holy-Sepulchre/#eastern-stair?tour=below) · [The two chambers in section](https://shmuel310.github.io/Holy-Sepulchre/#cutaway-lengthwise) · [Nine lighting comparisons](https://shmuel310.github.io/Holy-Sepulchre/#threert) · [The parvis at night](https://shmuel310.github.io/Holy-Sepulchre/#parvis-night)

See [README.md](README.md) for local setup and rebuild instructions. The Pages edition includes the full geometry and gallery, with smaller panoramic images. The [evidence atlas](https://shmuel310.github.io/Holy-Sepulchre/atlas.html) is included with the tour. Separate research archives and downloads are outside this repository.

## Entrance studies in Edition 5.2

Open [the Edicule entrance](https://shmuel310.github.io/Holy-Sepulchre/#east-study) from Studies or from the stop notes. [Seven registered photographs](tour/bake/elevation/README.md) lead to the 3D stonework, paired depth estimates, 14 study areas and the lamp arch. Each point retains its source when switching images or lighting. A saved pair opens in the church and returns to the study with its settings.

Open [the south façade](https://shmuel310.github.io/Holy-Sepulchre/#portals-study) to inspect the two approaches, compare five cameras and follow measurements from the courtyard into the [ladder and capital details](tour/bake/portals/README.md). Both elevation studies share their block and row IDs with the evidence atlas. The 3D visit, depth grids and camera comparisons use the inherited 5.1 mesh.

The registered ThreeRT images use Fine surfaces and reflected light. Each has a budget of 720,000 triangles and 84 lights. Three south façade views use the 4K preset with 24 passes. Two closer views and all seven Edicule views use the gallery preset with four passes. [South](tour/bake/portals/record.json) and [east](tour/bake/elevation/record.json) records retain the actual input and output dimensions, exposure, camera and digest. The limited lighting geometry supplies no ruler positions. No independent survey or physical accuracy guarantee is implied.

## Other changes since 5.1

Open [The arch of lamps](tour/bake/elevation/METAL.md) from the Edicule stop notes, the entrance study or `#metalwork?part=7&finish=compare&marks=1`. The study uses `metal-reader.bin` and `metalwork.webp` under `tour/dist/data/elevation`. The editable GLB and separate offline HTML use the same geometry. The 73 primary image matches improve the positions of the paintings in the photographs. Keep the interpretation separate from the original surface and its ruler.

Open the [five lamp views](http://127.0.0.1:3000/#lamp-1) to compare the optional 2018 arrangement in place. The switch applies only to these five views. Use `?fittings=1#edicule` to walk with the estimate. The default church, original mesh packets and original ThreeRT worker are unchanged. Preserve the 31,022-face selection, separate motion indices and dome toggle when revising the optics. See the [rebuild and verification instructions](tour/bake/fittings/README.md) for `mounted.bin`, `lamplight.bin`, `relief.webp` and the tests. The last file removes the second photographic image of the lamp row from the backing only while the fitted arch is visible. Where the arch hides the relief, the added finish is conjectural.

The light study now has a [detail lens](tour/rt/fidelity/README.md#framing-a-detail). Press **G**, choose **Inspect**, zoom and pan, then choose **Frame detail**. Try this at the [twin portals](http://127.0.0.1:3000/#portals) and trace the stones at the base of the left arch. A second framing can isolate just one joint. **Back** restores the previous framing, including the last saved-in-memory render when the light and camera still match. Use **Full frame** to reset. Save PNGs you want to keep before closing the light study.

[Inside St Helena](tour/bake/surveyRoom/README.md) connects the chapel, scans, atlas and ruler. Try `#st-helena?page=section&column=nw&mm=1400&beam=ew&scan=stereo` in the local server. The new 62,606-byte `data/helena-reader.bin` contains a rendering program, four support masks and a worker. It reuses the mesh, materials and the existing 2,711,072 photographic and 3,000,000 LiDAR positions. The same atlas identifiers work in both editions. Test with `tests/stHelena.py`, `tests/helenaAtlas.py` and the [reproduction instructions](tour/bake/surveyRoom/README.md#reproduce). Keep **coverage-map.html** beside **st-helena.html** for links between the two separate offline downloads.

[The carved doorway](tour/bake/doorway/README.md) links the inner chapel, six camera views, a sectional model and the plan ruler. Try `#doorway?page=section&cut=1&mm=1200&pick=bt1200.0~bt1200.1`. At this height the model admits a 15.2 cm view under the lip and a 10.9 cm view through both ends. The published plan and the reconstructed opening differ near the top. Use the evidence colours to distinguish the 159,594 retained frontal samples from the regions filled using symmetry or other estimates.

The study reads `data/doorway/detail.bin`, `views.webp`, six image packets, the existing chapel textures and `data/slices.bin` on demand. All model picks use the full surface for the requested view. Test the tour with `python tests/doorway.py chromium` and the [offline files](tour/bake/doorway/README.md#verify-or-build-an-offline-copy) with `DOOR_HTML` set. Preserve the two photo sets, 13 fitted marks, 497 photographic matches and 576 ray checks on rebuilds.

Fine surfaces also uses the [visible portion of each texture](tour/rt/fidelity/README.md#detail-in-close-views) to spend spare memory on close details. Try **The three women** (`#myrrh-bearers`) with **G** and **CPU fine detail**, then compare the folds of the carved cloth and the letters below the red cross. The doorway source now reaches 2,048 pixels in CPU fine detail and 3,036 in 4K. The [texture audit](tour/rt/fidelity/texels.json) covers 780 combinations of camera and output size. The scene data, measurements and ordinary renderers are unchanged.

The [Edicule plan ruler](tour/bake/sections/README.md) is in **Inside the Edicule**. The drawings, 3D section cuts and 71-height profile share the established chapel datum. Keep reconstructed openings distinct from the masonry diagrams. If the shrine is rebaked, check the registered plans against the new geometry and run the independent triangle test before updating the cuts. The offline updater includes `data/slices.bin`. The 3D viewer and the standalone study share the same ruler and drawing code.

Each registered view offers a **Full model** image, outlines and **Surface ruler**. The nine data/sight files contain 3,106,560 first intersections and the corresponding images. The saved cells can be reopened at the registered camera in 3D. The 5.1 architecture and routes remain unchanged. See [the rebuild notes](tour/bake/landmarks/README.md#visible-model-surfaces) and run `node bake/landmarks/package.mjs --check` in tour, then `python tests/surfaceRuler.py chromium` from the root. Compare the full geometry, ThreeRT and the photographs separately before editing model references.

The [photo measurements](tour/bake/landmarks/README.md) link 42 usable marks at three locations to the actual 3D ruler and atlas. All 45 records are retained, including three single-image marks excluded from pairing. There are 23 examples. The nine installed comparisons use 24 passes of ThreeRT with Second bounce and the original registration JPEGs. All nine camera names, image digests, lens checks and render settings are archived in `tour/bake/landmarks/images.json`. The Chapel of Adam uses camera `adamnew25` alongside `adamnew16` and `adamnew26`. Run both numerical checks and `tests/measurements.py` after replacing the plate packet. Preserve the registered JPEG hashes and independent coordinate sets.

The [guided route update](tour/bake/CONNECTIONS.md) connects 173 of 178 transitions. Twenty additional walks and eight new flights include five connections between the ground and an aerial view. Check the **Skip** control and **Extended routes** setting with `python tests/approaches.py`. Use `?journeys=0` to start with the longer routes disabled. The compact **guided-cameras.zip** companion works alongside the original **church-model.zip**. The checksum and geometry of the original GLB are unchanged.

To try the revised viewer without first downloading 5.1, open **church-3d.html** with internet access. The [build and browser checks](tour/bake/edition/README.md#open-a-smaller-download-with-internet) use the checked-in assets. The standalone viewer fetches its original model from the published site. Keep a self-contained edition available for visits without a reliable connection.

The local tour and offline updater add five [guided routes](README.md#choose-a-route) to reach every viewpoint. There are 16 routes, 33 recorded stops, 101 timed readings, 413 captions and 397 close-ups. **The complete visit** still follows just the 33 recordings. The 32 new readings add 11 minutes 35 seconds of text. Open a reading to see all three details and the longer historical note. **V** follows the same sequence in a panorama.

The additional stops use the original cameras and reference views. The full-resolution sight test places each of the 96 new points on a surface and checks visibility at the lower eye height. The original 301 markers and target rays are unchanged. Edit the readings and route order in [fieldGuide.mjs](tour/src/fieldGuide.mjs), edit the matching photo links and 450 × 300 reference coordinates in [details.txt](tour/bake/details.txt), then run `node bake/details.mjs` from `tour` with the full scene and `bake/sight` available. Use [the browser checks](tests/readings.py) after rebuilding.

Start with [the evidence atlas notes](atlas/README.md). The hosted tour and atlas share the existing study images and plans. Menu links carry the current stop, and the ThreeRT comparison link also preserves the crop and divider. The atlas is available separately as a standalone HTML document. The default geometry and the existing standalone downloads retain the verified 5.1 baseline.

The [interactive drum section](http://127.0.0.1:3000/drum.html) pairs the two wall profiles with 35 photographic details. Use the plan to choose a bay, inspect the roof side, measure the 3D geometry or export camera-pair readings. The [source notes](atlas/drum/README.md) explain how to build and check both the hosted and offline study. Keep drum.html, supports.html, rotunda.html and coverage-map.html together for the offline links.

On the hosted build, **Photos** in the virtual bay label opens the matching cutaway and preserves the wall profile. The dome comparison and 11 of the 13 photographs in the camera study also link to a crop of the same image. The remaining two photographs link to an overview. Keep the four offline studies side by side. The separate offline tour omits links to sibling pages.

Open [the virtual bay circuit](http://127.0.0.1:3000/#drum-18) to compare the two profiles. The [build notes](tour/bake/drum/README.md) explain the new independent packet. Its source geometry, visitor controls, local lighting and optional ThreeRT comparison are implemented. Preserve the two original Rotunda material groups when changing other areas of the church. The updater also includes this study.

The point ruler, eight example measurements, 45 hand-marked positions, 11 camera-track indexes and nine projected surface masks are implemented. The [Rotunda camera study](atlas/rotunda/README.md) compares 1,986 shared features from two camera networks across 13 photographs. All 13 also have 24-pass ThreeRT comparisons. Use [the drum measurements](atlas/drum/README.md) for the upper arcade and keep the south-west doorway separate from the blind arches. The [arcade study](atlas/supports/README.md) now retains 608,326 original triangles from 16 supports. It checks two measured shafts and repeats the reading of Harvey’s ground plan. The results do not establish a new absolute scale. Follow-up work can use independent scale constraints to test the other shafts. Preserve the corrected alignment in the supporting studies. Avoid changing a dimension based solely on a nearest-surface reading. For rendering work, check the CPU, WebGPU and existing precomputed fallback paths.

The [moving view](tour/bake/MOVEMENT.md) uses the original detailed surfaces for 85 groups in selected regions. The 33 partial meshes reuse decoded vertices and checked face ranges. No room packet, static camera, model dimension or ThreeRT input has changed. If the geometry is rebuilt, run the movement check and review any changed group before applying new selection ranges.

## Light in the 3D tour

For a 5.1 HTML download, see [the offline updater](tour/bake/edition/README.md). It can open the tour using the old download as a local data file, or save a new standalone edition without changing the original.

The tour includes [Second bounce](tour/rt/reflected/README.md) for both WebGPU and CPU compact rendering. The original light remains the default. New binaries load only on demand. The 3D geometry, registered poses, fixed photographs, standard renderers and published reference pairs are unchanged. When rebuilding the offline book, keep both new renderer files in its asset list. The nine-camera diagnostic records lighting differences at fixed settings. The match test used software WebGPU on Vulkan.

Press **G** or choose **Light study** from the menu. Use **Daylight** to see the original model, **Low sun** for longer shadows or **Lamplight** for the nighttime interpretation. Adjust the exposure, then close the panel to walk through the church in the same light. A shared stop link and a saved place include these choices. Panoramas and photographs have their own lighting.

Choose **Render with ThreeRT** to trace rays from your own viewpoint. Start with **CPU preview** without WebGPU, or **Quick preview** with hardware WebGPU. The CPU version runs on your device and can take several minutes and use significant battery power. On a supported desktop without WebGPU, **CPU 4K still** uses up to 3,840 pixels, 16 passes and 460,000 selected triangles. Allow several hours. The first complete pass stays available until all strips finish. The largest supported WebGPU desktop preset uses up to 3,840 pixels on the long edge, 64 passes and 720,000 selected triangles. Stop a render to keep the latest completed frame. **Inspect** enlarges either image. Drag the divider in **Compare**, or zoom and pan to compare details of the same stone. **Save PNG** includes the full frame, camera settings and credits.

**Refine the tour when I stop** uses the compact renderer while the camera is still. The separate Full ThreeRT option runs the upstream engine on a smaller portion of the model. It can be slow and memory intensive. These two options and the 64-pass 4K export require hardware WebGPU over a secure connection or localhost. The [Nine lighting comparisons](https://shmuel310.github.io/Holy-Sepulchre/#threert) also work on devices without it. In the nine comparisons, use **Copy link** online or **Copy address** in the downloaded version to share the zoom level, framing and divider position. See `tour/rt/README.md` in the project archive for the [Meshy ThreeRT](https://github.com/meshy-dev/ThreeRT) integration, limits and source revision.

The night entrance study aligns a 2006 photograph by Hynek Moravec to the entrance reconstruction. The fit retained 187 feature matches at 175 image locations and 173 distinct 3D points. The median residual on the fitted pairs was 0.844 pixels. That statistic measures image registration. The strength, colour and position of the lights are visual estimates. Reflections may omit distant objects and the finishes are approximate.

## What changed in the fifth edition

Enter at the courtyard and choose **All tours**. Four new walks explore the area below St Vartan, the Ethiopian passage, the roofs and the three Greek chapels west of the entrance. The roof route includes aerial movements. Below St Vartan the digital section opens the chapel floor to show several archaeological levels. In the western chapels look for the carved pulpit, hanging lamps, separate icon screens and exposed rock. The route changes with the floor level. Some links and the gallery walk are virtual. The seated eye height makes no claim about physical access.

Version 5.1 had 134 camera stops, with 117 walking and 17 elevated views. Its eleven tours shared 102 of those positions. The **complete visit** includes every recording. The other routes mix spoken narration and time to read. That release included 33 synthetic English recordings, 69 text readings, 317 timed captions across distinct stops, 301 detail markers and 689 photographic records. Each stop has a fixed image, an individual 360° view and a position in the 3D model.

Press **P** for twelve plan views, **V** for a panorama, **I** to inspect a detail, **T** to measure, **C** for captions and **H** for controls. Press **[** and **]** for the previous and next stops. On a phone, zoom in to reveal more labels or search the full list of places. Use the menu to change the eye height, limit memory use or switch to fixed views.

Eight drawings and sections from Vincent and Abel’s 1914 publication can be compared with the reconstruction. The viewer shows the registration, thirty local dimensions and how published, scaled and model values differ. The western chapel study exposes 42 registered photographs and 8,225 reconstructed points. Compare the historical and present views before interpreting irregularities in the stone.

## How much confidence to place in the measurements

The model draws on William Harvey’s structural survey, Charles Coüasnon’s architectural study, published horizontal sections, NTUA documentation, Moshe Caine’s 3D records and photographs from several dates. The source register and studies in the tour distinguish published measurements, dimensions taken from the model and inferred parts. Lighting, some furnishings, decoration, occluded surfaces, the city context and connections between levels remain interpretive. Dates span restoration work.

The following results measure agreement with data used to build and align the model. Each row is local. Depth differences along photographic rays and distances to the nearest triangle answer different questions. The latter include the furnishings. All distances in the table are millimetres.

| Area and source | Measure | Matched samples | Median | 95th percentile |
| --- | --- | ---: | ---: | ---: |
| South façade | Absolute depth difference | 931,088 | 21.4 | 140.0 |
| Edicule exterior, east face | Absolute depth difference | 64,458 | 25.0 | 139.1 |
| Low passage surround | Absolute depth difference | 193,232 | 3.7 | 45.5 |
| St Helena, photographic point cloud | Distance to surface | 2,711,072 | 22.9 | 224.1 |
| St Helena, iPad LiDAR | Distance to surface | 3,000,000 | 87.1 | 319.1 |

At the outer Edicule entrance 254 samples had no matching intersection. At the low door the median was 2.9 mm for the 159,594 samples used to model the relief and 23.8 mm for the 33,638 excluded observations. Both groups share the same image alignment. At St Helena the lower flight has a median distance of 7.1 mm in the photographic record and 245.1 mm in the mobile scan. The mobile scan contains two overlapping traces here. The median distance for the four column windows of the photographic record fell from 35.2 to 30.5 mm. The mobile median rose from 116.4 to 117.1 mm. Each unedited cloud remains available separately. Use the **Two scans of St Helena** panel to compare the traces and their coverage.

### Reading the evidence atlas

The development edition includes the interactive evidence atlas. Each study uses the source dates and reconstruction frame shown in its notes. Choose **Model** to overlay the points, **3D points** to turn them, or **Plan** for the level drawings. Points show through the masonry. Colours distinguish sources or distances, depending on the selected layers. Blank areas can reflect a lack of observations, filtering, a cut, or a different floor. The full-study statistics remain visible when only a subset is drawn.

The map carries 7,064,568 records from 16 studies. It starts with 528,116 records and can load every point. 7,064,314 have a model comparison. The three photographic depth checks, two registered 3D records and eleven sparse camera reconstructions have different coverage and different definitions of distance. The last eleven contain 164,464 positions, including 45 manually marked features, from 853 camera entries. There are 814,094 image observations and 809,303 distinct camera and point pairs. A photograph may contribute to several studies.

The sparse checks find the closest triangle anywhere in the complete browser model, including furniture and the surroundings. The figures below use millimetres. Points outside a study’s main subject and repeated feature locations remain in the figures.

| Camera group | Records | Median | 95th percentile |
| --- | ---: | ---: | ---: |
| Calvary | 37,912 | 14.2 | 138.4 |
| Chapel of Adam | 11,220 | 8.5 | 54.5 |
| South transept | 32,152 | 14.3 | 248.8 |
| Holy Women and transept | 25,195 | 19.7 | 261.4 |
| Catholicon | 17,926 | 41.7 | 316.2 |
| Rotunda, 16 views | 2,960 | 366.6 | 772.0 |
| Rotunda, 21 views | 3,330 | 149.7 | 396.8 |
| St John | 5,935 | 13.1 | 143.3 |
| St James | 2,290 | 21.6 | 129.2 |
| Deir es-Sultan | 18,514 | 17.9 | 264.8 |
| St Helena | 7,030 | 6.0 | 134.9 |

**Rotunda correction.** The earlier optional `ringTrack.py` script in `arcade-research.zip` subtracted 0.79 m from camera centres already in church coordinates. Use the stored camera centres directly when repeating the fit. After correcting the duplicate shift, the median in the 16-view set increased from 339.8 to 366.6 mm. The 21-view set shares 13 photographs with it. Treat both results as provisional. A refit from the corrected starting point passed the existing tests for all seven published arcade camera frames and all four landmark groups. The existing published comparisons and geometry were retained.

**No independent control survey establishes a tolerance for the church as a whole.** The ruler measures the reconstruction. Do not use these results for construction, conservation work, surveying or physical access decisions.

## Verification and follow-up

- The lighting check covers 13,189,409 packaged vertices. The camera selection test covered 147 records, and the nine 1,440 × 960 comparisons used 32 compact ThreeRT passes each. The regular views were recaptured from the build and matched all nine PNGs. The WebGPU tests used software rendering with laboratory settings and reduced browser frames. No physical GPU or phone performance is claimed.
- Two 3,840 × 2,560 prints use the second reflection. The [roofscape report](tour/rt/reflected/results/roofscape-4k.json) records the dome view and the [Edicule report](tour/rt/reflected/results/edicule-4k.json) records the lamplit shrine. Check both camera records and the distributed PNGs with the [print instructions](tour/rt/plates/README.md#cpu-prints-with-reflected-light).
- The manual CPU print worker loads `data/rt/print.bin` and `data/rt/studio.bin` on demand. A five-strip test matched a single-frame render byte for byte at 450 × 300 with both light paths. Run `python tests/cpuprint.py` for the small end-to-end test. Set `REAL_PRINT=1 VIEW=roofscape` to test saving a full-size first pass and stopping a render.
- Under matched camera, surface, material and lighting settings, the CPU and software WebGPU versions of a four-pass, 400,000-triangle courtyard view had a mean absolute colour difference of 0.00317 in 8-bit channels. The largest difference was 31. See `tour/rt/portable/README.md` for the two PNGs, records and comparison command.
- The coverage study stores the triangle associated with each of the 164,464 sparse records. Rechecking each saved face in double precision changed the calculated distances by at most 0.0042 mm. A separate search over all 16,110,299 faces passed for 319 selected points. These small discrepancies check the arithmetic only.
- The full and compact offline tours were served as single files, with subsequent network access blocked. Both completed checks for playback, walking, plans, photographs, studies and two CPU renders. In a simulated 20 Mbit/s test the courtyard opening appeared after about 3.3 seconds on the tested desktop layout and 2.0 seconds on the phone layout. First paint and readiness of the full model are separate milestones. Local opening of a very large HTML file depends on browser memory and system limits.
- Checks sampled 282,564 positions including 141 ground-level links in both directions at both eye heights. Twelve aerial links were also tested for clearance. Desktop and phone layouts completed the original 11 guided routes.
- The browser model has 16,110,299 triangles. The moving mesh starts at 2,930,940, then gains finer surfaces as 14 detail packets arrive. The 95th percentile shift from packing vertex positions for the browser was 0.272 mm. This describes numerical encoding only.
- The editable GLB stores 16,110,274 triangles, omitting 25 duplicate door faces. The glTF validator found no errors or warnings. Two whole-model imports and a smaller scene used for sequence checks were tested in Blender 4.3.2. Reload checks on three assembled films covered 13, 33 and 18 stops. The outside subtitle files were compared with both camera heights.
- The studies compare 1,188,778 matched photograph depths with the browser geometry. The St Helena study repeated 17,133,216 distance calculations for three mesh versions. The research archives include local scripts and provenance.

### Production notes

Earlier previews share unchanged media on the development machine. Checksums for the previous releases stayed the same. A temporary texture-generation script for the western chapel of St John was overwritten during work on St James. I restored the script and retained the original finished materials. The regenerated icon files matched. Three intermediate maps varied slightly, so use the retained materials for a repeat export.

