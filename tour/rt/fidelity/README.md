# Fine surfaces for ThreeRT

At any stop, frame a view and open the lighting study with **G**. Choose **CPU fine detail**, **CPU 4K still**, **Detailed still** or **4K still** on a supported desktop. Render once with **Regular**, then repeat with **Fine surfaces**. Leave the camera, lighting, size and pass count unchanged. Use the comparison slider when the two frames fit the comparison limit. In the small Tomb chamber, inspect the edges of the lamps and marble lining. In the roofscape, follow the lines between the lead sheets and the outlines of the surrounding roofs.

The choice lasts for the current tab. It also applies to automatic refinement at rest on the highest WebGPU tier if that feature is enabled. Both lighting modes work. Quick previews, modest devices, the separate experimental full engine, navigation and survey measurements keep their existing paths. Fine surfaces can require more memory, downloads and setup time. The choice is optional.

## What changes

[The selector](../../src/ray/architecture.mjs) projects triangles into a depth buffer before distributing the detail budget. It uses the visible area of each group to select nearby packets, with room for up to two small additional packets. The next pass keeps short sequences of visible triangles and gives some space to neighbours, small outlines and shadow casters. A crowded frame gets another pass with shorter runs. The test accounts for clipping planes, including the two inactive section planes in normal viewing.

The CPU and WebGPU paths use the same geometry selection. Fine surfaces uses at least 400,000 triangles as its budget. This increases the allowance for a regular 320,000-face CPU fine still or a 280,000-face GPU still. CPU 4K and GPU 4K retain their own limits of 460,000 and 720,000. The equal-budget comparisons below isolate the effect of selection. Each setting draws from existing face indices. The stored geometry, photo calibrations and dimensions are unchanged.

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
    node rt/fidelity/capture.mjs "$work" "$key" "$mode" |
      "$work/sight" "$work/reference.bin" > "$work/$key-$mode.txt"
  done
  python rt/fidelity/compare.py "$work" "$key" --out "$work/$key.json"
done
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

The [browser test](../../../tests/surfaces.py) uses the actual worker and pass counts at a reduced pixel size. It covers switching between lighting and surface comparisons, saving PNG settings, cancellation and small screens. [Automatic refinement](../../../tests/refine5.py) accepts `FINE_SURFACES=1` for the highest-tier test.
