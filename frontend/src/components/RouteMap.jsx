export default function RouteMap({ routes, selected, select }) {
  const depot = routes[0].vehicle.depot
  const points = [depot, ...routes.flatMap(r => r.stops.map(c => c.location))]
  const xs = points.map(p => p.longitude)
  const ys = points.map(p => p.latitude)
  const centerX = (Math.min(...xs) + Math.max(...xs)) / 2
  const centerY = (Math.min(...ys) + Math.max(...ys)) / 2
  const cos = Math.cos(centerY * Math.PI / 180)
  const scale = Math.min(530 / ((Math.max(...xs) - Math.min(...xs)) * cos || .001),
    340 / (Math.max(...ys) - Math.min(...ys) || .001))
  const xy = p => [300 + (p.longitude - centerX) * cos * scale, 200 - (p.latitude - centerY) * scale]
  const [dx, dy] = xy(depot)
  return <figure>
    <svg viewBox="0 0 600 400" aria-label="Routes by location, north up" role="img">
      {routes.map(({ vehicle, stops, color }) =>
        <g key={vehicle.id} opacity={selected === null || selected === vehicle.id ? 1 : .08}
          onClick={() => select(selected === vehicle.id ? null : vehicle.id)}>
          <polyline fill="none" stroke={color} strokeWidth="3" strokeLinejoin="round"
            points={[depot, ...stops.map(c => c.location), depot].map(xy).join(' ')} />
          {stops.map(c => {
            const [x,y] = xy(c.location)
            return <g key={c.id} transform={`translate(${x} ${y})`}>
              <title>{vehicle.name} · {c.name} · arrival {c.arrivalTime} min</title>
              <circle r="12" fill={color} stroke="white" strokeWidth="2"/>
              <text y="5" textAnchor="middle" fill="white" fontSize="14" fontWeight="bold">{c.stopNumber}</text>
            </g>
          })}
        </g>)}
      <rect x={dx-9} y={dy-9} width="18" height="18" rx="3" stroke="white" strokeWidth="2" fill="#173548" />
    </svg>
    <figcaption>■ Depot · Numbers show stop order. Straight-line routes, north up.</figcaption>
  </figure>
}
