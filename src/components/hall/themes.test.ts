import { expect, test } from 'bun:test'
import { existsSync } from 'node:fs'
import { postList } from '@/lib/post-list'
import { theme, themes } from './themes'

test('directory themes reference distinct door textures', () => {
  const indexes = themes.map(([id]) => theme(id).index)
  expect(new Set(indexes).size).toBe(themes.length)
  for (const index of indexes) {
    expect(existsSync(`public/hall/door-${index}.webp`)).toBe(true)
  }
})

test('every article and the fallback have a room panorama', () => {
  for (const slug of [
    ...postList().map((post) => post.slug),
    'unlisted-post',
  ]) {
    expect(existsSync('public' + theme(slug).image)).toBe(true)
  }
})
