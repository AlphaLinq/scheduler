import { useState } from 'react'

function Meter({ used, capacity, label }) {
  const ratio = used / capacity
  return <td>
    <span className="mobile-label">{label} </span>{used} / {capacity} {ratio > 1 && <b className="bad">Over</b>}
    <div className="track"><div className={ratio > 1 ? 'overflow' : ratio > .8 ? 'high' : ''}
      style={{ width: Math.min(ratio * 100, 100) + '%' }} /></div>
  </td>
}

export default function ResourceUtilizationChart({ rows }) {
  const [hideIdle, setHideIdle] = useState(false)
  const [order, setOrder] = useState('id')
  const visible = rows.filter(r => !hideIdle || r.count > 0)
    .sort((a,b) => order === 'id' ? a.id - b.id : b[order] - a[order])
  return <>
    <div className="filters">
      <select aria-label="Sort computers" value={order} onChange={e => setOrder(e.target.value)}>
        <option value="id">Computer ID</option>
        <option value="cost">Highest cost</option>
        <option value="count">Most processes</option>
        <option value="load">Highest utilization</option>
      </select>
      <label><input type="checkbox" checked={hideIdle} onChange={e => setHideIdle(e.target.checked)} /> Hide idle</label>
    </div>
    <table className="computers">
      <thead><tr>{['Computer','CPU','Memory','Bandwidth','Cost','Processes'].map(k => <th key={k}>{k}</th>)}</tr></thead>
      <tbody>{visible.map(row =>
        <tr key={row.id} className={!row.count ? 'idle' : ''}>
          <th scope="row">Computer {row.id}{!row.count && ' (idle)'}</th>
          <Meter label="CPU" used={row.cpu} capacity={row.cpuPower}/>
          <Meter label="Memory" used={row.mem} capacity={row.memory}/>
          <Meter label="Bandwidth" used={row.bw} capacity={row.networkBandwidth}/>
          <td><span className="mobile-label">Cost </span>{row.cost}</td>
          <td><span className="mobile-label">Processes </span>{row.count}</td>
        </tr>)}</tbody>
    </table>
    <p>Average utilization is the mean CPU, memory and bandwidth usage across active computers. Only active computers contribute to cost.</p>
  </>
}
