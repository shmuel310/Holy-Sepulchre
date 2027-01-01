# Illustrated field guide

Open **illustrated-guide.html** on its own in a browser. All 18 pictures, the search index, photographic details and comparison sliders work without internet. Use the arrow keys in the gallery and select a picture to magnify it.

To follow the links, save the appropriate tour file in the same directory. **church-3d.html** opens the interactive 3D visit with internet. **church-360.html** opens the panoramic visit offline. Choose **Tours** to follow a route or **Find** to search for a single viewpoint. Select 3D or 360° in either section. Links in the architectural notes go to the 3D visit.

The guide takes its route order and times from the [tour stops](../../src/stops.mjs), its previews from the published rendering sheet and the arch outlines from the [Rotunda study](../../../atlas/drum/README.md). Its two rectified photographs have the same horizontal and vertical scale. Both are displayed looking at the wall from the inside. The arch outlines in bay 11 share the springing position fitted in the first photograph. The viewer compares shape, independently of the depth calculations made from other camera positions.

## Rebuild from the project root

Use Node.js 24 and the committed distribution. The guide generator does not need previously generated HTML or the model export directory.

```sh
npm ci --prefix tour
node tour/bake/illustrated/build.mjs illustrated-guide.html
GUIDE_FILE=illustrated-guide.html python3 tests/guide5.py
```

The checks use Python Playwright and Chromium. Set `CHROMIUM` to the path of the browser executable or set `ENGINE=webkit` for the Playwright WebKit build. The test verifies every route link in both modes, all image decodes, the plan slider and both lighting controls, the outline switch, the search and the local licence downloads.
