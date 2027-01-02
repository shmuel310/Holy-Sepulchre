# Church of the Holy Sepulchre · Sacred Atlas

**Edition 5.2 · Jerusalem**

Walk through the south entrance, visit both chambers of the Edicule, look down from the Rotunda gallery and follow the stairways to St Helena. The tour includes 134 viewpoints with individual panoramas, sixteen guided routes, twelve plan views and 689 photographic records. [HANDOFF.md](HANDOFF.md) describes the evidence, measurements and known limitations.

![The domes and surrounding buildings of the church in the model](tour/dist/data/views/roofscape.webp)

[Open the tour](https://shmuel310.github.io/Holy-Sepulchre/) · [Explore the Edicule entrance](https://shmuel310.github.io/Holy-Sepulchre/#east-study?page=photos&view=fac43&render=threert) · [Explore the south façade](https://shmuel310.github.io/Holy-Sepulchre/#portals-study?view=front165&light=rt) · [Start a guided tour](https://shmuel310.github.io/Holy-Sepulchre/#tours)

For a detailed rendering of any view, press **G** and select [Fine surfaces](tour/rt/fidelity/README.md) on a supported desktop. Compare the two settings from the same position or save a 4K still. To study one small feature such as a carved capital, choose **Inspect**, zoom in and drag the feature into the outline. **[Frame detail](tour/rt/fidelity/README.md#framing-a-detail)** lets ThreeRT spend the entire output resolution on that area. **Full frame** takes you back to the original composition.

## Start the tour

Clone the repository or extract the archive. Open a terminal in the directory containing this README. With [Node.js 24](https://nodejs.org/) installed, run

```sh
node tour/serve.mjs
```

Open [the church](http://127.0.0.1:3000/), [the list of tours](http://127.0.0.1:3000/#tours) or [the 360° collection](http://127.0.0.1:3000/#panoramas). The server listens on this computer only. To change ports, set `PORT`. Stop it with Ctrl+C. All files needed for the visit are local. Only links to outside publications, credits and source photographs need internet access. A prebuilt copy is in `tour/dist`. The site does not require an npm installation to run.

For a visit without a server, open a separately supplied single-file HTML in a current browser. The full and compact editions contain identical 3D surfaces. The compact edition uses smaller gallery images and 360° panoramas. The smaller 360° edition moves between fixed viewpoints. Choose the hosted version on a phone if the operating system treats downloaded HTML as a text file or disables scripts in its file preview.

For a smaller initial download with internet access, open **church-3d.html**. This [single-file viewer](tour/bake/edition/README.md#open-a-smaller-download-with-internet) loads the model and photographs from the public GitHub Pages site while you explore.

If you have a 5.1 HTML download, the [offline updater](tour/bake/edition/README.md) can open the revised viewer with that file or save a separate updated copy. The original stays intact.

The [illustrated guide](tour/bake/illustrated/README.md) includes a searchable index of the 134 viewpoints. Keep **illustrated-guide.html** beside **church-3d.html** or **church-360.html** and choose the matching tour format. The guide itself works offline.

## Examine the evidence

Open the [Edicule entrance](http://127.0.0.1:3000/#east-study) to compare seven photographs taken from 2008 to 2022. Try **Lamps and silverwork** with **ThreeRT light**. Drag the divider, then select two points. **See in 3D** carries the reading into the church. The [study guide](tour/bake/elevation/README.md) explains camera alignment, the two depth grids and the limits of these estimates.

Open the [south façade](http://127.0.0.1:3000/#portals-study) for five camera comparisons, the twin portals in 3D and an examination of the Immovable Ladder across four dates. Use the [façade guide](tour/bake/portals/README.md) to follow the photographic evidence. Both studies can open selected points in the evidence atlas.

[Step inside St Helena](http://127.0.0.1:3000/#st-helena?at=nw&detail=capital) to turn the carved capital in raking light. Switch to **Section** and slide the cut down a shaft. **Read diameter** measures the model. The coloured dots show where photographs and iPad LiDAR cover the stone. [Follow the same points into the evidence atlas](tour/bake/surveyRoom/README.md) or open a pair in the tour’s 3D ruler.

[Turn the arch of lamps](http://127.0.0.1:3000/#metalwork) above the Edicule entrance. Choose a frame or a hanging lamp, isolate it and change the light. **Compare** overlays a 2018 photograph on the interpretation. The [metalwork notes](tour/bake/elevation/METAL.md) explain the 13 photographic centre estimates and how to export the 36 parts to Blender.

[Inspect the lamps in the church](http://127.0.0.1:3000/#lamp-1). Move between five views with the square bracket keys. Switch between **5.1** and **2018 estimate** without moving the camera, then press G to inspect the lighting. In Settings, **Edicule lamps · 2018** also lets you walk around the fitted arch. Read [how the fittings were positioned and tested](tour/bake/fittings/README.md) before using measurements from this interpretation.

[Turn the carved doorway](http://127.0.0.1:3000/#doorway) between the Chapel of the Angel and the Tomb. Move the light across the winged head, then compare [the red cross and the crown](http://127.0.0.1:3000/#doorway?page=photos&view=angel23&layer=threert&pick=p0~p11) in the photographs and two renderings. The [cut through the opening](http://127.0.0.1:3000/#doorway?page=section&cut=1&mm=1200&pick=bt1200.0~bt1200.1) shows the two sightlines at 1.20 m. Choose two marks to measure, copy a view, save the readings or carry both points into the tour. See [methods, replay and checks](tour/bake/doorway/README.md).

[Measure the Edicule](http://127.0.0.1:3000/#survey?height=120&span=middle&layer=both&source=model) at 1.20 and 1.30 m above the chapel floor. Choose from 19 examples, place two points, or follow the changing opening under the carved door. Select a number to see the corresponding line and open it in the cutaway. The [plan ruler notes](tour/bake/sections/README.md) explain the drawing scales, 53 readings and limits on accuracy.

[Measured in photographs](http://127.0.0.1:3000/#measurements) compares the Stone of Unction, Chapel of Adam and Station of the Holy Women with nine matched 24-pass ThreeRT views. Each photograph uses the same JPEG as the camera study. Pick two landmarks or try a suggested pair. Compare the estimated length, horizontal distance and rise. Choose **See in 3D** to locate the points in the church, **Model** to compare the architectural references where available or **Photos** to return to the picture. [Measurements and checks](tour/bake/landmarks/README.md) explains the 330 available pairs and the sensitivity to individual cameras.

Use **Full model** to see all the reconstructed geometry from each photographic position. **Outlines** projects its edges over both pictures. **Surface ruler** finds the first visible surface at two selected pixels. Try **Check both landmarks** to see why a measurement to the near face of a finial can differ from a measurement to its centre. [Try the Stone of Unction](http://127.0.0.1:3000/#measurements?site=unction&a=0&b=1&view=0&mesh=1&edges=1&cells=).

[The Rotunda arcade](http://127.0.0.1:3000/supports.html) lets you turn ten columns and six piers, isolate a carved capital and measure the released geometry. Compare two shaft profiles with the restoration record or download the sections as CSV. See [sources and limits](atlas/supports/README.md).

[Beneath the Rotunda](http://127.0.0.1:3000/rotunda.html) aligns 13 photographs with the model. Each view has a full-geometry render and a 24-pass ThreeRT comparison. Compare the drum, oculus and Edicule, follow a shared feature across photographs and inspect both estimates of its position with the 3D ruler. [Read about the cameras and the limits of the measurements.](atlas/rotunda/README.md)

[Inspect the twenty arches](http://127.0.0.1:3000/#drum-18) at a virtual height inside the Rotunda. Select **5.1** or **Photo estimate** without moving the camera. Step between bays with the arrows or square brackets. Use **G** to inspect the lighting and **Esc** to return. In the local site, **Photos** opens that bay in section with the selected profile and the photograph already aligned. Enable **Rotunda arch study** in **Viewing options** to see the estimate elsewhere in the live tour. The original profile remains the default.

[Open the drum in section](http://127.0.0.1:3000/drum.html) to turn a three-bay segment, inspect its exterior or explore the full ring. Use **Compare 3D** to slide between the photograph and either wall profile in each of the 35 details. Select **Show evidence** to see which bays have depth estimates and which borrow the common profile. [Read about the measurements](atlas/drum/README.md).

The tour includes an [interactive evidence atlas](http://127.0.0.1:3000/atlas.html). Choose **Evidence atlas** in the menu for the current stop or open it from a ThreeRT comparison to keep your camera framing. Inspect 16 studies, 44 architectural drawings, 12 levels and plans, 45 hand-marked landmarks and up to 7,064,568 sample records. Compare observations with visible model surfaces and export measured spans. [Build and interpretation notes](atlas/README.md) explain coverage and limitations.

## Choose a route

| Guided route | Stops | Start |
| --- | ---: | --- |
| The essential tour | 13 | [South courtyard](http://127.0.0.1:3000/#courtyard?tour=guide) |
| Reading the architecture | 16 | [The two domes](http://127.0.0.1:3000/#roofscape?tour=architecture) |
| Chapels and communities | 8 | [Calvary](http://127.0.0.1:3000/#calvary?tour=chapels) |
| The northern chapels | 12 | [Mary Magdalene](http://127.0.0.1:3000/#magdalene?tour=north) |
| Inside the Edicule | 12 | [The shrine](http://127.0.0.1:3000/#edicule?tour=inside) |
| Below the church | 10 | [Eastern stair](http://127.0.0.1:3000/#eastern-stair?tour=below) |
| Under St Vartan | 9 | [St Vartan](http://127.0.0.1:3000/#vartan-gate?tour=excavations) |
| Through the Ethiopian chapels | 10 | [Chapel of St Michael](http://127.0.0.1:3000/#michael-door?tour=passage) |
| The bells and the two domes | 13 | [The two domes](http://127.0.0.1:3000/#roofscape?tour=sky) |
| Three chapels on the parvis | 18 | [The Greek chapels](http://127.0.0.1:3000/#greek-door?tour=western) |
| The rock of Calvary | 11 | [The stairs to Calvary](http://127.0.0.1:3000/#calvary-stairs?tour=golgotha) |
| Around the Rotunda | 5 | [The Station of the Holy Women](http://127.0.0.1:3000/#holy-women?tour=witnesses) |
| The choir and three chapels | 6 | [The centre of the choir](http://127.0.0.1:3000/#omphalos?tour=choir) |
| Along the north aisle | 9 | [The inlaid pavement](http://127.0.0.1:3000/#chapel-pavement?tour=inlays) |
| Above the chapels | 9 | [The northern roofs](http://127.0.0.1:3000/#north-roofs?tour=terraces) |
| The complete visit | 33 | [The two domes](http://127.0.0.1:3000/#roofscape?tour=complete) |

On the 3D tour, open an itinerary to see its travel time. **Skip** takes you straight to the selected stop and starts the guide. Turn off **Extended routes** for shorter visits or choose **Reduce motion** to jump between stops. Fourteen itineraries now have continuous camera paths. The two exceptions use fades at the gallery and excavations. See [guided movement and Blender cameras](tour/bake/CONNECTIONS.md) for checks and export instructions.

All 134 stops now belong to a route. The five additional tours bring 96 close-ups to the 32 places previously available only as individual stops. Try [the striped cupola](http://127.0.0.1:3000/#cupola?tour=terraces&at=7.5). Press **I** to compare the 2007 photograph with the model. Choose the next detail and open the 2010 photograph to see the difference.

The last route connects the 33 voiced stops. Other routes include silent, timed readings. Press play on a direct link to start audio. The guide uses synthesised English narration. Select a line in the transcript to hear or read it from the timing of that line. Select an image marker for more detail.

To pick up the same tour later, open the stop notes and choose **Save this place**. Use the main menu or Guided tours to return or remove it. One saved place stays on this device. Your browser may limit storage to the current visit. **Copy link** includes the stop, tour, elapsed time and any change in lighting or exposure. For example, [this link starts just over five seconds into the first stop](http://127.0.0.1:3000/#courtyard?tour=guide&at=5.159). In the offline HTML, copying returns a fragment for that local file. Nothing is sent to a server.

Drag to look around. Use the walking controls or WASD to move. The route across the upper gallery and some stair connections are virtual. The accessible eye height is a viewing option and makes no claim about physical access to the church.

| Key | Action | Key | Action |
| --- | --- | --- | --- |
| Space | Begin, play, pause or resume | [ and ] | Previous or next stop |
| P | Open the plan | T | Measure on the model |
| V | Look around in 360° | I | Inspect the current detail |
| L | Toggle landmarks | C | Toggle captions |
| G | Light study | + and − | Zoom |
| M | Sound | H | Help |
| R | Reset the view | F | Full screen |

Compare the [entrance depths](http://127.0.0.1:3000/#facade), [low doorway](http://127.0.0.1:3000/#lowdoor), [marble and timber studies](http://127.0.0.1:3000/#carvings), [Rotunda arcade](http://127.0.0.1:3000/#arcade), [St Helena survey](http://127.0.0.1:3000/#helena), [floor and vault drawings](http://127.0.0.1:3000/#survey) and [dimension register](http://127.0.0.1:3000/#dimensions). Try a [longitudinal section through the Edicule](http://127.0.0.1:3000/#cutaway-lengthwise) or [stand in the burial chamber](http://127.0.0.1:3000/#panorama-tomb).

Search [all 134 places](http://127.0.0.1:3000/#places) or [find Golgotha](http://127.0.0.1:3000/#places?q=Golgotha). Read the [1914 drawings](http://127.0.0.1:3000/#drawings), [look inside the excavations](http://127.0.0.1:3000/#excavation) or inspect [two overlapping scans](http://127.0.0.1:3000/#traces). The photo studies compare [the historic fabric](http://127.0.0.1:3000/#then-and-now), [the skyline](http://127.0.0.1:3000/#skyline) and [the western chapels](http://127.0.0.1:3000/#chapel-views). The [camera positions and reconstructed points](http://127.0.0.1:3000/#chapel-points) can be studied from different angles and downloaded.

The opening and guided views work during the 3D download. Low power mode limits loaded detail. Browsers with hardware WebGL 2 can draw the fine geometry directly. On software graphics the viewer uses a WebAssembly renderer, with pre-rendered views at the stops. Fixed views, the plan and the gallery still work if a device cannot initialise the 3D scene. For large offline files use a 64-bit browser with ample memory.

## Explore the light

Try the [entrance by lamplight](http://127.0.0.1:3000/#courtyard?light=lamps), [St James at low sun](http://127.0.0.1:3000/#saint-james?light=sun) or [the Tomb at a lower exposure](http://127.0.0.1:3000/#tomb?tour=inside&light=lamps&ev=-0.4). In the interactive model, press **G** to change the light or save a PNG with its camera details and credits. Choose **Inspect** to zoom and pan. The lighting follows the camera through the exterior, interior and sections. Still photographs and the prerecorded 360° panoramas retain their original light.

**Render with ThreeRT** traces rays through the current view. Start with **CPU preview** for a single image on a device without WebGPU. The processor uses extra battery power and memory. On a compatible WebGPU desktop try **Quick preview**. **Refine the tour when I stop** runs the compact renderer only when you pause at a view. The largest optional still uses a 3,840-pixel long side and up to 64 passes. The 64-pass 4K still and automatic refinement require hardware WebGPU and a compatible browser on HTTPS or localhost. Supported desktops without WebGPU can use **CPU 4K still** for a 16-pass image. This can take hours. You can save the first pass while the rest renders. Rendering times and memory use vary widely. See the [graphics guide](tour/rt/README.md) for limits, software versions and reproduction steps.

[Second bounce](tour/rt/reflected/README.md) adds a further reflected or diffuse path and close shadows. Finish a Standard preview, select Second bounce and render again to compare the same lens. The option works in the interior, aerial views, exterior and sections. The default light is unchanged.

Open [nine finished comparisons](http://127.0.0.1:3000/#threert) on a device without WebGPU. Inspect the silver in [the burial chamber](http://127.0.0.1:3000/#threert-tomb) and the light at the top of [the Rotunda](http://127.0.0.1:3000/#threert-rotunda). Use **Copy link** to share the position of the divider and the magnified detail, as in this [close view of the domes](http://127.0.0.1:3000/#threert-roofscape?split=24&zoom=1.63&x=0.54908&y=0.57975). [The parvis at night](http://127.0.0.1:3000/#parvis-night) compares the model with a photograph and shows how individual points were aligned. The lighting is interpretive.

## What is in the archive

- `tour/dist` holds the ready-to-serve version, including geometry, photos, fonts, audio and material maps. Publish this folder alone. The local server provides compressed text and audio byte ranges. A static server must deliver the precompressed `.bin` packets intact.
- `tour/model` contains the editable architecture. The origin lies on the Rotunda axis. Units are metres. Positive Y is up. Positive X runs toward the sanctuary and positive Z toward the entrance court. See `measures.mjs` for the shrine frame and drawing registration.
- `tour/src` contains the viewer, walking surfaces, camera paths, 360° controls, reference records and captions. Start with `stops.mjs`, `sphereStops.mjs`, `cues.mjs`, `navigation.mjs` and `studio.js`. Additional readings are in the guide modules. `details.json` contains the anchors used for close views.
- `tour/bake` contains the lighting and geometry pipeline, offline packers, panorama renderer, WebAssembly source and export tools. The processed model is supplied. The large intermediate arrays can be regenerated.
- `tour/rt` holds the pinned ThreeRT sources used here, bindings, licence notices, image checksums, camera fit and optional render tools. See [Lighting the church](tour/rt/README.md).
- `tests` contains browser checks and the still-image renderer. `research` contains the extra camera inputs used to render comparison images. Larger point sets and scan verification files are separate companion archives.
- `SHA256SUMS` lists every original file except the manifest. To check the extracted copy on Linux before making changes, run `sha256sum --check --quiet SHA256SUMS` from this directory.

## Edit the interface and create an offline edition

Use a working copy. The packaged asset list saves space by storing files shared by the source and site once. The restore command copies them from `dist/data` into `assets` and preserves existing files. Restore before replacing the prebuilt site. The build uses the existing geometry packets. Keep `dist/data` in place unless doing the full geometry build below.

```sh
cd tour
node restore-assets.mjs
npm ci
npm run build
node bake/integrity.mjs
python3 rt/check.py
node rt/cameras.mjs all
node bake/comparisons.mjs ../threert.html
node bake/standalone.mjs ../church.html ../site
```

After adding or replacing photographs in the source register, run `node bake/thumbs.mjs` with ImageMagick 7 before rebuilding the site. The build checks for missing references and thumbnails.

The published site uses 3,328 × 1,664 panoramas and occupies 900,871,988 bytes. The gallery and geometry retain their full detail. To regenerate the full panorama set, see the rendering instructions below.

The packer writes the self-contained HTML and optionally writes the files needed for hosting into a new directory. Omit the final argument for HTML only. The site directory must not already exist. For compact downloads install ImageMagick 7 and run from `tour`

```sh
node bake/gallery.mjs ../gallery-small
node bake/pocket.mjs ../church-360.html ../panorama-cache
GALLERY_DIR=../gallery-small PANORAMA_DIR=../panorama-cache node bake/standalone.mjs ../church-small.html
```

## Edit the building

The following shell examples assume Linux, Node 24, npm 11, GCC with C++17 and OpenMP, Embree 4 headers and `libembree4.so.4`, `libwebp.so.7` and ImageMagick 7. Use a 64-bit system with at least 16 GB RAM and several GB free on disk. Set `EMBREE_INCLUDE` to the directory containing `embree4/rtcore.h`. A compiled WebAssembly renderer is included. To recompile it, install LLVM 19 with Clang and wasm-ld and run `LLVMROOT=/usr sh bake/wasm.sh`.

Run the steps from `tour` after restoring assets and installing dependencies. These steps replace lighting, motion geometry, details and model packets. Lower the 272 lighting samples per point for an exploratory pass. Render the final lights before regenerating the panoramas.

```sh
set -e
export EMBREE_INCLUDE=/usr/include OMP_NUM_THREADS=3
unset MOVEMENT ENRICHED BUILD_DIR
sh bake/compile.sh
npm run mesh
./bake/visible 208
node bake/sampling.mjs bake/guided
./bake/coverage bake/guided
node bake/refine.mjs bake/guided bake/walk
export MOVEMENT=bake/walk
node bake/sampling.mjs bake/tuned
./bake/coverage bake/tuned
./bake/light 272
node bake/surfaces.mjs bake/tuned bake/stroll
export MOVEMENT=bake/stroll
INTERVAL=336 node bake/sampling.mjs bake/travel
./bake/coverage bake/travel
node bake/enrich.mjs bake/travel
export ENRICHED=bake/stroll-rich
node --max-old-space-size=8640 bake/pack.mjs
./bake/daylight bake/daylight.raw
./bake/parvis bake/parvis.raw
node bake/daylight.mjs
node bake/details.mjs
npm run build
node bake/integrity.mjs
node bake/decode-check.mjs bake/browser5
node bake/cameras.mjs
node bake/capture.mjs
```

Revisit `bake/details.txt` if an architectural edit moves an object or changes a sightline. Its anchor coordinates are measured in a 450 × 300 reference view. Regenerate the registration, overlays, floor plans and numerical studies separately if a surface, route, scale or calibration changes. Some auxiliary image-processing tools refer to the research workspace. The main build uses processed material inputs so those tools are optional.

Review the [registered comparisons](tour/rt/plates/README.md) and [night-time camera](tour/rt/reference/README.md) after geometry edits. The release hashes describe the supplied build. Re-render affected views before packaging a revision.

### Stills and panoramas

The publication renderer uses the same camera matrices as the visit. It traces through the full scene, including geometry outside the camera frustum that can cast shadows. Run these commands from `tour` after the previous block. Render to a clean work directory and inspect the results before installing them. The full pass is computationally intensive. To generate a quick proof replace `--covers --tour` with a stop ID such as `saint-helena`, use one sample and add a final argument of 720 for the width. The installation step below expects all 136 frames and all 134 panoramas.

```sh
mkdir -p bake/prints bake/spheres
node bake/stills.mjs --covers --tour > bake/publication-new.plates
Q=94 ./bake/plates bake/publication-new.plates bake/prints 12
node bake/spherical.mjs
Q=92 ./bake/spherical bake/spheres 5120 8 $(node --input-type=module -e "import {spheres} from './src/sphereStops.mjs';console.log(spheres.join(' '))")
node bake/install-views.mjs bake/prints bake/spheres --install
sh bake/opening.sh
npm run build
```

The small opening images are created with ImageMagick 7. The hosted viewer loads the first image for the current orientation, then replaces it with the larger one at the same angle. Stop links request their own picture immediately. Offline editions use the embedded full-size images.

Use `node bake/install-views.mjs bake/prints bake/spheres` to check the inputs without changing assets. The files `bake/publication.plates`, `bake/finalstudy.plates` and `bake/survey.plates` preserve the original camera rows. The latter two sets use separate framing and some study graphics are made from multiple layers. Keep the shipped study graphics until their registration has been checked against any new model.

### Export to Blender or a glTF viewer

The original 5.1 companion file `church-model.zip` contains the prepared GLB, cameras, scripts, speech, subtitles and eleven itineraries. The current export adds five itineraries and the new readings. To export a fresh copy after the mesh and lighting steps, use NumPy and Pillow. The following optional Blender command creates a new file with a camera moving through the low opening. Use an unused output name.

```sh
node bake/transfer.mjs
python bake/transfer.py
python bake/tour_sequence.py --metadata bake/export
python bake/tour_sequence.py --metadata bake/export --tour guide --srt ../guide.srt
blender --background --factory-startup --python bake/prepare_blender.py -- --file bake/export/church.glb --metadata bake/export --visit chapel-of-the-angel --to tomb --save ../inside.blend
```

The default export uses embedded textures and baked colours with `KHR_materials_unlit`. Use `python bake/transfer.py --relight --out bake/export/relight.glb` for an experimental version with editable illumination. See `bake/transfer.py --help` for zone and draft options. The GLB excludes the interactive HTML interface and recorded audio. Use `--tour guide` instead of the stop pair to assemble the 13-stop introduction with its sequencer audio, captions and cuts. Add `--seated` for the lower viewpoint. The camera script reads the MP3s and captions from the export folder. See [the Blender instructions](MODEL.md).

## Browser checks

Run `python tests/elevation.py chromium` and `python tests/portals.py chromium` from the repository root to check the entrance studies, lighting switches, measurements, exports and return links. Both accept `webkit` in place of `chromium`. The [Edicule](tour/bake/elevation/README.md) and [south façade](tour/bake/portals/README.md) guides explain how to reproduce the geometric comparisons and portable HTML files.

[Doorway checks](tour/bake/doorway/README.md#verify-or-build-an-offline-copy) cover six photo registrations, marks saved in different views, transfers to the 3D ruler, links between both studies and the offline worker fallback.

The [movement comparison](tour/bake/MOVEMENT.md) tests both rendering levels against the original model, including all 19 visibility regions. Run `node bake/movement.mjs` from `tour` and `python tests/movement.py` from the project root.

Run `python tests/readings.py` from the repository root to exercise all five additional routes, including the 360° controls. Set `EXHAUSTIVE=1` to open all 96 photographs. To check an original 5.1 offline download with `tests/offline.py`, set `EXPECTED_TOURS=11`.

Use Python 3.11 or later, Playwright, Pillow, NumPy and a local Chromium executable. Set `CHROMIUM` if needed. Run the following checks from the project root after installing the dependencies and restoring assets. Each test either intercepts local file requests or starts a temporary loopback server. The offline example assumes the full HTML was generated at the path above.

```sh
python tests/host4.py
python tests/arrival51.py
NO_GL=1 MBPS=20 python tests/entry4.py
python tests/guide.py
python tests/bookmarks5.py
python tests/lightLinks51.py
python tests/lightStudy5.py
python tests/parvis5.py
python tests/proofs51.py
python tests/processor51.py
python tests/studyCrop51.py
python tour/rt/portable/compare.py --reference
SOLO=threert.html python tests/proofs51.py
python tests/noaudio4.py
python tests/voicetest4.py chromium
python tests/pixels4.py chromium
python tests/maptest.py
python tests/compactPlan4.py
python tests/keys4.py
python tests/frames4.py
for tour in guide architecture chapels north inside below excavations passage sky western complete
do
  ROUTE="$tour" NO_SHOTS=1 python tests/route3.py
done
python tests/ruler4.py
python tests/room4.py
python tests/panCheck.py
FINAL_CHECK=1 python tests/places5.py
FINAL_CHECK=1 python tests/panTour5.py
CHECK_EXIT=1 python tests/chapelViews5.py
ALL_IMAGES=1 python tests/networks5.py
python tests/traces5.py
python tests/flight5.py
python tests/skyline5.py
python tests/excavation5.py
python tests/western5.py
python tests/epochs5.py
python tests/drawings5.py
PHONE=church-360.html python tests/panCheck.py
EXTENDED=1 RT_CPU=1 python tests/offline.py church.html
python tests/embedded4.py church.html
python tests/embedded4.py church-small.html --compact gallery-small
python tests/embedded4.py church-360.html --phone panorama-cache
```

Use [local ray tracing](tour/rt/portable/README.md) to test the CPU renderer or compare a frame with WebGPU. On an eligible WebGPU workstation, `python tests/threeRT5.py` exercises the browser renderer. Two optional checks for a controlled test system use `LAB_GPU=1 python tests/threeRT5.py` and `LAB_GPU=1 python tests/refine5.py`. They simulate desktop eligibility and use very small test frames on software WebGPU. This setting belongs only to the automated tests. The tour checks actual adapter support.

For the cross-browser tests, install the Playwright browsers and host libraries first. The audio tests need an available audio output. In a headless environment a private virtual output is sufficient.

```sh
python -m playwright install firefox webkit
python tests/browsers4.py firefox webkit
python tests/pixels4.py firefox webkit
python tests/voicetest4.py firefox webkit
```

The optional accessibility checks use axe-core. These checks cover a subset of keyboard and screen reader behaviour. They do not certify accessibility. Install the test dependency in the tests folder.

```sh
npm install --prefix tests --ignore-scripts --no-audit --no-fund axe-core@4.10.3
STRICT=1 python tests/access5.py
STRICT=1 SIZE=390x844 python tests/access5.py
```

## Design references

[Meshy’s ThreeRT](https://github.com/meshy-dev/ThreeRT) provides the optional WebGPU renderer, the compact triangle hierarchy and shader libraries used for stationary views. See the [graphics guide](tour/rt/README.md) and [licence notices](tour/rt/THIRD-PARTY-RT.txt).

[Edinburgh Through the Lens](https://github.com/w1379/Edinburgh-Through-the-Lens) informed the photographic comparisons and source register. [Cinematic Deck](https://github.com/romanticamaj/cinematic-deck) informed the stop list, direct links and manual guide controls. The walking and detail settings draw on ideas from [Tokyo Platform](https://github.com/norio/tokyo-platform) and [H2O](https://github.com/t9t9/H2O). [Cinematic City](https://github.com/Prithvi-Web/cinematic-city-blender) and [nanolize](https://github.com/NVlabs/nanolize) were references for separate architectural components and repeated visual review. [Astra Games](https://astra-games.ycombinator.com/) supplied examples of browser navigation. [Google GNM](https://github.com/google/GNM) was reviewed and left out because it addresses human anatomy. The model’s dimensions come from the sources listed in the study panels.

## Rights and interpretation

This model brings together surveys, drawings, mobile scans and photographs from several dates. Dimensions describe a reconstruction. It is unsuitable for construction, field surveying, conservation decisions or planning physical access. The model combines recorded details with inferred surfaces, furnishings, lighting and city context. Refer to the source register and individual study notes before quoting a measurement.

The original repository includes an [MIT licence](LICENSE) for its software. Photographs, scans, art, derivatives, fonts and third-party code retain their individual terms. Retain the in-app credits, photograph links, applicable licences and share-alike conditions. See [the register](tour/src/library.js), [photo credits](tour/src/photos.json), [component licences](tour/src/licenses.json) and [the source index](http://127.0.0.1:3000/#studies). The map footprints in `tour/dist/data/quarter.json` are derived from © OpenStreetMap contributors under ODbL. See [OpenStreetMap copyright](https://www.openstreetmap.org/copyright).
