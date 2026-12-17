export default function VehicleCapacityGauge({ routes, selected, select }) {
  return <div className="fleet">
    <h2>Vehicle loads</h2>
    {routes.map(({ vehicle, stops, color }) => {
      const used = stops.reduce((sum,c) => sum + c.demand, 0)
      const ratio = used / vehicle.capacity
      return <button key={vehicle.id} aria-pressed={selected === vehicle.id}
        onClick={() => select(selected === vehicle.id ? null : vehicle.id)}>
        <strong><i style={{ background: color }} />{vehicle.name}</strong>
        <span className={ratio > 1 ? 'bad' : ''}>{used} / {vehicle.capacity}</span>
        <div className="track"><div className={ratio > 1 ? 'overflow' : ratio > .8 ? 'high' : ''}
          style={{ width: Math.min(100, ratio * 100) + '%' }}/></div>
        <small>{stops.length} stops · {(vehicle.routeDistanceTenths / 10).toFixed(1)} km</small>
      </button>
    })}
  </div>
}
