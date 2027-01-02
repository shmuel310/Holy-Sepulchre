# The lamps in the church

[Inspect the arch](http://127.0.0.1:3000/#lamp-1) or start with the [original 5.1 arrangement](http://127.0.0.1:3000/#lamp-1?profile=original). Use the arrows or the square bracket keys to move between five camera positions. Compare the two versions from the same eye position. Open the photographic study with the comparison button. Press G for lighting, T to measure and Escape to return. To walk with this estimate, turn on **Edicule lamps · 2018** in settings or open [the entrance](http://127.0.0.1:3000/?fittings=1#edicule). This setting is independent of the switch in the five views.

## What changes

The [independent object study](../elevation/METAL.md) describes the observations, sources and limits of evidence. The arrangement in Gary Todd's [July 2018 photograph](https://commons.wikimedia.org/wiki/File:Church_of_the_Holy_Sepulchre_The_Aedicule,_Which_Contains_the_Holy_Sepulchre_Itself_(29430548248).jpg) (CC0, fac43) is one moment in time. Paintings and vessels can move. No measurement of these accessories establishes the location of a structural wall.

* The thirteen picture centres are unchanged from the fitted study. The new model includes the folds behind the frames and a central clasp. Only visible strokes are sampled from the photograph. The hidden text has not been reconstructed.
* We moved parts of the supports along the source rays to fit the existing marble and relief. The largest adjustment was 67 mm. This is a modelling allowance, not a tolerance on the actual church. Ribbon depths, chain links, ornament, back faces, finish and lighting are interpretations.
* The original arch and eleven small backing blocks share materials with unrelated items. [identify.mjs](identify.mjs) reproduces their triangles in the same coordinate system and matches quantised triples against the original. A separate test compares the unquantised positions in the raw scene. Both masks must agree exactly. Of 456,727 Edicule triangles the high-detail version suppresses 31,022. Motion and room-specific buffers suppress 2,708 and 9,528 respectively.
* The 16 replacement materials carry 605,902 triangles at rest and 230,412 while moving. Both passed edge tests against 68,209 adjacent faces after quantisation. Tests check both directions. This is a finite intersection test, not a complete structural or accessibility survey.
* Light is estimated with 224 samples per vertex in the full scene. The lit vigil glass and its bloom move together by about 112 mm. The new vertices have their own light fields. Surrounding surfaces keep the original baked light. The ray worker receives a private copy of the light records with one source relocated. The normal church files, measurement controls, registered plates, standalone gallery and GLB retain their original content.
* The original photograph also shows the foreground fittings on the relief behind them. With the estimate on, the camera could see two copies from the side. The separate `relief.webp` chart substitutes a neutral metal finish behind the lower vessels, scroll and paintings. We traced the upper contour in the original chart, used its local colour and added grain. The obscured part is an estimate. We did not infer another image, letter or inscription. All 124,152 changed texels lie in this lower strip. Turning the estimate off restores the original, independently loaded texture. All 5.1 image files stay intact.
* The optional layer is requested on first use. The browser validates the packet and builds the replacements before switching. Disabling it restores the original vertex and index streams. The close-up requests full detail for the shrine only. Movement in the church restores the ordinary room queue. Fine surfaces uses the extra lamplight worker so the archival worker and old frames can be reproduced.

## Check the included distribution

From the repository root with the tour dependencies installed, run the following.

```sh
node tour/bake/fittings/fit-check.mjs
node tests/mounted.mjs
python tests/mounted.py chromium
PHONE=1 python tests/mounted.py webkit
LAMP_TEST=retry python tests/mounted.py chromium
FINE=1 python tests/mounted.py chromium
RENDER=1 python tests/mounted.py chromium
GL=1 LAMP_TEST=smoke python tests/mounted.py chromium
```

The last test streams the original meshes in hybrid mode before drawing a complete WebGL frame. On a machine using emulated WebGL, drawing the whole scene for every incoming texture can block the browser. The live viewer normally detects software rendering and uses the portable rasterizer. For batch comparisons append `--fittings` to a [ThreeRT render](../../rt/plates/README.md) with a modern preset and an appropriate camera. Keep this option off when reproducing registered 5.1 comparisons.

To verify just the relief material, install the pinned canvas library using `npm ci --prefix tour/rt/plates`. Run `node tour/bake/fittings/back.mjs --check` from the repository root. To write a candidate, provide an output WebP path in place of `--check`. The program checks the source digest, lossless encode, decoded pixels, extent of the change and the existing distribution. The projection and texture coordinates stay the same. The renderer uses the separate chart for 3D, CPU and WebGPU close-ups. Unresolved distant preview tiles can still use the original small church sheet.

## Rebuild the replacement

Use Node 24, meshoptimizer from tour/node_modules, Python with NumPy, g++, Embree 4, OpenMP and libwebp. A new lighting bake also needs the original uncompressed 5.1 scene, pigment inputs, painted surfaces and lighting records under `$SOURCE/bake`, where SOURCE is the absolute path to the original tour directory. These working files are unnecessary to use or test the released packet.

```sh
set -eu
src=tour/bake/fittings
work=$(mktemp -d)
mkdir "$work/motion"
node "$src/identify.mjs" "$work"
python "$src/checkwalls.py" "$SOURCE/bake" "$work" "$work"
cmp "$work/lamps.omit" "$work/original.mask"
cp "$work/lamps.omit" "$work/motion/lamps.omit"
for part in contacts interlock; do
  g++ -std=c++17 -O3 -iquote tour/bake "$src/$part.cpp" -lembree4 -o "$work/$part"
done
g++ -std=c++17 -O3 -fopenmp -iquote tour/bake tour/bake/drum/bake.cpp -lembree4 -lwebp -o "$work/light"
for mode in fine motion; do
  folder=$work
  if [ "$mode" = motion ]; then folder=$work/motion; fi
  node "$src/raw.mjs" tour "$folder" "$mode"
  python "$src/axes.py" "$folder/lamps"
  "$work/interlock" "$folder/lamps"
  "$work/contacts" "$SOURCE/bake/scene" "$folder/lamps"
  test ! -s "$folder/lamps.crossings"
  (cd "$SOURCE" && "$work/light" "$folder/lamps" 10312147 10768874 224 2 "$folder/lamps.omit")
done
node "$src/pack.mjs" "$work" "$work/mounted.bin"
cmp "$work/mounted.bin" tour/dist/data/elevation/mounted.bin
node tests/mounted.mjs "$work/mounted.bin" "$work"
for detail in fine draft; do
  cp "$work/original.mask" "$work/$detail.omit"
  "$work/contacts" "$SOURCE/bake/scene" "$work/$detail"
  test ! -s "$work/$detail.crossings"
done
```

Floating-point results can differ across machines. Investigate a mismatch before accepting a new distribution. The length and SHA-256 in [mount.mjs](../../src/mount.mjs) apply to the decompressed payload. Update its validated totals and the motion buffer capacity together if the topology changes.
