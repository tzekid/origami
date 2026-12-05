# Beginner course roadmap

## Shipped

At the December 4 baseline, the course has seven models and 59 steps. A new learner can start the four-step puppy immediately. The cup and bookmark introduce layer selection and tucking. The fan introduces pleating, the fortune teller opens into four finger pockets, the house uses pocket squashes, and the swan shapes a kite base into a neck and beak. Each step has a drawing, action, check and repair. Guided depth views are available for the cup flap and house pockets. Learners can inspect the completed fortune teller. [Course and lessons](https://origami.plosca.ru/)

Roc and Zig serve ordinary lesson URLs and static diagrams. JavaScript adds playback and stores progress in the current browser. The guide can return to the fold a learner left. Each model has its own printable web page and PDF. The offline HTML and the 37-page booklet cover the full course. [Baseline source](https://github.com/tzekid/origami/commit/156c005d19064dea492c32de0da08dcec41c1324)

## What the free references teach us

- Origami.me pairs instructions for individual moves and bases with a first crane. That progression makes a reasonable comparison for whether a learner recognizes a move when it appears in a different model. Its masu box provides a concrete next skill: raising walls and locking corners to form a usable container. Use original diagrams, text and camera views. [Beginner guide](https://origami.me/beginners-guide/) · [Masu box](https://origami.me/box/)
- The publisher of *Origami – Learn Paper Folding* describes 48 free models, 11 free technique lessons, difficulty filters, local progress, per-step pauses and three free printable examples. These are publisher claims. For a seven-model course, a useful comparison is how quickly a learner can choose a first project and find an interrupted fold. [Publisher’s App Store listing](https://apps.apple.com/gb/app/origami-learn-paper-folding/id6823903739)
- Origami for the Blind describes the box corners by the diagonals the learner can feel and the pockets that meet inside the wall. Use physical landmarks of that specificity when a learner has to hold two layers apart. [Masu box instructions](https://www.origamiforblinde.dk/en/models/masu.html)

## Shipped — choose a project and keep your place

The baseline already recommended the puppy and kept a same-device bookmark. Opening the cup preparation from step 4, however, reset its bookmark to zero. Browsing a different preparation could also displace the most recent unfinished model.

The [course-path release](https://github.com/tzekid/origami/commit/5dcc7d58455a1d15c1f09a7aeae3f82e1ebd26f0) keeps setup and print visits read-only. The catalog pairs a four-step first project with two useful alternatives, and shows the step number and fold title for an interrupted model. Its preparation page offers resume or an explicit restart. On completion the learner sees which skill comes next. An open catalog or preparation page must also pick up a newer fold from another tab before the learner resumes. Existing bookmarks keep the same storage key. A position erased by an earlier release cannot be reconstructed.

**Acceptance.** In a fresh profile start the puppy, leave during a fold, reopen the catalog and resume that exact step. From cup step 4, browse the cup and another model’s introduction, follow a repair example, then close and reopen the course. Resume cup step 4. Start another fold deliberately and confirm the new choice takes precedence. Repeat with saved data from earlier editions, a completed-model refold, keyboard input, reduced motion and blocked storage. With JavaScript off, the catalog must still explain the path and its links must lead to the right preparations. Exercise both the hosted course and the standalone file.

## Included in this curriculum revision — open masu box

The eighth model adds 12 steps to the seven-model baseline, for 71 steps in this edition. One square becomes an open tray. The new skill is raising four walls and trapping each pair of folded corners under an end flap. Follow the floor and the long flap through the corner, rim and inside views. The guide and individual print packet point back to the earlier fold if the corners open or the tip misses the center.

The original full-sheet geometry follows 293 sampled positions and checks panel lengths and paper area. A 20 cm square has an ideal floor about 7.1 cm across and walls about 3.5 cm high. The geometry assumes zero thickness. Stiffness, the physical lock and unaided assembly still need paper tests. [Queensland Department of Education diagrams](https://earlychildhood.qld.gov.au/newsResources/Documents/sallys-drawer-masu-box.PDF) · [Touch-first instructions](https://www.origamiforblinde.dk/en/models/masu.html)

**Acceptance.** The same square must account for the base and all four walls. The learner can identify the stationary floor, the pair of diagonals that move and where the final flap lies. Include a way back when one corner pops out. Use an opened intermediate still if a flat view conceals the layer order. Check that the PDF keeps each difficult fold with its repair, that existing completions survive the additional model, and that someone who finished all seven can start the box. Confirm on paper whether the result holds its shape and whether the instructions let a beginner fix a failed corner.

The Masu introduction also offers an optional inspection of the finished tray. The shared viewer opens on demand, returns focus to the illustration, and leaves the learner’s saved fold intact. Browser Back and Forward redisplay the previous page without selecting it as a new bookmark. Choosing a numbered fold explicitly records that fold.

## Included in this repair batch — recover at the fold where the symptom appears

The guide already illustrated cup step 4 and fortune teller step 14. At the point of difficulty, the previous release offered only the full guide. Cup step 5 now distinguishes a missing upright rear tip from the finished cup with one flap on each outside face. Fortune teller step 15 distinguishes triangular flaps facing the fingers from a slipping finger on the correct square side. Each targeted recheck opens an earlier fold as a read-only example and gives a direct route back to the original fold.

**Software acceptance.** Start on cup step 5 or fortune teller step 15 with a saved position. Open Help, follow the relevant recheck, inspect its layers and use the explicit return. The URL and bookmark must still identify the original step. Choosing a numbered fold from the step menu must update the bookmark. Exercise both cases with a keyboard, on a narrow phone, in the standalone file and in server-rendered pages with JavaScript off. Inspect the eight individual packets and the full booklet for page breaks, and follow both new printed references to the correct numbered instruction.

**Verified in this batch.** Chrome and WebKit followed both repairs and returned to the originating fold with the saved position intact. Instrumented example pages made zero progress writes. The script-free reading edition has an explicit onward link at each earlier fold. The rendered cup packet links pages 4 and 3 in both directions; the teller packet links pages 8 and 7. The corresponding pairs in the 46-page booklet are 8 and 7, and 22 and 21. The earlier packet and guide destinations remain valid.

**Paper-trial criterion.** Give the learner a cup with both tips folded down in front. Can they restore the result of step 4, with only the front flap down and the rear tip upright, then finish step 5 with a flap on each side? For the teller, start with the triangular face toward the fingers. Can the learner find the four square flaps, enter under their loose inner corners and open the teller in both directions? Record whether they corrected the paper on their own, used the course recheck, or needed another person. A successful link return measures navigation only.

## Included in this preparation batch — make one square

The printer-paper route begins in lesson preparation and returns to that same introduction. A learner with a square can begin folding immediately. For a rectangle, turn it to portrait, keep the top-right corner in place and bring the top-left corner down to the right edge. The whole short top edge must lie flush along the right long edge before creasing. The straight base of the folded triangle marks the top of the full-width rectangular strip. Mark that boundary and remove only the strip. Open the retained square and bring the other pair of opposite corners together. Both pairs of edges should meet along their lengths, without a ledge.

The construction uses the sheet width as the square side. A4 gives a 210 mm square and an 87 mm strip. US Letter gives an 8½ inch square and a 2½ inch strip. The learner can make the fold by matching edges without a ruler. [Sheet dimensions](https://files.support.epson.com/docid/cpd6/cpd60508/source/printers/source/specifications/reference/l121/spex_paper_printer_l121.html)

**Acceptance.** From a preparation page, open the printer-paper directions and use the explicit return. Repeat from a different model while an unrelated fold is in progress. Both returns must restore their respective introductions with the original bookmark and completion marks intact. Check narrow WebKit, keyboard and reduced motion, script-free server links, standalone reading and the generated print editions. In a separate paper trial, record whether a beginner aligns the two named edges before creasing, removes only the strip, and verifies the opened square unaided. Repeat with A4 and US Letter.

On the staged build, 320-pixel Chrome and WebKit followed the preparation link into Paper and back to the same model with JavaScript enabled and disabled. A saved cup fold and an unrelated completion survived. The complete booklet still has 46 pages; the eight packets keep their page counts. Only the first page’s text changed in each PDF, and the existing printed links still reach the same pages. Browser printing of the illustrated guide groups its three stages and hides the sticky return bar so it cannot cover a corner or label. These are geometry, navigation and digital print checks. An unaided paper trial remains open.

## Turn the swan over or slide it on the table

Swan steps 4 and 9 used curved arrows for two different actions. Their Before and After stills were accurate. Help at step 4 covered a point facing the wrong way but had no repair for loose seams still facing up. The two examples were five steps apart, and the guide had no comparison. [Turn the kite over](https://origami.plosca.ru/lessons/swan/steps/4) · [Turn the neck root to the right](https://origami.plosca.ru/lessons/swan/steps/9)

On the kite, lift the whole right side over the left. The loose edges end against the table and the sharp point stays near you. On the folded swan, keep the beak on top and slide the paper a quarter turn. The tail moves from far to left and the straight neck root ends on the right. Neither move makes a crease.

The comparison uses each step’s own Before and After artwork. A separate prediction starts with the tail pointing right. The answer stays closed until the learner checks it. At step 4, the reduced-motion midpoint used to show only a vertical line. It now shows the whole kite partway through the same turnover.

In the Swan packet, compare steps 4 and 9 on pages 2 and 6. The answer to the new prediction is on page 8. The same destinations in the full booklet are pages 31, 35 and 37. The Swan packet still has eight pages and the booklet has 46. [Swan packet](https://origami.plosca.ru/assets/lesson-swan.pdf) · [Paired examples](https://origami.plosca.ru/guide#turns)

**Release check.** From either numbered step, open the comparison, predict the upper face and the position of a point, check the result, and return using the page’s link. Check that the selected fold, other saved positions and completed lessons survive. Follow the same route at phone width, by keyboard, with reduced motion, without scripts and in the standalone file. Inspect the actual Swan packet and booklet pages in grayscale and follow the printed references.

**Paper transfer trial.** On a fortune teller after step 6, ask the learner to turn it over like a page. Before they move it, ask which face will show and where the near point will end. Check that all four loose tips are underneath and that the same point is still near. On a box after step 9, ask for a half turn on the table. The inside should stay up, the locked short wall should come near and the long flap should point away. Record the prediction and the paper result separately, including any prompt. An unaided trial remains open. [Fortune teller step 7](https://origami.plosca.ru/lessons/teller/steps/7) · [Box step 10](https://origami.plosca.ru/lessons/box/steps/10)

## Flat House roof pockets in grayscale

In the ordinary Open pocket drawings, the old motion arrow crossed the lower part of the raised ridge. On a phone it was hard to follow the solid ridge to its free tip, especially on the right pocket. A white backing made the ridge easier to find for one reviewer and looked like another annotation to the other. The arrow now starts at the free tip and ends at the top outside corner of the wall the learner holds. The horizontal pocket mouth and the dashed landing edge remain distinct. Step 9 keeps the first eave flat on the left. [Left pocket](https://origami.plosca.ru/lessons/house/steps/8) · [Right pocket](https://origami.plosca.ru/lessons/house/steps/9)

The packet uses its own angled view on pages 5 and 6. Its Opening leader points into the mouth, its Hold ring is on the lower wall and its After drawing shows the eave. Both pages were readable in a grayscale A4 rendering. For a paper trial, stop at each open pocket. Ask a learner to point to the raised ridge, show where its free tip will land, and flatten it while holding the lower wall. On the right pocket also check that the first eave stays flat. Record the first attempt and any help separately. Household printing and unaided folding remain open. [House packet](https://origami.plosca.ru/assets/lesson-house.pdf)

## Offline Steps menu — return to the fold on screen

In the downloaded course, choosing the current step used to leave Steps open and write the same bookmark again. House step 9 and Cup step 4 reproduced this by touch and keyboard. The current row now closes the menu and focuses the fold heading. It keeps the diagram, any open help, and the current history entry. Escape still closes the menu and returns focus to Steps.

When the saved fold already matches, choosing it again makes no storage write. If a reader has gone Back and another tab has saved a different fold, Back and Forward continue to show their original pages. Deliberately choosing a numbered fold makes that fold the bookmark. Other model positions and completions carry over.

**Release check.** In the actual downloaded file, select Open pocket on House 9, then choose 9 in Steps. Repeat by keyboard on Cup 4 with After selected. Check the focus target, diagram, bookmark and history length. Exercise a different step, direct links, Escape and forward/back navigation after another tab advances. The script-free reading edition should still reach the numbered folds through its chapter links.

## Hosted Steps menu — keep the fold in view

On the hosted pages, selecting the current numbered row used to load a fresh document at the same URL. The history length stayed the same, but House step 9 lost Open pocket or its guided camera, fold stage and open Help. Cup step 4 returned from After to Before. Both editions now use the same in-place selection. Choosing the current row closes Steps and focuses the fold heading. If another tab has advanced, passive Back and Forward retain the newer bookmark until the learner deliberately chooses a fold.

**Release check.** Select Open pocket on House 9. Repeat with Guided 3D, Check the ridge, Flat roof and Help open. On Cup 4, use Enter on the current row with After selected. Check that the original document and lesson node survive, that the heading has focus and that a matching bookmark gets zero writes. With a stale bookmark, an explicit choice saves the visible step once. Repeat on the phone-width hosted player and the downloaded course. Verify that other numbered links and new-tab choices keep their normal behavior, and that script-free navigation still reaches the requested folds. [House step 9](https://origami.plosca.ru/lessons/house/steps/9) · [Cup step 4](https://origami.plosca.ru/lessons/cup/steps/4)

## Swan repairs in the full booklet

At step 11, “The neck is caught inside the body” now links from sheet 36 to step 10, *Close the body*, on sheet 35. At step 12, “The beak is trapped or points toward the tail” links from sheet 37 to step 8, *Fold back the beak*, on sheet 34. The booklet uses the packet’s existing repair descriptions and step anchors. The common exporter calculates each edition’s page number from its own sheets. The eight-page Swan packet has the same repairs on pages 7 and 8, pointing to pages 6 and 5. [Full booklet](https://origami.plosca.ru/assets/booklet.pdf#page=36) · [Swan packet](https://origami.plosca.ru/assets/lesson-swan.pdf#page=7)

**Release check.** In both PDFs, follow the underlined repair label and confirm the numbered heading at the landing position. In the full booklet, step 10 starts below step 9 on the same sheet. Check the link rectangles against the printed words, retain the earlier PDF destinations, and compare the other sheets and packets at print scale. The full booklet has 46 sheets, counting the cover as sheet 1.

## Printed page numbers in the full booklet

Each sheet has its number at the right of the existing header. The cover is Page 1 and the guide is Page 2. Lesson headers use the same sheet count as the printed fold references. The individual packets keep their own “Page n of N” labels.

**Loose-sheet check.** Separate booklet sheets 34–37 and mix them. On the sheet headed *Raise the neck*, follow the trapped-neck reference to the sheet marked Page 35. Find *10. Close the body* below step 9. On *Set the beak*, follow the buried-beak reference to Page 34 and find *8. Fold back the beak*. Repeat with grayscale A4 and with the A4 PDF fitted to US Letter. Verify all 46 folios and the existing PDF destinations independently of that exercise. [Full booklet](https://origami.plosca.ru/assets/booklet.pdf#page=36)

## Next gate — observe a beginner folding real paper

The remaining question is whether a beginner can choose the right layer and recover with the course alone. Give a first-time folder a square for the puppy and then one for the cup. Record the first step where they pause, whether the course helps them recover, and any prompt from the observer. For printed wayfinding, hand over the four mixed Swan sheets and record whether the reader finds the repair fold using the printed numbers. Use the results to choose the next change. The digital print proof establishes page and link placement; it cannot establish unaided folding or household print results.

## Practical parity exit test

1. A first-time learner can choose the simplest model and explain what the next model asks them to do. A returning learner reaches the interrupted step from the catalog in one activation.
2. On phone and desktop, complete an easy model and a layered model, take a wrong-fold detour, then recover the original position. Repeat with keyboard and reduced motion. Complete the same content through the script-free pages, a single offline file and a printed packet.
3. For a first round, give three beginners pre-cut 15 cm squares. Observe each folding the puppy and then the cup. Test paper preparation separately: give a learner an ordinary A4 or US Letter sheet, ask them to use the Paper guide to make a square, and record whether opposite edges align before folding. Report the numerator and denominator for unaided completion on each model. Aim for all three to finish the puppy and at least two to finish the layered model with course help alone. A small round guides the next change and cannot establish a population success rate. Record first-attempt success, recovery using the course, and any human intervention separately. A successful observed run includes a recognizable model and a self-corrected or correctly executed layer choice. Record failure at the actual step and retest after changes.
4. With a person who normally uses a screen reader, follow the cup instructions using speech and touch. Check whether they can lower only the front tip at step 4, feel that the back tip is still upright, open Help and return, and find the next control. Record any human prompt. Repeat navigation on a physical phone and inspect a household print at actual size.
5. Recheck the free references above at each curriculum release. Report coverage by skill and learner task. Automated checks, two independent reviews, a physical print, screen-reader listening and a learner’s unaided fold each answer a different question.

## Awaiting human evidence

The inside reverse fold is on hold for a paper trial or a different design supported by teaching evidence. Observe whether a learner can turn a joined point inward and locate it between the two outer faces. Queue the swan’s neck and beak, household printing, physical phone handling and VoiceOver listening for observation. Use observed difficulty at a specific fold to set the next teaching priority.

Run the batch acceptance journeys first. A failed learner task holds the release regardless of its score. Have two reviewers exercise the same candidate independently. Publish only after the journeys pass, all significant defects are resolved and the pooled score reaches 9.5/10. Record the human trials separately and leave any claims about unaided folding open until observed. Verify the public learner route against the reviewed build and retain the prior release for rollback.
