import { expect, test } from 'bun:test'
import { doorGeometry, relief } from './relief'
import { themes } from './themes'

test('each door has raised geometry with a sealed perimeter', () => {
  for (const [, , , index] of themes) {
    const geometry = doorGeometry(index, 28)
    geometry.computeBoundingBox()
    expect(geometry.boundingBox!.max.z).toBeGreaterThan(0.16)
    for (const y of [0, 110, 210, 400]) {
      expect(relief(index, 0, y)).toBe(0)
      expect(relief(index, 200, y)).toBe(0)
    }
    geometry.dispose()
  }
})

test('the furnace grate stands proud of the inset fire', () => {
  expect(relief(4, 89, 101)).toBeGreaterThan(relief(4, 101, 101))
  expect(relief(4, 101, 101)).toBeLessThan(0)
})
