import SolverPage from '../components/SolverPage'
import ResourceUtilizationChart from '../components/ResourceUtilizationChart'

function usage({ computerList, processList }) {
  return computerList.map(c => {
    const assigned = processList.filter(p => p.computer?.id === c.id)
    const sum = key => assigned.reduce((value, p) => value + p[key], 0)
    const cpu = sum('requiredCpuPower'), mem = sum('requiredMemory'), bw = sum('requiredBandwidth')
    const load = (cpu / c.cpuPower + mem / c.memory + bw / c.networkBandwidth) / 3
    return { ...c, cpu, mem, bw, load, count: assigned.length }
  })
}

function metrics(solution) {
  const active = usage(solution).filter(c => c.count)
  const avg = active.reduce((sum,c) => sum + c.load, 0) / (active.length || 1)
  return {
    'Active computers': active.length + ' / ' + solution.computerList.length,
    'Total cost': active.reduce((sum,c) => sum + c.cost, 0).toLocaleString('en-US'),
    'Avg. utilization': Math.round(avg * 100) + '%',
  }
}

export default function CloudBalancePage() {
  return <SolverPage id="cloudbalance" metrics={metrics} extraViews={['Processes']}>
    {(solution, view) => view === 'Overview' ? <ResourceUtilizationChart rows={usage(solution)} /> :
      <div className="table-wrapper">
        <h2>Processes ({solution.processList.length})</h2>
        <table>
          <thead><tr><th>ID</th><th>CPU</th><th>Memory</th><th>Bandwidth</th><th>Computer</th></tr></thead>
          <tbody>{solution.processList.map(p =>
            <tr key={p.id}><td>{p.id}</td><td>{p.requiredCpuPower}</td><td>{p.requiredMemory}</td>
              <td>{p.requiredBandwidth}</td><td>{p.computer ? '#' + p.computer.id : 'Unassigned'}</td></tr>)}</tbody>
        </table>
      </div>}
  </SolverPage>
}
