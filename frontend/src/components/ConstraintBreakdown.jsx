const labels = {
  'computerCost constraint': 'Active computer cost',
  'requiredCpuPowerTotal constraint': 'CPU capacity',
  'requiredMemoryTotal constraint': 'Memory capacity',
  'requiredBandwidth constraint': 'Bandwidth capacity',
}

export default function ConstraintBreakdown({ constraintScores = {}, score }) {
  const entries = Object.entries(constraintScores ?? {})
  return (
    <section>
      <h2>Constraints</h2>
      <p>Hard score <strong>{score.hardScore}</strong> · Soft score <strong>{score.softScore}</strong></p>
      <p>Negative hard points indicate broken rules. Soft points compare preferences, costs or distance. Higher is better.</p>
      {!entries.length && <p>No individual scores were reported for this solution.</p>}
      {entries.map(([key, value]) => {
        const hard = Number(value.match(/(-?\d+)hard/)?.[1] ?? 0)
        const soft = Number(value.match(/(-?\d+)soft/)?.[1] ?? 0)
        return <div key={key} className="constraint">
          {labels[key] ?? key}
          <strong className={hard < 0 ? 'bad' : soft ? 'objective' : 'good'}>
            {hard !== 0 && `${hard} hard `}{soft !== 0 && `${soft} soft`}{!hard && !soft && 'OK'}
          </strong>
        </div>
      })}
    </section>
  )
}
