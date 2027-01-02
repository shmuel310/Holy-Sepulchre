# Open a 5.1 download with the new viewer

Open the separate **visit.html** in a current desktop browser. Choose the original **holy-sepulchre.html** or **holy-sepulchre-small.html**. After verification, choose **Open tour** to use it immediately. Leave the original in place for the duration of the visit. Choose **Save HTML** to make a fully self-contained copy that you can open on its own. Allow space for the indicated download. A phone's file preview may disable scripts or run out of memory.

**Open tour** reads the local file when a view needs its resources. The update contains the revised viewer, styles, a resource directory and the new rendering modules. It checks all 8 MiB chunks of the selected file against the original 5.1 release before use. All executable code for this mode comes from the update. It reads the old file as data. No upload or local service is involved. Only external reference links need a connection.

**Save HTML** assembles a Blob using slices of the original and the new viewer. This preserves the original photographs, model, voices, plans and panoramas, including their image dimensions. The new HTML can be renamed. The study HTML files are separate optional downloads.

The updater reuses the encoded trailer for both **Open tour** and **Save HTML**. The additional packages include the [registered measurements](../landmarks/README.md), nine full-model surface grids, the [Edicule plan ruler](../sections/README.md), the [carved doorway and its six camera views](../doorway/README.md), the [St Helena scan reader](../surveyRoom/README.md) and the [Fine surfaces](../../rt/fidelity/README.md) renderer. These can be opened even when the selected 5.1 file predates the measurement viewer. The [browser checks](../../../tests/reader_assets.py) compare the number of available resources with the current distribution, check the packaged doorway and St Helena files byte for byte, then open the 65 mm doorway reference and the 551 mm model section in the 3D ruler. See [shell.mjs](shell.mjs) for the shared list of additions.

The Edicule entrance and south façade studies use 12 photographic packets with both lighting modes. Five south façade point blocks and two Edicule blocks are embedded in their atlas paths. These studies use the local 3D reader and work without loading the separate atlas page. **Open in atlas** requires the atlas itself.

## A panoramic visit on its own

For a smaller file that opens directly, build the separate 360° edition with `node bake/pocket.mjs ../church-360.html ../panorama-cache`. Visitors can follow all 16 tours from 134 positions. Each viewpoint has its own 360° image, timed narration or text, and close-ups. The 3D file also supports free movement and the lighting, plan, section and measurement tools.

## Reproduce

From the repository's `tour` folder, with Node.js 24 and the committed site, put both original 5.1 offline downloads into an input directory. This tool checks their size and SHA-256 digest against the releases. It writes the output through a temporary file.

```sh
node bake/edition/build.mjs ../edition5 ../visit.html
```

[The updated viewer](../../src/lighting.js) must be built into `dist/viewer.js` first when editing source. The normal offline builder and the update share [the same shell code](shell.mjs). When adding new resources, register them in the additions list and preserve the original order of existing resources. If replacing any existing resources, revise this updater too.

The builder reports expected sizes and SHA-256 digests. The initial update was compared against two independent runs of `bake/standalone.mjs` with the same assets. Those checks used the full 5.1 panorama set and its compact gallery and panorama caches. For each size, the output from Chromium's download matched the corresponding fresh build byte for byte. The actual sizes and digests change with viewer updates.

Run from the repository root with Python 3.11 or later, Playwright and the browser engines installed.

```sh
SAVE=1 AUDIO=1 python3 tests/edition.py visit.html edition5/holy-sepulchre.html
SAVE=1 RENDER=1 python3 tests/edition.py visit.html edition5/holy-sepulchre-small.html
python3 tests/edition.py visit.html edition5/holy-sepulchre.html firefox
python3 tests/edition.py visit.html edition5/holy-sepulchre-small.html webkit
```

The test rejects an unrelated HTML, cancels a real file check and rejects a sparse file with the correct size and altered content. It visits the model, checks guides, map, gallery and light study. SAVE requires additional temporary space. AUDIO decodes all 33 voice tracks independently of the guide controls. RENDER invokes the actual CPU worker twice. PRINT=1 also exercises both additional 4K print binaries at reduced resolution and pass count. Chromium receives just the launch HTML through a Playwright route because the managed browser blocks direct file navigation. Firefox and WebKit use the file path. All runs block external requests. The headless Firefox test host reported audio sink errors, which exercised the guide's timed fallback. Audio playback and independent decoding were checked in Chromium.

## Open a smaller download with internet

Open **church-3d.html** in a current browser with internet access. The download includes the updated interface, both opening images, the courtyard, its recording, the texture atlas, nine matched photographic comparisons, the two entrance studies, the carved doorway, the St Helena reader and the local rendering tools. The first 3D view downloads a further 24.8 MB for the mesh. Other rooms, high-resolution surfaces, panoramas, reference photographs and recordings load as you explore. The low-power setting keeps the first mesh and requests fewer textures. To compare the bay with matched photographs, open **drum.html** separately and select the same bay number.

The file reads from the project's public GitHub Pages site. It checks the size and SHA-256 of model, lighting, audio, panorama and texture downloads before use. Display-only images such as gallery thumbnails load through the browser's image loader. The Pages site must remain reachable and its files must match the export. A broken or incomplete mesh download triggers a retry, then offers a reload. Use the full or compact offline edition above to avoid this dependency.

From the repository root with the committed distribution and checksums, build and exercise the starter with

```sh
node tour/bake/edition/stream.mjs church-3d.html
STREAM_HTML="$PWD/church-3d.html" python3 tests/streamed.py
ENGINE=webkit STREAM_HTML="$PWD/church-3d.html" python3 tests/streamed.py
```

The browser tests serve the checked-in assets for the Pages URLs. They interrupt the first mesh transfer and change one byte of a lighting file to exercise verification. The generated HTML belongs outside the published site.
