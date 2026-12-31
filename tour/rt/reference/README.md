# Matching the courtyard at night

The study at [#parvis-night](http://127.0.0.1:3000/#parvis-night) displays the south entrance in a historical photograph beside three model views. The location of each match in the image is independent of the lamp arrangement used in the illustrations. Toggling **Camera matches** reveals blue circles on the photograph and gold diamonds on the model side. Only the *rendered* images receive the fitted lens distortion.

## Source records

* [Hynek Moravec, Holy sepulchre night 9092.jpg](https://commons.wikimedia.org/wiki/File:Holy_sepulchre_night_9092.jpg), October 2006, [CC BY 2.5](https://creativecommons.org/licenses/by/2.5/). The original 1,330 × 1,800 JPEG is in this folder. In the tour it is a full-size lossless WebP. The switch draws an independent vector layer above the photo.
* [Zairon, Jerusalem Grabeskirche Fassade 6.JPG](https://commons.wikimedia.org/wiki/File:Jerusalem_Grabeskirche_Fassade_6.JPG), 5 March 2014, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/), is the daylight reference, identified as `front165` in [the entrance image register](entrance-sources.tsv).
* `south-entrance.ply` is the 931,088-point photographic reconstruction from the separate **Photogrammetry** archive. Use the points as distributed with the archive. The source photographs, authors, licences, acquisition dates and checksums are in `entrance-sources.tsv`. The fitted matches and derived point layer are available under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). The source photographs retain their respective terms.

## What the fit measures

The coordinates in `matches.npz` are 421 candidate pairs. The `x` array contains entrance-local 3D coordinates in metres. The `u` array contains feature locations in pixels in Moravec’s original photo, measured from the upper left. The calculation uses SIFT descriptors on locally contrast-adjusted grayscale data. It pairs a feature on the night photograph with a feature on the daylight photograph, then matches the daylight pixel with a projected point in the entrance reconstruction. This step produces 563 descriptor pairs and filters them by position and distance from the nearest point to obtain the 421 candidates.

A robust perspective fit over candidate focal lengths is refined jointly for pose, focal length, principal point and first-order radial distortion. The archived solution retains 187 pairs below six pixels. Repeated features mean that these pairs use 175 distinct image positions and 173 distinct 3D points. The fit uses all accepted inliers. These are residuals on the fitted data. They do not constitute an independent test of the building dimensions.

| Original image residual | Result |
| --- | ---: |
| Median | 0.844 px |
| 90th percentile | 2.332 px |
| Under one pixel | 115 of 187 |
| Under two pixels | 156 of 187 |

The camera in `pose.json` uses the south entrance coordinate frame. Add (20, 0, 24.165) metres to its centre to place it in the model frame. Camera-space coordinates use right, down and forward. The Three.js camera uses right, up and backward. The refit projects the ray (X/Z, Y/Z) from camera space to pixels using `f · (1 + k · r²)` and the stored principal point. The published pair uses a pinhole rendering with 18% overscan that is resampled to reproduce this distortion. The lamp locations are inferred. Door position, flare, ambient lighting, exposure, surface wear, later repairs and shadows limit direct image comparison.

## Repeating the calculation

These commands start in the archive root containing `tour` and `tests`. The preparation used Python 3.12, NumPy 2.3.5, OpenCV 4.12.0 and SciPy 1.17.0. The fast check only needs NumPy.

```sh
python tour/rt/reference/calibrate.py --check
python tour/rt/reference/calibrate.py --output scratch/refit
```

To recreate the candidate matches themselves, first obtain the separate point data and Zairon’s full-resolution photograph. The script checks the original JPEG checksum and reports whether the two arrays match the archive. The order returned by SIFT can differ across builds.

```sh
python tour/rt/reference/candidates.py /path/to/south-entrance.ply /path/to/front165.jpg scratch/candidates.npz
```

To capture the comparison again, install Playwright (Python), Pillow and NumPy and make Chromium available, plus Node 24 to serve the tour. The script starts and stops a temporary local server. It writes to a separate directory and never changes the photo.

```sh
OUT="$PWD/scratch/entrance" python tests/fitLight5.py
OUT="$PWD/scratch/entrance" python tour/rt/reference/warp.py
```

The three files `match0.webp`, `match1.webp` and `match2.webp` correspond to daylight, low sun and lamplight. Compare them against `tour/dist/data/plans/parvis-0.webp` through `parvis-2.webp`. Image encoders, rounding and the browser may affect the bytes. The source camera refit on the preparation machine reproduced the stored projections to within the precision of the computation.
