# Measured in photographs

Open [the stone setting](http://127.0.0.1:3000/#measurements?site=unction&a=0&b=1&view=0), [the screen in the Chapel of Adam](http://127.0.0.1:3000/#measurements?site=adam&a=0&b=3&view=0) or [the Station of the Holy Women](http://127.0.0.1:3000/#measurements?site=women&a=0&b=4&view=0) after starting the local site. The same study opens from Architectural studies, the 3D ruler and the stop notes. It works in fixed views as well.

Choose a suggested pair or any two enabled marks within one study. Swap A and B to reverse the rise. Compare the picture and the rendered frame with the divider or keyboard slider. At higher magnification drag the picture to pan or drag the divider to compare. **Show both** fits the pair or selects a photograph with both marks. The filled circles track the 3D positions. The pale blue rings show individual observations on the photograph side. A projection can fall behind an object. The line can pass through surfaces.

Choose **See in 3D** to place both points at the relevant stop. Where the model provides two corresponding references, **Model** and **Photo** switch the points without moving the camera. **Photos** returns to the same pair and image. **Clear** restores the free ruler. The download includes the reference frame, source URLs, the two sets of coordinates where available and individual fixed-camera trials. The atlas link in the hosted version selects the original point IDs and frames the pair. The standalone companion uses adjacent files named `coverage-map.html` and `church-3d.html`. Ordinary links open the photographic study. Append `&ruler=1` to its hash query in the tour for direct 3D entry.

## Scope

| Location | Photos with marks | Observations | Marks | Eligible | Spans | With model points |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Stone of Unction | 10 | 43 | 8 | 6 | 15 | 6 |
| Chapel of Adam | 8 | 123 | 21 | 21 | 210 | 105 |
| Station of the Holy Women | 7 | 91 | 16 | 15 | 105 | 28 |
| Total | 25 | 257 | 45 | 42 | 330 | 139 |

All 45 manually placed marks are shared with the [evidence atlas](../../../atlas/README.md). Three corners have just one image ray and cannot supply depth. The other marks have at least three. Three photographs per location are included for comparison. The numerical work includes the additional camera observations. For example, a low view in the Chapel of Adam (`adamnew20`) has an estimated camera position in model masonry. Its observations are retained, but using it to render a comparison would show a wall.

The distances are straight lines between landmarks in a reconstruction. The X axis points toward the sanctuary, Y up and Z toward the court. The origin is the Rotunda centre at the main floor. The camera networks and the architectural model share inputs and scale. Agreement cannot establish absolute scale. A capital or the centre of a metal ball can be a reproducible reference without defining a clear opening, floor extent or usable width.

The 27 model references come from [anointing.mjs](../../model/anointing.mjs), [adam.mjs](../../model/adam.mjs), [adamGate.mjs](../../model/adamGate.mjs), [adamRock.mjs](../../model/adamRock.mjs) and [watch.mjs](../../model/watch.mjs). They include four ball centres, post axes at the base and head, the gate disk, two carved crosses, four corners of the outer window frame and eight shaft and scroll centres. These locations are kept separate from the measurements. The original surfaces, stop locations and architectural constraints are unchanged.

## Checks and interpretation

`evidence.json` records original point IDs, world coordinates, the camera centres, rotations, radial lens parameters, image sizes, source credits, digests of the registered JPEGs and each observation. To recover a marked pixel, subtract its signed residual from the fitted projection. The nine display images have integer marks recoverable within 0.01 px. For other images the recovered subpixel values are retained. For each point a separate equal-weight least squares fit uses the fixed cameras and marked pixels without the architectural terms. Drop each contributing camera from both ends to calculate sensitivity. Compare a trial to this refit, keeping the original constrained coordinates for the primary reading.

The viewer cautions when any omission changes the length by over 50 mm or shifts one endpoint by over 100 mm. These are display thresholds, not uncertainty bounds. A back corner of the covered altar in the Chapel of Adam moves by over a metre in one trial. The north-west plinth corner at the Station of the Holy Women also depends strongly on the cameras. Small residuals in the other views cannot rule out common errors in the camera network.

Run in `tour` with Python 3, NumPy and SciPy, Node.js 22 or later and the installed tour dependencies.

```sh
python bake/landmarks/compile.py
python bake/landmarks/check.py
node bake/landmarks/check.mjs
node bake/landmarks/companion.mjs dist/data/landmarks.bin measurements.html
```

The independent check decodes the three actual atlas packets, checks the 257 camera IDs and pixel residuals and recomputes 296 fits with a numerical Jacobian. It also traces 225 rays per rendered view. The browser data test checks every ordered pair in all three views, both address formats, model readings, source integrity and the image packet. Run `python tests/measurements.py chromium` and `python tests/measurements.py webkit` at repository root with Playwright for the served viewer.

## Regenerate the pictures

`images.json` describes the shipped packet, including the camera, worker, source JPEG and output hashes. Use `node bake/landmarks/companion.mjs` with a packet and its adjacent `.json` report. For the installed compact packet the builder finds the manifest beside the script.

The nine comparative pictures in this checkpoint use four-pass ThreeRT previews. The final study setting uses 24 passes. Both use Second bounce. The overscanned camera is built from the fitted optical axis. The renderer uses the same source eye point. For each destination pixel, invert the radial model at four subpixels and sample the rendered plate in linear colour. The comparison needs no artistic repositioning. Registration discrepancies are left visible.

To rebuild the camera files from the original evidence archive, run `register.py --atlas <atlas-directory> --source <npz-and-json-directory> --photos <jpeg-directory> --out <output-directory>` with Python, NumPy, SciPy and Pillow. The 25 JPEG inputs use the keys in `evidence.json` plus `.jpg`. To rebuild the matched pictures follow [the ThreeRT plate setup](../../rt/plates/README.md), use the exact nine JPEG files in the selection and run from `tour`.

```sh
for id in stoneT14 stoneT13 stoneT58 adamnew26 adamnew16 adamnew25 women22 women14 women29
do
  node rt/plates/render.mjs --cameras bake/landmarks/rt-cameras.json --backend vulkan --id "$id" --reflected --mode study --out "$frames/$id"
done
node bake/landmarks/pictures.mjs --photos "$photos" --renders "$frames" --out images.bin
node bake/landmarks/pictures.mjs --photos "$photos" --renders "$frames" --out originals.bin --source
node bake/landmarks/companion.mjs originals.bin measurements.html
```

For a quick pass use `--mode preview` and `--preview` on the packet builder. The compact packet limits its total to 1.5 MB. The independent full companion retains the registered JPEGs byte for byte. Check `images.bin.json` before installing it as `bake/landmarks/images.json` along with `images.bin` as `dist/data/landmarks.bin`. Rerun both checks before rebuilding the viewer.

## Photograph credits

Each credit below links to its Wikimedia Commons file page. The original licence applies to each photo including the resized WebP version. The comparison line, captions and controls are separate overlays. The source JPEGs used for registration can themselves be scaled copies of the originals on Commons.

### Stone of Unction

- [5277-20080123-jerusalem-stone-of-anointing.jpg](<https://commons.wikimedia.org/wiki/File:5277-20080123-jerusalem-stone-of-anointing.jpg>) · Adriatikus · 2008 · [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/)
- [5276-20080123-jerusalem-stone-of-anointing.jpg](<https://commons.wikimedia.org/wiki/File:5276-20080123-jerusalem-stone-of-anointing.jpg>) · Adriatikus · 2008 · [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/)
- [The Stone of Anointing, Church of Holy Sepulchre.jpg](<https://commons.wikimedia.org/wiki/File:The_Stone_of_Anointing%2C_Church_of_Holy_Sepulchre.jpg>) · Mario Hen · 2011 · [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/)

### Chapel of Adam

- [Holy Land 2016 P0775 Holy Sepulchre Adams Chapel.jpg](<https://commons.wikimedia.org/wiki/File:Holy_Land_2016_P0775_Holy_Sepulchre_Adams_Chapel.jpg>) · Fallaner · 2016 · [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)
- [Christian Quarter, Jerusalem P1110379 (5905541962).jpg](<https://commons.wikimedia.org/wiki/File:Christian_Quarter%2C_Jerusalem_P1110379_%285905541962%29.jpg>) · Ricardo Tulio Gandelman · 2011 · [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/)
- [Holy Land 2016 P0774 Holy Sepulchre Adams Chapel.jpg](<https://commons.wikimedia.org/wiki/File:Holy_Land_2016_P0774_Holy_Sepulchre_Adams_Chapel.jpg>) · Fallaner · 2016 · [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)

### Station of the Holy Women

- [Jerusalem Grabeskirche Innen Stelle der drei Marien (armenisch-orthodox).JPG](<https://commons.wikimedia.org/wiki/File:Jerusalem_Grabeskirche_Innen_Stelle_der_drei_Marien_%28armenisch-orthodox%29.JPG>) · Zairon · 2014 · [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)
- [Church of the Holy Sepulchre, Old City Jerusalem 38.jpg](<https://commons.wikimedia.org/wiki/File:Church_of_the_Holy_Sepulchre%2C_Old_City_Jerusalem_38.jpg>) · Hoshvilim · 2015 · [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)
- [The Church of the Holy Sepulchre (10805672105).jpg](<https://commons.wikimedia.org/wiki/File:The_Church_of_the_Holy_Sepulchre_%2810805672105%29.jpg>) · Jorge Láscar · 2012 · [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/)
