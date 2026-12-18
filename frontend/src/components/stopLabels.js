// SVG units. Leave room for a white outline and a gap between 24-unit badges.
const spacing = 30
const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y)

export function mapHeight(width, count) {
  // The depot can block four cells. Reserve those even on narrow screens.
  return Math.max(400, spacing * Math.ceil((count + 4) / Math.floor(width / spacing)))
}

function coversSegment({ x, y }, [ax, ay], [bx, by]) {
  const dx = bx - ax
  const dy = by - ay
  const t = ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1)
  return t > 0 && t < 1 && Math.hypot(x - ax - t * dx, y - ay - t * dy) < 15
}

export function placeStopLabels(stops, depot, width, height, paths = []) {
  // Use customer order, independent of the vehicle or its current stop order.
  const ordered = [...stops].sort((a, b) => a.id - b.id)
  const anchors = [depot, ...ordered]
  const labels = new Map()
  for (const stop of ordered) {
    if (anchors.every(p => p === stop || distance(p, stop) >= 27)) {
      labels.set(stop.id, stop)
    }
  }

  if (labels.size === ordered.length) return labels
  const slots = []
  for (let x = spacing / 2; x <= width - spacing / 2; x += spacing) {
    for (let y = spacing / 2; y <= height - spacing / 2; y += spacing) {
      if (distance({ x, y }, depot) < spacing) continue
      // Prefer a short leader in open space over a badge on a route line.
      const crosses = paths.some(path => path.some((p, i) => i && coversSegment({ x, y }, path[i - 1], p)))
      slots.push({ x, y, penalty: crosses ? spacing : 0 })
    }
  }
  // Keep the anchor visible at the end of each leader.
  const free = slots.filter(slot =>
    ordered.every(p => distance(p, slot) >= (labels.has(p.id) ? spacing : 19)))
  const crowded = ordered.filter(p => !labels.has(p.id))
  // On a very dense map, use the whole grid so every number still fits.
  const dense = free.length < crowded.length
  const available = dense ? slots : free
  for (const stop of dense ? ordered : crowded) {
    let best = 0
    let cost = Infinity
    for (const [i, slot] of available.entries()) {
      const candidate = distance(slot, stop) + slot.penalty
      if (candidate < cost) {
        cost = candidate
        best = i
      }
    }
    labels.set(stop.id, available.splice(best, 1)[0])
  }
  return labels
}
