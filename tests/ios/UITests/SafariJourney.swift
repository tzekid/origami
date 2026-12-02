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
    func testFoldOnPhone() throws {
        continueAfterFailure = false
        safari.activate()
        let web = safari.webViews.firstMatch
        XCTAssertTrue(web.waitForExistence(timeout: 10))
        capture("Phone entry")
        tap("Start puppy face"); tap("Begin folding")
        tap("After"); tap("Before"); tap("Play fold"); tap("Pause")
        tap("Next step"); tap("Help with this fold"); tap("All lessons"); tap("Resume puppy face")
        XCTAssertTrue(web.staticTexts["Step 2 of 4"].waitForExistence(timeout: 10))
        tap("Next step");tap("Next step");tap("Check finished model");tap("Mark complete")
        tap("Next lesson");tap("Begin folding")
        tap("Next step");tap("Next step");tap("Next step")
        capture("Phone layer check");tap("Inspect the layers in 3D")
        let slider = web.sliders.firstMatch
        XCTAssertTrue(slider.waitForExistence(timeout: 4))
        web.swipeUp()
        XCTAssertTrue(slider.isHittable)
        let prior = slider.value as? String
        slider.coordinate(withNormalizedOffset: CGVector(dx: 0.82, dy: 0.5)).tap()
        XCTAssertNotEqual(slider.value as? String, prior)
        capture("Phone 3D view");tap("Next step");tap("Next step");tap("Check finished model");tap("Mark complete")
        tap("Next lesson");tap("Begin folding")
        tap("Next step");tap("Next step");tap("Next step");tap("Next step")
        capture("Phone bookmark tuck");tap("Next step");tap("Check finished model");tap("Mark complete")
        tap("Next lesson");tap("Begin folding")
        for _ in 1...4 { tap("Next step") }
        tap("After");capture("Fan ridges");tap("Next step");tap("Check finished model");tap("Mark complete")
        tap("Next lesson");tap("Begin folding")
        for _ in 1...6 { tap("Next step") }
        tap("After");capture("Turned diamond")
        for _ in 1...8 { tap("Next step") }
        tap("After");capture("Four finger pockets");tap("Check finished model");tap("Mark complete");tap("Next lesson");tap("Begin folding")
        for _ in 1...7 { tap("Next step") }
        tap("Open pocket");capture("Left roof pocket");tap("After");tap("Next step")
        tap("Open pocket");capture("Right roof pocket");tap("Next step");tap("Check finished model")
        tap("Mark complete");tap("Back to lessons")
        XCTAssertTrue(web.staticTexts["6 of 6 complete"].waitForExistence(timeout: 10))
    }
}
