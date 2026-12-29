// The base of every head: outlines traced from the face drawing guides of animeoutline.com, in pixels of each drawing.
// `front` has [height, half the width]. `side`, which looks left, has [height, the face without its nose, the back of the
// skull and further down that of the jaw]. What is on the face is given from the middle: to the side, and up from halfway.

/** "Anime girl face drawing step by step", with the slender chin that the man is drawn with */
export const GIRL = {
  top: 27.8, chin: 149.7, axis: 256.7, tip: 219, // the tip of the chin, seen from the side
  front: [[31, 21.5], [36, 31.4], [42, 38.1], [48, 42.9], [54, 46], [60, 48], [68, 49.6], [78, 50.2], [87, 49.2], [96, 46.6], [105, 43.4], [114, 39.9], [120, 36.8], [126, 32.4], [131.4, 26.7], [136.5, 20.8], [141.6, 14.5], [146, 9.2]],
  side: [
    [31, 233, 279], [36, 222.5, 289.3], [42, 215.2, 297], [48, 210.6, 302.4], [54, 207.6, 306], [60, 205.6, 308.3], [68, 203.9, 310], [78, 203.3, 310.5],
    [87, 204.7, 309], [96, 207.6, 305], [105, 209, 298.8], [111, 208.8, 292], [116, 208.4, 281.5], [121, 208.4, 267.5], [126, 208.6, 257.5], [132, 209.5, 251.5], [138, 211.3, 245], [144, 213.6, 234.5], [147, 215, 226.5],
  ],
  nose: { from: 105, tip: 116.6, to: 121.5, out: 9.4, half: 6 },
  eye: { apart: 26, wide: 12, high: 9.8, taper: 0.34, iris: 0.72 },
  brow: { line: [[11.7, 5.4], [18, 8.8], [26, 10.6], [35, 9.2], [43, 5.2]], thick: 2.6 },
  mouth: { down: 42, half: 7, curl: 2.4 },
  ear: { out: 4, down: 15.3, half: [5, 15.5, 9], back: 14 },
  neck: { half: 16, back: 10 },
}

/** "Anime male face drawing step by step": longer, with low eyes and straight brows. The chin is broader than drawn */
export const MAN = {
  top: 24, chin: 166.4, axis: 276, tip: 232,
  front: [[28, 23], [31, 29.7], [37, 38.3], [43, 43.7], [49, 48], [55, 50.5], [61, 52.5], [70, 54], [79, 54], [88, 53.2], [97, 50.5], [106, 47.5], [115, 44.5], [124, 41.5], [133, 39.4], [139, 37.4], [145, 34], [151, 29], [157, 22.3], [162, 15.4]],
  side: [
    [28, 248.5, 300.5], [31, 241.5, 306.5], [37, 233.5, 315], [43, 228, 321], [49, 224, 325], [55, 221.7, 329], [61, 219.6, 331.3], [70, 217.8, 334], [79, 217, 335], [88, 216.8, 334.2],
    [94, 218, 333], [100, 220, 331], [105, 220.5, 328.5], [112, 220.3, 321.5], [118, 219.8, 312], [124, 219.2, 299], [130, 218.7, 285], [136, 219, 276], [142, 220.3, 271.5], [148, 222, 266], [154, 223, 258], [159, 224.3, 249], [162, 225.6, 242],
  ],
  nose: { from: 101, tip: 122, to: 130.5, out: 12.6, half: 7 },
  eye: { apart: 27.5, wide: 13.5, high: 7.4, taper: 0.3, iris: 0.58 },
  brow: { line: [[9.5, 6], [18, 9], [28, 11], [36, 10.6], [43, 8.8]], thick: 3.4 },
  mouth: { down: 46.6, half: 11, curl: 1.4 },
  ear: { out: 4, down: 18, half: [5.5, 18, 10.8], back: 14 },
  neck: { half: 23, back: 12 },
}
