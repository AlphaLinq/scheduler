import assert from 'node:assert/strict'
import test from 'node:test'
import { mapHeight, placeStopLabels } from '../src/components/stopLabels.js'

function checkLabels(stops, depot, width) {
  const height = mapHeight(width, stops.length)
  const labels = placeStopLabels(stops, depot, width, height)
  assert.equal(labels.size, stops.length)
  const occupied = [depot]
  for (const { id } of stops) {
    const label = labels.get(id)
    assert.ok(label.x >= 13 && label.x <= width - 13)
    assert.ok(label.y >= 13 && label.y <= height - 13)
    for (const p of occupied) {
      assert.ok(Math.hypot(p.x - label.x, p.y - label.y) >= 27)
    }
    occupied.push(label)
  }
  return labels
}

test('keeps the two neighbouring demo stops readable without moving an isolated one', () => {
  const depot = { x: 238, y: 274 }
  const stops = [{ id: 7, x: 301, y: 317 }, { id: 9, x: 299, y: 319 }, { id: 12, x: 244, y: 370 }]
  const before = structuredClone(stops)
  const labels = checkLabels(stops, depot, 600)
  assert.deepEqual(stops, before)
  assert.equal(labels.get(12), stops[2])
  assert.deepEqual(labels, checkLabels(stops.toReversed(), depot, 600))
})

test('handles stops at the depot and crowded map edges', () => {
  const depot = { x: 35, y: 30 }
  const stops = Array.from({ length: 20 }, (_, id) => ({ id, ...depot }))
  checkLabels(stops, depot, 300)
})

test('reserves enough space for 200 stops on mobile and desktop', () => {
  for (const width of [300, 329, 412, 599, 600]) {
    const stops = Array.from({ length: 200 }, (_, id) => ({
      id, x: 35 + (id % 10) * 20, y: 30 + Math.floor(id / 10) * 16,
    }))
    checkLabels(stops, { x: 150, y: 180 }, width)
  }
})
