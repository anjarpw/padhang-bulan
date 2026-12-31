import { bid, cool, haggleOf, judge, request, type Terms } from './haggle'
import { confirm, decline } from './items'
import { newGame } from './state'
import type { GameState } from './types'

// batik is worth 100: she opens at 200, and wants to earn at least 20 on each. She has 3.
const terms: Terms = { item: 'batik', opening: 2, minProfit: 0.2 }
const start = newGame()
const bids = (each: number[], quantity = 1) =>
  each.reduce<GameState>((s, price) => bid(s, 'ajeng', terms, { total: price * quantity, quantity }).state, start)
const now = (s: GameState) => haggleOf(s, 'ajeng', terms)

test.each([
  [150, 1, 50, 'fair'],
  [360, 3, 60, 'fair'],
  [120, 1, 20, 'fair'],
  [119, 1, 19, 'thin'],
  [100, 1, 0, 'thin'],
  [90, 1, -10, 'loss'],
  [150, 2, -50, 'loss'],
  [0, 1, -100, 'loss'],
  [800, 4, 400, 'too_many'],
  [150, 0, 150, 'too_many'],
  [150, 1.5, 0, 'too_many'],
])('%d kepeng for %d sheets is a profit of %d: %s', (total, quantity, profit, verdict) => {
  expect(judge(start, 'ajeng', terms, { total, quantity })).toMatchObject({ profit, verdict, available: 3 })
})

test('nobody can ask for more than there are', () => {
  expect(now(request(start, 'ajeng', terms, 9)).requested).toBe(3)
  expect(bid(start, 'ajeng', terms, { total: 2000, quantity: 9 }).state).toBe(start)
})

test('she opens at 200, comes down for better bids by smaller steps, and sells at the price they meet at', () => {
  expect(now(start).asking).toBe(200)
  expect([[100], [100, 105], [100, 105, 110]].map((b) => now(bids(b)).asking)).toEqual([160, 140, 130])
  const sold = bids([100, 105, 110, 130])
  expect(sold.offer).toEqual({ who: 'ajeng', gives: { item: 'uang', quantity: 130 }, gets: { item: 'batik', quantity: 1 } })
})

test('she never goes below baseline and her least profit, however well he bargains', () => {
  let s = start
  for (let price = 100; price < 120; price++) {
    s = bid(s, 'ajeng', terms, { total: price, quantity: 1 }).state
    expect(s.offer).toBeNull()
    expect(now(s).asking).toBeGreaterThanOrEqual(120)
  }
  expect(bid(s, 'ajeng', terms, { total: 120, quantity: 1 }).state.offer?.gives?.quantity).toBe(120)
})

test('the total is for all of them together, and he pays no more than she asks', () => {
  expect(now(bids([150], 2))).toMatchObject({ asking: 175, requested: 2 })
  expect(bids([200], 2).offer?.gives?.quantity).toBe(400)
  expect(bids([300], 2).offer?.gives?.quantity).toBe(400)
})

test('the same bid again, a lower one, or one at a loss brings nothing but costs patience', () => {
  expect(now(bids([110]))).toMatchObject({ asking: 160, patience: 3 })
  expect(now(bids([110, 110]))).toMatchObject({ asking: 160, patience: 2 })
  expect(now(bids([110, 105]))).toMatchObject({ asking: 160, patience: 2 })
  expect(now(bids([50]))).toMatchObject({ asking: 200, patience: 2 })
})

test('out of patience, she sells again at the opening price after three messages about something else', () => {
  let s = bids([50, 50, 50])
  expect(now(s)).toMatchObject({ patience: 0, cooling: 3 })
  s = cool(cool(s, 'ajeng'), 'ajeng')
  expect(now(s).cooling).toBe(1)
  expect(cool(s, 'ajeng').haggles).toEqual({})
})

test('a sale starts the next one afresh, and calling it off does not', () => {
  const sold = bids([100, 170])
  expect(now(confirm(sold)).asking).toBe(200)
  expect(confirm(sold).bags.ajeng.batik).toBe(2)
  expect(now(decline(sold)).asking).toBeLessThan(200)
})
