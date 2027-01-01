# Ray tracing without WebGPU

With [Second bounce](../reflected/README.md) enabled, the same processor worker loads the optional `reflected.bin` module and records the transport choice in exported PNGs. The compile script now builds both versions. Pass `--reflected-only` to build the new module on its own. The standard module, its hash and the comparisons below remain unchanged.

In **Light study**, choose **CPU preview** and press **Render with ThreeRT**. It works at the current viewpoint, including the roofs and the two section directions. Stop to keep the latest completed image. Choose **Compare**, **Inspect** or **Save PNG**. The caption shows the number of finished passes. A saved PNG includes this count, the camera, exposure, the name of the renderer and project credits. These images are interpretations of the reconstructed building.

This option is manual. It can draw power, use several hundred MiB of extra memory, and take minutes. Close other large pages before trying a detailed still. The light study never starts CPU ray tracing simply because a visitor stopped walking. Start with the smallest preview. The first job can request the 24 MiB base model, lighting and several material images. The single-file browser edition already contains those inputs. There is no remote rendering service.

The browser must support dedicated workers, WebAssembly, image bitmaps, an offscreen 2D canvas and gzip decompression streams. A device reporting less than 3 GiB of memory gets only the standard lighting choices, saved tour images and the nine finished comparisons when no suitable WebGPU adapter is present. Memory reports can be coarsened or missing. This is a conservative choice, and available RAM cannot be established reliably in a browser.

## Presets

| CPU choice | Long edge | Pixel limit | Passes | Selection budget |
| --- | ---: | ---: | ---: | ---: |
| Preview | 480 | 155,000 | 4 | 110,000 |
| Still on a touch device or smaller system | 720 | 361,000 | 8 | 110,000 |
| Still on a larger desktop | 1,024 | 738,000 | 12 | 196,000 |
| Fine detail on a larger desktop | 1,600 | 1,760,000 | 24 | 320,000 |
| 4K still on a larger desktop | 3,840 | 11,059,200 | 16 | 460,000 |

The triangle limits apply before splitting cut faces or adding section caps. The preview and smaller still use only the first mesh. The larger still may select one extra packet, fine up to two and 4K up to three. The renderer retains the camera's aspect ratio over the range 0.28 to 3.56. Outside this range, both views use the same centre crop. The saved metadata includes the original and cropped fields of view. Final dimensions are rounded to whole pixels. The largest presets are absent on handheld and coarse pointer devices and where the memory report is below 6 GiB.

## Printing a large still

First check the view with **CPU preview**. Leave the page open after starting **CPU 4K still**. The longer render may take hours. You can save the first pass while it runs. When all 16 passes finish across the image, save again to keep the final image. The PNG records the pass count, camera, exposure and light path. Either light path works with this preset, including the restored second bounce.

The [print worker](../../src/ray/print.js) and [WebAssembly module](still.cpp) build the geometry and select the lights once per job. The print uses up to 72 local lights, 12,800,000 texels and 1,250,000 pixels per strip. Filtering uses two overlap rows on each side of an internal boundary for a 5 × 5 neighbourhood. The camera rays and random samples keep their full-frame coordinates. Each refined strip restarts at sample one. The worker publishes only complete images so stopping midway always leaves a consistent frame after the preview.

The worker limits its WebAssembly allocation to 225 MiB. A full-size image can use another 42.2 MiB outside that heap. Asset decoding, selection, acceleration structures and browser display surfaces also use memory. A 3∶2 camera produces a 3,840 × 2,560 image. The pixel limit applies before rounding to the nearest integer.

## Shared pipeline

1. [batches.js](../../src/ray/batches.js) streams indexed triangles in a first depth pass. Reused scratch buffers, typed arrays for run metadata and a second decode keep memory bounded. The geometry and lighting samples in the second pass are limited to referenced vertices. The rank, clip tests and original triangle order match the WebGPU selection.
2. The shared [surface code](../../src/ray/surfaces.js) clips geometry and assigns textures. [packing.js](../../src/ray/packing.js) uses the ThreeRT binned surface-area heuristic builder to prepare the same nodes, triangles, materials, lamp positions, light fields and image buffers as the WebGPU path.
3. [still.cpp](still.cpp) adapts the traversal, sampling and surface response of the MIT-licensed [ThreeRT shaders](../vendor) to scalar WebAssembly. See [the licence notices](../THIRD-PARTY-RT.txt). It evaluates the church lighting, one secondary path segment, lamp shadows, reflections, the cut plane, the skyline and the filter from [compact.wgsl](../../src/ray/compact.wgsl). The history uses 36 bytes per pixel. There is no per-frame GPU upload.
4. [processor.js](../../src/ray/processor.js) runs one dedicated worker. It transfers a separate copy of the finished RGBA bytes, keeping the WebAssembly memory available for later passes. It sends complete images after passes 1, 2, 4, 6, 8, then every fourth pass and the last pass. Closing the study or pressing Stop terminates that worker. The 4K export, automatic refinement and upstream Full ThreeRT renderer remain WebGPU features.

## Repeat the checks

The site and HTML files already contain the compiled worker and module. In a source copy restored as described in the root README, the optional rebuild from `tour/` uses Clang and wasm-ld 19.

```sh
LLVMROOT=/usr sh rt/portable/compile.sh
npm run build
python3 rt/check.py
CPU=1 node rt/cameras.mjs all
```

For the local image tools, install the [plate dependencies](../plates/README.md). Run the following from `tour/` with new output directories.

```sh
node rt/plates/render.mjs --id tomb --mode cpu --out ../tomb-small
node rt/plates/render.mjs --id courtyard --mode cpu-match --out ../court-cpu
node rt/plates/render.mjs --id courtyard --mode preview --out ../court-gpu
python3 rt/portable/compare.py ../court-cpu ../court-gpu
```

The `cpu-match` option is for testing. It uses the same 450 × 300 canvas and 400,000-triangle selection as the WebGPU test option `preview`. Both render at the same position and exposure. Comparing different budgets would also measure the effects of changes in geometry, lamps and material resolution. Small differences are expected from precision, trigonometric functions and edge tests near silhouettes. Compare the resulting images as well as the statistics.

## Reference courtyard

* [CPU image](../results/matchCourtCpu.png) and [its rendering record](../results/matchCourtCpu.json)
* [Software WebGPU image](../results/matchCourtGpu.png) and [its rendering record](../results/matchCourtGpu.json)
* [Channel difference statistics and hashes](../results/processor-courtyard.json)

These 450 × 300 night renders used the same 400,000 triangles, four samples per pixel, camera and lighting. The mean absolute difference was 0.00317 on a scale of 0 to 255. The 99th percentile was zero, with a maximum difference of 31. This is a check of one frame on this machine. Different hardware, browsers and larger views can produce different results. The two browser presets deliberately make different compromises on material resolution and polygon count.

To recompute the statistics on the supplied PNGs using Python and Pillow, run `python3 rt/portable/compare.py --reference` from `tour/`. The standard-library verifier `rt/check.py` checks the records, files, cameras and worker identities.

## Browser test

The automated browser test `python tests/processor51.py` uses the packaged worker, forces WebGPU to be unavailable and checks the original CPU preview dimensions. Use `PHONE=1` to test a touch layout, or `SMALL=1` to shorten rendering for a control test. It compares the red channel sum in the exported PNG with the frame delivered to the viewer. The test also checks that a reported 2 GiB device keeps the lighting controls without launching the CPU renderer.

Run `python tests/cpuprint.py` from the repository root to check the larger preset without WebGPU. By default the browser runs a reduced raster with all 16 passes. Add `REAL_PRINT=1 VIEW=roofscape` to save the complete first 3,840-pixel frame and stop refinement. To check the strip boundaries or render an entire image outside the browser, run these commands from `tour/`.

```sh
LLVMROOT=/usr sh rt/portable/compile.sh --print-only
node rt/plates/render.mjs --mode cpu-match --test-bands --id courtyard --out /tmp/court
node rt/plates/render.mjs --mode cpu-match --test-bands --id courtyard --out /tmp/court-extra --reflected
node rt/plates/render.mjs --mode cpu-4k --id edicule --out /tmp/shrine --reflected
```

Both five-strip courtyard runs matched the corresponding single-frame PNG byte for byte. See the [standard](../results/cpu-bands.json) and [second bounce](../reflected/results/cpu-bands.json) test records.
