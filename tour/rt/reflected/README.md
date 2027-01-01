# Second bounce

From the tour, press **G** for Light study. Start with **Standard**, select a preview and let it finish. Choose **Second bounce** and **Render again**. The divider compares these two results. Use **Tour view** to put the ordinary 3D frame on the left. **Inspect** magnifies the same area in both. Saving a PNG exports the current render, its camera, lighting, transport mode and pass count.

The comparison keeps one prior finished image up to 2,500,000 pixels while camera, lighting and quality match. If you stop the new render before it shows any image, the completed still comes back. Once a pass appears, stopping keeps the latest pass. That pass may have more sampling noise than the other side. Renders and their in-memory comparison are released when you change the light or close the study. Full ThreeRT uses a separate upstream integrator. The choice persists for the current tab's session in the viewer and also applies to automatic WebGPU refinement while the camera is still.

## What changes

The default compact path follows one diffuse or glossy segment after the first visible surface. The optional variant samples a further segment using the same camera, hierarchy, texture set, lights and selection budget. Matte stone takes a cosine-weighted sample. For polished surfaces the direction uses a visible microfacet normal. The filter still sees the first surface as its guide.

There is already indirect light in the cached field. A distance-weighted blend replaces a fraction of that estimate with the secondary sample, with a bound on unusually bright values. A second, local correction uses the length of the first diffuse path up to 0.61 m to attenuate the broad ambient component near contact. Direct highlights, lit glass and flames are preserved. The weights, radiance limits, environment and simplified light field are artistic approximations. Measured irradiance, calibrated material reflectance and all 16 million triangles are unavailable to these passes. Reflections may miss surfaces outside the compact selection. Geometry, source photos, observations and positions do not change.

[transport.h](transport.h) extends the portable WebAssembly renderer. [transport.wgsl](transport.wgsl) extends the compact WebGPU implementation at build time. The standard WebGPU and processor workers, original portable binary and nine published pairs retain their baseline hashes. Only the selected modules load on demand.

## Rebuild and verify

Use the [tour build instructions](../../../README.md#edit-the-interface-and-create-an-offline-edition). To regenerate the processor modules from source, install Clang and wasm-ld 19. From `tour/` run

```sh
LLVMROOT=/usr sh rt/portable/compile.sh
npm run build
python3 rt/check.py
python3 rt/portable/compare.py --reference --reflected
```

The last command needs Pillow. The source check verifies both sets of worker hashes and camera settings, the portable module, output hashes and the results of two different WebGPU tile schedules. Check [the night entrance reference](results/processor-courtyard.json), [CPU image](results/matchCourtCpu.png) and [WebGPU image](results/matchCourtGpu.png). With a common 450 × 300 lens, 400,000 triangles and four passes, the mean absolute channel difference was 0.00348 levels out of 255. The 99th percentile was zero, the maximum was 31 and PSNR was 67.53 dB. Rendering one image or five horizontal sections gave identical PNGs. WebGPU used Dawn with Mesa llvmpipe on Vulkan. This comparison checks software paths on one host. Results can vary on other backends and devices.

Follow [the plate tool setup](../plates/README.md#prepare-local-tools) before rendering. From `tour/`, choose empty output directories for each run.

```sh
node rt/plates/render.mjs --mode cpu-match --reflected --id courtyard --out cpu
node rt/plates/render.mjs --mode preview --reflected --id courtyard --out gpu
node rt/plates/render.mjs --mode preview --reflected --id courtyard --out bands --test-bands
python3 rt/portable/compare.py cpu gpu
cmp gpu/plate.png bands/plate.png
```

The [nine matched camera tests](results/comparisons.json) use ten passes per image on the processor. Mean channel change and pixels exceeding four levels describe the effect size, without implying greater historical accuracy. To measure again, install Pillow and NumPy 1.22 or newer. Run the following in `tour/`.

```sh
set -e
for id in roofscape tomb courtyard saint-helena rotunda saint-james edicule cutaway-lengthwise intro
do
  node rt/plates/render.mjs --mode cpu-match --passes 10 --id "$id" --out "pairs/check-$id-standard"
  node rt/plates/render.mjs --mode cpu-match --passes 10 --id "$id" --out "pairs/check-$id-indirect" --reflected
done
python3 rt/reflected/series.py pairs
```

Use `--check` for identical images and statistics on a matching setup. Canvas decoding can vary across platforms. Run `SMALL=1 python3 tests/transport.py chromium` from the project root to exercise on-demand loading, cancellation, PNG contents, comparison and viewport changes. Replace chromium with firefox or webkit. The smaller browser run changes only the raster dimensions of the renderer.
