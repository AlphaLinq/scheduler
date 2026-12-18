import { useEffect, useRef, useState } from 'react'
import { mapHeight, placeStopLabels } from './stopLabels'

export default function RouteMap({ routes, selected, select }) {
  const figure = useRef(null)
  const [width, setWidth] = useState(600)
  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => {
      setWidth(Math.max(300, Math.min(600, Math.floor(entry.contentRect.width))))
    })
    observer.observe(figure.current)
    return () => observer.disconnect()
  }, [])
  const depot = routes[0].vehicle.depot
  const points = [depot, ...routes.flatMap(r => r.stops.map(c => c.location))]
  const height = mapHeight(width, points.length - 1)
  const xs = points.map(p => p.longitude)
  const ys = points.map(p => p.latitude)
  const centerX = (Math.min(...xs) + Math.max(...xs)) / 2
  const centerY = (Math.min(...ys) + Math.max(...ys)) / 2
  const cos = Math.cos(centerY * Math.PI / 180)
  const scale = Math.min((width - 70) / ((Math.max(...xs) - Math.min(...xs)) * cos || .001),
    (height - 60) / (Math.max(...ys) - Math.min(...ys) || .001))
  const xy = p => [width / 2 + (p.longitude - centerX) * cos * scale, height / 2 - (p.latitude - centerY) * scale]
  const [dx, dy] = xy(depot)
  const markers = routes.flatMap(({ vehicle, stops, color }) => stops.map(c => {
    const [x, y] = xy(c.location)
    return { id: c.id, x, y, vehicle, color, customer: c }
  }))
  const paths = routes.map(({ stops }) => [depot, ...stops.map(c => c.location), depot].map(xy))
  const labels = placeStopLabels(markers, { x: dx, y: dy }, width, height, paths)
  const opacity = vehicle => selected === null || selected === vehicle.id ? 1 : .12
  const toggle = vehicle => select(selected === vehicle.id ? null : vehicle.id)
  return <figure ref={figure}>
    <svg viewBox={`0 0 ${width} ${height}`} aria-label="Routes by location, north up" role="img">
      {routes.map(({ vehicle, color }, i) =>
        <polyline key={vehicle.id} fill="none" stroke={color} strokeWidth="3" strokeLinejoin="round"
          opacity={opacity(vehicle)} onClick={() => toggle(vehicle)}
          points={paths[i].join(' ')} />)}
      {markers.map(marker => {
        const { id, x, y, vehicle, color } = marker
        const label = labels.get(id)
        if (label === marker) return null
        return <g key={id} opacity={opacity(vehicle)} onClick={() => toggle(vehicle)}>
          <line x1={x} y1={y} x2={label.x} y2={label.y} stroke={color} strokeWidth="1.5" strokeDasharray="3 2" />
          <circle cx={x} cy={y} r="3" fill={color} stroke="white" />
        </g>
      })}
      <rect x={dx-9} y={dy-9} width="18" height="18" rx="3" stroke="white" strokeWidth="2" fill="#173548" />
      {markers.map(({ id, vehicle, color, customer }) => {
        const { x, y } = labels.get(id)
        return <g key={id} transform={`translate(${x} ${y})`} opacity={opacity(vehicle)} onClick={() => toggle(vehicle)}>
          <title>{`${vehicle.name} · Stop ${customer.stopNumber} · ${customer.name} · arrival ${customer.arrivalTime} min`}</title>
          <circle r="12" fill={color} stroke="white" strokeWidth="2"/>
          <text y="5" textAnchor="middle" fill="white" fontSize={customer.stopNumber >= 100 ? 10 : 14} fontWeight="bold">{customer.stopNumber}</text>
        </g>
      })}
    </svg>
    <figcaption>■ Depot · Numbers show stop order. Dashed lines point to stops. Straight-line routes, north up.</figcaption>
  </figure>
}
