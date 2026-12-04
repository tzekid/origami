import XCTest
final class SafariJourney: XCTestCase {
    let safari = XCUIApplication(bundleIdentifier: "com.apple.mobilesafari")
    func tap(_ label: String, file: StaticString = #filePath, line: UInt = #line) {
        let web = safari.webViews.firstMatch
        let element = web.descendants(matching: .any).matching(NSPredicate(format: "label == %@", label)).firstMatch
        XCTAssertTrue(element.waitForExistence(timeout: 5), "Missing \(label). \(web.debugDescription)", file: file, line: line)
        if !element.isHittable { web.swipeUp() }
        element.tap()
    }
    func capture(_ name: String) {
        let a = XCTAttachment(screenshot: safari.screenshot())
        a.name = name; a.lifetime = .keepAlways; add(a)
    }
    func testGuideRoundTrips() throws {
        continueAfterFailure = false
        safari.activate()
        let web = safari.webViews.firstMatch
        XCTAssertTrue(web.waitForExistence(timeout: 10))
        if !web.staticTexts["Step 2 of 4"].waitForExistence(timeout: 3) {
            tap("Origami")
            let puppy = web.links.matching(NSPredicate(format: "label CONTAINS %@", "Puppy face")).firstMatch
            XCTAssertTrue(puppy.waitForExistence(timeout: 10))
            puppy.tap()
            if !web.links["Begin folding"].waitForExistence(timeout: 3) {
                tap("Steps"); tap("Prepare your paper")
            }
            tap("Begin folding"); tap("Next step")
        }
        let cases = [
            ("Both cup tips came down", "Lower only the front tip"),
            ("The fan opens flat in one spot", "Make four ridges"),
            ("The whole side of the house opened", "Open the left roof pocket")
        ]
        for (symptom, heading) in cases {
            tap("Help with this fold"); tap("More quick fixes")
            let row = web.links.matching(NSPredicate(format: "label BEGINSWITH %@", symptom)).firstMatch
            XCTAssertTrue(row.waitForExistence(timeout: 10), web.debugDescription)
            // In mobile Safari a padded visual link can still expose only its text frame.
            XCTAssertGreaterThanOrEqual(row.frame.height, 43.9, symptom)
            XCTAssertGreaterThanOrEqual(row.frame.width, 43.9, symptom)
            let returnLink = web.links["Return to my fold"].firstMatch
            XCTAssertTrue(returnLink.waitForExistence(timeout: 10))
            XCTAssertGreaterThanOrEqual(returnLink.frame.height, 43.9)

            if !row.isHittable { web.swipeUp() }
            row.tap()
            XCTAssertTrue(web.staticTexts[heading].waitForExistence(timeout: 10))
            if heading == "Open the left roof pocket" {
                // The house diagram and checkpoint fill the initial phone
                // viewport. Reveal its disclosure above the step footer.
                web.swipeUp()
                tap("Help with this fold"); tap("More quick fixes")
            }
            tap("Return to my fold")
            XCTAssertTrue(web.staticTexts["Step 2 of 4"].waitForExistence(timeout: 10))
            XCTAssertTrue(web.staticTexts["Fold the left ear"].exists)
        }
        capture("Returned to puppy fold after three lookups")
    }
    func checkStudyButtons(_ labels: [String], file: StaticString = #filePath, line: UInt = #line) {
        let web = safari.webViews.firstMatch
        for label in labels {
            // Safari can expose an aria-pressed button as a native toggle.
            let item = web.descendants(matching: .any).matching(NSPredicate(format: "label == %@", label)).firstMatch
            XCTAssertTrue(item.waitForExistence(timeout: 5), "\(label). \(web.debugDescription)", file: file, line: line)
            XCTAssertGreaterThanOrEqual(item.frame.width, 43.9, label, file: file, line: line)
            XCTAssertGreaterThanOrEqual(item.frame.height, 43.9, label, file: file, line: line)
        }
    }

    func openCatalogStep(_ model: String, _ step: String) {
        let web = safari.webViews.firstMatch
        let lesson = web.links.matching(NSPredicate(format: "label CONTAINS %@", model)).firstMatch
        XCTAssertTrue(lesson.waitForExistence(timeout: 10))
        lesson.tap()
        if web.links["Begin folding"].waitForExistence(timeout: 2) { tap("Begin folding") }
        if web.links["Revisit the last fold"].exists { tap("Revisit the last fold") }
        tap("Steps")
        tap(step)
    }

    func openCatalog() throws {
        if let target = ProcessInfo.processInfo.environment["ORIGAMI_TEST_URL"] {
            safari.open(try XCTUnwrap(URL(string: target)))
        } else {
            // The documented simulator workflow opens the target in Safari first.
            safari.activate()
            let home = safari.webViews.firstMatch.links["Origami"].firstMatch
            XCTAssertTrue(home.waitForExistence(timeout: 10))
            home.tap()
        }
    }

    func testGuidedSpatialFolds() throws {
        continueAfterFailure = false
        try openCatalog()
        let web = safari.webViews.firstMatch
        openCatalogStep("Paper cup", "4. Lower only the front tip")
        XCTAssertTrue(web.staticTexts["Lower only the front tip"].waitForExistence(timeout: 10))
        tap("After")
        tap("Guided 3D")
        checkStudyButtons(["Diagram", "Guided 3D", "See the tips", "See the hinge", "Aligned", "Separated", "Landed"])
        tap("See the hinge")
        tap("Aligned")
        tap("Separated")
        tap("Landed")
        capture("Cup front tip landed with rear tip held up")
        tap("Adjust the fold")
        let range = web.sliders["Front flap"].firstMatch
        XCTAssertTrue(range.waitForExistence(timeout: 5))
        if !range.isHittable { web.swipeUp() }
        let oldValue = range.value as? String
        range.coordinate(withNormalizedOffset: CGVector(dx: 0.37, dy: 0.5)).tap()
        let adjusted = try XCTUnwrap(range.value as? String)
        XCTAssertNotEqual(adjusted, oldValue)
        XCTAssertTrue(adjusted.contains("Rear tip stays up"), adjusted)
        let percent = try XCTUnwrap(adjusted.split(separator: " ").first)
        tap("See the tips")
        let cameraStatus = web.staticTexts.matching(NSPredicate(format: "label BEGINSWITH %@", "See the tips. Front flap \(percent) percent.")).firstMatch
        XCTAssertTrue(cameraStatus.waitForExistence(timeout: 5))
        tap("Diagram")
        XCTAssertTrue(web.staticTexts["Diagram. After. Feel for one flap on the front and one tip still pointing up."].waitForExistence(timeout: 5))
        tap("Guided 3D")
        XCTAssertTrue(cameraStatus.waitForExistence(timeout: 5))
        XCTAssertEqual(range.value as? String, adjusted)
        tap("Diagram")
        tap("All lessons")
        openCatalogStep("Flat house", "8. Open the left roof pocket")
        for (number, side) in [(8, "left"), (9, "right")] {
            XCTAssertTrue(web.staticTexts["Step \(number) of 10"].waitForExistence(timeout: 10))
            tap("Open pocket")
            tap("Guided 3D")
            checkStudyButtons(["Look inside", "Check the ridge", "Closed", "Open pocket", "Flat roof"])
            tap("Closed")
            tap("Open pocket")
            tap("Look inside")
            capture("Inside the \(side) roof pocket")
            tap("Check the ridge")
            tap("Flat roof")
            capture("Landed \(side) ridge")
            tap("Diagram")
            let restored = "Diagram. Open pocket. Hold the lower \(side) wall flat. Slip a fingertip under the horizontal lip of the upper pocket."
            XCTAssertTrue(web.staticTexts[restored].waitForExistence(timeout: 5))
            tap("Next step")
        }
        XCTAssertTrue(web.staticTexts["Step 10 of 10"].waitForExistence(timeout: 10))
    }
    func testFortuneTellerViewer() throws {
        continueAfterFailure = false
        try openCatalog()
        let web = safari.webViews.firstMatch
        openCatalogStep("Fortune teller", "15. Fit your four fingertips")
        tap("Check finished model")
        let trigger = web.descendants(matching: .any).matching(NSPredicate(format: "label == %@", "Explore in 3D")).firstMatch
        XCTAssertTrue(trigger.waitForExistence(timeout: 10), web.debugDescription)
        capture("Flat map before inspecting the pockets")
        trigger.tap()
        let stage = web.descendants(matching: .any).matching(NSPredicate(format: "label == %@", "Rotate the fortune teller")).firstMatch
        XCTAssertTrue(stage.waitForExistence(timeout: 5), web.debugDescription)
        checkStudyButtons(["Done", "Pockets", "Under a flap", "Reverse side", "Turn left", "Turn right", "Tilt lower", "Tilt higher", "Zoom in", "Zoom out"])
        let state = web.staticTexts.matching(NSPredicate(format: "label CONTAINS %@", "degrees. Zoom ")).firstMatch
        XCTAssertTrue(state.waitForExistence(timeout: 5))
        let fitted = state.label
        XCTAssertTrue(fitted.contains("Zoom 100 percent"))
        stage.swipeLeft()
        XCTAssertNotEqual(state.label, fitted)
        stage.pinch(withScale: 1.45, velocity: 2)
        XCTAssertFalse(state.label.contains("Zoom 100 percent"), state.label)
        tap("Under a flap")
        capture("A finger enters under the flap")
        tap("Reverse side")
        XCTAssertTrue(state.label.contains("Reverse face"))
        tap("Done")
        XCTAssertTrue(trigger.waitForExistence(timeout: 5))
        trigger.tap()
        XCTAssertTrue(state.waitForExistence(timeout: 5))
        XCTAssertEqual(state.label, fitted)
        tap("Turn right")
        // Safari's WebView accessibility frame includes its status bar.
        // Anchor to the sticky header's visible Done button. This point is in
        // the dimmed web page, above the sheet and below the browser chrome.
        let done = web.descendants(matching: .any).matching(NSPredicate(format: "label == %@", "Done")).firstMatch
        XCTAssertTrue(done.exists)
        let margin = safari.coordinate(withNormalizedOffset: .zero)
            .withOffset(CGVector(dx: web.frame.midX, dy: done.frame.minY - 25))
        margin.tap()
        XCTAssertTrue(trigger.waitForExistence(timeout: 5))
        XCTAssertFalse(stage.exists)
        trigger.tap()
        XCTAssertTrue(state.waitForExistence(timeout: 5))
        XCTAssertEqual(state.label, fitted)
        tap("Done")
        XCTAssertTrue(web.staticTexts["Try it"].exists)
    }

    func testSwanShapingAndRecovery() throws {
        continueAfterFailure = false
        try openCatalog()
        let web = safari.webViews.firstMatch
        openCatalogStep("Kite-base swan", "8. Fold back the beak")
        tap("After");tap("See the beak close up");capture("Swan beak fold before closing the body");tap("See the beak close up")
        tap("Next step");tap("After");tap("Next step");tap("After")
        tap("Next step")
        XCTAssertTrue(web.staticTexts["Raise the neck"].waitForExistence(timeout: 5))
        tap("After")
        XCTAssertTrue(web.staticTexts.matching(NSPredicate(format: "label BEGINSWITH %@", "Pinch the new slant")).firstMatch.exists)
        tap("Before")
        XCTAssertTrue(web.staticTexts.matching(NSPredicate(format: "label BEGINSWITH %@", "Hold the broad left half at the ring")).firstMatch.exists)
        tap("See which layers open");capture("Open body sides and outside neck");tap("See which layers open")
        capture("Neck root and tail")
        tap("Help with this fold");tap("More quick fixes")
        let example = web.links.matching(NSPredicate(format: "label BEGINSWITH %@", "The whole swan lifts with the neck")).firstMatch
        XCTAssertTrue(example.waitForExistence(timeout: 5))
        example.tap();tap("After");tap("Return to my fold")
        XCTAssertTrue(web.staticTexts["Step 11 of 12"].waitForExistence(timeout: 5))
        tap("Next step");tap("After");capture("Swan profile")
        let help = web.buttons["Help with this fold"].firstMatch
        let finish = web.links["Check finished model"].firstMatch
        // The text and checkpoint fill the phone. Swipe the page first, as a
        // learner must, and verify that the tap lands above the fixed footer.
        web.swipeUp()
        XCTAssertTrue(help.waitForExistence(timeout: 5))
        XCTAssertTrue(help.isHittable)
        XCTAssertLessThan(help.frame.maxY, finish.frame.minY)
        capture("Step 12 help above the footer")
        help.coordinate(withNormalizedOffset: CGVector(dx: 0.5, dy: 0.5)).tap()
        let repair = web.links["Recheck step 8 · Fold back the beak"].firstMatch
        XCTAssertTrue(repair.waitForExistence(timeout: 5))
        if repair.frame.midY >= finish.frame.minY || !repair.isHittable { web.swipeUp() }
        XCTAssertTrue(repair.isHittable)
        XCTAssertLessThan(repair.frame.midY, finish.frame.minY)
        repair.coordinate(withNormalizedOffset: CGVector(dx: 0.5, dy: 0.5)).tap()
        XCTAssertTrue(web.staticTexts["Step 8 of 12"].waitForExistence(timeout: 5))
        tap("After");tap("Return to my fold")
        XCTAssertTrue(web.staticTexts["Step 12 of 12"].waitForExistence(timeout: 5))
        XCTAssertTrue(web.staticTexts["Lift just the short tip"].exists)
        capture("Returned to the step 12 starting diagram")
        tap("Check finished model")
        XCTAssertTrue(web.staticTexts["Try it"].waitForExistence(timeout: 5))
    }

    func beginCurrentLesson() {
        let web = safari.webViews.firstMatch
        if !web.links["Begin folding"].waitForExistence(timeout: 2) {
            if web.links["Revisit the last fold"].exists { tap("Revisit the last fold") }
            tap("Steps")
            tap("Prepare your paper")
        }
        tap("Begin folding")
    }

    func confirmCompletion() {
        let web = safari.webViews.firstMatch
        if web.buttons["Mark complete"].waitForExistence(timeout: 2) { tap("Mark complete") }
        XCTAssertTrue(web.staticTexts["Lesson complete"].waitForExistence(timeout: 10))
    }

    func testFoldOnPhone() throws {
        continueAfterFailure = false
        try openCatalog()
        let web = safari.webViews.firstMatch
        XCTAssertTrue(web.waitForExistence(timeout: 10))
        capture("Phone entry")
        if web.links["Start puppy face"].waitForExistence(timeout: 2) {
            tap("Start puppy face")
            beginCurrentLesson()
        } else {
            openCatalogStep("Puppy face", "1. Make a downward triangle")
        }
        tap("After"); tap("Before"); tap("Play fold"); tap("Pause")
        tap("Next step"); tap("Help with this fold"); tap("All lessons"); tap("Resume puppy face")
        XCTAssertTrue(web.staticTexts["Step 2 of 4"].waitForExistence(timeout: 10))
        tap("Next step");tap("Next step");tap("Check finished model");confirmCompletion()
        tap("Next lesson");beginCurrentLesson()
        tap("Next step");tap("Next step");tap("Next step")
        capture("Phone layer check");tap("Guided 3D");tap("Adjust the fold")
        let slider = web.sliders.firstMatch
        XCTAssertTrue(slider.waitForExistence(timeout: 4))
        web.swipeUp()
        XCTAssertTrue(slider.isHittable)
        let prior = slider.value as? String
        slider.coordinate(withNormalizedOffset: CGVector(dx: 0.82, dy: 0.5)).tap()
        XCTAssertNotEqual(slider.value as? String, prior)
        capture("Phone 3D view");tap("Diagram");tap("Next step");tap("Next step");tap("Check finished model");confirmCompletion()
        tap("Next lesson");beginCurrentLesson()
        tap("Next step");tap("Next step");tap("Next step");tap("Next step")
        capture("Phone bookmark tuck");tap("Next step");tap("Check finished model");confirmCompletion()
        tap("Next lesson");beginCurrentLesson()
        for _ in 1...4 { tap("Next step") }
        tap("After");capture("Fan ridges");tap("Next step");tap("Check finished model");confirmCompletion()
        tap("Next lesson");beginCurrentLesson()
        for _ in 1...6 { tap("Next step") }
        tap("After");capture("Turned diamond")
        for _ in 1...8 { tap("Next step") }
        tap("After");capture("Four finger pockets");tap("Check finished model");confirmCompletion();tap("Next lesson");beginCurrentLesson()
        for _ in 1...7 { tap("Next step") }
        tap("Open pocket");capture("Left roof pocket");tap("After");tap("Next step")
        tap("Open pocket");capture("Right roof pocket");tap("Next step");tap("Check finished model")
        confirmCompletion();tap("Next lesson");beginCurrentLesson()
        for _ in 1...11 { tap("Next step") }
        tap("After");capture("Shaped swan beak");tap("Check finished model")
        confirmCompletion();tap("Next lesson");beginCurrentLesson()
        for _ in 1...7 { tap("Next step") }
        tap("Corners in");tap("After");tap("Next step");tap("At the rim");tap("Next step")
        tap("After");tap("Next step");tap("Corners in");tap("Next step");tap("Over the rim")
        tap("After");capture("Closed masu box");tap("Check finished model")
        confirmCompletion();tap("Back to lessons")
        XCTAssertTrue(web.staticTexts["8 of 8 complete"].waitForExistence(timeout: 10))
    }
}

extension SafariJourney {
    func testLessonPacketPreviews() throws {
        continueAfterFailure = false
        try openCatalog()
        let web = safari.webViews.firstMatch
        let progress = web.staticTexts.matching(NSPredicate(format: "label MATCHES %@", "[0-8] of 8 complete")).firstMatch
        XCTAssertTrue(progress.waitForExistence(timeout: 10))
        let completedBefore = try XCTUnwrap(Int(progress.label.prefix(1)))

        // A printable web page keeps the native Back action in normal Safari
        // content. The separate PDF link advertises its own tab.
        func previewAndReturn(model: String, pages: Int, returnLabel: String, usingBrowserBack: Bool) {
            let printLink = web.links["Print this lesson · \(pages) pages"].firstMatch
            XCTAssertTrue(printLink.waitForExistence(timeout: 5))
            if !printLink.isHittable { web.swipeUp() }
            printLink.tap()
            let firstPage = web.descendants(matching: .any).matching(NSPredicate(format: "label == %@", "Page 1 of \(pages)")).firstMatch
            let secondPage = web.descendants(matching: .any).matching(NSPredicate(format: "label == %@", "Page 2 of \(pages)")).firstMatch
            XCTAssertTrue(firstPage.waitForExistence(timeout: 10))
            XCTAssertTrue(web.staticTexts[model].firstMatch.exists)
            XCTAssertTrue(web.buttons["Print"].firstMatch.exists)
            XCTAssertTrue(web.links["Open PDF (new tab)"].firstMatch.exists)
            let returnLink = web.links[returnLabel].firstMatch
            XCTAssertTrue(returnLink.exists)
            if usingBrowserBack {
                capture("\(model) printable lesson")
                let initialTop = secondPage.frame.minY
                web.swipeUp()
                XCTAssertLessThan(secondPage.frame.minY, initialTop - 50, "The packet should scroll past its first fold")
                capture("\(model) after reading farther down")
                web.swipeDown()
                let back = safari.buttons["BackButton"].firstMatch
                XCTAssertTrue(back.waitForExistence(timeout: 5))
                XCTAssertTrue(back.isEnabled && back.isHittable)
                back.tap()
            } else {
                returnLink.tap()
            }
        }

        openCatalogStep("Paper cup", "Prepare your paper")
        XCTAssertTrue(web.staticTexts["Before you fold"].waitForExistence(timeout: 5))
        for nativeBack in [true, false] {
            previewAndReturn(model: "Paper cup", pages: 4, returnLabel: "Back to lesson", usingBrowserBack: nativeBack)
            XCTAssertTrue(web.staticTexts["Before you fold"].waitForExistence(timeout: 5))
            XCTAssertTrue(web.staticTexts["Paper cup"].exists)
            XCTAssertTrue(web.links["Begin folding"].exists)
        }

        tap("All lessons")
        XCTAssertEqual(progress.label, "\(completedBefore) of 8 complete")
        openCatalogStep("Puppy face", "4. Shorten the chin")
        tap("Check finished model")
        let alreadyComplete = web.staticTexts["Lesson complete"].waitForExistence(timeout: 2)
        confirmCompletion()
        for nativeBack in [true, false] {
            previewAndReturn(model: "Puppy face", pages: 2, returnLabel: "Back to finished model", usingBrowserBack: nativeBack)
            XCTAssertTrue(web.staticTexts["Try it"].waitForExistence(timeout: 5))
            XCTAssertTrue(web.staticTexts["Puppy face"].exists)
            XCTAssertTrue(web.staticTexts["Lesson complete"].exists)
            XCTAssertTrue(web.links["Revisit the last fold"].exists)
        }
        capture("Completed puppy after Safari Back")
        tap("All lessons")
        let expected = completedBefore + (alreadyComplete ? 0 : 1)
        XCTAssertTrue(web.staticTexts["\(expected) of 8 complete"].waitForExistence(timeout: 5))
    }
}
