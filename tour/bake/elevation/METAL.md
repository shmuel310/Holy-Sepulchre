# The arch of lamps

In the tour, open [the Edicule metalwork](http://127.0.0.1:3000/#metalwork) under **Architectural studies**, or read the stop notes at the Edicule entrance. Try the [middle painting in the photograph](http://127.0.0.1:3000/#metalwork?part=7&finish=compare&marks=1). Drag to turn the study, pinch or use the wheel to zoom and use the hand or Shift to pan. Select a part to move in close. Choose **Plaster** and move the light to inspect relief without the colours of the photograph.

The two outlines show the estimated painted boundaries and the earlier model. **Compare** locks the view to the lens of the source photo. Its divider moves without changing the projection. Select **Data** to save camera references, the fitted and original positions and the image residuals. **Copy view** includes the direction, zoom, selection, divider, lighting and outlines. On a local file the link is a fragment that can be appended to the address of another copy of that same viewer.

## What the photograph constrains

The upper band includes thirteen small framed paintings. A line of hanging lamps appears below. Their positions differ between photographic campaigns. The comparison shows one arrangement in July 2018. It should not be read as a date for the manufacture, movement or replacement of any of the metalwork.

We kept all 188 accepted template matches in [matches.tsv](matches.tsv), including the original file coordinates, with 13 ellipse fits in [rims.tsv](rims.tsv). The relevant [reconstruction cameras](../../../studies/entrances/eastface/metadata.json) are indexed by image key. Each frame has four to seven primary observations by three or four photographers. We fit the centres with the existing radial cameras in unrotated source pixels. The loss is soft L1 on the horizontal and vertical residuals weighted by the match score raised to 1.15. Estimates of the outline come from the change in colour between the picture and gilding in two rectified views. We keep the displacement between those fitted centres and the matched image patches when comparing the different camera subsets.

| Comparison | Observations | Median residual in pixels | 95th percentile in pixels |
| --- | ---: | ---: | ---: |
| Original model against primary observations | 73 | 11.63 | 34.71 |
| Fitted to 2017–2019 | 73 | 0.85 | 2.64 |
| Hold out one photographer at a time | 73 | 1.50 | 6.48 |
| 2011–2015 photographs against the primary fit | 102 | 1.22 | 3.36 |
| 2022 photograph against the primary fit | 13 | 4.01 | 7.39 |

Omitting one photographer at a time changes individual positions by as much as 31.13 mm. This is a sensitivity check. It still shares the cameras, templates and scale. The 1.818 m first-to-last centre span depends on the registration. The pixel residuals do not measure absolute building accuracy.

The simulated metal, glazing, scrollwork, chains, cross, tapers, mountings and hidden surfaces involve interpretation. Their proportions follow traced lines, photographs and assumed depths. The small paintings and areas of ornament use image projection. The source includes glare and shadows. No new scan, independent scale or conservation survey is implied.

## Source and coordinates

The principal image is [Gary Todd's photograph of 9 July 2018](https://commons.wikimedia.org/wiki/File:Church_of_the_Holy_Sepulchre_The_Aedicule%2C_Which_Contains_the_Holy_Sepulchre_Itself_%2829430548248%29.jpg), [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/). The 4,210 × 1,910 crop starts at source pixel (890, 1740) of the 6,000 × 4,000 file. The crop supplies the comparison image and the projected textures. See [sources.json](sources.json) for file checksums and links.

Local axes are north, up and east in metres. The church coordinates are (3.258 + east, up, −north). The optional exported GLB has 36 movable parts in church coordinates and 579,408 triangles. Open it with the original transforms. If assembling a separate scene, check the existing decoration for overlaps. The main mesh, tour ruler and ThreeRT scene are unchanged. The interactive close-up uses a separate software renderer with studio lighting. A smaller geometry with 221,152 triangles is available on limited-memory devices.

## Check or build

Run from the repository root with Node 24, the dependencies for the tour and the plate renderer, Python with NumPy, SciPy and Pillow, and Playwright for browser tests. The browser needs no extra packages when opening the single-file study.

```sh
src=tour/bake/elevation
work=$(mktemp -d)
python "$src/frames.py" --check
python "$src/metalwork.py" --check
node "$src/cast-audit.mjs"
node "$src/metal-pack.mjs" --check
node "$src/gallery.mjs" "$work/arch-of-lamps.html"
node "$src/export.mjs" "$work/east-study.glb"
blender -b --factory-startup --python-exit-code 1 -P "$src/inspect_glb.py" -- "$work/east-study.glb"
python tests/metalwork.py "$work/arch-of-lamps.html" chromium
PHONE=1 NO_WORKER=1 python tests/metalwork.py tour webkit
```

The packet check reuses the compiled WebAssembly inside the checked-in reader and rebuilds the worker script. To rebuild both, use Clang and LLD 19 with the wasm32 target. Compare with the release before installing. A different toolchain can change the binary. To regenerate the texture from the original source JPEG, place it under its original title or as fac43.jpg in a directory and pass that directory to the optional last command.

```sh
cp tour/dist/data/elevation/metalwork.webp "$work/"
sh "$src/cast.sh" "$work/cast.wasm"
node "$src/metal-pack.mjs" "$work"
cmp "$work/metal-reader.bin" tour/dist/data/elevation/metal-reader.bin
python "$src/metalwork.py" --photos /path/to/originals --out "$work" --check
```

The drawing audit checks winding, triangle area, normals, texture coverage and calibrated camera round trips. The browser tests exercise selection, the two exports, replay, comparison, input and a failed first texture request in the production viewer. The optional GLB download and model notes beside the standalone file use the names east-study.glb and east-study.md.
