# Optional Rotunda arch profile

The live tour can draw a second version of the drum from the [photo measurements](../../../atlas/drum/README.md). Look for **Twenty arches below the dome** under **Architectural studies**, or open [bay 18](http://127.0.0.1:3000/#drum-18). The inspection position floats inside the drum at 18.39 m in the model. Use the chevrons or square brackets to move between bays. Drag, zoom, use the ruler, press R to face the bay or G for the lighting study. Compare **5.1** and **Photo estimate** from the same eye position. Escape returns to the floor or to the interrupted route. Opening the study leaves the separate setting for the rest of the church unchanged.

For the entire visit, use **Viewing options → Rotunda arch study** or [the Rotunda with the estimate](http://127.0.0.1:3000/?drum=1#rotunda). The default tour, previously rendered views, 360° panoramas and external editing files keep the 5.1 geometry. The estimate is available in the live renderer, including the software path and the optional ThreeRT renders. If the extra packet is missing or fails validation, the tour uses the original model.

## Geometry and light

[observedDrum.mjs](../../model/observedDrum.mjs) models two circular segments at the head of the arch. The position of the masonry is evaluated on the inner cylinder with a radius of 10.51 m. The model uses a common opening width of 1.586 m, a ring width of 0.379 m and a spring height of 19.16 m. The estimated recess is 0.146 m for all 19 blind arches. Nine bays have primary depth estimates, two have supplementary readings and the others borrow that profile. Bay 18 includes a closed door and a guard rail. It does not include a conjectural passage. The number and edges of individual stones, colours and joinery are interpretive.

The two original material groups contain 25,760 triangles including the mouldings. The new packet contains 47,748 vertices and 62,834 triangles. Its original 5,515 moulding vertices and 5,600 triangles are compared exactly with the source geometry before packing. The packet has a separate light field. Embree evaluated 384 directions per source vertex with the surrounding church, 15,928,577 occluding triangles and 783 lamps. The optional surfaces have their own irradiance. Other surfaces retain the original baked fields.

[innerDrum.mjs](../../src/innerDrum.mjs) checks the header and decodes all material groups before exposing any of them. WebGL and the portable renderer select one profile per frame. The ray workers receive the same registered vertices, normals, UVs and local light. Changing the profile never edits the original vertex or index streams in place.

## Rebuild the optional packet

To run the tour, only the committed site is needed. Rebuilding the light field requires the full 5.1 raw scene and painted surface files used by the original baker. Keep that directory separate when testing against an older release. Install Node dependencies in the new tour, Python with NumPy, Embree 4, a C++17 compiler with OpenMP and the WebP headers and library.

From the development edition's `tour` directory, with `SOURCE` set to the tour folder containing the original `bake/scene.*` files, run

```sh
work="$(mktemp -d)"
node bake/drum/make.mjs . "$work"
g++ -std=c++17 -O3 -fopenmp -iquote bake bake/drum/bake.cpp -lembree4 -lwebp -o "$work/light"
python bake/drum/bake.py --tour "$SOURCE" --out "$work"
node bake/drum/pack.mjs . "$work" "$work/inner-drum.bin"
cmp "$work/inner-drum.bin" dist/data/inner-drum.bin
```

Check the mesh alone with `--check` on the Python command. Floating-point and ray intersection differences can change the final bytes between systems. For a new approved bake, update both `assets/inner-drum.bin` and the built packet. Update the vertex and triangle checks if the topology has changed. Each meshoptimizer stream is decoded and checked against its input during packing. Empty triangles at springs and cylinder caps are discarded.

From the repository root, run the browser tests against the local site. Set `PLAYWRIGHT_WEBKIT` or `CHROMIUM` if a system browser is needed.

```sh
python tests/drum.py chromium
python tests/drum.py firefox
python tests/drum.py webkit
CASE=gone python tests/drum.py
CASE=damaged python tests/drum.py
VIEW=drum-18 python tests/transport.py
```
