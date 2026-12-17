export default function IterationControls({ run }) {
  const { iterations, currentIndex: i, goToIteration, reviewing, follow, status, solving } = run
  const current = iterations[i]
  return (
    <div className="history">
      <div>
        <strong>{reviewing ? 'Reviewing' : 'Best solution'} {i + 1} / {iterations.length}</strong>
        <small>Found at {current.timeMillis.toLocaleString('en-US')} ms</small>
      </div>
      <div className="steps">
        <button onClick={() => goToIteration(i - 1)} disabled={i === 0}>Previous</button>
        <input type="range" aria-label="Best solution in this run"
          aria-valuetext={`Solution ${i + 1} of ${iterations.length}`}
          min="0" max={iterations.length - 1} value={i}
          onChange={e => goToIteration(Number(e.target.value))} />
        <button onClick={() => goToIteration(i + 1)} disabled={i === iterations.length - 1}>Next</button>
      </div>
      {reviewing && <button className="primary" onClick={follow}>
        {solving ? 'Return to live' : status === 'Completed' ? 'Final Solution' : 'Latest solution'}
      </button>}
    </div>
  )
}
