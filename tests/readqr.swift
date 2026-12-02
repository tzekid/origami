import Foundation
import AppKit
import Vision
let url = URL(fileURLWithPath: CommandLine.arguments[1])
let req = VNDetectBarcodesRequest()
req.symbologies = [.qr]
try VNImageRequestHandler(url: url).perform([req])
guard let value = req.results?.first?.payloadStringValue, value == CommandLine.arguments[2] else {
    fatalError("The QR did not decode to the expected local course address")
}
print("Decoded QR target: \(value)")
