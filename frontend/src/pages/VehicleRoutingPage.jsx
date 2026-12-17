import { useState } from 'react'
import SolverPage from '../components/SolverPage'
import RouteMap from '../components/RouteMap'
import TimeWindowTimeline from '../components/TimeWindowTimeline'
import VehicleCapacityGauge from '../components/VehicleCapacityGauge'

const colors = ['#00685e', '#6651be', '#ab5208', '#2168bb']

function Routes({ solution, view }) {
  const [selected, select] = useState(null)
  const routes = solution.vehicleList.map((vehicle,i) => ({
    vehicle, color: colors[i % colors.length],
    stops: solution.customerList.filter(c => c.vehicle?.id === vehicle.id).sort((a,b) => a.stopNumber - b.stopNumber),
  }))
  const stops = routes.filter(r => selected === null || selected === r.vehicle.id).flatMap(r => r.stops)
  return <>
    <div className="filters">
      <select aria-label="Filter by vehicle" value={selected ?? ''} onChange={e => select(e.target.value === '' ? null : Number(e.target.value))}>
        <option value="">All vehicles</option>
        {routes.map(({ vehicle }) => <option key={vehicle.id} value={vehicle.id}>{vehicle.name}</option>)}
      </select>
      <span>{stops.length} stops</span>
    </div>
    {view === 'Overview' ? <div className="routes">
      <RouteMap routes={routes} selected={selected} select={select}/>
      <VehicleCapacityGauge routes={routes} selected={selected} select={select}/>
    </div> : <>
      <div className="table-wrapper">
        <table><thead><tr>{['Vehicle','Stop','Customer','Demand','Arrival','Service start','Due'].map(h => <th key={h}>{h}</th>)}</tr></thead>
          <tbody>{stops.map(c => <tr key={c.id}>
            <td>{c.vehicle.name}</td><td>{c.stopNumber}</td><td>{c.name}</td><td>{c.demand}</td>
            <td>{c.arrivalTime} min</td><td>{c.serviceStartTime} min</td><td>{c.dueTime ?? '–'}</td>
          </tr>)}</tbody>
        </table>
      </div>
      <TimeWindowTimeline customers={stops}/>
    </>}
  </>
}

export default function VehicleRoutingPage() {
  return <SolverPage id="vehiclerouting" extraViews={['Stops']} metrics={s => ({
    Customers: s.customerList.length,
    'Active vehicles': new Set(s.customerList.filter(c => c.vehicle).map(c => c.vehicle.id)).size + ' / ' + s.vehicleList.length,
    'Total distance': (s.vehicleList.reduce((sum,v) => sum + v.routeDistanceTenths, 0) / 10).toFixed(1) + ' km',
  })}>
    {(solution, view) => <Routes solution={solution} view={view}/>}
  </SolverPage>
}
