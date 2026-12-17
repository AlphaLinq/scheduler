import { lazy, Suspense, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import useLiveSolve from '../hooks/useLiveSolve'
import { demos } from '../demos'
import Preview from './Preview'
import IterationControls from './IterationControls'
import ScoreDisplay from './ScoreDisplay'
import ConstraintBreakdown from './ConstraintBreakdown'

const Blueprint = lazy(() => import('../blueprint/Blueprint'))
const ScoreChart = lazy(() => import('./ScoreChart'))

function exportSolution(id, solution) {
  const url = URL.createObjectURL(new Blob([JSON.stringify(solution, null, 2)], { type: 'application/json' }))
  const link = document.createElement('a')
  link.download = id + '-solution.json'
  link.href = url
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export default function SolverPage({ id, metrics, children, extraViews = [] }) {
  const [params] = useSearchParams()
  const blueprint = params.get('view') === 'blueprint'
  const [setup, setSetup] = useState(true)
  const demo = demos[id]
  const [seconds, setSeconds] = useState(demo.seconds)
  const [view, setView] = useState('Overview')
  const run = useLiveSolve('/api/' + id + '/demo/stream')
  const { solution, solving, iterations, status, elapsed, reviewing } = run
  const views = ['Overview', ...extraViews, 'Analytics', 'Constraints']
  function onSubmit(e) {
    e.preventDefault()
    if (solving) return
    setView('Overview')
    setSetup(false)
    run.generate(seconds)
  }
  const controls = { id, seconds, setSeconds, onSubmit }
  if (blueprint && setup) return <>
    <title>{demo.title + ' · Scheduler Blueprint'}</title>
    <Blueprint setup {...controls}/>
  </>
  return (
    <main>
      {blueprint ? <>
        <title>{demo.title + ' · Scheduler Blueprint'}</title>
        <Blueprint {...controls} solving={solving} stop={run.stop} changeModel={() => setSetup(true)}/>
      </> : <div className="heading">
        <div><h1>{demo.title}</h1><p>{demo.description}</p></div>
        <form onSubmit={onSubmit}>
          <label>Limit (s) <input aria-label="Time limit in seconds" type="number" min="1" max="60" required
            value={seconds} onChange={e => setSeconds(e.target.value)} disabled={solving} /></label>
          {solving ? <button key="stop" type="button" onClick={run.stop}>Stop</button>
            : <button key="start" type="submit" className="primary">Generate</button>}
        </form>
      </div>}
      {status !== 'Ready' && <div className="run">
        <strong role="status">{solving && reviewing ? 'Running in background' : status}</strong>
        <span>Elapsed {(elapsed / 1000).toFixed(1)} s</span>
        {solution && <button onClick={() => exportSolution(id, solution)}>Export JSON</button>}
      </div>}
      {run.error && <p className="error" role="alert">{run.error}</p>}
      {blueprint && !solution && <p role="status">{solving ? 'Finding a first solution…' : 'No solution received. Run again to retry.'}</p>}
      {!blueprint && !solution && <div className="intro">
        <Preview id={id} />
        <div><h2>{solving ? 'Finding a first solution…' : demo.sample}</h2>
          <p>{demo.rules}</p>
          <p>Choose a time limit from 1 to 60 seconds. Generate a solution to compare improvements as they arrive.</p>
        </div>
      </div>}
      {solution && <>
        <ScoreDisplay score={solution.score} metrics={metrics(solution)} />
        {!!iterations.length && <IterationControls run={run} />}
        <div className="views" role="group" aria-label="Result views">
          {views.map(v => <button key={v} aria-pressed={v === view} onClick={() => setView(v)}>{v}</button>)}
        </div>
        <div className="results">
          {view === 'Analytics' ? <Suspense fallback={<p>Loading scores…</p>}>
            <ScoreChart iterations={iterations} currentIndex={run.currentIndex} onSelect={run.goToIteration} />
          </Suspense> : view === 'Constraints' ?
            <ConstraintBreakdown constraintScores={iterations[run.currentIndex]?.constraintScores} score={solution.score} />
            : children(solution, view)}
        </div>
      </>}
    </main>
  )
}
