import * as T from 'three'

// Coordinates follow the artwork in a 200 × 400 space, with the origin at
// the upper left. Depth is in scene units. The bevels keep the UVs continuous.
const handles = [
  [180, 210, 42],
  [176, 210, 0],
  [176, 210, 36],
  [179, 210, 43],
  [174, 210, 0],
  [178, 228, 52],
  [178, 228, 49],
  [178, 228, 51],
  [176, 232, 0],
  [176, 228, 0],
  [178, 210, 0],
] as const

export function relief(index: number, x: number, y: number) {
  const [hx, hy, length] = handles[index]
  const distance = Math.min(x, 200 - x, y, 400 - y)
  const bevel = (d: number, width: number) =>
    1 - T.MathUtils.smoothstep(d, 0, width)
  const dome = (cx: number, cy: number, rx: number, ry = rx) =>
    Math.sqrt(Math.max(0, 1 - ((x - cx) / rx) ** 2 - ((y - cy) / ry) ** 2))
  const ring = (cx: number, cy: number, r: number, width: number) =>
    bevel(Math.abs(Math.hypot(x - cx, y - cy) - r), width)
  const hardware = length
    ? Math.max(
        0.09 * dome(hx, hy, 16),
        0.16 *
          bevel(
            Math.hypot(
              x - T.MathUtils.clamp(x, hx - length + 5, hx),
              y - hy - 2,
            ),
            7,
          ),
      )
    : 0.19 * dome(hx, hy, 16)
  let motif = 0
  switch (index) {
    case 0: // Vizier skyline
      for (let i = 0; i < 6; i++) {
        const base = 190 - y
        if (base > 0 && base < 24 + i * 16)
          motif = 0.052 * bevel(Math.abs(x - 41 - 21 * i), 11)
      }
      motif += 0.06 * dome(104, 321, 24, 72)
      break
    case 1: // tree canopy, trunk and roots
      motif =
        0.083 * dome(100, 78, 86, 62) +
        0.09 * dome(100, 155, 23, 61) +
        0.06 * dome(100, 206, 74, 47)
      break
    case 2: // safe dial and hub
      motif =
        0.06 * dome(100, 123, 80) +
        0.085 * ring(100, 125, 50, 10) +
        0.115 * dome(100, 125, 17) +
        0.06 * dome(100, 333, 39)
      break
    case 3: // raised signpost
      motif = 0.06 * Math.max(dome(100, 146, 41, 11), dome(100, 152, 7, 36))
      break
    case 4: {
      // recessed furnace behind the iron grate
      const grate = Math.min(
        Math.abs(((x + 19) % 24) - 12),
        Math.abs(((y + 25) % 32) - 16),
      )
      motif =
        0.08 * ring(101, 118, 66, 14) +
        0.07 * dome(101, 118, 60) * (bevel(grate, 5) - 0.9) +
        0.05 * ring(101, 349, 30, 10)
      break
    }
    case 5:
      motif =
        Math.max(0.14 * dome(72, 111, 49, 51), 0.145 * dome(129, 141, 47, 45)) +
        0.05 * dome(101, 332, 27)
      break
    case 6:
      motif = 0.12 * dome(103, 110, 82, 64) + 0.07 * dome(103, 332, 35)
      break
    case 7:
      motif = 0.085 * dome(103, 138, 83, 108)
      break
    case 8: {
      // gauges and cylinders
      const cx = x < 102 ? 57 : 149
      motif =
        0.105 * dome(cx, 44, 32) +
        0.105 * dome(cx, 141, 29, 63) +
        0.08 * dome(103, 322, 48)
      break
    }
    case 9:
      motif = 0.11 * dome(102, 118, 42, 20) + 0.035 * ring(102, 119, 78, 8)
      break
    case 10: // Autobuild robot, eye lenses and drive gear
      motif =
        0.12 * dome(100, 89, 65, 55) +
        0.06 * dome(73, 93, 15) +
        0.06 * dome(128, 93, 15) +
        0.075 * ring(102, 318, 28, 8)
      break
  }
  const rim = 0.036 * bevel(Math.abs(distance - 8), 8)
  return (rim + motif + hardware) * T.MathUtils.smoothstep(distance, 0, 6)
}

export function doorGeometry(index: number, segments: number) {
  const geometry = new T.BoxGeometry(2.2, 3.95, 0.14, segments, segments * 2)
  const { position, normal, uv } = geometry.attributes
  for (let i = 0; i < position.count; i++) {
    if (normal.getZ(i) !== 1) continue
    const depth = relief(index, uv.getX(i) * 200, (1 - uv.getY(i)) * 400)
    position.setZ(i, position.getZ(i) + depth)
  }
  geometry.computeVertexNormals()
  return geometry
}
