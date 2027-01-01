# Lighting the church

[Fine surfaces](fidelity/README.md) prioritises the visible parts of the detailed model for CPU and WebGPU rendering. Try it with the standard lighting or with Second bounce. The comparison includes all 134 stops and 22 photographic poses.

**Development option** · [Second bounce](reflected/README.md) traces an additional light path and reduces the broad ambient component in close crevices. Render a preview in Standard, then render the same view again with Second bounce. Use the divider to inspect both. The option also works with automatic WebGPU refinement. The nine release comparisons keep their original lighting.

The **Light study** controls lighting throughout the walkable church, the exterior, aerial views and the sections. Press **G** in the 3D tour or choose **Menu → Light study**. Change the lighting, adjust exposure in tenths of a stop and return to the tour. The settings travel with a saved place or a copied stop link. A link to a fixed camera does not store an arbitrary walking pose. **Reset** restores Daylight at 0 EV. The photographs, narrated panoramas and original stills retain their recorded appearance.

To see the difference without rendering anything, open [the nine comparisons](http://127.0.0.1:3000/#threert). Move the divider and magnify the carved stone in [the burial chamber](http://127.0.0.1:3000/#threert-tomb). [The courtyard at night](http://127.0.0.1:3000/#parvis-night) is a separate comparison with a photograph by Hynek Moravec. The reproduction notes and retained feature matches are in [reference](reference/README.md).

## Choosing how to view the model

| Choice | Largest supported image | Purpose |
| --- | --- | --- |
| Daylight, Low sun or Lamplight | Adapts to motion and screen | Walk, follow a guide, take measurements and see the church under different light |
| CPU preview | 480 px, 4 passes | Render a chosen view using the device processor |
| CPU still | 1,024 px, 12 passes | A longer local render. Touch and smaller systems use up to 720 px and 8 passes |
| CPU fine detail | 1,600 px, 24 passes | Higher detail on a larger desktop without WebGPU |
| CPU 4K still | 3,840 px, 16 passes | A print from a larger desktop without WebGPU. Allow several hours |
| Refine the tour when I stop | 1,920 px long side, 16 passes | A stationary view in the tour. Movement interrupts the job |
| Quick preview | 896 px, 8 passes | Try a composition before spending time on a still |
| Detailed still | 2,048 px, 48 passes | Compare the view with the moving renderer and save a PNG |
| 4K still | 3,840 px, 64 passes | More surfaces and larger textures for close inspection |
| Full ThreeRT · Experimental | 1,024 px, 24 passes | Try the upstream engine on a smaller selection of surfaces |

These are upper limits. Aspect ratio, total pixel count, estimated memory and graphics capabilities also constrain a render. Both 4K options limit the image to 11,059,200 pixels before rounding. A 3∶2 camera produces 3,840 × 2,560 pixels. A portrait camera places the long side vertically. A render may take several minutes or longer. Start with Quick preview. Keep the tab visible. Stop a job to avoid further rendering. Check the pass count before saving a partially refined frame.

The WebGL and portable movement engines support the three lighting settings. Ray tracing is optional. The [CPU renderer](portable/README.md) can render your camera without WebGPU. It requires WebAssembly, workers, offscreen 2D canvas, bitmaps and a decompression stream. It is only available on devices meeting the memory checks. CPU jobs always require an explicit choice and can run for many minutes.

GPU rendering requires a secure context such as HTTPS or localhost, WebGPU, a compatible hardware adapter, workers, OffscreenCanvas, bitmap decoding and a decompression stream. The viewer rejects known software adapters for this feature. File URLs and mobile browsers differ in what they expose. A browser may support WebGPU in a page but fail to provide it in a worker. A failed attempt leaves the regular tour available. Use **ThreeRT comparisons** to inspect rendered pairs on these systems. The comparison plates also work without a 3D context.

The availability test in `src/ray.js` uses ThreeRT’s startup estimates, reported memory where available, the adapter limits and the input device. The WebGPU checks require at least eight storage buffers per stage, 128 MiB per storage binding and 256 MiB per buffer. The two most intensive GPU options require the largest desktop profile, a 512 MiB maximum buffer size, an 8,192 texture dimension and 256 texture layers. These are capability checks. They cannot determine free VRAM or guarantee performance.

## How the lighting works

The moving view retains the surface colours, normal maps and precomputed irradiance of the architectural model. The supplemental field covers 13,189,409 packaged vertices in 2,322 groups. The first 3,218,064 vertices and the replacements from 14 detail packets follow the movement mesh’s exact order. A window can therefore brighten a floor or a lamp can warm an arch when the next level of detail loads.

* `bake/daylight.cpp` evaluates visibility toward a low sun and estimates what share of illumination comes from warm local sources using the existing lamp and irradiance records. `bake/parvis.cpp` adds two illumination bands for the south entrance. `bake/daylight.mjs` packs the field alongside the original point and area lights. The gzip stream begins with **VLT2**. A group flag identifies the 356 groups with the two extra channels.
* `src/engine.js` and `bake/motion.cpp` apply the lighting to the interactive model. The original daylight at zero adjustment remains the reference. The lamp colours, outdoor light and strengths are interpretations. No spectrometer readings, current fixture survey, weather observation or date-specific solar position are implied.
* `src/refine.js` waits 1.45 seconds after the camera settles. Refinement is opt-in. A dedicated worker owns its temporary scene and GPU resources. The tour discards stale frames on movement. The worker requests local project assets and receives its own copies. The offline visitor can use the embedded copies.
* The compact ThreeRT renderer uses the upstream triangle hierarchy builder in `rt/vendor/renderer/src/bvh.rs` through the Rust wrapper in `rt/compact`. It uses ThreeRT’s box and triangle tests, hierarchy traversal, surface response and sampling code in `src/ray/shaders.js` and `src/ray/compact.wgsl`. The static model has a simpler traversal than a general scene with an instance hierarchy. The renderer combines recorded illumination with sampled shadows and a secondary diffuse, glossy or glass ray. A filter uses the surface normal and depth to retain edges. The lamp glow is a screen effect.
* At the largest setting, the compact worker can select up to 720,000 triangles, 84 lights and 16.9 million texture pixels. It can request three detail packets. The camera and clipping planes guide selection. An object outside the visible region may be missing from a reflection or shadow. Fine detail can differ between a comparison pair. The runner checks camera coverage on a sampled grid. That check cannot certify every ray.
* The large still splits accumulation into horizontal bands of at most 2,250,000 pixels including two rows of filter overlap at internal edges. Sampling uses the absolute pixel coordinate. The first complete pass provides a preview. The final frame replaces it after every band reaches the target. This keeps the accumulation buffer below the WebGPU minimum storage binding limit. A 3,840 × 2,560 frame needs five bands.
* Full ThreeRT loads the upstream renderer compiled to WebAssembly. It uploads a reduced scene with its own environment and materials. Its light transport and tonemapping differ from those of the compact path. The differences are especially apparent in enclosed rooms and polished metals. [A diagnostic courtyard frame](results/upstream-courtyard.png) and [its record](results/upstream-courtyard.json) document a 384 × 256, 12-pass run on software WebGPU. Peak process memory on that machine reached approximately 12 GiB. The diagnostic is intentionally small.

Treat the rendered images as interpretations. Use the geometry, survey records and individual uncertainty notes to evaluate dimensions. An image match alone does not validate a length. The nine illustrated pairs use the compact path. [Plate production](plates/README.md) includes exact worker versions for those pairs.

## Verify this edition

The prepared site already contains the WebAssembly modules and both compiled workers. From `tour/` use Python 3.11 or newer for the release checks. The first two commands work without Node packages.

```sh
python3 rt/rebuild.py
python3 rt/check.py
npm ci
node rt/cameras.mjs all
CPU=1 node rt/cameras.mjs all
node rt/plates/archive.mjs
```

The release check verifies the modules, bundled upstream sources, lighting layout, comparison camera settings and image digests. `python3 rt/check.py --site /path/to/deployed/site` verifies another copy of the same build. A deliberate change to the geometry, compiler or renderer can change the expected checksums. Review the changes before updating any reference digests. `node rt/cameras.mjs all` tests 147 camera records at a budget of 110,000 triangles. `CAP` changes that budget. `DETAIL` requests up to that many extra triangles for the selection pool.

## Rebuild

A normal site build needs Node.js 24 and the dependencies in the root of `tour/`. In an extracted project, run `node restore-assets.mjs` before the first build to copy shared source files from `dist/data`. Run `npm ci` and `npm run build` there. Three.js 0.180 serves the moving viewer. The npm alias `three-rt` fixes the separate ThreeRT environment at 0.188. Rust, the native lighting tools and the optional plate renderer are unnecessary for a normal site build.

When changing the underlying architecture, follow the [project build instructions](../../README.md) first. With the same raw scene, irradiance, triangles and movement packets used in `bake/pack.mjs`, generate the supplemental light with these commands from `tour/`.

```sh
./bake/daylight bake/daylight.raw
./bake/parvis bake/parvis.raw
node bake/daylight.mjs
npm run build
```

The executables are part of `sh bake/compile.sh` and use Embree 4. A mismatch in the vertex order changes which stone receives the light. The packer checks the coarse vertex mask against the decoded movement packet, then writes the two files in `assets/rt/` through temporary names. Recheck the photo alignments and render new pairs if the model changes.

### Rebuild the Rust modules only when developing the renderer

The source archive for [ThreeRT at the pinned revision](https://github.com/meshy-dev/ThreeRT/tree/3f4a5dd6e12e7e0a2576d9bccf6988e701641ddd) has a SHA-256 recorded in `runtime.json`. [Meshy LLC’s MIT licence](vendor/LICENSE) and the [third-party notices](THIRD-PARTY-RT.txt) accompany the release. The visitor can read them from the tour.

Use Rust 1.100.0 with the `wasm32-unknown-unknown` target and wasm-bindgen CLI 0.2.130. Use a clean pinned source checkout for the full module. Keep the work directory separate from the checkout. The scripts never modify the checkout.

```sh
rustup toolchain install 1.100.0 --target wasm32-unknown-unknown
export RUSTUP_TOOLCHAIN=1.100.0
cargo install --locked wasm-bindgen-cli --version 0.2.130
git clone https://github.com/meshy-dev/ThreeRT.git ../ThreeRT
git -C ../ThreeRT checkout --detach 3f4a5dd6e12e7e0a2576d9bccf6988e701641ddd
python3 rt/rebuild.py --compact --strict
python3 rt/rebuild.py --source ../ThreeRT --work ../rt-work --strict
python3 rt/notices.py ../rt-work
```

Add `--offline` to a Cargo build after dependencies have been cached. Omit `--strict` to inspect hashes when the toolchain’s local paths or inputs differ. To check the bindings in an existing build, run `python3 rt/rebuild.py --pkg ../rt-work/pkg --strict`. To refresh a verified local module, repeat its build or its bindings step with `--install` and rebuild the site. For a new full build, use a fresh work directory.

`adapt.py` adjusts the OffscreenCanvas surface, queue completion, WebGPU waits and uniformity around a shader barrier. `bind.py` adds capture hooks to the browser bindings. The compact worker uses pinned Rust and shader inputs directly. The root build bundles the JavaScript and shader strings into a local gzip asset. A new worker changes the release check and may change which original files have to be preserved to reproduce a plate.
