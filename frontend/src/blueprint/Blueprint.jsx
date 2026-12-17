import { useState } from 'react'
import { Link } from 'react-router-dom'
import '@fontsource/titillium-web/latin-400.css'
import '@fontsource/titillium-web/latin-600.css'
import '@fontsource/titillium-web/latin-700.css'
import { demos } from '../demos'
import Drawing from './Drawing'
import './blueprint.css'

const icons = {
  timetable: 'M3 5h18v16H3z M7 3v4m10-4v4M3 10h18m-14 4h3m4 0h3m-10 3h3',
  cloudbalance: 'M3 3h18v7H3z M3 14h18v7H3z M6 6.5h.2M6 17.5h.2M13 6.5h5m-5 11h5',
  vehiclerouting: 'M10 5a3 3 0 1 1-6 0 3 3 0 0 1 6 0ZM20 19a3 3 0 1 1-6 0 3 3 0 0 1 6 0ZM10 5h7a3.5 3.5 0 0 1 0 7H7a3.5 3.5 0 0 0 0 7h7',
  classic: 'M3 4h18v16H3z M3 9h18M9 10v10',
  check: 'm6 12 4 4 8-8',
  minus: 'M5 12h14',
  plus: 'M5 12h14M12 5v14',
  run: 'M6 4v16l13-8Z',
  back: 'M20 12H4m7-7-7 7 7 7',
  label: 'M3 3h9l9 9-9 9-9-9zM8 8h.1',
}

function Icon({ name }) {
  return <svg width="22" height="22" viewBox="0 0 24 24" fill={name === 'run' ? 'currentColor' : 'none'}
    stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={icons[name]} />
  </svg>
}

function Wordmark() {
  return <span className="bp-wordmark">
    <svg viewBox="0 0 36 36" width="36" height="36" fill="currentColor" aria-hidden="true">
      <path d="M1 10 18 1l17 9-17 9zM1 15l17 9 17-9v5l-17 9L1 20zM1 25l17 9 17-9v-2l-17 9-17-9Z"/>
    </svg>
    Scheduler
  </span>
}

function Limit({ seconds, setSeconds, disabled }) {
  const change = step => setSeconds(Math.min(60, Math.max(1, Number(seconds) + step)))
  return <div className="bp-limit">
    <label htmlFor="bp-seconds">Time limit<small>1–60 seconds</small></label>
    <div className="bp-stepper">
      <button type="button" aria-label="Decrease time limit" disabled={disabled || seconds <= 1}
        onClick={() => change(-1)}><Icon name="minus"/></button>
      <input id="bp-seconds" type="number" min="1" max="60" required value={seconds}
        disabled={disabled} onChange={e => setSeconds(e.target.value)} aria-label="Time limit in seconds"/>
      <span>s</span>
      <button type="button" aria-label="Increase time limit" disabled={disabled || seconds >= 60}
        onClick={() => change(1)}><Icon name="plus"/></button>
    </div>
  </div>
}

function BlueprintSetup({ id, seconds, setSeconds, onSubmit }) {
  const [labels, setLabels] = useState(true)
  const demo = demos[id]
  return <main className="bp-setup">
    <div className="bp-panel">
      <div className="bp-mast">
        <Wordmark />
        <Link to="/" className="bp-classic"><Icon name="classic"/>Classic view</Link>
      </div>
      <div className="bp-options">
        <h1>Choose a model</h1>
        <nav aria-label="Planning models">
          {Object.entries(demos).map(([key, item]) =>
            <Link key={key} to={'/' + key + '?view=blueprint'} aria-current={key === id ? 'page' : undefined}>
              <Icon name={key}/>
              <div><strong>{item.title}</strong><small>{item.sample}</small></div>
              <span className="bp-radio">{key === id && <Icon name="check"/>}</span>
            </Link>)}
        </nav>
      </div>
      <form className="bp-config" onSubmit={onSubmit}>
        <Limit seconds={seconds} setSeconds={setSeconds}/>
        <button className="bp-start"><Icon name="run"/>Run solver</button>
      </form>
    </div>
    <section className="bp-board" aria-label="Illustrated model preview">
      <div className="bp-caption">
        <h2>{demo.title}</h2>
        <p>{demo.description}</p>
        <small className="bp-sample">{demo.sample}</small>
      </div>
      <Drawing id={id} labels={labels}/>
      <div className="bp-foot">
        <button onClick={() => setLabels(!labels)}>
          <Icon name="label"/>{labels ? 'Hide labels' : 'Show labels'}
        </button>
        <details>
          <summary>Model rules</summary>
          <p>{demo.rules}</p>
        </details>
      </div>
    </section>
  </main>
}

function BlueprintHeader({ id, solving, seconds, setSeconds, onSubmit, stop, changeModel }) {
  return <div className="bp-head">
    <div className="bp-bar">
      <Wordmark/>
      {!solving && <button onClick={changeModel}><Icon name="back"/>Change model</button>}
    </div>
    <div className="bp-toolbar">
      <h1>{demos[id].title}</h1>
      <form onSubmit={onSubmit}>
        <Limit seconds={seconds} setSeconds={setSeconds} disabled={solving}/>
        {solving ? <button type="button" className="bp-stop" key="stop" onClick={stop}>Stop</button>
          : <button className="bp-start" key="run"><Icon name="run"/>Run again</button>}
      </form>
    </div>
  </div>
}

// Resolve both screens together before starting the stream. Suspending on a
// second lazy import while switching screens can tear down the active run.
export default function Blueprint({ setup, ...controls }) {
  return setup ? <BlueprintSetup {...controls}/> : <BlueprintHeader {...controls}/>
}
