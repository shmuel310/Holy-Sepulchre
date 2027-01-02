# Recreate the nine lighting comparisons

Add `--architecture` to a supported preview, study or 4K render for the optional [Fine surfaces](../fidelity/README.md) selection. It works with `--reflected`. Leave the flag off to reproduce the original plates.

[View the pairs](http://127.0.0.1:3000/#threert) from the local tour. Each pair uses the camera stored in [proofs.json](../../src/proofs.json), a 3∶2 lens, a 1,440 × 960 frame, the same clipping planes, the same lighting choice and no visitor exposure adjustment. The tour image is a fully loaded portable view. The right image uses compact ThreeRT at 32 passes. The renderer estimates a sample for each pixel at each pass. Its memory budget limits the geometry to 400,000 triangles. A reflection may therefore omit an object outside the selected scene.

[The render register](../rendered-views.json) contains the actual camera, worker digest, triangle counts, settings and image checksums. The dome pair precedes the adjustment to the silver and bronze response. The other eight pairs use that adjustment. The interactive renderer has since gained a banded output mode for large images. The two small source overlays in `archive/` keep the comparison workers reproducible. `archive.mjs` verifies both compiled byte sequences. Optional new renders need no further downloads once installed.

## Registered entrance lighting

The [Edicule entrance](../../bake/elevation/README.md) and [south façade](../../bake/portals/README.md) use the original photo lenses. Use `--mode gallery --passes 4 --architecture --reflected` for the seven Edicule and two closer courtyard images. This limits the long axis to 1,920 px and the image to 2,116,800 pixels. All three wider courtyard comparisons use `--mode 4k --passes 24 --architecture --reflected`. Both presets budget 720,000 triangles, three geometry packets and 84 lights.

Run [project_plates.mjs](../../../atlas/rotunda/project_plates.mjs) with the matching camera tables. Use `--architecture --gallery` for a gallery plate or `--architecture` for a 4K plate. It verifies the render report and camera, then inverts the radial distortion and resamples the rendered pixels in linear light. The original photograph stays separate. The full-resolution ray grid always drives picking, even when the lighting worker omitted a small feature to fit its budget.

## Prepare local tools

Start with the extracted project, Node.js 24, Python 3.11 or later and a suitable graphics driver for GPU tests. The CPU modes run without a GPU driver. Run the following from the top of the project, alongside the `tour` and `tests` directories. The second package install is only for this optional rendering utility. The tour itself does not use native Node graphics bindings.

```sh
npm ci --prefix tour
npm ci --prefix tour/rt/plates
node tour/rt/plates/archive.mjs
node tour/rt/plates/render.mjs --list
python3 -m pip install pillow playwright
```

Dawn provides WebGPU and the Node canvas provides a bitmap surface. See [TOOL-NOTICES.txt](TOOL-NOTICES.txt) for optional tooling credits. Use a fresh output directory for each job. The utility runs the local compiled worker, so use only a trusted project copy. Pass `--backend vulkan`, `--backend metal` or `--backend d3d12` to select a compatible backend. Leaving it out requests the default adapter.

```sh
node tour/rt/plates/render.mjs --id courtyard --mode preview --out try-courtyard
node tour/rt/plates/render.mjs --id roofscape --mode 4k --out print-domes
```

| Mode | Dimensions | Passes | Worker |
| --- | --- | --- | --- |
| preview | 450 × 300 | 4 | Current compact |
| cpu | 480 × 320 | 4 | CPU preview |
| cpu-match | 450 × 300 | 4 | CPU with WebGPU preview settings |
| cpu-fine | 1,600 × 1,067 | 24 | CPU fine detail |
| cpu-study | Up to 2,048 px on the long side | 24 | CPU, matched photograph |
| cpu-4k | 3,840 × 2,560 | 16 | CPU, eight strips |
| study | Up to 2,198 px on the long side | 24 | Current compact, matched photograph |
| elevation | Up to 2,774 px on the long side | 24 | Current compact, architectural photographs |
| plate | 1,440 × 960 | 32 | Archived compact |
| 4k | 3,840 × 2,560 | 64 | Current compact, five bands |
| full | 384 × 256 | 12 | Upstream renderer, experimental |

Use `--fittings` on a new Edicule view for the [estimated 2018 lamp arrangement](../../bake/fittings/README.md). The receipt includes the source crop and model digests. Without the flag all historical comparisons still use the original entrance. To reproduce the original plate, leave the flag off.

The `elevation` preset keeps the 4K selection of 720,000 faces, 84 lamps, three detail packets and 16.9 million texture samples. It limits the source image to 5,017,600 pixels and a band to about 1.85 million pixels. This allows a camera fit to be resolved beyond the size of its reference crop. For registered plates add `--architecture --reflected` and pass the camera file with `--cameras`. The [projection tool](../../../atlas/rotunda/project_plates.mjs) accepts `--architecture --elevation` for these 24-pass results. The original 4K procedure remains available with `--architecture` alone at the projection step.

See [CPU reproduction and comparison](../portable/README.md) for the WebAssembly path. Omit the backend parameter for all CPU modes. Use `--passes 2` for a quick trial. `--test-bands` divides a preview frame to check boundary handling. Keep the default pass count for an exhibition pair. The software Vulkan tests were slow. Even the small full-engine diagnostic took about 32 minutes and approximately 12 GiB of peak process memory on a shared four-core machine. Allow ample time and memory for a complete series.

A running job writes `setup.json` and replaces `plate.png` as new frames arrive. Wait for a successful exit and a completed `report.json` before using the image. The report records a PNG checksum, frame count, size, timing, asset transfers and selected faces where available. Intermediate PNGs are working files. Include the project credits and a description of the reconstruction before sharing any new image. The visitor’s **Save PNG** button does this automatically.

## Recreate one published pair

`tests/proof5.py` starts a temporary loopback server over the prepared site and uses Playwright and system Chromium at `/usr/bin/chromium`. For a different installation, adjust the executable path in that test. It waits for the movement packets and supplemental lighting, then captures the model without page controls.

```sh
PROOF=pairs python3 tests/proof5.py courtyard
node tour/rt/plates/render.mjs --id courtyard --mode plate --out pairs/courtyard
python3 tour/rt/plates/collect.py pairs review --id courtyard
```

To recreate every pair use a new directory. This can take hours.

```sh
PROOF=series python3 tests/proof5.py
for id in roofscape tomb courtyard saint-helena rotunda saint-james edicule cutaway-lengthwise intro
do
    node tour/rt/plates/render.mjs --id "$id" --out "series/$id" --mode plate || break
done
python3 tour/rt/plates/collect.py series review-all
```

The collector verifies the camera and settings against the original records, checks the job’s image digest and creates a new folder of encoded pairs. The three WebPs per camera are the left image at quality 92, the right at 94 and a 318 × 212 Lanczos thumbnail of the right at 87. All three use encoding method 5. Graphics drivers, canvas decoders, floating point operations and WebP versions may affect the result. A changed file digest needs visual review. The collector never replaces the exhibition or its reference hashes.

For a self-contained copy of the verified exhibition, run these commands inside `tour/`. The HTML uses the release files in `dist/` and the matching register.

```sh
python3 rt/check.py
node bake/comparisons.mjs ../threert.html
```

## The two domes in 4K

The separately delivered `domes-4k.png` uses the same camera as the first comparison at 3,840 × 2,560. The compact worker selected 590,862 triangles for this view. Five horizontal bands each completed 64 passes. This run used software WebGPU on Mesa llvmpipe and took 11,891 seconds. Timing varies with platform and graphics adapter.

The companion file `../results/domes-4k.json` records the worker hash, camera, settings, completed work and SHA-256 digests. To check the distributed file from the `tour` directory run

```sh
python3 rt/check.py --roofs /path/to/domes-4k.png
```

The check validates the camera against the tour, the delivered PNG and the original image stream before the insertion of four text chunks. The archive includes the settings and hash. The full-size PNG is a separate download. New renders may vary between graphics implementations.


## CPU prints with reflected light

The exterior print uses the same lens as the domes comparison. The second print faces the Edicule in lamplight. Each uses 16 passes including a second diffuse reflection. The CPU prints use a different triangle and sample budget from the 64-pass WebGPU print. Keep the complete render report with each print so those differences can be checked.

```sh
node tour/rt/plates/render.mjs --id roofscape --mode cpu-4k --reflected --out roofs
node tour/rt/plates/render.mjs --id edicule --mode cpu-4k --reflected --out shrine
python3 tour/rt/plates/print_label.py roofs domes-4k.png prints
python3 tour/rt/plates/print_label.py shrine domes-4k.png prints
python3 tour/rt/check.py --prints prints
```

The label tool accepts the original credited 5.1 PNG or another tour PNG with the same project credits. It checks the camera, source list, workers, preset and completed render. It inserts those credits and the camera record without decoding or re-encoding the pixels. It writes a new PNG and JSON file. Removing the four new chunks recovers the renderer file exactly.

The final command checks both **distributed prints** against the reports in [reflected/results](../reflected/results/). Run it with the folder containing both prints. Local reproductions can differ across systems. The label tool checks each new run against its own report.
