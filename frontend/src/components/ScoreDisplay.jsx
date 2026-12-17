export default function ScoreDisplay({ score, metrics }) {
  const ok = score.solutionInitialized && score.hardScore >= 0
  return (
    <dl className="metrics">
      <div><dt>Feasibility</dt><dd className={ok ? 'good' : 'bad'}>
        {ok ? '✓ Feasible' : !score.solutionInitialized ? 'Incomplete' : 'Infeasible'}
      </dd></div>
      {Object.entries(metrics).map(([label, value]) => (
        <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
      ))}
    </dl>
  )
}
