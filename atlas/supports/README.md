# The Rotunda arcade

Open [the study](http://127.0.0.1:3000/supports.html) after starting the [local tour server](../../README.md). The hosted tour also opens this page from **Dimensions** at the twin shafts and from the Rotunda dome comparison. The standalone HTML includes all ten photographs, fonts, mesh packets, texture maps and the source register. Keep rotunda.html alongside it for the photographic registration study.

### Take a measurement

1. Look for the band on column 2. Select **Diameter above** in the table to locate the narrower readings of the two shafts. Open **Compare profiles** for a plot of all sections.
2. Use the support name above the 3D view to choose a different position. Select **Capital**, **Shaft** or **Base** below the model to move closer. The part buttons near the table isolate that piece.
3. Turn on the ruler. Pick the first point on the stone, turn the model and pick the second. The distance is the straight line between the picked points. **CSV** exports the endpoints, length, plan distance and signed rise. The picture control saves the marked view. The link control saves framing and lighting.
4. For keyboard use, focus the model and press **M**. Use the arrow keys to move the cross and Enter to place a point. Hold Shift for one pixel at a time, or Alt to turn the model between points. Delete clears the ruler.

### How to read the figures

W. Harvey's [1935 structural survey](https://archive.org/details/churchofholysepu0000harv), Plate I, provides the 16 support reference centres. The plan draws the centres at their relative horizontal coordinates. The arcs and the letters A to F are guides. The east end double shafts are omitted. Model coordinates have +X to the drawing's east, +Y upright and +Z to its south. Positions in the CSV use east, north and height in metres relative to the model's Rotunda datum. These axes follow the drawing. They have no geographic control here.

The four threshold trials in plan.json trace the interiors of the closed support outlines, seeded by the existing readings. Each trial uses the 17 ticks from −1 to 15 metres on the other half of the plate to establish scale. At threshold 108, the second reading gives 35.4032 pixels per metre and a fitted diameter of 22.009 m through the centres. The radial root mean square residual is 86 mm. The largest disagreement between centres from the two readings corresponds to 24 mm at this scale. The released model uses 35.35 pixels per metre throughout. Both readings share the historical drawing and its possible distortion. The test cannot establish today's dimensions.

Charles Coüasnon's [1974 study](https://archive.org/details/charlescouasnonthechurchoftheholysepulchreinjerusalem), printed page 31, gives two shaft heights and six diameters. The model already uses those eight values. The checks measure the shipped mesh independently of the generation parameters. They verify the encoding and interpretation of the published measurements. The heights of intermediate readings, the inclination, most hidden surfaces, the profiles of shafts 4–11, the present bases and the capitals are interpretations. The proposal that a single shaft was cut in two is a historical hypothesis.

The extraction retains the original 16-byte vertex records and every selected triangle, including winding and multiplicity. The 10 shafts have 21,840 triangles in 205 horizontal rings of 56 distinct points. Full supports, including the 6 piers, have 608,326 triangles. The pier crops take the visible masonry within the ground storey and omit faces crossing into the rest of the building. They are open at joints. This is a model study, unsuitable for construction or conservation decisions.

### Rebuild

Run these commands from this directory. For routine packaging, Python 3.11 or later and Pillow suffice. The builder can use the files already in tour/dist. Do not delete the shipped assets when rebuilding.

```sh
python build.py --tour ../../tour --out ../../tour/dist/supports.html
python build.py --tour ../../tour --out supports.html --standalone
```

To repeat the geometric extraction, install the tour's Node dependencies. For plan checking, install NumPy, SciPy and Poppler. Use the original Harvey PDF from the cited edition to repeat the scan reading. The script verifies the source file's SHA-256 and renders just pages 204 and 205. The check that uses plan.json needs no outside documents. The optional compiler step uses Clang and wasm-ld 19. The C++ renderer is freestanding, with a shadow depth pass, surface shading, a three-scale ambient term and orthographic triangle picking. It works without a GPU.

```sh
node columns.mjs
node extract.mjs --debug
python plan.py
# Optional repeat from the original survey file
python plan.py --survey /path/to/harvey.pdf --out /tmp/repeated.json
sh compile.sh
python build.py --tour ../../tour --out supports.html --standalone
```

### Verification

Install Playwright for Python and Pillow, then run from this directory. Chromium uses /usr/bin/chromium by default. For another location, set CHROMIUM. To run accessibility checks set AXE_PATH to a local copy of axe.min.js. Set SHOTS to a scratch directory for screenshots.

```sh
python test.py chromium
SUPPORTS_HTML=supports.html python test.py webkit
python test.py firefox
```

The browser tests block outside requests. They visit all sixteen models, check the ruler in 3D, compare eight published readings, inspect 205 profiles, verify the PNG and CSV files, and exercise the viewer at desktop, tablet and phone sizes. The standalone run disconnects after the single HTML response.
