import { describe, expect, it } from 'vitest'
import { clampScale, TEXT_SCALE } from '@/composables/useAccessibility'

describe('clampScale', () => {
  it('keeps text size within the allowed range and on 10% steps', () => {
    expect(clampScale(1.1000000001)).toBe(1.1)
    expect(clampScale(5)).toBe(TEXT_SCALE.max)
    expect(clampScale(0.1)).toBe(TEXT_SCALE.min)
  })
})
