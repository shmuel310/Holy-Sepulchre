# Fine surfaces for ThreeRT

At any stop, frame a view and open the lighting study with **G**. Choose **CPU fine detail**, **CPU 4K still**, **Detailed still** or **4K still** on a supported desktop. Render once with **Regular**, then repeat with **Fine surfaces**. Leave the camera, lighting, size and pass count unchanged. Use the comparison slider when the two frames fit the comparison limit. In the small Tomb chamber, inspect the edges of the lamps and marble lining. In the roofscape, follow the lines between the lead sheets and the outlines of the surrounding roofs.

The choice lasts for the current tab. It also applies to automatic refinement at rest on the highest WebGPU tier if that feature is enabled. Both lighting modes work. Quick previews, modest devices, the separate experimental full engine, navigation and survey measurements keep their existing paths. Fine surfaces can require more memory, downloads and setup time. The choice is optional.

## Framing a detail

Open **Inspect** and enlarge the image with the mouse wheel, pinch gesture, **+**, or the zoom controls. Pan with a drag or arrow keys. The light outline shows the precise area available for a new rendering at the same aspect ratio. Move the subject into it, choose **Frame detail**, then **Render with ThreeRT**. The 3D preview and the new still use the same lens. Check the light and field with a preview before committing to a large render. Finer output pixels can reveal the limits of the texture or mesh.

A second framing can reach further into the same view. The limit is 32× across all framings. Choose **Back** to undo one step or **Full frame** to reset the lens. When a still has been rendered the viewer can retain one completed canvas while visiting a detail, including the latest pass of a stopped job. A matching camera, aspect and light are required to restore the image. Save any still you want to keep as a PNG. The experimental full renderer needs the original lens. The compact CPU and WebGPU paths support shifted lenses.

The PNG Description records `detail.u` and `detail.v` as centre fractions from the top left of the original study. `detail.side` is the retained fraction in each direction and `detail.aspect` and `detail.fov` describe that original field. For exceptionally wide or tall screens, `sourceLens` gives the tour lens before the study takes its central field. Top-level `fov` is the vertical angle in degrees of the final image. With tangent half-angle t and aspect a, a ray through pixel fractions x and y has camera direction proportional to

```text
[(2x − 1 + offset[0]) × a × t, (1 − 2y + offset[1]) × t, −1]
```

The shift is [(2u − 1) / side, (1 − 2v) / side]. The position, orientation, section, near and far planes stay fixed. The embedded lens matches the compact ray worker. Original camera tracks and survey data remain unchanged.

From the repository root run `node tour/bake/lens-test.mjs` to test 33,750 individual and 1,125 nested rays, including corners of clamped phone and panoramic views. The maximum observed unit direction error was below 2.2 × 10⁻¹⁴. For browser tests run `RENDER=1 python tests/closeups.py chromium` and `PHONE=1 VIEW=edicule python tests/closeups.py webkit`. Set PLAYWRIGHT_WEBKIT when using a specific WebKit executable.

## What changes

[The selector](../../src/ray/architecture.mjs) projects triangles into a depth buffer before distributing the detail budget. It uses the visible area of each group to select nearby packets, with room for up to two small additional packets. The next pass keeps short sequences of visible triangles and gives some space to neighbours, small outlines and shadow casters. A crowded frame gets another pass with shorter runs. The test accounts for clipping planes, including the two inactive section planes in normal viewing.

The CPU and WebGPU paths use the same geometry selection. Fine surfaces uses at least 400,000 triangles as its budget. This increases the allowance for a regular 320,000-face CPU fine still or a 280,000-face GPU still. CPU 4K and GPU 4K retain their own limits of 460,000 and 720,000. The equal-budget comparisons below isolate the effect of selection. Each setting draws from existing face indices. The stored geometry, photo calibrations and dimensions are unchanged.

## Detail in close views

The selected triangles also tell us how much of each source image is in view. For example, frame **The three women** (`#myrrh-bearers`) and look at the carved cloth, the red cross and the writing below the angels. The doorway photograph is 2,002 × 3,036 pixels. The standard allocator scales the long edge to 1,024. Fine surfaces can now use 2,048 pixels on this image in a CPU fine or Detailed still and all 3,036 in either 4K still. These are source image dimensions. The change cannot resolve an inscription beyond what the photograph records.

The [allocator](../../src/ray/texels.mjs) counts only frontmost opaque samples retained by the selector. It estimates local scale from the ratio of projected triangle area to UV area, corrected by the cube of the interpolated inverse depth divided by the product of the three vertex inverse depths. The result is an area ratio, so the long-edge estimate uses its square root. It approximates the two directions by their geometric mean. Each group records the distribution in half-octave steps. Exposed parts of one image can span several mesh groups.

The worker reserves the normal maps and colour images that the ordinary loader would request, at their existing minimum sizes. Some scenes already use the nominal allowance before the 128-pixel fallback tiles are counted. In those scenes the worker makes no increase. Otherwise it also charges the tiles, then spends the remaining allowance in steps of up to 64 pixels on the long edge. At each step it favours the largest gain in visible linear resolution per additional texel. This calculation estimates demand. It does not measure the photographic sharpness or the accuracy of any feature. It cannot compensate for motion blur or uncertain alignment.

[Texture checks](texels.json) cover 424 source files and 156 cameras at each setting. The last column counts first-hit samples whose colour map was enlarged as a fraction of all visible, textured samples, summed over the 156 views. A sample can gain less than a pixel of output detail.

| Setting | Views with larger maps | Map increases across views | Samples on larger maps |
| --- | ---: | ---: | ---: |
| CPU fine detail | 28 | 54 | 2.8% |
| Detailed still, 1,536 px tier | 28 | 55 | 2.8% |
| Detailed still, 2,048 px tier | 100 | 306 | 11.8% |
| CPU 4K still | 106 | 344 | 12.1% |
| WebGPU 4K still | 133 | 503 | 17.8% |

The same image may be enlarged at several stops. No view loses a map, requests another URL or reduces any map size in these checks. Quick and matched previews, ordinary stills and the archived renderers retain their existing texture sizes.

## How closely do stills match the complete model?

The reference has 16,110,299 triangles, including 16,062,337 tested as opaque. Each pair uses the same lens and rays for the full model and both selections. The 134 tour stops and 22 registered photographs give 13,415,852 pixel-centre rays at 244 pixels high. Photograph poses are approximate pinhole views. Glass and plants are omitted from both sides. There are 13,047,465 reference hits, including 12,852,008 on the church and its contents.

A large error means a missing intersection or a first intersection displaced by over 10 cm along the ray. The church columns classify hits by the reference surface. The full totals include the surrounding buildings.

| Triangle limit | All, regular | All, fine | Church, regular | Church, fine | Views improved / tied / worse |
| ---: | ---: | ---: | ---: | ---: | ---: |
| [400,000](desktop.json) | 90,344 | 19,245 | 54,681 | 2,810 | 128 / 28 / 0 |
| [460,000](print.json) | 82,799 | 17,910 | 47,936 | 1,483 | 124 / 32 / 0 |
| [720,000](large.json) | 70,153 | 17,444 | 35,938 | 1,019 | 102 / 54 / 0 |

The JSON also records a 2 cm threshold, missing surfaces, changed group IDs, and normals differing by more than 30 degrees. Each file includes its column names, cameras, allocated triangles and reference checksum. An intersecting part of the reconstructed streetscape intrudes into the full reference at the Prison of Christ. The interior view hides it. This accounts for many of the remaining differences in the all-surface columns. Keeping that obstruction out of the chapel is intentional.

These measurements evaluate fidelity to the digital model. They cannot establish physical accuracy or resolve an uncertain reconstruction. A ray test at this density can miss fine ornament. It does not measure illumination, reflections, transparency or noise.

## Reproduce the checks

From `tour/`, install the [render tools](../plates/README.md) first. For a quick check of the saved data, hashes and mode choices run `node rt/fidelity/check.mjs`. The full geometry comparison needs the Embree 4 headers and library, a C++17 compiler, Python 3 and space for the decoded mesh and camera logs. Use Bash for the pipelines. Some distributions use `-l:libembree4.so.4` for the library.

```bash
set -euo pipefail
work=$(mktemp -d)
g++ -O3 -std=c++17 rt/fidelity/sight.cpp -lembree4 -o "$work/sight"
node rt/fidelity/capture.mjs "$work" generate
for key in desktop print large
do
  for mode in regular fine
  do
    RECORD_TEXTURES=1 node rt/fidelity/capture.mjs "$work" "$key" "$mode" |
      "$work/sight" "$work/reference.bin" > "$work/$key-$mode.txt"
  done
  python rt/fidelity/compare.py "$work" "$key" --out "$work/$key.json"
done
node rt/fidelity/texels.mjs "$work" "$work/texels.json"
cmp "$work/texels.json" rt/fidelity/texels.json
```

[Image comparisons](images.json) use 400,000 triangles at 450 × 300 pixels and four passes on the courtyard, Tomb and roofscape. Each CPU and WebGPU pair uses matching settings. The reflected courtyard also runs in five strips. Reassembly must be byte-identical to the corresponding single-band PNG on the same backend. GPU results can vary across drivers. For these six pairs the mean absolute difference was below 0.04 on a 0–255 channel scale.

```bash
set -euo pipefail
folder=$(mktemp -d)
for mode in cpu gpu
do
  option=preview
  if [ "$mode" = cpu ]
  then
    option=cpu-match
  fi
  for view in courtyard tomb roofscape
  do
    base="$folder/$view-$mode"
    node rt/plates/render.mjs --architecture --id "$view" --mode "$option" --out "$base"
    node rt/plates/render.mjs --architecture --id "$view" --mode "$option" --reflected --out "$base-more"
  done
  node rt/plates/render.mjs --architecture --id courtyard --mode "$option" --test-bands --reflected --out "$folder/courtyard-$mode-test-more"
done
python rt/fidelity/images.py "$folder" --out "$folder/images.json"
```

The [full-size browser check](../../../tests/texels.py) renders a 1,600 × 1,067 CPU fine frame, with one pass for speed. It observes the actual source and destination sizes at the canvas draw call. Run `python tests/texels.py chromium` and `python tests/texels.py webkit` from the repository root. The [browser test](../../../tests/surfaces.py) uses the actual worker and pass counts at a reduced pixel size. It covers switching between lighting and surface comparisons, saving PNG settings, cancellation and small screens. [Automatic refinement](../../../tests/refine5.py) accepts `FINE_SURFACES=1` for the highest-tier test.
