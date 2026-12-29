# Church of the Holy Sepulchre · Sacred Atlas

**Fourth edition · 29 December 2026 · Jerusalem**

Walk through the south entrance, visit both chambers of the Edicule, look down from the Rotunda gallery and follow the stairways to St Helena. The tour includes 86 viewpoints, 33 full panoramas, seven guided routes, a floor plan with seven levels and 564 photographic references. [HANDOFF.md](HANDOFF.md) describes the evidence, measurements and known limitations.

![The domes and surrounding buildings of the church in the model](tour/dist/data/views/roofscape.webp)

[Open the tour on GitHub Pages](https://shmuel310.github.io/Holy-Sepulchre/)

## Start the tour

Clone this repository or extract the archive. Open a terminal in the directory containing this README. With [Node.js 24](https://nodejs.org/) installed, run

```sh
node tour/serve.mjs
```

Open [the church](http://127.0.0.1:3000/), [the list of tours](http://127.0.0.1:3000/#tours) or [the 360° collection](http://127.0.0.1:3000/#panoramas). The server listens on this computer only. To change ports, set `PORT`. Stop it with Ctrl+C. All files needed for the visit are local. Only links to outside publications, credits and source photographs need internet access. A prebuilt copy is in `tour/dist`. The site does not require an npm installation to run.

For a visit without a server, open a separately supplied single-file HTML in a current browser. The full and compact editions contain identical 3D surfaces. The latter uses smaller images in the photo gallery. The smaller 360° edition moves between fixed viewpoints. Choose the hosted version on a phone if the operating system treats downloaded HTML as a text file or disables scripts in its file preview.

## Choose a route

| Guided route | Stops | Start |
| --- | ---: | --- |
| The essential tour | 13 | [South courtyard](http://127.0.0.1:3000/#courtyard?tour=guide) |
| Reading the architecture | 16 | [The two domes](http://127.0.0.1:3000/#roofscape?tour=architecture) |
| Chapels and communities | 8 | [Calvary](http://127.0.0.1:3000/#calvary?tour=chapels) |
| The northern chapels | 12 | [Mary Magdalene](http://127.0.0.1:3000/#magdalene?tour=north) |
| Inside the Edicule | 12 | [The shrine](http://127.0.0.1:3000/#edicule?tour=inside) |
| Below the church | 10 | [Eastern stair](http://127.0.0.1:3000/#eastern-stair?tour=below) |
| The complete visit | 33 | [The two domes](http://127.0.0.1:3000/#roofscape?tour=complete) |

The last route connects the 33 voiced stops. Other routes include silent, timed readings. Press play on a direct link to start audio. The guide uses synthesised English narration. Select a transcript line to replay it. Click an image marker to learn about a detail.

Drag to look around. Use the walking controls or WASD to move. The route across the upper gallery and some stair connections are virtual. The accessible eye height is a viewing option and makes no claim about physical access to the church.

| Key | Action | Key | Action |
| --- | --- | --- | --- |
| Space | Begin, play, pause or resume | [ and ] | Previous or next stop |
| P | Open the plan | T | Measure on the model |
| V | Look around in 360° | I | Inspect the current detail |
| L | Toggle landmarks | C | Toggle captions |
| M | Sound | H | Help |
| R | Reset the view | F | Full screen |

Compare the [entrance depths](http://127.0.0.1:3000/#facade), [low doorway](http://127.0.0.1:3000/#lowdoor), [marble and timber studies](http://127.0.0.1:3000/#carvings), [Rotunda arcade](http://127.0.0.1:3000/#arcade), [St Helena survey](http://127.0.0.1:3000/#helena), [floor and vault drawings](http://127.0.0.1:3000/#survey) and [dimension register](http://127.0.0.1:3000/#dimensions). Try a [longitudinal section through the Edicule](http://127.0.0.1:3000/#cutaway-lengthwise) or [stand in the burial chamber](http://127.0.0.1:3000/#panorama-tomb).

The opening and guided views work during the 3D download. Low power mode limits loaded detail. Browsers with hardware WebGL 2 can draw the fine geometry directly. On software graphics the viewer uses a WebAssembly renderer, with pre-rendered views at the stops. Fixed views, the plan and the gallery still work if a device cannot initialise the 3D scene. For large offline files use a 64-bit browser with ample memory.

## What is in the archive

- `tour/dist` holds the ready-to-serve version, including geometry, photos, fonts, audio and material maps. Publish this folder alone. The local server provides compressed text and audio byte ranges. A static server must deliver the precompressed `.bin` packets intact.
- `tour/model` contains the editable architecture. The origin lies on the Rotunda axis. Units are metres. Positive Y is up. Positive X runs toward the sanctuary and positive Z toward the entrance court. See `measures.mjs` for the shrine frame and drawing registration.
- `tour/src` contains the viewer, walking surfaces, camera paths, 360° controls, reference records and captions. Start with `stops.mjs`, `sphereStops.mjs`, `cues.mjs`, `navigation.mjs` and `studio.js`. Additional readings are in the guide modules. `details.json` contains the anchors used for close views.
- `tour/bake` contains the lighting and geometry pipeline, offline packers, panorama renderer, WebAssembly source and export tools. The processed model is supplied. The large intermediate arrays can be regenerated.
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
node bake/standalone.mjs ../church.html ../site
```

After adding or replacing photographs in the source register, run `node bake/thumbs.mjs` with ImageMagick 7 before rebuilding the site. The build checks for missing references and thumbnails.

The packer writes the self-contained HTML and optionally writes the files needed for hosting into a new directory. Omit the final argument for HTML only. The site directory must not already exist. For compact downloads install ImageMagick 7 and run from `tour`

```sh
node bake/gallery.mjs ../gallery-small
GALLERY_DIR=../gallery-small node bake/standalone.mjs ../church-small.html
node bake/pocket.mjs ../church-360.html ../panorama-cache
```

## Edit the building

The following shell examples assume Linux, Node 24, npm 11, GCC with C++17 and OpenMP, Embree 4 headers and `libembree4.so.4`, `libwebp.so.7` and ImageMagick 7. Use a 64-bit system with at least 16 GB RAM and several GB free on disk. Set `EMBREE_INCLUDE` to the directory containing `embree4/rtcore.h`. A compiled WebAssembly renderer is included. To recompile it, install LLVM 19 with Clang and wasm-ld and run `LLVMROOT=/usr sh bake/wasm.sh`.

Run the steps from `tour` after restoring assets and installing dependencies. These steps replace lighting, motion geometry, details and model packets. Lower the 182 lighting samples per point for an exploratory pass. Render the final lights before regenerating the panoramas.

```sh
set -e
export EMBREE_INCLUDE=/usr/include OMP_NUM_THREADS=3
unset MOVEMENT ENRICHED BUILD_DIR
sh bake/compile.sh
npm run mesh
./bake/visible 172
node bake/sampling.mjs bake/guided
./bake/coverage bake/guided
node bake/refine.mjs bake/guided bake/walk
export MOVEMENT=bake/walk
node bake/sampling.mjs bake/tuned
./bake/coverage bake/tuned
./bake/light 182
node bake/surfaces.mjs bake/tuned bake/stroll
export MOVEMENT=bake/stroll
node bake/sampling.mjs bake/travel
./bake/coverage bake/travel
node bake/enrich.mjs bake/travel
node --max-old-space-size=8640 bake/pack.mjs
node bake/details.mjs
npm run build
node bake/integrity.mjs
node bake/decode-check.mjs
node bake/cameras.mjs
node bake/capture.mjs
```

Revisit `bake/details.txt` if an architectural edit moves an object or changes a sightline. Its anchor coordinates are measured in a 450 × 300 reference view. Regenerate the registration, overlays, floor plans and numerical studies separately if a surface, route, scale or calibration changes. Some auxiliary image-processing tools refer to the research workspace. The main build uses processed material inputs so those tools are optional.

### Stills and panoramas

Use Python 3 with Playwright and Pillow, Chromium and ImageMagick. Set `CHROMIUM` if your executable is outside `/usr/bin/chromium`. Run these commands from `tour` after the previous block. The named output folder caches finished stills. Pick a fresh folder after changes. To update a single view, replace `--plates --tour` with its stop ID. The full pass is computationally intensive.

```sh
node bake/spherical.mjs
Q=91 ./bake/spherical assets/panoramas 5120 4 $(node --input-type=module -e "import {spheres} from './src/sphereStops.mjs';console.log(spheres.join(' '))")
cd ..
INSTALL=1 OUT=tests/rendered python tests/plates4.py --plates --tour
cd tour
node bake/postcards.mjs assets
npm run build
```

### Export to Blender or a glTF viewer

The companion file `church-model.zip` contains the prepared GLB and cameras. To export a fresh copy after the mesh and lighting steps, use NumPy and Pillow. The following optional Blender command creates a new file with a camera moving through the low opening. Use an unused output name.

```sh
node bake/transfer.mjs
python bake/transfer.py
blender --background --factory-startup --python bake/prepare_blender.py -- --file bake/export/church.glb --metadata bake/export --visit chapel-of-the-angel --to tomb --save ../inside.blend
```

The default export uses embedded textures and baked colours with `KHR_materials_unlit`. Use `python bake/transfer.py --relight --out bake/export/relight.glb` for an experimental version with editable illumination. See `bake/transfer.py --help` for zone and draft options. The GLB excludes the interactive HTML interface and recorded audio.

## Browser checks

From the project root after installing the dependencies, the following commands exercise representative features. Each test either intercepts local file requests or starts a temporary loopback server. The offline example assumes the full HTML was generated at the path above.

```sh
python tests/host4.py
python tests/guide.py
python tests/noaudio4.py
python tests/voicetest4.py chromium
python tests/pixels4.py chromium
python tests/maptest.py
python tests/compactPlan4.py
python tests/keys4.py
python tests/frames4.py
for tour in guide architecture chapels north inside below complete
do
  ROUTE="$tour" NO_SHOTS=1 python tests/route3.py
done
python tests/ruler4.py
python tests/room4.py
python tests/panCheck.py
PHONE=church-360.html python tests/panCheck.py
EXTENDED=1 python tests/offline.py church.html
python tests/embedded4.py church.html
python tests/embedded4.py church-small.html --compact gallery-small
python tests/embedded4.py church-360.html --phone panorama-cache
```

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
STRICT=1 python tests/access4.py
STRICT=1 SIZE=390x844 python tests/access4.py
```

## Design references

[Edinburgh Through the Lens](https://github.com/w1379/Edinburgh-Through-the-Lens) informed the photographic comparisons and source register. [Cinematic Deck](https://github.com/romanticamaj/cinematic-deck) informed the stop list, direct links and manual guide controls. The walking and detail settings draw on ideas from [Tokyo Platform](https://github.com/norio/tokyo-platform) and [H2O](https://github.com/t9t9/H2O). [Cinematic City](https://github.com/Prithvi-Web/cinematic-city-blender) and [nanolize](https://github.com/NVlabs/nanolize) were references for separate architectural components and repeated visual review. [Astra Games](https://astra-games.ycombinator.com/) supplied examples of browser navigation. [Google GNM](https://github.com/google/GNM) was reviewed and left out because it addresses human anatomy. The model’s dimensions come from the sources listed in the study panels.

## Rights and interpretation

This model brings together surveys, drawings, mobile scans and photographs from several dates. Dimensions describe a reconstruction. It is unsuitable for construction, field surveying, conservation decisions or planning physical access. The model combines recorded details with inferred surfaces, furnishings, lighting and city context. Refer to the source register and individual study notes before quoting a measurement.

The original repository includes an [MIT licence](LICENSE) for its software. Photographs, scans, art, derivatives, fonts and third-party code retain their individual terms. Retain the in-app credits, photograph links, applicable licences and share-alike conditions. See [the register](tour/src/library.js), [photo credits](tour/src/photos.json), [component licences](tour/src/licenses.json) and [the source index](http://127.0.0.1:3000/#studies). The map footprints in `tour/dist/data/quarter.json` are derived from © OpenStreetMap contributors under ODbL. See [OpenStreetMap copyright](https://www.openstreetmap.org/copyright).
