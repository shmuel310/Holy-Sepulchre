# The Edicule · inner doorway study
28 December 2026 · Work in progress, independent of release 3

The five angel views overlap at the low doorway from the Chapel of the Angel to the burial chamber. The fac152 photograph is an additional axial reference. See CREDITS.md for authors, licences and the plan. These calculations are an intermediate fit from photographs. They do not establish metric accuracy. No laser measurements are included.

## Check or export
From this folder run `python inspect_points.py` with NumPy installed. The script checks the stored reprojection residuals and dense sample files. Add `--ply` to write a sparse binary PLY for CloudCompare or MeshLab. Use a fresh folder if sparse.ply exists. Run `sha256sum --check SHA256SUMS` before regenerating data.

The local coordinates are in metres. X points north, Y up and Z east. The origin on the digitised +1.20 m section is pixel (1046, 785.6) at 233.5 px/m. For the working church frame use (Z − 0.79, Y, −X), then check control alignment before merging.

- inner/axial.npz holds the axial reference fit. In inner/lintel.npz, x gives camera centres, R camera-from-world rotations and Q the simple radial parameters (f, cx, cy, k). The keys list the view identifiers. X holds 497 sparse tracks followed by 19 manual controls. d indexes cameras and points for obs. The errors array is the projection minus the observation in pixels of the 1280 px wide study views. Median and 95th percentile residuals for the fitted tracks are about 0.52 and 2.10 pixels. These observations were also used for the fit.
- The five inner/lens*/cloud.npz files store local XYZ points, a matching score and a probable flag. The combined 1,549,474 samples include repeats, occlusions and outliers. The flag is a matching heuristic. A 2 mm depth step sets sampling density only.
- Inspect multiple views, mask visitors and occlusions, and reject conflicting depth estimates before modelling any sculpture. Keep evidence for unseen areas separate. Recheck the door opening and accessible paths in the tour. See the main project handoff for the wider modelling tasks.

## Recompute in a copy

Use Python 3.12, NumPy, SciPy, pycolmap, Pillow, OpenCV and a C++17 compiler with OpenMP. The initial five-view COLMAP registration is included under study/chamberangel-pilot/0. No acquisition or feature matching is needed. The following Linux commands start at that registration. Depth processing uses substantial temporary storage and overwrites working outputs. The supplied libraries contain functions for other views whose input files are outside this study.

```sh
export OPENBLAS_NUM_THREADS=1
python inner/chFrame.py
python inner/lintelFit.py
mkdir -p portico
g++ -fopenmp -O3 -std=c++17 frontmatch.cpp -o portico/match
OMP_NUM_THREADS=3 python inner/lintelDepth.py 23 25 14 17 21
python inspect_points.py
```
