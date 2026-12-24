import { analysis, feelingOf, minuteOfDay, newGame, today } from './state'

test('a new game starts on day 1 at 06:00', () => {
  const s = newGame()
  expect([today(s), minuteOfDay(s)]).toEqual([1, 360])
  expect([s.villagers.darto.hearts, s.villagers.desi.hearts, s.villagers.ratna.hearts]).toEqual([2, 1, 1])
})

test('the day changes at 06:00, not midnight', () => {
  expect(today({ ...newGame(), clock: 1440 + 359 })).toBe(1)
  expect(today({ ...newGame(), clock: 1440 + 360 })).toBe(2)
})

test('a feeling ends on its untilDay', () => {
  const s = newGame()
  s.villagers.desi.feeling = { kind: 'hurt', untilDay: 2 }
  expect(feelingOf(s, 'desi')).toBe('hurt')
  expect(feelingOf({ ...s, clock: 1800 }, 'desi')).toBe('calm')
})

test('an analysis is neutral unless told otherwise', () => {
  expect(analysis()).toMatchObject({ tone: 'neutral', aboutBridge: false, outingAnswer: 'none' })
  expect(analysis({ tone: 'kind' }).tone).toBe('kind')
})
