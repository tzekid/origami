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

## Next executable batch — prepare a square from ordinary printer paper

The Paper guide currently describes squaring rectangular paper in words. Trace the existing directions with both A4 and US Letter proportions. Check whether a first-time folder can identify the short edge to move, its matching landmark on the long edge and the exact boundary of the excess strip. If those landmarks are ambiguous, author an original setup diagram and a physical check: the triangle’s two short sides line up and the unfolded square’s opposite corners meet. Verify the setup can be reached from a preparation page and returns to it without changing a saved fold. Keep a supplied-square trial separate from a printer-paper trial.

**Independent fallback.** While paper and accessibility participants are unavailable, compare printed and script-free directions for the two house pockets. Trace the held wall, lip and resulting eave in grayscale on both sides. Ship a correction if a direction or landmark points to the wrong layer.

## Practical parity exit test

1. A first-time learner can choose the simplest model and explain what the next model asks them to do. A returning learner reaches the interrupted step from the catalog in one activation.
2. On phone and desktop, complete an easy model and a layered model, take a wrong-fold detour, then recover the original position. Repeat with keyboard and reduced motion. Complete the same content through the script-free pages, a single offline file and a printed packet.
3. For a first round, give three beginners pre-cut 15 cm squares. Observe each folding the puppy and then the cup. Test paper preparation separately: give a learner an ordinary A4 or US Letter sheet, ask them to use the Paper guide to make a square, and record whether opposite edges align before folding. Report the numerator and denominator for unaided completion on each model. Aim for all three to finish the puppy and at least two to finish the layered model with course help alone. A small round guides the next change and cannot establish a population success rate. Record first-attempt success, recovery using the course, and any human intervention separately. A successful observed run includes a recognizable model and a self-corrected or correctly executed layer choice. Record failure at the actual step and retest after changes.
4. With a person who normally uses a screen reader, follow the cup instructions using speech and touch. Check whether they can lower only the front tip at step 4, feel that the back tip is still upright, open Help and return, and find the next control. Record any human prompt. Repeat navigation on a physical phone and inspect a household print at actual size.
5. Recheck the free references above at each curriculum release. Report coverage by skill and learner task. Automated checks, two independent reviews, a physical print, screen-reader listening and a learner’s unaided fold each answer a different question.

## Awaiting human evidence

The inside reverse fold is on hold for a paper trial or a different design supported by teaching evidence. Observe whether a learner can turn a joined point inward and locate it between the two outer faces. Queue the swan’s neck and beak, household printing, physical phone handling and VoiceOver listening for observation. The path, box geometry and existing-lesson recovery work can proceed independently.

Run the batch acceptance journeys first. A failed learner task holds the release regardless of its score. Have two reviewers exercise the same candidate independently. Publish only after the journeys pass, all significant defects are resolved and the pooled score reaches 9.5/10. Record the human trials separately and leave any claims about unaided folding open until observed. Verify the public learner route against the reviewed build and retain the prior release for rollback.
