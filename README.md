# Church of the Holy Sepulchre · Sacred Atlas

Explore the church in Jerusalem from the rooftops to the burial chamber. The interactive 3D tour includes 67 viewpoints, five guided routes, 30 narrated stops with captions, a floor plan and 525 reference photographs.

![The domes and surrounding buildings of the Church of the Holy Sepulchre in the 3D model](tour/dist/data/views/roofscape.webp)

## Start the tour

The prebuilt site includes its own geometry, photos, fonts and audio. With Git and Node.js 24 installed, run

```sh
git clone https://github.com/shmuel310/Holy-Sepulchre.git
cd Holy-Sepulchre
node tour/serve.mjs
```

Open [the tour](http://127.0.0.1:3000/) or [choose an itinerary](http://127.0.0.1:3000/#tours). The local server requires no npm installation. Set `PORT` to use a different port. Press Ctrl+C to stop it. For another static host, serve the contents of [tour/dist](tour/dist) over HTTP or HTTPS.

Drag to look around. Walk with **W A S D** or the on-screen joystick. Press **P** for the plan, **C** for captions and **H** for help. Fixed views are available on devices that cannot render the full scene.

| Guided visit | Stops | Start on the local server |
| --- | ---: | --- |
| The essential tour | 13 | [South courtyard](http://127.0.0.1:3000/#courtyard?tour=guide) |
| Reading the architecture | 9 | [The two domes](http://127.0.0.1:3000/#roofscape?tour=architecture) |
| Chapels and communities | 8 | [Calvary](http://127.0.0.1:3000/#calvary?tour=chapels) |
| The northern chapels | 12 | [Mary Magdalene](http://127.0.0.1:3000/#magdalene?tour=north) |
| The complete visit | 30 | [Roofscape](http://127.0.0.1:3000/#roofscape?tour=complete) |

| South courtyard | The Edicule | St Helena |
| --- | --- | --- |
| ![South courtyard](tour/dist/data/views/courtyard.webp) | ![The Edicule](tour/dist/data/views/edicule.webp) | ![Chapel of St Helena](tour/dist/data/views/saint-helena.webp) |

## Evidence and scope

This interpretive reconstruction draws on historic surveys and photographs. Its ruler measures distances in the model. Independent survey control for the entire church is unavailable. The two entrance studies check consistency with photographs at those sites only.

- [Edition 3 notes and outstanding work](HANDOFF.md)
- [Entrance studies and interactive measurement report](studies/entrances/README.md)
- [Edicule doorway research](studies/edicule/README.md) contains provisional samples kept separate from the released geometry.

## Export a single offline HTML file

From the repository root, use the prebuilt site to create the full offline tour with Node alone.

```sh
cd tour
node bake/standalone.mjs ../holy-sepulchre.html
```

The result is about 609 MiB. To reduce the reference photos while keeping the same geometry and audio, run the following from `tour` with ImageMagick 7 installed. The compact file is about 317 MiB.

```sh
node bake/gallery.mjs ../gallery-small
GALLERY_DIR=../gallery-small node bake/standalone.mjs ../holy-sepulchre-small.html
```

## Project structure

- `tour/dist` contains the tested site. Serve this directory alone for the prebuilt tour. All 3D packets, narration, photographs, fonts and UI files are local.
- `tour/model` contains the architectural modelling code. The local origin is at the Rotunda axis. Lengths are in metres. Positive Y points up, positive X along the long axis toward the sanctuary and positive Z toward the entrance court. See `measures.mjs` for the inner shrine's local frame and plan coordinates.
- `tour/src` contains the viewer, camera paths, walking surfaces, captions, route definitions, records of the sources and uncertainty, and the photograph register. The preset viewpoints are in `stops.mjs`. The extra spoken stops are in `northGuide.mjs`.
- `tour/bake` contains the model compiler, movement optimisation, light calculation, reference checks, WebAssembly renderer source and offline packer. The processed geometry in `dist/data` is ready to run.
- `tests` contains local browser tests. `studies` contains the two separate research packages and verification scripts.
- `SHA256SUMS` covers the edition 3 site. From the root on Linux, run `sha256sum --check --quiet SHA256SUMS` to check the published bytes before editing.

## Edit the viewer

From the repository root, use Node 24 and npm 11. First restore the editable copies of the materials shared with the prebuilt site. The restore command leaves existing edits intact.

```sh
cd tour
node restore-assets.mjs
npm ci
npm run build
node bake/integrity.mjs
```

The browser build uses Three.js, meshoptimizer and esbuild. It reuses the compiled geometry. After saving changes, rerun the offline export if you need an updated HTML file.

## Edit the architecture

Geometry, lighting, movement meshes and stills have separate build steps. The JS source is the editable model. A GLB is not included. The full pipeline was developed on x86-64 Linux with Node 24, g++ with OpenMP, Embree 4 headers and libembree4.so.4, libwebp.so.7 and ImageMagick 7. It needs several GB of memory and disk space. Set EMBREE_INCLUDE to the directory that contains embree4/rtcore.h. The precompiled WebAssembly renderer is included. Rebuilding it is optional and requires clang and wasm-ld.

From tour, after restoring assets and installing the npm dependencies, a typical geometry rebuild uses the commands below. The lighting sample count can be lowered during development. The output files in bake and dist are replaced. Run this on a copy.

```sh
export EMBREE_INCLUDE=/usr/include
sh bake/compile.sh
npm run mesh
./bake/visible 172
./bake/light 150
node bake/sampling.mjs bake/guided
./bake/coverage bake/guided
node bake/refine.mjs bake/guided bake/walk
export MOVEMENT=bake/walk
node bake/pack.mjs
npm run build
node bake/integrity.mjs
node bake/decode-check.mjs
node bake/cameras.mjs
node bake/capture.mjs
```

The high-resolution preset stills and contact sheet already match the included model. After a geometry change, render the affected views again. From the repository root with Python Playwright, Chromium, ImageMagick and Node available, use the following example. The capture test loads the local development files, including render.html and shoot.js, through Playwright. The CHROMIUM variable can select your browser executable.

```sh
W=1500 H=1000 SS=2 Q=90 OUT=tour/assets/views python tests/capture.py chapel-of-the-angel tomb
cd tour
npm run covers
npm run build
node bake/standalone.mjs ../updated.html
```

Update plan images, reference overlays and any measurements affected by edits separately. Some auxiliary material-generation and study scripts reference the original research workspace. Processed inputs are supplied for the model and viewer. The repository excludes the entire raw research collection, native binary tools, package caches and large intermediate lighting files.

## Testing

From the project root run `python tests/guide.py`, `python tests/maptest.py` and `ROUTE=complete python tests/route3.py` with Playwright, Chromium and the Node dependencies installed. Use `EXTENDED=1 python tests/offline.py holy-sepulchre.html` to test a self-contained build. The offline test serves only the selected HTML, disconnects the test context, then checks operation. Its initial page load is not a test of a specific browser's file URL policy.

## Rights and interpretation

The repository’s [MIT license](LICENSE) covers original software. Photographs, derived data, fonts and third-party components retain their own terms. See the [photo register](tour/src/photos.json), [credits](tour/src/library.js), [software notices](tour/src/licenses.json) and the licensing notes in each study.

This is an interpretive model for guided visits. It is unsuitable for surveying, construction, conservation decisions, or planning real-world access. Room positions, scales and relief draw on published drawings and photographs. Hidden surfaces, current conditions, heights, furnishings and lighting contain estimates. The embedded English narration uses a synthesised voice.

Keep the in-app credits, original image links, licence texts and attributions with any copy. The map footprints in `tour/dist/data/quarter.json` are derived from © OpenStreetMap contributors under ODbL. See https://www.openstreetmap.org/copyright. Observe attribution and share-alike obligations for derivatives. No blanket licence for the collected third-party material is implied.
