import { describe, expect, it } from 'vitest'
import { calculate, formatMoney, isAnswered } from '../src/calculate.js'

const config = {
  steps: [
    { id: 'size', type: 'choice', options: [{ id: 's', label: 'Small', price: 100 }, { id: 'l', label: 'Large', multiply: 2 }] },
    { id: 'extras', type: 'multi', options: [{ id: 'a', label: 'A', price: 50 }, { id: 'b', label: 'B', price: 25 }] },
    { id: 'rooms', type: 'range', min: 1, max: 5, unitPrice: 10, unit: 'rooms' },
  ],
}

describe('calculate', () => {
  it('is zero before anything is answered', () => {
    expect(calculate(config).total).toBe(0)
  })
  it('adds fixed prices, picked extras and quantities', () => {
    expect(calculate(config, { size: 's', extras: ['a', 'b'], rooms: 3 }).total).toBe(205)
  })
  it('applies multipliers after adding, whatever the step order', () => {
    expect(calculate(config, { size: 'l', extras: ['a'] }).total).toBe(100)
  })
  it('keeps quantities inside the allowed range', () => {
    expect(calculate(config, { rooms: 99 }).total).toBe(50)
    expect(calculate(config, { rooms: -4 }).total).toBe(10)
  })
  it('ignores options that are not in the config', () => {
    expect(calculate(config, { size: 'hacked' }).total).toBe(0)
  })
  it('rounds and gives a price range', () => {
    const q = calculate({ ...config, roundTo: 5, spread: 0.1 }, { size: 's', extras: ['b'] })
    expect([q.low, q.total, q.high]).toEqual([115, 125, 140])
  })
})

describe('isAnswered', () => {
  it('needs at least one pick unless the step is optional', () => {
    expect(isAnswered({ type: 'multi' }, [])).toBe(false)
    expect(isAnswered({ type: 'multi', optional: true }, [])).toBe(true)
    expect(isAnswered({ type: 'choice' }, 's')).toBe(true)
  })
})

it('formats money for the local market', () => {
  expect(formatMoney(1200, { currency: 'AUD', locale: 'en-AU' })).toBe('$1,200')
})
