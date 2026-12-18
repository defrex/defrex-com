import { expect, test } from 'bun:test'
import { travel, passage, passageDuration } from './motion'

test('changing doors redirects from the current view during a long preview', () => {
  const pose = { x: 0, z: 0, yaw: 0, pitch: 0 }
  const first = travel(pose, { x: 1, z: -22, yaw: 0.78, pitch: 0 })
  expect(first(pose, 1)).toBe(false)
  expect(pose.z).toBeGreaterThan(-11)
  expect(pose.z).toBeLessThan(-3)
  const interrupted = { ...pose }
  const destination = { x: -1, z: -2, yaw: -0.78, pitch: 0 }
  const second = travel(pose, destination)
  second(pose, 0)
  expect(pose).toEqual(interrupted)
  second(pose, 0.25)
  expect(pose.z).toBeGreaterThan(interrupted.z)
  expect(pose.yaw).toBeLessThan(interrupted.yaw)
  expect(second(pose, 3)).toBe(true)
  expect(pose.z).toBeCloseTo(destination.z)
  expect(pose.yaw).toBeCloseTo(destination.yaw)
})

test('camera takes the shorter turn across the yaw boundary', () => {
  const pose = { x: 0, z: 0, yaw: Math.PI - 0.1, pitch: 0 }
  const move = travel(pose, { ...pose, yaw: -Math.PI + 0.1 })
  move(pose, 0.56)
  expect(pose.yaw).toBeCloseTo(Math.PI)
})

test('door clears the sill before crossing and closes after retreating', () => {
  const closed = passage(0)
  const inside = passage(passageDuration)
  expect(closed.angle).toBe(0)
  expect(closed.distance).toBeCloseTo(5.6)
  expect(inside.distance).toBeLessThan(0)
  let previous = inside
  for (let frame = 99; frame >= 0; frame--) {
    const view = passage((frame * passageDuration) / 100)
    if (view.distance <= 0) expect(view.angle).toBeGreaterThan(Math.PI / 2)
    expect(view.distance).toBeGreaterThanOrEqual(previous.distance)
    expect(view.angle).toBeLessThanOrEqual(previous.angle)
    previous = view
  }
  expect(previous).toEqual(closed)
})
