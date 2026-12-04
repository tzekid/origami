# Your first folds

Learn origami with real paper. Open the [live course](https://origami.plosca.ru/). This repository builds the Roc-hosted app, standalone HTML and printable booklet.

The [beginner course roadmap](ROADMAP.md) tracks the learning path, the next model, release checks and paper trials.

## Paper guide

Nine movement examples and ten common folding problems link to specific lesson steps. The guide remembers the source lesson and position in the address, so looking up another model does not update its progress. A learner can return to their own fold directly, or revisit the same guide section. The hosted guide and examples also work without JavaScript. The offline no-script edition links within the full course and uses browser Back to retrace a lookup. The printable guide is page 2 of the booklet; each entry lists its lesson, step and printed page.

The seventh lesson is a traditional kite-base swan. It introduces matching an entire sloping edge to a center crease, then shaping a neck while holding the tail still. The last two steps use a side profile. The paper guide covers the kite base, setting the outside fold and three common faults. From the last two steps, a learner can revisit the fold that trapped the neck or beak and return without changing saved progress. Each model keeps its original progress key.

The eighth lesson is the traditional **Masu box**. Use a thin 20 cm square. The lesson shows each end from the learner’s working position, with a middle still for its corner folds and rim wrap. The final check uses dry paper scraps. The original course text and diagrams draw on the [tactile Masu instructions](https://www.origamiforblinde.dk/en/models/masu.html) and the [Queensland Government’s Sally’s Drawer handout](https://earlychildhood.qld.gov.au/newsResources/Documents/sallys-drawer-masu-box.PDF).

On the [Masu box introduction](https://origami.plosca.ru/lessons/box), select **Inspect box in 3D** on the illustration to examine the finished tray before folding. Drag or use the keyboard to turn it, and pinch or use the zoom buttons for a closer look. Done, Escape or a tap outside returns to the same introduction. The introduction and its still work without JavaScript.

## Structure

- `course/reference.js` owns the guide entries and generates their reading and print links.
- `course/lessons.js` owns the original text, step order, layer selection, and geometric destinations. `paper.js` constructs the diagrams and creases. `fan.js` models the pleated stack and end-on zigzag. `teller.js` uses the shared fold geometry for the flat steps and models four hinged finger pockets for the opening. The same authored course feeds the Roc server, offline player and booklet.
- `course/box-lesson.js` and `course/box.js` contain the Masu box instructions and original static SVG poses. To check the authored crease geometry and every generated pose, run `python3 authoring/box/render.py` with NumPy 2.3.5. Pass `--write` to regenerate the diagrams. The learner app uses the checked-in SVG source.
- `roc/app/main.roc`, `routes.json` and `views/` implement the server-rendered catalog, paper guide, preparations, numbered steps and finish checks. The build creates `Course.roc` plus the native render modules.
- `course/controls.js` handles diagram playback, pause and still selection. `state.js` keeps progress on the device. `hosted.js` enhances the real pages. `views.js` and `standalone.js` support file-only use.
- `packaging/` contains the private Wi-Fi launcher and offline QR encoder.

From the introduction or finished-model page, choose **Print this lesson** to preview one model, then choose **Print** or **Open PDF (new tab)**. Each file includes the paper setup, diagram key, steps and checks. The single-file course can print the current model offline. The Mac handoff includes the eight model PDFs in **Print a lesson**. Use **Fit** when printing the A4 sheets on US Letter.

## Build

Use an Apple Silicon Mac with Roc 0.1.0, Zig 0.17.1, Node.js, Python 3, Xcode command-line tools and Google Chrome. For the booklet and tests, install the two development dependencies and the matching Playwright WebKit browser. The distributed application has no npm dependencies.

```sh
npm ci
npx playwright install webkit
./build.sh /path/to/roc-web-framework /path/to/roc-web-sdk-origami.d6c3d4417b-arm64mac.tar.gz
```

Both build scripts read [framework commit `d6c3d44`](https://github.com/tzekid/roc-web-framework/commit/d6c3d4417b07c7b06c3a8003f6cc114387d51a0b) from a local Git clone containing that commit. They export its CLI into a fresh directory, verify the supplied SDK's SHA-256 and target, and replace the generated SDK installation before checking and linking the app. A build started with an older `roc/sdk` or `build/linux/sdk` picks up the pinned platform, including its URL query helper.

Download the target archive from the [Origami SDK assets](https://github.com/tzekid/origami/releases/tag/framework-sdk-d6c3d44). The SHA-256 pins used by both scripts are in [packaging/framework_sdk.py](packaging/framework_sdk.py).

- Apple Silicon Mac, `arm64mac` — `a0f08c1d2e06e5f2fb732c9e07d68861adbf6ff7e72fd1701e8114386cc5d210`
- Baseline x86-64 Linux, `x64v1musl` — `0f1fcb9c323ee653d24e362994d662ff5148181886c31beab81a99ede092a0fd`

The two archives were produced in separate clean source exports of the pinned commit with Roc 0.1.0, Zig 0.17.1 and the framework's locked dependencies. To build an SDK from a clean export, run the following command there with `TARGET` set to the desired target and `OUTPUT` to an absolute output directory.

```sh
python3 tools/package_sdk.py package --target "$TARGET" --version origami.d6c3d4417b \
  --build --out-dir "$OUTPUT" --work-dir "$OUTPUT/native-build" --jobs 4
```

For the cross-build of the Linux SDK on Apple Silicon, set `CMAKE_TOOLCHAIN_FILE` to an absolute file containing `set(CMAKE_SYSTEM_NAME Linux)` and `set(CMAKE_SYSTEM_PROCESSOR x86_64)` on separate lines. The packager supplies the Zig compiler and archiver wrappers. Use the published archives for the exact build inputs recorded above.

## Verify

In one terminal, run `dist/Origami/Open on phone.command` with `--loopback --no-browser` (quote the path). In another run the following commands.

```sh
node tests/geometry.cjs
node tests/review.cjs --hosted
node tests/review.cjs
node tests/parity.cjs
node tests/reference.cjs
swift tests/readqr.swift tests/qr.png http://127.0.0.1:8747/
```

The tests exercise first entry, all models, playback, recovery, completing, refresh and resume, small and reduced-motion layouts, keyboard, storage denial, the unenhanced native HTML and comparison of the server SVGs with the generated geometry. The hosted and standalone suites run in Chrome and WebKit.

For native touch tests, use `xcodegen generate --spec tests/ios/project.yml` and boot a dedicated iPhone Simulator. Open `http://localhost:8747/` in its Safari with a fresh website storage origin. Run the FoldAcceptance scheme on that simulator with parallel testing disabled. For the focused `testGuidedSpatialFolds` journey, set `TEST_RUNNER_ORIGAMI_TEST_URL` in the xcodebuild environment to open another catalog directly. The test changes progress in that simulator. No learner identity or device setup is needed for the published course.


## Teaching references and assets

The lesson instructions, fold coordinates and diagrams are original. Traditional fold references include [Kids Web Japan](https://web-japan.org/kidsweb/virtual/origami/exploring02b.html), [The Japan Society](https://www.japansociety.org.uk/rsn/lessons/resources/RSN-Resources-OrigamiCup.pdf), [Richland Library](https://www.richlandlibrary.com/blog/2021-04-26/origami-corner-bookmarks), and [Robert J. Lang on diagram conventions](https://langorigami.com/article/origami-diagramming-conventions/).

The [Asian Art Museum’s paper fan activity](https://education.asianart.org/resources/decorate-and-fold-a-paper-fan/) illustrates alternating pleats and a pinched grip. Our square-paper version marks eight panels by repeated halving and holds the grip by hand. The fortune teller’s two rounds of corner folds and four-finger grip were checked against the [Origami Resource Center’s sequence](https://origami-resource-center.com/fortune-teller/) and [Petersfield Museum and Art Gallery’s illustrated instructions](https://www.petersfieldmuseum.co.uk/sites/default/files/Downloads/MCM%20Engagement%20Fortunte%20Teller%20%281%29.pdf#page=2). The pinched fan and finger-pocket opening diagrams are schematic. Neither reference provides evidence of beginner testing for this course.

The swan uses original instructions and diagrams. Its fold order and neck shaping were checked against [Origami.me’s traditional swan](https://origami.me/swan/) and [Origami Plus’s swan](https://origami.plus/origami-swan). A geometry check can verify paper landmarks; unassisted first-time folding still needs observation.

The flat house follows the photographed double-gate version in the [Santa Monica Conservancy instructions](https://www.smconservancy.org/wp-content/uploads/2020/03/Origami-House-Instructions.pdf) and [Gippsland Homelessness Network campaign kit, pages 10–13](https://www.gippslandhomelessnessnetwork.org.au/assets/2023/campaign-kit_v2.pdf#page=10). Its two pocket squashes have independently selectable Before, Open pocket and After views. The open view is an original angled schematic. The horizontal entry lip, stationary lower wall, level eaves, and final turnover were checked against the photographs. Neither source establishes learner success with this implementation.

The opening image is a generated illustration of hands pressing a diagonal crease. Lesson diagrams come from the geometric model. The bundled Bricolage Grotesque Latin font is from Google Fonts and carries the SIL Open Font License in `course/font-license.txt`. Project Nayuki's QR encoder carries its MIT notice in `packaging/qrcodegen.py`. The release SDK supplies the framework and dependency notices copied by the build. Those notices apply to their respective components.

## Build the public Linux edition

With the same compiler and development dependencies, use the baseline x86-64 musl SDK from the Origami SDK assets above. The script runs on Apple Silicon or Linux with a target-capable Roc compiler and Zig. The resulting server runs on x86-64 Linux. It reads no credentials and performs no deployment.

```sh
./build-linux.sh /path/to/roc-web-framework /path/to/roc-web-sdk-origami.d6c3d4417b-x64v1musl.tar.gz
```

Copy `dist/linux` to the server together with its notices. Inside that directory start the application with the following command and put the HTTPS frontend in front of this loopback address. Only the files under `public` are learner downloads. Pass `--public-url` at build time to change the QR destination for another installation.

```sh
ROC_WEB_ADDRESS=127.0.0.1 ROC_WEB_PORT=8747 ROC_WEB_PUBLIC=public ./origami-server
```

## Guided 3D

The cup’s front-tip fold and the two roof-pocket folds in the flat house offer a **Guided 3D** switch in the main diagram. On other steps, the flat drawing preserves the edge and corner alignment. Selecting a 3D stage or viewpoint keeps the learner on the same step. Returning to Diagram restores the prior 2D position.

Each participating step declares a `depthStudy` in `course/lessons.js`. The two scene definitions in `course/depth-scenes.js` describe surfaces, material sides, the held paper, the crease or lip, and the final contact point in three dimensions. Cup geometry comes from the same clipped faces and hinge rotation as the diagram. A single pocket construction supplies the left roof and its mirror. The working-side interior stays light. The open pose uses connected panels with fixed edge lengths; its ridge and its destination are separate landmarks. The paper bends between the closed, open and flat states. The player presents those states individually.

The browser projects the geometry into SVG from two named cameras. This keeps the surface strokes and projected annotations together. Roc serves the ordinary diagram and the generated study markup. With scripts disabled, a native disclosure shows four captioned stills. Both angles of the middle stage appear in the hosted and standalone editions. The booklet puts an angled intermediate next to the instructions. No camera access or graphics library is required.

A matched prototype compared projected SVG with a real 24-bit WebGL depth buffer on macOS Chromium and WebKit at phone viewport dimensions. The two teaching viewpoints kept the important surfaces visible. A rear orbit hid the moving cup flap and invalidated the simple painter order. An independent geometric depth check and a GPU surface-ID comparison covered both selected cameras and both house pockets. Normal coplanar sheets require explicit layer ordering in either representation. These are geometric and browser checks; how much the chosen views improve novice folding requires observation with paper.

Run `node tests/depth-geometry.cjs` for the hinge, landing, mirrored panel and occlusion checks. With the local server running, `node tests/depth.cjs` checks keyboard control, view and pose selection, phone layouts, read-only repair examples, saved progress, and static fallbacks in both browser engines.

Run `node tests/depth-gpu.cjs` to compare the shipping SVG face order with a real WebGL depth buffer in Chromium and WebKit. WebGL is used only by this development test.

## Fortune teller finish card

On the Masu box preparation page, select **Inspect box in 3D** on the illustration to see the finished box before folding. **Inside**, **Rim** and **Underside** show where the end flaps meet, how high the walls stand and what the folded base looks like. Close the view to return to the same preparation page. Opening it does not start or resume the lesson.

On the last card of the fortune teller, select **Explore in 3D**. The square-flap side starts facing the learner. One dot marks a thumb pocket and two dots mark an index pocket. **Under a flap** brings a marked lip to the front so the learner can follow the arrow into the gap. **Reverse side** shows the four triangular flaps. The on-screen marks are a guide to holding plain paper.

The finish route loads a small WebGL renderer for this model. It allocates a graphics context only when the illustration opens. The loose flaps, pocket floors and entry arrow share a depth buffer. Drag or use the arrow keys to turn, or use the individual controls. Pinch, + and − change the magnification. Closing restores the still, scroll position and keyboard focus. Opening again starts fitted. The ordinary course works with JavaScript off; if 3D rendering is unavailable, the viewer uses the lesson’s entry map and side cutaway.

Run `node tests/teller-model.cjs` to check the pocket seams, interior gaps and frontmost surfaces against real renders. With the course server running, `node tests/teller-orbit.cjs` checks the hosted and file editions, gestures, closing methods and saved progress.
