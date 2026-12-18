export type Pose = { x: number; z: number; yaw: number; pitch: number }

// Snapshot the visible camera, even when the previous trip is still underway.
export function travel(from: Pose, to: Pose, opening = false) {
  const start = { ...from }
  const dx = to.x - start.x
  const dz = to.z - start.z
  const turn = to.yaw - start.yaw
  const yaw = Math.atan2(Math.sin(turn), Math.cos(turn))
  const pitch = to.pitch - start.pitch
  const distance = Math.hypot(dx, dz)
  // Longer trips need more time. Keep a short approach for an already focused door.
  const duration = opening ? 0.52 + distance * 0.065 : 1.12 + distance * 0.073
  let elapsed = 0
  return (pose: Pose, seconds: number) => {
    elapsed += seconds
    const t = Math.min(1, elapsed / duration)
    const progress = t * t * (3 - 2 * t)
    pose.x = start.x + dx * progress
    pose.z = start.z + dz * progress
    pose.yaw = start.yaw + yaw * progress
    pose.pitch = start.pitch + pitch * progress
    return t === 1
  }
}

// Both directions sample the same timeline. The door clears the camera
// before it crosses the sill, and the view settles before navigation.
export const passageDuration = 1.55
export function passage(seconds: number) {
  const ease = (start: number, end: number) => {
    const t = Math.min(1, Math.max(0, (seconds - start) / (end - start)))
    return t * t * (3 - 2 * t)
  }
  const progress = ease(0.24, passageDuration)
  return { angle: 1.62 * ease(0, 0.82), distance: 5.6 - 7 * progress, progress }
}
