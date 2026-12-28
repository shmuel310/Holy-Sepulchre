# Church of the Holy Sepulchre, Jerusalem
## Entrance studies for the virtual visit

This archive accompanies the interactive measurement report. Open measurement-report.html in a current browser to view the comparisons without a connection. For the 3D data, open portico/south-entrance.ply and eastface/edicule.ply in CloudCompare or MeshLab. The point sets use different local coordinate frames. Use the transforms below to bring them together.

These points are estimates derived from overlapping photographs with scale supplied by drawings and estimated heights. They represent a selection of visible surfaces on two entrances. Aerial coverage, concealed surfaces and empty areas have no inferred samples. There is no independent survey control or terrestrial laser scan in these files. The triangle mesh uses some of the same photographic material. A fit to the point sets cannot establish real-world accuracy.

### What is included

* **portico** contains the south entrance, a dense point set, a smaller set of matched features, the image register and the 16 points used to scale it. The browser point viewer offers a reduced sample. This archive includes all retained points.
* **eastface** contains the Edicule's east face. The two input photo sets overlap. The image table has a row per registration and the source index in metadata lists unique inputs.
* **photo** contains Vysotsky’s separate photograph of 5 November 2018, the projection check and the camera solution. The image was excluded from the 3D point matching. Ten marked positions determined the camera. Twenty other hand readings in the same photograph form the check. The camera is fitted to the model and the landmarks are at named model positions. Image distance alone gives no 3D error bound.
* **browser.json** records geometric displacement in millimetres between the uncompressed master and the full-detail browser model, by area and by streamed file. A position used by several meshes may occur more than once. Moving and economy modes can display simplified shapes. The numbers here refer to the full model.
* **compare.json** gives all depth results, the map colours and the rectangular sample areas. Each folder has a CSV with the same statistics. Individual samples can overlap between areas.
* **verify.py** recalculates camera projections and every regional depth statistic directly from the data. It also checks the hashes of the released files and verifies the model intersections against the corresponding triangles. It uses Python 3.10 or later with NumPy. From this folder, run

      python3 verify.py

  To create an additional coloured PLY for each façade, with signed differences in metres, run

      python3 verify.py --colour

  The script writes these files in the current working directory and leaves the originals alone. It refuses to overwrite a coloured file. A missing hit has a NaN difference. The colours encode the absolute differences in depth using the scale shown in the report. Each point gets its own colour here. The report map takes a median over each cell.
* **photo/entrance_verify.py** contains the hand-picked observations and the camera fit. It needs NumPy and SciPy. If run in a separate working directory it writes the fit results to portico/check below that directory. The supplied calibration is sufficient for verify.py.
* **measurement-report.html** includes the images, plans, credits and reference list. The report can be shared separately. Internet access is needed to follow source links.

### Units and frames

One model unit is one metre. The church frame uses positive X towards the east end, positive Y up and positive Z towards the south courtyard. This frame is local. No geodetic position or elevation datum should be inferred from it.

* For the south entrance local point (x, y, z), the model position is (20 + x, y, 24.165 + z). The origin is near the centre between the portals at courtyard level.
* For the Edicule east face local point (x, y, z), the model position is (3.258 + z, y, −x). Positive local Z points towards the Catholicon.

For both sets, local X points to the right as you face the façade, Y increases upwards and Z increases out from the face towards the viewer. PLY positions are three 32-bit little-endian floats, then three 8-bit sRGB channels and one further float. The last value in the dense files is a relative matching score or support measure. These scores are not distance uncertainties. The sparse south-features file gives reprojection error in pixels.

All camera metadata uses its respective entrance frame. To project local point P, compute (X,Y,Z) = R × (P − centre). Set U = X/Z, V = Y/Z. For params = [f, cx, cy, k], the pixel coordinates from the upper left are (cx, cy) + f × (1 + k × (U² + V²)) × (U, V). The photo/projection.tsv differences are projected minus observed. These landmarks use the 1,280 by 853 reference photo. Camera parameters include measured or fitted radial distortion.

### Depth and uncertainty

Each depth.tsv gives the source Z quartiles and the original pixel rectangles, using an image scaled to 1,280 pixels wide. The portico rectangles use the 1,584 pixel image height. The eastface rectangles use its unrounded scaled height of 1,706.6667 pixels. The number originally assigned to a patch may differ very slightly when reprojecting the stored floating-point points. The numerical comparison uses the reprojected points.

For each PLY sample the first full-resolution model triangle on that camera sightline was tested between local Z = +1.1 m and −2.4 m, with a 0.8 mm offset from the near limit. Model depth minus point depth is a signed displacement parallel to the entrance normal. Positive means the model surface is further out. It is neither perpendicular distance to a curved stone nor distance along a unit ray. Model geometry includes thin fittings and transparent elements. At edges a ray may reach a different surface. No points are filled into empty cells. Missed rays are excluded from numerical depth results. Blocked doors, shadows, glass, objects moved between photographs and unobserved surfaces limit coverage.

The depth CSV headings bias, median, rms, p90, p95 and max are in metres. Bias is the signed median. Median, p90, p95 and max use absolute values. RMS is the square root of the mean squared signed difference. within10cm is a fraction between 0 and 1. The last eight south rows cover heights of 0.21, 4.36, 4.99, 8.64, 10.21, 12.37, 14.88, 18.51 and 20.08 metres in consecutive half-open intervals.

Each hits.bin has the same order and record count as the dense PLY. Each 8-byte record is one little-endian float32 for local model Z and one signed little-endian int32 triangle number. Missing rays contain −8 and −1. Each triangles.bin records only the model triangles touched by the check. A record holds the signed 32-bit triangle number and the three XYZ positions as nine float32 values, in church coordinates. IDs are zero based, in the order of the decoded full mesh. All values are little endian. This small subset lets a reader verify the reported surface points and statistics. It omits the rest of the model, so it cannot independently establish line-of-sight visibility.

### Sources and reuse

The point sets, derived intersection records, measurements and corresponding comparison graphics are shared under Creative Commons Attribution-ShareAlike 4.0.
https://creativecommons.org/licenses/by-sa/4.0/

Keep the relevant sources.tsv, metadata.json and attribution with derived files. The photo sources and unmodified images retain the original terms indicated for each work. The source registers give author, date, image page, licence and the input URL. Photographs were aligned and used to triangulate, compare patches, sample depth, filter and colour architectural surfaces. South entrance colours come from Zairon's sixth façade photo. Edicule colours come from Yousef Odeh Photos (2022). The full report names model surface, map and drawing sources. Nothing here implies endorsement by a source or custodian.

The extra 2018 image is "Holy Sepulchre (Jerusalem) + Ladder 2018" by Vysotsky, Wikimedia Commons, CC BY-SA 4.0. The original 1,280-pixel thumbnail is preserved in photo/front91.jpg. The interactive view shows overlaid marks and a corresponding render.
https://commons.wikimedia.org/wiki/File:Holy_Sepulchre_%28Jerusalem%29_%2B_Ladder_2018.jpg

W. Harvey, Church of the Holy Sepulchre, Jerusalem, Structural Survey, Final Report (1935), south elevation.
https://archive.org/details/churchofholysepu0000harv

K. C. Lampropoulos, M. Apostolopoulou, E. Tsilimantou and A. Moropoulou, Heritage (2022), Figure 2, scale and shrine plan. CC BY 4.0.
https://doi.org/10.3390/heritage5010004

A. Georgopoulos and colleagues (2017), geometric documentation of the Holy Aedicule. The publication provides context and sections. CC BY 3.0.
https://doi.org/10.5194/isprs-archives-XLII-5-W1-487-2017

Original verification scripts in this collection may be used, copied, modified and redistributed with or without attribution under CC0 1.0.
https://creativecommons.org/publicdomain/zero/1.0/
