# Beneath the Rotunda

Visit [the camera study](http://127.0.0.1:3000/rotunda.html) after starting the tour server. From [the dome study](http://127.0.0.1:3000/#vault), choose the western or southern camera and open **Compare 13 photographs**. The independent 3D tour stays in its own tab.

Move the divider across a window or an arch. The slider always refers to the visible crop. Press **Photo** or **Model** to inspect one side. Pinch or use the wheel to zoom. Drag to pan. With the comparison focused, use the arrow keys to pan, Shift and the horizontal arrows to move the divider, plus and minus to zoom, or 0 to fit. The **ThreeRT** option appears for cameras with a checked render.

Turn on **Shared features** to see individual observations. Select one, follow it into a second photograph, or open both 3D estimates in the atlas with the ruler already set. A saved link records the camera, zoom, framing, divider, renderer and chosen observation. **Compare the two reconstructions** provides the method, statistics and CSV download. The credit beside each picture opens its original source and licence. The viewer includes the credits and notices offline.

Eleven of the thirteen views are also sources for the [drum section](../drum/README.md). **Inspect bay** opens a detail of the current photograph with the 3D comparison already on. The other two views offer the general study. Keep `drum.html`, `supports.html`, `rotunda.html` and `coverage-map.html` together for these links when using the offline editions. Rebuilding reads the camera and detail order from `atlas/drum/images.json`.

## What these numbers mean

Two photogrammetric reconstructions of the space share 13 photographs. The 16-view group and the 21-view group have different scale and orientation constraints. The displayed 3D coordinates are those in the corrected atlas. For each shared shot, registration.py projects 3D points through their own estimated camera and removes the stored projection residual to recover the measured image position. It accepts mutual nearest image matches within 0.01 pixel. The same pair of tracks must agree in three or more distinct photographs. No mesh distances enter the matching rule. There are 1,986 unique pairs and 6,789 observations.

The median distance between the two original positions is 513 mm. A diagnostic similarity fit from the first group to the second gives a scale of 1.02332, a small rotation and a translation. Five folds of withheld point pairs give a median residual of 25 mm and a 95th percentile of 152 mm. Shared cameras and correlated errors limit this check. It estimates agreement between these reconstructions. It cannot establish absolute accuracy, or decide which surface is correct. The diagnostic fit does not move the model, camera poses, ruler endpoints or displayed points. Stored endpoint coordinates and CSV distances are rounded separately to millimetres.

The photographs are the 1,280-pixel-wide study copies used in registration. The model images use the 21-view camera solution and its radial distortion. The complete mesh is traced through each selected lens with the panorama lighting, 12 samples per pixel and WebP quality 93. ThreeRT uses the compact tour renderer, a visible surface budget of 550,000 triangles, 24 lighting passes, a wider rectilinear field and two-dimensional resampling through the photographic lens. Each destination pixel combines four subpixel samples in linear light. The projection step verifies the complete-frame hash, worker, pose, dimensions, pass count, inversion error and edge margin. Illumination and exposure are interpretive. Occlusions, surface omissions, reconstructed finishes and lens error all affect the comparison.

## Rebuild the pages

Start in atlas/rotunda. Install Python 3.11 or later and Pillow with WebP support. The checkout already contains the rendered images, original study JPEGs, feature data and source notices. The two standalone HTML files can be kept side by side, with their original names, to follow ruler links offline.

```sh
python build.py --tour ../../tour --out ../../tour/dist/rotunda.html
python build.py --tour ../../tour --out rotunda.html --standalone
python ../build_map.py --tour ../../tour --out coverage-map.html
python test_study.py chromium
ROTUNDA_HTML="$PWD/rotunda.html" python test_study.py chromium
```

The checks use Playwright, Node and a local browser. The second test loads the standalone page over loopback and disables network access. The on-demand study downloads the selected image pair only. Switching renderers loads the corresponding additional image. The production comparison and its original files live in tour/dist/rotunda.

## Reproduce the analysis and renders

To compute the tracks from observations, extract the research archive and set COVERAGE to the path containing sources and metrics. Use NumPy, SciPy and Pillow. Keep the supplied outputs for comparison.

```sh
python registration.py --coverage "$COVERAGE" --photos ../../tour/dist/rotunda --out check
cmp check/cameras.txt cameras.txt
python render_cameras.py
```

Numerical libraries can change the final digits of the similarity fit. Inspect differences in the human-readable analysis before replacing checked data. For the full geometry projections, follow the [tour build instructions](../../README.md) through model and illumination generation and run `node bake/spherical.mjs` in tour. The renderer uses Embree 4, OpenMP and libwebp. From atlas/rotunda, run the following on Linux.

```sh
g++ -std=c++17 -O3 -fopenmp -iquote ../../tour/bake sight.cpp -lembree4 -lwebp -o sight
here="$PWD"
(cd ../../tour && OMP_NUM_THREADS=3 "$here/sight" "$here/cameras.txt" "$here/study" 1280 12 93)
python prepare_photo.py --photos ../../tour/dist/rotunda --plates study --out assets
```

To render one ThreeRT image, install the dependencies in [tour/rt/plates](../../tour/rt/plates/README.md) and choose a fresh output directory. The Vulkan option requires a functioning device and driver.

```sh
node ../../tour/rt/plates/render.mjs --cameras rt-cameras.json --id onion17 --mode study --out rt/onion17 --backend vulkan
node project_plates.mjs onion17
```

Re-rendered bytes can depend on device, driver and image library. Retain the corresponding manifest and run the build against the new images together. Keep the original archived nine camera pairs separate from these research cameras.

## Geometry overlays and model measurements

Choose **Outlines** to project the model edges over the photograph. The same lens and unmodified full geometry supply the outlines on both sides of the split, even when a ThreeRT image is selected. The outlines mark changes of depth and surface normal. A pigment boundary on flat plaster has no geometric edge. Very thin features can be missed. Glass and alpha-tested materials follow the panorama renderer.

Choose **Measure** to place two endpoints. Use the mouse or tap a visible surface. With the image focused, move the crosshair with the arrow keys and press Enter to set each point. Backspace undoes a point. Use **Details** to inspect and download the model coordinates. Measurements are 3D chords between visible model surfaces. Switching cameras clears the span. Saved links include the selected grid cells. The separate **Shared features** tool still uses measured image observations and the two reconstruction networks.

Each surface file has a depth grid sampled at cell centres at roughly two image pixels per step. A 16-bit integer stores the Euclidean distance from the camera in millimetres. The depth grid uses lossless horizontal and vertical differences, zigzag encoding and separate low and high byte planes. A separate 8-bit mask records edge strengths at the full image resolution. The gzip payload begins with SHS1 and four little-endian unsigned 16-bit dimensions for the image and grid. All 6,278,400 depth cells have a hit. The nearest-hit field is sampled, so zooming does not increase geometric resolution. Coordinates are recovered through the original radial lens. The browser warns if any adjacent ray differs in range by more than the larger of 85 mm or 3.25 estimated sample spacings, or when the neighbourhood is incomplete. The warning is a heuristic. A ray can land on a different feature without triggering it.

Reproduce the grids after preparing the same full panorama scene as above. Use the two-pixel setting when packaging. Use a separate output directory to compare a new generation with the original. The cross-check verifies the saved first-hit positions with an independent inverse lens calculation. Those tests concern encoding and projection, not accuracy of the building dimensions.

```sh
g++ -std=c++17 -O3 -fopenmp -iquote ../../tour/bake geometry.cpp -lembree4 -lwebp -o geometry
here="$PWD"
(cd ../../tour && OMP_NUM_THREADS=2 "$here/geometry" "$here/cameras.txt" "$here/raw" 2)
python geometry.py --source raw --out assets
python build.py --tour ../../tour --out ../../tour/dist/rotunda.html
python crosscheck.py
```
