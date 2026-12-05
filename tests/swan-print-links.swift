import Foundation
import PDFKit

// swift tests/swan-print-links.swift "dist/Origami/Fold-along booklet.pdf" "dist/Origami/Print a lesson/lesson-swan.pdf"
struct PrintCheckError: LocalizedError {
    let errorDescription: String?
    init(_ message: String) { errorDescription = message }
}

func checkRepair(in pdf: PDFDocument, from source: Int, to target: Int, step: Int, heading: String) throws {
    let label = "Recheck step \(step) on page \(target)"
    guard let page = pdf.page(at: source - 1), let expected = pdf.page(at: target - 1) else {
        throw PrintCheckError("Missing sheet for \(label)")
    }
    let links = page.annotations.filter { $0.type == "Link" }
    for link in links {
        let destination = (link.action as? PDFActionGoTo)?.destination ?? link.destination
        guard let dest = destination, dest.page === expected else { continue }
        let text = page.selection(for: link.bounds)?.string ?? ""
        guard text.contains(label) else { continue }
        // Step 10 shares its sheet with step 9. Verify the destination inside the sheet too.
        let sheet = expected.bounds(for: .mediaBox)
        let belowAnchor = CGRect(x: sheet.minX, y: dest.point.y - 72, width: sheet.width, height: 72)
        let excerpt = expected.selection(for: belowAnchor)?.string ?? ""
        // PDFKit can insert line breaks inside a word when selecting from a rectangle.
        if excerpt.filter({ !$0.isWhitespace }).contains(heading.filter({ !$0.isWhitespace })) { return }
    }
    throw PrintCheckError("Sheet \(source): no link over ‘\(label)’ leading to ‘\(heading)’")
}

func checkFolios(in pdf: PDFDocument, packet: Bool) throws {
    for index in 0..<pdf.pageCount {
        let expected = packet ? "Page \(index + 1) of \(pdf.pageCount)" : "Page \(index + 1)"
        guard let page = pdf.page(at: index) else { throw PrintCheckError("Missing sheet \(index + 1)") }
        let sheet = page.bounds(for: .mediaBox)
        let headerEnd = CGRect(x: sheet.maxX - 150, y: sheet.maxY - 72, width: 132, height: 54)
        let text = page.selection(for: headerEnd)?.string ?? ""
        guard text.split(whereSeparator: { $0.isWhitespace }).joined(separator: " ") == expected else {
            throw PrintCheckError("Expected printed ‘\(expected)’ in the header, found ‘\(text)’")
        }
    }
}

func check(_ path: String, packet: Bool, neck: Int, body: Int, beak: Int, tip: Int) throws {
    guard let pdf = PDFDocument(url: URL(fileURLWithPath: path)) else {
        throw PrintCheckError("Cannot open \(path)")
    }
    try checkFolios(in: pdf, packet: packet)
    try checkRepair(in: pdf, from: neck, to: body, step: 10, heading: "10. Close the body")
    try checkRepair(in: pdf, from: beak, to: tip, step: 8, heading: "8. Fold back the beak")
}

do {
    let files = Array(CommandLine.arguments.dropFirst())
    guard files.count == 2 else { throw PrintCheckError("Usage: swift tests/swan-print-links.swift BOOKLET.pdf SWAN.pdf") }
    try check(files[0], packet: false, neck: 36, body: 35, beak: 37, tip: 34)
    try check(files[1], packet: true, neck: 7, body: 6, beak: 8, tip: 5)
    print("All printed page numbers and both Swan repair destinations match each edition.")
} catch {
    FileHandle.standardError.write(Data((error.localizedDescription + "\n").utf8))
    exit(1)
}
