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

## Next executable batch — recover when the real paper differs

Start with two existing symptoms. If both cup tips came down, step 5 needs a link back to the single front tip at step 4. If the learner’s fingers meet triangular flaps at fortune teller step 15, they need the orientation at step 14. Check both cases against the existing guide before adding links. Follow the repair from a saved fold and return without advancing it. Add a different view only when the current before, opened and after states fail to distinguish the two layers. Test the same landmark in grayscale and with reduced motion.

**Independent fallback.** If box geometry or rights are unresolved, work on the existing course. Audit the home-to-repair-to-resume journey with keyboard and at 320 pixels. Inspect a printed cup and house packet for label size, reading order and attached checkpoints. Ship a repair when that audit reproduces a learner-facing defect.

## Practical parity exit test

1. A first-time learner can choose the simplest model and explain what the next model asks them to do. A returning learner reaches the interrupted step from the catalog in one activation.
2. On phone and desktop, complete an easy model and a layered model, take a wrong-fold detour, then recover the original position. Repeat with keyboard and reduced motion. Complete the same content through the script-free pages, a single offline file and a printed packet.
3. For a first round, give three beginners pre-cut 15 cm squares. Observe each folding the puppy and then the cup. Test paper preparation separately: give a learner an ordinary A4 or US Letter sheet, ask them to use the Paper guide to make a square, and record whether opposite edges align before folding. Report the numerator and denominator for unaided completion on each model. Aim for all three to finish the puppy and at least two to finish the layered model with course help alone. A small round guides the next change and cannot establish a population success rate. Record first-attempt success, recovery using the course, and any human intervention separately. A successful observed run includes a recognizable model and a self-corrected or correctly executed layer choice. Record failure at the actual step and retest after changes.
4. With a person who normally uses a screen reader, follow the cup instructions using speech and touch. Check whether they can lower only the front tip at step 4, feel that the back tip is still upright, open Help and return, and find the next control. Record any human prompt. Repeat navigation on a physical phone and inspect a household print at actual size.
5. Recheck the free references above at each curriculum release. Report coverage by skill and learner task. Automated checks, two independent reviews, a physical print, screen-reader listening and a learner’s unaided fold each answer a different question.

## Awaiting human evidence

The inside reverse fold is on hold for a paper trial or a different design supported by teaching evidence. Observe whether a learner can turn a joined point inward and locate it between the two outer faces. Queue the swan’s neck and beak, household printing, physical phone handling and VoiceOver listening for observation. The path, box geometry and existing-lesson recovery work can proceed independently.

Run the batch acceptance journeys first. A failed learner task holds the release regardless of its score. Have two reviewers exercise the same candidate independently. Publish only after the journeys pass, all significant defects are resolved and the pooled score reaches 9.5/10. Record the human trials separately and leave any claims about unaided folding open until observed. Verify the public learner route against the reviewed build and retain the prior release for rollback.
