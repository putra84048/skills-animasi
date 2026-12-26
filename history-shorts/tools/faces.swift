// Find every face in an image with the Mac's built-in Vision framework (no download, no account).
// Prints JSON: image size and, per face, the box, both eye centres, eye widths, the mouth centre,
// the face roll (tilt) and a confidence. All numbers are in image pixels, origin top-left.
// Usage: swift tools/faces.swift <image> [<image> ...]
import Foundation
import Vision
import AppKit

struct P: Codable { var x: Double; var y: Double }
struct Face: Codable {
  var box: [Double]          // x, y, w, h (top-left origin)
  var leftEye: P; var rightEye: P   // as seen in the picture: left = smaller x
  var eyeWidth: Double       // mean width of the two eye outlines
  var eyeGap: Double         // distance between eye centres
  var mouth: P; var mouthWidth: Double
  var roll: Double           // degrees, + = clockwise in the picture
  var yaw: Double            // degrees, + = turned to picture right
  var confidence: Double
  var skin: [Int]           // average RGB of the cheeks under the eyes (lid colour)
}
struct Out: Codable { var file: String; var width: Int; var height: Int; var faces: [Face] }

func centre(_ pts: [CGPoint]) -> CGPoint {
  let n = Double(pts.count); var x = 0.0, y = 0.0
  for p in pts { x += p.x; y += p.y }
  return CGPoint(x: x / n, y: y / n)
}
func width(_ pts: [CGPoint]) -> Double {
  let xs = pts.map { $0.x }; return (xs.max() ?? 0) - (xs.min() ?? 0)
}

var results: [Out] = []
for path in CommandLine.arguments.dropFirst() {
  guard let img = NSImage(contentsOfFile: path),
        let cg = img.cgImage(forProposedRect: nil, context: nil, hints: nil) else {
    FileHandle.standardError.write("cannot read \(path)\n".data(using: .utf8)!); continue
  }
  let W = Double(cg.width), H = Double(cg.height)
  // pixels, for sampling skin colour
  let cs = CGColorSpaceCreateDeviceRGB()
  var px = [UInt8](repeating: 0, count: Int(W) * Int(H) * 4)
  // draw inside withUnsafeMutableBytes: the buffer pointer is only valid in this closure
  px.withUnsafeMutableBytes { buf in
    if let ctx = CGContext(data: buf.baseAddress, width: Int(W), height: Int(H), bitsPerComponent: 8, bytesPerRow: Int(W) * 4, space: cs, bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue) {
      ctx.draw(cg, in: CGRect(x: 0, y: 0, width: W, height: H))
    }
  }
  func sample(_ x: Double, _ y: Double, _ r: Int) -> [Double] {
    if !x.isFinite || !y.isFinite { return [200, 160, 130] }
    var acc = [0.0, 0.0, 0.0], n = 0.0
    for dy in -r...r { for dx in -r...r {
      let xi = Int(x) + dx, yi = Int(y) + dy
      if xi < 0 || yi < 0 || xi >= Int(W) || yi >= Int(H) { continue }
      let i = (yi * Int(W) + xi) * 4; let a = Double(px[i + 3]); if a < 200 { continue }
      acc[0] += Double(px[i]) * 255 / a; acc[1] += Double(px[i + 1]) * 255 / a; acc[2] += Double(px[i + 2]) * 255 / a; n += 1
    } }
    return n > 0 ? acc.map { $0 / n } : [200, 160, 130]
  }
  // Vision looks at a downscaled copy, so small faces in crowds are missed. Look at the whole picture and at
  // four overlapping quarter crops (each 60 % of the picture), map everything back, and drop duplicates.
  var faces: [Face] = []
  // Only big pictures (sets, scenes, video frames) are tiled; cut-outs are small enough, and Vision crashed on a
  // nearly empty transparent corner of one. Each crop is copied into its own opaque bitmap first.
  let quarters: [CGRect] = max(W, H) >= 1200 ? [(0.0, 0.0), (0.4, 0.0), (0.0, 0.4), (0.4, 0.4)].map { CGRect(x: $0.0 * W, y: $0.1 * H, width: 0.6 * W, height: 0.6 * H) } : []
  let crops: [CGRect] = [CGRect(x: 0, y: 0, width: W, height: H)] + quarters
  for rect in crops {
  guard let raw = cg.cropping(to: rect.integral) else { continue }
  var sub = raw
  if rect.width < W, let c2 = CGContext(data: nil, width: raw.width, height: raw.height, bitsPerComponent: 8, bytesPerRow: 0, space: cs, bitmapInfo: CGImageAlphaInfo.noneSkipLast.rawValue) {
    c2.setFillColor(gray: 0.5, alpha: 1); c2.fill(CGRect(x: 0, y: 0, width: raw.width, height: raw.height))
    c2.draw(raw, in: CGRect(x: 0, y: 0, width: raw.width, height: raw.height))
    if let img2 = c2.makeImage() { sub = img2 }
  }
  let SW = Double(sub.width), SH = Double(sub.height), OX = Double(rect.integral.minX), OY = Double(rect.integral.minY)
  let req = VNDetectFaceLandmarksRequest()
  try? VNImageRequestHandler(cgImage: sub, options: [:]).perform([req])
  for f in req.results ?? [] {
    guard let lm = f.landmarks, let le = lm.leftEye, let re = lm.rightEye, let lips = lm.outerLips else { continue }
    // landmark points in image pixels (Vision origin is bottom-left, flip y)
    func px(_ r: VNFaceLandmarkRegion2D) -> [CGPoint] {
      r.pointsInImage(imageSize: CGSize(width: SW, height: SH)).map { CGPoint(x: $0.x + OX, y: SH - $0.y + OY) }
    }
    let a = px(le), b = px(re), m = px(lips)
    var ca = centre(a), cb = centre(b)
    if ca.x > cb.x { swap(&ca, &cb) }
    let bb = f.boundingBox
    let box = [bb.minX * SW + OX, (1 - bb.maxY) * SH + OY, bb.width * SW, bb.height * SH]
    let gap = hypot(cb.x - ca.x, cb.y - ca.y)
    // a face cut by a crop edge can give empty or degenerate landmarks: skip it (the whole-picture pass or another crop has it)
    if a.isEmpty || b.isEmpty || m.isEmpty || !gap.isFinite || gap < 2 { continue }
    let roll = atan2(cb.y - ca.y, cb.x - ca.x) * 180 / .pi
    let yaw = (f.yaw?.doubleValue ?? 0) * 180 / .pi
    let mc = centre(m)
    // cheeks: below each eye by 0.45 of the eye gap
    let r = max(1, Int(gap * 0.08))
    let s1 = sample(ca.x, ca.y + gap * 0.45, r), s2 = sample(cb.x, cb.y + gap * 0.45, r)
    let skin = [Int((s1[0] + s2[0]) / 2), Int((s1[1] + s2[1]) / 2), Int((s1[2] + s2[2]) / 2)]
    let face = Face(box: box, leftEye: P(x: ca.x, y: ca.y), rightEye: P(x: cb.x, y: cb.y),
                      eyeWidth: (width(a) + width(b)) / 2, eyeGap: gap,
                      mouth: P(x: mc.x, y: mc.y), mouthWidth: width(m),
                      roll: roll, yaw: yaw, confidence: Double(f.confidence), skin: skin)
    // the same face seen in two crops: keep the one with the wider eye gap (better landmarks)
    let mx = Double(ca.x + cb.x) / 2, my = Double(ca.y + cb.y) / 2
    if let k = faces.firstIndex(where: { (g: Face) -> Bool in
      let dx = (g.leftEye.x + g.rightEye.x) / 2 - mx, dy = (g.leftEye.y + g.rightEye.y) / 2 - my
      return (dx * dx + dy * dy).squareRoot() < max(g.eyeGap, Double(gap)) * 0.6 }) {
      if Double(gap) > faces[k].eyeGap { faces[k] = face }
    } else { faces.append(face) }
  }
  }
  results.append(Out(file: path, width: Int(W), height: Int(H), faces: faces))
}
let enc = JSONEncoder(); enc.outputFormatting = [.prettyPrinted, .sortedKeys]
print(String(data: try! enc.encode(results), encoding: .utf8)!)
