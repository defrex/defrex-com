import { curlyQuotes } from '@/lib/utils/curly-quotes'
import { describe, expect, test } from 'bun:test'

describe('curlyQuotes', () => {
  test('curls apostrophes', () => {
    expect(curlyQuotes("Maxwell's Demon is You!")).toBe(
      'Maxwell’s Demon is You!',
    )
  })

  test('opens and closes quotes', () => {
    expect(curlyQuotes(`"I" and ('me')`)).toBe('“I” and (‘me’)')
  })
})
